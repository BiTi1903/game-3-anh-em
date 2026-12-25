import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Scene} from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {animatePet,petAction,petFrame,petLine,petGrowth} from '../public/pets.js';
import {offer,options} from '../public/closet.js';
import {petGrade} from '../public/pet-traits.js';

test('Each companion unlocks only by hatching, fits the viewer and reacts after scene batching',t=>{
 const now=2000;
 t.mock.method(performance,'now',()=>now);
 const scene=new Scene(),s=studio(),pets=options.find(o=>o.slot===32).list;
 assert.equal(petAction(scene),false);
 const empty=s.petModel(scene,0);
 assert.equal(empty.children.length,0);
 empty.removeFromParent();
 for(let id=1;id<pets.length;id++){
  const {owned}=offer({hero:0},32,id);
  assert.equal(owned,false,pets[id]);
  assert.equal(offer({hero:0,tasksDone:5000,xp:99999},32,id).owned,false);
  assert.ok(offer({hero:0,farm:{nursery:2,hatched:[id]}},32,id).owned);
  const pet=s.petModel(scene,id);
  s.batch(scene);
  assert.equal(pet.animated,true);
  assert.equal(petAction(pet,'invalid'),false);
  animatePet(scene,now+675);
  const resting=new Box3().setFromObject(pet,true);
  for(const action of ['pet','play']){
   assert.equal(petAction(scene,action),true);
   animatePet(scene,now+675);
   const bounds=new Box3().setFromObject(pet,true);
   assert.ok(!bounds.isEmpty());
   const [y,span]=petFrame(id);
   if(id<8){
    assert.ok(bounds.min.y>=-.355&&bounds.max.y<=.465,pets[id]);
    assert.ok(bounds.min.x>=-.38&&bounds.max.x<=.38,pets[id])
   }
   assert.ok(bounds.min.x>=-span&&bounds.max.x<=span,pets[id]);
   assert.ok(bounds.min.y>=y-span&&bounds.max.y<=y+span,pets[id]);
   scene.traverseVisible(m=>assert.ok(m.matrixWorld.elements.every(Number.isFinite)));
   assert.ok(!bounds.equals(resting));
   animatePet(scene,now+1500);
   assert.deepEqual(pet.position.toArray(),[0,0,0])
  }
  s.clear(pet);pet.removeFromParent()
 }
 s.dispose(scene)
});

test('Pet evolution follows feeding progress for every companion and does not alter old outfit slots',async()=>{
 const {player}=await import('../public/player.js');
 const scene=new Scene(),s=studio();
 for(const [grade,food] of [[0,0],[1,2],[3,9],[5,20],[8,50],[9,65],[10,65]]){
  const stage=petGrowth(grade);
  const look=Array(51).fill(0);look[32]=1;
  const u=player({xp:99999,look,farm:{nursery:2,hatched:[1],fed:{1:food},awakened:grade===10?[1]:[]}});
  assert.equal(u.look[51],grade);
  for(let id=1;id<options[32-7].list.length;id++){
   const pet=s.petModel(scene,id,grade);
   pet.animate(.53);
   assert.equal(pet.scale.x,petGrade(id)===4?(1.36+.128*stage)*2:id>=16?1.36+.128*stage:([2.26,1.82,1.68,1.53][id-8]||1)+.165*stage);
   const [y,span]=petFrame(id,grade);
   const bounds=new Box3().setFromObject(pet,true);
   if(id<8)assert.ok(bounds.max.y<.85);
   assert.ok(bounds.min.y>=y-span&&bounds.max.y<=y+span,options[32-7].list[id]);
   assert.ok(bounds.min.x>=-span&&bounds.max.x<=span,options[32-7].list[id]);
   s.clear(pet);pet.removeFromParent()
  }
 }
 s.dispose(scene)
});

test('Companion lines cycle without adjacent repeats, even across refills',()=>{
 assert.equal(petLine(0),'');
 for(let id=1;id<options[32-7].list.length;id++){
  const lines=Array.from({length:70},()=>petLine(id));
  assert.equal(new Set(lines.slice(0,25)).size,25);
  for(let i=1;i<lines.length;i++)assert.notEqual(lines[i],lines[i-1])
 }
});

