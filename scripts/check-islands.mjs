// The one-tap tools of the three islands, used the way a player uses them.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {launchBrowser,home,localRoutes,openIsle,account,signIn,leftGoals} from './local-pages.mjs';
import {goals} from '../public/journey.js';
import {phrases} from '../public/game-chat.js';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});

async function game(t,viewport,change={}){
 const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
 page.setDefaultTimeout(20000);
 await localRoutes(page);
 await page.addInitScript(change=>{
  const now=Date.now(),ids=Array.from({length:16},(_,i)=>i+1);
  const growing=crop=>({crop,ready:now+400000,start:now-60000});
  const farm={nursery:2,hatched:ids,helper:1,fed:Object.fromEntries(ids.map(i=>[i,26])),
   tutorial:true,harvests:62,opened:3,stars:21,food:15,foodRule:1,barn:5,stock:[6,6,6,6,6,6],seeds:3,
   plots:[growing(2),growing(3),null,null,null,null,growing(2),null,null]};
  const aquarium={version:2,fish:[0,1,2,3,4].map((id,key)=>({key,id,meals:15,fed:0})),
   rank:3,pearls:146,shells:6,rations:{rule:2,free:5,stock:[0,0,3,0],at:now,
    day:Math.floor((now+7*3600000)/86400000),claimed:1,done:[3,2,0]}};
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({
   hero:0,name:'Bé Mây',islandSeason:1,graphics:'speed',xp:5600,coins:10455,gems:61,
   ...change.user,farm:{...farm,...change.farm},aquarium:{...aquarium,...change.aquarium}
  }))
 },change);
 await page.goto(home+'?may=1');
 await page.waitForSelector('#map');
 await page.waitForSelector('#islandLoad',{state:'detached'});
 return page
}
const portrait={width:390,height:844},landscape={width:568,height:320};
const tap=(page,q)=>page.locator(q+':visible').first().tap();
// Two quick touches on the same spot, whatever the first one changed there.
const twice=async(page,q)=>{
 const el=page.locator(q+':visible').first();
 await el.scrollIntoViewIfNeeded();
 const {x,y,width,height}=await el.boundingBox();
 await page.touchscreen.tap(x+width/2,y+height/2);
 await page.touchscreen.tap(x+width/2,y+height/2)
};
const save=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')));
const saved=(page,check,arg)=>page.waitForFunction(({check,arg})=>
 Function('user','arg','return '+check)(JSON.parse(localStorage.getItem('anh3.d1.local.v1')),arg),{check,arg});

for(const [name,viewport] of Object.entries({portrait,landscape}))
 test('Đảo Mây keeps the chosen seed in hand, waters one pot or row and grinds in one tap, '+name,async t=>{
  const p=await game(t,viewport);
  await openIsle(p,'farm');
  // The tray covers the dock and leaves every pot where it was.
  const pot=p.locator('[data-farm=plot][data-index="2"]'),before=await pot.boundingBox();
  await pot.tap();
  await p.waitForSelector('.seedTray [data-farm=seed]');
  assert.deepEqual(await pot.boundingBox(),before);
  await tap(p,'.seedTray [data-farm=seed][data-index="0"]');
  await tap(p,'.seedTray [data-farm=dismiss]');
  await p.waitForSelector('.seedTray',{state:'detached'});
  // A tool with nothing to do says why.
  assert.equal(await p.getAttribute('.gardenDock [data-farm=collect]','aria-disabled'),'true');
  await p.locator('.gardenDock [data-farm=collect]').dispatchEvent('click');
  assert.match(await p.innerText('.farmNotice'),/Chưa có chậu chín/);
  assert.equal(await p.locator('[data-farm=waterAll]').count(),0);
  const plot=i=>p.locator('[data-farm=plot][data-index="'+i+'"]');
  await plot(0).tap();
  await saved(p,'user.farm.plots[0].watered&&!user.farm.plots[1].watered');
  const a=await plot(1).boundingBox(),b=await plot(2).boundingBox();
  await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();
  await p.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:6});await p.mouse.up();
  await saved(p,'user.farm.plots[1].watered&&user.farm.plots[2].watered&&!user.farm.plots[6].watered');
  const food=(await save(p)).farm.food;
  await tap(p,'nav [data-farm=tab][data-index="1"]');
  await tap(p,'[data-farm=millAll][data-index="0"]');
  await saved(p,'user.farm.stock[0]===0&&user.farm.food>arg',food)
 });

