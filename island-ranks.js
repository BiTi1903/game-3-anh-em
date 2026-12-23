import * as T from './three.module.min.js?v=41dd4d51fe40';
import {grade,place,tilt} from './clay.js?v=41dd4d51fe40';

// What each upgrade adds to an island, on top of everything the lower ranks
// already show. islandModel() calls this last, so rank 1 stays as it was.
//  2 flowers around the house and along the shore
//  3 two small houses, a paved yard and strings of light
//  4 a jetty, lanterns on the water and banners
//  5 the wonder of the island: rainbow, pearl arch, golden leaves or star ring
// The pieces join the island's own two meshes, so they cost no extra draw call.
// As in islandModel(), a position is a constant plus a multiple of rx.
const tau=Math.PI*2,sides=[-1,1];
const gold=0xffbf47,goldLight=0xffe9a3,cream=0xfff6dd;
const petals=[
 [0xff8fc0,0xfff6e2,0xffc648,0xc79bff],[0xff9fb6,0xfff4ea,0xffc48a,0xb7a2ff],
 [0xff7a3c,0xffd05a,0xe2482f,0xfff0cf],[0xffe79a,0xf0c0ff,0x9df0ff,0xffffff]
];
const strings=[[0xffe28a,0xff9fb0,0x9ee8ff],[0xffffff,0xffc3d4,0xa8f6ff],[0xffd15c,0xff9a4a,0xffeaa8],[0xfff0a8,0xc9b6ff,0x9df4ff]];

