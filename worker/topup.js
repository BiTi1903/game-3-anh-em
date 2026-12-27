import {packs,banks} from '../public/topup-packs.js';
import {allowAttempt,hashText,sessionId,siteKey} from './access.js';
import {answer,error} from './responses.js';
import {limits} from './player-edit.js';
import {nameSql} from './names.js';
import {plain,record} from './settings.js';

// Top-up by bank transfer. The player gets a QR code that carries an order code,
// the bank tells SePay about the money, SePay calls receiveTransfer() and the
// gems go into the save. Nothing a page sends can credit an order.
//
// A transfer is worth its order once: the save, the order and the transfer
// change in one D1 batch, and every statement checks that the order is still
// unpaid. SePay repeats a call until it hears a success, so replays are normal.
const day=86400000,vietnam=7*3600000;
export const today=(now=Date.now())=>Math.floor((now+vietnam)/day);
const letters='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',prefix='DBA';
const pattern=/DBA[2-9A-HJ-NP-Z]{7}/g;
const newCode=()=>prefix+Array.from(crypto.getRandomValues(new Uint8Array(7)),n=>letters[n&31]).join('');

// ---- What the owner set up. The shop is open only after SePay has reached
// this server with the current key, so nobody pays into a dead end.
const rows=['topup','topup-key','topup-seen'];
async function setup(db){
 const {results}=await db.prepare('SELECT key_name,secret FROM game_settings WHERE key_name IN (?,?,?)').bind(...rows).all();
 const found=Object.fromEntries(results.map(r=>[r.key_name,r.secret]));
 const config={on:false,bank:'',account:'',name:'',...(found.topup?JSON.parse(found.topup):{})};
 const [hash,tail,at]=(found['topup-key']||'').split('.');
 const seen=Number(found['topup-seen'])||0;
 return {config,hash,tail:tail||'',issued:Number(at)||0,seen,ready:!!(config.bank&&config.account&&config.name&&hash&&seen)}
}
export async function topupOpen(db){
 const {config,ready}=await setup(db);
 return config.on&&ready
}
const receiver=({bank,account,name})=>({bin:bank,bank:banks[bank]?.[0]||'',account,name});

// ---- Paying out
const add=(k,start)=>`'$.${k}',min(${limits[k]},coalesce(json_extract(data,'$.${k}'),${start})+?)`;
// The receipt lets a page in the middle of a game add the gift to what it holds.
const creditSql="UPDATE player_saves SET data=json_set(data,"+add('gems',30)+','+add('coins',0)+
 ",'$.battleReceipt',json_object('base',rev,'rev',rev+1,'match',?,'delta',json(?))),rev=rev+1 WHERE id=? AND ";
const credit=(db,player,match,gems,coins,guard,...args)=>db.prepare(creditSql+guard)
 .bind(gems,coins,match,JSON.stringify({gems,...(coins?{coins}:{})}),player,...args);

// Days nobody has claimed yet stay owed, also when a card has run out and is
// bought again.
const cardSql=`INSERT INTO topup_cards(player,daily,until,claimed)
 SELECT ?1,?2,?3+?4-1,?3-1 WHERE EXISTS(SELECT 1 FROM topup_orders WHERE code=?5 AND status='wait')
 ON CONFLICT(player) DO UPDATE SET daily=max(topup_cards.daily,?2),
  claimed=CASE WHEN topup_cards.until<?3 THEN ?3-1-(topup_cards.until-topup_cards.claimed) ELSE topup_cards.claimed END,
  until=max(topup_cards.until,?3-1)+?4`;
// Run directly after the guarded update in the same D1 batch. Positive
// revisions identify administrator requests. Negative ones use the next
// journal sequence, even when several transfers share a millisecond.
const automatic=(db,now,summary)=>db.prepare(`INSERT INTO admin_events(at,device,target,revision,summary)
 SELECT ?,'system','topup',-(SELECT coalesce(max(seq),0)+1 FROM admin_events),? WHERE changes()=1`).bind(now,summary);