test('Đảo Pet feeds everyone on the island and hands out jobs in one tap each',async t=>{
 const p=await game(t,portrait);
 await openIsle(p,'pets');
 await tap(p,'.isle[data-farm=homes][data-index="0"]');
 const meals=(await save(p)).farm.fed;
 // Nobody is hungry, so the window first shows which dishes the tap would use.
 await tap(p,'.isleActions [data-farm=feedAll]');
 const rows=await p.locator('.mealPlan>ul li:not(.unfed)').allInnerTexts();
 assert.ok(rows.length>1&&rows.every(row=>/1\s[^\d]*\+\d+ XP/.test(row)));
 assert.match(await p.innerText('.mealStock'),/Dùng \d+, còn \d+/);
 assert.deepEqual((await save(p)).farm.fed,meals);
 // A double tap serves one meal, and what lies under the window stays shut.
 await twice(p,'.farmPopup [data-farm=feedPlan][data-index="1"]');
 await saved(p,'Object.keys(arg.meals).filter(k=>user.farm.fed[k]>arg.meals[k]).length===arg.rows',{meals,rows:rows.length});
 assert.equal((await save(p)).farm.stock.reduce((a,b)=>a+b,0),36-rows.length);
 assert.equal(await p.locator('.farmPopup[open]').count(),0);
 await tap(p,'.isleActions [data-farm=workAll]');
 await saved(p,'user.farm.homes.flat().length>1')
});

test('A level is bought with food only after its price and the rest are shown',async t=>{
 const p=await game(t,portrait);
 await openIsle(p,'pets');
 await tap(p,'.nurseryTabs [data-index="1"]');
 await tap(p,'.speciesCard[data-index="2"]');
 // A double tap on the offer only opens the question.
 await twice(p,'[data-farm=askLevel][data-index="1"]');
 const say=await p.textContent('.askLevel p'),[,cost,food,left]=say.match(/Dùng (\d+) trong (\d+) phần ăn.*còn (\d+) phần/).map(Number);
 assert.equal(food,15);assert.equal(food-cost,left);assert.equal((await save(p)).farm.food,15);
 await p.waitForTimeout(450);
 // A double tap on the answer pays once.
 await twice(p,'.askLevel [data-farm=evolveFeed]');
 await saved(p,'user.farm.food===arg',left);
 await p.waitForTimeout(450);
 assert.equal((await save(p)).farm.food,left)
});

// Whether something is whole: inside the screen, on top, with no letters cut off.
const whole=(p,q)=>p.locator(q+':visible').first().evaluate(el=>{
 const r=el.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
 return r.x>=0&&r.y>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&!!top&&(el.contains(top)||top.contains(el))&&el.scrollWidth<=el.clientWidth+1
});
for(const [name,viewport] of Object.entries({narrow:{width:320,height:568},portrait}))
 test('The chosen filter of the pet book stays in sight after a visit to a pet, '+name,async t=>{
  const fed=Object.fromEntries(Array.from({length:16},(_,i)=>[i+1,i===2?26:28])),p=await game(t,viewport,{farm:{fed}});
  await openIsle(p,'pets');
  await tap(p,'.nurseryTabs [data-index="1"]');
  await tap(p,'.petFilters button:last-child');
  const check=async()=>{
   await p.waitForSelector('.filterNote');
   assert.ok(await whole(p,'.petFilters [aria-pressed=true]'));
   assert.match(await p.innerText('.petFilters [aria-pressed=true]'),/Sắp lên cấp/);
   assert.equal(await p.locator('.speciesCard').count(),1);
   assert.ok(await whole(p,'.speciesCard'))
  };
  await check();
  await tap(p,'.speciesCard');
  await p.waitForSelector('.petHead');
  await p.evaluate(()=>window.anh3Back());
  await check();
  await tap(p,'.filterNote button');
  await p.waitForFunction(()=>document.querySelectorAll('.speciesCard').length>1)
 });

