import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeProgress} from '../public/save-merge.js';
import {player} from '../public/player.js';
import {aquarium,care,schoolMatches} from '../public/aquarium.js';
import {gardenState,tasks,tend,harvestPlan,sweep,jobTarget,pendingTasks} from '../public/farm.js';
import {validWorld} from '../worker/world.js';

test('Different edits on two devices merge, dependent edits and missing journals do not',()=>{
 const base={hero:0,coins:140,look:[1],name:'Mây',worldSeq:4,farm:{food:10}};
 const local={...base,look:[2]},remote={...base,coins:210};
 const merged=mergeProgress(base,local,remote);
 assert.deepEqual(merged.data,{...remote,look:[2]});
 assert.equal(mergeProgress(base,{...local,purchases:['shirt']},remote),null);
 assert.equal(mergeProgress(base,{...local,coins:150},remote),null);
 assert.equal(mergeProgress(null,local,remote),null);
 const changed={...base,worldSeq:5,farm:{food:9}},journal=[[123,0,1,'feed']];
 assert.equal(mergeProgress(base,changed,remote),null);
 assert.deepEqual(mergeProgress(base,changed,remote,journal).steps,journal);
 assert.deepEqual(mergeProgress(base,changed,changed,journal).steps,[]);
 assert.equal(mergeProgress(base,changed,{...changed,farm:{food:2}},journal),null)
});

test('Filtering same-species fish preserves individual IDs, dive state and upgrade cost',()=>{
 const now=Date.now();
 const tank=aquarium({version:2,pearls:90,fish:[
  {key:9,id:0,fed:now},{key:15,id:0,meals:3,bond:10},{key:20,id:0,meals:4,bond:60,rare:true}
 ],reserve:[{id:7,key:44,meals:2}]},now);
 tank.dive={key:20};
 assert.ok(tank.seen.includes(7));
 assert.deepEqual(schoolMatches(tank,1,now).map(f=>f.key),[15]);
 assert.deepEqual(schoolMatches(tank,2,now).map(f=>f.key),[20]);
 assert.deepEqual(schoolMatches(tank,3,now).map(f=>f.key),[15]);
 assert.ok(!care(tank,'evolve',20,now,{form:1}));
 assert.ok(!care(tank,'evolve',15,now,{form:2}));
 assert.ok(care(tank,'evolve',15,now,{form:1}));
 assert.ok(!care(tank,'evolve',15,now,{form:1}));
 assert.deepEqual(tank.fish.map(f=>f.form),[0,1,0]);
 assert.equal(tank.pearls,78);
 assert.equal(schoolMatches(tank,3,now).length,0);
 const garden=gardenState({nursery:2,harvests:1,hatched:[1]});
 tank.fish.forEach(f=>f.meals=0);
 const welcome=tasks(garden,now,tank).find(t=>t.name.includes('cho cá ăn'));
 assert.equal(welcome.value,welcome.goal)
});

test('A level ten pet can complete its daily meal, with cooldown persisted and replayed',async()=>{
 const now=Date.now();
 const previous=player({islandSeason:1,farm:gardenState({nursery:2,harvests:6,hatched:[1],fed:{1:65},food:4,stock:[2]})});
 const u={...structuredClone(previous),_steps:[]};
 assert.ok(tend(u,1,'meal',0,0,now));
 assert.equal(u.farm.stock[0],1);assert.equal(u.farm.fed[1],65);
 assert.ok(u.daily.done.includes('petMeal'));
 const count=u.tasksDone;
 const {_steps,...next}=u;
 assert.ok(await validWorld(null,'test',previous,next,_steps,now,now));
 const restored=player(structuredClone(next));
 assert.equal(tend(restored,1,'meal',0,0,now+29999),false);
 assert.ok(tend(restored,1,'meal',0,0,now+30000));
 assert.equal(restored.tasksDone,count);
 assert.equal(restored.farm.stock[0],0);assert.equal(restored.farm.food,4)
});

