import test from 'node:test';
import assert from 'node:assert/strict';
import {items,levels,maxFloors,rails,roomMost,tall} from '../public/nest-data.js';
import {applyNumbers} from '../public/numbers.js';
import {addItem,cell,decode,deckOnly,emptyHome,encode,isDeck,lotOf,risen,roofCells,roomsOf} from '../public/nest-rules.js';
import {layFloor,layRoom,openSpot,settle,trouble} from '../public/nest-hands.js';
import {flaws} from '../public/nest-joins.js';
import {railEdges} from '../public/nest-build.js';
import {walkways} from '../public/nest-walk.js';

const box=(x1,z1,x2,z2)=>({x1,z1,x2,z2}),area=(h,f,lv=9)=>roomsOf(h,f,lotOf(lv));
// A tower with rooms on `n` floors and a terrace on top of it.
const tower=(n,size=4)=>{const h=emptyHome(),b=box(-size,-size,size,size);for(let f=0;f<n;f++)layRoom(h,f,b);layFloor(h,n,b,0);h.rail=1;return h};

test('Storeys and the terrace open at the levels the admin page sets',()=>{
 assert.deepEqual(levels.map(l=>l.full),[1,1,2,2,2,3,3,3,4,4,4,4,4,4,4]);
 assert.deepEqual(levels.map(l=>l.floors-l.full),levels.map((_,i)=>i+1>=tall.deck?1:0));
 assert.ok(levels.every(l=>l.floors<=maxFloors&&l.room<=roomMost));
 try{applyNumbers({'nest.tall.four':12,'nest.tall.deck':7});assert.deepEqual([levels[10].full,levels[11].full,levels[5].floors,levels[6].floors],[3,4,3,4])}finally{applyNumbers({})}
 assert.equal(lotOf(9).floors,5)
});
test('Four storeys and a terrace are stored, and a lower level leaves the top out',()=>{
 const h=tower(4);h.rail=4;const plan=encode(h);assert.deepEqual(encode(decode(plan,{level:9})),plan);assert.equal(risen(h,9),5);
 assert.equal(decode(plan,{level:6}).floors.filter(q=>q.tiles.size).length,4);
 assert.ok(deckOnly(9,4)&&!deckOnly(9,3)&&isDeck(h,9,4)&&!isDeck(h,9,3));
 assert.equal(encode(emptyHome()).k,undefined);assert.equal(decode({k:rails.length},{level:9}).rail,0)
});
test('A terrace has no roof, a railing all the way round and stairs that lead to it',()=>{
 const h=tower(4),rooms=[0,1,2,3,4].map(f=>area(h,f));
 for(const f of rooms.keys())assert.equal(roofCells(h,f,rooms).length,0);
 assert.equal(railEdges(h,4,rooms[4]).length,32);assert.equal(railEdges(h,3,rooms[3]).length,0);
 for(let f=0;f<4;f++){const it=addItem(h,'stairs',{f,x:f%2?2.5:-1.5,z:.5});openSpot(h,it,it.x,it.z,9);assert.equal(trouble(h,it,9),'',f)}
 assert.ok(walkways(h,9).path({f:0,x:3.4,z:3.4},{f:4,x:3.4,z:3.4})?.arrived);
 // Three squares are open: eight sides, and the one where people step off stays free.
 assert.equal(railEdges(h,4,rooms[4]).length,32+7);
 assert.deepEqual(flaws(h,9).map(q=>q.kind).filter(k=>k==='stairs'),[])
});
test('A pool without a rim comes up to the edge, opens the railing there and never hangs in the air',()=>{
 const h=tower(2,5),lot=lotOf(6),it=addItem(h,'wsky',{f:2,x:0,z:0}),d=items.wsky.d/2;
 for(const [r,x,z,to] of [[0,0,3.2,{z:5-d}],[180,0,-3.2,{z:-5+d}],[90,3.2,0,{x:5-d}],[270,-3.2,0,{x:-5+d}]]){
  it.r=r;settle(h,it,x,z,{lot});for(const k in to)assert.ok(Math.abs(it[k]-to[k])<.01,r+' '+it[k]);assert.equal(trouble(h,it,6),'');
  const left=railEdges(h,2,area(h,2,6)).length;assert.ok(left<=34&&left>=33,r+' '+left)
 }
 it.r=0;it.x=0;it.z=4.4;assert.match(trouble(h,it,6),/trọn/);assert.equal(trouble(h,it,6,true),'');
 it.z=0;h.floors[2].tiles.delete(cell(1,1));assert.match(trouble(h,it,6),/trọn/)
});
