// Builds, furnishes and walks through a home of Tổ Ấm by touch on the built
// page, with the renderer that needs no GPU. Run after build:github.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {launchBrowser,home,localRoutes,account,signIn} from './local-pages.mjs';
import {gameServer} from './local-server.mjs';
import {portals,walls,items,levels,floors,openings,nestPay,moving} from '../public/nest-data.js';
import {packs,lessons,nestState as stateFrom,decode,encode,addItem,draft,cell,edge,emptyHome,storey,unitOf,lotOf} from '../public/nest-rules.js';
import {walkways} from '../public/nest-walk.js';
import {hang} from '../public/nest-hands.js';
import {heightOf} from '../public/nest-tops.js';
import {joints} from '../public/nest-rows.js';
import {layRoom} from '../public/nest-hands.js';
import {flaws} from '../public/nest-joins.js';
import {sets} from '../public/nest-treasure.js';
import {manors} from '../public/nest-manors.js';
import {chapters} from '../public/nest-guide.js';
import {airNow,openSky} from '../public/nest-weather.js';
import {NestStreet} from '../worker/nest-live.js';
import {galas} from '../public/nest-galas.js';
import {gameDate} from '../public/clock.js';
import {places,signNames,spread} from '../public/nest-signs.js';
import {layout} from '../public/nest-street.js';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});
const shots=process.env.SHOTS,stars=n=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,3]));
// A home that is already lived in knows its lessons, unless the test is about them.
async function open(t,viewport,save={},before){
 if(save.nest&&!save.learning)save={...save,nest:{...save.nest,guide:[...lessons]}};
 const page=await browser.newPage({viewport,isMobile:viewport.width<1000,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:shots?2:1}),errors=[];
 page.on('pageerror',e=>errors.push(e.stack));
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
 page.setDefaultTimeout(9000);
 await localRoutes(page);await before?.(page);
 await page.addInitScript(save=>{
  if(!localStorage.getItem('anh3.d1.local.v1'))localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',graphics:'speed',xp:900,coins:4000,gems:30,...save}))
 },save);
 await page.goto(home+'?may=1');
 await page.waitForSelector('#islandLoad',{state:'detached'});
 await page.locator('#nest').tap();
 await page.waitForSelector(save.nest?'.nsDock button':'.nsStart');
 // The home is ready behind the loading screen, which then opens.
 await page.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 return page
}
const tableTop=heightOf('table2');
const stateOf=start=>stateFrom({start}),withItem=(id,x,z)=>{const h=decode(packs[0].plan,{level:6});addItem(h,id,{x,z,r:0});return encode(h)};
const saved=page=>page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')));
const snap=(page,name)=>shots&&page.screenshot({path:shots+'/nest-'+name+'.png'});
const at=(page,x,y,z)=>page.evaluate(p=>{const q=document.querySelector('.nsView').pointOf(...p);return [q.x,q.y]},[x,y,z]);
const still=page=>page.waitForTimeout(900);
// The hint about the camera may lie over the place to tap.
const unhint=async page=>{const b=page.locator('[data-do=unpeek]');if(await b.isVisible())await b.tap()};
const drag=async(page,a,b)=>{await page.mouse.move(...a);await page.mouse.down();for(let i=1;i<=6;i++)await page.mouse.move(a[0]+(b[0]-a[0])*i/6,a[1]+(b[1]-a[1])*i/6);await page.mouse.up()};
// A list that has just scrolled gets one drawn frame before the finger lands.
const press=async(page,q)=>{const el=page.locator(q).first();await el.scrollIntoViewIfNeeded();await page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok))));await el.tap()};
// Parts that leave the screen, are hard to hit, have small words or cut them off.
const faults=page=>page.evaluate(()=>{
 const bad=[],W=innerWidth,H=innerHeight;
 for(const el of document.querySelectorAll('.nest button,.nest a.go,.nest .nsHint,.nest .nsHome')){
  if(!el.checkVisibility())continue;
  const r=el.getBoundingClientRect(),row=el.closest('.nsTabs:not(.nsPaint),.nsScope,.nsNeeds,.nsDots,.nsList,.nsBody,.nsStart,.nsMid'),d=!row&&el.closest('.nsDrawer')?.getBoundingClientRect(),name=(el.getAttribute('aria-label')||el.textContent).slice(0,30);
  if(!row&&(r.left<-1||r.top<-1||r.right>W+1||r.bottom>H+1))bad.push('off '+name);
  if(d&&(r.right>d.right+1||r.bottom>d.bottom+1))bad.push('under the edge of its panel '+name);
  if(el.matches('button,a')&&(r.width<43.5||r.height<43.5))bad.push('small '+name+' '+Math.round(r.width)+'x'+Math.round(r.height));
  if(el.scrollWidth>el.clientWidth+1&&!el.querySelector('b'))bad.push('cut '+name)
 }
 const say=document.querySelector('.nsHint');
 if(say?.checkVisibility()){const a=say.getBoundingClientRect();for(const el of document.querySelectorAll('.nsSide button,.nsBack button,.nsDrawer')){const b=el.getBoundingClientRect();if(el.checkVisibility()&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom)bad.push('words over '+(el.getAttribute('aria-label')||el.className))}}
 for(const el of document.querySelectorAll('.nest *'))if(el.checkVisibility()&&[...el.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(el).fontSize)<12)bad.push('tiny '+el.textContent.slice(0,20));
 return bad
});

// Does what every step of the lessons asks for, the way a player would, up to
// the step called `until`. Returns the titles it has seen.
const coach=p=>p.locator('.nsCoach'),titleOf=p=>p.evaluate(()=>{const e=document.querySelector('.nsGuide');return e&&!e.hidden?e.querySelector('b').textContent:''});
const hand=p=>p.evaluate(()=>{const f=document.querySelector('.nsFinger'),b=document.querySelector('.nest').getBoundingClientRect();return [b.left+parseFloat(f.style.left),b.top+parseFloat(f.style.top)]});
async function learn(p,name,until){
 const seen=[],size=p.viewportSize(),mid=[size.width*.55,size.height*.5];await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 for(let title;(title=await titleOf(p))&&title!==until;){
  assert.ok(!seen.includes(title),'stuck at '+title);seen.push(title);
  const go=coach(p).locator('[data-guide]'),step=[...chapters.home,...chapters.job].find(q=>q.title===title);await p.waitForTimeout(1000);await snap(p,name+'-'+String(seen.length).padStart(2,'0'));
  assert.deepEqual(await faults(p),[],title);
  if(!step.done)await go.tap();
  else if(['walk','use'].includes(step.finger)){await p.touchscreen.tap(...await hand(p))}
  else if(title==='Đổi góc nhìn'){await press(p,'.nsSide [data-do=cam]');await p.waitForTimeout(300);assert.match(await coach(p).innerText(),/lần nữa/);await press(p,'.nsSide [data-do=cam]');await press(p,'.nsSide [data-do=cam]')}
  else if(title==='Kéo và phóng to')await drag(p,mid,[mid[0]+90,mid[1]]);
  else if(step.finger==='drag'){const from=await hand(p);await drag(p,from,[from[0]+44,from[1]+20])}
  else if(title==='Xoay rồi mua'){await press(p,'[data-tool=turn]');await press(p,'[data-tool=drop]')}
  else if(title==='Đặt vào trong phòng')await press(p,'[data-tool=done]');
  else if(title==='Chọn một món'&&await p.locator('.nsLack').count())await press(p,'.nsDrawer [data-item]');
  else await p.touchscreen.tap(...await hand(p));
  // A lamp or a chair out of reach still lets the player go on.
  await p.waitForFunction(t=>{const e=document.querySelector('.nsGuide');return !e||e.hidden||e.querySelector('b').textContent!==t},title,{timeout:16000})
 }
 return seen
}

test('The way to the gate is drawn with a finger, changes its surface and is kept',async t=>{
 for(const [name,width,height] of [['ngang',844,390],['doc',390,844]]){
  const p=await open(t,{width,height},{coins:900,nest:{start:0,level:3,plan:packs[0].plan}});await press(p,'[data-mode=build]');await press(p,'[data-tab=path]');await still(p);
  assert.deepEqual(await faults(p),[]);assert.equal(await p.locator('[data-lane][aria-pressed=true]').getAttribute('data-lane'),'auto');await snap(p,'loi-'+name);
  // Another surface along the way that finds itself is on show first, with its price.
  await press(p,'[data-path="5"]');await still(p);assert.match(await p.locator('.nsLaneBill').innerText(),/16 vàng/);assert.deepEqual(await faults(p),[]);await snap(p,'loi-gia-'+name);let {nest,coins}=await saved(p);assert.equal(nest.plan.q,undefined);assert.equal(coins,900);
  await press(p,'.nsLaneBill [data-do=untry]');await still(p);assert.equal(await p.locator('.nsLaneBill').count(),0);assert.equal(await p.locator('[data-lane][aria-pressed=true]').getAttribute('data-lane'),'auto');
  await press(p,'[data-path="14"]');assert.match(await p.locator('#toast').textContent(),/mở ở nhà cấp 10/);assert.equal((await saved(p)).nest.plan.p,undefined);
  // A finger over the grass goes on from the way that is there.
  await press(p,'[data-path="4"]');await press(p,'[data-pen=wide]');await drag(p,await at(p,-4.5,0,5.5),await at(p,4.5,0,5.5));await still(p);
  assert.equal((await saved(p)).nest.plan.q,undefined);await press(p,'[data-do=payLane]');await still(p);
  ({nest,coins}=await saved(p));const paid=nest.lanes[4]*12;assert.ok(nest.lanes[4]>10);assert.equal(coins,900-paid);assert.equal(await p.locator('.nsLaneBill').count(),0);assert.ok(nest.plan.q.length>12);assert.equal(await p.locator('[data-lane][aria-pressed=true]').getAttribute('data-lane'),'own');await snap(p,'loi-ve-'+name);
  const all=nest.plan.q.join();
  // The eraser cuts through it, and the way back brings it again.
  await press(p,'[data-pen=off]');await drag(p,await at(p,-4.5,0,5.5),await at(p,-1,0,5.5));await still(p);assert.notEqual((await saved(p)).nest.plan.q.join(),all);
  // What was taken up can be laid somewhere else for nothing.
  assert.match(await p.locator('[data-path="4"] small').innerText(),/Còn \d+ ô/);
  await press(p,'[data-do=undo]');await still(p);assert.equal((await saved(p)).nest.plan.q.join(),all);
  await press(p,'[data-lane=none]');await still(p);assert.deepEqual((await saved(p)).nest.plan.q,[]);
  await press(p,'[data-lane=own]');await still(p);assert.equal((await saved(p)).nest.plan.q.join(),all);
  await press(p,'[data-lane=auto]');await still(p);assert.equal((await saved(p)).nest.plan.q,undefined);assert.equal((await saved(p)).coins,900-paid);assert.deepEqual(await faults(p),[])
 }
});
test('A piece is put on the garden in front of the gate, and the player walks out there',async t=>{
 for(const [name,width,height] of [['ngang',844,390],['doc',390,844]]){
  const nest=stateOf(0);Object.assign(nest,{level:8});const p=await open(t,{width,height},{coins:9000,nest});
  await press(p,'[data-mode=deco]');await press(p,'[data-do=extras]');await press(p,'.nsSheet [data-do=yards]');
  await p.locator('.nsFronts').scrollIntoViewIfNeeded();assert.equal(await p.locator('.nsFronts [aria-pressed=true]').count(),2);assert.deepEqual(await faults(p),[]);await snap(p,'dao-bang-'+name);
  // One garden is cleared and comes back.
  await press(p,'[data-side="1"]');assert.equal((await saved(p)).nest.plan.e,2);await press(p,'[data-side="1"]');assert.equal((await saved(p)).nest.plan.e,undefined);
  await press(p,'[data-do=toFront]');await still(p);const lot={d:20},[x,z]=[-4.87,lot.d/2+1.38+1.5];
  // A new piece starts out there, beside what grows.
  const row=async()=>(await saved(p)).nest.plan.i.findLast(r=>r[0]==='gardenlamp');
  await press(p,'[data-item=gardenlamp]');await press(p,'[data-do=buy]');await still(p);let now=await row();assert.ok(now[1]<0,JSON.stringify(now));assert.equal((await saved(p)).nest.plan.e,undefined);
  const base=now[1]===-1?[-4.87,11.38]:[4.045,11.38];
  await drag(p,await at(p,now[2]/100+base[0],.3,now[3]/100+base[1]),await at(p,x,.3,z));await still(p);
  now=await row();assert.equal(now[1],-1,JSON.stringify(now));assert.equal((await saved(p)).nest.plan.e,1);
  await snap(p,'dao-dat-'+name);await press(p,'[data-tool=done]');await press(p,'[data-mode=walk]');await still(p);
  // Out through the gap in the fence.
  const far=()=>p.evaluate(()=>document.querySelector('.nsView').heroOf().z);let was;do{was=await far();await still(p)}while(Math.abs(await far()-was)>.02);
  for(let i=0;i<8&&await far()<12;i++){const [a,b]=await at(p,-4.87,0,13.9),mid=[width*.55,height*.5];if(await p.evaluate(q=>!!document.elementFromPoint(...q)?.closest('canvas'),[a,b])){const from=await far();await p.touchscreen.tap(a,b);await still(p);if(await far()>from+.1)break;continue}const cut=v=>Math.max(-150,Math.min(150,v));await drag(p,mid,[mid[0]+cut(mid[0]-a),mid[1]+cut(mid[1]-b)]);await still(p)}
  await p.waitForFunction(()=>document.querySelector('.nsView').heroOf().z>12,null,{timeout:20000});await still(p);await snap(p,'dao-di-'+name)
 }
});
// After decorating a stroll goes on one step inside the front door.
// Choosing pieces leaves the camera alone. Building shows the whole home, whatever comes next.
const indoors=async(p,mode='walk')=>{await press(p,'[data-mode=build]');await press(p,'[data-mode='+mode+']');await still(p)};
// Whoever comes in stands before the gate, in the free part of the picture.
const atGate=async(p,level)=>{
 const h=await p.evaluate(()=>document.querySelector('.nsView').heroOf()),{d}=lotOf(level);assert.ok(Math.abs(h.x)<.3&&Math.abs(h.z-d/2-1.25)<.3,JSON.stringify(h));
 const {width,height}=p.viewportSize(),[x,y]=await at(p,h.x,.6,h.z);assert.ok(Math.abs(x-width/2)<width*.16&&y>height*.3&&y<height*.72,level+': '+[x,y])
};
for(const [width,height] of [[390,844],[844,390],[320,568]])test('The way home begins at the gate with the camera on the player, '+width+'x'+height,async t=>{
 for(const [level,cam] of [[1,'free'],[9,'back'],[14,'free']]){
  const p=await open(t,{width,height},{nest:{...stateOf(0),level,day:'x',look:{cam}}});await still(p);await atGate(p,level);assert.deepEqual(await faults(p),[]);await snap(p,'gate-'+level+'-'+width)
 }
});
test('A new owner picks a home, buys a chair, moves it, takes it back and finds it all after a reload',async t=>{
 const p=await open(t,{width:390,height:844});
 assert.equal(await p.locator('[data-pack]').count(),3);await snap(p,'start');
 assert.ok(await p.locator('[data-do=choose]').isDisabled());await press(p,'[data-pack="1"]');await press(p,'[data-pack="0"]');assert.equal((await saved(p)).nest,undefined);await press(p,'[data-do=choose]');
 assert.ok(await p.locator('.nsVeil').isHidden());assert.equal((await learn(p,'new')).length,chapters.home.length);assert.deepEqual((await saved(p)).nest.guide,['home']);await snap(p,'walk');
 // The guest of the day leaves gold once.
 const gift=await p.locator('.nsVisitor').innerText();assert.match(gift,/ghé chơi/);await press(p,'.nsVisitor');
 // Then the same place shows the way to the things of the season.
 assert.match(await p.locator('.nsVisitor').innerText(),/Nhặt [\s\S]*0\/5/);let s=await saved(p);const start=s.coins;assert.ok(start>4000&&s.nest.day);
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');await press(p,'[data-item=armchair]');
 assert.match(await p.locator('.nsHeld').innerText(),/Ghế bành[\s\S]*Mua/);await snap(p,'ghost');
 // One look for each piece: there is nothing to paint, to resize or to try.
 assert.equal(await p.locator('.nsHeld :is([data-tool=color],[data-tool=size],[data-tool=loose],[data-tool=demo])').count(),0);await press(p,'[data-do=buy]');
 s=await saved(p);assert.equal(s.coins,start-items.armchair.price);assert.equal(s.nest.own.armchair,1);
 await press(p,'[data-tool=done]');
 s=await saved(p);const chair=s.nest.plan.i.find(r=>r[0]==='armchair');assert.ok(chair&&chair[6]===0&&chair[7]===100);
 // Pick it up again, drag it, then undo.
 await still(p);await p.touchscreen.tap(...await at(p,chair[2]/100,.45,chair[3]/100));assert.match(await p.locator('.nsHeld').innerText(),/Ghế bành/);
 await still(p);await drag(p,await at(p,chair[2]/100,.4,chair[3]/100),await at(p,chair[2]/100-1,.4,chair[3]/100+.5));
 const moved=(await saved(p)).nest.plan.i.find(r=>r[0]==='armchair');assert.notDeepEqual(moved.slice(2,4),chair.slice(2,4));
 await press(p,'[data-do=undo]');assert.deepEqual((await saved(p)).nest.plan.i.find(r=>r[0]==='armchair'),chair);
 // Put away: it waits in the store room at no cost.
 await still(p);await p.touchscreen.tap(...await at(p,chair[2]/100,.45,chair[3]/100));await press(p,'[data-tool=store]');await press(p,'[data-tab=kho]');
 assert.match(await p.locator('[data-item=armchair]').textContent(),/Có 1/);
 await p.reload();await p.waitForSelector('#islandLoad',{state:'detached'});await press(p,'#nest');await press(p,'[data-mode=deco]');
 assert.match(await p.locator('[data-item=armchair]').textContent(),/Có 1/)
});

test('Tổ Ấm and the lobby show the same exact balance after rewards and purchases',async t=>{
 const p=await open(t,{width:390,height:844},{coins:123456,gems:200,nest:{start:0,level:3}});
 const homeGold=p.locator('.nsPurse .nsGold').first(),back=()=>press(p,'.nsHead [data-do=back]');
 const lobby=async()=>{
  await p.waitForSelector('#lobby:not([hidden])');
  const {coins,gems}=await saved(p);
  for(const [key,n] of [['wallet',coins],['gems',gems]]){
   const button=p.locator('#tools [data-act='+key+']'),exact=n.toLocaleString('vi-VN');
   assert.equal(await button.innerText(),exact);
   assert.ok((await button.getAttribute('aria-label')).includes(exact))
  }
 };
 assert.equal(await homeGold.innerText(),'123.456');
 await press(p,'.nsVisitor');
 const earned=(await saved(p)).coins;assert.ok(earned>123456);
 assert.equal(await homeGold.innerText(),earned.toLocaleString('vi-VN'));
 await back();await lobby();
 // Spending changes the wallet without changing EXP.
 await p.setViewportSize({width:844,height:390});
 await press(p,'#nest');await p.waitForSelector('.nsPurse');await p.waitForSelector('.nestDoor',{state:'detached'});
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');await press(p,'[data-item=armchair]');
 await press(p,'[data-do=buy]');await press(p,'[data-tool=done]');
 assert.equal((await saved(p)).coins,earned-items.armchair.price);
 assert.equal(await homeGold.innerText(),(earned-items.armchair.price).toLocaleString('vi-VN'));
 await press(p,'[data-tab=ngoc]');await press(p,'[data-coin=gem]');await press(p,'[data-item=zcrown]');
 await press(p,'[data-do=buy]');await press(p,'[data-tool=done]');
 assert.equal((await saved(p)).gems,200-items.zcrown.gems);
 await back();await back();await lobby()
});

test('Rooms, doors, paper and floors are drawn by finger and can be undone',async t=>{
 const p=await open(t,{width:844,height:390},{nest:{start:0,day:'x'}});
 await press(p,'[data-mode=build]');await still(p);
 const walls=async()=>{const s=await saved(p);return s.nest.plan.f[0].w.length/6},first=(await saved(p)).nest.plan?.f[0].w.length/6||0;
 await drag(p,await at(p,-4.5,0,1.5),await at(p,-2.5,0,2.5));const room=await walls();assert.ok(room>first+4,'a room adds walls');await snap(p,'room');
 await press(p,'[data-tab=door]');await press(p,'[data-skin=o1]');await p.touchscreen.tap(...await at(p,-3.5,.2,3));await p.waitForTimeout(1100);
 let w=(await saved(p)).nest.plan.f[0].w,i=0;for(;i<w.length;i+=6)if(w[i]===-4&&w[i+1]===3&&w[i+2]===0)break;assert.equal(w[i+5],1);
 await press(p,'[data-tab=erase]');await p.touchscreen.tap(...await at(p,-4.5,.2,3));assert.equal(await walls(),room-1);
 await press(p,'[data-do=undo]');assert.equal(await walls(),room);
 // A paper is bought once, then covers the whole room.
 await press(p,'[data-mode=paint]');await press(p,'[data-skin=w12]');assert.ok(await p.locator('[data-do=buySkin]').isVisible());await snap(p,'paint');await press(p,'[data-do=buySkin]');
 await still(p);await p.touchscreen.tap(...await at(p,-1.5,1.7,-4));await p.waitForTimeout(1100);
 const s=await saved(p);assert.ok(s.nest.skins.includes('w12'));w=s.nest.plan.f[0].w;let n=0;for(let i=0;i<w.length;i+=6)if(w[i+3]===12||w[i+4]===12)n++;assert.ok(n>10,'the room has the paper');
 await press(p,'[data-tab=f]');await press(p,'[data-skin=f3]');await p.touchscreen.tap(...await at(p,-1.5,0,-.2));await p.waitForTimeout(1100);
 assert.ok((await saved(p)).nest.plan.f[0].t.filter((v,i)=>i%3===2&&v===3).length>20);
 // The roof covers the new outline.
 await press(p,'[data-mode=build]');await press(p,'[data-tab=roof]');await press(p,'[data-skin=r1]');await press(p,'[data-roof="3"]');await still(p);await snap(p,'roof');await p.waitForTimeout(400);
 assert.deepEqual((await saved(p)).nest.plan.r,[1,3])
});

