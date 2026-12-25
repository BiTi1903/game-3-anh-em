import test from 'node:test';
import assert from 'node:assert/strict';
import {besides,neighbourhood,rowOf} from '../public/nest-neighbours.js';
import {crossing,planks} from '../public/nest-street.js';

const people=n=>Array.from({length:n},(_,i)=>({id:'p'+i,name:'Bạn '+i}));

test('The friends a player knows live closest, and the row has an end',()=>{
 assert.deepEqual(rowOf(people(4),['p2','p0']),['','p2','p0','p1','p3']);
 assert.equal(rowOf(people(32),[]).length,12);assert.deepEqual(rowOf([],[]),[''])
});

test('Every bridge leads back over the same side it came from',()=>{
 for(const n of [1,2,3,8]){
  const row=rowOf(people(n),[]);
  for(const at of row)for(const q of besides(row,at))assert.ok(besides(row,q.id).some(b=>b.id===at&&b.side===-q.side),n+' '+at+' '+q.id)
 }
 assert.deepEqual(besides([''],''),[]);
 // One friend: one bridge, not two to the same door.
 assert.deepEqual(besides(['','a'],''),[{side:1,id:'a'}]);assert.deepEqual(besides(['','a'],'a'),[{side:-1,id:''}]);
 // Somebody from the list of all homes stands next to the player's own.
 assert.deepEqual(besides(['','a','b'],'z'),[{side:1,id:'a'},{side:-1,id:''}])
});

test('Neighbours are asked for once and a closed home is passed over',async()=>{
 const asked=[],visit=async q=>{
  asked.push(q.target||q.garden);if(q.garden==='homes')return {homes:people(3)};
  if(q.target==='p0')throw Error('Nhà này tạm đóng cửa.');return {name:q.target,nest:{level:1}}
 },lane=neighbourhood({profile:'me',visit,known:()=>[]});
 assert.deepEqual((await lane.beside('')).map(q=>[q.side,q.id]),[[1,'p1'],[-1,'p2']]);
 const before=asked.length;await lane.beside('');assert.equal(asked.length,before);
 // On the far side the first home is the player's own, which nobody asks for.
 assert.deepEqual((await lane.beside('p1')).map(q=>[q.side,q.id]),[[1,'p2'],[-1,'']]);assert.equal(asked.length,before);
 assert.deepEqual(await neighbourhood({profile:'alone',visit:async()=>({homes:[]}),known:()=>[]}).beside(''),[])
});

test('Two homes of any size share one bridge, seen from both sides',()=>{
 for(const [a,b] of [[1,1],[3,8],[15,2],[15,15]])for(const side of [1,-1]){
  const go=crossing(a,b,side),back=crossing(b,a,-side);
  for(const [x,y] of [[go.from,back.to],[go.to,back.from]])assert.ok(Math.abs(x-go.x-y)<1e-9,a+' '+b);
  assert.ok(Math.abs(go.z-go.dz-back.z)<1e-9);assert.ok(Math.abs(go.x+back.x)<1e-9);
  // The planks rise in the middle, end level with the grass, and are nowhere else.
  const mid=(go.from+go.to)/2;assert.ok(planks(go,mid,go.z)>.4);assert.ok(planks(go,go.from,go.z)<.1);assert.ok(planks(go,go.to,go.z)<.1);
  assert.equal(planks(go,0,go.z),null);assert.equal(planks(go,mid,go.z+2),null)
 }
});
