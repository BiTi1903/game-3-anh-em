import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import * as T from '../public/three.module.min.js';
import {studio} from '../public/models.js';
import {lookFor} from '../public/closet.js';
import {velvet} from '../public/pet-look.js';
import {shardReward,updateClaim} from '../public/pet-care.js';
import {whenIdle} from '../public/render-idle.js';
import {fabricTexture} from '../public/fabric.js';

test('a live island gains, updates and removes one batch claim without restarting its scene',()=>{
 let button,added=0;
 const header={dataset:{zone:'2'},querySelector:()=>button,insertAdjacentHTML(where,html){
  assert.equal(where,'beforeend');
  assert.match(html,/data-index="2"/);assert.match(html,/Nhận tất cả \(2\)/);
  added++;button={remove(){button=null}}
 }};
 const jobs=[{ready:12},{ready:18},{ready:21}];
 updateClaim(header,jobs,17);assert.ok(!button);
 updateClaim(header,jobs,18);updateClaim(header,jobs,21);
 assert.equal(added,1);assert.equal(button.textContent,'Nhận tất cả (3)');
 updateClaim(header,jobs.slice(2),21);assert.ok(!button);
 assert.equal(shardReward({1:3,2:1},{1:4,2:1,9:1}),'+2 mảnh Ánh kim');
 assert.equal(shardReward({1:1},{1:1}),'')
});

test('the idle fallback runs once and can be cancelled on devices without idle callbacks',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const seen=[];
 const cancel=whenIdle(room=>seen.push(room),{setTimeout,clearTimeout});
 whenIdle(room=>seen.push(room),{setTimeout,clearTimeout});
 cancel();t.mock.timers.tick(1000);assert.deepEqual(seen,[true])
});

test('packed and floating pet coat colours receive the same shading',()=>{
 function sample(attr){
  const mesh=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({vertexColors:true}));
  mesh.geometry.setAttribute('position',new T.Float32BufferAttribute([0,-.21,0],3));
  mesh.geometry.setAttribute('normal',new T.Float32BufferAttribute([0,-1,0],3));
  mesh.geometry.setAttribute('color',attr);
  velvet(mesh);
  return [attr.getX(0),attr.getY(0),attr.getZ(0)]
 }
 const values=[160,90,25],floats=values.map(v=>v/255);
 const packed=sample(new T.Uint8BufferAttribute(values,3,true));
 const plain=sample(new T.Float32BufferAttribute(floats,3));
 plain.forEach((v,i)=>{assert.ok(v<floats[i]);assert.ok(Math.abs(v-packed[i])<=.5/255)})
});

test('the lobby uses fewer faces per guest and keeps full head and limb animation',t=>{
 const {document,Image}=globalThis;
 t.after(()=>Object.assign(globalThis,{document,Image}));
 const ctx=new Proxy({},{get:()=>()=>ctx});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};globalThis.Image=class{};
 for(const hero of [0,1]){
  const count=avatar=>{
   const kit=studio({compact:avatar==='guest',avatar}),scene=new T.Scene();
   const actor=kit.chef(scene,hero,lookFor(hero,[]),'',true,false);
   actor.animate?.(.54);
   assert.ok(actor.top&&actor.limbs.length===4);
   let tris=0;
   scene.traverseVisible(m=>{if(m.isMesh)tris+=(m.geometry.index||m.geometry.attributes.position).count/3});
   kit.dispose(scene);return tris
  };
  const guest=count('guest'),self=count('player'),mirror=count('portrait');
  assert.ok(guest>0&&guest<self&&self<mirror);
  assert.ok(self<20000,JSON.stringify({hero,self,guest,mirror}));
  assert.ok(self+3*guest<50000)
 }
});

test('every compressed textile has a complete sRGB mip chain and rejects malformed responses',()=>{
 const folder=new URL('../public/art/fabric/',import.meta.url);
 const files=readdirSync(folder).filter(name=>name.endsWith('.bin'));
 assert.equal(files.length,13);
 for(const name of files){
  const data=Uint8Array.from(readFileSync(new URL(name,folder))).buffer;
  const texture=fabricTexture(data);
  assert.equal(texture.colorSpace,T.SRGBColorSpace);
  assert.equal(texture.format,T.RGB_ETC2_Format);
  assert.equal(texture.mipmaps.length,10);
  assert.equal(texture.mipmaps.at(-1).width,1);
  assert.ok(texture.mipmaps.reduce((n,m)=>n+m.data.length,0)<175000);
  texture.dispose();
  assert.equal(fabricTexture(data.slice(0,64)),null);
  new DataView(data).setUint32(64,0,true);
  assert.equal(fabricTexture(data),null)
 }
});

test('Idle work still runs on a phone that never has nine spare milliseconds',async()=>{
 const {idleSlot}=await import('../public/render-idle.js');
 const old={request:globalThis.requestIdleCallback,document:globalThis.document};
 globalThis.document={hidden:false};
 globalThis.requestIdleCallback=run=>setTimeout(()=>run({didTimeout:false,timeRemaining:()=>2}),40);
 try{
  const start=performance.now();
  await new Promise(done=>idleSlot().schedule(done));
  assert.ok(performance.now()-start>=600)
 }finally{globalThis.requestIdleCallback=old.request;globalThis.document=old.document}
});
