import {hashText,siteKey,mac,newResetCode,resetHash,resetLife} from './access.js';
import {answer,error} from './responses.js';
import {defaults,settings,settingKey,cleanSettings,features,textLimits,catalog,plain,record} from './settings.js';
import {useNumbers} from './numbers.js';
import {areas,numberList,numberName,numberText} from '../public/numbers.js';
import {looks,parts as lookParts} from '../public/look.js';
import {applyPatch,detail,fishCatalog,limits,nestCatalog,petCatalog,resources,revert,tankSize} from './player-edit.js';
import {nameSql,namePattern} from './names.js';
import {mailAdmin} from './mail.js';
import {reportsAdmin} from './safety.js';
import {stats} from './stats.js';
import {topupAdmin} from './topup.js';

const encoder=new TextEncoder();
const bytes=hex=>Uint8Array.from(hex.match(/../g),b=>parseInt(b,16));
const identifier=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const conflict=()=>error('Dữ liệu đã thay đổi. Tải lại trước khi sửa tiếp.',409);
const invalid=()=>error('Dữ liệu không hợp lệ.');
const known='EXISTS(SELECT 1 FROM admin_devices WHERE fingerprint=?)';
const loginId=async(db,name)=>mac(await siteKey(db),'account:'+name.normalize('NFC').trim().toLowerCase());
const approved=async(db,device)=>db.prepare('SELECT 1 AS ok FROM admin_devices WHERE fingerprint=?').bind(device).first();

// Private keys stay in their enrolling browser. Signatures bind the full body,
// action and time. Every write also compares a monotonic target revision.
async function authenticate(db,body){
 try{
  const {key,signature,message}=JSON.parse(body);
  if(typeof key!=='string'||!/^04[a-f0-9]{128}$/.test(key)||typeof signature!=='string'||!/^[a-f0-9]{128}$/.test(signature)||typeof message!=='string')return;
  const payload=JSON.parse(message);
  if(!Number.isSafeInteger(payload.at)||Math.abs(payload.at-Date.now())>120000)return;
  const device=await hashText(key);
  if(!await approved(db,device))return;
  const publicKey=await crypto.subtle.importKey('raw',bytes(key),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  if(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},publicKey,bytes(signature),encoder.encode('3anh-admin-v1:'+message)))return {payload,device}
 }catch{return}
}
function event(db,device,target,rev,summary,snapshot=null){
 // This statement immediately follows its compare-and-swap in one D1 batch.
 return db.prepare('INSERT INTO admin_events(at,device,target,revision,summary,snapshot) SELECT ?,?,?,?,?,? WHERE changes()=1')
  .bind(Date.now(),device,target,rev,summary,snapshot)
}
async function publish(db,device,p){
 const current=await settings(db);
 if(p.rev!==current.rev)return conflict();
 const value=cleanSettings(p.settings);
 if(!value)return invalid();
 const prev=current.settings,rev=p.rev+1;
 const changes=Object.keys(value).filter(k=>JSON.stringify(value[k])!==JSON.stringify(prev[k]));
 if(!changes.length)return answer(current);
 const label={text:'nội dung',labels:'tên mục',registration:'đăng ký',closed:'chế độ chơi',theme:'màu màn hình chào',colors:'màu giao diện chung',prices:'giá bán',numbers:'số liệu'};
 // Name the numbers that moved, so the history can be read on its own.
 const moved=[...new Set([...Object.keys(prev.numbers),...Object.keys(value.numbers)])].filter(id=>prev.numbers[id]!==value.numbers[id]);
 const what=k=>k!=='numbers'?label[k]:label[k]+' ('+moved.slice(0,4).map(id=>numberName(id)+' '+numberText(id,prev.numbers[id])+' → '+numberText(id,value.numbers[id])).join('; ')+(moved.length>4?'; và '+(moved.length-4)+' số khác':'')+')';
 const data=JSON.stringify({rev,settings:value});
 const statement=p.rev===0?
  db.prepare('INSERT OR IGNORE INTO game_settings(key_name,secret) SELECT ?,? WHERE '+known+' RETURNING key_name').bind(settingKey,data,device):
  db.prepare("UPDATE game_settings SET secret=? WHERE key_name=? AND json_extract(secret,'$.rev')=? AND "+known+' RETURNING key_name').bind(data,settingKey,p.rev,device);
 const [saved]=await db.batch([statement,event(db,device,'site',rev,'Cập nhật '+changes.map(what).join(', '),JSON.stringify(value))]);
 if(!saved.results.length)return conflict();
 await useNumbers(db,rev);
 return answer({rev,settings:value})
}

