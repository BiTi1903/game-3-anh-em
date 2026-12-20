import assert from 'node:assert/strict';
import test from 'node:test';
import {frameBudget} from '../public/frame-budget.js';
import * as T from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {swimmer} from '../public/reef-models.js';
import {species} from '../public/aquarium.js';

test('the render clock carries fractional deadlines and accounts for intentional skips',()=>{
 for(const hz of [60,90,120,144]){
  const clock=frameBudget({max:30});
  let frames=0,total=0;
  for(let i=0;i<hz*5;i++){
   const dt=clock.due(100+i*1000/hz);
   if(dt){frames++;total+=dt}
  }
  assert.equal(frames,150);
  assert.ok(Math.abs(total-5)<.015);
  assert.equal(clock.scale,1)
 }
});
test('adaptive quality recovers, pauses without catch-up and respects software limits',()=>{
 const clock=frameBudget({max:90});
 let now=1;
 function run(n,gap){for(let i=0;i<n;i++)clock.due(now+=gap)}
 run(610,1000/90);
 assert.equal(clock.fps,90);
 run(150,55);
 assert.equal(clock.fps,30);assert.equal(clock.scale,.75);
 run(760,1000/60);
 assert.equal(clock.fps,60);assert.equal(clock.scale,1);
 assert.ok(clock.due(now+=30000)<.02);
 assert.equal(clock.due(now+1),0);
 assert.ok(clock.due(now+1,true)>0);
 const slow=frameBudget({software:80});
 for(let i=1;i<=700;i++)slow.due(i*10);
 assert.equal(slow.fps,12.5);assert.equal(slow.scale,1)
});

test('all fish retain their posed eyes, fins and tail in one GPU mesh at both detail levels',()=>{
 for(const small of [true,false]){
  const kit=studio({compact:small,distant:small}),scene=new T.Scene();
  for(let id=0;id<species.length;id++){
   const fish={id,key:id,form:3,rare:true,mark:id%4};
   const gpu=swimmer(kit,scene,fish,small,false),cpu=swimmer(kit,scene,fish,small,true);
   const parts=rig=>{
    const result=[];
    rig.root.traverse(node=>{if(node.isMesh)result.push(node)});
    return result
   };
   const [skin]=parts(gpu),separate=parts(cpu);
   assert.equal(parts(gpu).length,1);
   assert.equal(skin.skeleton.bones.length,7);
   assert.equal(skin.geometry.index.count,separate.reduce((n,m)=>n+(m.geometry.index||m.geometry.attributes.position).count,0));
   const {position:pos,skinWeight}=skin.geometry.attributes;
   for(let i=0;i<pos.count;i++){
    assert.equal(skinWeight.getZ(i),0);
    assert.equal(skinWeight.getW(i),0)
   }
   for(const t of [.5,1.8]){
    for(const rig of [gpu,cpu]){
     rig.root.position.set(.3,-.6,.1);rig.root.rotation.y=.35;rig.root.scale.setScalar(.7);
     rig.animate(t,.71)
    }
    scene.updateMatrixWorld(true);
    const actual=new T.Vector3(),expected=new T.Vector3();
    let index=0;
    for(const mesh of separate){
     const vertices=mesh.geometry.attributes.position;
     for(let i=0;i<vertices.count;i++,index++){
      expected.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);
      skin.applyBoneTransform(index,actual.fromBufferAttribute(pos,index)).applyMatrix4(skin.matrixWorld);
      assert.ok(expected.distanceTo(actual)<.00001,'species '+id+' vertex '+index)
     }
    }
    assert.equal(index,pos.count)
   }
   gpu.dispose();cpu.dispose();assert.equal(scene.children.length,0)
  }
  kit.dispose(scene)
 }
});
