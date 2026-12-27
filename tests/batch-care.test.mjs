import test from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {fishAction} from '../public/world.js';
import {aquarium,canSell,sellPrice,schoolMeal,hunger,hungerStage,fullLeft,breedPlan,dividends,pearlRate} from '../public/aquarium.js';
import {bag,bagIdle,dishes,feedRule,fishTasks,foodRule,foodStock,stockOf,whyNot} from '../public/fish-food.js';
import {validWorld} from '../worker/world.js';
import {tend,tasks,dryPots,sweep,millAll,claimAll,mealPlan,feedPets,shiftPlan,workIsland,larder,crops,
 petHunger,petMeal,petStage,hungryPets,petPace,petFullUntil} from '../public/farm.js';

const now=1800000000000,hour=3600000;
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

test('Water stays on the swiped row and replays on the server',async()=>{
 const base=start({hatched:[1],helper:1,plots:[
  {crop:0,ready:now+60000,start:now-1000},{crop:1,ready:now+90000,start:now-1000,watered:true},
  {crop:0,ready:now-1},null,{crop:2,ready:now+120000,start:now-1000}]});
 assert.equal(dryPots(base.farm,now),2);
 assert.equal(sweep(base,1,0,4,0,now,true),false);
 const after=await sameAsTaps(base,u=>Number(sweep(u,1,0,2,0,now,true)),u=>[0].filter(i=>tend(u,1,'sprinkle',i,0,now)).length);
 assert.equal(dryPots(after.farm,now),1);
 assert.equal(sweep(after,1,0,2,0,now,true),false);
 assert.equal(tend(after,1,'sprinkle',4,0,now),true);
 assert.equal(dryPots(after.farm,now),0)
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
 const meals=mealPlan(base.farm,0,undefined,now);
 assert.ok(meals.length&&!meals.some(([id])=>id===3));
 await sameAsTaps(base,u=>feedPets(u,meals,now),u=>meals.filter(([id,crop])=>tend(u,id,'meal',crop,0,now)).length);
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
  rations:{rule:feedRule,free:5,stock:[20],at:now,day:Math.floor((now+7*3600000)/86400000)},...raw},now)});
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
 const poor=tank({rations:{rule:feedRule,free:2,at:now,day:Math.floor((now+7*3600000)/86400000)}});
 assert.equal(feedAll(poor),2);
 assert.equal(feedAll(tank({dirt:20})),0)
});

test('Four grades of fish food keep a fish full for 1, 3, 6 and 12 hours, each from its own stock',async()=>{
 const base=player({islandSeason:1,farm:{harvests:240,nursery:2,hatched:[1],fed:{1:65},food:30,foodRule,stock:crops.map(()=>2)},
  aquarium:aquarium({version:2,rank:1,fish:[{id:0,key:0,meals:3}],rations:{rule:feedRule,free:4,stock:[0,2,2,2],at:now}},now)});
 assert.deepEqual(dishes.map(d=>d.hours),[1,3,6,12]);
 for(const [grade,{hours,growth}] of dishes.entries()){
  const u={...structuredClone(base),_steps:[]},t=u.aquarium,feed=at=>fishAction(u,'feed',0,{grade},at);
  assert.ok(fishAction(u,'watch',0,{},now));
  assert.ok(feed(now));
  const fish=t.fish[0];
  assert.equal(fullLeft(fish,now),hours*hour);
  assert.equal(fish.meals,3+growth);
  assert.equal(u.farm.food,30);
  assert.deepEqual(dishes.map((_,i)=>stockOf(t,i,now)),[4,2,2,2].map((n,i)=>n-Number(i===grade)));
  // The same grade fits again once half of it is used up.
  assert.equal(feed(now+hours*hour/2-1),false);
  assert.ok(feed(now+hours*hour/2));
  assert.equal(hungerStage(fish,now+hours*hour*1.5-1),0);
  assert.equal(hungerStage(fish,now+hours*hour*1.5),1);
  const {_steps,...after}=u;
  assert.ok(await validWorld(null,'test',base,after,_steps,now+hours*hour,now))
 }
 // A light snack never uses up a richer meal, and a richer one may follow it.
 const u=structuredClone(base);
 assert.ok(fishAction(u,'feed',0,{grade:0},now));
 assert.ok(fishAction(u,'feed',0,{grade:3},now));
 assert.equal(fishAction(u,'feed',0,{grade:0},now+hour),false);
 for(const grade of [4,-1,.5,'1'])assert.equal(fishAction(structuredClone(base),'feed',0,{grade},now),false)
});

