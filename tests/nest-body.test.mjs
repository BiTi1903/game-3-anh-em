import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {items} from '../public/nest-data.js';
import {model} from '../public/nest-models.js';
import {addItem,emptyHome,groundAt} from '../public/nest-rules.js';
import {capacity,restSpots} from '../public/nest-seats.js';
import {acts,canRide,driverFit,playground} from '../public/nest-play.js';
import {restFit,topAt} from '../public/nest-fit.js';
import {easer,reach,repose,rock,rocked,tuckIn} from '../public/nest-body.js';
import {gestures,station,stepOf,stepUnder} from '../public/nest-work.js';
import {openAt,opening,openings} from '../public/nest-open.js';

// A player with the joints of figure.js, and a mark in each palm and at the hips.
function doll(){
 const at=(to,x,y,z)=>{const g=new T.Group();g.position.set(x,y,z);to.add(g);return g};
 const a=new T.Group(),spine=at(a,0,.5,0),limbs=[],wrists=[],knees=[],palms=[];
 for(const s of [-1,1]){
  const leg=at(a,s*.132,.47,0);knees.push(at(leg,0,-.185,0));
  const arm=at(spine,s*.267,.368,0),wrist=at(arm,0,-.137,.041);palms.push(at(wrist,s*.064,-.123,.037));wrists.push(wrist);limbs.push(leg,arm)
 }
 a.scale.setScalar(.72);return {a,limbs,wrists,top:at(spine,0,.4,0),joints:{spine,knees},palms}
}
const paint={solid:new T.MeshBasicMaterial(),glass:new T.MeshBasicMaterial()};
const rests=Object.values(items).filter(q=>(q.seat||q.lie)&&!canRide(q.id)&&!acts[q.id]&&!model(q.id,0).wait);
const numbers=o=>Object.values(o).flatMap(v=>typeof v==='number'?[v]:[]);

test('Every seat and every bed carries the body on its own surface',()=>{
 assert.ok(rests.length>30);
 for(const q of rests)for(let slot=0;slot<capacity(q.id);slot++){
  const S=.72*driverFit(q.id,100),f=restFit(q.id,slot,S),name=q.id+' '+slot;
  assert.ok(numbers(f).every(Number.isFinite),name);
  if(f.kind==='lie'){
   // The middle of the back lies on the mattress, not above it and not in it.
   const hip=f.y+.47*S*Math.sin(f.tilt),back=hip-.16*S-f.mat;assert.ok(back>-.12&&back<.2,name+' lies '+back.toFixed(2)+' above the mattress');
   assert.ok(f.tilt>=0&&f.tilt<=.42,name)
  }else{
   const under=f.y+.36*S,top=topAt(q.id,f.x,f.z,under+.3);assert.ok(top!==null&&Math.abs(top-under)<.16,name+' sits '+(under-(top??0)).toFixed(2)+' above the cushion')
  }
  assert.ok(Math.hypot(f.x-restSpots(q.id)[slot][0],f.z-restSpots(q.id)[slot][1])<1.4,name)
 }
});

test('A hand reaches a point in front of the player and says how far away the rest is',()=>{
 const d=doll();d.a.scale.setScalar(1);
 for(const lean of [0,.3])for(const [x,y,z] of [[.15,.75,.2],[.1,.7,.18],[.3,.95,.18],[.25,.68,.1]])for(const i of [0,1]){
  d.joints.spine.rotation.set(lean,0,0);const p=new T.Vector3(i?x:-x,y,z),short=reach(d,i,...p.toArray());d.a.updateMatrixWorld(true);
  assert.ok(Math.abs(d.palms[i].getWorldPosition(new T.Vector3()).distanceTo(p)-short)<.04,[lean,x,y,z,i].join())
 }
 assert.ok(reach(d,1,.3,.8,1.4)>.9)
});

function room(id,table=false){
 const home=emptyHome();let y=0;if(table){addItem(home,'table2',{x:0,z:0});y=.75}
 const it=addItem(home,id,{x:0,z:0,y,r:90,f:0}),bodies=new Map();if(items[id].kind!=='w')it.y=y;
 for(const o of home.items){const b=new T.Group();b.userData={it:o,moves:[],stars:[],show:true,lively:false};b.position.set(o.x,o.y,o.z);b.rotation.y=o.r*Math.PI/180;bodies.set(o.n,b)}
 const hero={actor:doll(),x:1.2,z:.1,y:0,f:0,yaw:0,path:[]},world=new T.Group();
 const host={home,bodies,hero,herd:[],world,paint,ground:(f,x,z)=>groundAt(home,f,x,z),lot:()=>({w:20,d:20}),tall:()=>3,ways:()=>({free:()=>true}),roomy:()=>false,say(){},shaken(){}};
 return {home,it,b:bodies.get(it.n),hero,world,host,play:playground(host)}
}

