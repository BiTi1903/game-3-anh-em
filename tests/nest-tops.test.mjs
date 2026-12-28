import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../public/three.module.min.js';
import {items,openings,jobs,levels,floors,walls,squares} from '../public/nest-data.js';
import {tops,placesOf,inside,outside,beyond,under,keepOn,holds,laden,hangs,isDrape} from '../public/nest-tops.js';
import {packs,nestState,decode,encode,emptyHome,addItem,setWall,kindAt,usedIn,countsOf,leftOf,gainSkin,validNest,bySquare,unitOf,wearing,trimToStock,tally} from '../public/nest-rules.js';
import {layRoom,openTop,topOver,hang,hangUp,takeDown,covered,inWay,trouble,isTable} from '../public/nest-hands.js';
import {doorTrouble} from '../public/nest-draft.js';
import {manors,renewals} from '../public/nest-manors.js';
import {player} from '../public/player.js';

const near=(a,b,why)=>assert.ok(Math.abs(a-b)<1e-6,why+': '+a+' '+b);
const copy=v=>structuredClone(v),big=8;
// One room of 6 by 6 metres, with a door to the south and a window to the north.
function room(){
 const h=emptyHome();layRoom(h,0,{x1:-3,z1:-3,x2:3,z2:3});
 setWall(h,0,0,3,0,{o:1});setWall(h,0,0,-3,0,{o:7});
 return h
}
const wall=(x,z,d=0)=>({x,z,d});

