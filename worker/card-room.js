import {turnMs} from '../public/turn-clock.js';
import {deal,playCards,expireTurn} from '../public/tien-len.js';
import {answer,error,limit,reader} from './responses.js';
import {addKicked,isKicked,kickGone,kickLater,kickedOut,publicId} from './kick.js';
import {closeChat} from './social.js';
import {openTable,seat,tableCode,tableLife} from './tables.js';

function view(code,s,uid,now){
 const me=s.players.findIndex(p=>p.uid===uid);
 if(me<0)return error('Bạn không ở bàn này.',403);
 const {turn,leader,passed,table,winner,order,last,first,until,seq}=s;
 return answer({code,seq,me,host:s.players.findIndex(p=>p.uid),now,until,turn,leader,passed,table,winner,order,last,first,
  players:s.players.map(({name,uid},i)=>({name,left:!uid,count:s.hands?.[i].length||0})),
  hand:s.hands?.[me]||[],playing:!!s.hands})
}
export async function cardRoom(db,uid,d,makeCode){
 const now=Date.now(),sql=reader(db);
 const {self,refused}=await seat(db,uid,d.op);
 if(refused)return refused;
 if(d.op==='create')return openTable(db,sql,{kind:'tienlen',uid,state:{players:[self],seq:0,chat:crypto.randomUUID(),channel:crypto.randomUUID()},now,makeCode,view});
 const code=tableCode(d.code);
 if(!code)return error('Mã bàn gồm 6 ký tự.');
 for(let i=0;i<4;i++){
  const row=await sql("SELECT state FROM duels WHERE code=? AND kind='tienlen' AND touched>?",code,now-tableLife);
  if(!row)return error('Bàn đã đóng hoặc mã sai.',404);
  let s=JSON.parse(row.state);
  const me=s.players.findIndex(p=>p.uid===uid);
  const active=!!s.hands&&s.winner==null;
  const timedOut=active&&s.until<=now;
  if(me<0){
   if(await isKicked(s.kicked,uid))return error(kickedOut,403);
   if(d.op!=='join')return error('Bạn không ở bàn này.',403);
   if(s.hands||s.players.length>=4)return error('Bàn đã đủ người hoặc đang chơi.',409);
   s.players.push(self)
  }else if(d.op==='leave'&&active&&s.order?.includes(me)){
   // Keep seat indices until the hand ends, but revoke room access now.
   s.players[me].uid=null
  }else if(d.op==='leave'){
   const players=s.players.filter(p=>p.uid&&p.uid!==uid);
   if(!players.length){
    if(await sql("DELETE FROM duels WHERE code=? AND state=? RETURNING code",code,row.state)){
     await closeChat(db,'chat:tienlen:'+code+':'+(s.chat||s.channel));
     return answer({left:true})
    }
    continue
   }
   s={seq:s.seq,players,chat:s.chat||s.channel,channel:crypto.randomUUID(),kicked:s.kicked}
  }else if(timedOut){
   expireTurn(s)
  }else if(d.op==='poll'&&d.delta&&d.seq===s.seq)return answer({seq:s.seq,now});
  else if(d.op==='poll'||d.op==='join')return view(code,s,uid,now);
  else if(d.seq!==s.seq)return error('Bàn vừa thay đổi. Chọn lại nhé.',409);
  else if(d.op==='kick'){
   const guest=s.players[limit(d.seat,3)];
   if(me!==s.players.findIndex(p=>p.uid))return error('Chỉ chủ bàn mới kick được.',403);
   if(active)return error(kickLater,409);
   if(!guest?.uid||guest.uid===uid||guest.name!==d.who)return error(kickGone,409);
   s={seq:s.seq,players:s.players.filter(p=>p.uid&&p!==guest),chat:s.chat||s.channel,channel:crypto.randomUUID(),kicked:addKicked(s.kicked,await publicId(guest.uid))}
  }else if(d.op==='start'&&me===s.players.findIndex(p=>p.uid)&&!active&&s.players.filter(p=>p.uid).length>=2){
   const bytes=crypto.getRandomValues(new Uint32Array(52));
   let n=0;
   Object.assign(s,deal(s.players.filter(p=>p.uid),()=>bytes[n++]/4294967296))
  }else if(d.op!=='move'||!active||!playCards(s,me,d.cards))return error('Chưa đến lượt hoặc bộ bài không hợp lệ.',409);
  s.seq++;
  if(s.hands&&d.op!=='leave')s.until=s.winner==null?now+turnMs:0;
  const ok=await sql("UPDATE duels SET state=?,a=?,touched=? WHERE code=? AND kind='tienlen' AND state=? RETURNING code",JSON.stringify(s),s.players.find(p=>p.uid).uid,now,code,row.state);
  if(ok)return d.op==='leave'?answer({left:true}):view(code,s,uid,now)
 }
 return error('Bàn đang cập nhật. Thử lại nhé.',409)
}
