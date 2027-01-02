import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,existsSync} from 'node:fs';
import {galas,podium,ring,shells} from '../public/nest-galas.js';
import {festMost} from '../public/nest-fest.js';
import {portals,items,cats,styles,kinds,walls,floors,grounds,openings,levels,jobs,rooms,roomMost,nestPay,shine} from '../public/nest-data.js';
import {models} from '../public/nest-models.js';
import {sets,goals} from '../public/nest-treasure.js';
import {eggs} from '../public/pet-traits.js';
import {species} from '../public/aquarium.js';
import {levels as guardLevels} from '../public/guard-data.js';
import {ladder,mayBuy,isPrize,openNow} from '../public/nest-ladder.js';
import {packs,nestState,decode,encode,emptyHome,addItem,roomsOf,lotOf,groundAt,tally,placed,nextComfort,validNest,shineCost,isDoor,stairStep,footprint} from '../public/nest-rules.js';
import {judge,jobRoom,openJobs,jobOfDay} from '../public/nest-orders.js';
import {everyday} from '../public/nest-vip.js';
import {settle,openSpot,openTop,openWall,trouble,ridersOf,spotOf,carry,layRoom,layWall,wallRun,wipe,sweep,upstairsFalls,canCarry,reach,scopes} from '../public/nest-hands.js';
import * as T from '../public/three.module.min.js';
import {equippedPet,walkingLook,companionMotion,steerCompanion} from '../public/nest-companions.js';
import {gateway,gateOf,walkways} from '../public/nest-walk.js';
import {validEconomy} from '../worker/economy.js';
import {player} from '../public/player.js';
import {goldPerExp} from '../public/battle-rewards.js';

const own=(start=0)=>nestState({start});
const profile=(nest,o={})=>({...player({hero:0,name:'Mây',xp:0}),coins:5000,xp:100,...o,...(nest?{nest}:{})});
const copy=v=>structuredClone(v);

test('Every piece has a model, a picture, a price and words the player knows',()=>{
 assert.deepEqual(Object.keys(models).sort(),Object.keys(items).sort());
 assert.ok(Object.keys(items).length>=240);
 for(const q of Object.values(items)){
  const rare=sets.find(s=>s.id===q.cat);
  assert.ok((rare||cats.some(([k])=>k===q.cat))&&styles[q.style]&&q.tags.every(t=>kinds[t]),q.id);
  assert.ok(q.price>0&&q.comfort>0&&(rare?q.level===0:q.level>=1&&q.level<=levels.length)&&'frwtc'.includes(q.kind),q.id);
 }
 for(const k of [...cats.map(([k])=>k),...sets.flatMap(s=>[s.id,'set-'+s.id])])assert.ok(existsSync(new URL('../public/art/nest-'+k+'.webp',import.meta.url)),k);
 // Each style has enough pieces for a set, and each kind a guest asks for exists.
 for(const s in styles)assert.ok(Object.values(items).filter(q=>q.style===s).length>=8,s);
 for(const j of jobs){
  for(const [k,n] of Object.entries(j.needs))assert.ok(kinds[k]&&Object.values(items).filter(q=>q.tags.includes(k)).length>=Math.min(n,3),j.name+k);
  assert.ok(items[j.gift]&&styles[j.like],j.name)
 }
 for(const r of rooms)assert.ok(r.needs.every(k=>kinds[k]))
});

test('A plan survives storage, and damaged or unpaid things are left out',()=>{
 for(const [i,p] of packs.entries()){
  const state=own(i),home=decode(state.plan,{level:1,own:state.own,paid:state.skins});
  assert.equal(home.items.length,p.plan.i.length,p.name);
  assert.deepEqual(encode(home),JSON.parse(JSON.stringify(p.plan)));
  assert.ok(roomsOf(home,0,lotOf(1)).list.some(r=>r.inside)&&[...home.floors[0].walls.values()].some(isDoor),p.name);
  for(const it of home.items)assert.equal(trouble(home,it,1),'',p.name+' '+it.id)
 }
 const bad=decode({f:[{w:[0,0,5,1,1,1,99,0,0,0,0,0,1,1,0,999,-3,1],t:['x',0,0,0,0,400]},null,{w:[0,0,0,0,0,0]}],i:[['toString',0,0,0,0,0,0,100,0],['bed1',2,0,0,0,0,0,100,0],['mug',0,1e9,null,0,-5,900,9,1],['bed1'],7],r:['a'],g:-1},{level:1});
 assert.equal(bad.floors[0].walls.size,1);assert.deepEqual([bad.floors[0].tiles.get(4040).id,bad.floors[2].walls.size,bad.ground,bad.roof[0]],[0,0,0,0]);
 assert.deepEqual(bad.items.map(i=>[i.id,i.r,i.c,i.s]),[['mug',0,0,100]]);
 for(const junk of [undefined,null,7,'x',[],{f:3,i:{}}])assert.equal(decode(junk).items.length,0);
 assert.equal(decode({i:Array(900).fill(['mug',0,0,0,0,0,0,100,0])}).items.length,roomMost);
 assert.equal(decode({i:[['mug',0,0,0,0,0,0,100,0],['mug',0,0,0,0,0,0,100,0]]},{own:{mug:1}}).items.length,1);
 // A floor that nobody paid for turns back into the plain one.
 const dear=floors.findIndex(q=>q.price>0),laid={f:[{w:[],t:[0,0,dear,1,0,0]}]},ids=o=>[...decode(laid,{level:1,...o}).floors[0].tiles.values()].map(t=>t.id);
 assert.deepEqual([ids({}),ids({paid:[]}),ids({paid:['f'+dear]})],[[dear,0],[0,0],[dear,0]]);
 assert.equal(nestState({start:9}),null);assert.equal(nestState(null),null)
});

