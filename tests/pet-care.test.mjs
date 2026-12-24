import {test} from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {changeSeason} from '../public/world.js';
import {validWorld} from '../worker/world.js';
import {feedPets,furnitureCost,heldFood,homeYield,islandSlots,larder,mealPlan,recipes,routes,tasks,tend} from '../public/farm.js';
import {eggs,petDiet} from '../public/pet-traits.js';
import {foodRule} from '../public/fish-food.js';
import {withNumbers} from '../public/numbers.js';
import {homeGoal,houseShare,pinHome} from '../public/home-goal.js';

const now=1800000000000,hour=3600000;
const start=farm=>player({islandSeason:1,farm:{harvests:80,opened:3,nursery:2,food:0,foodRule,stars:0,...farm}});
const orders=list=>list.length<2?[list]:list.flatMap((v,i)=>orders(list.toSpliced(i,1)).map(rest=>[v,...rest]));
// The server replays the journal and must reach the same farm.
async function saves(before,user,at=now){
 const {_steps,...after}=user;
 return validWorld(null,'test',before,after,_steps,at,now)
}
// The most pets that any way of sharing the stock can feed.
function mostMeals(pets,stock){
 if(!pets.length)return 0;
 const [id,...rest]=pets;
 return Math.max(mostMeals(rest,stock),...petDiet(id).filter(i=>stock[i]>0).map(i=>1+mostMeals(rest,stock.with(i,stock[i]-1))))
}

test('An island meal feeds as many pets as the stock allows, wherever they stand',()=>{
 let cases=0;
 for(let bits=0;bits<16;bits++){
  const stock=Array(12).fill(0);
  [0,1,2,6].forEach((crop,i)=>{stock[crop]=bits>>i&1});
  const plans=orders([1,2,3]).map(order=>{
   const f=start({hatched:[1,2,3],fed:{1:26,2:26,3:26},stock}).farm;
   f.layout[0]=order;cases++;
   return mealPlan(f,0,undefined,now)
  });
  for(const plan of plans){
   assert.equal(plan.length,mostMeals([1,2,3],stock));
   assert.deepEqual(plan,plans[0]);
   assert.ok(plan.every(([id,crop])=>petDiet(id).includes(crop)))
  }
 }
 assert.equal(cases,96);
 // Enough for everyone: each pet gets its favourite.
 assert.deepEqual(mealPlan(start({hatched:[1,2,3],stock:[2,1,1,0,0,0,1]}).farm,0,undefined,now),[[1,0],[2,6],[3,0]])
});

test('A worn out pet eats first, the order keeps its goods and the tap serves the shown plan',async()=>{
 const games={1:[0,0,0,0,now+hour],2:[0,0,0,0,now+hour],3:[0,0,0,0,now-30*hour]};
 const base=start({hatched:[1,2,3],helper:1,fed:{1:26,2:26,3:26},hunger:1,games,stock:[1]});
 assert.deepEqual(mealPlan(base.farm,0,undefined,now),[[3,0]]);
 assert.deepEqual(mealPlan(base.farm,0,new Map([[0,1]]),now),[]);
 const rich=start({hatched:[1,2,3],helper:1,fed:{1:26,2:26,3:26},hunger:1,games,stock:[1,1,1]});
 // Only the hungry one, or the whole island.
 assert.deepEqual(mealPlan(rich.farm,0,undefined,now,true),[[3,0]]);
 const plan=mealPlan(rich.farm,0,undefined,now),u={...structuredClone(rich),_steps:[]};
 assert.equal(plan.length,3);
 assert.equal(feedPets(u,plan,now),3);
 assert.deepEqual(u.farm.stock.slice(0,3),[0,0,0]);
 assert.equal(u._steps.length,3);
 assert.ok(await saves(rich,u))
});

test('A full larder never eats a prize: shifts, trips, quests and bread wait for room',async()=>{
 const room=100;
 assert.equal(larder({barn:0}),room);
 const jobs=[[{id:2,level:6,ready:now-1},{id:3,level:6,ready:now-1}],[],[],[]];
 const portions=homeYield(0,6,2).food;
 assert.ok(portions>0);
 for(const food of [95,99,100]){
  const farm={hatched:[1,2,3],helper:1,fed:{1:26,2:26,3:26},food,homes:jobs};
  const kept=(before,run,prize,at=now)=>{
   const u={...structuredClone(before),_steps:[]};
   assert.ok(run(u));
   assert.equal(u.farm.food+heldFood(u.farm),food+prize);
   assert.equal(u.farm.food,Math.min(room,food+prize));
   return saves(before,u,at)
  };
  const work=start(farm);
  assert.ok(await kept(work,u=>tend(u,2,'gather',0,0,now),portions));
  assert.ok(await kept(work,u=>tend(u,0,'gatherAll',0,0,now),2*portions));
  const trip=start({...farm,homes:undefined,trip:{id:2,index:0,level:6,ready:now-1}});
  assert.ok(await kept(trip,u=>tend(u,2,'return',0,0,now),routes[0].food));
  const quest=tasks(work.farm,now).findIndex(t=>t.food&&!t.claimed&&t.value>=t.goal);
  assert.ok(quest>=0);
  assert.ok(await kept(work,u=>tend(u,1,'claim',quest,0,now),tasks(work.farm,now)[quest].food));
  const bread=start({...farm,homes:undefined,queue:[{index:0,ready:now-1}]});
  assert.ok(await kept(bread,u=>tend(u,1,'take',0,0,now),recipes[0].food))
 }
});