for(const [width,height] of [[320,568],[390,844],[667,375],[844,390]])test('Rooms join, stretch and get what they miss under a finger on a screen of '+width+' by '+height,async t=>{
 const plan=decode(packs[0].plan,{level:3});plan.items=plan.items.filter(i=>i.z<1);
 const p=await open(t,{width,height},{nest:{start:0,level:3,day:'x',plan:encode(plan)}}),name='join-'+width,floor=async()=>(await saved(p)).nest.plan.f[0];
 const wall=async(x,z,d)=>{const {w}=await floor();for(let i=0;i<w.length;i+=6)if(w[i]===x&&w[i+1]===z&&w[i+2]===d)return w.slice(i+3,i+6)},tile=async(x,z)=>{const {t}=await floor();for(let i=0;i<t.length;i+=3)if(t[i]===x&&t[i+1]===z)return t[i+2]};
 const slow=async(a,b,end=true)=>{await p.mouse.move(...a);await p.mouse.down();for(let i=1;i<=8;i++)await p.mouse.move(a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8);if(end)await p.mouse.up()};
 await press(p,'[data-mode=build]');await still(p);assert.deepEqual(await faults(p),[]);assert.equal(await p.locator('[data-do=review]').count(),0);
 // Drawn one square short of the house, the new room still ends at its wall.
 await slow(await at(p,-4.5,0,2.5),await at(p,-2.5,0,4.5),false);assert.match(await p.locator('.nsHint').innerText(),/3 × 4 m · nối phòng bên/);await snap(p,name+'-draw');await p.mouse.up();
 assert.equal(await wall(-5,2,0),undefined);assert.ok(await wall(-5,1,1)&&await wall(-3,1,0));assert.equal(await tile(-4,1),await tile(-4,0));
 // It has no door yet. The button leads there, and one tap hangs it.
 await p.waitForTimeout(300);assert.match(await p.locator('[data-do=review]').innerText(),/Còn 1 chỗ/);assert.deepEqual(await faults(p),[]);
 await press(p,'[data-do=review]');assert.match(await p.locator('.nsFlaw').innerText(),/Phòng chưa có cửa/);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,name+'-flaw');
 await press(p,'[data-do=fixFlaw]');assert.equal([await wall(-5,1,0),await wall(-3,1,0)].filter(w=>w[2]===1).length,1);assert.equal((await wall(-4,1,0))[2],7,'the window stays');assert.equal(await p.locator('.nsFlaw,[data-do=review]').count(),0);
 // Its outer wall is pulled two squares out, then the wall to the house is opened.
 await press(p,'[data-tab=join]');await still(p);await slow(await at(p,-2,.2,3.5),await at(p,0,.2,3.5),false);assert.match(await p.locator('.nsHint').innerText(),/Nới 2 m/);await snap(p,name+'-pull');await p.mouse.up();
 assert.ok(await wall(0,3,1));assert.equal(await wall(-2,3,1),undefined);assert.equal(await tile(-1,4),await tile(-4,0));await p.waitForTimeout(400);assert.deepEqual(await faults(p),[]);
 const before=await floor();await still(p);await p.touchscreen.tap(...await at(p,-2.5,.2,1));await p.waitForTimeout(300);assert.equal(await wall(-3,1,0),undefined);await press(p,'[data-do=undo]');assert.deepEqual(await floor(),before);
 // A wall taken away leaves a gap. Three things to see to are put right at once, or left as they are.
 await press(p,'[data-tab=erase]');await still(p);await p.touchscreen.tap(...await at(p,-2.5,.2,5));await p.waitForTimeout(300);assert.equal(await wall(-3,5,0),undefined);
 await press(p,'[data-tab=wall]');assert.deepEqual(await faults(p),[]);await snap(p,name+'-row');await press(p,'[data-do=review]');assert.match(await p.locator('.nsFlaw').innerText(),/Tường còn hở/);
 await press(p,'[data-do=passFlaw]');assert.equal(await p.locator('[data-do=review]').count(),0);assert.equal((await saved(p)).nest.look.fine.length,1);
 // Chosen floors stay chosen, and the picker leads back to the one beside.
 await press(p,'[data-tab=tile]');await press(p,'[data-do=samples]');assert.deepEqual(await faults(p),[]);await snap(p,name+'-floor');await press(p,'.nsDrawer [data-skin=f0]');assert.doesNotMatch(await p.locator('[data-do=samples]').innerText(),/bên cạnh/);
 await press(p,'[data-do=samples]');await press(p,'[data-do=follow]');assert.match(await p.locator('[data-do=samples]').innerText(),/bên cạnh/)
});

test('Everything unfinished is put right with one tap, and the stairs are brought to hand',async t=>{
 const plan=decode(packs[0].plan,{level:3});plan.items=plan.items.filter(i=>i.z<1);
 layRoom(plan,0,{x1:-5,z1:1,x2:-1,z2:5});plan.floors[0].walls.delete(edge(-3,5,0));for(const x of [-4,-3])plan.floors[0].tiles.delete(cell(x,3));layRoom(plan,1,{x1:-5,z1:-4,x2:1,z2:1});
 const p=await open(t,{width:390,height:844},{nest:{start:0,level:3,day:'x',plan:encode(plan)}}),flaw=()=>p.locator('.nsFlaw').innerText();
 await press(p,'[data-mode=build]');await still(p);await press(p,'[data-do=review]');assert.match(await flaw(),/Tường còn hở[\s\S]*Chỗ khác 1\/2/);await press(p,'[data-do=nextFlaw]');assert.match(await flaw(),/Tầng 2 chưa có cầu thang/);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'flaws');
 // The room behind the gap wants a floor and a door as soon as it is closed.
 await press(p,'[data-do=nextFlaw]');await press(p,'[data-do=fixFlaw]');assert.match(await flaw(),/Thiếu gạch sàn[\s\S]*2 ô[\s\S]*Sửa hết 2 chỗ/);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'flaws-all');await press(p,'[data-do=fixAll]');assert.match(await flaw(),/cầu thang/);
 const now=decode((await saved(p)).nest.plan,{level:3});assert.deepEqual(flaws(now,3).map(q=>q.kind),['stairs']);
 await press(p,'[data-do=fixFlaw]');assert.equal(await p.getAttribute('.nest','data-mode'),'deco');assert.match(await p.locator('.nsHeld').innerText(),/Cầu thang/);await press(p,'[data-tool=drop]');
 // Leaving with something unfinished says so once, and undo takes the repairs back.
 await press(p,'[data-mode=build]');await press(p,'[data-do=undo]');assert.match(await p.locator('[data-do=review]').innerText(),/Còn 3 chỗ/)
});

test('A guest gets a room, pays with gold and leaves a gift',async t=>{
 const p=await open(t,{width:390,height:844},{nest:{start:1,day:'x'}});const before=await saved(p);
 await press(p,'[data-mode=jobs]');await snap(p,'orders');await press(p,'[data-job="0"]');await press(p,'.nsSheet footer .go');await still(p);
 assert.equal(await p.locator('[data-do=deliver]').count(),0);assert.match(await p.locator('.nsLack').innerText(),/Còn thiếu/);await press(p,'[data-tab=ngu]');await press(p,'[data-do=lack]');assert.equal(await p.locator('[data-tab=can]').getAttribute('aria-pressed'),'true');
 for(const id of ['bed1','lampfloor','rugr']){await press(p,'[data-item='+id+']');await press(p,'[data-tool=done]')}
 assert.ok(await p.locator('[data-do=deliver]').isEnabled());await still(p);await snap(p,'job');
 await press(p,'[data-do=deliver]');assert.match(await p.locator('.nsThanks').innerText(),/Gấu bông/);await snap(p,'thanks');
 const s=await saved(p);assert.equal(s.nest.jobs[1],1);assert.equal(s.xp-before.xp>=nestPay.job+nestPay.star,true);assert.ok(s.coins>=before.coins+nestPay.jobGold+nestPay.starGold);
 await press(p,'[data-do=leaveJob]');await p.waitForSelector('[data-mode=walk]');await press(p,'[data-mode=deco]');assert.match(await p.locator('[data-item=bear]').textContent(),/Có/)
});

for(const [width,height] of [[390,844],[844,390]])test('Build two flights to the third floor at '+width,async t=>{
 const house=emptyHome();layRoom(house,0,{x1:-5,z1:-5,x2:5,z2:5});house.floors[0].walls.get(edge(0,5,0)).o=1;
 const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',plan:encode(house)}});
 const floor='.nsSide [data-do=floor]';
 await press(p,'[data-mode=build]');await press(p,'[data-tab=room]');
 for(const f of [1,2]){
  await press(p,floor);await still(p);
  assert.equal(await p.innerText(floor),'T'+(f+1));
  const size=f===1?3.7:3.2;
  await drag(p,await at(p,-size,f*storey,-size),await at(p,size,f*storey,size));
  await still(p);assert.ok((await saved(p)).nest.plan.f[f].t.length>0);await snap(p,'room-'+(f+1)+'-'+width)
 }
 await press(p,'[data-mode=deco]');
 const ids=['stairbamboo','stairnight'];
 for(const [f,id] of ids.entries()){
  // The terrace above the third floor comes before the first floor again.
  await press(p,floor);if(!f)await press(p,floor);assert.equal(await p.innerText(floor),'T'+(f+1));
  await press(p,'[data-tab=thang]');assert.equal(await p.locator('.nsDrawer [data-item]').count(),5);
  const flight=p.locator('.nsDrawer .nsFlight').first();await flight.scrollIntoViewIfNeeded();assert.equal(await flight.innerText(),'T'+(f+1)+' → T'+(f+2)+'\nNhà cấp '+(f?4:3));
  await still(p);
  if(width===390)assert.ok(await p.locator('.nsDrawer .nsList').evaluate(el=>el.scrollHeight<=el.clientHeight+1),'All five flights fit the portrait drawer');
  await snap(p,'flights-'+(f+1)+'-'+width);
  await press(p,'[data-item='+id+']');await still(p);
  assert.deepEqual(await faults(p),[]);await snap(p,'stair-'+f+'-'+width);
  await press(p,'[data-do=buy]');await press(p,'[data-tool=done]')
 }
 const {nest,coins}=await saved(p),plan=decode(nest.plan,{level:6,own:nest.own});
 assert.equal(coins,4000-items[ids[0]].price-items[ids[1]].price);
 assert.deepEqual(plan.items.map(it=>[it.id,it.f]),ids.map((id,f)=>[id,f]));
 const paths=walkways(plan,6),a={f:0,x:.5,z:6},b={f:2,x:2.5,z:-2.5};
 assert.ok(paths.path(a,b)?.arrived&&paths.path(b,a)?.arrived);
 await press(p,'[data-mode=walk]');await still(p);await snap(p,'three-storeys-'+width)
});

test('A cosy home grows, gets a second floor and stairs',async t=>{
 const p=await open(t,{width:1280,height:720},{coins:30000,nest:{start:0,level:2,day:'x',own:{fountain:1,gazebo:1},plan:{...packs[0].plan,i:[...packs[0].plan.i,['fountain',0,550,430,0,0,0,100,0],['gazebo',0,-520,430,0,0,0,100,0]]},shine:Object.fromEntries(Object.keys(packs[0].own).map(k=>[k,2]))}});
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=thang]');
 assert.equal(await p.locator('.nsDrawer .nsFlight.lock').count(),5);await snap(p,'stairs-locked');
 await press(p,'[data-mode=walk]');await press(p,'.nsHome');const text=await p.locator('.nsSheet').innerText();assert.match(text,/Nhà hai tầng/);await snap(p,'grow');
 assert.equal(await p.locator('[data-do=levelUp]').count(),1,text);await press(p,'[data-do=levelUp]');await p.waitForTimeout(300);
 let s=await saved(p);assert.equal(s.nest.level,3);assert.equal(s.coins,30000-levels[2].cost);await snap(p,'grown');await p.locator('.nsVeil:not([hidden]) .nsSheet[data-key=fresh]').waitFor();await press(p,'.nsSheet header [data-do=shut]');

 // The button of an empty floor, touched on a walk, leads to the tool that draws it.
 await press(p,'[data-do=floor]');assert.equal(await p.getAttribute('.nest','data-mode'),'build');assert.equal(await p.innerText('.nsSide [data-do=floor]'),'T2');assert.equal(await p.getAttribute('[data-tab=room]','aria-pressed'),'true');await still(p);await snap(p,'empty-floor');await drag(p,await at(p,-4.5,2.8,-3.5),await at(p,4.5,2.8,.5));
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=thang]');
 const night=p.locator('[data-item=stairnight]');await night.scrollIntoViewIfNeeded();assert.match(await night.innerText(),/Sân thượng\s+Cần nhà cấp 4/);await snap(p,'stairs-from-2');
 await press(p,'[data-do=floor]');await press(p,'[data-tab=khach]');
 assert.equal(await p.locator('.nsDrawer [data-item^=stair]').count(),5);
 await night.scrollIntoViewIfNeeded();assert.match(await night.innerText(),/Nhà cấp 3/);await still(p);await snap(p,'stairs-in-living');
 await p.locator('[data-item=stairs]').scrollIntoViewIfNeeded();await press(p,'[data-item=stairs]');await press(p,'[data-do=buy]');await press(p,'[data-tool=done]');await still(p);await snap(p,'stairs');
 s=await saved(p);assert.ok(s.nest.plan.f[1].t.length>=100&&s.nest.plan.i.some(r=>r[0]==='stairs'));
 await press(p,'[data-mode=walk]');await press(p,'[data-do=floor]');await p.waitForFunction(()=>document.querySelector('.nsSide [data-do=floor]').textContent==='T2');await still(p);await snap(p,'upstairs');
 // The button only looks. The player stays below, the stick brings the view back,
 // and a tap on the floor in view walks up the stairs.
 const label=()=>p.textContent('.nsSide [data-do=floor]'),who=()=>p.evaluate(()=>document.querySelector('.nsView').heroOf()),before=await who();
 assert.equal(before.f,0);await press(p,'[data-do=floor]');assert.equal(await label(),'T1');await press(p,'[data-do=floor]');assert.equal(await label(),'T2');assert.deepEqual(await who(),before);
 await p.evaluate(()=>document.activeElement?.blur());await p.keyboard.down('ArrowLeft');await p.waitForFunction(()=>document.querySelector('.nsSide [data-do=floor]').textContent==='T1');await p.keyboard.up('ArrowLeft');assert.equal((await who()).f,0);
 await press(p,'[data-do=floor]');await still(p);const [x,y]=await at(p,-3,2.8,-2);await p.touchscreen.tap(x,y);await p.waitForFunction(()=>document.querySelector('.nsView').heroOf().f===1,null,{timeout:20000});assert.equal(await label(),'T2');
 await p.waitForFunction(()=>!document.querySelector('.nsMoving')); await press(p,'[data-do=cam]');assert.equal(await p.locator('.nsSide [data-do=floor]').count(),0)
});

test('A grand home is walked around, bought once and raised, and the old one comes back with undo',async t=>{
 const q=manors.colau,p=await open(t,{width:320,height:568},{coins:q.price+500,nest:{start:0,level:q.level,day:'x'}}),old=(await saved(p)).nest;
 await press(p,'[data-mode=build]');await press(p,'.nsManorDoor');await still(p);assert.equal(await p.locator('.nsManors button').count(),Object.keys(manors).length);assert.deepEqual(await faults(p),[]);await snap(p,'manors');
 // A home above the level of the owner can be looked at, not bought.
 await press(p,'[data-manor=nganha]');assert.match(await p.locator('.nsSheet footer').innerText(),new RegExp('Cần cấp nhà '+manors.nganha.level));assert.equal(await p.locator('[data-do=buyManor]').count(),0);await press(p,'[data-do=shut]');
 await press(p,'.nsManorDoor');await press(p,'[data-manor=colau]');await still(p);assert.deepEqual(await faults(p),[]);
 // Trying it on, by day, by night and floor by floor, changes nothing.
 await press(p,'[data-do=tryManor]');await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'manor-try');await press(p,'[data-do=tryLight]');for(let i=0;i<=q.floors;i++)await press(p,'[data-do=tryIn]');
 await p.setViewportSize({width:667,height:375});await still(p);assert.deepEqual(await faults(p),[]);await p.setViewportSize({width:320,height:568});await still(p);
 // Buying asks once, right here.
 await press(p,'[data-do=tryBuy]');assert.match(await p.locator('.nsShoot').innerText(),/Chắc chưa/);assert.deepEqual(await faults(p),[]);await press(p,'[data-do=tryEnd]');
 let s=await saved(p);assert.equal(s.coins,q.price+500);assert.deepEqual(s.nest.plan??null,old.plan??null);
 // One tap asks, the second pays.
 await press(p,'[data-do=buyManor]');assert.equal((await saved(p)).coins,q.price+500);await press(p,'[data-do=buyManor]');s=await saved(p);assert.ok(s.nest.manors.includes('colau'));assert.ok(s.coins>=500&&s.coins<q.price);
 await press(p,'[data-do=raiseManor]');await still(p);s=await saved(p);assert.equal(s.nest.plan.i.length,q.count);assert.ok(s.nest.saves.some(Boolean));assert.deepEqual(await faults(p),[]);await snap(p,'manor');
 assert.deepEqual(flaws(decode(s.nest.plan,{level:q.level}),q.level),[]);
 await press(p,'[data-do=undo]');assert.notEqual((await saved(p)).nest.plan.i.length,q.count)
});

for(const [width,height] of [[320,568],[390,844],[667,375],[844,390]])test('The whole house is pushed over its land, paid by the square, on a screen of '+width+' by '+height,async t=>{
 const plan={...packs[0].plan,i:[...packs[0].plan.i,['gazebo',0,750,-200,0,0,0,100,0]]},p=await open(t,{width,height},{coins:4*moving.price-1,nest:{start:0,level:6,day:'x',own:{gazebo:1},plan}});
 const read=async()=>{const s=await saved(p),h=decode(s.nest.plan,{level:6});return {coins:s.coins,moved:s.nest.moved||0,x:Math.min(...[...h.floors[0].tiles.values()].map(q=>q.x)),z:Math.min(...[...h.floors[0].tiles.values()].map(q=>q.z)),bed:h.items.find(q=>q.id==='bed1')?.x,tree:h.items.find(q=>q.id==='sakura')?.x,arbour:h.items.some(q=>q.id==='gazebo')}},was=await read();
 await press(p,'[data-mode=build]');await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'doors-'+width);
 await press(p,'.nsMoveDoor');await still(p);assert.deepEqual(await faults(p),[]);assert.equal(await p.locator('[data-do=movePay]').count(),0);await snap(p,'move-'+width);
 // Nothing is saved or paid while the house is only on show, and more than the purse holds is said.
 const right=()=>press(p,'[data-way=right]');for(let i=0;i<4;i++)await right();assert.match(await p.locator('.nsMove').innerText(),/Dời 4 ô[\s\S]*Thiếu/);await still(p);assert.deepEqual(await faults(p),[]);
 await press(p,'[data-way=left]');assert.deepEqual(await read(),was);assert.match(await p.locator('.nsMove').innerText(),/Dời 3 ô[\s\S]*cất vào kho[\s\S]*Dời nhà/);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'moved-'+width);
 await press(p,'[data-do=undo]').catch(()=>{});await press(p,'[data-do=moveEnd]');assert.deepEqual(await read(),was);
 // The yard is where it was, the bed went along.
 await press(p,'.nsMoveDoor');for(let i=0;i<3;i++)await right();await press(p,'[data-do=movePay]');const now=await read();
 assert.equal(now.coins,was.coins-3*moving.price);assert.equal(now.moved,3);assert.equal(Math.abs(now.x-was.x)+Math.abs(now.z-was.z),3);
 if(now.x!==was.x)assert.ok(Math.abs(now.bed-was.bed-(now.x-was.x))<.01);assert.equal(now.tree,was.tree);assert.ok(!now.arbour);
 await still(p);await snap(p,'paid-'+width);
 // A finger pulls the house as well, and a plain drag beside it only moves the view.
 const [x,y]=await at(p,now.x+3,1,now.z+3),to=await at(p,now.x+1,1,now.z+3);await drag(p,[x,y],to);assert.match(await p.locator('.nsMove').innerText(),/Dời [1-5] ô/);
 await press(p,'[data-mode=deco]');assert.deepEqual(await read(),now);
 await press(p,'[data-do=undo]');const back=await read();assert.deepEqual([back.x,back.z,back.arbour,back.coins],[was.x,was.z,true,now.coins]);
 // What was paid is not lost: the same squares are free the next time, one more is not.
 assert.match(await p.locator('#toast').innerText(),/3 ô đã trả được giữ lại/);await press(p,'[data-mode=build]');await press(p,'.nsMoveDoor');assert.match(await p.locator('.nsMove').innerText(),/Còn 3 ô đã trả/);
 for(let i=0;i<3;i++)await right();await still(p);assert.match(await p.locator('[data-do=movePay]').innerText(),/đã trả/);assert.deepEqual(await faults(p),[]);await press(p,'[data-do=movePay]');const again=await read();assert.deepEqual([again.coins,again.moved],[now.coins,now.moved]);
 await press(p,'[data-mode=walk]');await still(p);assert.deepEqual(await faults(p),[])
});

const cosyHome={start:0,level:2,day:'x',own:{fountain:1,gazebo:1},plan:{...packs[0].plan,i:[...packs[0].plan.i,['fountain',0,550,430,0,0,0,100,0],['gazebo',0,-520,430,0,0,0,100,0]]},shine:Object.fromEntries(Object.keys(packs[0].own).map(k=>[k,2]))};
for(const [width,height] of [[320,568],[390,844],[667,375],[1280,720]])test('A home that can grow shines and asks once on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{coins:levels[2].cost+50,nest:cosyHome}),name='rise-'+width,sheet=p.locator('.nsVeil:not([hidden]) .nsSheet[data-key=rise]'),plate=p.locator('.nsHome.ready .nsRise');
 await plate.waitFor();await sheet.waitFor();await p.waitForTimeout(700);await snap(p,name);
 assert.match(await sheet.innerText(),/Nhà hai tầng[\s\S]*Để sau/);assert.deepEqual(await faults(p),[]);
 // The way to spend the gold is in sight without scrolling.
 assert.ok(await p.evaluate(()=>{const r=document.querySelector('.nsSheet footer .go').getBoundingClientRect();return r.top>0&&r.bottom<=innerHeight}));
 await press(p,'.nsSheet footer [data-do=shut]');await p.waitForTimeout(400);await snap(p,name+'-plate');
 // Later means later: it does not ask again, and the name goes on shining.
 await press(p,'[data-mode=deco]');await press(p,'[data-mode=walk]');await p.waitForTimeout(3200);
 assert.equal(await sheet.count(),0);assert.equal(await plate.count(),1);
 // The lobby says so, too.
 await press(p,'.nsHead [data-do=back]');await p.waitForSelector('#nest .badge.rise',{state:'visible'});assert.match(await p.getAttribute('#nest','aria-label'),/lên cấp được/);await snap(p,name+'-lobby');
 await press(p,'#nest');await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 await press(p,'.nsHome');await press(p,'[data-do=levelUp]');await p.waitForTimeout(1700);await snap(p,name+'-grown');
 const s=await saved(p);assert.deepEqual([s.nest.level,s.coins],[3,50]);assert.equal(await plate.count(),0);
 // Then a window says what is new.
 const fresh=p.locator('.nsVeil:not([hidden]) .nsSheet[data-key=fresh]');await fresh.waitFor();await p.waitForTimeout(400);await snap(p,name+'-fresh');
 assert.match(await fresh.innerText(),/Xây được 2 tầng[\s\S]*Đất rộng[\s\S]*món đồ mới[\s\S]*Kho báu/);assert.deepEqual(await faults(p),[]);
 await press(p,'[data-fresh=goods]');await p.waitForTimeout(300);await snap(p,name+'-goods');assert.equal(await p.locator('[data-sieve=cap]').getAttribute('aria-pressed'),'true');assert.ok(await p.locator('.nsFinds .nsNew[data-item]').count()>10);assert.deepEqual(await faults(p),[]);
 // The word stays after the game is opened again, and goes once the thing is bought.
 await press(p,'.nsSheet [data-do=shut]');await p.waitForTimeout(1100);await p.reload();await p.waitForSelector('#nest',{state:'visible'});await press(p,'#nest');await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');await p.waitForTimeout(400);
 const tags=()=>p.locator('.nsDrawer .nsNew').evaluateAll(l=>l.map(e=>e.dataset.item)),before=await tags();assert.ok(before.length>1&&before.every(id=>items[id].level===3));assert.equal(await p.locator('[data-tab=khach] .nsDotNew').count(),1);
 await p.locator('.nsDrawer .nsNew').first().scrollIntoViewIfNeeded();await snap(p,name+'-kept');assert.deepEqual(await faults(p),[]);
 for(const k of ['paint','build']){await press(p,'[data-mode='+k+']');if(k==='build')await press(p,'[data-tab=roof]');await p.waitForTimeout(400);assert.ok(await p.locator('.nsDrawer .nsList .nsNew').count());await p.locator('.nsDrawer .nsList .nsNew').first().scrollIntoViewIfNeeded();await snap(p,name+'-kept-'+k);assert.deepEqual(await faults(p),[])}
});

test('A new piece loses its word when it is bought, and the next level passes the word on',async t=>{
 const p=await open(t,{width:390,height:844},{coins:900000,nest:{...cosyHome,level:3}}),tags=()=>p.locator('.nsDrawer .nsList .nsNew').evaluateAll(l=>l.map(e=>e.dataset.item||e.dataset.skin));
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=ngu]');const before=await tags();assert.ok(before.length>1);
 await press(p,'[data-item='+before[0]+']');await press(p,'[data-do=buy]');await press(p,'[data-tool=done]');await p.waitForTimeout(600);
 assert.deepEqual(await tags(),before.slice(1));
 await press(p,'[data-mode=build]');await press(p,'[data-tab=roof]');const roofs=await tags();assert.ok(roofs.length);
 await press(p,'[data-skin='+roofs[0]+']');await press(p,'[data-do=buySkin]');await p.waitForTimeout(600);assert.deepEqual(await tags(),roofs.slice(1));
 await p.waitForTimeout(1100);const s=await saved(p);await p.close();
 const q=await open(t,{width:390,height:844},{coins:900000,nest:{...s.nest,level:4}});
 await press(q,'[data-mode=deco]');for(const [tab] of [['ngu'],['khach']]){await press(q,'[data-tab='+tab+']');for(const id of await q.locator('.nsDrawer .nsNew').evaluateAll(l=>l.map(e=>e.dataset.item)))assert.equal(items[id].level,4)}
 await press(q,'[data-do=shelves]');await q.waitForTimeout(400);await snap(q,'new-shelves')
});

