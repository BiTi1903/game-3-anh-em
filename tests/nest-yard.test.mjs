import test from 'node:test';
import assert from 'node:assert/strict';
import {items,openings} from '../public/nest-data.js';
import {lampPicture} from '../public/nest-build.js';
import {addItem,decode,emptyHome,encode,growLanes,lanesGiven,lotOf,nestState,packs,roomsOf,validNest} from '../public/nest-rules.js';
import {trouble} from '../public/nest-hands.js';
import {frontDoors,onWay,wayLamps,yardLights,squareLamps,squaresOf,yardMap,yardPath,yardWays} from '../public/nest-ways.js';
import {decodePath,encodePath,middle,openPaths,pathAt,paths,refit,spotAt,stretchPath,stroke} from '../public/nest-paths.js';
import {rimLights} from '../public/nest-rim.js';
import {growTerraces,terraceLights,terraceSpots} from '../public/nest-terraces.js';
import {meadowOf} from '../public/nest-meadow.js';
import {kit} from '../public/nest-kit.js';
import {manors} from '../public/nest-manors.js';
import {clearFront,fits,frontAt,frontsOf} from '../public/nest-fronts.js';
import {walkways} from '../public/nest-walk.js';
import {openSpot,settle,sweep} from '../public/nest-hands.js';
import {footprint} from '../public/nest-rules.js';
import {overgrown} from '../public/nest-ways.js';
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
test('A way the player draws is kept with the home, stays on the land and follows a new gate',()=>{
 const lot=lotOf(3),home=decode(packs[0].plan,{level:3});assert.equal(home.path,null);assert.equal(encode(home).q,undefined);assert.equal(encode(home).p,undefined);
 home.path=new Map();assert.ok(stroke(home.path,lot,{x:0,z:lot.d/2+1.2},{x:-4,z:3},1.5,5));assert.ok(stroke(home.path,lot,{x:-4,z:3},{x:-40,z:3},1.5,2));assert.equal(stroke(home.path,lot,{x:60,z:60},{x:61,z:60},2,1),false);
 const plan=encode(home),again=decode(JSON.parse(JSON.stringify(plan)),{level:3});
 assert.deepEqual([...again.path].sort((a,b)=>a[0]-b[0]),[...home.path].sort((a,b)=>a[0]-b[0]));assert.ok(plan.q.length<home.path.size*2);
 for(const k of home.path.keys()){const [x,z]=middle(k);assert.ok(Math.abs(x)<lot.w/2&&z<lot.d/2||Math.abs(x)<1.5&&z<lot.d/2+1.5)}
 // An empty drawing is no way at all, which is not the same as the one that finds itself.
 home.path=new Map();assert.equal(decode(encode(home),{level:3}).path.size,0);
 // Numbers that nobody could have drawn are left out.
 assert.equal(decode({...plan,q:[0,0,4,99,0,0,-3,1,900,0,2,1,'a',0,1,1,0,30,5,1]},{level:3}).path.size,0);assert.equal(decode({...plan,q:{}},{level:3}).path,null);assert.equal(decode({...plan,p:99},{level:3}).way,0);
 // The eraser takes squares off again, a touch changes a whole stretch.
 const path=new Map(again.path),at=spotAt(-3.8,3),n=path.size;assert.ok(refit(path,at,7));assert.equal(path.get(at),7);assert.equal(path.size,n);assert.ok(stroke(path,lot,{x:-40,z:3},{x:40,z:3},3,0));assert.ok(path.size<n);
 // With more land the way still reaches the jetty.
 const far=lotOf(4),grown=decodePath(stretchPath(encodePath(again.path),lot,far),far),end=lotOf(5),later=decodePath(stretchPath(encodePath(grown),far,end),end);assert.ok(later.has(spotAt(.1,end.d/2+1.2)))
});
test('What the player has drawn is what is seen, also without the wild lawn, and nothing of it indoors',()=>{
 const home=decode(packs[0].plan,{level:10}),rooms=roomsOf(home,0,lotOf(10)),inside=rooms.list.find(r=>r.inside).cells[0],spot=[inside[0]+.5,inside[1]+.5];
 const auto=squaresOf(home,10,rooms);assert.ok(auto.size>10);
 home.path=new Map(auto);stroke(home.path,lotOf(10),{x:spot[0],z:spot[1]},{x:spot[0]+.1,z:spot[1]},1,3);
 let path=yardPath(home,10,rooms);assert.ok(!path.cells.has(spotAt(...spot)));assert.ok(path.cells.size>=auto.size);assert.equal(path.ways.length,0);
 home.bare=1;path=yardPath(home,10,rooms);assert.ok(path.cells.size>10);assert.ok(squareLamps(10,path,yardMap(home,10,rooms)).length>1);
 home.path=null;assert.equal(yardPath(home,10,rooms).ways.length,0);home.way=5;assert.ok([...yardPath(home,10,rooms).cells.values()].every(id=>id===5));
 // A surface for every level of the game, in an order that plans rely on.
 assert.equal(paths[0],null);assert.ok(openPaths(1).length>=4);assert.equal(openPaths(15).length,paths.length-1);for(let l=1;l<=15;l++)assert.ok(openPaths(l).includes(pathAt(l)));
 assert.deepEqual(paths.slice(1).map(p=>p.name.length>2&&p.pattern).slice(0,3),['soil','plain','pebbles']);
 // The lawn stays while neither the yard nor the drawing has changed.
 home.path=new Map(auto);home.way=0;const was=meadowOf(home,10,{rooms}),same=now=>now.length===was.length&&now.every((v,i)=>v===was[i]);
 assert.ok(same(meadowOf(home,10,{rooms})));home.path=new Map(auto);assert.ok(!same(meadowOf(home,10,{rooms})))
});

