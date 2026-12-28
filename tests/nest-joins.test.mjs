import test from 'node:test';
import assert from 'node:assert/strict';
import {packs,nestState,decode,encode,emptyHome,addItem,roomsOf,lotOf,setWall,setTile,edge,cell,isDoor,roofCells,holesOf,stairStep} from '../public/nest-rules.js';
import {jobs,items,isStair} from '../public/nest-data.js';
import {walkways} from '../public/nest-walk.js';
import {offerOf,useOf} from '../public/nest-use.js';
import {jobRoom,levelOf} from '../public/nest-orders.js';
import {layRoom,layWall,wallRun,wipe,openWall,sweep,trouble,upstairsFalls,stairFloor,openSpot,settle} from '../public/nest-hands.js';
import {floorBeside,flaws,freeWay,meetRoom,meetWall,openUp,pushWall,repair,stretch} from '../public/nest-joins.js';

const level=6,lot=lotOf(level),rooms=(home,f=0)=>roomsOf(home,f,lot),insides=(home,f=0)=>rooms(home,f).list.filter(r=>r.inside);
const box=(x1,z1,x2,z2)=>({x1,z1,x2,z2}),wall=(home,x,z,d,f=0)=>home.floors[f].walls.get(edge(x,z,d)),tile=(home,x,z,f=0)=>home.floors[f].tiles.get(cell(x,z))?.id;
const corners=({x1,z1,x2,z2})=>[x1,z1,x2,z2];
const one=(o={})=>{const home=emptyHome();layRoom(home,0,box(-3,-3,1,1),{tile:4,paper:2,face:7,...o});return home};
// Every square is either in a closed room with a floor or out in the open without one.
const tidy=home=>{const r=rooms(home);for(const q of r.list)for(const [x,z] of q.cells)assert.equal(home.floors[0].tiles.has(cell(x,z)),q.inside,x+','+z)};

test('A new room meets the wall of the one beside it',()=>{
 const home=one(),meet=a=>meetRoom(home,0,a,rooms(home));
 // One square short, one square too far, and just right all end at the same wall.
 for(const x of [1,2])assert.deepEqual(corners(meet(box(x,-3,6,0))),[1,-3,6,0],'from '+x);
 assert.deepEqual(corners(meet(box(0,-3,6,0))),[1,-3,6,0]);assert.equal(meet(box(2,-3,6,0)).shared.length,3);
 assert.deepEqual(corners(meet(box(-6,2,-1,5))),[-6,1,-1,5]);
 // Two squares away is far enough to be meant, and so is a corner that only passes by.
 assert.deepEqual(corners(meet(box(3,-3,6,0))),[3,-3,6,0]);assert.deepEqual(corners(meet(box(2,2,6,5))),[2,2,6,5]);
 // A part of the room itself leaves no strip that nobody can use.
 assert.deepEqual(corners(meet(box(-2,-3,1,0))),[-3,-3,1,1]);
 const next=meet(box(2,-3,6,0));layRoom(home,0,next,{tile:4});assert.equal(insides(home).length,2);tidy(home)
});

test('A wall goes on to the next corner and tells which end is loose',()=>{
 const home=one(),to=meetWall(home,0,{x:6,z:1},{x:2,z:1});assert.deepEqual([to.b,to.ends.map(e=>e.met)],[{x:1,z:1},[false,true]]);
 const from=meetWall(home,0,{x:2,z:1},{x:6,z:1});assert.deepEqual(from.a,{x:1,z:1});
 assert.deepEqual(meetWall(home,0,{x:6,z:1},{x:3,z:1}).ends.map(e=>e.met),[false,false]);
 assert.deepEqual(meetWall(home,0,{x:2,z:2},{x:2,z:2}).ends,[]);
 assert.deepEqual(meetWall(home,0,{x:3,z:1},{x:2,z:1}).b,{x:2,z:1},'a single square stays where it was drawn')
});

test('A floor goes on with the pattern beside it',()=>{
 const home=one();assert.equal(floorBeside(home,0,box(1,-3,4,0)),4);assert.equal(floorBeside(home,0,box(5,3,7,5)),undefined);
 setTile(home,0,5,3,9);assert.equal(floorBeside(home,0,box(5,3,7,5),{x:5,z:3}),9)
});