test('Better fish food is harder to earn: chores, dives, trades and pearls each pay their own grade',async()=>{
 const today=Math.floor((now+7*hour)/86400000);
 const base=player({islandSeason:1,farm:{harvests:40,food:22,foodRule},aquarium:aquarium({version:2,rank:2,pearls:500,dirt:1,wiped:true,
  fish:[{id:0,key:0,meals:18},{id:0,key:1,meals:18}],rations:{rule:feedRule,free:5,at:now,day:today,done:[2,1,0]}},now)});
 // One portion costs more pearls and more garden food with every grade.
 const each=dishes.map(d=>d.price/d.pack);
 assert.ok(each.every((n,i)=>!i||n>each[i-1])&&dishes.every((d,i)=>!i||d.garden>dishes[i-1].garden));
 assert.deepEqual(fishTasks.map(t=>t.grade),[0,1,2,3]);
 const small=structuredClone(base);small.aquarium.rank=0;
 assert.deepEqual(dishes.map((_,i)=>!!whyNot(small.aquarium,'pack',i)),[false,false,true,true]);
 assert.equal(fishAction(small,'pack',3,{},now),false);
 const u={...structuredClone(base),_steps:[]},t=u.aquarium,act=(op,id=0,args={},at=now)=>fishAction(u,op,id,args,at);
 for(const grade of [1,2,3])assert.ok(act('mix',grade)&&act('pack',grade));
 assert.deepEqual([u.farm.food,t.pearls,t.rations.stock],[0,500-18-40-60,[0,4,3,2]]);
 assert.equal(act('mix',1),false);
 assert.equal(act('mix',0),false);
 // The day's chores pay once each, and the best grade waits for all of them.
 assert.ok(!dishes.some((_,i)=>act('fishTask',i)));
 assert.ok(act('feed',0)&&act('wipe',t.dirt)&&act('dive',1,{area:3}));
 const back=t.dive.ready;
 assert.ok(act('return',0,{},back));
 assert.deepEqual(t.rations.stock,[0,4,3,3]);
 for(const i of dishes.keys())assert.ok(act('fishTask',i,{},back));
 assert.equal(act('fishTask',3,{},back),false);
 assert.deepEqual(t.rations.stock,[5,6,4,4]);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,back,now))
});

test('Fish food restarts at nothing for everyone once, keeps a receipt and leaves garden food alone',async()=>{
 const old={islandSeason:1,farm:{harvests:40,barn:2,food:54,foodRule,foodBefore:5400,stock:[9]},
  aquarium:{version:2,rank:3,pearls:70,fish:[{id:0,key:0,meals:9,fed:now-hour,diet:3}],rations:{rule:1,free:3,extra:640,before:90,at:now,day:0,done:[0,0,0],claimed:0}}};
 // The reef screen loads the tank, the profile loads the garden.
 const load=(raw,at=now)=>{const u=player(structuredClone(raw));u.aquarium=aquarium(u.aquarium,at);return u};
 const u=load(old),t=u.aquarium;
 assert.deepEqual([u.farm.food,u.farm.foodBefore,u.farm.stock[0]],[54,5400,9]);
 assert.deepEqual(dishes.map((_,i)=>stockOf(t,i,now+48*hour)),[0,0,0,0]);
 assert.deepEqual([t.rations.before,t.pearls],[643,70]);
 // A fish in the middle of its old meal stays full for as long as it had left.
 assert.equal(fullLeft({...t.fish[0],life:now-hour},now),23*hour);
 // The bag starts to refill when the player opens the tank.
 assert.ok(bagIdle(t));
 u._steps=[];
 assert.ok(fishAction(u,'watch',0,{},now));
 assert.equal(bagIdle(t),false);
 assert.equal(foodStock(t,now+30*60000).total,3);
 for(let i=0;i<3;i++)assert.ok(tend(u,0,'mill',0,0,now));
 const again=load(u);
 assert.deepEqual([again.farm.food,again.aquarium.rations.before,foodStock(again.aquarium,now+hour).total],[57,643,6]);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',old,after,_steps,now,now));
 // A page from before the release leaves the new fields out of a profile save.
 const stale=structuredClone(after);
 delete stale.farm.foodRule;delete stale.farm.foodBefore;delete stale.aquarium.rations.before;
 stale.aquarium.rations={rule:1,free:3,extra:640,at:now,day:0,done:[0,0,0],claimed:0};
 assert.ok(await validWorld(null,'test',after,stale,[],now,now));
 assert.deepEqual([stale.farm.food,stale.farm.foodRule,stale.farm.foodBefore],[57,foodRule,5400]);
 assert.deepEqual(stale.aquarium.rations,after.aquarium.rations);
 const forged=structuredClone(after);
 forged.aquarium.rations.stock[3]=9;
 assert.equal(await validWorld(null,'test',after,forged,[],now,now),false);
 // A new player keeps an empty larder and starts with a full bag.
 assert.equal(player({farm:{harvests:0,food:0}}).farm.food,0);
 assert.equal(foodStock(aquarium({},now),now).total,bag.base)
});