test('Hands that are building are told, not stopped, and the window grows the home',async t=>{
 const p=await open(t,{width:390,height:844},{coins:levels[2].cost+50,nest:cosyHome}),sheet=p.locator('.nsVeil:not([hidden]) .nsSheet[data-key=rise]'),fresh=p.locator('.nsVeil:not([hidden]) .nsSheet[data-key=fresh]');
 await press(p,'[data-mode=deco]');await p.waitForFunction(()=>/lên được/.test(document.querySelector('#toast').textContent));assert.equal(await sheet.count(),0);await snap(p,'rise-told');
 await press(p,'[data-mode=walk]');await sheet.waitFor();await p.waitForTimeout(600);await press(p,'.nsSheet [data-do=levelUp]');
 assert.equal((await saved(p)).nest.level,3);assert.equal(await sheet.count(),0);
 // Every button of the new things leads to its place. The name of the home brings the list back.
 await fresh.waitFor();const places={floor:['build','T2'],land:['build','T1'],shell:['build'],rides:['deco'],paint:['paint']},again=async()=>{await press(p,'.nsHome');await press(p,'[data-do=fresh]')};
 const shown=await fresh.locator('[data-fresh]').evaluateAll(list=>list.map(b=>b.dataset.fresh));assert.deepEqual(shown,['floor','land','path','rides','goods','paint','shell']);
 for(const k of shown.filter(k=>places[k])){await press(p,'[data-fresh='+k+']');assert.equal(await p.getAttribute('.nest','data-mode'),places[k][0]);if(places[k][1])assert.equal(await p.innerText('.nsSide [data-do=floor]'),places[k][1]);await p.waitForTimeout(400);await snap(p,'fresh-'+k);if(['rides','paint','shell'].includes(k)){const tag=p.locator('.nsDrawer .nsNew').first();assert.ok(await tag.evaluate(e=>{const r=e.getBoundingClientRect(),l=e.closest('.nsList').getBoundingClientRect();return r.top>=l.top-1&&r.bottom<=l.bottom+1&&getComputedStyle(e).position!=='static'}),k)}assert.deepEqual(await faults(p),[]);await again()}
});

test('Kho báu opens one rare piece after another and gives the last one',async t=>{
 const [candy,fair]=sets,ordinary=Object.keys(items).filter(id=>items[id].level===1),own={...packs[0].own};
 for(const id of ordinary)if(Object.keys(own).length<candy.steps[0].need-1&&id!=='armchair')own[id]??=1;
 const p=await open(t,{width:390,height:844},{coins:60000,nest:{start:0,level:candy.level,day:'x',own}}),[first,second]=candy.ids;
 // One kind of furniture short: the first piece shows how far it is.
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=bau]');await p.waitForTimeout(400);await snap(p,'treasury');
 assert.equal(await p.locator('.nsSet').count(),sets.length);assert.match(await p.locator('[data-set='+fair.id+']').innerText(),new RegExp('cấp '+fair.level));
 await press(p,'[data-set='+candy.id+']');assert.equal(await p.locator('.nsLadder li').count(),8);assert.equal(await p.locator('.nsLadder [data-take]').count(),0);
 assert.match(await p.locator('.nsLadder .next').innerText(),new RegExp(candy.steps[0].need-1+'/'+candy.steps[0].need));await press(p,'.nsSheet [data-do=shut]');
 // Buying one more kind opens it, and says so.
 await press(p,'[data-tab=khach]');await press(p,'[data-item=armchair]');await press(p,'[data-do=buy]');await press(p,'[data-tool=done]');await p.waitForTimeout(1100);
 assert.ok(await p.locator('[data-tab=bau] em').count()&&await p.locator('[data-mode=deco] em').count());
 const before=await saved(p);await press(p,'[data-tab=bau]');await press(p,'[data-set='+candy.id+']');await press(p,'[data-take='+first+']');await p.waitForTimeout(600);await snap(p,'found');
 let s=await saved(p);assert.equal(s.coins,before.coins-items[first].price);assert.equal(s.nest.own[first],1);
 await press(p,'.nsSheet [data-place='+first+']');await press(p,'[data-tool=done]');await p.waitForTimeout(1100);s=await saved(p);assert.ok(s.nest.plan.i.some(r=>r[0]===first));
 await press(p,'[data-set='+candy.id+']');assert.equal(await p.locator('[data-take='+second+']').count(),0);assert.equal(await p.locator('.nsLadder .next').count(),1);
 // The eighth piece is a gift for whoever has the other seven, once.
 await p.evaluate(ids=>{const s=JSON.parse(localStorage.getItem('anh3.d1.local.v1'));for(const id of ids)s.nest.own[id]=1;sessionStorage.whole=JSON.stringify(s)},candy.ids.slice(0,7));
 const whole=JSON.parse(await p.evaluate(()=>sessionStorage.whole)),q=await open(t,{width:844,height:390},whole),prize=candy.ids[7];
 await press(q,'[data-mode=deco]');await press(q,'[data-tab=bau]');await press(q,'[data-set='+candy.id+']');await press(q,'[data-take='+prize+']');await q.waitForTimeout(600);await snap(q,'prize');
 s=await saved(q);assert.deepEqual([s.coins,s.nest.own[prize]],[whole.coins,1]);assert.match(await q.locator('.nsSheet h2').innerText(),/Đủ bộ/);
 await press(q,'.nsSheet [data-place='+prize+']');await press(q,'[data-tool=more]');assert.ok(await q.locator('[data-tool=copy]').isDisabled())
});

for(const [width,height] of [[320,568],[390,844],[568,320],[667,375],[844,390],[1024,768]])test('Every panel fits a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{coins:20000,nest:{start:2,level:3,own:{...packs[2].own,...Object.fromEntries(sets[0].ids.slice(0,7).map(id=>[id,1]))}}}),name=width+'x'+height,seen=[];
 const look=async k=>{await p.waitForTimeout(320);for(const f of await faults(p))seen.push(k+': '+f);await snap(p,name+'-'+k)};
 await look('walk');await press(p,'[data-mode=deco]');await look('store');await press(p,'[data-do=shelves]');await look('shelves');await press(p,'.nsSheet [data-do=shut]');await press(p,'[data-tab=ngu]');await press(p,'[data-item=bed2]');await look('ghost');await press(p,'[data-tool=turn]');await look('turned');
 await press(p,'[data-do=buy]');await press(p,'[data-tool=more]');await look('more');await press(p,'[data-tool=done]');
 await press(p,'[data-tab=canh]');await look('fine');await press(p,'[data-coin=gem]');await look('gems');await press(p,'[data-item=ylantern]');await look('gem-ghost');await press(p,'.nsActs [data-do=purse]');await look('purse');await press(p,'.nsSheet [data-do=shut]');await press(p,'[data-tool=drop]');
 await press(p,'[data-tab=bau]');await look('treasury');await press(p,'[data-set='+sets[1].id+']');await look('collection');await press(p,'.nsSheet [data-do=shut]');await press(p,'[data-set='+sets[0].id+']');await press(p,'.prize [data-take]');await look('found');await press(p,'.nsSheet [data-do=shut]');
 await press(p,'[data-mode=build]');await look('build');await press(p,'[data-tab=door]');await press(p,'[data-skin=o2]');await look('door');await press(p,'[data-tab=roof]');await look('roof');await press(p,'[data-tab=erase]');await look('erase');
 await press(p,'[data-mode=paint]');await press(p,'[data-skin=w12]');await look('paint');await press(p,'[data-mode=jobs]');await look('orders');await press(p,'[data-job="3"], [data-job="2"]');await look('brief');await press(p,'.nsSheet footer .go');await look('job');
 await press(p,'[data-do=back]');await press(p,'.nsHome');await look('grow');await press(p,'.nsSheet [data-do=shut]');await press(p,'[data-do=extras]');await look('extras');await press(p,'[data-do=help]');await look('help');await press(p,'.nsSheet [data-do=shut]');
 await press(p,'[data-do=extras]');await press(p,'[data-do=snap]');await look('shoot');await press(p,'[data-do=skyView]');await look('sky');assert.equal(await p.getAttribute('[data-do=skyView]','aria-pressed'),'true');await press(p,'[data-do=unshoot]');
 await press(p,'[data-do=back]');await p.waitForSelector('#nest',{state:'visible'});assert.deepEqual(seen,[])
});

for(const [width,height] of [[390,844],[667,375]])test('A special piece is bought with diamonds, stands anywhere and answers a touch on a screen of '+width+' by '+height,async t=>{
 const plan=decode(packs[0].plan,{level:3});plan.items=plan.items.filter(i=>items[i.id].kind!=='f'||i.z<1);addItem(plan,'yrock',{x:0,z:3.4,s:200});
 // A slipper from the days when pieces were placed freely: larger, painted, leaning and in the air.
 addItem(plan,'zslipper',{x:-3,z:3.4,y:.6,s:260,c:3,t:25});
 const p=await open(t,{width,height},{gems:200,coins:90000,nest:{start:0,level:3,day:'x',plan:encode(plan),own:{...packs[0].own,yrock:1,zslipper:1}}}),row=async id=>(await saved(p)).nest.plan.i.find(r=>r[0]===id);
 await indoors(p,'deco');await press(p,'[data-tab=ngoc]');await press(p,'[data-coin=gem]');await press(p,'[data-item=zcrown]');await p.waitForTimeout(500);
 assert.equal((await saved(p)).gems,200);await press(p,'[data-do=buy]');await p.waitForTimeout(400);await snap(p,'crown-'+width);
 let s=await saved(p);assert.deepEqual([s.gems,s.coins,s.nest.own.zcrown],[200-items.zcrown.gems,90000,1]);assert.match(await p.locator('.nsPurse').getAttribute('aria-label'),new RegExp(' '+(200-items.zcrown.gems)+' kim cương'));
 // The next star shows both looks first and is paid for in gold.
 await press(p,'[data-tool=more]');await press(p,'[data-do=shine]');assert.equal(await p.locator('.nsSheet [data-stars]').count(),2);await still(p);await snap(p,'stars-'+width);assert.deepEqual(await faults(p),[]);await press(p,'[data-do=shineNow]');await still(p);s=await saved(p);assert.equal(s.nest.shine.zcrown,1);assert.equal(s.gems,200-items.zcrown.gems);assert.ok(s.coins<90000);
 // It is carried into the garden, and the old slipper stays just as it was.
 const kept=await row('zslipper');assert.deepEqual([kept[4],kept[6],kept[7],kept[9]],[60,3,260,25]);
 await still(p);const [,,x,z,y]=await row('zcrown');// The wheel turns over the home, not over the shelf below or beside it.
 await p.mouse.move(width*.3,height*.4);for(let i=0;i<16;i++)await p.mouse.wheel(0,90);await still(p);await p.touchscreen.tap(...await at(p,x/100,y/100+.15,z/100));
 for(let i=0;i<16;i++)await p.mouse.wheel(0,90);await still(p);
 await drag(p,await at(p,x/100,y/100+.15,z/100),await at(p,-1.5,0,3.8));
 const down=await row('zcrown');assert.ok(down[4]===0&&Math.hypot(down[2]+150,down[3]-380)<60,JSON.stringify(down));assert.deepEqual(await row('zslipper'),kept);
 await still(p);await snap(p,'garden-'+width);await press(p,'[data-tool=done]');
 // On a walk the button beside it opens the crown, and so does a finger.
 await press(p,'[data-mode=walk]');await still(p);await press(p,'[data-do=out]').catch(()=>{});await press(p,'[data-do=out]').catch(()=>{});
 for(let i=0;i<6;i++){await p.mouse.move(width/2,height*.45);await p.mouse.wheel(0,60)}await still(p);
 // The rock may lie under the edge of a low screen: walk closer until it can be touched.
 if(await p.locator('.nsVisitor').isVisible())await press(p,'.nsVisitor');
 for(let i=0;i<4;i++){const [u,v]=await at(p,-1.5,.2,3.8);if(v<height*.75){await p.touchscreen.tap(u,v);break}await p.touchscreen.tap(u,height*.72);await still(p)}
 await p.waitForFunction(()=>/vương miện/.test(document.querySelector('.nsNear:not([hidden])')?.textContent||''),undefined,{timeout:12000});
 await press(p,'.nsNear');await p.waitForTimeout(700);await snap(p,'touch-'+width);assert.deepEqual(await faults(p),[]);
 // What is missing leads to the page that says how to earn it.
 await press(p,'.nsPurse');assert.match(await p.locator('.nsSheet').innerText(),/Nhiệm vụ hằng ngày/);await press(p,'[data-away=quests]');await p.waitForSelector('.missionList, .quests, #modal[open]')
});

for(const [width,height] of [[390,844],[667,375]])test('Fences meet post to post under a finger, go on with one tap and old gaps close on a screen of '+width+' by '+height,async t=>{
 // Three lengths laid by hand long ago, each a little off, and nothing in the way.
 const plan=decode(packs[0].plan,{level:3});plan.items=plan.items.filter(i=>items[i.id].kind!=='f'||i.z<1);for(const [x,z] of [[-1.5,3.5],[-.35,3.6],[.55,3.45]])addItem(plan,'fencestone',{x,z});
 const p=await open(t,{width,height},{coins:9000,nest:{start:0,level:3,day:'x',plan:encode(plan),own:{...packs[0].own,fencestone:4}}}),fences=async()=>(await saved(p)).nest.plan.i.filter(r=>r[0]==='fencestone').map(r=>({x:r[2]/100,z:r[3]/100,r:r[5]||0,s:100,id:'fencestone',f:0,y:0})),joined=async()=>{const list=await fences();return list.reduce((n,it)=>n+joints({items:list},it).length,0)/2};
 await p.waitForTimeout(600);assert.equal(await joined(),2);assert.equal((await saved(p)).nest.look.rows,true);
 // The next one from the store room goes on with the row, and the one after it is bought.
 await indoors(p,'deco');await press(p,'[data-tab=kho]');await press(p,'[data-item=fencestone]');await p.waitForTimeout(500);assert.equal(await joined(),3);
 const purse=(await saved(p)).coins;await press(p,'[data-tool=link]');await p.waitForTimeout(500);assert.equal(await joined(),4);assert.equal((await saved(p)).coins,purse-items.fencestone.price);assert.deepEqual(await faults(p),[]);await snap(p,'fence-'+width);
 // Turned, it swings around the post it shares.
 await press(p,'[data-tool=turn]');await press(p,'[data-tool=turn]');await p.waitForTimeout(300);assert.equal(await joined(),4);
 // Pulled away it stands alone; let go near the post again it joins, time after time.
 for(const time of [1,2]){
  // The finger holds the piece at some height, so it aims as far above the spot.
  const go=async(x,z)=>{await still(p);const it=(await fences()).at(-1),from=await at(p,it.x,.4,it.z),foot=await at(p,it.x,0,it.z),to=await at(p,x,0,z);await drag(p,from,[to[0]+from[0]-foot[0],to[1]+from[1]-foot[1]])},home=(await fences()).at(-1);
  await go(home.x-1.4,home.z+1.8);assert.equal(await joined(),3);
  await go(home.x+.14,home.z+.12);assert.equal(await joined(),4,JSON.stringify([time,home,await fences()]))
 }
});

test('The sky changes by itself for everybody, never when switching modes',async t=>{
 // The first moment from now on with a certain sky, once it has come all the way. The home of an old save that once chose sunshine follows it.
 const until=sky=>{for(let at=Date.now();;at+=60000)if([-150000,0,90000].every(d=>airNow(openSky(),{now:at+d}).sky===sky))return at-Date.now()};
 for(const [sky,falls] of [['tuyet','snow'],['mua','rain']]){
  const p=await open(t,{width:390,height:844},{nest:{start:0,day:'x',look:{hour:'sang',sky:'nang',season:'ha'}}},page=>page.addInitScript(late=>{const now=Date.now.bind(Date);Date.now=()=>now()+late},until(sky))),fall=()=>p.locator('.nsAir').getAttribute('data-fall');
  assert.equal(await fall(),falls);assert.equal(await p.locator('[data-do=sky],[data-sky=auto]').count(),0);await snap(p,'sky-'+sky);
  await press(p,'[data-do=extras]');assert.match(await p.locator('.nsSheet .nsNote').first().innerText(),/^Ngoài trời: Mùa .+ Trời tự đổi sau khoảng \d+ phút/);await press(p,'.nsSheet [data-do=shut]');
  const part=()=>p.locator('.nest').getAttribute('data-sky'),before=await part();
  for(const mode of ['deco','build','paint','walk']){
   await press(p,'[data-mode='+mode+']');await still(p);assert.equal(await fall(),falls);assert.equal(await part(),before)
  }
  await p.close()
 }
});

test('Night covers the whole photo on the screen, and the file is as dark and sharper',async t=>{
 // The first clear or cloudy night from now on, once it has come all the way.
 const late=(()=>{for(let at=Date.now();;at+=60000){const q=airNow(openSky(),{now:at});if(!q.from&&(q.t>21||q.t<3)&&q.sky==='nang'&&airNow(openSky(),{now:at+90000}).sky==='nang')return at-Date.now()}})();
 const p=await open(t,{width:844,height:390},{nest:stateOf(0)},page=>page.addInitScript(late=>{const now=Date.now.bind(Date);Date.now=()=>now()+late},late));
 await press(p,'[data-do=extras]');await p.locator('.nsSheet button',{hasText:'Chụp ảnh'}).click();await still(p);
 const boxes=()=>p.evaluate(()=>['.nsView','.nsAir'].map(q=>{const r=document.querySelector(q).getBoundingClientRect();return [r.x,r.y,r.width,r.height]})),[view,air]=await boxes();assert.deepEqual(air,view);
 // The first frames still wait for the sky and the lamps.
 await p.waitForTimeout(1500);
 const screen=await p.evaluate(()=>{const c=document.querySelector('.nsView'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]+d[i+1]+d[i+2];return {mean:n/(d.length/4),wide:c.width}});
 await press(p,'[data-do=snapNow]');await p.locator('.nsShot').waitFor();
 const file=await p.evaluate(async()=>{const i=document.querySelector('.nsShot');await i.decode();const c=document.createElement('canvas');c.width=i.naturalWidth;c.height=i.naturalHeight;const g=c.getContext('2d');g.drawImage(i,0,0);const d=g.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)n+=d[i]+d[i+1]+d[i+2];return {mean:n/(d.length/4),wide:c.width}});
 assert.ok(Math.abs(file.mean/screen.mean-1)<.1,JSON.stringify([screen,file]));assert.ok(file.wide>screen.wide*2)
});

test('Every change is kept at once, and a full phone says so',async t=>{
 const p=await open(t,{width:390,height:844},{nest:{start:0,day:'x'}}),plan=async()=>(await saved(p)).nest.plan,home=async()=>{await p.reload();await p.waitForSelector('#islandLoad',{state:'detached'});await press(p,'#nest');await p.waitForSelector('.nsDock button')};
 await press(p,'[data-mode=build]');await press(p,'[data-tab=roof]');await press(p,'[data-roof="4"]');assert.equal((await plan()).r[1],4);await home();assert.equal((await plan()).r[1],4);
 await indoors(p,'deco');const r=(await plan()).i.find(r=>items[r[0]].tags.includes('sofa'));
 await p.touchscreen.tap(...await at(p,r[2]/100,.4,r[3]/100));await press(p,'[data-tool=turn]');const turned=(await plan()).i.find(q=>q[0]===r[0]);assert.equal(turned[5],(r[5]+45)%360);
 await press(p,'[data-do=undo]');assert.deepEqual((await plan()).i.find(q=>q[0]===r[0]),r);assert.match(await p.locator('.nsSaved').innerText(),/Đã lưu/);await home();assert.deepEqual((await plan()).i.find(q=>q[0]===r[0]),r);
 await press(p,'[data-mode=build]');await press(p,'[data-tab=roof]');await p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')}});await press(p,'[data-roof="2"]');assert.match(await p.locator('.nsSaved.bad').innerText(),/Chưa lưu được/)
});

test('Online, a full phone goes on saying so until the change is kept, and the server gets it once',async t=>{
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];
 page.on('pageerror',e=>errors.push(e.stack));t.after(async()=>{await page.close();assert.deepEqual(errors,[])});page.setDefaultTimeout(15000);
 await localRoutes(page);await page.addInitScript(()=>{localStorage.setItem('anh3.welcomeFilm.v1','1');localStorage.setItem('anh3.installSeen','1')});
 const server=account({hero:0,name:'Bé Mây',graphics:'speed',xp:900,coins:4000,gems:30,nest:{...stateOf(0),guide:[...lessons],day:'x'}});
 const enter=async()=>{await signIn(page,server);await page.locator('#nest').tap();await page.waitForSelector('.nsDock button');await page.waitForSelector('.nestDoor',{state:'detached',timeout:30000})};
 await enter();await press(page,'[data-mode=build]');await press(page,'[data-tab=roof]');await page.waitForTimeout(1500);
 server.up=false;server.taken.length=0;
 await page.evaluate(()=>{const put=Storage.prototype.setItem;window.room=()=>{Storage.prototype.setItem=put};Storage.prototype.setItem=()=>{throw new DOMException('full','QuotaExceededError')}});
 const bad=page.locator('.nsSaved.bad'),leave=()=>page.evaluate(()=>{window.dispatchEvent(new Event('pagehide'))}),onDevice=()=>page.evaluate(()=>Object.entries(localStorage).find(([k])=>/pending\.[^.]+$/.test(k))?.[1]||'');
 // Twice the same answer: nothing was written the second time either.
 await press(page,'[data-roof="4"]');await bad.waitFor();await press(page,'[data-roof="4"]');await still(page);assert.ok(await bad.isVisible());await leave();assert.ok(await bad.isVisible());
 // Room again: going to another app is enough to write it down.
 await page.evaluate(()=>window.room());await leave();await bad.waitFor({state:'hidden'});assert.equal(JSON.parse(await onDevice()).data.nest.plan.r[1],4);assert.equal(server.taken.length,0);
 // The game is closed before the network is back. The next visit has the roof and hands it in.
 const {coins}=JSON.parse(await onDevice()).data;server.up=true;await enter();
 await press(page,'[data-mode=build]');await press(page,'[data-tab=roof]');assert.equal(await page.locator('[data-roof="4"]').getAttribute('aria-pressed'),'true');
 await page.waitForTimeout(2500);assert.equal(server.data.nest.plan.r[1],4);assert.equal(server.data.coins,coins);assert.equal(server.taken.length,1)
});

test('A piece on trial never counts, and a floor on trial is never laid',async t=>{
 const p=await open(t,{width:390,height:844},{nest:{start:0,day:'x'}}),cosy=()=>p.locator('.nsHome small').innerText(),now=await cosy(),dear='f'+floors.findIndex((q,i)=>q.price>0&&q.level===1&&!packs[0].skins?.includes('f'+i));
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');await press(p,'[data-item=armchair]');assert.match(await p.locator('.nsHeld').innerText(),/\+\d+ điểm/);assert.equal(await cosy(),now);
 await press(p,'[data-tool=drop]');assert.equal(await cosy(),now);assert.ok(!(await saved(p)).nest.plan?.i.some(r=>r[0]==='armchair'));
 await press(p,'[data-mode=paint]');await press(p,'[data-tab=f]');await press(p,'[data-skin='+dear+']');assert.ok(await p.locator('[data-do=buySkin]').isVisible());
 await press(p,'[data-mode=build]');await still(p);assert.equal(await p.locator('[data-skin='+dear+']').count(),0);await drag(p,await at(p,-4.5,0,1.5),await at(p,-2.5,0,2.5));
 const t0=(await saved(p)).nest.plan.f[0].t;assert.ok(t0.length&&!t0.filter((v,i)=>i%3===2).includes(Number(dear.slice(1))))
});

