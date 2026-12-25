import {turnMs} from '../public/turn-clock.js';
import {poolRoom} from './pool-room.js';
import {cardRoom} from './card-room.js';
import {lookFor} from '../public/closet.js';
import {side,winningLine} from '../public/caro.js';
import {mazeLevels} from '../public/arena-config.js';
import {levels} from '../public/farm.js';
import {oldScores,scoreRule} from '../public/farm-catalog.js';
import {sessionId} from './access.js';
import {answer,error} from './responses.js';
import {addKicked,isKicked,kickGone,kickLater,kickedOut,publicId} from './kick.js';
import {closeChat} from './social.js';
import {cleanName,nameSql,shownName} from './names.js';
const single=(db,q,...v)=>db.prepare(q).bind(...v).first();
const update=(db,q,...v)=>db.prepare(q).bind(...v).run();
// One row per participant per game. Repeated polls and concurrent finishes are idempotent.
export async function recordPoints(db,mid,kind,players,winner){
 if(players.length<2||players.some(p=>!p?.uid)||new Set(players.map(p=>p.uid)).size!==players.length)return;
 if(winner!==-1&&!players.some(p=>p.id===winner))return;
 const params=players.flatMap(p=>[mid,p.uid,kind,winner===-1?1:p.id===winner?3:0]);
 const inserted=await update(db,'INSERT OR IGNORE INTO match_points(match_id,player,kind,points) VALUES '+players.map(()=>'(?,?,?,?)').join(','),...params);
 if(db.storage&&inserted.changes){
  db.storage.queuePoints(params);
  await db.storage.flush()
 }
}
const pageSize=20;
function rankPage(result,mode,offset){
 const data=JSON.parse(result.rows).map(r=>({...r,name:cleanName(r.name)}));
 const self=data.find(r=>r.me)||null;
 const page=data.filter(r=>r.inPage).map(({inPage,...row})=>row);
 const rows=page.slice(0,pageSize);
 // Older clients expect a separate last row for a viewer outside the top 20.
 if(offset===undefined&&self&&!rows.some(r=>r.me))rows.push(self);
 if(self)delete self.inPage;
 return answer({mode,rows,self,nextOffset:page.length>pageSize?(offset??0)+pageSize:null})
}
// Progress on each island comes from the save the server has already replayed.
// Ties on the score fall back to the second value. Reads scan the saves on
// purpose: an index here would add row writes to every autosave.
const saved=path=>"CAST(coalesce(json_extract(data,'$."+path+"'),0) AS INTEGER)";
const listed=path=>"coalesce(json_array_length(data,'$."+path+"'),0)";
// A save its owner has not opened since the points changed is shown on today's scale.
const oldScore=oldScores.toReversed().map(([from,points,each])=>'WHEN '+saved('farm.harvests')+'>='+from+' THEN '+points+'+('+saved('farm.harvests')+'-'+from+')*'+each).join(' ');
const islandBoards={
 farm:{score:'(CASE WHEN '+saved('farm.scoreRule')+'='+scoreRule+' THEN '+saved('farm.harvests')+' '+oldScore+' ELSE 0 END)',extra:saved('farm.delivered')},
 // Every pet starts at level 1 and gains one for each threshold its meals reach.
 pets:{score:listed('farm.hatched'),extra:listed('farm.hatched')+"+coalesce((SELECT SUM("+
  levels.slice(1).map(n=>'(value>='+n+')').join('+')+") FROM json_each(data,'$.farm.fed')),0)"},
 // Count species the way the tank does: those met before plus those kept now.
 fish:{score:"(SELECT count(*) FROM (SELECT value FROM json_each(data,'$.aquarium.seen') UNION "+
  ['fish','reserve'].map(list=>"SELECT json_extract(value,'$.id') FROM json_each(data,'$.aquarium."+list+"')").join(' UNION ')+'))',
  extra:saved('aquarium.rank')+'+1'}
};
async function ranking(db,id,kind,offset){
 const start=offset??0,end=start+pageSize+1;
 if(!Number.isSafeInteger(end)||!Number.isSafeInteger(start)||start<0||offset===null)return error('Trang không hợp lệ.');
 if(['color','mazeSolo','guard'].includes(kind)){
  // Vườn Hộ Vệ keeps its best endless run as waves and seconds.
  const cleared=kind==='guard'?saved('guardBest'):kind==='color'
   ?"CAST(coalesce(json_extract(data,'$.colorBest'),0) AS INTEGER)"
   :"CAST(coalesce(json_extract(data,'$.mazeStages'),(CASE WHEN json_extract(data,'$.gardenTimes.solo1')>0 THEN 1 ELSE 0 END)+(CASE WHEN json_extract(data,'$.gardenTimes.solo2')>0 THEN 1 ELSE 0 END)+(CASE WHEN json_extract(data,'$.gardenTimes.solo3')>0 THEN 1 ELSE 0 END)) AS INTEGER)";
  // Records from when there were more gardens count as all of the open ones.
  const stageExpr=kind!=='mazeSolo'?cleared:'min('+cleared+','+mazeLevels.length+')';
  const timeExpr=kind==='guard'?"CAST(coalesce(json_extract(data,'$.guardBestTime'),0) AS REAL)":kind==='color'
   ?"CAST(coalesce(json_extract(data,'$.colorBestTime'),0) AS REAL)"
   :"CAST(coalesce(json_extract(data,'$.mazeBestTime'),round((coalesce(json_extract(data,'$.gardenTimes.solo1'),0)+coalesce(json_extract(data,'$.gardenTimes.solo2'),0)+coalesce(json_extract(data,'$.gardenTimes.solo3'),0))/1000.0,1)) AS REAL)";
  // Rank the indexed prefix, including earlier ties, before selecting this page.
  // Fetch full profiles only for the page, one lookahead row and the viewer.
  const query=`WITH leaders AS (
    SELECT id AS player,${stageExpr} AS stages,${timeExpr} AS sec,
     CASE WHEN ${timeExpr}>0 THEN ${timeExpr} ELSE 999999 END AS duration
    FROM player_saves WHERE ${cleared}>0 ORDER BY stages DESC,duration,id LIMIT ?
   ), ranked AS (
    SELECT player,stages,sec,rank() OVER (ORDER BY stages DESC,duration) pos,
     row_number() OVER (ORDER BY stages DESC,duration,player) seq FROM leaders
    UNION ALL
    SELECT me.id,me.stages,me.sec,1+(SELECT count(*) FROM player_saves WHERE ${cleared}>0 AND
     (${stageExpr}>me.stages OR (${stageExpr}=me.stages AND CASE WHEN ${timeExpr}>0 THEN ${timeExpr} ELSE 999999 END<me.duration))),0
    FROM (SELECT id,${stageExpr} stages,${timeExpr} sec,CASE WHEN ${timeExpr}>0 THEN ${timeExpr} ELSE 999999 END duration
      FROM player_saves WHERE id=? AND ${cleared}>0) me WHERE me.id NOT IN (SELECT player FROM leaders)
   )
   SELECT json_group_array(json_object('rank',pos,'name',${nameSql},'hero',json_extract(data,'$.hero'),'stages',stages,'time',sec,'me',player=?,'inPage',seq>?)) AS rows
   FROM (SELECT ranked.*,p.data FROM ranked JOIN player_saves p ON p.id=player WHERE seq>? OR player=? ORDER BY pos,player)`;
  return rankPage(await single(db,query,end,id,id,start,start,id),'stage',offset)
 }
 if(Object.hasOwn(islandBoards,kind??'')){
  const {score,extra}=islandBoards[kind];
  // Saves from before the islands restarted join once their owner opens one.
  const query=`WITH scores AS (
   SELECT id AS player,${score} AS score,${extra} AS extra FROM player_saves
   WHERE json_extract(data,'$.islandSeason')>0 AND ${score}>0
  ), ranked AS (
   SELECT player,score,extra,rank() OVER (ORDER BY score DESC,extra DESC) pos,
    row_number() OVER (ORDER BY score DESC,extra DESC,player) seq FROM scores
  )
  SELECT json_group_array(json_object('rank',pos,'name',${nameSql},'hero',json_extract(data,'$.hero'),'score',score,'extra',extra,'me',player=?,'inPage',seq>? AND seq<=?)) AS rows
  FROM (SELECT ranked.*,p.data FROM ranked JOIN player_saves p ON p.id=player WHERE (seq>? AND seq<=?) OR player=? ORDER BY seq)`;
  return rankPage(await single(db,query,id,start,end,start,end,id),'island',offset)
 }
 const cat=kind??'all';
 if(!['all','caro','bloom','arena','maze','pool'].includes(cat))return error('Bảng xếp hạng không hợp lệ.');
 const query=`WITH scores AS (
 SELECT player,SUM(points) pts,COUNT(*) games,SUM(points=3) wins FROM match_points ${cat==='all'?'':'WHERE kind=?'} GROUP BY player
 ), ranked AS (
 SELECT player,pts,games,wins,rank() OVER (ORDER BY pts DESC,wins DESC) pos,
 row_number() OVER (ORDER BY pts DESC,wins DESC,player) seq FROM scores WHERE EXISTS(SELECT 1 FROM player_saves WHERE id=player))
 SELECT json_group_array(json_object('rank',pos,'name',${nameSql},'hero',json_extract(data,'$.hero'),'pts',pts,'games',games,'wins',wins,'me',player=?,'inPage',seq>? AND seq<=?)) AS rows
 FROM (SELECT ranked.*,p.data FROM ranked JOIN player_saves p ON p.id=player WHERE (seq>? AND seq<=?) OR player=? ORDER BY seq)`;
 const params=cat==='all'?[]:[cat];
 return rankPage(await single(db,query,...params,id,start,end,start,end,id),'pvp',offset)
}
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),i=>'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[i%32]).join('');
const playerAt=(r,id)=>r.a===id?0:r.b===id?1:-1;
function freshRound(kind,n=0,blockBoth=false){
 return {mid:crypto.randomUUID(),kind,n,blockBoth,turn:n%2,board:Array(side*side).fill(0),last:-1,seq:0,
  ready:[false,false],start:0,until:0,winner:null,again:[false,false]}
}
async function results(db,r,s){
 if(s.winner===null||s.cancelled||!r.b)return;
 await recordPoints(db,s.mid,'caro',[{uid:r.a,id:0},{uid:r.b,id:1}],s.winner)
}
export async function duelApi(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 const id=await sessionId(req,db);
 if(!id)return error('Đăng nhập lại để đấu hạng.',401);
 const body=await req.text();if(body.length>32000)return error('Dữ liệu quá lớn.',413);
 let d;try{d=JSON.parse(body)}catch{return error('Dữ liệu không hợp lệ.')}
 if(!d||typeof d!=='object')return error('Dữ liệu không hợp lệ.');
 if(d.op==='rank')return ranking(db,id,d.kind,d.offset);
 if(d.kind==='pool')return poolRoom(db,id,d,makeCode);
 if(d.kind==='tienlen')return cardRoom(db,id,d,makeCode);
 if(!['create','join','find','ready','poll','again','move','leave','kick'].includes(d.op))return error('Thao tác không hợp lệ.');
 const t=Date.now(),kind=d.kind,code=String(d.code||'').toUpperCase();
 const send=(r,{kicked,channel,...s}=JSON.parse(r.state))=>answer({code:r.code,me:playerAt(r,id),now:t,...s});
 if(d.op==='join'||d.op==='find'||d.op==='create'){
  const saved=db.storage?await db.storage.readPlayer(id):await single(db,'SELECT data FROM player_saves WHERE id=?',id);
  if(!saved)return error('Cần đăng nhập.',401);
  const who=JSON.parse(saved.data),hero=who.hero===1?1:0;
  const self={name:cleanName(shownName(who)),hero,look:lookFor(hero,who.look),in:t};
  if(d.op!=='join'&&kind!=='caro')return error('Chọn trò chơi.');
  if(d.op==='join'&&!/^[A-Z0-9]{6}$/.test(code))return error('Mã phòng gồm 6 ký tự.');
  const blockBoth=d.blockBoth===true,fid=await publicId(id);
  if(d.op==='join'){
   const room=await single(db,"SELECT json_extract(state,'$.kicked') AS kicked FROM duels WHERE code=? AND kind='caro'",code);
   if(room?.kicked&&JSON.parse(room.kicked).includes(fid))return error(kickedOut,403)
  }
  if(d.op!=='create'){
   const r=await single(db,`UPDATE duels SET b=?,open=0,touched=?,state=json_set(state,'$.players[1]',json(?))
    WHERE code=(SELECT code FROM duels WHERE kind='caro' AND b IS NULL AND a<>? AND touched>? AND (CASE WHEN ?='join' THEN code=? ELSE open=1 AND kind=? AND NOT EXISTS(SELECT 1 FROM json_each(state,'$.kicked') WHERE value=?) AND coalesce(json_extract(state,'$.blockBoth'),0)=? END)
    ORDER BY touched LIMIT 1) AND b IS NULL RETURNING *`,id,t,JSON.stringify(self),id,t-45000,d.op,code,kind||'',fid,+blockBoth);
   if(r)return send(r);
   if(d.op==='join')return error('Phòng đã đủ người, đã đóng hoặc là phòng của bạn.',404)
  }
  await update(db,'DELETE FROM duels WHERE touched<? OR (a=? AND b IS NULL)',t-86400000,id);
  const state=JSON.stringify({...freshRound(kind,0,blockBoth),channel:crypto.randomUUID(),players:[self]});
  for(let i=0;i<5;i++){
   const k=makeCode();if(/^\d+$/.test(k))continue;
   const r=await single(db,'INSERT OR IGNORE INTO duels(code,kind,a,state,touched,open) VALUES(?,?,?,?,?,?) RETURNING *',k,kind,id,state,t,+(d.op==='find'));
   if(r)return send(r)
  }
  return error('Thử lại nhé.',503)
 }
 const r=await single(db,'SELECT * FROM duels WHERE code=? AND (a=? OR b=?)',code,id,id);
 if(!r){
  const room=await single(db,"SELECT json_extract(state,'$.kicked') AS kicked FROM duels WHERE code=? AND kind='caro'",code);
  return error(await isKicked(JSON.parse(room?.kicked||'null'),id)?kickedOut:'Phòng đã đóng.',404)
 }
 if(r.kind!=='caro')return error('Phòng đã đóng.',404);
 const s=JSON.parse(r.state),me=playerAt(r,id);
 if(d.mid!==s.mid&&d.op!=='poll')return send(r);
 if(s.start&&s.winner===null&&t>=s.until){
  s.winner=1-s.turn;s.reason='Hết giờ'
 }
 if(d.op==='leave'&&!r.b){
  const gone=await single(db,'DELETE FROM duels WHERE code=? AND b IS NULL RETURNING code',code);
  if(gone)await closeChat(db,'chat:caro:'+code+':'+(s.channel||s.mid));
  return gone?answer({left:true}):error('Đã có người vào phòng.',409)
 }
 if(d.op==='kick'){
  if(me)return error('Chỉ chủ phòng mới kick được.',403);
  if(!r.b||s.left||s.players[1]?.name!==d.who)return error(kickGone,409);
  if(s.start&&s.winner===null)return error(kickLater,409);
  await results(db,r,s);
  const next=JSON.stringify({...freshRound(s.kind,0,s.blockBoth),channel:s.channel,players:[s.players[0]],kicked:addKicked(s.kicked,await publicId(r.b))});
  const alone=await single(db,'UPDATE duels SET b=NULL,open=0,state=?,touched=? WHERE code=? AND state=? RETURNING *',next,t,code,r.state);
  return alone?send(alone):error('Phòng vừa cập nhật.',409)
 }
 if(s.winner!==null&&d.op==='again')await results(db,r,s);
 if(d.op==='again'&&s.winner!==null&&!s.left){
  s.again[me]=true;
  if(s.again.every(Boolean))Object.assign(s,freshRound(s.kind,s.n+1,s.blockBoth),{line:null,reason:'',cancelled:false})
 }else if(d.op==='leave'){
  if(s.winner===null){s.winner=1-me;s.reason='Đối thủ đã rời';s.cancelled=!s.start||t<s.start||s.seq<2}
  s.left=true
 }else if(s.winner===null){
  if(d.op==='ready'&&r.b&&!s.start){
   s.ready[me]=true;
   if(s.ready.every(Boolean)){s.start=t;s.until=s.start+turnMs}
  }else if(d.op==='move'){
   if(!s.start||s.kind!=='caro'||s.turn!==me||d.seq!==s.seq||!Number.isInteger(d.i)||s.board[d.i]!==0)return error('Ô đã chọn hoặc chưa đến lượt.',409);
   s.board[d.i]=me+1;s.seq++;s.last=d.i;
   s.line=winningLine(s.board,d.i,s.blockBoth);
   if(s.line)s.winner=me;else if(s.seq===s.board.length)s.winner=-1;
   else{s.turn=1-me;s.until=t+turnMs}

  }
 }
 const state=JSON.stringify(s);
 if(state===r.state&&t-r.touched<8000)return send(r,s);
 const changed=await single(db,'UPDATE duels SET state=?,touched=? WHERE code=? AND state=? RETURNING *',state,t,code,r.state);
 if(!changed)return error('Phòng vừa cập nhật.',409);
 await results(db,changed,s);
 return send(changed,s)
}