test('A later profile-only write must not invalidate a meal queued offline',async()=>{
 const now=Date.now(),at=now-120000;
 const {fishAction}=await import('../public/world.js');
 const base=player({islandSeason:1,farm:gardenState(),aquarium:aquarium({},at),worldSeq:1,worldAt:at-10000});
 const u={...structuredClone(base),_steps:[]};
 assert.ok(fishAction(u,'feed',0,{},at));
 const {_steps,...local}=u,remote={...structuredClone(base),name:'Mây'};
 const merged=mergeProgress(base,local,remote,_steps);
 assert.equal(merged.data.name,remote.name);
 assert.equal(merged.data.aquarium.fish[0].meals,1);
 assert.ok(await validWorld(null,'test',remote,merged.data,merged.steps,now,now-1000));
 assert.equal(await validWorld(null,'test',merged.data,merged.data,merged.steps,now,now),false);
 for(const at of [base.worldAt-1,now+60001]){
  const bad={...structuredClone(base),_steps:[]};
  assert.ok(fishAction(bad,'feed',0,{},Math.max(at,base.worldAt)));
  // The client never records such a time itself. Forge it.
  bad._steps[0][0]=bad.worldAt=at;
  const {_steps,...next}=bad;
  assert.equal(await validWorld(null,'test',base,next,_steps,now,now),false)
 }
});

test('A stale move, upgrade or refund never targets another ornament or creates a purchase',async()=>{
 const {fishAction}=await import('../public/world.js');
 const now=Date.now(),base={aquarium:aquarium({pearls:100,decor:[{type:1,x:0,z:0}]},now)};
 const u={...structuredClone(base),_steps:[]};
 for(const move of [0,10,null,-1,1.5,'0']){
  assert.equal(fishAction(u,'place',0,{x:.5,z:.3,move},now),false);
  assert.deepEqual(u.aquarium,base.aquarium);assert.equal(u._steps.length,0)
 }
 assert.ok(fishAction(u,'place',0,{x:.5,z:.3},now));
 const from={...u.aquarium.decor[1]};
 assert.ok(fishAction(u,'place',0,{x:.8,z:1,move:1,from},now));
 const before=structuredClone(u);
 assert.equal(fishAction(u,'place',0,{x:0,z:0,move:1,from},now),false);
 assert.equal(fishAction(u,'polish',1,{rank:2,from},now),false);
 assert.equal(fishAction(u,'remove',1,{from},now),false);
 assert.deepEqual(u,before);
 assert.equal(u.aquarium.pearls,88);
 const {_steps,...next}=u;
 assert.ok(await validWorld(null,'test',base,next,_steps,now,now))
});

test('Quick harvest unlocks at six pots, collects all ripe pots that fit, honors capacity, and journals once',async()=>{
 const now=Date.now(),ripe={crop:0,ready:now-10},growing={crop:1,ready:now+20000};
 const farm=extra=>gardenState({harvests:8,opened:2,plots:[ripe,growing,ripe,null,ripe,null,ripe,ripe,ripe],...extra});
 const tiny={farm:gardenState({harvests:2,opened:1,plots:[ripe,ripe,ripe]}),islandSeason:1,_steps:[]};
 assert.equal(tiny.farm.plots.length,3);
 assert.equal(tend(tiny,0,'collect',0,0,now),false);
 const partial={farm:farm({}),islandSeason:1,_steps:[]};
 assert.equal(partial.farm.plots.length,6);
 assert.ok(tend(partial,0,'collect',0,0,now));
 assert.equal(partial.farm.plots.filter(Boolean).length,1);
 const six={farm:farm({plots:Array(6).fill(ripe)}),islandSeason:1,_steps:[]};
 assert.ok(tend(six,0,'collect',0,0,now));
 for(const extra of [{stock:[24]},{plots:Array(6).fill(growing)},{stock:[23],research:[3]}]){
  const u={farm:farm({plots:Array(6).fill(ripe),...extra}),islandSeason:1,_steps:[]};
  assert.equal(tend(u,0,'collect',0,0,now),false);
  assert.equal(u._steps.length,0)
 }
 for(const options of [{expanded:[0]},{harvests:18,opened:3},{expanded:[1],stock:[18]}]){
  const base=player({islandSeason:1,farm:farm(options)}),u={...structuredClone(base),_steps:[]};
  assert.equal(u.farm.plots.length,9);
  assert.ok(tend(u,0,'collect',0,0,now));
  const count=6;
  assert.equal(u.farm.harvests,base.farm.harvests+count);
  assert.equal(u.farm.plots[1].ready,growing.ready);
  assert.equal(u.farm.plots.filter(Boolean).length,7-count);
  assert.equal(tend(u,0,'collect',0,0,now),false);
  const {_steps,...next}=u;assert.equal(_steps.length,1);
  assert.ok(await validWorld(null,'test',base,next,_steps,now,now))
 }
});

