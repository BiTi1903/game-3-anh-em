import {checkDevices} from './check-devices.mjs';
// A real browser and a private local SQLite file. No production requests.
import {DatabaseSync} from 'node:sqlite';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';

export async function checkAdmin(browser){
 const directory=mkdtempSync(join(tmpdir(),'anh3-admin-')),path=join(directory,'local.sqlite');
 const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB_PATH:path,PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});
 let db,page;
 try{
  const [line]=await once(server.stdout,'data',{signal:AbortSignal.timeout(8000)});
  const url='http://127.0.0.1:'+Number(String(line).trim().split(' ').at(-1));
  db=new DatabaseSync(path);
  page=await browser.newPage({viewport:{width:1280,height:768},reducedMotion:'reduce',serviceWorkers:'block'});
  page.setDefaultTimeout(7500);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*',r=>new URL(r.request().url()).origin===url?r.continue():r.abort());
  const click=s=>page.locator(s).first().click();
  const check=async()=>{
   for(const [width,height] of [[320,568],[390,844],[568,320],[1280,768]]){
    await page.setViewportSize({width,height});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width)
    if(await page.locator('dialog[open]').count()){
     assert.ok(await page.locator('dialog[open]').first().evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Dialog overflows at '+width);
     continue
    }
    const menu=page.locator('#menuToggle');
    if(await menu.isVisible())await menu.click();
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('nav button')].every(b=>{
     const r=b.getBoundingClientRect();
     return r.left>=0&&r.right<=innerWidth+1&&r.height>=44&&b.scrollWidth<=b.clientWidth+1
    })),'Menu text overlaps at '+width);
    if(await menu.isVisible()){
     assert.ok(await page.locator('nav').isVisible());
     await page.keyboard.press('Escape');
     assert.ok(!await page.locator('nav').isVisible())
    }
   }
  };
  await page.goto(url+'/admin/');
  await page.waitForSelector('#root:not([inert]) #code');
  const code=await page.textContent('#code');
  assert.match(code,/^[a-f0-9]{64}$/);await check();
  db.prepare('INSERT INTO admin_devices VALUES(?,?)').run(code,Date.now());
  const id='b'.repeat(64);
  db.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(player({name:'Mây'})),Date.now());
  await click('#retry');await page.waitForSelector('#registration');await check();
  await click('nav [data-tab=design]');
  await page.fill('[data-text=welcome]','Xin chào!');
  await page.fill('[data-text=notice]','Thông báo thử');
  await page.selectOption('#theme','ocean');
  await click('nav [data-tab=play]');await click('[data-mode=fish]');await page.fill('[data-name=farm]','Khu vườn');await check();
  await click('nav [data-tab=shop]');await page.locator('[data-price]').first().fill('2345');await check();
  assert.match(await page.textContent('#itemCount'),/ · 1 giá chưa xuất bản$/);
  // The search stays right under the header, whatever height that takes.
  for(const [width,height] of [[320,568],[390,844],[568,320],[1280,768]]){
   await page.setViewportSize({width,height});
   await page.evaluate(()=>window.scrollTo(0,600));
   await page.waitForFunction(()=>{
    const bar=document.querySelector('.stick').getBoundingClientRect(),head=document.querySelector('header').getBoundingClientRect();
    return bar.top>=0&&Math.abs(bar.top-Math.max(0,head.bottom))<=1&&bar.bottom<innerHeight/2
   })
  }
  await click('#customOnly');assert.equal(await page.locator('[data-price]').count(),1);
  // Vườn Hộ Vệ: change one level by its picture and let the machine try it.
  await click('nav [data-tab=guard]');await page.waitForSelector('.levelEdit .pic');
  await click('[data-garden="6"]');await click('[data-garden-level="63"]');
  await page.locator('[data-num="games.guardLevels.63.waves"]').fill('3');
  await click('[data-flag="games.guardLevels.63.foes"][value="0"]');
  assert.equal(await page.locator('[data-garden-level="63"] .pic').count(),1);
  await click('[data-trial=one]');await page.waitForSelector('#trial strong:text("Màn 7-4")');
  assert.match(await page.textContent('#trial'),/thắng \d sao/);await check();
  for(const part of ['plants','foes','rules']){await click(`[data-part=${part}]`);await check()}
  await click('#publish');
  assert.match(await page.locator('#confirm .changes').innerText(),/2\.345 vàng/);
  assert.match(await page.locator('#confirm .changes').innerText(),/quái trong màn\s+Tự chọn[^\n]*Bụng Đói/i);
  await click('#cancel');
  // A second browser publishes one unrelated field. The next confirmation
  // only creates a merged draft. Nothing else changes until reviewed again.
  const concurrent={rev:1,settings:{theme:'auto',registration:true,closed:[],text:{signup:'Đăng ký mới'},labels:{},prices:{}}};
  db.prepare("INSERT INTO game_settings(key_name,secret) VALUES('public-settings-v1',?)").run(JSON.stringify(concurrent));
  await click('#publish');await click('#yes');
  await page.waitForSelector('header small:text("BẢN 1")');
  assert.equal(db.prepare('SELECT count(*) AS count FROM admin_events').get().count,0);
  await click('#publish');await click('#yes');await page.waitForSelector('#actions[hidden]',{state:'attached'});
  const stored=JSON.parse(db.prepare("SELECT secret FROM game_settings WHERE key_name='public-settings-v1'").get().secret);
  assert.equal(stored.settings.text.signup,'Đăng ký mới');assert.equal(stored.rev,2);
  assert.deepEqual(stored.settings.numbers,{'games.guardLevels.63.waves':3,'games.guardLevels.63.foes':1});
  await click('nav [data-tab=people]');await page.fill('#search input','may');await click('#search button');await click('[data-id]');await page.waitForSelector('#player');await check();
  for(let i=0;i<2;i++)await page.selectOption('[name=gift]',{index:1});
  assert.equal(await page.locator('[data-remove]').count(),2);
  await click('[data-remove]');assert.equal(await page.locator('[data-remove]').count(),1);
  await page.fill('[name=coins]','1234');await page.fill('[name=reason]','Hỗ trợ');
  await click('#player .primary');await click('#yes');
  await page.waitForSelector('#player h2+ p:text("Bản 2")');
  assert.equal(JSON.parse(db.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data).coins,1234);
  assert.equal(JSON.parse(db.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data).purchases.length,1);
  // Take back that one change. Gold earned since then stays.
  db.prepare("UPDATE player_saves SET data=json_set(data,'$.coins',1300),rev=rev+1 WHERE id=?").run(id);
  await click('#playerHistory');await page.waitForSelector('.events .line');
  await click('[data-undo]:not([data-whole])');await page.fill('#confirm [name=reason]','Hủy lần sửa thử');await click('#confirm .primary');await page.waitForSelector('#player h2+ p:text("Bản 4")');
  const back=JSON.parse(db.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data);
  assert.equal(back.coins,66+player({}).coins);assert.equal(back.purchases.length,0);
  db.prepare("DELETE FROM admin_events WHERE summary LIKE 'Hoàn tác%'").run();
  // One gift for everyone, counted before it goes out.
  await click('nav [data-tab=people]');await click('#giftAll summary');await page.fill('#gift [name=coins]','500');await page.fill('#gift [name=reason]','Mừng lễ');await check();
  await click('#gift .primary');await page.waitForSelector('#confirmTitle:text("Tặng 1 người?")');await click('#yes');
  await page.waitForSelector('#status:text("Đã tặng 500 vàng cho 1 người.")');
  assert.equal(JSON.parse(db.prepare('SELECT data FROM player_saves WHERE id=?').get(id).data).coins,back.coins+500);
  await click('nav [data-tab=stats]');await page.waitForSelector('.figures');assert.equal(await page.locator('.figures').first().locator('tbody tr').count(),14);await page.waitForSelector('.trend .empty');await check();
  await click('nav [data-tab=people]');await page.waitForSelector('#list .profile');await click('[data-id]');
  await click('#playerHistory');await page.waitForSelector('.events .line');
  assert.equal(await page.locator('.events .line').count(),1);
  assert.equal(await page.locator('[data-restore]').count(),0);
  await click('[data-scope=site]');await page.waitForSelector('[data-restore="2"]');
  await click('[data-restore="0"]');await page.waitForSelector('#confirm .changes');
  await click('#cancel');
  // Selling opens only once an account, a key and a call from SePay are there.
  await click('nav [data-tab=topup]');await page.waitForSelector('#till');await check();
  assert.equal(await page.isDisabled('#topupOpen'),true);
  await page.selectOption('#till [name=bank]','970422');await page.fill('#till [name=account]','0123 456 789');await page.fill('#till [name=name]','Nguyen Van A');
  await click('#till .primary');await page.waitForSelector('#status:text("Đã lưu tài khoản")');
  await click('#topupKey');const secret=await page.textContent('#sepayKey');await click('#yes');await page.waitForSelector('#topupKey:text("Đổi khóa")');
  assert.equal(await page.isDisabled('#topupOpen'),true);
  assert.equal((await page.request.post(url+'/api/topup/sepay',{headers:{Authorization:'Apikey '+secret},data:{id:1,transferType:'in',transferAmount:2000,content:'thu'}})).status(),200);
  await click('#topupCheck');await click('#topupOpen:enabled');await click('#yes');await page.waitForSelector('h2:text("Đang bán gói nạp")');await check();
  await click('#topupOpen');await click('#yes');await page.waitForSelector('h2:text("Chưa bán gói nạp")');
  await click('nav [data-tab=key]');await page.waitForSelector('[data-code]');await check();
  await click('nav [data-tab=history]');await page.waitForSelector('[data-restore="2"]');await check();
  // The owner finds a player by login name and issues a one-time code.
  const lost={account:'quen'+Date.now(),password:'135790'};
  assert.equal((await page.request.post(url+'/api/profile',{data:{op:'new',...lost,data:player({name:'Mây'})}})).status(),200);
  await click('nav [data-tab=people]');await page.waitForSelector('#list .profile');
  await page.fill('#search input',lost.account);await click('#search button');
  await page.waitForFunction(()=>document.querySelectorAll('#list .profile').length===1);
  await click('[data-id]');await page.waitForSelector('#forgotten');await check();
  await click('#checkpoint');await page.fill('#confirm [name=reason]','Trước hỗ trợ');await click('#confirm .primary');
  await click('#playerHistory');await page.fill('#findHistory input','truoc ho tro');await click('#findHistory button');
  await click('#list [data-whole]');await page.waitForSelector('#confirmTitle:has-text("Khôi phục toàn bộ")');
  await click('#cancel');await click('#view [data-id]');
  await click('#forgotten');
  await page.fill('#confirm [name=account]','sai ten');await page.fill('#confirm [name=reason]','Nhắn từ số quen');
  await click('#confirm .primary');await page.waitForSelector('#confirm .wrong:text("không khớp")');
  await page.fill('#confirm [name=account]',lost.account);await click('#confirm .primary');
  const resetCode=await page.textContent('#resetCode');
  assert.match(resetCode,/^([A-HJ-NP-Z2-9]{4}-){2}[A-HJ-NP-Z2-9]{4}$/);await check();
  await click('#yes');await page.waitForSelector('#player h2+ p+ p:text("đang chờ dùng")');
  assert.equal((await page.content()).includes(resetCode),false);
  await click('#writeMail');await page.waitForSelector('#recipient b:has-text("Mây")');
  await page.reload();await page.waitForSelector('#registration');
  // A notice is first reviewed, then sent once. Verify delivery using a
  // real, separate player session later, without a connection to production.
  await click('nav [data-tab=mail]');await page.waitForSelector('#compose');await check();
  await page.selectOption('#compose [name=audience]','all');
  await page.selectOption('#compose [name=kind]','notice');
  await page.fill('#compose [name=title]','Hẹn ở Đảo Mây');
  const notice='Hôm nay có hội chợ. '+'Ghé đảo nhận quà nhé! '.repeat(8)+'Hẹn gặp lúc 19 giờ.';
  await page.fill('#compose [name=body]',notice);
  await click('#compose .primary');await click('#cancel');
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM game_mail').get().n,0);
  await click('#compose .primary');await click('#yes');await page.waitForSelector('[data-withdraw]');
  // Choose by name, then switch to the other player with the same display name by login.
  await page.selectOption('#compose [name=kind]','letter');
  await click('#recipient button:has-text("bbbbbbbb")');
  await page.waitForSelector('#recipient b:has-text("bbbbbbbb")');
  assert.equal(await page.textContent('.sendBar button'),'Xem trước · Mây · bbbbbbbb');
  await click('#recipient button');
  await page.fill('#recipient input',lost.account);
  await page.waitForFunction(()=>document.querySelectorAll('#recipient .matches button').length===1);
  await click('#recipient .matches button:has-text("Mây")');
  await page.fill('#compose [name=title]','Thư cá nhân');
  await page.fill('#compose [name=body]','Gửi riêng');
  await click('#compose .primary');assert.match(await page.textContent('#yes'),/^Gửi cho Mây · [a-f0-9]{8}$/);await click('#yes');
  await page.waitForSelector('#outbox summary:text("Thư cá nhân")');
  const other=db.prepare('SELECT id FROM player_saves WHERE id<>?').get(id);
  assert.equal(db.prepare("SELECT recipient FROM game_mail WHERE title='Thư cá nhân'").get().recipient,other.id);
  await page.selectOption('#compose [name=audience]','all');
  await page.fill('#compose [name=title]','Quà từ đảo');
  await page.fill('#compose [name=body]','Hẹn bạn trên đảo!');
  await click('#compose .primary');await click('#yes');await page.waitForSelector('#outbox summary:text("Quà từ đảo")');
  db.prepare('DELETE FROM admin_devices WHERE fingerprint=?').run(code);
  await click('nav [data-tab=people]');await page.waitForSelector('#retry');
  await page.goto(url+'/');await page.waitForSelector('#gate h1:text("Xin chào!")');
  await page.fill('#accountName',lost.account);await click('#forgot');
  assert.equal(await page.inputValue('dialog.recovery [name=account]'),lost.account);
  await page.fill('dialog.recovery [name=code]',resetCode);
  for(const field of ['password','repeat'])await page.fill(`dialog.recovery [name=${field}]`,'246801');
  await click('dialog.recovery .primary');
  await page.waitForSelector('dialog.recovery p:text("Đã đổi mật khẩu")');
  await click('dialog.recovery .exit');
  for(const [password,status] of [[lost.password,401],['246801',200]])
   assert.equal((await page.request.post(url+'/api/profile',{data:{op:'load',account:lost.account,password}})).status(),status);
  // A regular game profile sees published values, not the admin's private draft.
  const account='user'+Date.now(),password=String(Date.now()).slice(-6);
  const created=await page.request.post(url+'/api/profile',{data:{op:'new',account,password,data:player({name:'Thử'})}});
  assert.equal(created.status(),200);
  await page.fill('#accountName',account);await page.fill('#gamePass',password);
  await page.check('#rememberName');
  await click('#gate button.sun');
  // The local server loads the unbundled game modules on first sign-in.
  await page.waitForSelector('dialog.recovery p:text("Thông báo thử")',{timeout:30000});
  await click('dialog.recovery button');
  assert.equal(await page.locator('body').getAttribute('data-palette'),'ocean');
  await page.waitForSelector('#mailbox i:text("1")');
  for(const [width,height] of [[320,568],[390,844],[844,390],[1280,768]]){
   await page.setViewportSize({width,height});
   const [logo,chat,mail]=await Promise.all(['#brand','.plazaToggle','#mailbox'].map(s=>page.locator(s).first().boundingBox()));
   assert.ok(mail&&mail.width>=44&&mail.height>=44&&mail.x+mail.width<=width,'Mail touch target at '+width);
   assert.ok(await page.locator('#mailbox i').evaluate(el=>{
    const r=el.getBoundingClientRect();
    return r.right<=innerWidth&&r.top>=0&&getComputedStyle(el).backgroundColor==='rgb(219, 32, 74)'&&
     document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('#mailbox')!==null
   }),'Unread badge at '+width);
   if(width<height)assert.ok(logo.x+logo.width<=chat.x,'Chat overlaps brand at '+width)
  }
  const ribbon=page.locator('#mailRibbon');
  // Sent before this player signed in, so it is not theirs to see.
  assert.equal(await ribbon.count(),0);
  const deliver=db.prepare("INSERT INTO game_mail(send_id,recipient,kind,title,body,sent) VALUES(?,'all',?,?,?,?)");
  deliver.run(crypto.randomUUID(),'notice','Tin đảo',notice,Date.now());
  await ribbon.waitFor({timeout:10000});
  assert.ok((await ribbon.textContent()).endsWith(notice));
  assert.equal(await ribbon.locator('button,a,[tabindex]').count(),0);
  assert.ok(await ribbon.evaluate(el=>{
   const r=el.getBoundingClientRect();
   return el.matches(':popover-open')&&!el.closest('#lobby')&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }));
  await page.waitForSelector('#mailbox i:text("1")');
  await click('#mailbox');await click('.mailList nav button:has-text("Chưa đọc")');
  await click('.mailRows summary:has-text("Quà từ đảo")');
  await page.waitForSelector('.mailRows p:text("Hẹn bạn trên đảo!")');
  assert.ok(await ribbon.evaluate(el=>el.matches(':popover-open')&&el.querySelector('b').getAnimations()[0]?.playState==='running'));
  await ribbon.evaluate(el=>el.querySelector('b').getAnimations()[0].finish());
  await ribbon.waitFor({state:'detached'});
  assert.equal(await page.locator('.mailRows summary:has-text("Hẹn ở Đảo Mây")').count(),0);
  await page.waitForSelector('#mailbox i',{state:'hidden'});
  await click('#modal .exit');
  // New deliveries while the player stays in game must not wait for the directory.
  await page.emulateMedia({reducedMotion:'no-preference'});
  deliver.run(crypto.randomUUID(),'notice','Tin trực tiếp','Đang chạy ngang',Date.now());
  await ribbon.waitFor({timeout:10000});
  assert.match(await ribbon.textContent(),/Đang chạy ngang/);
  const start=await ribbon.locator('b').evaluate(el=>el.getBoundingClientRect().x);
  await page.waitForFunction(x=>document.querySelector('#mailRibbon b')?.getBoundingClientRect().x<x-10,start);
  assert.ok(await page.isHidden('#mailbox i'));
  deliver.run(crypto.randomUUID(),'letter','Thư trực tiếp','Thư mới',Date.now());
  await page.waitForSelector('#mailbox i:text("1")',{timeout:10000});
  await click('#mailbox');
  await click('.mailRows summary:has-text("Thư trực tiếp")');
  assert.equal(await page.locator('.mailRows summary').count(),2);
  await page.waitForSelector('#mailbox i',{state:'hidden'});
  await click('#modal .exit');
  await page.emulateMedia({reducedMotion:'reduce'});
  await click('#isles');
  assert.equal(await page.locator('#hobbies [data-act=fish]').isDisabled(),true);
  assert.ok((await page.textContent('#hobbies [data-act=farm]')).includes('Khu vườn'));
  await click('#modal .exit');
  const price=await page.evaluate(async()=>{const {priceOf}=await import('/closet.js');return priceOf(7,9)});
  assert.equal(price,2345);
  await page.evaluate(()=>{import('/purchase.js').then(m=>m.confirmPurchase('Thử',2345,3000)).then(ok=>window.purchase=ok)});
  await page.route(url+'/api/config',r=>r.fulfill({json:{rev:3,settings:{closed:[],prices:{'7:9':3000}}}}));
  await click('dialog.recovery button[value=yes]');
  await page.waitForSelector('dialog.recovery p:text("Giá đã thay đổi")');
  await click('dialog.recovery button');await page.waitForFunction(()=>window.purchase===false);
  await checkDevices(browser,page,url,account,password);
  await page.addInitScript(()=>{
   if(localStorage.getItem('anh3.remember.v1')!=='yes')return;
   window.formFlashed=false;
   new MutationObserver(()=>{
    if(document.querySelector('#accountName'))window.formFlashed=true
   }).observe(document,{childList:true,subtree:true})
  });
  await page.reload();
  await page.waitForSelector('#islandLoad',{state:'detached',timeout:30000});
  assert.equal(await page.evaluate(()=>window.formFlashed),false);
  await page.waitForSelector('#profile .fullName:text("Bé Mây")');
  if(await page.isVisible('dialog.recovery button'))await click('dialog.recovery button');
  // Coming back online never replays or catches up on a notice.
  await page.waitForTimeout(4000);
  assert.equal(await ribbon.count(),0);
  await click('#tools [data-act=settings]');await click('#modal [data-act=signout]');
  await page.waitForSelector('#gamePass');
  assert.equal(await page.inputValue('#gamePass'),'');
  assert.equal(await page.isChecked('#rememberName'),true);
  assert.equal(await page.evaluate(()=>localStorage.getItem('anh3.remember.v1')),null);
  assert.deepEqual(errors,[]);
  console.log('Passed admin device, publishing, player edit and layout checks.')
 }finally{
  await page?.close();db?.close();
  if(server.exitCode===null){const stopped=once(server,'exit');server.kill();await stopped}
  rmSync(directory,{recursive:true,force:true})
 }
}
