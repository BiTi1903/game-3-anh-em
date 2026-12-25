import * as T from './three.module.min.js?v=87f95fef1d42';
import {terraces,palaceZ,groundAt} from './island-realm.js?v=87f95fef1d42';
import {islets} from './island-grand.js?v=87f95fef1d42';

// What moves outside an island from rank 3 on. All travellers are one mesh, and
// the graphics chip carries each one along its own way.
//  3 a flock of birds, sailing boats, leaping fish
//  4 a second flock, a whale behind the island, a hot-air balloon
//  5 airships or sky whales circle the floating island
const tau=Math.PI*2,sides=[-1,1];
const FLY=0,SAIL=1,LEAP=2,GLIDE=3;
// A leap takes this share of its period, the rest is spent under water.
export const airborne=.22,leapSpeed=.13;
const looks=[
 {bird:[0xffffff,0xffc648,0xbfd3e6],hull:[0xb0562e,0xffe2a8],sail:[0xffffff,0xff7a6b],fish:[0xff8a3c,0xfff0c8],whale:[0x4a8fe0,0xeaf6ff],ship:[0xff7f9d,0xfff3dc]},
 {bird:[0xfff4f8,0xff9fb6,0xf2a8c8],hull:[0xd97a9a,0xfff0f4],sail:[0xfff6fb,0x6fd6e6],fish:[0x3f8fd8,0xe6fbff],whale:[0x5a7de0,0xffe6f4],ship:[0x54c4dc,0xfff1f8]},
 {bird:[0xfff3dc,0xd8281c,0x5a2a24],hull:[0x7a2f22,0xffc56a],sail:[0xe8472c,0xffc648],fish:[0xe8391f,0xffe0a8],whale:[0xc9563a,0xffe9c4],ship:[0xd8401f,0xffd27a]},
 {bird:[0xbff4ff,0xfff0a8,0x8f7cff],hull:[0x4c3f96,0xc9b6ff],sail:[0xfff0a8,0x8f7cff],fish:[0x7de8ff,0xf2e0ff],whale:[0x7466e8,0xb8a8ff],ship:[0x7a5be0,0xffe79a]}
];
export const travelVertex=`
attribute vec3 color,centre;attribute vec2 way;attribute vec4 gait;uniform float time;varying vec3 vTint;
void main(){
 float f=fract(gait.x+time*gait.y),a=6.2832*f,kind=gait.z,limb=gait.w,pitch=0.,roll=0.,face=0.;
 vec3 p=position,c=centre;
 if(kind>1.5&&kind<2.5){
  float u=f/${airborne};
  c+=vec3(way.x*(u-.5),way.y*4.*u*(1.-u)-1.05,0.);
  pitch=atan(way.y*4.*(1.-2.*u),abs(way.x));face=sign(way.x)*1.5708;p.x+=limb*sin(time*14.);
  if(u>1.)p*=0.,c.y=-60.;
 }else{
  c+=vec3(way.x*cos(a),0.,way.y*sin(a));face=atan(-way.x*sin(a),way.y*cos(a));
  if(kind<.5){float beat=time*7.+position.z*3.+gait.x*30.;p.y+=limb*(.25+.75*sin(beat)*(.55+.45*sin(time*.9+gait.x*9.)));c.y+=.15*sin(time*.8+gait.x*20.);roll=-.12;}
  else if(kind<1.5){c.y+=.035*sin(time*1.7+gait.x*20.);roll=.06*sin(time*1.3+gait.x*9.);pitch=.04*sin(time*1.7+gait.x*20.);}
  else{p.y+=limb*sin(time*1.7+position.z*.8);c.y+=.16*sin(time*.6+gait.x*20.);roll=.05*sin(time*.7);}
 }
 vec3 n=normal;float s=sin(roll),k=cos(roll);
 p.xy=mat2(k,s,-s,k)*p.xy;n.xy=mat2(k,s,-s,k)*n.xy;
 s=sin(pitch);k=cos(pitch);p.yz=mat2(k,-s,s,k)*p.yz;n.yz=mat2(k,-s,s,k)*n.yz;
 s=sin(face);k=cos(face);p.xz=mat2(k,-s,s,k)*p.xz;n.xz=mat2(k,-s,s,k)*n.xz;
 vTint=color*(.68+.38*dot(normalize(n),normalize(vec3(.35,.85,.45))));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(c+p,1.);
}`;
export const travelFragment=`varying vec3 vTint;void main(){gl_FragColor=vec4(vTint,1.);}`;

