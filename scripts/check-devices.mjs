import assert from 'node:assert/strict';

export async function checkDevices(browser,first,url,account,password){
 const second=await browser.newPage({viewport:{width:844,height:390},reducedMotion:'reduce',serviceWorkers:'block'});
 second.setDefaultTimeout(11000);
 const errors=[];
 second.on('pageerror',e=>errors.push(e.message));
 const saved=async p=>p.waitForFunction(()=>document.querySelector('#cardLink')?.textContent.includes('Đã lưu'));
 async function rename(p,value){
  await p.click('#profile');
  await p.fill('#nickname',value);
  await p.click('[data-act=rename]')
 }
 try{
  await saved(first);
  await second.route('**/*',r=>new URL(r.request().url()).origin===url?r.continue():r.abort());
  // The admin scenario deliberately disabled the aquarium for the first
  // device. Simulate a subsequent re-opening on this separate client.
  await second.route(url+'/api/config',async route=>{
   const response=await route.fetch(),data=await response.json();
   data.settings.closed=[];await route.fulfill({response,json:data})
  });
  await second.goto(url+'/');
  await second.fill('#accountName',account);await second.fill('#gamePass',password);
  await second.click('#gate button.sun');
  // As on the first device, wait for the local server's unbundled game modules.
  await second.click('dialog.recovery button',{timeout:30000});
  await saved(second);
  await rename(first,'Mây nhỏ');await saved(first);
  await second.evaluate(()=>window.dispatchEvent(new Event('online')));
  await second.waitForSelector('#profile .fullName:text("Mây nhỏ")');
  await saved(second);
  // A stale outfit preference is independent of a name change. The
  // second client must rebase that write, then publish both to the first.
  await rename(first,'Mây xanh');await saved(first);
  await second.click('#menu [data-act=extras]');await second.click('#modal [data-act=guns]');
  const toggle='[data-act=toggleGun]';
  const previous=await second.innerText(toggle);
  await second.click(toggle);await second.click('#modal .exit');
  await second.waitForSelector('#profile .fullName:text("Mây xanh")');
  await saved(second);
  const synced=first.waitForResponse(r=>r.url().endsWith('/api/profile')&&r.request().postDataJSON()?.op==='latest');
  await first.evaluate(()=>window.dispatchEvent(new Event('online')));
  await synced;
  await first.waitForSelector('#toast:text("Đã cập nhật tiến độ")');
  await first.click('#menu [data-act=extras]');await first.click('#modal [data-act=guns]');
  assert.notEqual(await first.innerText(toggle),previous);
  await first.click('#modal .exit');await saved(first);
  // Both sessions write the same field. The stale version must not win.
  await rename(first,'Bé Mây');await saved(first);
  await rename(second,'Mây hồng');
  await second.waitForSelector('#cardLink:text("Kiểm tra lưu")');
  await second.click('#cardLink');
  second.once('dialog',d=>d.accept());
  await second.click('[data-act=chooseRemote]');
  await second.waitForSelector('#profile .fullName:text("Bé Mây")');
  assert.ok(await second.evaluate(()=>Object.keys(localStorage).some(k=>k.endsWith('.previous'))));
  const photos=await second.evaluate(async()=>{
   const {photoURL,releasePhoto}=await import('/photo-export.js');
   const canvas=document.createElement('canvas');
   canvas.width=24;canvas.height=24;
   const app=await photoURL(canvas,'WebView Anh3Android/3.5.0'),web=await photoURL(canvas,'Chrome');
   releasePhoto(web);return [app.startsWith('data:image/png;base64,'),web.startsWith('blob:')]
  });
  assert.deepEqual(photos,[true,true]);
  // A visit is read-only and uses one snapshot while switching areas.
  let visits=0;
  await second.route('**/api/room',r=>{
   const op=r.request().postDataJSON()?.garden;
   if(op==='list')return r.fulfill({json:{friends:[{id:'b',name:'Bạn'}],gifts:[]}});
   if(op!=='visit')return r.fallback();
   visits++;
   return r.fulfill({json:{charms:{1:2},farm:{nursery:2,hatched:[1,2],harvests:12,variants:[1],
    trip:{id:2,index:0,level:2,ready:Date.now()+30000},homes:[{id:1,level:1,ready:Date.now()+30000}]},reef:{fish:[{key:0,id:0}]},sent:false}})
  });
  if(await second.isVisible('#modal[open] .exit'))await second.click('#modal .exit');
  await second.click('#onlineBar [data-act=visits]');
  await second.click('[data-farm=visit]');
  await second.click('.visitNav [data-farm=visitReef]');
  await second.waitForSelector('.visitReef');
  await second.click('[data-farm=visitFull]');
  assert.equal(await second.isVisible('.visitNav'),false);
  await second.click('[data-farm=visitFull]');
  await second.click('.visitNav [data-farm=visitGarden]');
  await second.waitForSelector('.visitWho #visitTitle:text("Bạn")');
  await second.waitForSelector('.guestShelf');
  assert.ok(await second.locator('.guestShelf').first().evaluate(s=>{
   const {left,right}=s.getBoundingClientRect();
   return Math.abs(s.firstElementChild.getBoundingClientRect().left-left-(right-s.lastElementChild.getBoundingClientRect().right))<2
  }));
  await second.setViewportSize({width:360,height:740});
  await second.click('.visitNav [data-farm=visitLand]');
  await second.waitForSelector('.guestIsland:not([data-arriving]) .livePets');
  assert.equal(await second.locator('.guestIsland .wanderer').count(),1);
  assert.equal(await second.locator('.guestIsland .wanderer:not(.golden)[data-busy][data-index="1"][data-charm="2"]').count(),1);
  assert.match(await second.innerText('.visitSpecies'),/đi xa|chờ về/);
  await second.click('.guestIsland [data-view="-.16"]');
  assert.ok(await second.locator('.guestIsland .petWorld').evaluate(el=>{
   const frame=el.parentNode.getBoundingClientRect(),bounds=el.getBoundingClientRect();
   return bounds.width>=frame.width-4&&bounds.height>=frame.height-4
  }));
  await second.click('.visitLands [data-index="1"]');
  await second.waitForSelector('.guestIsland[data-land="1"] .livePets');
  await second.click('.farmPopup footer [data-farm=dismiss]');
  await second.waitForSelector('#modal',{state:'hidden'});
  await second.waitForSelector('#onlineBar [data-act=visits]');
  assert.equal(visits,1);
  assert.deepEqual(errors,[]);
  console.log('Passed two-device resume, simultaneous edits, APK photo format and full-screen visits.')
 }finally{await second.close()}
}