const playerQuery="SELECT id,rev,updated,data,EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked') AS blocked,"+
 "(SELECT CAST(secret AS INTEGER) FROM game_settings WHERE key_name='code:'||player_saves.id) AS codeUntil,"+
 "(SELECT CAST(secret AS INTEGER) FROM game_settings WHERE key_name='reset:'||player_saves.id) AS resetAt FROM player_saves WHERE id=?";
// Before every change to a player the old save goes into the history, with a note
// of what the change did. Undo can then take back only that, or everything.
const largest=850000;
const keep=(row,undo)=>row.data.length<=largest?JSON.stringify({data:row.data,blocked:!!row.blocked,undo}):JSON.stringify({undo});
async function write(db,device,p,row,user,{summary,undo,block,now}){
 const data=JSON.stringify(user);
 if(data.length>900000&&data.length>row.data.length)return error('Hồ sơ quá lớn để thêm vật phẩm.');
 const statements=[
  db.prepare('UPDATE player_saves SET data=?,rev=rev+1,updated=? WHERE id=? AND rev=? AND '+known+' RETURNING rev')
   .bind(data,now,p.id,p.rev,device),
  event(db,device,p.id,p.rev+1,summary+' · '+p.reason.trim(),keep(row,undo))
 ];
 if(block!==undefined)statements.push(db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT ?,? WHERE changes()=1')
  .bind('block:'+p.id,block?'locked':String(now)));
 if(p.op==='undoPlayer'&&!p.whole)statements.push(db.prepare("UPDATE admin_events SET snapshot=json_set(snapshot,'$.undone',1) WHERE seq=? AND target=? AND changes()=1").bind(p.seq,p.id));
 const [result]=await db.batch(statements);
 return result.results.length?answer({player:detail({...row,data,rev:p.rev+1,updated:now,blocked:block??row.blocked})}):conflict()
}
// Gold, gems and EXP handed out reach a page in the middle of a game the way the
// pay of a match does, so nothing the player earned meanwhile is dropped.
const receipt=(rev,delta)=>({base:rev,rev:rev+1,match:'admin:'+rev,delta});
const wallet=['coins','gems','xp'];
async function edit(db,device,p,row){
 if(row.rev!==p.rev)return conflict();
 if(!record(p.patch)||!plain(p.reason,100)||!p.reason.trim())return invalid();
 const now=Date.now(),user=JSON.parse(row.data);
 const {changes,undo,block,problem}=applyPatch(user,detail(row),p.patch,now);
 if(problem!==undefined)return problem?error(problem):invalid();
 if(!changes.length)return invalid();
 const added=Object.entries(undo.add||{});
 if(Object.keys(undo).length===1&&added.length&&added.every(([k,n])=>wallet.includes(k)&&n>0))user.battleReceipt=receipt(row.rev,undo.add);
 return write(db,device,p,row,user,{summary:changes.join(', '),undo,block,now})
}
// The owner never sees or picks the password. The code is returned once, and the
// login name must match, because many players can share a display name.
async function issueReset(db,device,p,row){
 if(row.rev!==p.rev)return conflict();
 if(typeof p.account!=='string'||p.account.length>40||!plain(p.reason,100)||!p.reason.trim())return invalid();
 if(await loginId(db,p.account)!==p.id)return error('Tên đăng nhập không khớp với hồ sơ này.');
 const saved=await db.prepare('SELECT verifier FROM player_saves WHERE id=?').bind(p.id).first();
 if(!saved?.verifier)return error('Hồ sơ này chưa có mật khẩu.');
 const code=newResetCode(),until=Date.now()+resetLife;
 const hash=await resetHash(await siteKey(db),p.id,saved.verifier,code);
 const [result]=await db.batch([
  db.prepare('UPDATE player_saves SET rev=rev+1 WHERE id=? AND rev=? AND verifier=? AND '+known+' RETURNING rev')
   .bind(p.id,p.rev,saved.verifier,device),
  event(db,device,p.id,p.rev+1,'Cấp mã đặt lại mật khẩu · '+p.reason.trim()),
  db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT ?,? WHERE changes()=1').bind('code:'+p.id,until+'.'+hash)
 ]);
 return result.results.length?answer({code,player:detail({...row,rev:p.rev+1,codeUntil:until})}):conflict()
}
// A checkpoint has a unique negative revision. It never changes the player's
// revision, activity time or session and cannot contain a password.
async function checkpoint(db,device,p,row){
 if(!plain(p.reason,100)||!p.reason.trim())return invalid();
 if(row.rev!==p.rev)return conflict();
 if(row.data.length>largest)return error('Hồ sơ quá lớn để tạo bản sao.');
 const saved=await db.prepare(`INSERT INTO admin_events(at,device,target,revision,summary,snapshot)
  SELECT ?,?,?,?,?,? WHERE ${known} AND EXISTS(SELECT 1 FROM player_saves WHERE id=? AND rev=?)
  ON CONFLICT(target,revision) DO NOTHING RETURNING seq`).bind(Date.now(),device,p.id,-row.rev-1,
   'Điểm khôi phục · '+p.reason.trim(),keep(row,{full:true}),device,p.id,row.rev).first();
 return saved?answer({seq:saved.seq}):error('Bản này đã có điểm khôi phục hoặc hồ sơ vừa thay đổi.',409)
}
// `whole` puts the save back as it was before the change and loses everything the
// player did since. The usual undo only takes the change itself back.
async function undoPlayer(db,device,p,row){
 const preview=p.op==='previewUndo';
 if(!Number.isSafeInteger(p.seq)||p.seq<1||(p.whole!==undefined&&typeof p.whole!=='boolean')||
    (!preview&&(!plain(p.reason,100)||!p.reason.trim())))return invalid();
 if(row.rev!==p.rev)return conflict();
 const entry=await db.prepare('SELECT revision,snapshot FROM admin_events WHERE seq=? AND target=?').bind(p.seq,p.id).first();
 if(!entry?.snapshot)return error('Không có bản sao lưu để hoàn tác thao tác này.',404);
 const snap=JSON.parse(entry.snapshot),now=Date.now(),before=JSON.parse(row.data);
 const finish=(user,summary,block)=>{
  if(preview)return answer({after:detail({...row,data:JSON.stringify(user),blocked:block??row.blocked}),summary});
  return write(db,device,p,row,user,{summary,undo:{full:true},block,now})
 };
 if(p.whole===true){
  if(typeof snap.data!=='string')return error('Lần sửa này không có bản sao cả hồ sơ.',404);
  const block=typeof snap.blocked==='boolean'&&snap.blocked!==!!row.blocked?snap.blocked:undefined;
  return finish(JSON.parse(snap.data),'Khôi phục cả hồ sơ về bản '+(entry.revision<0?-entry.revision-1:entry.revision-1),block)
 }
 if(snap.undone)return error('Thay đổi này đã được hoàn tác.',409);
 if(!snap.undo||snap.undo.full)return error('Lần sửa này chỉ khôi phục được cả hồ sơ.',409);
 const {changes,block}=revert(before,snap.undo,!!row.blocked,now);
 if(!changes.length)return error('Không còn gì để hoàn tác. Người chơi đã dùng hoặc đổi phần này rồi.',409);
 return finish(before,'Hoàn tác bản '+entry.revision+': '+changes.join(', '),block)
}
// One gift for many players in a single statement. The event goes in first under
// the time of the request, so the same request can never pay twice.
const giftMost={coins:100000,gems:1000};
const present="EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked')";
async function gift(db,device,p){
 const days=p.days,delta={};
 if(!Number.isInteger(days)||days<0||days>365)return invalid();
 for(const [k,most] of Object.entries(giftMost)){
  const n=p[k]??0;
  if(!Number.isSafeInteger(n)||n<0||n>most)return invalid();
  if(n)delta[k]=n
 }
 const since=days?Date.now()-days*86400000:0,where='updated>=? AND NOT '+present;
 const {total}=await db.prepare('SELECT count(*) AS total FROM player_saves WHERE '+where).bind(since).first();
 if(p.count===true)return answer({total});
 if(!Object.keys(delta).length||!plain(p.reason,100)||!p.reason.trim())return invalid();
 if(!total)return error('Không có người chơi nào khớp.');
 const what=[delta.coins&&'+'+delta.coins+' vàng',delta.gems&&'+'+delta.gems+' kim cương'].filter(Boolean).join(', ');
 // Every page says when it asked, and a request older than two minutes is refused.
 const again=await db.prepare("SELECT 1 AS seen FROM admin_events WHERE target='gift' AND revision=?").bind(p.at).first();
 if(again)return conflict();
 const add=(k,start)=>`'$.${k}',min(${limits[k]},coalesce(json_extract(data,'$.${k}'),${start})+${delta[k]||0})`;
 const [entry,paid]=await db.batch([
  db.prepare('INSERT INTO admin_events(at,device,target,revision,summary,snapshot) SELECT ?,?,?,?,?,NULL WHERE '+known+' RETURNING seq')
   .bind(Date.now(),device,'gift',p.at,'Tặng '+what+' cho '+total+' người'+(days?' chơi trong '+days+' ngày qua':'')+' · '+p.reason.trim(),device),
  db.prepare('UPDATE player_saves SET data=json_set(data,'+[delta.coins&&add('coins',0),delta.gems&&add('gems',30)].filter(Boolean).join(',')+
   ",'$.battleReceipt',json_object('base',rev,'rev',rev+1,'match',?,'delta',json(?))),rev=rev+1 WHERE "+where+' AND '+known+' RETURNING rev')
   .bind('gift:'+p.at,JSON.stringify(delta),since,device)
 ]);
 return entry.results.length?answer({total:paid.results.length}):conflict()
}
async function listPlayers(db,p){
 const status=p.status??'all';
 if(!plain(p.query??'',64)||!Number.isInteger(p.offset)||p.offset<0||p.offset>1000000||
    !['all','active','blocked'].includes(status))return invalid();
 const q=(p.query||'').normalize('NFC').trim().toLowerCase();
 const id=q?await loginId(db,q):'';
 const filters=[],args=[];
 if(q){
  filters.push('(id=? OR lower(name) GLOB ?)');
  args.push(id,namePattern(q));
  if(/^[a-f0-9]{8,64}$/.test(q)){filters[0]='('+filters[0]+' OR id GLOB ?)';args.push(q+'*')}
 }
 if(status!=='all')filters.push(status==='blocked'?'blocked=1':'blocked=0');
 const sql=`WITH profiles AS (
  SELECT id,updated,rev,json_extract(data,'$.hero') AS hero,${nameSql} AS name,
   json_extract(data,'$.xp') AS xp,json_extract(data,'$.coins') AS coins,
   EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked') AS blocked
  FROM player_saves
 ) SELECT * FROM profiles `+(filters.length?'WHERE '+filters.join(' AND '):'')+
  ' ORDER BY '+(q?'id=? DESC,':'')+'updated DESC,id LIMIT 21 OFFSET ?';
 if(q)args.push(id);
 const {results}=await db.prepare(sql).bind(...args,p.offset).all();
 return answer({players:results.slice(0,20),more:results.length>20})
}
async function history(db,p){
 const scope=p.scope??'all';
 if(!Number.isSafeInteger(p.before)||p.before<1||!['all','site','players','mail','topup','gift','attention'].includes(scope)&&!identifier(scope))return invalid();
 const attention="length(target)=64 AND (json_extract(snapshot,'$.undo.full')=1 OR json_type(snapshot,'$.data') IS NULL OR json_extract(snapshot,'$.undo.add.coins')<0 OR json_extract(snapshot,'$.undo.add.gems')<0 OR json_type(snapshot,'$.undo.block')='array')";
 let filter=scope==='attention'?' AND ('+attention+')':scope==='all'?'':scope==='players'?" AND length(target)=64":' AND target=?';
 const query=(p.query||'');
 if(!plain(query,80))return invalid();
 const args=['site','mail','topup','gift'].includes(scope)||identifier(scope)?[scope]:[];
 if(query.trim()){
  filter+=' AND (lower(summary) GLOB ? OR instr(target,?)>0 OR CAST(revision AS TEXT)=? OR CAST(seq AS TEXT)=?)';
  args.push(namePattern(query.trim().toLowerCase()),query.trim().toLowerCase(),query.trim(),query.trim())
 }
 const sql=`SELECT seq,at,substr(device,1,10) AS device,target,revision,summary,snapshot IS NOT NULL AS canUndo,
  (${attention}) AS attention, json_extract(snapshot,'$.undone') AS undone,
  target!='site' AND json_type(snapshot,'$.undo')='object' AND json_type(snapshot,'$.undo.full') IS NULL AND json_type(snapshot,'$.undone') IS NULL AS single,
  target!='site' AND json_type(snapshot,'$.data')='text' AS whole
  FROM admin_events WHERE seq<?${filter} ORDER BY seq DESC LIMIT 26`;
 const {results}=await db.prepare(sql).bind(p.before,...args).all();
 return answer({events:results.slice(0,25),more:results.length>25})
}

