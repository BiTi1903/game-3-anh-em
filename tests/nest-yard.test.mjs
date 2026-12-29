import test from 'node:test';
import assert from 'node:assert/strict';
import {items,openings} from '../public/nest-data.js';
import {lampPicture} from '../public/nest-build.js';
import {addItem,decode,emptyHome,encode,lotOf,packs,roomsOf} from '../public/nest-rules.js';
import {trouble} from '../public/nest-hands.js';
import {frontDoors,onWay,wayLamps,yardLights,yardMap,yardWays} from '../public/nest-ways.js';
import {rimLights} from '../public/nest-rim.js';
import {growTerraces,terraceLights,terraceSpots} from '../public/nest-terraces.js';
import {kit} from '../public/nest-kit.js';
import {manors} from '../public/nest-manors.js';
import {gardens,gardenLevel,gardenNeeds,gardenSpot} from '../public/nest-gardens.js';

const yardOf=(home,level)=>{const rooms=roomsOf(home,0,lotOf(level)),yard=yardMap(home,level,rooms);return {rooms,yard,ways:yardWays(home,level,rooms,yard)}};

test('a way leads from the jetty to the front door of every first home, around the furniture',()=>{
 for(const level of [1,4,9,15])for(const pack of packs){
  const home=decode(pack.plan,{level}),{rooms,yard,ways}=yardOf(home,level),doors=frontDoors(home,rooms);
  assert.ok(doors.length,pack.name);assert.ok(ways.length,pack.name);
  const [first]=ways,end=first.points.at(-1),start=first.points[0];
  assert.ok(Math.abs(start[0])<.01&&start[1]>lotOf(level).d/2);assert.ok(doors.some(d=>Math.hypot(d.ix-end[0],d.iz-end[1])<.01));
  const under=first.points.filter(([x,z])=>yard.at(x,z)===2).length;assert.ok(under<=1,pack.name+' level '+level+': '+under+' points under furniture');
  for(const [x,z] of wayLamps(home,level,ways,yard)){assert.equal(yard.at(x,z),0);assert.ok(!onWay(ways,x,z))}
 }
});
test('a yard without a house still has a way in, and the lights are ones that the lamp map knows',()=>{
 const home=emptyHome(),{rooms,ways}=yardOf(home,5);assert.equal(ways.length,1);assert.ok(ways[0].round);
 const lit=decode(packs[0].plan,{level:12}),y=yardOf(lit,12),all=[...yardLights(lit,y.rooms,wayLamps(lit,12,y.ways,y.yard)),...rimLights(lit,12)];
 assert.ok(all.length>4);for(const q of all){assert.ok(items[q.id].lamp);assert.ok(q.y>=.5&&q.n<0)}
 assert.deepEqual(yardLights(home,rooms,[]),[]);lit.bare=1;assert.deepEqual(rimLights(lit,12),[])
});
test('hiding the wild yard is kept with the plan, and an old plan shows it',()=>{
 const home=decode(packs[0].plan,{level:3});assert.equal(home.bare,0);assert.equal(encode(home).b,undefined);
 home.bare=1;const plan=encode(home);assert.equal(plan.b,1);assert.equal(decode(plan,{level:3}).bare,1);assert.equal(decode({...plan,b:7},{level:3}).bare,0)
});
test('every garden corner finds a free place, touches nothing and costs only what is missing',()=>{
 for(const g of gardens){
  const level=gardenLevel(g),home=decode(packs[0].plan,{level}),before=JSON.stringify(encode(home)),spot=gardenSpot(home,level,g);
  assert.ok(spot,g.name+' at level '+level);assert.equal(JSON.stringify(encode(home)),before);
  const {ways}=yardOf(home,level),put=spot.plan.map(p=>addItem(home,p.id,{x:p.x,z:p.z,r:p.r}));
  for(const it of put){assert.equal(trouble(home,it,level),'',g.name+' '+it.id);assert.ok(!onWay(ways,it.x,it.z),g.name)}
  for(const [id] of g.pieces)assert.ok(items[id]&&!items[id].gems,id);
  const none={own:{}},all={own:Object.fromEntries(g.pieces.map(([id])=>[id,99]))};
  assert.equal(gardenNeeds(none,emptyHome(),g).price,g.pieces.reduce((n,[id])=>n+(items[id].free?0:items[id].price),0));assert.deepEqual(gardenNeeds(all,emptyHome(),g),{buy:{},price:0})
 }
});
test('a full yard has no place for one more corner',()=>{
 const home=emptyHome(),{w,d}=lotOf(9);for(let x=-w/2+1;x<w/2;x+=2)for(let z=-d/2+1;z<d/2;z+=2)addItem(home,'pine',{x,z});
 assert.equal(gardenSpot(home,9,gardens[0]),null)
});
test('the gardens in front of the island lie outside the lot, clear of the jetty and the waterfalls, and every grand home has its own',()=>{
 for(let level=1;level<16;level++){
  const lot=lotOf(level),X=lot.w/2+1.5,spots=terraceSpots(level);assert.equal(spots.length,level<2?0:level<4?1:2,'level '+level);
  for(const {x,a} of spots){assert.ok(Math.abs(x)-a>1.8,'jetty at level '+level);for(const [fall,r] of [[X*.52,1.2],[-X*.62,1]])assert.ok(Math.abs(x-fall)>a+r*.9,'waterfall at level '+level)}
 }
 const seen=new Set(),draw=(home,level)=>{const k=kit(3,1),h=kit(4,1),Z=lotOf(level).d/2+1.5;growTerraces(k,h,home,level,Z,false);const all=[k,h].map(q=>q.finish(false).solid).filter(Boolean);for(const g of all){const p=g.attributes.position;let low=99;for(let i=2;i<p.array.length;i+=3)low=Math.min(low,p.array[i]);assert.ok(low>lotOf(level).d/2,'inside the lot')}return all.reduce((n,g)=>n+g.attributes.position.count,0)};
 for(const m of Object.values(manors)){const home=decode(m.plan,{level:m.level});seen.add(draw(home,12));assert.ok(terraceLights(home,12).every(q=>items[q.id].lamp))}
 for(const pack of [packs[0],packs[2]])seen.add(draw(decode(pack.plan,{level:12}),12));assert.equal(seen.size,Object.keys(manors).length+2)
});

test('the ways and the lamps that are kept are the ones a new count would give',()=>{
 const q=manors.hoanggia,home=decode(q.plan,{level:15}),lot=lotOf(15),rooms=roomsOf(home,0,lot),box={x:-20,z:-18,w:40,d:36};
 const first=yardOf(home,15).ways;assert.equal(yardOf(home,15).ways,first);
 // Something inside changes nothing in the yard, something on the way does.
 const seat=addItem(home,'postlamp',{x:first[0].points[4][0],z:first[0].points[4][1],r:0}),other=yardOf(home,15).ways;assert.notEqual(other,first);
 const map=()=>Buffer.from(lampPicture(home,1,box,0).image.data),lit=map();assert.ok(map().equals(lit));
 seat.off=1;const dark=map();assert.ok(!dark.equals(lit));seat.off=0;assert.ok(map().equals(lit));
 // A wall in the light counts at once.
 const wall=[...home.floors[0].walls.values()].find(w=>!w.o),was=map();wall.o=Object.keys(openings)[0]*1||1;assert.ok(!map().equals(was));wall.o=0;assert.ok(map().equals(was));
 home.items=home.items.filter(i=>i!==seat);assert.equal(yardOf(home,15).ways,first);assert.ok(rooms)
});
