import {hashText,siteKey,mac} from './access.js';
import {answer,error} from './responses.js';
import {defaults,settings,settingKey,cleanSettings,features,textLimits,catalog,plain,record} from './settings.js';

const encoder=new TextEncoder();
const bytes=hex=>Uint8Array.from(hex.match(/../g),b=>parseInt(b,16));
const identifier=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const conflict=()=>error('Dữ liệu đã thay đổi. Tải lại trước khi sửa tiếp.',409);
const invalid=()=>error('Dữ liệu không hợp lệ.');
const known='EXISTS(SELECT 1 FROM admin_devices WHERE fingerprint=?)';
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
 const label={text:'nội dung',labels:'tên mục',registration:'đăng ký',closed:'chế độ chơi',theme:'giao diện',prices:'giá bán'};
 const data=JSON.stringify({rev,settings:value});
 const statement=p.rev===0?
  db.prepare('INSERT OR IGNORE INTO game_settings(key_name,secret) SELECT ?,? WHERE '+known+' RETURNING key_name').bind(settingKey,data,device):
  db.prepare("UPDATE game_settings SET secret=? WHERE key_name=? AND json_extract(secret,'$.rev')=? AND "+known+' RETURNING key_name').bind(data,settingKey,p.rev,device);
 const [saved]=await db.batch([statement,event(db,device,'site',rev,'Cập nhật '+changes.map(k=>label[k]).join(', '),JSON.stringify(value))]);
 return saved.results.length?answer({rev,settings:value}):conflict()
}

const resources={coins:'Vàng',gems:'Kim cương',xp:'XP',tasksDone:'Nhiệm vụ đã xong',
 'farm.stars':'Sao','farm.food':'Thức ăn','farm.seeds':'Hạt hiếm','farm.drops':'Giọt nước','farm.nectar':'Mật dâu',
 'aquarium.pearls':'Ngọc cá','aquarium.shells':'Vỏ ốc'};
function field(user,k){
 const [section,sub]=k.split('.');
 return sub?[user[section],sub]:[user,k]
}
const playerQuery="SELECT id,rev,updated,data,EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked') AS blocked FROM player_saves WHERE id=?";
function detail(row){
 const user=JSON.parse(row.data),values={};
 for(const k of Object.keys(resources)){
  const [obj,prop]=field(user,k);
  if(record(obj))values[k]=obj[prop]??(k==='gems'?30:0)
 }
 return {id:row.id,rev:row.rev,updated:row.updated,blocked:!!row.blocked,hero:user.hero,
  name:String(user.followName?user.heroNames?.[user.hero]||user.name:user.name||'').slice(0,14),
  values,items:(Array.isArray(user.purchases)?user.purchases:[]).filter(x=>typeof x==='string'&&/^(hand:[01]:)?\d+:\d+$/.test(x)),
  pets:user.farm?.hatched?.length||0,fish:user.aquarium?.fish?.length||0,harvests:user.farm?.harvests||0}
}
async function edit(db,device,p,row){
 if(row.rev!==p.rev)return conflict();
 if(!record(p.patch)||!plain(p.reason,100)||!p.reason.trim())return invalid();
 const current=detail(row),user=JSON.parse(row.data),changes=[];
 let block;
 for(const [key,value] of Object.entries(p.patch)){
  if(key==='name'){
   if(!plain(value,14)||!value.trim())return invalid();
   if(value.trim()!==current.name){
    user.name=value.trim();user.followName=false;
    if(user.heroNames&&typeof user.heroNames==='object')user.heroNames[user.hero]=user.name;
    changes.push('Tên hiển thị')
   }
  }else if(key==='blocked'){
   if(typeof value!=='boolean')return invalid();
   if(value!==current.blocked){block=value;changes.push(block?'Khóa tài khoản':'Mở khóa tài khoản')}
  }else if(key==='grant'){
   if(!Array.isArray(value)||value.length>30)return invalid();
   const list=catalog();
   for(const k of value){
    const item=list.find(a=>a.key===k&&a.heroes.includes(user.hero));
    if(!item)return invalid();
    user.purchases??=[];
    if(!user.purchases.includes(k)){user.purchases.push(k);changes.push('Tặng '+item.name)}
   }
  }else{
   if(!Object.hasOwn(current.values,key)||!Number.isSafeInteger(value)||value<0||value>(key.includes('.')?999999:99999999))return invalid();
   if(value!==current.values[key]){
    const [obj,prop]=field(user,key);
    obj[prop]=value;
    changes.push(resources[key]+' '+current.values[key]+' → '+value)
   }
  }
 }
 if(!changes.length)return invalid();
 const now=Date.now(),data=JSON.stringify(user);
 if(data.length>900000&&data.length>row.data.length)return error('Hồ sơ quá lớn để thêm vật phẩm.');
 const statements=[
  db.prepare('UPDATE player_saves SET data=?,rev=rev+1,updated=? WHERE id=? AND rev=? AND '+known+' RETURNING rev')
   .bind(data,now,p.id,p.rev,device),
  event(db,device,p.id,p.rev+1,changes.join(', ')+' · '+p.reason.trim())
 ];
 if(block!==undefined)statements.push(db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT ?,? WHERE changes()=1')
  .bind('block:'+p.id,block?'locked':String(now)));
 const [result]=await db.batch(statements);
 return result.results.length?answer({player:detail({...row,data,rev:p.rev+1,updated:now,blocked:block??row.blocked})}):conflict()
}
async function listPlayers(db,p){
 if(!plain(p.query??'',30)||!Number.isInteger(p.offset)||p.offset<0||p.offset>1000000)return invalid();
 const q=(p.query||'').normalize('NFC').trim().toLowerCase();
 const id=q?await mac(await siteKey(db),'account:'+q):'';
 const sql=`SELECT id,updated,rev,json_extract(data,'$.name') AS name,json_extract(data,'$.hero') AS hero,
 json_extract(data,'$.xp') AS xp,json_extract(data,'$.coins') AS coins,
 EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked') AS blocked
 FROM player_saves `+(q?"WHERE id=? OR instr(lower(json_extract(data,'$.name')),?)>0 ORDER BY id=? DESC,updated DESC":"ORDER BY updated DESC")+' LIMIT 21 OFFSET ?';
 const {results}=await db.prepare(sql).bind(...(q?[id,q,id]:[]),p.offset).all();
 return answer({players:results.slice(0,20),more:results.length>20})
}

