import {beautyOf,boards,closetOf,crown,fame,listed} from '../public/fame-rules.js';
import {farmDay} from '../public/farm.js';
import {levelOf} from '../public/experience.js';
import {lookFor} from '../public/closet.js';
import {islandBoards,saved} from './boards.js';
import {publicId} from './kick.js';
import {answer,error,reader} from './responses.js';
import {cleanName,nameSql} from './names.js';

// Sảnh Danh Vọng: who stands on the pedestals. One scan of the saves fills every
// board, and the result is kept in D1 so that a busy evening does not repeat it.
const ladderSize=500;
const sumOf=path=>"(SELECT coalesce(SUM(CAST(value AS INTEGER)),0) FROM json_each(data,'$."+path+"'))";
const inSeason=sql=>"(CASE WHEN json_extract(data,'$.islandSeason')>0 THEN "+sql+' ELSE 0 END)';
const island=Object.entries(islandBoards).map(([key,{score,extra}])=>inSeason(score)+' AS '+key+','+extra+' AS '+key+'Extra').join(',');
const columns=`id,${nameSql} AS name,json_extract(data,'$.hero') AS hero,json_extract(data,'$.look') AS look,json_extract(data,'$.purchases') AS purchases,
 ${saved('xp')} AS xp,${saved('guardBest')} AS guard,-CAST(coalesce(json_extract(data,'$.guardBestTime'),0) AS REAL) AS guardExtra,
 ${sumOf('sales')} AS kitchen,${sumOf('nest.jobs')} AS nest,${saved('nest.level')} AS nestExtra,${island}`;
const open="NOT EXISTS(SELECT 1 FROM game_settings WHERE key_name='block:'||player_saves.id AND secret='locked')";
const list=text=>{try{const v=JSON.parse(text);return Array.isArray(v)?v:[]}catch{return []}};

// Score and tie-break of one player on every board.
function measure(row,points,hearts){
 const hero=row.hero===1?1:0,look=lookFor(hero,list(row.look)),given=hearts.get(row.id)||0,arena=points.get(row.id);
 return {hero,look,level:levelOf(row.xp),scores:{
  beauty:[beautyOf(hero,look)+given*fame.heartPoints,given],
  closet:closetOf(list(row.purchases)),
  level:[row.xp,levelOf(row.xp)],
  pvp:[arena?.pts||0,arena?.wins||0],
  ...Object.fromEntries(['guard','nest',...Object.keys(islandBoards)].map(k=>[k,[row[k],row[k+'Extra']]])),
  kitchen:[row.kitchen,0]
 }}
}
async function heartsNow(db,today){
 const {results}=await db.prepare('SELECT target,count(*) AS n FROM fame_hearts WHERE day>? GROUP BY target').bind(today-fame.days).all();
 return new Map(results.map(r=>[r.target,r.n]))
}
async function build(db,now,hearts){
 const [saves,matches]=await Promise.all([
  db.prepare('SELECT '+columns+' FROM player_saves WHERE '+open).bind().all(),
  db.prepare('SELECT player,SUM(points) AS pts,SUM(points=3) AS wins FROM match_points GROUP BY player').bind().all()
 ]);
 const points=new Map(matches.results.map(r=>[r.player,r]));
 const players=saves.results.map(row=>({id:row.id,name:row.name,...measure(row,points,hearts)}));
 const top={},ladders={},glory=new Map();
 for(const {key} of boards){
  const rows=players.filter(p=>p.scores[key][0]>0).sort((a,b)=>b.scores[key][0]-a.scores[key][0]||b.scores[key][1]-a.scores[key][1]||(a.id<b.id?-1:1));
  ladders[key]=rows.slice(0,ladderSize).map(p=>p.scores[key][0]);
  top[key]=rows.slice(0,listed).map(p=>[p,...p.scores[key]]);
  top[key].forEach(([p],i)=>{
   const g=glory.get(p)||[0,0];
   g[0]+=fame.rankPoints[i];g[1]+=Number(!i);glory.set(p,g)
  })
 }
 const honoured=[...glory].filter(([,g])=>g[0]>0).sort(([a,x],[b,y])=>y[0]-x[0]||y[1]-x[1]||b.scores.level[0]-a.scores.level[0]||(a.id<b.id?-1:1));
 ladders[crown.key]=honoured.slice(0,ladderSize).map(([,g])=>g[0]);
 top[crown.key]=honoured.slice(0,listed).map(([p,g])=>[p,...g]);
 // Everyone named on a board once, under the public id that rooms and chat use.
 const people={},ids={},known=new Map();
 for(const rows of Object.values(top))for(const [p] of rows)if(!known.has(p)){
  const pid=await publicId(p.id);
  known.set(p,pid);ids[pid]=p.id;people[pid]={name:cleanName(p.name,'Tân binh'),hero:p.hero,look:p.look,level:p.level}
 }
 const shown=Object.fromEntries(Object.entries(top).map(([key,rows])=>[key,rows.map(([p,...rest])=>[known.get(p),...rest])]));
 const body={made:now,players:players.length,people,boards:shown},hidden={ids,ladders};
 await db.prepare('INSERT INTO fame_board(id,made,body,hidden) VALUES(1,?,?,?) ON CONFLICT(id) DO UPDATE SET made=excluded.made,body=excluded.body,hidden=excluded.hidden')
  .bind(now,JSON.stringify(body),JSON.stringify(hidden)).run();
 return {body,hidden}
}
async function current(db,now,hearts){
 const row=await reader(db)('SELECT made,body,hidden FROM fame_board WHERE id=1');
 if(row&&now>=row.made&&now-row.made<fame.minutes*60000)return {body:JSON.parse(row.body),hidden:JSON.parse(row.hidden)};
 return build(db,now,hearts)
}
// Where the viewer stands on every board, from the save as it is now.
async function standing(db,id,me,{body,hidden},hearts){
 const sql=reader(db),row=await sql('SELECT '+columns+' FROM player_saves WHERE id=?',id);
 if(!row)return {};
 const arena=await sql('SELECT SUM(points) AS pts,SUM(points=3) AS wins FROM match_points WHERE player=?',id);
 const {scores}=measure(row,new Map([[id,arena]]),hearts),mine={};
 for(const {key} of [...boards,crown]){
  const at=body.boards[key].findIndex(r=>r[0]===me),own=scores[key]||body.boards[key][at]?.slice(1);
  if(own?.[0]>0)mine[key]=[...own,at<0?1+hidden.ladders[key].filter(n=>n>own[0]).length:at+1]
 }
 return mine
}
export async function fameApi(db,id,d){
 if(db.storage)return error('Sảnh Danh Vọng chưa mở ở đây.',503);
 const now=Date.now(),today=farmDay(now),me=await publicId(id),sql=reader(db);
 const sent=async()=>(await db.prepare('SELECT target FROM fame_hearts WHERE day=? AND giver=?').bind(today,id).all()).results.map(r=>r.target);
 if(d.op==='heart'){
  const row=await sql("SELECT json_extract(hidden,'$.ids') AS ids FROM fame_board WHERE id=1"),ids=JSON.parse(row?.ids||'{}');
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
 const hearts=await heartsNow(db,today),board=await current(db,now,hearts),given=await sent();
 const {ids}=board.hidden,people=Object.fromEntries(Object.entries(board.body.people).map(([pid,p])=>[pid,{...p,hearts:hearts.get(ids[pid])||0,given:given.includes(ids[pid])}]));
 return answer({...board.body,people,me,mine:await standing(db,id,me,board,hearts),left:Math.max(0,fame.hearts-given.length),now})
}
