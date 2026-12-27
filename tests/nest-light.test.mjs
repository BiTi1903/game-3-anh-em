import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {around,person,surround} from '../public/nest-paint.js';
import {airOf} from '../public/nest-sky.js';
import {plush,satin} from '../public/pet-look.js';

const lightAt=(t,sky='nang')=>{surround(airOf({t,sky,season:'ha'}),false);return ['top','side','ground'].map(k=>around[k].value.clone())};
const sum=c=>c.r+c.g+c.b;

test('Faces and clothes get the light of the hour, and never go black',()=>{
 const day=lightAt(12),dusk=lightAt(17.5),night=lightAt(23);
 for(const i of [0,1,2])assert.ok(sum(day[i])>sum(night[i])*1.5,'day is brighter than night');
 assert.ok(dusk[1].r>dusk[1].b*1.3,'dusk is warm');assert.ok(night[1].b>night[1].r,'night is cool');
 for(let t=0;t<24;t+=.5)for(const sky of ['nang','giong','bao'])for(const c of lightAt(t,sky))assert.ok(sum(c)/3>.08,t+' '+sky)
});

test('Every kind of cloth, skin and fur learns about lamps, shadows and dim edges',()=>{
 for(const [make,lib] of [[()=>new T.MeshPhongMaterial(),'phong'],[()=>new T.MeshLambertMaterial(),'lambert'],[()=>satin(new T.MeshPhongMaterial(),0xff0000,.2),'phong'],[()=>plush(new T.MeshPhongMaterial()),'phong']]){
  const m=make(),edge=m.onBeforeCompile!==T.Material.prototype.onBeforeCompile,mesh=new T.Mesh(new T.BoxGeometry(),m);person(mesh);person(mesh);
  const s={uniforms:{},vertexShader:T.ShaderLib[lib].vertexShader,fragmentShader:T.ShaderLib[lib].fragmentShader};m.onBeforeCompile(s);
  assert.ok(mesh.receiveShadow);assert.match(s.vertexShader,/vSpot=\(modelMatrix/);assert.match(s.vertexShader,/\.z-=shadePast/);
  assert.match(s.fragmentShader,/vec3 lampHere=/);assert.equal(s.fragmentShader.split('uniform sampler2D lampMap').length,2);
  assert.equal(/outgoingLight\+=personLit\*/.test(s.fragmentShader),edge);assert.ok(!/outgoingLight\+=(?!personLit)/.test(s.fragmentShader))
 }
});
