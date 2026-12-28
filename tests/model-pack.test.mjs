import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {collect,encode,decode,assemble,transfers} from '../public/model-pack.js';
import {islandModel,islandSpan} from '../public/pet-islands.js';
import {petForms,restingPet} from '../public/pet-rest.js';
import {traits} from '../public/pet-traits.js';

const look=name=>Object.assign(new T.MeshLambertMaterial(),{name});
function close(a,b,layout,stride){
 assert.equal(a.length,b.length);
 for(const [name,size,offset] of layout){
  const slack=name==='position'?.002:name==='normal'?.09:.012;
  for(let i=offset;i<a.length;i+=stride)for(let k=0;k<size;k++)if(Math.abs(a[i+k]-b[i+k])>slack)assert.fail(name+' '+i+': '+a[i+k]+' ≠ '+b[i+k])
 }
}

test('a packed model keeps its joints, materials, skin and shape',()=>{
 const root=new T.Group(),arm=new T.Group(),geo=new T.BoxGeometry(1,2,3);
 arm.name='elbow-1';arm.position.set(.5,1,-2);arm.rotation.z=.4;root.add(arm);
 geo.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(96).fill(2),4));
 geo.setAttribute('skinWeight',new T.BufferAttribute(new Float32Array(96).fill(.25),4));
 arm.add(new T.Mesh(geo,look('silk')));
 const data=collect(root,{meta:{height:2}}),back=decode(encode(data));
 assert.ok(transfers(data).every(b=>b instanceof ArrayBuffer));
 assert.deepEqual(back.meta,{height:2});
 close(data.meshes[0].vertices,back.meshes[0].vertices,data.meshes[0].layout,data.meshes[0].stride);
 assert.deepEqual([...back.meshes[0].index],[...geo.index.array]);
 assert.equal(back.meshes[0].skinIndex[5],2);
 assert.ok(Math.abs(back.meshes[0].skinWeight[5]-.25)<.01);
 const copy=assemble(back,look),elbow=copy.getObjectByName('elbow-1');
 assert.ok(Math.abs(elbow.rotation.z-.4)<1e-5);
 assert.equal(elbow.children[0].material.name,'silk')
});

test('a packed island matches one built for the same screen',()=>{
 for(let area=0;area<4;area++){
  const rank=area+2,{narrow,wide,depth}=islandSpan(rank),build=rx=>islandModel(area,rx,depth,rank,true);
  const file=encode(collect(build(narrow),{end:build(wide)}));
  for(const blend of [0,.4,1]){
   const real=collect(build(narrow+(wide-narrow)*blend)),packed=decode(file,blend);
   assert.equal(packed.meshes.length,real.meshes.length);
   real.meshes.forEach((m,i)=>{
    assert.equal(m.material,packed.meshes[i].material);
    close(m.vertices,packed.meshes[i].vertices,m.layout.filter(([name])=>name==='position'||name==='color'),m.stride)
   })
  }
 }
});

test('the build prepares every form that a player can own',()=>{
 const forms=[...petForms()],kit=studio({compact:true,distant:false});
 assert.equal(new Set(forms.map(f=>f[0])).size,traits.length-1);
 for(const form of [[1,0,0],[8,6,2],[32,10,4]]){
  assert.ok(forms.some(f=>f.join()===form.join()));
  const {meta,meshes}=decode(encode(restingPet(kit,...form)));
  assert.ok(meta.diameter>.3&&Number.isFinite(meta.foot));
  assert.ok(meshes[0].index.length/3<12000&&meshes[0].material==='batch')
 }
});
