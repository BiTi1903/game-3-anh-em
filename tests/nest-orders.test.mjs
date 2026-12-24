import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {items,jobs,kinds,styles,skins,levels,walls,nestPay} from '../public/nest-data.js';
import {nestState,roomsOf,lotOf,validNest,encode,decode,hasSkin,addItem,setWall} from '../public/nest-rules.js';
import {trouble} from '../public/nest-hands.js';
import {everyday,ranks,vipJobs,ruleNames,rankOpen,ordersOf,orderOpen,starsOf} from '../public/nest-vip.js';
import {judge,jobRoom,wishes,lent,levelOf,limitOf,newJobs,jobReady,jobOfDay,payOf,isVip,keepDraft,findDraft,forgetDraft,hasDraft} from '../public/nest-orders.js';
import {skinCells,skinAcross,buildCells,across,needRow,brief,orders} from '../public/nest-view.js';
import {validEconomy} from '../worker/economy.js';
import {player} from '../public/player.js';
import {goldPerExp} from '../public/battle-rewards.js';
import {furnish} from './nest-builder.mjs';

const own=o=>({...nestState({start:0}),...o}),copy=structuredClone;
const profile=(nest,o={})=>({...player({hero:0,name:'Mây',xp:0}),coins:5000,xp:100,...o,nest});
const done=(n,stars=3)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,stars]));
// The picture of a webp file, without a decoder.
const sizeOf=name=>{const b=readFileSync(new URL('../public/art/'+name+'.webp',import.meta.url)),at=b.indexOf('VP8X');return [b.readUIntLE(at+12,3)+1,b.readUIntLE(at+15,3)+1]};

test('Every hard order is whole: guest, wishes, room, gift and a finish of its own',()=>{
 assert.equal(jobs.length,everyday+vipJobs.length);assert.equal(ranks.length,6);
 const given=new Set();
 for(const [n,r] of ranks.entries()){
  assert.equal(ordersOf(n).length,4,r.name);
  if(n)assert.ok(r.level>ranks[n-1].level&&r.stars>ranks[n-1].stars&&r.gold>ranks[n-1].gold&&r.xp>ranks[n-1].xp,r.name)
 }
 for(const [i,j] of vipJobs.entries()){
  assert.ok(items[j.gift]&&styles[j.like]&&j.say&&j.rules.length&&Object.keys(j.needs).every(k=>kinds[k]),j.name);
  for(const r of j.rules){assert.ok(wishes[r.is]&&ruleNames[r.is]&&Number.isFinite(r.n),j.name+' '+r.is);assert.doesNotMatch(wishes[r.is].say(r)+wishes[r.is].chip(r),/undefined|NaN/,j.name)}
  const skin=skins[j.skin[0]][j.skin.slice(1)];assert.ok(skin?.only&&!given.has(j.skin),j.name);given.add(j.skin);
  assert.ok(ranks[j.rank].level>=skin.level,j.name+' gives a finish of its own level');
  const home=jobRoom(j),lot=lotOf(levelOf(j));assert.equal(judge(j,home).stars,0);
  assert.deepEqual(encode(decode(encode(home),{level:levelOf(j)})),encode(home),j.name+' fits its land');
  if(i<vipJobs.length-1)assert.ok(roomsOf(home,0,lot).list.some(r=>r.inside),j.name)
 }
 // Every finish that no shop sells comes from exactly one guest.
 const only=Object.entries(skins).flatMap(([k,list])=>list.flatMap((q,i)=>q?.only?[k+i]:[]));
 assert.deepEqual(only.sort(),[...given].sort());
 const nestStars=3*everyday;for(const [n,r] of ranks.entries())assert.ok(r.stars<=nestStars+n*12,r.name+' can be reached')
});

test('A builder reaches three stars on every hard order with what the guest lends',()=>{
 for(const j of vipJobs){
  let best=null;for(let seed=1;seed<=6&&best?.mark.stars!==3;seed++)best=furnish(j,{seed,tries:500});
  const {home,mark}=best;assert.equal(mark.stars,3,j.name+' '+JSON.stringify(mark));
  assert.ok(home.items.length<=limitOf(j),j.name);
  for(const it of home.items){assert.ok(it.id==='stairs'||lent(j,it.id),j.name+' '+it.id);assert.equal(trouble(home,it,levelOf(j)),'',j.name+' '+it.id)}
  // It is a real furnishing job, and each rule matters.
  assert.ok(home.items.length>=15,j.name);assert.ok(mark.rules.every(r=>r.ok))
 }
});

