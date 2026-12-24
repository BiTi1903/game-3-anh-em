import {test} from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {homeYield,tend,sweep,tierOf,potKey,visitor,receiveGifts} from '../public/farm.js';
import {aquarium,care,condition,fishLimit} from '../public/aquarium.js';
import {foodRule} from '../public/fish-food.js';
import {validEconomy} from '../worker/economy.js';
import {reefData} from '../public/reef-data.js';
import {sculpted} from '../public/sculpt.js';
const reload=value=>JSON.parse(JSON.stringify(value));
const resident=values=>player({farm:{nursery:2,hatched:[1,2],fed:{1:65,2:6},helper:1,stars:70,harvests:17,stock:[4,4],foodRule,...values}});
const now=1800000000000;

test('Existing fish retain progress, individuals can breed, dive and return across reloads',()=>{
 let t=aquarium({rank:1,pearls:500,fish:[{id:0,meals:3},{id:1,meals:3}]},now);
 assert.ok(care(t,'buy',1,now));
 assert.deepEqual(t.fish.map(f=>[f.id,f.key]),[[0,0],[1,1],[1,2]]);
 assert.ok(care(t,'breed',0,now,{mate:1}));
 assert.equal(t.egg.id,3);
 assert.ok(care(t,'dive',1,now,{area:0}));
 assert.ok(!care(t,'sell',1,now));
 assert.ok(!care(t,'feed',1,now));
 t=aquarium(reload(t),now);
 assert.ok(!care(t,'hatch',0,t.egg.ready-1));
 assert.ok(care(t,'hatch',0,t.egg.ready));
 assert.ok(care(t,'return',0,now+120000));
 assert.equal(t.shells,1);
 assert.ok(care(t,'sell',1,now));
 assert.equal(t.fish.find(f=>f.key===2).meals,0);
 t.pearls+=200;
 assert.ok(care(t,'upgrade',0,now));
 assert.equal(fishLimit(t),10);
 assert.ok(care(t,'place',2,now,{x:3,z:-.5}));
 const pearls=t.pearls;
 assert.ok(care(t,'place',2,now,{x:.4,z:.5,move:0}));
 assert.equal(t.pearls,pearls);
 assert.deepEqual(aquarium(reload(t),now),t);
 assert.ok(!care(aquarium(),'dive',0,now,{area:0}))
});

test('Pet assignment is exclusive, including a legacy job conflict, and hatching preserves the chosen helper',()=>{
 let u=resident({nest:{index:2,ready:now}});
 assert.ok(tend(u,1,'hatch',0,0,now));
 assert.equal(u.farm.helper,1);
 assert.ok(tend(u,1,'work',0,0,now));
 assert.equal(u.farm.helper,2);
 for(const op of ['travel','helper','stroke','plantAll'])assert.ok(!tend(u,1,op,0,0,now),op);
 u.farm.trip={index:0,ready:now,id:1};
 u=player(reload(u));
 assert.ok(!tend(u,2,'return',0,0,now));
 assert.ok(tend(u,1,'gather',0,0,now+100000));
 assert.ok(tend(u,2,'return',0,0,now+100000));
 assert.equal(u.farm.helper,1)
});

test('A harvest unlocking a floor in the middle of a sweep preserves expanded pots and plants',()=>{
 const u=resident({replant:false,harvests:78,scoreRule:1});
 assert.ok(tend(u,1,'expand',0));
 assert.ok(tend(u,1,'pot',6));
 assert.ok(sweep(u,1,6,8,0,now));
 assert.ok(sweep(u,1,6,7,0,now+60000));
 assert.equal(u.farm.harvests,80);
 assert.equal(tierOf(u.farm,11),0);
 assert.equal(u.farm.pots[potKey(u.farm,9)].rank,1);
 assert.equal(u.farm.plots[11].crop,0);
 assert.equal(u.farm.plots.filter(Boolean).length,1);
 assert.deepEqual(player(reload(u)).farm,u.farm)
});

