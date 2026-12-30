import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {places,signNames,signOn,signTour,spread} from '../public/nest-signs.js';
const one=[{x:0,z:0,w:40,d:30}],more=[...one,{x:52,z:0,w:46,d:36},{x:-50,z:0,w:40,d:30}];
test('Twelve signs hang clear of every island, also with neighbours',()=>{
 for(const lots of [one,more]){
  const all=places(spread(lots));assert.equal(new Set(all.map(p=>p.id)).size,12);assert.equal(signNames.length,12);
  for(const p of all)for(const l of lots)assert.ok(Math.hypot(Math.max(0,Math.abs(p.x-l.x)-l.w/2),Math.max(0,Math.abs(p.z-l.z)-l.d/2),p.y)>p.r+5,'Sign '+p.id+' touches an island');
  for(const p of all)for(const q of all)if(p!==q)assert.ok(Math.hypot(p.x-q.x,p.y-q.y,p.z-q.z)>p.r+q.r-6,p.id+' lies over '+q.id)
 }
});
test('A tap finds the sign it points at, but not through the ground',()=>{
 const box=spread(one),from=new T.Vector3(0,60,0);
 for(const p of places(box)){const ray={origin:from,direction:new T.Vector3(p.x,p.y,p.z).sub(from).normalize()};assert.equal(signOn(ray,box),p.id);assert.equal(signOn(ray,box,()=>true),p.y<3?-1:p.id)}
 assert.equal(signOn({origin:from,direction:new T.Vector3(0,1,0)},box),-1)
});
test('The camera sees each sign whole, wide or tall',()=>{
 const box=spread(more),look=new T.Vector3(),on=new T.Vector3();
 for(const [tall,aspect] of [[false,16/9],[true,390/844]])for(const p of places(box)){
  const tour=signTour();tour.choose(p.id);assert.ok(tour.view(look,on,tall,box,0)>2);
  const camera=new T.PerspectiveCamera(tall?58:46,aspect,.1,500);camera.position.copy(on);camera.lookAt(look);camera.updateMatrixWorld();
  const side=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion),up=new T.Vector3(0,1,0).applyQuaternion(camera.quaternion);
  for(const [a,v] of [[side,'x'],[up,'y']])for(const by of [-.8,.8]){const q=new T.Vector3(p.x,p.y,p.z).addScaledVector(a,by*p.r).project(camera);assert.ok(Math.abs(q[v])<1,'Sign '+p.id+' leaves the picture '+q[v])}
 }
});