export async function admin(req,db,release){
 if(req.method!=='POST'||req.headers.get('content-type')?.split(';')[0]!=='application/json')return invalid();
 const origin=req.headers.get('Origin');
 if(origin&&origin!==new URL(req.url).origin)return error('Sai nguồn truy cập.',403);
 if(+req.headers.get('content-length')>65536)return invalid();
 const body=await req.text();
 if(body.length>65536)return invalid();
 const identity=await authenticate(db,body);
 if(!identity)return error('Thiết bị chưa được duyệt hoặc chữ ký hết hạn.',403);
 const {payload:p,device}=identity;
 if(p.op==='home'){
  const row=await db.prepare('SELECT count(*) AS total FROM player_saves').bind().first();
  return answer({...await settings(db),release,features,textLimits,resources,catalog:catalog(),total:row.total})
 }
 if(p.op==='publish')return publish(db,device,p);
 if(p.op==='devices'){
  const {results}=await db.prepare('SELECT fingerprint,approved FROM admin_devices ORDER BY approved DESC LIMIT 100').bind().all();
  return answer({devices:results})
 }
 if(p.op==='players')return listPlayers(db,p);
 if(p.op==='player'||p.op==='edit'){
  if(!identifier(p.id))return invalid();
  const row=await db.prepare(playerQuery).bind(p.id).first();
  if(!row)return error('Không tìm thấy người chơi.',404);
  return p.op==='player'?answer({player:detail(row)}):edit(db,device,p,row)
 }
 if(p.op==='history'){
  if(!Number.isSafeInteger(p.before)||p.before<1)return invalid();
  const {results}=await db.prepare('SELECT seq,at,substr(device,1,10) AS device,target,revision,summary FROM admin_events WHERE seq<? ORDER BY seq DESC LIMIT 25').bind(p.before).all();
  return answer({events:results})
 }
 if(p.op==='revision'&&Number.isSafeInteger(p.rev)){
  if(p.rev===0)return answer({settings:defaults()});
  const entry=await db.prepare("SELECT snapshot FROM admin_events WHERE target='site' AND revision=?").bind(p.rev).first();
  return entry?answer({settings:JSON.parse(entry.snapshot)}):invalid()
 }
 return invalid()
}
