import * as T from './three.module.min.js?v=41dd4d51fe40';
import {grade,place,tilt} from './clay.js?v=41dd4d51fe40';

// The big pieces of an upgraded island. island-ranks.js dresses the clearing,
// this file makes the island itself grow:
//  2 a garland over the door, beach corners on the sand
//  3 a second islet behind the trees, joined by a bridge
//  4 a third islet, two towers beside the house, a balustrade on the shore
//  5 golden roofs, a gate on the jetty and guests in the sky and the sea
// The same rule holds here: a position is a constant plus a multiple of rx.
const tau=Math.PI*2,sides=[-1,1];
const gold=0xffbf47,goldLight=0xffe9a3,cream=0xfff6dd,wood=[0x8f4c2c,0xd09356];
const styles=[
 {bloom:[0xff7fb0,0xfff6e2,0xffc648],cloth:[0xff6f61,0xfff3dc],ground:[0x3f9a37,0xb7e65a],turf:0x8fd04a,cliff:[0x8a5442,0xc98b5c],stone:[0xd9cbb0,0xfffdf4],bridge:[0x8f5530,0xe0a566]},
 {bloom:[0xff9fb6,0xffffff,0xb7a2ff],cloth:[0x3fb6d8,0xfffbe8],ground:[0xd9a765,0xfff2cb],turf:0xffe9b8,cliff:[0xb08262,0xf0cb8c],stone:[0xf2c3d2,0xffffff],bridge:[0xd98a6a,0xffd9b0]},
 {bloom:[0xff7a3c,0xffd05a,0xe2482f],cloth:[0xc4361f,0xffd27a],ground:[0xc06a22,0xffce5c],turf:0xf0ae45,cliff:[0x7d3f30,0xc0703f],stone:[0xb98a5c,0xffeaca],bridge:[0xa8281f,0xff7a4a]},
 {bloom:[0xffe79a,0xf0c0ff,0x9df0ff],cloth:[0x6a4fd0,0xffe9a3],ground:[0x5a48ae,0xc0b0ff],turf:0x9c8ae8,cliff:[0x3c3278,0x6d5cb6],stone:[0xa79cf0,0xfaf6ff],bridge:[0x4c3f96,0xb8a8ff]}
];
// Where the two islets lie, as [share of rx, depth]. The effects use it too.
export const islets=[[.88,-4.35],[-.88,-4.35]];

