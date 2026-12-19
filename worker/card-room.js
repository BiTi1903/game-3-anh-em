import {deal,playCards} from '../public/tien-len.js';
import {answer,error} from './responses.js';

const clock=30000;
function view(code,s,uid,now){
 const me=s.players.findIndex(p=>p.uid===uid);
 if(me<0)return error('Bạn không ở bàn này.',403);
 const {turn,leader,passed,table,winner,first,until,seq}=s;
 return answer({code,seq,me,now,until,turn,leader,passed,table,winner,first,
  players:s.players.map(({name},i)=>({name,count:s.hands?.[i].length||0})),
  hand:s.hands?.[me]||[],playing:!!s.hands})
}
export async function cardRoom(db,uid,d,makeCode){
 const now=Date.now(),sql=(query,...args)=>db.prepare(query).bind(...args).first();
 let self;
 if(d.op==='create'||d.op==='join'){
  const row=await sql("SELECT json_extract(data,'$.name') AS name FROM player_saves WHERE id=?",uid);
  if(!row)return error('Đăng nhập để chơi PvP.',401);
  self={uid,name:String(row.name||'Bạn chơi').replace(/[<>]/g,'').slice(0,14)}
 }
 if(d.op==='create'){
  await db.prepare("DELETE FROM duels WHERE kind='tienlen' AND touched<?").bind(now-86400000).run();
  const s={players:[self],seq:0,channel:crypto.randomUUID()};
  for(let i=0;i<5;i++){
   const code=makeCode();
   const ok=await sql("INSERT OR IGNORE INTO duels(code,kind,a,b,state,touched) VALUES(?,'tienlen',?,'',?,?) RETURNING code",code,uid,JSON.stringify(s),now);
   if(ok)return view(code,s,uid,now)
  }
  return error('Thử tạo bàn lại nhé.',503)
 }
 const code=String(d.code||'').trim().toUpperCase();
 if(!/^[A-Z0-9]{6}$/.test(code))return error('Mã bàn gồm 6 ký tự.');
 for(let i=0;i<4;i++){
  const row=await sql("SELECT state FROM duels WHERE code=? AND kind='tienlen' AND touched>?",code,now-86400000);
  if(!row)return error('Bàn đã đóng hoặc mã sai.',404);
  let s=JSON.parse(row.state);
  const me=s.players.findIndex(p=>p.uid===uid);
  const active=!!s.hands&&s.winner==null;
  const timedOut=active&&s.until<=now;
  if(me<0){
   if(d.op!=='join')return error('Bạn không ở bàn này.',403);
   if(s.hands||s.players.length>=4)return error('Bàn đã đủ người hoặc đang chơi.',409);
   s.players.push(self)
  }else if(d.op==='leave'){
   // A departure ends the hand, never expose or reuse the departed hand.
   const players=s.players.filter(p=>p.uid!==uid);
   if(!players.length){
    if(await sql("DELETE FROM duels WHERE code=? AND state=? RETURNING code",code,row.state))return answer({left:true});
    continue
   }
   s={seq:s.seq,players,channel:crypto.randomUUID()}
  }else if(timedOut){
   playCards(s,s.turn,s.table?[]:[s.hands[s.turn][0]])
  }else if(d.op==='poll'&&d.delta&&d.seq===s.seq)return answer({seq:s.seq,now});
  else if(d.op==='poll'||d.op==='join')return view(code,s,uid,now);
  else if(d.seq!==s.seq)return error('Bàn vừa thay đổi. Chọn lại nhé.',409);
  else if(d.op==='start'&&me===0&&!active&&s.players.length>=2){
   const bytes=crypto.getRandomValues(new Uint32Array(52));
   let n=0;
   Object.assign(s,deal(s.players,()=>bytes[n++]/4294967296))
  }else if(d.op!=='move'||!active||!playCards(s,me,d.cards))return error('Chưa đến lượt hoặc bộ bài không hợp lệ.',409);
  s.seq++;
  if(s.hands)s.until=now+clock;
  const ok=await sql("UPDATE duels SET state=?,a=?,touched=? WHERE code=? AND kind='tienlen' AND state=? RETURNING code",JSON.stringify(s),s.players[0].uid,now,code,row.state);
  if(ok)return d.op==='leave'?answer({left:true}):view(code,s,uid,now)
 }
 return error('Bàn đang cập nhật. Thử lại nhé.',409)
}
