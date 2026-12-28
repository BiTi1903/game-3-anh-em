import test from 'node:test';
import assert from 'node:assert/strict';
import {liftAt} from '../public/nest-lift.js';
import {portals} from '../public/nest-data.js';
import {grand} from '../public/nest-portals-grand.js';

test('A Tele draws the player up without a jump, and sets them on the ground on time',()=>{
 let last=0;for(let age=0;age<=2;age+=1/60){const q=liftAt({way:'up',age,time:2});assert.ok(q.y>=-.05&&Math.abs(q.y-last)<.5,age+' '+q.y);last=q.y}
 assert.ok(last>6);assert.equal(liftAt({way:'up',age:2,time:2}).there,0);
 // Waiting for the network, then on from the same height.
 const held=liftAt({way:'hover',age:3});assert.ok(Math.abs(liftAt({way:'up',age:0,time:1,low:held.y}).y-held.y)<.02);
 for(const time of [.35,.56,1.8]){
  assert.equal(liftAt({way:'down',age:0,time}).there,0);
  assert.equal(liftAt({way:'down',age:time+.001,time}).y,0);assert.ok(liftAt({way:'down',age:time-.05,time}).y>.3);
  assert.ok(liftAt({way:'down',age:time+.02,time}).tall<.85);assert.equal(liftAt({way:'down',age:time+.6,time}),null)
 }
});

test('Every grand Tele has a picture, and its landing comes before its end',()=>{
 assert.deepEqual(Object.keys(portals).filter(k=>portals[k].grand).sort(),Object.keys(grand).sort());
 for(const q of Object.values(grand))assert.ok(q.land>=600&&q.land<q.leave&&q.leave<q.long);
 // The dearer shelf is dearer.
 const of=myth=>Object.values(portals).filter(p=>p.grand&&!!p.myth===myth).map(p=>p.gems);assert.ok(Math.min(...of(true))>Math.max(...of(false)))
});
