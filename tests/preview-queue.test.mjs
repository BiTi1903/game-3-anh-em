import test from 'node:test';
import assert from 'node:assert/strict';

let now=0;
globalThis.performance={now:()=>now};
globalThis.OffscreenCanvas=class{};
const workers=[];
globalThis.Worker=class{constructor(){workers.push(this);this.sent=[]}postMessage(m){this.sent.push(m)}terminate(){this.ended=true}};
const {offscreen}=await import('../public/preview-queue.js');
const crash=()=>workers.at(-1).onerror({preventDefault(){}});

test('one failure rests the preview worker, only the third in a row ends it',async()=>{
 const first=offscreen('data-look','a');
 crash();
 assert.equal(await first,null);assert.ok(workers[0].ended);
 assert.equal(offscreen('data-look','a'),null,'the page draws while the worker rests');
 now+=4100;
 const second=offscreen('data-look','a');
 assert.ok(second);
 workers[1].onmessage({data:{id:workers[1].sent[0].id,image:'picture'}});
 assert.equal(await second,'picture');
 for(const rest of [4100,8100,12100]){
  assert.ok(offscreen('data-look','b'),'a finished picture cleared the count');
  crash();now+=rest
 }
 assert.equal(offscreen('data-look','b'),null)
});
