import test from 'node:test';import assert from 'node:assert/strict';
import {around,blocks,hides} from '../public/nest-veil.js';

test('A bent room is covered by blocks that do not overlap',()=>{
 const cells=[];for(let x=0;x<4;x++)for(let z=0;z<4;z++)if(x<2||z<2)cells.push([x,z]);
 const seen=new Set();for(const q of blocks(cells))for(let x=q.x;x<q.x+q.w;x++)for(let z=q.z;z<q.z+q.d;z++){assert.ok(!seen.has(x+','+z));seen.add(x+','+z)}
 assert.deepEqual([...seen].sort(),cells.map(c=>c.join()).sort())
});

test('Rain is left out of every room, also where two of them overlap',()=>{
 const box=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]],path=around([box(20,20,60,60),box(40,40,80,80)],100,100);
 // Strips of the path: [left, top, right, bottom].
 const strips=[...path.matchAll(/M(\d+) (\d+)H(\d+)V(\d+)H\d+Z/g)].map(m=>m.slice(1).map(Number)),wet=(x,y)=>strips.filter(([a,b,c,d])=>x>=a&&x<c&&y>=b&&y<d).length;
 for(const [x,y] of [[30,30],[50,50],[70,70]])assert.equal(wet(x,y),0);
 for(const [x,y] of [[5,5],[70,30],[30,70],[95,50],[50,95]])assert.equal(wet(x,y),1);
 assert.equal(around([],100,100),'');assert.equal(around([box(-5,-5,200,200)],100,100),'M0 0Z')
});

test('A lamp behind a home with its roof on gives no light through the roof',()=>{
 const eye=Array(16).fill(0),box={x1:-6,x2:6,z1:-5,z2:5,y2:6};eye[12]=20;eye[13]=25;eye[14]=30;
 assert.ok(hides(box,eye,{x:0,y:0,z:-7}));
 for(const [x,z] of [[0,9],[9,2],[-9,8]])assert.ok(!hides(box,eye,{x,y:0,z}),x+','+z)
});
