import {turnMs} from '../public/turn-clock.js';
import {rack,physics,strike,step,expireShot,placeCue} from '../public/pool-physics.js';
import {answer,error,reader} from './responses.js';
import {addKicked,isKicked,kickGone,kickLater,kickedOut,publicId} from './kick.js';
import {closeChat} from './social.js';
import {openTable,seat,tableCode,tableLife} from './tables.js';

function view(code,s,uid,now){
 const me=s.players.findIndex(p=>p.uid===uid);
 return answer({code,me,now,until:s.until,seq:s.seq,pockets:s.pockets,players:s.players.map(p=>p.name),
  game:s.game,shot:s.shot,again:s.again,calm:!s.struck&&!s.shot||s.game.winner!=null})
}
function reset(players,pockets,{seq=0,chat,channel,kicked}={}){
 return {players,pockets,seq,chat:chat||channel||crypto.randomUUID(),channel:crypto.randomUUID(),kicked,game:rack(pockets),shot:null,again:[]}
}
export async function poolRoom(db,uid,d,makeCode){
 const now=Date.now(),sql=reader(db);
 const {self,refused}=await seat(db,uid,d.op);
 if(refused)return refused;
 if(d.op==='create')return openTable(db,sql,{kind:'pool',uid,state:reset([self],d.pockets===6?6:8),now,makeCode,view});
 const code=tableCode(d.code);
 if(!code)return error('Mã bàn gồm 6 ký tự.');
 for(let attempt=0;attempt<3;attempt++){
  const row=await sql("SELECT state FROM duels WHERE code=? AND kind='pool' AND touched>?",code,now-tableLife);
  if(!row)return error('Bàn đã đóng hoặc mã sai.',404);
  let s=JSON.parse(row.state);
  const me=s.players.findIndex(p=>p.uid===uid);
  if(me<0){
   if(await isKicked(s.kicked,uid))return error(kickedOut,403);
   if(d.op!=='join')return error('Bạn không ở bàn này.',403);
   if(s.players.length===2)return error('Bàn đã có hai người.',409);
   s.players.push(self)
  }else if(d.op==='leave'){
   if(s.players.length===1){
    if(await sql("DELETE FROM duels WHERE code=? AND kind='pool' AND state=? RETURNING code",code,row.state)){
     await closeChat(db,'chat:pool:'+code+':'+(s.chat||s.channel));
     return answer({left:true})
    }
    continue
   }
   s=reset([s.players[1-me]],s.pockets,s)
  }else if(d.op==='kick'&&s.players.length===2&&!me){
   const guest=s.players[1];
   if(guest.name!==d.who)return error(kickGone,409);
   // Once a ball is struck the frame counts, so it is played to its end.
   if(s.struck&&s.game.winner==null)return error(kickLater,409);
   s=reset([s.players[0]],s.pockets,{...s,kicked:addKicked(s.kicked,await publicId(guest.uid))})
  }else if(s.players.length===2&&s.game.winner==null&&s.until<=now&&now>=(s.shot?.until||0)){
   expireShot(s.game);s.shot=null
  }else if(d.op==='join'||d.op==='poll'){
   if(d.op==='poll'&&s.seq===d.seq)return answer({seq:s.seq,now});
   return view(code,s,uid,now)
  }else{
   const g=s.game;
   if(s.players.length!==2||d.seq!==s.seq||now<s.shot?.until)return error('Bàn vừa thay đổi. Chờ bi dừng nhé.',409);
   if(d.op==='again'&&g.winner!=null){
    if(s.again.includes(me))return view(code,s,uid,now);
    s.again.push(me);
    if(s.again.length===2){
     s={...reset(s.players,s.pockets,s),channel:s.channel};
     s.game.turn=1-g.winner
    }
   }else if(d.op==='strike'&&g.winner==null&&me===g.turn){
    const {dx,dy,place}=d;
    if(place!=null&&!placeCue(g,place.x,place.y))return error('Vị trí bi trắng không hợp lệ.');
    // Accept only the impulse and a legal cue placement. Persist one settled snapshot
    // per shot, never per animation frame. Clients replay from the previous one.
    if(!Number.isFinite(dx)||!Number.isFinite(dy)||Math.hypot(dx,dy)>200||!strike(g,dx,dy))
     return error('Hướng hoặc lực đánh không hợp lệ.');
    s.struck=true;
    let ticks=0;
    while(g.rolling&&ticks<960){physics(g);ticks++}
    if(g.rolling)return error('Thử đánh lại nhé.',409);
    s.shot={dx,dy,place:place?{x:place.x,y:place.y}:undefined,by:me,at:now,until:now+Math.ceil(ticks*step*1000)}
   }else return error('Chưa đến lượt của bạn.',409)
  }
  s.seq++;
  s.until=s.players.length===2&&s.game.winner==null?Math.max(now,s.shot?.until||0)+turnMs:0;
  const finished=d.op==='strike'&&s.game.winner!=null;
  if(finished)s.resultId='pool-'+crypto.randomUUID();
  const state=JSON.stringify(s);
  const save=db.prepare("UPDATE duels SET state=?,a=?,b=?,touched=? WHERE kind='pool' AND code=? AND state=? RETURNING code")
   .bind(state,s.players[0].uid,s.players[1]?.uid||'',now,code,row.state);
  let ok;
  if(finished){
   // Only the winning compare-and-swap can match this unique final snapshot.
   // Both players and the settled table commit together on D1 and local SQLite.
   const points=db.prepare(`INSERT INTO match_points(match_id,player,kind,points)
    SELECT ?,a,'pool',? FROM duels WHERE code=? AND state=?
    UNION ALL SELECT ?,b,'pool',? FROM duels WHERE code=? AND state=?`)
    .bind(s.resultId,s.game.winner===0?3:0,code,state,s.resultId,s.game.winner===1?3:0,code,state);
   const [saved]=await db.batch([save,points]);
   ok=saved.results.length
  }else ok=await save.first();
  if(ok)return d.op==='leave'?answer({left:true}):view(code,s,uid,now)
 }
 return error('Bàn đang cập nhật. Thử lại nhé.',409)
}
