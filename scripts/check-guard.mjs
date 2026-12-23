// Plays Vườn Hộ Vệ by touch on the built page. Run after build:github.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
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
async function bed(page,row,col){
 const box=await page.locator('.gdStage').boundingBox();
 return [box.x+box.width*(.082+(col+.5)*.906/8),box.y+box.height*(.07+(row+.5)*.895/5)]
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
 await p.locator('.gdNode.next').tap({force:true});
 await p.locator('[data-do=start]').tap();
 await p.waitForFunction(()=>document.querySelector('.gdSun b').textContent==='150');
 await p.locator('[data-do=speed]').tap();
 // Tap a card then a bed, and tap the sun as it falls.
 await p.locator('[data-slot="0"]').tap();
 await p.touchscreen.tap(...await bed(p,2,0));
 await p.waitForFunction(()=>Number(document.querySelector('.gdSun b').textContent)<=100);
 const wants=[[1,1],[2,1],[3,1],[1,2],[2,2],[3,2],[1,3],[2,3],[3,3]];let done=0;
 for(let i=0;i<260&&await p.locator('.gdCover').isHidden();i++){
  const {sun,ready}=await p.evaluate(()=>({sun:Number(document.querySelector('.gdSun b').textContent),ready:/none|scaleY\(0\)|^$/.test(document.querySelector('[data-slot="1"] em').style.transform)}));
  if(sun>=100&&ready&&wants[done]){
   await p.locator('[data-slot="1"]').tap();await p.touchscreen.tap(...await bed(p,...wants[done]));done++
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

const veteran={guard:{wins:Array(46).fill(2),seeds:40,ranks:Array(15).fill(2),team:[],pet:0,day:''},guardBest:12,guardBestTime:300};
for(const [name,viewport] of Object.entries({portrait:{width:390,height:844},small:{width:320,height:568},landscape:{width:844,height:390},low:{width:568,height:320}}))
 test('Every screen fits and Back leaves one step at a time: '+name,async t=>{
  const p=await open(t,viewport,veteran);
  await snap(p,name+'-home');
  assert.deepEqual(await outside(p,'.gdHead,.gdWorlds,.gdNode,.gdModes button'),[],'home');
  await p.locator('.gdWorlds [data-world="4"]').tap();await p.locator('[data-level="46"]').tap({force:true});
  await snap(p,name+'-team');
  assert.deepEqual(await outside(p,'.gdHead,.gdGo'),[],'team');
  await p.locator('[data-do=start]').tap();
  await p.waitForFunction(()=>document.querySelector('.gdSun b').textContent==='400');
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
  await p.waitForFunction(()=>Number(document.querySelector('.gdSun b').textContent)<=350);
  await snap(p,name+'-play');
  const back=()=>p.evaluate(()=>window.anh3Back());
  await back();await p.waitForSelector('.gdSheet');assert.deepEqual(await outside(p,'.gdSheet'),[],'pause');
  await back();await p.waitForSelector('.gdMap');
  await p.locator('[data-do=album]').tap();
  await p.locator('[data-card="0"]').tap();await p.locator('[data-do=upgrade]').tap();
  assert.equal((await saved(p)).guard.ranks[0],3);
  await snap(p,name+'-album');
  await p.locator('[data-tab=foes]').tap();await p.locator('[data-card="4"]').count();
  await back();await p.waitForSelector('.gdMap');
  await back();await p.waitForSelector('.guard',{state:'detached'})
 });
