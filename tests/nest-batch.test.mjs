import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../public/three.module.min.js';
import {furniture,gaps,kept} from '../public/nest-batch.js';

test('room in the buffers is taken, given back and joined again',()=>{
 const g=gaps(100),a=g.take(30),b=g.take(30),c=g.take(40);
 assert.deepEqual([a,b,c,g.take(1)],[0,30,60,-1]);
 g.give(a,30);g.give(c,40);assert.equal(g.take(50),-1);
 g.give(b,30);assert.deepEqual(g.list,[[0,100]]);assert.equal(g.take(100),0)
});
// A graphics chip that only remembers what was written into its buffers.
function chip(){
 const gl={COPY_WRITE_BUFFER:1,ARRAY_BUFFER:2,ELEMENT_ARRAY_BUFFER:3,VERTEX_ARRAY_BINDING:4,FLOAT:5126,UNSIGNED_INT:5125,bound:{},live:0,
  createBuffer(){gl.live++;return {}},deleteBuffer(b){if(!b.gone){b.gone=true;gl.live--}},bindBuffer(to,b){gl.bound[to]=b},bufferData(to,n){gl.bound[to].bytes=new Uint8Array(n)},
  bufferSubData(to,at,data){gl.bound[to].bytes.set(new Uint8Array(data.buffer,data.byteOffset,data.byteLength),at)},getParameter:()=>null,bindVertexArray(){},getExtension:()=>({})};return gl
}
const look=()=>new T.MeshBasicMaterial(),paint=()=>Object.fromEntries(['solid','leaf','off','glass','held','solidMany','leafMany','offMany'].map(k=>[k,look()]));
function shape(n){const g=new T.BoxGeometry(1,1,1,n);g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3));g.setAttribute('surf',g.attributes.color.clone());return g}
function body(scene,g,mat,x){const b=new T.Group(),m=new T.Mesh(g,mat);m.userData.key='solid';b.add(m);b.position.x=x;scene.add(b);return b}
// Where each part drawn for the camera stands, read back as the shader reads it.
function drawn(crate,layer){
 const out=[];crate.shade(layer);
 for(const q of crate.group.children)if(q.visible){
  (layer?q.onBeforeShadow:q.onBeforeRender)();
  if(q.isInstancedMesh)for(let i=0;i<q.count;i++)out.push([q.instanceMatrix.array[i*16+12],q.geometry.index.count]);
  else for(let i=0;i<q._multiDrawCount;i++){
   const {index,attributes:a}=q.geometry,order=new Uint32Array(index.buffer.bytes.buffer),ids=new Float32Array(a.batchId.buffer.bytes.buffer),from=q._multiDrawStarts[i]/4,n=q._multiDrawCounts[i];
   const parts=new Set(Array.from(order.subarray(from,from+n),v=>ids[v]));assert.equal(parts.size,1);
   out.push([q._matricesTexture.image.data[[...parts][0]*16+12],n])
  }
 }
 return out.map(([x,n])=>Math.round(x)+':'+n).sort()
}
// The shadows of all that stand here, still or in motion.
const shaded=crate=>[...drawn(crate,'still'),...drawn(crate,'live')];
test('every piece is drawn once, wherever it goes',()=>{
 const scene=new T.Scene(),gl=chip(),looks=paint(),crate=furniture({scene,renderer:{getContext:()=>gl},paint:looks}),camera=new T.PerspectiveCamera(60,1,.1,500);
 camera.position.set(0,0,60);
 const one=shape(1),two=shape(2),fence=shape(3),list=[body(scene,one,looks.solid,0),body(scene,two,looks.leaf,4),...[6,7,8,9,10].map(x=>body(scene,fence,looks.solid,x))];
 const all=['0:36','10:84','4:60','6:84','7:84','8:84','9:84'];
 crate.update(list,camera);assert.deepEqual(drawn(crate),all);
 // The scene itself draws none of them, but a finger still finds them.
 const ray=new T.Raycaster(new T.Vector3(0,0,20),new T.Vector3(0,0,-1));assert.ok(!list[0].children[0].layers.test(camera.layers));
 ray.layers.enable(kept);assert.ok(ray.intersectObject(list[0],true).length);
 list[0].position.x=2;list[2].position.x=-6;crate.update(list,camera);assert.deepEqual(drawn(crate),['-6:84','10:84','2:36','4:60','7:84','8:84','9:84']);
 // In hand a piece has a look of its own and is drawn by itself; so it is with one that is put away.
 list[0].children[0].material=looks.held;list[3].visible=false;crate.update(list,camera);
 assert.deepEqual(drawn(crate),['-6:84','10:84','4:60','8:84','9:84']);assert.ok(list[0].children[0].layers.test(camera.layers));
 list[0].children[0].material=looks.off;list[3].visible=true;crate.update(list,camera);assert.equal(drawn(crate).length,7);
 // Out of the picture, but its shadow stays.
 list[1].position.x=400;crate.update(list,camera);assert.equal(drawn(crate).length,6);assert.equal(shaded(crate).length,7);
 const gone=list.shift();crate.update(list,camera);assert.equal(shaded(crate).length,6);assert.ok(gone.children[0].layers.test(camera.layers));
 // After the chip has lost everything the same pieces come back.
 crate.lost();crate.update(list,camera);assert.equal(shaded(crate).length,6);
 crate.end();assert.equal(scene.children.includes(crate.group),false)
});
test('the shadow of a piece in motion leaves the still ones alone',()=>{
 const scene=new T.Scene(),gl=chip(),looks=paint(),crate=furniture({scene,renderer:{getContext:()=>gl},paint:looks}),camera=new T.PerspectiveCamera(60,1,.1,500);camera.position.set(0,0,60);
 const fence=shape(3),list=[body(scene,shape(1),looks.solid,0),body(scene,shape(2),looks.solid,4),...[6,7,8,9].map(x=>body(scene,fence,looks.solid,x))];
 crate.update(list,camera);assert.equal(drawn(crate,'still').length,6);assert.deepEqual(drawn(crate,'live'),[]);assert.equal(crate.stirs,false);assert.equal(crate.shifted,false);
 list[0].position.x=1;crate.update(list,camera);assert.equal(crate.shifted,true);assert.equal(crate.shifted,false);
 assert.deepEqual(drawn(crate,'live'),['1:36']);assert.equal(drawn(crate,'still').length,5);assert.equal(crate.stirs,true);
 // Pieces of one shape go together: none of them is drawn in both layers.
 list[3].position.x=-7;crate.update(list,camera);assert.equal(crate.shifted,true);assert.deepEqual(drawn(crate,'live'),['-7:84','1:36','6:84','8:84','9:84']);assert.deepEqual(drawn(crate,'still'),['4:60']);
 // A while after the last step everything is still again.
 for(let i=0;i<60;i++)crate.update(list,camera);assert.equal(crate.shifted,true);assert.equal(drawn(crate,'still').length,6);assert.equal(crate.stirs,false);crate.end()
});
test('glass is drawn from far to near, in one order between two things that can be looked through',()=>{
 const scene=new T.Scene(),gl=chip(),looks={...paint(),glass:new T.MeshBasicMaterial({transparent:true}),glassMany:new T.MeshBasicMaterial({transparent:true})},crate=furniture({scene,renderer:{getContext:()=>gl},paint:looks}),camera=new T.PerspectiveCamera(60,1,.1,500);camera.position.set(0,0,60);
 const list=[shape(1),shape(2),shape(3)].map((g,i)=>{const b=body(scene,g,looks.glass,i);b.position.z=[0,20,-20][i];b.children[0].userData.key='glass';return b});
 const runs=()=>crate.group.children.filter(q=>q.visible&&q.material===looks.glassMany).map(q=>[...q._multiDrawCounts].slice(0,q._multiDrawCount));
 crate.update(list,camera);assert.deepEqual(runs(),[[84,36,60]]);assert.equal(drawn(crate).length,3);
 // Water between the first pane and the second keeps its turn.
 const water=new T.Mesh(shape(1),new T.MeshBasicMaterial({transparent:true}));water.position.z=-10;scene.add(water);
 crate.update(list,camera);assert.deepEqual(runs(),[[84],[36,60]]);
 water.visible=false;crate.update(list,camera);assert.deepEqual(runs(),[[84,36,60]]);
 list[1].visible=false;crate.update(list,camera);assert.deepEqual(runs(),[[84,36]]);crate.end()
});
test('a home that outgrows its buffers is laid out again',()=>{
 const scene=new T.Scene(),gl=chip(),looks=paint(),crate=furniture({scene,renderer:{getContext:()=>gl},paint:looks}),camera=new T.PerspectiveCamera(60,1,.1,500);camera.position.set(0,0,400);
 const list=[body(scene,shape(1),looks.solid,0)];crate.update(list,camera);const before=gl.live;
 for(let i=1;i<200;i++)list.push(body(scene,shape(300+i%3),looks.solid,i%50));
 crate.update(list,camera);assert.equal(drawn(crate).length,200);assert.equal(gl.live,before);crate.end();assert.equal(gl.live,0)
});
test('what is small in the picture is drawn from a lighter copy, and its shadow too',()=>{
 const scene=new T.Scene(),gl=chip(),looks=paint(),crate=furniture({scene,renderer:{getContext:()=>gl},paint:looks}),camera=new T.PerspectiveCamera(60,1,.1,900);
 const fine=()=>{const g=new T.SphereGeometry(1,48,32);g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3));g.setAttribute('surf',g.attributes.color.clone());return g};
 const one=fine(),fence=fine(),list=[body(scene,one,looks.solid,0),...[3,6,9,12].map(x=>body(scene,fence,looks.solid,x))],full=one.index.count,sizes=()=>drawn(crate).map(s=>Number(s.split(':')[1]));
 camera.position.set(0,0,20);crate.update(list,camera,800);assert.deepEqual(new Set(sizes()),new Set([full]));
 // The copies are made a few at a time, so give them some pictures.
 camera.position.z=250;for(let i=0;i<12;i++)crate.update(list,camera,800);
 const far=sizes();assert.equal(far.length,5);assert.ok(Math.max(...far)<full/3);assert.equal(shaded(crate).length,5);
 // Near again: every corner is back. Without a picture size nothing is ever replaced.
 camera.position.z=20;crate.update(list,camera,800);assert.ok(sizes().every(n=>n===full));
 camera.position.z=250;crate.update(list,camera);assert.ok(sizes().every(n=>n===full));
 crate.lost();crate.update(list,camera,800);assert.equal(sizes().length,5);
 const held=gl.live;crate.end();assert.ok(gl.live<held)
});
