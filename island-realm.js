import * as T from './three.module.min.js?v=cbd18e078b50';
import {grade,place,tilt} from './clay.js?v=cbd18e078b50';
import {homes} from './island-homes.js?v=cbd18e078b50';

// The land and the home of ranks 3 to 5. Each rank is another place, and not
// the same meadow with more things on it:
//  3 a manor on a hill, two waterfalls run down to ponds
//  4 a castle on two walled terraces
//  5 a palace on an island that floats in the sky
// A position is a constant plus a multiple of rx, as in pet-islands.js.
const tau=Math.PI*2,sides=[-1,1],gold=[0xe0962a,0xffeaa6];
// Terraces are ellipses around the same point: half width as a share of rx,
// half depth as a share of rz, height of the top.
const back=-.7,steps={3:[[.66,.34,.7]],4:[[.76,.42,.5],[.58,.3,1.02]],5:[[.78,.43,.55],[.6,.31,1.15]]};
export const terraces=rank=>steps[rank]||[];
// The height of the ground at a share of rx and rz.
export const groundAt=(rank,x,z)=>terraces(rank).reduce((y,[w,d,h])=>(x/w)**2+((z-back)/d)**2<1?h:y,0);
// Where a pet stops when its building stands on a terrace: in front of the wall.
export const footOf=(rank,x,z)=>groundAt(rank,x,z)?back+terraces(rank)[0][1]+.08:z;
export const palaceZ=rz=>rz*back;
export const falls=[.44,-.44];

const styles=[
 {wall:[0xe9cf9e,0xfffbec],roof:{3:[0xb5321f,0xff8d57],4:[0x2455b8,0x86c8ff],5:[0xe34f7c,0xffc2cf]},trim:0xf6b545,cap:'cone',lit:0xffe08a,rock:[0x7d6a5a,0xcbb79a],brick:[0xc9bda6,0xf5ecd8],turf:0x8fd04a,edge:[0x3f9a37,0xb7e65a]},
 {wall:[0xf0b8c4,0xfff6f2],roof:{3:[0xe0607c,0xffc8c0],4:[0x7c55d8,0xecc4ff],5:[0x1a9fc0,0xb8fff2]},trim:0xffd27a,cap:'shell',lit:0xfff3c8,rock:[0xb98a68,0xf5d8a4],brick:[0xf0c5cf,0xfff3f0],turf:0xffe6b0,edge:[0xd9a765,0xfff2cb]},
 {wall:[0xd9a05a,0xffeac0],roof:{3:[0x1c6a64,0x84e0c0],4:[0x2c4a96,0x9cc8f4],5:[0xa81c2c,0xff7a58]},trim:0xf2a93a,cap:'eaves',lit:0xffd977,rock:[0x7b5a4a,0xc99a70],brick:[0xc48e5e,0xf6d9a8],turf:0xf0ae45,edge:[0xc06a22,0xffce5c]},
 {wall:[0x6c78d2,0xdfe4ff],roof:{3:[0x35409f,0x8fa2ff],4:[0x6a35b4,0xdc9cff],5:[0x3a2a94,0x8c7dff]},trim:0xffc95a,cap:'dome',lit:0xffe79a,rock:[0x4c4690,0xa79cf0],brick:[0x8f86dc,0xd8d2ff],turf:0x9c8ae8,edge:[0x5a48ae,0xc0b0ff]}
];
const foliage=[[0x2f8a34,0xb6e84a],[0x2f9c46,0xa9e052],[0xc23f18,0xffc23c],[0x4a3a9c,0xc7a2ff]];

