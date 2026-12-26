import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {player} from '../public/player.js';
import {eggs,farmDay,gardenState,tend} from '../public/farm.js';
import {eggBill,eggsLeft,giftReady,mystery,oddsOf,reachesEggs,rollEgg,unmet} from '../public/mystery-egg.js';
import {petGrade} from '../public/pet-traits.js';
import {advanceTasks,missions} from '../public/growth.js';
import {gameDate} from '../public/clock.js';
import {withNumbers} from '../public/numbers.js';
import {mergeProgress,rescueCopies} from '../public/save-merge.js';
import {validEconomy} from '../worker/economy.js';
import {issueSession,siteKey,mac} from '../worker/access.js';
import {origin,sandbox} from './fixtures/admin-sandbox.mjs';

const copy=o=>JSON.parse(JSON.stringify(o)),now=Date.now(),day=farmDay(now);
const garden={nursery:2,hatched:[1,2],helper:1,harvests:40,fed:{1:4,2:4}};
const keeper=(extra={},farm={})=>player({coins:5000,farm:{...garden,...farm},...extra});
const daysMissions=n=>({daily:{date:gameDate(now),claimed:[],done:Array.from({length:n},(_,i)=>'m'+i)},tasksDone:n});

test('The rates on the card are the rates of the roll, and they add up to 100',()=>{
 assert.equal(Math.round([0,1,2,3,4].reduce((n,g)=>n+oddsOf(g),0)),100);
 withNumbers({'pets.mystery.odds.0':0,'pets.mystery.odds.1':0,'pets.mystery.odds.2':0,'pets.mystery.odds.3':3,'pets.mystery.odds.4':1},()=>{
  assert.deepEqual([0,1,2,3,4].map(oddsOf),[0,0,0,75,25]);
  const f=gardenState(garden);
  assert.equal(rollEgg(f,()=>0).grade,3);assert.equal(rollEgg(f,()=>.74).grade,3);assert.equal(rollEgg(f,()=>.76).grade,4)
 });
 // Even a table of zeros gives a pet.
 withNumbers(Object.fromEntries([0,1,2,3,4].map(i=>['pets.mystery.odds.'+i,0])),()=>{
  assert.deepEqual([0,1,2,3,4].map(oddsOf),[100,0,0,0,0]);
  assert.equal(rollEgg(gardenState(garden),()=>.5).grade,0)
 })
});

test('A roll never repeats a pet, nor the one that is already in the nest',()=>{
 const index=eggs.findIndex(e=>e.grade===0&&!garden.hatched.includes(e.pet));
 const f=gardenState({...garden,nest:{index,ready:now+5e5}}),seen=new Set();
 for(let i=0;i<4000;i++){const {pet,grade}=rollEgg(f,Math.random);assert.equal(petGrade(pet),grade);seen.add(pet)}
 assert.ok(!seen.has(eggs[index].pet));for(const pet of garden.hatched)assert.ok(!seen.has(pet));
 assert.equal(unmet(f).length,eggs.length-3)
});

test('Eggs are sold up to the daily limit, only for enough gold, and sold again the next day',()=>{
 const u=keeper();
 assert.equal(tend(keeper({coins:mystery.price-1}),0,'buyEgg',0,0,now),false);
 for(let i=1;i<=mystery.daily;i++){
  assert.ok(tend(u,0,'buyEgg',0,0,now));
  assert.equal(u.coins,5000-i*mystery.price);assert.equal(eggsLeft(u.farm,day),mystery.daily-i)
 }
 assert.equal(tend(u,0,'buyEgg',0,0,now),false);
 assert.deepEqual(gardenState(copy(u.farm)).mystery,{eggs:mystery.daily,bought:mystery.daily,gifted:0,grade:0});
 assert.ok(tend(u,0,'buyEgg',0,0,now+86400000));assert.equal(u.farm.mystery.eggs,mystery.daily+1);
 withNumbers({'pets.mystery.daily':0},()=>assert.equal(tend(keeper(),0,'buyEgg',0,0,now),false));
 // The card waits for the first pet, as the hatchery does.
 assert.equal(reachesEggs(gardenState({})),false);assert.equal(tend(player({coins:5000}),0,'buyEgg',0,0,now),false)
});

