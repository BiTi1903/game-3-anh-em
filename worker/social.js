import {mailStampSql} from './mail.js';
import {lockedSticker} from './stickers.js';
import {nestState,decode,encode,tally} from '../public/nest-rules.js';
import {cornerIds} from '../public/nest-finds.js';
import {lockOf} from '../public/nest-share.js';
import {aquarium} from '../public/aquarium.js';
import {equippedCharm} from '../public/pet-traits.js';
import {festCode,festInvite} from '../public/nest-fest.js';
import {farmDay,gardenState} from '../public/farm.js';
import {chatLimit,chatLifetime,chatText,EMOTES} from '../public/chat.js';
import {sessionId} from './access.js';
import {forgive,publicId} from './kick.js';
import {invitedLately,lobbyChat,olderChat,sayInLobby} from './lobby-chat.js';
import {answer,error,limit,slots,reader} from './responses.js';
import {heartVisit} from './nest-hearts.js';
import {apartFrom,apartSql,isApart,safety} from './safety.js';
import {linkVisit,linksAround,settledIds} from './nest-links.js';
import {cleanName,nameOf,nameSql,namePattern} from './names.js';

// The accounts behind public ids. Ids alone sit in an index, so this never reads a save.
async function accountsOf(db,wanted){
 const left=new Set(wanted.filter(id=>typeof id==='string'&&/^[0-9a-f]{10}$/.test(id)).slice(0,24)),found=[];
 if(!left.size)return found;
 const {results}=await db.prepare('SELECT id FROM player_saves LIMIT 4096').bind().all();
 for(const {id} of results){
  if(left.delete(await publicId(id)))found.push(id);
  if(!left.size)break
 }
 return found
}
// Who a player can meet: the 32 who played last, the friends this page already
// knows, or the names that match a search. With `homes`, only those with a house.
const rosterSize=32;
// A player who has said nothing for this long has left.
const onlineFor=35000;
async function people(db,{uid,known,q,homes}){
 const base="SELECT id,updated,json_extract(data,'$.hero') AS hero,"+(homes?"json_extract(data,'$.nest.level') AS level,":'')+nameSql+' AS name FROM player_saves WHERE '+(homes?"json_type(data,'$.nest')='object'":'1=1');
 const query=typeof q==='string'?q.normalize('NFC').trim().slice(0,14):'';
 const {results}=query?await db.prepare('SELECT * FROM ('+base+') WHERE name GLOB ? ORDER BY updated DESC LIMIT '+rosterSize).bind(namePattern(query)).all():
  await db.prepare(base+' ORDER BY updated DESC LIMIT '+rosterSize).bind().all();
 const list=[];
 for(const row of results)list.push({...row,uid:row.id,id:await publicId(row.id),name:cleanName(row.name,'Tân binh')});
 const missing=query||!Array.isArray(known)?[]:known.filter(id=>!list.some(p=>p.id===id));
 const ids=missing.length?await accountsOf(db,missing):[];
 if(ids.length){
  const more=await db.prepare(base+' AND id IN ('+ids.map(()=>'?').join(',')+')').bind(...ids).all();
  for(const row of more.results)list.push({...row,uid:row.id,id:await publicId(row.id),name:cleanName(row.name,'Tân binh')})
 }
 const apart=uid?await apartFrom(db,await publicId(uid)):new Set();
 return list.filter(p=>p.uid!==uid&&!apart.has(p.id))
}
// Membership is checked on every read and write. Internal channel keys are
// outside the six-character space used by join, sync and public invitations.
export async function roomMember(db,uid,code,kind){
 if(typeof code!=='string'||!/^[A-Z0-9]{6}$/.test(code))return null;
 const sql=reader(db);
 const now=Date.now();
 let member,key,voiceKey;
 if(kind==='pool'||kind==='tienlen'){
  const row=await sql("SELECT state FROM duels WHERE kind=? AND code=? AND touched>?",kind,code,now-86400000);
  if(row){
   const table=JSON.parse(row.state);
   member=table.players.find(p=>p.uid===uid);
   if(member){
    // A departure moves the call at once. The conversation stays with those who stay.
    const call=table.channel||await publicId(table.players[0].uid);
    key='chat:'+kind+':'+code+':'+(table.chat||call);voiceKey='chat:'+kind+':'+code+':'+call
   }
  }
 }else if(kind==='caro'){
  const row=await sql("SELECT a,state FROM duels WHERE kind='caro' AND code=? AND (a=? OR b=?)",code,uid,uid);
  if(row){
   const s=JSON.parse(row.state);
   if(!s.left)member=s.players[row.a===uid?0:1];
   // One channel for the whole room, so a rematch keeps the conversation.
   key='chat:caro:'+code+':'+(s.channel||s.mid);
   if(member)voiceKey='caro:'+code+':'+row.a
  }
 }else if(kind==='kitchen'||kind==='arena'){
  const live=now-(kind==='kitchen'?45000:50000);
  const row=await sql("SELECT host,phase,p0,p1,p2,p3,p4 FROM rooms WHERE code=? AND touched>=?",code,live);
  if(row&&(kind==='kitchen'?row.phase==='kitchen':['lobby','playing','finished'].includes(row.phase))){
   member=slots.map(i=>JSON.parse(row['p'+i])).find(p=>p?.uid===uid&&p.t>=live);
   if(member)key='chat:'+kind+':'+code+':'+await publicId(row.host)
  }
 }
 return member?{member,key,voiceKey:voiceKey||key}:null
}
// A room that closes takes its messages along.
export const closeChat=(db,key)=>db.prepare("DELETE FROM rooms WHERE code=? AND phase='chat'").bind(key).run();
export async function roomChat(req,db,d){
 const uid=await sessionId(req,db);
 if(!uid)return error('Đăng nhập để trò chuyện.',401);
 const membership=await roomMember(db,uid,d.code,d.kind);
 if(!membership)return error('Bạn đã rời phòng.',403);
 const {member,key}=membership;
 const sql=reader(db);
 // Nobody reads what was said before they sat down, or what they left behind.
 const since=member.in||0;
 const now=Date.now(),cut=now-chatLifetime;
 const me=await publicId(uid);
 const text=chatText(d.text);
 const emote=typeof d.emote==='string'&&d.emote!=='invite'&&Object.hasOwn(EMOTES,d.emote)?d.emote:'';
 if(emote){
  const reason=await lockedSticker(db,uid,[emote]);
  if(reason)return error(reason,409)
 }
 if(text||emote){
  await db.prepare("INSERT OR IGNORE INTO rooms(code,phase,touched,host,arena,p0,frame) VALUES(?,'chat',?,'chat',0,'{}','[]')").bind(key,now).run()
 }
 for(let attempt=0;attempt<8;attempt++){
  const row=await sql("SELECT arena,frame,(SELECT json_group_array(other) FROM player_blocks WHERE owner=?) AS blocked FROM rooms WHERE code=? AND phase='chat'",me,key);
  const blocked=JSON.parse(row?.blocked||'[]');
  const chat=JSON.parse(row?.frame||'[]').filter(m=>m.at>=cut);
  const mine=()=>{
   const seen=chat.filter(m=>m.at>=since&&!blocked.includes(m.from));
   return answer({me,since,chat:Number.isSafeInteger(d.after)?seen.filter(m=>m.id>d.after):seen})
  };
  if(!text&&!emote){
   // Pages from before the lobby kept its own messages compare the whole list.
   const seen=chat.filter(m=>m.at>=since&&!blocked.includes(m.from));
   if(d.last!==undefined&&d.last===seen.at(-1)?.id&&d.count===seen.length)return answer({me,unchanged:true});
   return mine()
  }
  if(!row)break;
  const id=Math.max(now,row.arena+1);
  chat.push({id,from:me,name:member.name,hero:member.hero,text,emote,at:now});
  if(chat.length>chatLimit)chat.shift();
  const changed=await sql("UPDATE rooms SET frame=?,touched=?,arena=? WHERE code=? AND phase='chat' AND arena=? RETURNING arena",JSON.stringify(chat),now,id,key,row.arena);
  if(changed)return mine()
 }
 return error('Thử gửi lại nhé.',503)
}
// What a member of the room could read there, for a report.
async function roomLines(db,uid,d){
 const seat=await roomMember(db,uid,d.code,d.kind);
 const row=seat&&await reader(db)("SELECT frame FROM rooms WHERE code=? AND phase='chat'",seat.key);
 return JSON.parse(row?.frame||'[]').filter(m=>m.at>=(seat.member.in||0))
}
// Resolve the host from current seats. A friend's presence alone cannot grant entry.
async function requestHost(sql,friend,now){
 const {roomCode:code,kind}=friend;
 if(!code||!kind)return;
 if(kind==='pool'||kind==='tienlen'){
  const row=await sql("SELECT state FROM duels WHERE code=? AND kind=? AND touched>?",code,kind,now-86400000);
  if(!row)return;
  const table=JSON.parse(row.state);
  if(table.hands||table.players.length>=(kind==='pool'?2:4))return;
  const ids=await Promise.all(table.players.map(p=>publicId(p.uid)));
  return ids.includes(friend.id)?ids[0]:undefined
 }
 if(kind==='caro'){
  const row=await sql("SELECT a FROM duels WHERE code=? AND b IS NULL AND touched>?",code,now-45000);
  if(row&&await publicId(row.a)===friend.id)return friend.id;
  return
 }
 const row=await sql("SELECT * FROM rooms WHERE code=? AND phase=? AND touched>?",code,kind==='kitchen'?'kitchen':'lobby',now-45000);
 if(!row)return;
 const members=slots.map(i=>JSON.parse(row['p'+i])).filter(p=>p?.uid&&p.t>=now-45000);
 const track=kind!=='kitchen'&&JSON.parse(row.frame);
 if(track?.duel&&track.start||members.length>=(track?.seats||4))return;
 const host=kind==='kitchen'?row.host:JSON.parse(row.p0)?.uid;
 if(!host||!members.some(p=>p.uid===host))return;
 const ids=await Promise.all(members.map(p=>publicId(p.uid)));
 if(ids.includes(friend.id))return publicId(host)
}
// The homes of Tổ Ấm. A guest sees the layout, the stars of the pieces, the hour
// and the score, whether they may use the things, and nothing else of the save.
async function homeVisit(db,d,uid){
 if(d.garden==='homes'){
  const all=await people(db,{uid,known:d.known,q:d.q,homes:true});
  // Whoever chose their neighbours is not on the street of those who did not.
  const chosen=d.all?new Set():await settledIds(db,all.map(p=>p.uid));
  const homes=all.filter(p=>!chosen.has(p.uid)).map(({id,name,hero,level})=>({id,name,hero:hero===1?1:0,level:Number.isSafeInteger(level)?level:1}));
  // The street asks for homes alone. The list of friends also names whoever has
  // not built one yet, and says who is online.
  if(!d.all)return answer({homes,me:await publicId(uid)});
  const rest=(await people(db,{uid,q:d.q})).filter(p=>!homes.some(h=>h.id===p.id)).map(({id,name,hero})=>({id,name,hero:hero===1?1:0,level:0}));
  const row=await db.prepare("SELECT frame FROM rooms WHERE code='PLAZA0' AND phase='plaza'").bind().first(),{users=[],seen={}}=JSON.parse(row?.frame||'{}'),now=Date.now();
  const online=new Set(users.filter(u=>u&&u.t>=now-onlineFor).map(u=>u.id));
  return answer({now,homes:[...homes,...rest].map(p=>({...p,online:online.has(p.id),lastSeen:seen[p.id]||0}))})
 }
 const [owner]=await accountsOf(db,[d.target]);
 const saved=owner&&owner!==uid&&await db.prepare("SELECT json_extract(data,'$.nest') AS nest,json_extract(data,'$.friends') AS friends,"+nameSql+' AS name FROM player_saves WHERE id=?').bind(owner).first();
 const state=nestState(JSON.parse(saved?.nest||'null'));
 if(!state)return error('Nhà này tạm vắng. Mở lại danh sách nhé.',404);
 const home=decode(state.plan,{level:state.level,own:state.own,paid:state.skins,counts:state.counts});
 return answer({name:cleanName(saved.name,'Tân binh'),near:await linksAround(db,owner),nest:{locked:lockOf(state.share,JSON.parse(saved.friends||'[]'),await publicId(uid),state.allow),bridge:state.bridge,level:state.level,plan:encode(home),hour:state.look.hour,sky:state.look.sky,season:state.look.season,shine:state.shine,finds:Object.fromEntries(cornerIds.map(k=>[k,state.finds[k]])),score:tally(home,state.level,state).total}})
}
// Same roster as the plaza. Visits only expose garden scenery, never the
// player's full save. Deliver assistance once per pair per Vietnamese day.
async function gardenVisit(db,d,uid,me,now,arenas){
 const sql=reader(db);
 if(d.garden==='homes'||d.garden==='home')return homeVisit(db,d,uid);
 if(['links','link-ask','link-yes','link-no','link-end'].includes(d.garden))return linkVisit(db,d,uid,async id=>(await accountsOf(db,[id]))[0],arenas);
 if(['heart','hearts','beauty','medal'].includes(d.garden))return heartVisit(db,d,uid,async id=>(await accountsOf(db,[id]))[0]);
 const day=farmDay(now),start=(day-1)*86400000-7*3600000;
 if(d.garden==='list'){
  const messages=await sql(`SELECT json_group_array(frame) AS rows FROM
   (SELECT frame FROM rooms WHERE host=? AND phase='plaza' AND touched>=? ORDER BY touched DESC LIMIT 48)`,'garden:'+me,start);
  const friends=(await people(db,{uid,known:d.known,q:d.q})).map(({id,name})=>({id,name}));
  return answer({friends,gifts:JSON.parse(messages.rows).map(v=>JSON.parse(v))})
 }
 const [target]=await accountsOf(db,[d.target]);
 if(!target||target===uid)return error('Vườn này tạm vắng. Mở lại danh sách bạn nhé.',404);
 const code='garden:'+day+':'+d.target+':'+me;
 if(d.garden==='visit'){
  const saved=await sql(`SELECT json_extract(data,'$.farm') AS garden,json_extract(data,'$.aquarium') AS reef,
   CASE WHEN json_type(data,'$.petCharms')='object' THEN json_extract(data,'$.petCharms') END AS charms
   FROM player_saves WHERE id=?`,target);
  const f=gardenState(JSON.parse(saved?.garden||'null'));
  const sent=await sql("SELECT 1 AS done FROM rooms WHERE code=?",code);
  const {plots,harvests,scoreRule,opened,expanded,pots,layout,hatched,fed,awakened,mastery,builds,lodges,trip,homes,kin,variants}=f;
  // Only show accessories actually equipped. Keep bond scores, aliases,
  // private balances and unhatched preferences out of the guest snapshot.
  const choices=JSON.parse(saved?.charms||'{}'),charms={};
  for(const id of hatched){
   const kind=equippedCharm(f,choices,id);
   if(kind)charms[id]=kind
  }
  const tank=aquarium(JSON.parse(saved?.reef||'null'),now);
  const fish=tank.fish.filter(f=>f.key!==tank.dive?.key).map(({id,form,mark,rare,meals},key)=>
   ({id,key,form,mark,rare,meals:Math.min(15,meals)}));
  const reef={fish,rank:tank.rank,decor:tank.decor,theme:tank.theme,region:tank.region};
  return answer({reef,charms,farm:{nursery:2,plots,harvests,scoreRule,opened,expanded,pots,layout,hatched,fed,awakened,mastery,builds,lodges,trip,homes,kin,variants},sent:!!sent})
 }
 if(!['water','gift'].includes(d.garden))return error('Thao tác chưa hợp lệ.');
 const own=await nameOf(db,uid);
 if(!own)return error('Đăng nhập lại để gửi quà.',401);
 const gift={id:day+'-'+me,name:own,kind:d.garden};
 const sent=await sql(`INSERT INTO rooms(code,phase,touched,host,arena,p0,frame)
  VALUES(?,'plaza',?,?,0,'{}',?) ON CONFLICT(code) DO NOTHING RETURNING code`,
  code,now,'garden:'+d.target,JSON.stringify(gift));
 if(!sent)return error('Bạn đã giúp vườn này hôm nay.',409);
 await db.prepare("DELETE FROM rooms WHERE phase='plaza' AND code GLOB 'garden:*' AND touched<?").bind(start).run();
 return answer({sent:true,day})
}
// The owner of a home where a party is on calls a friend. It arrives like an
// invitation to a room, wherever in the game that friend is.
async function partyInvite(db,d,uid,me,now,arenas){
 const {target}=d;
 if(typeof target!=='string'||!/^[0-9a-f]{10}$/.test(target)||target===me)return error('Chọn lại người bạn muốn mời.');
 const {on}=arenas?await (await arenas.getByName('nest-street').fetch('https://nest.invalid/party',{method:'POST',body:me})).json():{};
 if(!on)return error('Tiệc đã tan. Mở tiệc lại rồi mời nhé.',409);
 const [friend]=await accountsOf(db,[target]);
 if(!friend)return error('Không tìm thấy bạn này.',404);
 if(await invitedLately(db,now,{from:me,target,roomCode:festCode}))return error('Vui lòng chờ 5 giây giữa hai lời mời.',429);
 const own=await db.prepare("SELECT json_extract(data,'$.hero') AS hero,"+nameSql+' AS name FROM player_saves WHERE id=?').bind(uid).first();
 await sayInLobby(db,now,{from:me,name:cleanName(own?.name,'Tân binh'),hero:own?.hero===1?1:0,text:festInvite,emote:'invite',target,targetName:'',roomCode:festCode});
 return answer({sent:true})
}
export async function plazaRoom(req,db,d,arenas){
 const uid=await sessionId(req,db);
 if(!uid)return error('Đăng nhập để xem bạn bè và trò chuyện ở sảnh.',401);
 const now=Date.now(),cut=now-onlineFor,meId=await publicId(uid);
 if(['blocks','block','unblock','report'].includes(d.garden))return safety(db,d,uid,meId,{accountOf:async id=>(await accountsOf(db,[id]))[0],readRoom:roomLines});
 // Leaving a shared bridge stays possible. Nothing else reaches across a block.
 if(d.garden&&typeof d.target==='string'&&!['link-end','link-no'].includes(d.garden)&&await isApart(db,meId,d.target))return error('Không gặp được người chơi này.',404);
 if(d.garden==='street'||d.garden==='tele'){
  const valid=id=>typeof id==='string'&&/^[0-9a-f]{10}$/.test(id)&&id!==meId;
  const target=d.garden==='tele'?d.target:null;
  if(d.garden==='tele'&&!valid(target))return error('Chọn lại người bạn muốn gặp.');
  const ids=Array.isArray(d.ids)?d.ids.slice(0,96).filter(valid):[];
  if(!arenas)return target?error('Bạn ấy đã rời Tổ Ấm.',404):answer({inside:[]});
  // Also refresh purchases made since this socket opened, only on a Tele tap.
  const paid=target&&await db.prepare("SELECT json_extract(data,'$.nest.portals') AS items FROM player_saves WHERE id=?").bind(uid).first();
  const portals=paid?.items?JSON.parse(paid.items):[];
  const result=await arenas.getByName('nest-street').fetch('https://nest.invalid/locate',{method:'POST',body:JSON.stringify({me:meId,ids,target,portals})});
  return answer(await result.json(),result.status)
 }
 if(d.garden==='party')return partyInvite(db,d,uid,meId,now,arenas);
 if(d.garden)return gardenVisit(db,d,uid,meId,now,arenas);
 // Tổ Ấm has its own conversation. A page asks for it with `nest`, the last message
 // it holds, and speaks there with `place`.
 const place=d.place==='nest'?'nest':'lobby';
 if(Number.isSafeInteger(d.before))return answer(await olderChat(db,meId,now,d.before,place));
 const saved=await db.prepare("SELECT json_extract(data,'$.hero') AS hero,"+nameSql+' AS name,'+mailStampSql+','+apartSql+' AS apart FROM player_saves WHERE id=?').bind(uid,meId,meId,uid).first();
 const apart=new Set(JSON.parse(saved?.apart||'[]'));
 const hero=saved&&(saved.hero===0||saved.hero===1)?saved.hero:limit(d.hero,1);
 const name=cleanName(saved?.name,'Tân binh');
 const roomCode=typeof d.roomCode==='string'&&/^[A-Z0-9]{6}$/.test(d.roomCode.toUpperCase())?d.roomCode.toUpperCase():'';
 const text=chatText(d.text);
 const emote=typeof d.emote==='string'&&Object.hasOwn(EMOTES,d.emote)?d.emote:'';
 if(emote){
  const reason=await lockedSticker(db,uid,[emote]);
  if(reason)return error(reason,409)
 }
 if(place==='nest'&&emote==='invite')return error('Mời bạn từ danh sách bạn bè nhé.');
 const target=place==='lobby'&&typeof d.target==='string'&&/^[0-9a-f]{10}$/.test(d.target)?d.target:'';
 if(target&&apart.has(target))return error('Không gặp được người chơi này.',404);
 // A sticker for Tổ Ấm does not float up in the lobby.
 const shown=place==='lobby'?emote:'';
 const sql=reader(db);
 await sql("INSERT INTO rooms(code,phase,touched,host,arena,p0,frame) VALUES('PLAZA0','plaza',?,'plaza',0,'{}','{\"users\":[]}') ON CONFLICT(code) DO NOTHING",now);
 const kind=['arena','maze','photo','kitchen','caro','tienlen','pool'].includes(d.roomKind)?d.roomKind:'arena';
 let activeUsers=[],asks=[],seen={},targetUser=null;
 if(emote==='invite'&&target&&await invitedLately(db,now,{from:meId,target,roomCode}))
  return error('Vui lòng chờ 5 giây giữa hai lời mời.',429);
 for(let attempt=0;attempt<8;attempt++){
  const row=await sql("SELECT arena,frame FROM rooms WHERE code='PLAZA0' AND phase='plaza'");
  if(!row)return error('Chưa mở được sảnh chung.',503);
  const state=JSON.parse(row.frame||'{}');
  // Retain only public IDs and heartbeat times after the online lease expires.
  // Fold these into the existing plaza update to avoid another D1 write per poll.
  seen=Object.fromEntries([[meId,now],...Object.entries(state.seen||{}).filter(([id])=>id!==meId)].slice(0,128));
  const prevUsers=Array.isArray(state.users)?state.users.filter(u=>u&&u.t>=cut):[];
  const oldSelf=prevUsers.find(u=>u.id===meId);
  targetUser=target?prevUsers.find(u=>u.id===target):null;
  asks=(state.asks||[]).filter(a=>now-a.at<45000);
  if(d.ask){
   const friend=prevUsers.find(u=>u.id===d.ask&&u.id!==meId);
   const host=friend?.roomCode&&await requestHost(sql,friend,now);
   if(!host||host===meId||apart.has(host)||friend.roomCode===roomCode)return error('Phòng đã đầy hoặc không còn mở.',409);
   if(asks.some(a=>a.from===meId&&a.to===host))return error('Đang chờ chủ phòng.',409);
   asks.push({from:meId,name,to:host,code:friend.roomCode,kind:friend.kind,at:now,id:crypto.randomUUID()});
   asks=asks.slice(-24)
  }
  if(d.answerId){
   const ask=asks.find(a=>a.id===d.answerId&&a.to===meId);
   if(!ask||ask.code!==roomCode||ask.kind!==kind)return error('Yêu cầu đã hết hạn.',409);
   if(emote==='invite'&&(ask.from!==target||!targetUser))return error('Bạn vừa rời sảnh.',409);
   asks=asks.filter(a=>a!==ask)
  }
  const self={id:meId,name,hero,t:now,roomCode,kind,
   emote:shown||(oldSelf&&oldSelf.emoteAt>now-9000?oldSelf.emote:''),
   emoteAt:shown?now:(oldSelf?.emoteAt||0)};
  activeUsers=[self,...prevUsers.filter(u=>u.id!==meId)].slice(0,24);
  if(!shown&&!d.ask&&!d.answerId&&oldSelf?.kind===kind&&now-oldSelf.t<12000&&oldSelf.name===name&&oldSelf.hero===hero&&oldSelf.roomCode===roomCode)break;
  const nextFrame=JSON.stringify({users:activeUsers,asks,seen});
  const ok=await sql("UPDATE rooms SET touched=?,arena=arena+1,frame=? WHERE code='PLAZA0' AND phase='plaza' AND arena=? RETURNING arena",now,nextFrame,row.arena);
  if(ok)break;
  if(attempt===7)return error('Sảnh đang đông, thử lại nhé.',409)
 }
 // An invitation from the host also lets someone back in who was removed.
 if(emote==='invite'&&target&&roomCode)await forgive(db,kind,roomCode,uid,target);
 if(text||emote)await sayInLobby(db,now,{from:meId,name,hero,text,emote,target:targetUser?.id||target,targetName:targetUser?.name||'',roomCode:emote==='invite'?roomCode:''},place);
 // Auto-friends: list all registered accounts (the 32 most recent and the friends the page knows) merged with live online presence.
 const onlineMap=new Map(activeUsers.map(u=>[u.id,u]));
 const friends=[];
 if(d.directory!==false)try{
  for(const acc of await people(db,{known:d.known})){
   const fid=acc.id,live=onlineMap.get(fid);
   friends.push({
    id:fid,
    name:acc.name,
    hero:live?live.hero:(acc.hero===1?1:0),
    online:!!live,
    roomCode:live?.roomCode||'',
    emote:live?.emote||'',
    emoteAt:live?.emoteAt||0,
    lastSeen:live?.t||seen[fid]||0,updated:Number(acc.updated)||0
   })
  }
 }catch{}
 for(const u of activeUsers){
  if(!friends.some(f=>f.id===u.id))friends.push({id:u.id,name:u.name,hero:u.hero,online:true,lastSeen:u.t,roomCode:u.roomCode,emote:u.emote,emoteAt:u.emoteAt,updated:now})
 }
 for(let i=friends.length;i--;)if(apart.has(friends[i].id))friends.splice(i,1);
 friends.sort((a,b)=>(b.online-a.online)||(b.updated-a.updated));
 for(const friend of friends){
  friend.inRoom=!!friend.roomCode;
  const active=activeUsers.find(u=>u.id===friend.id);
  if(friend.inRoom&&active)friend.activity=active.kind;
  if(friend.roomCode!==roomCode)friend.roomCode=''
 }
 return answer({me:meId,now,users:friends,mailStamp:saved?.mailStamp,
  asks:asks.filter(a=>a.to===meId&&!apart.has(a.from)&&a.code===roomCode&&a.kind===kind).map(({id,name,from})=>({id,name,from})),
  ...Number.isSafeInteger(d.nest)?{nest:await lobbyChat(db,meId,now,d.nest,'nest')}:{},
  ...await lobbyChat(db,meId,now,d.after)})
}