export function realm({island,solid,light,leaf,stone,tile,gild,rail,puff,cliff,fall,index,rx,rz,rank,lite,q,shadow}){
 const s=styles[index],night=index===3,autumn=index===2,aqua=index===1,top=rank===5,levels=terraces(rank);
 const pz=palaceZ(rz),base=levels.at(-1)[2],roof=s.roof[rank];
 const starAt=(x,y,z,r,color,m)=>{
  const shape=new T.Shape();
  for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.46:r;shape[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}
  light.solid(new T.ExtrudeGeometry(shape,{depth:r*.28,bevelEnabled:false}),color,place(x,y,z,0,1,m))
 };
 const golden=(from,to)=>grade(...gold,from,to);

 // The terraces. Rock under grass, then masonry, then marble with gold.
 levels.forEach(([w,d,h],n)=>{
  const floor=n?levels[n-1][2]:0,count=lite?56:84,rows=lite?4:6;
  const bump=a=>rank===3?1+.018*Math.sin(5*a)+.012*Math.sin(9*a+1):1;
  const at=(a,q,y,p)=>p.set(rx*w*q*bump(a)*Math.sin(a),y,rz*back+rz*d*q*bump(a)*Math.cos(a));
  if(rank===3)cliff.surface(count,rows,(u,v,p)=>at(u*tau,1.035-.035*v+.03*Math.sin(u*tau*11+v*5)*Math.sin(v*Math.PI),-.03+(h-.04)*v,p),grade(...s.rock,-.1,h));
  else{
   // Piers stand out of a wall of laid stone.
   const piers=lite?15:22;
   stone.surface(piers*4,4,(u,v,p)=>{const out=(Math.round(u*piers*4)%4)<2?.03:0;at(u*tau,1.02+out-.03*v,floor-.03+(h-floor-.04)*v,p)},(p,u,v)=>{const c=new T.Color(s.brick[(Math.round(u*piers*4)%4)<2?1:0]);if(top)c.lerp(new T.Color(0xffffff),.45);return c.multiplyScalar(.82+.18*v)})
  }
  // A hedge crowns the hill. Masons lay a moulded edge instead.
  const rim=[[1.0,h-.13],[1.05,h-.07],[1.045,h+.02],[.99,h+.05],[.93,h+.012]];
  (rank===3?leaf:top?gild:stone).surface(count,4,(u,v,p)=>{const [q,y]=rim[Math.round(v*4)],t=u*tau;at(t,q+(rank===3?.012*Math.sin(t*31)+.01*Math.sin(t*19):0),y-(rank===3&&v<.3?.11*(.5+.5*Math.sin(t*17)*Math.sin(t*5+1)):0)+(rank===3&&v===.5?.05+.03*Math.sin(t*23):0),p)},
   rank===3?grade(...s.edge,h-.2,h+.07):top?golden(h-.08,h+.05):grade(s.brick[0],0xffffff,h-.08,h+.05));
  solid.surface(count,1,(u,v,p)=>at(u*tau,.94*v+.0001,h+.012,p),top||n?new T.Color(s.brick[1]).lerp(new T.Color(s.turf),n?.15:.75):s.turf,null,true,true);
  // A balustrade with lamps, open in front for the stair.
  if(rank>3){
   const posts=lite?10:12,paint=top?golden(-.02,.3):grade(s.brick[0],0xffffff,-.05,.3);
   for(let i=0;i<posts;i++){
    const a=.36+(tau-.72)*i/(posts-1);
    if(Math.cos(a)<-.55)continue;
    const m=place(rx*w*Math.sin(a),h,rz*back+rz*d*Math.cos(a));
    (top?gild:stone).lathe([[.1,0],[.1,.045],[.072,.07],[.068,.27],[.1,.3],[.1,.335],[.04,.36],[.001,.37]],paint,m,10);
    light.ball(0,.44,0,.075,.085,.075,s.lit,m,10)
   }
   for(const side of sides){
    const along=(u,p,y,out=0)=>{const a=side*(.36+1.8*u);p.set(rx*w*Math.sin(a)+out*Math.sin(a),h+y,rz*back+rz*d*Math.cos(a)+out*Math.cos(a))};
    rail.surface(lite?26:40,1,(u,v,p)=>along(u,p,.03+.215*v),top?golden(h-.05,h+.24):grade(s.brick[0],0xffffff,h-.1,h+.22),null,false,side>0);
    (top?gild:stone).surface(lite?26:40,4,(u,v,p)=>along(u,p,.265+.026*Math.sin(v*tau),.04*Math.cos(v*tau)),top?golden(h+.23,h+.29):grade(s.brick[1],0xffffff,h+.23,h+.28),null,false,side>0)
   }
   // Clipped trees and beds of flowers between the lamps.
   for(const side of sides)for(const [a,q,r] of n?[[.95,.86,.13]]:[[.52,.86,.15],[1.16,.9,.17]]){
    const m=place(side*rx*w*q*Math.sin(a),h,rz*back+rz*d*q*Math.cos(a));
    (top?gild:stone).lathe([[.09,0],[.13,.12],[.14,.16],[.1,.16]],top?golden(0,.16):grade(s.brick[0],0xffffff,0,.16),m,10);
    solid.tube([[0,.14,0],[0,.36,0]],()=>.02,0x8a5a3a,m,5,1);
    leaf.crown([[0,.3+r,0,r],[0,.44+r*2,0,r*.72],[0,.52+r*2.9,0,r*.46]],...foliage[index],m,11)
   }
  }
 });

 // The great stair down to the clearing, one flight for each terrace.
 levels.forEach(([,d,h],n)=>{
  const floor=n?levels[n-1][2]:0,zf=rz*(back+d),count=Math.round((h-floor)/.1),wide=(rank===3?1:1.25)-n*.18;
  for(let i=0;i<count;i++)(rank===3?solid:stone).plank(0,floor+(h-floor)*(i+.5)/count,zf+.06+.095*(count-1-i),wide,(h-floor)/count+.03,.2,p=>{const lap=(p.y-floor)*count/(h-floor)-i;return (top?grade(0xf3dcb0,0xffffff,floor,h):grade(s.brick[0],s.brick[1],floor-.4,h))(p).multiplyScalar(lap>.8?1:.6+.16*Math.max(0,lap))},null,.02);
  // A carpet with golden hems lies on every step.
  if(rank>3)for(let i=0;i<count;i++){
   const y=floor+(h-floor)*(i+1)/count+.018,z=zf+.06+.095*(count-1-i);
   solid.box(0,y,z,.42,.018,.212,grade(roof[0],roof[1],floor-.5,h));solid.box(0,y-.05,z+.1,.42,.1,.018,grade(roof[0],roof[1],floor-.3,h+.3));
   for(const side of sides)gild.box(side*.2,y+.006,z,.03,.018,.214,gold[1])
  }
  // Its banisters run down with the steps.
  if(rank>3)for(const side of sides){
   const x=side*(wide/2+.02),z0=zf+.02,z1=zf+.12+.095*count,run=(u,p,y,dx=0)=>p.set(x+dx,floor+(h-floor)*(1-u)+y,z0+(z1-z0)*u);
   rail.surface(14,1,(u,v,p)=>run(u,p,.02+.2*v),top?golden(floor,h):grade(s.brick[0],0xffffff,floor-.3,h),null,false,side<0);
   (top?gild:stone).surface(10,4,(u,v,p)=>run(u,p,.235+.026*Math.sin(v*tau),.045*Math.cos(v*tau)*side),top?golden(floor,h+.2):grade(s.brick[1],0xffffff,floor,h),null,false,side<0)
  }
  for(const side of sides){
   const m=place(side*(wide/2+.12),floor,zf+.12+.095*count);
   (top?gild:rank===3?cliff:stone).lathe([[.13,0],[.13,.05],[.09,.09],[.085,.3],[.13,.34],[.12,.38],[.001,.4]],top?golden(0,.3):rank===3?grade(...s.rock,0,.34):grade(s.brick[0],0xffffff,0,.34),m,10);
   light.ball(0,.49,0,.1,.11,.1,s.lit,m,10)
  }
 });

 // Two falls leap from the terrace into round ponds.
 const [w1,d1,h1]=levels[0],water=night?[0x6f8cff,0xd9e6ff]:[0x55c8f0,0xeafcff];
 for(const x of falls){
  const a=Math.asin(x/w1),z=rz*(back+d1*Math.cos(a)),m=place(rx*x,0,z);
  fall.surface(6,7,(u,v,p)=>p.set((u-.5)*(.42+.12*v),h1+.05-(h1+.02)*v*v,.02+.2*Math.sin(v*1.5)),(p,u,v)=>new T.Color(water[1]).lerp(new T.Color(water[0]),.55*Math.abs(Math.sin(u*9+v))*(1-.6*v)),m,false,true);
  light.surface(lite?16:24,1,(u,v,p)=>p.set(.5*v*Math.sin(u*tau),.03,.34+.3*v*Math.cos(u*tau)),(p,u,v)=>new T.Color(water[1]).lerp(new T.Color(water[0]),v),m,true,true);
  for(let i=0;i<9;i++){const b=i*tau/9+.2;cliff.ball(.54*Math.sin(b),.04,.34+.34*Math.cos(b),.1+.03*(i%2),.08,.09,grade(...(rank===3?s.rock:s.brick),-.02,.12),m,7)}
  light.crown([[-.13,.05,.22,.08],[.02,.06,.25,.1],[.16,.05,.22,.08]],water[1],0xffffff,m,7)
 }

 shadow(0,pz,3.2,2);
 homes({stuff:{leaf,stone,tile,gild,rail,cliff},solid,light,island,index,rank,lite,q,shadow,at:{m:place(0,base,pz),k:1,x:0,y:base,z:pz}});

 // Banners on the first terrace.
 if(rank>3)for(const side of sides){
  const m=place(side*(.62+rx*.3),h1,rz*(back+d1*.72)),cloth=new T.Shape();
  gild.lathe([[.07,0],[.035,.07],[.028,1.5]],golden(0,1.5),m,7);gild.ball(0,1.55,0,.06,.06,.06,gold[1],m,7);gild.plank(side*.25,1.43,.01,.5,.03,.03,gold[1],m,.006);
  cloth.moveTo(0,0);cloth.lineTo(.42,0);cloth.lineTo(.42,-.8);cloth.lineTo(.21,-.64);cloth.lineTo(0,-.8);
  const flag=new T.ExtrudeGeometry(cloth,{depth:.02,bevelEnabled:false});flag.translate(side<0?-.46:.04,1.42,0);
  solid.solid(flag,grade(...roof,.6,1.5),m);starAt(side*.25,1.05,.03,.13,0xffe9a3,m)
 }
 if(!top)return;

 // Rank 5. The island tears loose from the sea: a keel of rock with crystals,
 // falls over its edge, and clouds that carry it.
 const wob=a=>1+.011*Math.sin(3*a+.8)+.011*Math.sin(5*a+2.1)+.006*Math.sin(11*a);
 const keel=[[.93,-.1],[1.0,-.45],[.99,-.95],[.9,-1.5],[.72,-2.05],[.45,-2.6],[.12,-3.1],[.001,-3.2]];
 cliff.surface(lite?56:84,keel.length-1,(u,v,p)=>{
  const a=u*tau,n=Math.round(v*(keel.length-1)),[q,y]=keel[n],k=q*wob(a)*(1+(n&&n<6?.05*Math.sin(a*13+n*2)+.035*Math.sin(a*23+n):0));
  p.set(rx*k*Math.sin(a),y+(n>1?.12*Math.sin(a*9+n):0),rz*k*Math.cos(a))
 },(p,u,v)=>new T.Color(s.rock[1]).lerp(new T.Color(s.rock[0]),Math.min(1,v*1.25)),null,true,true);
 const gems=[[0x37b56a,0xc8ffb0],[0x2f9fe0,0xb8fbff],[0xf0762a,0xffe08a],[0x8a5be0,0xf2c4ff]][index];
 for(let i=0;i<11;i++){
  const a=-1.5+i*.3,h=.5+.32*(i%3),g=new T.ConeGeometry(.13+.03*(i%2),h,6);g.translate(0,-h/2,0);
  light.solid(g.toNonIndexed(),grade(gems[1],gems[0],-h,0),tilt(rx*.93*Math.sin(a),-1.05-.22*(i%3),rz*.93*Math.cos(a),-.25*Math.cos(a),0,.25*Math.sin(a)))
 }
 for(const a of [-1.02,-.5,.5,1.02]){
  const wide=Math.abs(a)<.7?.5:.36,m=place(rx*1.0*Math.sin(a),0,rz*1.0*Math.cos(a));
  fall.surface(6,9,(u,v,p)=>p.set((u-.5)*wide*(1+.35*v),.03-2.7*v*v-.02,.03+.24*Math.sin(Math.min(1,v*2)*1.57)),(p,u,v)=>new T.Color(water[1]).lerp(new T.Color(water[0]),.5*Math.abs(Math.sin(u*9+v*2))),m,false,true)
 }
 const cloud=night?[0x7a68d8,0xe8dcff]:autumn?[0xff9f7a,0xfff2d8]:aqua?[0xe9a8dc,0xffffff]:[0x9fd0f6,0xffffff];
 // Clouds are thin at the edge, so the far ones are laid down first.
 const bank=[];
 const flock=lite?13:15;
 for(let i=0;i<flock;i++){
  const a=i*tau/flock+.2,front=Math.cos(a)>0,q=front?1.05:1.14;
  bank.push([Math.sin(a)*q,front?-2.5+.3*(i%3):-1.35,Math.cos(a)*q,.52+.14*(i%3),i])
 }
 for(const [x,y,z,r,i] of bank.sort((a,b)=>a[2]-b[2]))puff.crown([[r*.34,r*.5,-.12,r*.72],[-r*.46,r*.38,-.08,r*.66],[r*1.75,-.14,-.06,r*.56],[-r*1.7,-.16,-.06,r*.54],[r*1.02,-.06,-.02,r*.86],[-r*1.04,-.08,0,r*.84],[0,0,.06,r*1.18]],...cloud,place(rx*x,y,rz*z,(i%5-2)*.12),9)
}
