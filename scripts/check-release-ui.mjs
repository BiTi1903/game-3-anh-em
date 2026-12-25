import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {checkAdmin} from './check-admin.mjs';
import {launchBrowser,home,localRoutes,openIsle} from './local-pages.mjs';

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
   tutorial:true,harvests:62,opened:3,stars:21,food:15,foodRule:1,barn:5,stock:[6,6,6,6,6,6]};
  const aquarium={version:2,fish:[0,1,2,3,4].map((id,key)=>({key,id,meals:15,fed:0})),
   rank:3,pearls:218,shells:6,rations:{rule:2,free:5,at:Date.now(),
    day:Math.floor((Date.now()+7*3600000)/86400000),claimed:1,done:[3,2,0]}};
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({
   hero:0,name:'Bé Mây',islandSeason:1,graphics:'speed',xp:5600,coins:10455,gems:61,farm,aquarium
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

test('Pages opens the offline lobby, map instructions and arenas, and Back closes one screen at a time',async t=>{
 const p=await game(t,landscape);
 for(const viewport of [{width:320,height:568},portrait,landscape]){
  await p.setViewportSize(viewport);
  const contained=await p.locator('#tools .currency').evaluateAll(buttons=>buttons.every(button=>{
   const cell=button.getBoundingClientRect(),icon=button.querySelector('svg').getBoundingClientRect();
   return icon.left>cell.left&&icon.right<cell.right&&icon.top>cell.top&&icon.bottom<cell.bottom&&button.scrollWidth<=button.clientWidth+1
  }));
  assert.ok(contained,'Currency icon or amount exceeds the button');
  assert.equal(await p.locator('.plazaToggle[data-chat=lobby] svg path').count(),2)
 }
 await tap(p,'#map');
 await tap(p,'.modeTips summary');
 assert.ok(await p.isVisible('.modeTips[open]'));
 await tap(p,'#modal .exit');
 await p.waitForSelector('#modal',{state:'hidden'});
 // Picking an arena keeps every name. Back closes one screen at a time.
 await tap(p,'#map');
 await tap(p,'.gameShelf [data-act=map]');
 await tap(p,'[data-act=arena][data-id="3"]');
 const maps=p.locator('.arenaGrid [data-act=arena]');
 assert.ok((await maps.allInnerTexts()).every(name=>name.trim()&&!name.includes('undefined')));
 assert.equal(await p.locator('.arenaGrid [aria-pressed=true]').getAttribute('data-id'),'3');
 await p.goBack();
 await p.waitForSelector('#modal',{state:'hidden'});
 await openIsle(p,'farm');
 await tap(p,'[data-farm=plantAll]');
 const footer=await p.locator('.farmPopup footer').boundingBox();
 assert.ok(footer.y+footer.height<=landscape.height);
 await p.goBack();
 await p.waitForSelector('.farmPopup',{state:'hidden'});
 assert.ok(await p.isVisible('.grove'));
 await p.goBack();
 await p.waitForSelector('.grove',{state:'hidden'});
 assert.ok(await p.isVisible('#modal.islesView #hobbies'));
 await p.goBack();
 await p.waitForSelector('#modal',{state:'hidden'});
 assert.ok(await p.isVisible('#lobby'))
});

test('Owned pets and hatchable species occupy separate graded lists',async t=>{
 const p=await game(t);
 await openIsle(p,'pets');
 await p.waitForSelector('.mapWindow');
 await tap(p,'[data-farm=nursery][data-index="0"]');
 await p.waitForSelector('.hatchCard .hatchEgg');
 assert.equal(await p.locator('.hatchCard .hatchEgg').count(),26);
 await ordered(p.locator('.hatchCard'),'grade');
 assert.ok(await p.locator('.hatchCard').evaluateAll(cards=>cards.every(card=>
  card.querySelector('.hatchTime').getBoundingClientRect().bottom<=card.querySelector('.eggName').getBoundingClientRect().top+1)));
 await tap(p,'[data-farm=nursery][data-index="1"]');
 const owned=p.locator('.speciesCard[data-farm=inspect]');
 await owned.first().waitFor();
 await ordered(owned,'grade');
 const ids=await owned.evaluateAll(cards=>cards.map(c=>+c.dataset.index).sort((a,b)=>a-b));
 assert.deepEqual(ids,Array.from({length:16},(_,i)=>i+1));
 await p.setViewportSize({width:320,height:568});
 const tab=i=>tap(p,'.nurseryTabs [data-index="'+i+'"]');
 await tab(1);
 await tap(p,'.speciesCard[data-index="3"]');
 await tap(p,'header [data-farm=exit]');
 await p.waitForSelector('.speciesCard[data-index="3"]');
 assert.equal(await p.locator('.mapWindow').count(),0);
 await tab(3);await tap(p,'.isle[data-index="0"]');
 await p.waitForSelector('.clearing:not([data-arriving])');
 await tap(p,'#gameChatToggle');
 const back=()=>p.evaluate(()=>window.anh3Back());
 assert.ok(await back());await p.waitForSelector('#gameChat',{state:'hidden'});
 await tap(p,'.residents [data-index="3"]');
 const panel=await p.locator('.carePanel').boundingBox(),strip=await p.locator('.residents').boundingBox();
 assert.ok(panel.y+panel.height<strip.y);
 await tap(p,'.petSummary');await p.keyboard.press('Escape');
 await p.waitForSelector('.residents .chosen[data-index="3"]');
 await back();await p.waitForSelector('.carePanel',{state:'hidden'});
 await back();await p.waitForSelector('.mapWindow')
});

test('Island selection preserves the camera and concurrent jobs pay their own pet',async t=>{
 const p=await game(t);
 await openIsle(p,'pets');
 await tap(p,'.isle[data-farm=homes][data-index="0"]');
 await p.waitForSelector('.clearing:not([data-arriving],[aria-busy]) .petWorld canvas');
 await tap(p,'[data-view=tools]');
 const tools=await p.locator('.skyFarm header :is([data-farm=fullscreen],#gameChatToggle,[data-farm=guide])').evaluateAll(nodes=>nodes.map(b=>{
  const {left,right,top,bottom}=b.getBoundingClientRect();
  return {left,right,clear:b.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2))}
 }));
 assert.equal(tools.length,3);
 assert.ok(tools.every(b=>b.clear)&&tools[0].left>portrait.width/2&&tools[2].right<=portrait.width);
 // The zoom label updates before the next render reprojects every pet. The size
 // travels in the transform alone, so a zoom never lays the page out again.
 const beforeZoom=await p.locator('.wanderer').evaluateAll(list=>list.map(e=>+e.style.transform.match(/scale\(([\d.]+)\)/)?.[1]));
 assert.ok(beforeZoom.length>1&&beforeZoom.every(size=>size>0));
 await tap(p,'[data-view=".16"]');
 await p.waitForFunction(sizes=>{
  const pets=[...document.querySelectorAll('.wanderer')];
  return document.querySelector('[data-view=front]')?.textContent==='1.2×'&&pets.length===sizes.length&&
   pets.every((e,i)=>+e.style.transform.match(/scale\(([\d.]+)\)/)[1]>sizes[i]&&!e.style.width)
 },beforeZoom);
 const positions=()=>p.evaluate(()=>[document.querySelector('[data-view=front]').textContent,
  ...[...document.querySelectorAll('.wanderer')].map(e=>[e.dataset.index,e.style.transform])]);
 const initial=await positions();
 for(const id of ['2','1']){
  await tap(p,'.residents button[data-index="'+id+'"]');
  await p.waitForSelector('.wanderer.chosen[data-index="'+id+'"]');
  assert.equal(await p.locator('.wanderer.chosen').count(),1);
  assert.deepEqual(await positions(),initial)
 }
 // Tapping a pet directly on the island selects it immediately.
 const other=await p.locator('.wanderer[data-index="2"]').boundingBox();
 await p.touchscreen.tap(other.x+other.width/2,other.y+other.height*.7);
 assert.equal(await p.locator('.wanderer.chosen').getAttribute('data-index'),'2');
 assert.equal(await p.locator('.residents .chosen').getAttribute('data-index'),'2');
 await tap(p,'.residents button[data-index="1"]');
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
 await p.waitForFunction(()=>document.querySelector('.wanderer.chosen').style.transform!=='');
 const beforeMove=await positions();
 // A moving pet can cross a fixed tap position. Pick exposed ground in the cove.
 const ground=await p.evaluate(()=>{
  for(const y of [604,590,570,545,515,485,455])for(const x of [187,213,156,225,130,260,300]){
   if(document.elementFromPoint(x,y)?.matches('.livePets,.petWorld,.clearing'))return [x,y]
  }
 });
 assert.ok(ground);
 await p.touchscreen.tap(...ground);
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
 await tap(p,'.zoneHeading [data-farm=back]');
 await p.waitForSelector('.carePanel',{state:'hidden'});
 await tap(p,'.zoneHeading [data-farm=back]');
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
 await openIsle(p,'fish');
 await tap(p,'[data-reef=watch]');
 assert.equal(await p.locator('[data-reef=school]:visible,[data-reef=portions]').count(),0);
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
 await openIsle(p,'fish');
 await tap(p,'[data-reef=library]');
 const fish=p.locator('.specimens button');
 await ordered(fish,'tier');
 assert.ok(await p.locator('.specimens .unseen .unknownFish').count()>0);
 assert.ok(await p.locator('.specimens .unseen[data-tier="3"]').count()>0);
 await tap(p,'[data-reef=tab][data-id="2"]');
 await p.waitForSelector('.pairCard .r-pearl');
 await tap(p,'[data-reef=tip]');
 await p.waitForSelector('#reefTip[open]');
 assert.ok(await p.locator('#reefTip .legend li').count()>0);
 await tap(p,'[data-reef=tipClose]');
 await tap(p,'[data-reef=tab][data-id="3"]');
 await p.waitForSelector('.seabed .r-shell');
 assert.equal(await p.locator('.diveRoutes .seabed').count(),4);
 assert.ok(await p.isHidden('#reefTip'));
 await tap(p,'[data-reef=close]');
 await tap(p,'.bar [data-reef=library]');
 await tap(p,'[data-reef=species]');
 await p.evaluate(()=>window.anh3Back());
 await p.waitForSelector('.specimens');
 await tap(p,'[data-reef=close]');
 await tap(p,'.bar [data-reef=book]');
 await tap(p,'[data-reef=species]');
 await tap(p,'[data-reef=close]');
 await p.waitForSelector('.schoolLayout');
 await tap(p,'[data-reef=close]');
 await tap(p,'header [data-reef=pantry]');
 await tap(p,'dialog[open] [data-reef=prizes]');
 await p.waitForSelector('.feedSupply.prizes');
 assert.match(await p.innerText('.questTide'),/2\/4 hoàn thành/);
 assert.deepEqual(await p.locator('.feedQuests article').evaluateAll(rows=>rows.map(t=>t.dataset.task)),['1','2','3','0']);
 await tap(p,'[data-reef=fishTask]');
 assert.equal(await p.locator('.feedQuests .claimed').count(),2);
 assert.equal((await save(p)).aquarium.rations.stock[1],2);
 assert.equal(await p.locator('[data-reef=fishTask]').count(),0);
 await tap(p,'[data-reef=close]');
 await p.waitForSelector('.feedSupply:not(.prizes)');
 await tap(p,'[data-reef=close]');
 await tap(p,'.bar [data-reef=shop]');
 const unknown=p.locator('.reefItem[data-reef=pick][data-id="5"]');
 assert.doesNotMatch(await unknown.innerHTML(),/Cá ngọc bích/);
 assert.match(await unknown.innerText(),/Bí ẩn\s+216\s+ngọc/);
 // Looking closer still keeps the secret. Only the price and the rest are told.
 await unknown.tap();
 assert.match(await p.innerText('.shopBuy'),/Loài mới[\s\S]*Mua loài bí ẩn ·\s+216\s+ngọc/);
 assert.doesNotMatch(await p.locator('.shopWrap').innerHTML(),/Cá ngọc bích/);
 assert.ok(await p.locator('.shopBuy [data-reef=buy]').isEnabled());
 assert.equal(await unknown.locator('.eggName[data-grade="1"],.unknownFish .specimen').count(),2);
 const sold=p.locator('.reefItem');
 assert.equal(await sold.locator('.unknownFish').count(),await p.locator('.reefItem.unseen').count());
 // This tank holds every species, so nothing is left for a later level.
 assert.equal(await sold.count(),35);
 assert.equal(await p.locator('.shopLater').count(),0);
 assert.ok(await p.locator('.reefItem.unseen').filter({hasText:'vỏ ốc'}).count()>0);
 await tap(p,'[data-reef=shelf][data-id="1"]');
 const balance=(await save(p)).aquarium.pearls;
 await tap(p,'[data-reef=pick][data-id="0"]');
 await tap(p,'.shopBuy [data-reef=place]');
 await p.evaluate(()=>window.anh3Back());
 await p.waitForSelector('.shopBuy [data-reef=place][data-id="0"]');
 assert.equal((await save(p)).aquarium.pearls,balance)
});

test('Admin and recovery use an isolated local database',()=>checkAdmin(browser));