const plain=hex=>new T.Color().setHex(hex,T.LinearSRGBColorSpace);
// `calm` leaves out about half of the travellers on weak phones.
export function travellers(index,rank,rx,rz,calm){
 const look=looks[index],pos=[],nor=[],rgb=[],centre=[],way=[],gait=[],idx=[],leaps=[];
 const ink=Object.fromEntries(Object.entries(look).map(([k,list])=>[k,list.map(plain)])),white=plain(0xffffff),dark=plain(0x2a2140);
 let now,size=1,shift=[0,0,0];
 // Each shape looks along +z. `limb` tells how far a wing or a tail swings.
 const put=(x,y,z,nx,ny,nz,c,limb=0)=>{
  pos.push(x*size+shift[0],y*size+shift[1],z*size+shift[2]);nor.push(nx,ny,nz);rgb.push(c.r,c.g,c.b);
  centre.push(...now.centre);way.push(...now.way);gait.push(now.phase,now.speed,now.kind,limb*size);return gait.length/4-1
 };
 // Rings of [along, centre up, half width, half height, swing].
 const loft=(rings,color,n=8,at=0)=>{
  const base=gait.length/4;
  rings.forEach(([z,y,a,b,limb=0],i)=>{for(let k=0;k<n;k++){const q=k*tau/n,sx=Math.sin(q),sy=Math.cos(q);put(at+a*sx,y+b*sy,z,sx,sy,0,color(sy,i,k),limb)}});
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<n;k++){const a=base+i*n+k,b=base+i*n+(k+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
 };
 const fin=(points,c,n=[.3,.9,.2])=>{const base=gait.length/4;for(const [x,y,z,limb] of points)put(x,y,z,...n,c,limb);for(let i=1;i<points.length-1;i++)idx.push(base,base+i,base+i+1)};
 const travel=(kind,at,path,speed,phase,k,draw)=>{now={kind,centre:at,way:path,speed,phase};size=k;shift=[0,0,0];draw()};

 const bird=()=>{
  const [body,beak,tip]=ink.bird;
  loft([[-.34,.02,.01,.01],[-.2,.01,.06,.05],[.02,0,.09,.09],[.2,.04,.07,.075],[.29,.05,.06,.06],[.34,.04,.01,.01]],()=>body,6);
  loft([[.32,.045,.025,.022],[.45,.03,.002,.002]],()=>beak,4);
  fin([[-.02,.02,-.2],[.02,.02,-.2],[.12,.03,-.46],[-.12,.03,-.46]],tip);
  for(const d of sides){
   fin([[d*.05,.04,.14,0],[d*.38,.08,.2,.16],[d*.36,.08,-.06,.16],[d*.05,.04,-.12,0]],body);
   fin([[d*.38,.08,.2,.16],[d*.82,.06,-.02,.44],[d*.36,.08,-.06,.16]],tip)
  }
 };
 const flock=(n,at,path,speed,phase,k)=>travel(FLY,at,path,speed,phase,k,()=>{
  for(let i=0;i<n;i++){const row=Math.ceil(i/2),d=i%2?1:-1;shift=[d*row*.62*k,.06*(i%3),-row*.6*k];bird()}
 });
 const boat=(at,path,speed,phase,k,cloth)=>travel(SAIL,at,path,speed,phase,k,()=>{
  const [hull,trim]=ink.hull,[one,two]=ink.sail;
  loft([[-.62,.16,.2,.2],[-.45,.1,.27,.24],[0,.06,.3,.24],[.4,.12,.2,.22],[.74,.28,.02,.06]],up=>up>.6?trim:hull,8);
  fin([[-.24,.3,-.56],[.24,.3,-.56],[.27,.27,0],[.02,.36,.7],[-.27,.27,0]],trim,[0,1,0]);
  loft([[-.03,.9,.03,.68],[.03,.9,.03,.68]],()=>hull,4);
  // Striped sails, slightly turned so that they show from above.
  for(let i=0;i<4;i++){const y=.42+i*.27,w=.72*(1-i*.23),v=.72*(1-(i+1)*.23);fin([[.02,y,-.05],[.16,y,-.05-w],[.12,y+.25,-.05-v],[.02,y+.25,-.05]],(i+cloth)%2?two:one,[.8,.6,.1])}
  fin([[0,.42,.68],[.1,.44,.08],[0,1.35,.06]],cloth?two:one,[.8,.6,.3]);
  fin([[0,1.56,0],[0,1.72,0],[.02,1.63,-.3]],two);
  // Foam behind the stern.
  for(const d of sides)fin([[d*.2,.02,-.3],[d*.3,.02,-.34],[d*.56,.02,-1.25]],white,[0,1,0])
 });
 const fish=(at,path,phase,k)=>{leaps.push({at,way:path,phase,k});travel(LEAP,at,path,leapSpeed,phase,k,()=>{
  const [back,belly]=ink.fish,long=index===1||index===3;
  loft([[-.62,0,.02,.03,.08],[-.38,.01,.07,.1,.04],[-.05,.02,.15,.19],[.25,.01,.15,.17],[.44,-.01,.09,.1],...long?[[.62,-.03,.03,.03]]:[[.52,-.01,.01,.01]]],(up,i)=>up<-.2?belly:!long&&i%2?white:back,9);
  for(const d of sides){fin([[d*.02,0,-.58,.08],[d*(long?.26:.06),long?0:d*.26,-.86,.16],[0,0,-.7,.12]],back);fin([[d*.12,-.04,.18],[d*.36,-.14,-.08],[d*.12,-.06,.02]],back);loft([[.32,.06,.01,.01],[.35,.06,.03,.035],[.38,.06,.01,.01]],()=>dark,5,d*.115)}
  fin([[0,.16,.14],[0,.4,-.12],[0,.16,-.14]],back,[.6,.6,0])
 })};
 const whale=(at,path,speed,phase,k)=>travel(GLIDE,at,path,speed,phase,k,()=>{
  const [back,belly]=ink.whale,pale=back.clone().lerp(white,.35);
  loft([[-1.5,.12,.03,.03,.2],[-1.1,.08,.12,.11,.12],[-.6,.03,.3,.28,.04],[0,0,.46,.42],[.5,0,.46,.4],[.85,-.02,.32,.27],[1,-.04,.03,.03]],(up,i,n)=>up<-.25?(n%2?belly:white):up>.75&&i%2?pale:back,14);
  for(const d of sides){
   fin([[0,.12,-1.42,.2],[d*.62,.2,-1.72,.3],[d*.5,.18,-1.95,.34],[0,.13,-1.62,.24]],back);
   fin([[d*.4,-.12,.42],[d*1.05,-.3,-.05,.1],[d*.95,-.28,-.28,.1],[d*.4,-.14,.02]],back);
   loft([[.56,.06,.01,.01],[.62,.06,.05,.06],[.68,.06,.01,.01]],()=>dark,6,d*.4)
  }
  for(const d of [-1,0,1])fin([[-.02,.4,.35],[.02,.4,.35],[d*.22+.05,.88-.12*Math.abs(d),.3,.05],[d*.22-.05,.88-.12*Math.abs(d),.3,.05]],plain(0xdff8ff))
 });
 const airship=(at,path,speed,phase,k)=>travel(GLIDE,at,path,speed,phase,k,()=>{
  const [skin,stripe]=ink.ship,[wood,trim]=ink.hull;
  loft([[-1.1,.75,.02,.02],[-.9,.75,.22,.22],[-.45,.75,.42,.42],[.05,.75,.48,.48],[.55,.75,.4,.4],[.88,.75,.2,.2],[1.02,.75,.02,.02]],(up,i,n)=>n%4<2?skin:stripe,16);
  loft([[-.42,.06,.1,.09],[-.3,.03,.17,.14],[.25,.03,.17,.14],[.5,.1,.03,.04]],up=>up>.5?trim:wood,8);
  for(const d of sides){for(const z of [-.28,.24])fin([[d*.12,.1,z],[d*.12,.1,z+.03],[d*.26,.42,z+.03],[d*.26,.42,z]],trim);fin([[d*.15,.75,-.72],[d*.55,.8,-1.18],[d*.5,.8,-1.3],[d*.08,.75,-1.02]],skin)}
  fin([[0,.9,-.72],[0,1.38,-1.18],[0,1.36,-1.3],[0,.8,-1.02]],skin,[.7,.6,0]);
  for(let i=0;i<5;i++)fin([[0,.13,-.42-i*.2,.03*i],[.02,.02,-.42-i*.2,.03*i],[.02,.05,-.6-i*.2,.03*i+.03],[0,.14,-.6-i*.2,.03*i+.03]],i%2?stripe:skin,[.6,.8,0])
 });
 const balloon=(at,path,speed,phase,k)=>travel(GLIDE,at,path,speed,phase,k,()=>{
  const [skin,stripe]=ink.ship,rings=[[.02,1.55],[.3,1.47],[.5,1.2],[.52,.95],[.38,.62],[.16,.36]],base=gait.length/4,n=14;
  rings.forEach(([r,y])=>{for(let i=0;i<n;i++){const q=i*tau/n;put(r*Math.sin(q),y,r*Math.cos(q),Math.sin(q),(y-.95)*1.4,Math.cos(q),i%4<2?skin:stripe)}});
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<n;j++){const a=base+i*n+j,b=base+i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
  loft([[-.12,0,.12,.1],[.12,0,.12,.1]],()=>ink.hull[0],4);fin([[-.13,.1,-.13],[.13,.1,-.13],[.13,.1,.13],[-.13,.1,.13]],ink.hull[1],[0,1,0]);
  for(const d of sides)fin([[d*.1,.08,0],[d*.12,.08,0],[d*.16,.4,0],[d*.14,.4,0]],ink.hull[1])
 });

 // Landscape screens show little water above the island, so there the lanes lie
 // nearer to it.
 const flat=rx>rz*1.3,far=-rz-(flat?2.3:5),wide=rx*1.45;
 flock(calm?4:7,[0,.6,-.9],[rx*1.2,rz*1.9],.034,.1,.62);
 if(rank<5){
  boat([0,-.56,far],[wide,.5],.021,.62,flat?.8:.95,0);
  if(!calm||rank>3)boat([0,-.56,far-(flat?1:1.9)],[-wide,.6],.017,.3,.8,1);
  fish([rx*.86,-.56,rz*1.06],[-1.4,1.25],.1,1);fish([-rx*.86,-.56,rz*1.06],[1.4,1.2],.55,1);
  fish([rx*.35,-.56,-rz-2.9],[1.5,1.2],.8,.95)
 }
 if(rank===4){
  flock(calm?3:5,[0,1.1,-1.6],[-rx*1.4,rz*2],.028,.55,.52);
  whale([0,-.6,far-(flat?1.8:2.6)],[wide*.9,.4],.014,.12,1.05);
  balloon([0,flat?.6:1.5,-rz-(flat?1.4:2.4)],[rx*.95,.5],.02,.45,.85)
 }
 if(rank===5){
  flock(calm?3:5,[0,1.2,-1.4],[-rx*1.35,rz*1.95],.038,.6,.6);
  const ship=index%2?whale:airship;
  ship([0,-.2,-.7],[rx*1.2,rz*1.5],.024,.2,.95);
  if(!calm)ship([0,flat?.6:1.1,-rz-(flat?1.6:3.4)],[-rx*1.15,.8],.02,.6,.7);
  balloon([-rx*.2,flat?.4:1.9,-rz-(flat?1.3:3.6)],[rx*.95,.6],.018,.05,.75)
 }
 const g=new T.BufferGeometry();
 for(const [name,data,n] of [['position',pos,3],['normal',nor,3],['color',rgb,3],['centre',centre,3],['way',way,2],['gait',gait,4]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 g.setIndex(idx);
 return {geometry:g,leaps}
}

// The ground is only a picture on phones, so an unseen block stands in for the
// sea, the island and the home, and hides what passes behind or below them.
export function shield(index,rank,rx,rz){
 const at=[],idx=[],n=14,pz=palaceZ(rz),levels=terraces(rank),base=levels.at(-1)[2],tall=rank>3?1:.72;
 // Turn a profile of [radius, height] around a point.
 const block=(profile,x,z,wide=1,deep=1)=>{
  const start=at.length/3;
  profile.forEach(([r,y],i)=>{for(let k=0;k<n;k++){
   const q=k*tau/n,a=start+i*n+k,b=start+i*n+(k+1)%n;at.push(x+r*wide*Math.sin(q),y,z+r*deep*Math.cos(q));
   if(i)idx.push(a-n,b-n,a,b-n,b,a)
  }})
 };
 // The great shell and the great tree stand taller than their home.
 if(index===1||index===2)block([[.02,-1.1],[.8,-.75],[1.1,0],[.85,.7],[.02,1.05]].map(([r,y])=>[r,base+2.05*tall+y]),0,pz-.35,1.25,.9);
 block([[1.0,0],[1.0,.8],[.68,.86],[.62,1.35],[.4,1.5],[.02,2.4]].map(([r,y])=>[r,base+y*tall]),0,pz);
 block(rank>4?[[.02,-2.4],[.5,-1.7],[.93,-.5],[.95,-.03],[.01,-.03]]:[[.95,-.56],[.95,-.03],[.01,-.03]],0,0,rx,rz);
 for(const [w,d,h] of levels)block([[.96,0],[.96,h-.04],[.01,h-.04]],0,pz,rx*w,rz*d);
 for(const [share,z] of islets.slice(0,rank>3?2:1))block([[.8,-.56],[.8,-.05],[.3,-.05],[.26,1.3],[.01,1.35]],share*rx,z);
 // The trees around the back, as islandModel() plants them.
 for(const s of sides)for(const [x,z] of [[.56,-.76],[.74,-.56],[.85,-.36]])block([[.1,0],[.48,.45],[.48,1.1],[.24,1.5],[.01,1.75]].map(([r,y])=>[r,y+groundAt(rank,x,z)]),s*x*rx,z*rz);
 // The palm islets behind an island on the sea, see islandModel().
 if(rank<5)for(const [x,z] of [[-.52,-6.5],[.6,-6.8]])block([[.5,-.56],[.1,-.46],[.08,.1],[.42,.14],[.3,.5],[.01,.6]],x*rx,z);
 if(rank<5)block([[60,-.565],[0,-.565]],0,0);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(idx);
 return g
}
