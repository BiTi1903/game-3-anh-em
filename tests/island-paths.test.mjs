import test from 'node:test';
import assert from 'node:assert/strict';
import {aquarium,species,mealCount,diveDuration,diveReward,diveShells,fishBonus} from '../public/aquarium.js';
import {fishPower} from '../public/fish-powers.js';
import {feedRule,foodStock,refillMs} from '../public/fish-food.js';
import {fishAction} from '../public/world.js';
import {validWorld} from '../worker/world.js';
import {gardenState,tend,gardenRank,tierRows,tierOf,rowOf,rowStart,potKey,expansionPlan,
 habitats,islandStatus,islandPrize,unlockedIsland} from '../public/farm.js';
import {animals,stickerProgress} from '../public/sticker-book.js';
import {sticker} from '../public/stickers.js';

const now=1800000010000;
const start=base=>({...structuredClone(base),_steps:[]});
const replay=(base,{_steps,...save},end=now)=>validWorld(null,'test',base,save,_steps,end,now);
test('Food runs out, refills with elapsed time and preserves purchased and earned portions across reloads',async()=>{
 const base={farm:gardenState(),aquarium:aquarium({version:2,pearls:12,rations:{rule:feedRule,free:5},fish:Array.from({length:6},(_,key)=>({key,id:key}))},now)};
 const user=start(base),tank=user.aquarium;
 const act=(op,n=0,time=now)=>fishAction(user,op,n,{},time);
 assert.ok(act('school',5));assert.ok(act('clean'));
 assert.equal(mealCount(tank,now),0);
 const unchanged=structuredClone(user);
 assert.equal(act('feed',5),false);assert.deepEqual(user,unchanged);
 assert.equal(foodStock(aquarium(tank,now+refillMs()),now+refillMs()).total,1);
 const pearls=tank.pearls;
 assert.ok(act('pack'));assert.equal(tank.pearls,pearls-10);
 assert.ok(act('fishTask'));assert.equal(act('fishTask'),false);
 assert.deepEqual(tank.rations.stock,[10,0,0,0]);
 assert.ok(act('feed',5));assert.equal(tank.rations.stock[0],9);
 assert.equal(foodStock(tank,now+10*refillMs()).total,19);
 assert.equal(act('fishTask',0,now+86400000),false);
 assert.ok(await replay(base,user));
 tank.rations.stock[0]++;
 assert.equal(await replay(base,user),false)
});
test('All final fish forms retain distinct powers, timed dives and rewards',async()=>{
 const names=new Set(),benefits=new Set();
 for(const id of species.keys()){
  const base={aquarium:aquarium({version:2,rank:3,pearls:1500,shells:12,fish:[{id,key:0,form:3,bond:65,meals:15},{id:0,key:1}]},now)};
  const user=start(base),t=user.aquarium,f=t.fish[0],power=fishPower(id);
  names.add(power.name);benefits.add(power.label);
  assert.ok(fishAction(user,'evolve',0,{form:4},now));
  assert.equal(aquarium(t,now).fish[0].form,4);
  assert.equal(fishBonus(f),5+power.meal);
  const {pearls,shells}=t;
  assert.ok(fishAction(user,'dive',0,{area:0},now));
  const end=now+1000*diveDuration(f,0);
  assert.equal(t.dive.ready,end);
  assert.equal(fishAction(user,'return',0,{},end-1),false);
  assert.ok(fishAction(user,'return',0,{},end));
  assert.equal(t.pearls-pearls,diveReward(f,0));
  assert.equal(t.shells-shells,diveShells(f,0));
  assert.ok(await replay(base,user,end))
 }
 assert.equal(names.size,species.length);assert.equal(benefits.size,species.length)
});
test('Resident gates, completed jobs and distinct bonuses apply to all four islands',async()=>{
 for(const [area,h] of habitats.entries()){
  assert.equal(unlockedIsland(gardenState(),area),area===0);
  const lodges=[];lodges[area]={rank:3,start:now};
  const data={nursery:2,harvests:100,hatched:h.pets.slice(0,5),stars:150,jobs:7,lodges};
  const poor={farm:gardenState(data)},pet=h.pets[0];
  assert.equal(tend(poor,pet,'buildIsland',area,0,now),false);
  assert.equal(poor.farm.stars,150);
  const base={farm:gardenState({...data,jobs:20})},user=start(base);
  const prize=()=>islandPrize(user.farm,area,pet,1,false);
  assert.ok(unlockedIsland(user.farm,area));
  const seconds=prize().seconds;
  assert.ok(tend(user,pet,'buildIsland',area,0,now));
  const four=prize();
  assert.equal(four.seconds,Math.ceil(seconds*.8));
  assert.ok(tend(user,pet,'buildIsland',area,0,now));
  const five=prize();
  assert.deepEqual(['food','seeds','stars'].map(k=>five[k]-four[k]),[[2,0,0],[0,2,0],[0,0,3],[0,1,2]][area]);
  assert.equal(user.farm.stars,0);
  const stat=islandStatus(user.farm,area,now);
  assert.equal(stat.slots,12);assert.equal(stat.rank,5);
  assert.equal(stat.canUpgrade,false);
  assert.ok(await replay(base,user))
 }
});
test('Farm levels open up to 12 pots per tier without remapping existing rows, upgrades or crops',async()=>{
 const original={harvests:24,stars:1000,expanded:[1,0],pots:{15:{rank:2,style:3}}};
 const tooEarly={farm:gardenState(original)};
 assert.equal(gardenRank(tooEarly.farm),2);
 assert.equal(tend(tooEarly,0,'expand',5,0,now),false);
 assert.equal(tooEarly.farm.stars,1000);
 const base={farm:gardenState({...original,harvests:100,barn:6})},user=start(base);
 for(const n of [4,2,0,3,1]){
  while(tierRows(user.farm,n)<4){
   const plan=expansionPlan(user.farm,n);
   assert.ok(tend(user,0,'expand',plan.id,0,now));
   assert.equal(tend(user,0,'expand',plan.id,0,now),false);
   const end=user.farm.plots.length-1;
   assert.equal(tierOf(user.farm,end),n);
   assert.equal(rowOf(user.farm,end),plan.row);
   assert.ok(tend(user,0,'plot',end,n,now));
   assert.ok(tend(user,0,'pot',end,0,now))
  }
  assert.equal(expansionPlan(user.farm,n),null)
 }
 const f=gardenState(user.farm);
 assert.equal(f.plots.length,60);
 assert.equal(new Set(f.plots.map((_,i)=>potKey(f,i))).size,60);
 assert.equal(f.pots[potKey(f,rowStart(f,0,1))].style,3);
 for(let n=0;n<5;n++){
  const i=rowStart(f,n,3)+2;
  assert.equal(f.plots[i].crop,n);
  assert.equal(f.pots[potKey(f,i)].rank,1)
 }
 assert.ok(await replay(base,user))
});
test('Each animal sticker has distinct original artwork and requires its own milestone',()=>{
 const art=new Set();
 for(const a of animals){
  assert.equal(stickerProgress({},a).open,false);
  const value=['seen','hatched','awakened'].includes(a.field)?Array.from({length:a.goal},(_,i)=>i+1):a.goal;
  const record={[a.field]:value};
  assert.ok(stickerProgress({farm:record,aquarium:record},a).open);
  art.add(sticker(a.key).split('<g ')[1])
 }
 assert.equal(art.size,12)
});