export function flourish({solid,light,index,rx,rz,lz,k,rank,lite,rand,pick,shadow}){
 const aqua=index===1,autumn=index===2,night=index===3,tint=petals[index];
 const home=place(0,0,lz,0,k);
 const starShape=r=>{
  const s=new T.Shape();
  for(let i=0;i<10;i++){const a=i*Math.PI/5,q=i%2?r*.46:r;s[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}
  return new T.ExtrudeGeometry(s,{depth:r*.28,bevelEnabled:false})
 };
 const star=(x,y,z,r,color,m)=>light.solid(starShape(r),color,place(x,y,z,0,1,m));
 // One low blossom: a ring of petals and its heart.
 const blossom=(x,y,z,s,color,turn)=>{
  solid.lathe([[.13*s,.01],[.11*s,.045*s],[.02*s,.05*s]],color,place(x,y,z,turn),lite?10:15,u=>1-.34*Math.abs(Math.sin(u*tau*2.5)));
  (night?light:solid).ball(x,y+.06*s,z,.042*s,.035*s,.042*s,night?goldLight:gold,null,6)
 };

 // Rank 2. Flower beds on both sides of the door and a wreath on the shore.
 const rim=lite?26:38;
 for(let i=0;i<rim;i++){
  const a=(i/(rim-1)-.5)*4.5,r=.972*(1+.011*Math.sin(3*a+.8)+.011*Math.sin(5*a+2.1));
  blossom(rx*r*Math.sin(a),.03,rz*r*Math.cos(a),1.45+.45*(i%3===0),tint[i%4],i*2.4)
 }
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
 if(rank<3)return;

 // Rank 3. A small house on each side, a paved yard, strings of light.
 for(const s of sides){
  const x=s*(.42+rx*.4),z=-rz*.36,m=place(x,0,z,-s*.3,1+.05*(rank-3));
  shadow(x,z,1.5);
  if(aqua){
   for(const back of [false,true])solid.surface(lite?30:44,4,(u,v,p)=>{
    const a=(u-.5)*2.7,rib=Math.cos(u*tau*5.5+Math.PI),r=v*1.1*(1-.15*Math.abs(a/1.35)**3)*(1+.05*rib*v);
    p.set(Math.sin(a)*r,.03+Math.cos(a)*r,-.32*Math.sin(v*2.5)+.05*rib*v-(back?.06:0))
   },(p,u,v)=>new T.Color(s<0?0xc9b4ff:0xffd9a0).lerp(new T.Color(s<0?0x8f78e6:0xff9a6a),v),m,false,back);
   solid.lathe([[.44,0],[.5,.1],[.3,.14],[.001,.15]],grade(0xe0a86a,0xfff0cf,0,.12),m,16,u=>1+.06*Math.cos(u*tau*8));
   light.ball(0,.3,.1,.19,.19,.19,s<0?0xf3e6ff:0xfff2da,m,12)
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
   solid.lathe([[.46,0],[.46,.1],[.41,.12],[.4,.62]],grade(0xe6c388,0xfffbe9,.05,.6),m,14);
   for(let i=0;i<3;i++)solid.skirt(.54+i*.16,.34,.62-i*.18,.03+.04*(2-i),s<0?grade(0x2f6fb4,0x8fd0ff,.52+i*.16,.86+i*.16):grade(0xc98a1c,0xffe07a,.52+i*.16,.86+i*.16),m,8,.08);
   solid.arch(0,.05,.37,.27,.42,.05,0x8a4526,m);
   for(const d of sides)light.ball(d*.25,.42,.31,.075,.075,.03,0xffeaa0,m,8);
   solid.ball(0,1.2,0,.055,.07,.055,gold,m,7)
  }
  if(!aqua)for(let i=0;i<4;i++)solid.ball((i<2?-1:1)*(.4+.1*(i%2)),.09,.3-.12*(i%2),.13,.12,.12,grade(night?0x5b4ab4:autumn?0xc4561f:0x3f9a33,night?0xb79cff:autumn?0xffb63e:0xc6e94e,0,.2),m,7);
  // Bulbs hang from the roof to a post, with a slack in the middle.
  const from=[s*.55*k,1.75*k,lz+.55*k],px=s*rx*.8,pz=-rz*.17,n=lite?9:13;
  solid.lathe([[.07,0],[.04,.06],[.03,1.2]],night?grade(0x5a48ae,0xc0b0ff,0,1.1):grade(0x8f4c2c,0xc27a45,0,1.1),place(px,0,pz),7);
  solid.ball(px,1.24,pz,.06,.06,.06,gold,null,7);
  for(let i=1;i<=n;i++){
   const t=i/(n+1),r=.062;
   light.ball(from[0]+(px-from[0])*t,from[1]+(1.2-from[1])*t-.42*Math.sin(Math.PI*t),from[2]+(pz-from[2])*t,r,r*1.15,r,strings[index][i%3],null,6)
  }
 }
 const yard=lz+(autumn?2.45:1.95)*k;
 if(aqua)for(let i=0;i<16;i++){const a=i*tau/16;solid.ball(1.5*k*Math.sin(a),.04,lz+.45*k+1.2*k*Math.cos(a),.085,.075,.085,grade(0xe6c2ea,0xffffff,0,.1),null,8)}
 else{
  const [floor,edge]=night?[0xb3a6ec,0xd9d0ff]:autumn?[0xe3b071,0xffe2a8]:[0xeed59c,0xfff2cf];
  solid.surface(lite?22:32,1,(u,v,p)=>p.set(.96*v*Math.sin(u*tau),.019,yard+.6*v*Math.cos(u*tau)),floor,null,true,true);
  for(let i=0;i<14;i++){const a=i*tau/14;solid.ball(1.02*Math.sin(a),.02,yard+.64*Math.cos(a),.19,.045,.12,edge,null,8)}
  solid.solid(starShape(.3),edge,tilt(0,.02,yard,-Math.PI/2))
 }
 if(rank<4)return;

 // Rank 4. A jetty into the bay, lanterns on the water, tall banners.
 const wood=night?grade(0x4c3f96,0xa594ee,-.6,-.3):grade(0x8f5530,0xe0a566,-.6,-.3);
 for(let i=0;i<7;i++)solid.plank(0,-.34,rz*1.03+i*.2,1.16,.09,.17,wood,null,.02);
 for(const s of sides)for(const j of [0,1]){
  const x=s*.62,z=rz*1.03+j*1.16;
  solid.lathe([[.06,-.75],[.055,.02]],wood,place(x,0,z),7);
  light.ball(x,.1,z,.1,.11,.1,strings[index][0],null,8);
  solid.skirt(.17,.13,.14,.01,grade(0xd98a26,0xffd668,.17,.3),place(x,0,z),6,.1)
 }
 for(let i=0;i<10;i++){
  const a=(i<5?-1:1)*(.42+.27*(i%5)),r=1.2+.035*(i%2),x=rx*r*Math.sin(a),z=rz*r*Math.cos(a);
  solid.lathe([[.05,-.55],[.2,-.5],[.23,-.42]],grade(tint[i%2],0xffffff,-.55,-.4),place(x,0,z,i),lite?10:16,u=>1-.2*Math.abs(Math.sin(u*tau*3)));
  light.ball(x,-.4,z,.085,.11,.085,strings[index][i%3],null,7)
 }
 for(const s of sides){
  const m=place(s*1.5,0,.55,0,1,home),cloth=new T.Shape();
  solid.lathe([[.08,0],[.035,.07],[.028,2.05]],grade(0xd98d25,0xffe08a,0,2),m,7);
  cloth.moveTo(0,0);cloth.lineTo(.46,0);cloth.lineTo(.46,-.86);cloth.lineTo(.23,-.7);cloth.lineTo(0,-.86);
  const flag=new T.ExtrudeGeometry(cloth,{depth:.02,bevelEnabled:false});flag.translate(s<0?-.5:.04,1.95,0);
  const [low,high]=[[0xd0432f,0xff9a6a],[0x2c8fb8,0x9df0ff],[0xb8281f,0xffa53a],[0x5a3f9e,0xd6a4ff]][index];
  solid.solid(flag,grade(low,high,1.1,1.95),m);
  star(s*.27,1.55,.03,.14,goldLight,m);
  solid.ball(0,2.1,0,.07,.07,.07,gold,m,8)
 }
 if(rank<5)return;

 // Rank 5. A golden shore line, lights in the trees and the island's wonder.
 light.surface(lite?64:96,3,(u,v,p)=>{
  const a=u*tau,b=v*Math.PI,q=1+.011*Math.sin(3*a+.8)+.011*Math.sin(5*a+2.1)+.006*Math.sin(11*a),r=q*(1.012+.016*Math.cos(b));
  p.set(rx*r*Math.sin(a),.035*Math.sin(b)+.006,rz*r*Math.cos(a))
 },(p,u)=>new T.Color(gold).lerp(new T.Color(goldLight),.5+.5*Math.sin(u*tau*18)),null,true);
 for(const s of sides)for(let i=0;i<14;i++){
  const a=i*2.4,x=s*rx*(.34+.2*(i%3)),z=rz*(-.8+.18*(i%3));
  light.ball(x+.62*Math.sin(a),1+.11*(i%7),z+.4+.25*Math.cos(a),.05,.05,.05,strings[index][i%3],null,5)
 }
 if(index===0){
  const bow=[0xff7f8f,0xffb35c,0xffe777,0x8fe08a,0x7cc8ff,0xc4a2ff].map(c=>new T.Color(c));
  for(const back of [false,true])light.surface(40,5,(u,v,p)=>{
   const a=(u-.5)*Math.PI,r=3.12-.62*v;p.set(r*Math.sin(a),.35+r*1.13*Math.cos(a),lz-.95)
  },(p,u,v)=>bow[Math.round(v*5)],null,false,!back);
  for(const s of sides){
   solid.crown([[s*2.8,.32,lz-.8,.42],[s*3.2,.24,lz-.75,.3],[s*2.4,.24,lz-.72,.32],[s*2.75,.2,lz-.5,.3]],0xbfe0f6,0xffffff,null,11);
   // Two hot-air balloons over the hill.
   const m=place(s*(.75+rx*.62),2.35+.35*(s>0),lz+.2,0,.86),c=s<0?[0xff6f61,0xfff3dc]:[0x4aa8e8,0xfff0b8];
   solid.lathe([[.1,-.52],[.28,-.3],[.48,.02],[.5,.28],[.36,.54],[.001,.66]],(p,u)=>new T.Color(c[Math.floor(u*8+.01)%2]),m,24);
   solid.lathe([[.1,-.86],[.13,-.68]],grade(0x8f4c2c,0xd09356,-.86,-.68),m,8);
   for(const d of sides)solid.tube([[d*.11,-.68,0],[d*.13,-.48,0]],()=>.012,0x8f4c2c,m,5,1)
  }
 }else if(aqua){
  const at=t=>[2.02*Math.sin(t),.15+2.2*Math.cos(t)];
  for(const s of sides)solid.tube(Array.from({length:7},(_,i)=>{const [x,y]=at(s*i*.262);return [x,y,-.62]}),()=>.075,grade(0xe09a2c,0xffe9a3,.2,2.5),home,8,14);
  for(let i=-5;i<=5;i++){const [x,y]=at(i*.29);solid.ball(x,y,-.56,.17-.012*Math.abs(i),.17-.012*Math.abs(i),.15,grade(0xe2b8e6,0xffffff,y-.15,y+.08),home,10)}
  star(0,2.6,-.6,.3,goldLight,home);
  for(const s of sides)for(let i=0;i<3;i++){
   const d=.5+.3*i;
   light.tube([[s*1.05,.1,.55],[s*(1.05+d*.45),1.15-.2*i,.62],[s*(1.05+d),.05,.8]],v=>.05-.022*v,i%2?0xa8f2ff:0xe6fdff,home,6,10)
  }
 }else if(autumn){
  const leaf=new T.Shape();leaf.moveTo(0,-.17);leaf.quadraticCurveTo(.15,0,0,.19);leaf.quadraticCurveTo(-.15,0,0,-.17);
  for(let i=0;i<(lite?26:38);i++){
   const t=i/(lite?25:37),a=t*tau*1.5-.6,r=1.75+.35*t;
   light.solid(new T.ExtrudeGeometry(leaf,{depth:.02,bevelEnabled:false,curveSegments:4}),[0xffd75a,0xfff0a6,0xffa93f][i%3],tilt(r*Math.sin(a),.75+2.45*t,-.35+r*.62*Math.cos(a),.2,0,a*1.7,home))
  }
  solid.crown([[0,2.86,-.45,.4],[-.36,2.74,-.4,.32],[.38,2.72,-.4,.32]],0xf0a52c,0xfff3a8,home,12);
  star(0,3.24,-.34,.27,goldLight,home);
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.5,y=1.62-.09*Math.abs(i-2.5),z=.3+.1*(i%2);
   solid.tube([[x,y+.5,z],[x,y+.1,z]],()=>.01,0x6d3520,home,5,1);
   light.ball(x,y,z,.1,.12,.1,strings[2][i%3],home,8);solid.skirt(y+.07,.1,.12,.01,grade(0xb8281f,0xff8a4a,y+.07,y+.17),home,6,.1)
  }
 }else{
  const ring=tilt(0,1.42,0,-.2,0,-.16,home);
  for(const flip of [false,true])light.surface(lite?56:80,4,(u,v,p)=>{const r=1.42+.5*v;p.set(r*Math.sin(u*tau),flip?-.012:.012,r*Math.cos(u*tau))},
   (p,u,v)=>new T.Color(0xffd98a).lerp(new T.Color(v>.4&&v<.6?0xfff6d8:0xc79bff),v),ring,true,!flip);
  // A crescent moon watches over the dome.
  const moon=new T.Shape();moon.absarc(0,0,.44,.75,tau-.75,false);moon.absarc(.2,0,.325,tau-1.18,1.18,true);
  light.solid(new T.ExtrudeGeometry(moon,{depth:.09,bevelEnabled:false,curveSegments:14}),grade(0xffc95a,0xfff6cf,-.4,.4),tilt(-1.55,2.35,-.7,0,0,.5,home));
  for(let i=0;i<10;i++){const a=(i-4)*.21;star(2.3*Math.sin(a),.65+2*Math.cos(a),-.75,.1+.05*(i%2),strings[3][i%3],home)}
 }
}
