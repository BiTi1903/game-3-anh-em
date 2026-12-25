import * as T from './three.module.min.js?v=8c9e1f82ed54';
import {grade,place,tilt} from './clay.js?v=8c9e1f82ed54';
import {group} from './models.js?v=8c9e1f82ed54';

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
 {wall:[0xf0b8c4,0xfff6f2],roof:{3:[0xe8597c,0xffb9b0],4:[0x7c55d8,0xe5b8ff],5:[0x1fa8c4,0xb0fff2]},trim:0xffd27a,cap:'shell',lit:0xfff3c8,rock:[0xb98a68,0xf5d8a4],brick:[0xf0c5cf,0xfff3f0],turf:0xffe6b0,edge:[0xd9a765,0xfff2cb]},
 {wall:[0xd9a05a,0xffeac0],roof:{3:[0x9c2a1c,0xf36f3c],4:[0xb01f2e,0xff6a4a],5:[0x13786c,0x6fe0b8]},trim:0xf2a93a,cap:'eaves',lit:0xffd977,rock:[0x7b5a4a,0xc99a70],brick:[0xc48e5e,0xf6d9a8],turf:0xf0ae45,edge:[0xc06a22,0xffce5c]},
 {wall:[0x6c78d2,0xdfe4ff],roof:{3:[0x35409f,0x8fa2ff],4:[0x6a35b4,0xdc9cff],5:[0x3a2a94,0x8c7dff]},trim:0xffc95a,cap:'dome',lit:0xffe79a,rock:[0x4c4690,0xa79cf0],brick:[0x8f86dc,0xd8d2ff],turf:0x9c8ae8,edge:[0x5a48ae,0xc0b0ff]}
];
const foliage=[[0x2f8a34,0xb6e84a],[0x2f9c46,0xa9e052],[0xc23f18,0xffc23c],[0x4a3a9c,0xc7a2ff]];

