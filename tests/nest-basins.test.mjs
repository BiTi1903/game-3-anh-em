import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {items,poolside} from '../public/nest-data.js';
import {basins,canSwim,keepIn,leapOf,reachOf} from '../public/nest-basins.js';
import {addItem,emptyHome,groundAt,lotOf} from '../public/nest-rules.js';
import {walkways} from '../public/nest-walk.js';
import {acts,driverFit,playground} from '../public/nest-play.js';
import {capacity} from '../public/nest-seats.js';
import {inside,outside} from '../public/nest-tops.js';
import {applyNumbers} from '../public/numbers.js';

// One pool in an empty yard and somebody made of joints beside it.
function yard(id,more={},rest=()=>{}){
 const limb=a=>{const g=new T.Group();a.add(g);return g},a=new T.Group(),actor={a,limbs:[0,1,2,3].map(()=>limb(a)),top:limb(a),ground:limb(a)};
 const home=emptyHome(),said=[],splashes=[],hero={x:0,z:5,y:0,f:0,yaw:0,path:[],actor};addItem(home,id,{x:0,z:0,...more});rest(home);
 const it=home.items[0],b=new T.Group();b.userData={it,moves:[],stars:[]};
 const play=playground({home,hero,herd:[],bodies:new Map([[it.n,b]]),world:new T.Group(),paint:{solid:new T.MeshBasicMaterial()},ground:(f,x,z)=>groundAt(home,f,x,z),lot:()=>lotOf(8),tall:()=>3,ways:()=>walkways(home,8),roomy:()=>false,say:w=>said.push(w),splash:(p,big)=>splashes.push(big),shaken(){}});
 const run=(s,each)=>{for(let t=0;t<s;t+=.04){play.frame(.04,t);each?.()}},local=()=>{const p=inside(it,hero.x,hero.z);return {x:p.u,z:p.v}};
 return {home,it,hero,play,said,splashes,run,local}
}
const wet=(q,p,room=0)=>assert.ok(reachOf(q,p.x,p.z,room)<=1.001,JSON.stringify(p));

test('Each pool has four swimmers, water inside its edges and a leap that ends in it',()=>{
 for(const [id,q] of Object.entries(basins)){
  assert.ok(canSwim(id)&&items[id].cat==='ho'&&acts[id].do==='basin'&&capacity(id)===4,id);
  assert.ok(Math.abs(q.at[0])+q.x<items[id].w/2&&Math.abs(q.at[1])+q.z<items[id].d/2,id);
  assert.equal(q.starts.length,4);for(const [x,z] of q.starts)wet(q,{x,z},.3);
  const path=leapOf(id,{x:q.at[0],z:q.at[1]},1.7);
  for(let i=1;i<path.length;i++)assert.ok(path[i][0]>path[i-1][0]&&path[i].every((v,k)=>k===4?typeof v==='string':Number.isFinite(v)),id);
  wet(q,{x:path.at(-1)[1],z:path.at(-1)[3]});assert.equal(path.at(-1)[2],q.y);assert.ok(path.at(-1)[0]<13,id+' takes '+path.at(-1)[0])
 }
});

test('A swimmer goes where the stick points and never leaves the water, however the pool is turned or sized',()=>{
 for(const id of Object.keys(basins))for(const more of [{},{r:90},{r:215,s:150},{r:40,s:60}]){
  const {play,it,hero,run,local}=yard(id,more),q=basins[id];assert.ok(play.start(it),id);run(1.2);
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4;play.stick(Math.sin(a),Math.cos(a));const x=hero.x,z=hero.z;run(1);run(3,()=>wet(q,local(),.3));
   if(id==='wpool'&&!more.r&&(k===1||k===5))assert.ok((hero.x-x)*Math.sin(a)>.2,'swims that way '+k)
  }
  play.stick(0,0);run(9,()=>wet(q,local(),.3));
  play.stop();assert.equal(hero.actor.a.scale.x,1);assert.equal(hero.actor.ground.visible,true);assert.equal(hero.rest,null)
 }
});

test('The second button climbs, leaps once and comes up again, with a splash',()=>{
 for(const id of Object.keys(basins)){
  const {play,it,hero,run,local,splashes,said}=yard(id);assert.equal(play.leap(),false);play.start(it);assert.equal(play.leap(),false,'not in the air');run(1.4);
  assert.deepEqual(splashes,[false]);assert.equal(play.leap(),true);assert.equal(play.leap(),false,'one at a time');
  let high=0;run(13,()=>{high=Math.max(high,hero.y)});
  assert.ok(high>.2,id+' '+high);assert.deepEqual(splashes,[false,true]);assert.ok(!play.now.way);wet(basins[id],local(),.3);
  assert.equal(said.includes('slide'),id==='wslide');assert.equal(play.leap(),true)
 }
});

test('A tap on the water calls the swimmer, a tap beside the pool does not',()=>{
 const {play,it,run,local}=yard('wpool',{r:90,x:2,z:-1}),to=outside(it,2,.6),off=outside(it,0,4);
 play.start(it);run(1.4);assert.equal(play.driveTo(off.x,off.z),false);assert.equal(play.driveTo(to.x,to.z),true);run(6);
 const p=local();assert.ok(Math.hypot(p.x-2,p.z-.6)<.45,JSON.stringify(p))
});

test('Floats lie on the water and are swum around; the owner sets the speed',()=>{
 const q=basins.wpool,{play,it,hero,run,local}=yard('wpool',{},h=>addItem(h,'wduck',{x:.9,z:0,y:q.y}));
 play.start(it);run(1);play.stick(0,-1);run(3);play.stick(1,.02);
 run(6,()=>{const p=local();assert.ok(Math.hypot(p.x-.9,p.z)>.55,JSON.stringify(p))});
 const way=speed=>{applyNumbers({'nest.pool.speed':speed});const y=yard('wpool',{r:0});y.hero.x=-3;y.play.start(y.it);y.run(1);const x=y.hero.x;y.play.stick(1,0);y.run(1.4);return y.hero.x-x};
 try{const slow=way(.6),fast=way(3);assert.equal(poolside.speed,3);assert.ok(fast>slow*2,slow+' '+fast)}finally{applyNumbers({})}
});

test('A buyer watches somebody swim and leap, and a large pool keeps people at their size',()=>{
 const {play,it,run,splashes}=yard('wslide');assert.ok(play.start(it,{show:true}));run(34);assert.ok(splashes.includes(true));
 assert.equal(driverFit('wpool',200),1);assert.equal(driverFit('wpool',50),.5);
 const p=keepIn(basins.wlagoon,{x:9,z:9});wet(basins.wlagoon,p,.3)
});

test('Snow leaves the water open, and a material without the marks of a model still compiles',async()=>{
 const {dress}=await import('../public/nest-paint.js'),T=await import('../public/three.module.min.js');
 const shader=o=>{const s={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};dress(new T.MeshStandardMaterial(),o).onBeforeCompile(s);return s.fragmentShader};
 assert.match(shader({surf:true,air:'item'}),/airSnow\*=1\.-max\(step\(1\.5,vSurf\.x\)/);
 for(const air of ['item','leaf','ground','rim','roof'])assert.doesNotMatch(shader({air}),/vSurf/,air)
});
