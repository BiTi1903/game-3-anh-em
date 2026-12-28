// Plays Vườn Hộ Vệ by touch on the built page. Run after build:github.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {lawn} from '../public/guard-scene.js';
import {launchBrowser,home,localRoutes} from './local-pages.mjs';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});
const shots=process.env.SHOTS;
async function open(t,viewport,save={}){
 const page=await browser.newPage({viewport,isMobile:true,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:shots?2:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
 page.setDefaultTimeout(9000);
 await localRoutes(page);
 await page.addInitScript(save=>{
  if(!localStorage.getItem('anh3.d1.local.v1'))localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',graphics:'speed',xp:100,coins:100,gems:30,...save}))
 },save);
 await page.goto(home+'?may=1');
 await page.waitForSelector('#islandLoad',{state:'detached'});
 await page.locator('#map').tap();
 await page.locator('.gameShelf [data-act=guard]').tap();
 await page.waitForSelector('.gdMap');
 return page
}
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')));
const snap=(page,name)=>shots&&page.screenshot({path:shots+'/'+name+'.png'});
async function bed(page,row,col,open){
 const box=await page.locator('.gdStage').boundingBox();
 const {ox,oy,cw,ch}=lawn(box.width,box.height,open);
 return [box.x+ox+(col+.5)*cw,box.y+oy+(row+.5)*ch]
}
// Names the parts that stick out of the screen or hide some of their own words.
const outside=(page,q)=>page.locator(q).evaluateAll(list=>list.filter(el=>{
 const r=el.getBoundingClientRect();
 return r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1||!el.matches('.gdNode')&&el.scrollWidth>el.clientWidth+1
}).map(el=>el.className+' '+el.textContent.slice(0,30)));

test('A new player wins the first level by touch and keeps the reward',async t=>{
 const p=await open(t,{width:390,height:844});
 assert.equal(await p.locator('.gdNode:enabled').count(),1);
 await snap(p,'home-new');
 assert.match(await p.textContent('.gdPlay'),/1-1/);
 await p.locator('.gdNode.next').tap({force:true});
 // The first level has nothing to choose, it opens straight on the lawn.
 await p.waitForFunction(()=>document.querySelector('.gdSun b')?.textContent==='150');
 assert.equal(await p.locator('.gdCards .lead').getAttribute('data-slot'),'0');
 await p.locator('[data-do=speed]').tap();
 // Tap a card then a bed, and tap the sun as it falls.
 await p.locator('[data-slot="0"]').tap();
 await p.touchscreen.tap(...await bed(p,2,0,3));
 await p.waitForFunction(()=>Number(document.querySelector('.gdSun b').textContent)<=100);
 const wants=[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]];let done=0;
 for(let i=0;i<260&&await p.locator('.gdCover').isHidden();i++){
  const {sun,ready}=await p.evaluate(()=>({sun:Number(document.querySelector('.gdSun b').textContent),ready:/none|scaleY\(0\)|^$/.test(document.querySelector('[data-slot="1"] em').style.transform)}));
  if(sun>=100&&ready&&wants[done]){
   await p.locator('[data-slot="1"]').tap();await p.touchscreen.tap(...await bed(p,...wants[done],3));done++
  }
  if(i===60)await snap(p,'play-first');
  await p.waitForTimeout(220)
 }
 await p.waitForSelector('.gdSheet');
 await snap(p,'won');
 assert.match(await p.locator('.gdSheet').innerText(),/thành công[\s\S]*Bí vàng/);
 const data=await saved(p);
 assert.equal(data.guard.wins.length,1);assert.ok(data.xp>=130&&data.coins>=300);
 await p.locator('[data-do=next]').tap();
 assert.equal(await p.locator('.gdPick [aria-pressed=true]').count(),3)
});

test('A tap on a card of the team turns its tray into the plants that can take the place',async t=>{
 const p=await open(t,{width:320,height:568},{guard:{wins:Array(79).fill(2),seeds:40,ranks:Array(15).fill(2),team:[],pet:0,day:''}});
 await p.locator('.gdNode[data-level="79"]').tap({force:true});
 assert.equal(await p.locator('.gdDeck button').count(),8);
 // Every card of the team is wide enough for a thumb.
 assert.ok(await p.locator('.gdDeck button').evaluateAll(l=>l.every(b=>b.getBoundingClientRect().width>=44&&b.getBoundingClientRect().height>=44)));
 const deck=()=>p.locator('.gdDeck button').evaluateAll(l=>l.map(b=>b.getAttribute('aria-label')));
 const was=await deck();
 const box=()=>p.locator('.gdTray').evaluate(el=>JSON.stringify(el.getBoundingClientRect())),frame=await box();
 // A double tap opens the choice and must not already take the plant below it.
 const {x,y,width,height}=await p.locator('[data-deck="1"]').boundingBox();
 for(let i=0;i<2;i++)await p.touchscreen.tap(x+width/2,y+height/2);
 const spare=p.locator('.gdDeck [data-swap]');
 assert.ok(await spare.count()>=3);assert.equal(await box(),frame);
 assert.match(await p.innerText('#gdSay'),/^Thay .+ · \d+ nắng/);
 assert.ok(await spare.evaluateAll(l=>l.every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&r.bottom<=innerHeight})));
 // Changing one's mind keeps the team. Back does the same as the button.
 await p.locator('[data-do=keep]').tap();assert.deepEqual(await deck(),was);
 await p.waitForTimeout(350);await p.locator('[data-deck="1"]').tap();
 await p.evaluate(()=>window.anh3Back());assert.deepEqual(await deck(),was);
 await p.waitForTimeout(350);await p.locator('[data-deck="1"]').tap();await p.waitForTimeout(350);
 const plant=(await spare.first().getAttribute('aria-label')).split(',')[0];
 await spare.first().tap();
 const now=await deck();
 assert.match(now[1],new RegExp('^'+plant));assert.deepEqual(now.toSpliced(1,1),was.toSpliced(1,1));
 // Gold is left for the one button that starts the match.
 const gold=await p.locator('.guard button').evaluateAll(l=>l.filter(b=>{const [r,g,u]=getComputedStyle(b).backgroundColor.match(/\d+/g).map(Number);return b.offsetWidth&&r>240&&g>180&&g<215&&u<120}).map(b=>b.className));
 assert.deepEqual(gold,['gdGo'])
});

