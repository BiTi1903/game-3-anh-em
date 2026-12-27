import {lockedSticker} from './stickers.js';
import {animals,firstAnimal} from '../public/sticker-book.js';
import {admin} from './admin.js';
import {publicSettings} from './settings.js';
import {receiveTransfer,topup,topupOpen} from './topup.js';
import {useNumbers} from './numbers.js';
/* global asset */
import {settleBattle} from './battle-payout.js';
import {roomChat,plazaRoom,closeChat} from './social.js';
import {addKicked,kickGone,kickLater,kickedOut,publicId} from './kick.js';
import {answer,error,limit,slots,reader} from './responses.js';
import {handleProfile} from './profiles.js';
import {kitchenRoom} from './pantry.js';
import {duelApi,recordPoints} from './ranked.js';
import {mapOpen} from '../public/arena-config.js';
import {lookFor,options} from '../public/closet.js';
import {hashText,sessionId} from './access.js';
import {cleanName,nameSql,shownName} from './names.js';
import {chatLifetime} from '../public/chat.js';
import {arena as duel} from '../public/arena-config.js';
import {garden,runner} from '../public/garden.js';
const clamp=x=>Math.min(1,Math.max(-1,Number(x)||0));
const clean=(a,n,max)=>Array.from({length:n},(_,i)=>limit(a?.[i],max));
function kitchen(c){
 if(!c||typeof c!=='object')return undefined;
 const stage=['edit','cooking','done','served'].includes(c.stage)?c.stage:'walk';
 const dish=stage!=='walk'&&typeof c.dish==='string'&&c.dish.length<=25000?c.dish:'';
 return {x:Math.max(70,limit(c.x,930)),y:Math.max(620,limit(c.y,880)),dir:c.dir===-1?-1:1,stage,dish,
  ...(Array.isArray(c.layout)?{layout:clean(c.layout,18,6)}:{}),
  ...(c.free?{free:true}:{}),
  ...(c.say&&Number.isInteger(c.say.id)?{say:{id:limit(c.say.id,2000000000),line:limit(c.say.line,15),to:limit(c.say.to,4)}}:{}),
  ...(Number.isFinite(c.yaw)?{yaw:Math.trunc(c.yaw)%360,step:typeof c.step==='string'&&/^[a-z]{1,12}$/.test(c.step)?c.step:''}:{})}
}
// A photo session only carries the chosen dish and changes to this seat's pose.
function photoState(c){
 if(!c||typeof c.stamp!=='string'||!/^[a-f0-9]{16}$/.test(c.stamp))return;
 return {stamp:c.stamp,ready:c.ready===true,pose:limit(c.pose,options[38-7].list.length-1),face:limit(c.face,options[37-7].list.length-1),mouth:c.mouth===true,
  dish:typeof c.dish==='string'&&c.dish.length<=25000?c.dish:'',
  seen:typeof c.seen==='string'?c.seen.slice(0,36):''}
}
const inRange=(v,a,b,def=0)=>Number.isFinite(v)?Math.max(a,Math.min(b,v)):def;
function composition(data={}){
 const o=data||{};
 return {yaw:inRange(o.yaw,-30,30),pitch:inRange(o.pitch,-10,28,6),zoom:inRange(o.zoom,75,145,100),
  bg:limit(o.bg,4),filter:limit(o.filter,5),names:o.names!==false,
  stickers:Array.isArray(o.stickers)?o.stickers.slice(0,16).map(s=>({
   id:limit(s?.id,firstAnimal+animals.length-1),x:inRange(s?.x,0,1,.5),y:inRange(s?.y,0,1,.5),size:inRange(s?.size,.065,.36,.16),angle:inRange(s?.angle,-180,180)
  })):[]}
}
function match(level,code,seats){
 const map=Math.max(1,limit(level,3)),{gate}=garden(code,map);
 return {duel:true,map,gate,seats:Math.max(2,limit(seats,5)),start:0,winner:null,ms:0}
}
const controls=data=>[clamp(data.ctrl?.[0]),clamp(data.ctrl?.[1]),clamp(data.ctrl?.[2]),clamp(data.ctrl?.[3]),+!!data.ctrl?.[4],+!!data.ctrl?.[5],...(data.ctrl?.length>=7?[limit(data.ctrl[6],99999)]:[]),...(data.ctrl?.length>=8?[clamp(data.ctrl[7])]:[]),
 // One release per sequence, duration in ms, yaw divided by pi, pitch in radians.
 ...(data.ctrl?.length>=12?[limit(data.ctrl[8],99999),limit(data.ctrl[9],2000),clamp(data.ctrl[10]),clamp(data.ctrl[11])]:[])];