test('Everything can be seen in the home before it is bought',async t=>{
 const p=await open(t,{width:390,height:844},{coins:20000,nest:{start:0,level:2,day:'x'}}),plan=async()=>(await saved(p)).nest.plan,first=await saved(p),same=async why=>{const s=await saved(p);assert.equal(s.coins,first.coins,why);assert.deepEqual(s.nest.plan??null,first.nest.plan??null,why)};
 // A sofa for a later home level: in the room, with its effects, but not for sale.
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');await press(p,'[data-item=royalsofa]');
 assert.match(await p.locator('.nsHeld').innerText(),/Xem thử[\s\S]*Ngồi được/);assert.equal(await p.locator('[data-do=buy]').count(),0);assert.match(await p.locator('.nsActs').innerText(),/cấp nhà 7/);
 await press(p,'[data-tool=turn]');await press(p,'[data-tool=drop]');await same('the sofa');
 // A rare piece straight from its collection.
 await press(p,'[data-tab=bau]');await press(p,'[data-set='+sets[0].id+']');await press(p,'[data-try='+sets[0].ids[3]+']');assert.match(await p.locator('.nsHeld').innerText(),new RegExp(items[sets[0].ids[3]].name));
 await press(p,'.nsActs [data-set]');assert.equal(await p.locator('.nsLadder li').count(),8);await press(p,'.nsSheet [data-do=shut]');await same('the rare piece');
 // Papers, doors, roofs and grounds: worn at once, taken off on the way out.
 await press(p,'[data-mode=paint]');await press(p,'[data-skin=w20]');assert.match(await p.locator('.nsBuy').innerText(),/Đang xem thử/);await press(p,'[data-do=untry]');assert.equal(await p.locator('.nsBuy .nsLive').count(),0);
 await press(p,'[data-skin=w12]');await press(p,'[data-mode=build]');await press(p,'[data-tab=door]');await press(p,'[data-skin=o13]');await press(p,'[data-tab=roof]');await press(p,'[data-skin=r10]');assert.match(await p.locator('.nsBuy').innerText(),/Đang xem thử/);await press(p,'[data-tab=ground]');await press(p,'[data-skin=g2]');await press(p,'[data-do=back]');await same('the finishes');
 // Bought while on show, it stays where it was seen.
 await press(p,'[data-mode=paint]');await press(p,'[data-skin=w12]');await press(p,'[data-do=buySkin]');const s=await saved(p);assert.ok(s.nest.skins.includes('w12')&&s.coins<first.coins);assert.ok((await plan()).f[0].w.filter(v=>v===12).length>10);
 // A paper that is already theirs is put on show, too, and then used.
 const sides=async id=>(await plan()).f[0].w.filter((v,i)=>i%6>2&&i%6<5&&v===id).length;
 await press(p,'[data-skin=w2]');assert.equal(await sides(2),0);await press(p,'[data-do=useSkin]');assert.ok(await sides(2)>10);
 await press(p,'[data-do=undo]');assert.ok(await sides(12)>10&&!await sides(2))
});

test('Tools, swatches and keys stay where the hand left them',async t=>{
 const p=await open(t,{width:390,height:844},{coins:20000,nest:{start:0,level:7,day:'x',jobs:{...stars(21),25:3,26:2}}}),inside=q=>p.evaluate(q=>{const r=document.querySelector(q).getBoundingClientRect(),d=document.querySelector('.nsDrawer').getBoundingClientRect();return r.left>=d.left-1&&r.right<=d.right+1&&r.top>=d.top-1&&r.bottom<=d.bottom+1},q);
 // Taking down stays in sight when the phone turns.
 await press(p,'[data-mode=build]');await press(p,'[data-tab=erase]');for(const [width,height] of [[844,390],[390,844],[568,320],[390,844]]){await p.setViewportSize({width,height});await p.waitForTimeout(250);assert.ok(await inside('[data-tab=erase]'),width+' wide')}
 // The roof is no tool of a guest's room.
 await press(p,'[data-tab=roof]');await press(p,'[data-mode=jobs]');await press(p,'[data-guests=vip]');await press(p,'[data-job="36"]');await press(p,'.nsSheet footer .go');await press(p,'[data-mode=build]');assert.equal(await p.locator('.nsKit [aria-pressed=true]').getAttribute('data-tab'),'room');await press(p,'[data-do=back]');if(!await p.locator('[data-mode=jobs]').count())await press(p,'[data-do=back]');
 // The last colour of the roof neither scrolls away nor loses the keyboard.
 await press(p,'[data-mode=build]');await press(p,'[data-tab=roof]');
 for(const [width,height] of [[320,568],[568,320],[640,360],[667,375]]){
  await p.setViewportSize({width,height});await p.waitForTimeout(300);const last=p.locator('[data-roof]').last(),row=()=>p.evaluate(()=>[...document.querySelectorAll('[data-roof]')].at(-1).closest('.nsDots').scrollLeft);await last.scrollIntoViewIfNeeded();const was=await row();await last.focus();await p.keyboard.press('Enter');
  assert.ok(Math.abs(await row()-was)<40,'the row stays at '+width);assert.ok(await p.evaluate(()=>document.activeElement===[...document.querySelectorAll('[data-roof]')].at(-1)),'the keyboard stays at '+width);assert.deepEqual(await faults(p),[],'at '+width)
 }
});

// A hard guest: the ranks, the letter with every wish, building in their house,
// and a room that is still there after a visit home and a reload.
for(const [width,height] of [[390,844],[844,390]])test('A scooter is driven through the yard and parked on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,scooter:1},plan:withItem('scooter',-2,6)}}),row=async()=>(await saved(p)).nest.plan.i.find(r=>r[0]==='scooter'),was=await row();
 await p.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await p.mouse.wheel(0,90);
 await still(p);await unhint(p);await p.touchscreen.tap(...await at(p,-2,.5,6));const off=p.locator('[data-out=off]');await off.waitFor();assert.deepEqual(await faults(p),[]);await snap(p,'ride-'+width);
 const s=await p.locator('.nsStick').boundingBox(),x=s.x+s.width/2,y=s.y+s.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+44,y);await p.waitForTimeout(1500);await p.mouse.up();
 await off.tap();await off.waitFor({state:'detached'});const now=await row();assert.ok(Math.hypot(now[2]-was[2],now[3]-was[3])>50,was+' to '+now);
 // The button beside the player offers it again.
 await p.locator('.nsNear').waitFor();assert.match(await p.locator('.nsNear').innerText(),/tay ga/i);
 // It stays there, and the owner may send it back to where it stood.
 const answers=p.locator('.nsWhere button');await answers.first().waitFor();assert.deepEqual(await answers.allInnerTexts(),['Về chỗ cũ','Để tại đây']);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'where-'+width);
 await p.locator('[data-out=return]').tap();await p.locator('.nsWhere').waitFor({state:'detached'});assert.match(await p.locator('#toast').innerText(),/đã về chỗ cũ/);await snap(p,'returned-'+width);assert.deepEqual(await row(),was);
});

for(const [width,height] of [[390,844],[844,390]])test('A player swims with the stick, leaps from the board and gets out on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,wpool:1},plan:(()=>{const h=decode(packs[0].plan,{level:6});h.items=h.items.filter(i=>i.z<1.2);addItem(h,'wpool',{x:0,z:5,r:0});return encode(h)})()}});
 await p.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await p.mouse.wheel(0,90);
 await still(p);await unhint(p);await p.touchscreen.tap(...await at(p,.4,.5,5));const off=p.locator('[data-out=off]'),leap=p.locator('[data-out=leap]');await leap.waitFor({timeout:20000});
 assert.match(await leap.innerText(),/Nhảy cầu/);assert.match(await off.innerText(),/Lên bờ/);await p.waitForTimeout(1200);assert.deepEqual(await faults(p),[]);await snap(p,'swim-'+width);
 // The stick steers, and does not end the swim as it does with a chair.
 const s=await p.locator('.nsStick').boundingBox(),x=s.x+s.width/2,y=s.y+s.height/2;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+44,y);await p.waitForTimeout(1200);await p.mouse.up();
 assert.ok(await leap.isVisible());await leap.tap();await p.waitForTimeout(1500);await snap(p,'leap-'+width);await off.tap();await off.waitFor({state:'detached'});await p.locator('.nsNear').waitFor()
});

for(const [width,height] of [[390,844],[844,390],[320,568]])test('A song is picked and played at the piano on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,mrose:1},plan:withItem('mrose',-2,-2)}}),look=async name=>{assert.deepEqual(await faults(p),[],name);await snap(p,'song-'+name+'-'+width)};
 await indoors(p);await p.touchscreen.tap(...await at(p,-2,.8,-2));await p.locator('.nsSongs').waitFor({timeout:15000});await look('list');
 assert.equal(await p.locator('.nsGroups button').count(),3);await press(p,'[data-tune=group][data-group=le]');await press(p,'[data-song=jingle]');
 await p.waitForFunction(()=>!document.querySelector('.nsTuneWait'));await p.waitForTimeout(2600);await look('calm');
 // At ease the notes wait, so touching every lane in turn reaches the end.
 const box=await p.locator('.nsTune canvas').boundingBox(),wide=Math.min(box.width,460),left=box.x+(box.width-wide)/2;
 for(let n=0;n<400&&await p.locator('.nsTuneEnd').isHidden();n++)await p.touchscreen.tap(left+wide*(n%4+.5)/4,box.y+box.height-24);
 await p.locator('.nsTuneEnd').waitFor();await look('end');await p.waitForTimeout(700);
 await press(p,'[data-tune=try]');await p.waitForFunction(()=>!document.querySelector('.nsTuneWait'));await p.waitForTimeout(3000);await look('beat');
 await press(p,'[data-tune=pause]');await press(p,'[data-tune=end]');
 await press(p,'[data-out=songs]');assert.match(await p.locator('[data-song=jingle]').innerText(),/Đã đàn/);await press(p,'[data-tune=free]');await p.waitForFunction(()=>!document.querySelector('.nsTuneWait'));await look('free');
 assert.equal(await p.locator('.nsTune.paused').count(),0);await press(p,'[data-tune=end]');await press(p,'[data-out=off]');await p.locator('.nsNear').waitFor()
});

for(const [width,height] of [[390,844],[844,390],[320,568],[1272,605]])test('The drums are struck piece by piece on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,drums:1},plan:withItem('drums',-2,-2)}}),look=async name=>{assert.deepEqual(await faults(p),[],name);await snap(p,'drums-'+name+'-'+width)};
 await indoors(p);await unhint(p);await p.touchscreen.tap(...await at(p,-2,.5,-1.8));await p.waitForFunction(()=>document.querySelector('.nsTune canvas')&&!document.querySelector('.nsTuneWait'),null,{timeout:20000});await still(p);await look('rest');
 // Sitting down goes straight to the kit: no songs, no octaves, nothing to pause.
 assert.equal(await p.locator('.nsSongs,.nsOctave,[data-tune=list],[data-tune=pause]:visible').count(),0);assert.match(await p.locator('.nsTuneTop').innerText(),/Bộ trống/);
 const {kitOn}=await import('../public/nest-drums.js'),box=await p.locator('.nsTune canvas').boundingBox(),kit=kitOn(box.width,box.height);
 const ink=q=>p.evaluate(([x,y])=>{const c=document.querySelector('.nsTune canvas'),k=c.width/c.clientWidth;return [...c.getContext('2d').getImageData(x*k,y*k,1,1).data].join()},[q.x,q.y+q.r*.6]);
 for(const q of kit.filter(q=>q.kind!=='brass')){const was=await ink(q);await p.touchscreen.tap(box.x+q.x,box.y+q.y);await p.waitForFunction(([x,y,was])=>{const c=document.querySelector('.nsTune canvas'),k=c.width/c.clientWidth;return [...c.getContext('2d').getImageData(x*k,y*k,1,1).data].join()!==was},[q.x,q.y+q.r*.6,was],{timeout:3000})}
 for(const q of [kit.find(q=>q.key===49),kit.find(q=>q.key===38)])await p.touchscreen.tap(box.x+q.x,box.y+q.y);await look('struck');
 await p.keyboard.press('f');await p.keyboard.press(' ');assert.ok(await p.locator('.nsTune').isVisible());
 await press(p,'[data-tune=end]');assert.match(await p.locator('[data-out=songs]').innerText(),/Gõ trống/);await press(p,'[data-out=songs]');await p.waitForFunction(()=>document.querySelector('.nsTune canvas')&&!document.querySelector('.nsTuneWait'));
 await press(p,'[data-tune=end]');await press(p,'[data-out=off]');await p.locator('.nsNear').waitFor();assert.deepEqual(await faults(p),[])
});

// Two pages on the real street of the server, both in the home of the first.
test('A song played on one page is heard on the page of a friend in the same home',async t=>{
 const {NestStreet}=await import('../worker/nest-live.js'),sockets=[],{WebSocketPair,Response}=globalThis;
 globalThis.WebSocketPair=class{constructor(){this[0]={};this[1]={readyState:1,serializeAttachment(v){this.kept=structuredClone(v)},deserializeAttachment(){return this.kept},close(){this.readyState=2}}}};
 globalThis.Response=class{constructor(body,o){this.status=o.status}};t.after(()=>Object.assign(globalThis,{WebSocketPair,Response}));
 const nest=new NestStreet({acceptWebSocket:ws=>sockets.push(ws),getWebSockets:()=>sockets.filter(ws=>ws.readyState===1)}),host='a'.repeat(10);
 const join=id=>async page=>{
  await besideFriends(page,{});
  await page.route(/\/pack-nest\.js/,r=>{const url=new URL(r.request().url());if(url.searchParams.has('real'))return r.fallback();url.searchParams.set('real',1);const real=JSON.stringify(url.href);
   return r.fulfill({contentType:'text/javascript',body:`export * from ${real};import {openTable as open} from ${real};export const openTable=o=>open({...o,offline:false,session:()=>'x',visit:window.callHome});`})});
  await page.addInitScript(()=>{window.heard=[];const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(when,...o){const half=12*Math.log2(this.playbackRate.value);/* The birds and the wind are not in tune. */if(when>this.context.currentTime+.02&&Math.abs(half-Math.round(half))<.004)window.heard.push([Math.round(when*1000),+this.playbackRate.value.toFixed(3)]);return start.call(this,when,...o)}});
  // The guest's page believes this is its own home. On the street it is the host's.
  await page.routeWebSocket('**/api/live/nest',ws=>{
   nest.open({headers:new Headers({'X-Nest-Guest':encodeURIComponent(JSON.stringify({id,name:id===host?'Ân':'Bo',hero:0,look:[1,2],pet:null}))})});
   const mine=sockets.at(-1);mine.send=text=>ws.send(id===host?text:text.replaceAll('"at":"'+host+'"','"at":""'));
   ws.onMessage(raw=>{if(raw==='ping')return ws.send('pong');nest.message(mine,id===host?raw:raw.replace('"at":""','"at":"'+host+'"'))});ws.onClose(()=>nest.close(mine))
  })
 };
 const save={nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,mroyal:1},plan:withItem('mroyal',-2,-2)}},view={width:844,height:390};
 const an=await open(t,view,save,join(host)),bo=await open(t,view,{...save,name:'Bo'},join('b'.repeat(10)));
 await indoors(bo);await bo.touchscreen.tap(...await at(bo,2,0,3));
 await indoors(an);await an.touchscreen.tap(...await at(an,-2,.8,-2));await an.locator('.nsSongs').waitFor({timeout:15000});
 await press(an,'[data-way=hear]');await press(an,'[data-tune=song]');
 await bo.getByText('Ân đang đàn Für Elise.').waitFor({timeout:20000});await bo.waitForFunction(()=>window.heard.length>12,null,{timeout:20000});await snap(bo,'band');
 // The same keys in the same order, a moment later.
 const [one,two]=await Promise.all([an,bo].map(p=>p.evaluate(()=>window.heard.filter(([,rate])=>rate>.6&&rate<1.5).map(([,rate])=>rate).slice(0,40).join())));
 assert.ok(one.includes(two.split(',').slice(-8,-1).join())||two.includes(one.split(',').slice(2,9).join()),one+' / '+two)
});

for(const [width,height] of [[390,844],[844,390],[320,568]])test('The button beside the player names what each piece is for on a screen of '+width+' by '+height,async t=>{
 // One step inside the front door, where a stroll begins.
 const h=decode(packs[0].plan,{level:6}),plan=id=>{const o={...h,items:[]};addItem(o,id,{x:-1.5,z:-1.8,r:0});return encode(o)};
 for(const [id,say,out] of [['armchair',/Ngồi\s+Ghế bành/,/Đứng dậy/],['fridge',/Lấy đồ uống\s+Tủ lạnh/,/Đóng tủ/],['gardenlamp',/Tắt\s+/,null]]){
  const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,[id]:1},plan:plan(id)}}),near=p.locator('.nsNear');
  await indoors(p);await near.waitFor({timeout:15000});assert.match(await near.innerText(),say);assert.deepEqual(await faults(p),[]);await snap(p,'near-'+id+'-'+width);
  await near.tap();
  if(!out){await p.waitForFunction(()=>/Bật/.test(document.querySelector('.nsNear:not([hidden])')?.textContent||''));continue}
  const off=p.locator('[data-out=off]');await off.waitFor();assert.match(await off.innerText(),out);assert.ok(!await near.isVisible());await p.waitForTimeout(900);assert.deepEqual(await faults(p),[]);await snap(p,'busy-'+id+'-'+width);
  if(id==='armchair'){await off.tap();await off.waitFor({state:'detached'});await near.waitFor();continue}
  // Seen from behind, the stick alone is enough to leave, and the same finger walks on.
  await press(p,'.nsSide [data-do=cam]');await p.locator('.nsStick').waitFor();
  const r=await p.locator('.nsStick').boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width/2,r.y+r.height,{steps:4});
  await off.waitFor({state:'detached'});await p.mouse.up()
 }
});
for(const [width,height] of [[320,568],[390,844],[667,375],[844,390],[1024,768]])test('A hard guest is served on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{coins:20000,nest:{start:0,level:7,day:'x',jobs:{...stars(21),25:3,26:2}}}),name='vip-'+width+'x'+height,seen=[];
 const look=async k=>{await p.waitForTimeout(320);for(const f of await faults(p))seen.push(k+': '+f);await snap(p,name+'-'+k)};
 // A finish that no shop sells names its guest.
 await press(p,'[data-mode=paint]');await press(p,'[data-skin=w33]');await look('gift');assert.match(await p.locator('.nsBuy').innerText(),/Phòng ngủ đáy biển/);assert.equal(await p.locator('[data-do=buySkin]').count(),0);
 await press(p,'[data-do=vip]');await look('ranks');
 assert.equal(await p.locator('.nsRank').count(),6);assert.equal(await p.locator('.nsRank.shut').count(),2);assert.equal(await p.locator('.nsRank [data-job]').count(),6);
 await p.locator('.nsRank').nth(3).scrollIntoViewIfNeeded();await look('later');await p.locator('.nsRank').nth(5).scrollIntoViewIfNeeded();await look('last');
 await press(p,'[data-guests=""]');await look('everyday');
 // Both kinds of guests are in view at once, side by side and a finger high.
 assert.ok(await p.locator('.nsKinds').evaluate(bar=>{const box=bar.getBoundingClientRect(),[a,b]=[...bar.children].map(x=>x.getBoundingClientRect());return [a,b].every(r=>r.height>=44&&r.left>=box.left-1&&r.right<=box.right+1&&r.bottom<=box.bottom+1)&&a.top===b.top&&a.right<=b.left+1&&Math.abs(a.width-b.width)<2}));
 await press(p,'[data-guests=vip]');
 await press(p,'[data-job="36"]');await look('brief');assert.equal(await p.locator('.nsWishes').first().locator('li').count(),3);await press(p,'.nsSheet footer .go');await look('room');
 // Draw a bedroom, leave, and find it again after a reload.
 await press(p,'[data-mode=build]');await still(p);await drag(p,await at(p,-4.5,0,-3.5),await at(p,-1.5,0,-1.5));await look('build');
 await press(p,'[data-mode=deco]');await press(p,'[data-item=fireplace]');await press(p,'[data-tool=done]');await look('deco');
 const walls=()=>saved(p).then(s=>s.nestDrafts?.[0].plan.f[0].w.length/6),n=await walls();assert.ok(n>40,'the new walls are kept: '+n);
 await press(p,'[data-do=back]');await p.waitForSelector('[data-mode=jobs]');await p.waitForTimeout(1100);await p.reload();await p.waitForSelector('#islandLoad',{state:'detached'});await press(p,'#nest');await press(p,'[data-mode=jobs]');await press(p,'[data-guests=vip]');
 assert.match(await p.locator('[data-job="36"]').innerText(),/Làm tiếp/);await press(p,'[data-job="36"]');await look('again');assert.equal(await walls(),n);
 await press(p,'[data-do=restart]');await press(p,'[data-do=restart]');await p.waitForTimeout(200);assert.equal(await p.locator('[data-do=restart]').count(),0);
 assert.deepEqual(seen,[])
});

test('A finished hard room pays, gives its finish and brings the next guest',async t=>{
 const {jobs}=await import('../public/nest-data.js'),{encode}=await import('../public/nest-rules.js'),{furnish}=await import('../tests/nest-builder.mjs');
 let made;for(let seed=1;made?.mark.stars!==3;seed++)made=furnish(jobs[24],{seed,tries:500});
 const p=await open(t,{width:390,height:844},{nest:{start:0,level:4,day:'x',jobs:stars(7)},nestDrafts:[{i:24,plan:encode(made.home)}]}),before=await saved(p);
 await press(p,'[data-mode=jobs]');await press(p,'[data-guests=vip]');await press(p,'[data-job="24"]');await press(p,'.nsSheet footer .go');await still(p);await snap(p,'vip-done');
 await press(p,'[data-do=deliver]');const text=await p.locator('.nsThanks').innerText();assert.match(text,/Giấy dán cành anh đào/);assert.match(text,/Gánh phở khuya/);await snap(p,'vip-thanks');
 const s=await saved(p),{ranks}=await import('../public/nest-vip.js');assert.equal(s.nest.jobs[25],3);assert.ok(s.nest.skins.includes('w32'));assert.equal(s.coins-before.coins,ranks[0].gold+3*ranks[0].starGold);
 await press(p,'[data-do=leaveJob]');await press(p,'[data-mode=paint]');await press(p,'[data-skin=w32]');assert.equal(await p.locator('[data-do=buySkin]').count(),0);await still(p);await p.touchscreen.tap(...await at(p,-1.5,1.7,-4));await p.waitForTimeout(1100);await snap(p,'vip-paper');
 assert.ok((await saved(p)).nest.plan.f[0].w.includes(32));assert.deepEqual((await saved(p)).nestDrafts,[])
});

