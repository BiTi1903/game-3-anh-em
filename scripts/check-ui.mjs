import {checkAdmin} from './check-admin.mjs';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {launchBrowser,origin,site,home,dir,localRoutes,openIsle} from './local-pages.mjs';

const browser=await launchBrowser();
const sizes=[{width:320,height:568},{width:568,height:320}];
try{
 const page=await browser.newPage({viewport:sizes[0],isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 const navigations=[],scripts=[];
 await localRoutes(page,navigations,scripts);
 const input=await page.context().newCDPSession(page);
 const touch=(type,points=[])=>input.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
 const click=q=>page.locator(q).first().click();
 async function reachable(q){
  await page.locator(q).first().waitFor();
  for(const viewport of sizes){
   await page.setViewportSize(viewport);
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
   const bad=await page.locator(q).evaluateAll(elements=>elements.filter(el=>{
    const {left,top,width,height}=el.getBoundingClientRect();
    const hit=document.elementFromPoint(left+width/2,top+height/2);
    return !hit||!el.contains(hit)
   }).map(el=>el.outerHTML.slice(0,100)));
   assert.deepEqual(bad,[],viewport.width+'px '+q+' '+JSON.stringify(bad))
  }
 }
 // Public invitations must never navigate to the project, even briefly.
 const invite=home+'?phong=ABCDEF&bep=1#invite';
 await page.goto(invite);
 await page.waitForSelector('#accountName');
 assert.equal(page.url(),invite);
 assert.equal(await page.getAttribute('link[rel=canonical]','href'),home);
 // launch, main, pack-profile, the part of it shared with the drawing worker, and
 // the sounds of the sign-in buttons.
 assert.ok(scripts.length<=5,'Unexpected login scripts: '+scripts.join(', '));
 await click('#installGame');
 await click('#installGuide [data-device=android]');
 await page.waitForSelector('#androidApk .apkGet');
 assert.equal(await page.getAttribute('#androidApk .apkGet','href'),home+'dao-bi-an-3.5.1.apk');
 await click('#installGuide .exit');
 const manifest=JSON.parse(readFileSync(resolve(dir,'manifest.webmanifest')));
 assert.equal(origin+manifest.start_url,home);
 assert.equal(origin+manifest.scope,home);
 await page.reload();
 await page.waitForSelector('#accountName');
 assert.equal(page.url(),invite);
 assert.deepEqual(navigations,['/dao-bi-an/','/dao-bi-an/']);
 // The checkbox's whole label is a target, not just its painted square.
 const signIn='#accountName,#gamePass,#forgot,.loginOptions label,#installGame';
 await reachable(signIn);
 for(const viewport of sizes){
  await page.setViewportSize(viewport);
  await page.waitForFunction(q=>[...document.querySelectorAll(q)].every(el=>el.offsetHeight>=40),signIn)
 }
 await page.goto(home+'?may=1');
 assert.equal(await page.evaluate(()=>document.baseURI),site);
 await page.locator('#firstName').fill('Mây');
 assert.equal(page.url(),home+'?may=1');
 await reachable('#gender button,#choosePin,[data-camera]');
 assert.ok(await page.locator('[data-camera]').evaluateAll(buttons=>buttons.every(b=>b.offsetWidth>=40&&b.offsetHeight>=40)));
 await click('[data-t="2"]');await click('[data-t="3"]');
 const firstTile=await page.waitForSelector('#firstOptions .cuts canvas.painted');
 await click('#firstOptions [data-slot="21"][aria-pressed=false]');
 assert.ok(await firstTile.evaluate(el=>el.isConnected));
 assert.equal(await page.locator('.firstTabs button').count(),7);
 await click('[data-t="6"]');
 assert.equal(await page.locator('[data-t="6"]').getAttribute('aria-pressed'),'true');
 assert.ok(await page.locator('#firstOptions [data-slot="37"]').count());
 await click('[data-t="0"]');
 assert.equal(await page.locator('#firstFit input[type=file]').count(),0);
 assert.equal(await page.locator('#firstFit .firstTitle span').isVisible(),true);
 await click('#choosePin');
 // A new player gets a short guide and only the doors of level 1.
 await reachable('#doorMap .doorFoot button');await click('#doorMap .doorFoot button');
 await click('#islandTour [data-tour=skip]');
 await reachable('#goal, #map, #menu [data-act=dress], #menu [data-act=quests]');
 await click('#isles');
 assert.match(await page.innerText('#hobbies [data-act=fish]'),/Cấp\s+5/);
 await openIsle(page,'pets');
 await reachable('.journeyPanel [data-act=goalGo]');
 await click('#modal .exit');await click('#map');
 assert.match(await page.innerText('.gameShelf .lockedGame[data-act=map]'),/Mở ở cấp 9/);
 await click('#modal .exit');
 // The rest of this walk visits every screen, as a player from before the levels.
 await page.addInitScript(()=>{
  const key='anh3.d1.local.v1',save=JSON.parse(localStorage.getItem(key)||'null');
  if(save?.journey){delete save.journey;localStorage.setItem(key,JSON.stringify(save))}
 });
 await page.goto(home+'?may=1');
 await page.waitForSelector('#islandLoad',{state:'detached'});
 const book='#discoveryBook[open]';
 await click('#menu [data-act=quests]');await click('[data-act=discoveries]');
 await reachable(book+' [data-card],'+book+' [data-tour]');
 assert.equal(await page.locator(book+' canvas').count(),0);
 assert.match(await page.getAttribute(book+' [data-card="0"]','aria-label'),/ · Rồng sương/);
 assert.match(await page.innerText(book+' .eggName'),/Rồng sương/);
 assert.match(await page.innerText('.bookDetails'),/Rồng sương/);
 await click('[data-card="1"]');
 assert.match(await page.innerText('.bookDetails'),/Dâu tinh tú/);
 await click('[data-card="2"]');
 assert.match(await page.innerText('.bookDetails'),/Đài Sao/);
 await click(book+' [data-tour=skip]');await click('#modal .exit');
 await reachable('#map, #isles, #menu [data-act=dress], #nest, #menu [data-act=quests], #menu [data-act=ranks], #menu [data-act=cameraMenu]');
 await click('.plazaToggle');
 await reachable('.plazaForm input,.plazaForm button,.plazaMin');
 await page.fill('.plazaForm input','Tin đang soạn');
 await click('.plazaForm [data-album]');
 assert.equal(await page.locator('#stickerBook [data-animal]:disabled').count(),12);
 assert.ok(await page.locator('#stickerBook').evaluate(el=>el.querySelector('header').getBoundingClientRect().bottom<=el.querySelector('section').getBoundingClientRect().top));
 await click('[data-animal=laugh]');
 await page.waitForSelector('.plazaFeed .mine .st-laugh');
 assert.equal(await page.inputValue('.plazaForm input'),'Tin đang soạn');
 await click('.plazaForm [type=submit]');
 await page.locator('.plazaFeed .mine').getByText('Tin đang soạn',{exact:true}).waitFor();
 await click('.plazaMin');
 await click('[data-act=settings]');
 await click('[data-act=showFps]');
 assert.equal(await page.locator('[data-act=showFps]').innerText(),'Bật');
 for(const [id,mode] of [[1,'speed'],[2,'balanced'],[3,'detail'],[0,null]]){
  const q='[data-act=graphics][data-id="'+id+'"]';
  await click(q);
  assert.equal(await page.locator(q).getAttribute('aria-pressed'),'true');
  if(mode)assert.equal(await page.locator('body').getAttribute('data-graphics'),mode)
 }
 await click('#modal .exit');
 await click('#menu [data-act=dress]');
 assert.ok(await page.locator('#modal.custom10').evaluate(el=>{
  const {width,height}=el.getBoundingClientRect();
  return Math.abs(width-innerWidth)<2&&Math.abs(height-innerHeight)<2
 }),'full-screen wardrobe');
 await reachable('.mirror [data-room=like],.mirror [data-room=compare],.mirror [data-room=photo]');
 await click('#categories10 [data-room=category][data-opt="3"]');
 assert.equal(await page.locator('#types10 button').count(),4);
 await reachable('#types10 button');
 assert.equal(await page.locator('#categories10 [data-room=category][data-opt="5"]').count(),0);
 await reachable('#categories10 button');
 await click('#categories10 [data-room=category][data-opt="4"]');
 const slots=page.locator('#types10 .slotRail [data-room=slot]');
 assert.equal(await slots.locator('svg').count(),15);
 await click('#types10 .railStep:last-child');
 await click('#types10 [data-opt="28"]');
 assert.equal(await page.locator('.slotRail [aria-pressed=true]').innerText(),'Cánh');
 await click('#categories10 [data-room=category][data-opt="1"]');
 assert.equal(await slots.locator('svg').count(),10);
 await click('#types10 [data-opt="17"]');
 assert.equal(await page.locator('.slotRail [aria-pressed=true]').innerText(),'Chân mày');
 assert.equal(await page.locator('.wardOptions[open]').count(),0);
 await click('.mirror [data-room=previewHero]');
 assert.equal(await page.locator('.wardBuy button').count(),1);
 await reachable('.wardBuy [data-room=previewHero]');
 await click('.wardBuy [data-room=previewHero]');
 await click('#categories10 [data-room=category][data-opt="3"]');
 const compare=page.locator('.mirror [data-room=compare][aria-pressed]');
 await click('[data-room=like]');await compare.click();
 assert.equal(await compare.getAttribute('aria-pressed'),'true');
 await click('#categories10 [data-room=outfits]');
 await page.locator('.mirror[data-scenery]').waitFor();
 await compare.click();
 await page.locator('.mirror:not([data-scenery])').waitFor();
 await page.locator('.wardBuy [data-room=compare]').click();
 assert.equal(await compare.getAttribute('aria-pressed'),'false');
 await page.locator('.mirror[data-scenery]').waitFor();
 const sheet='#swatch10.looks [data-tier="4"] canvas';
 await page.locator(sheet).first().scrollIntoViewIfNeeded();
 await page.waitForFunction(q=>{
  const first=document.querySelector(q);
  return first&&first.getContext('2d').getImageData(0,0,100,100).data.some(v=>v)
 },sheet);
 const lastTile=page.locator('#swatch10 canvas').last();
 assert.ok(await lastTile.evaluate(el=>!el.getContext('2d').getImageData(0,0,100,100).data.some(v=>v)));
 await lastTile.scrollIntoViewIfNeeded();
 await page.waitForFunction(el=>el.getContext('2d').getImageData(0,0,100,100).data.some(v=>v),await lastTile.elementHandle());
 await click('.filterToggle');
 await click('.wardOptions[open] [data-filter-choice="tier1"]');
 assert.ok(await page.locator('#swatch10 [data-tier="1"]:visible').count());
 assert.equal(await page.locator('#swatch10 [data-tier="4"]:visible').count(),0);
 await click('#modal .exit');
 await click('[data-act=cameraMenu]');await click('[data-act=soloPhoto]');
 await reachable('#snap10,#printName,.camTools button');
 for(const tab of await page.locator('.pickTabs button').all()){await tab.scrollIntoViewIfNeeded();assert.ok(await tab.evaluate(el=>{const r=el.getBoundingClientRect();return el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))}))};
 await page.setViewportSize({width:390,height:844});
 assert.ok(await page.locator('#snap10').evaluate(el=>{
  const b=el.getBoundingClientRect();return el.contains(document.elementFromPoint(b.left+b.width/2,b.bottom-3))
 }));
 await page.setViewportSize(sizes[1]);
 // Reduced motion starts the photo preview paused. Only moving scenes report FPS.
 assert.equal(await page.locator('#pause10').innerText(),'Tiếp tục');
 await click('#pause10');
 await page.waitForFunction(()=>/^[1-9]\d*\sFPS(\s·|$)/.test(document.querySelector('#fpsMeter')?.textContent));
 assert.equal(await page.locator('#fpsMeter').evaluate(el=>getComputedStyle(el).pointerEvents),'none');
 await click('#modal .exit');
 await click('[data-act=settings]');await click('[data-act=showFps]');
 assert.equal(await page.locator('#fpsMeter').count(),0);
 await click('#modal .exit');
 await openIsle(page,'farm');
 await reachable('[data-farm=plot],[data-farm=exit]');
 const locked=async(q)=>{
  const el=page.locator(q);
  assert.equal(await el.getAttribute('aria-disabled'),'true');
  // Locked buttons intentionally remain tappable to explain the requirement.
  await el.scrollIntoViewIfNeeded();
  const box=await el.boundingBox();
  await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 };
 assert.equal(await page.locator('nav [data-farm=tab][data-lock]:visible').count(),3);
 await locked('nav [data-farm=tab][data-index="1"]');
 assert.match(await page.locator('.farmNotice').innerText(),/1 điểm vườn/);
 await reachable('[data-farm=plot][data-guided]');
 await click('[data-farm=guide]');await click('[data-farm=coach][data-index="0"]');
 assert.equal(await page.locator('.playGuide').count(),0);
 await click('[data-farm=guide]');await click('[data-farm=coach][data-index="1"]');
 await click('[data-farm=plot][data-index="0"]');
 await click('[data-farm=seed][data-index="0"]');
 await reachable('[data-farm=plot][data-guided][data-index="0"]');
 await click('[data-farm=plot][data-guided]');
 assert.equal(await page.locator('.firstPlant progress:visible').count(),1);
 await click('nav [data-farm=tab][data-index="3"]');
 await reachable('.firstHatch [data-farm=breed][data-guided]');
 await click('nav [data-farm=tab][data-index="0"]');
 await page.waitForSelector('.gardening');
 await click('[data-farm=exit]');
 await openIsle(page,'fish');
 const aquarium=page.locator('.lagoon>canvas');
 const box=await aquarium.boundingBox();
 for(const marked of ['true','false']){
  await aquarium.tap({position:{x:box.width/2,y:box.height*.47}});
  assert.equal(await aquarium.getAttribute('data-marked'),marked)
 }
 // Releasing the first finger of a pinch must never select or feed a fish.
 const pinch=async(x,y)=>{
  await touch('touchStart',[[x-25,y],[x+25,y]]);
  await touch('touchMove',[[x-52,y],[x+52,y]]);
  await touch('touchEnd')
 };
 await pinch(box.width/2,box.height*.47);
 assert.equal(await aquarium.getAttribute('data-marked'),'false');
 const fishReset='[data-reef=zoom][data-id="0"]';
 assert.notEqual(await page.locator(fishReset).innerText(),'1×');
 await click(fishReset);
 assert.equal(await page.locator(fishReset).innerText(),'1×');
 await reachable('[data-reef=help],[data-reef=exit]');
 assert.equal(await page.locator('[data-reef=feed]').count(),0);
 await page.waitForSelector('[data-reef=watch][data-guided]');
 await click('[data-reef=watch]');
 await page.waitForSelector('.feedSpot[data-guided]');
 assert.match(await page.locator('.lagoon .guideTag').innerText(),/Chạm nước/);
 assert.equal(await page.locator('.bar [data-lock]:visible').count(),3);
 await locked('.bar [data-reef=shop]');
 assert.match(await page.locator('.lagoon output').innerText(),/2 bữa/);
 assert.equal(await page.locator('.lagoon dialog[open]').count(),0);
 const spot=await page.locator('.lagoon .feedSpot').boundingBox();
 await touch('touchStart',[[spot.x,spot.y]]);
 await touch('touchMove',[[spot.x+50,spot.y]]);
 await touch('touchEnd');
 await page.waitForSelector('.feedSpot[data-guided]');
 for(let i=0;i<2;i++)await page.touchscreen.tap(spot.x,spot.y);
 await page.waitForSelector('.feedSpot:not([data-guided])');
 await click('[data-reef=exit]');
 assert.equal(await page.getAttribute('[data-reef=watch]','aria-pressed'),'false');
 await click('[data-reef=exit]');
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1'))?.aquarium?.pearls===2);
 await openIsle(page,'fish');
 await reachable('[data-reef=book]');
 await page.waitForSelector('.smudge[data-guided]');
 assert.equal(await page.locator('[data-reef=clean]').count(),0);
 assert.match(await page.locator('.lagoon .guideTag').innerText(),/Vuốt vùng đục/);
 assert.equal(await page.locator('.bar [data-lock]:visible').count(),2);
 await click('.bar [data-reef=book]');
 await locked('.reefTabs [data-id="1"]');
 assert.match(await page.locator('.reefLockReason').innerText(),/2 bữa/);
 await click('[data-reef=close]');
 const tankState=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')).aquarium);
 const stain=await page.locator('.smudge').boundingBox();
 const middle=stain.y+stain.height/2;
 await page.touchscreen.tap(stain.x+stain.width/2,middle);
 await touch('touchStart',[[stain.x,middle]]);
 await touch('touchMove',[[stain.x+stain.width,middle]]);
 await touch('touchCancel');
 assert.equal((await tankState()).dirt,1);
 await touch('touchStart',[[stain.x,middle]]);
 await touch('touchMove',[[stain.x+stain.width,middle]]);
 await touch('touchEnd');
 await page.waitForSelector('.smudge',{state:'detached'});
 assert.equal((await tankState()).dirt,0);
 assert.equal((await tankState()).rations.done[1],1);
 await click('[data-reef=exit]');await click('#modal.islesView .exit');
 await click('#map');
 for(const [mode,attr,start] of [['cards','table','solo'],['pool','pool','local']]){
  await click('#modal [data-act='+mode+']');
  const control='[data-'+attr+'='+start+']',exit='[data-'+attr+'=exit]';
  await page.waitForSelector(control);
  await page.locator(control).scrollIntoViewIfNeeded();
  await reachable(control+','+exit);
  assert.ok(await page.locator(control).evaluate(el=>el.offsetHeight>=40));
  await click(exit)
 }
 await click('#modal [data-act=kitchen]');
 await click('[data-pan=create]');await page.locator('.panorama').waitFor();
 await reachable('.panTop [data-pan=book],.panTop [data-pan=more],.panTop [data-pan=help],.panTop [data-pan=back]');
 assert.equal(await page.locator('.panTop [data-pan=book]').evaluate(e=>getComputedStyle(e).color),'rgb(18, 55, 86)');
 await click('.panTop [data-pan=more]');
 await reachable('#modal [data-pan=snap],#modal [data-pan=poses],#modal [data-pan=camera]');
 await click('#modal [data-pan=snap]');
 await page.waitForSelector('.savePhoto[href^="blob:"]');
 await page.waitForFunction(()=>document.querySelector('.kitchenPhoto')?.naturalWidth>0);
 await click('#modal [data-pan=ok]');
 await click('.panTop [data-pan=back]');
 await page.locator('#map').waitFor();
 // Reopen the same offline save with supplies for two deliveries. Start
 // inside a ten-minute window to avoid a real clock rollover on CI.
 await page.addInitScript(()=>{
  const start=performance.now();
  Date.now=()=>1800000010000+Math.floor(performance.now()-start);
  const key='anh3.d1.local.v1',user=JSON.parse(localStorage.getItem(key));
  user.coins=user.xp=0;
  user.farm={nursery:2,hatched:[1,2],fed:{1:2,2:1},tutorial:true,food:5,foodRule:1,harvests:18,barn:5,
   stock:Array(9).fill(5),research:[3],nectar:2,trip:{index:0,id:1,ready:Date.now()+120000}};
  user.aquarium={version:2,rank:1,pearls:500,fish:[14,1,0].map((id,key)=>({id,key,meals:3,fed:key===2?0:Date.now()}))};
  if(sessionStorage.getItem('harvestNine')){
   user.islandSeason=1;user.tasksDone=0;delete user.daily;
   // Eight carrots pay a point each, crossing the rank-3 gate at 500 points.
   user.farm={nursery:2,harvests:492,scoreRule:1,opened:3,barn:2,plots:Array.from({length:9},(_,i)=>({crop:0,ready:Date.now()+(i===3?120000:-1000)}))}
  }
  if(sessionStorage.getItem('fullSchool')){
   user.aquarium.rank=3;user.aquarium.rations={rule:2,free:20,at:Date.now()};
   user.aquarium.fish=Array.from({length:20},(_,key)=>({key,id:key+10,meals:15,fed:sessionStorage.getItem('hungrySchool')&&key<10?0:Date.now(),bond:key===16?75:0}))
  }
  if(sessionStorage.getItem('timedSchool')){
   const at=Date.now()-3600000;
   user.aquarium={version:2,next:3,tide:{at,bank:0},fish:[
    {key:1,id:0,meals:1,life:at,fed:at},{key:2,id:1,life:at-48*3600000}
   ]}
  }
  localStorage.setItem(key,JSON.stringify(user))
 });
 await page.reload();
 assert.equal(page.url(),home+'?may=1');
 await click('.plazaToggle');await click('.plazaForm [data-album]');
 await click('#stickerBook [data-animal=chick]');
 await page.waitForSelector('.plazaFeed .mine .st-animal');
 await click('.plazaMin');
 const farm=(action,index)=>click('[data-farm='+action+']'+(index==null?'':'[data-index="'+index+'"]'));
 await openIsle(page,'farm');
 assert.equal(await page.locator('.gardenDock [data-farm=seeds],[data-farm=water],[data-stock],[data-farm=friends]').count(),0);
 await click('#gameChatToggle');
 await click('#gameChat [data-phrase="Ghé vườn nhé!"]');
 await page.waitForSelector('#gameChat',{state:'hidden'});
 const checkFullscreen=async selector=>{
  const control='[data-farm=fullscreen]';
  await farm('fullscreen');
  await page.waitForSelector('.skyFarm.focusMap '+selector);
  assert.equal(await page.getAttribute(control,'aria-pressed'),'true');
  assert.ok(await page.locator('.skyFarm nav').isHidden());
  await reachable(control);
  await farm('fullscreen');
  await page.waitForSelector('.skyFarm:not(.focusMap) '+selector);
  if(selector!=='.clearing')await page.waitForSelector('.skyFarm nav');
  assert.equal(await page.getAttribute(control,'aria-pressed'),'false')
 };
 await checkFullscreen('.grove');
 await farm('library');
 assert.equal(await page.locator('.farmPopup .libraryTabs').count(),0);
 await farm('dismiss');
 await reachable('.stepTier,[data-farm=exit],[data-farm=tab][data-index="2"]');
 await farm('stepTier',1);
 assert.equal(await page.locator('.stop[aria-current=true]').innerText(),'2');
 await farm('stepTier',-1);
 assert.equal(await page.locator('.stop[aria-current=true]').innerText(),'1');
 assert.equal(await page.locator('.openBarn').count(),0);
 const grove=await page.locator('.grove').boundingBox();
 for(const [dy,level] of [[44,'2'],[-44,'1']]){
  const x=grove.x+grove.width*.47,y=grove.y+grove.height*.45;
  await touch('touchStart',[[x,y]]);
  await touch('touchMove',[[x,y+dy]]);await touch('touchEnd');
  assert.equal(await page.locator('.stop[aria-current=true]').innerText(),level)
 }
 await farm('lift',0);await farm('toTier',0);
 const firstPlot=await page.locator('[data-farm=plot][data-index="0"]').elementHandle();
 await farm('plot',0);
 assert.ok(await firstPlot.evaluate(el=>el.isConnected&&el.dataset.phase==='empty'));
 assert.match(await page.locator('[data-farm=seed][data-index="0"]').innerText(),/46 giây/);
 await farm('seedGuide');
 await farm('seedPage',1);
 assert.equal(await page.locator('.seedGuide details:visible').count(),4);
 await click('.seedGuide summary');
 assert.match(await page.innerText('.seedGuide'),/Đồng cỏ · Cấp 2/);
 await farm('seedPage',2);
 assert.match(await page.innerText('.seedGuide'),/Miễn phí|miễn phí/);
 assert.match(await page.innerText('.seedGuide'),/Quả phượng ·\s+3\s+hạt/);
 await farm('seedBack');
 await farm('seed',1);
 assert.ok(await firstPlot.evaluate(el=>el.isConnected&&el.dataset.phase==='growing'&&['1','1*'].includes(el.dataset.crop)));
 const plotPoint=i=>page.locator('[data-farm=plot][data-index="'+i+'"]').evaluate(el=>{
  const box=el.getBoundingClientRect();return [box.left+box.width/2,box.top+box.height/2]
 });
 const a=await plotPoint(0),b=await plotPoint(1),c=await plotPoint(2);
 // A cancelled gesture leaves plants alone. Finishing a swipe from a
 // growing pot waters that row and skips the two empty neighbours.
 await touch('touchStart',[a]);await touch('touchMove',[c]);await touch('touchCancel');
 assert.ok(await firstPlot.evaluate(el=>!el.classList.contains('watered')));
 await touch('touchStart',[a]);await touch('touchMove',[c]);await touch('touchEnd');
 assert.ok(await firstPlot.evaluate(el=>el.isConnected&&el.classList.contains('watered')));
 assert.equal(await page.locator('[data-floor="0"] [data-phase=growing]').count(),1);
 await touch('touchStart',[b]);await touch('touchMove',[c]);await touch('touchCancel');
 assert.equal(await page.locator('.swept').count(),0);
 await touch('touchStart',[c]);await touch('touchMove',[b]);await touch('touchEnd');
 await farm('seed',0);
 assert.equal(await page.locator('[data-floor="0"] [data-phase=growing]').count(),3);
 await touch('touchStart',[c]);await touch('touchMove',[a]);await touch('touchEnd');
 assert.equal(await page.locator('[data-floor="0"] [data-phase=growing].watered').count(),3);
 await farm('floor',0);await farm('potInfo',0);
 // The pot in use comes first, the next rank stands beside it.
 assert.equal(await page.locator('.versus .potPreview').count(),2);
 const pot=page.locator('.potPreview').first();
 const style=()=>pot.evaluate(el=>getComputedStyle(el).backgroundPosition);
 const atlasSizes=await page.evaluate(async()=>{
  const {potStyle}=await import('./planters.js');
  return Promise.all(Array.from({length:5},async(_,t)=>{
   const probe=document.createElement('i'),positions=new Set();
   for(let rank=0;rank<4;rank++)for(let style=0;style<4;style++){
    probe.style.cssText=potStyle(t,{style,rank});
    positions.add(probe.style.backgroundPosition)
   }
   const image=new Image();
   image.src=probe.style.backgroundImage.split('"')[1];
   await image.decode();
   return positions.size===16&&image.naturalWidth===image.naturalHeight&&image.naturalWidth>=4*144
  }))
 });
 assert.ok(atlasSizes.every(Boolean));
 const initialStyle=await style();
 await farm('style',0);
 assert.notEqual(await style(),initialStyle);
 await farm('dismiss');
 const retainedPlot=await page.locator('[data-farm=plot][data-index="0"]').elementHandle();
 const potStyle=()=>retainedPlot.evaluate(el=>el.firstElementChild.style.backgroundPosition);
 const potFinish=await potStyle();
 await farm('tab',1);await page.waitForSelector('.deskMode');
 await farm('tab',0);await page.waitForSelector('.gardening');
 assert.ok(await retainedPlot.evaluate(el=>el.isConnected));
 assert.equal(await potStyle(),potFinish);
 await farm('tab',3);
 await reachable('.isle[data-farm=homes][data-index="0"],[data-farm=zoom],#gameChatToggle');
 await checkFullscreen('.mapWindow');
 await farm('nursery',0);
 await page.waitForSelector('.hatchCard .hatchPet');
 const tiers=async selector=>page.locator(selector).evaluateAll(cards=>cards.map(c=>+(c.dataset.grade??c.dataset.tier)));
 const ordered=values=>assert.deepEqual(values,[...values].sort((a,b)=>a-b));
 ordered(await tiers('.hatchCard'));
 assert.equal(await page.locator('.hatchCard .hatchEgg').count(),40);
 assert.equal(await page.locator('.hatchCard .petGrade').count(),0);
 await page.locator('.hatchCard .hatchPet').first().click();
 await page.waitForSelector('.farmPopup[open] .eggName');
 await farm('dismiss');
 await farm('nursery',1);
 assert.equal(await page.locator('.speciesCard[data-farm=inspect]').count(),2);
 assert.equal(await page.locator('[data-farm=filter],.speciesCard .petGrade').count(),0);
 await farm('nursery',3);
 await farm('zoom');
 const chart=page.locator('.mapWindow');
 assert.ok(await chart.evaluate(el=>el.scrollWidth>el.clientWidth&&el.scrollLeft>0));
 await farm('zoom');
 await click('.isle[data-farm=homes][data-index="0"]');
 await page.waitForSelector('.clearing:not([data-arriving]) .islandBackdrop');
 await checkFullscreen('.clearing');
 const island=await page.locator('.clearing').boundingBox();
 const reset='[data-view=front]';
 await pinch(island.x+island.width*.5,island.y+island.height*.55);
 assert.notEqual(await page.locator(reset).innerText(),'1×');
 assert.equal(await page.locator('.wanderer.chosen').count(),0);
 await click(reset);
 {
  const x=island.x+island.width*.5,y=island.y+island.height*.55;
  await touch('touchStart',[[x-53,y],[x+53,y]]);
  await touch('touchMove',[[x-35,y],[x+35,y]]);
  const stage=await page.locator('.clearing .petWorld').boundingBox();
  assert.ok(stage.width>=island.width-4&&stage.height>=island.height-4);
  await touch('touchEnd');await click(reset)
 }
 assert.equal(await page.locator('[data-view=turn],[data-farm=arrange]').count(),0);
 assert.equal(await page.locator(reset).textContent(),'1×');
 ordered(await tiers('.residents button'));
 assert.equal(await page.locator('.residents button').count(),2);
 assert.equal(await page.locator('.residents .wild').count(),0);
 assert.equal(await page.locator('.wanderer').count(),1);
 assert.equal(await page.locator('.wanderer[data-index="1"]').count(),0);
 assert.match(await page.locator('.residents [data-index="1"] .tripClock').innerText(),/\d+p \d{2}s|\d+:\d{2}|Nhận/);
 const pet='.residents [data-index="2"]';
 const residentButton=await page.locator(pet).elementHandle();
 const residentRig=await page.locator('.clearing .petWorld').elementHandle();
 await click(pet);
 assert.equal(await page.locator('.wanderer.chosen').count(),1);
 assert.equal(await page.locator(reset).textContent(),'1×');
 assert.equal(await page.locator('.wanderer .gleam').count(),0);
 assert.equal(await page.locator(pet).getAttribute('aria-pressed'),'true');
 assert.equal(await page.locator('.farmNotice').isVisible(),false);
 await click(pet);
 assert.equal(await page.locator('.wanderer.chosen,.wanderer .gleam').count(),0);
 assert.equal(await page.locator(pet).getAttribute('aria-pressed'),'false');
 assert.equal(await page.locator('.carePanel').isVisible(),false);
 // Island taps do not redirect the active pet or close its care panel.
 await page.waitForSelector('.clearing:not([aria-busy])');
 await click('.residents [data-index="2"]');
 await page.locator('.petWorld').evaluate(stage=>stage.click());
 assert.equal(await page.locator('.carePanel').isVisible(),true);
 assert.equal(await page.locator('.residents .chosen').getAttribute('data-index'),'2');
 assert.ok(await page.locator('button.wanderer').count()>=1);
 await click('.residents [data-index="2"]');
 // A burst of selections must leave the last tap in control.
 await page.evaluate(()=>{
  for(const id of [2,2,2,2])document.querySelector('.residents [data-index="'+id+'"]').click()
 });
 assert.equal(await page.locator('.residents .chosen,.wanderer.chosen').count(),0);
 assert.ok(await residentRig.evaluate(node=>node.isConnected));
 assert.ok(await residentButton.evaluate(node=>node.isConnected));
 const levelingPet=await page.locator('.residents [data-index="2"]').elementHandle();
 await click('.residents [data-index="2"]');
 await click('.carePanel [data-farm=activities]');
 await click('.carePanel [data-farm=explore]');
 const trailTarget=await page.waitForSelector('.fieldQuest .trailSpot[style]');
 const pos=await trailTarget.boundingBox();
 await page.mouse.move(pos.x+pos.width/2,pos.y+pos.height/2);
 await page.mouse.down();
 const pressed=await trailTarget.boundingBox();
 assert.ok(Math.abs(pos.x-pressed.x)<1&&Math.abs(pos.y-pressed.y)<1,'Pressing an island target must not move it');
 await page.mouse.up();
 for(let i=1;i<3;i++)await click('.trailSpot');
 await page.waitForSelector('.farmPopup[open]');
 await farm('dismiss');
 assert.equal(await page.locator('.fieldQuest').count(),0);
 if(!await page.locator('.carePanel').isVisible())await click('.residents [data-index="2"]');
 await click('.carePanel [data-farm=meal][data-index="6"]');
 assert.deepEqual(errors,[]);
 assert.match(await page.locator('.farmPopup[open] #farmTitle').innerText(),/lên cấp 2/);
 assert.match(await page.innerText('.petNext'),/Cấp 3/);
 await farm('dismiss');
 assert.ok(await residentRig.evaluate(node=>node.isConnected));
 assert.ok(await residentButton.evaluate(node=>node.isConnected));
 assert.ok(await levelingPet.evaluate(node=>node.isConnected&&node.getAttribute('aria-pressed')==='true'));
 // A pet id is not its island index. Assigning it cannot plant a row.
 const jobState=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')).farm);
 const beforeJob=await jobState();
 await click('.carePanel [data-farm=activities]');
 await click('.carePanel [data-farm=work]');
 const afterJob=await jobState();
 assert.equal(afterJob.homes[0][0].id,2);
 assert.equal(afterJob.stock[0],beforeJob.stock[0]-1);
 assert.deepEqual(afterJob.plots,beforeJob.plots);
 assert.match(await page.innerText('.residents .working .tripClock'),/\d+p \d{2}s|\d+:\d{2}|Nhận/);
 assert.ok(await page.locator('.carePanel [data-farm=gather]').isDisabled());
 await click('.residents .traveling');
 await click('.carePanel [data-farm=nursery]');
 assert.match(await page.innerText('.trailTask'),/Đồng cỏ/);
 assert.match(await page.innerText('.trailHeading'),/Đang thám hiểm/);
 await farm('homes',0);
 await click('.zoneHeading [data-farm=back]');
 await page.waitForSelector('.mapWindow');
 assert.equal(await page.locator('.isle[aria-current=location]').getAttribute('data-land'),'0');
 await farm('tab',0);
 const gardenSize=page.viewportSize();
 for(const viewport of [{width:844,height:390},...sizes]){
  await page.setViewportSize(viewport);
  await page.waitForFunction(()=>{
   const stage=document.querySelector('.gardening .petStage'),field=document.querySelector('.gardening .flight');
   if(!field||stage?.offsetWidth)return false;
   const a=field.getBoundingClientRect(),b=document.querySelector('.gardenDock').getBoundingClientRect();
   return a.height>90&&a.width>120&&(a.right<=b.left+1||a.bottom<=b.top+1)
  })
 }
 await page.setViewportSize(gardenSize);
 // The swipe filled tier one. The next free pot is on the faster second tier.
 await farm('stepTier',1);await farm('plot',3);
 assert.match(await page.locator('[data-farm=seed][data-index="0"]').innerText(),/37 giây/);
 await farm('dismiss');
 await farm('tab',2);await farm('customer');
 assert.ok(await page.locator('[data-farm=customer]').isDisabled());
 await farm('tab',1);await farm('bench',1);
 await reachable('.recipeGrid article:first-child [data-farm=cook]');
 assert.match(await page.locator('[data-farm=cultivar][data-index="12"]').first().innerText(),/Thiếu\s+1\s+hạt hiếm/);
 await farm('pinRecipe',0);
 await page.waitForFunction(()=>document.querySelector('.nextStep')?.textContent.includes('Bánh cà rốt'));
 await farm('jump');await farm('pinBack');await farm('pinRecipe',0);
 await farm('tab',3);await farm('nursery',1);
 assert.equal(await page.locator('.libraryTabs,[data-farm=petBook],[data-farm=works]').count(),0);
 assert.equal(await page.locator('.speciesCard[data-index="30"]').count(),0);
 await farm('nursery',0);
 await farm('inspect',30);
 assert.equal(await page.locator('.petDetail').count(),0);
 await farm('dismiss');
 await farm('nursery',1);
 await farm('inspect',1);
 await farm('profileTab',1);await page.waitForSelector('.profileBody .bond');
 await farm('profileTab',2);await page.waitForSelector('.profileBody [data-farm=training]');
 await farm('profileTab',0);
 await farm('rename',1);
 await page.locator('#petAlias').fill('Bông');
 await farm('alias',1);
 assert.match(await page.locator('.petHead').innerText(),/Bông/);
 assert.equal(await page.locator('[data-farm=feed]').count(),0);
 // Back returns from the pet profile to its book, then to Đảo Kỳ Bí.
 await page.evaluate(()=>window.anh3Back());
 await page.waitForSelector('.speciesCard[data-index="1"]');
 await page.evaluate(()=>window.anh3Back());
 await page.waitForSelector('#modal .skyFarm',{state:'hidden'});await click('#modal.islesView .exit');
 assert.equal(await page.locator('[data-act=wallet]').first().innerText(),'18');
 // One EXP for the pet's meal, ten for that daily mission, six for the guest.
 assert.equal(await page.locator('#profile progress').getAttribute('value'),'17');
 await openIsle(page,'fish');await click('[data-reef=book]');
 // The current meal timer lives in the status panel, separately from the three vitals.
 const vitals=page.locator('.fishCare [data-vital]');
 assert.equal(await vitals.count(),3);
 assert.ok((await vitals.allTextContents()).every(value=>/^\d+%$/.test(value)));
 const tip='.fishCare .careTip',initial=await page.innerText(tip);
 assert.match(initial,/Ăn được sau \d+ giờ \d+ phút/);
 await page.evaluate(()=>{const now=Date.now;Date.now=()=>now()+60000});
 await page.waitForFunction(([q,value])=>document.querySelector(q).textContent!==value,[tip,initial]);
 assert.equal(await page.locator('[data-reef=showFish]').count(),2);
 await click('[data-reef=showFish][data-id="3"]');
 await click('[data-reef=showFish][data-id="0"]');
 assert.ok(await page.locator('.schoolJump button[data-id="0"]').isVisible());
 assert.ok(await page.locator('.schoolJump button[data-id="2"]').isVisible());
 await click('[data-reef=close]');
 const balances=()=>page.evaluate(()=>{
  const {farm,aquarium}=JSON.parse(localStorage.getItem('anh3.d1.local.v1'));
  return [farm.food,aquarium.pearls,(aquarium.dirt||0)*3+(aquarium.silt||0),aquarium.fish.map(f=>f.meals),farm.nectar,aquarium.rations.stock[1]]
 });
 // Each green pellet costs two portions from the garden.
 const beforeTrade=await balances();
 await click('[data-reef=pantry]');
 for(let i=0;i<2;i++)await click('[data-reef=mix][data-id="1"]');
 await click('[data-reef=close]');
 const beforeWater=await balances();
 assert.deepEqual([beforeWater[0],beforeWater[5]],[beforeTrade[0]-4,2]);
 // Only a deliberate, stationary tap may serve the chosen pellet.
 // Only one fish is hungry. Extra taps do not spend its food twice.
 const water=await aquarium.evaluate(el=>{
  const {left,top,width,height}=el.getBoundingClientRect();
  for(let y=height*.25;y<height*.7;y+=16){
   for(let x=12;x<width*.85;x+=20){
    if(document.elementFromPoint(left+x,top+y)===el)return {x,y}
   }
  }
 });
 assert.ok(water);
 assert.equal(await page.getAttribute('[data-reef=watch]','aria-pressed'),'false');
 await aquarium.tap({position:water});
 await aquarium.press('Enter');
 assert.deepEqual(await balances(),beforeWater);
 await click('[data-reef=watch]');
 await click('.dishPick [data-reef=dish][data-id="1"]');
 const glass=await aquarium.boundingBox();
 await touch('touchStart',[[glass.x+water.x,glass.y+water.y]]);
 await touch('touchMove',[[glass.x+water.x+50,glass.y+water.y]]);
 await touch('touchEnd');
 assert.deepEqual(await balances(),beforeWater);
 await aquarium.tap({position:water});
 await aquarium.tap({position:water});
 const afterWater=await balances();
 assert.equal(await page.getAttribute('[data-reef=watch]','aria-pressed'),'true');
 assert.deepEqual([afterWater[0],afterWater[5]],[beforeWater[0],1]);
 assert.equal(afterWater[4],2,'Feeding must not take nectar by default');
 assert.equal(afterWater[2],beforeWater[2]+1);
 assert.equal(afterWater[3].reduce((a,b)=>a+b),beforeWater[3].reduce((a,b)=>a+b)+2);
 // The transaction already committed. Navigation must work even if the
 // GPU has not reached the last frame of the feeding animation.
 await click('[data-reef=book]');
 assert.equal(await page.isVisible('.lagoon dialog[open]'),true);
 assert.deepEqual(await balances(),afterWater);
 await click('[data-reef=tab][data-id="5"]');
 const hiddenFish=page.locator('.specimens .unseen');
 assert.ok(await hiddenFish.count()>0);
 const ranks=await tiers('.specimens [data-tier]');
 ordered(ranks);assert.ok(ranks.includes(3));
 assert.equal(await hiddenFish.locator('.unknownFish').count(),await hiddenFish.count());
 assert.equal(await page.locator('.specimens :not(.unseen)[data-tier] .unknownFish').count(),0);
 assert.equal(await page.locator('.specimens [data-tier]:not(.unseen)').count(),3);
 await click('[data-reef=species][data-id="3"]');await click('[data-reef=pair]');
 assert.match(await page.locator('[data-reef=breed]').innerText(),/29\s+ngọc/);
 await click('[data-reef=tip]');
 assert.match(await page.innerText('#reefTip'),/cấp 2/);
 await click('[data-reef=tipClose]');
 await reachable('[data-reef=close]');
 await click('[data-reef=tab][data-id="1"]');
 assert.ok(await page.locator('.lagoon .baseFish').first().isVisible());
 await click('[data-reef=shelf][data-id="1"]');
 assert.equal(await page.locator('.reefShop .reefOrnament').count(),8);
 await click('[data-reef=pick][data-id="0"]');await click('.shopBuy [data-reef=place]');
 await aquarium.tap({position:water});
 assert.equal((await balances())[1],afterWater[1]-12);
 await click('.bar [data-reef=decor]');await click('[data-reef=move]');
 await click('[data-reef=depth][data-id="1"]');await aquarium.tap({position:water});
 assert.equal((await balances())[1],afterWater[1]-12);
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')).aquarium.decor[0].z),1);
 await click('.bar [data-reef=shop]');
 await click('[data-reef=shelf][data-id="2"]');
 assert.ok(await page.locator('[data-reef=upgrade]').isVisible());
 await click('[data-reef=shelf][data-id="0"]');
 const offer=page.locator('.reefItem[data-reef=pick][data-id="2"]');
 assert.equal(await offer.locator('.unknownFish').count(),1);
 assert.doesNotMatch(await offer.innerHTML(),/Cá thiên thần/);
 await click('[data-reef=pick][data-id="2"]');
 assert.doesNotMatch(await page.locator('.shopWrap').innerHTML(),/Cá thiên thần/);
 await click('.shopBuy [data-reef=buy]');
 assert.equal(await page.locator('.lagoon>canvas').getAttribute('data-focus'),'3');
 await click('.bar [data-reef=shop]');
 assert.equal(await offer.locator('.specimen').count(),1);
 assert.match(await offer.innerText(),/Cá thiên thần/);
 await click('[data-reef=close]');
 assert.equal(await page.locator('.reefView button:visible').count(),2);
 await click(fishReset);
 await reachable('.lagoon .bar button,.lagoon .reefView button,[data-reef=library]');
 await click('[data-reef=zoom][data-id="1"]');
 assert.notEqual(await page.locator(fishReset).innerText(),'1×');
 await click(fishReset);
 assert.equal(await page.locator('.reefView button:visible').count(),2);
 await click('[data-reef=view]');
 assert.equal(await page.locator('.lagoon footer').isVisible(),false);
 await click('[data-reef=view]');
 const prePack=await balances();
 await click('[data-reef=pantry]');await click('[data-reef=pack]');
 assert.equal((await balances())[1],prePack[1]-10);
 assert.match(await page.locator('.feedCard[data-grade="0"] .feedHead').innerText(),/^20\s+cám viên\s+Cám viên/);
 await click('[data-reef=close]');await click('[data-reef=exit]');
 await openIsle(page,'fish');
 assert.equal(await page.locator('.lagoon>canvas').getAttribute('data-focus'),'3');
 await click('#gameChatToggle');
 await page.waitForSelector('#gameChat [data-phrase="Ngắm cá nào!"]');
 await click('#gameChat .gcClose');
 await page.evaluate(()=>sessionStorage.setItem('fullSchool','1'));
 await page.reload();
 await openIsle(page,'fish');await click('[data-reef=book]');
 const fishRail=await page.locator('.schoolJump').elementHandle();
 assert.equal(await page.locator('[data-reef=select]').count(),0);
 await click('.schoolJump [data-id="19"]');
 assert.ok(await fishRail.evaluate(el=>el.isConnected));
 await click('.schoolJump [data-id="18"]');
 await click('.schoolJump [data-id="19"]');
 assert.equal(await page.locator('.fishCare [data-reef=select]').count(),0);
 await reachable('.schoolJump [data-id="19"]:disabled,[data-reef=close]');
 await click('[data-reef=showFish][data-id="3"]');
 assert.equal(await page.locator('[data-reef=evolve]').getAttribute('data-id'),'16');
 await click('[data-reef=evolve]');
 assert.equal(await page.locator('.schoolJump :disabled').getAttribute('data-id'),'16');
 assert.ok((await page.textContent('.fishFocus')).includes('Vây lụa'));
 await page.evaluate(()=>sessionStorage.setItem('hungrySchool','1'));
 await page.reload();
 await openIsle(page,'fish');
 const schoolBefore=await tankState();
 await click('[data-reef=watch]');
 // Feeding by hand and the one-tap meal never compete for the same screen.
 assert.equal(await page.locator('[data-reef=school]:visible,[data-reef=portions]').count(),0);
 await page.locator('.lagoon>canvas').evaluate(canvas=>{
  for(let i=0;i<3;i++)canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
  window.peak=document.querySelectorAll('.reefPellet').length
 });
 assert.equal(await page.evaluate(()=>window.peak),3);
 await page.waitForFunction(()=>!document.querySelector('.reefPellet'));
 const afterMeal=await tankState(),eaters=afterMeal.fish.filter(f=>f.meals>15);
 assert.equal(eaters.length,3);
 assert.ok(eaters.every(f=>f.meals===16&&f.key<10));
 assert.equal(schoolBefore.rations.free-afterMeal.rations.free,eaters.length);
 assert.equal(afterMeal.dirt*3+(afterMeal.silt||0),eaters.length);
 await click('[data-reef=watch]');
 assert.equal(await page.getAttribute('[data-reef=watch]','aria-pressed'),'false');
 await page.evaluate(()=>sessionStorage.setItem('timedSchool','1'));
 await page.reload();await openIsle(page,'fish');
 await click('[data-reef=pantry]');
 await page.waitForSelector('.pearlBank');
 assert.deepEqual((await tankState()).fish.map(f=>f.key),[1,2]);
 assert.match(await page.innerText('.pearlBank small'),/3\s+ngọc/);
 await click('.lagoon dialog[open] [data-reef=income]');
 assert.equal((await tankState()).pearls,3);
 await click('[data-reef=pantry]');
 assert.ok(await page.isDisabled('.lagoon dialog[open] [data-reef=income]'));
 await page.evaluate(()=>sessionStorage.setItem('harvestNine','1'));
 await page.reload();await openIsle(page,'farm');
 const harvest='[data-farm=collect]';
 await reachable(harvest);
 assert.equal(await page.locator(harvest+' b').innerText(),'8');
 await click(harvest);
 const cropState=await page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')).farm);
 assert.equal(cropState.log.harvests,8);
 assert.equal(cropState.harvests,500);
 assert.equal(cropState.stock[0],8);
 assert.equal(cropState.plots.filter(Boolean).length,1);
 assert.ok(cropState.plots[3]);
 assert.ok(await page.locator(harvest).isDisabled());
 await click('.farmPopup[open] [data-farm=dismiss]');
 await farm('plot',0);await farm('seedGuide');await farm('floorSeeds',2);
 assert.equal(await page.locator('.seedGuide [data-farm=floorSeeds]').count(),0);
 await farm('tradeSeed',0);
 assert.ok(await page.locator('[data-farm=tradeSeed][data-index="0"]').isDisabled());
 const traded=await jobState();
 assert.equal(traded.seeds,3);
 assert.equal(traded.stock[0],5);
 await farm('seedBack');await farm('dismiss');
 assert.equal(await page.locator(book).count(),0);
 await farm('exit');await click('#modal.islesView .exit');
 await page.waitForSelector(book);
 assert.match(await page.innerText('.bookPages'),/3 \/ 4/);
 await click('[data-turn="-1"]');
 assert.match(await page.innerText('.bookDetails'),/Cá heo/);
 await click('[data-turn="1"]');await click('[data-tour=skip]');
 await click('#map');await click('#modal [data-act=colorFind]');
 // The clock waits under a short guide until the player starts.
 await click('.hueOverlay [data-hue=pause]');
 // At level 15 a single correct board neither pays nor advances the record.
 const streak=await page.evaluate(()=>{
  const record=()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')).colorBest;
  function choose(correct){
   const tiles=[...document.querySelectorAll('.colorTile')];
   const sample=tiles.slice(0,3).map(b=>b.style.background);
   const common=sample[0]===sample[1]?sample[0]:sample[2];
   tiles.find(b=>(b.style.background!==common)===correct).click()
  }
  for(let i=0;i<14;i++)choose(true);
  const scores=[record()];choose(true);scores.push(record());choose(true);scores.push(record());
  choose(false);choose(false);
  return scores
 });
 assert.deepEqual(streak,[14,14,15]);
 await page.waitForSelector('.hueOverlay:not([hidden]) [data-hue=retryColor]');
 assert.deepEqual(errors,[]);
 console.log('Passed local Pages UI checks in portrait and landscape.');
 // Release the simulated game and all render loops before opening two new devices.
 await page.context().close();
 await checkAdmin(browser);
}finally{await browser.close()}
