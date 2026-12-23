import test from 'node:test';
import assert from 'node:assert/strict';
import {gardenState,tend,petUpgrade,canBreed,eggs,homeFor,crops,perkSeconds} from '../public/farm.js';
import {traits} from '../public/pet-traits.js';
import {trialProgress} from '../public/pet-trials.js';
import {companionPath} from '../public/companion.js';
import {aquarium,species} from '../public/aquarium.js';
import {fishAction} from '../public/world.js';
import {foodRule} from '../public/fish-food.js';
import {validWorld} from '../worker/world.js';
import {colorRound} from '../public/color-game.js';
import {frameGate} from '../public/scene-surface.js';
import {OrthographicCamera} from '../public/three.module.min.js';
import {panDelta,terrainWindow,minIslandPitch,maxIslandPitch} from '../public/terrain-view.js';

const now=1800000010000;
const copy=u=>JSON.parse(JSON.stringify(u));
async function replay(base,user){
 const {_steps,...next}=copy(user);
 return validWorld(null,'test',base,next,_steps,now,now)
}
test('Each species trains its own final skill, garden and meal, with one authoritative journal',async()=>{
 const abilities=new Set();
 for(const {pet:k} of eggs){
  const path=companionPath(k,4),fav=traits[k].crop;
  assert.ok(species[path.fish]);
  abilities.add([path.fish,path.kind,path.crop].join('/'));
  const raw={nursery:2,hatched:[k],fed:{[k]:65},awakened:[k],mastery:{[k]:3},affection:{[k]:75},stars:60,food:80,foodRule,
   harvests:99000,scoreRule:1,plots:[{crop:fav,ready:now}],replant:false,[path.task]:path.goal-1};
  const farm=gardenState(raw);
  assert.equal(petUpgrade(farm,k).available,false);
  assert.equal(tend({farm},k,'mastery',4,0,now),false);
  assert.equal(farm.stars,60);
  farm[path.task]++;
  const base={farm,aquarium:aquarium({version:2,fish:[{key:0,id:path.fish}]},now)};
  const user={...copy(base),_steps:[]};
  assert.ok(tend(user,k,'mastery',4,0,now));
  assert.equal(tend(user,k,'mastery',4,0,now),false);
  assert.equal(user.farm.stars,0);assert.equal(user.farm.food,0);
  assert.ok(tend(user,k,'plot',0,0,now));
  if(path.crop==='stock')assert.equal(user.farm.stock[fav],2);
  else if(path.crop==='food')assert.ok(user.farm.food*perkSeconds+(user.farm.crumbs||0)>=5*crops[fav].seconds);
  else assert.ok(user.farm[path.crop]>0);
  assert.ok(fishAction(user,'feed',0,{helper:k},now));
  assert.equal(user.aquarium.fish[0].meals,path.kind==='meal'?3:1);
  assert.equal(user.aquarium.fish[0].bond,path.kind==='bond'?11:3);
  assert.equal(await replay(base,user),true,'Replay for pet '+k);
  assert.equal(gardenState(copy(user.farm)).mastery[k],4)
 }
 assert.equal(abilities.size,eggs.length)
});
test('The aquarium uses only a free helper and a single bonus per fish',async()=>{
 const base={farm:gardenState({nursery:2,hatched:[1,2],fed:{2:65},mastery:{2:2},stock:[3],harvests:50}),
  aquarium:aquarium({version:2,fish:[{key:0,id:1},{key:1,id:1}]},now)};
 const user={...copy(base),_steps:[]};
 assert.ok(tend(user,2,'helper',0,0,now));
 assert.ok(fishAction(user,'school',2,{helper:2},now));
 const plain=copy(base);
 assert.ok(fishAction(plain,'school',2,{helper:2,path:{kind:'pearl',amount:100,fish:1}},now));
 assert.equal(user.aquarium.pearls,plain.aquarium.pearls+4);
 assert.equal(fishAction(user,'school',2,{helper:2},now),false);
 assert.ok(tend(user,2,'work',homeFor(2),0,now));
 assert.equal(user.farm.helper,1);assert.equal(tend(user,2,'helper',0,0,now),false);
 assert.ok(await replay(base,user))
});
test('Late trials use cumulative goals, preserve paid nests and never take stars on failure',()=>{
 const old=gardenState({nursery:2,harvests:12,nest:{index:11,ready:now},hatched:[1,6]});
 const user={farm:old};
 assert.ok(tend(user,1,'hatch',0,0,now));assert.ok(user.farm.hatched.includes(12));
 assert.equal(eggs.length,42);
 for(const egg of eggs.filter(e=>trialProgress({},e.pet).length)){
  const farm=gardenState({nursery:2,harvests:egg.need,hatched:egg.parents,fed:Object.fromEntries(egg.parents.map(i=>[i,65])),stars:egg.stars});
  assert.equal(canBreed(farm,egg),false);
  assert.equal(tend({farm},0,'breed',egg.pet-1,0,now),false);
  assert.equal(farm.stars,egg.stars)
 }
});
test('Color rounds keep contrast assistance and require consecutive finds on one clock',()=>{
 let prior=Infinity;
 for(let i=1;i<=70;i++){
  const {grid,boards,seconds,delta}=colorRound(i);
  assert.ok(grid<=8&&seconds/boards<=prior+.0001);
  assert.ok(delta>=2.3&&colorRound(i,true).delta>=delta);
  assert.equal(boards,i<15?1:i<30?2:3);prior=seconds/boards
 }
});
test('GPU pacing bounds work, skips busy frames and releases every fence on scene changes',()=>{
 let id=0,finished=0;
 const removed=[];
 const gl={TIMEOUT_EXPIRED:3,fenceSync:()=>++id,deleteSync:v=>removed.push(v),
  clientWaitSync:(v,_,timeout)=>{assert.equal(timeout,0);return v<=finished?1:3}};
 const gate=frameGate({getContext:()=>gl});
 gate.submitted();assert.equal(gate.busy(1),true);assert.equal(gate.busy(),false);
 gate.submitted();assert.equal(gate.busy(),true);
 finished=1;assert.equal(gate.busy(),false);
 gate.submitted();gate.submitted();gate.reset();gate.reset();
 assert.deepEqual(removed,[1,2,3,4]);assert.equal(gate.busy(),false);
 const cpu=frameGate({cpu:true});cpu.submitted();assert.equal(cpu.busy(),false)
});
test('A rotated island never displays a cached terrain from the front and panning follows yaw',()=>{
 const a=new OrthographicCamera(-3,3,3,-3,.01,80);
 a.position.set(0,10,16);a.lookAt(0,0,0);a.updateMatrixWorld();
 const b=a.clone();assert.ok(terrainWindow(a,b));
 b.position.set(16,10,0);b.lookAt(0,0,0);b.updateMatrixWorld();
 assert.equal(terrainWindow(a,b),undefined);
 const [x,z]=panDelta(2,0,Math.PI/2);
 assert.ok(Math.abs(x)<1e-8);assert.equal(z,-2);
 assert.ok(minIslandPitch>0.08&&minIslandPitch<0.1&&maxIslandPitch>=0.65);
 const [,zHigh]=panDelta(0,1,0,maxIslandPitch);
 const [,zLow]=panDelta(0,1,0,minIslandPitch);
 assert.ok(zLow>zHigh&&Number.isFinite(zLow))
});

