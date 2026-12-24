import {test} from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {crops,freight,growTime,locationOf,siteOpen,tend,visitor} from '../public/farm.js';
import {aquarium,care,condition,mealBonus,pairing,breedPlan,wait,surveys} from '../public/aquarium.js';
import {foodRule} from '../public/fish-food.js';
import {validEconomy} from '../worker/economy.js';

const now=1800000000000;
const copy=v=>JSON.parse(JSON.stringify(v));
const garden=(extra={})=>player({farm:{nursery:2,hatched:[1,6],helper:1,fed:{1:2},harvests:80,food:100,foodRule,
 stock:Array(12).fill(5),stars:120,barn:6,...extra}});
test('Delivery ID survives reload and the next guest can still order',()=>{
 const u=garden();
 const first=visitor(u.farm,now);
 assert.ok(tend(u,1,'customer',first.turn,0,now));
 const fresh=player(copy(u));
 assert.equal(visitor(fresh.farm,first.ready-1).done,true);
 assert.ok(!tend(fresh,1,'customer',first.turn,0,first.ready-1));
 assert.ok(tend(fresh,1,'customer',first.turn+1,0,first.ready));
 assert.equal(fresh.farm.delivered,2);
 assert.equal(fresh.xp,12)
});
test('Trip level is fixed at dispatch and a legacy trip can return once',()=>{
 let u=garden();
 assert.ok(tend(u,1,'travel',0,0,now));
 for(const action of ['meal','helper','stroke','work'])assert.ok(!tend(u,1,action,0,0,now+20));
 assert.equal(u.farm.food,100);
 const {ready}=u.farm.trip;
 u.farm.fed[1]=65;
 u=player(copy(u));
 assert.equal(u.farm.trip.level,2);
 assert.ok(!tend(u,1,'awaken'));
 const old=copy(u);delete old.farm.trip.level;
 assert.equal(player(old).farm.trip.level,10);
 assert.ok(tend(u,6,'return',0,0,ready));
 assert.equal(u.farm.stars,122);
 assert.ok(!tend(u,6,'return',0,0,ready))
});
test('Preview accounts for each pot, crop, floor, helper and a single watering credit',()=>{
 const u=garden({helper:6,mastery:{6:2},research:[3],drops:1,pots:{3:{rank:2},4:{rank:2}}});
 assert.equal(growTime(u.farm,0,3),Math.round(crops[0].seconds*1000*.8*.8*.76*.9*.92*.75));
 for(const i of [3,4]){
  const ms=growTime(u.farm,0,i);
  assert.ok(tend(u,6,'plot',i,0,now));
  assert.equal(u.farm.plots[i].ready-now,ms)
 }
 assert.ok(u.farm.plots[3].ready<u.farm.plots[4].ready);
 assert.ok(!tend(u,6,'plot',0,12,now));
 assert.equal(u.farm.plots[0],null)
});
test('Each freight delivery persists across both stages, pays once and can fund the island',()=>{
 for(const [i,order] of freight.entries()){
  let u=garden(),time=now;
  const before=copy(u);
  assert.ok(!tend(garden({harvests:order.need-1,scoreRule:1}),1,'cargo',i,0,time));
  for(const step of [0,1]){
   assert.ok(tend(u,1,'cargo',i,step,time));
   u=player(copy(u));
   assert.ok(!tend(u,1,'cargo',i,step,time));
   time+=order.steps[step].seconds*1000;
   assert.ok(!tend(u,1,'cargo',i,step+1,time-1))
  }
  assert.ok(tend(u,1,'cargo',i,2,time));
  assert.ok(!tend(u,1,'cargo',i,2,time));
  assert.equal(u.aquarium.pearls,order.pearls);
  assert.equal(u.farm.cargo,null);
  assert.equal(u.farm.seeds,order.seeds);
  assert.equal(u.farm.cargoCount,1);
  assert.equal(u.farm.delivered,1);
  assert.ok(validEconomy(u,before))
 }
});
test('Free building coordinates survive saving, refuse collisions and move for free on a full island',()=>{
 const lots=Array.from({length:12},(_,slot)=>({slot}));
 for(const b of lots)assert.ok(siteOpen(lots,locationOf(b),b.slot));
 let u=garden();u.aquarium=aquarium({pearls:200});
 for(let i=0;i<4;i++)assert.ok(tend(u,1,'build',i,{area:0,kind:i}));
 const cost=u.aquarium.pearls;
 const move=point=>tend(u,1,'moveBuild',0,{area:0,from:0,point});
 assert.ok(!move(locationOf(u.farm.builds[0][1])));
 assert.ok(!move({x:1,z:1}));
 assert.ok(move({x:.2,z:.26}));
 u=player(copy(u));
 assert.equal(u.aquarium.pearls,cost);
 assert.deepEqual(locationOf(u.farm.builds[0][0]),{x:.2,z:.26})
});
test('Recipe browsing picks only eligible parents, preserves markings and feeding bonuses update with time',()=>{
 let t=aquarium({version:2,pearls:600,rank:3,fish:[14,1,0,0].map((id,key)=>({id,key,meals:3,bond:key*20,mark:1}))},now);
 const parents=pairing(t,3);
 assert.deepEqual(parents.map(f=>f.key),[3,1]);
 assert.equal(breedPlan(...parents).cost,29);
 assert.ok(care(t,'breed',3,now,{mate:1}));
 const mark=t.egg.mark;
 t=aquarium(copy(t),now);
 assert.ok(care(t,'hatch',0,t.egg.ready));
 assert.equal(t.fish.at(-1).mark,mark);
 assert.ok(care(t,'dive',1,now,{area:0}));
 assert.equal(pairing(t,3)[1],undefined);
 const f=t.fish[3];
 assert.ok(care(t,'feed',3,now));
 // Plain pellets last an hour and the next one goes down after half of it.
 const next=now+1800000;
 assert.equal(wait(f,now+12000),1788);
 assert.equal(wait(f,next),0);
 assert.equal(condition(t,f,now+720000).hunger,20);
 assert.equal(condition(t,f,next).hunger,50);
 assert.equal(mealBonus(t,f,now+300000),0);
 assert.ok(mealBonus(t,f,next)>=2);
 t.dirt=4;assert.ok(mealBonus(t,f,next)>=2);
 t.dirt=16;assert.equal(mealBonus(t,f,next),0)
});
test('Survey unlocks scenery and transfers resources to the garden just once',()=>{
 const u=garden();
 let t=aquarium({fish:[{id:0,meals:15},{id:1}]},now);
 const area=1,goal=surveys[area];
 assert.ok(!care(t,'region',area+1));
 for(let j=0;j<goal.goal;j++){
  assert.ok(!care(t,'survey',area,now,{farm:u.farm}));
  assert.ok(care(t,'dive',0,now,{area}));
  assert.ok(care(t,'return',0,t.dive.ready))
 }
 assert.ok(care(t,'region',area+1));
 assert.ok(care(t,'survey',area,now,{farm:u.farm}));
 t=aquarium(copy(t),now);
 assert.equal(t.region,area+1);
 t.rank=1;t.pearls=200;
 assert.ok(care(t,'buy',4,now));
 const newFish=t.fish.at(-1);
 assert.ok(care(t,'feed',newFish.key,now));
 assert.equal(newFish.bond,2);
 assert.ok(!care(t,'survey',area,now,{farm:u.farm}));
 assert.equal(u.farm.drops,goal.drops);
 assert.equal(u.farm.seeds,goal.seeds);
 assert.ok(tend(u,1,'plot',0,12,now));
 assert.equal(u.farm.seeds,0)
});
