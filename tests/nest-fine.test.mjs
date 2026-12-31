import assert from 'node:assert/strict';
import test from 'node:test';
import {model,models} from '../public/nest-models.js';
import {lux} from '../public/nest-lux.js';
import {openness} from '../public/nest-fine.js';
import {boundsOf} from '../public/nest-motion.js';
import {frameBudget} from '../public/frame-budget.js';
import * as T from '../public/three.module.min.js';

const layers=g=>[g,...g.parts||[]].flatMap(s=>['solid','glass'].map(k=>s[k]).filter(Boolean));
test('every piece of the app has whole shapes, and those built afresh stand in the same place',()=>{
 for(const id of Object.keys(models)){
  const g=model(id,0,2);if(g.wait)continue;
  for(const s of layers(g))for(const k of ['position','normal','color']){const a=s.attributes[k].array;for(let i=0;i<a.length;i++)if(!Number.isFinite(a[i]))assert.fail(id+' '+k)}
  if(!lux[id])continue;
  const was=boundsOf(model(id,0,1)),now=boundsOf(g),a=was.getSize(new T.Vector3()),b=now.getSize(new T.Vector3());
  for(const k of 'xyz')assert.ok(Math.abs(a[k]-b[k])<Math.max(.24,a[k]*.3),id+' '+k+' '+a[k].toFixed(2)+' is now '+b[k].toFixed(2));
  assert.ok(now.min.y>-.06||now.min.y>was.min.y-.12,id+' sinks')
 }
});
test('a browser never gets the finer shapes',()=>{
 for(const id of ['sofa2','bookcase','tree']){const n=q=>layers(model(id,0,q)).reduce((a,s)=>a+s.index.count,0);assert.ok(n(1)<n(1.5)&&n(1.5)<=n(2),id)}
});
test('the shade of a piece is dark inside and light outside',()=>{
 const box=new T.BoxGeometry(1,1,1),inner=new T.BoxGeometry(.7,.7,.7),pos=[...box.attributes.position.array,...inner.attributes.position.array],nor=[...box.attributes.normal.array,...inner.attributes.normal.array],idx=[...box.index.array,...[...inner.index.array].map(i=>i+24)],o=openness(pos,nor,idx);
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;assert.ok(mean([...o].slice(0,24))>.9&&mean([...o].slice(24))<.9,[...o].join(' '))
});
test('a late phone gives up what is only beautiful before motion, and gets it back',()=>{
 const clock=frameBudget({max:60,floor:1,emergencyFloor:1,layers:3});let now=1;const run=(n,gap)=>{for(let i=0;i<n;i++)clock.due(now+=gap)};
 run(200,1000/60);assert.equal(clock.eased,0);
 run(60,26);assert.ok(clock.eased>0);assert.equal(clock.fps,60);
 run(600,40);assert.equal(clock.eased,3);assert.equal(clock.fps,30);
 run(6000,1000/60);assert.equal(clock.fps,60);assert.equal(clock.eased,0)
});