const veteran={guard:{wins:Array(56).fill(2),seeds:40,ranks:Array(15).fill(2),team:[],pet:0,day:''},guardBest:12,guardBestTime:300};
for(const [name,viewport] of Object.entries({portrait:{width:390,height:844},small:{width:320,height:568},landscape:{width:844,height:390},low:{width:568,height:320}}))
 test('Every screen fits and Back leaves one step at a time: '+name,async t=>{
  const p=await open(t,viewport,veteran);
  await snap(p,name+'-home');
  assert.deepEqual(await outside(p,'.gdHead,.gdMap,.gdNode,.gdPlay,.gdHard button,.gdModes button'),[],'home');
  assert.equal(await p.locator('.gdWorlds button').count(),8);
  // The hard side of a garden opens once its boss is beaten.
  await p.locator('.gdWorlds [data-world="5"]').tap();assert.ok(await p.locator('.gdHard [data-hard="1"]').isDisabled());
  await p.locator('.gdWorlds [data-world="4"]').tap();assert.ok(await p.locator('.gdHard [data-hard="1"]').isEnabled());
  await p.locator('.gdNode[data-level="46"]').tap({force:true});
  // The team stays pinned: a card is swapped in place, without scrolling back.
  assert.deepEqual(await outside(p,'.gdTray,.gdDeck button'),[],'tray');assert.equal(await p.locator('.gdDeck button').count(),8);
  const deck=()=>p.locator('.gdDeck button').evaluateAll(l=>l.map(b=>b.getAttribute('aria-label')));
  const was=await deck(),spare=p.locator('[data-pick][aria-pressed=false]:enabled').first(),plant=(await spare.getAttribute('aria-label')).split(',')[0];
  await spare.tap();assert.deepEqual((await deck()).map(l=>l.replace('Thay ','')),was);
  await p.locator('[data-deck="7"]').tap();assert.match((await deck())[7],new RegExp('^'+plant));assert.deepEqual((await deck()).slice(0,7),was.slice(0,7));
  await p.locator('[data-part=charms]').tap();await p.locator('[data-charm="0"]').tap();assert.deepEqual((await saved(p)).guard.kit,[0]);
  await p.locator('[data-part=plants]').tap();await snap(p,name+'-team');
  assert.deepEqual(await outside(p,'.gdHead,.gdGo'),[],'team');
  await p.locator('[data-do=start]').tap();
  await p.waitForFunction(()=>document.querySelector('.gdSun b').textContent==='475');
  assert.equal(await p.locator('[data-slot]').count(),8);
  assert.deepEqual(await outside(p,'.gdTop,.gdField,.gdHint,.gdTools button'),[],'play');
  // The match starts once its pictures are in, the pet's countdown shows it.
  const wait=await p.locator('.gdKit [data-do=pet] small').textContent();
  await p.waitForFunction(was=>document.querySelector('.gdKit [data-do=pet] small').textContent!==was,wait);
  // Drag a card straight onto the lawn.
  const from=await p.locator('[data-slot="0"]').boundingBox(),to=await bed(p,1,1);
  await p.evaluate(([x,y,tx,ty])=>{
   const card=document.querySelector('[data-slot="0"]'),send=(type,cx,cy)=>card.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:1,isPrimary:true,pointerType:'touch',button:0,clientX:cx,clientY:cy}));
   card.setPointerCapture=()=>{};send('pointerdown',x,y);send('pointermove',(x+tx)/2,(y+ty)/2);send('pointermove',tx,ty);send('pointerup',tx,ty)
  },[from.x+9,from.y+9,...to]);
  await p.waitForFunction(()=>Number(document.querySelector('.gdSun b').textContent)<=425);
  await snap(p,name+'-play');
  const back=()=>p.evaluate(()=>window.anh3Back());
  await back();await p.waitForSelector('.gdSheet');assert.deepEqual(await outside(p,'.gdSheet'),[],'pause');
  await back();await p.waitForSelector('.gdMap');
  await p.locator('[data-do=album]').tap();
  await p.locator('[data-card="0"]').tap();await p.locator('[data-do=upgrade]').tap();
  assert.equal((await saved(p)).guard.ranks[0],3);
  await snap(p,name+'-album');
  for(const tab of ['pairs','charms','foes']){await p.locator('[data-tab='+tab+']').tap();await snap(p,name+'-'+tab);assert.deepEqual(await outside(p,'.gdTabs button'),[],tab)}
  await back();await p.waitForSelector('.gdMap');
  await p.locator('[data-do=goals]').tap();const {seeds}=(await saved(p)).guard;
  await p.locator('[data-claim]:enabled').first().tap();assert.ok((await saved(p)).guard.seeds>seeds);await snap(p,name+'-goals');
  await back();await p.waitForSelector('.gdMap');
  await back();await p.waitForSelector('.guard',{state:'detached'});
  // The greenhouse in the lobby opens the level still to win, and Back returns to it.
  await p.waitForSelector('#modal[open]');await back();await p.waitForFunction(()=>!document.querySelector('#modal').open);
  // The gifts raised the level, and the lobby may tell what that opened first.
  const book=p.locator('#discoveryBook[open] .exit');
  await book.waitFor({timeout:4000}).then(()=>book.tap(),()=>{});
  await p.waitForFunction(()=>/6-7 · /.test(document.querySelector('#greenhouse').textContent));
  assert.deepEqual(await outside(p,'#greenhouse span'),[],'greenhouse');await snap(p,name+'-lobby');
  await p.locator('#greenhouse').tap();await p.waitForSelector('.gdPrep');assert.match(await p.locator('.gdHead').innerText(),/6-7/);
  // Two shapes of the lotus, chosen for free.
  await p.locator('[data-part=shapes]').tap();await p.locator('[data-form="1"]').tap();assert.deepEqual((await saved(p)).guard.forms,[1]);
  assert.deepEqual(await outside(p,'.gdTabs button,.gdShape button'),[],'shapes');await snap(p,name+'-shapes');
  await back();await p.waitForSelector('.gdMap');
  await p.locator('[data-do=story]').tap();assert.equal(await p.locator('.gdStory .on').count(),5);await back();
  await p.locator('[data-do=trek]').tap();assert.equal(await p.locator('.gdTrail li').count(),5);assert.deepEqual(await outside(p,'.gdTrail,.gdGo'),[],'trek');await snap(p,name+'-trek');await back();
  await p.locator('[data-do=daily]').tap();assert.equal(await p.locator('[data-part=charms]').count(),0);assert.equal(await p.locator('[data-pet]').count(),1);await back();
  await p.waitForSelector('.gdMap');await back();await p.waitForSelector('.guard',{state:'detached'});assert.ok(await p.locator('#greenhouse').isVisible())
 });

