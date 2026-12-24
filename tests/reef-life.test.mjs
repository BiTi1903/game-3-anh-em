import assert from 'node:assert/strict';
import test from 'node:test';
import {lifeStatus} from '../public/life-status.js';
import {glassPatches,schoolStatus,clearEnough,aquarium,care,dividends,pearlRate,condition,lifeLeft,hungerStage} from '../public/aquarium.js';
import {fishAction} from '../public/world.js';
import {validWorld} from '../worker/world.js';

const now=1800000000000,hour=3600000;
const stock=()=>aquarium({version:2,rank:3,fish:[{id:0,key:1,fed:now-96*hour},{id:18,key:2,meals:15,form:4,rare:true}]},now);
test('first visit protects old saves, later losses and pearl collections replay on the server',async()=>{
 const old={aquarium:stock(),worldStart:now},user={...structuredClone(old),_steps:[]};
 const t=user.aquarium;
 const doAt=(op,key,h)=>fishAction(user,op,key,{},now+h*hour);
 assert.ok(doAt('watch',0,0));
 assert.equal(t.fish.length,2);
 assert.equal(doAt('watch',0,1),false);
 assert.equal(dividends(t,now+hour).amount,0);
 assert.ok(doAt('feed',2,1));
 assert.equal(dividends(t,now+2*hour).amount,21);
 assert.ok(doAt('income',0,2));
 assert.equal(doAt('income',0,2),false);
 assert.equal(dividends(t,now+43*hour).amount,151);
 assert.equal(hungerStage(t.fish[1],now+20*hour),1);
 assert.ok(condition(t,t.fish[1],now+20*hour).health<70);
 assert.equal(condition(t,t.fish[0],now+50*hour).health,0);
 // Starved fish stay. A watch step from an older client changes nothing.
 assert.ok(doAt('watch',0,50));
 assert.deepEqual(t.fish.map(f=>f.key),[1,2]);
 assert.ok(doAt('feed',1,50));
 assert.equal(condition(t,t.fish[0],now+50*hour).health>70,true);
 assert.ok(doAt('feed',2,50));
 assert.equal(hungerStage(t.fish[1],now+50*hour),0);
 assert.ok(doAt('income',0,50));
 assert.equal(dividends(t,now+101*hour).amount,dividends(t,now+75*hour).amount);
 assert.ok(doAt('watch',0,101));
 assert.deepEqual(t.fish.map(f=>[f.id,f.key,f.form]),[[0,1,0],[18,2,4]]);
 assert.ok(t.seen.includes(18));
 const {_steps,...next}=user;
 assert.ok(await validWorld(null,'local',old,next,_steps,now+101*hour));
 next.aquarium.tide.bank++;
 assert.equal(await validWorld(null,'local',old,next,_steps,now+101*hour),false)
});
test('each fish earns at its current level and rarity, water quality and fractional earnings persist',()=>{
 const t=stock(),a=t.fish[0],b=t.fish[1];
 assert.equal(pearlRate(a),3);
 for(const next of [{meals:3},{id:9},{form:1},{rare:true}])assert.ok(pearlRate({...a,...next})>pearlRate(a));
 assert.ok(care(t,'watch',0,now));
 t.rations.stock[3]=2;
 assert.ok(care(t,'feed',a.key,now,{grade:3}));
 assert.ok(care(t,'feed',b.key,now+hour/2,{grade:3}));
 assert.equal(dividends(t,now+hour).amount,14);
 assert.ok(care(t,'income',0,now+hour));
 const copy=aquarium(structuredClone(t),now+3*hour);
 assert.equal(dividends(copy,now+2*hour).amount,25);
 copy.dirt=10;
 assert.ok(care(copy,'clean',0,now+3*hour));
 assert.equal(dividends(copy,now+3*hour).amount,0);
 assert.equal(dividends(copy,now+4*hour).amount,25);
 assert.equal(dividends(copy,now+5*hour).amount,50);
 assert.equal(care(copy,'income',0,now+hour),false)
});
test('shelter and diving pause hunger and earnings without extending the productive time',()=>{
 for(const pause of [true,false]){
  const t=stock(),f=t.fish[1];
  assert.ok(care(t,'watch',0,now));
  t.rations.stock[3]=1;
  assert.ok(care(t,'feed',2,now,{grade:3}));
  assert.ok(care(t,pause?'shelter':'dive',2,now+hour,{area:0}));
  const copy=aquarium(t,now+72*hour);
  assert.equal(lifeLeft(f,now+72*hour),35*hour);
  assert.ok(care(copy,'watch',0,now+72*hour));
  assert.ok(care(copy,pause?'release':'return',2,now+72*hour));
  assert.equal(dividends(copy,now+72*hour).amount,21);
  assert.equal(dividends(copy,now+83*hour).amount,252);
  assert.equal(dividends(copy,now+107*hour).amount,403);
  assert.equal(dividends(copy,now+507*hour).amount,403);
  assert.equal(lifeLeft(copy.fish.find(f=>f.key===2),now+73*hour),34*hour)
 }
});

