// How each fish finds its own way through the tank. A fish has habits of its
// own, drawn once from its key, and swims one leg after another: a long curve,
// a loop, a dash and a glide, a climb, a rest, a look at the reef, or a while
// beside a friend. No two fish share the same legs, pace or rhythm, so the
// school never moves as one body.
export const CRUISE=0,LOOP=1,DASH=2,CLIMB=3,REST=4,BROWSE=5,FOLLOW=6;
const tau=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The share of each leg for the six habits, in the order of the constants.
const customs=[
 [7,2,1,2,1,1,0], // roams from wall to wall
 [2,6,0,1,2,1,0], // likes to circle
 [3,1,6,1,2,0,0], // darts and glides
 [2,2,0,6,1,0,0], // climbs and dives
 [2,1,0,1,5,2,0], // drifts and rests
 [2,1,1,1,2,5,0]  // noses around the reef
];
// The three natures of the fish book: lively, shy and friendly.
const cruise=[.52,.29,.43],friendly=[.6,.4,3.2];

export function habits(f,nature){
 let seed=(f.key*7919+f.id*104729+17)%2147483646+1;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647),span=(a,b)=>a+(b-a)*rand();
 rand();rand();
 // Neighbours in the list always start from a different habit.
 const kind=nature===1?[4,5,1,3][(f.key+f.id)%4]:nature===0?[2,0,3,1][(f.key+f.id)%4]:(f.key+f.id)%6;
 return {kind,nature,pace:cruise[nature]*span(.74,1.36),beat:span(.82,1.34),turn:span(.65,1.35),
  weave:span(.16,.62),bob:span(.05,.2),depth:span(-1.1,1.1),level:nature===1?span(.02,.42):span(.12,.98),
  slow:span(.21,.47),quick:span(.63,1.15),at:rand()*tau,
  legs:customs[kind].map((n,leg)=>leg===FOLLOW?friendly[nature]:n*span(.7,1.3))}
}

// Choose what a fish does next. `sea` describes the water it may use:
// {limit,low,high,decor,reach,friend}. The leg is written onto the fish.
export function nextLeg(a,sea,now,random=Math.random){
 const {habit:h}=a,{limit,low,high}=sea,span=(x,y)=>x+(y-x)*random(),tall=high-low;
 const friend=sea.friend?.(a),weights=h.legs.map((n,leg)=>leg===a.leg&&leg!==CRUISE?n*.35:leg===FOLLOW&&!friend||leg===BROWSE&&!sea.decor.length?0:n);
 // A tired or hungry fish keeps to slow legs.
 if(a.hunger)for(const leg of [LOOP,DASH,CLIMB,BROWSE,FOLLOW])weights[leg]=0;
 let at=random()*weights.reduce((x,y)=>x+y,0),leg=weights.findIndex(n=>(at-=n)<0);
 if(leg<0)leg=CRUISE;
 const heading=Math.abs(a.dx)>.05?Math.sign(a.dx):Math.cos(a.turn)>=0?1:-1;
 // Turn at a wall. In open water most fish keep their way.
 const way=heading*a.x>limit*.6?-heading:random()<.2?-heading:heading;
 const height=()=>low+tall*clamp(h.level+span(-.34,.34),.03,.97);
 a.leg=leg;a.began=now;a.side=random()<.5?-1:1;a.mate=null;a.bend=span(.7,1.5)*a.side;
 a.tz=clamp(h.depth*.5+span(-1.2,1.2),-1.4,1.4);
 if(leg===LOOP){
  // Around a point beside the fish, mostly through the depth of the tank.
  a.ring=span(.5,1.05)*Math.min(1.25,limit*.42);
  a.cx=clamp(a.x,-limit+a.ring,limit-a.ring);a.cy=clamp(a.y+span(-.3,.3),low+.2,high-.2);a.cz=clamp(a.z-a.side*a.ring*.8,-.7,.7);
  a.start=Math.atan2(a.z-a.cz,a.x-a.cx);a.rise=span(-.32,.32);
  a.until=now+span(.8,1.9)*tau*a.ring/(h.pace*1.05)
 }else if(leg===DASH){
  a.tx=clamp(a.x+way*span(.35,.8)*limit,-limit,limit);a.ty=clamp(a.y+span(-.6,.6),low,high);a.until=now+span(1.9,3.6)
 }else if(leg===CLIMB){
  const up=a.y<low+tall*span(.35,.65);
  a.tx=clamp(a.x+way*span(.12,.4)*limit,-limit,limit);a.ty=up?low+tall*span(.72,1):low+tall*span(0,.28);a.until=now+span(6,11)
 }else if(leg===REST){
  a.tx=clamp(a.x+way*span(.1,.35),-limit,limit);a.ty=clamp(a.y+span(-.2,.2),low,high);a.tz=a.z;a.until=now+span(2.6,6.5)
 }else if(leg===BROWSE){
  const spot=sea.decor[Math.floor(random()*sea.decor.length)];
  a.tx=clamp(spot.x*sea.reach+a.side*span(.2,.6),-limit,limit);a.ty=low+tall*span(0,.16);a.tz=clamp(spot.z+span(-.2,.4),-1.4,1.4);a.until=now+span(7,13)
 }else if(leg===FOLLOW){
  // Beside, behind, above or below, and never for long.
  a.mate=friend;a.ox=span(-.9,.35);a.oy=span(-.6,.6);a.oz=span(.25,.8)*a.side;a.until=now+span(4,9)
 }else{
  a.tx=clamp(a.x+way*span(.5,1.25)*limit,-limit,limit);a.ty=height();a.until=now+span(8,17)
 }
}

