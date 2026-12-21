import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {checkAdmin} from './check-admin.mjs';
import {launchBrowser,home,localRoutes} from './local-pages.mjs';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});

const portrait={width:390,height:844},landscape={width:568,height:320};
async function game(t,viewport=portrait){
 const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
 page.setDefaultTimeout(30000);
 await localRoutes(page);
 await page.addInitScript(()=>{
  const ids=Array.from({length:16},(_,i)=>i+1);
  const farm={nursery:2,hatched:ids,helper:1,fed:Object.fromEntries(ids.map(i=>[i,26])),
   tutorial:true,harvests:62,opened:3,stars:21,food:15,barn:5,stock:[6,6,6,6,6,6]};
  const aquarium={version:2,fish:[0,1,2,3,4].map((id,key)=>({key,id,meals:15,fed:0})),
   rank:3,pearls:146,shells:6,rations:{free:5,at:Date.now()}};
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({
   hero:0,name:'Bé Mây',islandSeason:1,graphics:'speed',xp:5600,coins:340,farm,aquarium
  }))
 });
 await page.goto(home+'?may=1');
 await page.waitForSelector('#map');
 await page.waitForSelector('#islandLoad',{state:'detached'});
 return page
}
const tap=(page,q)=>page.locator(q+':visible').first().tap();
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')));
async function ordered(cards,field){
 const levels=await cards.evaluateAll((list,key)=>list.map(el=>Number(el.dataset[key])),field);
 assert.ok(levels.length>1);
 assert.deepEqual(levels,levels.toSorted((a,b)=>a-b))
}

test('Pages opens the offline lobby and landscape map instructions',async t=>{
 const p=await game(t,landscape);
 await tap(p,'#map');
 await tap(p,'.modeTips summary');
 assert.ok(await p.isVisible('.modeTips[open]'));
 await tap(p,'#modal .exit');
 await p.waitForSelector('#modal',{state:'hidden'})
});

test('Owned pets and hatchable species occupy separate graded lists',async t=>{
 const p=await game(t);
 await tap(p,'#hobbies [data-act=pets]');
 await p.waitForSelector('.mapWindow');
 await tap(p,'[data-farm=nursery][data-index="0"]');
 await p.waitForSelector('.hatchCard .hatchEgg');
 assert.equal(await p.locator('.hatchCard .hatchEgg').count(),16);
 await ordered(p.locator('.hatchCard'),'grade');
 assert.ok(await p.locator('.hatchCard').evaluateAll(cards=>cards.every(card=>
  card.querySelector('.hatchTime').getBoundingClientRect().bottom<=card.querySelector('.eggName').getBoundingClientRect().top+1)));
 await tap(p,'[data-farm=nursery][data-index="1"]');
 const owned=p.locator('.speciesCard[data-farm=inspect]');
 await owned.first().waitFor();
 await ordered(owned,'grade');
 const ids=await owned.evaluateAll(cards=>cards.map(c=>+c.dataset.index).sort((a,b)=>a-b));
 assert.deepEqual(ids,Array.from({length:16},(_,i)=>i+1))
});

