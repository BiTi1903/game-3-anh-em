import assert from 'node:assert/strict';

export async function checkDevices(browser,first,url,account,password){
 const second=await browser.newPage({viewport:{width:844,height:390},reducedMotion:'reduce',serviceWorkers:'block'});
 second.setDefaultTimeout(11000);
 const errors=[];
 second.on('pageerror',e=>errors.push(e.message));
 const openGuns=async p=>{for(const q of ['#map','.gameShelf [data-act=map]','.mapActions [data-act=guns]'])await p.click(q)};
 const saved=async p=>p.waitForFunction(()=>document.querySelector('#cardLink')?.dataset.sync==='saved');
 async function rename(p,value){
  await p.click('#profile');
  await p.fill('#nickname',value);
  await p.click('[data-act=rename]')
 }
 try{
  await saved(first);
  await rename(first,'Mây nhỏ');await saved(first);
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
  await second.waitForSelector('#islandLoad',{state:'detached',timeout:30000});
  await saved(second);
  await second.waitForSelector('#profile .fullName:text("Mây nhỏ")');
  // What the player has read or chosen follows the account, so the same notice stays away.
  await second.waitForTimeout(500);
  assert.equal(await second.locator('dialog.recovery').count(),0);
  // Logging in on a second device supersedes the earlier session like a real online game.
  await first.evaluate(()=>window.dispatchEvent(new Event('online')));
  await first.waitForSelector('[data-act=reenter]');
  // The active device saves automatically with no manual sync actions.
  await openGuns(second);
  const toggle='[data-act=toggleGun]';
  const previous=await second.innerText(toggle);
  await second.click(toggle);await second.click('#modal .exit');
  await saved(second);
  await openGuns(second);
  assert.notEqual(await second.innerText(toggle),previous);
  await second.click('#modal .exit');
  await rename(second,'Bé Mây');await saved(second);
  await second.waitForSelector('#profile .fullName:text("Bé Mây")');
  const photos=await second.evaluate(async()=>{
   const {photoURL,releasePhoto}=await import('/photo-export.js');
   const canvas=document.createElement('canvas');
   canvas.width=24;canvas.height=24;
   const app=await photoURL(canvas,'WebView Anh3Android/3.5.1'),web=await photoURL(canvas,'Chrome');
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
  // A friend who is not on the page is found by name.
  await second.click('#onlineBar .onlineHead');
  await second.fill('.friendsDrawer input','ban');
  await second.click('.fRow:has(b:text-is("Bạn")) [data-plaza-visit]');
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
  await second.waitForSelector('.friendsDrawer .fVisit');
  assert.equal(visits,1);
  // The kicked device can re-enter cleanly and receive the latest progress from the server.
  await first.click('[data-act=reenter]');
  await first.waitForSelector('#accountName');
  await first.fill('#accountName',account);await first.fill('#gamePass',password);
  await first.check('#rememberName');
  await first.click('#gate button.sun');
  await first.waitForSelector('#islandLoad',{state:'detached',timeout:30000});
  await first.waitForSelector('#profile .fullName:text("Bé Mây")');
  assert.deepEqual(errors,[]);
  console.log('Passed two-device resume, simultaneous edits, APK photo format and full-screen visits.')
 }finally{await second.close()}
}