test('A meal that empties the barn says so before anyone scrolls',async t=>{
 const p=await game(t,landscape,{farm:{hatched:[1,2,3],fed:{1:26,2:22,3:26},stock:[1,1,1,0,0,0]}});
 await openIsle(p,'pets');
 await tap(p,'.isle[data-farm=homes][data-index="0"]');
 await tap(p,'.isleActions [data-farm=feedAll]');
 assert.match(await p.innerText('.mealStock'),/Bữa này sẽ dùng hết\s+Bí vàng\s*,\s*Dâu tây\s+và\s+Cà rốt\s+trong kho/);
 assert.ok(await whole(p,'.mealStock'));
 assert.ok(await whole(p,'.farmPopup footer [data-farm=feedPlan]'))
});

for(const [name,viewport] of Object.entries({narrow:{width:320,height:568},low:landscape,wide:{width:844,height:390}}))
 test('Level, helper and water are never cut off, '+name,async t=>{
  const p=await game(t,viewport);
  await openIsle(p,'farm');
  assert.ok(await whole(p,'.helperSkillBar small'));
  await tap(p,'nav [data-farm=tab][data-index="3"]');
  await tap(p,'.isle[data-farm=homes][data-index="0"]');
  await tap(p,'.residents [data-index="1"]');
  assert.match(await p.innerText('.careFacts small'),/^Cấp \d+ · \d+\/\d+ XP/);
  assert.ok(await whole(p,'.careFacts small'));
  // Each dish shows its picture, and its words stay clear of the button.
  const dishes=p.locator('.carePanel .petDish');
  assert.equal(await dishes.count(),2);
  assert.ok(await dishes.evaluateAll(list=>list.every(b=>{
   const art=b.querySelector('.illustration').getBoundingClientRect(),range=document.createRange();
   range.selectNodeContents(b.querySelector('small'));
   return art.width>=18&&art.height>=18&&range.getBoundingClientRect().right<=b.querySelector('strong').getBoundingClientRect().left+1
  })));
  await p.evaluate(()=>{for(let i=0;i<4&&document.querySelector('#modal[open]');i++)window.anh3Back()});
  await openIsle(p,'fish');
  // The four shelves of the shop never share a point.
  await tap(p,'.bar [data-reef=shop]');
  assert.ok(await p.locator('.reefShelves button').evaluateAll(list=>list.length===4&&list.every((b,i)=>{
   const r=b.getBoundingClientRect();
   return r.width>=60&&r.height>=44&&(!i||list[i-1].getBoundingClientRect().right<=r.left+1)&&
    [r.left+3,r.right-3].every(x=>document.elementFromPoint(x,r.top+r.height/2)?.closest('button')===b)
  })));
  await tap(p,'[data-reef=close]');
  assert.match(await p.innerText('.lagoon .water'),/Sạch \d+%/);
  // The water line lets touches through, so only its box is checked.
  assert.ok(await p.locator('.lagoon .water').evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.getBoundingClientRect().right<=innerWidth))
 });

// A pet is a large button in the middle of the island, so fingers often land on one.
test('Đảo Pet zooms and pans when a gesture starts on a pet, and a tap still selects it',async t=>{
 const p=await game(t,portrait),input=await p.context().newCDPSession(p);
 const touch=(type,points=[])=>input.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))});
 await openIsle(p,'pets');
 await tap(p,'.isle[data-farm=homes][data-index="0"]');
 await p.waitForSelector('.clearing:not([data-arriving],[aria-busy]) .petWorld canvas');
 const zoom=()=>p.locator('.clearing [data-view=front]').textContent();
 // The middle of a pet that nothing else covers, with room for both fingers.
 const grip=()=>p.evaluate(()=>{
  for(const el of document.querySelectorAll('.wanderer')){
   const {left,top,width,height}=el.getBoundingClientRect(),x=left+width/2,y=top+height/2;
   if([-15,0,15].every(dx=>document.elementFromPoint(x+dx,y)===el))return {x,y,id:el.dataset.index}
  }
 });
 const pinch=await grip();
 assert.ok(pinch);
 await touch('touchStart',[[pinch.x-15,pinch.y],[pinch.x+15,pinch.y]]);
 await touch('touchMove',[[pinch.x-24,pinch.y],[pinch.x+24,pinch.y]]);
 await touch('touchEnd');
 assert.equal(await zoom(),'1.6×');
 assert.equal(await p.locator('.wanderer.chosen').count(),0);
 // A finished pinch must not swallow the next tap.
 const pet=await grip();
 assert.ok(pet);
 await p.touchscreen.tap(pet.x,pet.y);
 await p.waitForSelector('.wanderer.chosen[data-index="'+pet.id+'"]');
 const drag=await grip();
 assert.ok(drag);
 const from=await p.locator('.wanderer[data-index="'+drag.id+'"]').evaluate(el=>el.getBoundingClientRect().x);
 await touch('touchStart',[[drag.x,drag.y]]);
 for(const dx of [12,40])await touch('touchMove',[[drag.x-dx,drag.y]]);
 await touch('touchEnd');
 await p.waitForFunction(([id,x])=>document.querySelector('.wanderer[data-index="'+id+'"]').getBoundingClientRect().x<x-20,[drag.id,from]);
 assert.equal(await p.locator('.wanderer.chosen').getAttribute('data-index'),pet.id);
 assert.equal(await zoom(),'1.6×');
 await p.locator('.wanderer.chosen').dispatchEvent('wheel',{deltaY:-200});
 await p.waitForFunction(()=>document.querySelector('.clearing [data-view=front]').textContent!=='1.6×')
});