test('Wishes read the room the way the guest means them',()=>{
 const base={size:[6,5],needs:{},like:'moc',loved:0,variety:0,level:3},count=(rule,change)=>{const j={...base,rules:[rule]},home=jobRoom(j);change(home);return judge(j,home).rules[0]};
 const near={is:'near',kind:'seat',to:'fire',n:1};
 assert.equal(count(near,h=>{addItem(h,'fireplace',{x:0,z:-2});addItem(h,'armchair',{x:0,z:1.6})}).have,0);
 assert.equal(count(near,h=>{addItem(h,'fireplace',{x:0,z:-2});addItem(h,'armchair',{x:0,z:-.7})}).have,1);
 const sides={is:'sides',kind:'bed',to:'light',n:1},lamps=(...xs)=>h=>{addItem(h,'bed1',{x:0,z:0});for(const x of xs)addItem(h,'lampfloor',{x,z:-.5})};
 assert.equal(count(sides,lamps(.95)).have,0);assert.equal(count(sides,lamps(.95,-.95)).have,1);
 const top={is:'top',kind:'food',n:1};assert.equal(count(top,h=>addItem(h,'cake',{y:0})).have,0);assert.equal(count(top,h=>addItem(h,'cake',{y:.75})).have,1);
 const out={is:'out',kind:'plant',n:1};assert.equal(count(out,h=>addItem(h,'bush',{x:0,z:0})).have,0);assert.equal(count(out,h=>addItem(h,'bush',{x:0,z:5})).have,1);
 // A room without walls all round is no room of its own.
 const rooms={is:'rooms',list:[0],n:1},bedroom=h=>{for(const [id,x] of [['bed1',-2],['night',-.8],['lampfloor',1]])addItem(h,id,{x,z:0})};
 assert.equal(count(rooms,bedroom).ok,true);assert.equal(count(rooms,h=>{bedroom(h);h.floors[0].walls.delete([...h.floors[0].walls.keys()][0])}).ok,false);
 assert.equal(count(rooms,h=>{bedroom(h);for(const w of h.floors[0].walls.values())setWall(h,0,w.x,w.z,w.d,{o:0})}).ok,false);
 // Limits hold until they are passed, and light needs a lamp that is on.
 const cost={is:'cost',n:items.bed1.price};assert.equal(count(cost,h=>addItem(h,'bed1')).ok,true);assert.equal(count(cost,h=>{addItem(h,'bed1');addItem(h,'mug')}).ok,false);
 const bright={is:'bright',n:20},lamp=off=>h=>addItem(h,'lampfloor',{x:0,z:0,off});assert.ok(count(bright,lamp(0)).ok);assert.equal(count(bright,lamp(1)).have,0);
 assert.equal(count({is:'open',n:100},()=>{}).have,100)
});

test('Hard guests arrive rank by rank and one after another',()=>{
 const [first]=ranks,state=own({level:first.level,jobs:done(Math.ceil(first.stars/3)-1)});
 assert.ok(!newJobs(state).some(isVip));state.jobs[Math.ceil(first.stars/3)]=3;
 assert.ok(starsOf(state.jobs)>=first.stars);assert.deepEqual(newJobs(state).filter(isVip),[24]);
 assert.equal(rankOpen(0,first.level-1,state.jobs),false);assert.ok(!jobReady(state,25));
 state.jobs[25]=1;assert.deepEqual(newJobs(state).filter(isVip),[25]);assert.ok(orderOpen(25,1,state.jobs),'a finished order stays open');
 for(const [i] of Array(9).entries())assert.ok(!isVip(jobOfDay(state,'2026-12-2'+i)));
 assert.deepEqual(payOf(jobs[0]),{xp:nestPay.job,gold:nestPay.jobGold,starXp:nestPay.star,starGold:nestPay.starGold});
 for(const j of vipJobs){const p=payOf(j);assert.ok(p.gold/p.xp<=goldPerExp()&&p.starGold/p.starXp<=goldPerExp(),j.name)}
});

test('The server only accepts a hard order that was open, and its finish only with it',()=>{
 const [r]=ranks,j=jobs[24],n=Math.ceil(r.stars/3),ready=profile(own({level:r.level,jobs:done(n)}),{coins:90000}),make=(from,change)=>{const next=copy(from);change(next.nest,next);return next};
 const finish=k=>nest=>{const q=jobs[k-1];nest.jobs[k]=3;nest.own[q.gift]=(nest.own[q.gift]||0)+1;nest.skins.push(q.skin)};
 assert.equal(validNest(make(ready,finish(25)),ready),0);assert.ok(hasSkin(make(ready,finish(25)).nest,j.skin));
 // Its gold comes with its EXP.
 const pay=payOf(j),paid=make(ready,(nest,p)=>{finish(25)(nest);p.coins+=pay.gold+3*pay.starGold;p.xp+=pay.xp+3*pay.starXp});
 assert.ok(validEconomy(paid,ready,60000));assert.ok(!validEconomy({...copy(paid),xp:ready.xp},ready,60000));
 for(const [why,cheat] of Object.entries({
  'the second order before the first':finish(26),'a rank that is still closed':finish(29),'a finish without its order':nest=>nest.skins.push(j.skin),
  'a finish of another order':nest=>{nest.jobs[25]=3;nest.skins.push(jobs[25].skin)},'an order that does not exist':nest=>{nest.jobs[jobs.length+1]=3}
 }))assert.equal(validNest(make(ready,cheat),ready),false,why);
 const low=profile(own({level:r.level-1,jobs:done(n)}));assert.equal(validNest(make(low,finish(25)),low),false);
 const few=profile(own({level:r.level,jobs:done(2)}));assert.equal(validNest(make(few,finish(25)),few),false);
 // A finish from a shop still costs its price.
 assert.equal(validNest(make(ready,nest=>nest.skins.push('w12')),ready),walls[12].price)
});

