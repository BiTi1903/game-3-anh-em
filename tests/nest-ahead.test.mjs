import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {makeAhead,nearby} from '../public/nest-ahead.js';
import {finds,pickAcross,pickCells,shelves} from '../public/nest-view.js';
import {items} from '../public/nest-data.js';
import {nestState} from '../public/nest-rules.js';
import {kit} from '../public/nest-kit.js';

const box=(left,top,width,height)=>({left,top,right:left+width,bottom:top+height});
// Three cards in a row, rows of 124 px, as on a phone held upright.
const card=i=>({dataset:{skin:'r'+i},getBoundingClientRect:()=>box(9+i%3*126,Math.floor(i/3)*124-156,116,116)});
const listOf=(n,view)=>({isConnected:true,getBoundingClientRect:()=>view,querySelectorAll:()=>Array.from({length:n},(_,i)=>card(i)),addEventListener(){}});

test('The roofs in view are made first, then the rows beside them',()=>{
 const order=nearby(listOf(19,box(0,340,390,120)),7);
 assert.deepEqual(new Set(order.slice(0,3)),new Set([12,13,14]));assert.equal(order.length,7);
 assert.ok(order.slice(3).every(i=>i>8&&i<18),order.join())
});

test('Roofs are asked for while their cards are open, and let go once',async()=>{
 const told=[],scene={likelyRoofs:s=>told.push(s&&s.length)},list=listOf(5,box(0,0,390,160)),el={querySelector:()=>list};
 globalThis.Image??=class{};
 makeAhead(el,scene,'build:roof');makeAhead(el,scene,'build:roof');await new Promise(ok=>setTimeout(ok,120));assert.deepEqual(told,[5]);
 makeAhead(el,scene,'build:wall');makeAhead(el,scene,'deco:khach');assert.deepEqual(told,[5,null])
});

test('The sheet of all groups needs one picture, and every group stands on it',()=>{
 const html=finds({kind:'own',state:{...nestState({start:0}),level:15},placed:{},user:{coins:0,gems:0}}),pictures=new Set([...html.matchAll(/url\(([^)]+)\)/g)].map(m=>m[1]));
 assert.deepEqual([...pictures],['art/nest-picks.webp']);
 for(const id of pickCells)assert.ok(items[id]&&shelves[items[id].cat].includes(id),id);
 // VP8 with transparency: width and height minus one, 24 bits each.
 const file=readFileSync(new URL('../public/art/nest-picks.webp',import.meta.url)),size=at=>file.readUIntLE(at,3)+1;
 assert.equal(file.toString('latin1',12,16),'VP8X');assert.deepEqual([size(24),size(27)],[pickAcross*128,Math.ceil(pickCells.length/pickAcross)*128],'run scripts/build-nest-art.mjs picks')
});

test('A piece with many corners keeps every one of them',()=>{
 const k=kit(3);for(let i=0;i<60;i++)k.box(i,0,0,.5,.5,.5,0xff0000);k.ball(0,2,0,1,1,1,[0x00ff00,'gilt']);
 const {solid}=k.finish(false),{position,normal,color,surf}=solid.attributes,n=position.count;
 assert.ok(n>60*24);for(const a of [normal,color,surf])assert.equal(a.count,n);
 assert.ok(solid.index.array.every(i=>i<n));
 for(let i=0;i<60;i++)assert.ok(Math.abs(position.getX(i*24)-i)<.26&&color.getX(i*24)>.7&&!color.getY(i*24),i);
 for(let i=0;i<n;i++)assert.ok(Math.abs(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))-1)<1e-5)
});
