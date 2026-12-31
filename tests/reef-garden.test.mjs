import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../public/three.module.min.js';
test('Changing the sea quickly leaves nothing half built behind',async()=>{
 const {requestAnimationFrame:ask,cancelAnimationFrame:drop}=globalThis;
 globalThis.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),1);globalThis.cancelAnimationFrame=clearTimeout;
 const {reefGarden}=await import('../public/reef-garden.js'),garden=reefGarden(new T.Scene(),{rich:false,still:true}),wait=ms=>new Promise(r=>setTimeout(r,ms));
 const rest=async()=>{for(let i=0;i<400;i++){await wait(10);garden.update(i,.1,new T.OrthographicCamera(-1,1,1,-1),[]);if(garden.settled)return}assert.fail('the garden never stood')};
 const count=()=>{let groups=0,hidden=0;garden.bed.traverse(o=>{if(o.isGroup)groups++;if(o.isMesh&&!o.visible)hidden++});return [groups,hidden]};
 try{
  garden.sea({region:0,theme:0});garden.fit(2,3);await rest();const first=count();assert.equal(first[1],0);
  for(let i=1;i<8;i++){garden.sea({region:i%5,theme:0});await wait(15)}
  await rest();assert.deepEqual(count(),first)
 }finally{garden.dispose();globalThis.requestAnimationFrame=ask;globalThis.cancelAnimationFrame=drop}
});
