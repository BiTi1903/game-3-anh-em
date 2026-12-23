import {test} from 'node:test';
import assert from 'node:assert/strict';
import {firstCrop,tankStep} from '../public/play-guide.js';
import {farmAccess,gardenState,tend} from '../public/farm.js';
import {aquarium,reefMilestones,wait} from '../public/aquarium.js';
import {changeSeason,fishAction} from '../public/world.js';
import {validWorld} from '../worker/world.js';

const now=1800000010000;
test('Follow the actual pot across a reload, finish the harvest and feed the hatchling',async()=>{
 const user={_steps:[]};
 changeSeason(user,false,now);
 const crop=t=>firstCrop(gardenState(user.farm).plots,t);
 assert.equal(crop(now).phase,0);
 assert.ok(tend(user,0,'breed',0,0,now));
 assert.ok(tend(user,0,'plot',2,0,now));
 assert.equal(crop(now).index,2);
 assert.equal(crop(now).phase,1);
 assert.ok(tend(user,0,'sprinkle',2,0,now+50));
 assert.equal(crop(now+100).phase,2);
 const t=now+49000;
 assert.equal(crop(t).phase,3);
 assert.ok(tend(user,0,'plot',2,0,t));
 assert.ok(farmAccess(user.farm,'tab',1));
 assert.ok(tend(user,0,'hatch',0,0,t));
 assert.ok(tend(user,1,'meal',0,0,t));
 assert.equal(user.farm.fed[1],2);
 assert.equal(user.farm.stock[0],0);
 const {_steps,...next}=user;
 assert.ok(await validWorld(null,'local',null,next,_steps,t,now))
});

test('Harvest gates are enforced on replay, even with ingredients from gifts',async()=>{
 const farm=gardenState({harvests:1,stock:[2],stars:100});
 const user={farm,islandSeason:1,_steps:[]};
 assert.equal(tend(user,0,'cook',0,0,now),false);
 assert.equal(tend(user,0,'oven',0,0,now),false);
 assert.deepEqual(user._steps,[]);
 assert.equal(farm.stock[0],2);
 const prior={farm,islandSeason:1};
 const legacy={farm,_steps:[]};
 assert.ok(tend(legacy,0,'cook',0,0,now));
 const {_steps,...next}=legacy;
 assert.equal(await validWorld(null,'local',prior,{...next,islandSeason:1},_steps,now),false);
 farm.harvests=2;
 assert.ok(tend(user,0,'cook',0,0,now));
 assert.equal(farmAccess(farm,'tab',4),true);
 assert.equal(farmAccess(farm,'tab',2),false);
 assert.equal(farmAccess({...farm,harvests:3},'tab',2),true)
});

test('Reef hints respect cooldowns, point at a purchase and stop after a second fish',()=>{
 const t=aquarium({},now),user={aquarium:t,islandSeason:1};
 const step=at=>tankStep(t,reefMilestones(t),wait(t.fish[0],at))?.[0];
 assert.equal(step(now),'feed');
 assert.ok(fishAction(user,'feed',0,{},now));
 assert.equal(step(now),'wipe');
 assert.ok(fishAction(user,'wipe',1,{},now));
 assert.equal(step(now),undefined);
 let later=now;
 for(let i=0;i<2;i++){
  later+=300000;
  assert.equal(step(later),'feed');
  assert.ok(fishAction(user,'feed',0,{},later))
 }
 assert.equal(step(later),'shop');
 t.pearls=60;
 assert.equal(fishAction(user,'buy',3,{},later),false);
 assert.ok(fishAction(user,'buy',1,{},later));
 assert.equal(step(later),undefined);
 assert.ok(fishAction(user,'buy',3,{},later))
});