test('One more piece brings exactly the hearts its card says',()=>{
 for(const pack of packs)for(const shine of [{},{beanbag:1,coffeer:2}]){
  const state={...own(),shine},home=decode(pack.plan,{level:3}),was=tally(home,3,state).goods,there=placed(home);
  for(const id of ['coffeer','beanbag','bear','sofa2','lampfloor','piano']){const more=decode(pack.plan,{level:3});addItem(more,id,{x:0,z:5});assert.equal(tally(more,3,state).goods-was,nextComfort(state,id,there),pack.name+' '+id)}
 }
});

test('A room closes at its walls and only then counts',()=>{
 const home=emptyHome();layRoom(home,0,{x1:0,z1:0,x2:4,z2:3},{tile:1,paper:4,face:7});
 let r=roomsOf(home,0,lotOf(1));assert.equal(r.at(1.5,1.5).inside,true);assert.equal(r.at(1.5,1.5).cells.length,12);assert.equal(r.at(-1,-1).inside,false);
 assert.deepEqual([...home.floors[0].walls.values()].every(w=>[w.a,w.b].sort().join()==='4,7'),true);
 for(const [id,x,z] of [['bed1',1,1.2],['night',2.2,.4],['lampfloor',3,2]])addItem(home,id,{x,z});
 const state=own(),full=tally(home,1,state);assert.deepEqual(full.rooms,[0]);
 // A second copy counts for less, stars count for more.
 const one=full.goods;addItem(home,'lampfloor',{x:3.4,z:2});const two=tally(home,1,state).goods;assert.ok(two>one&&two-one<items.lampfloor.comfort);
 assert.ok(tally(home,1,{...state,shine:{lampfloor:2}}).goods>two);
 wipe(home,0,{x1:3,z1:0,x2:4,z2:1},{tiles:false});r=roomsOf(home,0,lotOf(1));assert.equal(r.at(1.5,1.5).inside,false);assert.deepEqual(tally(home,1,state).rooms,[])
});

test('Hands put a piece against a wall, on a table and out of the way',()=>{
 const home=emptyHome();layRoom(home,0,{x1:-3,z1:-3,x2:3,z2:3});
 const sofa=addItem(home,'sofa2');settle(home,sofa,-1.1,-2.5);
 assert.ok(Math.abs(sofa.z-(-3+.06+items.sofa2.d/2))<1e-9);assert.equal(Math.abs(sofa.x*4%1),0);
 const chair=addItem(home,'chair');openSpot(home,chair,sofa.x,sofa.z,1);
 assert.ok(Math.abs(chair.x-sofa.x)>=(items.sofa2.w+items.chair.w)/2-.05||Math.abs(chair.z-sofa.z)>=(items.sofa2.d+items.chair.d)/2-.05);
 const table=addItem(home,'table4',{x:1,z:1}),mug=addItem(home,'mug'),cake=addItem(home,'cake');
 assert.ok(openTop(home,mug,1,1)&&openTop(home,cake,1,1));assert.equal(mug.y,items.table4.top);assert.ok(Math.hypot(mug.x-cake.x,mug.z-cake.z)>.1);
 const riders=ridersOf(home,table),was=spotOf(table),gap=Math.hypot(mug.x-table.x,mug.z-table.z);assert.equal(riders.length,2);
 table.x=-1;table.r=90;carry(riders,was,table);assert.ok(Math.abs(Math.hypot(mug.x-table.x,mug.z-table.z)-gap)<1e-9);assert.equal(mug.r,90);
 const clock=addItem(home,'clock');assert.ok(openWall(home,clock,0,0,()=>true));assert.equal(trouble(home,clock,1),'');
 const second=addItem(home,'clock');openWall(home,second,0,0,()=>true);assert.ok(Math.hypot(second.x-clock.x,second.z-clock.z)>.4);
 assert.match(trouble(home,addItem(home,'stairs',{x:.5,z:.5}),1),/tầng/);
 assert.ok(trouble(home,{...clock,x:0,z:0},1));assert.ok(trouble(home,{...sofa,x:20},1))
});