test('A hungry fish earns less, a worn out one rests, and any meal brings it back whole',async()=>{
 const base=player({islandSeason:1,aquarium:aquarium({version:2,rank:3,fish:[{id:0,key:0,meals:15,bond:40},{id:1,key:1,meals:15}],
  rations:{rule:feedRule,free:9,stock:[0,2],at:now}},now)});
 const u={...structuredClone(base),_steps:[]},t=u.aquarium,act=(op,id=0,args={},at=now)=>fishAction(u,op,id,args,at),fish=t.fish[0];
 assert.ok(act('watch')&&act('feed',0,{grade:1})&&act('feed',1));
 const empty=now+3*hour,out=empty+hunger.weak*hour;
 assert.deepEqual([empty-1,empty,out-1,out].map(at=>hungerStage(fish,at)),[0,1,1,2]);
 assert.ok(pearlRate(fish,1)>0&&pearlRate(fish,1)<=pearlRate(fish)*hunger.pearls/100);
 assert.equal(pearlRate(fish,2),0);
 // Pearls stop with the fish, however long the player stays away.
 assert.equal(dividends(t,out).amount,dividends(t,out+500*hour).amount);
 // Worn out: no dive and no pair. Hungry: both still work.
 assert.ok(breedPlan(...t.fish));
 for(const [at,ok] of [[out-2*hour-1,true],[out,false]]){
  const one=structuredClone(u);one.aquarium.pearls=5000;
  assert.equal(fishAction(one,'dive',0,{area:0},at),ok);
  const two=structuredClone(u);two.aquarium.pearls=5000;
  assert.equal(fishAction(two,'breed',0,{mate:1},at),ok)
 }
 const late=out+900*hour,{meals,bond,form}=fish;
 const kept=aquarium(structuredClone(t),late);
 assert.deepEqual([kept.fish.length,kept.fish[0].meals,kept.fish[0].bond],[2,meals,bond]);
 assert.ok(act('feed',0,{},late));
 assert.equal(hungerStage(fish,late),0);
 assert.deepEqual([fish.meals,fish.form,fish.bond>=bond],[meals+1,form,true]);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,late,now))
});

test('A hungry pet works slower, a worn out one waits for a meal, and none is ever lost',async()=>{
 const base=start({hatched:[1,2],fed:{1:65,2:65},affection:{1:100},stock:crops.map(()=>3)});
 const u={...structuredClone(base),_steps:[]};
 // Without the first visit nobody is hungry, whatever the clock says.
 assert.deepEqual(hungryPets(u.farm,now+900*hour),[]);
 assert.ok(tend(u,0,'petClock',0,0,now));
 assert.equal(tend(u,0,'petClock',0,0,now+hour),false);
 const empty=now+petHunger.start*hour,out=empty+petHunger.weak*hour;
 assert.deepEqual([empty-1,empty,out-1,out].map(at=>petStage(u.farm,1,at)),[0,1,1,2]);
 assert.deepEqual([petPace(u.farm,1,now),petPace(u.farm,1,empty)],[1,1+petHunger.slow/100]);
 const shift=at=>{const one=structuredClone(u);return tend(one,1,'work',0,0,at)&&one.farm.homes[0][0].ready-at};
 assert.equal(shift(empty),Math.round(shift(now)*(1+petHunger.slow/100)));
 assert.equal(shift(out),false);
 assert.ok(!shiftPlan(u.farm,0,undefined,out).includes(1));
 // Best friends at the last level may still eat, and richer crops last longer.
 assert.equal(tend(u,1,'meal',0,0,empty-1),false);
 const late=out+900*hour;
 assert.deepEqual([u.farm.hatched,u.farm.fed[1],u.farm.affection[1]],[[1,2],65,100]);
 assert.ok(tend(u,1,'meal',0,0,late));
 assert.equal(petFullUntil(u.farm,1),late+petMeal(0).hours*hour);
 assert.equal(petStage(u.farm,1,late),0);
 assert.deepEqual([u.farm.fed[1],u.farm.affection[1]],[65,100]);
 const hours=crops.map((_,i)=>petMeal(i).hours);
 assert.deepEqual([...new Set(hours)].sort((a,b)=>a-b),[8,12,18,24]);
 const {_steps,...after}=u;
 assert.ok(await validWorld(null,'test',base,after,_steps,late,now))
});

test('The larder takes whole batches only and grows with the barn',()=>{
 const u=start({food:98,stock:[9,0,0,0,0,0,0,0,0,0,0,1]});
 assert.equal(larder(u.farm),100);
 assert.equal(tend(u,0,'mill',11,0,now),false);
 assert.equal(u.farm.stock[11],1);
 const one=structuredClone(u);
 assert.equal(millAll(one,0,0,0,now,1),1,'only the batches asked for');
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
