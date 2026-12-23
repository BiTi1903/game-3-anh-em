import test from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {offer,options,retiredKey,priceOf} from '../public/closet.js';
import {petDiet,petGrade} from '../public/pet-traits.js';
import {habitats,homeYield,eggs,tasks,recipes,crops,perkSeconds,tend,petLevel,canBreed} from '../public/farm.js';
import {foodRule} from '../public/fish-food.js';
import {exp} from '../public/experience.js';
import {validEconomy} from '../worker/economy.js';

const reload=u=>player(JSON.parse(JSON.stringify(u)));
// Harvest perks pay one portion per half hour of growing. Count the remainder too.
const perksPaid=f=>f.food*perkSeconds+(f.crumbs||0);
test('Old profiles keep farm inventory and kitchen timers but start with an empty hatchery',()=>{
 const before=player({coins:4000,xp:2000,tasksDone:80});
 before.farm={hatched:[1,12,15],fed:{1:65},helper:1,nest:{index:1,ready:1},trip:{id:1,ready:3},harvests:18,
  stock:[3,5],food:16,foodRule,stars:11,barn:1,plots:[{crop:2,ready:3000}],queue:[{index:1,ready:3000}]};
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
 let u=player({farm:{harvests:390,stars:2300,food:3800,trips:30,jobs:42,delivered:39,stock:Array(15).fill(180)}}),now=1000,meals=0;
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
   while(petLevel(u,e.pet)<level){assert.ok(tend(u,e.pet,'meal',petDiet(e.pet)[0],0,now));meals++}
   assert.equal(petLevel(u,e.pet),level)
  }
  assert.equal(tend(u,e.pet,'feed'),false);
  if(e.pet<=5)assert.ok(tend(u,e.pet,'awaken',0,0,now))
 }
 assert.deepEqual(u.farm.hatched,eggs.map(e=>e.pet));assert.equal(u.coins,0);
 assert.equal(u.xp,exp.mission+meals+eggs.reduce((n,e)=>n+exp.hatch(petGrade(e.pet)),0))
});

test('Story and Vietnamese daily rewards cannot be collected twice or carried past midnight',()=>{
 let now=Date.parse('2026-03-10T16:57:00Z');
 let u=player({farm:{}});
 function batch(){
  for(let i=0;i<3;i++)assert.ok(tend(u,0,'plot',i,0,now));
  now+=60000;
  for(let i=0;i<3;i++)assert.ok(tend(u,0,'plot',i,0,now))
 }
 const claim=i=>tend(u,0,'claim',i,0,now);
 const index=tasks(u.farm,now).findIndex(m=>m.today);
 assert.equal(claim(0),false);batch();assert.ok(claim(0));
 assert.equal(claim(index),false);batch();assert.ok(claim(index));
 u=reload(u);assert.equal(claim(index),false);assert.equal(claim(0),false);
 now+=60000;
 assert.equal(tasks(u.farm,now)[index].value,0);assert.equal(claim(index),false);
 batch();batch();assert.ok(claim(index));assert.equal(claim(0),false);
 assert.equal(u.farm.stars,8);assert.equal(u.farm.food,8)
});

test('Four habitats have distinct residents and a stored job pays at its starting level exactly once',()=>{
 const pets=habitats.flatMap(h=>h.pets).sort((a,b)=>a-b);
 assert.deepEqual(pets,eggs.map(e=>e.pet));
 let u=player({farm:{nursery:2,hatched:pets,stock:[2,0,0,2,2,2],food:2,harvests:18}});
 assert.equal(tend(u,1,'work',1),false);
 for(const [i,h] of habitats.entries()){
  const old=u.farm.stock[h.crop];
  assert.ok(tend(u,h.pets[0],'work',i,0,0));
  assert.ok(tend(u,h.pets[1],'work',i,0,0));
  assert.equal(tend(u,h.pets[2],'work',i,0,0),false);assert.equal(u.farm.stock[h.crop],old-2);
  assert.ok(homeYield(i,10).seconds<h.seconds&&homeYield(i,10).stars>h.stars)
 }
 assert.ok(!tend(u,1,'meal',0));
 // Legacy saves could contain a level gained during a job.
 u.farm.fed[1]=5;
 u=reload(u);
 for(const [i,h] of habitats.entries()){
  const t=h.seconds*1000,food=u.farm.food;
  assert.equal(tend(u,h.pets[0],'gather',i,0,t-1),false);
  assert.ok(tend(u,h.pets[0],'gather',i,0,t));assert.equal(u.farm.food,food+h.food);
  assert.equal(tend(u,h.pets[0],'gather',i,0,t),false);
  assert.ok(tend(u,h.pets[1],'gather',i,0,t))
 }
});