test('New filters collect a spot every three meals and partial wipes replay once',async()=>{
 const old={aquarium:stock(),worldStart:now},user={...structuredClone(old),_steps:[]};
 const t=user.aquarium;
 t.dirt=old.aquarium.dirt=4;
 for(let i=0;i<3;i++){
  assert.ok(fishAction(user,'feed',1,{filtered:true},now+i*hour));
  assert.equal(t.dirt,i===2?5:4);
  assert.equal(aquarium(t,now+i*hour).silt||0,(i+1)%3)
 }
 const at=now+2*hour;
 assert.equal(fishAction(user,'wipe',1,{},at),false);
 assert.ok(fishAction(user,'wipe',5,{},at));
 assert.equal(t.dirt,1);
 assert.equal(t.rations.done[1],0);
 assert.equal(fishAction(user,'wipe',5,{},at),false);
 assert.ok(fishAction(user,'wipe',1,{},at));
 assert.equal(t.dirt,0);
 assert.equal(t.rations.done[1],1);
 assert.ok(t.wiped);
 const {_steps,...next}=user;
 assert.ok(await validWorld(null,'local',old,next,_steps,at))
});

test('A lobby meal reminder never hides the shortest rescue deadline behind an egg or a dive',()=>{
 const t=stock(),u={aquarium:t},status=at=>lifeStatus(u,at).fish;
 assert.ok(care(t,'watch',0,now));
 for(const fish of t.fish)assert.ok(care(t,'feed',fish.key,now));
 assert.equal(status(now),'');
 assert.equal(status(now+hour-1),'');
 assert.equal(status(now+hour),'2 cá đói');
 t.fish[0].fed+=hour;t.egg={ready:now+hour};
 assert.equal(status(now+hour),'Nở rồi');
 assert.equal(schoolStatus(t,now+24*hour).danger.key,2);
 assert.equal(status(now+25*hour-60000),'Nở rồi');
 assert.equal(status(now+25*hour),'1 cá đói lả');
 t.dive={key:2};
 assert.equal(status(now+25*hour),'Nở rồi');
 t.fish[0].rest=now;
 assert.equal(status(now+50*hour),'Nở rồi')
});
test('Wiping either side persists just the untouched patch across reload and server replay',async()=>{
 for(const patch of [0,1]){
  const base={aquarium:aquarium({rank:3,dirt:8},now),worldStart:now};
  const u={...structuredClone(base),_steps:[]};
  assert.ok(fishAction(u,'watch',0,{},now));
  assert.deepEqual(glassPatches(u.aquarium),[0,1]);
  assert.equal(fishAction(u,'wipe',8,{patch:4},now),false);
  assert.ok(fishAction(u,'wipe',8,{patch},now));
  u.aquarium=aquarium(JSON.parse(JSON.stringify(u.aquarium)),now);
  assert.equal(u.aquarium.dirt,4);
  assert.deepEqual(glassPatches(u.aquarium),[1-patch]);
  assert.equal(fishAction(u,'wipe',4,{patch},now),false);
  const {_steps,...next}=u;
  assert.ok(await validWorld(null,'test',base,next,_steps,now,now));
  assert.ok(fishAction(u,'wipe',4,{patch:1-patch},now));
  assert.deepEqual(glassPatches(u.aquarium),[])
 }
 assert.equal(clearEnough({rank:3,dirt:6}),true);
 assert.equal(clearEnough({rank:3,dirt:7}),false);
 assert.deepEqual(glassPatches(aquarium({dirt:2,patches:[4,4,6,-1]},now)),[4,0])
});
