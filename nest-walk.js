import {isStair,items} from './nest-data.js?v=2b4fac6ec8a1';
import {gates} from './nest-special.js?v=2b4fac6ec8a1';
import {deeper,footing,planted,frontsOf} from './nest-fronts.js?v=2b4fac6ec8a1';
import {blocked,front,ring,standAt} from './nest-galas.js?v=2b4fac6ec8a1';
import {themeOf} from './nest-ways.js?v=2b4fac6ec8a1';
import {lotOf,risen,cell,isDoor,footprint,covers,holesOf,stairStep,storey,groundAt,kindAt} from './nest-rules.js?v=2b4fac6ec8a1';
// Where feet can go. Each metre is four steps wide; stairs join the floors.
const Q=4,rim=1.4;
// Where somebody stands who comes from outside: between the posts of the jetty, just
// before the gate. `step` is the ground before the front door, if there is one. When a
// fence all around shuts the gate off from it, they start as near to the gate as one
// can come from that door, or they could never walk in.
// From `gateYaw` no lantern of the jetty hides them.
export const gateYaw=.3;
export const gateOf=level=>({f:0,x:0,z:lotOf(level).d/2+1.25});
export function gateway(ways,level,step=null){
 const gate=gateOf(level),spot=ways.reach(0,gate.x,gate.z);if(!step||!spot)return spot;
 const way=ways.path(step,spot);if(!way||way.arrived)return spot;
 const end=way.points.findLast(p=>!p.f);return end?{f:0,x:end.x,z:end.z}:spot
}
export function walkways(home,level){
 const lot=lotOf(level),X=-lot.w/2-rim,Z=-lot.d/2-rim,gala=home.gala,W=Math.round(Math.max(lot.w+rim*2,gala?lot.w/2+rim+ring.x+ring.r:0)*Q),D=Math.round((lot.d+rim*2+Math.max(deeper(lot),gala?front-rim:0))*Q),size=W*D,rows=risen(home,level);
 const shut=new Uint8Array(size*rows),links=new Map();
 const id=(f,x,z)=>{const i=Math.floor((x-X)*Q),j=Math.floor((z-Z)*Q);return i<0||j<0||i>=W||j>=D||f<0||f>=rows?-1:f*size+j*W+i};
 const spot=n=>({f:Math.floor(n/size),x:X+(n%size%W+.5)/Q,z:Z+(Math.floor(n%size/W)+.5)/Q});
 // The two terraces in front of the gate, each behind a gap in the fence, and between
 // them the way to the stage while there is a party.
 if(deeper(lot)||gala){const theme=themeOf(home),wild=Object.fromEntries(frontsOf(lot).map(t=>[t.side,planted(home,t.side)&&theme]));
  for(let j=Math.floor((lot.d/2+1-Z)*Q);j<D;j++)for(let i=0;i<W;i++){const x=X+(i+.5)/Q,off=Z+(j+.5)/Q-lot.d/2;if(gala&&standAt(x,off)!==null){if(blocked(x,off))shut[j*W+i]=1}else if(footing(lot,home.bare?1:level,wild[x<0?-1:1],x,Z+(j+.5)/Q)===false)shut[j*W+i]=1}}
 // The map is wider then: nobody walks on the air beside the land.
 if(gala)for(let j=0;j<Math.min(D,(lot.d/2+1-Z)*Q);j++)for(let i=Math.round((lot.w+rim*2)*Q);i<W;i++)shut[j*W+i]=1;
 const holes=[];
 for(let f=0;f<rows;f++){
  const at=home.floors[f],gone=holes[f]=holesOf(home,f);
  if(f)for(let n=f*size;n<(f+1)*size;n++){const p=spot(n),k=cell(Math.floor(p.x),Math.floor(p.z));if(!at.tiles.has(k)||gone.has(k))shut[n]=1}
  for(const w of at.walls.values())for(let t=0;t<Q;t++)for(const s of [-.125,.125]){
   if(isDoor(w)&&(t===1||t===2))continue;
   const u=(t+.5)/Q,n=id(f,w.d?w.x+s:w.x+u,w.d?w.z+u:w.z+s);if(n>=0)shut[n]=1
  }
 }
 for(const it of home.items){
  const q=items[it.id],tall=q.h*it.s/100;
  // What floats overhead stops nobody, and an arch is there to walk through.
  if(kindAt(it)!=='f'||it.f>=rows||tall<.12&&it.id!=='pool'||it.id==='stones'||it.y>1.9)continue;
  const p=footprint(it,.06),gate=(gates[it.id]||0)*p.w,cos=Math.cos(p.a),sin=Math.sin(p.a);
  for(let x=it.x-p.half;x<=it.x+p.half+.2;x+=.2)for(let z=it.z-p.deep;z<=it.z+p.deep+.2;z+=.2){
   const n=id(it.f,x,z);if(n<0)continue;
   const c=spot(n);if(covers(it,c.x,c.z,.04)&&!(gate&&Math.abs((c.x-it.x)*cos-(c.z-it.z)*sin)<gate))shut[n]=1
  }
 }
 // Every piece must have marked its footprint before testing either landing.
 for(const it of home.items){
  if(isStair(it.id)&&it.f+1<rows){
   const [dx,dz]=stairStep(it),foot=id(it.f,it.x+dx*1.7,it.z+dz*1.7),top=id(it.f+1,it.x-dx*1.7,it.z-dz*1.7);
   if(foot>=0&&top>=0&&!shut[foot]&&!shut[top]){const push=(a,b,way)=>{if(!links.has(a))links.set(a,[]);links.get(a).push({to:b,way})};
    const low=[it.x+dx*1.45,it.z+dz*1.45],high=[it.x-dx*1.45,it.z-dz*1.45],y=it.f*storey;
    push(foot,top,[{f:it.f,x:low[0],z:low[1],y},{f:it.f+1,x:high[0],z:high[1],y:y+storey}]);push(top,foot,[{f:it.f+1,x:high[0],z:high[1],y:y+storey},{f:it.f,x:low[0],z:low[1],y}])}
  }
 }
 const free=n=>n>=0&&!shut[n];
 // The free step closest to a point, looking outwards.
 function near(f,x,z,most=14){
  const n=id(f,x,z);if(free(n))return n;
  let best=-1,far=1e9;
  for(let a=-most;a<=most;a++)for(let b=-most;b<=most;b++){const d=a*a+b*b;if(d<far){const k=id(f,x+a/Q,z+b/Q);if(free(k)){far=d;best=k}}}
  return best
 }
 // The floor button can be used at the gate, far from a small upstairs room.
 // Only this explicit move searches beyond the reach of an ordinary step.
 function landing(f,x,z){
  if(f<0||f>=rows)return null;
  const close=near(f,x,z,20);if(close>=0)return spot(close);
  let best=null,far=Infinity;
  for(let n=f*size;n<(f+1)*size;n++)if(free(n)){
   const p=spot(n),d=(p.x-x)**2+(p.z-z)**2;
   if(d<far){best=p;far=d}
  }
  return best
 }
 const sees=(a,b)=>{const p=spot(a),q=spot(b),d=Math.hypot(q.x-p.x,q.z-p.z),n=Math.ceil(d*8);for(let i=1;i<n;i++)if(!free(id(p.f,p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n)))return false;return true};
 function path(from,to){
  const a=near(from.f,from.x,from.z),b=near(to.f,to.x,to.z,24);
  if(a<0||b<0)return null;
  const cost=new Float32Array(size*rows).fill(1e9),prev=new Int32Array(size*rows).fill(-1),heap=[[0,a]];cost[a]=0;
  const goal=spot(b),guess=n=>{const p=spot(n);return p.f===goal.f?Math.hypot(p.x-goal.x,p.z-goal.z)*Q*.98:0};
  const push=q=>{heap.push(q);let i=heap.length-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){let s=i;for(const c of [i*2+1,i*2+2])if(c<heap.length&&heap[c][0]<heap[s][0])s=c;if(s===i)break;[heap[s],heap[i]]=[heap[i],heap[s]];i=s}}return top};
  let best=a,nearest=1e9;
  while(heap.length){
   const [,n]=pop();if(n===b){best=b;break}
   const g=guess(n);if(g&&g<nearest){nearest=g;best=n}
   const at=n%size,i=at%W,j=Math.floor(at/W);
   for(let dx=-1;dx<2;dx++)for(let dz=-1;dz<2;dz++){
    if(!dx&&!dz||i+dx<0||j+dz<0||i+dx>=W||j+dz>=D)continue;
    const m=n+dz*W+dx;if(shut[m]||dx&&dz&&(shut[n+dx]||shut[n+dz*W]))continue;
    const c=cost[n]+(dx&&dz?1.414:1);if(c<cost[m]-1e-4){cost[m]=c;prev[m]=n;push([c+guess(m),m])}
   }
   for(const l of links.get(n)||[]){const c=cost[n]+12;if(c<cost[l.to]){cost[l.to]=c;prev[l.to]=n;push([c+guess(l.to),l.to])}}
  }
  const list=[];for(let n=best;n>=0;n=prev[n])list.unshift(n);
  // Straighten the steps, floor by floor.
  const out=[],lift=n=>{const p=spot(n);return {...p,y:groundAt(home,p.f,p.x,p.z)}};
  for(let i=0;i<list.length;){
   out.push(lift(list[i]));
   const jump=i+1<list.length&&Math.floor(list[i]/size)!==Math.floor(list[i+1]/size);
   if(jump){out.push(...links.get(list[i]).find(l=>l.to===list[i+1]).way);i++;continue}
   let k=i+1;while(k+1<list.length&&k-i<60&&Math.floor(list[k+1]/size)===Math.floor(list[i]/size)&&sees(list[i],list[k+1]))k++;
   i=k
  }
  return {points:out,arrived:best===b}
 }
 function direct(from,to){
  const a=near(from.f,from.x,from.z),b=near(to.f,to.x,to.z);
  return a>=0&&b>=0&&from.f===to.f&&sees(a,b)
 }
 function pursue(from,to){
  if(direct(from,to))return [{...to,y:groundAt(home,to.f,to.x,to.z)}];
  return path(from,to)?.points
 }
 // A place in the same room, an arm's length from everyone in `taken`.
 function beside(f,x,z,taken,gap=.95,angle=0){
  const from=near(f,x,z,20);if(from<0)return null;
  let best=from,room=-1;
  for(const far of [Math.max(1,gap+.15),1.55,2.1])for(let i=0;i<12;i++){
   const direction=angle+(i%2?1:-1)*Math.ceil(i/2)*Math.PI/6;
   const n=id(f,x+far*Math.cos(direction),z+far*Math.sin(direction));if(!free(n)||!sees(from,n))continue;
   const q=spot(n),d=Math.min(...taken.map(t=>Math.hypot(t.x-q.x,t.z-q.z)));
   if(d>=gap)return q;
   if(d>room){room=d;best=n}
  }
  return spot(best)
 }
 return {path,near,spot,beside,pursue,direct,landing,free:(f,x,z)=>free(id(f,x,z)),reach:(f,x,z)=>{const n=near(f,x,z,20);return n<0?null:spot(n)}}
}