test('A pulled wall takes its room, its windows and its pictures along',()=>{
 const home=one();wall(home,1,-2,1).o=7;const art=addItem(home,'paint1');openWall(home,art,0,-1,w=>w.d===1&&w.x===1);assert.equal(trouble(home,art,level),'');
 const at=art.x,r=rooms(home),q=stretch(home,0,wall(home,1,-1,1),r);assert.equal(q.walls.length,4);
 assert.equal(pushWall(home,q,1,3,r),0);assert.equal(insides(home).length,1);assert.equal(insides(home)[0].cells.length,28);tidy(home);
 assert.equal(wall(home,4,-2,1).o,7);assert.equal(wall(home,1,-2,1),undefined);assert.equal(tile(home,3,0),4);
 for(const w of home.floors[0].walls.values())assert.deepEqual([w.a,w.b].sort(),[2,7]);
 assert.ok(Math.abs(art.x-at-3)<1e-9);assert.deepEqual(sweep(home,level),[])
});

test('A wall pulled inwards makes the room smaller and puts away what would be cut',()=>{
 const home=one(),bed=addItem(home,'bed1',{x:.2,z:-1.5}),chair=addItem(home,'chair',{x:-2,z:-2}),r=rooms(home),q=stretch(home,0,wall(home,1,-1,1),r);
 assert.equal(freeWay(home,level,q,-1).most,2);assert.equal(pushWall(home,q,-1,2,r),1);
 assert.equal(insides(home)[0].cells.length,8);tidy(home);assert.ok(!home.items.includes(bed)&&home.items.includes(chair));assert.equal(home.floors[0].walls.size,12)
});

test('A pulled wall stops at the next room and shares its wall',()=>{
 const home=one();layRoom(home,0,box(4,-3,7,1),{tile:5,paper:3,face:7});wall(home,4,0,1).o=1;
 const r=rooms(home),q=stretch(home,0,wall(home,1,0,1),r),free=freeWay(home,level,q,1);assert.deepEqual([free.most,free.met],[3,true]);
 pushWall(home,q,1,3,r);assert.equal(insides(home).length,2);tidy(home);assert.deepEqual([wall(home,4,0,1).a,wall(home,4,0,1).b,wall(home,4,0,1).o],[2,3,1]);
 // Between two rooms it moves from one to the other, never closer than two squares.
 const s=rooms(home),p=stretch(home,0,wall(home,4,0,1),s);assert.equal(freeWay(home,level,p,1).most,1);pushWall(home,p,1,1,s);
 assert.deepEqual(insides(home).map(q=>q.cells.length).sort((a,b)=>a-b),[8,32]);tidy(home);assert.equal(tile(home,4,0),4);
 // A touch opens both into one.
 const u=rooms(home);assert.ok(openUp(home,stretch(home,0,wall(home,5,0,1),u)));assert.equal(insides(home).length,1);
 assert.equal(openUp(home,stretch(home,0,wall(home,-3,0,1),rooms(home))),false)
});

test('Only a part of a longer wall may meet a room, and a corner opens into its own room',()=>{
 const home=one();layRoom(home,0,box(1,-3,4,-1),{tile:4,paper:2,face:7});openUp(home,stretch(home,0,wall(home,1,-2,1),rooms(home)));
 // An L: the short outer wall moves until the room is a full rectangle.
 let r=rooms(home),q=stretch(home,0,wall(home,1,0,1),r);assert.equal(q.walls.length,2);pushWall(home,q,1,3,r);
 assert.equal(insides(home).length,1);assert.equal(insides(home)[0].cells.length,28);tidy(home);assert.equal(home.floors[0].walls.size,22);
 // The land, the floor below and the stairs hold a wall back.
 r=rooms(home);q=stretch(home,0,wall(home,4,0,1),r);assert.equal(freeWay(home,level,q,1).most,lot.w/2-4);
 layRoom(home,1,box(-3,-3,4,1));r=rooms(home,1);assert.equal(freeWay(home,level,stretch(home,1,wall(home,4,0,1,1),r),1).most,1);
 addItem(home,'stairs',{x:2.5,z:-1.5});assert.equal(freeWay(home,level,q,-1).most,1);
 // A wall with the same place on both sides belongs to no room.
 layWall(home,0,wallRun({x:-1,z:-3},{x:-1,z:-1}));assert.equal(stretch(home,0,wall(home,-1,-3,1),rooms(home)),null)
});