test('A finished shift is claimed once, opens the last terrace and counts through every breeding chain',async()=>{
 const affected=new Set();
 for(const {pet,parents} of eggs){
  if(trialProgress({},pet).some(t=>t.key==='jobs')||parents.some(p=>affected.has(p)))affected.add(pet)
 }
 assert.deepEqual([...affected],[13,14,15,18,19,21,25,27,28,29,30,31,32,33,34,35,36,37,38,39,40,42]);
 const base={islandSeason:1,farm:gardenState({nursery:2,harvests:75,cargoCount:1,opened:4,
  hatched:[1,2],stock:[3],plots:[{crop:0,ready:now}]})};
 const user={...copy(base),_steps:[]};
 assert.ok(tend(user,2,'work',0,0,now));
 assert.equal(user.farm.stock[0],2);
 assert.equal(user.farm.homes[0][0].id,2);
 const at=user.farm.homes[0][0].ready;
 assert.equal(tend(user,2,'work',0,0,now),false);
 assert.equal(tend(user,2,'gather',0,0,at-1),false);
 assert.equal(tend(user,1,'gather',0,0,at),false);
 assert.ok(tend(user,2,'gather',0,0,at));
 assert.equal(tend(user,2,'gather',0,0,at),false);
 assert.equal(user.farm.jobs,1);
 assert.equal(user.farm.opened,5);
 assert.deepEqual(user.farm.plots[0],base.farm.plots[0]);
 const {_steps,...next}=user;
 assert.ok(await validWorld(null,'test',base,next,_steps,at,now));
 const hatched=eggs.map(e=>e.pet).filter(k=>!affected.has(k));
 const tree={farm:gardenState({nursery:2,hatched,harvests:390,stars:2600,jobs:42,trips:30,delivered:39,
  fed:Object.fromEntries(hatched.map(id=>[id,65])),awakened:[1,2,3,4,5]})};
 for(const k of affected){
  const egg=eggs[k-1];
  assert.ok(canBreed(tree.farm,egg),'Unlock pet '+k);
  assert.ok(tend(tree,0,'breed',k-1,0,now));
  assert.ok(tend(tree,0,'hatch',0,0,tree.farm.nest.ready));
  tree.farm.fed[k]=65
 }
 assert.equal(tree.farm.hatched.length,42)
});

test('Retroactive floor gifts and daily seed exchanges survive replay without duplicate credit',async()=>{
 for(const opened of [2,3,4,5]){
  const base={islandSeason:1,farm:gardenState({nursery:2,harvests:[0,0,6,18,40,75][opened],opened,stock:[9]})};
  const user={...copy(base),_steps:[]};
  for(let n=2;n<=4;n++){
   assert.equal(tend(user,0,'floorSeeds',n,0,now),n<opened);
   assert.equal(tend(user,0,'floorSeeds',n,0,now),false)
  }
  assert.equal(tend(user,0,'tradeSeed',1,0,now),false);
  for(let n=0;n<4;n++)assert.equal(tend(user,0,'tradeSeed',0,0,now),n<opened-2);
  assert.equal(user.farm.stock[0],9-3*(opened-2));
  assert.equal(user.farm.seeds,[0,0,0,3,7,12][opened]);
  assert.ok(await replay(base,user));
  if(opened===3)assert.ok(tend(user,0,'tradeSeed',0,0,now+86400000))
 }
});
