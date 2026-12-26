import test from 'node:test';
import assert from 'node:assert/strict';
import {addItem,decode,emptyHome,lotOf,nestState,packs,setWall} from '../public/nest-rules.js';
import {hang,settle} from '../public/nest-hands.js';
import {extend,hinge,isRow,joints,mend,postsOf,rows,swing} from '../public/nest-rows.js';
import {items} from '../public/nest-data.js';

const lot=lotOf(9),near=(a,b,why)=>assert.ok(Math.abs(a-b)<.011,(why||'')+' '+a+' '+b);
const spots=[[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3],[0,.25],[.25,0],[0,0]];

test('Every kind of fence is a metre long and stands in rows',()=>{
 for(const id of rows){assert.equal(items[id].w,1,id);assert.equal(items[id].kind,'f',id)}
 assert.equal(isRow({id:'sofa'}),false);assert.equal(isRow(undefined),false)
});

test('A fence let go near the end of another joins it post to post, in line and at a corner',()=>{
 for(const free of [false,true])for(const id of rows)for(const [x,z] of [[0,0],[1.25,.75],[2,.55]])for(const r of [0,90])for(const [dx,dz] of spots.map(p=>free?p.map(v=>v*.7):p)){
  const h=emptyHome(),a=addItem(h,id,{x,z,r:0}),b=addItem(h,id,{r}),tx=r?x+.5:x+1,tz=r?z+.5:z,marks=[];
  settle(h,b,tx+dx,tz+dz,{free,lot,marks});
  assert.equal(joints(h,b).length,1,[id,free,r,dx,dz].join());assert.equal(joints(h,b)[0].o,a);assert.ok(marks[0].post);
  const p=marks[0].post;assert.ok(postsOf(a).some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.011))
 }
});

test('A fence never lands inside another one, and arrow keys move it by exact steps',()=>{
 const h=emptyHome(),a=addItem(h,'fence',{x:0,z:0}),b=addItem(h,'fence');
 settle(h,b,.05,.02,{lot});assert.ok(Math.hypot(b.x-a.x,b.z-a.z)>.45);
 settle(h,b,.93,.04,{lot,exact:true});near(b.x,.93);near(b.z,.04)
});

test('A turned fence swings around the post it shares',()=>{
 const h=emptyHome();addItem(h,'fence',{x:0,z:0});const b=addItem(h,'fence',{x:1,z:0});
 for(let i=0;i<9;i++){swing(h,b,45,lot);const at=joints(h,b);assert.equal(at.length,1,'turn '+i);near(at[0].x,.5);near(at[0].z,0);assert.notEqual(b.x*10|0,0)}
 hinge(h,b,o=>{o.s=150});near(joints(h,b)[0].x,.5);
 // A fence that stands alone turns about its middle.
 const c=addItem(h,'fence',{x:5,z:5});swing(h,c,45,lot);near(c.x,5);near(c.z,5);assert.equal(c.r,45)
});

test('A row goes on in line, turns at the edge of the land and stops when it is closed',()=>{
 const h=emptyHome();let last=addItem(h,'hedge',{x:0,z:8,c:2,s:100});
 for(let i=0;i<40;i++){const it=addItem(h,'hedge');assert.ok(extend(h,it,last,9),'length '+i);assert.equal(it.c,2);assert.ok(joints(h,it).length>=1);assert.ok(Math.abs(it.x)<=lot.w/2&&Math.abs(it.z)<=lot.d/2);last=it}
 const box=emptyHome(),four=[[0,0,0],[.5,.5,90],[0,1,0],[-.5,.5,90]].map(([x,z,r])=>addItem(box,'fence',{x,z,r})),more=addItem(box,'fence',{x:4,z:4});
 for(const it of four)assert.equal(joints(box,it).length,2);
 assert.equal(extend(box,more,four[0],9),false);near(more.x,4)
});

test('Rows laid before with small gaps are closed once, and nothing else moves',()=>{
 const h=emptyHome(),row=[[0,0,0],[1.25,.1,0],[2.2,-.05,0],[2.6,.7,90],[2.75,1.6,90]].map(([x,z,r])=>addItem(h,'fence',{x,z,r})),far=addItem(h,'fence',{x:8,z:8}),sofa=addItem(h,'sofa',{x:1,z:3}),was=row.map(o=>({x:o.x,z:o.z}));
 assert.ok(mend(h,9)>=3);assert.equal(row.reduce((n,it)=>n+joints(h,it).length,0),8);
 row.forEach((o,i)=>assert.ok(Math.hypot(o.x-was[i].x,o.z-was[i].z)<=.41,'piece '+i));
 assert.deepEqual([far.x,far.z,sofa.x,sofa.z],[8,8,1,3]);assert.equal(mend(h,9),0);
 // Whole yards laid by hand, up to 14 cm off each way, become one row.
 let roll=11;const off=()=>((roll=roll*16807%2147483647)/2147483647-.5)*.28;let open=0;
 for(let n=0;n<40;n++){
  const yard=emptyHome();for(let i=0;i<4;i++){addItem(yard,'yrose',{x:.5+i+off(),z:off(),r:0});if(i<3)for(const x of [0,4])addItem(yard,'yrose',{x:x+off(),z:.5+i+off(),r:90})}
  mend(yard,9);open+=9-yard.items.reduce((k,it)=>k+joints(yard,it).length,0)/2
 }
 assert.ok(open<=2,'open joints '+open);
 // The homes to start with need no help.
 for(const p of packs)assert.equal(mend(decode(p.plan,{level:9}),9),0);
 assert.equal(nestState({start:0}).look.rows,false);assert.equal(nestState({start:0,look:{rows:true}}).look.rows,true)
});

test('Furniture lines up with what stands near, by its middle or its edge',()=>{
 const h=emptyHome(),coffee=addItem(h,'coffee',{x:.07,z:0}),marks=[],b=addItem(h,'coffee');
 settle(h,b,.13,3.02,{lot,marks});near(b.x,coffee.x);assert.ok(marks.some(m=>Math.abs(m.x-coffee.x)<.011&&m.z?.length===2));
 const free=addItem(h,'coffee');settle(h,free,.1,-3,{lot,free:true});near(free.x,coffee.x);
 const away=addItem(h,'coffee');settle(h,away,.6,-3.1,{lot,free:true});near(away.x,.6);
 // Exact steps take no help, and a piece that is carried along is no guide.
 settle(h,b,.13,3.02,{lot,exact:true});near(b.x,.13)
});

test('Pictures on one wall hang level with each other',()=>{
 const h=emptyHome();for(let x=0;x<5;x++)setWall(h,0,x,0,0,{a:0,b:0});const wall=h.floors[0].walls.values().next().value,id=Object.keys(items).find(k=>items[k].kind==='w'&&items[k].h<.8);
 const a=addItem(h,id),b=addItem(h,id);hang(a,{w:wall,side:'b',at:1,y:1.62});for(const [y,free] of [[1.68,false],[1.64,true]]){hang(b,{w:wall,side:'b',at:3,y},free,h.items);near(b.y,a.y,'level');near(b.z,a.z)}
 hang(b,{w:wall,side:'b',at:3,y:2},true,h.items);assert.ok(b.y>a.y+.2)
});