test('Đảo San Hô offers four grades of food while feeding and drops a bought fish in from above',async t=>{
 const p=await game(t,portrait);
 await openIsle(p,'fish');
 // The whole school is fed fish by fish, with a grade chosen for each meal.
 assert.equal(await p.locator('.schoolFeed').count(),0);
 assert.ok(await p.isHidden('.dishPick'));
 await tap(p,'[data-reef=watch]');
 assert.equal(await p.locator('.dishPick [data-reef=dish]:visible').count(),4);
 await tap(p,'.dishPick [data-reef=dish][data-id="2"]');
 await p.locator('.lagoon>canvas').press('Enter');
 await saved(p,'user.farm.food===arg&&user.aquarium.rations.stock[2]===2&&user.aquarium.fish.some(f=>f.full===360&&f.meals===18)',15);
 await tap(p,'[data-reef=watch]');
 await p.waitForSelector('.dishPick',{state:'hidden'});
 await tap(p,'.bar [data-reef=shop]');
 // A card only picks the fish. The one button tells the price.
 await tap(p,'[data-reef=pick][data-id="1"]');
 assert.equal((await save(p)).aquarium.fish.length,5);
 assert.equal(await p.locator('.reefItem[aria-pressed=true]').count(),1);
 assert.match(await p.innerText('.shopBuy'),/Mua cá bướm ·\s+\d+\s+ngọc/);
 const pearls=(await save(p)).aquarium.pearls;
 await twice(p,'.shopBuy [data-reef=buy]');
 await saved(p,'user.aquarium.fish.length===6&&user.aquarium.pearls<arg',pearls);
 await p.waitForTimeout(450);
 assert.equal((await save(p)).aquarium.fish.length,6)
});

for(const [name,viewport] of Object.entries({portrait,landscape}))
 test('Đảo San Hô sells a fish after a clear question, '+name,async t=>{
  const p=await game(t,viewport);
  await openIsle(p,'fish');
  await tap(p,'.bar [data-reef=shop]');
  await tap(p,'[data-reef=shelf][data-id="3"]');
  const before=(await save(p)).aquarium;
  await tap(p,'[data-reef=sell][data-id="4"]');
  await p.waitForSelector('.sellFish');
  assert.equal((await save(p)).aquarium.fish.length,5);
  await tap(p,'.sellFish [data-reef=confirm]');
  await saved(p,'user.aquarium.fish.length===4&&!user.aquarium.fish.some(f=>f.key===4)&&user.aquarium.pearls>arg',before.pearls)
 });

