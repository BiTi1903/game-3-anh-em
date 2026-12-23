import test from 'node:test';
import assert from 'node:assert/strict';
import {dismissOutside} from '../public/dismiss.js';

// A window at 100..300 on both axes, in a page that only knows events.
function page(t){
 const root=new EventTarget();
 let notify,now=1000;
 t.mock.method(performance,'now',()=>now);
 globalThis.MutationObserver=class{constructor(f){notify=f}observe(){}};
 t.after(()=>{delete globalThis.MutationObserver});
 dismissOutside(root);
 const d=Object.assign(new EventTarget(),{localName:'dialog',open:true,hold:false,
  getBoundingClientRect:()=>({left:100,top:100,right:300,bottom:300}),
  hasAttribute(){return this.hold},close(){this.open=false}});
 notify([{target:d}]);
 now+=1000;
 const send=(type,x,y,target=d)=>{
  const e=new Event(type);
  for(const [k,v] of Object.entries({target,clientX:x,clientY:y,isPrimary:true}))Object.defineProperty(e,k,{value:v});
  root.dispatchEvent(e)
 };
 return {d,send,reopen(){d.open=true;notify([{target:d}])},wait(ms){now+=ms}}
}

test('A tap beside the window closes it, a tap on its padding does not',t=>{
 const {d,send}=page(t);
 send('pointerdown',105,105);send('click',105,105);assert.equal(d.open,true);
 send('pointerdown',50,200);send('click',50,200);assert.equal(d.open,false)
});
test('Dragging out of the window keeps it open',t=>{
 const {d,send}=page(t);
 send('pointerdown',150,150,{localName:'input'});send('click',50,150);
 assert.equal(d.open,true)
});
test('The window can answer the tap itself, and knows it came from outside',t=>{
 const {d,send}=page(t);let detail;
 d.addEventListener('cancel',e=>{e.preventDefault();detail=e.detail});
 send('pointerdown',50,50);send('click',50,50);
 assert.equal(detail,'outside');assert.equal(d.open,true)
});
test('A held window and one that has just appeared stay open',t=>{
 const {d,send,reopen,wait}=page(t);
 d.hold=true;send('pointerdown',50,50);send('click',50,50);assert.equal(d.open,true);
 d.hold=false;reopen();wait(200);
 send('pointerdown',50,50);send('click',50,50);assert.equal(d.open,true);
 wait(400);send('pointerdown',50,50);send('click',50,50);assert.equal(d.open,false)
});
