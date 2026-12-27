// Building without gaps: a new room meets the one beside it, a wall runs on to the
// next corner, a floor goes on with the pattern at its side, a wall moves with its
// room, and `flaws` finds what is still missing. No drawing here.
import {items} from './nest-data.js?v=f62c9181386c';
import {carried,cell,covers,edge,footprint,holesOf,inLot,isDoor,lotOf,roomsOf,setTile,setWall,storePieces} from './nest-rules.js?v=f62c9181386c';
import {ridersOf} from './nest-hands.js?v=f62c9181386c';

const range=(a,b)=>Array.from({length:Math.max(0,b-a)},(_,i)=>a+i);
// The room a square belongs to. Nothing means the open air.
const roomAt=(rooms,x,z)=>{const r=rooms.where.get(cell(x,z));return r?.inside?r:null};
// The squares on both sides of a wall: a towards the smaller coordinate, b behind it.
const sides=w=>[w.d?[w.x-1,w.z]:[w.x,w.z-1],[w.x,w.z]];
const often=list=>{const n=new Map();for(const v of list)n.set(v,(n.get(v)||0)+1);return [...n].sort((a,b)=>b[1]-a[1])[0]?.[0]};

// ---- Drawing that meets what stands there ------------------------------------
// The edges of a rectangle: [side, the way out, its walls].
const outline=({x1,z1,x2,z2})=>[['x1',-1,range(z1,z2).map(z=>[x1,z,1])],['x2',1,range(z1,z2).map(z=>[x2,z,1])],['z1',-1,range(x1,x2).map(x=>[x,z1,0])],['z2',1,range(x1,x2).map(x=>[x,z2,0])]];
// A rectangle one square short of a room, or one square into it, ends at the wall
// of that room. So does a part of a room that would leave a strip one square wide. `shared` lists the walls that both rooms use then.
export function meetRoom(home,f,area,rooms){
 const at=home.floors[f].walls,box={...area};
 for(const [side,out] of outline(area)){
  const run=outline(box).find(q=>q[0]===side)[2],across=side[0]==='x',size=across?box.x2-box.x1:box.z2-box.z1;
  if(run.some(e=>at.has(edge(...e))))continue;
  const inner=([x,z])=>across?[out<0?x:x-1,z]:[x,out<0?z:z-1],outer=([x,z])=>across?[out<0?x-1:x,z]:[x,out<0?z-1:z];
  const move=([x,z,d],n)=>across?[x+n,z,d]:[x,z+n,d],room=c=>roomAt(rooms,...c);
  // A gap of one square: the strip lies in the open and a room begins behind it.
  if(run.some(e=>{const far=move(e,out);return at.has(edge(...far))&&!room(outer(e))&&room(outer(far))})&&run.every(e=>!room(outer(e)))||run.every(e=>at.has(edge(...move(e,out)))&&room(outer(e))&&room(outer(e))===room(inner(e))))box[side]+=out;
  // One square too far: the whole edge lies in a room whose wall is one step back.
  else if(size>2&&run.every(e=>{const back=move(e,-out);return room(inner(e))&&at.has(edge(...back))&&room(inner(e))!==room(inner(back))}))box[side]-=out
 }
 return {...box,shared:outline(box).flatMap(q=>q[2]).filter(e=>at.has(edge(...e)))}
}
// How many walls touch a corner of the grid.
export const wallsAt=(home,f,x,z)=>[[x,z,0],[x-1,z,0],[x,z,1],[x,z-1,1]].filter(e=>home.floors[f].walls.has(edge(...e))).length;
// A wall that stops one square before another one goes on to it. `ends` says for
// each end where it is and whether it meets something.
export function meetWall(home,f,a,b){
 const flat=Math.abs(b.x-a.x)>=Math.abs(b.z-a.z),k=flat?'x':'z',from={...a},to={...a,[k]:b[k]},way=Math.sign(to[k]-from[k]);
 const reach=(p,by)=>{const next={...p,[k]:p[k]+by};if(!wallsAt(home,f,p.x,p.z)&&wallsAt(home,f,next.x,next.z))p[k]+=by};
 if(Math.abs(to[k]-from[k])>1){reach(to,way);reach(from,-way)}
 return {a:from,b:to,ends:way?[from,to].map(p=>({...p,met:wallsAt(home,f,p.x,p.z)>0})):[]}
}
// The floor that new squares go on with: the one under the finger, or the one that
// lies along most of the edge. Nothing when no floor is near.
export function floorBeside(home,f,area,start){
 const at=home.floors[f],under=start&&at.tiles.get(cell(start.x,start.z));if(under)return under.id;
 const near=outline(area).flatMap(([side,out,run])=>run.map(([x,z])=>at.tiles.get(side[0]==='x'?cell(out<0?x-1:x,z):cell(x,out<0?z-1:z))?.id)).filter(id=>id!==undefined);
 return often(near)
}

