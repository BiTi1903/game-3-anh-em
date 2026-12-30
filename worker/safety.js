// Blocking and reporting other players. Blocks hold public ids, so a page never
// learns an account. Reports hold accounts, because the owner opens the profile.
import {answer,error} from './responses.js';
import {cleanName,nameSql} from './names.js';
import {reportReasons} from '../public/safety-reasons.js';

const most=100,daily=20,keep=90*86400000;
const valid=id=>typeof id==='string'&&/^[0-9a-f]{10}$/.test(id);
// Everyone kept apart from this player, whichever of the two asked for it.
export const apartSql="(SELECT json_group_array(id) FROM (SELECT other AS id FROM player_blocks WHERE owner=? UNION SELECT owner AS id FROM player_blocks WHERE other=?))";
export async function apartFrom(db,me){
 const row=await db.prepare('SELECT '+apartSql+' AS ids').bind(me,me).first();
 return new Set(JSON.parse(row?.ids||'[]'))
}
export const isApart=async(db,me,other)=>!!await db.prepare('SELECT 1 AS yes FROM player_blocks WHERE (owner=? AND other=?) OR (owner=? AND other=?) LIMIT 1').bind(me,other,other,me).first();

const listOf=async(db,me)=>(await db.prepare('SELECT other AS id,name FROM player_blocks WHERE owner=? ORDER BY at DESC').bind(me).all()).results;
// The words come from the server's own copy, never from the page that reports.
async function wordsOf(db,uid,d,readRoom){
 if(!Number.isSafeInteger(d.message))return '';
 let line;
 if(d.place==='room')line=(await readRoom(db,uid,d)).find(m=>m.id===d.message&&m.from===d.target);
 else if(d.place==='lobby'||d.place==='nest'){
  const row=await db.prepare('SELECT emote,body FROM '+(d.place==='nest'?'nest_chat':'lobby_chat')+' WHERE id=? AND sender=?').bind(d.message,d.target).first();
  if(row)line={...JSON.parse(row.body),emote:row.emote}
 }
 return line?String(line.text||(line.emote?'Sticker '+line.emote:'')).slice(0,80):''
}
export async function safety(db,d,uid,me,{accountOf,readRoom}){
 if(d.garden==='blocks')return answer({blocked:await listOf(db,me)});
 if(!valid(d.target)||d.target===me)return error('Chọn lại người chơi.');
 if(d.garden==='unblock'){
  await db.prepare('DELETE FROM player_blocks WHERE owner=? AND other=?').bind(me,d.target).run();
  return answer({blocked:await listOf(db,me)})
 }
 const other=await accountOf(d.target);
 if(!other)return error('Không tìm thấy người chơi này.',404);
 const now=Date.now();
 if(d.garden==='block'){
  const list=await listOf(db,me);
  if(list.length>=most&&!list.some(p=>p.id===d.target))return error('Danh sách chặn đã đủ '+most+' người. Bỏ chặn bớt nhé.',409);
  const row=await db.prepare('SELECT '+nameSql+' AS name FROM player_saves WHERE id=?').bind(other).first();
  await db.prepare('INSERT INTO player_blocks(owner,other,name,at) VALUES(?,?,?,?) ON CONFLICT(owner,other) DO NOTHING').bind(me,d.target,cleanName(row?.name,'Tân binh'),now).run();
  return answer({blocked:await listOf(db,me)})
 }
 if(!Number.isInteger(d.reason)||d.reason<0||d.reason>=reportReasons.length)return error('Chọn lý do báo cáo.');
 const said=await wordsOf(db,uid,d,readRoom),place=['lobby','nest','room'].includes(d.place)?d.place:'';
 const sent=(await db.prepare('SELECT target,reason,said FROM player_reports WHERE reporter=? AND at>?').bind(uid,now-86400000).all()).results;
 if(sent.some(r=>r.target===other&&r.reason===d.reason&&r.said===said))return answer({reported:true});
 if(sent.length>=daily)return error('Hôm nay bạn đã gửi đủ '+daily+' báo cáo. Bạn vẫn có thể chặn người này.',429);
 await db.prepare('INSERT INTO player_reports(at,reporter,target,reason,place,said) VALUES(?,?,?,?,?,?)').bind(now,uid,other,d.reason,place,said).run();
 await db.prepare('DELETE FROM player_reports WHERE at<?').bind(now-keep).run();
 return answer({reported:true})
}

const page=20;
export async function reportsAdmin(db,device,p){
 if(p.op==='closeReport'){
  if(!Number.isSafeInteger(p.id)||p.id<1||typeof p.closed!=='boolean')return error('Báo cáo không hợp lệ.');
  const row=await db.prepare('UPDATE player_reports SET closed=? WHERE id=? AND EXISTS(SELECT 1 FROM admin_devices WHERE fingerprint=?) RETURNING id').bind(p.closed?Date.now():null,p.id,device).first();
  return row?answer({closed:p.closed}):error('Không tìm thấy báo cáo.',404)
 }
 const before=p.before??Number.MAX_SAFE_INTEGER;
 if(!Number.isSafeInteger(before)||before<1||typeof(p.done??false)!=='boolean')return error('Mốc báo cáo không hợp lệ.');
 const name=who=>'(SELECT '+nameSql+' FROM player_saves WHERE id='+who+')';
 const {results}=await db.prepare('SELECT id,at,reporter,target,reason,place,said,closed,'+name('r.reporter')+' AS reporterName,'+name('r.target')+' AS targetName,'+
  '(SELECT count(DISTINCT reporter) FROM player_reports WHERE target=r.target) AS people FROM player_reports r WHERE id<? AND closed IS '+(p.done?'NOT ':'')+'NULL ORDER BY id DESC LIMIT '+(page+1)).bind(before).all();
 return answer({reports:results.slice(0,page).map(r=>({...r,reason:reportReasons[r.reason]||'Khác',reporterName:cleanName(r.reporterName,'Hồ sơ đã xóa'),targetName:cleanName(r.targetName,'Hồ sơ đã xóa')})),more:results.length>page})
}
