// What the Unity app hears of a scene. unity/Assets/Scripts/Bridge.cs reads the same parts.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {unityRenderer,parts} from '../public/unity-view.js';

const names=Object.fromEntries(Object.entries(parts).map(([k,v])=>[v,k]));
function read(buffer){
 const u=new Uint32Array(buffer),list=[];
 for(let at=0;at<u.length;){const kind=names[u[at]],n=u[at+1];assert.ok(kind,'kind '+u[at]);assert.equal(n%4,0);list.push({kind,body:buffer.slice(at*4+8,at*4+8+n)});at+=2+n/4;assert.ok(at<=u.length)}
 return list
}
const words=body=>{const n=new Uint32Array(body,4,1)[0];return JSON.parse(new TextDecoder().decode(new Uint8Array(body,8,n)))};
function setup(){
 const sent=[],r=unityRenderer({},m=>sent.push(read(m))),scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,50);
 const box=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:0xff0000,roughness:.4}));box.position.x=2;scene.add(box,new T.DirectionalLight(0xffffff,2));
 return {sent,r,scene,cam,box,draw(){r.render(scene,cam);return sent.at(-1)},kinds(){return this.draw().map(p=>p.kind)}}
}

test('A scene is told once, then only what has changed',()=>{
 const s=setup(),first=s.draw();
 assert.deepEqual(first.map(p=>p.kind),['look','shape','thing','places','shown','lights','frame']);
 const head=new Uint32Array(first[1].body,0,4);assert.deepEqual([head[1],head[2],head[3]],[24,36,3]);
 const list=(name,n)=>4+Math.ceil(name.length/4)*4+12+24*n*4;assert.equal(first[1].body.byteLength,16+list('normal',3)+list('position',3)+list('uv',2)+36*4+4+6*12);
 const red=words(first[0].body);assert.deepEqual([red.head.type,red.values.roughness,red.values.diffuse],['MeshStandardMaterial',.4,[1,0,0]]);
 assert.deepEqual([...new Float32Array(first[3].body,8+36,3)],[2,0,0]);
 assert.deepEqual(s.kinds(),['frame']);
 s.box.position.y=1;assert.deepEqual(s.kinds(),['places','frame']);
 s.box.material.roughness=.9;const rough=s.draw();assert.deepEqual(rough.map(p=>p.kind),['look','frame']);assert.deepEqual(words(rough[0].body),{head:null,values:{roughness:.9}});
 s.box.visible=false;assert.deepEqual(s.kinds(),['shown','frame']);assert.deepEqual(s.kinds(),['frame']);
 s.box.visible=true;assert.deepEqual(s.kinds(),['shown','frame'])
});

test('Moved corners go without the triangles, and what is thrown away is forgotten',()=>{
 const s=setup();s.draw();
 s.box.geometry.attributes.position.setX(0,3);s.box.geometry.attributes.position.needsUpdate=true;
 const patch=s.draw();assert.deepEqual(patch.map(p=>p.kind),['patch','frame']);
 assert.equal(new Uint32Array(patch[0].body)[1],1);assert.equal(patch[0].body.byteLength,8+4+8+12+24*12);
 s.scene.remove(s.box);s.box.geometry.dispose();s.box.material.dispose();
 assert.deepEqual(s.kinds(),['drop','drop','shown','frame']);
 s.r.dispose();assert.deepEqual(s.sent.at(-1).map(p=>p.kind),['drop','frame']);assert.equal(new Uint32Array(s.sent.at(-1)[1].body)[1],0);
 const n=s.sent.length;s.r.render(s.scene,s.cam);assert.equal(s.sent.length,n)
});

test('Crowds, pictures and looks of their own carry what Unity needs',()=>{
 const s=setup(),many=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial(),3);
 many.setColorAt(0,new T.Color(1,0,0));many.material.map=new T.DataTexture(new Uint8Array(16).fill(9),2,2);many.material.map.needsUpdate=true;
 const own=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({uniforms:{uTime:{value:3},uTint:{value:new T.Color(0,1,0)}},transparent:true}));
 s.scene.add(many,own);const all=s.draw(),crowd=all.find(p=>p.kind==='crowd').body;
 assert.equal(crowd.byteLength,12+3*64+3*12);assert.equal(all.filter(p=>p.kind==='picture').length,1);
 const mist=all.filter(p=>p.kind==='look').map(p=>words(p.body)).find(m=>m.head.type==='ShaderMaterial');
 assert.deepEqual([mist.head.blend,mist.values],['over',{opacity:1,uTime:3,uTint:[0,1,0]}]);
 own.material.uniforms.uTime.value=4;assert.deepEqual(s.kinds(),['look','frame'])
});

test('A program keeps its name, and another way to draw gets another one',()=>{
 const s=setup();s.draw();const name=()=>{const all=s.draw().filter(p=>p.kind==='look').map(p=>words(p.body).head?.shader).filter(Boolean);return all[0]};
 const add=m=>{const o=new T.Mesh(s.box.geometry,m);s.scene.add(o);return name()};
 const first=add(new T.MeshStandardMaterial({color:1})),second=add(new T.MeshStandardMaterial({color:2}));assert.equal(first,second);
 const patched=new T.MeshStandardMaterial();const tick={value:1};patched.onBeforeCompile=q=>{q.uniforms.tick=tick};patched.customProgramCacheKey=()=>'mine';
 s.scene.add(new T.Mesh(s.box.geometry,patched));const told=s.draw().map(p=>p.kind==='look'&&words(p.body)).find(Boolean);
 assert.notEqual(told.head.shader,first);assert.equal(told.values.tick,1);tick.value=2;
 assert.deepEqual(words(s.draw()[0].body).values,{tick:2});
 assert.notEqual(add(new T.MeshStandardMaterial({transparent:true})),first)
});