test('Upper floors rest on lower ones and lost walls send pictures home',()=>{
 const home=emptyHome();layRoom(home,0,{x1:-3,z1:-3,x2:3,z2:3});
 assert.ok(canCarry(home,1,{x1:-4,z1:-4,x2:4,z2:4}));assert.ok(!canCarry(home,1,{x1:-5,z1:0,x2:0,z2:1}));
 layRoom(home,1,{x1:-3,z1:-3,x2:3,z2:3});assert.equal(upstairsFalls(home,3),false);
 const art=addItem(home,'paint1');openWall(home,art,0,0,()=>true);art.f=0;
 const stairs=addItem(home,'stairs',{x:.5,z:.5}),[dx,dz]=stairStep(stairs);
 // Up the stairs from below, and back down.
 const ways=walkways(home,3),up=ways.path({f:0,x:-2,z:2},{f:1,x:-2,z:-2}),down=ways.path({f:1,x:2,z:-2},{f:0,x:2,z:2});
 assert.ok(up.arrived&&down.arrived);assert.equal(up.points.at(-1).f,1);assert.equal(down.points.at(-1).f,0);assert.ok(Math.abs(dx)+Math.abs(dz)===1);
 wipe(home,0,{x1:-3,z1:-3,x2:3,z2:3});assert.equal(upstairsFalls(home,3),true);
 assert.deepEqual(sweep(home,3).map(i=>i.id),['paint1']);
 assert.equal(layWall(home,0,wallRun({x:0,z:0},{x:3,z:1})),3)
});

test('Walls stop feet and doors let them through',()=>{
 const state=own(0),home=decode(state.plan,{level:1,own:state.own}),ways=walkways(home,1);
 const inside=ways.path({f:0,x:-1.5,z:3},{f:0,x:-1.5,z:-.2});assert.ok(inside.arrived);
 // The way in goes through the front door.
 assert.ok(inside.points.some((p,i,l)=>i&&l[i-1].z>1&&p.z<1.2&&p.x>-2&&p.x<-1)||inside.points.every(p=>p.x>-2.1&&p.x<-.9));
 for(const w of home.floors[0].walls.values())if(isDoor(w))w.o=0;
 assert.equal(walkways(home,1).path({f:0,x:-1.5,z:3},{f:0,x:-1.5,z:-.2}).arrived,false)
});

test('Whoever comes in starts at the gate of a home of every size, or where a closed fence lets them in',()=>{
 for(let level=1;level<=levels.length;level++){
  const home=decode(own().plan,{level}),ways=walkways(home,level),step={f:0,x:-1.5,z:3},gate=gateOf(level),at=gateway(ways,level,step);
  assert.ok(Math.hypot(at.x-gate.x,at.z-gate.z)<.2,level+': '+JSON.stringify(at));assert.ok(at.z>lotOf(level).d/2+1);
  assert.ok(ways.path(at,step).arrived,'the way in from the gate at level '+level);
  assert.deepEqual(gateway(ways,level),at,'a lot without a house')
 }
 // A wall around the front yard without an opening: the gate is out of reach.
 const home=decode(own().plan,{level:3}),{w,d}=lotOf(3);wipe(home,0,{x1:-w/2,z1:-d/2,x2:w/2,z2:d/2});home.items=[];
 for(const [a,b] of [[[-4,-4],[4,-4]],[[4,-4],[4,5]],[[4,5],[-4,5]],[[-4,5],[-4,-4]]])layWall(home,0,wallRun({x:a[0],z:a[1]},{x:b[0],z:b[1]}));
 for(const q of home.floors[0].walls.values())q.o=0;
 const ways=walkways(home,3),at=gateway(ways,3,{f:0,x:0,z:2});
 assert.ok(at.z<5&&at.z>4,JSON.stringify(at));assert.ok(ways.path(at,{f:0,x:0,z:2}).arrived)
});

test('The chosen companion leaves the outfit, follows through a door and waits at a distance',()=>{
 const look=Array(53).fill(0);look[32]=12;look[51]=8;
 assert.equal(equippedPet(look,[12,1,2,3,3]),12);
 assert.equal(equippedPet(look,[1,2,3,4]),0);
 assert.equal(equippedPet(walkingLook(look),[1,2,3,12]),0);
 assert.equal(equippedPet([], [1,2,3]),0);assert.equal(equippedPet(look),0);
 assert.equal(walkingLook(look)[32],0);assert.equal(look[32],12);assert.equal(walkingLook(look)[51],8);
 const state=own(),home=decode(state.plan,{level:1,own:state.own}),w=walkways(home,1);
 const hero={...w.reach(0,-1.5,-.2),yaw:Math.PI};
 const pets=[12,8,2].map((id,slot)=>({id,slot,x:slot-1,z:3,y:0,f:0,foot:0,path:[],yaw:0,check:0,rig:new T.Group()}));
 for(const p of pets){
  steerCompanion(p,hero,()=>w,1);
  assert.ok(p.path.length);const target=p.path.at(-1);
  assert.ok(w.direct(target,hero));assert.ok(Math.hypot(target.x-hero.x,target.z-hero.z)>.85);
  Object.assign(p,target,{path:[]});steerCompanion(p,hero,()=>w,2);
  assert.equal(p.path.length,0);companionMotion(p,true,.05,2)
 }
 const [dragon,dolphin,cat]=pets.map(p=>p.rig.position.y-p.y);
 assert.ok(dragon>.78&&dolphin>.4&&dolphin<.61&&cat>=0&&cat<.1);
 const p=pets[0];Object.assign(p,{x:hero.x+.1,z:hero.z});
 steerCompanion(p,hero,()=>w,4);assert.ok(p.path.length)
});

