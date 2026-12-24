// PINs are never written to a profile. Use a site-specific key for the lookup
// and short-lived signed session credentials for saves and room entry.
const encoder=new TextEncoder();
const asHex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
export const hashText=async text=>asHex(await crypto.subtle.digest('SHA-256',encoder.encode(text)));
const keys=new WeakMap();
export async function siteKey(db){
 if(keys.has(db))return keys.get(db);
 const find=()=>db.prepare('SELECT secret FROM game_settings WHERE key_name=?').bind('pin-v1').first();
 let row=await find();
 if(!row){
  await db.prepare('INSERT INTO game_settings(key_name,secret) VALUES(?,?) ON CONFLICT(key_name) DO NOTHING')
   .bind('pin-v1',asHex(crypto.getRandomValues(new Uint8Array(32)))).run();
  row=await find()
 }
 const key=await crypto.subtle.importKey('raw',encoder.encode(row.secret),{name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
 keys.set(db,key);
 return key
}
export const mac=async(key,text)=>asHex(await crypto.subtle.sign('HMAC',key,encoder.encode(text)));
export async function issueSession(key,id,at=Date.now()){
 const data=id+'.'+(at+7*86400000);
 return data+'.'+await mac(key,'session-v2:'+data)
}
// Called after sessionId accepted the same token, so a revoked one never renews.
export async function renewSession(req,key,id){
 const end=+(req.headers.get('X-Game-Session')||'').split('.')[1];
 return end-Date.now()<5*86400000?issueSession(key,id):undefined
}
export async function sessionId(req,db){
 const token=req.headers.get('X-Game-Session')||'';
 if(!/^[0-9a-f]{64}\.\d{13}\.[0-9a-f]{64}$/.test(token))return null;
 const [id,end,signature]=token.split('.');
 if(+end<=Date.now())return null;
 const bytes=Uint8Array.from(signature.match(/../g),s=>parseInt(s,16));
 const valid=await crypto.subtle.verify('HMAC',await siteKey(db),bytes,encoder.encode('session-v2:'+id+'.'+end));
 if(!valid)return null;
 if(db.batch){
  const issued=+end-7*86400000;
  const revoked=await db.prepare(
   "SELECT key_name FROM game_settings WHERE (key_name IN (?,?) AND (secret='locked' OR CAST(secret AS INTEGER)>=?)) OR (key_name=? AND CAST(secret AS INTEGER)>?) LIMIT 1"
  ).bind('reset:'+id,'block:'+id,issued,'login:'+id,issued).first();
  if(revoked)return null
 }
 return id
}
export async function allowAttempt(db,key,ip,limit=15,window=300000){
 const now=Date.now(),end=(Math.floor(now/window)+1)*window;
 const bucket=await mac(key,'attempt:'+ip+':'+end);
 if(Math.random()<.04)await db.prepare('DELETE FROM game_attempts WHERE expires<?').bind(now).run();
 const row=await db.prepare('INSERT INTO game_attempts(bucket,hits,expires) VALUES(?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=game_attempts.hits+1 RETURNING hits')
  .bind(bucket,end).first();
 return row.hits<=limit?bucket:null
}

// A code the owner gives to a player who forgot the password. Only a keyed hash
// is stored. It includes the current verifier, so any password change voids it.
export const resetLife=24*3600000;
const resetLetters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newResetCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>resetLetters[n&31]).join('');
export const resetHash=(key,id,verifier,code)=>mac(key,'reset-code:'+id+':'+verifier+':'+code);

// Store only a salted password verifier in its own column, never in saved game data.
export async function passwordDigest(password,salt=asHex(crypto.getRandomValues(new Uint8Array(16))),iterations=600000){
 const source=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const derive=n=>crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:n,salt:encoder.encode(salt)},source,256);
 let bytes;
 try{bytes=await derive(iterations)}
 catch(error){
  // Workers runtimes with an enforced PBKDF2 iteration cap.
  if(iterations!==600000||!String(error).includes('100000'))throw error;
  iterations=100000;bytes=await derive(iterations)
 }
 return iterations+'.'+salt+'.'+asHex(bytes)
}
export async function passwordMatches(password,verifier){
 const [rounds,salt]=verifier.split('.');
 const digest=await passwordDigest(password,salt,Number(rounds));
 let diff=digest.length^verifier.length;
 for(let n=0;n<digest.length;n++)diff|=digest.charCodeAt(n)^verifier.charCodeAt(n);
 return diff===0
}
