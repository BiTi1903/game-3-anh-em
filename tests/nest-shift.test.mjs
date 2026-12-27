import test from 'node:test';
import assert from 'node:assert/strict';
import {moving,levels} from '../public/nest-data.js';
import {packs,nestState,decode,encode,addItem,lotOf,validNest,cell,emptyHome,storePieces,setWall} from '../public/nest-rules.js';
import {layRoom,trouble} from '../public/nest-hands.js';
import {flaws} from '../public/nest-joins.js';
import {walkways} from '../public/nest-walk.js';
import {manors} from '../public/nest-manors.js';
import {houseOf,canShift,holdShift,shiftHouse,shiftFine,farOf} from '../public/nest-shift.js';
import {validEconomy} from '../worker/economy.js';
import {player} from '../public/player.js';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync,readdirSync} from 'node:fs';
import game from '../worker/index.js';
import {siteKey,issueSession} from '../worker/access.js';

const homeOf=(plan,level)=>decode(plan,{level});
const count=h=>h.floors.map(q=>[q.walls.size,q.tiles.size]);
const cabin=()=>{const h=emptyHome();layRoom(h,0,{x1:-2,z1:-2,x2:2,z2:2});return h};

test('The house moves with everything in it and the yard stays where it is',()=>{
 for(const [i,pack] of packs.entries())for(const [dx,dz] of [[1,0],[-2,0],[0,-2],[2,1]]){
  const level=6,home=homeOf(pack.plan,level),house=houseOf(home,level),{home:next,away}=shiftHouse(home,house,dx,dz);
  assert.deepEqual(count(next),count(home));
  assert.equal(next.items.length+away.length,home.items.length);
  for(const it of home.items){
   const now=next.items.find(o=>o.n===it.n);if(!now){assert.ok(!house.goes.has(it));continue}
   const by=house.goes.has(it)?[dx,dz]:[0,0];assert.ok(Math.abs(now.x-it.x-by[0])+Math.abs(now.z-it.z-by[1])<1e-9,it.id);assert.equal(now.y,it.y)
  }
  // Nothing the house holds is in trouble that was not there before, and it can be lived in.
  for(const it of next.items)if(house.goes.has(home.items.find(o=>o.n===it.n)))assert.equal(trouble(next,it,level,true),trouble(home,home.items.find(o=>o.n===it.n),level,true),i+it.id);
  assert.equal(flaws(next,level).length,flaws(home,level).length);
  // The save reads back the same.
  storePieces(next,away);const back=decode(JSON.parse(JSON.stringify(encode(next))),{level});assert.deepEqual(encode(back),encode(next))
 }
});

test('Every floor of a grand home moves together, to the edge of the land and no further',()=>{
 for(const m of Object.values(manors)){
  const level=levels.length,home=homeOf(m.plan,level),house=houseOf(home,level),lot=lotOf(level);
  assert.ok(canShift(house),m.id);
  for(const [x,z] of [[99,99],[-99,-99]]){
   const {dx,dz}=holdShift(house,x,z),{home:next,away}=shiftHouse(home,house,dx,dz);
   assert.ok(house.box.x1+dx>=-lot.w/2&&house.box.x2+dx<=lot.w/2&&house.box.z1+dz>=-lot.d/2&&house.box.z2+dz<=lot.d/2);
   assert.deepEqual(count(decode(encode(next),{level})),count(home),m.id);
   assert.ok(away.every(it=>!it.f));
   // The way up still leads there.
   if(m.floors>1){const from=walkways(home,level),to=walkways(next,level),s=home.floors[1].tiles.values().next().value,p={f:1,x:s.x+.5,z:s.z+.5},a=from.landing?.(1,p.x,p.z);assert.ok(!a||to.landing(1,p.x+dx,p.z+dz),m.id)}
  }
 }
});

test('What stands in the way goes to the store with what is on it, and a cup follows its table',()=>{
 const h=cabin(),far=addItem(h,'tree',{x:-5,z:4}),near=addItem(h,'table2',{x:3.5,z:0}),cup=addItem(h,'mug',{x:3.5,z:0,y:.75}),mine=addItem(h,'table2',{x:0,z:0}),mug=addItem(h,'mug',{x:.3,z:0,y:.75}),house=houseOf(h,3);
 assert.deepEqual([...house.goes],[mine,mug]);
 const {home:next,away}=shiftHouse(h,house,2,0);assert.deepEqual(new Set(away),new Set([near,cup]));assert.equal(next.items.find(o=>o.n===far.n).x,-5);assert.equal(next.items.find(o=>o.n===mug.n).x,2.3);
 storePieces(next,away);assert.ok(!next.items.some(o=>o.n===near.n));
 // The home it came from is not touched.
 assert.equal(h.items.length,5);assert.ok(h.floors[0].tiles.has(cell(-2,-2))&&!next.floors[0].tiles.has(cell(-2,-2)));
 assert.equal(shiftHouse(h,house,-1,0).away.length,0)
});

