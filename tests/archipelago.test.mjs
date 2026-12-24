import {test} from 'node:test';
import assert from 'node:assert/strict';
import {gardenState,tend,sweep,tiers,receiveGifts} from '../public/farm.js';
import {aquarium,filtration,schoolMeal,mealCount,reefMilestones} from '../public/aquarium.js';
import {changeSeason,fishAction} from '../public/world.js';
import {dishes} from '../public/fish-food.js';
import {validWorld} from '../worker/world.js';

const now=1800000010000;
const copy=v=>JSON.parse(JSON.stringify(v));
function replay(before,user,end=now){
 const {_steps:events,...next}=copy(user);
 return validWorld(null,'test',before,next,events,end,now)
}

test('Carrots alone stop at two terraces. Meeting objectives never shifts the extra pots',()=>{
 const user={farm:gardenState({harvests:79,scoreRule:1,expanded:[0],plots:Array(6).fill(null).concat({crop:1,ready:now+80000})})};
 assert.ok(tend(user,0,'plot',0,0,now));
 assert.ok(tend(user,0,'plot',0,0,now+60000));
 assert.equal(tiers(user.farm),2);
 assert.ok(tend(user,0,'breed',0,0,now+60000));
 assert.ok(tend(user,0,'hatch',0,0,now+108000));
 assert.equal(tiers(user.farm),3);
 assert.equal(user.farm.plots[9].crop,1);
 assert.equal(tiers(gardenState({harvests:75})),5);
 const newGarden=gardenState({harvests:81,opened:2});
 assert.equal(tiers(gardenState(copy(newGarden))),2)
});

test('A pantry holds bread and jam across saves, then a shipment spends both exactly once',async()=>{
 const before={farm:gardenState({stock:[0,2,0,0,0,0,2],harvests:6})};
 let user={...copy(before),_steps:[]};
 for(const i of [1,4])assert.ok(tend(user,0,'cook',i,0,now));
 // Jam takes 30 s, then bread takes 24 s in the same oven.
 const at=now+54000;
 assert.ok(tend(user,0,'take',0,0,at));
 user=copy(user);
 assert.equal(user.farm.goods[1],1);
 assert.equal(user.farm.goods[4],1);
 assert.ok(tend(user,0,'crate',0,0,at));
 assert.equal(tend(user,0,'crate',0,0,at),false);
 assert.equal(tend(user,0,'serve',1,0,at),false);
 assert.equal(user.aquarium.pearls,8);assert.equal(user.farm.stars,5);
 assert.ok(await replay(before,user,at))
});

test('Gilding an existing pet keeps its levels, and repeated care has a per-game cooldown',()=>{
 const user={farm:gardenState({nursery:2,hatched:[6],fed:{6:20},harvests:25,stock:[0,0,0,0,0,5]})};
 assert.ok(tend(user,6,'brush',0,0,now));
 assert.equal(tend(user,6,'brush',0,0,now+1),false);
 assert.ok(tend(user,6,'bath',0,0,now+1));
 let time=now;
 for(let n=0;n<5;n++){
  assert.ok(!tend(user,6,'gild',0,0,time));
  assert.ok(tend(user,6,'work',3,0,time));
  time=user.farm.homes[3][0].ready;
  assert.ok(tend(user,6,'gather',3,0,time))
 }
 assert.ok(tend(user,6,'gild',0,0,time));assert.ok(!tend(user,6,'gild',0,0,time));
 assert.equal(user.farm.fed[6],20);
 assert.deepEqual(gardenState(copy(user.farm)).variants,[6])
});

test('Breeding carries the most bonded parent and can be replayed on the Worker',async()=>{
 const before={farm:gardenState({harvests:12,stars:5,nursery:2,hatched:[1,2],fed:{1:2,2:2},affection:{2:8}})};
 const user={...copy(before),_steps:[]};
 assert.ok(tend(user,1,'breed',5,0,now));
 assert.ok(tend(user,1,'hatch',0,0,now+432000));
 assert.equal(user.farm.kin[6],2);
 assert.ok(await replay(before,user,now+432000))
});

