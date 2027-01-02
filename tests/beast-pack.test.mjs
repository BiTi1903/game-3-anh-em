import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../public/three.module.min.js';
import {kinds,pack} from '../public/beast-pack.js';

const names=[...kinds,'dolphin','whale','ray','dragon'];
globalThis.fetch=async file=>new Response(await readFile('public/'+file));

test('All animals of Tổ Ấm load, each triangle has its corners and the near one is drawn in full',async()=>{
 const p=pack({names}),camera=new T.PerspectiveCamera();await p.ready();
 const meshes=p.children.filter(m=>m.isMesh);assert.equal(meshes.length,names.length*3*2);
 for(const m of meshes){const g=m.geometry,corners=g.attributes.position.count;assert(g.index.count>0&&g.index.count%3===0);assert(g.index.array.every(i=>i<corners))}
 const full=pack({names:['stag']});await full.ready();const stag=Math.max(...full.children.map(m=>m.geometry.index.count));full.end();
 const at=new T.Matrix4().makeTranslation(0,-1,-4);
 p.clear();p.run('stag',at,{phase:.3});p.run('stag',at,{phase:1.7});p.show(camera,900,1);
 const seen=()=>meshes.filter(m=>m.visible);assert.equal(seen().length,1);assert.equal(seen()[0].geometry.instanceCount,2);
 assert.equal(seen()[0].geometry.index.count,stag);
 // One that is still coming out of the dust is drawn apart, one that is gone not at all.
 p.clear();p.run('fox',at,{shown:.5});p.run('lion',at,{shown:0});p.show(camera,900,1);assert.equal(seen().length,1);assert('DUST' in seen()[0].material.defines);
 p.clear();assert.equal(seen().length,0);p.end()
});

test('A swimmer follows its line: the joints lie behind each other and no number is missing',async()=>{
 for(const name of ['dolphin','whale','dragon']){
  const p=pack({names:[name]});await p.ready();p.clear();
  const F=p.swim(name,(d,out)=>out.set(d,0,0),1);
  for(let j=1;j<p.count(name);j++)assert(F[j*12]>F[j*12-12],name+' '+j);
  assert(p.beasts[0].numbers.every(Number.isFinite),name);p.end()
 }
});