test('Upgraded oven has six slots and high-level pets shorten the queue',()=>{
 const u=player({farm:{nursery:2,hatched:[1],fed:{1:38},stars:72,stock:[14]}});
 for(let i=0;i<3;i++)assert.ok(tend(u,1,'oven'));
 assert.equal(u.farm.stars,0);
 for(let i=0;i<6;i++)assert.ok(tend(u,1,'cook',0,0,100));
 assert.equal(tend(u,1,'cook',0,0,100),false);
 assert.equal(u.farm.queue.at(-1).ready,100+6*Math.ceil(recipes[0].seconds*75*92/10000)*1000)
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

test('Awakening is paid once per max-level pet and only the garden helper grants food by growing time',()=>{
 let u=player({farm:{nursery:2,hatched:[1,2],fed:{1:65,2:50},harvests:25,stars:50,stock:[0,0,0,0,0,4,0,0,2]}});
 u.look[32]=1;
 assert.equal(tend(u,2,'awaken'),false);
 assert.ok(tend(u,1,'awaken'));u=reload(u);
 assert.equal(tend(u,1,'awaken'),false);
 assert.deepEqual([u.look[51],u.farm.stars,u.farm.stock[5],u.farm.stock[8]],[10,20,2,1]);
 assert.deepEqual(u.farm.awakened,[1]);
 for(const id of [1,2]){
  assert.ok(tend(u,id,'helper'));
  assert.ok(tend(u,id,'plot',id,0,100));
  const food=perksPaid(u.farm);
  assert.ok(tend(u,id,'plot',id,0,60100));
  assert.equal(perksPaid(u.farm)-food,(id===1?3:1)*crops[0].seconds)
 }
});

test('Higher terraces unlock in order, keep upgrades and award bonuses within storage capacity',t=>{
 t.mock.method(Math,'random',()=>.95); // Isolate the terrace bonus from mutation rewards.
 let u=player({farm:{harvests:79,scoreRule:1,stars:40,cooked:1,foodRule}});
 assert.equal(tend(u,0,'improve',1),false);
 assert.equal(tend(u,0,'plot',6),false);
 assert.ok(tend(u,0,'plot',3,0,0));
 assert.equal(u.farm.plots[3].ready,48000);
 assert.ok(tend(u,0,'plot',3,0,48000));
 assert.ok(tend(u,0,'improve',2));
 u=reload(u);
 assert.equal(u.farm.stars,22);assert.equal(tend(u,0,'improve',2),false);
 assert.equal(tend(u,0,'improve',3),false);
 assert.ok(tend(u,0,'plot',6,0,0));assert.ok(tend(u,0,'plot',6,0,60000));
 assert.equal(perksPaid(u.farm),2*crops[0].seconds);
 u=player({farm:{harvests:75,nursery:2,hatched:[1],fed:{1:5},stock:[19,0,1,1]}});
 for(const i of [9,12,13])assert.ok(tend(u,1,'plot',i,0,0));
 assert.ok(!tend(u,1,'water',0,0,0));
 for(const i of [9,12,13])assert.ok(tend(u,1,'sprinkle',i,0,0));
 for(const i of [12,9])assert.ok(tend(u,1,'plot',i,0,30000));
 assert.equal(u.farm.stock[0],22);assert.equal(u.farm.stars,1);
 assert.equal(tend(u,1,'plot',13,0,30000),false);
 assert.ok(tend(u,1,'mill',2));
 assert.equal(tend(u,1,'plot',13,0,30000),false);
 assert.ok(u.farm.plots[13]);
 assert.ok(tend(u,1,'mill',3));assert.ok(tend(u,1,'plot',13,0,30000));
 assert.equal(u.farm.stock[0],24)
});

test('Moon garden rain requires a growing plant, refreshes at Vietnamese midnight and never doubles as watering',t=>{
 t.mock.method(Math,'random',()=>.95); // Isolate the terrace bonus from mutation rewards.
 let now=Date.parse('2026-03-10T16:59:59Z');
 let u=player({farm:{harvests:7499,scoreRule:1,cargoCount:1,jobs:1}});
 const act=(op,i=0)=>tend(u,0,op,i,0,now);
 assert.ok(act('plot'));assert.equal(act('rain'),false);
 now+=60000;assert.ok(act('plot'));
 assert.equal(act('rain'),false);
 now=Date.parse('2026-03-11T16:59:59Z');
 assert.ok(act('plot',9));assert.ok(act('rain'));assert.ok(act('plot',9));
 assert.equal(u.farm.stars,0);assert.ok(act('plot',12));
 u=reload(u);assert.equal(act('rain'),false);
 now+=1000;assert.ok(act('rain'));assert.ok(act('plot',12))
});

test('A mutated plant retains its bonus through rain and reload without a watering star',t=>{
 t.mock.method(Math,'random',()=>0);
 let u=player({farm:{harvests:75}});
 assert.ok(tend(u,0,'plot',9,0,100));
 assert.ok(u.farm.plots[9].rare);
 assert.ok(tend(u,0,'rain',0,0,101));
 u=reload(u);
 assert.ok(tend(u,0,'plot',9,0,101));
 assert.equal(u.farm.stars,3);
 assert.equal(u.farm.seeds,1)
});