test('The press, fish and home construction share resources without repeated charges',()=>{
 const u=resident();
 assert.ok(tend(u,1,'millBuild',0,0,now));
 assert.ok(tend(u,1,'press',0,0,now));
 assert.ok(!tend(u,1,'bottle',0,0,now+41999));
 assert.ok(tend(u,1,'bottle',0,0,now+42000));
 assert.ok(tend(u,1,'syrup'));
 u.aquarium=aquarium({pearls:10});
 const t=u.aquarium;
 assert.ok(care(t,'feed',0,now,{farm:u.farm}));
 assert.equal(t.pearls,16);
 assert.equal(condition(t,t.fish[0],now).hunger,0);
 assert.ok(!care(t,'feed',0,now,{farm:u.farm}));
 assert.equal(u.farm.food,3);assert.equal(u.farm.nectar,0);
 const house={area:0,kind:0};
 assert.ok(tend(u,1,'build',1,house));
 assert.ok(!tend(u,1,'build',1,house));
 assert.ok(tend(u,1,'moveBuild',3,{area:0,from:1}));
 assert.equal(u.aquarium.pearls,4);
 assert.equal(player(reload(u)).farm.builds[0][0].slot,3)
});

test('Timed orders expire and watering credits and gifts survive a reload exactly once',()=>{
 const u=resident({stock:Array(9).fill(5)}),before=reload(u);
 const v=visitor(u.farm,now);
 assert.ok(!tend(u,1,'customer',v.turn,0,v.ready));
 assert.ok(tend(u,1,'customer',v.turn,0,now));
 assert.equal(u.farm.visitor,v.turn);
 assert.ok(!tend(u,1,'customer',v.turn,0,now));
 assert.ok(!tend(player(reload(u)),1,'customer',v.turn,0,now+1));
 assert.ok(validEconomy(u,before));
 const gifts=[{kind:'water',id:'1-0000000001'},{kind:'gift',id:'1-aabbccddee'}];
 assert.equal(receiveGifts(u,gifts,now).length,2);
 assert.ok(tend(u,1,'plot',0,0,now));
 assert.equal(u.farm.plots[0].ready,now+45000);
 assert.equal(u.farm.food,2);
 assert.deepEqual(receiveGifts(player(reload(u)),gifts,now),[])
});

test('Blender aquarium models have valid indexed triangles and a lighter mobile mesh',()=>{
 for(const name of Object.keys(reefData).filter(key=>!key.startsWith('small')&&!key.endsWith('L'))){
  const full=sculpted(name,reefData),lite=sculpted(name.startsWith('fish')?name.replace('fish','small'):name+'L',reefData);
  assert.ok(lite.index.count<full.index.count,name);
  for(const g of [full,lite]){
   assert.equal(g.index.count%3,0);
   assert.ok(g.index.array.every(i=>i<g.attributes.position.count));
   assert.ok(g.attributes.normal.array.every(Number.isFinite));g.dispose()
  }
 }
});

test('Only the chosen fish evolves, keeps its bonuses on reload and earns more on a shorter dive',()=>{
 let t=aquarium({fish:[{id:0,meals:21,bond:60}],shells:4,pearls:205},now);
 assert.ok(care(t,'buy',0,now));
 assert.ok(!care(t,'evolve',1,now,{form:1}));
 for(const form of [1,2,3]){
  assert.ok(care(t,'evolve',0,now,{form}));
  const copy=reload(t);
  assert.ok(!care(t,'evolve',0,now,{form}));
  assert.deepEqual(t,copy);
  t=aquarium(copy,now)
 }
 assert.deepEqual(t.fish.map(f=>f.form),[3,0]);
 assert.deepEqual([t.pearls,t.shells],[36,0]);
 assert.ok(care(t,'feed',0,now));
 assert.equal(t.pearls,42);
 assert.ok(care(t,'dive',0,now,{area:0}));
 assert.equal(t.dive.ready,now+50000);
 assert.ok(care(t,'return',0,t.dive.ready));
 assert.equal(t.pearls,58);
 assert.ok(care(t,'place',0,now,{x:.2,z:-1}));
 assert.ok(care(t,'polish',0,now,{rank:2}));
 assert.ok(!care(t,'polish',0,now,{rank:2}));
 assert.ok(care(t,'place',0,now,{move:0,x:.8,z:1}));
 assert.deepEqual(aquarium(reload(t),now).decor,[{type:0,x:.8,z:1,rank:2}]);
 t.egg={id:1,ready:now};t.pearls=100;
 while(t.fish.length<fishLimit(t)-1)assert.ok(care(t,'buy',0,now));
 assert.ok(!care(t,'buy',0,now));assert.ok(care(t,'hatch',0,now))
});

