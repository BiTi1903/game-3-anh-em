import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {checkAdmin} from './check-admin.mjs';
import {account,launchBrowser,home,localRoutes,openIsle,leftGoals,signIn} from './local-pages.mjs';
import {boards} from '../public/fame-rules.js';
import {player} from '../public/player.js';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});

const portrait={width:390,height:844},landscape={width:568,height:320};
async function game(t,viewport=portrait,change={}){
 const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
 page.setDefaultTimeout(30000);
 await localRoutes(page);
 await page.addInitScript(change=>{
  const ids=Array.from({length:16},(_,i)=>i+1);
  const farm={nursery:2,hatched:ids,helper:1,fed:Object.fromEntries(ids.map(i=>[i,26])),
   tutorial:true,harvests:62,opened:3,stars:21,food:15,foodRule:1,barn:5,stock:[6,6,6,6,6,6]};
  const aquarium={version:2,fish:[0,1,2,3,4].map((id,key)=>({key,id,meals:15,fed:0})),
   rank:3,pearls:218,shells:6,rations:{rule:2,free:5,at:Date.now(),
    day:Math.floor((Date.now()+7*3600000)/86400000),claimed:1,done:[3,2,0]}};
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({
   hero:0,name:'Bé Mây',islandSeason:1,graphics:'speed',xp:5600,coins:10455,gems:61,farm,aquarium,...change
  }))
 },change);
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