async function payOrder(db,order,transfer,extra=[]){
 const waiting="EXISTS(SELECT 1 FROM topup_orders WHERE code=? AND status='wait')",now=Date.now();
 const batch=[credit(db,order.player,'topup:'+order.code,order.gems+order.bonus,order.coins,waiting,order.code)];
 if(order.days)batch.push(db.prepare(cardSql).bind(order.player,order.daily,today(now),order.days,order.code));
 const paid=batch.push(db.prepare("UPDATE topup_orders SET status='paid',paid=?,transfer=? WHERE code=? AND status='wait' AND EXISTS(SELECT 1 FROM player_saves WHERE id=topup_orders.player) RETURNING code")
  .bind(now,transfer?.id??null,order.code))-1;
 if(transfer)batch.push(automatic(db,now,'Đã nhận '+dong(order.amount)+' · '+order.code+' · Hồ sơ '+order.player.slice(0,8)+' · Gói '+order.pack));
 if(transfer)batch.push(noteSql(db,transfer,order.code,'done',' WHERE EXISTS(SELECT 1 FROM topup_orders WHERE code=? AND transfer=?)',order.code,transfer.id));
 batch.push(...extra);
 return (await db.batch(batch))[paid].results.length>0
}
const noteSql=(db,t,code,state,guard=' WHERE 1',...args)=>
 db.prepare('INSERT OR IGNORE INTO topup_transfers(id,at,amount,content,reference,code,state) SELECT ?,?,?,?,?,?,?'+guard)
  .bind(t.id,Date.now(),t.amount,t.content,t.reference,code,state,...args);
const findOrder=(db,code)=>db.prepare('SELECT * FROM topup_orders WHERE code=?').bind(code).first();

// ---- The call from SePay
const done=()=>answer({success:true});
// Banks put their own words around the memo and may break it with a space.
export function codesIn(...texts){
 const found=new Set();
 for(const text of texts){
  const upper=String(text||'').toUpperCase();
  for(const s of [upper,upper.replace(/[^A-Z0-9]/g,'')])for(const [code] of s.matchAll(pattern))found.add(code)
 }
 return [...found].slice(0,6)
}
export async function receiveTransfer(req,db){
 if(req.method!=='POST')return error('Yêu cầu không hợp lệ.',405);
 const {hash}=await setup(db);
 const given=/^Apikey\s+(\S{20,200})$/i.exec(req.headers.get('Authorization')||'')?.[1];
 if(!hash||!given||await hashText(given)!==hash)return error('Sai khóa.',401);
 const body=await req.text();
 let d;try{d=body.length<=20000&&JSON.parse(body)}catch{d=null}
 await db.prepare("INSERT OR REPLACE INTO game_settings(key_name,secret) SELECT 'topup-seen',? WHERE EXISTS(SELECT 1 FROM game_settings WHERE key_name='topup-key' AND secret GLOB ?)")
  .bind(String(Date.now()),hash+'.*').run();
 const id=String(d?.id??''),amount=Number(d?.transferAmount);
 if(!record(d)||d.transferType!=='in'||!id||id.length>64||!Number.isSafeInteger(amount)||amount<=0)return done();
 const transfer={id,amount,content:String(d.content||d.description||'').slice(0,300),reference:String(d.referenceCode||'').slice(0,80)};
 const codes=codesIn(d.code,d.content,d.description);
 // Another call for the same money may be running. Look again until this
 // transfer is written down by one of them.
 for(let attempt=0;attempt<4;attempt++){
  if(await db.prepare('SELECT 1 AS seen FROM topup_transfers WHERE id=?').bind(id).first())return done();
  let order=null;
  for(const code of codes)if(order=await findOrder(db,code))break;
  if(!order){
   // Keep only a transfer that may belong to a player who changed the memo.
   // Everything else on this account is the owner's own business.
   const like=codes.length||await db.prepare("SELECT 1 AS near FROM topup_orders WHERE status='wait' AND amount=? AND created>? LIMIT 1").bind(amount,Date.now()-2*day).first();
   if(like)await noteSql(db,transfer,codes[0]||'','lost').run();
   return done()
  }
  if(amount<order.amount){await noteSql(db,transfer,order.code,'short').run();return done()}
  if(order.status==='wait'){
   if(await payOrder(db,order,transfer))return done();
   if(!await db.prepare('SELECT 1 AS ok FROM player_saves WHERE id=?').bind(order.player).first()){await noteSql(db,transfer,order.code,'lost').run();return done()}
   continue
  }
  if(!order.transfer){
   // The owner confirmed this order by hand before the bank's word arrived.
   await db.batch([
    db.prepare('UPDATE topup_orders SET transfer=? WHERE code=? AND transfer IS NULL').bind(id,order.code),
    noteSql(db,transfer,order.code,'done',' WHERE EXISTS(SELECT 1 FROM topup_orders WHERE code=? AND transfer=?)',order.code,id)
   ]);
   continue
  }
  // The same QR code paid a second time buys the pack again, without the gift
  // for a first purchase.
  const again=order.code+'-'+(await hashText(id)).slice(0,10);
  await db.prepare('INSERT OR IGNORE INTO topup_orders(code,player,pack,amount,gems,bonus,coins,days,daily,created) VALUES(?,?,?,?,?,0,?,?,?,?)')
   .bind(again,order.player,order.pack,order.amount,order.gems,order.coins,order.days,order.daily,Date.now()).run();
  await payOrder(db,await findOrder(db,again),transfer)
 }
 return error('Chưa ghi được giao dịch.',503)
}

