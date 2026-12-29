import {links,placeLink,linkCode,linkInvite} from '../public/nest-links.js';
import {publicId} from './kick.js';
import {answer,error} from './responses.js';
import {cleanName,nameSql} from './names.js';
import {invitedLately,sayInLobby} from './lobby-chat.js';

// Hàng xóm: who asked whom to join their islands and which homes are joined. A link
// has a row at both ends, and the index on (owner,slot) keeps a home at four of them.
// A row without a slot says that a home has had a link once: from then on only links
// stand beside it, never somebody who happens to be there.
const hour=3600000,home="json_type(data,'$.nest')='object' AND NOT EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked')";
// The homes around one, by their public ids. null: it never had a link.
export async function linksAround(db,uid){
 const {results}=await db.prepare('SELECT other,slot FROM nest_links WHERE owner=? ORDER BY slot').bind(uid).all();
 return results.length?Promise.all(results.filter(q=>q.slot!==null).map(async q=>({id:await publicId(q.other),slot:q.slot}))):null
}
// Those who are left out of the street of everybody else.
export async function settledIds(db,uids){
 if(!uids.length)return new Set();
 const {results}=await db.prepare('SELECT DISTINCT owner FROM nest_links WHERE owner IN ('+uids.map(()=>'?').join(',')+')').bind(...uids).all();
 return new Set(results.map(q=>q.owner))
}
async function state(db,uid,now){
 const since=now-links.days*24*hour,who="json_extract(data,'$.hero') AS hero,json_extract(data,'$.nest.level') AS level,"+nameSql+' AS name';
 const [near,rows,asks]=await Promise.all([linksAround(db,uid),
  db.prepare('SELECT other AS uid,slot,'+who+' FROM nest_links JOIN player_saves ON id=other WHERE owner=? AND slot IS NOT NULL ORDER BY slot').bind(uid).all(),
  db.prepare("SELECT CASE WHEN giver=?1 THEN target ELSE giver END AS uid,giver=?1 AS mine,at,"+who+" FROM nest_invites JOIN player_saves ON id=CASE WHEN giver=?1 THEN target ELSE giver END WHERE (giver=?1 OR target=?1) AND state='ask' AND at>?2 ORDER BY at DESC LIMIT 60").bind(uid,since).all()]);
 const person=async({uid:id,name,hero,level})=>({id:await publicId(id),name:cleanName(name,'Tân binh'),hero:hero===1?1:0,level:Number.isSafeInteger(level)?level:1});
 return {me:await publicId(uid),near,max:links.max,
  homes:await Promise.all(rows.results.map(async q=>({...await person(q),slot:q.slot}))),
  asks:await Promise.all(asks.results.filter(q=>!q.mine).map(person)),sent:await Promise.all(asks.results.filter(q=>q.mine).map(person))}
}
// Every change takes the next turn. Of two at the same moment one fails as a whole and
// starts again from what the other one wrote.
async function inTurn(db,plan){
 for(let tries=0;tries<6;tries++){
  const {turn}=await db.prepare('SELECT coalesce(max(turn),0)+1 AS turn FROM nest_link_turns WHERE turn>?').bind(-1).first();
  const {jobs,result}=await plan();if(!jobs)return result;
  try{await db.batch([db.prepare('INSERT INTO nest_link_turns(turn) VALUES(?)').bind(turn),...jobs,db.prepare('DELETE FROM nest_link_turns WHERE turn<?').bind(turn)]);return result}
  catch(e){if(!/UNIQUE|constraint/i.test(String(e?.message)))throw e}
 }
 return {error:'Nhiều người đang nối nhà cùng lúc. Thử lại nhé.',status:503}
}
const pairs=results=>results.map(q=>({from:q.owner,to:q.other,way:q.slot/2}));
// Joins two homes, only while the invitation from `target` still stands.
const join=(db,uid,target,now,name)=>inTurn(db,async()=>{
 const many=async id=>(await db.prepare('SELECT count(*) AS n FROM nest_links WHERE owner=? AND slot IS NOT NULL').bind(id).first()).n;
 const ask=await db.prepare("SELECT 1 AS ok FROM nest_invites WHERE giver=? AND target=? AND state='ask' AND at>?").bind(target,uid,now-links.days*24*hour).first();
 if(!ask)return {result:{error:'Lời mời này không còn nữa.',status:409}};
 if(await many(uid)>=links.max)return {result:{error:'Nhà bạn đã đủ '+links.max+' hàng xóm. Hủy bớt một nhà rồi nhận nhé.',status:409}};
 if(await many(target)>=links.max)return {result:{error:'Nhà '+name+' vừa đủ '+links.max+' hàng xóm rồi.',status:409}};
 // The two homes alone decide it nearly always; all that hang together only if they must.
 const near=pairs((await db.prepare('SELECT owner,other,slot FROM nest_links WHERE slot IN (0,2) AND (owner IN (?1,?2) OR other IN (?1,?2))').bind(uid,target).all()).results);
 let list=near,next=placeLink(near,target,uid);
 if(!next||next.length>1){
  list=pairs((await db.prepare('WITH RECURSIVE c(id) AS (VALUES(?1),(?2) UNION SELECT l.other FROM nest_links l JOIN c ON l.owner=c.id WHERE l.slot IS NOT NULL) SELECT owner,other,slot FROM nest_links WHERE slot IN (0,2) AND owner IN (SELECT id FROM c)').bind(uid,target).all()).results);
  next=placeLink(list,target,uid)
 }
 if(!next)return {result:{error:'Chưa tìm được chỗ cho hai nhà. Thử lại sau nhé.',status:409}};
 const drop=next.slice(0,-1),jobs=[...drop.flatMap(q=>[[q.from,q.to],[q.to,q.from]]).map(v=>db.prepare('DELETE FROM nest_links WHERE owner=? AND other=?').bind(...v))];
 for(const q of next)for(const v of [[q.from,q.to,q.way*2],[q.to,q.from,q.way*2+1]])jobs.push(db.prepare('INSERT INTO nest_links(owner,other,slot,at) VALUES(?,?,?,?)').bind(...v,now));
 for(const id of [uid,target])jobs.push(db.prepare("INSERT OR IGNORE INTO nest_links(owner,other,slot,at) VALUES(?,'',NULL,?)").bind(id,now));
 jobs.push(db.prepare('DELETE FROM nest_invites WHERE giver=?1 AND target=?2 OR giver=?2 AND target=?1').bind(uid,target));
 return {jobs,result:{touched:[...new Set(next.flatMap(q=>[q.from,q.to]))]}}
});
const part=(db,uid,target,now)=>inTurn(db,async()=>{
 if(!await db.prepare('SELECT 1 AS ok FROM nest_links WHERE owner=? AND other=?').bind(uid,target).first())return {result:{touched:[]}};
 return {jobs:[db.prepare('DELETE FROM nest_links WHERE owner=?1 AND other=?2 OR owner=?2 AND other=?1').bind(uid,target),
  // Whoever was left waits before asking again. The one who left may ask at once.
  db.prepare("INSERT OR REPLACE INTO nest_invites(giver,target,state,at) VALUES(?,?,'end',?)").bind(target,uid,now)],result:{touched:[uid,target]}}
});

