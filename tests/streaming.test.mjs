import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene} from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {schoolModels,reef,swimmer,forgetShapes} from '../public/reef-models.js';
import {species} from '../public/aquarium.js';
import {afterPaint} from '../public/after-paint.js';
import {fittingRig} from '../public/fitting-rig.js';
import {outfitSet} from '../public/outfit-sets.js';
import {player} from '../public/player.js';

test('a selection supersedes pending frames and posted work, closing cancels both',t=>{
 const frames=new Map(),seen=[];
 let next=0;
 globalThis.requestAnimationFrame=fn=>{frames.set(++next,fn);return next};
 globalThis.cancelAnimationFrame=id=>frames.delete(id);
 t.after(()=>{delete globalThis.requestAnimationFrame;delete globalThis.cancelAnimationFrame});
 t.mock.timers.enable({apis:['setTimeout']});
 const job=afterPaint();
 const run=n=>job.run(()=>seen.push(n));
 const paint=()=>{for(const callback of frames.values())callback();frames.clear()};
 run(1);run(2);assert.equal(frames.size,1);paint();
 run(3);paint();assert.deepEqual(seen,[]);
 t.mock.timers.tick(1);assert.deepEqual(seen,[3]);
 run(4);paint();job.cancel();run(5);job.cancel();paint();
 t.mock.timers.tick(1);assert.deepEqual(seen,[3]);
 run(6);run(7);t.mock.timers.tick(55);assert.deepEqual(seen,[3,7]);
 paint();t.mock.timers.tick(100);assert.deepEqual(seen,[3,7]);
 run(8);run(9);job.flush();job.flush();
 assert.deepEqual(seen,[3,7,9]);assert.equal(frames.size,0);
 run(10);paint();job.flush();run(11);job.cancel();job.flush();
 t.mock.timers.tick(100);assert.deepEqual(seen,[3,7,9,10])
});

test('distant fish share geometry, retain independent animation and release only the last reference',()=>{
 const scene=new Scene(),kit=studio({compact:true,distant:true}),distant=schoolModels(kit);
 for(let id=0;id<species.length;id++){
  const fish={id,key:id,form:3,mark:id%4,rare:true};
  const a=distant(scene,fish),b=distant(scene,{...fish,key:id+1});
  const c=distant(scene,{...fish,form:1});
  const geo=a.root.geometry;
  assert.equal(geo,b.root.geometry);assert.notEqual(geo,c.root.geometry);
  assert.ok(!a.root.skeleton&&geo.attributes.position.count>0);
  const pose=f=>{
   const shader={uniforms:{},vertexShader:''};
   f.root.material.onBeforeCompile(shader);
   f.animate(1,.6);
   const bend=shader.uniforms.bend.value.toArray();
   assert.ok(bend.every(Number.isFinite));
   return bend
  };
  assert.notDeepEqual(pose(a),pose(b));
  let released=0;geo.addEventListener('dispose',()=>released++);
  a.dispose();c.dispose();assert.equal(released,0);
  b.dispose();assert.equal(released,1);
  assert.equal(scene.children.length,0)
 }
 kit.dispose(scene)
});

test('the dressing room reuses limbs between uncached sets and restores a parked outfit after eviction',t=>{
 const {document,Image}=globalThis;
 t.after(()=>Object.assign(globalThis,{document,Image}));
 const ctx=new Proxy({},{get:()=>()=>ctx});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};globalThis.Image=class{};
 const scene=new Scene(),kit=studio({compact:true}),rig=fittingRig(kit.clear);
 const dress=i=>kit.chef(scene,0,outfitSet(player({hero:0}),i).look,'',true,false,null,null,0,rig);
 const meshes=()=>{
  const ids=new Set();
  scene.updateMatrixWorld(true);
  scene.traverse(node=>{
   assert.ok(node.matrixWorld.elements.every(Number.isFinite));
   if(node.isMesh)ids.add(node.uuid)
  });
  return ids
 };
 const first=dress(1),original=meshes();
 first.a.removeFromParent();const saved=rig.park();
 const second=dress(2);
 assert.equal(first.a,second.a);assert.equal(first.top,second.top);
 assert.deepEqual(first.limbs.map(n=>n.uuid),second.limbs.map(n=>n.uuid));
 assert.ok([...meshes()].filter(id=>original.has(id)).length>=2);
 second.a.removeFromParent();const discarded=rig.park();
 rig.restore(saved);scene.add(first.a);rig.release(discarded);
 assert.deepEqual(meshes(),original);
 first.animate?.(.6);assert.deepEqual(meshes(),original);
 kit.dispose(scene)
});

test('mixed bubble sizes keep all triangles intact when wrapping to the bottom',t=>{
 const kit=studio({compact:true,distant:true}),scene=new Scene();
 let i=0;
 t.mock.method(Math,'random',()=>++i%2?.1:.99);
 const tank=reef(kit,scene,true,true);
 const particles=scene.children.find(node=>node.children[0]?.material?.isMeshBasicMaterial&&!node.children[0].frustumCulled);
 const {index,attributes:{position}}=particles.children[0].geometry;
 for(const time of [0,4.4,7.5,12,18]){
  tank.animate(time);
  for(let j=0;j<index.count;j+=3){
   const y=[0,1,2].map(n=>position.getY(index.getX(j+n)));
   assert.ok(Math.max(...y)-Math.min(...y)<.11)
  }
 }
 // On the graphics chip every corner of a triangle follows the same bubble,
 // and the shared vertices never change after the first upload.
 const live=new Scene();
 reef(kit,live,true).animate(4.4);
 const foam=live.children.find(node=>node.children[0]?.geometry.attributes.bubble).children[0];
 const {bubble,position:still}=foam.geometry.attributes,shader={uniforms:{},vertexShader:'#include <begin_vertex>'};
 for(let j=0;j<foam.geometry.index.count;j+=3){
  const owners=[0,1,2].map(n=>bubble.getX(foam.geometry.index.getX(j+n)));
  assert.equal(new Set(owners).size,1)
 }
 foam.material.onBeforeCompile(shader);
 assert.equal(shader.uniforms.drift.value,4.4);assert.match(shader.vertexShader,/mod\(drift/);
 assert.equal(still.data.version,0);
 kit.dispose(live);kit.dispose(scene)
});

test('fish that look alike share one skinned shape and keep it for the next visit',()=>{
 const kit=studio({compact:true,distant:true}),scene=new Scene();
 const fish=key=>({id:3,key,form:1,mark:2,rare:false}),mesh=rig=>rig.root.children.find(node=>node.isSkinnedMesh);
 const a=swimmer(kit,scene,fish(1),true,false),b=swimmer(kit,scene,fish(2),true,false);
 assert.equal(mesh(a).geometry,mesh(b).geometry);
 assert.notEqual(mesh(a).skeleton,mesh(b).skeleton);assert.notEqual(mesh(a).material,mesh(b).material);
 const shape=mesh(a).geometry;let freed=0;shape.addEventListener('dispose',()=>freed++);
 a.dispose();a.dispose();b.dispose();
 const again=swimmer(kit,scene,fish(4),true,false);
 assert.equal(mesh(again).geometry,shape);assert.equal(freed,0);
 again.dispose();forgetShapes(kit);assert.equal(freed,1);
 kit.dispose(scene)
});