const player=(data,t,token)=>JSON.stringify({
 token,t,uid:data.uid,in:data.in,kicked:data.kicked,payout:data.payout===true||undefined,
 activity:['caro','kitchen','pool','tienlen'].includes(data.activity?.kind)&&typeof data.activity.code==='string'&&/^[A-Z0-9]{6}$/.test(data.activity.code)?{kind:data.activity.kind,code:data.activity.code}:undefined,
 photo:photoState(data.photo),cafe:kitchen(data.cafe),maze:runner(data.maze),name:String(data.name||'Tân binh').replace(/[<>\x00-\x1f]/g,'').trim().slice(0,14)||'Tân binh',
 hero:limit(data.hero,1),look:lookFor(limit(data.hero,1),data.look),gun:clean(data.gun,3,4),
 ctrl:controls(data)
});
const expired='Phòng đã đóng hoặc mã không đúng.';
// Decode each seat once while its stored string is unchanged. The cache
// belongs to the room row, so a reconnect or a replaced row starts clean.
const decoded=new WeakMap();
export function readSeat(row,i){
 const raw=row['p'+i];
 if(!raw)return null;
 let slots=decoded.get(row);
 if(!slots){slots=[];decoded.set(row,slots)}
 if(slots[i]?.raw!==raw)slots[i]={raw,value:JSON.parse(raw)};
 return slots[i].value
}
// Older guests, joins and first snapshots still need the complete frame.
function expandFrame(row,knownRoster){
 const frame=JSON.parse(row.frame);
 if(!knownRoster&&frame?.compact&&Array.isArray(frame.p)){
  for(const p of frame.p){
   if(!p||p.bot||!slots.includes(p.id))continue;
   const seat=readSeat(row,p.id);
   if(!seat)continue;
   const {hero,name,look,gun}=seat;
   Object.assign(p,{hero,name,look,gun})
  }
  delete frame.compact
 }
 return frame
}
function packet(row,me,token,inputsOnly=false,request){
 const reuse=inputsOnly&&request?.knownRoster===true&&request.round===row.round;
 return answer(roomState(row,me,token,inputsOnly,reuse))
}
export function liveFrame(row,me,data){
 const seat=readSeat(row,me);
 seat.t=Date.now();seat.ctrl=controls(data);
 row['p'+me]=JSON.stringify(seat);
 decoded.get(row)[me].raw=row['p'+me];
 if(!me&&data.frame)row.frame=JSON.stringify(data.frame);
 return roomState(row,me,undefined,true,data.knownRoster===true&&data.round===row.round)
}
function roomState(row,me,token,inputsOnly,knownRoster){
 const inputSync=row.phase==='playing';
 const players=[],track=row.phase==='lobby'&&row.frame?JSON.parse(row.frame):null;
 const self=readSeat(row,me),inCafe=self?.cafe;
 const now=Date.now();
 slots.forEach(i=>{if(row['p'+i]){
  const seat=readSeat(row,i);
  const stale=inputSync&&now-seat.t>400;
  if(inputsOnly&&inputSync){
   players.push({id:i,ctrl:stale?[0,0,0,0,0,0]:seat.ctrl});
   return
  }
  const {token:key,t,uid,roster,payout,in:since,kicked,...info}=seat;
  delete info.island; // Older lobby seats may still contain avatar gestures.
  if(row.phase!=='lobby')delete info.cafe;
  else if(info.cafe&&(!inCafe||i===me))info.cafe=info.cafe.free?{active:true,free:true}:{active:true};
  if(i!==0||row.phase!=='lobby'||Date.now()-t>18000)delete info.activity;
  if(row.phase!=='lobby')delete info.maze;
  else if(info.maze&&(!self?.maze||i===me))info.maze={active:true,level:info.maze.level};
  if(row.phase!=='lobby'||track?.duel||Date.now()-t>18000)delete info.photo;
  else if(info.photo&&!self?.photo)info.photo={active:true};
  if(stale)info.ctrl=[0,0,0,0,0,0];
  players.push({id:i,...info})}});
 const shot=track?.photo&&self?.photo&&self.photo.seen!==track.id&&Date.now()<track.at+60000&&
  track.group.some(a=>a.id===me&&a.stamp===self.photo.stamp)?{...track,now:Date.now()}:undefined;
 return {code:row.code,me,token,shot,settlement:!!self?.payout,frameDelta:true,roomChat:true,...(inputSync?{inputSync,inputsOnly}:{}),arena:row.arena,round:row.round,phase:row.phase,players,race:track?.duel?{seats:track.seats||2,map:track.map,start:track.start,winner:track.winner,ms:track.ms,now:Date.now()}:null,frame:!track&&me&&row.frame?expandFrame(row,knownRoster):null};
}
export async function room(req,db,arenas){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 let d;try{const body=await req.text();if(body.length>40000)return error('Dữ liệu quá lớn.');d=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(!d||typeof d!=='object')return error('Lỗi dữ liệu.');
 if(d.op==='capabilities')return answer({protocol:2,roomChat:true,aimPitch:true,frameDelta:true,kitchenSync:!!db.storage?.saveKitchen||typeof db.batch==='function'});
 if(d.op==='pantry')return kitchenRoom(req,db,d);
 if(d.op==='roomChat')return roomChat(req,db,d);
 if(d.op==='plaza')return plazaRoom(req,db,d,arenas);
 if(d.op==='create'||d.op==='join'){
  const id=await sessionId(req,db);
  if(!id)return error('Hãy nhập mã chơi trước khi vào phòng.',401);
  const saved=db.storage?await db.storage.readPlayer(id):await db.prepare("SELECT json_extract(data,'$.hero') AS hero,"+nameSql+' AS name FROM player_saves WHERE id=?').bind(id).first();
  if(!saved)return error('Mã chơi không còn hiệu lực.',401);
  // The seat shows the name of the account, whatever name the page sends.
  const who=db.storage?JSON.parse(saved.data):saved;
  d.hero=who.hero;d.name=cleanName(db.storage?shownName(who):who.name,'Tân binh');d.uid=id
 }
 // The seat fills these places from its own row, in the order it stores them.
 else d.uid='';
 delete d.kicked;
 const t=Date.now(),cut=t-50000,code=String(d.code||'').toUpperCase();
 const sql=reader(db);
 d.payout=d.payout===true&&!!db.batch&&!db.storage;
 d.in=t;
 const token=d.uid?crypto.randomUUID():null;
 const profile=token?player(d,t,token):null;
 if(d.op==='create'){
  await db.prepare("DELETE FROM rooms WHERE phase NOT IN ('kitchen','plaza') AND touched<? AND (phase!='chat' OR touched<?)").bind(cut,t-chatLifetime).run();
  for(let j=0;j<5;j++){
   const key=Array.from(crypto.getRandomValues(new Uint8Array(6)),v=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[v%32]).join('');
   if(/^\d{6}$/.test(key))continue;
   const row=await sql('INSERT INTO rooms (code,host,touched,arena,p0,frame) VALUES(?,?,?,?,?,?) ON CONFLICT(code) DO NOTHING RETURNING *',key,token,t,limit(d.arena,7),profile,d.duel?JSON.stringify(match(d.duel,key,d.seats)):null);
   if(row)return packet(row,0,token);
  }
  return error('Thử tạo phòng lại nhé.');
 }
 if(!/^[A-Z0-9]{6}$/.test(code))return error('Mã phòng gồm 6 ký tự.');
 if(d.op==='join'){
  const banned=await sql("SELECT 1 AS yes FROM rooms,json_each(rooms.p0,'$.kicked') WHERE rooms.code=? AND phase NOT IN ('kitchen','plaza','chat') AND json_extract(value,'$.id')=?",code,await publicId(d.uid));
  if(banned)return error(kickedOut,403);
  // Guard the UPDATE itself so simultaneous joins cannot both claim a seat.
  const unique=slots.map(i=>" AND (json_extract(p"+i+",'$.uid') IS NOT ? OR json_extract(p"+i+",'$.t')<?)").join('');
  const checks=slots.flatMap(()=>[d.uid,cut]);
  for(const i of [1,2,3,4]){
   const access=" AND (CASE WHEN coalesce(json_extract(frame,'$.duel'),0)=1 THEN coalesce(json_extract(frame,'$.seats'),2) ELSE 4 END)>"+i;
   const row=await sql("UPDATE rooms SET p"+i+"=? WHERE code=? AND phase='lobby' AND touched>? AND (p"+i+" IS NULL OR json_extract(p"+i+",'$.t')<?)"+access+unique+" RETURNING *",profile,code,cut,cut,...checks);
   if(row)return packet(row,i,token)
  }
  const r=await sql('SELECT * FROM rooms WHERE code=? AND touched>?',code,cut);
  if(r&&slots.some(i=>{const seat=JSON.parse(r['p'+i]);return seat?.uid===d.uid&&seat.t>=cut}))return error('Bạn đã ở trong phòng này.',409);
  return error(!r?expired:r.phase==='lobby'&&JSON.parse(r.frame)?.duel?'Phòng đua đã đủ '+(JSON.parse(r.frame).seats||2)+' người.':r.phase==='lobby'?'Phòng đã đủ 4 người.':'Trận đang diễn ra. Hãy vào lại sau.');
 }
 const me=limit(d.me,4),key=String(d.token||'');
 if(!key||key.length!==36)return error(expired,403);
 const where=" WHERE phase!='kitchen' AND code=? AND touched>? AND json_extract(p"+me+",'$.token')=?";
 // Tell someone who was removed why the room no longer answers.
 const gone=async()=>me&&await sql("SELECT 1 AS yes FROM rooms,json_each(rooms.p0,'$.kicked') WHERE rooms.code=? AND json_extract(value,'$.token')=?",code,key)?
  error(kickedOut,410):error(expired,404);
 if(d.op==='leave'){
  const closed=!me&&await sql('SELECT host FROM rooms'+where,code,cut,key);
  await db.prepare((me?'UPDATE rooms SET p'+me+'=NULL':'DELETE FROM rooms')+where).bind(code,cut,key).run();
  if(closed)await closeChat(db,'chat:arena:'+code+':'+await publicId(closed.host));
  return answer({ok:true})
 }
 if(d.op==='kick'){
  if(me)return error('Chỉ chủ phòng mới kick được.',403);
  const seat=limit(d.seat,4),row=await sql('SELECT * FROM rooms'+where,code,cut,key);
  if(!row)return error(expired,404);
  const guest=seat?JSON.parse(row['p'+seat]):null;
  if(!guest||guest.name!==d.who)return error(kickGone,409);
  const list=addKicked(JSON.parse(row.p0).kicked,{id:await publicId(guest.uid),token:guest.token});
  // Never in the middle of a match or a race, where leaving costs points.
  const kicked=await sql("UPDATE rooms SET p"+seat+"=NULL,p0=json_set(p0,'$.kicked',json(?))"+where+" AND phase='lobby' AND coalesce(json_extract(frame,'$.start'),0)=0 AND json_extract(p"+seat+",'$.token')=? RETURNING *",JSON.stringify(list),code,cut,key,guest.token);
  return kicked?packet(kicked,0,key):error(kickLater,409)
 }
 if(d.op==='snap'){
  // While in the lobby frame holds either a race or the latest group portrait.
  // Use only authenticated seat state, never names, dishes or poses from the photographer.
  const row=await sql("SELECT * FROM rooms"+where+" AND phase='lobby'",code,cut,key);
  if(!row)return error(expired,404);
  const last=JSON.parse(row.frame);
  if(last?.duel)return error('Hãy về sảnh để chụp nhóm.');
  if(last?.photo&&last.at+1200>t)return error('Máy ảnh đang đếm ngược.',409);
  const group=[],checks=[],values=[];
  for(const i of slots){
   const p=JSON.parse(row['p'+i]),c=p?.photo;
   if(!c||p.t<t-18000)continue;
   if(!c.ready||c.stamp!==d.stamps?.[i])return error('Có bạn đang đổi dáng. Chờ mọi người sẵn sàng nhé!',409);
   const look=p.look.slice();look[37]=c.face;look[38]=c.pose;if(!c.mouth)look[40]=0;
   group.push({id:i,stamp:c.stamp,hero:p.hero,name:p.name,look,dish:c.dish});
   checks.push("json_extract(p"+i+",'$.photo.stamp')=? AND json_extract(p"+i+",'$.photo.ready')=1");
   values.push(c.stamp)
  }
  if(group.length<2||!group.some(a=>a.id===me))return error('Cần ít nhất 2 người trong khung hình.');
  if(last?.photo&&group.some(p=>last.group.some(q=>q.id===p.id&&q.stamp===p.stamp)))return error('Hãy chọn Chụp lại và sẵn sàng cho ảnh tiếp theo.',409);
  const style=composition(d.style);
  const locked=await lockedSticker(db,JSON.parse(row['p'+me]).uid,style.stickers.map(s=>animals[s.id-firstAnimal]?.key));
  if(locked)return error(locked,409);
  const shot={photo:true,at:t+3200,id:crypto.randomUUID(),by:me,group,style};
  const changed=await sql("UPDATE rooms SET frame=?"+where+" AND phase='lobby' AND frame IS ? AND "+checks.join(' AND ')+" RETURNING *",JSON.stringify(shot),code,cut,key,row.frame,...values);
  return changed?packet(changed,me,key):error('Nhóm vừa thay đổi. Hãy thử lại.',409)
 }
 if(d.op==='duel'&&me===0){
  const track=match(d.duel,code,d.seats);
  const free=slots.slice(track.seats).map(i=>" AND p"+i+" IS NULL").join('');
  const duel=await sql("UPDATE rooms SET frame=?,p0=json_remove(p0,'$.maze')"+where+" AND phase='lobby' AND coalesce(json_extract(frame,'$.duel'),0)=0"+free+" RETURNING *",JSON.stringify(track),code,cut,key);
  return duel?packet(duel,me,key):error('Hãy chọn đủ chỗ cho tất cả thành viên trong phòng.')
 }
 if(!['sync','start','finish','reset'].includes(d.op))return error('Thao tác không hợp lệ.');
 if(me&&d.op!=='sync')return error('Chỉ chủ phòng có thể bắt đầu.');
 // An older client still lists the removed maps. Newer guests cannot draw them.
 const arena=limit(d.arena,7),boom=limit(d.boom,18);
 if(d.op==='start'&&!mapOpen(arena,boom))return error('Bản đồ này đã bỏ. Tải lại trang rồi chọn bản đồ khác nhé.',409);
 // Use the original seat's character on every sync, independent of client input.
 // New clients send controls only after a full snapshot of this round.
 // Keep the authenticated profile in its seat, even if the host just reset.
 const inputsOnly=d.op==='sync'&&d.inputsOnly===true;
 if(d.op==='sync'&&!inputsOnly&&!d.maze&&!d.photo&&!d.cafe&&!d.frame){
  // Steady lobby: reads do not have to rewrite a seat or all of its peers.
  const original=await sql("SELECT * FROM rooms"+where,code,cut,key);
  if(original&&original.phase==='lobby'&&!original.frame&&(me||original.arena===arena)){
   const seat=JSON.parse(original['p'+me]);
   if(t-seat.t<12000&&player({...d,uid:seat.uid,in:seat.in,kicked:seat.kicked,hero:seat.hero,name:seat.name},seat.t,key)===original['p'+me])
    return packet(original,me,key)
  }
 }
 // Unchanged, neutral guest input only needs a read until the next heartbeat.
 if(inputsOnly&&me){
  const ctrl=controls(d);
  if(!ctrl[0]&&!ctrl[1]&&!ctrl[4]&&!ctrl[5]){
   const original=await sql('SELECT * FROM rooms'+where,code,cut,key);
   if(original?.phase==='playing'){
    const seat=JSON.parse(original['p'+me]);
    if(t-seat.t<5000&&JSON.stringify(seat.ctrl)===JSON.stringify(ctrl))return packet(original,me,key,true,d)
   }
  }
 }
 const seat='p'+me;
 const args=[],fields=[];
 if(inputsOnly){
  fields.push(seat+"=json_set("+seat+",'$.t',?,'$.ctrl',json(?))");
  args.push(t,JSON.stringify(controls(d)))
 }else{
  if(!me)d.kicked=0;
  const next=player(d,t,key);
  const updatedSeat="json_set(?,"+['hero','uid','name','in',...(me?[]:['kicked'])].map(k=>"'$."+k+"',json_extract("+seat+",'$."+k+"')").join(',')+")";
  args.push(next);
  if(!me&&d.op==='start'){
   // Guests may leave before the final frame or a retry arrives. Pin only the
   // authenticated starting seats in private state and clear them on reset.
   const seats=slots.map(i=>{
    args.push(cut);
    return "json_object('id',"+i+",'uid',CASE WHEN json_extract(p"+i+",'$.t')>=? THEN json_extract(p"+i+",'$.uid') END,'payout',json_extract(p"+i+",'$.payout'))"
   });
   fields.push("p0=json_set("+updatedSeat+",'$.roster',json_array("+seats.join(',')+"))")
  }else if(!me&&d.op!=='reset'){
   fields.push("p0=CASE WHEN phase='lobby' THEN "+updatedSeat+" ELSE json_set("+updatedSeat+",'$.roster',json_extract(p0,'$.roster')) END");
   args.push(next)
  }else fields.push(seat+'='+updatedSeat)
 }
 let guard='';const guardArgs=[];
 if(!me){
  fields.push('touched=?','arena=?');args.push(t,arena);
  for(let i=1;i<slots.length;i++){fields.push("p"+i+"=CASE WHEN json_extract(p"+i+",'$.t')<? THEN NULL ELSE p"+i+" END");args.push(cut)}
  if(d.op==='start'){
   guard=" AND phase='lobby' AND coalesce(json_extract(frame,'$.duel'),0)=0";fields.push("phase='playing'","round=round+1","frame=?");
   args.push(boom?JSON.stringify({boom,seed:limit(d.seed,2147483647)}):null)
  }
  else if(d.op==='reset'){guard=" AND phase!='lobby'";fields.push("phase='lobby'","frame=NULL")}
  else if(d.frame){guard=" AND phase='playing'";
   fields.push('frame=?');args.push(JSON.stringify(d.frame));
   if(d.op==='finish'){
    fields.push("phase='finished'");
    if(d.round!=null){guard+=' AND round=?';guardArgs.push(d.round)}
   }
  }
 }
 let row=await sql('UPDATE rooms SET '+fields.join(',')+where+guard+' RETURNING *',...args,code,cut,key,...guardArgs);
 // A lost response must replay the stored frame, never replace the winner.
 if(!row&&!me&&d.op==='finish'){
  row=await sql("SELECT * FROM rooms"+where+" AND phase='finished' AND round=?",code,cut,key,d.round??-1);
 }
 if(!row)return gone();
 if(row.phase==='lobby'&&row.frame&&d.op==='sync'){
  const duel=JSON.parse(row.frame);
  if(duel.duel&&duel.winner===null){
   const runners=slots.slice(0,duel.seats||2).map(i=>JSON.parse(row['p'+i]));
   const live=runners.every(p=>p&&p.t>=cut&&p.maze?.ready&&p.maze.level===duel.map);
   let change=false;
   if(!duel.start&&live){duel.start=t+3700;change=true}
   else if(duel.start&&!live){duel.start=0;change=true}
   else if(live&&duel.start&&t>=duel.start+700){
    const at=runners[me].maze;
    if(Math.hypot(at.x/100-duel.gate.x,at.z/100-duel.gate.z)<.45){
     duel.ms=t-duel.start;duel.winner=me;change=true;
     // Preserve the finishers until the idempotent score write is acknowledged.
     duel.pending=runners.map(({uid},id)=>({id,uid}))
    }
   }
   if(change){
    // Compare and swap so two finish requests cannot both win.
    row=await sql("UPDATE rooms SET frame=?"+where+" AND phase='lobby' AND frame=? RETURNING *",JSON.stringify(duel),code,cut,key,row.frame)||await sql("SELECT * FROM rooms"+where,code,cut,key);
    if(!row)return error(expired,404)
   }
  }
 }
 const track=row.phase==='lobby'&&row.frame?JSON.parse(row.frame):null;
 const raceDone=track?.duel&&track.winner!==null;
 if(raceDone&&track.pending||row.phase==='finished'&&d.op==='finish'){
  const roster=JSON.parse(row.p0)?.roster;
  const members=raceDone?track.pending:(roster||slots.map(id=>{
   const seat=JSON.parse(row['p'+id]);
   return {id,uid:seat?.uid,payout:seat?.payout}
  })).filter(q=>q.uid);
  if(members.length>=2&&new Set(members.map(q=>q.uid)).size===members.length){
   if(raceDone)await recordPoints(db,'maze-'+await hashText(row.host)+'-'+track.start,'maze',members,track.winner);
   else{
    const frame=JSON.parse(row.frame),players=frame?.p;
    const pay=async(kind,winner)=>{
     const mid=kind+'-'+await hashText(row.host)+'-'+row.round;
     if(db.batch&&members.some(m=>m.payout))await settleBattle(db,mid,kind,members,winner,frame);
     else await recordPoints(db,mid,kind,members,winner)
    };
    if(frame?.boom&&frame.boom<=18&&Number.isInteger(frame.winner)&&Array.isArray(players)&&players.length===members.length&&
       members.every(q=>players.some(p=>p?.id===q.id&&!p.bot&&Number.isInteger(p.hp)&&p.hp>=0&&p.hp<=9))){
     const alive=players.filter(p=>p.hp>0).sort((a,b)=>b.hp-a.hp);
     const winner=alive.length&&alive[0].hp!==alive[1]?.hp?alive[0].id:-1;
     if(winner===frame.winner&&(frame.time===0||alive.length<=1))
      await pay('bloom',winner)
    }
    if(!frame?.boom&&frame?.time===0&&Array.isArray(players)&&players.length===members.length&&members.every(q=>players.some(p=>p?.id===q.id&&!p.bot&&Number.isInteger(p.k)&&p.k>=0&&p.k<=Math.max(10,duel.kills)&&Number.isInteger(p.d)&&p.d>=0))&&players.reduce((v,p)=>v+p.k-p.d,0)===0){
     const [a,b]=players.slice().sort((a,b)=>b.k-a.k||a.d-b.d);
     await pay('arena',a.k===b.k&&a.d===b.d?-1:a.id)
    }
   }
  }
  if(raceDone){
   await db.prepare("UPDATE rooms SET frame=json_remove(frame,'$.pending') WHERE code=? AND phase='lobby' AND frame=?").bind(code,row.frame).run()
  }
 }
 return packet(row,me,key,inputsOnly,d)
}
export async function profile(req,db,ip,fresh,onHome){
 return handleProfile(req,db,ip,fresh,onHome)
}
async function serve(request,env){
  const url=new URL(request.url);
  // Without them the game still runs on the numbers in the code.
  if(request.method==='POST'&&env.DB)await useNumbers(env.DB).catch(()=>{});
  if(url.pathname==='/api/admin'){
   try{return await admin(request,env.DB,env.CHIBI_RELEASE||'local')}catch{return error('Không cập nhật được. Hãy tải lại và kiểm tra lịch sử.',503)}
  }
  if(url.pathname==='/api/config'){
   try{return await publicSettings(request,env.DB,await topupOpen(env.DB).catch(()=>false))}catch{return error('Chưa tải được cấu hình.',503)}
  }
  if(url.pathname==='/api/topup'){try{return await topup(request,env.DB)}catch{return error('Chưa kết nối được cửa hàng nạp. Thử lại nhé.',503)}}
  // SePay calls this one and tries again later after anything but a success.
  if(url.pathname==='/api/topup/sepay'){try{return await receiveTransfer(request,env.DB)}catch(e){console.error(e);return error('Chưa ghi được giao dịch.',503)}}
  if(url.pathname==='/api/duel'){try{return await duelApi(request,env.DB)}catch{return error('Chưa kết nối được bảng đấu.',503)}}
  if(url.pathname==='/api/profile'){try{return await profile(request,env.DB,request.headers.get('cf-connecting-ip')||'local',env.D1_FRESH===true,env.onHome)}catch{return error('Chưa kết nối được kho lưu game.',503)}}
  if(url.pathname==='/api/room'){
   try{return await room(request,env.DB,env.ARENAS)}catch{return error('Chưa kết nối được phòng. Vui lòng thử lại.',503)}
  }
  return typeof asset==='function'?asset(url.pathname):new Response(null,{status:404});
}
// Only our published game may access the API from a different origin.
// The client uses game-specific headers, never another site's cookies.
const gameOrigin='https://biti1903.github.io';
const endpoints=new Set(['/api/room','/api/duel','/api/profile','/api/config','/api/topup']);
export default {
 async fetch(request,env){
  const path=new URL(request.url).pathname;
  if(!endpoints.has(path)||request.headers.get('Origin')!==gameOrigin)return serve(request,env);
  const headers={
   'Access-Control-Allow-Origin':gameOrigin,
   'Access-Control-Allow-Methods':'POST',
   'Access-Control-Allow-Headers':'Content-Type, X-Game-Session, X-Player-Key',
   'Access-Control-Max-Age':'600',
   'Vary':'Origin'
  };
  if(request.method==='OPTIONS')return new Response(null,{status:204,headers});
  const response=await serve(request,env);
  for(const [key,value] of Object.entries(headers))response.headers.set(key,value);
  return response
 }
};
