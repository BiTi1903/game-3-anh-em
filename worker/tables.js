import {error} from './responses.js';
import {nameOf} from './names.js';

// What the card table and the pool table share: who sits down, and a free code.
export const tableLife=86400000;
export async function seat(db,uid,op){
 if(op!=='create'&&op!=='join')return {};
 const name=await nameOf(db,uid);
 return name?{self:{uid,name,in:Date.now()}}:{refused:error('Đăng nhập để chơi PvP.',401)}
}
export async function openTable(db,sql,{kind,uid,state,now,makeCode,view}){
 await db.prepare('DELETE FROM duels WHERE kind=? AND touched<?').bind(kind,now-tableLife).run();
 for(let i=0;i<5;i++){
  const code=makeCode();
  const ok=await sql("INSERT OR IGNORE INTO duels(code,kind,a,b,state,touched) VALUES(?,?,?,'',?,?) RETURNING code",code,kind,uid,JSON.stringify(state),now);
  if(ok)return view(code,state,uid,now)
 }
 return error('Thử tạo bàn lại nhé.',503)
}
export const tableCode=raw=>{
 const code=String(raw||'').trim().toUpperCase();
 return /^[A-Z0-9]{6}$/.test(code)?code:''
};