test('A pet keeps its route across a staircase until it has reached the next floor',()=>{
 const home=emptyHome();
 for(const f of [0,1])layRoom(home,f,{x1:-3,z1:-3,x2:3,z2:3});
 addItem(home,'stairs',{x:.5,z:.5});
 const w=walkways(home,3),p={f:0,x:-2,z:2,slot:0,path:[],check:0},hero={f:1,x:-2,z:-2,yaw:0};
 steerCompanion(p,hero,()=>w,1);const route=p.path;
 assert.equal(route.at(-1).f,1);
 hero.x=2;steerCompanion(p,hero,()=>w,2);assert.equal(p.path,route)
});

test('Spots beside a player stay apart from other occupants near the doorway',()=>{
 for(const level of [1,2,3]){
  const state=own(0),home=decode(state.plan,{level,own:state.own}),ways=walkways(home,level);
  for(const at of [{f:0,x:-1.5,z:-.2},{f:0,x:-1.5,z:3},{f:0,x:0,z:0}]){
   const start=ways.reach(at.f,at.x,at.z),taken=[start];
   for(let i=0;i<3;i++)taken.push(ways.beside(start.f,start.x,start.z,taken));
   for(let i=1;i<4;i++)for(let j=0;j<i;j++)assert.ok(Math.hypot(taken[i].x-taken[j].x,taken[i].z-taken[j].z)>.6);
   // No wall between them.
   for(const q of taken.slice(1))assert.ok(Math.hypot(q.x-start.x,q.z-start.z)<2.4&&ways.path(start,q).points.length<4)
  }
 }
});

test('Guests ask, look around and pay with stars',()=>{
 for(const job of jobs.slice(0,everyday)){
  const home=jobRoom(job);assert.equal(judge(job,home).stars,0);
  assert.equal(roomsOf(home,0,lotOf(1)).list.filter(r=>r.inside).length,1,job.name);
  // Three stars fit in 60 pieces, in the room the guest has.
  const ids=Object.keys(items).filter(id=>id!=='stairs'),put=id=>addItem(home,id);
  for(const [k,n] of Object.entries(job.needs)){const list=ids.filter(id=>items[id].tags.includes(k)).sort((a,b)=>(items[b].style===job.like)-(items[a].style===job.like));for(let i=0;i<n;i++)put(list[i%list.length])}
  assert.ok(judge(job,home).stars>=1,job.name);
  const loved=ids.filter(id=>items[id].style===job.like);for(let i=0;judge(job,home).stars<3;i++)put(loved[i%loved.length]),assert.ok(home.items.length<=60,job.name)
 }
 const state=own();assert.equal(openJobs(state),3);assert.equal(jobOfDay(state,'2026-12-24'),-1);
 state.jobs={1:2,2:3};assert.equal(openJobs(state),5);assert.ok([0,1].includes(jobOfDay(state,'2026-12-24')))
});

test('Rare collections open one piece at a time, each at a harder goal',()=>{
 assert.equal(sets.length,12);
 assert.deepEqual(sets.slice(-2).map(s=>[s.id,s.level,s.grade]),[['lien',11,'Huyền thoại'],['tinhvan',13,'Thần thoại']]);
 for(const s of sets.slice(-2)){
  const nest={...own(),level:s.level-1},user=profile();
  assert.ok(ladder(s,nest,user).closed);
  nest.level++;nest.own=Object.fromEntries(s.ids.slice(0,7).map(id=>[id,1]));
  const prize=ladder(s,nest,user).now;
  assert.equal(prize.state,'gift');assert.equal(prize.id,s.ids[7]);assert.ok(!mayBuy(prize.id,nest,user));
  assert.ok(items[prize.id].comfort>items.hpalace.comfort)
 }
 // No goal asks for more than the game holds.
 const common=Object.values(items).filter(q=>q.level).length,most={kinds:common,stars:jobs.length*3,full:jobs.length,gleam:common,skins:walls.length+floors.length+openings.length,hero:50,pets:eggs.length,fish:species.length,garden:Infinity,guard:guardLevels.length};
 for(const s of sets)for(const q of s.steps)assert.ok(q.need<=most[q.goal],s.name+' '+q.goal);
 for(const [i,s] of sets.entries()){
  assert.ok(s.ids.length===8&&s.steps.length===7&&s.steps.every(q=>goals[q.goal]&&q.need>0)&&s.ids.every(id=>items[id].style===s.style),s.name);
  assert.ok(!i||s.level>=sets[i-1].level,s.name);
  // The same goal always asks for more later on, inside a collection and after it.
  const past={};for(const q of s.steps){assert.ok(q.need>(past[q.goal]||0),s.name+' '+q.goal);past[q.goal]=q.need}
  assert.ok(items[s.ids[7]].comfort>=Math.max(...s.ids.map(id=>items[id].comfort)),s.name)
 }
 const first=sets[0],last=sets.at(-1),state={...own(),level:1},user=profile();state.own={...state.own};
 assert.deepEqual(openNow(state,user),[]);
 state.level=first.level;let l=ladder(first,state,user);
 assert.deepEqual(l.list.map(q=>q.state),['next',...Array(7).fill('shut')]);assert.ok(l.now.at>0&&l.now.at<l.now.need);
 for(const id of Object.keys(items).filter(id=>items[id].level).slice(0,first.steps[0].need))state.own[id]??=1;
 assert.deepEqual(openNow(state,user),[first.ids[0]]);assert.ok(mayBuy(first.ids[0],state,user)&&!mayBuy(first.ids[1],state,user)&&ladder(last,state,user).closed);
 for(const id of first.ids.slice(0,7))state.own[id]=1;
 l=ladder(first,state,user);assert.equal(l.now.state,'gift');assert.ok(isPrize(l.now.id)&&!mayBuy(l.now.id,state,user)&&mayBuy(first.ids[0],state,user));
 state.own[first.ids[7]]=1;assert.equal(ladder(first,state,user).now,null);assert.equal(mayBuy(first.ids[7],state,user),false)
});