test('The map turns to the next garden by a swipe and shows one that is still shut',async t=>{
 const p=await open(t,{width:390,height:844},{guard:{...veteran.guard,wins:Array(7).fill(3)}});
 const name=()=>p.locator('.gdPlate b').innerText(),swipe=async dx=>{
  const {x,y,width,height}=await p.locator('.gdMap').boundingBox();
  await p.evaluate(([x,y,dx])=>{
   const map=document.querySelector('.gdMap'),send=(type,cx)=>map.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerId:1,isPrimary:true,pointerType:'touch',clientX:cx,clientY:y}));
   send('pointerdown',x);send('pointerup',x+dx)
  },[x+width/2,y+height/2,dx])
 };
 assert.equal(await name(),'Đồng Cỏ');
 // The helper marks the level to play, and each stop of the road stays clear of the next.
 assert.equal(await p.locator('.gdNode.next u').count(),1);
 assert.deepEqual(await p.locator('.gdNode').evaluateAll(l=>{
  const at=l.map(e=>{const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width/2]});
  return at.flatMap((a,i)=>at.slice(i+1).filter(b=>Math.hypot(a[0]-b[0],a[1]-b[1])<a[2]+b[2]).map(()=>i))
 }),[]);
 await swipe(-120);assert.equal(await name(),'Đồi Hoa Đào');
 assert.equal(await p.locator('.gdNode:enabled').count(),0);assert.match(await p.innerText('.gdPlate span'),/1-10/);
 // The big button still leads to the level that is next.
 assert.match(await p.innerText('.gdPlay'),/1-8/);
 await swipe(20);assert.equal(await name(),'Đồi Hoa Đào');
 await swipe(120);await swipe(120);assert.equal(await name(),'Đồng Cỏ')
});

