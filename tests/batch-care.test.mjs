import test from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {fishAction} from '../public/world.js';
import {aquarium,canSell,fullHours,sellPrice,schoolMeal} from '../public/aquarium.js';
import {dishes,foodRule,foodStock} from '../public/fish-food.js';
import {validWorld} from '../worker/world.js';
import {tend,tasks,dryPots,waterAll,millAll,claimAll,mealPlan,feedIsland,shiftPlan,workIsland,larder,crops} from '../public/farm.js';

const now=1800000000000;
const start=farm=>player({islandSeason:1,farm:{harvests:40,opened:3,nursery:2,food:0,foodRule,stars:0,...farm}});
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
 const base=start({stock:[8,3]});
 const after=await sameAsTaps(base,u=>millAll(u,0,0,2,now),u=>{
  let n=0;while(n<2&&tend(u,0,'mill',0,0,now))n++;return n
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

test('Feeding every hungry fish by hand stops at an empty bag or dirty glass and replays on the server',async()=>{
 const tank=raw=>player({islandSeason:1,aquarium:aquarium({version:2,rank:3,pearls:50,
  fish:[0,1,2,3,4,5,6].map((id,key)=>({id,key,meals:3,fed:0})),
  rations:{rule:foodRule,free:5,extra:20,at:now,day:Math.floor((now+7*3600000)/86400000)},...raw},now)});
 const feedAll=u=>{
  let n=0;
  for(let next;(next=schoolMeal(u.aquarium,now)[0])&&fishAction(u,'feed',next.key,{filtered:true},now);)n++;
  return n
 };
 const base=tank(),u={...structuredClone(base),_steps:[]};
 assert.equal(feedAll(u),7);
 assert.equal(foodStock(u.aquarium,now).total,18);
 assert.equal(schoolMeal(u.aquarium,now).length,0);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,now,now));
 const poor=tank({rations:{rule:foodRule,free:2,extra:0,at:now,day:Math.floor((now+7*3600000)/86400000)}});
 assert.equal(feedAll(poor),2);
 assert.equal(feedAll(tank({dirt:20})),0)
});

test('The four dishes cost more and keep a fish or a grown pet full for longer',async()=>{
 const hour=3600000,base=player({islandSeason:1,farm:{harvests:240,nursery:2,hatched:[1],fed:{1:65},food:30,foodRule,stock:crops.map(()=>2)},
  aquarium:aquarium({version:2,rank:1,fish:[{id:0,key:0,meals:3}]},now)});
 assert.deepEqual(dishes.map(d=>d.hours),[8,12,18,24]);
 for(const [dish,{cost,hours}] of dishes.entries()){
  const u={...structuredClone(base),_steps:[]},args=dish?{rich:true,dish}:{};
  const pellets=foodStock(u.aquarium,now).total;
  assert.ok(fishAction(u,'feed',0,args,now));
  const fish=u.aquarium.fish[0];
  assert.equal(fullHours(fish),hours);
  assert.equal(u.farm.food,30-(dish?cost:0));
  assert.equal(foodStock(u.aquarium,now).total,pellets-(dish?0:cost));
  assert.equal(fishAction(u,'feed',0,args,now+hours*hour/4-1),false);
  assert.ok(fishAction(u,'feed',0,args,now+hours*hour/4));
  const {_steps,...after}=u;
  assert.ok(await validWorld(null,'test',base,after,_steps,now+hours*hour,now))
 }
 assert.equal(fishAction(structuredClone(base),'feed',0,{rich:true,dish:4},now),false);
 // A grown pet waits as long as its last crop keeps it full.
 const u=structuredClone(base);
 assert.ok(tend(u,1,'meal',0,0,now));
 assert.equal(tend(u,1,'meal',0,0,now+8*hour-1),false);
 assert.ok(tend(u,1,'meal',0,0,now+8*hour))
});

test('Old food balances restart once, keep a receipt and never reset again',async()=>{
 const old={islandSeason:1,farm:{harvests:40,barn:2,food:5400,stock:[9]},
  aquarium:{version:2,rank:3,pearls:70,fish:[{id:0,key:0,meals:9}],rations:{free:3,extra:640,at:now,day:0,done:[0,0,0],claimed:0}}};
 // The reef screen loads the tank, the profile loads the garden.
 const load=raw=>{const u=player(structuredClone(raw));u.aquarium=aquarium(u.aquarium,now);return u};
 const u=load(old);
 assert.deepEqual([u.farm.food,u.farm.foodBefore,u.farm.stock[0]],[20,5400,9]);
 const bag=foodStock(u.aquarium,now);
 assert.deepEqual([bag.free,bag.total,u.aquarium.rations.before,u.aquarium.pearls],[20,20,640,70]);
 u._steps=[];
 for(let i=0;i<3;i++)assert.ok(tend(u,0,'mill',0,0,now));
 assert.ok(fishAction(u,'feed',0,{},now));
 const again=load(u);
 assert.deepEqual([again.farm.food,again.farm.foodBefore],[23,5400]);
 assert.equal(foodStock(again.aquarium,now).total,19);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',old,after,_steps,now,now));
 // A page from before the release leaves the new fields out of a profile save.
 const stale=structuredClone(after);
 delete stale.farm.foodRule;delete stale.farm.foodBefore;delete stale.aquarium.rations.rule;delete stale.aquarium.rations.before;
 assert.ok(await validWorld(null,'test',after,stale,[],now,now));
 assert.deepEqual([stale.farm.food,stale.farm.foodRule,stale.farm.foodBefore],[23,foodRule,5400]);
 const forged=structuredClone(after);
 delete forged.farm.foodRule;forged.farm.food=99;
 assert.equal(await validWorld(null,'test',after,forged,[],now,now),false);
 // A new player keeps an empty start.
 assert.equal(player({farm:{harvests:0,food:0}}).farm.food,0)
});

test('The larder takes whole batches only and grows with the barn',()=>{
 const u=start({food:98,stock:[9,0,0,0,0,0,0,0,0,0,0,1]});
 assert.equal(larder(u.farm),100);
 assert.equal(tend(u,0,'mill',11,0,now),false);
 assert.equal(u.farm.stock[11],1);
 assert.equal(millAll(u,0,0,0,now),2);
 assert.deepEqual([u.farm.food,u.farm.stock[0]],[100,3]);
 u.farm.barn=1;
 assert.equal(larder(u.farm),125);
 assert.ok(tend(u,0,'mill',11,0,now));
 assert.equal(u.farm.food,112)
});

test('A fish sells once from the tank or the reserve, never the last one or a diver',async()=>{
 const base=player({islandSeason:1,aquarium:aquarium({version:2,rank:2,pearls:5,
  fish:[{id:0,key:0},{id:3,key:1,meals:15}],reserve:[{id:2,key:2,meals:3}]},now)});
 const u={...structuredClone(base),_steps:[]},t=u.aquarium;
 const [first,koi]=t.fish,[kept]=t.reserve;
 const price=sellPrice(koi)+sellPrice(kept);
 assert.ok(canSell(t,koi)&&canSell(t,kept));
 assert.ok(fishAction(u,'sell',2,{},now));
 assert.ok(fishAction(u,'sell',1,{},now));
 assert.equal(fishAction(u,'sell',1,{},now),false);
 assert.equal(t.pearls,5+price);
 assert.equal(canSell(t,first),false);
 assert.equal(fishAction(u,'sell',0,{},now),false);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,now,now))
});
