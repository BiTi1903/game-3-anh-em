// The way of the dragon and the whale through the sky. It belongs to the street and
// not to a camera: it runs outside of every island, behind the homes, in front of them
// or past an end of the street (see courseOf in nest-weather.js), and where the
// head is follows from the clock. So everybody who stands there sees the same one,
// at the same moment and in the same place.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
// clear: how far from the land the middle of the body stays. high: over the lawn.
// front, end: the same on the other sides. roam, climb: how much further out and
// higher a pass may be. v, c: how fast the head passes the home and how much faster it is far away.
// calls: the seconds at which it is heard, first as a sign that it is coming.
export const flights={
 dragon:{clear:4.6,front:15,end:9,roam:7,climb:4,high:3.6,v:4,c:.021,size:.64,calls:[-8.5,-.4]},
 whale:{clear:7.8,front:24,end:14,roam:8,climb:5,high:6.6,v:1.6,c:.0006,size:1.35,calls:[-15,7]},
 // The bed of the river and the way of the angel birds, further out than both. See
 // nest-river.js, nest-dolphins.js and nest-angels.js.
 river:{bow:75,clear:18,front:40,end:20,roam:12,climb:5,high:4.5,v:1,c:0,size:1,calls:[]},
 dolphins:{bow:75,clear:12,front:29,end:16,roam:7,climb:4,high:5.5,v:1,c:0,size:1,calls:[]},
 angels:{bow:75,clear:25,front:41,end:25,roam:8,climb:4,high:10,v:1,c:0,size:1,calls:[]}
};
// The clock of the server moves in uneven steps between two pictures, and an answer may set
// it right. Whatever moves takes this one: it runs evenly and catches up little by little.
export function steady(clock){
 let at=null;return dt=>{const real=clock();if(at===null||!dt||Math.abs(real-at)>900)at=real;else{at+=dt*1000;at+=(real-at)*Math.min(1,dt*1.5)}return at}
}
// From one way over to another, k from 0 to 1, when a home comes into sight or grows.
export function between(from,to){
 let bx=0,by=0,bz=0,sx=0,sz=0;const way={k:0,dx:0,dz:0,to,deep:(from.deep||0)+1,along:a=>from.along(a)+(way.to.along(a)-from.along(a))*soft(way.k),
  place(d,out,side){
   const k=soft(way.k);from.place(d,out,side);bx=out.x;by=out.y;bz=out.z;if(side){sx=side.x;sz=side.z}
   way.to.place(d,out,side);out.set(bx+(out.x-bx)*k+way.dx,by+(out.y-by)*k,bz+(out.z-bz)*k+way.dz);if(side){side.set(sx+(side.x-sx)*k,0,sz+(side.z-sz)*k);const l=Math.hypot(side.x,side.z)||1;side.x/=l;side.z/=l}return out
  }};
 return way
}
const far=118,dense=1.5,around=12,sway=18;
// Seconds from the far end to the home, and the way of the head at a moment.
export const headAt=(kind,s)=>{const {v,c}=flights[kind];return s*(v+c*s*s)};
export const halfTime=Object.fromEntries(['dragon','whale'].map(kind=>{let s=0;while(headAt(kind,s)<far)s+=.05;return [kind,s]}));
// How deep the land is at x. The front edges of all homes stand in one line, so the
// depth says where the back ends. homes: [{x,w,d}], with `deep` and `fore` for one that
// stands behind or before that line. A deep home is passed in a wide
// bow that starts before its neighbour ends.
// far: over how many units that bow goes, long for what runs far behind the homes.
export const foreOf=homes=>Math.max(0,...homes.map(h=>h.fore||0));
export function depthAt(homes,x,far=sway){
 const xs=homes.map(h=>h.x),left=Math.min(...xs),right=Math.max(...xs);let sum=0,all=0;
 for(const h of homes){
  const out=x<h.x&&h.x===left||x>h.x&&h.x===right?0:Math.abs(x-h.x)-h.w/2-around/2,d=(h.deep??h.d)*(1-soft(clamp(out/far))),k=Math.exp(d*.7);
  sum+=d*k;all+=k
 }
 return sum/all
}
const wide=16;
function eased(list){
 const top=[],out=[];for(let i=wide;i<list.length-wide;i++)top.push(Math.max(...list.slice(i-wide,i+wide+1)));
 for(let i=wide;i<top.length-wide;i++){let sum=0,all=0;for(let k=-wide;k<=wide;k++){const w=1+Math.cos(k/(wide+1)*Math.PI);sum+=top[i+k]*w;all+=w}out.push(sum/all)}
 return out
}
// Sideways as seen over a long piece of the way: a camera that stands far beside it
// must not swing with every bend. Fills in out (the point at d) and side.
export function aside(way,d,out,side,span=30){
 let x=0,z=0;for(let k=-4;k<=4;k++){way.place(d+k*span/4,out,side);const w=5-Math.abs(k);x+=side.x*w;z+=side.z*w}
 const l=Math.hypot(x,z)||1;way.place(d,out);side.set(x/l,0,z/l);return out
}
// The way past these homes, in the world of the home whose front edge is at `front`.
// at: where the home stands that the flight is timed by. turned: from right to left.
// course: see courseOf; without it straight behind them. place(s,out): the point s units behind that home along the way, and the way sideways.
export function flyway(homes,{front,at=0,turned=false,kind,course}){
 const {clear,high:low,bow,front:ahead,end,roam,climb}=flights[kind],{side:where='back',out=0,up=0,slant=0,wave=0,phase=0}=course||{},high=low+up*climb,m=where==='back'||where==='right'?1:-1,
  // Bends only ever lead further away from the land.
  off=u=>out*roam+Math.abs(slant)*.09*(Math.hypot(u,30)+(slant<0?-u:u))+wave*2.2*(1+Math.sin(u*.045+phase)),
  edge=where==='right'?Math.max(...homes.map(h=>h.x+h.w/2))+end:Math.min(...homes.map(h=>h.x-h.w/2))-end,sign=turned?-1:1,n=Math.ceil((far+42)*2/dense),half=n/2,x=new Float64Array(n+1),z=new Float64Array(n+1),s=new Float64Array(n+1);
 // Where one home reaches far behind the others the way would bend sharply, and whoever flies
 // along it would be thrown around. It takes the deepest within reach, then the mean of
 // that: as far from every home as before, but in one soft bow.
 const deep=where==='back'?eased(Array.from({length:n+1+wide*4},(_,i)=>depthAt(homes,at+sign*(i-wide*2-half)*dense,bow))):null;
 for(let i=0;i<=n;i++){
  const u=sign*(i-half)*dense;
  if(where==='back'){x[i]=at+u;z[i]=front-deep[i]-clear-off(u)}
  else if(where==='front'){x[i]=at+u;z[i]=front+foreOf(homes)+ahead+off(u)}
  else{x[i]=edge+m*off(u);z[i]=front-11+u}
  if(i)s[i]=s[i-1]+Math.hypot(x[i]-x[i-1],z[i]-z[i-1])}
 const zero=s[half],X=new Float64Array(n+1),Z=new Float64Array(n+1);
 // Which way it leads at every point, so that whoever follows it turns without a jerk.
 for(let i=0;i<=n;i++){const a=Math.max(0,i-1),b=Math.min(n,i+1),l=s[b]-s[a];X[i]=(x[b]-x[a])/l;Z[i]=(z[b]-z[a])/l}
 const find=v=>{let a=0,b=n;while(b-a>1){const m=a+b>>1;if(s[m]<=v)a=m;else b=m}return a};
 const line={
  // How far everything moved since, when the player crossed a bridge.
  dx:0,dz:0,
  // From how far the head has come across to how far it has come along the way.
  along(across){const u=clamp(across/dense+half,0,n-.001),i=u|0;return s[i]+(s[i+1]-s[i])*(u-i)-zero},
  place(d,out,side){
   const v=d+zero,i=find(clamp(v,0,s[n])),l=s[i+1]-s[i],u=(v-s[i])/l,c=clamp(u),e=c*c*(3-2*c),f=c*(1-c)*(1-c)*l,g=c*c*(c-1)*l,o=(u-c)*l;
   let dx=X[i]+(X[i+1]-X[i])*c,dz=Z[i]+(Z[i+1]-Z[i])*c;
   out.set(line.dx+x[i]+(x[i+1]-x[i])*e+X[i]*f+X[i+1]*g+dx*o,high+26*soft(clamp((Math.abs(d)-52)/75)),line.dz+z[i]+(z[i+1]-z[i])*e+Z[i]*f+Z[i+1]*g+dz*o);const h=Math.hypot(dx,dz)||1;dx/=h;dz/=h;
   // Sideways points away from the homes whichever way they fly.
   side?.set(dz*sign*m,0,-dx*sign*m);return out
  }
 };return line
}
// Of the homes in which somebody is, everybody picks the same one to time the flight
// by: the first by id. homes: [{id,x,busy}], the player's own place first.
export function timedBy(homes){return homes.filter((h,i)=>!i||h.busy).reduce((a,b)=>b.id<a.id?b:a)}