test('What stands on a piece rests on its model, inside its edges',async()=>{
 const files=globalThis.fetch;
 globalThis.fetch=async u=>new Response(readFileSync(new URL('../public/'+String(u).replace(/^.*\/public\//,'').replace(/\?.*/,'').replace(/^\/+/,''),import.meta.url)));
 try{await (await import('../public/nest-sculpt.js')).loadClay()}finally{globalThis.fetch=files}
 const {model}=await import('../public/nest-models.js'),a=new T.Vector3,b=new T.Vector3,c=new T.Vector3;
 for(const [id,list] of Object.entries(tops)){
  const q=items[id];assert.ok(q&&q.kind!=='r'&&list.length,id);
  // Points over each place, and the heights at which the model has a surface there.
  const points=list.flatMap((r,i)=>{const p=placesOf(id)[i],out=[];
   for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)if(!p.round||Math.hypot(j,k)<=2)out.push({i,y:p.y,x:p.x+j*.45*p.w,z:p.z+k*.45*p.d,on:false});
   // A wall piece is measured from the wall, the others from their middle.
   assert.ok(Math.abs(p.x)+p.w<=q.w/2+.06&&Math.abs(p.z)+p.d<=(q.kind==='w'?q.d:q.d/2)+.12&&p.y<=q.h+.2,id+' is wider than the piece');
   return out
  });
  const g=model(id,0);
  for(const [set,m] of [[g,new T.Matrix4],...(g.parts||[]).map(p=>[p,p.move?.base||p.base||new T.Matrix4])])for(const kind of ['solid','glass']){
   const geo=set[kind];if(!geo)continue;
   const pos=geo.attributes.position,ix=geo.index,n=ix?ix.count:pos.count,at=i=>ix?ix.getX(i):i;
   for(let i=0;i<n;i+=3){
    a.fromBufferAttribute(pos,at(i)).applyMatrix4(m);b.fromBufferAttribute(pos,at(i+1)).applyMatrix4(m);c.fromBufferAttribute(pos,at(i+2)).applyMatrix4(m);
    const d=(b.z-c.z)*(a.x-c.x)+(c.x-b.x)*(a.z-c.z);if(Math.abs(d)<1e-9)continue;
    for(const p of points){
     if(p.on)continue;
     const u=((b.z-c.z)*(p.x-c.x)+(c.x-b.x)*(p.z-c.z))/d,v=((c.z-a.z)*(p.x-c.x)+(a.x-c.x)*(p.z-c.z))/d;
     if(u>=-1e-6&&v>=-1e-6&&u+v<=1+1e-6&&Math.abs(u*a.y+v*b.y+(1-u-v)*c.y-p.y)<.08)p.on=true
    }
   }
  }
  for(let i=0;i<list.length;i++){const own=points.filter(p=>p.i===i),on=own.filter(p=>p.on).length;assert.ok(on>=own.length*.65,id+' '+list[i]+' holds '+on+' of '+own.length)}
 }
});

test('Every chair, sofa, table, desk and bed has a place for a small thing',()=>{
 // What swings, floats or drives away, and what is a small house, takes nothing.
 const moves=['swing','eggswing','tswing','ymoon','hammock','gcloud','basketboat','hbumper','hship','camper','carriage','gazebo','campset'];
 for(const q of Object.values(items))if(q.kind==='f'&&['seat','bed','table','desk'].some(k=>q.tags.includes(k)))assert.equal(!!placesOf(q.id).length,!moves.includes(q.id),q.id);
 for(const id of ['chair','stool','sofa3','royalsofa','bench','bed1','bedroyal','bunk','table2','coffee','desk','ithrone','ylotus'])assert.ok(placesOf(id).length,id);
 // The same point, seen by a piece that is turned and larger, and back again.
 for(const r of [0,45,90,215]){const it={x:1.5,z:-2,r,s:120},p=outside(it,.3,-.2),q=inside(it,p.x,p.z);near(q.u,.3,'u');near(q.v,-.2,'v')}
});

test('A thing stays whole on its place, and a table is taken before a chair',()=>{
 const h=room(),chair=addItem(h,'chair',{x:0,z:0,r:90}),mug=addItem(h,'mug',{x:.9,z:0});
 const p=placesOf('chair')[0];
 keepOn(chair,p,mug,items.mug);const at=inside(chair,mug.x,mug.z);
 assert.ok(beyond(p,at.u,at.v)<=1e-9);near(mug.y,p.y,'height');assert.equal(under(chair,mug),p);
 // A cake for ten does not go on a chair, but any table takes it.
 assert.ok(holds(chair,p,mug,items.mug));assert.ok(!holds(chair,p,{r:0,s:100},{w:1.4,d:1.4}));
 // Nobody sits down on the mug. The other half of a sofa stays free.
 const spots=[[0,0]];assert.equal(laden(chair,h.items,spots,items.chair.seat||.46),1);
 const sofa=addItem(h,'sofa3',{x:0,z:-2}),bear=addItem(h,'bear',{x:-.7,z:-1.9,y:.44});
 assert.equal(laden(sofa,h.items,[[-.62,.1],[0,.1],[.62,.1]],.44),1);assert.ok(bear);
 // With a chair and a table around, a new cup goes to the table.
 const two=room();addItem(two,'chair',{x:0,z:0});addItem(two,'table2',{x:2,z:0});
 const cup=addItem(two,'mug',{});assert.ok(openTop(two,cup,0,0));near(cup.y,.75,'on the table');assert.ok(Math.abs(cup.x-2)<.5);
 // Without a table the chair does.
 const one=room();addItem(one,'chair',{x:0,z:0});const tea=addItem(one,'mug',{});assert.ok(openTop(one,tea,0,0));near(tea.y,.46,'on the chair');
 assert.ok(isTable('table2')&&!isTable('chair')&&!isTable('bed1'));
 assert.equal(topOver(two,{f:0},2,0,new Set).it.id,'table2');assert.equal(topOver(two,{f:0},0,0,new Set),null)
});

test('A television, a picture and the others hang on a wall, come down again and survive storage',()=>{
 for(const [id,[up,deep]] of Object.entries(hangs)){
  const q=items[id];assert.ok(q&&q.kind!=='w'&&q.hang===hangs[id],id);assert.ok(up+q.h<2.7&&deep<=q.d+.05,id+' fits under the ceiling');
  const h=room(),it=addItem(h,id,{x:1,z:-1});assert.notEqual(kindAt(it),'w');
  assert.ok(hangUp(h,it,()=>true),id);assert.equal(kindAt(it),'w');assert.equal(trouble(h,it,big),'',id);assert.equal(covered(h,it),null);
  const back=decode(encode(h),{level:big}).items[0];assert.equal(back.hung,1);assert.equal(kindAt(back),'w');assert.ok(!back.off);
  back.off=1;const dark=decode(encode({...h,items:[back]}),{level:big}).items[0];assert.ok(dark.off&&dark.hung);
  takeDown(h,it,big);assert.notEqual(kindAt(it),'w');assert.equal(it.y,0);assert.equal(decode(encode(h),{level:big}).items[0].hung,undefined)
 }
 // Only these hang. A sofa in a damaged save stands on the floor.
 const h=room();addItem(h,'sofa2',{x:0,z:0});const raw=encode(h);raw.i[0][8]=2;assert.ok(!decode(raw,{level:big}).items[0].hung)
});

test('Nothing hangs over a door or a window, except what belongs there',()=>{
 const h=room(),on=(id,x,z,y)=>{const it=addItem(h,id,{});if(items[id].kind!=='w')it.hung=1;hang(it,{w:wall(Math.floor(x),z),side:z<0?'b':'a',at:x,y});return it};
 const tv=on('tv',.5,-3,1.5);assert.equal(covered(h,tv),openings[7]);assert.match(trouble(h,tv,big),/che mất cửa sổ/);
 // What was there before the rule stays where it is.
 assert.equal(trouble(h,tv,big,true),'');
 const door=on('tv',.5,3,1.4);assert.match(trouble(h,door,big),/che mất cửa ra vào/);
 const free=on('tv',-2,-3,1.5);assert.equal(trouble(h,free,big),'');
 for(const id of Object.keys(items).filter(k=>isDrape(k)&&items[k].kind==='w'))assert.equal(covered(h,on(id,.5,-3,1.6)),null,id);
 // A door may not be hung through what is on the wall either.
 h.items=[free];const w=h.floors[0].walls,at=[...w.values()].find(q=>q.d===0&&q.z===-3&&q.x===-2);
 assert.equal(inWay(h,0,at,1),free);assert.match(doorTrouble(h,0,at,1),/đang treo/);h.items=[];assert.equal(doorTrouble(h,0,at,1),'')
});

test('A door and a window never share a place',()=>{
 const h=room(),all=[...h.floors[0].walls.values()],door=all.find(w=>w.o===1),window=all.find(w=>w.o===7),doors=openings.map((q,i)=>q?.door&&i).filter(Boolean),windows=openings.map((q,i)=>q&&!q.door&&i).filter(Boolean);
 assert.ok(doors.length>2&&windows.length>2);
 for(const id of doors){assert.equal(doorTrouble(h,0,door,id),'');assert.match(doorTrouble(h,0,window,id),/đang là cửa sổ/)}
 for(const id of windows){assert.equal(doorTrouble(h,0,window,id),'');assert.match(doorTrouble(h,0,door,id),/đang là cửa ra vào/)}
});

const paid=openings.findIndex(q=>q?.price>0&&!q.gems&&!q.only),key='o'+paid,cost=openings[paid].price;
test('One purchase of a door is one door, and homes from before keep theirs',()=>{
 const h=decode(packs[0].plan,{level:2}),old=[...h.floors[0].walls.values()].filter(w=>!w.o).slice(0,3);old.forEach(w=>w.o=paid);
 const before={start:0,level:2,skins:[key],plan:encode(h)},s=nestState(before);
 assert.equal(usedIn(before.plan)[key],3);assert.equal(s.counts[key],3);assert.equal(leftOf(s,h,key),0);
 gainSkin(s,key);assert.equal(leftOf(s,h,key),1);assert.equal(s.skins.filter(k=>k===key).length,1);
 assert.equal(nestState({...s}).counts[key],4);
 // Free ones and papers never run out.
 assert.equal(leftOf(s,h,'o1'),Infinity);assert.equal(leftOf(s,h,'w0'),Infinity);
 // A plan with more of them than were bought gets plain ones of the same kind.
 const some=[...decode(before.plan,{level:2,paid:[key],counts:{[key]:1}}).floors[0].walls.values()].filter(w=>old.some(o=>o.x===w.x&&o.z===w.z&&o.d===w.d));
 assert.equal(some.filter(w=>w.o===paid).length,1);assert.ok(some.every(w=>w.o&&!openings[w.o].door===!openings[paid].door));
 assert.equal([...decode(before.plan,{level:2,paid:[key]}).floors[0].walls.values()].filter(w=>w.o===paid).length,3);
 assert.deepEqual(countsOf({start:0,skins:[]}),{})
});

test('The server charges for every door, and gives the basic pieces away',()=>{
 const profile=nest=>({...player({hero:0,name:'Mây',xp:0}),coins:5000,xp:100,nest}),a=profile(nestState({start:0}));
 const price=(was,change)=>{const n=copy(was);change(n.nest);return validNest(n,was)};
 assert.equal(price(a,n=>gainSkin(n,key)),cost);assert.equal(price(a,n=>{gainSkin(n,key);gainSkin(n,key)}),2*cost);
 const one=copy(a);gainSkin(one.nest,key);
 assert.equal(price(one,n=>gainSkin(n,key)),cost);assert.equal(price(one,n=>{n.plan.i=[]}),0);
 for(const cheat of [n=>{n.counts[key]=0},n=>{n.counts={}},n=>{n.counts[key]=1.5},n=>{n.counts.o1=4},n=>{n.counts.o99=1},n=>{n.counts=[]}])assert.equal(price(one,cheat),false);
 // The first save after the change takes over what hangs already.
 const early=copy(one);delete early.nest.counts;const h=decode(early.nest.plan,{level:1});[...h.floors[0].walls.values()].filter(w=>!w.o).slice(0,2).forEach(w=>w.o=paid);early.nest.plan=encode(h);
 const late=profile(nestState(early.nest));assert.equal(late.nest.counts[key],2);assert.equal(validNest(late,early),0);
 // A guest who gives a window gives one of them, not two.
 const give=jobs.findIndex(j=>j.skin?.[0]==='o'),{gift,skin}=jobs[give],before=profile(nestState({start:0,level:levels.length,jobs:Object.fromEntries(jobs.slice(0,give).map((j,i)=>[i+1,3]))}));
 const reward=n=>{n.jobs[give+1]=1;n.own[gift]=(n.own[gift]||0)+1;gainSkin(n,skin)};
 assert.equal(price(before,reward),0);assert.equal(price(before,n=>{reward(n);gainSkin(n,skin)}),openings[skin.slice(1)].price);
 const basics=Object.values(items).filter(q=>q.free);
 assert.ok(basics.length>=5&&basics.every(q=>q.level===1&&!q.gems));
 for(const q of basics)assert.equal(price(a,n=>{n.own[q.id]=(n.own[q.id]||0)+3}),0,q.id);
 assert.equal(price(a,n=>{n.own.sofa2=(n.own.sofa2||0)+2}),2*items.sofa2.price)
});

test('Tiles and papers are bought by the square, and those from before never run out',()=>{
 const f=floors.findIndex(q=>q.price>0&&!q.only),w=walls.findIndex(q=>q.price>0&&!q.only),tile='f'+f,paper='w'+w,gift='f'+floors.findIndex(q=>q.only);
 assert.ok(bySquare(tile)&&bySquare(paper)&&!bySquare(gift)&&!bySquare('f0')&&!bySquare('g1')&&!bySquare(key));
 assert.equal(unitOf(tile),Math.max(1,Math.round(floors[f].price/squares.room)));assert.equal(unitOf(key),cost);
 const s=nestState({start:0,level:2}),h=room(),lay=n=>{for(const t of [...h.floors[0].tiles.values()].slice(0,n))t.id=f};
 assert.equal(leftOf(s,h,tile),0);lay(6);assert.equal(leftOf(s,h,tile),-6);
 gainSkin(s,tile,6);assert.equal(s.counts[tile],6);assert.equal(leftOf(s,h,tile),0);gainSkin(s,tile,4);assert.equal(leftOf(s,h,tile),4);assert.equal(nestState({...s}).counts[tile],10);
 // Bought whole before the counting, or given by a guest: no count and no end.
 const old=nestState({start:0,level:2,skins:[tile,gift]});assert.equal(old.counts[tile],undefined);assert.equal(leftOf(old,h,tile),Infinity);assert.equal(leftOf(old,h,gift),Infinity);
 gainSkin(old,tile,5);assert.equal(old.counts[tile],undefined);
 // A stored plan with more than was bought comes back with plain squares.
 lay(12);const back=decode(encode(h),{level:2,paid:s.skins,counts:s.counts});assert.equal(wearing(back,tile).length,10);assert.equal(back.floors[0].tiles.size,h.floors[0].tiles.size);
 assert.equal(wearing(decode(encode(h),{level:2,paid:old.skins,counts:old.counts}),tile).length,12)
});

test('A room that outgrows the stock keeps what it had',()=>{
 const f=floors.findIndex(q=>q.price>0&&!q.only),tile='f'+f,w=walls.findIndex((q,i)=>q.price>0&&!q.only&&!packs[0].skins.includes('w'+i)),paper='w'+w,s=nestState({start:0,level:3}),h=room();
 for(const t of h.floors[0].tiles.values())if(t.x<0)t.id=f;const was=encode(h),had=wearing(h,tile).length;gainSkin(s,tile,had+3);
 assert.deepEqual(trimToStock(s,h,was),[]);
 for(const t of h.floors[0].tiles.values())if(t.x===0)t.id=f;
 // A new floor is laid in one pattern or not at all; a wall that moved keeps all it can.
 const whole=decode(encode(h),{level:3});assert.deepEqual(trimToStock(s,whole,was,true),[tile]);assert.equal(wearing(whole,tile).length,had);
 assert.deepEqual(trimToStock(s,h,was),[tile]);assert.equal(wearing(h,tile).length,had+3);assert.ok(wearing(h,tile).filter(([t])=>t.x<0).length===had);
 // One square of a paper is no reason for points, a few of them are.
 const bare=tally(h,3,s).skins,sides=[...h.floors[0].walls.values()];gainSkin(s,paper,20);
 sides[0].a=w;assert.equal(tally(h,3,s).skins,bare);sides.slice(0,squares.fill).forEach(q=>q.a=w);assert.ok(tally(h,3,s).skins>bare)
});

test('The server charges for every square of tile and paper',()=>{
 const f=floors.findIndex(q=>q.price>0&&!q.only),tile='f'+f,profile=nest=>({...player({hero:0,name:'Mây',xp:0}),coins:5000,xp:100,nest}),a=profile(nestState({start:0}));
 const price=(was,change)=>{const n=copy(was);change(n.nest);return validNest(n,was)},more=n=>o=>gainSkin(o,tile,n);
 assert.equal(price(a,more(7)),7*unitOf(tile));const some=copy(a);gainSkin(some.nest,tile,7);
 assert.equal(price(some,more(5)),5*unitOf(tile));
 for(const cheat of [n=>{n.counts[tile]=6},n=>{delete n.counts[tile]},n=>{n.counts[tile]=2.5},n=>{n.counts[tile]=1e6},n=>{n.counts.f0=3},n=>{n.counts['f'+floors.findIndex(q=>q.only)]=3}])assert.equal(price(some,cheat),false);
 // The page from before buys the whole pattern, which then has no count.
 assert.equal(price(a,n=>{n.skins.push(tile)}),floors[f].price);
 const all=copy(a);all.nest.skins.push(tile);assert.equal(price(all,n=>{n.counts[tile]=5}),false);
 // A grand home brings its papers and floors for good, also those that had a count.
 const home=Object.values(manors).find(m=>m.skins.some(bySquare)),shared=home?.skins.find(bySquare);assert.ok(home);assert.ok(!Object.keys(home.counts).some(bySquare));
 const rich=profile(nestState({start:0,level:levels.length}));gainSkin(rich.nest,shared,3);const buy=n=>{n.manors.push(home.id);if(renewals[home.id])n.renewed=[home.id];for(const [k,v] of Object.entries(home.own))n.own[k]=(n.own[k]||0)+v;for(const k of home.skins)if(!n.skins.includes(k))n.skins.push(k);for(const [k,v] of Object.entries(home.counts))n.counts[k]=(n.counts[k]||0)+v};
 assert.equal(price(rich,buy),home.price||0);assert.equal(price(rich,n=>{buy(n);delete n.counts[shared]}),home.price||0);
 const after=copy(rich);buy(after.nest);const then=nestState(after.nest);assert.equal(then.counts[shared],undefined);assert.equal(leftOf(then,room(),shared),Infinity);assert.equal(validNest(profile(then),after),0);assert.equal(validNest(after,profile(then)),0)
});
