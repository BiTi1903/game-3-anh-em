import test from 'node:test';
import assert from 'node:assert/strict';
import {mergeProgress} from '../public/save-merge.js';
import {player} from '../public/player.js';
import {aquarium,care,schoolMatches} from '../public/aquarium.js';
import {gardenState,tasks,tend} from '../public/farm.js';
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
 const previous=player({islandSeason:1,farm:gardenState({nursery:2,harvests:6,hatched:[1],fed:{1:65},food:4})});
 const u={...structuredClone(previous),_steps:[]};
 assert.ok(tend(u,1,'snack',0,0,now));
 assert.equal(u.farm.food,3);assert.equal(u.farm.fed[1],65);
 assert.ok(u.daily.done.includes('petMeal'));
 const count=u.tasksDone;
 const {_steps,...next}=u;
 assert.ok(await validWorld(null,'test',previous,next,_steps,now,now));
 const restored=player(structuredClone(next));
 assert.equal(tend(restored,1,'snack',0,0,now+29999),false);
 assert.ok(tend(restored,1,'snack',0,0,now+30000));
 assert.equal(restored.tasksDone,count);
 assert.equal(restored.farm.food,2)
});