test('Missions of today give one egg, once',()=>{
 const few=keeper(daysMissions(mystery.missions-1)),u=keeper(daysMissions(mystery.missions));
 assert.equal(giftReady(few,day),false);assert.equal(tend(few,0,'questEgg',0,0,now),false);
 assert.ok(giftReady(u,day));assert.ok(tend(u,0,'questEgg',0,0,now));
 assert.equal(u.farm.mystery.eggs,mystery.gift);assert.equal(u.coins,5000);
 assert.equal(giftReady(u,day),false);assert.equal(tend(u,0,'questEgg',0,0,now),false);
 // Yesterday's work does not count today.
 assert.equal(tend(keeper(daysMissions(9)),0,'questEgg',0,0,now+86400000),false)
});

test('Real missions fill the same counter',()=>{
 const u=keeper();
 for(const [key,,target] of missions.slice(0,mystery.missions)){
  assert.equal(giftReady(u,day),false);advanceTasks(u,{[key]:target},gameDate(now))
 }
 assert.equal(u.daily.done.length,mystery.missions);assert.ok(giftReady(u,day))
});

test('Opening gives a new pet at once, and stars when its grade is complete',()=>{
 const only=g=>Object.fromEntries([0,1,2,3,4].map(i=>['pets.mystery.odds.'+i,i===g?100:0]));
 const u=keeper({},{mystery:{eggs:2,bought:2,gifted:0,grade:0}});
 assert.equal(tend(keeper(),0,'openEgg',0,0,now),false);
 withNumbers(only(4),()=>assert.ok(tend(u,0,'openEgg',0,0,now)));
 const pet=u.farm.hatched.at(-1);
 assert.equal(u.farm.hatched.length,3);assert.equal(petGrade(pet),4);assert.equal(u.farm.mystery.eggs,1);
 assert.equal(u.farm.adopted[pet],now);assert.ok(!u.farm.nest);
 // All of the first grade are home.
 const common=eggs.filter(e=>e.grade===0).map(e=>e.pet),full=keeper({},{hatched:common,mystery:{eggs:1,bought:1,gifted:0,grade:0}}),stars=full.farm.stars,xp=full.xp;
 withNumbers(only(0),()=>assert.ok(tend(full,0,'openEgg',0,0,now)));
 assert.equal(full.farm.hatched.length,common.length);assert.equal(full.farm.stars,stars+mystery.again[0]);assert.equal(full.xp,xp);
 // A hatched relic is worth more in the nest, so it stays.
 const lucky=keeper({},{relics:1,mystery:{eggs:1,bought:1,gifted:0,grade:0}});
 assert.ok(tend(lucky,0,'openEgg',0,0,now));assert.equal(lucky.farm.relics,1)
});

test('The server charges every egg and asks for the missions behind a gift',()=>{
 const prev=copy(keeper()),next=copy(prev);
 next.farm.mystery={eggs:2,bought:2,gifted:0,grade:0};
 assert.equal(eggBill(next,prev),2*mystery.price);
 assert.equal(validEconomy(next,prev),false);
 next.coins-=2*mystery.price-1;assert.equal(validEconomy(next,prev),false);
 next.coins--;assert.ok(validEconomy(next,prev));
 const gift=copy(prev);gift.farm.mystery={eggs:1,bought:0,gifted:1,grade:0};
 assert.equal(validEconomy(gift,prev),false);
 gift.tasksDone=mystery.missions;assert.ok(validEconomy(gift,prev));
 // Counters only go up, and an older page that leaves them out owes nothing.
 assert.equal(eggBill(prev,next),0);
 assert.equal(eggBill({farm:{mystery:{bought:1,gifted:0}}},next),null);
 assert.equal(eggBill({farm:{mystery:{bought:2.5,gifted:0}}},next),null)
});

test('A gift does not count the same missions twice across saves',()=>{
 const five=mystery.missions,done=copy(keeper({...daysMissions(five)},{log:{day}}));
 const taken=copy(done);taken.farm.mystery={eggs:1,bought:0,gifted:1,grade:0};taken.farm.log.gift=true;
 assert.equal(eggBill(taken,done),0);
 const twice=copy(taken);twice.farm.mystery.gifted=2;
 assert.equal(eggBill(twice,taken),null)
});