export function grand({solid,light,index,rx,rz,lz,k,rank,lite,shadow}){
 const aqua=index===1,autumn=index===2,night=index===3,look=styles[index];
 const home=place(0,0,lz,0,k),top=rank===5;
 const star=(x,y,z,r,color,m)=>{
  const s=new T.Shape();
  for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.46:r;s[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}
  light.solid(new T.ExtrudeGeometry(s,{depth:r*.28,bevelEnabled:false}),color,place(x,y,z,0,1,m))
 };
 const bloom=(x,y,z,r,color,m)=>{
  for(let i=0;i<5;i++)solid.ball(x+r*.8*Math.cos(i*1.257),y+r*.8*Math.sin(i*1.257),z,r*.62,r*.62,r*.4,color,m,5);
  (night?light:solid).ball(x,y,z+r*.35,r*.45,r*.45,r*.3,night?goldLight:gold,m,5)
 };
 const bush=(x,y,z,s,m)=>solid.crown([[x,y+.1*s,z,.2*s],[x-.18*s,y+.07*s,z+.05*s,.15*s],[x+.18*s,y+.07*s,z+.04*s,.15*s]],night?0x5b4ab4:autumn?0xc4561f:0x3f9a33,night?0xb79cff:autumn?0xffb63e:0xc6e94e,m,8);
 const awning=(x,y,z,r,h,m,lobes=10)=>solid.surface(lite?20:30,3,(u,v,p)=>{
  const q=[1,.96,.55,.001][Math.round(v*3)],hem=v<.1?-.06*Math.abs(Math.sin(u*tau*lobes/2)):0;
  p.set(x+r*q*Math.sin(u*tau),y+h*[0,.16,.72,1][Math.round(v*3)]+hem,z+r*q*Math.cos(u*tau))
 },(p,u)=>new T.Color(look.cloth[Math.floor(u*lobes+.01)%2]),m);

 // Rank 2. Blossoms climb over the door.
 if(!aqua){
  const [r,y,z]=autumn?[.62,.62,1.2]:[.62,.42,1.06],m=place(0,0,0,0,1,home);
  for(const s of sides)solid.tube([[s*r,y-.42,z],[s*(r+.02),y+.1,z],[s*r*.75,y+.5,z],[0,y+.72,z]],()=>.05,night?grade(0x5a48ae,0xc0b0ff,0,1):grade(0x2f7a34,0x7fc04a,0,1),m,6,6);
  for(let i=0;i<13;i++){
   const a=(i-6)*.27,d=.03*Math.sin(i*2.4);
   bloom((r+d)*Math.sin(a),y+(.7+d)*Math.cos(a)-.04,z+.05,i%3?.085:.12,look.bloom[i%3],m)
  }
 }else for(let i=0;i<9;i++){
  // The shell wears a tiara of pearls and corals instead.
  const a=(i-4)*.32;
  solid.ball(1.78*Math.sin(a),.24+1.62*Math.cos(a),-.62,.1-.008*Math.abs(i-4),.1-.008*Math.abs(i-4),.09,grade(0xe2b8e6,0xffffff,.1,1.9),home,8)
 }
 // A parasol, a towel and toys on the sand of each front corner.
 for(const s of sides){
  const x=s*rx*.735,z=rz*.755,y=-.42;
  const m=place(x,y,z,s*.2);
  solid.tube([[0,0,0],[s*.04,.72,0]],()=>.022,cream,m,6,1);
  awning(s*.04,.6,0,.42,.2,m);solid.ball(s*.04,.82,0,.045,.045,.045,gold,m,7);
  solid.plank(-s*.4,.045,.16,.24,.03,.44,grade(look.cloth[0],look.cloth[0],0,1),tilt(0,0,0,0,s*.5,0,m),.01);
  solid.ball(s*.36,.1,.14,.1,.1,.1,(p,u)=>new T.Color([look.cloth[0],0xffffff,gold][Math.floor(u*6)%3]),m,12);
  solid.lathe([[.1,0],[.09,.02],[.02,.05]],0xff9a6a,place(-s*.12,.02,.32,1,1,m),10,u=>1-.45*Math.abs(Math.sin(u*tau*2.5)))
 }
 if(rank<3)return;

 // Rank 3 opens the islet on the right, rank 4 the one on the left.
 const land=(share,z,s)=>{
  const x=rx*share,m=place(x,0,z),r=.74;
  const coast=(rows,color)=>solid.surface(lite?22:34,rows.length-1,(u,v,p)=>{
   const [q,y]=rows[Math.round(v*(rows.length-1))],a=u*tau,w=r*q*(1+.03*Math.sin(3*a+s)+.02*Math.sin(5*a));
   p.set(w*Math.sin(a),y,w*.86*Math.cos(a))
  },color,m);
  coast([[1.26,-.58],[1.2,-.5],[1.08,-.42],[.95,-.38]],grade(0xe9bf74,night?0xe6dcff:0xffeab0,-.6,-.4));
  coast([[.9,-.56],[.93,-.3],[.98,-.1]],grade(...look.cliff,-.5,-.1));
  coast([[1,-.14],[1.06,-.06],[1.02,.03],[.9,.04],[.001,.05]],(p,u,v)=>grade(...look.ground,-.15,.03)(p,u,v).lerp(new T.Color(look.turf),v>.6?1:0));
  // A humped bridge back to the main island.
  const n=lite?9:12,from=-1.02,to=z+.66;
  for(let i=0;i<=n;i++){
   const t=i/n,y=.02+.3*Math.sin(Math.PI*t),pz=from+(to-from)*t;
   solid.plank(0,0,0,.46,.05,Math.abs(to-from)/n*.82,grade(...look.bridge,-.03,.03),tilt(x*.985,y,pz,.42*Math.cos(Math.PI*t)),.012);
   if(i%3===0)for(const d of sides)solid.lathe([[.032,-.12],[.028,.24],[.05,.26],[.001,.33]],grade(...look.bridge,-.1,.3),place(x*.985+d*.22,y,pz),6)
  }
  for(const d of sides)solid.surface(n*2,4,(u,v,p)=>{
   const a=v*tau;p.set(x*.985+d*.22+.02*Math.cos(a),.25+.3*Math.sin(Math.PI*u)+.02*Math.sin(a),from+(to-from)*u)
  },grade(...look.bridge,.1,.55),null,false,d<0);
  for(let i=0;i<7;i++){const a=i*.9+.4;bloom(.62*Math.sin(a),.1,.52*Math.cos(a),.05,look.bloom[i%3],m)}
  bush(-s*.48,.04,.26,1,m);
  return place(0,.04,-.06,0,1.08,m)
 };
 const mini=[
  [m=>{ // A striped lighthouse.
   solid.lathe([[.34,0],[.31,.06],[.25,.5],[.21,1.02]],(p)=>new T.Color(Math.floor(p.y*4.2)%2?0xe2553f:0xfff8ea),m,16);
   solid.lathe([[.21,1],[.3,1.02],[.3,1.07],[.2,1.08]],grade(...wood,1,1.08),m,14);
   light.lathe([[.16,1.07],[.16,1.27]],0xffe48a,m,12);
   solid.skirt(1.26,.3,.27,.01,grade(0xbf3a28,0xff8f54,1.24,1.55),m,8,.08);solid.ball(0,1.6,0,.04,.05,.04,gold,m,7);
   light.arch(0,.34,.26,.12,.2,.03,0xffe79a,m);solid.arch(0,.02,.31,.18,.3,.03,0x8a4526,m)
  },m=>{ // A glass house full of flowers.
   solid.plank(0,.1,0,.96,.2,.62,grade(0xb98a5c,0xf0d0a0,0,.2),m);
   for(const x of [-.44,0,.44])for(const z of [-.27,.27])solid.plank(x,.42,z,.05,.5,.05,cream,m,.01);
   for(const z of [-.27,.27])solid.plank(0,.66,z,.96,.05,.05,cream,m,.01);
   for(const s of sides)solid.surface(8,1,(u,v,p)=>p.set(-.52+1.04*u,.68+.34*v,s*(.36-.36*v)),(p,u)=>new T.Color(Math.round(u*8)%2?0xbfeaf6:0xffffff),m,false,s>0);
   solid.plank(0,1.03,0,1.08,.05,.05,gold,m,.01);
   for(let i=0;i<6;i++){bloom(-.36+.145*i,.36+.09*(i%2),.12,.07,look.bloom[i%3],m);solid.lathe([[.012,.18],[.012,.36]],0x3f9140,place(-.36+.145*i,0,.12,0,1,m),5)}
  }],
  [m=>{ // A coral beacon that holds a pearl.
   for(let i=0;i<5;i++){const a=i*tau/5;solid.tube([[.3*Math.sin(a),0,.3*Math.cos(a)],[.13*Math.sin(a+.8),.45,.13*Math.cos(a+.8)],[.2*Math.sin(a+1.6),.95,.2*Math.cos(a+1.6)]],v=>.085-.045*v,grade(0xe8506f,0xffc3b0,0,.95),m,6,6)}
   light.ball(0,1.12,0,.21,.21,.21,0xfff2fa,m,12);
   solid.lathe([[.4,0],[.34,.08],[.001,.12]],grade(0xd9a765,0xfff2cb,0,.12),m,12)
  },m=>{ // A beach bar under a palm roof.
   solid.lathe([[.42,0],[.42,.3],[.47,.31],[.47,.36],[.001,.37]],(p,u)=>new T.Color(p.y>.3?0xffe2a8:Math.floor(u*16)%2?0xc98147:0xe7b06a),m,16);
   for(let i=0;i<4;i++){const a=i*tau/4+.78;solid.lathe([[.035,.3],[.03,.84]],grade(...wood,.3,.9),place(.38*Math.sin(a),0,.38*Math.cos(a),0,1,m),6)}
   for(let i=0;i<3;i++)solid.skirt(.76+i*.15,.3,.62-i*.17,.02,grade(0xc98a3c,0xffe39a,.74+i*.15,1.05+i*.15),m,11,.12);
   for(const s of sides){solid.lathe([[.03,.37],[.055,.46]],s<0?0xff7a8a:0x7fe0c8,place(s*.2,0,.3,0,1,m),7);solid.ball(s*.2+.05,.48,.3,.03,.03,.01,0xffc648,m,6)}
  }],
  [m=>{ // A pagoda of three roofs.
   for(let i=0;i<3;i++){
    const y=i*.42,w=.52-.1*i;
    solid.plank(0,y+.16,0,w,.32,w,grade(0xd9a05a,0xffe6b0,y,y+.32),m,.02);
    for(const s of sides)light.arch(s*w*.24,y+.07,w/2,.1,.18,.02,0xffd977,m);
    solid.surface(4,3,(u,v,p)=>{
     const r=[.98,.9,.55,.4][Math.round(v*3)]*(w+.16),q=u*tau+Math.PI/4;p.set(r*Math.sin(q)*1.02,y+[.34,.32,.42,.5][Math.round(v*3)]+(v<.1?.05:0),r*Math.cos(q)*1.02)
    },grade(0xa8281f,0xff7a4a,y+.3,y+.5),m)
   }
   solid.lathe([[.05,1.3],[.03,1.42],[.06,1.46],[.02,1.52],[.001,1.66]],gold,m,8)
  },m=>{ // A cottage carved out of a pumpkin.
   solid.lathe([[.1,.01],[.44,.05],[.58,.32],[.5,.62],[.24,.76],[.05,.72]],grade(0xd9581a,0xffb648,0,.72),m,lite?24:36,u=>1+.06*Math.cos(u*tau*9));
   solid.tube([[0,.7,0],[.03,.9,0],[.16,1.02,.02]],v=>.075-.03*v,grade(0x3f6a2c,0x8fbf4a,.7,1),m,7,4);
   solid.arch(0,.03,.53,.24,.38,.05,0x8a4526,m);
   for(const s of sides)light.ball(s*.3,.42,.46,.085,.085,.04,0xffeaa0,m,8);
   solid.crown([[-.2,.8,.05,.1],[.22,.78,.1,.09]],0x4f8a34,0xb7d95a,m,7)
  }],
  [m=>{ // Crystals around a hovering star.
   for(let i=0;i<7;i++){
    const a=i*tau/7,h=.5+.28*(i%2),c=[[0x5a7fe8,0xb6f0ff],[0x9a5ae0,0xf0c0ff],[0x5b5fe0,0xd4d8ff]][i%3];
    const g=new T.ConeGeometry(.12,h,6);g.translate(0,h/2,0);
    solid.solid(g.toNonIndexed(),grade(...c,0,h),tilt(.34*Math.sin(a),0,.34*Math.cos(a),.22*Math.cos(a),0,-.22*Math.sin(a),m))
   }
   star(0,1.12,-.05,.27,goldLight,m);
   light.hoop(0,1.12,0,.4,.022,0xd6b8ff,m)
  },m=>{ // A rocket waits for its turn.
   solid.lathe([[.44,0],[.44,.06],[.36,.1],[.001,.1]],grade(0x4a3a9c,0xbfb2ff,0,.1),m,14);
   solid.lathe([[.12,.2],[.2,.3],[.24,.62],[.2,.95],[.1,1.2],[.001,1.32]],(p)=>new T.Color(p.y>1?0xff6f8f:p.y<.33?0xffc95a:0xfdfaff),m,16);
   solid.hoop(0,.74,.21,.085,.025,gold,m);light.ball(0,.74,.21,.08,.08,.03,0x9df4ff,m,9);
   for(let i=0;i<3;i++){const g=new T.Shape();g.moveTo(.12,.5);g.lineTo(.4,.12);g.lineTo(.36,.08);g.lineTo(.14,.24);
    const fin=new T.ExtrudeGeometry(g,{depth:.04,bevelEnabled:false});fin.translate(0,0,-.02);solid.solid(fin,grade(0xe2486f,0xffa0b8,.1,.5),tilt(0,0,0,0,i*tau/3-.52,0,m))}
   light.lathe([[.09,.2],[.07,.12],[.001,.09]],0xffe28a,m,8)
  }]
 ][index];
 mini[1](land(...islets[0],1));
 if(rank<4)return;
 mini[0](land(...islets[1],-1));

 // Rank 4. Towers grow beside the house.
 for(const s of sides){
  const h=top?1.16:1;
  if(index===0){
   const m=place(s*1.3,0,-.38,0,h,home);
   solid.lathe([[.4,0],[.38,.1],[.33,.2],[.31,1.5]],grade(0xe6c388,0xfffbe9,0,1.3),m,14);
   solid.lathe([[.31,1.42],[.41,1.52],[.41,1.62],[.3,1.63]],grade(0xc4763c,0xf0b478,1.4,1.6),m,14);
   for(let i=0;i<3;i++)solid.skirt(1.58+i*.24,.42,.5-i*.14,.02,top?grade(0xf0a21e,0xfff0a0,1.56+i*.24,1.98+i*.24):grade(0x2f6fb4,0x8fd0ff,1.56+i*.24,1.98+i*.24),m,8,.08);
   solid.ball(0,2.52,0,.055,.08,.055,gold,m,7);
   light.arch(0,.95,.3,.16,.32,.03,0xffe79a,m);light.arch(0,.4,.32,.13,.24,.03,0xffe79a,m)
  }else if(aqua){
   const m=place(s*1.62,0,-.5,0,h,home);
   solid.surface(lite?16:24,12,(u,v,p)=>{const a=u*tau+v*5*s,r=(.34-.27*v)*(1+.13*Math.cos(3*u*tau));p.set(r*Math.sin(a),1.95*v,r*Math.cos(a))},top?grade(0xf5a92e,0xfff3b8,-.3,1.5):grade(0x9a6ae0,0xffc3e0,0,1.9),m);
   solid.ball(0,2.02,0,.17,.17,.17,grade(0xe2b8e6,0xffffff,1.86,2.1),m,10);
   for(const y of [.55,1.1])solid.hoop(0,y,0,.33-.13*y,.035,gold,m,true,14)
  }else if(autumn){
   const m=place(s*1.52,0,.02,0,h*1.02,home);
   solid.tube([[0,0,0],[s*.05,.6,0],[0,1.2,0]],v=>.17-.05*v+.12*Math.exp(-v*8),grade(0x6d3520,0xb06a3e,0,1),m,8,5);
   solid.lathe([[.46,1.14],[.48,1.22],[.001,1.23]],grade(0x8d4e2c,0xe0a060,1.1,1.25),m,14);
   solid.lathe([[.32,1.2],[.31,1.72]],grade(0xd99a58,0xffe6b4,1.2,1.7),m,12);
   for(let i=0;i<2;i++)solid.skirt(1.66+i*.22,.42,.5-i*.2,.02,top?grade(0xf0a21e,0xfff0a0,1.64+i*.22,2.06+i*.22):grade(0x8f2a1f,0xec6a3c,1.64+i*.22,2.06+i*.22),m,8,.08);
   solid.ball(0,2.32,0,.05,.07,.05,gold,m,7);
   for(const a of [-.55,.55])light.arch(0,1.34,.3,.13,.22,.03,0xffe79a,tilt(0,0,0,0,a,0,m));
   // A rope bridge leads to the porch.
   for(let i=0;i<6;i++){const t=(i+.5)/6;solid.plank(-s*(.4+.3*t),1.2-.5*t-.1*Math.sin(Math.PI*t),.34+.2*t,.09,.03,.26,grade(...wood,.4,1.2),m,.006)}
  }else{
   const m=place(s*1.42,0,-.32,0,h,home);
   solid.lathe([[.38,0],[.34,.12],[.27,.2],[.24,1.62]],grade(0x4a58b8,0xb4bffa,0,1.6),m,14);
   for(const y of [.7,1.2])solid.lathe([[.27,y],[.3,y+.03],[.27,y+.07]],gold,m,12);
   solid.lathe([[.25,1.58],[.36,1.66],[.36,1.74],[.27,1.76]],grade(0xd98d25,0xffe08a,1.6,1.75),m,14);
   solid.lathe([[.27,1.74],[.35,1.92],[.27,2.12],[.08,2.32],[.001,2.5]],top?grade(0xf2a42a,0xfff3b8,1.75,2.2):grade(0x6a3fae,0xe0b4ff,1.75,2.4),m,16);
   light.arch(0,.84,.25,.13,.26,.03,0xffe79a,m);star(0,2.62,-.02,.13,goldLight,m)
  }
 }
 const bend=a=>1+.011*Math.sin(3*a+.8)+.011*Math.sin(5*a+2.1)+.006*Math.sin(11*a);
 // The beach becomes a paved promenade, with golden tiles on the last rank.
 const tiles=lite?72:96,floor=top?[0xffd668,0xfff8e4]:look.stone.map((c,i)=>i?c:new T.Color(c).lerp(new T.Color(0xffffff),.25));
 solid.surface(tiles*2,3,(u,v,p)=>{
  const a=(Math.floor(u*tiles+.001)+(Math.round(u*tiles*2)%2?.94:.0))*tau/tiles,b=bend(a),q=[1.035,1.045,1.095,1.105][Math.round(v*3)];
  p.set(rx*b*q*Math.sin(a),[-.42,-.36,-.42,-.5][Math.round(v*3)],rz*b*q*Math.cos(a))
 },(p,u)=>new T.Color(floor[Math.floor(u*tiles+.001)%2]),null,true,true);
 if(top)light.surface(lite?72:96,1,(u,v,p)=>{const a=u*tau,q=bend(a)*(1.108+.012*v);p.set(rx*q*Math.sin(a),-.485-.02*v,rz*q*Math.cos(a))},0xffe48a,null,true,true);
 // A balustrade follows the shore and leaves the jetty open.
 const rail=top?[0xd98a26,0xffe08a]:look.stone,posts=lite?30:42,gap=.24;
 for(let i=0;i<posts;i++){
  const a=gap+(tau*.5-gap-.62)*(Math.floor(i/2)/(posts/2-1)),q=(i%2?a:-a),r=1.0*bend(q),big=Math.floor(i/2)%4===0;
  const m=place(rx*r*Math.sin(q),0,rz*r*Math.cos(q));
  solid.lathe(big?[[.1,-.05],[.075,.05],[.07,.36],[.115,.4],[.001,.44]]:[[.06,-.03],[.032,.08],[.058,.18],[.032,.28],[.055,.34]],grade(...rail,-.05,.3),m,7);
  if(big)light.ball(0,.51,0,.09,.095,.09,look.bloom[(i>>1)%3]===0xffffff?0xfff2c4:goldLight,m,7)
 }
 for(const s of sides)solid.surface(lite?40:60,4,(u,v,p)=>{
  const a=s*(gap+(tau*.5-gap-.62)*u),b=v*tau,r=1.0*bend(a)+.015*Math.cos(b);
  p.set(rx*r*Math.sin(a),.35+.036*Math.sin(b),rz*r*Math.cos(a))
 },grade(...rail,.28,.37),null,false,s>0);
 if(rank<5)return;

 // Rank 5. A gate on the jetty and guests around the island.
 const gate=place(0,0,rz*1.03+1.2);
 for(const s of sides)solid.lathe([[.1,-.7],[.075,-.2],[.065,.62],[.1,.66],[.001,.74]],grade(0xd98a26,0xffe08a,-.5,.6),place(s*.66,0,0,0,1,gate),9);
 solid.tube([[-.66,.6,0],[-.36,.86,0],[0,.95,0],[.36,.86,0],[.66,.6,0]],()=>.05,grade(0xe09a2c,0xffe9a3,.6,1),gate,7,10);
 for(let i=0;i<7;i++){const a=(i-3)*.42;bloom(.66*Math.sin(a),.52+.42*Math.cos(a),.05,.075,look.bloom[i%3],gate)}
 star(0,1.12,0,.17,goldLight,gate);
 if(index===0)for(const s of sides){
  // Two islands float over the hill, each with a waterfall.
  const m=place(rx*s*.98,3.05+.25*s,-3.9,0,1.05);
  solid.lathe([[.001,-.72],[.16,-.5],[.34,-.24],[.5,-.06],[.54,.01],[.46,.05],[.001,.06]],(p,u,v)=>p.y>-.04?new T.Color(0x9bd84f):grade(0x8a5442,0xd9a070,-.7,-.05)(p,u,v),m,16,u=>1+.07*Math.sin(u*tau*3)+.05*Math.sin(u*tau*5));
  solid.tube([[-.16,.02,-.05],[-.14,.3,-.05]],()=>.05,wood[0],m,6,2);
  solid.crown([[-.15,.46,-.05,.22],[.02,.38,0,.15],[-.32,.38,0,.15]],0x2f8a34,0xc6e94e,m,9);
  light.surface(3,7,(u,v,p)=>p.set(.16+.17*u,.07-1.15*v,.42+.09*Math.sin(v*1.5)),(p,u,v)=>new T.Color(0xffffff).lerp(new T.Color(0x9be8ff),.75*Math.sin(v*2.6)),m,false,true);
  solid.crown([[.24,-1.1,.5,.13],[.1,-1.12,.5,.1],[.4,-1.12,.5,.1]],0xbfe8f6,0xffffff,m,7)
 }else if(aqua)for(const s of sides){
  // Dolphins leap on both sides of the jetty.
  const m=place(rx*s*.62,-.5,rz*1.27,s<0?0:Math.PI,1.05),at=v=>[-.5+1*v,.72*Math.sin(Math.PI*(.12+.8*v)),0];
  solid.tube([at(0),at(.3),at(.6),at(.85),at(1)],v=>.035+.135*Math.sin(Math.PI*Math.min(1,.12+v*.86))**.8,(p,u,v)=>new T.Color(0x3f8fd8).lerp(new T.Color(0xe6fbff),Math.max(0,Math.sin(u*tau-1.57))*.9),m,10,12);
  for(const d of sides){solid.ball(.33,.42,d*.12,.028,.028,.02,0x223a66,m,6);solid.tube([[.12,.55,d*.1],[.02,.42,d*.28]],v=>[.075-.04*v,.02],0x4f9fe0,m,6,3);solid.tube([[-.47,.26,0],[-.64,.2,d*.17]],v=>[.06-.03*v,.02],0x3f8fd8,m,6,3)}
  solid.tube([[.02,.7,0],[-.08,.92,0]],v=>[.02,.09-.06*v],0x3f8fd8,m,6,3);
  for(const x of [-.55,.52])light.crown([[x,.02,0,.13],[x+.14,0,.06,.09],[x-.14,0,.05,.09]],0xbff4ff,0xffffff,m,7)
 }else if(autumn)for(const s of sides){
  // Paper lanterns as tall as a pet rise behind the trees.
  for(const [x,y,z,q] of [[.62,2.9,-3.6,.95],[.98,2.35,-3.1,.6]]){
   const m=place(rx*s*x,y,z,0,q);
   light.lathe([[.17,-.36],[.3,-.2],[.34,.05],[.27,.3],[.15,.38]],grade(0xff6a2a,0xffe48a,.3,-.4),m,14);
   for(const [h,r] of [[-.4,.18],[.38,.16]])solid.lathe([[r,h],[r+.02,h+.03],[r,h+.06]],gold,m,12);
   solid.tube([[0,-.4,0],[.02,-.62,0],[-.02,-.8,0]],v=>.04-.02*v,0xe2482f,m,6,3)
  }
 }else for(const [x,y,z,r,a,b,ring] of [[.72,3.1,-3.6,.36,0xff8a5a,0xffe0a0,1],[-.86,2.75,-3.5,.24,0x3fb6d8,0xc8fff0,0],[1.02,2.2,-2.9,.16,0xe2609a,0xffd0ea,0]]){
  // Small planets keep the observatory company.
  const m=tilt(rx*x,y,z,.35,0,-.3);
  solid.surface(lite?16:24,12,(u,v,p)=>{const q=Math.sin(v*Math.PI);p.set(r*q*Math.sin(u*tau),-r*Math.cos(v*Math.PI),r*q*Math.cos(u*tau))},(p,u,v)=>new T.Color(a).lerp(new T.Color(b),.5+.5*Math.sin(v*17)),m);
  if(ring)for(const flip of [false,true])light.surface(32,2,(u,v,p)=>{const q=r*(1.4+.55*v);p.set(q*Math.sin(u*tau),0,q*Math.cos(u*tau))},(p,u,v)=>new T.Color(0xffe9a3).lerp(new T.Color(0xc79bff),v),m,true,flip)
 }
}