// ---- A wall that moves ---------------------------------------------------------
// The straight stretch of wall between the same two rooms, or between a room and
// the open air. Nothing when both sides are one and the same place.
export function stretch(home,f,w,rooms){
 const at=home.floors[f].walls,pair=q=>sides(q).map(c=>roomAt(rooms,...c)),[a,b]=pair(w);if(a===b)return null;
 const walls=[w],k=w.d?'z':'x';
 for(const way of [-1,1])for(let n=way;;n+=way){
  const next=at.get(w.d?edge(w.x,w.z+n,1):edge(w.x+n,w.z,0)),p=next&&pair(next);
  if(!next||p[0]!==a||p[1]!==b)break;
  walls.push(next)
 }
 return {f,d:w.d,line:w.d?w.x:w.z,walls:walls.sort((p,q)=>p[k]-q[k]),a,b}
}
const least=2;
// The square `n` steps away from a wall of the stretch on one side (`way` 1 is b).
const ahead=(q,w,way,n)=>{const v=q.line+(way>0?n:-1-n);return q.d?[v,w.z]:[w.x,v]};
const lineAt=(q,w,v)=>q.d?[v,w.z,1]:[w.x,v,0];
// How far a stretch can move, whether it meets another room there, and what stops it.
export function freeWay(home,level,q,way){
 const at=home.floors[q.f],lot=lotOf(level),front=way>0?q.b:q.a,behind=way>0?q.a:q.b,stairs=home.items.filter(it=>it.id==='stairs'&&it.f===q.f);
 for(let n=0;;n++){
  if(n&&q.walls.some(w=>at.walls.has(edge(...lineAt(q,w,q.line+way*n)))))return front?{most:Math.max(0,n-least),why:'Phòng bên cần rộng ít nhất '+least+' ô.'}:{most:n,met:true,why:'Đã chạm tường bên kia.'};
  const cells=q.walls.map(w=>ahead(q,w,way,n));
  if(cells.some(c=>!inLot(lot,...c)))return {most:n,why:'Đã tới mép đất.'};
  if(behind&&cells.some(([x,z])=>!carried(home,q.f,x,z)))return {most:n,why:'Tầng trên chỉ được nhô ra 1 ô so với tầng dưới.'};
  if(cells.some(([x,z])=>stairs.some(it=>covers(it,x+.5,z+.5,.3))))return {most:n,why:'Cầu thang đang chắn chỗ này.'}
 }
}
// Moves the stretch `n` squares. The squares it passes join the room behind it, with
// the floor and the paper of that room. What hangs on the wall goes along. Returns
// how many pieces had to go to the store room.
export function pushWall(home,q,way,n,rooms){
 const at=home.floors[q.f],back=way>0?'a':'b',ahead1=way>0?'b':'a',front=way>0?q.b:q.a,behind=way>0?q.a:q.b,to=q.line+way*n,k=q.d?'x':'z',along=q.d?'z':'x',{walls}=q;
 const [first,last]=[walls[0],walls.at(-1)];
 const hung=home.items.filter(it=>it.f===q.f&&items[it.id].kind==='w'&&Math.round(it.r/90)%2===q.d&&Math.abs(it[k]-q.line)<.3&&it[along]>=first[along]&&it[along]<=last[along]+1);
 // Furniture of a room that shrinks would end up in the wall or behind it.
 const lost=new Set();
 if(front)for(const it of home.items){
  if(it.f!==q.f||hung.includes(it)||items[it.id].kind==='w'||lost.has(it))continue;
  const p=footprint(it,-.04),half=q.d?p.half:p.deep,wide=q.d?p.deep:p.half,near=way>0?it[k]-half<to&&it[k]>q.line:it[k]+half>to&&it[k]<q.line;
  if(near&&it[along]+wide>first[along]&&it[along]-wide<last[along]+1)for(const o of [it,...ridersOf(home,it)])lost.add(o)
 }
 const old=walls.map(w=>({...w}));for(const w of walls)at.walls.delete(edge(w.x,w.z,w.d));
 for(const w of old){
  const floor=at.tiles.get(cell(...ahead(q,w,-way,0)));
  for(const i of range(0,n)){const c=ahead(q,w,way,i);if(floor)setTile(home,q.f,...c,floor.id);else at.tiles.delete(cell(...c))}
  const [x,z,d]=lineAt(q,w,to),met=at.walls.get(edge(x,z,d));
  if(met){met[back]=w[back];if(!met.o&&isDoor(w))met.o=w.o}else setWall(home,q.f,x,z,d,{a:w.a,b:w.b,o:w.o})
 }
 // Both ends are closed against what lies beside them, and opened to the room itself.
 for(const [w,end] of [[old[0],-1],[old.at(-1),1]])for(const i of range(0,n)){
  const c=ahead(q,w,way,i),by=q.d?[c[0],c[1]+end]:[c[0]+end,c[1]],side=q.d?[c[0],end<0?c[1]:c[1]+1,0]:[end<0?c[0]:c[0]+1,c[1],1],key=edge(...side),inner=end<0?'b':'a',other=end<0?'a':'b';
  if(roomAt(rooms,...by)===behind){at.walls.delete(key);continue}
  const wall=at.walls.get(key);if(wall)wall[inner]=w[back];else setWall(home,q.f,...side,{[inner]:w[back],[other]:w[ahead1]})
 }
 for(const it of hung)it[k]+=way*n;
 if(lost.size)storePieces(home,[...lost]);
 return lost.size
}
// Two rooms become one: the stretch between them goes.
export function openUp(home,q){
 if(!q?.a||!q.b)return false;
 for(const w of q.walls)home.floors[q.f].walls.delete(edge(w.x,w.z,w.d));
 return true
}

