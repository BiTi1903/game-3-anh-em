import {inbox} from './mail.js';
import {settings} from './settings.js';
import {numbersAt,numbersRev,useNumbers} from './numbers.js';
import {numbersNow,withNumbers} from '../public/numbers.js';
import {batchSize} from '../public/activity.js';
import {checkpointWorld,rebaseWorld,resumeWorld,sameJournal,validWorld} from './world.js';
import {timedAnswer} from './responses.js';
import {countDay,dayKey} from './stats.js';
import {validEconomy,xpAllowance} from './economy.js';
import {settingFields} from '../public/account-settings.js';
import {hashText,siteKey,mac,sessionId,issueSession,renewSession,allowAttempt,passwordDigest,passwordMatches,resetHash} from './access.js';

// Phones with a wrong clock set their garden and fish timers from this.
// The revision of the published numbers tells an open page to fetch new ones.
const answer=(body,status)=>timedAnswer({...body,config:numbersRev()},status);
const error=(message,status=400)=>answer({error:message},status);
// The XP allowance is the server's own note, not part of the player's save.
function publicSave(raw){
 const data=JSON.parse(raw);delete data.earn;
 return data
}
// What a page keeps with the account besides the progress: settings, friends to
// visit, today's best garden and rooms left half done. None of it can be spent,
// so a value that makes no sense is left out and the save still goes through.
const record=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
function tidyKept(u){
 if(u.settings!==undefined){
  const from=record(u.settings)?u.settings:{};
  u.settings=Object.fromEntries(settingFields.filter(k=>typeof from[k]==='boolean'||Number.isFinite(from[k])||typeof from[k]==='string'&&from[k].length<=80).map(k=>[k,from[k]]))
 }
 if(u.friends!==undefined)u.friends=Array.isArray(u.friends)?u.friends.filter(id=>/^[0-9a-f]{10}$/.test(id)).slice(0,24):[];
 if(u.guardDay!==undefined&&!(record(u.guardDay)&&/^[\d-]{8,10}$/.test(u.guardDay.day)&&Number.isFinite(u.guardDay.lost)&&Number.isFinite(u.guardDay.time)))delete u.guardDay;
 if(u.nestDrafts!==undefined)u.nestDrafts=Array.isArray(u.nestDrafts)?u.nestDrafts.filter(d=>Number.isSafeInteger(d?.i)&&record(d.plan)&&JSON.stringify(d.plan).length<=60000).slice(0,6).map(({i,plan})=>({i,plan})):[]
}
// The former 24-character card can only be imported while choosing a new PIN.
async function priorSave(db,card){
 if(!/^[A-HJ-NP-Z2-9]{24}$/.test(card))return null;
 const old=await db.prepare('SELECT data FROM player_saves WHERE id=?').bind(await hashText(card)).first();
 if(old)return JSON.parse(old.data);
 return null
}
export async function handleProfile(req,db,ip='local',fresh=false,onHome){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 const body=await req.text();if(body.length>950000)return error('Sổ món quá lớn. Hãy xóa bớt công thức.',413);
 let p;try{p=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(['inbox','mailBadge','readMail'].includes(p?.op)){
  const uid=await sessionId(req,db);
  if(!uid)return error('Phiên đã hết hạn. Hãy đăng nhập lại.',401);
  return inbox(db,uid,p)
 }
 if(p?.op==='latest'){
  const uid=await sessionId(req,db);
  if(!uid)return error('Phiên đã hết hạn. Hãy đăng nhập lại.',401);
  if(!Number.isSafeInteger(p.rev)||p.rev<0)return error('Phiên bản lưu chưa đúng.');
  const row=db.storage?await db.storage.readPlayer(uid):
   await db.prepare('SELECT rev,updated,CASE WHEN rev<>? THEN data END AS data FROM player_saves WHERE id=?').bind(p.rev,uid).first();
  if(!row)return error('Không tìm thấy bản lưu.',404);
  return answer({rev:row.rev,updated:row.updated,session:await renewSession(req,await siteKey(db),uid),
   ...(row.rev!==p.rev&&row.data?{data:publicSave(row.data)}:{})})
 }
 if(p?.op==='receipt'){
  const uid=await sessionId(req,db);
  if(!uid)return error('Phiên đã hết hạn.',401);
  const row=await db.prepare("SELECT rev,json_extract(data,'$.battleReceipt') AS receipt FROM player_saves WHERE id=?").bind(uid).first();
  return answer({rev:row?.rev,receipt:row?.receipt?JSON.parse(row.receipt):null})
 }
 if(!['new','load','save','secure','backup','recover'].includes(p?.op))return error('Yêu cầu không hợp lệ.');
 if(fresh&&(p.legacy||p.card||p.op==='secure'||(p.op!=='save'&&typeof p.account!=='string')))return error('Máy chủ mới chỉ dùng tên tài khoản và mật khẩu 6 số.');
 if(fresh&&p.op==='new'&&!(await settings(db)).settings.registration)return error('Tạm dừng tạo tài khoản mới.',403);
 const key=await siteKey(db);
 let id;
 if(p.op==='save'){
  id=await sessionId(req,db);
  if(!id)return error('Phiên đã hết hạn. Nhập lại mã chơi để lưu tiếp.',401)
  if(fresh&&(!Number.isSafeInteger(p.rev)||p.rev<1))return error('Phiên bản lưu chưa đúng. Hãy tải lại game.');
 }else{
  const bucket=await allowAttempt(db,key,ip);
  if(!bucket)return error('Bạn đã thử nhiều lần. Đợi tối đa 5 phút rồi thử lại nhé.',429);
  const account=typeof p.account==='string'?p.account.normalize('NFC').trim().toLowerCase():null;
  const pin=req.headers.get('x-player-key')||'';
  if(account!==null){
   if(!/^[\p{L}\d._ -]{3,24}$/u.test(account))return error('Tên tài khoản cần 3–24 ký tự, dùng chữ, số, dấu cách, chấm, gạch ngang hoặc gạch dưới.');
   if(typeof p.password!=='string'||!/^\d{6}$/.test(p.password))return error('Mật khẩu cần đúng 6 chữ số.');
   if(p.op==='secure')return error('Tên tài khoản đã được bảo vệ.');
   id=await mac(key,'account:'+account)
  }else{
  if(!/^\d{6}$/.test(pin))return error('Mã chơi phải gồm đúng 6 chữ số.',400);
  id=await mac(key,'player:'+pin);
  }
  const valid=typeof p.password==='string'&&p.password.trim().length>=6&&p.password.length<=96;
  if(p.op!=='load'&&!valid)return error('Mật khẩu cần từ 6 đến 96 ký tự.');
  const existing=db.storage?await db.storage.readPlayer(id):await db.prepare('SELECT rev,data,updated,verifier FROM player_saves WHERE id=?').bind(id).first();
  if(p.op==='backup'||p.op==='recover'){
   if(!account||!existing?.verifier||!db.batch)return error('Không thể xác nhận tài khoản.',401);
   const code=(await mac(key,'backup:'+id+':'+existing.verifier)).slice(0,32);
   if(p.op==='backup'){
    if(await sessionId(req,db)!==id||!await passwordMatches(p.password,existing.verifier))return error('Mật khẩu chưa đúng.',401);
    return answer({code})
   }
   // Either a card saved before the game stopped giving them out, or a code from the owner.
   const typed=typeof p.code==='string'?p.code.replace(/[\s-]/g,''):'';
   if(typed.toLowerCase()!==code){
    const issued=/^[a-z2-9]{12}$/i.test(typed)&&await db.prepare('SELECT secret FROM game_settings WHERE key_name=?').bind('code:'+id).first();
    const [until,hash]=issued?issued.secret.split('.'):[];
    if(!hash||hash!==await resetHash(key,id,existing.verifier,typed.toUpperCase()))return error('Tên hoặc mã khôi phục chưa đúng.',401);
    if(+until<=Date.now())return error('Mã đã hết hạn. Hãy xin chủ game mã mới.',410)
   }
   const next=await passwordDigest(p.password);
   const [result]=await db.batch([
    db.prepare('UPDATE player_saves SET verifier=?,rev=rev+1 WHERE id=? AND verifier=? RETURNING rev').bind(next,id,existing.verifier),
    db.prepare("INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT ?,? WHERE EXISTS(SELECT 1 FROM player_saves WHERE id=? AND verifier=?)").bind('reset:'+id,String(Date.now()),id,next),
    db.prepare('DELETE FROM game_settings WHERE key_name=? AND EXISTS(SELECT 1 FROM player_saves WHERE id=? AND verifier=?)').bind('code:'+id,id,next)
   ]);
   if(!result.results.length)return error('Mã đã sử dụng.',409);
   return answer({ok:true})
  }
  if(p.op==='load'||p.op==='secure'){
   // Changing network must not give unlimited guesses at one account.
   const guesses=await allowAttempt(db,key,'account:'+id,40,3600000);
   if(!guesses)return error('Tài khoản này bị thử sai mật khẩu nhiều lần. Đợi tối đa 1 giờ rồi thử lại nhé.',429);
   let row=existing;
   if(!row)return error('Tài khoản hoặc mật khẩu chưa đúng.',401);
   if(p.op==='secure'){
    if(row.verifier)return error('Mã này đã có mật khẩu. Hãy đăng nhập lại.',409);
    row=db.storage?await db.storage.writePlayer({...row,verifier:await passwordDigest(p.password)},row)
     :await db.prepare('UPDATE player_saves SET verifier=? WHERE id=? AND verifier IS NULL RETURNING rev,data,updated').bind(await passwordDigest(p.password),id).first();
    if(!row)return error('Mã này đã có mật khẩu. Hãy đăng nhập lại.',409)
   }else{
    if(!row.verifier)return error('Mã cũ chưa có mật khẩu. Hãy tạo mật khẩu để bảo vệ nhân vật.',428);
    if(!valid||!await passwordMatches(p.password,row.verifier))return error('Tài khoản hoặc mật khẩu chưa đúng.',401)
   }
   if(fresh&&await db.prepare("SELECT 1 AS blocked FROM game_settings WHERE key_name=? AND secret='locked'").bind('block:'+id).first())return error('Tài khoản đang bị khóa.',403);
   if(p.op==='load'&&!db.storage)await db.prepare('UPDATE game_attempts SET hits=hits-1 WHERE bucket IN (?,?) AND hits>0').bind(bucket,guesses).run();
   let issuedAt=Date.now();
   if(fresh&&p.op==='load'&&db.batch){
    const prevLogin=await db.prepare('SELECT secret FROM game_settings WHERE key_name=?').bind('login:'+id).first();
    issuedAt=Math.max(issuedAt,(Number(prevLogin?.secret)||0)+1);
    await db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) VALUES(?,?)').bind('login:'+id,String(issuedAt)).run()
   }
   return answer({session:await issueSession(key,id,issuedAt),rev:row.rev,data:publicSave(row.data),updated:Number(row.updated)})
  }
 }
 if(p.op==='save')await useNumbers(db,p.config);
 const played=p.op==='save'?await numbersAt(db,p.config):numbersNow();
 let base;
 if(p.stage||p.checkpoint){
  if(p.op!=='save'||!Number.isSafeInteger(p.rev)||p.rev<1||!Array.isArray(p.steps)||p.steps.length>batchSize||!p.steps.length)
   return error('Nhật ký thao tác chưa hợp lệ.');
  const invalid=()=>answer({error:'Không xác nhận được thao tác.',rev:p.rev},422);
  if(p.checkpoint){
   base=await resumeWorld(key,id,p.rev,p.checkpoint);
   if(!base)return invalid()
  }
  if(p.stage){
   let updated=0;
   if(!base){
    const row=db.storage?await db.storage.readPlayer(id):await db.prepare('SELECT data,rev,updated FROM player_saves WHERE id=?').bind(id).first();
    if(!row)return error('Phiên đã hết hạn.',401);
    const saved=JSON.parse(row.data);
    if(row.rev!==p.rev)return answer({error:'Đã có bản lưu mới hơn.',rev:row.rev,receipt:saved.battleReceipt},409);
    base=saved;updated=row.updated
   }
   const checkpoint=await checkpointWorld(db,key,id,p.rev,base,p.steps,Date.now(),updated,played);
   return checkpoint?answer({checkpoint}):invalid()
  }
 }
 let u=p.data,rebased=false;
 if(p.op==='new'&&p.card){
  u=await priorSave(db,p.card);
  if(!u)return error('Không tìm thấy thẻ cũ. Kiểm tra lại hoặc bỏ chọn chuyển tiến độ.',400);
  if(u.hero===2||u.hero===3){
   const old=u.hero;u.hero%=2;
   if(u.heroNames?.[old])u.heroNames[u.hero]=u.heroNames[old];
   if(u.gun?.[old]&&u.gun?.[u.hero])u.gun[u.hero]=u.gun[u.hero].map((v,i)=>Math.max(v,u.gun[old][i]||0))
  }
 }
 if(!u||![0,1].includes(u.hero)||!Array.isArray(u.look)||!Array.isArray(u.gun)||!Number.isFinite(u.coins)||!Number.isFinite(u.xp))return error('Hồ sơ chưa đầy đủ.');
 // A single active look belongs to the character originally chosen for this PIN.
 delete u.battleReceipt;delete u.rebasedAt;tidyKept(u);
 if(u.looks)u.looks={[u.hero]:u.look};
 const now=Date.now();
 let firstToday=false,changedHome=false;
 if(fresh){
  const row=p.op==='save'?await db.prepare('SELECT data,rev,updated FROM player_saves WHERE id=?').bind(id).first():null;
  firstToday=!!row&&dayKey(row.updated)!==dayKey(now);
  const prev=row?JSON.parse(row.data):null;
  // A visitor only needs a fresh copy after a visible change, never on a failed save.
  if(onHome&&prev&&u.nest){
   const visible=v=>{const {level,plan,shine,bridge,finds,share,allow,galas}=v.nest||{};return JSON.stringify([level,plan,shine,bridge,finds,share,allow,v.friends,galas||[]])};
   changedHome=visible(prev)!==visible(u)
  }
  // Before the first island action, preserve the server's original time
  // across profile-only writes. Never trust a clock supplied by a client.
  delete u.worldStart;delete u.earn;
  // A page from before doors were counted does not send how many there are.
  if(record(u.nest)&&record(prev?.nest?.counts)&&(u.nest.counts===undefined||record(u.nest.counts)))u.nest.counts={...prev.nest.counts,...u.nest.counts};
  // The same for the squares of a way that were bought.
  if(record(u.nest)&&record(prev?.nest?.lanes)&&(u.nest.lanes===undefined||record(u.nest.lanes)))u.nest.lanes={...prev.nest.lanes,...u.nest.lanes};
  // Nor does a page from before houses could move say how far this one went.
  if(record(u.nest)&&u.nest.moved===undefined&&prev?.nest?.moved)u.nest.moved=prev.nest.moved;
  // Nor whom the owner let in by name, nor which songs were played with three stars.
  if(record(u.nest))for(const k of ['allow','tunes','galas'])if(u.nest[k]===undefined&&prev?.nest?.[k])u.nest[k]=prev.nest[k];
  if(!u.worldAt)u.worldStart=prev?.worldStart||row?.updated||now;
  const owned=new Set(prev?.purchases||[]);
  const buying=prev&&Array.isArray(u.purchases)&&u.purchases.some(k=>!owned.has(k));
  const prices=buying?(await settings(db)).settings.prices:undefined;
  const allowance=xpAllowance(prev,row?now-(prev.earn?.at??row.updated):0);
  const fair=()=>validEconomy(u,prev,row?now-row.updated:0,prices,allowance);
  const honest=async()=>{
   // First the numbers the player saw, then today's.
   for(const numbers of new Set([played,numbersNow()])){
    if(withNumbers(numbers,fair)&&await validWorld(db,id,base||prev,u,p.steps,now,row?.updated,numbers))return true
   }
   rebased=p.op==='save'&&(fair()||withNumbers(played,fair))&&
    await rebaseWorld(db,id,base||prev,u,p.steps,now,row?.updated)&&(fair()||withNumbers(played,fair));
   return rebased
  };
  if((p.op==='new'||row?.rev===p.rev)&&!await honest())
   return answer({error:'Số dư hoặc vật phẩm không khớp. Vào Cài đặt, mở Tài khoản để kiểm tra bản lưu.',rev:row?.rev},422)
  // Repeating a save that already went through must produce the same bytes.
  u.earn=prev&&row.rev!==p.rev?prev.earn:{left:Math.floor(allowance-(u.xp-(prev?.xp||0))),at:now}
 }
 const data=JSON.stringify(u);
 if(p.op==='new'){
  const verifier=await passwordDigest(p.password);
  const row=db.storage?await db.storage.writePlayer({id,data,updated:now,verifier,rev:1})
   :await db.prepare('INSERT INTO player_saves(id,data,updated,verifier,rev) VALUES(?,?,?,?,?) ON CONFLICT(id) DO NOTHING RETURNING rev').bind(id,data,now,verifier,1).first();
  if(row&&fresh)await Promise.all([countDay(db,'joined',now),countDay(db,'active',now)]);
  if(!row)return error(p.account!=null?'Tên tài khoản đã được dùng. Hãy chọn tên khác.':'Mã này đã có người dùng.',409);
  return answer({session:await issueSession(key,id),data:publicSave(data),rev:Number(row.rev),updated:now})
 }
 if(db.storage){
  const previous=await db.storage.readPlayer(id);
  if(!previous)return error('Phiên đã hết hạn. Hãy đăng nhập lại.',401);
  if(JSON.parse(previous.data).hero!==u.hero)return error('Mỗi tài khoản chỉ dùng một nhân vật.',403);
  const rev=Number(p.rev);
  if(previous.rev===rev){
   const saved=await db.storage.writePlayer({...previous,data,updated:now,rev:rev+1},previous);
   if(saved)return answer({rev:saved.rev,updated:saved.updated,...(rebased?{rebased}:{})})
  }
  const latest=previous.rev===rev?await db.storage.readPlayer(id):previous;
  if(latest?.rev===rev+1){
   if(latest.data===data)return answer({rev:latest.rev,updated:latest.updated});
   if(sameJournal(JSON.parse(latest.data),u))return answer({rev:latest.rev,updated:latest.updated,rebased:true})
  }
  return answer({error:'Thiết bị khác đã lưu bản mới hơn.',rev:latest?.rev},409)
 }
 const row=await db.prepare("UPDATE player_saves SET data=?,updated=?,rev=rev+1 WHERE id=? AND rev=? AND json_extract(data,'$.hero')=? RETURNING rev").bind(data,now,id,Number(p.rev)||0,u.hero).first();
 if(row&&changedHome)onHome(id,u.nest?.galas);
 if(row&&firstToday)await countDay(db,'active',now);
 if(row)return answer({rev:row.rev,updated:now,...(rebased?{rebased}:{})});
 const current=await db.prepare("SELECT rev,json_extract(data,'$.hero') AS hero,data,updated FROM player_saves WHERE id=?").bind(id).first();
 if(fresh&&current&&current.rev===Number(p.rev)+1){
  if(current.data===data)return answer({rev:current.rev,updated:current.updated});
  if(sameJournal(JSON.parse(current.data),u))return answer({rev:current.rev,updated:current.updated,rebased:true})
 }
 if(current&&current.hero!==u.hero)return error('Mỗi mã chỉ dùng được một nhân vật. Hãy tải lại trang.',403);
 return answer({error:'Thiết bị khác đã lưu bản mới hơn.',rev:current?.rev,receipt:current&&JSON.parse(current.data).battleReceipt},409)
}