// The page of a player with friends: the server is played by the test.
const besideFriends=(page,homes)=>Promise.all([
 page.addInitScript(homes=>{window.callHome=async q=>{
  if(q.garden==='links')return {homes:[],asks:[],sent:[],near:null,max:4};
  if(q.garden==='street')return {inside:q.ids.filter(id=>homes[id]?.spot)};
  if(q.garden==='tele')return {name:homes[q.target].name,...homes[q.target].spot};
  if(q.garden==='homes')return {now:Date.now(),homes:Object.entries(homes).filter(([,h])=>(h.nest||q.all)&&(!q.q||h.name.includes(q.q))).map(([id,h])=>({id,name:h.name,hero:h.hero||0,level:h.nest?.level||0,online:!!h.online,lastSeen:h.seen||0}))};if(q.garden==='home')return homes[q.target];throw Error('Không thử việc này')}},homes),
 page.route(/\/pack-nest\.js/,r=>{
  const url=new URL(r.request().url());if(url.searchParams.has('real'))return r.fallback();
  url.searchParams.set('real',1);const real=JSON.stringify(url.href);
  return r.fulfill({contentType:'text/javascript',body:`export * from ${real};import {openTable as open} from ${real};export const openTable=o=>open({...o,offline:false,visit:window.callHome});`})
 })
]);
test('Paper goes on a piece, a wall, a room, the outside or every room',async t=>{
 for(const viewport of [{width:390,height:844},{width:568,height:320}]){
  const p=await open(t,viewport,{coins:9000,nest:stateOf(1)}),count=async n=>(await saved(p)).nest.plan.f[0].w.filter((v,i)=>i%6>2&&i%6<5&&v===n).length,go=p.locator('.nsBuy .go');
  await press(p,'[data-mode=paint]');await press(p,'[data-scope=one]');await press(p,'[data-skin=w12]');assert.deepEqual(await faults(p),[]);
  // Nothing counts before it is bought. Then exactly what was on show stays, and
  // each square of wall is paid for once.
  const unit=unitOf('w12'),paid=async()=>9000-(await saved(p)).coins,sizes=[1];
  assert.equal(await count(12),0);assert.match(await go.innerText(),/Mua 1 mảng/);await press(p,'[data-do=buySkin]');assert.equal(await count(12),1);assert.equal(await paid(),unit);
  for(const scope of ['line','room','all','out']){
   await press(p,'[data-scope='+scope+']');const more=Number((await go.innerText()).match(/Mua (\d+) mảng/)[1]);assert.equal(await count(12),sizes.at(-1));await still(p);await snap(p,'scope-'+scope+'-'+viewport.width);assert.deepEqual(await faults(p),[]);
   await press(p,'[data-do=buySkin]');sizes.push(await count(12));assert.equal(sizes.at(-1),sizes.at(-2)+more,scope+' '+sizes);assert.equal(await paid(),sizes.at(-1)*unit)
  }
  // Now every side of every wall wears it. One step back is the outside alone, and
  // that paper is still theirs: hanging it again costs nothing.
  assert.equal(sizes.at(-1),(await saved(p)).nest.plan.f[0].w.length/3);await press(p,'[data-do=undo]');assert.equal(await count(12),sizes.at(-2));
  assert.match(await p.locator('.nsDrawer [data-skin=w12]').innerText(),new RegExp('Còn '+(sizes.at(-1)-sizes.at(-2))+' mảng'));
  await press(p,'[data-scope=line]');await press(p,'[data-scope=out]');assert.equal(await go.innerText(),'Dán mặt ngoài');await press(p,'[data-do=useSkin]');assert.equal(await count(12),sizes.at(-1));assert.equal(await paid(),sizes.at(-1)*unit);
  // The floor has its own choice, and a finger on one square changes that square.
  await press(p,'[data-tab=f]');await press(p,'[data-scope=one]');await still(p);const tiles=async()=>(await saved(p)).nest.plan.f[0].t.filter((v,i)=>i%3===2).join(),before=(await tiles()).split(',');
  await press(p,'[data-skin=f10]');await press(p,'[data-do=buySkin]');const after=(await tiles()).split(',');assert.equal(after.filter((v,i)=>v!==before[i]).length,1);assert.equal((await saved(p)).nest.counts.f10,1);
  await p.close()
 }
});

test('On a walk the camera goes along as the player likes, and pets come or stay',async t=>{
 const outfit=Array(53).fill(0);outfit[32]=2;
 const p=await open(t,{width:844,height:390},{nest:stateOf(1),look:outfit,farm:{nursery:2,hatched:[1,2,3],fed:{1:26,2:22,3:26},stock:[1,1,1,0,0,0]}}),look=async()=>(await saved(p)).nest.look,yaw=()=>p.evaluate(()=>document.querySelector('.nsView').yawOf());
 const pets=p.locator('.nsSide [data-do=pets]'),cam=p.locator('.nsSide [data-do=cam]');assert.equal(await pets.getAttribute('aria-pressed'),'true');assert.deepEqual(await faults(p),[]);
 await indoors(p);const rest=await yaw();await press(p,'.nsSide [data-do=cam]');assert.equal(await cam.getAttribute('aria-pressed'),'true');await still(p);const behind=await yaw();
 // The view turns with the way the player walks. The overview does not, and it is the one from before.
 await p.touchscreen.tap(603,289);await p.waitForTimeout(2600);const turned=await yaw();assert.ok(Math.abs(turned-behind)>.3,behind+' '+turned);
 await press(p,'.nsSide [data-do=cam]');assert.equal(await cam.getAttribute('data-view'),'first');
 await press(p,'.nsSide [data-do=cam]');assert.equal(await cam.getAttribute('aria-pressed'),'false');await still(p);const old=await yaw();assert.ok(Math.abs(Math.sin(old-rest))<.01);await p.touchscreen.tap(400,250);await p.waitForTimeout(1500);assert.equal(await yaw(),old);
 await press(p,'.nsSide [data-do=cam]');await press(p,'.nsSide [data-do=pets]');assert.equal(await pets.getAttribute('aria-pressed'),'false');await p.waitForTimeout(1200);assert.deepEqual([(await look()).cam,(await look()).pets],['back',false]);
 // Both are still so the next time.
 await p.reload();await p.waitForSelector('#islandLoad',{state:'detached'});await press(p,'#nest');await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});assert.equal(await pets.getAttribute('aria-pressed'),'false');assert.equal(await cam.getAttribute('aria-pressed'),'true');
 const alone=await open(t,{width:390,height:844},{nest:stateOf(1),farm:{nursery:2,hatched:[1,2,3]}});
 assert.equal(await alone.locator('.nsSide [data-do=pets]').count(),0)
});

// Fingers on the picture, as a phone reports them.
const fingers=async(p,from,to)=>{
 const cdp=await p.context().newCDPSession(p),send=(type,list)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:list.map(([x,y],id)=>({x,y,id}))});
 await send('touchStart',from);for(let i=1;i<=12;i++){await send('touchMove',from.map((a,k)=>to(k,i/12)));await p.waitForTimeout(16)}
 await p.waitForTimeout(200);await send('touchEnd',[]);await cdp.detach();await still(p)
};
for(const [width,height] of [[390,844],[844,390]])test('Chat leaves all three home cameras in place at '+width,async t=>{
 const p=await open(t,{width,height},{nest:stateOf(1)});
 const change=()=>press(p,'.nsSide [data-do=cam]'),x=width*.55,y=height*.45;
 const picture=()=>p.locator('.nsView').evaluate(canvas=>{
  const point=canvas.pointOf(0,1,0),other=canvas.pointOf(1,0,1);
  return [canvas.yawOf(),point.x,point.y,other.x,other.y]
 });
 for(const mode of ['free','back','first']){
  if(mode!=='free')await change();
  await still(p);
  if(mode==='free')await fingers(p,[[x,y]],(_,u)=>[x-50*u,y+25*u]);
  if(mode==='back')await fingers(p,[[x-35,y],[x+35,y]],(k,u)=>[x+(k?1:-1)*(35+12*u),y]);
  if(mode==='first')await fingers(p,[[x,y]],(_,u)=>[x-70*u,y+20*u]);
  await still(p);
  const before=await picture();
  await press(p,'#gameChatToggle');await p.waitForSelector('#gameChat');
  assert.equal(await p.getAttribute('.nest','data-mode'),'walk');
  await p.fill('#gameChat input','Chào nhé');
  await p.setViewportSize({width,height:Math.round(height*.67)});
  await press(p,'.gcClose');
  await p.setViewportSize({width,height});await still(p);
  assert.equal((await saved(p)).nest.look.cam,mode);
  const after=await picture();
  assert.ok(after.every((v,i)=>Math.abs(v-before[i])<(i?.9:.001)),mode+' '+before+' -> '+after)
 }
 await change();assert.equal(await p.locator('.nsSide [data-do=cam]').getAttribute('data-view'),'free')
});

// Two players and the real rooms of the Worker, on a database that lives in memory.
test('Tổ Ấm and the lobby talk apart, on a phone held either way',async t=>{
 const server=await gameServer(),size={an:{width:390,height:844},bo:{width:844,height:390}},pages={};
 for(const [key,name] of [['an','An'],['bo','Bo']]){
  const p=await browser.newPage({viewport:size[key],isMobile:true,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:shots?2:1}),errors=[];
  p.on('pageerror',e=>errors.push(e.stack));t.after(async()=>{await p.close();assert.deepEqual(errors,[])});p.setDefaultTimeout(9000);
  await localRoutes(p);await server.join(p,{hero:0,name,graphics:'speed',xp:900,coins:4000,gems:30,nest:{...stateOf(0),guide:[...lessons]}});pages[key]=p
 }
 const {an,bo}=pages,inside=async p=>{await p.locator('#nest').tap();await p.waitForSelector('.nsDock button');await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000})};
 const heard=p=>p.locator('#gameChat .gcFeed .pMsg').allInnerTexts(),say=async(p,panel,text)=>{await p.fill(panel+' input',text);await press(p,panel+' [type=submit]')};
 const tabs=p=>p.locator('#gameChat button[data-channel]').evaluateAll(list=>list.map(b=>[b.firstChild.data,b.getAttribute('aria-pressed')]));
 await inside(an);
 // Bo is still in the lobby. What is said there does not pop up over the home of An.
 await press(bo,'.plazaToggle');await say(bo,'#plazaChat','Chào cả sảnh');await bo.locator('.plazaFeed .mine').waitFor();
 await an.waitForTimeout(3000);assert.ok(await an.locator('#gameChatPop').isHidden());assert.ok(await an.locator('#gameChatToggle i').isHidden());
 await press(an,'#gameChatToggle');assert.deepEqual(await tabs(an),[['Tổ Ấm','true'],['Sảnh','false']]);
 assert.equal(await an.getAttribute('#gameChat input','placeholder'),'Nhắn trong Tổ Ấm…');assert.deepEqual(await heard(an),[]);
 assert.equal(await an.locator('#gameChat button[data-channel=lobby] i').innerText(),'1');await snap(an,'chat-empty');
 await say(an,'#gameChat','Nhà mình có hồ cá');
 // The lobby hears nothing of it.
 await bo.waitForTimeout(2500);assert.equal(await bo.locator('.plazaFeed .pMsg').count(),1);
 await press(bo,'.plazaMin');await inside(bo);await press(bo,'#gameChatToggle');
 await bo.locator('#gameChat .pMsg',{hasText:'Nhà mình có hồ cá'}).waitFor();assert.equal((await heard(bo)).length,1);
 await say(bo,'#gameChat','Cho mình ghé nhé');
 // It pops up over the home, and the badge counts it.
 await an.locator('#gameChatPop',{hasText:'Cho mình ghé nhé'}).waitFor();assert.equal(await an.locator('#gameChatToggle i').innerText(),'1');
 await press(an,'#gameChatToggle');await an.locator('#gameChat .pMsg:not(.mine)').waitFor();assert.equal((await heard(an)).length,2);
 for(const [key,p] of Object.entries(pages)){
  if(await p.isHidden('#gameChat'))await press(p,'#gameChatToggle');
  const out=await p.locator('#gameChat .gcHead').evaluate(el=>[...el.querySelectorAll('button')].filter(b=>{if(!b.checkVisibility())return false;const r=b.getBoundingClientRect(),q=el.getBoundingClientRect();return r.left<q.left-1||r.right>q.right+1||r.height<35}).map(b=>b.className||b.textContent));
  assert.deepEqual(out,[],key);await snap(p,'chat-'+key)
 }
 // The lobby is one tap away and holds its own words, also for what is being typed.
 await an.fill('#gameChat input','đang gõ');await press(an,'#gameChat button[data-channel=lobby]');
 assert.deepEqual((await heard(an)).map(s=>s.includes('Chào cả sảnh')),[true]);assert.equal(await an.inputValue('#gameChat input'),'');await snap(an,'chat-lobby');
 await press(an,'#gameChat button[data-channel=nest]');assert.equal(await an.inputValue('#gameChat input'),'đang gõ');
 // Outside, the chat is the lobby's again.
 await press(an,'.gcClose');await press(an,'[data-do=back]');await press(an,'.plazaToggle');
 assert.equal(await an.innerText('.plazaPanelHead b'),'Chat sảnh');assert.equal(await an.locator('.plazaFeed .pMsg').count(),1)
});

for(const [width,height] of [[390,844],[844,390]])test('Fingers move, zoom and turn the home, and a stick walks behind the player on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{nest:stateOf(1)}),yaw=()=>p.evaluate(()=>document.querySelector('.nsView').yawOf()),x=width*.55,y=height*.45;
 await indoors(p);
 // One finger: the land goes along with it and nothing turns.
 const y0=await yaw(),a=await at(p,0,0,0);await fingers(p,[[x,y]],(k,u)=>[x-60*u,y+30*u]);const b=await at(p,0,0,0);assert.equal(await yaw(),y0);assert.ok(b[0]<a[0]-35&&b[1]>a[1]+12,a+' '+b);
 // Two fingers apart: the home gets larger around them, and still nothing turns.
 const wide=async()=>{const [l,r]=[await at(p,-2,0,0),await at(p,2,0,0)];return Math.hypot(l[0]-r[0],l[1]-r[1])},small=await wide();
 await fingers(p,[[x-35,y],[x+35,y]],(k,u)=>[x+(k?1:-1)*(35+35*u),y]);const large=await wide();assert.ok(large>small*1.4,small+' '+large);assert.equal(await yaw(),y0);
 // Twisted, the home turns with them. Side by side, they swing the view.
 await fingers(p,[[x-60,y],[x+60,y]],(k,u)=>[x+(k?1:-1)*60*Math.cos(u*.8),y+(k?1:-1)*60*Math.sin(u*.8)]);const y1=await yaw();assert.ok(y1-y0>.4&&y1-y0<.85,'twist '+(y1-y0));
 await fingers(p,[[x-30,y],[x+30,y]],(k,u)=>[x+(k?30:-30)-90*u,y]);assert.ok(await yaw()-y1>.3);assert.deepEqual(await faults(p),[]);
 // Behind the player: a swipe cannot rotate the view.
 await press(p,'.nsSide [data-do=cam]');await still(p);await p.waitForTimeout(700);assert.deepEqual(await faults(p),[]);await snap(p,'behind-'+width);
 const s=await p.locator('.nsStick').boundingBox(),sx=s.x+s.width/2,sy=s.y+s.height/2,y2=await yaw();await fingers(p,[[x,y]],(k,u)=>[x-80*u,y]);assert.equal(await yaw(),y2);
 const here=await at(p,0,0,0);await p.mouse.move(sx,sy);await p.mouse.down();await p.mouse.move(sx,sy+44);await p.waitForTimeout(1300);await p.mouse.up();const there=await at(p,0,0,0);assert.ok(Math.hypot(here[0]-there[0],here[1]-there[1])>40,'walked '+here+' '+there);
 // The stick belongs to this camera on foot alone.
 await press(p,'[data-mode=deco]');await p.locator('.nsStick').waitFor({state:'detached'});await press(p,'[data-mode=walk]');await p.locator('.nsStick').waitFor();await press(p,'.nsSide [data-do=cam]');await p.locator('.nsStick').waitFor();await press(p,'.nsSide [data-do=cam]');await p.locator('.nsStick').waitFor({state:'detached'});assert.deepEqual(await faults(p),[])
});

test('One press on the way back ends a tool, one more leaves the home, with the best picture and the galaxy beasts too',async t=>{
 const p=await open(t,{width:1272,height:605},{graphics:'detail',nest:stateOf(0)}),back=p.locator('.nsHead [data-do=back]'),mode=()=>p.getAttribute('.nest','data-mode'),enter=async()=>{await p.locator('#nest').click();await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});await p.locator('.nsDock button').first().waitFor()};
 const leave=async press=>{assert.equal(await mode(),'walk');await press();await p.waitForSelector('#nest',{state:'visible',timeout:4000});await enter()},end=async press=>{await press();await p.waitForFunction(()=>document.querySelector('.nest').dataset.mode==='walk',null,{timeout:4000});assert.ok(await p.locator('#nest').isHidden())};
 await leave(()=>back.click());await leave(()=>p.goBack());await leave(()=>p.keyboard.press('Escape'));
 for(const to of ['deco','build','paint']){await press(p,'.nsDock [data-mode='+to+']');await end(()=>back.click())}
 await press(p,'.nsDock [data-mode=paint]');await end(()=>p.goBack());
 // A house that is only on show elsewhere stands where it was.
 const plan=(await saved(p)).nest.plan;await press(p,'[data-do=extras]');await press(p,'.nsSheet [data-do=move]');await press(p,'[data-do=moveTo]');await end(()=>back.click());assert.deepEqual((await saved(p)).nest.plan,plan);
 // A new piece in hand goes back to the shop, one that was bought stays.
 const pickBed=async()=>{await press(p,'.nsDock [data-mode=deco]');await press(p,'[data-tab=ngu]');await press(p,'[data-item=bed2]')};
 await pickBed();await end(()=>back.click());assert.deepEqual((await saved(p)).nest.plan,plan);
 await pickBed();await press(p,'[data-do=buy]');await end(()=>back.click());assert.notDeepEqual((await saved(p)).nest.plan,plan);
 // The numbers beside the button may change while the mouse is down on it.
 const r=await back.boundingBox();await p.mouse.move(r.x+20,r.y+20);await p.mouse.down();const same=await back.elementHandle();
 await p.evaluate(()=>{const h=document.querySelector('.nsHead');h.said=''});await p.evaluate(()=>document.querySelector('.nsDock [data-mode=deco]').click());
 assert.ok(await same.evaluate(e=>e.isConnected));await p.mouse.up();await p.waitForFunction(()=>document.querySelector('.nest').dataset.mode==='walk',null,{timeout:4000})
});

test('A loading picture covers the way in from the first moment',async t=>{
 const p=await open(t,{width:390,height:844},{nest:stateOf(0)});await press(p,'[data-do=back]');await p.waitForSelector('#nest',{state:'visible'});await still(p);
 await p.evaluate(()=>{const seen=window.doorSeen=[],t0=performance.now();document.querySelector('#nest').click();seen.push(!!document.querySelector('.nestDoor'));const watch=()=>{const d=document.querySelector('.nestDoor');seen.push([Math.round(performance.now()-t0),d?.innerText||'',!!document.querySelector('.nsDock button')]);if(d||seen.length<4)requestAnimationFrame(watch)};requestAnimationFrame(watch)});
 await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});const seen=await p.evaluate(()=>window.doorSeen);assert.equal(seen[0],true);assert.match(seen[1][1],/Tổ Ấm/);assert.ok(seen.at(-1)[2]);await p.waitForSelector('.nsDock button');assert.deepEqual(await faults(p),[])
});