// ---- The shop
const shown=o=>({code:o.code,pack:o.pack,name:packs[o.pack]?.name||'Gói cũ',amount:o.amount,gems:o.gems,bonus:o.bonus,coins:o.coins,days:o.days,daily:o.daily,status:o.status,at:o.paid||o.created});
async function cardOf(db,player,now){
 const card=await db.prepare('SELECT daily,until,claimed FROM topup_cards WHERE player=?').bind(player).first();
 if(!card)return null;
 const at=today(now);
 return {...card,left:Math.max(0,card.until-at),owed:Math.max(0,Math.min(at,card.until)-card.claimed)}
}
async function shop(db,player){
 const [{config,ready},{results:bought},{results:orders},card]=await Promise.all([setup(db),
  db.prepare("SELECT pack,count(*) AS n FROM topup_orders WHERE player=? AND status='paid' GROUP BY pack").bind(player).all(),
  db.prepare("SELECT * FROM topup_orders WHERE player=? AND (status='paid' OR created>?) ORDER BY created DESC LIMIT 12").bind(player,Date.now()-2*day).all(),
  cardOf(db,player)]);
 const times=Object.fromEntries(bought.map(b=>[b.pack,b.n]));
 return answer({open:config.on&&ready,card,orders:orders.map(shown),
  packs:Object.entries(packs).filter(([id,p])=>p.price>0&&!(p.once&&times[id])).map(([id,p])=>
   ({id,name:p.name,price:p.price,gems:p.gems,bonus:times[id]?0:p.first,coins:p.coins,days:p.days,daily:p.daily,once:!!p.once}))})
}
async function newOrder(db,player,d){
 const {config,ready}=await setup(db);
 if(!config.on||!ready)return error('Cửa hàng nạp đang tạm đóng.',403);
 const pack=typeof d.pack==='string'&&Object.hasOwn(packs,d.pack)?packs[d.pack]:null;
 if(!pack||!pack.price)return error('Gói này không còn bán. Mở lại cửa hàng nhé.',409);
 const before=await db.prepare("SELECT 1 AS paid FROM topup_orders WHERE player=? AND pack=? AND status='paid' LIMIT 1").bind(player,d.pack).first();
 if(pack.once&&before)return error('Mỗi người chỉ mua gói này một lần.',409);
 const {price,gems,coins,days,daily}=pack,bonus=before?0:pack.first;
 // The page says what it showed, so nobody pays for an offer that has changed.
 if(d.price!==price||d.gems!==gems+bonus)return error('Gói này vừa đổi giá hoặc quà. Mở lại cửa hàng để xem.',409);
 const same=[player,d.pack,price,gems,bonus,coins,days,daily];
 // One open order for one offer: two codes would both carry the first gift.
 let order=await db.prepare("SELECT * FROM topup_orders WHERE player=? AND pack=? AND amount=? AND gems=? AND bonus=? AND coins=? AND days=? AND daily=? AND status='wait' ORDER BY created LIMIT 1").bind(...same).first();
 if(order)await db.prepare('UPDATE topup_orders SET created=? WHERE code=?').bind(Date.now(),order.code).run();
 else{
  if(!await allowAttempt(db,await siteKey(db),'topup:'+player,30,3600000))return error('Bạn tạo nhiều đơn quá. Đợi một lát rồi thử lại nhé.',429);
  order=await db.prepare('INSERT INTO topup_orders(player,pack,amount,gems,bonus,coins,days,daily,code,created) VALUES(?,?,?,?,?,?,?,?,?,?) RETURNING *').bind(...same,newCode(),Date.now()).first()
 }
 return answer({order:shown(order),receiver:receiver(config)})
}
async function claim(db,player){
 const now=Date.now(),card=await cardOf(db,player,now);
 if(!card?.owed)return error('Hôm nay đã nhận rồi. Mai quay lại nhé.',409);
 const gems=card.owed*card.daily,to=card.claimed+card.owed;
 const [,moved]=await db.batch([
  credit(db,player,'topup:the-'+to,gems,0,'EXISTS(SELECT 1 FROM topup_cards WHERE player=? AND claimed=?)',player,card.claimed),
  db.prepare('UPDATE topup_cards SET claimed=? WHERE player=? AND claimed=? RETURNING player').bind(to,player,card.claimed),
  automatic(db,now,'Quà thẻ tháng · Hồ sơ '+player.slice(0,8)+' · '+card.owed+' ngày · '+gems+' kim cương')
 ]);
 return moved.results.length?answer({gems}):error('Quà đang được cộng. Đợi một chút nhé.',409)
}
export async function topup(req,db){
 if(req.method!=='POST'||!req.headers.get('content-type')?.includes('application/json'))return error('Yêu cầu không hợp lệ.',405);
 const body=await req.text();
 let d;try{d=body.length<=2000&&JSON.parse(body)}catch{d=null}
 if(!record(d))return error('Dữ liệu không hợp lệ.');
 const player=await sessionId(req,db);
 if(!player)return error('Phiên đã hết hạn. Hãy đăng nhập lại.',401);
 if(d.op==='shop')return shop(db,player);
 if(d.op==='order')return newOrder(db,player,d);
 if(d.op==='claim')return claim(db,player);
 if(d.op==='check'){
  const order=typeof d.code==='string'&&await findOrder(db,d.code);
  return order&&order.player===player?answer({order:shown(order)}):error('Không tìm thấy đơn.',404)
 }
 return error('Yêu cầu không hợp lệ.')
}