test('Island selection preserves the camera and concurrent jobs pay their own pet',async t=>{
 const p=await game(t);
 await tap(p,'#hobbies [data-act=pets]');
 await tap(p,'.isle[data-farm=homes][data-index="0"]');
 await p.waitForSelector('.clearing:not([data-arriving],[aria-busy]) .petWorld canvas');
 await tap(p,'[data-view=tools]');
 // The zoom label updates before the next render reprojects every hit target.
 const beforeZoom=await p.locator('.wanderer').evaluateAll(list=>list.map(e=>parseFloat(e.style.width)));
 assert.ok(beforeZoom.length>1&&beforeZoom.every(w=>w>0));
 await tap(p,'[data-view=".16"]');
 await p.waitForFunction(widths=>{
  const pets=[...document.querySelectorAll('.wanderer')];
  return document.querySelector('[data-view=front]')?.textContent==='1.2×'&&pets.length===widths.length&&
   pets.every((e,i)=>parseFloat(e.style.width)>widths[i])
 },beforeZoom);
 const positions=()=>p.evaluate(()=>[document.querySelector('[data-view=front]').textContent,
  ...[...document.querySelectorAll('.wanderer')].map(e=>[e.dataset.index,e.style.transform,e.style.width])]);
 const initial=await positions();
 for(const [selector,id] of [['.wanderer','2'],['.residents button','1']]){
  await tap(p,selector+'[data-index="'+id+'"]');
  await p.waitForSelector('.wanderer.chosen[data-index="'+id+'"]');
  assert.equal(await p.locator('.wanderer.chosen').count(),1);
  assert.deepEqual(await positions(),initial)
 }
 const at=Date.now();
 await p.clock.setFixedTime(new Date(at));
 const start=(await save(p)).farm;
 await tap(p,'.carePanel [data-farm=activities]');
 await tap(p,'.carePanel [data-farm=work]');
 await p.waitForSelector('.carePanel [data-farm=gather]');
 await tap(p,'.residents [data-index="3"]');
 const panel=p.locator('.carePanel');
 assert.match(await panel.innerText(),/Thỏ tuyết/);
 assert.doesNotMatch(await panel.innerText(),/Bé Mochi|Gom hạt/);
 assert.equal(await panel.locator('[data-farm=gather],[data-farm=feed]').count(),0);
 assert.equal(await panel.locator('.petDish').count(),1);
 await tap(p,'.carePanel [data-farm=meal][data-index="0"]');
 const next=(await save(p)).farm;
 assert.equal(next.food,start.food);
 assert.equal(next.stock[0],start.stock[0]-2); // work and one meal
 assert.equal(next.homes[0][0].id,1);
 assert.equal(next.fed[3],28);
 assert.equal(next.fed[1],start.fed[1]);
 await tap(p,'.farmPopup [data-farm=dismiss]');
 await p.waitForSelector('.clearing:not([data-arriving],[aria-busy]) .wanderer.chosen[data-index="3"]');
 await p.waitForFunction(()=>document.querySelector('.wanderer.chosen').style.width!=='');
 const beforeMove=await positions();
 await p.touchscreen.tap(187,604);
 await p.waitForFunction(old=>{
  const el=document.querySelector('.wanderer.chosen[data-index="3"]');
  return !!el&&el.style.transform!==old
 },beforeMove.find(a=>a[0]==='3')[1]);
 const moved=await positions();
 assert.equal(moved[0],initial[0]);
 assert.deepEqual(moved.filter(a=>a[0]!=='3'),beforeMove.filter(a=>a[0]!=='3'));
 await p.setViewportSize(landscape);
 await p.waitForSelector('.carePanel [data-farm=meal]');
 await tap(p,'.carePanel [data-farm=activities]');
 await tap(p,'.carePanel [data-farm=work]');
 await p.waitForSelector('.carePanel [data-farm=gather][data-index="3"]');
 assert.match(await panel.innerText(),/Nhổ cà rốt/);
 assert.equal(await p.locator('.residents .working .tripClock').count(),2);
 assert.equal(await p.locator('.wanderer[data-busy]').count(),2);
 const jobs=(await save(p)).farm.homes[0];
 assert.deepEqual(jobs.map(j=>j.id),[3,1]);
 await tap(p,'.residents [data-index="1"]');
 await p.waitForSelector('.carePanel [data-farm=gather][data-index="1"]');
 assert.match(await panel.innerText(),/Gom hạt/);
 assert.equal(await panel.locator('.petDish').count(),0);
 await tap(p,'.zoneHeading [data-farm=homes][data-index="-1"]');
 await p.waitForSelector('.postStatus[data-shifts="0"]');
 assert.match(await p.innerText('[data-shifts="0"]'),/2 Pet/);
 await p.clock.setFixedTime(new Date(jobs[0].ready+1));
 await p.waitForSelector('[data-shifts="0"]:text("Nhận 1 quà")');
 await tap(p,'.isle[data-farm=homes][data-index="0"]');
 await tap(p,'.carePanel [data-farm=gather][data-index="3"]');
 await p.waitForSelector('.farmPopup[open]');
 assert.match(await p.innerText('.farmPopup #farmTitle'),/Thỏ tuyết/);
 await tap(p,'.farmPopup [data-farm=dismiss]');
 const after=(await save(p)).farm;
 assert.equal(after.jobs,next.jobs+1);
 assert.deepEqual(after.homes[0],[jobs[1]]);
 assert.equal(await p.locator('.residents .working .tripClock').count(),1);
 await tap(p,'.residents [data-index="1"]');
 assert.ok(await p.isDisabled('.carePanel [data-farm=gather][data-index="1"]'));
 await p.waitForSelector('.zoneHeading [data-farm=careGuide]')
});

test('Feeding stays active across three independent portions',async t=>{
 const p=await game(t);
 await tap(p,'#hobbies [data-act=fish]');
 await tap(p,'[data-reef=watch]');
 assert.equal(await p.locator('[data-reef=school],[data-reef=portions]').count(),0);
 const start=(await save(p)).aquarium.rations.free;
 const pellets=await p.locator('.lagoon>canvas').evaluate(canvas=>{
  for(let i=0;i<3;i++)canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter'}));
  return document.querySelectorAll('.reefPellet').length
 });
 assert.equal(pellets,3);
 await p.waitForFunction(()=>!document.querySelector('.reefPellet'));
 const tank=(await save(p)).aquarium;
 assert.equal(tank.fish.filter(f=>f.meals===16).length,3);
 assert.equal(start-tank.rations.free,3);
 assert.equal(await p.getAttribute('[data-reef=watch]','aria-pressed'),'true');
 await tap(p,'[data-reef=watch]');
 assert.equal(await p.getAttribute('[data-reef=watch]','aria-pressed'),'false')
});

test('Fish catalogue masks unknowns and explains breeding and dive rewards',async t=>{
 const p=await game(t,landscape);
 await tap(p,'#hobbies [data-act=fish]');
 await tap(p,'[data-reef=library]');
 await tap(p,'[data-reef=filter][data-id="2"]');
 assert.equal(await p.locator('.indexFilter button').count(),3);
 const fish=p.locator('.specimens button');
 await ordered(fish,'tier');
 assert.equal(await fish.count(),await fish.locator('.unknownFish svg').count());
 assert.ok(await p.locator('.specimens .unseen[data-tier="3"]').count()>0);
 await tap(p,'[data-reef=tab][data-id="2"]');
 await p.waitForSelector('.pairCard .r-pearl');
 await tap(p,'[data-reef=tip]');
 await p.waitForSelector('#reefTip');
 await tap(p,'[data-reef=tab][data-id="3"]');
 await p.waitForSelector('.seabed .r-shell');
 assert.equal(await p.locator('.diveRoutes .seabed').count(),4);
 assert.ok(await p.isHidden('#reefTip'))
});

test('Admin and recovery use an isolated local database',()=>checkAdmin(browser));
