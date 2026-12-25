// An admin API on an empty database, with one signed browser.
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import game from '../../worker/index.js';
import {hashText} from '../../worker/access.js';

const hex=buf=>Buffer.from(buf).toString('hex');
export const origin='https://example.test';
export async function sandbox(){
 const sql=new DatabaseSync(':memory:');
 for(const f of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
 const db={
  prepare(query){
   const p=sql.prepare(query);
   return {bind(...args){return {first:()=>p.get(...args),run:()=>p.run(...args),all:()=>({results:p.all(...args)})}}}
  },
  batch(queries){
   sql.exec('BEGIN');
   try{const rows=queries.map(q=>q.all());sql.exec('COMMIT');return rows}
   catch(e){sql.exec('ROLLBACK');throw e}
  }
 };
 const pair=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
 const key=hex(await crypto.subtle.exportKey('raw',pair.publicKey)),code=await hashText(key);
 const approve=()=>sql.prepare('INSERT INTO admin_devices VALUES(?,?)').run(code,Date.now());
 async function post(body,path='admin',from=origin,session=''){
  const req=new Request(origin+'/api/'+path,{method:'POST',headers:{Origin:from,'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify(body)});
  const r=await game.fetch(req,{DB:db,D1_FRESH:true});
  return {status:r.status,cors:r.headers.get('Access-Control-Allow-Origin'),...await r.json()}
 }
 async function signed(payload){
  const message=JSON.stringify({at:Date.now(),...payload});
  const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,new TextEncoder().encode('3anh-admin-v1:'+message)));
  return {key,message,signature}
 }
 const call=async(op,args={})=>post(await signed({op,...args}));
 return {sql,db,post,call,approve,signed}
}