test('Complete yields fit before harvesting a pot, a row or quick harvest and replay exactly',async()=>{
 const now=Date.now(),ripe={crop:0,ready:now-1000};
 for(const free of [0,1,2,12]){
  const base=player({islandSeason:1,farm:{harvests:8,opened:2,stock:[24-free],research:[3],plots:Array(6).fill(ripe)}});
  const u={...structuredClone(base),_steps:[]};
  const fit=Math.floor(free/2);
  assert.equal(harvestPlan(u.farm,0,now).missing,fit?0:2-free);
  assert.equal(tend(u,0,'collect',0,0,now),fit>0);
  assert.equal(u.farm.stock[0],24-free+fit*2);
  assert.equal(u.farm.plots.filter(Boolean).length,6-fit);
  assert.equal(u._steps.length,fit>0?1:0);
  const {_steps,...after}=u;
  assert.ok(await validWorld(null,'test',base,after,_steps,now,now))
 }
 const base=player({islandSeason:1,farm:{harvests:8,opened:2,stock:[21],research:[3],plots:Array(6).fill(ripe)}});
 const u={...structuredClone(base),_steps:[]};
 assert.ok(sweep(u,0,0,2,0,now));
 assert.equal(u.farm.stock[0],23);
 assert.equal(u.farm.plots.filter(Boolean).length,5);
 assert.equal(tend(u,0,'plot',1,0,now),false);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,now,now))
});
test('A large yield cannot block smaller pots or be partially discarded',()=>{
 const now=Date.now(),plots=Array.from({length:7},(_,i)=>({crop:i?1:0,ready:now-1}));
 const u={farm:gardenState({harvests:40,opened:3,stock:[18],research:[3],plots})};
 assert.ok(tend(u,0,'collect',0,0,now));
 assert.deepEqual(u.farm.stock.slice(0,2),[18,6]);
 assert.ok(u.farm.plots[0])
});
test('Journey chooses an earned gift or stocked job and lists only unfinished tasks',()=>{
 const f=gardenState({harvests:40,opened:3,nursery:2,hatched:[1,5],stock:[0,0,0,1]});
 assert.deepEqual(pendingTasks(f,2),[]);
 assert.deepEqual(pendingTasks(f,3),[2,3]);
 assert.equal(jobTarget(f,100),5);
 f.homes[0]=[{id:1,ready:101}];
 assert.equal(jobTarget(f,100),5);
 assert.equal(jobTarget(f,101),1);
 f.jobs=1;
 assert.deepEqual(pendingTasks(f,3),[]);
 assert.deepEqual(pendingTasks(f,4),[2]);
 f.cargoCount=1;
 assert.deepEqual(pendingTasks(f,4),[]);
 assert.equal(jobTarget(gardenState(),100),0)
});
test('Speedup items 1m, 5m, 10m can be bought with stars, reduce active timers, and replay on server',async()=>{
 const now=Date.now();
 const base=player({islandSeason:1,farm:{harvests:8,opened:2,stars:40,plots:[{crop:0,ready:now+400000},null,null,null,null,null]}});
 const u={...structuredClone(base),_steps:[]};
 assert.ok(tend(u,0,'buyBoost',0,0,now));
 assert.ok(tend(u,0,'buyBoost',1,0,now));
 assert.ok(tend(u,0,'buyBoost',2,0,now));
 assert.deepEqual(u.farm.boosts,[1,1,1]);
 assert.equal(u.farm.stars,40-3-10-18);
 assert.ok(tend(u,0,'useBoost',0,0,now));
 assert.equal(u.farm.plots[0].ready,now+340000);
 assert.ok(tend(u,0,'useBoost',1,0,now));
 assert.equal(u.farm.plots[0].ready,now+40000);
 assert.ok(tend(u,0,'useBoost',2,0,now));
 assert.equal(u.farm.plots[0].ready,now);
 assert.deepEqual(u.farm.boosts,[0,0,0]);
 assert.equal(tend(u,0,'useBoost',0,0,now),false);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,now,now))
});
test('Surplus food buys speedups, exchanges for stars/seeds/pearls, raises pet bond, and replays on server',async()=>{
 const now=Date.now();
 const base=player({islandSeason:1,farm:{harvests:8,opened:2,nursery:2,hatched:[1],food:120,stars:0,seeds:0}});
 const u={...structuredClone(base),_steps:[]};
 assert.ok(tend(u,1,'buyBoostFood',0,0,now));
 assert.equal(u.farm.boosts[0],1);
 assert.equal(u.farm.food,108);
 assert.ok(tend(u,1,'tradeFood',0,0,now));
 assert.equal(u.farm.stars,4);
 assert.ok(tend(u,1,'tradeFood',1,0,now));
 assert.equal(u.farm.seeds,1);
 assert.ok(tend(u,1,'tradeFood',2,0,now));
 assert.equal(u.aquarium.pearls,(base.aquarium?.pearls||0)+6);
 assert.ok(tend(u,1,'feast',0,0,now));
 assert.equal(u.farm.affection[1],5);
 assert.equal(u.farm.food,120-12-20-35-25-5);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,now,now))
});
test('Every pet has a unique rarity-scaled skill and gatherAll replays on server',async()=>{
 const {petSkill,petGrade}=await import('../public/pet-traits.js');
 const names=new Set();
 for(let id=1;id<=32;id++){
  const s=petSkill(id,1,false);
  assert.ok(s&&s.name&&s.summary);
  assert.equal(s.grade,petGrade(id));
  names.add(s.name)
 }
 assert.equal(names.size,32);
 // Higher rarity scales skill power strongly within the same family
 assert.ok(petSkill(30,1).value>petSkill(19,1).value);
 assert.ok(petSkill(19,1).value>petSkill(17,1).value);
 assert.ok(petSkill(17,1).value>petSkill(6,1).value);
 assert.ok(petSkill(6,1).value>petSkill(3,1).value);
 assert.ok(petSkill(32,1).value>petSkill(18,1).value);
 assert.ok(petSkill(18,1).value>petSkill(14,1).value);
 assert.ok(petSkill(14,1).value>petSkill(2,1).value);
 const now=Date.now();
 const base=player({islandSeason:1,farm:{harvests:20,opened:2,nursery:2,hatched:[1,2],helper:2,stock:[10,10,10,10,10,10],stars:0,food:0}});
 const u={...structuredClone(base),_steps:[]};
 assert.ok(tend(u,1,'work',0,0,now));
 assert.ok(tend(u,2,'work',0,0,now));
 const doneAt=Math.max(...u.farm.homes[0].map(j=>j.ready));
 assert.ok(tend(u,0,'gatherAll',0,0,doneAt));
 assert.equal(u.farm.homes[0].length,0);
 assert.equal(u.farm.jobs,2);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,doneAt,doneAt))
});
test('Bonus pearls are the same for many small collections and one large one',async()=>{
 const {aquarium,care}=await import('../public/aquarium.js');
 const now=1800000000000;
 const collect=(minutes,pearlBonus)=>{
  let t=aquarium({version:2,pearls:0,tide:{at:now,bank:0},fish:[{id:0,key:0,meals:18,fed:now,life:now}]},now);
  for(let m=minutes;m<=360;m+=minutes){
   care(t,'income',0,now+m*60000,{pearlBonus});
   t=aquarium(JSON.parse(JSON.stringify(t)),now+m*60000)
  }
  return t.pearls
 };
 const plain=collect(360,0);
 assert.ok(plain>10);
 for(const bonus of [10,20,60]){
  assert.equal(collect(360,bonus),plain+Math.floor(plain*bonus/100));
  assert.equal(collect(1,bonus),collect(360,bonus))
 }
});
test('A tank over its limit keeps its room, and an upgrade never promises fewer places',async()=>{
 const {aquarium,care,fishLimit,nextRoom}=await import('../public/aquarium.js');
 const fill=(rank,n)=>aquarium({version:2,rank,pearls:9999,fish:Array.from({length:n},(_,key)=>({id:0,key}))});
 const old=fill(0,8);
 assert.equal(fishLimit(old),8);assert.equal(nextRoom(old),0);
 assert.ok(!care(old,'buy',0));assert.ok(care(old,'sell',7));
 assert.equal(fishLimit(aquarium(JSON.parse(JSON.stringify(old)))),8);
 assert.equal(nextRoom(fill(0,1)),2);assert.equal(nextRoom(fill(2,14)),1);assert.equal(nextRoom(fill(4,20)),0)
});