// ---- What is still missing -----------------------------------------------------
const four=[[1,0],[0,1],[-1,0],[0,-1]],longest=3;
// The walls from one corner to the next one straight on, when nothing stands between.
function gapFrom(home,f,x,z,[dx,dz]){
 const run=[];
 for(let n=0;n<longest;n++){
  const e=dx?[Math.min(x,x+dx),z,0]:[x,Math.min(z,z+dz),1];if(home.floors[f].walls.has(edge(...e)))return null;
  run.push(e);x+=dx;z+=dz;if(wallsAt(home,f,x,z))return run
 }
 return null
}
const indoors=rooms=>rooms.list.reduce((n,r)=>n+(r.inside?r.cells.length:0),0);
// Gaps that keep a room from closing. An opening between two rooms is not one.
function gaps(home,f,lot,rooms){
 const at=home.floors[f].walls,out=[],seen=new Set(),was=indoors(rooms);let tries=0;
 for(const w of [...at.values()])for(const [x,z] of [[w.x,w.z],w.d?[w.x,w.z+1]:[w.x+1,w.z]]){
  if(wallsAt(home,f,x,z)!==1||seen.has(x+','+z))continue;seen.add(x+','+z);
  let best=null;
  for(const way of four){
   const run=gapFrom(home,f,x,z,way);if(!run||best&&run.length>=best.run.length||tries++>40)continue;
   for(const [a,b,d] of run)at.set(edge(a,b,d),{x:a,z:b,d,a:0,b:0,o:0});
   if(indoors(roomsOf(home,f,lot))>was)best={run};
   for(const e of run)at.delete(edge(...e))
  }
  // The same gap is found from both of its ends.
  if(best&&!out.some(q=>q.run.some(e=>best.run.some(g=>edge(...e)===edge(...g)))))out.push({kind:'gap',f,run:best.run,id:'gap:'+f+':'+Math.min(...best.run.map(e=>edge(...e)))})
 }
 return out
}
// The best wall for a door: into a room one can walk to before the open air, in the
// middle of the wall, not behind the furniture and never where a window is.
function doorFor(home,f,group,reached,rooms,open){
 let best=null;
 for(const room of group)for(const w of home.floors[f].walls.values()){
  const [a,b]=sides(w).map(c=>roomAt(rooms,...c));if(a!==room&&b!==room||w.o)continue;
  const other=a===room?b:a;if(other?!reached.has(other):!open)continue;
  const x=w.d?w.x:w.x+.5,z=w.d?w.z+.5:w.z,blocked=home.items.filter(it=>it.f===f&&!['r','c'].includes(items[it.id].kind)&&it.y<2&&[.45,-.45].some(n=>covers(it,x+(w.d?n:0),z+(w.d?0:n),.3))||it.f===f&&items[it.id].kind==='w'&&Math.hypot(it.x-x,it.z-z)<.7).length;
  const run=stretch(home,f,w,rooms).walls,i=run.indexOf(w),mid=Math.abs(i-(run.length-1)/2),score=blocked*20+(other?0:6)+mid+(i===0||i===run.length-1?2:0);
  if(!best||score<best.score)best={w,score}
 }
 return best?.w
}
// Everything that looks unfinished, floor by floor: walls with a gap, squares without
// a floor, rooms without a way in, and an upper floor without stairs. `fine` lists
// what the player wants to stay as it is.
export function flaws(home,level,fine=[]){
 const lot=lotOf(level),out=[];
 for(const [f,at] of home.floors.slice(0,lot.floors).entries()){
  if(!at.walls.size&&!at.tiles.size)continue;
  const rooms=roomsOf(home,f,lot),holes=holesOf(home,f),real=rooms.list.filter(r=>r.inside&&r.cells.length>1);
  out.push(...gaps(home,f,lot,rooms));
  for(const r of real){
   const bare=r.cells.filter(([x,z])=>!at.tiles.has(cell(x,z))&&!holes.has(cell(x,z))&&carried(home,f,x,z));
   if(bare.length)out.push({kind:'floor',f,cells:bare,room:r.cells,id:'floor:'+f+':'+cell(...r.cells[0])})
  }
  const stairs=!f||home.items.some(it=>it.id==='stairs'&&it.f===f-1);
  if(!stairs&&at.tiles.size){out.push({kind:'stairs',f,cells:[...at.tiles.values()].map(t=>[t.x,t.z]),id:'stairs:'+f});continue}
  // Walk through every door, from the garden or from the head of the stairs.
  const doors=[...at.walls.values()].filter(isDoor).map(w=>sides(w).map(c=>roomAt(rooms,...c))),from=f?[...holes].map(k=>rooms.where.get(k)).filter(r=>r?.inside):[null],reached=new Set(from);
  if(!reached.size)reached.add(null);
  for(let more=true;more;){more=false;for(const [a,b] of doors)if(reached.has(a)!==reached.has(b)){reached.add(a);reached.add(b);more=true}}
  const left=new Set(real.filter(r=>!reached.has(r)));
  while(left.size){
   const group=new Set([[...left][0]]);
   for(let more=true;more;){more=false;for(const [a,b] of doors)if(a&&b&&group.has(a)!==group.has(b)){group.add(a);group.add(b);more=true}}
   for(const r of group)left.delete(r);
   const w=doorFor(home,f,group,reached,rooms,reached.has(null));
   if(w)out.push({kind:'door',f,wall:w,cells:[...group].flatMap(r=>r.cells),id:'door:'+f+':'+Math.min(...[...group].flatMap(r=>r.cells.map(c=>cell(...c))))})
  }
 }
 return out.filter(q=>!fine.includes(q.id))
}
// Puts right what `flaws` found. Stairs are bought, so they are left to the player.
export function repair(home,level,q,{door=1,tile=0}={}){
 const at=home.floors[q.f],lot=lotOf(level);
 if(q.kind==='gap'){
  for(const [x,z,d] of q.run)setWall(home,q.f,x,z,d);
  // New walls wear the paper of the room they look into, and outside that of the wall they go on from.
  const rooms=roomsOf(home,q.f,lot),lines=new Set(q.run.map(e=>edge(...e))),face=c=>{
   const room=roomAt(rooms,...c),list=[];
   for(const w of at.walls.values())if(!lines.has(edge(w.x,w.z,w.d)))for(const [i,s] of sides(w).entries())if(roomAt(rooms,...s)===room)list.push(w['ab'[i]]);
   return often(list)??0
  };
  for(const e of q.run){const w=at.walls.get(edge(...e)),[a,b]=sides(w);w.a=face(a);w.b=face(b)}
  return true
 }
 if(q.kind==='floor'){
  const id=often(q.room.map(([x,z])=>at.tiles.get(cell(x,z))?.id).filter(v=>v!==undefined))??tile;
  for(const [x,z] of q.cells)setTile(home,q.f,x,z,id);return true
 }
 if(q.kind==='door'){at.walls.get(edge(q.wall.x,q.wall.z,q.wall.d)).o=door;return true}
 return false
}
