import * as T from './three.module.min.js?v=d6ecbc5ffe70';
import {grade,place,tilt} from './clay.js?v=d6ecbc5ffe70';
import {kit} from './island-kit.js?v=d6ecbc5ffe70';

// Where the paved yard lies from rank 3 on.
export const yardZ=.42;

// What each upgrade adds to an island, on top of everything the lower ranks
// already show. islandModel() calls this last, so rank 1 stays as it was.
//  2 flowers along the shore, two small houses, a yard and strings of light
//  3 a jetty and lanterns on the water
//  5 a golden shore line, a rainbow over the first island
// The pieces join the island's own two meshes, so they cost no extra draw call.
// As in islandModel(), a position is a constant plus a multiple of rx.
const tau=Math.PI*2,sides=[-1,1];
const gold=0xffbf47,goldLight=0xffe9a3,cream=0xfff6dd;
const petals=[
 [0xff8fc0,0xfff6e2,0xffc648,0xc79bff],[0xff9fb6,0xfff4ea,0xffc48a,0xb7a2ff],
 [0xff7a3c,0xffd05a,0xe2482f,0xfff0cf],[0xffe79a,0xf0c0ff,0x9df0ff,0xffffff]
];
const strings=[[0xffe28a,0xff9fb0,0x9ee8ff],[0xffffff,0xffc3d4,0xa8f6ff],[0xffd15c,0xff9a4a,0xffeaa8],[0xfff0a8,0xc9b6ff,0x9df4ff]];