test('Waiting food survives a reload, moves in once there is room and cannot be made up',async()=>{
 const base=start({hatched:[1,2],helper:1,fed:{1:26,2:26},food:100,heldFood:7,stars:50});
 const again=player(structuredClone(base));
 assert.deepEqual([again.farm.food,again.farm.heldFood],[100,7]);
 // Nothing moves into a full larder, so there is no step to save.
 assert.equal(tend(structuredClone(base),0,'unpack',0,0,now),false);
 const u={...structuredClone(base),_steps:[]};
 assert.ok(tend(u,2,'evolveFeed',0,0,now));
 const spent=107-u.farm.food-heldFood(u.farm);
 assert.ok(spent>=7);
 assert.deepEqual([u.farm.food,heldFood(u.farm)],[107-spent,0]);
 assert.ok(await saves(base,u));
 // A wider barn lets it in as well.
 const wide=start({hatched:[1],food:100,heldFood:7});wide.farm.barn=1;
 const v={...structuredClone(wide),_steps:[]};
 assert.ok(tend(v,0,'unpack',0,0,now));
 assert.equal(v.farm.food,107);
 assert.ok(await saves(wide,v));
 const forged=structuredClone(base);
 forged.farm.heldFood=900;
 assert.equal(await validWorld(null,'test',base,forged,[],now,now),false);
 // A page from before the release does not know the field: nothing is lost.
 const stale=structuredClone(base);
 delete stale.farm.heldFood;
 assert.ok(await validWorld(null,'test',base,stale,[],now,now));
 assert.equal(stale.farm.heldFood,7)
});

test('The first egg hatches at once and always follows the time set in admin',async()=>{
 const first=()=>{
  const u=start({harvests:3,hatched:[],nursery:0,helper:0,stars:5}),base=structuredClone(u);
  u._steps=[];
  assert.ok(tend(u,0,'breed',0,0,now));
  return {base,u,wait:u.farm.nest.ready-now}
 };
 const {base,u,wait}=first();
 assert.equal(wait,eggs[0].seconds*1000);
 assert.equal(eggs[0].seconds,10);
 assert.equal(tend(u,0,'hatch',0,0,now+wait-1),false);
 assert.ok(tend(u,0,'hatch',0,0,now+wait));
 assert.ok(await saves(base,u,now+wait));
 withNumbers({'pets.eggs.0.seconds':48},()=>assert.equal(first().wait,48000))
});

test('A house goal counts pearls, keeps its place and is gone once the house stands',()=>{
 const u=start({hatched:[1,2],helper:1,fed:{1:26,2:26}}),price=furnitureCost(0);
 u.aquarium={pearls:price-3};
 assert.equal(homeGoal(u),null);
 pinHome(u,2,1);
 assert.deepEqual(homeGoal(u),{pet:2,area:0,price,pearls:price-3,left:3,ready:false,slot:1});
 assert.equal(player(structuredClone(u)).homeGoal.pet,2);
 // Somebody else may take the place meanwhile. The next free one is offered.
 u.farm.builds[0]=[{pet:1,rank:1,slot:1}];
 assert.equal(homeGoal(u).slot,0);
 u.farm.builds[0]=Array.from({length:islandSlots(1)},(_,slot)=>({kind:1,pet:0,rank:1,slot}));
 assert.equal(homeGoal(u).slot,undefined);
 u.aquarium.pearls=price+50;
 assert.deepEqual([homeGoal(u).pearls,homeGoal(u).ready],[price,true]);
 u.farm.builds[0]=[{pet:2,rank:1,slot:1}];
 assert.equal(homeGoal(u),null);
 assert.ok(houseShare(u.farm,2)>0&&!houseShare(u.farm,1));
 // A goal for a pet that was never hatched means nothing.
 pinHome(u,9,0);
 assert.equal(homeGoal(u),null);
 pinHome(u,1,0);
 delete u.islandSeason;u.look=Array(60).fill(0);
 assert.ok(changeSeason(u,false,now));
 assert.equal(u.homeGoal,undefined)
});
