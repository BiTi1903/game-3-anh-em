import assert from 'node:assert/strict';
import test from 'node:test';
import {readFile} from 'node:fs/promises';
import {frameBudget} from '../public/frame-budget.js';
import {nextFood,petName,pinned} from '../public/garden-guide.js';
import {gardenState,tasks,tend} from '../public/farm.js';
import {aquarium} from '../public/aquarium.js';
import {fishAction} from '../public/world.js';
import {validWorld} from '../worker/world.js';
import {compactSurface} from '../public/mesh-lod.js';
import {lookup,sheets} from '../public/wardrobe-thumbs.js';
import {setCount,tierOfSet} from '../public/outfit-sets.js';

test('sustained slow frames scale down but returning from a background tab does not',()=>{
 const plan=frameBudget({initial:60});
 let at=10;
 plan.due(at);plan.due(at+=390);assert.equal(plan.scale,1);
 plan.due(at+=60000);
 assert.equal(plan.scale,1);
 for(let i=0;i<8;i++)plan.due(at+=415);
 assert.equal(plan.fps,30);assert.equal(plan.scale,.5);
 for(let i=0;i<900;i++)plan.due(at+=16.66);
 assert.equal(plan.scale,1);assert.equal(plan.fps,60)
});

test('distant surfaces remove collapsed faces and keep different colours separate',()=>{
 const row=(x,y,c)=>[x,y,0,0,0,1,c,0,0];
 const src=new Float32Array([...row(0,0,1),...row(.001,0,1),...row(1,0,1),...row(0,1,1),...row(0,0,0)]);
 const [a,idx]=compactSurface(src,new Uint16Array([0,1,2,1,2,3,2,3,4]),.03);
 assert.equal(a.length,4*9);assert.ok(a.every(Number.isFinite));
 assert.deepEqual([...idx],[0,1,2,1,2,3]);
 assert.equal(a[6],1);assert.equal(a[33],0)
});

test('each avatar has a thumbnail per set and all six tiers are available',async()=>{
 for(const hero of [0,1]){
  const sets=lookup(hero,0).cells.get(0);
  assert.equal(sets.size,setCount);
  assert.equal(new Set([...sets.keys()].map(id=>tierOfSet(id,hero))).size,6);
  for(const i of sheets.keys()){
   const file=await readFile(new URL('../public/art/fitting-'+hero+'-'+i+'.webp',import.meta.url));
   assert.equal(file.toString('ascii',12,16),'VP8X');
   assert.equal(file.readUIntLE(24,3)+1,1000);
   assert.equal(file.readUIntLE(27,3)+1,lookup(hero,i).rows*100)
  }
 }
});

test('food hints follow live timers and pins do not move to the next customer',()=>{
 const farm=gardenState({harvests:3});
 assert.match(nextFood(farm).label,/Gieo/);
 farm.plots[1]={crop:0,ready:3000};
 assert.match(nextFood(farm,1000).label,/2 giây/);
 assert.match(nextFood(farm,3000).label,/Hái cà rốt/);
 const recipe={kind:'recipe',index:0};
 assert.equal(pinned(farm,recipe,3000).ready,1);
 farm.stock[0]=2;assert.equal(pinned(farm,recipe).grow,undefined);
 const order={kind:'order',index:0,turn:0};
 assert.ok(pinned(farm,order));
 farm.delivered++;assert.equal(pinned(farm,order),undefined);
 assert.equal(petName('  Bé   Mây '),'Bé Mây');assert.equal(petName('<b>x</b>'),'');
 assert.equal(petName('" onfocus="x'),'')
});

test('the shared garden, pet and reef achievement replays once and survives a new day',async()=>{
 const now=1800000000000;
 const old={farm:gardenState({harvests:1,nursery:2,hatched:[1]}),aquarium:aquarium({},now)};
 const user={...structuredClone(old),_steps:[]};
 const list=tasks(user.farm,now,user.aquarium);
 const index=15;
 assert.equal(list.findIndex(t=>t.today),11);
 assert.equal(list[index].today,false);
 assert.equal(tend(user,1,'claim',index,0,now),false);
 assert.ok(fishAction(user,'feed',0,{},now));
 assert.ok(tend(user,1,'claim',index,0,now));
 assert.equal(tend(user,1,'claim',index,0,now+86400000),false);
 const {_steps,...next}=user;
 assert.equal(await validWorld(null,'local',old,next,_steps,now),true);
 assert.equal(tasks(gardenState(user.farm),now+86400000,user.aquarium)[index].claimed,true)
});

test('new map achievements retain previous reward ids and can each be collected just once',async()=>{
 const now=1800000000000;
 const old={farm:gardenState({harvests:55,research:[1,1,1],jobs:8,claimed:[15,16]}),
  aquarium:aquarium({version:2,seen:[0,1,2,3,4,5,6,7]},now)};
 const user={...structuredClone(old),_steps:[]};
 const list=tasks(user.farm,now,user.aquarium);
 assert.deepEqual(list.slice(18).map(m=>m.key),['varieties','jobs','reef']);
 for(const i of [18,19,20]){
  assert.ok(tend(user,0,'claim',i,0,now));
  assert.equal(tend(user,0,'claim',i,0,now+86400000),false)
 }
 assert.deepEqual(gardenState(user.farm).claimed,[15,16,18,19,20]);
 const {_steps,...next}=user;
 assert.ok(await validWorld(null,'local',old,next,_steps,now))
});
