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
 // The bed of the river and the way of the cranes, further out than both. See
 // nest-river.js and nest-marvels.js.
 river:{bow:75,clear:18,front:40,end:20,roam:12,climb:5,high:4.5,v:1,c:0,size:1,calls:[]},
 cranes:{bow:75,clear:27,front:42,end:24,roam:8,climb:4,high:11,v:1,c:0,size:1,calls:[]}
};
const far=118,dense=1.5,around=12,sway=18;
// Seconds from the far end to the home, and the way of the head at a moment.
export const headAt=(kind,s)=>{const {v,c}=flights[kind];return s*(v+c*s*s)};
export const halfTime=Object.fromEntries(['dragon','whale'].map(kind=>{let s=0;while(headAt(kind,s)<far)s+=.05;return [kind,s]}));
// How deep the land is at x. The front edges of all homes stand in one line, so the
// depth says where the back ends. homes: [{x,w,d}]. A deep home is passed in a wide
// bow that starts before its neighbour ends.
// far: over how many units that bow goes, long for what runs far behind the homes.
export function depthAt(homes,x,far=sway){
 const xs=homes.map(h=>h.x),left=Math.min(...xs),right=Math.max(...xs);let sum=0,all=0;
 for(const h of homes){
  const out=x<h.x&&h.x===left||x>h.x&&h.x===right?0:Math.abs(x-h.x)-h.w/2-around/2,d=h.d*(1-soft(clamp(out/far))),k=Math.exp(d*.7);
  sum+=d*k;all+=k
 }
 return sum/all
}
// The way past these homes, in the world of the home whose front edge is at `front`.
// at: where the home stands that the flight is timed by. turned: from right to left.
// course: see courseOf; without it straight behind them. place(s,out): the point s units behind that home along the way, and the way sideways.
export function flyway(homes,{front,at=0,turned=false,kind,course}){
 const {clear,high:low,bow,front:ahead,end,roam,climb}=flights[kind],{side:where='back',out=0,up=0,slant=0,wave=0,phase=0}=course||{},high=low+up*climb,m=where==='back'||where==='right'?1:-1,
  // Bends only ever lead further away from the land.
  off=u=>out*roam+Math.abs(slant)*.09*(Math.hypot(u,30)+(slant<0?-u:u))+wave*2.2*(1+Math.sin(u*.045+phase)),
  edge=where==='right'?Math.max(...homes.map(h=>h.x+h.w/2))+end:Math.min(...homes.map(h=>h.x-h.w/2))-end,sign=turned?-1:1,n=Math.ceil((far+42)*2/dense),half=n/2,x=new Float64Array(n+1),z=new Float64Array(n+1),s=new Float64Array(n+1);
 for(let i=0;i<=n;i++){
  const u=sign*(i-half)*dense;
  if(where==='back'){x[i]=at+u;z[i]=front-depthAt(homes,x[i],bow)-clear-off(u)}
  else if(where==='front'){x[i]=at+u;z[i]=front+ahead+off(u)}
  else{x[i]=edge+m*off(u);z[i]=front-11+u}
  if(i)s[i]=s[i-1]+Math.hypot(x[i]-x[i-1],z[i]-z[i-1])}
 const zero=s[half];
 const find=v=>{let a=0,b=n;while(b-a>1){const m=a+b>>1;if(s[m]<=v)a=m;else b=m}return a};
 return {
  // From how far the head has come across to how far it has come along the way.
  along(across){const u=clamp(across/dense+half,0,n-.001),i=u|0;return s[i]+(s[i+1]-s[i])*(u-i)-zero},
  place(d,out,side){
   const v=d+zero,i=find(clamp(v,0,s[n])),l=s[i+1]-s[i],u=(v-s[i])/l,dx=(x[i+1]-x[i])/l,dz=(z[i+1]-z[i])/l;
   out.set(x[i]+dx*l*u,high+26*soft(clamp((Math.abs(d)-52)/75)),z[i]+dz*l*u);
   // Sideways points away from the homes whichever way they fly.
   side?.set(dz*sign*m,0,-dx*sign*m);return out
  }
 }
}
// Of the homes in which somebody is, everybody picks the same one to time the flight
// by: the first by id. homes: [{id,x,busy}], the player's own place first.
export function timedBy(homes){return homes.filter((h,i)=>!i||h.busy).reduce((a,b)=>b.id<a.id?b:a)}
