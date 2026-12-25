import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {animatePet,petAction} from '../public/pets.js';

// Where every drawn point ends up, whether a bone or a node moves it.
function reach(rig){
 rig.updateWorldMatrix(true,true);
 const box=new T.Box3(),p=new T.Vector3();
 rig.traverseVisible(m=>{
  if(!m.isMesh||m.name==='stardust'||m.material.isShaderMaterial)return;
  m.skeleton?.update();
  for(let i=0;i<m.geometry.attributes.position.count;i++)box.expandByPoint(m.getVertexPosition(i,p).applyMatrix4(m.matrixWorld))
 });
 return box
}
const calls=rig=>{let n=0;rig.traverseVisible(m=>{n+=!!m.isMesh});return n};

test('A joined pet draws in a few calls and moves like the separate one',()=>{
 for(const [id,compact] of [[1,false],[6,true],[13,true],[24,true],[30,true],[33,false],[36,true],[42,true]]){
  const [plain,joined]=[false,true].map(skinned=>studio({compact,skinned}).petModel(new T.Group(),id,2,3));
  assert.ok(calls(joined)<=8,id+': '+calls(joined));
  if(id>=30)assert.ok(calls(joined)*2<calls(plain));
  for(const now of [0,1300,2750]){
   for(const rig of [plain,joined]){if(now===1300)petAction(rig);animatePet(rig,now)}
   const a=reach(plain),b=reach(joined);
   assert.ok(a.min.distanceTo(b.min)<.004&&a.max.distanceTo(b.max)<.004,id+' at '+now+': '+a.min.distanceTo(b.min)+' '+a.max.distanceTo(b.max))
  }
 }
});
