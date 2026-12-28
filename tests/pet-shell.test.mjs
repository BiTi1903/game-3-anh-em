// No pet may show the hollow inside of its own body, live or as a still model.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {assemble,decode,encode} from '../public/model-pack.js';
import {restingPet,restTime} from '../public/pet-rest.js';

// Share of the visible surface whose nearest face looks away from the viewer.
function hollow(root){
 const look=new T.MeshBasicMaterial({side:T.DoubleSide});
 root.updateMatrixWorld(true);
 root.traverse(m=>{if(m.isMesh)m.material=look});
 const box=new T.Box3().setFromObject(root),middle=box.getCenter(new T.Vector3()),reach=box.getSize(new T.Vector3()).length()/2;
 const ray=new T.Raycaster(),side=new T.Vector3(),up=new T.Vector3(),way=new T.Vector3(),normal=new T.Vector3();
 let seen=0,inside=0;
 for(let turn=0;turn<6;turn++){
  const a=turn*Math.PI/3+.2,h=turn%2?.75:.25;
  way.set(-Math.sin(a)*Math.cos(h),-Math.sin(h),-Math.cos(a)*Math.cos(h));
  side.set(0,1,0).cross(way).normalize();up.crossVectors(way,side);
  for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
   ray.set(middle.clone().addScaledVector(side,i*reach/10).addScaledVector(up,j*reach/10).addScaledVector(way,-9),way);
   const [hit]=ray.intersectObject(root);
   if(!hit)continue;
   seen++;if(normal.copy(hit.face.normal).transformDirection(hit.object.matrixWorld).dot(way)>.05)inside++
  }
 }
 return inside/seen
}

test('bellies, wings and glass plates are closed from every side',()=>{
 const kit=studio({compact:true});
 for(const id of [4,5,7,8,37,38,39,42]){
  const still=assemble(decode(encode(restingPet(kit,id,0,0))),()=>new T.MeshBasicMaterial());
  const share=hollow(still);
  assert.ok(share<.006,'pet '+id+' shows '+(share*100).toFixed(2)+'% of its inside')
 }
});

test('the still model keeps every face of the live pet and none of its sparks',()=>{
 const kit=studio({compact:true}),root=new T.Group(),rig=kit.petModel(root,2,10,4);
 let faces=0;
 rig.animate(restTime);rig.evolutionSeal.visible=false;rig.getObjectByName('stardust').visible=false;
 root.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)faces+=(m.geometry.index||m.geometry.attributes.position).count});
 assert.equal(restingPet(kit,2,10,4).meshes[0].index.length,faces)
});

test('an answer runs on the clock of its own pet',()=>{
 const kit=studio({compact:true}),pet=kit.petModel(new T.Group(),2,0,0),hearts=[];
 pet.traverse(o=>{if(o.userData.loose&&!o.visible&&o.children.length)hearts.push(o)});
 const shown=t=>{pet.animate(t);return hearts.filter(o=>o.visible).length};
 const idle=shown(2);
 pet.react('pet',2);
 assert.ok(shown(2.6)>idle);
 assert.equal(shown(4),idle)
});