test('A bridge joins the home of a friend: walk over, look around and walk back',async t=>{
 const nest=(i,level)=>({level,plan:packs[i].plan,hour:'toi',sky:'nang',season:'xuan',score:900}),friends={a:{name:'Bé Sóc',nest:nest(1,6)}};
 const p=await open(t,{width:390,height:844},{nest:stateOf(0)},page=>besideFriends(page,friends));
 await p.mouse.move(195,400);for(let i=0;i<12;i++)await p.mouse.wheel(0,260);await still(p);
 await p.touchscreen.tap(...await at(p,7,0,5));
 const near=p.locator('.nsNear');await near.filter({hasText:'Sang nhà bạn'}).waitFor({timeout:15000});assert.match(await near.innerText(),/Sang nhà bạn\s+Nhà Bé Sóc/);const above=await p.locator('.nest').getAttribute('data-sky');await snap(p,'bridge');assert.deepEqual(await faults(p),[]);
 await near.tap();await p.locator('.nsHome',{hasText:'Nhà Bé Sóc'}).waitFor({timeout:20000});
 // The sky is the same on both sides. A guest has no tools, and the way back is at hand.
 const sky=()=>p.locator('.nest').getAttribute('data-sky');assert.equal(await sky(),above);assert.ok(await p.locator('.nsDock').isHidden());
 await near.filter({hasText:'Về nhà mình'}).waitFor();await still(p);await snap(p,'bridge-far');assert.deepEqual(await faults(p),[]);
 await near.tap();await p.locator('.nsDock button').first().waitFor({timeout:20000});
 assert.deepEqual((await saved(p)).nest.plan,stateOf(0).plan)
});
for(const [width,height] of [[390,844],[844,390]])test('A visitor can see distant upper rooms from the gate and across the bridge at '+width,async t=>{
 const home=emptyHome();layRoom(home,0,{x1:-7,z1:-7,x2:7,z2:5});home.floors[0].walls.get(edge(0,5,0)).o=1;
 for(const f of [1,2])layRoom(home,f,{x1:-7,z1:-7,x2:-2,z2:-2});
 addItem(home,'bed1',{f:1,x:-5,z:-5});addItem(home,'table2',{f:2,x:-5,z:-5});
 const friends={a:{name:'Bé Sóc',nest:{level:6,plan:encode(home),locked:'none',score:1200}}};
 const p=await open(t,{width,height},{nest:stateOf(0)},page=>besideFriends(page,friends));
 const floor=p.locator('.nsSide [data-do=floor]'),roof=p.locator('[data-do=out]');
 // One button shows the same floor of the whole street, also from a home with one floor.
 await floor.waitFor();assert.equal(await floor.innerText(),'T1');assert.equal(await p.locator('[data-do=nearFloors]').count(),0);
 await press(p,'[data-do=out]');
 for(const n of [2,3]){
  await press(p,'.nsSide [data-do=floor]');assert.equal(await floor.innerText(),'T'+n);assert.equal(await p.getAttribute('.nest','data-mode'),'walk');
  assert.match(await p.innerText('#toast'),new RegExp('Nhà mình chưa có tầng '+n));assert.equal(await roof.getAttribute('aria-pressed'),'false');
  await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'street-floor-'+n+'-'+width)
 }
 assert.ok(await p.locator('.nsDock').isVisible());
 await press(p,'.nsSide [data-do=floor]');assert.equal(await floor.innerText(),'T1');
 await press(p,'.nsSide [data-do=floor]');await press(p,'[data-do=locate]');assert.equal(await floor.innerText(),'T1');await still(p);
 await press(p,'.nsBack [data-do=visit]');await press(p,'[data-friend=a]');
 await p.locator('.nsHome',{hasText:'Nhà Bé Sóc'}).waitFor({timeout:20000});await p.waitForSelector('.nestDoor',{state:'detached'});
 await press(p,'[data-do=out]');await press(p,'[data-do=walls]');assert.equal(await roof.getAttribute('aria-pressed'),'false');
 await press(p,'[data-do=out]');assert.equal(await roof.getAttribute('aria-pressed'),'true');
 for(const n of [2,3,1]){
  await press(p,'.nsSide [data-do=floor]');await still(p);
  assert.equal(await floor.innerText(),'T'+n);
  assert.equal(await roof.getAttribute('aria-pressed'),'false');
  if(n>1){
   const [x,y]=await at(p,-4.5,(n-1)*storey,-4.5);
   assert.ok(x>0&&x<width&&y>0&&y<height);
   await snap(p,'guest-floor-'+n+'-'+width)
  }
 }
 assert.deepEqual(await faults(p),[]);assert.deepEqual((await saved(p)).nest.plan,stateOf(0).plan)
});
for(const [width,height] of [[390,844],[844,390],[320,568]])test('The list of friends says who is online and leads to a home and back on a screen of '+width+' by '+height,async t=>{
 const nest=(i,level)=>({level,plan:packs[i].plan,hour:'toi',sky:'nang',season:'xuan',score:900}),now=Date.now();
 const friends={a:{name:'Bé Sóc',nest:nest(1,6),seen:now-7200000},b:{name:'Gấu Con Tinh Nghịch',hero:1},c:{name:'Anh Hai',hero:1,nest:nest(0,3),online:true}};
 for(let i=0;i<7;i++)friends['d'+i]={name:'Bạn '+i,nest:nest(0,1),hero:i%2,seen:now-(i+1)*86400000};
 const p=await open(t,{width,height},{nest:stateOf(0)},page=>besideFriends(page,friends)),rows=p.locator('.nsFriends li');
 assert.deepEqual(await faults(p),[]);await snap(p,'friends-button-'+width);
 // One button puts out every lamp of one's own home, and lights them again.
 const lamps=async()=>(await saved(p)).nest.plan.i.filter(r=>items[r[0]].lamp).map(r=>r[8]);assert.ok((await lamps()).length>1);
 await press(p,'[aria-label="Tắt đèn cả nhà"]');assert.ok((await lamps()).every(v=>v===1));await p.waitForTimeout(400);await snap(p,'dark-'+width);await press(p,'[aria-label="Bật đèn cả nhà"]');assert.ok((await lamps()).every(v=>v===0));
 await press(p,'.nsBack [data-do=visit]');await rows.first().waitFor();
 assert.equal(await rows.count(),10);assert.match(await rows.first().innerText(),/Anh Hai\s+Đang online · Nhà cấp 3\s+Thăm nhà\s+Mời kế bên/);assert.match(await rows.last().innerText(),/Gấu Con Tinh Nghịch\s+Đang vắng · Chưa xây nhà$/);
 assert.equal(await rows.last().locator('button').count(),0);assert.match(await p.locator('.nsFriends').innerText(),/Vắng 2 giờ · Nhà cấp 6/);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'friends-'+width);
 await p.locator('.nsFind input').fill('Sóc');await p.waitForFunction(()=>document.querySelectorAll('.nsFriends li').length===1);await press(p,'[data-friend=a]');
 await p.locator('.nsHome',{hasText:'Nhà Bé Sóc'}).waitFor({timeout:30000});await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});assert.deepEqual(await faults(p),[]);
 await still(p);await atGate(p,6);await snap(p,'gate-friend-'+width);
 // Their lamps are theirs, and a home of level 6 with one floor offers no floor to build.
 assert.equal(await p.locator('[data-do=lights],[data-do=floor]').count(),0);
 // From the home of one friend straight to the next, or back.
 await press(p,'.nsBack [data-do=visit]');await rows.first().waitFor();assert.match(await rows.filter({hasText:'Bé Sóc'}).innerText(),/Đang ở đây/);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'friends-away-'+width);
 await press(p,'.nsSheet [data-do=leaveJob]');await p.locator('.nsDock button').first().waitFor();assert.deepEqual((await saved(p)).nest.plan,stateOf(0).plan);await p.waitForFunction(()=>!document.querySelector('.nsWarp,.nsFlash'));await p.waitForTimeout(1800);await atGate(p,stateOf(0).level)
});
for(const [width,height] of [[390,844],[844,390],[320,568]])test('The owner chooses who uses the things, and a guest who may not only looks at '+width,async t=>{
 const home=decode(packs[0].plan,{level:6});
 const nest=locked=>({level:6,plan:encode(home),score:900,locked}),friends={a:{name:'Bé Sóc',nest:nest('friends')},b:{name:'Anh Hai',nest:nest('')}};
 const p=await open(t,{width,height},{nest:stateOf(0),friends:['a'.repeat(10)]},page=>besideFriends(page,friends)),toast=p.locator('#toast'),share=async()=>(await saved(p)).nest.share;
 await press(p,'[data-do=extras]');await press(p,'[data-do=shares]');await still(p);
 assert.equal(await p.locator('.nsShares [aria-pressed=true]').getAttribute('data-share'),'friends');assert.match(await p.locator('.nsShares').innerText(),/Hiện có 1 người/);
 assert.deepEqual(await faults(p),[]);await snap(p,'share-'+width);
 await press(p,'[data-share=none]');assert.equal(await share(),'none');assert.match(await toast.innerText(),/Chỉ mình bạn/);
 const call=async(id,name)=>{await press(p,'.nsBack [data-do=visit]');await press(p,'[data-friend='+id+']');await p.locator('.nsHome',{hasText:name}).waitFor({timeout:30000});await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});await still(p)};
 // From the gate the whole land is one tap away, and the chair with it.
 const chair=async()=>{if(await p.locator('[data-do=locate]').getAttribute('aria-label')==='Xem toàn khu đất')await press(p,'[data-do=locate]');await still(p);await p.touchscreen.tap(...await at(p,.05,.5,-.9))};
 await call('a','Nhà Bé Sóc');assert.match(await toast.innerText(),/chỉ cho bạn bè dùng đồ/);assert.match(await p.locator('.nsHome').innerText(),/Chỉ xem/);assert.deepEqual(await faults(p),[]);await snap(p,'locked-'+width);
 await chair();await p.waitForTimeout(2500);assert.equal(await p.locator('.nest.resting').count(),0);
 await call('b','Nhà Anh Hai');assert.doesNotMatch(await p.locator('.nsHome').innerText(),/Chỉ xem/);
 await chair();await p.waitForSelector('.nest.resting',{timeout:15000});assert.deepEqual(await faults(p),[]);assert.equal(await share(),'none')
});
for(const [width,height] of [[390,844],[844,390]])test('Things of the season are found in the yard and grow a corner on a screen of '+width+' by '+height,async t=>{
 const day=gameDate(),nest=stateOf(1),p=await open(t,{width,height},{nest:{...nest,day,finds:{day:'',got:0,xuan:4,ha:4,thu:4,dong:4}}});
 const chip=p.locator('.nsVisitor'),before=await saved(p);await chip.waitFor();assert.match(await chip.innerText(),/Hôm nay 0\/5/);assert.deepEqual(await faults(p),[]);await snap(p,'finds-'+width);
 // The chip walks there, and the first one makes the corner grow.
 await chip.tap();await p.waitForFunction(()=>/1\/5/.test(document.querySelector('.nsVisitor').innerText),null,{timeout:25000});
 const s=await saved(p),f=s.nest.finds;assert.equal(f.day,day);assert.equal(f.xuan+f.ha+f.thu+f.dong,17);assert.equal(s.xp-before.xp,4);assert.equal(s.coins-before.coins,32);assert.match(await p.locator('#toast').innerText(),/lớn thêm/);
 await press(p,'[data-do=extras]');await p.locator('.nsSeasons li').nth(3).scrollIntoViewIfNeeded();assert.equal(await p.locator('.nsSeasons li').count(),4);assert.equal(await p.locator('.nsSeasons .nsDots .on').count(),1);assert.deepEqual(await faults(p),[]);await snap(p,'corner-'+width)
});
test('The lessons lead an old home too, go on where they were left and come once',async t=>{
 const p=await open(t,{width:844,height:390},{nest:stateOf(0),learning:true});await coach(p).waitFor();
 // Nothing else can be touched, and nothing is spent, before its turn has come.
 await p.locator('.nsDock [data-mode=jobs]').tap({force:true});await p.locator('.nsHome').tap({force:true});assert.ok(await p.locator('.nsVeil').isHidden());assert.equal(await titleOf(p),chapters.home[0].title);
 const first=await learn(p,'old','Chọn một món');assert.equal(first.length,6);
 // With the shop open the way back only pauses the lessons. The next one leaves.
 await press(p,'[data-do=back]');assert.equal(await titleOf(p),'');assert.equal(await p.getAttribute('.nest','data-mode'),'walk');assert.match(await p.locator('#toast').innerText(),/tạm dừng/);await press(p,'[data-do=back]');await p.locator('#nest').tap();await coach(p).waitFor();assert.equal(await titleOf(p),'Chọn một món');
 // Closing the game keeps the place, too. With a piece in hand it goes back to choosing one.
 const again=async()=>{await p.reload();await p.waitForSelector('#islandLoad',{state:'detached'});await p.locator('#nest').tap();await coach(p).waitFor();await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});return titleOf(p)};
 assert.equal(await again(),'Chọn một món');await learn(p,'old1','Xoay rồi mua');assert.equal(await again(),'Chọn một món');assert.equal((await saved(p)).coins,4000);
 const rest=await learn(p,'old2'),s=await saved(p);assert.deepEqual([...first,...rest],chapters.home.map(q=>q.title));
 assert.equal(s.coins,4000);assert.deepEqual(s.nest.guide,['home']);
 await p.reload();await p.waitForSelector('#islandLoad',{state:'detached'});await p.locator('#nest').tap();await p.waitForSelector('.nsDock button');await still(p);assert.equal(await titleOf(p),'');
 // They can be seen again, and left at once.
 await press(p,'[data-do=extras]');await press(p,'[data-do=help]');await snap(p,'help');assert.deepEqual(await faults(p),[]);await press(p,'.nsSheet footer [data-do=replay]');assert.equal(await titleOf(p),chapters.home[0].title);
 await press(p,'[data-do=back]');assert.equal(await titleOf(p),'');assert.ok(await p.locator('.nsDock').isVisible());
 // Or one part alone.
 await press(p,'[data-do=extras]');await press(p,'[data-do=help]');await press(p,'[data-part=yard]');
 assert.deepEqual(await learn(p,'part'),chapters.home.filter(q=>q.of==='yard').map(q=>q.title));assert.ok(await p.locator('.nsDock').isVisible())
});
for(const [width,height] of [[320,568],[667,375]])test('The first guest shows how an order is done on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{nest:{...stateOf(0),guide:['home']},learning:true});
 await press(p,'[data-mode=jobs]');await press(p,'[data-job="0"]');
 assert.deepEqual(await learn(p,'job-'+width),chapters.job.map(q=>q.title));
 assert.deepEqual((await saved(p)).nest.guide,['home','job']);
 // The room is the player's now, with the first piece already in it.
 assert.match(await p.locator('.nsNeeds').innerText(),/Cần 2 món/);await press(p,'[data-do=lack]');assert.ok(await p.locator('.nsDrawer [data-item]').count())
});

for(const [width,height] of [[390,844],[844,390]])test('Tele previews, buys once and lands beside a friend visiting another home at '+width,async t=>{
 const nest={level:1,plan:packs[0].plan,score:900};
 const friends={a:{name:'Bé Sóc',nest,online:true,spot:{at:'b',f:0,x:2,z:4}},b:{name:'Chủ nhà',nest,online:true}};
 const p=await open(t,{width,height},{nest:stateOf(0)},page=>besideFriends(page,friends));
 await press(p,'.nsBack [data-do=visit]');await p.waitForSelector('[data-tele=a]');
 await still(p);assert.equal(await p.locator('[data-tele]').count(),1);assert.deepEqual(await faults(p),[]);
 await press(p,'[data-do=portals]');await press(p,'[data-portal=nova]');
 const equip=p.locator('[data-do=equipPortal]');
 assert.ok(await equip.isDisabled());await still(p);await snap(p,'tele-shop-'+width);assert.deepEqual(await faults(p),[]);
 for(const key of ['lotus','prism','lotus']){
  await press(p,'[data-portal='+key+']');
  assert.ok(await equip.isEnabled());await press(p,'[data-do=equipPortal]');assert.ok(await equip.isDisabled())
 }
 const save=await saved(p);
 assert.equal(save.coins,4000-portals.lotus.price);assert.equal(save.gems,30-portals.prism.gems);
 assert.deepEqual(save.nest.portals,['lotus','prism']);assert.equal(save.nest.portal,'lotus');
 // Drawn up at home, through the light, and down beside the friend.
 const through=async()=>{await p.waitForSelector('.nsWarp',{timeout:20000});assert.equal(await p.locator('.nestDoor').count(),0);await p.waitForSelector('.nsWarp',{state:'detached',timeout:20000})};
 await press(p,'.nsSheet [data-do=shut]');await press(p,'.nsBack [data-do=visit]');await press(p,'[data-tele=a]');
 await p.waitForSelector('.nsFlash');await through();
 assert.match(await p.locator('.nsHome').innerText(),/Nhà Chủ nhà/);
 await snap(p,'tele-arrive-'+width);await p.waitForSelector('.nsFlash',{state:'detached'});assert.deepEqual(await faults(p),[]);
 await press(p,'.nsBack [data-do=visit]');await press(p,'[data-tele=a]');await through();
 await p.waitForSelector('.nsFlash',{state:'detached'});
 // The way back plays the effect twice, here and at one's own door, and a second press waits.
 await press(p,'.nsHead [data-do=back]');await p.waitForSelector('.nest.homing .nsFlash');assert.match(await p.locator('.nsHome').innerText(),/Nhà Chủ nhà/);
 await p.evaluate(()=>document.querySelector('.nsHead [data-do=back]').click());
 // Light instead of a loading screen, and the player falls out of it.
 await p.waitForSelector('.nsWarp',{timeout:9000});assert.equal(await p.locator('.nestDoor').count(),0);await p.waitForSelector('.nest:not(.homing) .nsFlash',{timeout:20000});
 assert.equal(await p.locator('.nsFlash').count(),1);assert.ok(await p.locator('.nsDock button').first().isVisible());assert.doesNotMatch(await p.locator('.nsHome').innerText(),/Chủ nhà/);
 await snap(p,'tele-home-'+width);await p.waitForSelector('.nsWarp',{state:'detached'});await p.waitForSelector('.nsFlash',{state:'detached'});assert.deepEqual(await faults(p),[]);
 assert.deepEqual((await saved(p)).nest.plan,stateOf(0).plan)
});

for(const [width,height,key] of [[320,568,'phoenix'],[390,844,'dragons'],[844,390,'astral'],[1272,605,'foxfire'],[390,844,'swords'],[1272,605,'chronos']])test('A masterpiece of Tele is bought with gems and is gone when it has played: '+key+' at '+width,async t=>{
 const nest={level:1,plan:packs[0].plan,score:900},friends={a:{name:'Bé Sóc',nest,online:true,spot:{at:'b',f:0,x:2,z:4}},b:{name:'Chủ nhà',nest,online:true}};
 const p=await open(t,{width,height},{nest:stateOf(0),gems:portals[key].gems+5},page=>besideFriends(page,friends));
 await press(p,'.nsBack [data-do=visit]');await press(p,'[data-do=portals]');assert.deepEqual(await p.locator('.nsChoices .eggName').evaluateAll(l=>l.map(e=>+e.dataset.grade)),Object.values(portals).map(q=>q.rank).sort());
 await press(p,'[data-portal='+key+']');await p.waitForTimeout(1900);await snap(p,'grand-shop-'+key);assert.deepEqual(await faults(p),[]);
 await press(p,'[data-do=equipPortal]');const s=await saved(p);assert.equal(s.gems,5);assert.equal(s.nest.portal,key);
 await press(p,'.nsSheet [data-do=shut]');await press(p,'.nsBack [data-do=visit]');await press(p,'[data-tele=a]');
 await p.waitForSelector('.nsWarp',{timeout:20000});await p.waitForSelector('.nsWarp',{state:'detached'});await p.waitForSelector('.nsFlash.grand');await p.waitForTimeout(1500);await snap(p,'grand-'+key);
 await p.waitForSelector('.nsFlash',{state:'detached',timeout:9000});await p.waitForTimeout(300);assert.deepEqual(await faults(p),[])
});

for(const [width,height,id] of [[390,844,'coralgt'],[844,390,'auroragt']])test('Driving over two half bridges and back without copying a vehicle at '+width,async t=>{
 const friends={a:{name:'Bé Sóc',nest:{level:1,plan:packs[1].plan,score:900,bridge:'cloud'}}};
 const nest={start:0,day:'x',level:6,own:{...stateOf(0).own,[id]:1},plan:withItem(id,6,7)};
 const p=await open(t,{width,height},{nest},page=>besideFriends(page,friends));
 await press(p,'[data-do=extras]');await press(p,'[data-do=bridges]');await still(p);
 assert.deepEqual(await faults(p),[]);await snap(p,'bridges-'+width);await press(p,'[data-bridge=rainbow]');
 assert.equal((await saved(p)).nest.bridge,'rainbow');
 await p.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await p.mouse.wheel(0,150);
 await still(p);if(width>height){await drag(p,[435,261],[435,140]);await still(p)}await snap(p,'parked-'+width);await p.touchscreen.tap(...await at(p,6,.5,7));
 const off=p.locator('[data-out=off]'),near=p.locator('.nsNear');
 await off.waitFor({timeout:18000});await still(p);await snap(p,'wheels-'+width);
 if(id==='coralgt'){
  // Boarding brings the camera close. Keep the approach to the bridge on screen.
  for(let i=0;i<9;i++)await p.mouse.wheel(0,150);
  await still(p);
  const [x,y]=await at(p,10,0,7.8);
  assert.ok(x>0&&x<width&&y>0&&y<height,'Bridge approach outside the screen at '+x+','+y);
  await p.touchscreen.tap(x,y)
 }
 await near.filter({hasText:'Nhà Bé Sóc'}).waitFor({timeout:12000});
 await near.tap();await p.waitForTimeout(980);await snap(p,'on-bridge-'+width);
 await p.locator('.nsHome',{hasText:'Nhà Bé Sóc'}).waitFor({timeout:18000});assert.ok(await off.isVisible());
 await near.filter({hasText:'Về nhà mình'}).waitFor();await still(p);await snap(p,'wheels-away-'+width);assert.deepEqual(await faults(p),[]);
 await near.tap();await p.locator('.nsDock button').first().waitFor({timeout:18000});
 await off.tap();await off.waitFor({state:'detached',timeout:12000});
 const s=await saved(p);assert.equal(s.nest.plan.i.filter(r=>r[0]===id).length,1);assert.equal(s.nest.own[id],1);assert.deepEqual(await faults(p),[])
});

for(const [width,height,id] of [[390,844,'coralgt'],[844,390,'auroragt']])test('The vehicle of a friend stays in their home when the player crosses the bridge at '+width,async t=>{
 const friends={a:{name:'Bé Sóc',nest:{level:6,plan:withItem(id,-6,7),score:900}}},before=stateOf(0).plan;
 const p=await open(t,{width,height},{nest:stateOf(0)},page=>besideFriends(page,friends)),off=p.locator('[data-out=off]'),near=p.locator('.nsNear');
 await press(p,'.nsBack [data-do=visit]');await press(p,'[data-friend=a]');await p.locator('.nsHome',{hasText:'Nhà Bé Sóc'}).waitFor({timeout:30000});await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 await p.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await p.mouse.wheel(0,150);
 await still(p);if(width>height){await drag(p,[435,261],[435,140]);await still(p)}
 await p.touchscreen.tap(...await at(p,-6,.5,7));await off.waitFor({timeout:18000});await still(p);
 if(id==='coralgt'){for(let i=0;i<9;i++)await p.mouse.wheel(0,150);await still(p);await p.touchscreen.tap(...await at(p,-8,0,7.8))}
 await near.filter({hasText:'Xe ở lại đây'}).waitFor({timeout:12000});await still(p);await snap(p,'borrowed-'+width);assert.deepEqual(await faults(p),[]);
 await near.tap();assert.match(await p.locator('#toast').innerText(),/chỉ dùng tại đây/);
 await off.waitFor({state:'detached',timeout:12000});await snap(p,'given-back-'+width);
 await p.locator('.nsDock button').first().waitFor({timeout:25000});await still(p);await snap(p,'home-on-foot-'+width);
 assert.equal(await off.count(),0);assert.deepEqual((await saved(p)).nest.plan,before);assert.deepEqual(await faults(p),[])
});

for(const [width,height] of [[1272,605],[568,320]])test('A vehicle stays where the owner leaves it, and after a guest it is back in its place at '+width,async t=>{
 const drive=async(p,id,x,z)=>{
  await p.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await p.mouse.wheel(0,90);
  await still(p);await unhint(p);await p.touchscreen.tap(...await at(p,x,.5,z));const off=p.locator('[data-out=off]');await off.waitFor({timeout:18000});await still(p);
  const s=await p.locator('.nsStick').boundingBox(),X=s.x+s.width/2,Y=s.y+s.height/2;await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+44,Y);await p.waitForTimeout(1500);await p.mouse.up();
  await off.tap();await off.waitFor({state:'detached'})
 };
 const mine=await open(t,{width,height},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,scooter:1},plan:withItem('scooter',-2,6)}}),row=async()=>(await saved(mine)).nest.plan.i.find(r=>r[0]==='scooter'),was=await row();
 await drive(mine,'scooter',-2,6);await mine.locator('.nsWhere').waitFor();await still(mine);assert.deepEqual(await faults(mine),[]);await snap(mine,'where-'+width);
 // The stick of the view from behind leaves the two answers their room.
 await press(mine,'[data-do=cam]');await still(mine);assert.ok(await mine.locator('.nsWhere').isVisible());assert.deepEqual(await faults(mine),[]);await snap(mine,'where-behind-'+width);
 await mine.locator('[data-out=stay]').tap();await mine.locator('.nsWhere').waitFor({state:'detached'});assert.notDeepEqual(await row(),was);await mine.close();
 const friends={a:{name:'Bé Sóc',nest:{level:6,plan:withItem('scooter',-2,6),score:900}}},p=await open(t,{width,height},{nest:stateOf(0)},page=>besideFriends(page,friends));
 await press(p,'.nsBack [data-do=visit]');await press(p,'[data-friend=a]');await p.locator('.nsHome',{hasText:'Nhà Bé Sóc'}).waitFor({timeout:30000});await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 await drive(p,'scooter',-2,6);assert.match(await p.locator('#toast').innerText(),/đã về chỗ cũ/);assert.equal(await p.locator('.nsWhere').count(),0);await still(p);await snap(p,'guest-returned-'+width);
 // It stands in its old place again, where a tap finds it.
 await p.touchscreen.tap(...await at(p,-2,.5,6));await p.locator('[data-out=off]').waitFor({timeout:18000});assert.deepEqual(await faults(p),[])
});

test('A stored legacy chair keeps its finish, then the owner can change just its colour',async t=>{
 const h=decode(packs[0].plan,{level:6});
 addItem(h,'armchair',{x:-2,z:6,r:0,c:5,s:135,t:12});
 const p=await open(t,{width:390,height:844},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,armchair:1},plan:encode(h)}});
 const chair=async()=>(await saved(p)).nest.plan.i.find(row=>row[0]==='armchair');
 await press(p,'[data-mode=deco]');await p.mouse.move(195,414);
 for(let i=0;i<14;i++)await p.mouse.wheel(0,90);
 await still(p);await p.touchscreen.tap(...await at(p,-2,.5,6));await press(p,'[data-tool=store]');
 assert.equal(await chair(),undefined);
 await press(p,'[data-tab=kho]');await press(p,'[data-item=armchair]');
 assert.deepEqual((await chair()).slice(6),[5,135,0,12]);
 await press(p,'[data-tool=more]');await press(p,'[data-tool=finish]');await still(p);await snap(p,'finish');
 await press(p,'[data-tool=finish3]');await press(p,'[data-tool=done]');
 assert.deepEqual((await chair()).slice(6),[3,135,0,12])
});

test('Everything that stands on a table and every cupboard can be used in the real yard',async t=>{
 // One screen for all of them: the scene has to hand the home over to whoever plays in it.
 for(const [id,seat] of [['bear',null],['laptop','chair'],['dresser',null],['basin',null]]){
  const h={...decode(packs[0].plan,{level:6}),items:[]},small=items[id].kind==='t';
  if(small)addItem(h,'table2',{x:-1.5,z:-1.8,r:0});if(seat)addItem(h,seat,{x:-1.5,z:-2.55,r:0});
  addItem(h,id,{x:-1.5,z:-1.8,y:small?tableTop:0,r:0});
  const p=await open(t,{width:640,height:400},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,[id]:1,table2:1,chair:2},plan:encode(h)}});
  await indoors(p);const [x,y]=await at(p,-1.5,small?tableTop+.1:.5,-1.8);await p.touchscreen.tap(x,y);
  const off=p.locator('[data-out=off]');await off.waitFor();await p.waitForTimeout(1500);await snap(p,'use-'+id);await off.tap();await off.waitFor({state:'detached'});await p.close()
 }
});

test('A bed can be lit separately without losing its primary action on a short screen',async t=>{
 const h=decode(packs[0].plan,{level:6});h.items=[];
 addItem(h,'hbed',{x:-1.5,z:-1.8});
 const p=await open(t,{width:568,height:320},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,hbed:1},plan:encode(h)}});
 const lamp=p.locator('[data-out=light]'),near=p.locator('.nsNear');
 await indoors(p);await p.touchscreen.tap(...await at(p,0,0,.2));await lamp.waitFor({timeout:15000});await still(p);assert.match(await near.innerText(),/Nằm/);
 await snap(p,'bed-light');assert.deepEqual(await faults(p),[]);
 await lamp.tap();assert.equal((await saved(p)).nest.plan.i[0][8],1);
 assert.match(await lamp.innerText(),/Bật đèn/);
 await near.tap();await p.waitForSelector('[data-out=off]');assert.ok(!await lamp.isVisible())
});