test('A half-done room waits on this device, one for each guest and player',()=>{
 const box=new Map(),real=globalThis.localStorage,mây={id:'a1',name:'Mây'},bin={id:'b2',name:'Bin'},shelf='anh3.nest.orders.v1',list=()=>JSON.parse(box.get(shelf));let full=false;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>box.get(k)??null,setItem:(k,v)=>{if(full)throw Error('quota');box.set(k,v)}}});
 try{
  const i=24,home=jobRoom(jobs[i]);addItem(home,'bonsai',{x:1,z:1});assert.equal(keepDraft(mây,i,encode(home)),true);
  assert.ok(hasDraft(mây,i)&&!hasDraft(bin,i)&&!hasDraft(mây,i+1));assert.deepEqual(encode(findDraft(mây,i,jobs[i])),encode(home));
  // A new name keeps the room, and a namesake does not see it.
  assert.ok(hasDraft({id:'a1',name:'Mây Mới'},i)&&!hasDraft({id:'c3',name:'Mây'},i));
  // Six rooms each: another player never pushes one out.
  for(let k=0;k<9;k++)keepDraft(bin,i+k,encode(home));assert.equal(list().filter(d=>d.id==='b2').length,6);assert.ok(hasDraft(mây,i));
  forgetDraft(bin,i+8);assert.ok(!hasDraft(bin,i+8)&&hasDraft(mây,i));
  // A room of the first version knows a name only. Its player takes it over.
  box.set(shelf,JSON.stringify([{who:'Bin',i:30,plan:encode(home)},{who:'Mây',i:31,plan:encode(home)}]));
  assert.ok(hasDraft(bin,30)&&!hasDraft(bin,31));keepDraft(bin,32,encode(home));assert.ok(hasDraft({id:'b2',name:'Khác'},30)&&hasDraft(mây,31));
  // A full store says so and keeps what was there.
  full=true;assert.equal(keepDraft(bin,33,encode(home)),false);assert.ok(hasDraft(bin,30));full=false;
  box.set(shelf,'{broken');assert.equal(findDraft(bin,i,jobs[i]),null)
 }finally{Object.defineProperty(globalThis,'localStorage',{configurable:true,value:real})}
});

test('What a guest asks for counts in the room, and in the garden only where they say so',()=>{
 const put=(job,z)=>{const home=jobRoom(job);for(const [id,x] of [['bed1',-1],['lampfloor',.5],['rugr',1]])addItem(home,id,{x,z});return judge(job,home)};
 const out=put(jobs[0],4),inside=put(jobs[0],0);
 assert.equal(out.done,false);assert.ok(out.needs.every(n=>n.have===0&&n.away===1));assert.equal(out.many.have,0);
 assert.equal(inside.done,true);assert.ok(inside.needs.every(n=>!n.away));
 const yard=jobs.find(j=>j.yard),tea=jobRoom(yard);for(const [id,n] of [['table2',2],['chair',4],['bush',2],['lampfloor',1]])for(let k=0;k<n;k++)addItem(tea,id,{x:k-2,z:4});assert.equal(judge(yard,tea).done,true);
 // In a hard order the bed belongs in the house, the plants may stand outside.
 const vip=jobs.find(j=>j.plan&&j.needs.bed),home=jobRoom(vip);addItem(home,'bed1',{x:0,z:-4});const bed=judge(vip,home).needs.find(n=>n.kind==='bed');assert.deepEqual([bed.have,bed.away],[0,1]);
 const garden=jobs.find(j=>j.rules?.some(r=>r.is==='out')),g=jobRoom(garden);addItem(g,'bush',{x:0,z:5});assert.equal(judge(garden,g).needs.find(n=>n.kind==='plant').have,1)
});

test('Each finish has its picture, and the sheets say every wish',()=>{
 assert.deepEqual(sizeOf('nest-skins'),[skinAcross*144,Math.ceil(skinCells.length/skinAcross)*88]);
 assert.deepEqual(sizeOf('nest-build'),[across*176,Math.ceil(buildCells.length/across)*176]);
 for(const j of vipJobs){
  const mark=judge(j,jobRoom(j)),text=brief(j,mark,{vip:true})+needRow(j,mark);assert.doesNotMatch(text,/undefined|NaN/,j.name);
  for(const r of j.rules)assert.ok(text.includes(wishes[r.is].say(r)),j.name+' '+r.is)
 }
 for(const level of [1,4,6,10]){const page=orders(own({level,jobs:done(level*3)}),{tab:'vip',daily:-1,done:true,who:{id:'m',name:'Mây'}});assert.doesNotMatch(page,/undefined|NaN/);for(const r of ranks)assert.ok(page.includes(r.name))}
 assert.ok(levels.length>=ranks.at(-1).level)
});