test('Every way to play starts, takes a touch and stops without an error',async t=>{
 const p=await open(t,{width:390,height:844},{guard:{...veteran.guard,wins:Array(80).fill(3)}});
 const back=()=>p.evaluate(()=>window.anh3Back());
 for(const [level,name] of [[12,'whack'],[22,'keep'],[54,'roll'],[57,'fog'],[60,'vents'],[70,'wind'],[59,'boss']]){
  await p.locator('.gdWorlds [data-world="'+Math.floor(level/10)+'"]').tap();
  if(level===70)await p.locator('.gdHard [data-hard="1"]').tap().then(()=>p.locator('.gdHard [data-hard=""]').tap()).then(()=>p.locator('.gdWorlds [data-world="7"]').tap());
  await p.locator('.gdNode[data-level="'+level+'"]').tap({force:true});
  await p.locator('[data-do=start]').tap();await p.waitForSelector('.gdStage');await p.waitForTimeout(2600);
  await p.touchscreen.tap(...await bed(p,2,3));await snap(p,'mode-'+name);
  assert.deepEqual(await outside(p,'.gdTop,.gdField,.gdHint'),[],name);
  await back();await p.waitForSelector('.gdSheet');await back();await p.waitForSelector('.gdMap')
 }
});

test('The greenhouse stays clear of the play buttons and the reef on wide screens',async t=>{
 for(const [width,height] of [[1536,746],[1100,700],[844,390],[568,320],[390,844]]){
  const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block'});t.after(()=>page.close());
  await localRoutes(page);
  await page.addInitScript(save=>localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',graphics:'speed',xp:60000,...save})),veteran);
  await page.goto(home+'?may=1');
  await page.waitForSelector('#islandLoad',{state:'detached'});
  await page.waitForFunction(()=>document.querySelector('#greenhouse span')?.textContent);
  assert.deepEqual(await outside(page,'#greenhouse span'),[],'sign '+width+'x'+height);
  // Playing online adds the room bar and a second button, the tallest the corner gets.
  assert.deepEqual(await page.evaluate(()=>{
   const party=document.querySelector('#party'),play=document.querySelector('#play');
   for(const e of document.querySelectorAll('.offline3'))e.classList.remove('offline3');
   party.hidden=play.hidden=false;party.className='glass solo';play.dataset.act='create';play.textContent='Tạo phòng';
   party.innerHTML='<div class="party-title">Chơi chung</div><div class="actions"><button class="blue joinCode">Nhập mã phòng</button></div>';
   const boxes=q=>[...document.querySelectorAll(q)].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
   const house=boxes('#greenhouse img:not(.lit),#greenhouse span');
   const others=boxes('#lobby aside>:not([hidden]),#isles img,#isles .placeName');
   return house.flatMap(a=>others.filter(b=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1).map(b=>[Math.round(b.x),Math.round(b.y)]))
  }),[],width+'x'+height)
 }
});