// ---- The owner's page. Every request here is already signed by an approved
// device. Each change leaves a line in the history under the request's time,
// so one request can never confirm twice.
const pageSize=20;
const log=(db,device,p,summary,changed=false)=>db.prepare('INSERT INTO admin_events(at,device,target,revision,summary,snapshot) SELECT ?,?,?,?,?,NULL'+(changed?' WHERE changes()=1':'')).bind(Date.now(),device,'topup',p.at,summary);
const dong=n=>n.toLocaleString('vi-VN')+' đồng';
async function overview(db,p){
 const offset=Number.isSafeInteger(p.offset)&&p.offset>=0?p.offset:0,status=p.status==='paid'?'paid':p.status==='wait'?'wait':'';
 const now=Date.now(),midnight=today(now)*day-vietnam;
 const [state,sums,{results:orders},{results:odd}]=await Promise.all([setup(db),
  db.prepare("SELECT coalesce(sum(amount),0) AS total,count(*) AS n,count(DISTINCT player) AS buyers,coalesce(sum(CASE WHEN paid>=?1 THEN amount END),0) AS today,coalesce(sum(CASE WHEN paid>=?2 THEN amount END),0) AS month FROM topup_orders WHERE status='paid'").bind(midnight,midnight-29*day).first(),
  db.prepare('SELECT o.*,'+nameSql+' AS name FROM topup_orders o LEFT JOIN player_saves ON player_saves.id=o.player WHERE (?1=\'\' OR o.status=?1) ORDER BY o.created DESC LIMIT ?2 OFFSET ?3').bind(status,pageSize+1,offset).all(),
  db.prepare("SELECT * FROM topup_transfers WHERE state IN ('lost','short') ORDER BY at DESC LIMIT 30").bind().all()]);
 return answer({...state.config,banks,ready:state.ready,key:state.tail,issued:state.issued,seen:state.seen,sums,odd,
  orders:orders.slice(0,pageSize).map(o=>({...shown(o),player:o.player,by:o.name||'?',manual:o.status==='paid'&&!o.transfer})),more:orders.length>pageSize})
}
const words=(s,max)=>plain(s,max)&&!!s.trim();
export async function topupAdmin(db,device,p){
 if(p.op==='topup')return overview(db,p);
 if(p.op==='topupSave'){
  const {on,bank}=p,account=String(p.account??'').replace(/[\s.-]/g,'').toUpperCase(),name=String(p.name??'').trim().toUpperCase();
  if(typeof on!=='boolean'||!Object.hasOwn(banks,bank)||!/^[0-9A-Z]{4,24}$/.test(account)||!words(name,50))return error('Chọn ngân hàng, nhập số tài khoản và tên chủ tài khoản.');
  const {config,hash,seen}=await setup(db),next={on,bank:String(bank),account,name};
  if(on&&!(hash&&seen))return error('Nối SePay xong mới mở bán được, để tiền vào là người chơi nhận quà ngay.',409);
  const moved=['bank','account','name'].some(k=>config[k]!==next[k]);
  await db.batch([db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) VALUES(?,?)').bind('topup',JSON.stringify(next)),
   log(db,device,p,[moved&&'Tài khoản nhận tiền: '+banks[bank][0]+' ••••'+account.slice(-4),config.on!==on&&(on?'Mở bán gói nạp':'Đóng cửa hàng nạp')].filter(Boolean).join('. ')||'Lưu cài đặt nạp tiền')]);
  return overview(db,p)
 }
 if(p.op==='topupKey'){
  const key=Array.from(crypto.getRandomValues(new Uint8Array(40)),n=>letters[n&31]).join('');
  await db.batch([db.prepare('INSERT OR REPLACE INTO game_settings(key_name,secret) VALUES(?,?)').bind('topup-key',await hashText(key)+'.'+key.slice(-4)+'.'+Date.now()),
   db.prepare('DELETE FROM game_settings WHERE key_name=?').bind('topup-seen'),log(db,device,p,'Tạo khóa SePay mới, đuôi '+key.slice(-4))]);
  return answer({secret:key})
 }
 if(p.op==='topupConfirm'){
  const order=typeof p.code==='string'&&await findOrder(db,p.code);
  if(!order)return error('Không tìm thấy đơn.',404);
  if(!words(p.reason,100))return error('Ghi lý do xác nhận.');
  const paid=order.status==='wait'&&await payOrder(db,order,null,[log(db,device,p,'Xác nhận đã nhận '+dong(order.amount)+' cho đơn '+order.code+' · Hồ sơ '+order.player.slice(0,8)+' · '+p.reason.trim(),true)]);
  return paid?overview(db,p):error('Đơn này đã được cộng rồi.',409)
 }
 if(p.op==='topupSeen'){
  if(typeof p.id!=='string'||!words(p.reason,100))return error('Ghi cách đã xử lý.');
  await db.batch([db.prepare("UPDATE topup_transfers SET state='kept' WHERE id=? AND state IN ('lost','short')").bind(p.id),log(db,device,p,'Đã xử lý khoản chuyển '+p.id.slice(0,20)+' · '+p.reason.trim(),true)]);
  return overview(db,p)
 }
 return error('Dữ liệu không hợp lệ.')
}