test('Cultivar upgrades and Mist Dragon stack on new sowings, not existing plots. Press upgrades respect batches',()=>{
 let u=resident({stock:[12,4],food:80,hatched:[6],helper:6,fed:{6:65},affection:{6:40},stars:130,replant:false});
 assert.ok(tend(u,6,'plot',0,0,now));
 for(const rank of [1,2,3]){
  assert.ok(tend(u,6,'research',0,rank));
  assert.ok(!tend(u,6,'research',0,rank))
 }
 assert.ok(!tend(u,6,'research',14,1));
 assert.ok(tend(u,6,'mastery',1));assert.ok(!tend(u,6,'mastery',1));
 u=player(reload(u));
 assert.equal(u.farm.stock[0],3);assert.equal(u.farm.food,74);
 assert.equal(u.farm.plots[0].ready,now+52200);
 assert.ok(tend(u,6,'plot',1,0,now));
 assert.equal(u.farm.plots[1].ready,now+37688);
 assert.ok(tend(u,6,'plot',1,0,now+37688));
 assert.equal(u.farm.stock[0],5);assert.deepEqual([u.farm.food,u.farm.crumbs],[74,120]);
 assert.ok(tend(u,6,'millBuild'));
 assert.ok(tend(u,6,'pressUpgrade',1));
 assert.ok(tend(u,6,'press',0,0,now));
 assert.ok(!tend(u,6,'pressUpgrade',2));
 assert.ok(tend(u,6,'bottle',0,0,now+35000));
 assert.ok(tend(u,6,'pressUpgrade',2));
 assert.ok(tend(u,6,'press',0,0,now+35000));
 assert.ok(tend(u,6,'bottle',0,0,now+60000));
 assert.equal(u.farm.pulp,3)
});

test('Legendary dragon requires awakening, building ranks survive moves and trips pay out only once',()=>{
 let u=resident({hatched:[12,14,20],fed:{12:65,14:65,20:65},stars:250,food:250,affection:{12:50,14:50,20:50},
  stock:[0,0,0,0,0,5,0,0,2],harvests:80});
 u.aquarium=aquarium({pearls:70},now);
 for(const k of [12,14,20])assert.ok(tend(u,k,'mastery',1));
 assert.ok(tend(u,14,'mastery',2));
 assert.ok(!tend(u,14,'mastery',3));
 assert.ok(tend(u,14,'awaken'));
 assert.ok(tend(u,14,'mastery',3));
 assert.ok(tend(u,14,'build',0,{area:3,kind:0}));
 assert.ok(tend(u,14,'upgradeBuild',0,{area:3,rank:2}));
 assert.ok(!tend(u,14,'upgradeBuild',0,{area:3,rank:2}));
 assert.ok(tend(u,14,'moveBuild',2,{area:3,from:0}));
 assert.ok(tend(u,14,'work',3,0,now));
 assert.ok(!tend(u,14,'upgradeBuild',2,{area:3,rank:3}));
 u=player(reload(u));
 const stars=u.farm.stars;
 assert.equal(u.farm.builds[3][0].rank,2);assert.equal(u.aquarium.pearls,46);
 assert.ok(tend(u,14,'gather',3,0,u.farm.homes[3][0].ready));
 assert.equal(u.farm.stars,stars+homeYield(3,10,14,true).stars+6+2);
 const seeds=u.farm.seeds;
 // The meadow trip takes 144 s. Pet 12 has the faster expedition skill.
 for(const [k,seconds] of [[12,110],[20,144]]){
  const back=now+seconds*1000;
  assert.ok(tend(u,k,'travel',0,0,now));
  assert.ok(!tend(u,k,'mastery',2));
  assert.ok(!tend(u,k,'return',0,0,back-1));
  assert.ok(tend(u,k,'return',0,0,back));
  assert.ok(!tend(u,k,'return',0,0,back))
 }
 assert.equal(u.farm.seeds,seeds+3);
 assert.equal(u.aquarium.pearls,50)
});
