import {boards,fame,ladderSize,listed} from '../public/fame-rules.js';
import {farmDay} from '../public/farm.js';
import {levelOf} from '../public/experience.js';
import {lookFor} from '../public/closet.js';
import {islandBoards,saved} from './boards.js';
import {publicId} from './kick.js';
import {answer,error,reader} from './responses.js';
import {cleanName,nameSql} from './names.js';

// Sảnh Danh Vọng: who stands on the pedestals. One scan of the saves fills every
// board, and the result is kept in D1 so that a busy evening does not repeat it.
// Ignore the previous eleven-board cache, including its gift targets.
const version=2,cache="id=1 AND json_extract(hidden,'$.version')="+version;
const sumOf=path=>"(SELECT coalesce(SUM(CAST(value AS INTEGER)),0) FROM json_each(data,'$."+path+"'))";
const inSeason=sql=>"(CASE WHEN json_extract(data,'$.islandSeason')>0 THEN "+sql+' ELSE 0 END)';
const island=Object.entries(islandBoards).map(([key,{score,extra}])=>inSeason(score)+' AS '+key+','+extra+' AS '+key+'Extra').join(',');
const scores=`${sumOf('nest.jobs')} AS nest,${saved('nest.level')} AS nestExtra,${island}`;
const columns=`id,${nameSql} AS name,json_extract(data,'$.hero') AS hero,json_extract(data,'$.look') AS look,${saved('xp')} AS xp,${scores}`;
const open="NOT EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked')";
const list=text=>{try{const v=JSON.parse(text);return Array.isArray(v)?v:[]}catch{return []}};

// Private ladder entries are [score, tie-break, account id]. Never return them.
const compare=(a,b)=>b[0]-a[0]||b[1]-a[1]||(a[2]<b[2]?-1:a[2]>b[2]?1:0);
async function heartsNow(db,today){
 const {results}=await db.prepare('SELECT target,count(*) AS n FROM fame_hearts WHERE day>? GROUP BY target').bind(today-fame.days).all();
 return new Map(results.map(r=>[r.target,r.n]))
}
async function build(db,now){
 const {results}=await db.prepare('SELECT '+columns+' FROM player_saves WHERE '+open).bind().all();
 const top={},ladders={};
 for(const {key} of boards){
  const rows=results.filter(p=>p[key]>0).map(p=>[p[key],p[key+'Extra'],p.id,p]).sort(compare);
  ladders[key]=rows.slice(0,ladderSize).map(([value,extra,id])=>[value,extra,id]);
  top[key]=rows.slice(0,listed).map(([value,extra,,p])=>[p,value,extra])
 }
 // Everyone named on a board once, under the public id that rooms and chat use.
 const people={},ids={},known=new Map();
 for(const rows of Object.values(top))for(const [p] of rows)if(!known.has(p)){
  const pid=await publicId(p.id),hero=p.hero===1?1:0;
  known.set(p,pid);ids[pid]=p.id;people[pid]={name:cleanName(p.name,'Tân binh'),hero,look:lookFor(hero,list(p.look)),level:levelOf(p.xp)}
 }
 const shown=Object.fromEntries(Object.entries(top).map(([key,rows])=>[key,rows.map(([p,...rest])=>[known.get(p),...rest])]));
 const body={made:now,players:results.length,people,boards:shown},hidden={version,ids,ladders};
 await db.prepare('INSERT INTO fame_board(id,made,body,hidden) VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET made=excluded.made,body=excluded.body,hidden=excluded.hidden')
  .bind(now,JSON.stringify(body),JSON.stringify(hidden)).run();
 return {body,hidden}
}
async function current(db,now){
 const row=await reader(db)('SELECT made,body,hidden FROM fame_board WHERE '+cache);
 if(row&&now>=row.made&&now-row.made<fame.minutes*60000)return {body:JSON.parse(row.body),hidden:JSON.parse(row.hidden)};
 return build(db,now)
}
// Where the viewer stands on every board, from the save as it is now.
async function standing(db,id,{hidden:{ladders}}){
 const row=await reader(db)('SELECT '+scores+' FROM player_saves WHERE id=? AND '+open,id);
 if(!row)return {};
 const mine={};
 for(const {key} of boards){
  if(!(row[key]>0))continue;
  const own=[row[key],row[key+'Extra'],id],ladder=ladders[key];
  const ahead=ladder.filter(entry=>entry[2]!==id&&compare(entry,own)<0).length;
  mine[key]=[own[0],own[1],ahead===ladderSize?null:ahead+1]
 }
 return mine
}
export async function fameApi(db,id,d){
 if(db.storage)return error('Sảnh Danh Vọng chưa mở ở đây.',503);
 const now=Date.now(),today=farmDay(now),me=await publicId(id),sql=reader(db);
 const sent=async()=>(await db.prepare('SELECT target FROM fame_hearts WHERE day=? AND giver=?').bind(today,id).all()).results.map(r=>r.target);
 if(d.op==='heart'){
  const row=await sql("SELECT json_extract(hidden,'$.ids') AS ids FROM fame_board WHERE "+cache),ids=JSON.parse(row?.ids||'{}');
  const to=typeof d.to==='string'&&Object.hasOwn(ids,d.to)?ids[d.to]:null;
  if(!to)return error('Bảng vừa thay đổi. Hãy vào lại sảnh.',409);
  if(to===id)return error('Tim này để dành tặng người khác nhé.',409);
  // One statement, so two taps at once cannot pass the daily limit.
  await db.prepare('INSERT OR IGNORE INTO fame_hearts(day,giver,target) SELECT ?,?,? WHERE (SELECT count(*) FROM fame_hearts WHERE day=? AND giver=?)<?').bind(today,id,to,today,id,fame.hearts).run();
  const mine=await sent();
  if(!mine.includes(to))return error(fame.hearts?'Hôm nay bạn đã tặng hết tim. Mai quay lại nhé!':'Tặng tim đang tạm đóng.',409);
  if(mine.length===1)await db.prepare('DELETE FROM fame_hearts WHERE day<?').bind(today-90).run();
  const {n}=await sql('SELECT count(*) AS n FROM fame_hearts WHERE target=? AND day>?',to,today-fame.days);
  return answer({to:d.to,hearts:n,left:Math.max(0,fame.hearts-mine.length)})
 }
 const [hearts,board,given]=await Promise.all([heartsNow(db,today),current(db,now),sent()]);
 const {ids}=board.hidden,people=Object.fromEntries(Object.entries(board.body.people).map(([pid,p])=>[pid,{...p,hearts:hearts.get(ids[pid])||0,given:given.includes(ids[pid])}]));
 return answer({...board.body,people,me,mine:await standing(db,id,board),left:Math.max(0,fame.hearts-given.length),now})
}
