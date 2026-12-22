import test from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {feedSchool,fishAction} from '../public/world.js';
import {aquarium,schoolMeal} from '../public/aquarium.js';
import {validWorld} from '../worker/world.js';
import {tend,tasks,dryPots,waterAll,millAll,claimAll,mealPlan,feedIsland,shiftPlan,workIsland} from '../public/farm.js';

const now=1800000000000;
const start=farm=>player({islandSeason:1,farm:{harvests:40,opened:3,nursery:2,food:0,stars:0,...farm}});
// Run one tap twice: once as the batch, once as the taps it stands for. Both
// must save the same farm, and the server must accept the batch's journal.
async function sameAsTaps(base,batch,taps){
 const one={...structuredClone(base),_steps:[]},many={...structuredClone(base),_steps:[]};
 const count=batch(one);
 assert.equal(count,taps(many));
 assert.deepEqual(one.farm,many.farm);
 assert.deepEqual(one._steps,many._steps);
 assert.equal(one._steps.length,count);
 const {_steps,...after}=one;
 assert.ok(await validWorld(null,'test',base,after,_steps,now,now));
 return after
}

test('Water all reaches every dry growing pot once and replays on the server',async()=>{
 const base=start({hatched:[1],helper:1,plots:[
  {crop:0,ready:now+60000,start:now-1000},{crop:1,ready:now+90000,start:now-1000,watered:true},
  {crop:0,ready:now-1},null,{crop:2,ready:now+120000,start:now-1000}]});
 assert.equal(dryPots(base.farm,now),2);
 const after=await sameAsTaps(base,u=>waterAll(u,1,now),u=>[0,4].filter(i=>tend(u,1,'sprinkle',i,0,now)).length);
 assert.equal(dryPots(after.farm,now),0);
 assert.equal(waterAll(after,1,now),0)
});

test('Mill all keeps the goods of the pinned order',async()=>{
 const base=start({stock:[6,3]});
 const after=await sameAsTaps(base,u=>millAll(u,0,0,2,now),u=>{
  let n=0;while(n<4&&tend(u,0,'mill',0,0,now))n++;return n
 });
 assert.deepEqual(after.farm.stock.slice(0,2),[2,3]);
 assert.equal(millAll(after,0,0,2,now),0)
});

test('Claim all collects each finished quest once',async()=>{
 const base=start({hatched:[1,2],helper:1});
 const ready=tasks(base.farm,now,base.aquarium).map((t,i)=>!t.claimed&&t.value>=t.goal?i:-1).filter(i=>i>=0);
 assert.ok(ready.length>1);
 const after=await sameAsTaps(base,u=>claimAll(u,1,now),u=>ready.filter(i=>tend(u,1,'claim',i,0,now)).length);
 assert.equal(claimAll(after,1,now),0);
 assert.ok(!tasks(after.farm,now,after.aquarium).some(t=>!t.claimed&&t.value>=t.goal))
});

test('Feeding and sending out an island skips busy, full-grown and unfed pets',async()=>{
 const base=start({hatched:[1,2,3],helper:1,fed:{3:99},stock:[2,2,2,2,2,2]});
 const meals=mealPlan(base.farm,0);
 assert.ok(meals.length&&!meals.some(([id])=>id===3));
 await sameAsTaps(base,u=>feedIsland(u,0,undefined,now),u=>meals.filter(([id,crop])=>tend(u,id,'meal',crop,0,now)).length);
 // The helper stays in the garden. A pinned order keeps its carrot.
 assert.deepEqual(shiftPlan(base.farm,0),[2,3]);
 assert.deepEqual(shiftPlan(base.farm,0,new Map([[0,1]])),[2]);
 const after=await sameAsTaps(base,u=>workIsland(u,0,undefined,now),u=>[2,3].filter(id=>tend(u,id,'work',0,0,now)).length);
 assert.deepEqual(after.farm.homes[0].map(j=>j.id).sort(),[2,3]);
 assert.deepEqual(shiftPlan(after.farm,0),[]);
 assert.ok(!mealPlan(after.farm,0).some(([id])=>id!==1))
});

test('Feeding the whole school equals one tap per hungry fish and stops at an empty bag or dirty glass',async()=>{
 const tank=raw=>player({islandSeason:1,aquarium:aquarium({version:2,rank:3,pearls:50,
  fish:[0,1,2,3,4,5,6].map((id,key)=>({id,key,meals:3,fed:0})),
  rations:{free:5,extra:20,at:now,day:Math.floor((now+7*3600000)/86400000)},...raw},now)});
 const base=tank(),u={...structuredClone(base),_steps:[]},taps=structuredClone(u);
 const fed=feedSchool(u,{},now);
 assert.equal(fed.length,7);
 for(const f of fed)assert.ok(fishAction(taps,'feed',f.key,{filtered:true},now));
 assert.deepEqual(u.aquarium,taps.aquarium);
 assert.equal(schoolMeal(u.aquarium,now).length,0);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,now,now));
 const poor=tank({rations:{free:2,extra:0,at:now,day:Math.floor((now+7*3600000)/86400000)}});
 assert.equal(feedSchool(poor,{},now).length,2);
 assert.equal(feedSchool(tank({dirt:20}),{},now).length,0)
});
