import * as T from './three.module.min.js?v=0d1ad2426ba9';
import {terraces,palaceZ,groundAt} from './island-realm.js?v=0d1ad2426ba9';
import {islets} from './island-grand.js?v=0d1ad2426ba9';
import {crags} from './island-wilds.js?v=0d1ad2426ba9';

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
attribute vec3 color,centre;attribute vec2 way;attribute vec4 gait;uniform float time;varying vec3 vTint,vLean;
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
 vTint=color;vLean=normalize(n);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(c+p,1.);
}`;
// Soft like the pets: a wide light from the sun, a cool one from the sky, and a bright rim.
export const travelFragment=`varying vec3 vTint,vLean;uniform vec3 warm,cool;
void main(){
 vec3 n=normalize(vLean);vec3 eye=normalize(vec3(0.,.61,.79));if(dot(n,eye)<0.&&!gl_FrontFacing)n=-n;
 float sun=dot(n,normalize(vec3(.5,.72,.42))),soft=smoothstep(-.55,1.,sun),rim=pow(1.-clamp(dot(n,eye),0.,1.),2.6);
 vec3 ink=vTint*mix(cool,warm,soft);
 ink+=vec3(1.)*(.2*pow(max(0.,dot(reflect(-eye,n),normalize(vec3(.5,.72,.42)))),14.)+.2*rim*(.4+.6*n.y));
 gl_FragColor=vec4(min(ink,vec3(1.)),1.);
}`;
// The light of the sun and the shade on them, by the hour of each island.
export const travelLight=[[[1.12,1.08,.98],[.5,.6,.78]],[[1.1,1.08,1.06],[.56,.62,.82]],[[1.16,.98,.82],[.62,.44,.6]],[[1.06,1.02,1.2],[.46,.42,.78]]];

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
 // A sheet of cloth, a wing or a fluke: a grid whose points `at(u, v)` gives as [x, y, z, swing].
 const sheet=(nu,nv,at,color)=>{
  const base=gait.length/4,row=nu+1,p=[];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)p.push(at(i/nu,j/nv));
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
   const a=p[j*row+Math.min(nu,i+1)],b=p[j*row+Math.max(0,i-1)],c=p[Math.min(nv,j+1)*row+i],d=p[Math.max(0,j-1)*row+i],q=p[j*row+i];
   const [ax,ay,az]=[0,1,2].map(k=>a[k]-b[k]),[bx,by,bz]=[0,1,2].map(k=>c[k]-d[k]);let n=[ay*bz-az*by,az*bx-ax*bz,ax*by-ay*bx],l=Math.hypot(...n)||1;if(n[1]<0)l=-l;
   put(q[0],q[1],q[2],n[0]/l,n[1]/l,n[2]/l,color(i/nu,j/nv),q[3]||0);
   if(i<nu&&j<nv){const o=base+j*row+i;idx.push(o,o+1,o+row,o+1,o+row+1,o+row)}
  }
 };
 // A smooth line through the rings that a shape is described with.
 const round=(rings,n)=>{
  const out=[],get=(i,k)=>rings[Math.max(0,Math.min(rings.length-1,i))][k]||0;
  for(let i=0;i<n;i++){const f=i*(rings.length-1)/(n-1),a=Math.min(rings.length-2,Math.floor(f)),t=f-a;out.push([0,1,2,3,4].map(k=>{const [p,q,r,z]=[get(a-1,k),get(a,k),get(a+1,k),get(a+2,k)],v=.5*(2*q+(r-p)*t+(2*p-5*q+4*r-z)*t*t+(3*q-p-3*r+z)*t*t*t);return k===2||k===3?Math.max(.003,v):v}))}
  return out
 };
 const fin=(points,c,n=[.3,.9,.2])=>{const base=gait.length/4;for(const [x,y,z,limb] of points)put(x,y,z,...n,c,limb);for(let i=1;i<points.length-1;i++)idx.push(base,base+i,base+i+1)};
 const travel=(kind,at,path,speed,phase,k,draw)=>{now={kind,centre:at,way:path,speed,phase};size=k;shift=[0,0,0];draw()};

 const lots=n=>calm?Math.ceil(n*.6):n;
 const bird=()=>{
  const [body,beak,tip]=ink.bird;
  loft(round([[-.36,.03,.01,.01],[-.2,.02,.065,.055],[0,0,.1,.095],[.18,.03,.075,.075],[.27,.06,.07,.068],[.35,.05,.015,.015]],lots(9)),up=>up<-.3?white:body,lots(8));
  loft([[.32,.05,.028,.024],[.46,.03,.002,.002]],()=>beak,4);
  // Wings with a bend at the wrist and pointed feathers, and a tail like a fan.
  for(const d of sides){
   sheet(lots(7),3,(u,v)=>{const span=.04+.82*u,front=.17+.1*Math.sin(u*3)-.22*u*u,deep=(.3-.22*u**1.6)*(1+.1*Math.cos(u*22)*v);return [d*span,.05+.1*Math.sin(u*2.4)-.02*v,front-deep*v,.5*u**1.7]},(u,v)=>u>.62||v>.9?tip:body);
  }
  sheet(4,1,(u,v)=>[(u-.5)*(.07+.27*v),.03,-.24-.24*v-.05*Math.cos((u-.5)*3)*v],(u,v)=>v?tip:body)
 };
 const flock=(n,at,path,speed,phase,k)=>travel(FLY,at,path,speed,phase,k,()=>{
  for(let i=0;i<n;i++){const row=Math.ceil(i/2),d=i%2?1:-1;shift=[d*row*.62*k,.06*(i%3),-row*.6*k];bird()}
 });
 const boat=(at,path,speed,phase,k,cloth)=>travel(SAIL,at,path,speed,phase,k,()=>{
  const [hull,trim]=ink.hull,[one,two]=ink.sail,deck=hull.clone().lerp(trim,.45);
  loft(round([[-.66,.24,.17,.13],[-.5,.13,.27,.23],[-.1,.06,.31,.25],[.35,.1,.23,.22],[.66,.22,.09,.13],[.82,.34,.012,.03]],lots(12)),(up,i)=>up>.55?trim:up>.3?one:up<-.55?deck:hull,lots(14));
  sheet(4,lots(7),(u,v)=>{const z=-.6+1.28*v,w=.25*Math.sqrt(Math.max(0,1-((z+.12)/.86)**2));return [(u-.5)*2*w,.29+.1*v*v,z]},()=>deck);
  loft([[-.42,.4,.13,.1],[-.2,.4,.13,.1]],up=>up>.6?two:trim,6);
  loft([[-.055,.95,.012,.66],[-.025,.95,.022,.68],[.005,.95,.012,.66]],()=>hull,6);
  // Sails filled by the wind, in stripes.
  const belly=(u,v)=>.24*Math.sin(Math.PI*Math.min(1,.12+.88*u))*Math.sin(Math.PI*(.15+.7*v));
  sheet(lots(6),lots(8),(u,v)=>[.02+belly(u,v),.44+1.1*v,-.06-(.78-.7*v)*u],(u,v)=>Math.floor(v*4.01+cloth)%2?two:one);
  sheet(lots(4),lots(6),(u,v)=>[.02+belly(u,v)*.7,.42+.95*v,.02+(.72*(1-v))*u],()=>cloth?two:one);
  sheet(4,1,(u,v)=>[.03*Math.sin(u*6),1.56+.13*v-.03*u,-.02-.3*u,.05*u],()=>two);
  loft([[-.62,.5,.01,.01],[-.58,.5,.05,.06],[-.54,.5,.01,.01]],()=>plain(0xffe08a),6);
  // Foam behind the stern and at the bow.
  for(const d of sides){sheet(3,1,(u,v)=>[d*(.18+.24*u+.09*v*(1-u)),.015,-.25-.62*u-.09*v*(1-u)],()=>white);sheet(2,1,(u,v)=>[d*(.05+.24*u+.05*v),.02,.62-.4*u-.03*v],()=>white)}
 });
 const fish=(at,path,phase,k)=>{leaps.push({at,way:path,phase,k});travel(LEAP,at,path,leapSpeed,phase,k,()=>{
  const [back,belly]=ink.fish,long=index===1||index===3;
  loft([[-.62,0,.02,.03,.08],[-.38,.01,.07,.1,.04],[-.05,.02,.15,.19],[.25,.01,.15,.17],[.44,-.01,.09,.1],...long?[[.62,-.03,.03,.03]]:[[.52,-.01,.01,.01]]],(up,i)=>up<-.2?belly:!long&&i%2?white:back,9);
  for(const d of sides){fin([[d*.02,0,-.58,.08],[d*(long?.26:.06),long?0:d*.26,-.86,.16],[0,0,-.7,.12]],back);fin([[d*.12,-.04,.18],[d*.36,-.14,-.08],[d*.12,-.06,.02]],back);loft([[.32,.06,.01,.01],[.35,.06,.03,.035],[.38,.06,.01,.01]],()=>dark,5,d*.115)}
  fin([[0,.16,.14],[0,.4,-.12],[0,.16,-.14]],back,[.6,.6,0])
 })};
 const whale=(at,path,speed,phase,k)=>travel(GLIDE,at,path,speed,phase,k,()=>{
  const [back,belly]=ink.whale,pale=back.clone().lerp(white,.4),deep=back.clone().multiplyScalar(.82),n=lots(20),long=lots(20);
  // A round head, a throat with folds, pale spots on the back.
  loft(round([[-1.62,.16,.03,.035,.24],[-1.25,.11,.1,.1,.15],[-.75,.04,.27,.26,.06],[-.15,0,.47,.44],[.4,0,.53,.47],[.85,-.01,.42,.38],[1.12,-.03,.2,.19],[1.2,-.04,.01,.01]],long),(up,i,j)=>{
   const f=i/(long-1);if(up<-.32)return f>.45&&j%2?belly.clone().multiplyScalar(.9):belly;if(up<-.1)return pale;
   return (i*7+j*5)%11===0&&up>.2?pale:up>.85?deep:back},n);
  for(const d of sides){
   sheet(lots(6),3,(u,v)=>[d*(.02+.72*u),.15+.12*u*u+.03*Math.sin(v*3),-1.5-.42*u**1.5-(.3-.2*u)*v+.12*Math.sin(v*3.1)*(1-u),.24+.12*u],(u,v)=>v>.8?pale:back);
   sheet(lots(6),2,(u,v)=>[d*(.42+.78*u),-.16-.16*u,.52-.62*u-(.4-.27*u)*v,.1*u],(u,v)=>v>.7?pale:deep);
   loft([[.68,.03,.004,.004],[.72,.03,.045,.05],[.79,.03,.05,.055],[.84,.03,.004,.004]],()=>dark,lots(8),d*.42);loft([[.765,.055,.002,.002],[.78,.055,.016,.018],[.8,.055,.002,.002]],()=>white,5,d*.462)
  }
  sheet(3,2,(u,v)=>[0,.42+.2*u-.03*v,-.35-.24*u-.24*v*(1-u)],()=>deep);
  // The spout falls apart to both sides.
  for(let i=0;i<5;i++){const q=(i-2)*.5;sheet(1,4,(u,v)=>[(u-.5)*.05+.34*Math.sin(q)*v,.44+.62*Math.sin(v*2.2)*(1-.12*Math.abs(i-2)),.42+.08*Math.cos(i)*v,.05*v],()=>plain(0xdff8ff))}
 });
 const airship=(at,path,speed,phase,k)=>travel(GLIDE,at,path,speed,phase,k,()=>{
  const [skin,stripe]=ink.ship,[wood,trim]=ink.hull,n=lots(24),gold=plain(0xffd36a),lit=plain(0xfff0a8);
  loft(round([[-1.2,.78,.015,.015],[-.95,.77,.22,.22],[-.45,.75,.45,.45],[.1,.75,.52,.52],[.6,.75,.42,.42],[.95,.75,.2,.2],[1.08,.75,.015,.015]],lots(16)),(up,i,j)=>i===Math.floor(lots(16)*.58)?gold:j%Math.round(n/4)<n/8?skin:stripe,n);
  loft(round([[-.5,.12,.03,.03],[-.4,.03,.16,.13],[.1,.01,.19,.15],[.42,.05,.12,.11],[.56,.12,.01,.02]],lots(10)),(up,i)=>up>.55?trim:up>.05&&i%2?lit:wood,lots(12));
  for(const d of sides){
   for(const z of [-.3,-.02,.26])fin([[d*.13,.12,z],[d*.13,.12,z+.025],[d*.3,.4,z+.025],[d*.3,.4,z]],trim);
   sheet(3,2,(u,v)=>[d*(.12+.5*u),.77+.06*u,-.66-.42*u-(.44-.2*u)*v,.02*u],(u,v)=>v>.8?gold:stripe);
   // A propeller on each side of the cabin.
   loft([[-.22,.1,.02,.02],[-.14,.1,.045,.045],[-.06,.1,.02,.02]],()=>gold,6,d*.27);for(const a of [0,2.1,4.2])fin([[d*.27,.1,-.24],[d*.27+.17*Math.sin(a),.1+.17*Math.cos(a),-.235],[d*.27+.16*Math.sin(a+.35),.1+.16*Math.cos(a+.35),-.25]],trim,[0,.3,-1])
  }
  sheet(3,2,(u,v)=>[0,.95+.46*u,-.66-.42*u-(.42-.18*u)*v],(u,v)=>v>.8?gold:stripe);
  sheet(1,lots(12),(u,v)=>[.05*Math.sin(v*9),.1+.09*(u-.5)+.05*Math.sin(v*7),-.5-1.15*v,.1*v],(u,v)=>Math.floor(v*6)%2?stripe:skin)
 });
 const balloon=(at,path,speed,phase,k)=>travel(GLIDE,at,path,speed,phase,k,()=>{
  const [skin,stripe]=ink.ship,[wood,trim]=ink.hull,n=calm?16:32,gold=plain(0xffd36a),rows=lots(12),base=gait.length/4;
  // Puffed panels, each round in itself.
  const line=round([[.02,1.66,0,0],[.3,1.58,0,0],[.54,1.3,0,0],[.57,1.02,0,0],[.42,.68,0,0],[.2,.42,0,0],[.15,.35,0,0]],rows);
  line.forEach(([r,y],i)=>{for(let j=0;j<n;j++){const q=j*tau/n,puff=1-.055*(j%4===0?1:0)*Math.min(1,r*4);put(r*puff*Math.sin(q),y,r*puff*Math.cos(q),Math.sin(q),(y-1)*1.5,Math.cos(q),i===rows-2||i===Math.floor(rows*.45)?gold:j%8<4?skin:stripe)}});
  for(let i=0;i<rows-1;i++)for(let j=0;j<n;j++){const a=base+i*n+j,b=base+i*n+(j+1)%n;idx.push(a,b,a+n,b,b+n,a+n)}
  loft([[-.13,.01,.1,.08],[-.1,0,.13,.11],[.1,0,.13,.11],[.13,.01,.1,.08]],(up,i,j)=>up>.55?trim:j%2?wood:wood.clone().lerp(trim,.28),lots(12));
  sheet(1,1,(u,v)=>[(u-.5)*.24,.105,(v-.5)*.24],()=>trim);
  for(const a of [.78,2.35,3.92,5.5])fin([[.13*Math.sin(a),.1,.13*Math.cos(a)],[.15*Math.sin(a+.1),.1,.15*Math.cos(a+.1)],[.17*Math.sin(a+.05),.38,.17*Math.cos(a+.05)],[.15*Math.sin(a),.38,.15*Math.cos(a)]],trim);
  // Little flags hang around it.
  for(let i=0;i<(calm?6:12);i++){const a=i*tau/12*(calm?2:1),r=.585,y=.98;fin([[r*Math.sin(a-.16),y,r*Math.cos(a-.16)],[r*Math.sin(a+.16),y,r*Math.cos(a+.16)],[(r+.02)*Math.sin(a),y-.15,(r+.02)*Math.cos(a)]],i%2?gold:white,[Math.sin(a),.3,Math.cos(a)])}
  loft([[-.03,.3,.004,.004],[0,.3,.035,.06],[.03,.3,.004,.004]],()=>plain(0xffe07a),6)
 });

 // Landscape screens show little water above the island, so there the lanes lie
 // nearer to it.
 const flat=rx>rz*1.3,far=-rz-(flat?2.3:5),wide=rx*1.45;
 flock(calm?4:7,[0,.9,-rz*1.05],[rx*1.2,rz*.95],.034,.1,.62);
 if(rank<5){
  boat([0,-.56,far],[wide,.5],.021,.62,flat?.8:.95,0);
  if(!calm||rank>3)boat([0,-.56,far-(flat?1:1.9)],[-wide,.6],.017,.3,.8,1);
  fish([rx*.86,-.56,rz*1.06],[-1.4,1.25],.1,1);fish([-rx*.86,-.56,rz*1.06],[1.4,1.2],.55,1);
  fish([rx*.35,-.56,-rz-2.9],[1.5,1.2],.8,.95)
 }
 if(rank===4){
  flock(calm?3:5,[0,1.3,-rz*1.15],[-rx*1.4,rz],.028,.55,.52);
  whale([0,-.6,far-(flat?1.8:2.6)],[wide*.9,.4],.014,.12,1.05);
  balloon([0,flat?.6:1.5,-rz-(flat?1.4:2.4)],[rx*.95,.5],.02,.45,.85)
 }
 if(rank===5){
  flock(calm?3:5,[0,1.4,-rz*1.1],[-rx*1.35,rz],.038,.6,.6);
  const ship=index%2?whale:airship;
  ship([0,flat?.3:.5,-rz-(flat?1.2:1.7)],[rx*1.25,rz*.42],.024,.2,1);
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
 // The rocks behind an island on the sea, see island-wilds.js.
 if(rank<5)for(const [share,x,z,r,h] of crags(index,rank))block([[1.08*r,-.56],[.9*r,h-.1],[.7*r,h+.12],[.01,h+.14]],share*rx+x,z*rz/3.36,1,.84);
 if(rank<5)block([[60,-.565],[0,-.565]],0,0);
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setIndex(idx);
 return g
}
