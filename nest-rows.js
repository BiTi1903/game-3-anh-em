import {frontAt} from './nest-fronts.js?v=807f7f670ecd';
import {items} from './nest-data.js?v=807f7f670ecd';
import {footprint,inLot,kindAt,lotOf,roomsOf} from './nest-rules.js?v=807f7f670ecd';
// Fences and hedges stand in rows. Each piece ends in a post, and two pieces meet
// where a post of one stands on a post of the other: in line, at a corner or at
// any other angle. No drawing here.
export const rows=new Set(['fence','fencestone','hedge','yrose','yfence','yglow']);
export const isRow=it=>rows.has(it?.id);
const close=.03,rad=Math.PI/180,cents=v=>Math.round(v*100)/100;
const half=it=>items[it.id].w*it.s/200;
// Where its two posts stand. `e` is -1 or 1.
const postOf=(it,e)=>{const a=it.r*rad,h=half(it)*e;return {e,x:it.x+h*Math.cos(a),z:it.z-h*Math.sin(a)}};
export const postsOf=it=>[postOf(it,-1),postOf(it,1)];
const apart=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const others=(home,it)=>home.items.filter(o=>o!==it&&o.f===it.f&&isRow(o));
// Which other pieces share a post with this one, and at which of its ends.
export function joints(home,it){
 const mine=postsOf(it),out=[];
 for(const o of others(home,it))for(const q of postsOf(o))for(const p of mine)if(apart(p,q)<close&&Math.abs(o.y-it.y)<.05)out.push({e:p.e,x:q.x,z:q.z,o});
 return out
}
// Put one end of a piece on a spot. The rest of it follows its angle.
function pin(it,e,{x,z}){const a=it.r*rad,h=half(it)*e;it.x=cents(x-h*Math.cos(a));it.z=cents(z+h*Math.sin(a));return it}
// Two pieces along one line that share more than half of their length.
const doubled=(it,o)=>{const d=Math.abs(it.r-o.r)%180;return Math.min(d,180-d)<20&&Math.hypot(it.x-o.x,it.z-o.z)<(half(it)+half(o))*.45};
const within=(it,lot)=>!lot||Math.abs(it.x)<=lot.w/2-.1&&Math.abs(it.z)<=lot.d/2-.1||!it.f&&!!frontAt(lot,it.x,it.z,.12);
// An angle that is almost in line with a neighbour, or almost square to it, was
// meant to be exactly that.
function straighten(r,by){const off=((r-by)%90+135)%90-45;return Math.abs(off)<=10?(r-off+360)%360:r}
// The best way to join a piece that a finger holds at x, z. Null when no post is
// within `reach`. A piece held right on top of another goes to one of its ends.
export function join(home,it,x,z,{reach=.5,lot}={}){
 const list=others(home,it);if(list.some(o=>doubled({...it,x,z},o)))reach=Math.max(reach,half(it)*2+.1);
 let best=null,far=reach;
 for(const o of list){
  if(Math.hypot(o.x-x,o.z-z)>half(o)+half(it)+reach+.1)continue;
  const r=straighten(it.r,o.r);
  for(const q of postsOf(o))for(const e of [-1,1]){
   const at=pin({...it,r,y:o.y},e,q),off=Math.hypot(at.x-x,at.z-z);
   if(off>=far||!within(at,lot)||list.some(n=>doubled(at,n)))continue;
   far=off;best={x:at.x,z:at.z,y:at.y,r,post:{x:q.x,z:q.z}}
  }
 }
 return best
}
// Turn or resize a piece without tearing it off its neighbour: it swings around
// the post they share. Between two neighbours it turns about its middle.
const hinges=new WeakMap();
export function hinge(home,it,fn){
 const at=joints(home,it),ends=new Set(at.map(j=>j.e)),e=ends.size===1?at[0].e:ends.has(hinges.get(it))?hinges.get(it):0,post=e&&at.find(j=>j.e===e);
 fn(it);if(e){hinges.set(it,e);pin(it,e,post)}else hinges.delete(it);
 return !!e
}
// The next quarter or half turn that leaves the piece in the garden and beside,
// not inside, its neighbours.
export function swing(home,it,step,lot){
 const list=others(home,it),was={x:it.x,z:it.z,r:it.r},n=Math.round(360/step);
 for(let k=1;k<n;k++){
  Object.assign(it,was);const held=hinge(home,it,o=>{o.r=(Math.round(was.r/step)*step+step*k)%360});
  if(!held)return Object.assign(it,{x:was.x,z:was.z});
  if(within(it,lot)&&!list.some(o=>doubled(it,o)))return it
 }
 return Object.assign(it,was)
}
// Go on with the row that `from` belongs to: straight ahead when there is room,
// else around the corner. False when every end of the row is taken.
export function extend(home,it,from,level){
 const lot=lotOf(level),area=roomsOf(home,from.f,lot),list=others(home,it),seen=new Set([from]),queue=[from],solid=home.items.filter(o=>o!==it&&o.f===from.f&&kindAt(o)==='f'&&!isRow(o));
 const inside=(x,z)=>!!area.at(x,z)?.inside,free=at=>{
  const [a,b]=postsOf(at),side=inside(from.x,from.z);if(!within(at,lot)||list.some(o=>doubled(at,o)))return false;
  for(let i=1;i<10;i++){
   const x=a.x+(b.x-a.x)*i/10,z=a.z+(b.z-a.z)*i/10;
   if(!inLot(lot,Math.floor(x),Math.floor(z))&&(at.f||!frontAt(lot,x,z))||inside(x,z)!==side||solid.some(o=>{const p=footprint(o,.02);return Math.abs(x-o.x)<p.half&&Math.abs(z-o.z)<p.deep}))return false
  }
  return true
 };
 while(queue.length){
  const o=queue.shift(),at=joints({items:list.concat(o)},o),taken=new Set(at.map(j=>j.e));
  for(const e of taken.has(1)?[-1]:[1,-1]){
   if(taken.has(e))continue;const post=postOf(o,e);
   for(const turn of [0,90,270,45,315]){
    const next=pin({...it,f:o.f,y:o.y,s:o.s,c:o.c,r:(o.r+turn)%360},-e,post);
    if(free(next)){Object.assign(it,next);return true}
   }
  }
  for(const j of at)if(!seen.has(j.o)){seen.add(j.o);queue.push(j.o)}
 }
 return false
}
// Rows that were laid before posts met by themselves have small gaps and steps.
// Close them: the shortest gap first, and what already belongs together moves as
// one. No piece goes much further than `reach`: when the last ones of a long row
// would, the whole row shares the way. Says how many pieces moved.
export function mend(home,level,reach=.4){
 const lot=lotOf(level),list=home.items.filter(isRow),start=new Map(list.map(it=>[it,{x:it.x,z:it.z,r:it.r}])),group=new Map(list.map(it=>[it,[it]])),pairs=[];
 for(const [i,a] of list.entries())for(const b of list.slice(i+1)){
  if(a.f!==b.f||Math.abs(a.y-b.y)>.05||doubled(a,b)||Math.hypot(a.x-b.x,a.z-b.z)>half(a)+half(b)+reach)continue;
  for(const p of postsOf(a))for(const q of postsOf(b))if(apart(p,q)<=reach)pairs.push({a,b,ea:p.e,eb:q.e,d:apart(p,q)})
 }
 const way=q=>[q.x-start.get(q.o).x,q.z-start.get(q.o).z],fits=q=>within(q,lot)&&Math.hypot(...way(q))<=reach;
 for(const {a,b,ea,eb} of pairs.sort((p,q)=>p.d-q.d)){
  let A=group.get(a),B=group.get(b);if(A===B)continue;
  let [x,y,ex,ey]=[a,b,ea,eb];if(A.length<B.length){[A,B]=[B,A];[x,y,ex,ey]=[b,a,eb,ea]}
  const r=B.length===1?straighten(y.r,x.r):y.r,spot=pin({...y,r},ey,postOf(x,ex)),dx=spot.x-y.x,dz=spot.z-y.z,moved=B.map(o=>({o,x:o.x+dx,z:o.z+dz}));
  if(moved.some(q=>A.some(o=>doubled({...q.o,x:q.x,z:q.z},o))))continue;
  let next=moved;
  if(!next.every(fits)){
   const all=A.map(o=>({o,x:o.x,z:o.z})).concat(moved),[mx,mz]=[0,1].map(k=>all.reduce((n,q)=>n+way(q)[k],0)/all.length);
   next=all.map(q=>({o:q.o,x:q.x-mx,z:q.z-mz}));if(!next.every(fits))continue
  }
  y.r=r;for(const q of next){q.o.x=cents(q.x);q.o.z=cents(q.z)}
  A.push(...B);for(const o of B)group.set(o,A)
 }
 return list.filter(it=>{const at=start.get(it);return at.r!==it.r||Math.hypot(it.x-at.x,it.z-at.z)>.005}).length
}