test('A pinned house leads from the island to the reef and back to its place',async t=>{
 const p=await game(t,portrait,{aquarium:{pearls:9}});
 await openIsle(p,'pets');
 await tap(p,'.isle[data-farm=homes][data-index="0"]');
 await tap(p,'.isleActions [data-farm=construct]');
 await tap(p,'.buildPanel [data-farm=lot][data-index="1"]');
 await saved(p,'user.homeGoal?.slot===1');
 const {pet}=(await save(p)).homeGoal;
 await tap(p,'.houseGoal [data-farm=reefHome]');
 await p.waitForSelector('.reefGoal:has-text("9/12 ngọc")');
 // Selling a fish earns the rest. The reef then points back to the island.
 await tap(p,'.bar [data-reef=shop]');
 await tap(p,'[data-reef=shelf][data-id="3"]');
 await tap(p,'[data-reef=sell]');
 await tap(p,'.sellFish [data-reef=confirm]');
 await saved(p,'user.aquarium.pearls>=12');
 await tap(p,'[data-reef=close]');
 await tap(p,'.reefGoal.ready');
 await tap(p,'.houseGoal [data-farm=lot][data-index="1"]');
 await saved(p,'user.farm.builds[0].some(b=>b.pet===arg&&b.slot===1)&&!user.homeGoal',pet)
});

test('The quick words of the chat follow the island, and what is being typed stays',async t=>{
 const p=await game(t,portrait),words=()=>p.locator('.gcPhrases button').allInnerTexts();
 await openIsle(p,'pets');
 await tap(p,'#gameChatToggle');
 assert.deepEqual(await words(),phrases.pets);
 await p.fill('#gameChat input','Chờ mình');
 await tap(p,'.gcClose');
 await tap(p,'nav [data-farm=tab][data-index="0"]');
 await tap(p,'#gameChatToggle');
 assert.deepEqual(await words(),phrases.farm);
 assert.equal(await p.inputValue('#gameChat input'),'Chờ mình');
 assert.equal(await p.getAttribute('#gameChat input','data-channel'),'lobby');
 await tap(p,'.gcClose');
 await tap(p,'nav [data-farm=tab][data-index="3"]');
 await tap(p,'#gameChatToggle');
 assert.deepEqual(await words(),phrases.pets)
});

test('Every goal opens the page where it is done',async t=>{
 const places={cook:'[data-farm=cook]',trip:'.trailMissions',cargo:'.cargoHelp',build:'.farmPopup[open] .buildPanel',press:'[data-farm=bench][data-index="2"].gold',
  school:'.reefBook[open] .reefShelves',breed:'.reefTabs [data-id="2"][aria-pressed=true]',dive:'.reefTabs [data-id="3"][aria-pressed=true]',decor:'.reefTabs [data-id="4"][aria-pressed=true]'};
 const ids=Object.keys(places);
 for(let i=0;i<ids.length;i+=3){
  const three=ids.slice(i,i+3),change=leftGoals(...three);
  const p=await game(t,i%2?landscape:portrait,{user:change,...three.includes('school')&&{aquarium:{fish:[{key:0,id:0,meals:15,fed:0}],next:1}}});
  for(const id of three){
   await tap(p,'#profile');await tap(p,'#modal [data-act=journey]');
   await p.locator('.journeyPanel [data-id="'+goals.findIndex(g=>g.id===id)+'"][data-act=goalGo]').tap();
   await p.waitForSelector(places[id]).catch(()=>assert.fail(id+' opened somewhere else'));
   // Back closes one layer at a time until the lobby is there again.
   for(let n=0;n<5&&!await p.locator('#profile:visible').count()|await p.locator('#modal[open]').count();n++){
    await p.locator('.farmPopup[open] [data-farm=dismiss],.reefBook[open] [data-reef=close],.skyFarm:not(:has(.farmPopup[open])) [data-farm=back],.skyFarm:not(:has(.farmPopup[open])) [data-farm=exit],.lagoon:not(:has(.reefBook[open])) header [data-reef=exit]').locator('visible=true').first().tap()
   }
  }
 }
});
test('The guide of a group of games takes its whole row, and the chat stays while a pet is cared for',async t=>{
 for(const viewport of [{width:844,height:390},landscape,portrait]){
  const p=await game(t,viewport);
  await tap(p,'#map');
  await tap(p,'.modeTips summary');
  const [guide,line,shelf]=await p.locator('.modeTips[open]').evaluate(el=>[el,el.querySelector('p'),el.closest('.gameShelf')].map(n=>{const r=n.getBoundingClientRect();return [r.width,r.height]}));
  assert.ok(line[0]>shelf[0]*.85,'words need room: '+line[0]);
  assert.ok(guide[1]<viewport.height*.6,'guide '+guide[1]);
  assert.match(await p.innerText('.modeTips[open]'),/nút đỏ để bắn/);
  await tap(p,'#modal .exit');
  await openIsle(p,'pets');
  await p.locator('.isle[data-index="0"]').tap();
  await p.locator('.residents [data-index="1"]').tap();
  await p.waitForSelector('.skyFarm.caring .carePanel');
  await tap(p,'#gameChatToggle');
  assert.ok(await p.isVisible('#gameChat'));
  await tap(p,'#gameChat .gcClose');
  assert.equal(await p.locator('.skyFarm.caring .residents [data-index="1"].chosen').count(),1);
  // The two round buttons in the corner do not cover each other.
  const [chat,help]=await Promise.all(['#gameChatToggle','.careGuide'].map(q=>p.locator(q).boundingBox()));
  assert.ok(chat.width>=44&&chat.height>=44&&chat.x+chat.width<=help.x,JSON.stringify([chat,help]))
 }
});