test('Whoever works stands clear of the piece, looks at it and gets a step up to a high top',()=>{
 for(const [id,a] of Object.entries(acts)){
  if(a.do!=='use'||a.at||!gestures[a.arms])continue;
  const {home,it,hero}=room(id,items[id].kind==='t'),p=station(home,it,a,hero,()=>true);
  assert.ok(numbers(p).every(Number.isFinite),id);assert.ok(p.step>=0&&p.step<=.5&&p.step===(p.chair?0:stepOf(home,it,a)),id);
  if(items[id].kind==='w')continue;
  const s=it.s/100,q=items[id];if(items[id].kind!=='t')assert.ok(Math.abs(p.x)>q.d*s/2||Math.abs(p.z)>q.w*s/2,id+' stands in it');
  assert.ok(Math.sin(p.yaw)*-p.x+Math.cos(p.yaw)*-p.z>-.05,id+' looks away')
 }
 assert.ok(stepOf(room('stove').home,room('stove').it,acts.stove)>.1);
 const d=doll();assert.ok(stepUnder(d,.3,paint));assert.ok(d.step&&!stepUnder(d,.3,paint));d.a.updateMatrixWorld(true);
 assert.ok(Math.abs(d.step.getWorldPosition(new T.Vector3()).y+.3)<1e-6);stepUnder(d,0,paint);assert.equal(d.step,null)
});

test('A cupboard opens in its own place and everything is cleared away afterwards',()=>{
 for(const id of Object.keys(openings)){
  assert.ok(acts[id],id);const {it,b,world,host,play,hero}=room(id),move=opening(it,host);
  assert.equal(world.children.length,1,id);move(0);const box=new T.Box3().setFromObject(world);move(1);const wide=new T.Box3().setFromObject(world);
  assert.ok(Number.isFinite(wide.min.x)&&wide.min.distanceTo(box.min)+wide.max.distanceTo(box.max)>.1,id+' opens');
  assert.ok(box.min.distanceTo(b.position)<3,id);move(null);assert.equal(world.children.length,0,id);
  // The same through the game itself, together with the step and the cup.
  assert.ok(play.start(it),id);for(let t=0;t<3;t+=.04)play.frame(.04,t);assert.equal(world.children.length,1,id);
  play.stop();assert.equal(world.children.length,0,id);assert.ok(!hero.actor.step&&!hero.actor.held,id)
 }
 assert.equal(openAt({arms:'sip'},9),0);assert.equal(openAt({arms:'pull'},9),1)
});

test('What is held is the very piece from the shelf, and it goes back',()=>{
 const list=Object.keys(acts).filter(id=>acts[id].hold);assert.ok(list.length>=5);
 for(const id of list){
  const {it,b,hero,play}=room(id,items[id].kind==='t');play.start(it);for(let t=0;t<1;t+=.04)play.frame(.04,t);
  assert.equal(hero.actor.held.geometry,model(id,0).solid,id);assert.equal(b.visible,false,id);play.stop();assert.equal(b.visible,true,id);assert.equal(hero.actor.held,null,id)
 }
});

test('A body goes from one posture to the next without a jump, and a blanket leaves with the sleeper',()=>{
 const d=doll(),ease=easer(d),bed=restFit('bed1',0,.72);d.a.position.set(1,0,1);ease.step('walk',.04);
 let last=d.a.position.clone();
 for(let t=0;t<2;t+=.04){
  d.a.position.set(bed.x,bed.y,bed.z);d.a.rotation.set(bed.tilt-Math.PI/2,0,0,'YXZ');repose(d,bed,t);ease.step('rest',.04,true);
  assert.ok(d.a.position.distanceTo(last)<.2,'jumps '+d.a.position.distanceTo(last));last=d.a.position.clone()
 }
 assert.ok(last.distanceTo(new T.Vector3(bed.x,bed.y,bed.z))<1e-6);
 assert.ok(tuckIn(d,bed,paint));assert.ok(d.quilt.geometry.attributes.position.array.every(Number.isFinite));assert.ok(!tuckIn(d,bed,paint));assert.ok(tuckIn(d,null));assert.equal(d.quilt,null)
});

test('A rocking chair tips together with the player and stands straight again',()=>{
 const b=new T.Group(),a=new T.Group();b.position.set(2,0,1);b.rotation.y=1;let most=0;
 for(let t=0;t<6;t+=.05){a.position.set(2,.4,1);a.rotation.set(0,1,0);rock(b,a,t);most=Math.max(most,Math.abs(b.rotation.x));assert.ok(a.position.distanceTo(new T.Vector3(2,.4,1))<.06)}
 assert.ok(most>.05);rocked(b);assert.equal(b.rotation.x,0)
});
