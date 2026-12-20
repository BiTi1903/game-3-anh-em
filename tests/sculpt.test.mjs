import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from '../public/three.module.min.js';
import {sculpted} from '../public/sculpt.js';
import {shapes} from '../public/sculpt-data.js';
import {skinSurface} from '../public/skin.js';

function closed(g){
 const edges=new Map(),tri=g.index.array;
 for(let i=0;i<tri.length;i+=3)for(let j=0;j<3;j++){
  const a=tri[i+j],b=tri[i+(j+1)%3];
  assert.ok(a!==b&&a<g.attributes.position.count);
  const key=a<b?a+':'+b:b+':'+a;
  edges.set(key,(edges.get(key)||0)+1)
 }
 for(const n of edges.values())assert.equal(n,2);
 for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
}

test('The Blender pieces are sealed and keep valid UVs through quantization',()=>{
 for(const name of Object.keys(shapes)){
  const g=sculpted(name);
  closed(g);
  assert.equal(g.attributes.position.count,g.attributes.uv.count);
  assert.ok(g.attributes.uv.array.every(v=>v>=0&&v<=1));
  g.dispose()
 }
});

test('A weighted joint bends the same continuous skin without displacing the socket or drifting',()=>{
 const arm=new Group(),elbow=new Group();
 arm.add(elbow);elbow.position.y=-1;
 const mesh=skinSurface(arm,[
  [0,0,0,0,0,0xffffff],[0,-.3,0,.22,.22,0xffffff],
  [0,-1,0,.19,.19,0xffffff,elbow,.5],[0,-1.7,0,.17,.17,0xffffff,elbow],
  [0,-2,0,0,0,0xffffff,elbow]
 ]);
 const g=mesh.geometry,pos=g.attributes.position,rest=pos.array.slice();
 const point=i=>new Vector3().fromBufferAttribute(pos,i);
 elbow.rotation.z=Math.PI/2;
 arm.updateMatrixWorld(true);
 closed(g);
 assert.deepEqual(point(0).toArray(),[0,0,0]);
 assert.ok(point(pos.count-1).distanceTo(new Vector3(1,-1,0))<1e-6);
 // Half of a quarter turn preserves the section radius at the crease.
 const diagonal=.19*Math.SQRT1_2;
 assert.ok(point(13).distanceTo(new Vector3(diagonal,diagonal-1,0))<1e-6);
 const version=pos.version;
 arm.updateMatrixWorld(true);assert.equal(pos.version,version);
 elbow.rotation.z=0;
 arm.updateMatrixWorld(true);assert.deepEqual(pos.array,rest);
 mesh.material.dispose();g.dispose()
});
