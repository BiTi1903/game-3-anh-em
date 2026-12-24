import {test} from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {gardenState,tend,sweep,farmDay,habitats} from '../public/farm.js';
import {aquarium} from '../public/aquarium.js';
import {fishAction} from '../public/world.js';
import {rank} from '../public/growth.js';
import {lifeStatus} from '../public/life-status.js';
import {outing} from '../public/island-games.js';
import {foodRule} from '../public/fish-food.js';
import {validWorld} from '../worker/world.js';
import {missionTarget} from '../public/mission-panel.js';

const now=Date.now();
const profile=()=>player({islandSeason:1,farm:gardenState({nursery:2,hatched:[1,5,7,6],helper:1,
 food:3,foodRule,stock:[2],harvests:5,plots:[0,1,2].map(()=>({crop:0,ready:now-1}))}),aquarium:aquarium({},now)});
async function replay(previous,{_steps,...next},at=now){
 assert.ok(await validWorld(null,'test',previous,next,_steps,at,now))
}
test('Harvest, mill, feed and work can grow a character without combat or cooking',async()=>{
 const prev=profile(),u={...structuredClone(prev),_steps:[]};
 assert.equal(lifeStatus(u,now).farm,'3 cây chín');
 assert.ok(sweep(u,1,0,2,0,now));
 assert.equal(u.tasksDone,1);
 assert.ok(tend(u,1,'mill',0,0,now));
 assert.ok(tend(u,1,'meal',0,0,now));
 assert.equal(u.tasksDone,3);
 assert.equal(rank(u),2);
 assert.equal(u.look[50],1);
 const key=u.aquarium.fish[0].key;
 assert.ok(fishAction(u,'feed',key,{rich:true},now));
 const food=u.farm.food;
 assert.equal(fishAction(u,'feed',key,{rich:true},now),false);
 assert.equal(u.farm.food,food);
 assert.equal(u.tasksDone,4);
 assert.ok(tend(u,1,'work',0,0,now));
 const end=u.farm.homes[0][0].ready;
 assert.equal(lifeStatus(u,end-1).pets,'');
 assert.equal(lifeStatus(u,end).pets,'Có quà');
 assert.ok(tend(u,1,'gather',0,0,end));
 assert.equal(u.tasksDone,5);
 assert.deepEqual(u.daily.done.map(k=>missionTarget(k,u.daily)),['farm','workshop','pets','fish','pets']);
 await replay(prev,u,end)
});
test('Island awards follow the local day, reject unrelated pets and survive server replay',async()=>{
 const prev=profile(),u={...structuredClone(prev),_steps:[]};
 const day=farmDay(now);
 for(const [i,h] of habitats.entries()){
  const id=h.pets[0],answer=outing(i,day).path.join('');
  assert.equal(tend(u,id,'explore',i,'',now),false);
  assert.equal(tend(u,id,'explore',(i+1)%4,answer,now),false);
  assert.ok(tend(u,id,'explore',i,answer,now));
  assert.equal(tend(u,id,'explore',i,answer,now),false);
  assert.equal(u.farm.affection[id],3)
 }
 assert.equal(u.farm.stars,prev.farm.stars+8);
 await replay(prev,u);
 const later=now+86400000;
 assert.ok(tend(u,1,'explore',0,outing(0,day+1).path.join(''),later));
 await replay(prev,u,later)
});
test('A watering swipe skips ripe and empty pots, does not double water and replays',async()=>{
 const prev=profile();
 prev.farm.plots[0].ready=now+15000;
 prev.farm.plots[1]=null;
 const u={...structuredClone(prev),_steps:[]};
 assert.ok(sweep(u,1,0,2,0,now,true));
 assert.equal(u.farm.plots[0].watered,true);
 assert.equal(u.farm.plots[1],null);
 assert.equal(u.farm.harvests,prev.farm.harvests);
 assert.equal(u._steps.length,1);
 assert.equal(sweep(u,1,0,2,0,now,true),false);
 await replay(prev,u)
});
test('Only newly hatched pets acquire a known adoption date',()=>{
 const u=player({farm:gardenState({harvests:2})});
 assert.ok(tend(u,0,'breed',0,0,now));
 const at=u.farm.nest.ready;
 assert.equal(lifeStatus(u,at).pets,'Nở rồi');
 assert.ok(tend(u,0,'hatch',0,0,at));
 assert.equal(gardenState(u.farm).adopted[1],at);
 assert.deepEqual(profile().farm.adopted,{})
});