test('A full island can be rearranged without losing a purchased upgrade or charging twice',async()=>{
 const before={farm:gardenState({nursery:2,hatched:[1,2,3],lodges:[{rank:3,start:now}]}),aquarium:aquarium({pearls:500})};
 const u={...copy(before),_steps:[]};
 for(let i=0;i<12;i++)assert.ok(tend(u,1,'build',i,{area:0,kind:1},now));
 assert.ok(tend(u,1,'upgradeBuild',0,{area:0,rank:2},now));
 assert.ok(tend(u,1,'storeBuild',0,{area:0},now));
 assert.ok(tend(u,1,'build',0,{area:0,kind:0},now));
 assert.ok(tend(u,1,'storeBuild',1,{area:0},now));
 const balance=u.aquarium.pearls;
 assert.ok(tend(u,1,'restoreBuild',0,{area:0},now));
 assert.equal(u.farm.builds[0].at(-1).rank,2);
 assert.equal(u.aquarium.pearls,balance);
 assert.ok(await replay(before,u))
});

test('One filter cycle feeds the whole tank in four actions, preserving reserved fish and syrup choices',async()=>{
 const before={farm:gardenState({food:5*dishes[1].garden,nectar:3}),aquarium:aquarium({version:2,rank:3,fish:Array.from({length:20},(_,key)=>({key,id:key%15,form:2,mark:1}))})};
 const user={...copy(before),_steps:[]},tank=user.aquarium;
 assert.equal(filtration(tank),20);
 assert.equal(schoolMeal(tank,now,2).length,2);
 assert.ok(fishAction(user,'school',5,{rich:true,syrup:false},now));
 assert.equal(user.farm.food,0);assert.equal(user.farm.nectar,3);
 for(let i=0;i<3;i++)assert.ok(fishAction(user,'school',5,{},now));
 assert.equal(schoolMeal(tank,now+300000).length,0);
 assert.ok(fishAction(user,'shelter',1,{},now));
 assert.ok(fishAction(user,'release',1,{},now));
 assert.equal(tank.fish.at(-1).form,2);
 assert.equal(tank.fish.at(-1).mark,1);
 assert.ok(await replay(before,user));
 tank.pearls+=20;assert.ok(!await replay(before,user))
});

test('Farm sweeps, gifts and timer guards can be validated without player database writes',async()=>{
 const user={_steps:[]};
 assert.ok(sweep(user,0,0,2,0,now));
 assert.ok(sweep(user,0,0,2,0,now+60000));
 assert.ok(await replay(null,user,now+60000));
 const item={id:'20000-0123456789',kind:'gift'};
 receiveGifts(user,[item],now+60000);
 const db={prepare:()=>({bind:()=>({first:async()=>({mail:JSON.stringify([JSON.stringify(item)])})})})};
 const {_steps:steps,...data}=copy(user);
 assert.ok(await validWorld(db,'1',null,data,steps,now+60000,now));
 steps[3][0]=now;
 assert.ok(!await validWorld(db,'1',null,data,steps,now+60000,now));
 assert.ok(!await validWorld(null,'1',null,{farm:{stars:10},aquarium:{pearls:20}}))
});

test('An aquarium can save new decorations and unhatched eggs before reopening the tank',async()=>{
 const before={aquarium:aquarium({version:2,pearls:100,fish:[{id:0,key:0,meals:3},{id:1,key:1,meals:3}]})};
 const user={...copy(before),_steps:[]};
 assert.ok(fishAction(user,'place',0,{x:.4,z:-.6},now));
 assert.ok(await replay(before,user));
 assert.ok(fishAction(user,'breed',0,{mate:1},now));
 assert.ok(await replay(before,user));
 user.aquarium.egg.ready-=1000;
 assert.ok(!await replay(before,user))
});

test('A small clock offset on a phone does not block a meal or the next cloud save',async()=>{
 const user={_steps:[]};
 assert.ok(fishAction(user,'feed',0,{},now+3000));
 assert.ok(await replay(null,user));
 const {_steps,...data}=copy(user);
 assert.ok(await replay(data,{...data,_steps:[]},now+1000));
 assert.ok(!await replay(null,user,now-60000))
});

