import test from 'node:test';
import assert from 'node:assert/strict';
import {player} from '../public/player.js';
import {traits,talent} from '../public/pet-traits.js';
import {habitats,homeFor,homeYield,eggs,levels,crops,tend,petLevel,sweep,islandStatus,gardenState} from '../public/farm.js';
import {foodRule} from '../public/fish-food.js';
import {studio} from '../public/models.js';
import {Scene,Box3} from '../public/three.module.min.js';
import {buildIsland,islandModel,islandSpan} from '../public/pet-islands.js';
import {islandEffects} from '../public/island-fx.js';
import {castLight,stuffs} from '../public/clay-looks.js';
import {groundAt,footOf} from '../public/island-realm.js';
import {withNumbers} from '../public/numbers.js';
import {glossary,islandSheet} from '../public/pet-glossary.js';

const reload=u=>player(JSON.parse(JSON.stringify(u)));
const resident=(hatched,extra={})=>player({farm:{nursery:2,hatched,harvests:85,stars:55,foodRule,stock:crops.map(()=>2),...extra}});
test('Each species has its own progression and a home benefit with two unlocks and awakening',()=>{
 const titles=new Set();
 for(const {pet} of eggs){
  const {start,peak,legend,crop}=traits[pet];
  assert.ok(start>=2&&start<peak&&peak<10&&crops[crop]);
  titles.add(legend);
  const h=homeFor(pet);
  for(const [level,awake,tier] of [[1,false,0],[start,false,1],[peak,false,2],[10,true,3]]){
   const bonus=talent(pet,level,awake);
   assert.equal(bonus.tier,tier);
   const plain=homeYield(h,level),extra=homeYield(h,level,pet,awake);
   if(!tier)assert.deepEqual(plain,extra);
   else if(bonus.stat==='speed')assert.ok(extra.seconds<plain.seconds);
   else assert.equal(extra[bonus.stat],plain[bonus.stat]+bonus.value)
  }
 }
 assert.equal(titles.size,eggs.length)
});
test('Favourite crops reward affection without adding communal feed or skipping levels',()=>{
 for(const {pet} of eggs){
  const idx=traits[pet].crop;
  const u=resident([pet]);
  assert.ok(tend(u,pet,'meal',idx));
  assert.equal(u.farm.stock[idx],1);
  assert.equal(petLevel(u,pet),2);
  assert.equal(u.farm.food,0);assert.equal(u.farm.affection[pet],2);
  u.farm.stock[idx]=0;
  assert.equal(tend(u,pet,'meal',idx),false);
  u.farm.stock[idx]=2;u.farm.fed[pet]=levels.at(-1);
  assert.ok(tend(u,pet,'meal',idx,0,Date.now()+25*3600000));
  assert.equal(u.farm.stock[idx],1)
 }
});
test('Work locks awakening until collection and pays the original skill tier once across reload',()=>{
 let u=resident([1],{fed:{1:65}});
 assert.ok(tend(u,1,'work',0,0,100));
 const job=u.farm.homes[0][0];
 assert.ok(!tend(u,1,'awaken'));
 u=reload(u);
 const amount=homeYield(0,10,1,false);
 assert.ok(tend(u,1,'gather',0,0,job.ready));
 assert.equal(u.farm.food,amount.food);
 assert.equal(tend(u,1,'gather',0,0,job.ready),false);
 assert.ok(tend(u,1,'awaken'));
 assert.ok(tend(u,1,'work',0,0,job.ready));
 u=reload(u);
 assert.ok(u.farm.homes[0][0].awakened);
 assert.ok(tend(u,1,'gather',0,0,u.farm.homes[0][0].ready));
 assert.equal(u.farm.food,amount.food+homeYield(0,10,1,true).food)
});
test('Habitat order persists, excludes visitors and auto-fills newly hatched residents',()=>{
 let u=resident([1,2,5],{layout:[[1,1,5,42]]});
 assert.deepEqual(u.farm.layout[0],[1,2]);
 assert.equal(tend(u,1,'swap',5),false);
 assert.equal(tend(u,1,'swap',3),false);
 assert.ok(tend(u,1,'swap',2));
 assert.ok(tend(u,1,'breed',2,0,100));
 assert.ok(tend(u,1,'hatch',0,0,200000));
 u=reload(u);
 assert.deepEqual(u.farm.layout[0],[2,1,3])
});
test('Island upgrades require residents and stars, with offline income capped at six hours',()=>{
 // An island nobody lives on has no level. One with residents keeps what it paid for.
 let u=resident([1,2,3],{lodges:[null,{rank:3,start:0}]});
 const step=1800000;
 assert.equal(u.farm.lodges[1],null);
 assert.equal(tend(u,1,'buildIsland',1,0,0),false);
 assert.ok(tend(u,1,'buildIsland',0,0,0));
 assert.equal(u.farm.stars,47);
 assert.equal(tend(u,1,'pickup',0,0,step-1),false);
 assert.ok(tend(u,1,'pickup',0,0,step+50));
 assert.equal(tend(u,1,'pickup',0,0,step+51),false);
 assert.equal(u.farm.stars,48);
 u=reload(u);
 assert.ok(tend(u,1,'buildIsland',0,0,step*2));
 assert.equal(u.farm.stars,29);
 assert.equal(tend(u,1,'buildIsland',0,0,step*3),false);
 assert.equal(islandStatus(u.farm,0,step*30).stars,24);
 assert.ok(tend(u,1,'pickup',0,0,step*30));
 assert.equal(u.farm.stars,53);
 assert.equal(tend(u,1,'pickup',0,0,step*30),false);
 u=resident([1,2],{stars:7});assert.equal(tend(u,1,'buildIsland',0),false)
});
test('Sweeping either way uses one action on one row, respecting storage and existing crops',()=>{
 const u=player({farm:{harvests:20,scoreRule:1,nursery:2}});
 assert.ok(sweep(u,0,2,0,0,100));
 assert.equal(sweep(u,0,1,3,0,100),false);
 assert.equal(sweep(u,0,0,2,0,101),false);
 u.farm.plots[1]=null;
 u.farm.plots[2].ready=90000;
 assert.ok(sweep(u,0,0,2,0,60100));
 assert.deepEqual(u.farm.plots.slice(0,2),[null,null]);
 assert.equal(u.farm.harvests,21);
 assert.ok(sweep(u,0,0,2,1,60500));
 assert.equal(u.farm.plots[2].crop,0);
 u.farm.stock[0]=23;
 assert.ok(sweep(u,0,2,0,1,300500));
 assert.equal(u.farm.stock[0],24);
 assert.ok(u.farm.plots[0]&&u.farm.plots[1])
});
test('All four 3D habitats have finite geometry and moving landmarks',()=>{
 const scene=new Scene(),kit=studio({compact:true});
 for(let i=0;i<habitats.length;i++){
  const land=buildIsland(scene,kit,i,3,3.36,3);
  for(const t of [0,5]){
   land.animate(t,.76);
   const b=new Box3().setFromObject(land.island,true);
   assert.ok(b.max.y>1&&b.min.y<0&&b.max.z>3);
   assert.ok([...b.min.toArray(),...b.max.toArray()].every(Number.isFinite))
  }
  kit.clear(land.island);land.island.removeFromParent()
 }
 kit.dispose(scene)
});
test('Each island level adds to the scene, and its numbers follow the admin page',()=>{
 for(let area=0;area<4;area++){
  let first=0,ground=0;
  for(let rank=1;rank<=5;rank++){
   const {narrow,depth}=islandSpan(rank);
   let size=0;
   const island=islandModel(area,narrow,depth,rank,true,true);
   island.traverse(m=>{if(m.isMesh){size+=m.geometry.index.count/3;m.geometry.dispose();m.material.dispose()}});
   // Each level is richer than the plain island and never heavy for a phone.
   first||=size;
   assert.ok(size<62000&&(rank===1||size>first+4000),area+' '+rank+' '+size);
   // From rank 3 on the home climbs higher with each level.
   const top=groundAt(rank,0,-.7);
   assert.ok(rank<3?top===0:top>ground,area+' '+rank+' '+top);ground=top
  }
 }
 const user={farm:gardenState({nursery:2,hatched:[1,2,3],stars:50,harvests:20,lodges:[{rank:2,start:0}],builds:[[{slot:7,kind:1,rank:1}]]})};
 withNumbers({'pets.lodge.cost.1':3,'pets.lodge.minutes':60,'pets.lodge.slots.1':4},()=>{
  const now=islandStatus(user.farm,0,3600000);
  assert.deepEqual([now.cost,now.stars,now.slots],[3,1,4]);
  // A lower limit stops new buildings and keeps the ones already paid for.
  assert.equal(gardenState(user.farm).builds[0].length,1)
 });
 assert.equal(islandStatus(user.farm,0,3600000).cost,20)
});
test('The living effects grow with each level and stay light',()=>{
 for(let area=0;area<4;area++){
  assert.equal(islandEffects(area,1,2.81),null);
  let last=0;
  for(let rank=2;rank<=5;rank++){
   const {narrow,depth}=islandSpan(rank),full=islandEffects(area,rank,narrow,depth),calm=islandEffects(area,rank,narrow,depth,true);
   const size=full.count+full.root.children.reduce((n,{geometry:g})=>n+(g.index?g.index.count/3:0),0);
   assert.ok(size>last&&size<(rank<5?8000:20000)&&full.count<460,area+' '+rank+' '+size+' '+full.count);
   // The dragon of the last level has half the scales on a phone.
   const weight=e=>e.root.children.reduce((n,{geometry:g})=>n+(g.index?g.index.count/3:0),0);
   assert.ok(calm.count<full.count*.75&&weight(calm)<10000);
   assert.ok(full.root.children.length<=rank+1);
   for(const {geometry} of full.root.children)for(const a of Object.values(geometry.attributes))assert.ok(a.array.every(Number.isFinite));
   last=size;full.dispose();calm.dispose()
  }
 }
});
test('A building on a terrace stands on its top, and its pet stops in front of the wall',()=>{
 assert.equal(groundAt(2,0,-.8),0);assert.equal(footOf(2,0,-.8),-.8);
 for(const rank of [3,4,5]){
  assert.ok(groundAt(rank,-.21,-.83)>.5);assert.equal(groundAt(rank,-.21,footOf(rank,-.21,-.83)),0);
  assert.equal(footOf(rank,.4,.5),.5)
 }
});
test('The word book has no gaps, and the upgrade sheet compares this level with the next one only',()=>{
 const farm=gardenState({nursery:2,hatched:[1,2,3],stars:9,harvests:20,lodges:[{rank:2,start:0}]});
 const sheet=islandSheet(farm,0,islandStatus(farm,0,0),'');
 assert.match(sheet,/1 sao \/ 30 phút/);assert.match(sheet,/Cần có để lên cấp 3/);assert.match(sheet,/9\/20/);
 assert.match(sheet,/haven-0-2\.webp/);assert.match(sheet,/haven-0-3\.webp/);assert.match(sheet,/2 sao \/ 30 phút/);
 assert.doesNotMatch(sheet,/haven-0-4|cấp 4|cấp 5/);
 const words=glossary(farm,2);
 for(const name of ['Sao','Hạt hiếm','Trứng ánh kim','Pet Ánh kim'])assert.ok(words.includes('<b>'+name+'</b>'));
 assert.doesNotMatch(words,/undefined|NaN/)
});
test('Stone, tiles, leaves and cloud of an island carry what their looks need',()=>{
 for(let area=0;area<4;area++)for(const rank of [1,3,5]){
  const {narrow,depth}=islandSpan(rank),island=islandModel(area,narrow,depth,rank),seen=new Set();
  island.traverse(m=>{
   if(!m.isMesh)return;
   const {name}=m.material,{uv,position}=m.geometry.attributes;
   seen.add(name);
   assert.ok(name==='shade'||name==='glow'||stuffs.includes(name),name);
   if(['stone','tile','rail','fall','puff'].includes(name))assert.ok(uv&&uv.count===position.count&&uv.array.every(Number.isFinite),name);
   // A puff of cloud knows its own radius.
   if(name==='puff')for(let i=0;i<uv.count;i++)assert.ok(uv.getX(i)>0)
  });
  for(const name of ['land','leaf',...rank>2?['stone','tile','gold','cliff','fall']:[],...rank>4?['rail','puff']:[]])assert.ok(seen.has(name),area+' '+rank+' '+name);
  // The renderer without WebGL keeps the painted colours and takes no light.
  assert.equal(castLight({cpu:true},[island],narrow,depth),null)
 }
});
