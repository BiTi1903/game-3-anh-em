// The admin outbox is shared. Only letters can enter a player inbox or
// get a receipt. Notices are temporary in-game broadcasts.
import {answer,error,timedAnswer} from './responses.js';
import {plain} from './settings.js';

const textOk=(v,n)=>typeof v==='string'&&v.trim()&&plain(v.replaceAll('\n',' '),n);
const audience="withdrawn IS NULL AND recipient IN ('all',?)";
const visible=audience+" AND kind='letter'";
const cursor=n=>Number.isSafeInteger(n)&&n>0;
const deviceOk='EXISTS(SELECT 1 FROM admin_devices WHERE fingerprint=?)';

// Two seeks on the mailbox index, scoped to the signed-in player and broadcasts.
// The plaza sends only these cursors. Fetch the content via the profile API.
export const mailStampSql=`coalesce((SELECT seq FROM game_mail WHERE recipient=? AND withdrawn IS NULL ORDER BY seq DESC LIMIT 1),0)
 || ':' || coalesce((SELECT seq FROM game_mail WHERE recipient='all' AND withdrawn IS NULL ORDER BY seq DESC LIMIT 1),0) AS mailStamp`;

export async function mailAdmin(db,device,p){
 const now=Date.now();
 if(p.op==='sentMail'){
  const before=p.before??Number.MAX_SAFE_INTEGER;
  if(!cursor(before))return error('Mốc thư không hợp lệ.');
  const {results}=await db.prepare('SELECT seq,recipient,title,body,kind,sent,withdrawn FROM game_mail WHERE seq<? ORDER BY seq DESC LIMIT 21').bind(before).all();
  return answer({messages:results.slice(0,20),more:results.length>20})
 }
 const withdrawing=p.op==='withdrawMail';
 let statement,filter,id;
 if(withdrawing){
  if(!cursor(p.seq))return error('Mã thư không hợp lệ.');
  id=p.seq;filter='seq=?';
  statement=db.prepare('UPDATE game_mail SET withdrawn=? WHERE seq=? AND withdrawn IS NULL AND '+deviceOk+' RETURNING seq').bind(now,id,device)
 }else{
  if(!['letter','notice'].includes(p.kind)||!textOk(p.title,80)||!textOk(p.body,1200)||
     typeof p.id!=='string'||!/^([a-f0-9]{64}|all)$/.test(p.id)||typeof p.sendId!=='string'||!/^[a-f0-9-]{36}$/.test(p.sendId))
   return error('Kiểm tra người nhận, tiêu đề và nội dung thư.');
  id=p.sendId;filter='send_id=?';
  statement=db.prepare(`INSERT INTO game_mail(send_id,recipient,kind,title,body,sent)
   SELECT ?,?,?,?,?,? WHERE ${deviceOk} AND (?='all' OR EXISTS(SELECT 1 FROM player_saves WHERE id=?))
   ON CONFLICT(send_id) DO NOTHING RETURNING seq`).bind(id,p.id,p.kind,p.title.trim(),p.body.trim(),now,device,p.id,p.id)
 }
 // Separate audit revisions for sending and withdrawing. Keep text out of the audit log.
 const log=db.prepare(`INSERT INTO admin_events(at,device,target,revision,summary)
  SELECT ?,?,'mail',seq*2+?,? || CASE kind WHEN 'notice' THEN 'thông báo' ELSE 'thư' END ||
  ' #' || seq || ' · ' || CASE recipient WHEN 'all' THEN 'Toàn máy chủ' ELSE substr(recipient,1,8) END
  FROM game_mail WHERE ${filter} AND changes()=1`).bind(now,device,+withdrawing,withdrawing?'Thu hồi ':'Gửi ',id);
 const [result]=await db.batch([statement,log]);
 return result.results.length?answer({seq:result.results[0].seq}):error(withdrawing?'Thư đã thu hồi hoặc không còn tồn tại.':'Thư đã gửi hoặc người nhận không còn tồn tại. Kiểm tra thư đã gửi.',409)
}

export async function inbox(db,uid,p){
 if(p.op==='readMail'){
  if(!cursor(p.seq))return error('Mã thư không hợp lệ.');
  const row=await db.prepare(`INSERT INTO mail_reads(player,mail,opened)
   SELECT ?,seq,? FROM game_mail WHERE seq=? AND ${visible} ON CONFLICT(player,mail) DO NOTHING RETURNING mail`)
   .bind(uid,Date.now(),p.seq,uid).first();
  if(!row&&!await db.prepare('SELECT 1 FROM game_mail WHERE seq=? AND '+visible).bind(p.seq,uid).first())return error('Thư không còn trong hộp thư.',404);
  return timedAnswer({read:true})
 }
 const before=p.before??Number.MAX_SAFE_INTEGER;
 if(!cursor(before))return error('Mốc thư không hợp lệ.');
 const unread='NOT EXISTS(SELECT 1 FROM mail_reads r WHERE r.player=? AND r.mail=game_mail.seq)';
 if(p.op==='mailBadge'){
  const after=cursor(p.after)?p.after:0;
  const [letters,news,stamp]=await db.batch([
   db.prepare(`SELECT seq FROM game_mail WHERE ${visible} AND ${unread} ORDER BY seq DESC LIMIT 10`).bind(uid,uid),
   db.prepare(`SELECT seq,title,body,sent FROM game_mail WHERE ${audience} AND kind='notice' AND sent>? AND seq>?
    ORDER BY seq DESC LIMIT 5`).bind(uid,Date.now()-86400000,after),
   db.prepare('SELECT '+mailStampSql).bind(uid)
  ]);
  return timedAnswer({mailStamp:stamp.results[0].mailStamp,count:letters.results.length,notices:news.results.reverse()})
 }
 // Filter before pagination so an unread letter can be found beyond page one.
 const only=p.unread===true;
 const {results}=await db.prepare(`SELECT seq,title,body,kind,sent,${only?'1':unread} AS unread
  FROM game_mail WHERE ${visible} AND seq<?${only?' AND '+unread:''} ORDER BY seq DESC LIMIT 21`)
  .bind(...(only?[uid,before,uid]:[uid,uid,before])).all();
 return timedAnswer({messages:results.slice(0,20),more:results.length>20})
}