// d.garden: links, link-ask, link-yes, link-no (also takes back an own one), link-end.
export async function linkVisit(db,d,uid,ownerOf,arenas){
 const now=Date.now(),act=d.garden.slice(5);
 const reply=async()=>answer(await state(db,uid,now));
 if(!act)return reply();
 const one=(sql,...v)=>db.prepare(sql).bind(...v).first();
 const target=await ownerOf(d.target),friend=target&&target!==uid&&await one('SELECT '+nameSql+' AS name FROM player_saves WHERE id=?'+(act==='ask'||act==='yes'?' AND '+home:''),target);
 if(!friend)return error('Nhà này tạm vắng. Mở lại danh sách nhé.',404);
 const own=await one("SELECT json_extract(data,'$.hero') AS hero,"+nameSql+' AS name FROM player_saves WHERE id=? AND '+home,uid);
 if(!own)return error('Dựng nhà của bạn trước rồi nối nhà nhé.',409);
 const me=await publicId(uid),them=await publicId(target),name=cleanName(friend.name,'Tân binh'),mine=cleanName(own.name,'Tân binh');
 // Word to whoever is in Tổ Ấm now. True when the friend heard it there.
 async function tell(news,touched=[]){
  if(!arenas)return false;
  try{
   const r=await arenas.getByName('nest-street').fetch('https://nest.invalid/linked',{method:'POST',body:JSON.stringify({to:them,news,id:me,name:mine,homes:await Promise.all(touched.map(id=>publicId(id)))})});
   return (await r.json()).heard
  }catch{return false}
 }
 async function connect(){
  const done=await join(db,uid,target,now,name);if(done.error)return error(done.error,done.status);
  await tell('yes',done.touched);return reply()
 }
 if(act==='yes')return connect();
 if(act==='end'){
  const done=await part(db,uid,target,now);if(done.error)return error(done.error,done.status);
  if(done.touched.length)await tell('end',done.touched);return reply()
 }
 if(act==='no'){
  await db.batch([db.prepare("UPDATE nest_invites SET state='no',at=? WHERE giver=? AND target=? AND state='ask'").bind(now,target,uid),
   db.prepare("DELETE FROM nest_invites WHERE giver=? AND target=? AND state='ask'").bind(uid,target)]);
  await tell('no');return reply()
 }
 if(act!=='ask')return error('Thao tác chưa hợp lệ.');
 const since=now-links.days*24*hour;
 if(await one('SELECT 1 AS ok FROM nest_links WHERE owner=? AND other=?',uid,target))return reply();
 // Both asked: that is a yes.
 if(await one("SELECT 1 AS ok FROM nest_invites WHERE giver=? AND target=? AND state='ask' AND at>?",target,uid,since))return connect();
 const count=id=>one('SELECT count(*) AS n FROM nest_links WHERE owner=? AND slot IS NOT NULL',id);
 if((await count(uid)).n>=links.max)return error('Nhà bạn đã đủ '+links.max+' hàng xóm. Hủy bớt một nhà rồi mời nhé.',409);
 if((await count(target)).n>=links.max)return error('Nhà '+name+' đã đủ '+links.max+' hàng xóm.',409);
 const last=await one('SELECT state,at FROM nest_invites WHERE giver=? AND target=?',uid,target);
 if(last?.state==='ask'&&last.at>since)return reply();
 const rest=last&&last.state!=='ask'?last.at+links.wait*hour-now:0;
 if(rest>0)return error((last.state==='end'?'Hai nhà vừa hủy liên kết. ':name+' chưa muốn nối nhà. ')+'Mời lại sau '+Math.ceil(rest/hour)+' giờ nữa nhé.',409);
 // One statement, so two taps at once cannot pass the limit.
 await db.prepare("INSERT OR REPLACE INTO nest_invites(giver,target,state,at) SELECT ?1,?2,'ask',?3 WHERE (SELECT count(*) FROM nest_invites WHERE giver=?1 AND state='ask' AND at>?4)<?5").bind(uid,target,now,since,links.asks).run();
 if(!await one("SELECT 1 AS ok FROM nest_invites WHERE giver=? AND target=? AND state='ask' AND at=?",uid,target,now))return error('Bạn đang có '+links.asks+' lời mời chờ trả lời. Rút bớt rồi mời tiếp nhé.',409);
 // Elsewhere in the game it pops up like an invitation to a room, and stays in the list.
 if(!await tell('ask')&&!await invitedLately(db,now,{from:me,target:them,roomCode:linkCode}))
  await sayInLobby(db,now,{from:me,name:mine,hero:own.hero===1?1:0,text:linkInvite,emote:'invite',target:them,targetName:'',roomCode:linkCode});
 return reply()
}