const out={x:0,y:0,z:0,speed:0,near:false};
// The way a fish wants to go at this moment, as an offset and a speed.
export function wish(a,now){
 const {habit:h,leg}=a,age=now-a.began;
 let x=a.tx-a.x,y=a.ty-a.y,z=a.tz-a.z,pace=h.pace;
 // Strokes come and go in a rhythm of two waves that never line up.
 pace*=1+.24*Math.sin(now*h.quick+h.at)+.16*Math.sin(now*h.slow*1.7+h.at*2.3);
 if(leg===LOOP){
  const q=a.start+a.side*(age*h.pace*1.05/a.ring+.55);
  x=a.cx+a.ring*Math.cos(q)-a.x;y=a.cy+a.rise*Math.sin(q*.5)-a.y;z=a.cz+a.ring*Math.sin(q)-a.z;pace*=1.08
 }else if(leg===FOLLOW&&a.mate){
  const b=a.mate,c=Math.cos(b.turn),gap=(a.root.scale.x+b.root.scale.x)*.8;
  x=b.x+c*a.ox*gap*1.4-a.x;y=b.y+a.oy*gap-a.y;z=clamp(b.z+a.oz*gap,-1.4,1.4)-a.z;
  pace*=clamp(Math.hypot(x,y,z)*1.1,.5,1.5)
 }else if(leg===DASH)pace*=.4+2.2*Math.exp(-age*1.5)*Math.min(1,age*7);
 else if(leg===REST)pace*=.26;
 else if(leg===BROWSE&&Math.hypot(x,y,z)<.8)pace*=.34;
 const d=Math.hypot(x,y,z);
 out.near=leg!==LOOP&&leg!==FOLLOW&&leg!==REST&&d<.42;
 // A swing to the side bends every straight line, each fish in its own way.
 const swing=h.weave*a.bend*(Math.sin(now*h.slow+h.at)+.45*Math.sin(now*h.quick*.8+h.at*1.7))*Math.min(1,d*.8);
 const c=Math.cos(swing),s=Math.sin(swing);
 out.x=x*c-z*s*.6;out.z=z*c+x*s*.6;
 out.y=y+(leg===CLIMB?0:x*s*.3)+h.bob*Math.sin(now*h.quick*.7+h.at);
 out.speed=pace*Math.min(1,.42+d*.8);
 return out
}