test('A way costs gold by the square metre, once, and what was drawn before stays for nothing',()=>{
 const home=q=>({...packs[0].plan,...(q?{q}:{})}),row=(id,w,j=8)=>[j,-8,w,id,j+1,-8,w,id],who=(coins,nest)=>({xp:0,coins,nest}),state=o=>JSON.parse(JSON.stringify(nestState({start:0,level:6,plan:home(),...o})));
 const was=state({}),price=paths[7].price;assert.deepEqual(was.lanes,{});
 const next=lanes=>({...was,plan:home(row(7,16)),lanes});
 assert.equal(validNest(who(0,next({7:8})),who(0,was)),8*price);
 assert.equal(validNest(who(0,{...next({7:8}),plan:home()}),who(0,next({7:8}))),0,'taking it up costs nothing');
 assert.equal(validNest(who(0,next({7:7})),who(0,next({7:8}))),false,'nothing is sold');
 assert.equal(validNest(who(0,next({7:1.5})),who(0,was)),false);assert.equal(validNest(who(0,next({99:1})),who(0,was)),false);
 // Drawn when it was free: the squares belong to the player now.
 const {lanes,...old}={...was,plan:home(row(9,20))},kept=nestState(old);assert.equal(kept.lanes[9],10);
 assert.equal(validNest(who(0,JSON.parse(JSON.stringify(kept))),who(0,old)),0);
 // The surface of the level is given for the way to the door, and no more.
 const gift=lanesGiven(pathAt(6),6);assert.ok(gift>10);assert.equal(validNest(who(0,next({[pathAt(6)]:gift+2})),who(0,was)),2*paths[pathAt(6)].price);
 // A new gate: the way goes on to it for nothing.
 const from=state({level:4,plan:home([15,-3,6,10,16,-3,6,10,17,-3,6,10,18,-3,6,10]),lanes:{10:6}}),to={...from,level:5,plan:{...from.plan,q:stretchPath(from.plan.q,lotOf(4),lotOf(5))},lanes:{...from.lanes}};growLanes(to,to.plan);
 assert.ok(to.lanes[10]>6);assert.equal(validNest(who(0,to),who(0,from)),validNest(who(0,{...to,lanes:from.lanes}),who(0,from)));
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
test('Feet can go from the gate to both gardens in front of the island, in every style and with or without what grows there',()=>{
 for(const [level,plan] of [[2,packs[0].plan],[4,packs[2].plan],[8,packs[1].plan],...Object.values(manors).map(m=>[Math.max(12,m.level),m.plan])])for(const cleared of [0,3])for(const bare of [0,1]){
  const home=decode(plan,{level}),lot=lotOf(level);Object.assign(home,{cleared,bare});const ways=walkways(home,level),gate={f:0,x:0,z:lot.d/2+.6};
  for(const t of frontsOf(lot)){
   let open=0,met=0,all=0;
   for(let x=t.x-t.a;x<t.x+t.a;x+=.3)for(let z=t.z+.3;z<t.z+t.b;z+=.3){all++;if(!ways.free(0,x,z))continue;open++;assert.ok(frontAt(lot,x,z),'over the edge');if(ways.path(gate,{f:0,x,z})?.arrived)met++}
   assert.ok(open>all*(cleared||bare?.4:.12),level+' '+t.side+' has room: '+open+'/'+all);assert.ok(met>open*(cleared||bare?.99:.6),level+' '+t.side+' can be reached: '+met+'/'+open)
  }
  assert.equal(ways.free(0,0,lot.d/2+2.5),false,'nobody walks on air')
 }
});
test('A piece stands on a terrace, is kept with the plan and goes along when the land grows',()=>{
 const level=8,lot=lotOf(level),home=decode(packs[0].plan,{level}),before=home.items.length;
 for(const t of frontsOf(lot)){
  const it=addItem(home,'gardenlamp');settle(home,it,t.x+.5,t.z+t.b*.4,{lot});assert.equal(trouble(home,it,level),'');assert.ok(frontAt(lot,it.x,it.z));
  // A finger beyond the kerb leaves the piece at the kerb, and a point beside the lot in the lot.
  settle(home,it,t.x,t.z+t.b+3,{lot});assert.ok(fits(frontAt(lot,it.x,it.z),it.x,it.z,footprint(it)));settle(home,it,lot.w/2+4,0,{lot});assert.ok(Math.abs(it.x)<lot.w/2);
  settle(home,it,t.x+.5,t.z+t.b*.4,{lot})
 }
 const lamps=home.items.slice(before),plan=JSON.parse(JSON.stringify(encode(home)));assert.deepEqual(plan.i.slice(before).map(r=>r[1]),[-1,-2]);
 for(const next of [8,9,12,15]){
  const back=decode(plan,{level:next}),land=lotOf(next),there=back.items.slice(before);assert.equal(there.length,2);
  there.forEach((it,i)=>{const t=frontAt(land,it.x,it.z),was=frontAt(lot,lamps[i].x,lamps[i].z);assert.equal(t.side,was.side);assert.ok(Math.abs(it.x-t.x-lamps[i].x+was.x)<.02&&Math.abs(it.z-t.z-lamps[i].z+was.z)<.02)});
  assert.equal(sweep(back,next).filter(it=>there.includes(it)).length,0);assert.deepEqual(encode(back).i.slice(before),plan.i.slice(before))
 }
 // The land of level one has no terrace: nothing breaks, the piece is only not out.
 assert.equal(decode(plan,{level:1}).items.filter(it=>it.id==='gardenlamp').length,decode(packs[0].plan,{level:1}).items.filter(it=>it.id==='gardenlamp').length);
 const car=addItem(home,'xemay',{x:lamps[0].x,z:lamps[0].z});assert.match(trouble(home,car,level),/xe trong sân/);
 const stray=addItem(home,'gardenlamp',{x:0,z:lot.d/2+2.5});assert.match(trouble(home,stray,level),/ngoài khu đất/);
 const near=frontsOf(lot)[0],fresh=addItem(home,'gardenlamp');openSpot(home,fresh,near.x,near.z+1.5,level);assert.equal(trouble(home,fresh,level),'')
});
test('The garden of a terrace gives way only to what stands in it, and stays away until it is asked back',()=>{
 const level=12,lot=lotOf(level),home=decode(manors[Object.keys(manors)[0]].plan,{level}),[left]=frontsOf(lot),it=addItem(home,'gardenlamp',{x:left.x,z:left.z+left.b*.44});
 assert.equal(overgrown(home,level,it),-1);clearFront(home,-1);assert.equal(overgrown(home,level,it),0);assert.equal(decode(encode(home),{level}).cleared,1);
 clearFront(home,-1,false);it.x=left.x-left.a*.05;it.z=left.z+.15;assert.equal(encode(home).e,undefined)
});
