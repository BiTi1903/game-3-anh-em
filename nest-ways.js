import {items,roofs} from './nest-data.js?v=1810c8986684';
import {lotOf,cell,isDoor,footprint,covers,kindAt} from './nest-rules.js?v=1810c8986684';
import {frontAt,planted,rooted} from './nest-fronts.js?v=1810c8986684';
import {middle,onLand,pathAt,side,spot,spotAt} from './nest-paths.js?v=1810c8986684';
// Where the yard of a home stays green and where the way from the jetty to its front
// door runs. The way is only looked at: it goes around whatever the player has put
// down and never takes a spot from anything.
const G=2,rim=1.4,pathPiece=id=>id==='stones'||id==='ymoonway'||id==='ystreet'||id==='rugrun';
// What a home wears outside follows its roof.
const themes={royal:'royal',palace:'royal',gold:'royal',crystal:'crystal',glass:'modern',sky:'modern',snow:'crystal',astral:'astral',sea:'sea',phoenix:'phoenix',fairy:'fairy',cream:'fairy'};
export const themeOf=home=>{const r=roofs[home.roof[0]]||roofs[0];return themes[r.look]||(r.form==='curve'||r.form==='hip'?'viet':r.form==='dome'||r.form==='steep'?'fairy':'wood')};
// What of the garden on a terrace is under a piece: that garden gives way to it.
export function overgrown(home,level,it){
 const t=!it.f&&it.y<.3&&['f','r'].includes(kindAt(it))&&frontAt(lotOf(level),it.x,it.z);if(!t||!planted(home,t.side))return 0;
 const p=footprint(it),theme=themeOf(home);
 for(let x=-p.half;;x=Math.min(x+.2,p.half)){for(let z=-p.deep;;z=Math.min(z+.2,p.deep)){if(covers(it,it.x+x,it.z+z,.01)&&rooted(theme,t,it.x+x,it.z+z))return t.side;if(z>=p.deep)break}if(x>=p.half)break}
 return 0
}
// Everything on the ground: 1 inside a room, 2 under a piece, 3 on a tile, 4 on a path piece.
export function yardMap(home,level,rooms,fine=4){
 const lot=lotOf(level),X=-lot.w/2-rim,Z=-lot.d/2-rim,W=Math.round((lot.w+rim*2)*fine),D=Math.round((lot.d+rim*2)*fine),map=new Uint8Array(W*D),tiles=home.floors[0].tiles;
 for(let j=0;j<D;j++)for(let i=0;i<W;i++){const x=Math.floor(X+(i+.5)/fine),z=Math.floor(Z+(j+.5)/fine);if(rooms?.at(x+.5,z+.5)?.inside)map[j*W+i]=1;else if(tiles.has(cell(x,z)))map[j*W+i]=3}
 for(const it of home.items){
  const kind=kindAt(it);if(it.f||kind!=='f'&&kind!=='r'||it.y>1.2)continue;
  const p=footprint(it,.1),what=pathPiece(it.id)?4:2,r=Math.hypot(p.half,p.deep)+.1;
  for(let j=Math.max(0,Math.floor((it.z-r-Z)*fine));j<Math.min(D,(it.z+r-Z)*fine);j++)for(let i=Math.max(0,Math.floor((it.x-r-X)*fine));i<Math.min(W,(it.x+r-X)*fine);i++)
   if(map[j*W+i]!==1&&map[j*W+i]!==2&&covers(it,X+(i+.5)/fine,Z+(j+.5)/fine,.1))map[j*W+i]=what
 }
 return {map,W,D,X,Z,at(x,z){const i=Math.floor((x-X)*fine),j=Math.floor((z-Z)*fine);return i<0||j<0||i>=W||j>=D?0:map[j*W+i]}}
}
// The doors that lead out, each with the spot in front of it.
export function frontDoors(home,rooms){
 const out=[];
 for(const w of home.floors[0].walls.values())if(isDoor(w)){
  const cx=w.d?w.x:w.x+.5,cz=w.d?w.z+.5:w.z,a=!!rooms.at(w.d?cx-.5:cx,w.d?cz:cz-.5)?.inside,b=!!rooms.at(w.d?cx+.5:cx,w.d?cz:cz+.5)?.inside;
  if(a!==b){const s=a?1:-1;out.push({x:cx+(w.d?s*.55:0),z:cz+(w.d?0:s*.55),ix:cx,iz:cz})}
 }
 return out
}
// The ways of a yard, the main one first: {points:[[x,z]],half}. More of them as the home grows.
// Every tap in the home asks for them, so the last few answers are kept. The same
// yard gets the same array back, which also says that its grass can stay.
const known=[],grand=['gazebo','pond','fountain','greenhouse','well','ylily','pool'];
const same=(a,b)=>{if(a.length!==b.length)return false;for(let i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true};
export function yardWays(home,level,rooms,yard=yardMap(home,level,rooms)){
 const key=JSON.stringify([level,[...home.floors[0].walls.values()].map(w=>[w.x,w.z,w.d,w.o]),home.items.filter(i=>!i.f&&grand.includes(i.id)).map(i=>[i.id,i.x,i.z,i.r,i.s,i.w])]);
 const at=known.findIndex(q=>q.key===key&&same(q.map,yard.map)),q=at<0?{key,map:yard.map,ways:findWays(home,level,rooms,yard)}:known.splice(at,1)[0];
 known.unshift(q);if(known.length>6)known.pop();return q.ways
}
// The same answer for as long as nothing in the yard has moved.
const stamps=[];
export function yardStamp({map}){const at=stamps.findIndex(q=>same(q,map)),q=at<0?map:stamps.splice(at,1)[0];stamps.unshift(q);if(stamps.length>4)stamps.pop();return q}
function findWays(home,level,rooms,yard){
 const lot=lotOf(level),X=lot.w/2+rim,Z=lot.d/2+rim,W=Math.round(X*2*G)+1,D=Math.round(Z*2*G)+1,size=W*D,cost=new Float32Array(size);
 const at=n=>[-X+(n%W)/G,-Z+Math.floor(n/W)/G],id=(x,z)=>Math.min(D-1,Math.max(0,Math.round((z+Z)*G)))*W+Math.min(W-1,Math.max(0,Math.round((x+X)*G)));
 const walls=home.floors[0].walls,near=new Uint8Array(size);
 for(const w of walls.values())for(let t=0;t<=1;t+=.5)near[id(w.d?w.x:w.x+t,w.d?w.z+t:w.z)]=1;
 for(let n=0;n<size;n++){
  const [x,z]=at(n),here=yard.at(x,z);let c=here===1||here===2?0:here===4?.35:1;
  if(c)for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5],[.36,.36],[-.36,.36],[.36,-.36],[-.36,-.36]]){const q=yard.at(x+a,z+b);if(q===2)c+=1.1;else if(q===1)c+=.7}
  // The rim belongs to its flowers.
  if(c&&(Math.abs(x)>lot.w/2-.2||z<-lot.d/2+.2))c+=2.5;
  if(near[n])c=0;cost[n]=c
 }
 const doors=frontDoors(home,rooms),start=id(0,Z-.1);let far,from;
 for(const d of doors)cost[id(d.x,d.z)]||=1.5;cost[start]=1;
 const search=()=>{
  far=new Float32Array(size).fill(1e9);from=new Int32Array(size).fill(-1);far[start]=0;const done=new Uint8Array(size),bins=[[start]];
  for(let b=0;b<bins.length;b++)for(const n of bins[b]||[]){
  if(done[n])continue;done[n]=1;const i=n%W,j=Math.floor(n/W);
  for(let a=-1;a<2;a++)for(let e=-1;e<2;e++){
   if(!a&&!e||i+a<0||j+e<0||i+a>=W||j+e>=D)continue;const m=n+e*W+a;if(!cost[m]||a&&e&&(!cost[n+a]||!cost[n+e*W]))continue;
   const c=far[n]+cost[m]*(a&&e?1.414:1);if(c<far[m]-1e-4){far[m]=c;from[m]=n;(bins[Math.floor(c*2)]??=[]).push(m)}
  }
  }
 };search();
 const trace=(x,z,end)=>{
  const n=id(x,z);if(far[n]>=1e9)return null;
  let list=[];for(let m=n;m>=0;m=from[m])list.unshift(at(m));
  if(end)list.push(end);list[0]=[0,Z+.05];
  // Bends grow soft, both ends stay.
  for(let k=0;k<14;k++)list=list.map((p,i)=>i<2||i>list.length-3?p:[(list[i-1][0]+p[0]*2+list[i+1][0])/4,(list[i-1][1]+p[1]*2+list[i+1][1])/4]);
  return {points:list,cost:far[n]}
 };
 const wide=level<3?.4:level<6?.46:level<9?.52:level<12?.6:.68,main=doors.map(d=>trace(d.x,d.z,[d.ix,d.iz])).filter(Boolean).sort((a,b)=>a.cost-b.cost).slice(0,1),ways=main.map(w=>({points:w.points,half:wide}));
 // What branches off follows the main way as long as it can.
 const branch=()=>{for(const [x,z] of ways.at(-1).points){const n=id(x,z);if(cost[n])cost[n]=Math.min(cost[n],.22)}search()};if(main.length)branch();
 if(main.length&&level>5)for(const w of doors.map(d=>trace(d.x,d.z,[d.ix,d.iz])).filter(Boolean).sort((a,b)=>a.cost-b.cost).slice(1,level>9?3:2)){ways.push({points:w.points,half:wide*.72});branch()}
 // Without a house the way ends in a small round place.
 if(!main.length){const w=trace(0,Math.min(Z-3.4,0));if(w)ways.push({points:w.points,half:wide,round:true})}
 // From level 10 on, to what the yard is proud of.
 if(level>9)for(const it of home.items.filter(i=>!i.f&&!rooms.at(i.x,i.z)?.inside&&grand.includes(i.id)).sort((a,b)=>items[b.id].w-items[a.id].w).slice(0,2)){
  const p=footprint(it,.45);let best=null;for(let k=0;k<12;k++){const a=k/12*Math.PI*2,r=Math.max(p.half,p.deep)+.25,x=it.x+Math.sin(a)*r,z=it.z+Math.cos(a)*r,n=id(x,z);if(cost[n]&&(!best||far[n]<best.far))best={far:far[n],x,z}}
  const w=best&&best.far<1e9&&trace(best.x,best.z);if(w){ways.push({points:w.points,half:wide*.66});branch()}
 }
 return ways
}
// Are you on a way, or closer than `gap` to one?
// The pieces of the ways near each square metre: a lawn asks thousands of times.
const near=new WeakMap(),wide=.5;
function piecesAt(ways,x,z){
 let q=near.get(ways);
 if(!q){
  near.set(ways,q=new Map());
  for(const w of ways)for(let i=1;i<w.points.length;i++){
   const [ax,az]=w.points[i-1],[bx,bz]=w.points[i],r=w.half+wide,one=[ax,az,bx,bz,w.half];
   for(let j=Math.floor(Math.min(az,bz)-r);j<=Math.max(az,bz)+r;j++)for(let k=Math.floor(Math.min(ax,bx)-r);k<=Math.max(ax,bx)+r;k++){const id=j*4096+k;let l=q.get(id);if(!l)q.set(id,l=[]);l.push(one)}
  }
 }
 return q.get(Math.floor(z)*4096+Math.floor(x))
}
export function onWay(ways,x,z,gap=0){
 if(gap<=wide){
  for(const [ax,az,bx,bz,half] of piecesAt(ways,x,z)||[]){
   const dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/l)):0;
   if((x-ax-dx*t)**2+(z-az-dz*t)**2<(half+gap)**2)return true
  }
  return false
 }
 for(const w of ways)for(let i=1;i<w.points.length;i++){
  const [ax,az]=w.points[i-1],[bx,bz]=w.points[i],dx=bx-ax,dz=bz-az,l=dx*dx+dz*dz,t=l?Math.min(1,Math.max(0,((x-ax)*dx+(z-az)*dz)/l)):0;
  if((x-ax-dx*t)**2+(z-az-dz*t)**2<(w.half+gap)**2)return true
 }
 return false
}
// The squares that the ways of a home cover, for whoever goes on drawing them.
export function squaresOf(home,level,rooms,id=home.way||pathAt(level),yard=yardMap(home,level,rooms),ways=yardWays(home,level,rooms,yard)){
 const lot=lotOf(level),out=new Map();
 for(const w of ways){
  const gap=w.round?w.half*1.6:0;
  for(const [n,[x,z]] of w.points.entries()){const r=w.half+.06+(n===w.points.length-1?gap:0);for(let j=Math.floor((z-r)/side);j<=(z+r)/side;j++)for(let i=Math.floor((x-r)/side);i<=(x+r)/side;i++){const X=(i+.5)*side,Z=(j+.5)*side,q=yard.at(X,Z);if(onLand(lot,i,j)&&q!==1&&q!==3&&Math.hypot(X-x,Z-z)<r)out.set(spot(i,j),id)}}
 }
 return out
}
// The way of a home as it is to be seen: the one that finds itself, or squares in a
// surface the player has chosen. `on` answers whether a point lies on it or close by.
export function yardPath(home,level,rooms,yard=yardMap(home,level,rooms)){
 if(!home.path&&!home.way){const ways=home.bare?[]:yardWays(home,level,rooms,yard);return {ways,cells:null,on:(x,z,gap=0)=>onWay(ways,x,z,gap)}}
 const cells=new Map();
 // Indoors and under a floor nothing of it is left.
 for(const [k,id] of home.path||squaresOf(home,level,rooms,home.way,yard)){const [x,z]=middle(k),q=yard.at(x,z);if(q!==1&&q!==3)cells.set(k,id)}
 const near=(x,z,g)=>cells.has(spotAt(x+g,z))||cells.has(spotAt(x-g,z))||cells.has(spotAt(x,z+g))||cells.has(spotAt(x,z-g));
 return {ways:[],cells,on:(x,z,gap=0)=>near(x,z,0)||gap>.05&&near(x,z,gap+.1)}
}
// Lamps along a drawn way stand on its grass side, a few steps from each other.
export function squareLamps(level,{cells,on},yard){
 if(level<10||!cells?.size)return [];
 const out=[];
 for(const k of [...cells.keys()].sort((a,b)=>b-a)){
  if(out.length>17)break;const [x,z]=middle(k);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(cells.has(spotAt(x+a*side,z+b*side)))continue;
   const X=x+a*(side/2+.24),Z=z+b*(side/2+.24);if(yard.at(X,Z)||on(X,Z,.12)||out.some(([u,v])=>Math.hypot(u-X,v-Z)<3.2)||Math.abs(X)>-yard.X-rim||Math.abs(Z)>-yard.Z-rim)continue;
   out.push([X,Z]);break
  }
 }
 return out
}
// Small lamps along the main way of a grown home.
export function wayLamps(home,level,ways,yard){
 if(level<10||!ways.length)return [];
 const out=[],w=ways[0],gap=3.1;let run=1.6,side=1;
 for(let i=1;i<w.points.length;i++){
  const [ax,az]=w.points[i-1],[bx,bz]=w.points[i],l=Math.hypot(bx-ax,bz-az);run+=l;if(run<gap)continue;
  const x=bx-(bz-az)/l*side*(w.half+.34),z=bz+(bx-ax)/l*side*(w.half+.34);if(yard.at(x,z)||onWay(ways,x,z,.12))continue;
  run=0;side=-side;out.push([x,z])
 }
 return out.slice(0,10)
}
// What lights the ground outside without being furniture: the lamps of the way and the
// windows of lit rooms. In the shape that lampPicture reads.
export function yardLights(home,rooms,lampsAt){
 const out=lampsAt.map(([x,z])=>({id:'gardenlamp',x,z,s:60}));
 // The lanterns beside the front door, see nest-eaves.js. Double doors share one light.
 for(const d of frontDoors(home,rooms))if(out.length<12&&!out.some(q=>q.door&&Math.hypot(q.x-d.x,q.z-d.z)<1.3))out.push({id:'gardenlamp',x:d.x,z:d.z+(d.iz===d.z?0:.3),s:86,door:1});
 const lit=new Set(home.items.filter(i=>!i.f&&!i.off&&items[i.id].lamp).map(i=>rooms.at(i.x,i.z)).filter(r=>r?.inside));
 if(lit.size)for(const w of home.floors[0].walls.values()){
  if(!w.o||isDoor(w))continue;const cx=w.d?w.x:w.x+.5,cz=w.d?w.z+.5:w.z,a=rooms.at(w.d?cx-.5:cx,w.d?cz:cz-.5),b=rooms.at(w.d?cx+.5:cx,w.d?cz:cz+.5),s=lit.has(a)&&!b?.inside?1:lit.has(b)&&!a?.inside?-1:0;
  if(s)out.push({id:'gardenlamp',x:cx+(w.d?s*.75:0),z:cz+(w.d?0:s*.75),s:42});if(out.length>26)break
 }
 return out.map(({door,...q},i)=>({n:-900-i,f:0,y:door?2.1:.6,r:0,...q}))
}