test('The server refuses rare pieces out of turn, before their goal or twice for free',()=>{
 const [set]=sets,base=own(),filler=Object.keys(items).filter(id=>items[id].level===1&&!base.own[id]);
 const full={...base,level:set.level,own:{...base.own}};for(const id of filler)if(Object.keys(full.own).length<set.steps[0].need)full.own[id]=1;
 const poor={...full,own:{...base.own}},was=profile(full,{coins:90000}),buy=(from,ids,o={})=>{const next=copy(from);for(const id of ids){next.nest.own[id]=(next.nest.own[id]||0)+1;if(!isPrize(id))next.coins-=items[id].price}return Object.assign(next,o)};
 const [a,b]=set.ids,prize=set.ids[7];
 assert.equal(validEconomy(buy(was,[a]),was),true);
 assert.equal(validEconomy(buy(was,[a],{coins:was.coins}),was),false);
 assert.equal(validEconomy(buy(was,[b]),was),false);
 assert.equal(validEconomy(buy(was,[a,b]),was),false);
 assert.equal(validEconomy(buy(was,[prize]),was),false);
 const early=profile(poor,{coins:90000});assert.equal(validEconomy(buy(early,[a]),early),false);
 const low=profile({...full,level:1},{coins:90000});assert.equal(validEconomy(buy(low,[a]),low),false);
 const nearly=copy(was);for(const id of set.ids.slice(0,7))nearly.nest.own[id]=1;
 assert.equal(validEconomy(buy(nearly,[prize]),nearly),true);
 assert.equal(validEconomy(buy(nearly,[prize,prize]),nearly),false);
 const whole=buy(nearly,[prize]);assert.equal(validEconomy(buy(whole,[prize]),whole),false);assert.equal(validEconomy(buy(whole,[a]),whole),true)
});

test('The server charges for furniture, finishes, stars and land',()=>{
 const start=own(0),a=profile(start);
 assert.equal(validNest(profile(start),profile(null)),0);assert.equal(validNest(profile(null),profile(null)),0);assert.equal(validNest(profile(null),a),false);
 const buy=(change)=>{const n=copy(a);change(n.nest);return validNest(n,a)};
 assert.equal(buy(n=>{n.own.sofa3=2}),2*items.sofa3.price);
 assert.equal(buy(n=>{n.skins.push('w12')}),walls[12].price);assert.equal(buy(n=>{n.skins.push('o2')}),openings[2].price);
 assert.equal(buy(n=>{n.shine.bed1=2}),shineCost('bed1',1)+shineCost('bed1',2));
 assert.equal(buy(n=>{n.level=3}),levels[1].cost+levels[2].cost);
 assert.equal(buy(n=>{n.jobs[1]=3;n.own[jobs[0].gift]=(n.own[jobs[0].gift]||0)+1}),0);
 assert.equal(buy(n=>{n.plan.i=[];n.look.hour='toi'}),0);
 for(const cheat of [n=>{n.own.bed1=0},n=>{n.own.gold=1},n=>{n.own.mug=1.5},n=>{n.skins.push('w99')},n=>{n.skins.push('w012')},n=>{n.skins=[]},n=>{n.level=99},n=>{n.level=0},n=>{n.start=1},n=>{n.jobs[99]=1},n=>{n.jobs[1]=4},n=>{n.shine.bed1=5},n=>{n.extra=1},n=>{n.plan='x'.repeat(410000)}])assert.equal(buy(cheat),false,String(cheat))
});

test('Who had the moon sand has the star meadow in its place, and new tiles and grounds are kept',()=>{
 assert.ok(!grounds.some(q=>q.pattern==='lunar'));assert.equal(grounds[8].name,'Đồng hoa sao');
 const plan={...packs[0].plan,g:8},state=nestState({...packs[0],start:0,level:9,skins:['g8'],plan});
 assert.ok(state.skins.includes('g8'));assert.equal(encode(decode(state.plan,{level:9})).g,8);
 for(const [list,names] of [[floors,['Gạch terrazzo','Gạch cực quang']],[grounds,['Thảm anh đào','Sân ngọc hoàng cung']]])for(const name of names)assert.ok(list.some(q=>q.name===name));
 // The plain new tile costs nothing, like the other finishes to start with.
 assert.equal(floors.find(q=>q.pattern==='terrazzo').price,0)
});