test('A television hangs on the wall, a cup stands on a chair, and each window is bought once',async t=>{
 const dear=openings.findIndex(q=>q&&!q.door&&q.price>0&&q.level===1),own={...stateOf(0).own,tv:1,tvstand:1,chair:1,mug:1,clock:1};
 // A room with a window at one end of the wall, a door at the other and a clock between.
 const h=draft(({room,open})=>{room(-4,-3,4,3,1,0,0);open(-3,-3,0,7);open(2,-3,0,1)});
 addItem(h,'tvstand',{x:0,z:-2.7});addItem(h,'tv',{x:0,z:-2.7,y:.48});addItem(h,'chair',{x:-2,z:0});addItem(h,'mug',{x:-.5,z:1.5});
 hang(addItem(h,'clock',{}),{w:h.floors[0].walls.get(edge(0,-3,0)),side:'b',at:.5,y:1.8});
 const p=await open(t,{width:390,height:844},{coins:20000,nest:{start:0,level:6,day:'x',own,plan:encode(h)}});
 const piece=async id=>(await saved(p)).nest.plan.i.find(r=>r[0]===id),holes=async()=>{const w=(await saved(p)).nest.plan.f[0].w,out={};for(let i=0;i<w.length;i+=6)if(w[i+5]&&w[i+1]===-3)out[w[i]]=w[i+5];return out};
 await indoors(p,'deco');await p.touchscreen.tap(...await at(p,-.5,.05,1.5));assert.match(await p.locator('.nsHeld').innerText(),/Cốc/);
 await still(p);await drag(p,await at(p,-.5,.05,1.5),await at(p,-2,.46,0));await still(p);const cup=await piece('mug');assert.equal(cup[4],46);assert.ok(Math.abs(cup[2]+200)<25&&Math.abs(cup[3])<25);
 await press(p,'[data-tool=done]');await still(p);await p.touchscreen.tap(...await at(p,0,.9,-2.7));assert.match(await p.locator('.nsHeld').innerText(),/Tivi[\s\S]*Treo tường/);
 await press(p,'[data-tool=hang]');await still(p);const up=await piece('tv');assert.equal(up[8],2);assert.ok(up[4]>=80);assert.match(await p.locator('.nsHeld').innerText(),/Đặt xuống/);await snap(p,'hung');assert.deepEqual(await faults(p),[]);
 await press(p,'[data-tool=hang]');await still(p);const down=await piece('tv');assert.equal(down[8],0);assert.equal(down[4],48);
 await press(p,'[data-tool=done]');
 // A door does not go over a window, nor a window through the clock.
 await press(p,'[data-mode=build]');await press(p,'[data-tab=door]');await press(p,'[data-skin=o1]');await still(p);await p.touchscreen.tap(...await at(p,-2.5,1.5,-3));await still(p);assert.deepEqual(await holes(),{'-3':7,2:1});
 await press(p,'[data-skin=o7]');await still(p);await p.touchscreen.tap(...await at(p,.5,.6,-3));await still(p);assert.deepEqual(await holes(),{'-3':7,2:1});
 // One payment is one window. The next place asks to pay again.
 await press(p,'[data-skin=o'+dear+']');await still(p);assert.match(await p.locator('.nsBuy').innerText(),/Mua một cái, gắn được một chỗ/);assert.deepEqual(await faults(p),[]);await press(p,'[data-do=buySkin]');await still(p);
 let s=await saved(p);assert.equal(s.coins,20000-openings[dear].price);assert.equal(s.nest.counts['o'+dear],1);const one=await holes();assert.equal(Object.values(one).filter(v=>v===dear).length,1);
 // Taken off, it goes back to the store and hangs elsewhere for nothing.
 const [spot]=Object.entries(one).find(([,v])=>v===dear);await press(p,'[data-skin=o0]');await still(p);await p.touchscreen.tap(...await at(p,Number(spot)+.5,1.5,-3));await still(p);
 assert.ok(!Object.values(await holes()).includes(dear));assert.match(await p.locator('[data-skin=o'+dear+']').innerText(),/Có 1/);await snap(p,'doors');s=await saved(p);assert.equal(s.coins,20000-openings[dear].price)
});

test('A finger paints until the tiles run out, then asks to pay for the rest',async t=>{
 const f=floors.findIndex(q=>q.price>0&&q.level===1&&!q.only),key='f'+f,h=draft(({room,open})=>{room(-4,-3,4,3,1,0,0);open(-3,-3,0,7);open(2,-3,0,1)});
 const p=await open(t,{width:390,height:844},{coins:5000,nest:{start:0,level:6,day:'x',skins:[key],counts:{[key]:2},plan:encode(h)}}),laid=async()=>(await saved(p)).nest.plan.f[0].t.filter((v,i)=>i%3===2&&v===f).length,go=p.locator('.nsBuy .go');
 await press(p,'[data-mode=paint]');await press(p,'[data-tab=f]');await press(p,'[data-scope=one]');assert.match(await p.locator('.nsDrawer [data-skin='+key+']').innerText(),/Còn 2 ô/);
 await press(p,'[data-skin='+key+']');await press(p,'[data-do=useSkin]');assert.equal(await laid(),1);
 // Two squares of the next four: one is in stock, the others are only on show.
 await still(p);const spots=[];for(const x of [-2.5,-1.5,-.5,.5])if(!(await saved(p)).nest.plan.f[0].t.some((v,i,l)=>i%3===0&&v===Math.floor(x)&&l[i+1]===1&&l[i+2]===f))spots.push(x);
 for(const x of spots.slice(0,3)){await p.touchscreen.tap(...await at(p,x,0,1.5));await still(p)}
 assert.equal(await laid(),2);assert.match(await go.innerText(),/Mua 2 ô/);await snap(p,'tiles');assert.deepEqual(await faults(p),[]);
 await press(p,'[data-do=buySkin]');const s=await saved(p);assert.equal(await laid(),4);assert.equal(s.nest.counts[key],4);assert.equal(s.coins,5000-2*unitOf(key));
 // A room drawn next to it has no tiles left: it gets the plain floor and says why.
 await press(p,'[data-mode=build]');await press(p,'[data-tab=tile]');await still(p);await drag(p,await at(p,-3.5,0,-1.5),await at(p,-1.5,0,-.5));await still(p);assert.equal(await laid(),4)
});

// The boxes of two parts lie over each other.
const covers=(p,a,b)=>p.evaluate(([a,b])=>{const list=q=>[...document.querySelectorAll(q)].filter(e=>e.checkVisibility()).map(e=>e.getBoundingClientRect());return list(a).some(x=>list(b).some(y=>x.left<y.right-1&&y.left<x.right-1&&x.top<y.bottom-1&&y.top<x.bottom-1))},[a,b]);
for(const [width,height] of [[568,320],[360,780],[320,568],[844,390],[1272,605]])test('Nothing lies over a button and every list has room on a screen of '+width+' by '+height,async t=>{
 const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,mrose:1},plan:withItem('mrose',-2,-2)}}),look=async name=>{assert.deepEqual(await faults(p),[],name);await snap(p,'tight-'+name+'-'+width)};
 // Inside the house the view from the eyes is offered, beside the buttons.
 await still(p);if(await p.locator('.nsEyes').isVisible())assert.equal(await covers(p,'.nsEyes','.nsSide button'),false);await snap(p,'tight-eyes-'+width);await indoors(p);await unhint(p);
 // Beside an instrument the way to the season is small, but still says how far it is.
 await p.touchscreen.tap(...await at(p,-1,0,-.2));await p.locator('.nsNear').waitFor({timeout:15000});await still(p);await look('near');
 const sit=async()=>{await p.touchscreen.tap(...await at(p,-2.4,.9,-2.3));await p.locator('.nsSongs').waitFor({timeout:8000})};await sit().catch(sit);await still(p);await look('songs');
 const seen=await p.evaluate(()=>{const b=document.querySelector('.nsSongs').getBoundingClientRect();return [...document.querySelectorAll('.nsSongList button')].filter(e=>e.getBoundingClientRect().bottom<=b.bottom+1).length});assert.ok(seen>=2,'songs in view '+seen);
 await press(p,'[data-tune=free]');await p.waitForFunction(()=>!document.querySelector('.nsTuneWait'));assert.match(await p.locator('.nsTuneTop').innerText(),/Âm giữa/);
 await press(p,'[data-tune=lower]');await press(p,'[data-tune=lower]');assert.match(await p.locator('.nsTuneTop').innerText(),/rất trầm/);assert.ok(await p.locator('[data-tune=lower]').isDisabled());await look('keys');
 await press(p,'[data-tune=list]');await p.locator('.nsSongs').waitFor();await press(p,'.nsSheet [data-do=shut]');await press(p,'[data-out=off]');
 // A saved plan gets a name of its own and can be thrown away.
 const plans=async()=>(await saved(p)).nest.saves;
 await press(p,'[data-do=extras]');await press(p,'[data-keep="0"]');await press(p,'[data-rename="0"]');await still(p);await look('name');await p.locator('.nsSaves input').fill('Nhà <b>Tết</b> của cả gia đình mình');await p.keyboard.press('Enter');
 assert.equal((await plans())[0].name,'Nhà <b>Tết</b> của cả gia đình mình');assert.match(await p.locator('.nsSaves').innerText(),/<b>Tết/);await still(p);await look('plans');
 await press(p,'[data-scrap="0"]');assert.ok((await plans())[0]);await press(p,'[data-scrap="0"]');assert.equal((await plans())[0],null);await press(p,'.nsSheet [data-do=shut]');
 // The bar of a party, and the notice that comes with it.
 await press(p,'[data-do=extras]');await press(p,'.nsPartyDoor');await still(p);await look('galas');await press(p,'[data-do=openParty]');await press(p,'.nsSheet [data-do=shut]');await p.locator('.nsParty').waitFor();await p.waitForTimeout(300);
 await snap(p,'tight-party-'+width);for(const q of ['.nsSide button','.nsBack button','.nsTalk button','.nsHead button','#toast.show'])assert.equal(await covers(p,'.nsParty',q),false,q+' under the bar');assert.match(await p.locator('.nsParty').innerText(),/1[45]:\d\d · 1/);
 await press(p,'[data-do=tray]');await still(p);await look('tray');await press(p,'[data-do=trayTurn]');await press(p,'[data-cue=call]');await still(p);await look('host');await press(p,'[data-do=tray]');
 await press(p,'[data-do=dance]');await still(p);await look('dance');assert.equal(await covers(p,'.nsParty','.nsBack button'),false);
 // The builder, a car on its shelf with two purses, and a piece in hand.
 await press(p,'[data-mode=build]');await still(p);await look('build');
 await press(p,'[data-mode=deco]');await press(p,'[data-do=shelves]');await still(p);await snap(p,'tight-shelves-'+width);await press(p,'.nsSheet [data-tab=xe]');await still(p);assert.equal(await p.locator('.nsPays button').count(),2);await look('cars');
 await press(p,'[data-coin=gem]');const cars=await p.locator('.nsCards [data-item]').evaluateAll(l=>l.map(e=>e.dataset.item));assert.ok(cars.length&&cars.every(id=>items[id].gems),'only gems on this side');
 await press(p,'.nsTabs [data-tab=khach]');await press(p,'.nsDrawer [data-item=armchair]');await still(p);await look('held')
});

for(const [from,to] of [[[320,568],[568,320]],[[390,844],[844,390]],[[568,320],[320,568]]])test('The offer of the first person stays off the buttons when the phone turns from '+from+' to '+to,async t=>{
 const p=await open(t,{width:from[0],height:from[1]},{nest:{start:0,day:'x'}});await indoors(p);await p.locator('.nsEyes').waitFor({timeout:8000});
 await p.setViewportSize({width:to[0],height:to[1]});await p.waitForTimeout(150);
 if(await p.locator('.nsEyes').isVisible()){assert.equal(await covers(p,'.nsEyes','.nsSide button'),false);assert.deepEqual(await faults(p),[]);await snap(p,'eyes-turned-'+to[0])}
 // The middle of the camera button leads where its name says.
 const r=await p.locator('[data-do=cam]').boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);assert.equal(await p.locator('[data-do=cam]').getAttribute('data-view'),'back')
});

test('The largest home, full to the last place, says to store a piece and takes a new one after that',async t=>{
 const home=decode(packs[0].plan,{level:15}),most=levels[14].room,own={...stateOf(0).own,stones:0};let n=0;
 for(let z=6;home.items.length<most;z+=.5)for(let x=-19;x<19&&home.items.length<most;x+=.5){addItem(home,'stones',{x,z,r:0});n++}
 own.stones=n+20;const p=await open(t,{width:390,height:844},{coins:9000,nest:{start:0,level:15,day:'x',own,plan:encode(home)}});
 assert.doesNotMatch(await p.locator('.nsHome').getAttribute('aria-label'),/nâng cấp/i);
 await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');await press(p,'[data-item=sofa2]');const words=await p.locator('.nsHeld').innerText();
 assert.match(words,/Nhà đã đủ 640 món\. Cất một món để đặt món mới/);assert.doesNotMatch(words,/[Nn]âng cấp/);assert.deepEqual(await faults(p),[]);await snap(p,'full-home');
 await press(p,'[data-do=clear]');assert.equal(await p.locator('.nsHeld').count(),0);assert.match(await p.locator('.nsHint').innerText(),/Cất vào kho/)
});

for(const [width,height] of [[844,390],[320,568]])test('Only Locate fits the whole house and closing the roof keeps that view at '+width,async t=>{
 const q=manors.longcung,p=await open(t,{width,height},{nest:{start:0,level:q.level,day:'x',manors:['longcung'],own:q.own,plan:q.plan}}),spot=()=>at(p,0,0,0),button=p.locator('[data-do=locate]');
 await unhint(p);await press(p,'[data-do=locate]');await still(p);const before=await spot();
 await press(p,'[data-do=out]');await still(p);
 const roof=await spot();assert.ok(Math.hypot(roof[0]-before[0],roof[1]-before[1])<2);
 await press(p,'[data-do=locate]');await still(p);await still(p);const fitted=await spot();
 const xs=q.plan.f[0].w.filter((v,i)=>i%6===0);assert.ok(xs.length);for(const [x,z] of [[-10,-8],[10,-8],[-10,8],[10,8]]){const [u,v]=await at(p,x,0,z);assert.ok(u>-width*.2&&u<width*1.2&&v>0&&v<height,'corner '+[x,z,u,v])}
 await snap(p,'roof-fit-'+width);assert.deepEqual(await faults(p),[]);assert.equal(await button.getAttribute('aria-label'),'Xem toàn khu đất');
 await press(p,'[data-do=out]');await still(p);await still(p);const after=await spot();assert.ok(Math.hypot(after[0]-fitted[0],after[1]-fitted[1])<2,'stay at '+fitted+', got '+after)
});

for(const [width,height] of [[1280,800],[844,390],[390,844]])for(const id of ['thiencung','longcung'])test('What stands on the roof of '+id+' is in the picture, below the notices and off the edge, at '+width,async t=>{
 const q=manors[id],p=await open(t,{width,height},{nest:{start:0,level:12,day:'x',manors:[id],own:q.own,plan:q.plan}});
 await press(p,'[data-do=out]');await press(p,'[data-do=locate]');await p.waitForTimeout(2500);await still(p);await still(p);
 const [x,y]=await at(p,0,id==='thiencung'?20.9:19.2,-2.5);assert.ok(y>height*.02&&x>0&&x<width,'the tip is at '+[x,y]);
 assert.equal(await p.locator('.nsEyes').isVisible(),false);await p.evaluate(()=>{const e=document.querySelector('#toast');e.textContent='Tặng 13 món mới, nằm trong Kho.';e.showPopover?.();e.classList.add('show')});
 const note=await p.locator('#toast').boundingBox();assert.ok(note.y>height*.6,'the notice is low');assert.deepEqual(await faults(p),[]);await snap(p,'tip-'+id+'-'+width)
});

test('The hearts on a card are the hearts the home wins',async t=>{
 const p=await open(t,{width:390,height:844},{coins:4000,nest:{start:1,day:'x'}});await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');
 for(const id of ['coffeer','beanbag']){
  const said=Number((await p.locator('.nsDrawer [data-item='+id+'] .nsPlus').textContent()).replace(/\D/g,''));await press(p,'.nsDrawer [data-item='+id+']');
  const tried=Number((await p.locator('.nsHeld header small').innerText()).match(/\+(\d+)/)[1]);assert.equal(said,tried,id);await press(p,'[data-tool=drop]')
 }
});

test('Three stars for a song pay once, also when it is played again',async t=>{
 const p=await open(t,{width:844,height:390},{nest:{start:0,level:6,day:'x',own:{...stateOf(0).own,mrose:1},plan:withItem('mrose',-2,-2)}},async page=>{
  // Any note that is hit is enough here.
  const pack=readFileSync('dist/github/pack-island.js','utf8');assert.match(pack,/\[50,75,92\]/);
  await page.route(/\/pack-island\.js/,r=>r.fulfill({contentType:'text/javascript',body:pack.replace('[50,75,92]','[1,1,1]')}))
 });
 await indoors(p);await p.touchscreen.tap(...await at(p,-2,.8,-2));await p.locator('.nsSongs').waitFor({timeout:15000});await press(p,'[data-way=beat]');await press(p,'[data-tune=group][data-group=le]');
 const was=await saved(p),play=async()=>{for(let i=0;i<400&&!await p.locator('.nsTuneEnd').isVisible();i++){for(const k of 'dfjk')await p.keyboard.press(k);await p.waitForTimeout(60)}await p.locator('.nsTuneEnd').waitFor({timeout:60000})};
 assert.match(await p.locator('[data-song=jingle]').innerText(),/\d0/);await press(p,'[data-song=jingle]');await p.waitForFunction(()=>!document.querySelector('.nsTuneWait'));await play();
 assert.match(await p.locator('.nsTuneEnd').innerText(),/Thưởng 3 sao lần đầu/);await snap(p,'song-pay');assert.deepEqual(await faults(p),[]);
 const now=await saved(p);assert.deepEqual(now.nest.tunes,['jingle']);assert.ok(now.coins>was.coins&&now.xp>was.xp);
 await p.waitForTimeout(700);await press(p,'[data-tune=again]');await p.waitForFunction(()=>!document.querySelector('.nsTuneWait'));await play();
 assert.doesNotMatch(await p.locator('.nsTuneEnd').innerText(),/Thưởng/);assert.equal((await saved(p)).coins,now.coins)
});

// Two pages on one street that lives here, so that one sees what the other does.
function liveStreet(){
 const list=[],nest=new NestStreet({acceptWebSocket:ws=>list.push(ws),getWebSockets:()=>list.filter(ws=>ws.readyState===1)});
 return {nest,seat:(page,who)=>page.routeWebSocket(/api\/live\/nest/,route=>{
  const ws={readyState:1,serializeAttachment(v){ws.kept=structuredClone(v)},deserializeAttachment:()=>structuredClone(ws.kept),send:text=>route.send(text),close(){ws.readyState=3;route.close()}};
  nest.ctx.acceptWebSocket(ws);nest.keep(ws,{nest:true,hero:0,look:[],pet:null,portals:[],share:'friends',friends:[],...who,at:null,by:[],p:null,it:null,seen:0,since:Date.now()});
  route.onMessage(text=>{if(text==='ping')route.send('pong');else nest.message(ws,text)});route.onClose(()=>{ws.readyState=3;nest.close(ws)})
 })}
}
// The owner drives, gets off and drives again. The friend keeps the copy of the home
// that was loaded at the door, as in the seconds before the save arrives.
for(const [width,height] of [[1272,605],[390,844]])test('A friend never finds a second copy of the vehicle that its owner drives at '+width,async t=>{
 const street=liveStreet(),an='a'.repeat(10),bo='b'.repeat(10),id='tide',plan=withItem(id,-2,6.5),shine={[id]:2},home={level:6,plan,shine,score:900};
 const join=(me,name,hero,nest,friends)=>open(t,{width,height},{name,hero,sound:false,nest},async page=>{
  await street.seat(page,{id:me,name,hero});await besideFriends(page,friends);
  await page.route(/\/pack-nest\.js/,async r=>{const u=new URL(r.request().url());if(u.searchParams.has('real'))return r.fallback();u.searchParams.set('real',1);const real=JSON.stringify(u.href);
   return r.fulfill({contentType:'text/javascript',body:`export * from ${real};import {openTable as open} from ${real};export const openTable=o=>open({...o,offline:false,session:()=>'x',visit:window.callHome});`})})
 });
 const p=await join(an,'Bé Mây',0,{start:0,level:6,day:'x',shine,own:{...stateOf(0).own,[id]:1},plan},{});
 const q=await join(bo,'Bé Sóc',1,stateOf(0),{[an]:{name:'Bé Mây',nest:home}});
 await press(q,'.nsBack [data-do=visit]');await press(q,'[data-friend="'+an+'"]');await q.locator('.nsHome',{hasText:'Nhà Bé Mây'}).waitFor({timeout:30000});await q.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 for(const page of [p,q]){await page.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await page.mouse.wheel(0,90);await still(page);await unhint(page)}
 const off=p.locator('[data-out=off]'),pose=()=>street.nest.people().find(o=>o.who.id===an).who,row=async()=>(await saved(p)).nest.plan.i.find(r=>r[0]===id);
 const drive=async(x,z)=>{
  await p.touchscreen.tap(...await at(p,x,.5,z));await off.waitFor({timeout:18000});await still(p);
  const s=await p.locator('.nsStick').boundingBox(),X=s.x+s.width/2,Y=s.y+s.height/2;await p.mouse.move(X,Y);await p.mouse.down();await p.mouse.move(X+44,Y);await p.waitForTimeout(1500);await p.mouse.up();await still(p)
 };
 // Whoever taps an empty place walks there. Nobody but the owner is ever at the wheel.
 const tries=async(x,z,what)=>{
  await q.touchscreen.tap(...await at(q,x,.5,z));await q.waitForTimeout(5000);await snap(q,'one-car-'+what+'-'+width);
  assert.equal(await q.locator('[data-out=horn]').count(),0,'a second vehicle '+what);assert.ok(!street.nest.people().some(o=>o.who.id===bo&&o.who.it?.[5]===0),'a second driver '+what);
  // Off again when it was the seat beside the owner, who can then send the vehicle back.
  const out=q.locator('[data-out=off]');if(await out.isVisible()){await out.tap();await out.waitFor({state:'detached'})}
 };
 await drive(-2,6.5);assert.equal(pose().it[6],2);await tries(-2,6.5,'first');
 await off.tap();await p.locator('[data-out=stay]').tap();await still(p);
 const [,,X,Z]=await row();assert.ok(Math.hypot(X/100+2,Z/100-6.5)>.3);
 await drive(X/100,Z/100);await tries(X/100,Z/100,'moved');
 // Sent back to its place: the friend finds it there, once.
 await off.tap();await p.locator('[data-out=return]').tap();await still(p);assert.deepEqual((await row()).slice(2,4),[X,Z]);
 await drive(...(await row()).slice(2,4).map(v=>v/100));await tries(...(await row()).slice(2,4).map(v=>v/100),'returned')
});