test('A message in a match takes one line and counts the ones that follow it',async t=>{
 const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 t.after(()=>p.close());p.setDefaultTimeout(20000);
 await localRoutes(p);
 const chat=[{id:1,from:'x1',name:'Cún',text:'Hôm qua',at:Date.now()}];
 await p.route('**/api/room',route=>{
  const after=route.request().postDataJSON().after||0;
  return route.fulfill({headers:{'Access-Control-Allow-Origin':'*'},json:{now:Date.now(),me:'me1',users:[],chat:chat.filter(m=>m.id>after)}})
 });
 await p.addInitScript(()=>{localStorage.setItem('anh3.welcomeFilm.v1','1');localStorage.setItem('anh3.installSeen','1')});
 await signIn(p,account({hero:0,name:'Bé Mây',graphics:'speed',xp:5600,coins:4000,gems:30}));
 await tap(p,'#map');await tap(p,'.gameShelf [data-act=maze]');await tap(p,'[data-act=enterGarden]');
 await p.waitForSelector('#maze #gameChatToggle');
 for(const [text,count] of [['Bạn đang chơi gì đó, cho mình vào chơi cùng với được không nè',[]],['Alo alo',['2']]]){
  chat.push({id:chat.length+1,from:'x1',name:'Cún Con Dễ Thương',text,at:Date.now()});
  await p.waitForFunction(text=>{const pop=document.querySelector('#gameChatPop');return !pop.hidden&&pop.querySelector('span').textContent.includes(text)},text);
  assert.deepEqual(await p.locator('#gameChatPop i:visible').allInnerTexts(),count);
  assert.ok((await p.locator('#gameChatPop').boundingBox()).height<=36)
 }
});

for(const [name,viewport] of Object.entries({narrow:{width:320,height:568},landscape}))
 test('Island and reef buttons stay whole and finger sized on the smallest phones, '+name,async t=>{
  const p=await game(t,viewport,{farm:{hatched:Array.from({length:42},(_,i)=>i+1)}});
  // Each button must be 44 px high, lie inside the screen and be on top there.
  const reachable=async q=>{
   await p.locator(q+':visible').first().waitFor();
   const lost=await p.locator(q+':visible').evaluateAll(list=>list.filter(b=>{
    const r=b.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    return r.height<43.5||r.x<0||r.y<0||r.right>innerWidth+.5||r.bottom>innerHeight+.5||!b.contains(top)
   }).map(b=>b.textContent+' '+JSON.stringify(b.getBoundingClientRect())));
   assert.deepEqual(lost,[],q)
  };
  await openIsle(p,'pets');
  await tap(p,'.isle[data-farm=homes][data-index="0"]');
  await reachable('.isleActions button');
  await tap(p,'.isleActions [data-farm=feedAll]');
  await reachable('.farmPopup:has(.mealPlan) footer button');
  await tap(p,'.farmPopup [data-farm=dismiss]');
  await tap(p,'.zoneHeading [data-farm=back]');
  await tap(p,'#modal .skyFarm header [data-farm=exit]');
  await openIsle(p,'fish');
  await tap(p,'.bar [data-reef=shop]');
  await reachable('.shopBuy [data-reef=buy]')
 });