test('A save is accepted when gold and EXP match, and refused when they do not',()=>{
 const a=profile(own(0)),next=(f)=>{const n=copy(a);f(n);return validEconomy(n,a,60000)};
 assert.ok(next(n=>{n.nest.own.sofa2=(n.nest.own.sofa2||0)+1;n.coins-=items.sofa2.price}));
 assert.ok(!next(n=>{n.nest.own.sofa2=(n.nest.own.sofa2||0)+1}));
 assert.ok(!next(n=>{n.nest.level=2}));assert.ok(next(n=>{n.nest.level=2;n.coins-=levels[1].cost;n.xp+=nestPay.up}));
 const xp=nestPay.job+3*nestPay.star,gold=nestPay.jobGold+3*nestPay.starGold;
 assert.ok(next(n=>{n.nest.jobs[1]=3;n.nest.own.bear=(n.nest.own.bear||0)+1;n.xp+=xp;n.coins+=gold}));
 assert.ok(!next(n=>{n.nest.jobs[1]=3;n.coins+=gold}));
 assert.ok(nestPay.guestGold<=goldPerExp()&&nestPay.jobGold/nestPay.job<=goldPerExp());
 const old=profile(null);assert.ok(validEconomy(profile(own(2)),old,1000));assert.ok(!validEconomy({...copy(old),nest:{...own(2),level:4}},old,1000));
 assert.ok(!validEconomy({...player({hero:0,name:'M',xp:0}),nest:{...own(0),level:2}},null,0))
});

test('A cosy home can always grow to the next level',()=>{
 // What the shop sells at a level, once each, is enough for the next one.
 for(let level=1;level<levels.length;level++){
  const list=Object.values(items).filter(q=>q.level<=level).sort((a,b)=>b.comfort-a.comfort).slice(0,levels[level-1].room),best=list.reduce((n,q)=>n+q.comfort,0)*(1+2*shine.bonus/100)+rooms.length*30+5*25;
  assert.ok(best>levels[level].need*1.05,'level '+(level+1)+': '+Math.round(best)+' / '+levels[level].need);
  assert.ok(levels[level].room>levels[level-1].room&&levels[level].cost>levels[level-1].cost)
 }
 assert.ok(floors.length>=20&&walls.length>=30)
});

test('The page loads the house and its styles in the right order',()=>{
 const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
 // Tổ Ấm stands on the lawn, Sảnh Danh Vọng is in the dock.
 assert.match(html,/<button id="nest" data-act="nest"/);
 assert.match(readFileSync(new URL('../public/lobby-front.js',import.meta.url),'utf8'),/<button id="fameDoor" data-act="fame"/);
 assert.ok(html.indexOf('href="nest.css"')<html.indexOf('href="panels.css"'))
});

test('New stairs stand clear of walls in every starter home',()=>{
 for(const p of packs){
  const home=decode(p.plan,{level:3,own:p.own}),it=addItem(home,'stairs');openSpot(home,it,0,0,3);
  const f=footprint(it,-.02),rooms=roomsOf(home,0,lotOf(3)),over=[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>rooms.at(it.x+f.half*a,it.z+f.deep*b));
  assert.ok(over[0]&&over.every(r=>r===over[0]),p.name)
 }
});