test('Every group of games is one tap away on a low screen, and the wardrobe tells worn, owned and tried apart',async t=>{
 const p=await game(t,landscape);
 await tap(p,'#map');
 await tap(p,'.shelfNav button:last-child');
 const inside=await p.locator('.gameShelf [data-act=fish]').evaluate(el=>el.getBoundingClientRect().bottom<=document.querySelector('#modal').getBoundingClientRect().bottom);
 assert.ok(inside,'Đảo San Hô is still below the fold');
 await tap(p,'#modal .exit');
 await tap(p,'#menu [data-act=dress]');
 await tap(p,'#categories10 [data-opt="3"]');
 await tap(p,'#types10 [data-opt="21"]');
 const worn=p.locator('#swatch10 button.worn');
 // A cell is skipped (content-visibility) and reads as empty until its first picture is drawn.
 const drawn=()=>p.waitForFunction(()=>document.querySelector('#swatch10 button.worn')?.innerText.trim());
 await drawn();
 assert.match(await worn.innerText(),/Đang mặc/);
 await tap(p,'#swatch10 button[data-state=owned]:not(.set)');
 // Trying a piece on moves the gold border. The label stays on what is saved.
 const tried=p.locator('#swatch10 button.set');
 assert.equal(await tried.locator('.hanger').count(),1);
 await drawn();
 assert.match(await worn.innerText(),/Đang mặc/);
 assert.equal(await p.locator('#swatch10 button.worn.set').count(),0)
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

test('The other hero can be browsed on a phone held sideways, and nothing there can be bought or worn',async t=>{
 for(const hero of [0,1]){
  const p=await game(t,{width:844,height:390},{hero});
  await tap(p,'#menu [data-act=dress]');
  await tap(p,'#categories10 [data-room=outfits]');
  const own=(await save(p)).look;
  await tap(p,'.mirror [data-room=previewHero]');
  // Cards whose middle answers to a finger.
  const inReach=()=>p.locator('#swatch10 button[data-opt]').evaluateAll(list=>list.filter(b=>{
   const r=b.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return top&&b.contains(top)
  }).map(b=>b.dataset.opt));
  await p.waitForFunction(()=>document.querySelector('#swatch10').clientHeight>200);
  const first=await inReach();
  assert.ok(first.length>=4,'cards in reach: '+first.length);
  const other=p.locator('#swatch10 button[data-opt="'+first[1]+'"]');
  await other.tap();
  assert.equal(await other.getAttribute('aria-pressed'),'true');
  await p.locator('#swatch10').evaluate(el=>{el.scrollTop=el.scrollHeight});
  assert.ok((await inReach()).some(id=>!first.includes(id)),'the list must scroll');
  assert.equal(await p.locator('.wardBuy button').count(),1);
  await tap(p,'.wardBuy [data-room=previewHero]');
  assert.ok(await p.locator('#types10').isVisible());
  assert.deepEqual((await save(p)).look,own);
  assert.equal((await save(p)).coins,10455)
 }
});

test('Names of the reef pages and the code of a kitchen fit a phone held sideways',async t=>{
 const p=await game(t,landscape);
 await openIsle(p,'fish');
 await tap(p,'.bar [data-reef=library]');
 const food=(await save(p)).aquarium.rations;
 for(const width of [568,640]){
  await p.setViewportSize({width,height:landscape.height});
  for(const id of [0,2,3,4,5]){
   await p.locator('.reefTabs [data-id="'+id+'"]').tap();
   const cut=await p.locator('.reefTabs button').evaluateAll(list=>list.filter(b=>b.scrollWidth>b.clientWidth).map(b=>b.textContent));
   assert.deepEqual(cut,[],width+'px');
   const [tab,row]=await Promise.all(['.reefTabs [aria-pressed=true]','.reefTabs'].map(q=>p.locator(q).boundingBox()));
   assert.ok(tab.x>=row.x-1&&tab.x+tab.width<=row.x+row.width+1,'the open page stays in sight: '+id)
  }
 }
 // Turning pages is not feeding.
 assert.deepEqual((await save(p)).aquarium.rations,food);
 await p.setViewportSize(landscape);
 await tap(p,'[data-reef=close]');
 await tap(p,'.lagoon header [data-reef=exit]');
 await tap(p,'#modal .exit');
 await tap(p,'#map');
 await tap(p,'.gameShelf [data-act=kitchen]');
 for(const q of ['#panCode','[data-pan=join]'])
  assert.ok(await p.locator(q).evaluate(el=>{
   const r=el.getBoundingClientRect(),box=document.querySelector('#modal').getBoundingClientRect();
   return r.top>box.top&&r.bottom<=box.bottom&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }),q)
});

test('The goal in the lobby is two taps from done, and an order keeps its place while its crop grows',async t=>{
 const p=await game(t,portrait,leftGoals('order'));
 assert.match(await p.innerText('#goal'),/Giao một đơn hàng/);
 await tap(p,'#goal');
 const card=p.locator('.orderCard.payable[class]:not([data-turn])').first();
 await card.locator('[data-farm=deliver]').tap();
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')).journey.done.includes('order'));
 assert.equal((await save(p)).farm.delivered,1);
 // Nothing in the barn: the crop is one tap away, and so is the way back.
 const farm={nursery:2,hatched:[1],helper:1,fed:{1:26},tutorial:true,harvests:62,opened:3,stars:21,food:15,foodRule:1,barn:5,stock:[]};
 for(const viewport of [portrait,landscape]){
  const q=await game(t,viewport,{...leftGoals('order'),farm});
  await tap(q,'#goal');
  const wanted=q.locator('.orderCard:not([data-turn])').first(),name=await wanted.getAttribute('data-name');
  await wanted.locator('.findGoods').tap();
  await tap(q,'.seedTray [data-farm=dismiss]');
  const back=q.locator('[data-farm=orderBack]');
  assert.equal(await back.innerText(),'‹ '+name);
  await back.tap();
  assert.ok(await q.locator('.orderCard[data-name="'+name+'"]').isVisible());
  await q.locator('nav [data-farm=tab][data-index="0"]').tap();
  await q.waitForSelector('.gardenDock');
  assert.equal(await back.count(),0)
 }
});
test('A new player meets the map of doors, finds Tổ Ấm locked and downloads no film',async t=>{
 for(const viewport of [portrait,landscape,{width:320,height:568},{width:568,height:320},{width:1272,height:605}]){
  const p=await browser.newPage({viewport,serviceWorkers:'block'}),films=[],errors=[];
  t.after(()=>p.close());p.setDefaultTimeout(20000);
  p.on('request',r=>{if(r.url().includes('/intro/'))films.push(r.url())});p.on('pageerror',e=>errors.push(e.message));
  await localRoutes(p);
  await p.addInitScript(()=>{localStorage.setItem('anh3.installSeen','1');window.showDoorMap=true});
  await signIn(p,account(player({hero:0,name:'Mây',journey:{done:[]}})));
  await p.waitForSelector('#doorMap[open]');
  assert.match(await p.innerText('.nestLock'),/cấp 7/);await p.waitForTimeout(500);
  assert.ok(await p.locator('.nestPromise').evaluate(e=>e.offsetHeight>=e.scrollHeight&&e.offsetHeight>150),'Tổ Ấm stands in full');
  const fits=q=>p.locator(q).evaluateAll(list=>list.every(e=>{const r=e.getBoundingClientRect();return r.left>=-1&&r.right<=innerWidth+1&&e.scrollWidth<=e.clientWidth+1}));
  assert.ok(await fits('#doorMap .body,#doorMap .doorCard,.nestPromise,.houseSteps li'),'fits '+viewport.width);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/map-'+viewport.width+'.png'});
  if(process.env.SHOTS){await p.locator('.doorPath').evaluate(e=>e.scrollIntoView({block:'start'}));await p.screenshot({path:process.env.SHOTS+'/path-'+viewport.width+'.png'})}
  await p.locator('.doorCard[data-door=fish]').click();
  assert.match(await p.innerText('.doorFoot p'),/Đảo San Hô · Cấp 5/);
  if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/map2-'+viewport.width+'.png'});
  await p.locator('.doorFoot button').click();await p.waitForSelector('#doorMap',{state:'detached'});
  assert.match(await p.textContent('#nest .sealTag'),/Cấp\s7/);assert.match(await p.textContent('#greenhouse .sealTag'),/Cấp\s6/);
  if(process.env.SHOTS){await p.waitForTimeout(600);await p.screenshot({path:process.env.SHOTS+'/lobby-'+viewport.width+'.png'})}
  await p.locator('#nest').click();await p.waitForSelector('#doorMap[open]');
  assert.match(await p.innerText('.doorFoot p'),/Tổ Ấm · Cấp 7/);
  assert.deepEqual(films,[]);assert.deepEqual(errors,[]);await p.close()
 }
});

test('Admin and recovery use an isolated local database',()=>checkAdmin(browser));
test('Sảnh Danh Vọng shows its winners, takes a heart and leads back to the lobby',async t=>{
 const page=await browser.newPage({viewport:portrait,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'}),errors=[],asked=[];
 page.on('pageerror',e=>errors.push(e.message));t.after(async()=>{await page.close();assert.deepEqual(errors,[])});page.setDefaultTimeout(30000);
 await localRoutes(page);
 const names=['Mây','Thiện','Gấu','Sóc'],people=Object.fromEntries(names.map((name,i)=>['p'+i,{name,hero:i%2,look:[],level:9-i,hearts:i,given:false}]));
 const rows=names.map((_,i)=>['p'+i,40-i,3]),all=Object.fromEntries(boards.map(b=>[b.key,b.key==='fish'?[]:rows]));
 await page.route('**/api/duel',route=>{
  const sent=route.request().postDataJSON();asked.push(sent);
  return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:sent.op==='heart'?{hearts:2,left:4}:{people,boards:all,mine:{farm:[40,3,1]},me:'p0',left:5}})
 });
 await signIn(page,account({hero:0,name:'Mây',islandSeason:1,graphics:'speed',...leftGoals()}));
 await tap(page,'#fameDoor');await page.waitForSelector('.nestDoor',{state:'detached'});
 const checkVista=async key=>{
  await page.locator('.fameVista').evaluate(img=>img.decode());
  assert.equal(await page.locator('.fameVista').getAttribute('src'),'app/hall-'+key+'.webp')
 };
 await checkVista('farm');
 assert.deepEqual(await page.locator('.fameTag b').allInnerTexts(),['Mây','Thiện','Gấu']);
 assert.deepEqual(await page.locator('.fameHalls small').allInnerTexts(),['Đảo Mây','Đảo Pet','Đảo San Hô','Tổ Ấm']);
 await tap(page,'.fameTurn.next');await page.waitForFunction(()=>document.querySelector('.fame').dataset.hall==='pets'&&!document.querySelector('.fame.moving'));
 await checkVista('pets');
 for(const viewport of [landscape,portrait]){
  await page.setViewportSize(viewport);await page.waitForTimeout(120);
  await page.waitForFunction(()=>{
   const [one,two,three]=Array.from(document.querySelectorAll('.fameTag'),b=>b.getBoundingClientRect());
   return two.right<=one.left&&one.right<=three.left&&Math.max(one.bottom,two.bottom,three.bottom)<document.querySelector('.fameHalls button').getBoundingClientRect().top
  });
  assert.ok(await page.locator('.fameHalls').evaluate(el=>el.scrollWidth<=el.clientWidth&&Array.from(el.querySelectorAll('small')).every(label=>label.scrollWidth<=label.clientWidth)));
  assert.ok(await page.locator('.fame button:visible').evaluateAll(list=>list.every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)),viewport.width+'px buttons')
 }
 await tap(page,'.fameTag.place2');await tap(page,'[data-f=love]');
 await page.waitForFunction(()=>document.querySelector('[data-f=love]')?.disabled&&document.querySelector('.fameLeft b').textContent==='4');
 assert.deepEqual(asked.at(-1),{op:'heart',to:'p1'});
 for(let i=0;i<2;i++)await tap(page,'[data-f=after]');
 await page.waitForFunction(()=>document.querySelector('.fameWho h2')?.textContent==='Sóc');
 await page.setViewportSize(landscape);
 await tap(page,'[data-f=back]');await tap(page,'[data-f=list]');
 assert.equal(await page.locator('.famePanel.list li').count(),4);
 await tap(page,'[data-f=shut]');await tap(page,'button[aria-label="Sảnh Đảo San Hô"]');
 await page.waitForFunction(()=>document.querySelector('.fame').dataset.hall==='fish'&&!document.querySelector('.fame.moving'));
 await checkVista('fish');
 assert.equal(await page.locator('.fameTag.empty').count(),3);
 await tap(page,'button[aria-label="Sảnh Tổ Ấm"]');
 await page.waitForSelector('.fame[data-hall=nest]:not(.moving)');await checkVista('nest');
 await tap(page,'[data-f=back]');await page.waitForSelector('.fame',{state:'detached'});assert.ok(await page.locator('#fameDoor').isVisible())
});

test('One tab plays at a time: the second asks, the first saves and steps aside, and either can take over',async t=>{
 const context=await browser.newContext({viewport:landscape,reducedMotion:'reduce',serviceWorkers:'block'});
 t.after(()=>context.close());
 await context.addInitScript(()=>{localStorage.setItem('anh3.welcomeFilm.v1','1');localStorage.setItem('anh3.installSeen','1')});
 const server=account({hero:0,name:'Bé Mây',graphics:'speed',coins:100,...leftGoals()});
 const errors=[];
 async function tab(){
  const page=await context.newPage();
  page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
  await localRoutes(page);
  return page
 }
 const playing=async page=>{
  await page.waitForSelector('#islandLoad',{state:'detached'});
  assert.equal(await page.locator('#otherTab,#signedOut').count(),0)
 };
 const first=await tab();
 await signIn(first,server);await playing(first);
 // Reloading the only tab asks nothing.
 await first.reload();await playing(first);
 const second=await tab(),entered=signIn(second,server);
 await second.waitForSelector('#otherTab[open]');
 // Until the player chooses, the first tab goes on undisturbed.
 await playing(first);
 await second.keyboard.press('Escape');await second.keyboard.press('Escape');
 assert.ok(await second.isVisible('#otherTab[open]'));
 // A change made a moment before moving is in the save that the new tab opens.
 await first.evaluate(()=>{document.querySelector('#profile').click()});
 await first.fill('#nickname','Mây Mới');await first.click('[data-act=rename]');
 await second.click('#otherTab button');await entered;await playing(second);
 assert.equal(server.data.name,'Mây Mới');
 await second.waitForSelector('#profile .fullName:text("Mây Mới")');
 await first.waitForSelector('#otherTab[open]');
 const taken=server.taken.length;
 await first.waitForTimeout(1500);
 assert.equal(server.taken.length,taken);
 // Back again, then the other tab closes and nothing is asked.
 await first.click('#otherTab button');await playing(first);
 await second.waitForSelector('#otherTab[open]');
 await second.close();
 await first.reload();await playing(first);
 // Signing in by password in a new tab takes over without a question and stays signed in.
 await first.evaluate(()=>localStorage.removeItem('anh3.remember.v1'));
 const third=await tab();
 await signIn(third,server);await playing(third);
 await first.waitForSelector('#otherTab[open]');
 await third.reload();await playing(third);
 // On this device alone, without an account, the same holds.
 const solo=await browser.newContext({viewport:portrait,reducedMotion:'reduce',serviceWorkers:'block'});
 t.after(()=>solo.close());
 await solo.addInitScript(()=>{if(!localStorage.getItem('anh3.d1.local.v1'))localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',graphics:'speed'}))});
 const one=await solo.newPage(),two=await solo.newPage();
 await localRoutes(one);await localRoutes(two);
 await one.goto(home+'?may=1');await playing(one);
 await two.goto(home+'?may=1');await two.waitForSelector('#otherTab[open]');
 await two.screenshot({path:'/tmp/tab-doc.png'});
 await two.click('#otherTab button');await playing(two);
 await one.waitForSelector('#otherTab[open]');
 assert.deepEqual(errors,[])
});
