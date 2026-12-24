import {hashText,siteKey,mac,newResetCode,resetHash,resetLife} from './access.js';
import {answer,error} from './responses.js';
import {defaults,settings,settingKey,cleanSettings,features,textLimits,catalog,plain,record} from './settings.js';
import {useNumbers} from './numbers.js';
import {areas,numberList,numberName,numberText} from '../public/numbers.js';
import {options} from '../public/closet.js';
import {eggs,petGrade,petGrades} from '../public/pet-traits.js';
import {gardenState} from '../public/farm.js';
import {gardenScore,scoreLimit} from '../public/farm-catalog.js';
import {species,aquarium,fishLimit} from '../public/aquarium.js';
import {changeSeason} from '../public/world.js';

const petNames=options.find(o=>o.group===6)?.list||[];
const petCatalog=()=>eggs.map(({pet})=>({id:pet,name:petNames[pet]||'Pet '+pet,grade:petGrades[petGrade(pet)]||'Thường'}));
const fishCatalog=()=>species.map((s,id)=>({id,name:s[0]}));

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
 const label={text:'nội dung',labels:'tên mục',registration:'đăng ký',closed:'chế độ chơi',theme:'giao diện',prices:'giá bán',numbers:'số liệu'};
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

// SQLite lower() only handles ASCII. Expand Vietnamese characters into
// literal GLOB sets and bind the pattern like any other query value.
const accents=new Map();
for(const family of ['aàáảãạăằắẳẵặâầấẩẫậ','eèéẻẽẹêềếểễệ','iìíỉĩị','oòóỏõọôồốổỗộơờớởỡợ','uùúủũụưừứửữự','yỳýỷỹỵ','dđ']){
 for(const c of family)accents.set(c,'['+family+family.toUpperCase()+']')
}
function namePattern(q){
 return '*'+Array.from(q,c=>accents.get(c)||('*?['.includes(c)?'['+c+']':c)).join('')+'*'
}
const resources={coins:'Vàng',gems:'Kim cương',xp:'XP',tasksDone:'Nhiệm vụ đã xong',
 'farm.harvests':'Điểm vườn','farm.stars':'Sao','farm.food':'Thức ăn','farm.seeds':'Hạt hiếm','farm.drops':'Giọt nước','farm.nectar':'Mật dâu',
 'aquarium.pearls':'Ngọc cá','aquarium.shells':'Vỏ ốc','aquarium.rank':'Cấp bể cá (0–4)'};
function field(user,k){
 const [section,sub]=k.split('.');
 return sub?[user[section],sub]:[user,k]
}
const playerQuery="SELECT id,rev,updated,data,EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked') AS blocked,"+
 "(SELECT CAST(secret AS INTEGER) FROM game_settings WHERE key_name='code:'||player_saves.id) AS codeUntil,"+
 "(SELECT CAST(secret AS INTEGER) FROM game_settings WHERE key_name='reset:'||player_saves.id) AS resetAt FROM player_saves WHERE id=?";