// Large enough for every number of the game changed at once.
const maxBody=400000;
export async function admin(req,db,release){
 if(req.method!=='POST'||req.headers.get('content-type')?.split(';')[0]!=='application/json')return invalid();
 const origin=req.headers.get('Origin');
 if(origin&&origin!==new URL(req.url).origin)return error('Sai nguồn truy cập.',403);
 if(+req.headers.get('content-length')>maxBody)return invalid();
 const body=await req.text();
 if(body.length>maxBody)return invalid();
 const identity=await authenticate(db,body);
 if(!identity)return error('Thiết bị chưa được duyệt hoặc chữ ký hết hạn.',403);
 const {payload:p,device}=identity;
 if(p.op==='home'){
  const [row,config]=await Promise.all([
   db.prepare(`SELECT (SELECT count(*) FROM player_saves) AS total,
    (SELECT count(*) FROM game_settings WHERE key_name GLOB 'block:*' AND secret='locked') AS locked,
    (SELECT count(*) FROM admin_devices) AS devices,
    (SELECT count(*) FROM player_reports WHERE closed IS NULL) AS reports,
    (SELECT max(at) FROM admin_events WHERE target='site') AS published`).bind().first(),
   settings(db)
  ]);
  return answer({...config,release,features,textLimits,looks,lookParts,resources,limits,tankSize,giftMost,areas,numbers:numberList(),catalog:catalog(),petCatalog:petCatalog(),fishCatalog:fishCatalog(),nestCatalog:nestCatalog(),...row})
 }
 if(p.op==='publish')return publish(db,device,p);
 if(p.op==='devices'){
  const {results}=await db.prepare('SELECT fingerprint,approved FROM admin_devices ORDER BY approved DESC LIMIT 100').bind().all();
  return answer({devices:results})
 }
 if(['sendMail','sentMail','withdrawMail'].includes(p.op))return mailAdmin(db,device,p);
 if(['reports','closeReport'].includes(p.op))return reportsAdmin(db,device,p);
 if(p.op==='players')return listPlayers(db,p);
 if(p.op==='stats')return answer(await stats(db));
 if(p.op==='gift')return gift(db,device,p);
 if(typeof p.op==='string'&&p.op.startsWith('topup'))return topupAdmin(db,device,p);
 if(['player','edit','resetCode','undoPlayer','previewUndo','checkpoint'].includes(p.op)){
  if(!identifier(p.id))return invalid();
  const row=await db.prepare(playerQuery).bind(p.id).first();
  if(!row)return error('Không tìm thấy người chơi.',404);
  if(p.op==='player')return answer({player:detail(row)});
  if(p.op==='checkpoint')return checkpoint(db,device,p,row);
  if(p.op==='resetCode')return issueReset(db,device,p,row);
  return p.op==='edit'?edit(db,device,p,row):undoPlayer(db,device,p,row)
 }
 if(p.op==='history')return history(db,p);
 if(p.op==='revision'&&Number.isSafeInteger(p.rev)&&p.rev>=0){
  if(p.rev===0)return answer({settings:defaults()});
  const entry=await db.prepare("SELECT snapshot FROM admin_events WHERE target='site' AND revision=?").bind(p.rev).first();
  return entry?answer({settings:JSON.parse(entry.snapshot)}):invalid()
 }
 return invalid()
}
