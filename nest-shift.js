// Moving the whole house over its land: what goes along, how far it can go, and
// what stood in its way. No drawing here.
import {covers,footprint,kindAt,lotOf,cell,edge,roomsOf} from './nest-rules.js?v=d6ecbc5ffe70';
import {ridersOf} from './nest-hands.js?v=d6ecbc5ffe70';

// The house as it stands: its squares on the ground, how far it reaches and the
// pieces that belong to it. What stands in the yard is not one of them.
export function houseOf(home,level){
 const lot=lotOf(level),cells=new Map(),goes=new Set(),rooms=roomsOf(home,0,lot);
 for(const t of home.floors[0].tiles.values())cells.set(cell(t.x,t.z),[t.x,t.z]);
 for(const r of rooms.list)if(r.inside)for(const [x,z] of r.cells)cells.set(cell(x,z),[x,z]);
 const box={x1:Infinity,z1:Infinity,x2:-Infinity,z2:-Infinity},reach=(x1,z1,x2,z2)=>{box.x1=Math.min(box.x1,x1);box.z1=Math.min(box.z1,z1);box.x2=Math.max(box.x2,x2);box.z2=Math.max(box.z2,z2)};
 for(const [x,z] of cells.values())reach(x,z,x+1,z+1);
 for(const q of home.floors){for(const t of q.tiles.values())reach(t.x,t.z,t.x+1,t.z+1);for(const w of q.walls.values())reach(w.x,w.z,w.x+(w.d?0:1),w.z+(w.d?1:0))}
 const inHouse=it=>it.f>0||kindAt(it)==='w'||cells.has(cell(Math.floor(it.x),Math.floor(it.z)));
 // What stands on a piece goes where that piece goes, even over the doorstep.
 const carried=new Set(),bases=[];
 for(const it of home.items){const on=ridersOf(home,it);if(on.length)bases.push([it,on]);for(const o of on)carried.add(o)}
 for(const it of home.items)if(!carried.has(it)&&inHouse(it))goes.add(it);
 for(const [it,on] of bases)if(!carried.has(it)&&goes.has(it))for(const o of on)goes.add(o);
 return {cells:[...cells.values()],goes,box,
  // How many squares are left on every side.
  room:cells.size||box.x2>box.x1?{left:box.x1+lot.w/2,right:lot.w/2-box.x2,back:box.z1+lot.d/2,front:lot.d/2-box.z2}:{left:0,right:0,back:0,front:0}}
}
export const canShift=({room})=>Object.values(room).some(n=>n>0);
export const holdShift=({room},dx,dz)=>({dx:Math.min(room.right,Math.max(-room.left,dx))||0,dz:Math.min(room.front,Math.max(-room.back,dz))||0});
export const farOf=(dx,dz)=>Math.abs(dx)+Math.abs(dz);

// Points spread over the ground a piece takes up.
function pointsOf(it){
 const {w,d,a}=footprint(it,-.08),W=Math.max(.01,w),D=Math.max(.01,d),n=Math.ceil(W/.3),m=Math.ceil(D/.3),c=Math.cos(a),s=Math.sin(a),out=[];
 for(let i=-n;i<=n;i++)for(let j=-m;j<=m;j++){const u=i/n*W,v=j/m*D;out.push([it.x+u*c+v*s,it.z-u*s+v*c])}
 return out
}
// The home with its house `dx`, `dz` squares further, and the pieces of the yard
// that stood in the way. Pieces keep their number, so the picture of them stays.
export function shiftHouse(home,house,dx,dz){
 const old=new Set(house.cells.map(([x,z])=>cell(x,z))),by=dx*100+dz,walls=[...home.floors[0].walls.values()],away=new Set();
 // Whether a wall of the house, `x` and `z` squares further, runs through a piece.
 const crossed=(it,x,z)=>{const p=footprint(it);return walls.some(w=>Math.abs(w.x+x+.5-it.x)<p.half+1&&Math.abs(w.z+z+.5-it.z)<p.deep+1&&[.1,.5,.9].some(k=>covers(it,w.x+x+(w.d?0:k),w.z+z+(w.d?k:0),-.06)))};
 for(const it of home.items){
  if(house.goes.has(it)||away.has(it))continue;
  const points=pointsOf(it).map(([x,z])=>cell(Math.floor(x),Math.floor(z))),inside=by=>points.some(p=>old.has(p-by));
  // A bush that leaned into the house before may do so again, unless its middle is indoors.
  const hit=old.has(cell(Math.floor(it.x),Math.floor(it.z))-by)||inside(by)&&!inside(0)||crossed(it,dx,dz)&&!crossed(it,0,0);
  if(!hit)continue;
  away.add(it);for(const o of ridersOf(home,it))if(!house.goes.has(o))away.add(o)
 }
 const next={...home,stored:[...home.stored],roof:[...home.roof],
  floors:home.floors.map(q=>({
   walls:new Map([...q.walls.values()].map(w=>[edge(w.x+dx,w.z+dz,w.d),{...w,x:w.x+dx,z:w.z+dz}])),
   tiles:new Map([...q.tiles.values()].map(t=>[cell(t.x+dx,t.z+dz),{...t,x:t.x+dx,z:t.z+dz}]))})),
  items:home.items.filter(it=>!away.has(it)).map(it=>house.goes.has(it)?{...it,x:it.x+dx,z:it.z+dz}:{...it})};
 return {home:next,away:[...away]}
}
// What the owner chose to leave as it is keeps its name at the new place. The old
// names stay, too, for whoever takes the move back.
export function shiftFine(fine,dx,dz){
 const by=dx*100+dz;
 return [...new Set([...fine,...fine.map(id=>{const [kind,f,at]=id.split(':');return at===undefined?id:kind+':'+f+':'+(Number(at)+by*(kind==='gap'?2:1))})])].slice(-60)
}