export function flourish({solid,light,leaf,stone,tile,gild,rail,cliff,puff,index,rx,rz,lz,k,rank,lite,rand,pick,shadow}){
 const aqua=index===1,autumn=index===2,night=index===3,tint=petals[index];
 const home=place(0,0,lz,0,k),parts=kit({solid,light,leaf,stone,tile,gild,rail,cliff,lite});
 const starShape=r=>{
  const s=new T.Shape();
  for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.46:r;s[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}
  return new T.ExtrudeGeometry(s,{depth:r*.28,bevelEnabled:false})
 };
 const star=(x,y,z,r,color,m)=>light.solid(starShape(r),color,place(x,y,z,0,1,m));
 // One low blossom: a ring of petals and its heart.
 const blossom=(x,y,z,s,color,turn,m)=>{
  solid.lathe([[.13*s,.01],[.11*s,.045*s],[.02*s,.05*s]],color,place(x,y,z,turn,1,m),10,u=>1-.34*Math.abs(Math.sin(u*tau*2.5)));
  (night?light:solid).ball(x,y+.06*s,z,.042*s,.035*s,.042*s,night?goldLight:gold,m,6)
 };

 // Rank 2. Clumps of flowers and low bushes along the shore, with grass left between them.
 const clumps=lite?9:12;
 for(let i=0;i<clumps;i++){
  const a=(i/(clumps-1)-.5)*4.5+.12*Math.sin(i*5),q=1+.011*Math.sin(3*a+.8)+.011*Math.sin(5*a+2.1),bushes=night?[0x4a3a9c,0xb79cff]:autumn?[0xb9481a,0xffb84a]:aqua?[0x1f8f64,0xa8ec8c]:[0x2f8a34,0xb9e650];
  if(Math.abs(a)<.2&&rank>2)continue;
  const m=place(rx*q*.95*Math.sin(a),0,rz*q*.95*Math.cos(a),i*2.4);
  leaf.crown([[0,.08,0,.15],[.17,.05,.06,.11],[-.16,.05,.03,.12]],...bushes,m,8);
  for(let j=0;j<(lite?3:5);j++){const b=j*2.4,r=.1+.055*(j%3);blossom(r*Math.sin(b),.17-.035*(j%3),r*Math.cos(b),.62+.2*(j%2),tint[(i+(j%2))%4],b,m)}
 }
 if(rank===2){
 for(const s of sides){
  const bed=tilt(s*(autumn?1.45:1.3),0,autumn?1.15:.72,0,s*.75,0,home);
  solid.lathe([[.58,0],[.6,.07],[.52,.13],[.001,.15]],aqua?grade(0xd9a765,0xfff2cb,0,.12):night?grade(0x4a3a9c,0x9c86ea,0,.13):autumn?grade(0xa8501e,0xf0a845,0,.13):grade(0x2f8a34,0x8fd04a,0,.13),bed,16,u=>.8+.2*Math.abs(Math.cos(u*tau)));
  for(let i=0;i<9;i++){
   const x=-.44+.11*i,z=.17*Math.sin(i*2.4),h=.2+.1*(i%2),c=tint[i%4];
   if(aqua)solid.tube([[x,.1,z],[x+.03,.1+h*.6,z],[x+.09*Math.sin(i*2),.14+h,z]],v=>.05-.022*v,grade(c,0xffffff,.1,.75),bed,6,3);
   else solid.tube([[x,.1,z],[x,.1+h,z]],()=>.014,0x3f9140,bed,5,1);
   if(night)star(x,.16+h,z,.125,c,bed);
   else if(aqua)solid.ball(x+.09*Math.sin(i*2),.17+h,z,.055,.05,.055,cream,bed,6);
   else{for(let j=0;j<5;j++)solid.ball(x+.08*Math.cos(j*1.256),.12+h+.07*Math.sin(j*1.256),z+.02,.058,.058,.035,c,bed,6);solid.ball(x,.12+h,z+.055,.045,.045,.03,gold,bed,6)}
  }
 }
 // A small house on each side and strings of light: the farm is a village.
 for(const s of sides){
  const x=s*(.42+rx*.4),z=-rz*.36,m=place(x,0,z,-s*.3,1+.05*(rank-3));
  shadow(x,z,1.5);
  if(aqua){
   // A snail shell with a round door in its foot.
   const shell=tilt(0,.02,-.1,-.06,s*.7,-s*.12,m),[low,high,band]=s<0?[0x1a8fa4,0xc4fbee,0x2fb8c0]:[0xe8785c,0xffe6c4,0xff8f66];
   parts.conch(shell,{r:.52,h:.98,turns:3.3,ribs:7,color:(p,u,v)=>{const t=.5+.5*Math.sin(v*(lite?42:60)+u*4);return new T.Color(low).lerp(new T.Color(high),.5+.5*Math.sin(u*tau+.4)).lerp(new T.Color(band),.8*t**3)}});
   parts.door(m,0,.02,.5,.26,.4,[0x2f7fa0,0x9ae4f0],gild,[0xd98a24,0xffe7a0]);
   solid.lathe([[.62,0],[.6,.03],[.001,.045]],grade(0xe0b070,0xfff0cf,0,.04),m,16,u=>1+.06*Math.cos(u*tau*5))
  }else if(autumn){
   solid.lathe([[.42,0],[.4,.1],[.35,.5],[.38,1]],grade(0xe2c08c,0xfff8e4,0,.7),m,14);
   solid.lathe([[.3,.92],[.62,.92],[.66,1],[.55,1.22],[.31,1.37],[.001,1.42]],s<0?grade(0xa8281f,0xff6a3f,.9,1.4):grade(0xc4661f,0xffc04a,.9,1.4),m,18);
   for(let i=0;i<7;i++){const a=i*2.4,r=.17+.05*i;solid.ball(r*Math.sin(a),1.4-.72*r*r,r*Math.cos(a),.075,.045,.075,cream,m,7)}
   solid.arch(0,.03,.35,.3,.5,.05,0x8a4526,m);light.ball(0,.72,.35,.09,.09,.03,0xffeaa0,m,9)
  }else if(night){
   solid.lathe([[.46,0],[.45,.08],[.38,.1],[.37,.86]],grade(0x3f4aa8,0x93a4f4,.05,.85),m,16);
   solid.lathe([[.42,.84],[.43,.91],[.39,.94]],grade(0xd98d25,0xffe08a,.84,.94),m,16);
   solid.lathe([[.39,.92],[.34,1.13],[.2,1.29],[.001,1.35]],s<0?grade(0x6a3fae,0xd6a4ff,.9,1.3):grade(0x2c5aac,0x8fd0ff,.9,1.3),m,16);
   for(const a of [-.75,0,.75])light.arch(0,.44,.36,.15,.3,.03,0xffe79a,tilt(0,0,0,0,a,0,m));
   star(0,1.44,-.02,.12,goldLight,m)
  }else{
   // A cottage under a gable, with flowers at its windows.
   const ink=s<0?[0x3a5fc0,0xa4d4ff]:[0xc07a14,0xffe07a];
   solid.box(0,.36,0,.76,.66,.7,grade(0xe6c08a,0xfffdf0,0,.6),m);parts.front(m,{w:.38,z:.36,y0:.04,y:.66,h:.5,wall:[0xe6c08a,0xfffdf0]});parts.gable(m,{w:.38,d:.35,y:.66,h:.5,roof:ink,trim:[0xb9794a,0xffe2ae]});
   parts.door(m,0,.03,.36,.25,.42);parts.eye(m,0,.86,.385,.075);for(const d of sides){parts.pane(m,d*.27,.3,.35,.1,.2);solid.ball(d*.27,.26,.42,.07,.05,.05,d<0?0xff8fc0:0xffd24f,m,6)}
  }
  if(!aqua)for(let i=0;i<4;i++)leaf.ball((i<2?-1:1)*(.4+.1*(i%2)),.09,.3-.12*(i%2),.14,.13,.13,grade(night?0x5b4ab4:autumn?0xc4561f:0x3f9a33,night?0xb79cff:autumn?0xffb63e:0xc6e94e,0,.2),m,7);
  // Bulbs hang from the roof to a post, with a slack in the middle.
  const from=[s*.55*k,1.75*k,lz+.55*k],px=s*rx*.8,pz=-rz*.17,n=lite?9:13;
  solid.lathe([[.07,0],[.04,.06],[.03,1.2]],night?grade(0x5a48ae,0xc0b0ff,0,1.1):grade(0x8f4c2c,0xc27a45,0,1.1),place(px,0,pz),7);
  solid.ball(px,1.24,pz,.06,.06,.06,gold,null,7);
  for(let i=1;i<=n;i++){
   const t=i/(n+1),r=.062;
   light.ball(from[0]+(px-from[0])*t,from[1]+(1.2-from[1])*t-.42*Math.sin(Math.PI*t),from[2]+(pz-from[2])*t,r,r*1.15,r,strings[index][i%3],null,6)
  }
 }
 }
 const yard=rank===2?lz+(autumn?2.45:1.95)*k:yardZ;
 if(aqua&&rank===2)for(let i=0;i<16;i++){const a=i*tau/16;solid.ball(1.5*k*Math.sin(a),.04,lz+.45*k+1.2*k*Math.cos(a),.085,.075,.085,grade(0xe6c2ea,0xffffff,0,.1),null,8)}
 else{
  const [floor,edge]=night?[0xb3a6ec,0xd9d0ff]:autumn?[0xe3b071,0xffe2a8]:[0xeed59c,0xfff2cf];
  solid.surface(lite?22:32,1,(u,v,p)=>p.set(.96*v*Math.sin(u*tau),.019,yard+.6*v*Math.cos(u*tau)),floor,null,true,true);
  for(let i=0;i<14;i++){const a=i*tau/14;solid.ball(1.02*Math.sin(a),.02,yard+.64*Math.cos(a),.19,.045,.12,edge,null,8)}
  solid.solid(starShape(.3),edge,tilt(0,.02,yard,-Math.PI/2))
 }
 if(rank<3)return;

 // Rank 3. A jetty into the bay and lanterns on the water.
 const wood=night?grade(0x4c3f96,0xa594ee,-.6,-.3):grade(0x8f5530,0xe0a566,-.6,-.3);
 for(let i=0;i<7;i++)solid.plank(0,-.34,rz*1.03+i*.2,1.16,.09,.17,wood,null,.02);
 for(const s of sides)for(const j of [0,1]){
  const x=s*.62,z=rz*1.03+j*1.16;
  solid.lathe([[.06,-.75],[.055,.02]],wood,place(x,0,z),7);
  light.ball(x,.1,z,.1,.11,.1,strings[index][0],null,8);
  solid.skirt(.17,.13,.14,.01,grade(0xd98a26,0xffd668,.17,.3),place(x,0,z),6,.1)
 }
 if(rank<5)for(let i=0;i<10;i++){
  const a=(i<5?-1:1)*(.42+.27*(i%5)),r=1.2+.035*(i%2),x=rx*r*Math.sin(a),z=rz*r*Math.cos(a);
  solid.lathe([[.05,-.55],[.2,-.5],[.23,-.42]],grade(tint[i%2],0xffffff,-.55,-.4),place(x,0,z,i),lite?10:16,u=>1-.2*Math.abs(Math.sin(u*tau*3)));
  light.ball(x,-.4,z,.085,.11,.085,strings[index][i%3],null,7)
 }
 if(rank<5)return;

 // Rank 5. A golden shore line, lights in the trees and the island's wonder.
 light.surface(lite?64:96,3,(u,v,p)=>{
  const a=u*tau,b=v*Math.PI,q=1+.011*Math.sin(3*a+.8)+.011*Math.sin(5*a+2.1)+.006*Math.sin(11*a),r=q*(1.012+.016*Math.cos(b));
  p.set(rx*r*Math.sin(a),.035*Math.sin(b)+.006,rz*r*Math.cos(a))
 },(p,u)=>new T.Color(gold).lerp(new T.Color(goldLight),.5+.5*Math.sin(u*tau*18)),null,true);
 if(index===0){
  const bow=[0xff7f8f,0xffb35c,0xffe777,0x8fe08a,0x7cc8ff,0xc4a2ff].map(c=>new T.Color(c));
  for(const back of [false,true])light.surface(40,5,(u,v,p)=>{
   const a=(u-.5)*Math.PI,r=3.12-.62*v;p.set(r*Math.sin(a),.35+r*1.13*Math.cos(a),lz-.95)
  },(p,u,v)=>bow[Math.round(v*5)],null,false,!back);
  for(const s of sides){
   puff.crown([[s*2.8,.32,lz-.8,.42],[s*3.2,.24,lz-.75,.3],[s*2.4,.24,lz-.72,.32],[s*2.75,.2,lz-.5,.3]],0xbfe0f6,0xffffff,null,11);
   // Two hot-air balloons over the hill.
   const m=place(s*(.75+rx*.62),2.35+.35*(s>0),lz+.2,0,.86),c=s<0?[0xff6f61,0xfff3dc]:[0x4aa8e8,0xfff0b8];
   solid.lathe([[.1,-.52],[.28,-.3],[.48,.02],[.5,.28],[.36,.54],[.001,.66]],(p,u)=>new T.Color(c[Math.floor(u*8+.01)%2]),m,24);
   solid.lathe([[.1,-.86],[.13,-.68]],grade(0x8f4c2c,0xd09356,-.86,-.68),m,8);
   for(const d of sides)solid.tube([[d*.11,-.68,0],[d*.13,-.48,0]],()=>.012,0x8f4c2c,m,5,1)
  }
 }
}