test('Admin sets the price and the limit, the server follows, and a forged page is refused',async()=>{
 const {sql,db,post,call,approve}=await sandbox();approve();
 const site=await siteKey(db),id=await mac(site,'account:hoa'),session=await issueSession(site,id);
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(keeper()),now);
 const row=()=>sql.prepare('SELECT rev,data FROM player_saves WHERE id=?').get(id);
 async function save(numbers,config,play){
  const {rev,data:raw}=row(),user={...player(JSON.parse(raw)),_steps:[]};
  withNumbers(numbers,()=>play(user));
  const {_steps:steps,...data}=copy(user);
  return {...await post({op:'save',rev,data,steps,config},'profile',origin,session),user}
 }
 const home=await call('home'),group=home.numbers.find(g=>g.title==='Trứng bí ẩn');
 assert.equal(group.area,'pets');
 for(const [key,base] of [['price',1000],['daily',3],['missions',5],['gift',1],['odds.0',45],['odds.4',2],['again.4',120]])
  assert.equal(group.fields.find(f=>f.id==='pets.mystery.'+key)?.base,base,key);
 const buy=u=>assert.ok(tend(u,0,'buyEgg')),open=u=>assert.ok(tend(u,0,'openEgg'));
 let r=await save({},0,u=>{buy(u);open(u)});
 assert.equal(r.status,200);
 let kept=JSON.parse(row().data);
 assert.equal(kept.coins,4000);assert.equal(kept.farm.hatched.length+(kept.farm.stars?1:0),3);
 assert.deepEqual(kept.farm.hatched,r.user.farm.hatched);
 // A dearer egg from the next revision on.
 const cheap={'pets.mystery.price':1500,'pets.mystery.daily':2};
 assert.equal((await call('publish',{rev:0,settings:{...home.settings,numbers:cheap}})).rev,1);
 r=await save(cheap,1,buy);assert.equal(r.status,200);
 kept=JSON.parse(row().data);assert.equal(kept.coins,2500);assert.equal(kept.farm.log.eggs,2);
 for(const forge of [
  u=>{buy(u);u.coins+=1500},
  u=>{u.farm.mystery.eggs=50},
  u=>{u.farm.hatched.push(eggs.at(-1).pet)},
  u=>{u._steps.push([Date.now(),0,'questEgg',0,0])}
 ]){
  const before=row();
  await save({'pets.mystery.daily':9},1,forge);
  const after=JSON.parse(row().data);
  assert.equal(after.coins,2500);assert.deepEqual(after.farm.mystery,JSON.parse(before.data).farm.mystery);assert.equal(after.farm.hatched.length,kept.farm.hatched.length)
 }
});

test('An older page that does not know the eggs keeps them',async()=>{
 const {sql,db,post}=await sandbox(),site=await siteKey(db),id=await mac(site,'account:hoa'),session=await issueSession(site,id);
 const mine={eggs:1,bought:2,gifted:1,grade:3};
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify(keeper({},{mystery:mine,log:{day,eggs:2,gift:true}})),now);
 const row=()=>sql.prepare('SELECT rev,data FROM player_saves WHERE id=?').get(id);
 const user=JSON.parse(row().data);delete user.farm.mystery;delete user.farm.log.eggs;delete user.farm.log.gift;user.name='Hoa';
 assert.equal((await post({op:'save',rev:row().rev,data:user,steps:[]},'profile',origin,session)).status,200);
 const {farm,name}=JSON.parse(row().data);
 assert.equal(name,'Hoa');assert.deepEqual(farm.mystery,mine);assert.equal(farm.log.eggs,2);assert.equal(farm.log.gift,true)
});

test('Two devices never split an egg from the gold that paid for it',()=>{
 const base=copy(keeper()),local={...copy(base),_steps:[]};
 assert.ok(tend(local,0,'buyEgg',0,0,now));
 const {_steps:steps,...data}=copy(local);
 // Only the purse moved on the other device: neither half goes in by itself.
 const remote={...copy(base),coins:base.coins+70};
 assert.equal(mergeProgress(base,data,remote,steps),null);
 const renamed={...copy(base),name:'Mây'},merged=mergeProgress(base,data,renamed,steps);
 assert.equal(merged.data.coins,base.coins-mystery.price);assert.equal(merged.data.farm.mystery.eggs,1);assert.equal(merged.data.name,'Mây');
 // Every copy offered after a refusal is one the server can accept.
 for(const {data:copyOf} of rescueCopies({base,data,steps},base))
  assert.equal(base.coins-copyOf.coins,eggBill(copyOf,base))
});

test('Clothes are bought in the wardrobe: no way leads to the removed shop',()=>{
 const read=f=>readFileSync(new URL('../public/'+f,import.meta.url),'utf8');
 assert.doesNotMatch(read('index.html'),/data-act="store"|shopGold/);
 for(const file of ['island.js','lobby-actions.js','lobby-panels.js'])assert.doesNotMatch(read(file),/openEditor\('store'\)|act\('store'/);
 assert.doesNotMatch(read('doll.js'),/goStore|storeView/);
 assert.match(read('doll.js'),/confirmPurchase/)
});