test('Saved crops mature once and individual pet levels unlock farming skills, paying EXP but no coins',async()=>{
 const {player,evolution}=await import('../public/player.js');
 const {tend,petLevel}=await import('../public/farm.js');
 let u=player({farm:{nursery:2,hatched:[1]}}),t=1000;
 const plot=(i,c=0)=>tend(u,1,'plot',i,c,t);
 assert.ok(plot(0));assert.ok(!plot(0));t+=59999;assert.ok(!plot(0));
 u=player(JSON.parse(JSON.stringify(u)));t++;assert.ok(plot(0));
 assert.ok(offer(u,32,1).owned);assert.equal(u.farm.stock[0],1);
 assert.ok(tend(u,1,'meal',0));assert.equal(u.farm.food,0);
 assert.ok(!tend(u,1,'meal',0));
 assert.ok(!tend(u,1,'water'));assert.ok(!tend(u,1,'collect'));
 for(let j=0;j<10;j++){
  for(let i=0;i<3;i++)if(!u.farm.plots[i])assert.ok(plot(i,2));
  if(j===1){
   assert.ok(tend(u,1,'sprinkle',0,0,t));assert.ok(!tend(u,1,'sprinkle',0,0,t));
   assert.ok(!u.farm.plots[1].watered);
   assert.equal(u.farm.plots[0].ready,t+360000)
  }
  t+=720000;
  if(u.farm.plots.length<6)assert.ok(!tend(u,1,'collect',0,0,t));
  for(let i=0;i<3;i++)assert.ok(plot(i));
  while(petLevel(u,1)<10&&u.farm.stock[2])assert.ok(tend(u,1,'meal',2,0,t))
 }
 assert.equal(evolution(u,1),9);assert.equal(petLevel(u,1),10);assert.equal(petLevel(u,2),1);
 assert.equal(u.farm.plots.length,9);assert.ok(u.farm.plots.slice(0,3).every(p=>p.ready>t));assert.ok(!offer(u,32,12).owned&&!offer(u,32,13).owned);
 assert.ok(tend(u,1,'replant',0,0,t));
 t+=720000;
 assert.ok(plot(1));assert.equal(u.farm.plots[1],null);
 assert.ok(plot(1,5));assert.equal(u.farm.plots[1].crop,5);
 assert.equal(u.coins,0);assert.equal(u.xp,230)
});

test('Harvest preserves ripe crops at capacity, spends real stock on orders and upgrades the barn',async()=>{
 const {player}=await import('../public/player.js');
 const {tend,capacity,stored}=await import('../public/farm.js');
 const u=player({farm:{nursery:2,hatched:[1],harvests:9,scoreRule:1,stock:[23],fed:{1:14},plots:[{crop:0,ready:1},{crop:2,ready:2}]}});
 assert.ok(!tend(u,1,'collect'));
 assert.ok(tend(u,1,'plot',0));
 assert.equal(u.farm.harvests,10);
 assert.equal(u.farm.plots.length,6);
 assert.equal(stored(u.farm),capacity(u.farm));
 assert.ok(!tend(u,1,'plot',1));
 assert.equal(u.farm.plots[1].crop,2);
 assert.ok(!tend(u,1,'upgrade'));
 assert.ok(tend(u,1,'deliver',0));
 assert.equal(u.farm.stock[0],22);
 assert.ok(!tend(u,1,'deliver',0));
 assert.ok(tend(u,1,'plot',1));
 assert.ok(tend(u,1,'deliver',1));
 assert.equal(u.farm.stars,9);
 assert.ok(tend(u,1,'upgrade'));
 assert.equal(capacity(u.farm),36);
 assert.equal(u.farm.stars,1);
 assert.ok(!tend(u,1,'upgrade'))
});

test('The bakery finishes jobs in order across reloads and grants each portion once',async()=>{
 const {player}=await import('../public/player.js');
 const {tend}=await import('../public/farm.js');
 let u=player({farm:{stock:[8]}});
 const act=(action,t)=>tend(u,0,action,0,0,t);
 for(let j=0;j<3;j++)assert.ok(act('cook',1000));
 assert.ok(!act('cook',1000));
 assert.equal(u.farm.stock[0],2);
 assert.deepEqual(u.farm.queue.map(j=>j.ready),[19000,37000,55000]);
 u=player(JSON.parse(JSON.stringify(u)));
 assert.ok(!act('take',18999));
 assert.ok(act('take',19000));
 assert.equal(u.farm.food,2);
 assert.ok(!act('take',19000));
 assert.ok(act('take',55000));
 assert.equal(u.farm.food,6);
 assert.ok(!act('take',56000))
});