for(const [width,height] of [[390,844],[844,390],[320,568]])test('A party is opened, a friend comes, both dance and let off fireworks at '+width,async t=>{
 const street=liveStreet(),home={level:6,plan:packs[1].plan,score:900},asked=[];
 const join=(id,name,hero,friends)=>open(t,{width,height},{name,hero,sound:false,coins:50000,gems:900,nest:{...stateOf(1),level:6}},async page=>{
  await page.exposeFunction('askedParty',target=>{asked.push(target)});await street.seat(page,{id,name,hero});await besideFriends(page,friends);
  await page.route(/\/pack-nest\.js/,async r=>{const u=new URL(r.request().url());if(u.searchParams.has('real'))return r.fallback();u.searchParams.set('real',1);const real=JSON.stringify(u.href);
   return r.fulfill({contentType:'text/javascript',body:`export * from ${real};import {openTable as open} from ${real};export const openTable=o=>open({...o,offline:false,session:()=>'x',visit:async q=>q.garden==='party'?window.askedParty(q.target):window.callHome(q)});`})})
 });
 const an='a'.repeat(10),bo='b'.repeat(10);
 const p=await join(an,'Bé Mây',0,{[bo]:{name:'Bé Sóc',nest:home,hero:1,online:true},['c'.repeat(10)]:{name:'Gấu',nest:home}});
 const bar=page=>page.locator('.nsParty'),words=page=>page.locator('#toast').innerText();
 assert.equal(await bar(p).isVisible(),false);
 await press(p,'[data-do=extras]');await still(p);await snap(p,'party-door-'+width);await press(p,'.nsPartyDoor');await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'party-ask-'+width);
 await press(p,'[data-gala=phoenix]');await press(p,'.nsSheet [data-do=purse]');assert.match(await p.locator('.nsSheet').innerText(),/lễ hội phượng hoàng/i);await press(p,'.nsSheet [data-do=shut]');await press(p,'[data-do=extras]');await press(p,'.nsPartyDoor');
 await press(p,'[data-gala=neon]');await press(p,'[data-do=buyGala]');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1')).nest.galas?.join()==='neon');assert.equal((await saved(p)).coins,50000-galas.neon.price);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'party-bought-'+width);street.nest.changed(an,'neon');
 await press(p,'[data-do=openParty]');await p.waitForSelector('[data-do=invite]');assert.equal(await p.locator('[data-do=invite]').count(),1,'only who is online');
 await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'party-friends-'+width);
 await press(p,'[data-do=invite]');await p.waitForFunction(()=>document.querySelector('[data-do=invite]').disabled);assert.deepEqual(asked,[bo]);
 await press(p,'.nsSheet [data-do=shut]');await bar(p).waitFor();assert.match(await bar(p).innerText(),/2[45]:\d\d · 1/);await still(p);assert.deepEqual(await faults(p),[]);
 const q=await join(bo,'Bé Sóc',1,{[an]:{name:'Bé Mây',nest:{...home,locked:'none'},online:true,spot:{at:an,f:0,x:0,z:4}}});
 await q.evaluate(from=>window.dispatchEvent(new CustomEvent('nestparty',{detail:from,cancelable:true})),an);
 await q.locator('.nsHome',{hasText:'Nhà Bé Mây'}).waitFor({timeout:30000});await bar(q).waitFor({timeout:20000});
 await q.waitForSelector('.nestDoor',{state:'detached',timeout:30000});await q.waitForSelector('.nsFlash',{state:'detached',timeout:20000});
 await p.waitForFunction(()=>/2 người/.test(document.querySelector('.nsParty').textContent),null,{timeout:20000});assert.match(await bar(q).innerText(),/· 2/);
 assert.doesNotMatch(await q.locator('.nsHome').innerText(),/Chỉ xem/,'a guest may use the things');
 const poses=[];const said=street.nest.message.bind(street.nest);street.nest.message=(ws,text)=>{const d=JSON.parse(text);if(d.p?.[0]===3)poses.push(ws.kept.id);if('works' in d)poses.push('works');said(ws,text)};
 await press(q,'[data-do=dance]');await press(p,'[data-do=dance]');await press(p,'[data-do=dance]');await press(p,'[data-do=partyWorks]');
 await p.waitForTimeout(1900);await snap(p,'party-dance-'+width);await snap(q,'party-guest-'+width);assert.deepEqual([...new Set(poses)].sort(),[an,bo,'works']);
 assert.deepEqual([...await faults(p),...await faults(q)],[]);
 // Cheers reach the others, and enough of them set off the big show.
 const told=[];street.nest.message=(ws,text)=>{const d=JSON.parse(text);if('cheer' in d||'cue' in d)told.push([ws.kept.id,d.cheer??d.cue]);said(ws,text)};
 await press(q,'[data-do=tray]');await still(q);assert.equal(await q.locator('[data-do=trayTurn]').count(),0,'only the host has a console');await press(q,'[data-cheer="1"]');await press(p,'[data-do=tray]');await press(p,'[data-do=trayTurn]');await still(p);await press(p,'[data-cue=shell][data-form="3"]');
 await p.waitForFunction(()=>parseInt(document.querySelector('.nsHeat b').textContent)>0);await snap(p,'party-host-'+width);await snap(q,'party-cheer-'+width);assert.deepEqual([...await faults(p),...await faults(q)],[]);assert.deepEqual(told,[[bo,1],[an,'shell']]);
 await press(q,'[data-do=tray]');await press(p,'[data-do=tray]');
 await press(q,'.nsParty [data-do=party]');await still(q);assert.match(await q.locator('.nsSheet').innerText(),/Tiệc nhà Bé Mây[\s\S]*bạn, Bé Mây/);assert.deepEqual(await faults(q),[]);await snap(q,'party-guest-sheet-'+width);await press(q,'.nsSheet [data-do=shut]');
 await press(p,'.nsParty [data-do=party]');await press(p,'[data-do=toStage]');await p.waitForTimeout(6000);await snap(p,'party-stage-'+width);const spot=street.nest.people().find(x=>x.who.id===an).who.p;assert.ok(spot[4]>levels[5].d/2+2,'on the way to the stage '+spot);
 await press(p,'.nsParty [data-do=party]');await press(p,'[data-do=closeParty]');await bar(q).waitFor({state:'hidden'});assert.equal(await bar(p).isVisible(),false);
 await q.waitForFunction(()=>/Chỉ xem/.test(document.querySelector('.nsHome').textContent))
});

test('A guest leaves a heart, and the board of the week shows the home, at every size',async t=>{
 const server=await gameServer(),pages=[];
 const nest=i=>({...stateOf(i%2),guide:[...lessons]});
 for(const [i,[width,height,name]] of [[390,844,'Mây'],[844,390,'Bơ'],[1272,605,'Sóc'],[320,568,'Gạo']].entries()){
  const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:shots?2:1}),errors=[];
  p.on('pageerror',e=>errors.push(e.stack));t.after(async()=>{await p.close();assert.deepEqual(errors,[])});p.setDefaultTimeout(30000);
  await localRoutes(p);await server.join(p,{hero:i%2,name,graphics:'speed',xp:900,coins:4000,gems:30,nest:nest(i)});pages.push({p,width,name})
 }
 // Everyone calls on the home of the next player.
 await Promise.all(pages.map(async({p,width},i)=>{
  const host=pages[(i+1)%pages.length].name,home=async()=>{await p.waitForSelector('.nestDoor',{state:'detached'});await still(p)};
  await p.locator('#nest').tap();await p.waitForSelector('.nsDock button');await home();
  assert.ok(await p.locator('.nsVisitor[data-do=love]').count()===0,'nobody hearts their own home');
  await press(p,'.nsBack [data-do=visit]');await press(p,'.nsFriends li:has-text("'+host+'") [data-friend]');
  await p.locator('.nsHome',{hasText:'Nhà '+host}).waitFor();await home();
  const love=p.locator('.nsVisitor[data-do=love]');await love.waitFor();await unhint(p);assert.deepEqual(await faults(p),[]);await snap(p,'love-'+width);
  await love.tap();await p.locator('.nsShower').waitFor({state:'attached'});await p.waitForTimeout(500);await snap(p,'loved-'+width);
  await love.waitFor({state:'hidden'})
 }));
 await Promise.all(pages.map(async({p,width,name},i)=>{
  await press(p,'.nsBack [data-do=beauty]');await p.locator('.nsBeauty li').nth(3).waitFor();
  assert.equal(await p.locator('.nsBeauty li').count(),4);assert.match(await p.locator('.nsBeauty .me').innerText(),new RegExp(name));
  assert.match(await p.locator('.nsMine').innerText(),/hạng [1-4]\s+1 tim tuần này/);assert.match(await p.locator('.nsBeauty li',{hasText:pages[(i+1)%4].name}).innerText(),/Đã thả tim[\s\S]*Ở đây/);
  await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'beauty-'+width);
  await press(p,'[data-beauty="1"]');await p.getByText('Tuần trước chưa có nhà nào nhận tim.').waitFor();
  await press(p,'[data-beauty=""]');await press(p,'.nsBeauty [data-friend]');await p.waitForSelector('.nsSheet .nsBeauty',{state:'detached'})
 }))
});

// Hàng xóm: two owners join their homes over the real rooms of the Worker.
for(const [width,height] of [[390,844],[844,390],[1272,605],[320,568]])test('Friends are asked to live next door, four at most, and a bridge can be taken down again at '+width,async t=>{
 const server=await gameServer(),save=(name,i=0,more={})=>({hero:i%2,name,graphics:'speed',xp:900,coins:4000,gems:30,nest:{...stateOf(i%2),guide:[...lessons]},...more});
 const others=[];for(const [i,name] of ['An','Bình','Chi','Dũng','Giang'].entries())others.push(await server.add(save(name,i)));
 const p=await browser.newPage({viewport:{width,height},isMobile:width<1000,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:shots?2:1}),errors=[];
 p.on('pageerror',e=>errors.push(e.stack));t.after(async()=>{await p.close();assert.deepEqual(errors,[])});p.setDefaultTimeout(20000);
 await localRoutes(p);const me=await server.join(p,save('Mây'));
 // Asked while still in the lobby: the invitation pops up there and leads to the list.
 await others[0].ask({garden:'link-ask',target:me.id});
 const notice=p.locator('#roomNotice');await notice.filter({hasText:'mời bạn nối hai nhà'}).waitFor();await snap(p,'link-notice-'+width);await notice.locator('.yellow').tap();
 const asks=p.locator('.nsAsks li'),places=p.locator('.nsPlaces li:not(.none)'),toast=p.locator('#toast');
 await asks.first().waitFor({timeout:40000});await p.waitForSelector('.nestDoor',{state:'detached',timeout:30000});
 await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'link-asked-'+width);
 await press(p,'.nsAsks [data-link=yes]');await places.first().waitFor();assert.match(await places.first().innerText(),/An/);assert.match(await toast.innerText(),/Đã nối với nhà An/);
 // The next ones are asked from here and agree.
 for(const [i,name] of ['Bình','Chi','Dũng'].entries()){
  await press(p,'.nsFriends li:has-text("'+name+'") [data-link=ask]');await p.locator('.nsAsks li',{hasText:name}).waitFor();
  await others[i+1].ask({garden:'link-yes',target:me.id})
 }
 await still(p);assert.deepEqual(await faults(p),[]);
 await press(p,'.nsSheet [data-do=shut]');await press(p,'.nsBack [data-do=visit]');await places.nth(3).waitFor();
 assert.equal(await p.locator('[data-link=ask]').count(),0,'a fifth is not offered');await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'link-full-'+width);
 // Over the bridge behind the home and back again.
 await press(p,'.nsSheet [data-do=shut]');await p.waitForTimeout(6000);await p.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await p.mouse.wheel(0,260);await still(p);assert.deepEqual(await faults(p),[]);await snap(p,'link-street-'+width);
 // Both slanted bridges are walked over and back.
 if(width!==844)for(const [slot,name] of [[2,'Chi'],[3,'Dũng']]){
  const c=layout(1,[0,1,2,3].map(slot=>({slot,level:1,near:'wood',farStyle:'wood'})))[slot],near=p.locator('.nsNear');
  await p.mouse.move(width/2,height/2);for(let i=0;i<14;i++)await p.mouse.wheel(0,260);await still(p);await p.touchscreen.tap(...await at(p,c.ax-c.ux*1.2,0,c.az-c.uz*1.2));await near.filter({hasText:'Nhà '+name}).waitFor();assert.deepEqual(await faults(p),[]);
  await near.tap();await p.locator('.nsHome',{hasText:'Nhà '+name}).waitFor();await near.filter({hasText:'Về nhà mình'}).waitFor();await still(p);await snap(p,'link-over-'+slot+'-'+width);
  await near.tap();await p.locator('.nsDock button').first().waitFor();await near.filter({hasText:'Sang nhà bạn'}).waitFor();await still(p);await snap(p,'link-back-'+slot+'-'+width)
 }
 // Parting takes two taps.
 await press(p,'.nsBack [data-do=visit]');await places.nth(3).waitFor();const end=p.locator('.nsPlaces [data-link=end]').first();await end.tap();assert.equal(await end.innerText(),'Chắc chưa?');assert.equal(await places.count(),4);await end.tap();
 await p.locator('.nsPlaces .none').waitFor();assert.equal(await places.count(),3);assert.match(await toast.innerText(),/Đã gỡ cầu/);
 assert.equal((await me.ask({garden:'links'})).homes.length,3)
});

// The signs of the zodiac hang in the space around the homes, so the view can go to each of them.
for(const [width,height] of [[1280,720],[390,844],[568,320]])test('A tap on a sign of the zodiac shows it whole, '+width+'x'+height,async t=>{
 let night=Date.now();while(!(({t,sky})=>sky==='nang'&&t>21&&t<21.4)(airNow({hour:'auto',sky:'auto',season:'auto'},{now:night})))night+=30000;
 const p=await open(t,{width,height},{nest:{start:0,level:2,day:'x',own:{},plan:packs[0].plan}},page=>page.addInitScript(by=>{const now=Date.now;Date.now=()=>now()+by},night-Date.now()));
 await unhint(p);const spots=places(spread([lotOf(2)].map(l=>({x:0,z:0,...l}))));
 const name=()=>p.innerText('.nsShoot p'),gone=async()=>{await press(p,'[data-do=gazeEnd]');await p.waitForFunction(()=>!document.querySelector('.nest.gazing'));assert.ok(await p.locator('.nsShoot').isHidden())};
 const whole=async id=>{
  const {x,y,z,r}=spots.find(q=>q.id===id);let a,b,c,d;
  for(let i=0;i<40;i++){await p.waitForTimeout(500);const was=[a,b];[a,b]=await at(p,x,y,z);if(Math.abs(a-width/2)<width*.1&&Math.abs(b-height/2)<height*.2&&Math.hypot(a-was[0],b-was[1])<1)break}
  assert.ok(Math.abs(a-width/2)<width*.1&&Math.abs(b-height/2)<height*.2,'In the middle '+[a,b]);
  [,c]=await at(p,x,y+r*.8,z);[,d]=await at(p,x,y-r*.8,z);assert.ok(c>0&&d<height,'Whole '+[c,d]);assert.deepEqual(await faults(p),[])
 };
 // The menu leads there from any view.
 await press(p,'[data-do=extras]');await press(p,'[data-do=signs]');assert.equal(await name(),'Cung '+signNames[0]);await whole(0);await snap(p,'sign-'+width);
 await press(p,'[data-do=signNext]');assert.equal(await name(),'Cung '+signNames[1]);await whole(1);await snap(p,'sign-next-'+width);
 await press(p,'[data-do=signBack]');await press(p,'[data-do=signBack]');assert.equal(await name(),'Cung '+signNames[11]);await gone();if(height<400)return;
 // The view turns until a sign stands clear of the island and of every button.
 await p.waitForTimeout(2500);let hit=null;for(let i=0;i<26&&!hit;i++){
  for(const s of spots){const {x,y,front}=await p.evaluate(s=>{const {x,y,front}=document.querySelector('.nsView').pointOf(s.x,s.y,s.z);return {x,y,front}},s);if(!front||x<4||y<4||x>width-4||y>height-4)continue;
   if(!await p.evaluate(([x,y])=>!!document.elementFromPoint(x,y)?.closest('.nsView'),[x,y]))continue;
   await p.touchscreen.tap(x,y);await p.waitForTimeout(150);if(await p.locator('.nest.gazing').count()){hit=s;break}}
  if(!hit){await drag(p,[width*.75,height*.45],[width*.75-70,height*.45-(i%4<2?30:-30)]);await still(p)}
 }
 assert.ok(hit,'A sign can be reached');assert.equal(await name(),'Cung '+signNames[hit.id]);await whole(hit.id);await gone()
});

for(const [width,height,pattern] of [[390,844,'clearpane'],[844,390,'lodge']])test('Buy glass without a manor and keep it on the wall: '+pattern,async t=>{
 const id=walls.findIndex(w=>w.pattern===pattern),key='w'+id,nest=stateOf(0);
 nest.level=15;
 const p=await open(t,{width,height},{coins:90000,nest});
 await press(p,'[data-mode=paint]');await press(p,'[data-skin='+key+']');
 await still(p);await snap(p,pattern);
 await press(p,'[data-do=buySkin]');await still(p);
 const after=await saved(p);
 assert.ok(after.nest.skins.includes(key));assert.ok(!after.nest.manors?.length);
 assert.ok(after.nest.plan.f[0].w.some((v,i)=>i%6===3&&v===id&&after.nest.plan.f[0].w[i+1]===id));
 assert.ok(after.coins<90000);assert.deepEqual(await faults(p),[])
});

test('Build a glass wall directly, both faces for one panel per metre',async t=>{
 const p=await open(t,{width:844,height:390},{coins:900,nest:{start:0,day:'x'}});
 const id=walls.findIndex(w=>w.pattern==='cabin'),key='w'+id;
 await press(p,'[data-mode=build]');await press(p,'[data-tab=wall]');await still(p);
 await press(p,'[data-pane='+key+']');await snap(p,'glass-shop');
 await press(p,'[data-panes="5"]');await still(p);
 await drag(p,await at(p,-5,0,2),await at(p,-2,0,2));await still(p);await snap(p,'glass-built');
 const save=await saved(p),w=save.nest.plan.f[0].w;
 assert.equal(save.nest.counts[key],5);
 assert.equal(save.coins,900-5*unitOf(key));
 assert.ok(w.some((a,i)=>i%6===3&&a===id&&w[i+1]===id));assert.deepEqual(await faults(p),[])
});

test('Glass shelf fits a small portrait screen',async t=>{
 const p=await open(t,{width:320,height:568},{coins:900,nest:{start:0,day:'x'}});
 await press(p,'[data-mode=build]');await press(p,'[data-tab=wall]');await still(p);
 await press(p,'[data-pane=w'+walls.findIndex(w=>w.pattern==='lodge')+']');await still(p);
 await snap(p,'glass-small');assert.deepEqual(await faults(p),[]);
 await press(p,'[data-panes="1"]');await still(p);assert.ok((await saved(p)).coins<900)
});

test('Switching catalogue filters discards unfinished batches and keeps the search field',async t=>{
 const p=await open(t,{width:390,height:844},{nest:stateOf(0)});
 await unhint(p);await press(p,'[data-mode=deco]');await press(p,'[data-do=shelves]');
 const search=p.locator('[data-find]'),cards=p.locator('.nsFinds [data-item]');
 await press(p,'[data-sieve=moi]');
 const total=parseInt(await p.locator('.nsFinds .nsNote').innerText(),10);
 assert.ok(total>24);
 await p.waitForFunction(n=>document.querySelectorAll('.nsFinds [data-item]').length===n,total);
 assert.equal(new Set(await cards.evaluateAll(nodes=>nodes.map(el=>el.dataset.item))).size,total);
 await search.fill('bàn');await press(p,'[data-sieve=co]');
 assert.equal(await search.inputValue(),'bàn');
 await search.fill('zzzzzzzzz');
 await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
 assert.equal(await cards.count(),0)
});

for(const [width,height] of [[390,844],[844,390]])test('Manual camera stays put on floors, walls and furniture tabs at '+width,async t=>{
 const home=emptyHome();
 for(const f of [0,1,2])layRoom(home,f,{x1:-4,z1:-4,x2:4,z2:4});
 addItem(home,'bed1',{f:1,x:0,z:0});
 const p=await open(t,{width,height},{nest:{start:0,level:6,day:'x',plan:encode(home)}});
 await unhint(p);await still(p);
 const view=()=>p.locator('.nsView').evaluate(c=>{
  const a=c.pointOf(0,1,0),b=c.pointOf(1,0,1);
  return [c.yawOf(),b.x-a.x,b.y-a.y,a.x,a.y]
 });
 const check=async q=>{
  const before=await view();await press(p,q);await still(p);const after=await view();
  for(let i=0;i<5;i++)assert.ok(Math.abs(before[i]-after[i])<(i?2:.001),q+' '+before+' => '+after)
 };
 await check('[data-do=floor]');await check('[data-do=floor]');await check('[data-do=walls]');
 await check('[data-do=out]');await check('[data-do=out]');
 await check('[data-mode=paint]');await check('[data-mode=deco]');await check('[data-tab=ngu]');await check('[data-tab=khach]');
 await check('[data-item=coffeer]')
});

test('A piece that had to go out of sight is one tap away, and the camera waits for that tap',async t=>{
 const plan=emptyHome();for(const f of [0,1])layRoom(plan,f,{x1:-4,z1:-4,x2:4,z2:4});
 const p=await open(t,{width:390,height:844},{coins:9000,nest:{start:0,level:6,day:'x',plan:encode(plan)}}),seek=p.locator('.nsSide [data-do=findHeld]'),where=()=>at(p,0,3,0);
 await unhint(p);await press(p,'[data-do=floor]');await press(p,'[data-mode=deco]');await press(p,'[data-tab=khach]');await still(p);
 await press(p,'[data-item=coffeer]');await seek.waitFor();await still(p);const before=await where();await p.waitForTimeout(400);assert.deepEqual(await where(),before);assert.deepEqual(await faults(p),[]);
 await seek.tap();await seek.waitFor({state:'detached'});await still(p);const [x,y]=await where();assert.ok(Math.hypot(x-before[0],y-before[1])>40);assert.ok(y>60&&y<700,[x,y].join())
});

test('The home is made while the player rests in the lobby, waits for a window and is entered at once',async t=>{
 const chip=await launchBrowser(['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);t.after(()=>chip.close());
 const p=await chip.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'}),errors=[];p.on('pageerror',e=>errors.push(e.stack));p.setDefaultTimeout(40000);
 await localRoutes(p);await p.addInitScript(save=>localStorage.setItem('anh3.d1.local.v1',JSON.stringify(save)),{hero:0,name:'Bé Mây',graphics:'balanced',xp:900,coins:4000,gems:30,nest:{...stateOf(0),guide:[...lessons]}});
 await p.goto(home+'?may=1');await p.waitForSelector('#islandLoad',{state:'detached'});
 const ahead=p.locator('body>.nsView');await ahead.waitFor({state:'attached'});
 // Nobody sees it or can reach it with the keyboard, and a window stops the work.
 assert.deepEqual(await ahead.evaluate(e=>[getComputedStyle(e).visibility,e.tabIndex,e.getAttribute('aria-hidden')]),['hidden',-1,'true']);
 await p.locator('[data-act=settings]').first().tap();await p.waitForTimeout(5000);assert.equal(await ahead.count(),1);
 await p.locator('dialog[open] .exit').first().tap();await ahead.waitFor({state:'detached'});
 // The very same picture is the home that opens, with its name and its place for the keyboard.
 await p.evaluate(()=>{const make=HTMLCanvasElement.prototype.getContext;window.made=0;HTMLCanvasElement.prototype.getContext=function(type,...rest){if(/webgl/.test(type)&&this.matches('.nsView'))window.made++;return make.call(this,type,...rest)}});
 await p.locator('#nest').tap();await p.waitForSelector('.nsDock button');await p.waitForSelector('.nestDoor',{state:'detached'});
 assert.deepEqual(await p.locator('.nsView').evaluate(e=>[getComputedStyle(e).visibility,e.tabIndex,e.getAttribute('aria-hidden'),!!e.getAttribute('aria-label'),e.getAttribute('style')?.includes('fixed')??false,window.made]),['visible',0,null,true,false,0]);
 assert.deepEqual(errors,[])
});

test('Furniture stays in the scene under the roof, including on the CPU renderer',async()=>{
 const {atlasPage}=await import('./atlas-page.mjs');
 await atlasPage(async page=>{
  const counts=await page.evaluate(async()=>{
   const {nestScene}=await import('/nest-scene.js'),R=await import('/nest-rules.js'),{layRoom}=await import('/nest-hands.js');
   const box=document.createElement('canvas');box.style='width:600px;height:500px';document.body.append(box);
   const home=R.emptyHome();
   for(const f of [0,1]){
    layRoom(home,f,{x1:-4,z1:-4,x2:4,z2:4});
    for(const [id,x,y] of [['coffee',0,0],['lamptable',0,.42],['rugr',2,0],['armchair',-2,0]])R.addItem(home,id,{f,x,z:0,y})
   }
   const scene=nestScene(box);scene.load(home,6);scene.frameAll({yaw:.3,pitch:.4,dist:14,y:1,now:true});
   const result=[];
   for(const [out,f] of [[false,0],[true,0],[false,1],[true,1],[false,0]]){
    scene.set({out,f});scene.flush();
    // A contact shadow cannot be hit. Test the actual meshes at their projected positions.
    const seen=new Set();
    for(const it of home.items){
     const {x,y}=scene.screen(it.x,it.f*R.storey+it.y+.01,0);
     for(const hit of scene.itemsAt(x,y))seen.add(hit.it.n)
    }
    result.push(seen.size)
   }
   scene.stop();return result
  });
  assert.deepEqual(counts,[4,8,8,8,4])
 })
});
