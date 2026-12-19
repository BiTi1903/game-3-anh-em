import test from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {offer,options,retiredKey,priceOf} from '../public/closet.js';
import {habitats,homeYield,eggs,tasks,recipes,tend,petLevel,canBreed} from '../public/farm.js';
import {validEconomy} from '../worker/economy.js';

const reload=u=>player(JSON.parse(JSON.stringify(u)));
test('Old profiles keep farm inventory and kitchen timers but start with an empty hatchery',()=>{
 const before=player({coins:4000,xp:2000,tasksDone:80});
 before.farm={hatched:[1,12,15],fed:{1:65},helper:1,nest:{index:1,ready:1},trip:{id:1,ready:3},harvests:18,
  stock:[3,5],food:16,stars:11,barn:1,plots:[{crop:2,ready:3000}],queue:[{index:1,ready:3000}]};
 before.look[32]=1;before.look[51]=3;
 const next=reload(before);
 assert.equal(next.look[32],0);assert.equal(next.look[51],0);
 assert.deepEqual(next.farm.hatched,[]);assert.deepEqual(next.farm.fed,{});
 for(const id of [1,12,15])assert.equal(offer(next,32,id).owned,false);
 assert.equal(next.farm.trip,null);assert.equal(next.farm.nest,null);
 assert.equal(next.farm.plots.length,9);assert.equal(next.farm.plots[0].crop,2);
 assert.deepEqual(next.farm.stock.slice(0,2),[3,5]);assert.equal(next.farm.food,16);
 assert.equal(next.farm.barn,1);assert.equal(next.farm.stars,11);assert.deepEqual(next.farm.queue,before.farm.queue);
 assert.equal(tend(next,1,'helper'),false);
 assert.ok(validEconomy(next,before));
 next.look[32]=1;
 assert.equal(validEconomy(next,before),false)
});

test('Every species can be hatched once, in dependency order, and trained to level ten',()=>{
 let u=player({farm:{harvests:80,stars:300,food:2000}}),now=1000;
 assert.equal(eggs.length,options.find(o=>o.slot===32).list.length-1);
 assert.equal(canBreed(u.farm,eggs.at(-1)),false);
 for(const [i,e] of eggs.entries()){
  assert.ok(canBreed(u.farm,e));assert.equal(offer(u,32,e.pet).owned,false);
  const prior=u.farm.stars;
  assert.ok(tend(u,0,'breed',i,0,now));assert.equal(u.farm.stars,prior-e.stars);
  assert.equal(tend(u,0,'breed',i,0,now),false);u=reload(u);
  now+=e.seconds*1000;
  assert.equal(tend(u,0,'hatch',i,0,now-1),false);
  assert.ok(tend(u,0,'hatch',0,0,now));assert.equal(tend(u,0,'hatch',0,0,now),false);
  assert.equal(canBreed(u.farm,e),false);assert.ok(offer(u,32,e.pet).owned);
  for(let level=2;level<=10;level++){
   assert.ok(tend(u,e.pet,'feed'));assert.equal(petLevel(u,e.pet),level)
  }
  assert.equal(tend(u,e.pet,'feed'),false)
 }
 assert.deepEqual(u.farm.hatched,eggs.map(e=>e.pet));assert.equal(u.coins,0);assert.equal(u.xp,0)
});

test('Story and Vietnamese daily rewards cannot be collected twice or carried past midnight',()=>{
 let now=Date.parse('2026-03-10T16:59:00Z');
 let u=player({farm:{}});
 function batch(){
  for(let i=0;i<3;i++)assert.ok(tend(u,0,'plot',i,0,now));
  now+=15000;
  for(let i=0;i<3;i++)assert.ok(tend(u,0,'plot',i,0,now))
 }
 const claim=i=>tend(u,0,'claim',i,0,now);
 const index=tasks(u.farm,now).findIndex(m=>m.today);
 assert.equal(claim(0),false);batch();assert.ok(claim(0));
 assert.equal(claim(index),false);batch();assert.ok(claim(index));
 u=reload(u);assert.equal(claim(index),false);assert.equal(claim(0),false);
 now+=30000;
 assert.equal(tasks(u.farm,now)[index].value,0);assert.equal(claim(index),false);
 batch();batch();assert.ok(claim(index));assert.equal(claim(0),false);
 assert.equal(u.farm.stars,8);assert.equal(u.farm.food,8)
});

test('Four habitats have distinct residents and a stored job pays at its starting level exactly once',()=>{
 const pets=habitats.flatMap(h=>h.pets).sort((a,b)=>a-b);
 assert.deepEqual(pets,eggs.map(e=>e.pet));
 let u=player({farm:{nursery:2,hatched:pets,stock:[2,0,0,1,1,1],food:2,harvests:18}});
 assert.equal(tend(u,1,'work',1),false);
 for(const [i,h] of habitats.entries()){
  const old=u.farm.stock[h.crop];
  assert.ok(tend(u,h.pets[0],'work',i,0,0));
  assert.equal(tend(u,h.pets[1],'work',i,0,0),false);assert.equal(u.farm.stock[h.crop],old-1);
  assert.ok(homeYield(i,10).seconds<h.seconds&&homeYield(i,10).stars>h.stars)
 }
 assert.ok(tend(u,1,'feed'));
 u=reload(u);
 for(const [i,h] of habitats.entries()){
  const t=h.seconds*1000,food=u.farm.food;
  assert.equal(tend(u,0,'gather',i,0,t-1),false);
  assert.ok(tend(u,0,'gather',i,0,t));assert.equal(u.farm.food,food+h.food);
  assert.equal(tend(u,0,'gather',i,0,t),false)
 }
});

test('Upgraded oven has six slots and high-level pets shorten the queue',()=>{
 const u=player({farm:{nursery:2,hatched:[1],fed:{1:38},stars:60,stock:[14]}});
 for(let i=0;i<3;i++)assert.ok(tend(u,1,'oven'));
 assert.equal(u.farm.stars,0);
 for(let i=0;i<6;i++)assert.ok(tend(u,1,'cook',0,0,100));
 assert.equal(tend(u,1,'cook',0,0,100),false);
 assert.equal(u.farm.queue.at(-1).ready,100+6*Math.ceil(recipes[0].seconds*.75)*1000)
});

test('Retired pieces are removed from saves and favorites without a refund or a new charge',()=>{
 const before=player({coins:500});
 before.purchases=['21:23','23:22','21:21'];before.look[21]=23;before.look[23]=22;before.favorites=[before.look.slice()];
 const after=reload(before);
 assert.deepEqual(after.purchases,['21:21']);assert.equal(after.coins,before.coins);
 for(const slot of [21,23]){
  const old=before.look[slot];
  assert.equal(priceOf(slot,old),0);assert.ok(retiredKey(slot+':'+old));
  assert.notEqual(after.look[slot],old);assert.notEqual(after.favorites[0][slot],old)
 }
 assert.ok(validEconomy(after,before));
 after.purchases=[];assert.equal(validEconomy(after,before),false)
});