test('An egg below the red grade hatches without trained parents, trips keep their original pet, and both survive save and reload',async()=>{
 const {player}=await import('../public/player.js');
 const {tend}=await import('../public/farm.js');
 const {validEconomy}=await import('../worker/economy.js');
 const before=player({farm:{nursery:2,hatched:[1,2],harvests:9,fed:{1:2},stars:6,stock:[0,0,0,0,0,0,1]}});
 let u=structuredClone(before);
 const act=(op,t=0,id=1)=>tend(u,id,op,op==='breed'?5:0,0,t);
 assert.ok(!act('helper',0,14));
 assert.ok(tend(u,2,'meal',6,0,0));
 assert.ok(act('breed'));assert.ok(!act('breed'));
 assert.equal(u.farm.stars,1);
 assert.ok(act('travel'));assert.ok(!act('travel',0,2));
 u=player(JSON.parse(JSON.stringify(u)));
 assert.ok(!act('hatch',431999));assert.ok(act('hatch',432000));
 assert.equal(u.farm.helper,2);assert.equal(u.farm.trip.id,1);
 for(const id of [1,2,6])assert.ok(offer(u,32,id).owned);
 assert.ok(!act('hatch',432001));assert.ok(!act('breed',432001));
 assert.ok(!act('return',143999,6));assert.ok(act('return',144000,6));
 assert.equal(u.farm.helper,1);
 assert.equal(u.farm.stars,3);assert.ok(!act('return',144001,6));
 assert.ok(validEconomy(u,before))
});

test('Each species has its own recordings and responds differently to petting, feeding and play',async()=>{
 const {cue}=await import('../public/sound-cues.js');
 const {openPack}=await import('../public/sound-bank.js');
 const {readFile}=await import('node:fs/promises');
 const voices=new Set();
 for(let id=1;id<options.find(o=>o.slot===32).list.length;id++){
  const file=await readFile(new URL('../public/art/sound/pet-'+id+'.bin',import.meta.url));
  const read=openPack(file.buffer.slice(file.byteOffset,file.byteOffset+file.length));
  for(const clip of ['call','soft','play']){
   const bytes=Buffer.from(read(clip)).toString('base64');
   assert.ok(bytes.length>1500,id+' '+clip);assert.ok(!voices.has(bytes));voices.add(bytes)
  }
  assert.equal(new Set(['pet','feed','play'].map(action=>JSON.stringify(cue('pet:'+action,id,1).parts))).size,3)
 }
});