export function realm({island,solid,light,leaf,stone,tile,gild,rail,puff,cliff,fall,index,rx,rz,rank,lite,shadow,pearlOf}){
 const s=styles[index],night=index===3,autumn=index===2,aqua=index===1,top=rank===5,levels=terraces(rank);
 const pz=palaceZ(rz),base=levels.at(-1)[2],roof=top?s.roof[5]:s.roof[rank],wall=top?[s.wall[0],0xffffff]:s.wall;
 const seg=lite?16:24;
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

 // One kit for walls and four kinds of roofs.
 const cap=(y,r,h,m,kind=s.cap)=>{
  if(kind==='cone'){
   tile.lathe([[.86,-.03],[1.4,-.1],[1.4,-.05],[1.17,.05],[.93,.2],[.68,.42],[.42,.68],[.2,.88],[.05,1]].map(([q,t])=>[r*q,y+h*t]),grade(...roof,y-.12*h,y+h*.8),m,lite?16:24);
   gild.hoop(0,y-.085*h,0,r*1.4,.018+r*.02,golden(y-.12*h,y),m,true,lite?14:22);
   gild.lathe([[.09,.95],[.12,1],[.05,1.05],[.1,1.1],[.04,1.16],[.001,1.36]].map(([q,t])=>[r*q,y+h*t]),golden(y+h*.9,y+h*1.2),m,8)
  }else if(kind==='shell'){
   tile.surface(lite?24:36,8,(u,v,p)=>{const q=Math.cos(v*1.5)*(1+.35*Math.sin(v*3)*(1-v)),rib=1+.07*Math.cos(u*tau*9);p.set(r*1.1*q*rib*Math.sin(u*tau),y+h*.86*v,r*1.1*q*rib*Math.cos(u*tau))},(p,u,v)=>grade(...roof,y-.05,y+h*.8)(p,u,v).lerp(new T.Color(0xffffff),.28*Math.max(0,Math.cos(u*tau*9))),m);
   gild.hoop(0,y,0,r*1.12,.02+r*.03,golden(y-.03,y+.04),m,true,lite?16:24);
   for(let i=0;i<9;i++){const a=i*tau/9;solid.ball(r*1.16*Math.sin(a),y+.03,r*1.16*Math.cos(a),r*.09,r*.09,r*.09,grade(0xe2b8e6,0xffffff,y-.04,y+.06),m,6)}
   solid.ball(0,y+h*.95,0,r*.26,r*.26,r*.26,grade(0xe2b8e6,0xffffff,y+h*.8,y+h),m,11);
   gild.lathe([[r*.2,y+h*.8],[r*.26,y+h*.84],[r*.2,y+h*.88]],golden(y+h*.78,y+h*.9),m,9)
  }else if(kind==='eaves'){
   for(let i=0;i<2;i++){
    const q=1-i*.42,yy=y+i*h*.42,rows=[[1.2,.02],[1.52,-.02],[1.5,.03],[1.2,.07],[.92,.14],[.66,.28],[.5,.42]];
    const lift=(t,k)=>.2*r*Math.abs(Math.cos(t*3))**7*Math.max(0,(k-.8)/.7);
    tile.surface(24,6,(u,v,p)=>{const t=u*tau,[k,c]=rows[Math.round(v*6)],e=1+.06*Math.abs(Math.cos(t*3))**7;p.set(k*e*r*q*Math.sin(t),yy+h*c+lift(t,k),k*e*r*q*Math.cos(t))},grade(...roof,yy-.05,yy+h*.4),m);
    for(let j=0;j<6;j++){
     const t=j*tau/6;
     gild.tube(rows.slice(2).map(([k,c])=>{const e=1.06*k*r*q;return [e*Math.sin(t),yy+h*c+lift(t,k)+.015,e*Math.cos(t)]}),()=>.018+r*.012,golden(yy,yy+h*.4),m,5,lite?3:6);
     if(!lite)gild.ball(1.62*r*q*Math.sin(t),yy+.24*r,1.62*r*q*Math.cos(t),r*.06,r*.08,r*.06,gold[1],m,6)
    }
    if(!i)stone.lathe([[r*.62,yy+h*.3],[r*.6,yy+h*.46]],grade(...wall,yy+h*.2,yy+h*.5),m,14)
   }
   gild.lathe([[r*.2,y+h*.8],[r*.24,y+h*.85],[r*.08,y+h*.92],[r*.15,y+h*.98],[r*.05,y+h*1.06],[.001,y+h*1.24]],golden(y+h*.8,y+h*1.1),m,9)
  }else{
   tile.lathe([[r*.96,y-.02],[r*1.14,y+h*.18],[r*1.1,y+h*.3],[r*.9,y+h*.47],[r*.55,y+h*.63],[r*.2,y+h*.76],[.001,y+h*.95]],grade(...roof,y,y+h*.8),m,seg);
   gild.hoop(0,y,0,r*1.02,.02+r*.03,golden(y-.03,y+.04),m,true,lite?16:24);
   for(let i=0;i<6;i++){const a=i*tau/6;gild.tube([[1.0,0],[1.17,.18],[1.05,.4],[.64,.61],[.2,.78]].map(([q,t])=>[r*q*Math.sin(a),y+h*t,r*q*Math.cos(a)]),()=>r*.035,gold[1],m,5,6)}
   starAt(0,y+h*1.05,-.02,r*.32,0xffe9a3,m)
  }
 };
 // A lit window in a golden frame, with a sill.
 const pane=(y,z,w,h,m)=>{
  gild.arch(0,y-.03,z,w*1.36,h*1.16,.02,golden(y-.1,y+h),m);light.arch(0,y,z+.018,w,h,.02,(p)=>new T.Color(s.lit).lerp(new T.Color(0xffa94a),.45*Math.max(0,1-(p.y-y)/h)),m);
  if(!lite)for(const [b,c,d] of [[h*.45,w*.09,h*.9],[h*.5,w,w*.09]])gild.box(0,y+b,z+.045,c,d,.012,gold[0],m);
  if(!lite)gild.box(0,y-.04,z+.04,w*1.6,.03,.07,golden(y-.06,y),m)
 };
 const tower=(x,y,z,r,h,peak,m,bands=1)=>{
  const q=place(x,y,z,0,1,m);
  stone.lathe([[r*1.2,-.02],[r*1.18,.07],[r*1.02,.13],[r*.99,h*.3],[r*.96,h*.65],[r*.94,h-.12],[r*1.12,h-.03],[r*1.12,h+.02]],grade(...wall,0,h),q,seg);
  gild.lathe([[r*1.1,h-.04],[r*1.18,h-.02],[r*1.2,h+.04],[r*.9,h+.06]],golden(h-.06,h+.05),q,seg);
  if(!lite)for(let i=1;i<=bands;i++)gild.hoop(0,h*i/(bands+1),0,r*.99,.02,golden(h*i/(bands+1)-.03,h*i/(bands+1)+.03),q,true,seg);
  for(let j=0;j<Math.max(1,Math.round(h/.62));j++)for(const a of [-.62,.0,.62]){const t=tilt(0,0,0,0,a,0,q);pane(.24+j*.56,r*.95,r*.3,r*.62,t)}
  cap(h+.04,r,peak,q);
  // A pennant flies from every tower of a castle.
  if(rank>3&&s.cap!=='dome'){
   const y=h+peak*1.2,flag=new T.Shape();flag.moveTo(0,0);flag.quadraticCurveTo(.12,.05,.3,-.05);flag.quadraticCurveTo(.12,-.1,0,-.17);
   gild.lathe([[.012,y-.2],[.01,y+.26]],gold[1],q,5);const cloth=new T.ExtrudeGeometry(flag,{depth:.012,bevelEnabled:false,curveSegments:3});cloth.translate(.01,y+.24,0);
   solid.solid(cloth,grade(...roof,y,y+.3),q)
  }
 };
 const home=place(0,base,pz);
 shadow(0,pz,3.2,2);
 const R=.82;
 const gate=(z,size,m)=>{
  gild.arch(0,.02,z-.03,.74*size,.95*size,.09,golden(0,.9),m);
  for(const side of sides)(top?gild:stone).lathe([[.08,0],[.055,.06],[.05,.6*size],[.085,.66*size],[.085,.7*size]],top?golden(0,.7):grade(s.brick[0],0xffffff,0,.6),place(side*.44*size,.02,z+.04,0,1,m),9);
  solid.arch(0,.02,z+.05,.56*size,.82*size,.05,grade(0x7a3a24,0xc77a44,0,.8),m);
  light.ball(0,.58*size,z+.12,.1*size,.1*size,.02,s.lit,m,10);solid.ball(.16*size,.34*size,z+.13,.035,.035,.035,gold[1],m,6)
 };
 // Buttresses and wings differ for each rank.
 if(rank===3){
  stone.lathe([[R*1.12,-.02],[R*1.1,.12],[R*1.01,.18],[R*.98,.5],[R*.95,1.02],[R*1.02,1.1]],grade(...wall,0,1.1),home,seg+6);
  gild.lathe([[R*1.0,1.05],[R*1.07,1.1],[R*1.07,1.17],[R*.8,1.18]],golden(1.04,1.18),home,seg+6);
  if(!aqua&&!autumn)cap(1.15,R,1.25,home);
  for(const side of sides){
   tower(side*1.2,0,.12,.36,.72,.62,home,0);
   stone.plank(side*.86,.3,.1,.5,.6,.5,grade(...wall,0,.6),home,.02);gild.plank(side*.86,.61,.1,.54,.05,.54,golden(.58,.64),home,.01);
   pane(.4,.97*R,.2,.4,tilt(0,0,0,0,side*.72,0,home));pane(.4,.37,.13,.26,place(side*.82,-.1,0,0,1,home));
   leaf.crown([[side*.6,.12,.86,.17],[side*.8,.1,.74,.14],[side*.45,.08,.95,.12]],...foliage[index],home,10)
  }
  gate(R*.98,.92,home)
 }else{
  const drums=top?[[1.0,.74],[.72,.54],[.48,.4]]:[[.96,.86],[.62,.52]];
  let y=0;
  drums.forEach(([r,h],n)=>{
   const m=place(0,y,0,0,1,home);
   stone.lathe([[r*1.07,-.02],[r*1.06,.08],[r*.98,.12],[r*.96,h*.5],[r*.95,h-.12],[r*1.02,h-.05],[r*.98,h+.02],[.001,h+.03]],grade(...wall,0,h),m,seg+8);
   gild.lathe([[r*1.0,h-.09],[r*1.08,h-.05],[r*1.1,h+.02],[r*.92,h+.035]],golden(h-.1,h+.03),m,seg+8);
   // A ring of columns with lit arches between them.
   const count=n?10:14;
   for(let i=0;i<count;i++){
    const a=(i+.5)*tau/count;if(Math.cos(a)<-.35)continue;
    if(n||Math.cos(a)<.93){const t=tilt(0,0,0,0,a,0,m);const c=place(0,0,r*1.02,0,1,t);stone.lathe([[.058,.08],[.038,.14],[.034,h-.18]],grade(s.brick[1],0xffffff,0,h),c,8);gild.lathe([[.036,h-.2],[.062,h-.12],[.062,h-.08]],golden(h-.2,h-.08),c,8)}
    const b=i*tau/count,t=tilt(0,0,0,0,b,0,m);
    if(n||Math.abs(Math.sin(b))>.3)pane(.17,r*.95,r*(n?.24:.19),h*.5,t)
   }
   y+=h
  });
  const [lr]=drums.at(-1);
  if(!autumn)cap(y+.02,lr*(top?.98:1.02),top?.98:1.0,home);
  gate(1.0,.86,home);
  // Towers stand around the keep. The palace adds a taller pair behind it.
  for(const side of sides){
   tower(side*1.18,0,.34,.27,top?1.15:.98,.66,home);
   tower(side*1.06,0,-.5,.25,top?1.95:1.42,.7,home,2);
   if(top)tower(side*.62,.8,.3,.15,.62,.42,home,0);
   if(top)gild.tube([[side*.95,.5,.36],[side*1.02,.98,.18],[side*.7,1.18,.05]],()=>.04,golden(.5,1.2),home,6,6)
  }
 }

 // What each home is known for grows with it.
 if(index===0){
  const h=rank===3?1.08:top?1.42:1.18,z=rank===3?R+.16:top?.92:.84;
  const rotor=group(island,0,base+h,pz+z);rotor.name='rotor';
  pearlOf.sails(rotor,rank===3?.92:top?.98:.9,top)
 }else if(aqua){
  // The scallop opens behind the house like the tail of a peacock.
  const tall=rank===3?2.1:top?2.55:2.4,m=tilt(0,-.05,-.62,-.1,0,0,home);
  for(const flip of [false,true])solid.surface(lite?57:76,7,(u,v,p)=>{
   const a=(u-.5)*2.9,rib=Math.cos(u*tau*9.5+Math.PI),r=v*tall*(1-.17*Math.abs(a/1.45)**3)*(1+.035*rib*v);
   p.set(Math.sin(a)*r*.86,.05+Math.cos(a)*r,-.4*Math.sin(v*2.5)+.05*rib*v-(flip?.07:0))
  },(p,u,v)=>flip?new T.Color(roof[0]):new T.Color(0xffe6c8).lerp(new T.Color(roof[1]),Math.min(1,v*1.2)).lerp(new T.Color(0xffffff),.5*Math.max(0,Math.cos(u*tau*9.5+Math.PI))*v),m,false,flip);
  if(top)for(let i=0;i<9;i++){const a=(i-4)*.33;solid.ball(Math.sin(a)*tall*.84,.05+Math.cos(a)*tall*.98,-.2,.12,.12,.11,grade(0xe2b8e6,0xffffff,0,tall),m,8)}
  pearlOf.pearl(base+(rank===3?1.5:top?3:2.68),pz+(rank===3?.1:0),rank===3?1.15:1)
 }else if(autumn){
  // The old tree carries its crown over the whole home.
  const h=rank===3?1.95:top?2.18:2.02,q=rank===3?.92:top?1.02:.98,tint=top?[0xc4701a,0xffdf6a]:rank===4?[0xc4361f,0xffb23c]:foliage[2];
  solid.tube([[0,0,-.55],[.1,.9,-.6],[-.05,h*.7,-.55],[0,h,-.4]],v=>.42-.2*v+.25*Math.exp(-v*7),grade(0x6d3520,0xb8733f,0,h),home,12,9);
  if(rank===3)cap(1.15,R*.8,.9,home);else cap(drumsTop(rank),top?.5:.64,top?.62:.6,home);
  for(const side of sides){solid.tube([[0,h*.55,-.55],[side*.7,h*.78,-.5],[side*1.25,h*.86,-.4]],v=>.16-.08*v,grade(0x6d3520,0xb8733f,0,h),home,8,6)}
  const crown=[[0,h+.35,-.5,.72],[-.75,h+.12,-.5,.6],[.77,h+.1,-.5,.6],[-1.32,h-.22,-.42,.48],[1.34,h-.2,-.42,.48],[-.36,h+.68,-.55,.5],[.42,h+.64,-.55,.5]].map(([x,y,z,r])=>[x*q,y,z,r*q]);
  leaf.crown(crown,...tint,home,12);
  for(let i=0;i<9;i++){const x=(i-4)*.33;solid.tube([[x,h-.02-.03*i%2,.02],[x,h-.3-.12*(i%3),.04]],()=>.008,0x6d3520,home,4,1);light.ball(x,h-.36-.12*(i%3),.04,.07,.09,.07,i%2?0xffd15c:0xff8a4a,home,7)}
 }else{
  // The telescope looks out of the dome, and rings turn around the palace.
  const y=rank===3?1.45:top?2.02:1.58,m=tilt(.2,y,.25,.62,0,-.86,home),k=rank===3?1:.78;
  solid.lathe([[.13,-.1],[.14,.3],[.16,.32],[.165,.75],[.2,.77],[.215,1.28],[.24,1.3],[.24,1.4],[.19,1.4]].map(([r,h])=>[r*k,h*k]),(p)=>new T.Color(p.y>1.28*k||Math.abs(p.y-.76*k)<.03?gold[1]:0x5a6fdc),m,14);
  light.ball(0,1.38*k,0,.19*k,.05,.19*k,0x9df4ff,m,12);
  if(rank>3)for(const [r,t,c] of top?[[1.7,-.2,0xffd98a],[1.95,.14,0xc79bff]]:[[1.6,-.18,0xffd98a]]){
   const ring=tilt(0,top?2.0:1.6,0,t*.7,0,t,home);
   for(const flip of [false,true])light.surface(lite?48:72,3,(u,v,p)=>{const q=r+.17*v;p.set(q*Math.sin(u*tau),flip?-.012:.012,q*.8*Math.cos(u*tau))},(p,u,v)=>new T.Color(c).lerp(new T.Color(0xffffff),.7*Math.sin(v*Math.PI)),ring,true,!flip)
  }
 }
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
 const flock=lite?13:19;
 for(let i=0;i<flock;i++){
  const a=i*tau/flock+.2,front=Math.cos(a)>0,q=front?1.05:1.14;
  bank.push([Math.sin(a)*q,front?-2.5+.3*(i%3):-1.35,Math.cos(a)*q,.46+.13*(i%3),i])
 }
 for(const [x,y,z,r,i] of bank.sort((a,b)=>a[2]-b[2]))puff.crown([[r*.34,r*.5,-.12,r*.72],[-r*.46,r*.38,-.08,r*.66],[r*1.75,-.14,-.06,r*.56],[-r*1.7,-.16,-.06,r*.54],[r*1.02,-.06,-.02,r*.86],[-r*1.04,-.08,0,r*.84],[0,0,.06,r*1.18]],...cloud,place(rx*x,y,rz*z,(i%5-2)*.12),lite?9:12)
}
const drumsTop=rank=>rank===5?1.7:1.4;