test('Sweeping an extra row across a terrace unlock matches individual harvests and replay order',()=>{
 const ripe={crop:0,start:now-17000,ready:now-2000};
 const batch={_steps:[],farm:gardenState({nursery:2,hatched:[1],harvests:79,scoreRule:1,expanded:[0],
  plots:[...Array(6).fill(null),ripe,ripe,ripe]})};
 const single=structuredClone(batch);
 assert.ok(sweep(batch,0,8,6,0,now));
 assert.equal(tiers(batch.farm),3);
 // The first pick opens three ordinary slots before the remaining extra pots.
 for(const i of [8,10,9])assert.ok(tend(single,0,'plot',i,0,now));
 assert.deepEqual(batch,single)
});

test('A fresh season is shared by the farm, hatchery and aquarium and can only start once',async()=>{
 const before={coins:500,xp:48,look:Array(52).fill(0),worldSeq:24,worldAt:now-1000,petNames:{1:'Bông'},
  farm:gardenState({nursery:2,hatched:[1],helper:1,harvests:22,stars:71,mail:['old']}),
  aquarium:aquarium({version:2,fish:[{id:3,key:3,meals:10}],next:4,pearls:133})};
 before.look[32]=1;
 const user={...copy(before),_steps:[]};
 assert.ok(changeSeason(user,false,now));
 assert.equal(user.worldSeq,25);assert.deepEqual(user.farm.mail,['old']);
 assert.equal(user.look[32],0);assert.equal(user.coins,500);assert.equal(user.xp,48);
 assert.equal(user.farm.harvests,0);assert.equal(user.farm.hatched.length,0);
 assert.equal(user.aquarium.pearls,0);assert.deepEqual(user.aquarium.fish.map(f=>f.id),[0]);
 assert.ok(!changeSeason(user,false,now));
 assert.ok(tend(user,0,'breed',0,0,now));
 assert.ok(fishAction(user,'feed',0,{},now));
 assert.ok(await replay(before,user));
 const spoof=copy(user);spoof.islandArchive.farm.stars++;
 assert.equal(await replay(before,spoof),false);
 const current=copy(user);delete current._steps;
 user._steps=[];
 assert.ok(changeSeason(user,true,now));
 assert.ok(await replay(current,user));
 assert.equal(user.islandArchive,undefined);
 assert.deepEqual(user.farm,before.farm);assert.deepEqual(user.aquarium,before.aquarium);
 assert.equal(user.look[32],1);assert.equal(user.petNames[1],'Bông');
 assert.ok(!changeSeason(user,true,now));assert.ok(!changeSeason(user,false,now))
});

test('Starting from an empty save has no archive, and milestones do not disappear after spending',async()=>{
 const user={_steps:[]};
 assert.ok(changeSeason(user,false,now));
 assert.equal(user.islandArchive,undefined);
 const t=user.aquarium;
 assert.equal(reefMilestones(t),0);
 assert.ok(fishAction(user,'feed',0,{},now));
 assert.equal(reefMilestones(t),1);
 assert.ok(fishAction(user,'feed',0,{},now+300000));
 assert.equal(reefMilestones(t),3);
 // Plain pellets pay 2 pearls a meal, so the third one affords a clownfish.
 assert.ok(!fishAction(user,'buy',0,{},now+300000));
 assert.ok(fishAction(user,'feed',0,{},now+600000));
 assert.equal(reefMilestones(t),3);
 assert.ok(fishAction(user,'buy',0,{},now+600000));
 assert.equal(t.pearls,1);
 assert.equal(reefMilestones(t),7);
 assert.ok(await replay(null,user,now+600000));
 assert.equal(reefMilestones(aquarium({pearls:12})),11);
 assert.equal(reefMilestones(t,11),15);
 assert.equal(reefMilestones(aquarium({version:2,fish:[{id:1,key:0,meals:3},{id:0,key:1,meals:3}]})),31)
});

test('Aquarium shortcut count matches the fish that will eat, including dives and full tanks',()=>{
 const tank={rank:3,fish:Array.from({length:20},(_,key)=>({id:key%10,key,fed:key<16?now:0}))};
 for(const dive of [null,{key:18}])for(const dirt of [0,17,19,20]){
  Object.assign(tank,{dive,dirt});
  for(const time of [now,now+900000])for(const stock of [0,1,2,5,Infinity]){
   assert.equal(mealCount(tank,time,stock),schoolMeal(tank,time,stock).length)
  }
 }
});