test('Whatever is pulled, every room stays closed and floored',()=>{
 let n=7;const dice=k=>(n=n*16807%2147483647)%k;
 for(let turn=0;turn<60;turn++){
  const home=one();for(let i=0;i<3;i++){const x=dice(12)-8,z=dice(9)-6,met=meetRoom(home,0,box(x,z,x+2+dice(4),z+2+dice(4)),rooms(home));layRoom(home,0,met,{tile:i})}
  for(const r of insides(home))for(const [x,z] of r.cells)if(!home.floors[0].tiles.has(cell(x,z)))setTile(home,0,x,z,0);
  tidy(home);
  for(let i=0;i<8;i++){
   const r=rooms(home),list=[...home.floors[0].walls.values()],q=stretch(home,0,list[dice(list.length)],r),way=dice(2)?1:-1,most=q?freeWay(home,level,q,way).most:0,count=insides(home).length;if(!most)continue;
   pushWall(home,q,way,1+dice(most),r);tidy(home);assert.ok(insides(home).length>=count,'no room is lost');
   for(const w of home.floors[0].walls.values()){const at=rooms(home),a=w.d?at.at(w.x-.5,w.z+.5):at.at(w.x+.5,w.z-.5),b=at.at(w.x+.5,w.z+.5);assert.ok(a?.inside||b?.inside,'no wall is left behind in the garden')}
  }
 }
});

const kinds=(home,fine)=>flaws(home,level,fine).map(q=>q.kind);
test('Homes that come with the game have nothing left to finish',()=>{
 // Some guests leave the stairs to the builder.
 for(const p of packs)assert.deepEqual(flaws(decode(p.plan,{level:1}),1),[],p.name);
 for(const job of jobs){const l=levelOf(job);assert.deepEqual(flaws(jobRoom(job),l).filter(q=>q.kind!=='stairs').map(q=>q.id),[],job.name)}
});

test('What is missing is found, and one tap puts it right',()=>{
 const home=one();assert.deepEqual(kinds(home),['door']);
 // A door goes where nothing stands in front of it.
 for(const x of [-2.5,-.5])addItem(home,'wardrobe',{x,z:-2.6});
 const [q]=flaws(home,level);assert.ok(repair(home,level,q));assert.ok(isDoor(wall(home,q.wall.x,q.wall.z,q.wall.d)));assert.deepEqual(kinds(home),[]);
 // The room beside it is entered from the house, not from the garden.
 layRoom(home,0,box(1,-3,4,0),{face:7});const [door]=flaws(home,level);assert.deepEqual([door.kind,door.wall.x,door.wall.d],['door',1,1]);repair(home,level,door);assert.deepEqual(kinds(home),[]);
 // A gap in the outer wall, in the middle and at a corner.
 for(const k of [edge(-1,-3,0),edge(-3,-3,1),edge(3,-3,0)]){const was={...home.floors[0].walls.get(k)};home.floors[0].walls.delete(k);const list=flaws(home,level);assert.equal(list[0]?.kind,'gap');assert.equal(list[0].run.length,1);repair(home,level,list[0]);assert.deepEqual({...home.floors[0].walls.get(k)},{...was,o:0});assert.deepEqual(kinds(home),[])}
 // Squares without a floor take the pattern of their room.
 home.floors[0].tiles.delete(cell(-1,-1));home.floors[0].tiles.delete(cell(-2,0));const [floor]=flaws(home,level);assert.deepEqual([floor.kind,floor.cells.length],['floor',2]);repair(home,level,floor);assert.equal(tile(home,-1,-1),4);assert.deepEqual(kinds(home),[])
});

test('An opening inside the house and a long gap are left alone, and the player may say no',()=>{
 const home=one();wall(home,-1,1,0).o=4;layRoom(home,0,box(1,-3,4,1),{tile:4});home.floors[0].walls.delete(edge(1,-1,1));assert.deepEqual(kinds(home),[]);
 const open=emptyHome();layRoom(open,0,box(-3,-3,3,1));wipe(open,0,box(-3,0,3,1),{tiles:false});assert.deepEqual(kinds(open),[]);
 const shut=one(),[q]=flaws(shut,level);assert.deepEqual(kinds(shut,[q.id]),[]);
 // The choice is kept with the home, and nothing else gets in.
 const state=nestState({start:0,look:{fine:[q.id,q.id,'<b>',7,'gap:0:12345','stairs:1']}});assert.deepEqual(state.look.fine,[q.id,'gap:0:12345','stairs:1']);assert.deepEqual(nestState({start:0}).look.fine,[])
});

