import {test} from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {packs} from '../public/topup-packs.js';
import {checksum,qrCode,vietQr} from '../public/vietqr.js';
import {codesIn,today} from '../worker/topup.js';
import game from '../worker/index.js';
import {origin,sandbox} from './fixtures/admin-sandbox.mjs';

const pages='https://biti1903.github.io';
async function shop(){
 const box=await sandbox();box.approve();
 const {sql,post,call,db}=box;
 const made=await post({op:'new',account:'bong',password:'123456',data:player({name:'Bống'})},'profile');
 assert.equal(made.status,200);
 const id=made.session.split('.')[0];
 const ask=(op,args={},session=made.session)=>post({op,...args},'topup',pages,session);
 let key='',next=1000;
 async function bank(content,amount,o={}){
  const body={id:o.id??next++,gateway:'MBBank',transactionDate:'2026-12-25 20:00:00',accountNumber:'0123456789',subAccount:null,code:null,content,transferType:'in',description:'BankAPINotify '+content,transferAmount:amount,accumulated:0,referenceCode:'FT1',...o};
  const r=await game.fetch(new Request(origin+'/api/topup/sepay',{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Apikey '+(o.key??key)},body:JSON.stringify(body)}),{DB:db,D1_FRESH:true});
  return {status:r.status,...await r.json()}
 }
 async function open(){
  key=(await call('topupKey')).secret;
  assert.equal((await bank('thu ket noi',1)).success,true);
  const r=await call('topupSave',{on:true,bank:'970422',account:'0123 456 789',name:'Nguyen Van A'});
  assert.equal(r.status,200,r.error);
 }
 const buy=async pack=>{const p=(await ask('shop')).packs.find(p=>p.id===pack);return ask('order',{pack,price:p.price,gems:p.gems+p.bonus})};
 const save=()=>JSON.parse(sql.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data);
 const rev=()=>sql.prepare('SELECT rev FROM player_saves WHERE id=?').get(id).rev;
 return {...box,id,made,ask,bank,open,buy,save,rev,setKey:k=>{key=k}}
}

test('The shop stays shut until the bank has reached the server with the current key',async()=>{
 const {ask,call,bank,open,post,setKey}=await shop();
 const flag=async()=>(await post({},'config')).topup;
 assert.equal((await ask('shop')).open,false);assert.equal(await flag(),false);
 assert.equal((await ask('order',{pack:'kc20'})).status,403);
 const details={bank:'970422',account:'0123456789',name:'NGUYEN VAN A'};
 assert.equal((await call('topupSave',{on:true,...details})).status,409);
 assert.equal((await bank('x',1)).status,401,'no key has been issued');
 await open();assert.equal(await flag(),true);
 assert.equal((await bank('x',1,{key:'A'.repeat(40)})).status,401);
 // A new key closes the shop until SePay uses it.
 const {secret}=await call('topupKey');
 assert.equal(await flag(),false);assert.equal((await bank('x',1)).status,401);
 setKey(secret);await bank('x',1);assert.equal(await flag(),true);
 for(const bad of [{on:'yes'},{bank:'1'},{account:'<b>'},{name:''}])assert.equal((await call('topupSave',{on:false,...details,...bad})).status,400);
 await call('topupSave',{on:false,...details});assert.equal(await flag(),false)
});

test('A transfer pays its order once, with the first gift, and the save still passes the economy check',async()=>{
 const {ask,bank,open,buy,save,rev,made,post,sql,call}=await shop();await open();
 const start=save().gems,{order,receiver}=await buy('kc20'),{gems,first,price}=packs.kc20;
 assert.deepEqual(receiver,{bin:'970422',bank:'MB Bank',account:'0123456789',name:'NGUYEN VAN A'});
 assert.match(order.code,/^DBA[2-9A-HJ-NP-Z]{7}$/);assert.equal(order.amount,price);
 assert.equal((await buy('kc20')).order.code,order.code,'the open order is used again');
 assert.equal((await ask('order',{pack:'kc20',price:1,gems:gems+first})).status,409);
 const before=rev(),memo='MBVCB.99.'+order.code.toLowerCase()+'.CT tu 0987';
 assert.equal((await bank(memo,price,{id:7})).success,true);
 assert.equal((await bank(memo,price,{id:7})).success,true);
 await Promise.all([bank(memo,price,{id:7}),bank(memo,price,{id:7})]);
 const journal=await call('history',{scope:'topup',before:999,query:order.code});
 assert.equal(journal.events.length,1);assert.equal(journal.events[0].device,'system');
 assert.equal(save().gems,start+gems+first);assert.equal(rev(),before+1);
 assert.deepEqual(save().battleReceipt,{base:before,rev:before+1,match:'topup:'+order.code,delta:{gems:gems+first}});
 assert.equal((await ask('check',{code:order.code})).order.status,'paid');
 // The bought gems can be spent in the next save.
 const data=save();delete data.battleReceipt;data.gems-=200;data.coins+=6000;
 assert.equal((await post({op:'save',rev:rev(),data},'profile',pages,made.session)).status,200);
 // The same code paid again is worth the pack without the first gift.
 const held=save().gems;await bank(memo,price,{id:8});
 assert.equal(save().gems,held+gems);
 assert.equal((await ask('shop')).packs.find(p=>p.id==='kc20').bonus,0);
 assert.equal(sql.prepare("SELECT count(*) AS n FROM topup_transfers WHERE state='done'").get().n,2)
});

test('Short, unknown and outgoing transfers credit nobody and wait for the owner when they may be a purchase',async()=>{
 const {bank,open,buy,save,call,ask}=await shop();await open();
 const start=save(),{order}=await buy('kc50');
 await bank(order.code,order.amount-1000,{id:1});
 await bank('an trua',order.amount,{id:2});
 await bank('luong thang 12',12345678,{id:3});
 await bank(order.code,order.amount,{id:4,transferType:'out'});
 await bank(order.code,'-5',{id:5});
 assert.deepEqual([save().gems,save().coins],[start.gems,start.coins]);
 const page=await call('topup');
 assert.deepEqual(page.odd.map(t=>[t.id,t.state]).sort(),[['1','short'],['2','lost']]);
 assert.equal(page.orders[0].by,'Bống');assert.equal(page.sums.total,0);
 assert.equal((await call('topupSeen',{id:'1',reason:'Đã hoàn tiền'})).odd.length,1);
 // The owner sees the money in the bank app and confirms. The bank's own word
 // about it may still come and must not pay twice.
 assert.equal((await call('topupConfirm',{code:order.code,reason:''})).status,400);
 const done=await call('topupConfirm',{code:order.code,reason:'Có trong app ngân hàng'});
 assert.equal(done.sums.total,order.amount);assert.equal(done.orders[0].manual,true);
 assert.equal((await call('topupConfirm',{code:order.code,reason:'Lần nữa'})).status,409);
 const paid=save().gems;assert.equal(paid,start.gems+order.gems+order.bonus);
 await bank(order.code,order.amount,{id:9});assert.equal(save().gems,paid);
 assert.equal((await call('topup')).orders[0].manual,false);
 assert.match((await call('history',{before:999})).events.map(e=>e.summary).join(),/Xác nhận đã nhận 50\.000 đồng/);
 assert.equal((await ask('check',{code:order.code},'')).status,401)
});

test('The starter pack sells once and the monthly card keeps every unclaimed day',async()=>{
 const {bank,open,buy,save,ask,sql,id}=await shop();await open();
 const starter=(await buy('tanthu')).order,before=save();
 await bank(starter.code,starter.amount);
 assert.deepEqual([save().gems-before.gems,save().coins-before.coins],[packs.tanthu.gems,packs.tanthu.coins]);
 assert.ok(!(await ask('shop')).packs.some(p=>p.id==='tanthu'));
 assert.equal((await ask('order',{pack:'tanthu',price:starter.amount,gems:starter.gems})).status,409);
 const {gems,days,daily}=packs.thethang,pay=async()=>{const {order}=await buy('thethang');await bank(order.code,order.amount)};
 let held=save().gems;await pay();assert.equal(save().gems,held+gems);
 let {card}=await ask('shop');assert.deepEqual([card.left,card.owed],[days-1,1]);
 assert.equal((await ask('claim')).gems,daily);assert.equal((await ask('claim')).status,409);
 // Five days away, then an extension: nothing is lost.
 const shift=n=>sql.prepare('UPDATE topup_cards SET until=until-?,claimed=claimed-? WHERE player=?').run(n,n,id);
 shift(5);({card}=await ask('shop'));assert.deepEqual([card.left,card.owed],[days-6,5]);
 await pay();({card}=await ask('shop'));assert.deepEqual([card.left,card.owed],[2*days-6,5]);
 // Bought again long after it ran out: the owed days stay, and new ones start today.
 shift(200);({card}=await ask('shop'));const owed=card.owed;assert.equal(owed,2*days-1);
 await pay();({card}=await ask('shop'));assert.deepEqual([card.left,card.owed],[days-1,owed+1]);
 held=save().gems;await Promise.all([ask('claim'),ask('claim')]);
 assert.equal(save().gems,held+(owed+1)*daily);
 assert.equal(sql.prepare('SELECT claimed FROM topup_cards').get().claimed,today())
});

test('The memo survives what banks do to it, and the QR code follows VietQR',()=>{
 assert.deepEqual(codesIn('Chuyen tien dba2345 678.'),['DBA2345678']);
 assert.deepEqual(codesIn('DBA0O1I234','abc',null),[]);
 // The example that Napas publishes, with its checksum.
 const sample='00020101021238570010A00000072701270006970403011300110123456780208QRIBFTTA530370454061800005802VN62340107NPS68690819thanh toan don hang6304';
 assert.equal(checksum(sample),'2E2E');
 const text=vietQr({bin:'970403',account:'0011012345678',amount:180000,memo:'DBA2345678'});
 assert.ok(text.startsWith(sample.slice(0,sample.indexOf('6234')))&&text.includes('62140810DBA2345678'));
 for(const [n,size] of [[10,21],[60,33],[120,45],[200,57]])assert.equal(qrCode('A'.repeat(n)).length,size)
});