function detail(row){
 const user=JSON.parse(row.data),values={};
 for(const k of Object.keys(resources)){
  const [obj,prop]=field(user,k);
  if(k==='farm.harvests')values[k]=gardenScore(obj);
  else if(record(obj))values[k]=obj[prop]??(k==='gems'?30:0);
  else if(k.startsWith('farm.')||k.startsWith('aquarium.'))values[k]=0
 }
 return {id:row.id,rev:row.rev,updated:row.updated,blocked:!!row.blocked,hero:user.hero,
  codeUntil:row.codeUntil>Date.now()?row.codeUntil:0,resetAt:row.resetAt||0,
  name:String(user.followName?user.heroNames?.[user.hero]||user.name:user.name||'').slice(0,14),
  values,items:(Array.isArray(user.purchases)?user.purchases:[]).filter(x=>typeof x==='string'&&/^(hand:[01]:)?\d+:\d+$/.test(x)),
  ownedPets:Array.isArray(user.farm?.hatched)?user.farm.hatched.filter(n=>Number.isInteger(n)&&n>=1&&n<=eggs.length):[],
  ownedFish:Array.isArray(user.aquarium?.fish)?user.aquarium.fish.map(f=>f?.id).filter(n=>Number.isInteger(n)&&!!species[n]):[],
  ownedFishList:Array.isArray(user.aquarium?.fish)?user.aquarium.fish.filter(f=>Number.isInteger(f?.id)&&!!species[f.id]&&Number.isSafeInteger(f?.key)).map(f=>({key:f.key,id:f.id,name:species[f.id][0],form:f.form||0,rare:!!f.rare,diving:user.aquarium?.dive?.key===f.key})):[],
  hasEgg:!!user.aquarium?.egg,
  hasArchive:!!user.islandArchive,
  pets:user.farm?.hatched?.length||0,fish:user.aquarium?.fish?.length||0,harvests:gardenScore(user.farm)}
}
async function edit(db,device,p,row){
 if(row.rev!==p.rev)return conflict();
 if(!record(p.patch)||!plain(p.reason,100)||!p.reason.trim())return invalid();
 const now=Date.now();
 const current=detail(row),user=JSON.parse(row.data),changes=[];
 let block;
 if(p.patch.restoreArchive===true){
  if(!user.islandArchive)return invalid();
  if(changeSeason(user,true,now))changes.push('Khôi phục vườn, Pet & cá cũ');
  else return invalid()
 }
 for(const [key,value] of Object.entries(p.patch)){
  if(key==='restoreArchive')continue;
  if(key==='name'){
   if(!plain(value,14)||!value.trim())return invalid();
   if(value.trim()!==current.name){
    user.name=value.trim();user.followName=false;
    if(user.heroNames&&typeof user.heroNames==='object')user.heroNames[user.hero]=user.name;
    changes.push('Tên hiển thị '+current.name+' → '+user.name)
   }
  }else if(key==='blocked'){
   if(typeof value!=='boolean')return invalid();
   if(value!==current.blocked){block=value;changes.push(block?'Khóa tài khoản':'Mở khóa tài khoản')}
  }else if(key==='grant'){
   if(!Array.isArray(value)||value.length>30)return invalid();
   const list=new Map(catalog().filter(item=>item.heroes.includes(user.hero)).map(item=>[item.key,item]));
   for(const k of value){
    const item=list.get(k);
    if(!item)return invalid();
    user.purchases??=[];
    if(!user.purchases.includes(k)){user.purchases.push(k);changes.push('Tặng '+item.name+' ('+item.group+')')}
   }
  }else if(key==='revoke'){
   if(!Array.isArray(value)||value.length>50)return invalid();
   const list=new Map(catalog().map(item=>[item.key,item]));
   for(const k of value){
    if(typeof k!=='string'||!Array.isArray(user.purchases))return invalid();
    const at=user.purchases.indexOf(k);
    if(at<0)continue;
    user.purchases.splice(at,1);
    if(k.startsWith('hand:')){
     const parts=k.split(':'),slot=+parts[2],idx=+parts[3];
     if(Array.isArray(user.handStyle)&&user.handStyle[slot]===idx)user.handStyle[slot]=0
    }else{
     const [slot,idx]=k.split(':').map(Number);
     if(Array.isArray(user.look)&&user.look[slot]===idx)user.look[slot]=0
    }
    const item=list.get(k);
    changes.push('Xóa '+(item?item.name:k)+' ['+k+']')
   }
  }else if(key==='grantPets'){
   if(!Array.isArray(value)||value.length>eggs.length)return invalid();
   const farm=gardenState(user.farm);
   let added=0;
   for(const id of value){
    if(!Number.isInteger(id)||id<1||id>eggs.length)return invalid();
    if(!farm.hatched.includes(id)){
     farm.hatched.push(id);
     if(!farm.preferred)farm.preferred=id;
     added++;
     changes.push('Tặng Pet '+(petNames[id]||'#'+id)+' (#'+id+')')
    }
   }
   if(added)user.farm=gardenState(farm)
  }else if(key==='revokePets'){
   if(!Array.isArray(value)||value.length>eggs.length)return invalid();
   const farm=gardenState(user.farm);
   let removed=0;
   for(const id of value){
    if(!Number.isInteger(id)||id<1||id>eggs.length)return invalid();
    const at=farm.hatched.indexOf(id);
    if(at<0)continue;
    farm.hatched.splice(at,1);
    if(farm.helper===id)farm.helper=0;
    if(farm.preferred===id)farm.preferred=farm.hatched[0]||0;
    if(farm.trip?.id===id)farm.trip=null;
    farm.homes=farm.homes.map(list=>list.filter(j=>j.id!==id));
    farm.layout=farm.layout.map(list=>list.filter(p=>p!==id));
    if(Array.isArray(user.look)&&user.look[32]===id){user.look[32]=0;user.look[51]=0}
    removed++;
    changes.push('Xóa Pet '+(petNames[id]||'#'+id)+' (#'+id+')')
   }
   if(removed)user.farm=gardenState(farm)
  }else if(key==='grantFish'){
   if(!Array.isArray(value)||value.length>20)return invalid();
   const tank=aquarium(user.aquarium,now);
   let added=0;
   for(const id of value){
    if(!Number.isInteger(id)||!species[id])return invalid();
    const reserved=tank.egg?1:0;
    if(tank.fish.length+reserved>=20)return error('Bể cá đã đầy tối đa 20 con (tính cả trứng đang ấp).');
    const newKey=tank.next++;
    tank.fish.push({id,key:newKey,mark:0,form:0,meals:0,fed:0,bond:0,rare:false});
    if(!tank.seen.includes(id))tank.seen.push(id);
    if(tank.fish.length>fishLimit(tank))tank.cap=Math.max(tank.cap||0,tank.fish.length);
    added++;
    changes.push('Tặng cá '+species[id][0]+' (#'+newKey+')')
   }
   if(added)user.aquarium=aquarium(tank,now)
  }else if(key==='revokeFish'){
   if(!Array.isArray(value)||value.length>20)return invalid();
   const tank=aquarium(user.aquarium,now);
   let removed=0;
   for(const fk of value){
    if(!Number.isSafeInteger(fk))return invalid();
    const at=tank.fish.findIndex(f=>f.key===fk);
    if(at<0)continue;
    const minFish=tank.dive&&tank.dive.key!==fk?2:1;
    if(tank.fish.length<=minFish)return error('Cần giữ lại ít nhất 1 con cá đang hoạt động trong bể.');
    const [gone]=tank.fish.splice(at,1);
    if(tank.dive?.key===fk)tank.dive=null;
    removed++;
    changes.push('Xóa cá '+(species[gone.id]?.[0]||('#'+gone.id))+' (#'+gone.key+', bậc '+(gone.form||0)+(gone.rare?', hiếm':'')+')')
   }
   if(removed)user.aquarium=aquarium(tank,now)
  }else{
   const max=key==='aquarium.rank'?4:key==='farm.harvests'?scoreLimit:key.includes('.')?999999:99999999;
   if(!Object.hasOwn(current.values,key)||!Number.isSafeInteger(value)||value<0||value>max)return invalid();
   if(value!==current.values[key]){
    if(key.startsWith('farm.'))user.farm=gardenState(user.farm);
    if(key.startsWith('aquarium.'))user.aquarium=aquarium(user.aquarium,now);
    const [obj,prop]=field(user,key);
    obj[prop]=value;
    changes.push(resources[key]+' '+current.values[key]+' → '+value)
   }
  }
 }
 if(!changes.length)return invalid();
 const data=JSON.stringify(user);
 if(data.length>900000&&data.length>row.data.length)return error('Hồ sơ quá lớn để thêm vật phẩm.');
 const prevSnap=row.data.length<=850000?JSON.stringify({data:row.data,blocked:!!row.blocked}):null;
 const statements=[
  db.prepare('UPDATE player_saves SET data=?,rev=rev+1,updated=? WHERE id=? AND rev=? AND '+known+' RETURNING rev')
   .bind(data,now,p.id,p.rev,device),
  event(db,device,p.id,p.rev+1,changes.join(', ')+' · '+p.reason.trim(),prevSnap)
 ];
 if(block!==undefined)statements.push(db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT ?,? WHERE changes()=1')
  .bind('block:'+p.id,block?'locked':String(now)));
 const [result]=await db.batch(statements);
 return result.results.length?answer({player:detail({...row,data,rev:p.rev+1,updated:now,blocked:block??row.blocked})}):conflict()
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
async function undoPlayer(db,device,p,row){
 if(!Number.isSafeInteger(p.seq)||p.seq<1||!plain(p.reason,100)||!p.reason.trim())return invalid();
 if(row.rev!==p.rev)return conflict();
 const entry=await db.prepare('SELECT revision,snapshot FROM admin_events WHERE seq=? AND target=?').bind(p.seq,p.id).first();
 if(!entry?.snapshot)return error('Không có bản sao lưu để hoàn tác thao tác này.',404);
 const snap=JSON.parse(entry.snapshot);
 if(typeof snap?.data!=='string')return invalid();
 const now=Date.now(),prevSnap=row.data.length<=850000?JSON.stringify({data:row.data,blocked:!!row.blocked}):null;
 const statements=[
  db.prepare('UPDATE player_saves SET data=?,rev=rev+1,updated=? WHERE id=? AND rev=? AND '+known+' RETURNING rev')
   .bind(snap.data,now,p.id,p.rev,device),
  event(db,device,p.id,p.rev+1,'Hoàn tác trước bản '+entry.revision+' · '+p.reason.trim(),prevSnap)
 ];
 if(typeof snap.blocked==='boolean'&&snap.blocked!==!!row.blocked){
  statements.push(db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT ?,? WHERE changes()=1')
   .bind('block:'+p.id,snap.blocked?'locked':String(now)))
 }
 const [result]=await db.batch(statements);
 return result.results.length?answer({player:detail({...row,data:snap.data,rev:p.rev+1,updated:now,blocked:typeof snap.blocked==='boolean'?snap.blocked:!!row.blocked})}):conflict()
}
async function listPlayers(db,p){
 const status=p.status??'all';
 if(!plain(p.query??'',30)||!Number.isInteger(p.offset)||p.offset<0||p.offset>1000000||
    !['all','active','blocked'].includes(status))return invalid();
 const q=(p.query||'').normalize('NFC').trim().toLowerCase();
 const id=q?await loginId(db,q):'';
 const filters=[],args=[];
 if(q){
  filters.push('(id=? OR lower(name) GLOB ?)');
  args.push(id,namePattern(q))
 }
 if(status!=='all')filters.push(status==='blocked'?'blocked=1':'blocked=0');
 const sql=`WITH profiles AS (
  SELECT id,updated,rev,json_extract(data,'$.hero') AS hero,
   coalesce(CASE WHEN json_extract(data,'$.followName') AND json_extract(data,'$.hero') IN (0,1) THEN
    nullif(json_extract(data,CASE json_type(data,'$.heroNames') WHEN 'array' THEN '$.heroNames['||json_extract(data,'$.hero')||']'
     ELSE '$.heroNames.'||json_extract(data,'$.hero') END),'') END,json_extract(data,'$.name'),'') AS name,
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
 if(!Number.isSafeInteger(p.before)||p.before<1||!['all','site','players'].includes(scope)&&!identifier(scope))return invalid();
 const filter=scope==='all'?'':scope==='players'?" AND target!='site'":' AND target=?';
 const sql='SELECT seq,at,substr(device,1,10) AS device,target,revision,summary,snapshot IS NOT NULL AS canUndo FROM admin_events WHERE seq<?'+filter+' ORDER BY seq DESC LIMIT 26';
 const {results}=await db.prepare(sql).bind(p.before,...(scope==='site'||identifier(scope)?[scope]:[])).all();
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
    (SELECT max(at) FROM admin_events WHERE target='site') AS published`).bind().first(),
   settings(db)
  ]);
  return answer({...config,release,features,textLimits,resources,areas,numbers:numberList(),catalog:catalog(),petCatalog:petCatalog(),fishCatalog:fishCatalog(),...row})
 }
 if(p.op==='publish')return publish(db,device,p);
 if(p.op==='devices'){
  const {results}=await db.prepare('SELECT fingerprint,approved FROM admin_devices ORDER BY approved DESC LIMIT 100').bind().all();
  return answer({devices:results})
 }
 if(p.op==='players')return listPlayers(db,p);
 if(p.op==='player'||p.op==='edit'||p.op==='resetCode'||p.op==='undoPlayer'){
  if(!identifier(p.id))return invalid();
  const row=await db.prepare(playerQuery).bind(p.id).first();
  if(!row)return error('Không tìm thấy người chơi.',404);
  if(p.op==='player')return answer({player:detail(row)});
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