test('Pet diets and simultaneous island jobs remain independent across saves and server replay',async()=>{
 const {gardenState,tend,crops,eggs,petWork,homeFor,shiftFor,jobTarget,habitats,islandPrize}=await import('../public/farm.js');
 const {petDiet}=await import('../public/pet-traits.js');
 const {validWorld}=await import('../worker/world.js');
 const {foodRule}=await import('../public/fish-food.js');
 const now=Date.now(),digest=8*3600000;
 for(const {pet,need} of eggs){
  const foods=petDiet(pet);
  assert.ok(foods.length>=1&&foods.length<=2&&new Set(foods).size===foods.length);
  assert.ok(foods.some(i=>crops[i].need<=need));
  const base={islandSeason:1,farm:gardenState({nursery:2,hatched:[pet],harvests:240,food:9,foodRule,stock:crops.map(()=>1)})};
  for(const index of foods){
   const u={...structuredClone(base),_steps:[]};
   assert.ok(tend(u,pet,'meal',index,0,now));
   assert.equal(u.farm.stock[index],0);
   assert.equal(u.farm.food,9);
   assert.equal(u.farm.fed[pet],index===0&&index!==foods[0]?1:2);
   assert.equal(tend(u,pet,'meal',index,0,now),false);
   const {_steps,...next}=u;
   assert.ok(await validWorld(null,'local',base,next,_steps,now,now))
  }
  const wrong=crops.findIndex((_,i)=>!foods.includes(i));
  for(const replay of [true,false])assert.equal(tend(base,pet,'meal',wrong,0,now,replay),false);
  for(const action of ['feed','feedOne','snack'])assert.equal(tend(base,pet,action),false);
  assert.equal(base.farm.food,9);
  assert.equal(base.farm.stock[wrong],1)
 }
 const u={farm:gardenState({nursery:2,hatched:[1,3],harvests:9,stock:[4],fed:{3:65},food:0})};
 assert.ok(tend(u,1,'work',0,0,now));
 assert.equal(tend(u,1,'meal',0,0,now),false);
 assert.ok(tend(u,3,'meal',0,0,now));
 assert.equal(tend(u,3,'meal',0,0,now+digest-1),false);
 assert.ok(tend(u,3,'meal',0,0,now+digest));
 assert.equal(u.farm.fed[3],65);
 assert.equal(shiftFor(u.farm,1).id,1);
 assert.equal(u.farm.stock[0],1);
 // A legacy shift can overlap a new, shorter shift. The player can claim
 // either one first, without the helper taking credit for a different pet.
 const previous={islandSeason:1,farm:{nursery:2,harvests:9,foodRule,stock:[2],hatched:[1,2,3],fed:{3:65},
  homes:[{id:1,level:1,ready:now+60000},null,null,null]}};
 const actor={...structuredClone(previous),_steps:[]};
 actor.farm=gardenState(actor.farm);
 assert.equal(jobTarget(actor.farm,now),2);
 assert.ok(tend(actor,3,'work',0,0,now));
 assert.equal(tend(actor,3,'work',0,0,now),false);
 assert.equal(tend(actor,3,'travel',0,0,now),false);
 assert.equal(actor.farm.stock[0],1);
 actor.farm=gardenState(JSON.parse(JSON.stringify(actor.farm)));
 assert.equal(shiftFor(actor.farm,1).ready,now+60000);
 const rabbit=shiftFor(actor.farm,3),prize=islandPrize(actor.farm,0,3,rabbit.level,false);
 assert.ok(rabbit.ready<now+60000);
 assert.equal(jobTarget(actor.farm,rabbit.ready),3);
 assert.equal(tend(actor,1,'gather',0,0,rabbit.ready),false);
 assert.equal(tend(actor,2,'gather',0,0,rabbit.ready),false);
 assert.equal(tend(actor,3,'gather',1,0,rabbit.ready),false);
 assert.ok(tend(actor,3,'gather',0,0,rabbit.ready));
 assert.equal(tend(actor,3,'gather',0,0,now+60000),false);
 assert.equal(actor.farm.jobs,1);
 assert.equal(actor.farm.stars,prize.stars);
 assert.equal(actor.farm.food,prize.food);
 assert.equal(actor.farm.seeds,prize.seeds);
 assert.ok(tend(actor,1,'gather',0,0,now+60000));
 assert.equal(actor.farm.jobs,2);
 assert.deepEqual(actor.farm.homes[0],[]);
 const {_steps,...next}=actor;
 assert.ok(await validWorld(null,'local',previous,next,_steps,now+60000,now));
 const wrong=structuredClone(_steps);
 wrong[1][2]=1;
 assert.equal(await validWorld(null,'local',previous,next,wrong,now+60000,now),false);
 // All residents can work at once. A tied finish time must not merge jobs.
 const ids=eggs.map(e=>e.pet);
 const full={farm:gardenState({nursery:2,harvests:250,hatched:ids,stock:crops.map(()=>12)})};
 for(const id of ids)assert.ok(tend(full,id,'work',homeFor(id),0,now));
 assert.equal(new Set(ids.map(id=>petWork[id])).size,ids.length);
 assert.deepEqual(full.farm.homes.map(list=>list.length),habitats.map(h=>h.pets.length));
 assert.equal(full.farm.helper,0);
 for(const id of ids.reverse())assert.ok(tend(full,id,'gather',homeFor(id),0,now+600000));
 assert.equal(full.farm.jobs,ids.length);
 assert.equal(full.farm.helper,1);
 const old={farm:gardenState({nursery:2,hatched:[1],food:2})};
 assert.ok(tend(old,1,'feedOne',1,0,now,true));
 assert.equal(old.farm.fed[1],1)
});

test('Hatchery draws one distinct shell per species with local gradient references',async()=>{
 const {hatchEgg}=await import('../public/hatch-egg.js');
 const {eggs}=await import('../public/farm.js');
 const shells=eggs.map(({pet})=>hatchEgg(pet));
 for(const shell of shells){
  for(const [,id] of shell.matchAll(/url\(#(\w+)\)/g))assert.ok(shell.includes('id="'+id+'"'))
 }
 assert.equal(new Set(shells.map(s=>s.replace(/shell\d+/g,'shell'))).size,eggs.length)
});