test('A friend can walk through a home without seeing the rest of the save',async()=>{
 const {DatabaseSync}=await import('node:sqlite'),{profile:account,room}=await import('../worker/index.js');
 const db=new DatabaseSync(':memory:');
 for(const name of readdirSync('drizzle').filter(p=>p.endsWith('.sql')).sort())db.exec(readFileSync('drizzle/'+name,'utf8'));
 const DB={prepare(query){const s=db.prepare(query);return {bind(...a){return {first:async()=>s.get(...a),run:async()=>s.run(...a),all:async()=>({results:s.all(...a)})}}}}};
 const req=(data,session='')=>new Request('https://example.org/api/room',{method:'POST',headers:{'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify(data)});
 const join=async name=>(await (await account(req({op:'new',account:name,password:'120934',data:{...player(),name}}),DB)).json()).session;
 const [host,guest]=[await join('Chủ Nhà'),await join('Khách')],ask=(d,s)=>room(req({op:'plaza',...d},s),DB);
 assert.deepEqual((await (await ask({garden:'homes'},guest)).json()).homes,[]);
 const nest={...own(2),level:3,look:{hour:'toi'}},put=v=>db.prepare("UPDATE player_saves SET data=json_set(data,'$.nest',json(?),'$.coins',4321) WHERE json_extract(data,'$.name')='Chủ Nhà'").run(JSON.stringify(v));
 put(nest);
 const {homes}=await (await ask({garden:'homes'},guest)).json();assert.equal(homes.length,1);assert.equal(homes[0].name,'Chủ Nhà');
 assert.deepEqual((await (await ask({garden:'homes'},host)).json()).homes,[]);
 assert.deepEqual(Object.keys(homes[0]).sort(),['hero','id','level','name']);assert.equal(homes[0].level,3);
 // The list of friends: who has a home and who has not, who is online, and nothing private.
 const list=async(q,s=guest)=>(await (await ask({garden:'homes',all:true,q},s)).json()).homes;
 const [away]=await list();assert.deepEqual(Object.keys(away).sort(),['hero','id','lastSeen','level','name','online']);assert.equal(away.online,false);assert.equal(away.lastSeen,0);
 await ask({},host);const [there]=await list();assert.equal(there.online,true);assert.ok(there.lastSeen>0);
 const [none]=await list(undefined,host);assert.equal(none.name,'Khách');assert.equal(none.level,0);assert.equal((await list(undefined,host)).length,1);
 assert.deepEqual((await list('chủ')).map(f=>f.name),(await list('Chủ')).map(f=>f.name));assert.deepEqual(await list('Không ai'),[]);
 const seen=await (await ask({garden:'home',target:homes[0].id},guest)).json();
 assert.deepEqual(Object.keys(seen.nest).sort(),['bridge','finds','hour','level','locked','plan','score','season','shine','sky']);assert.deepEqual(Object.keys(seen.nest.finds),['xuan','ha','thu','dong']);assert.equal(seen.nest.hour,'auto');assert.equal(seen.nest.level,3);assert.ok(seen.nest.score>300);
 assert.deepEqual(seen.nest.plan,encode(decode(nest.plan,{level:3,own:nest.own})));assert.doesNotMatch(JSON.stringify(seen),/4321|coins|own/);
 // Friends are those the owner has called on. The owner may open the home to all, or to nobody.
 const may=async()=>(await (await ask({garden:'home',target:homes[0].id},guest)).json()).nest.locked,friends=list=>db.prepare("UPDATE player_saves SET data=json_set(data,'$.friends',json(?)) WHERE json_extract(data,'$.name')='Chủ Nhà'").run(JSON.stringify(list));
 assert.equal(await may(),'friends');put({...nest,share:'all'});assert.equal(await may(),'');put(nest);friends([none.id]);assert.equal(await may(),'');put({...nest,share:'none'});assert.equal(await may(),'none');put(nest);
 // Furniture its owner does not have is left out of the picture.
 put({...nest,plan:{...nest.plan,i:[...nest.plan.i,['piano',0,0,0,0,0,0,100]]}});
 assert.ok(!(await (await ask({garden:'home',target:homes[0].id},guest)).json()).nest.plan.i.some(r=>r[0]==='piano'));
 assert.equal((await ask({garden:'home',target:'0000000000'},guest)).status,404);assert.equal((await ask({garden:'homes'})).status,401)
});

test('One touch of paper changes a piece, a wall, a room, the outside or every room',()=>{
 const home=emptyHome(),lot=lotOf(3),walls=()=>[...home.floors[0].walls.values()],at=(x,z,d)=>walls().find(w=>w.x===x&&w.z===z&&w.d===d);
 // Two rooms side by side, 4 by 3 and 3 by 3, that share the wall at x = 1.
 layRoom(home,0,{x1:-3,z1:-2,x2:1,z2:1});layRoom(home,0,{x1:1,z1:-2,x2:4,z2:1});
 const touch=(kind,scope,spot)=>reach(home,3,kind,scope,{f:0,...spot}),sides=list=>new Set(list.map(([w,n])=>[w.x,w.z,w.d,n].join())),back=at(-2,-2,0),inner={o:back,n:'b'},outer={o:back,n:'a'};
 assert.deepEqual(touch('w','one',inner),[[back,'b']]);
 // Inside, the back wall of the left room ends where the other room begins. Outside it goes on.
 assert.deepEqual([...sides(touch('w','line',inner))].sort(),[-3,-2,-1,0].map(x=>x+',-2,0,b').sort());
 assert.equal(touch('w','line',outer).length,7);
 assert.equal(touch('w','room',inner).length,2*(4+3));assert.equal(touch('w','out',inner).length,2*(7+3));assert.equal(touch('w','all',inner).length,2*(4+3)+2*(3+3));
 // Nothing is both inside and outside, and together they are every side there is.
 const all=sides(touch('w','all',inner)),out=sides(touch('w','out',inner));assert.ok([...all].every(k=>!out.has(k)));assert.equal(all.size+out.size,walls().length*2);
 for(const [scope,n] of [['one',1],['room',12],['all',21]])assert.equal(touch('f',scope,{o:home.floors[0].tiles.get((-2+40)*100-1+40),n:'id'}).length,n,scope);
 // A short wall that meets the long one ends the stretch on its own side only.
 layWall(home,0,wallRun({x:-1,z:-2},{x:-1,z:-1}));
 assert.deepEqual([...sides(touch('w','line',inner))].sort(),['-2,-2,0,b','-3,-2,0,b']);assert.equal(touch('w','line',outer).length,7);
 // Every floor of the home takes part in the outside, but no floor the lot does not have.
 layRoom(home,1,{x1:-3,z1:-2,x2:1,z2:1});const more=touch('w','out',inner).length;assert.equal(more,2*(7+3)+(lot.floors>1?2*(4+3):0));
 assert.deepEqual(Object.keys(scopes),['w','f'])
});

test('The camera and the pets of a walk are kept with the home',()=>{
 const look=nestState({start:0}).look;assert.equal(look.cam,'free');assert.equal(look.pets,true);
 assert.deepEqual(['back','first','top','x',undefined].map(cam=>nestState({start:0,look:{cam}}).look.cam),['back','first','free','free','free']);
 assert.equal(nestState({start:0,look:{pets:false}}).look.pets,false);assert.equal(nestState(nestState({start:0,look:{pets:false,cam:'back'}})).look.cam,'back');
 const home=own();assert.notEqual(validNest({nest:{...home,look:{...home.look,cam:'back',pets:false}},coins:0},{nest:home,coins:0}),false)
});

test('Tele purchases charge the matching currency once, and old homes get the free effect',()=>{
 const start=profile(own(0),{gems:9000});delete start.nest.portals;delete start.nest.portal;
 const base={...start,nest:nestState(start.nest)};
 assert.equal(base.nest.portal,'mist');assert.ok(validEconomy(base,start,60000));
 for(const [key,q] of Object.entries(portals)){
  if(key==='mist')continue;
  const next=copy(base);next.nest.portal=key;
  assert.equal(validNest(next,base),false);
  next.nest.portals.push(key);assert.ok(!validEconomy(next,base,60000));
  next.coins-=q.price||0;next.gems-=q.gems||0;
  assert.ok(validEconomy(next,base,60000),key);assert.equal(validNest(base,next),false);
  const swap=copy(next);swap.nest.portal='mist';assert.ok(validEconomy(swap,next,60000));
  swap.nest.portals.push(key);assert.equal(validNest(swap,next),false)
 }
});
test('Each kind of party is paid for once, kept for good and never given away',()=>{
 const start=profile(own(0),{coins:90000,gems:9000});delete start.nest.galas;delete start.nest.gala;
 const base={...start,nest:nestState(start.nest)};assert.deepEqual([base.nest.galas,base.nest.gala],[[],'home']);assert.ok(validEconomy(base,start,60000));
 const ranks=Object.values(galas).map(q=>q.rank);assert.deepEqual(ranks,[...ranks].sort());
 for(const [key,q] of Object.entries(galas)){
  assert.ok(q.minutes>0&&q.minutes*60<=festMost,key);assert.ok(q.shells.every(i=>shells[i]));if(key==='home')continue;assert.ok(!!q.price!==!!q.gems,key);
  const next=copy(base);next.nest.gala=key;assert.equal(validNest(next,base),false);
  next.nest.galas.push(key);assert.ok(!validEconomy(next,base,60000));next.coins-=q.price||0;next.gems-=q.gems||0;assert.ok(validEconomy(next,base,60000),key);assert.equal(validNest(base,next),false);
  const twice=copy(next);twice.nest.galas.push(key);assert.equal(validNest(twice,next),false);assert.deepEqual(nestState(next.nest).galas,[key])
 }
 const odd=copy(base);odd.nest.galas=['home'];assert.equal(validNest(odd,base),false)
});
test('While there is a stage the way leads over the podium to the dance floor, and nowhere else',()=>{
 for(const level of [1,6,14]){
  const home=decode(packs[1].plan,{level}),z=lotOf(level).d/2,gate={f:0,x:0,z:z+.6},floor={f:0,x:ring.x+1,z:z+ring.z+1};
  assert.ok(ring.x-ring.r>0,'clear of the neighbour in front');assert.ok(!walkways(home,level).path(gate,floor)?.arrived);
  home.gala={kind:'neon',z};const ways=walkways(home,level);assert.ok(ways.path(gate,floor)?.arrived,'level '+level);assert.ok(ways.path(gate,{f:0,x:ring.x,z:z+7})?.arrived,'up the steps');assert.ok(!ways.free(0,lotOf(level).w/2+2,z-3),'beside the land');
  assert.ok(Math.abs(groundAt(home,0,ring.x,z+7)-podium.high)<1e-9);assert.equal(groundAt(home,0,ring.x,z+ring.z),0);
  assert.equal(ways.free(0,ring.x+2.75,z+6.2),false,'a screen');assert.equal(ways.free(0,ring.x+5.6,z+ring.z),false,'over the edge')
 }
});
test('What a starter home brings later is free for those who live there already',()=>{
 for(const [start,pack] of packs.entries()){
  const now=profile(own(start)),was=copy(now),id=['traytea','ricecook','ceilfan'][start];assert.ok(pack.own[id]);delete was.nest.own[id];
  assert.equal(validNest(now,was),0);const two=copy(now);two.nest.own[id]=pack.own[id]+1;assert.equal(validNest(two,was),items[id].price)
 }
});

test('Each two-sided pane uses one unit through save, reload and repaint',async()=>{
 const R=await import('../public/nest-rules.js'),{finishChanges}=await import('../public/nest-hands.js');
 const {clear}=await import('../public/nest-manor-skins.js');
 for(const [id,p] of walls.entries()){
  assert.equal(!!p.glass,clear.has(p.pattern));
  if(!p.glass)continue;
  const h=R.emptyHome(),key='w'+id;
  R.setWall(h,0,0,0,0,{a:id,b:id,o:1});
  const plan=R.encode(h);
  assert.equal(R.usedIn(plan)[key],1);
  const copy=R.decode(plan,{counts:{[key]:1}}),w=[...copy.floors[0].walls.values()][0];
  assert.deepEqual([w.a,w.b,w.o],[id,id,1]);
  assert.equal(R.wearing(copy,key).length,1);
  assert.deepEqual(finishChanges([[w,'b']],'w',1),[[w,'b',1,'a',0]]);
  assert.equal(finishChanges([[w,'a'],[w,'b']],'w',id).length,0)
 }
});