test('All stair styles join three floors in both directions after saving, with the old wooden flight below',()=>{
 const ids=Object.keys(items).filter(isStair);
 assert.deepEqual(ids,['stairs','stairbamboo','stairbloom','stairroyal','stairnight']);
 for(const id of ids)for(const r of [0,90,180,270]){
  const home=emptyHome();for(const f of [0,1,2])layRoom(home,f,box(-4,-4,4,4));
  wall(home,0,4,0).o=1;
  addItem(home,'stairs',{x:-1.5,z:.5});
  const it=addItem(home,id,{f:1,r});settle(home,it,1.32,.27);
  assert.equal(trouble(home,it,level),'');assert.equal(useOf(id),'stairs');
  assert.equal(offerOf(it,1).say,'Lên tầng 3');assert.equal(offerOf(it,2).say,'Xuống tầng 2');
  const back=decode(encode(home),{level});
  assert.deepEqual(flaws(back,level),[]);
  assert.equal(holesOf(back,2).size,3);assert.equal(holesOf(back,1).size,3);
  const w=walkways(back,level),a={x:.5,z:5,f:0},b={x:3,z:3,f:2};
  for(const path of [w.path(a,b),w.path(b,a)])assert.ok(path?.arrived&&path.points.some(p=>p.f===1),id+' '+r)
 }
});

test('The suggested flight leaves the lower stairwell free and the player can reach T3',()=>{
 const home=emptyHome();for(const f of [0,1,2])layRoom(home,f,box(-3,-3,3,3));
 const first=addItem(home,'stairroyal',{x:.5,z:.5}),next=addItem(home,'stairnight',{x:.5,z:1.5,f:1});
 assert.match(trouble(home,next,level),/lệch/);
 openSpot(home,next,.5,.5,level);
 assert.equal(trouble(home,next,level),'');
 const a={x:2,z:2,f:0},b={x:-2,z:-2,f:2};
 assert.ok(walkways(home,level).path(a,b)?.arrived);
 const [dx,dz]=stairStep(first);
 addItem(home,'bed1',{f:1,x:first.x-2*dx,z:first.z-2*dz});
 assert.ok(!walkways(home,level).path(a,b)?.arrived);
 assert.match(stairFloor(2,0),/cấp 3/);assert.match(stairFloor(3,1),/cấp 4 để làm sân thượng/);
 for(const [lv,f] of [[4,1],[6,1],[6,2],[9,3]])assert.equal(stairFloor(lv,f),'');assert.match(stairFloor(6,3),/cấp 9 để xây|cấp 9 để làm/);assert.match(stairFloor(9,4),/ở T4/)
});

test('Upstairs wants stairs first and then a way into every room',()=>{
 const home=one();wall(home,-1,1,0).o=1;layRoom(home,1,box(-3,-3,1,1),{tile:4});assert.deepEqual(kinds(home),['stairs']);assert.equal(repair(home,level,flaws(home,level)[0]),false);
 addItem(home,'stairs',{x:-.5,z:-1.5});assert.deepEqual(kinds(home),[]);
 layRoom(home,1,box(-3,-3,-1,1),{tile:4});assert.deepEqual(kinds(home),['door']);const [q]=flaws(home,level);assert.deepEqual([q.f,q.wall.x,q.wall.d],[1,-1,1]);repair(home,level,q);assert.deepEqual(kinds(home),[]);
 assert.equal(upstairsFalls(home,level),false);assert.deepEqual(kinds(decode(encode(home),{level})),[])
});

test('A lower roof goes away where a floor is built on top, open stairwells included',()=>{
 const home=one();layRoom(home,0,box(1,-3,4,1),{tile:4});const roof=f=>roofCells(home,f,[0,1,2].map(g=>rooms(home,g))).map(c=>c.join()).sort();
 assert.equal(roof(0).length,28);
 // The upper room covers its half, even where its floor has a hole. The roof on top closes over that hole.
 layRoom(home,1,box(-3,-3,1,1));for(const z of [-2,-1,0])home.floors[1].tiles.delete(cell(-3,z));
 assert.equal(roof(0).length,12);assert.ok(roof(0).every(c=>Number(c.split(',')[0])>=1));assert.equal(roof(1).length,16);
 // Stairs that come up beside the walls stay open, too.
 addItem(home,'stairs',{x:2.5,z:-1.5});assert.equal(roof(0).length,9)
});