test('A lone wall may run through a piece of the yard only where it did before',()=>{
 const h=cabin();setWall(h,0,3,0,1);const bench=addItem(h,'benchout',{x:5,z:.5}),house=houseOf(h,4);
 assert.deepEqual(shiftHouse(h,house,2,0).away,[bench]);assert.deepEqual(shiftHouse(h,house,0,1).away,[])
});

test('A house that fills the land cannot move',()=>{
 const h=emptyHome(),lot=lotOf(1);layRoom(h,0,{x1:-lot.w/2,z1:-lot.d/2,x2:lot.w/2,z2:lot.d/2});const house=houseOf(h,1);
 assert.ok(!canShift(house));assert.deepEqual(holdShift(house,3,-3),{dx:0,dz:0});assert.ok(!canShift(houseOf(emptyHome(),1)))
});

test('A spot that was left on purpose is still known at the new place and at the old one',()=>{
 const h=cabin();h.floors[0].tiles.delete(cell(0,0));const was=flaws(h,3).map(q=>q.id),{home:next}=shiftHouse(h,houseOf(h,3),1,-1),fine=shiftFine(was,1,-1);
 assert.ok(was.length);assert.deepEqual(flaws(next,3,fine),[]);assert.deepEqual(flaws(h,3,fine),[])
});

test('The server takes gold for every square and never gives any back',()=>{
 const of=(nest,coins=5000)=>({...player({hero:0,name:'Mây',xp:0}),coins,xp:100,nest}),was=of(nestState({start:0,level:3})),go=(n,coins)=>{const q=structuredClone(was);q.nest.moved+=n;q.coins=coins;return q};
 assert.equal(was.nest.moved,0);assert.equal(farOf(-2,1),3);
 assert.equal(validNest(go(3,0),was),3*moving.price);
 assert.ok(validEconomy(go(3,5000-3*moving.price),was,60000));
 for(const n of [-1,.5,NaN,1e7])assert.equal(validNest(go(n,0),was),false,String(n));
 // A save from before, on either side, still counts.
 const old=structuredClone(was);delete old.nest.moved;assert.equal(validNest(was,old),0);assert.equal(validNest(old,was),0);assert.equal(validNest(go(2,0),old),2*moving.price);assert.equal(validNest(old,go(2,0)),0)
});

test('A save on the server is charged for the move, and a page from before forgets nothing',async()=>{
 const sql=new DatabaseSync(':memory:');for(const f of readdirSync('drizzle').filter(n=>n.endsWith('.sql')).sort())sql.exec(readFileSync('drizzle/'+f,'utf8'));
 const db={prepare(query){const p=sql.prepare(query);return {bind(...args){return {first:()=>p.get(...args),run:()=>p.run(...args),all:()=>({results:p.all(...args)})}}}},batch:list=>list.map(q=>q.all())};
 const id='1'.repeat(64),session=await issueSession(await siteKey(db),id),origin='https://example.test',row=()=>{const r=sql.prepare('SELECT rev,data FROM player_saves WHERE id=?').get(id);return {rev:r.rev,data:JSON.parse(r.data)}};
 sql.prepare('INSERT INTO player_saves(id,data,updated) VALUES(?,?,?)').run(id,JSON.stringify({...player({hero:0,name:'Mây'}),coins:1000,nest:nestState({start:0})}),Date.now());
 const save=async change=>{
  const {rev,data}=row();change(data);
  const r=await game.fetch(new Request(origin+'/api/profile',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','X-Game-Session':session},body:JSON.stringify({op:'save',data,steps:[],rev,config:0})}),{DB:db,D1_FRESH:true});return r.status
 };
 assert.equal(await save(u=>{u.nest.moved=2;u.coins-=2*moving.price}),200);assert.equal(row().data.nest.moved,2);assert.equal(row().data.coins,1000-2*moving.price);
 assert.equal(await save(u=>{delete u.nest.moved}),200);assert.equal(row().data.nest.moved,2);
 assert.equal(await save(u=>{u.nest.moved=9}),422);assert.equal(row().data.nest.moved,2)
});
