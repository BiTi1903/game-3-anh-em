import * as T from './three.module.min.js?v=87f95fef1d42';
import {islandSpan,wobble} from './pet-islands.js?v=87f95fef1d42';
import {islets} from './island-grand.js?v=87f95fef1d42';
import {terraces,palaceZ,falls} from './island-realm.js?v=87f95fef1d42';
import {travellers,travelVertex,travelFragment,shield,airborne,leapSpeed} from './island-travel.js?v=87f95fef1d42';
import {yardZ} from './island-ranks.js?v=87f95fef1d42';

// Living effects of an upgraded island. They move on the graphics chip, in at
// most six draw calls, so they also run over the still picture of the ground
// that phones keep behind the pets.
//  2 butterflies, bubbles, leaves or fireflies
//  3 running waterfalls with mist, shafts of light over the manor, and life
//    outside the island: surf, boats, birds and leaping fish (island-travel.js)
//  4 a magic circle turns in the yard, ribbons of light wind around the castle
//  5 a dragon circles the palace, clouds stream past the floating island,
//    shooting stars over the night island
const tau=Math.PI*2,sides=[-1,1];
const TWINKLE=0,FALL=1,RISE=2,ORBIT=3,SPRAY=4,FLUTTER=5,SPLASH=6;
const GLOW=0,SPARK=1,PETAL=2,WINGS=3,BUBBLE=4,DROP=5;
const FLOW=0,CIRCLE=1,BEAM=2,CLOUD=3,SURF=4,METEOR=5,RIPPLE=6;
const looks=[
 {drift:[0xffffff,0xffa9cf,0xffe07a],air:[0xffef9a,0xffffff,0xffb7dc],magic:0xfff07a,trail:[0xffe66b,0x7dffb0,0xff9ad0],water:0xe9fbff,cloud:0xffffff,
  dragon:[0x12b886,0xa8ffd0,0xffd34d,0xfff6c8]},
 {drift:[0xffffff,0xc9fbff,0xffd6ea],air:[0xffffff,0xbdfcff,0xffd1ea],magic:0xfff3ff,trail:[0x8ff6ff,0xffa9dc,0xffffff],water:0xeafdff,cloud:0xfff2fb,
  dragon:[0x1f8fe0,0xb8f4ff,0xff9fd0,0xffffff]},
 {drift:[0xff8a2b,0xffd24a,0xe8472c],air:[0xffe07a,0xffb04a,0xfff3c4],magic:0xffc24a,trail:[0xffb52e,0xff5f3a,0xfff0a0],water:0xf4fbff,cloud:0xfff0dc,
  dragon:[0xd8281c,0xff9a4a,0xffd23f,0xfff0b8]},
 {drift:[0xfff3a8,0xd9c2ff,0xa8f4ff],air:[0xfff3a8,0xffffff,0xb5f3ff],magic:0xb79bff,trail:[0x8df0ff,0xc99bff,0xfff0a0],water:0xdfe8ff,cloud:0xd9c8ff,
  dragon:[0x5a35d8,0xc9a6ff,0x7df0ff,0xfff2b0]}
];
const vertex=`
attribute vec3 reach,tint;attribute vec4 path;attribute vec2 look;
uniform float time,unit;
varying vec3 vTint;varying vec4 vLook;
void main(){
 float kind=look.x,phase=path.x,speed=path.y,size=path.z,f=fract(phase+time*speed);
 vec3 p=position;float fade=1.,turn=path.w+time*.7,flap=1.;
 if(kind<.5){fade=.55+.45*sin(time*speed*6.283+phase*6.283);size*=.8+.3*fade;turn=0.;}
 else if(kind<1.5){p+=vec3(reach.x*sin(f*6.283*1.5+phase*20.),-reach.y*f,reach.z*sin(f*6.283+phase*9.));fade=smoothstep(0.,.12,f)*smoothstep(1.,.86,f);turn+=f*9.;flap=.35+.65*abs(cos(f*17.+phase*9.));}
 else if(kind<2.5){p+=vec3(reach.x*sin(f*6.283+phase*20.),reach.y*f,reach.z*f);fade=smoothstep(0.,.14,f)*smoothstep(1.,.66,f);turn=.12*sin(time+phase*9.);}
 else if(kind<3.5){float a=6.283*f;p+=vec3(reach.x*sin(a),reach.y*sin(a*2.+phase*6.),reach.z*cos(a));fade=.6+.4*sin(time*3.+phase*40.);}
 else if(kind<4.5){p+=vec3(reach.x*f,4.*reach.y*f*(1.-f),reach.z*f);fade=smoothstep(1.,.7,f);}
else if(kind>5.5){f=f/speed/.9;p+=vec3(reach.x*f,4.*reach.y*f*(1.-f),reach.z*f);fade=step(f,1.)*smoothstep(1.,.6,f);}
else{float a=time*speed*6.283+phase*6.283;p+=vec3(reach.x*sin(a),reach.y*sin(a*2.3+phase),reach.z*cos(a*1.4));turn=.5*sin(a*1.7);flap=.25+.75*abs(sin(time*9.+phase*30.));}
 vTint=tint;vLook=vec4(look.y,fade,turn,flap);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
 gl_PointSize=fade<.01?0.:clamp(size*unit,2.,180.);
}`;
const fragment=`
varying vec3 vTint;varying vec4 vLook;
void main(){
 vec2 q=(gl_PointCoord-.5)*2.;q.y=-q.y;
 float c=cos(vLook.z),s=sin(vLook.z),kind=vLook.x,a=0.,solid=1.;vec3 ink=vTint;
 vec2 r=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
 float d=length(q);
 if(kind<.5){a=pow(max(0.,1.-d),2.2);ink=mix(ink,vec3(1.),smoothstep(.45,1.,a));solid=.45;}
 else if(kind<1.5){float ray=max(0.,1.-abs(r.x)*9.*(.25+abs(r.y)))*max(0.,1.-abs(r.y))+max(0.,1.-abs(r.y)*9.*(.25+abs(r.x)))*max(0.,1.-abs(r.x));a=min(1.,ray+.8*pow(max(0.,1.-d*1.5),2.));ink=mix(ink,vec3(1.),.7*smoothstep(.5,1.,a));solid=.6;}
 else if(kind<2.5){vec2 e=vec2(r.x/max(.2,vLook.w*.62),r.y);float k=length(vec2(e.x*(1.+.5*e.y),e.y));a=1.-smoothstep(.82,.94,k);ink=mix(ink*.82,mix(ink,vec3(1.),.35),.5+.5*r.y);}
 else if(kind<3.5){
  vec2 w=vec2(abs(r.x)/vLook.w,r.y);
  float up=length((w-vec2(.46,.24))/vec2(.45,.42)),low=length((w-vec2(.34,-.34))/vec2(.32,.32));
  float body=max(abs(r.x)/.07,abs(r.y)/.5);
  a=1.-smoothstep(.88,1.,min(min(up,low),body));
  ink=body<1.?vec3(.28,.17,.2):mix(mix(ink,vec3(1.),.55),ink*.86,smoothstep(.35,.9,min(up,low)));
 }else if(kind<4.5){a=.16*step(d,.9)+.75*smoothstep(.68,.84,d)*(1.-smoothstep(.86,.96,d));a+=.9*(1.-smoothstep(.1,.2,length(q-vec2(-.34,.36))));ink=mix(ink,vec3(1.),.5);solid=.8;}
else{a=1.-smoothstep(.55,.95,d);ink=mix(ink,vec3(1.),.55*(1.-smoothstep(.0,.5,d)));solid=.9;}
 a*=vLook.y;
 if(a<.01)discard;
 gl_FragColor=vec4(ink*a,a*solid);
}`;
// Water, the magic circle, light beams and clouds share one mesh and shader.
const sheetVertex=`
attribute vec3 color,info;uniform float time;varying vec2 at;varying vec3 vTint;varying vec2 what;
void main(){
 at=uv;vTint=color;what=info.xy;vec3 p=position;
 if(info.x>4.5){what.y=fract(info.y+time*info.z)/info.z;if(info.x<5.5)p+=vec3(-6.,-2.7,0.)*what.y;}
 else if(info.x>3.5)what.y=info.y;
 else if(info.x>2.5)p.x+=info.z>1.?info.z*(fract(time*.014+info.y)-.5):info.z*sin(time*.11+info.y*6.283);
 else if(info.x>1.5)p.x+=(uv.y*uv.y)*info.z*sin(time*.35+info.y*6.283);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const sheetFragment=`
uniform float time;varying vec2 at;varying vec3 vTint;varying vec2 what;
float line(float d,float w){return 1.-smoothstep(w,w+.022,abs(d));}
float box(vec2 p,float turn,float r){float c=cos(turn),s=sin(turn);vec2 q=abs(vec2(c*p.x-s*p.y,s*p.x+c*p.y));return max(q.x,q.y)-r;}
float blob(vec2 p,vec2 c,float r){return max(0.,1.-length((p-c)*vec2(1.,1.25))/r);}
void main(){
 float a=0.,solid=.3;vec3 ink=vTint;
 if(what.x<.5){
  float lane=sin(at.x*23.+what.y*9.)*.5+.5,run=fract(at.y*1.6-time*(.75+.35*lane)+lane*3.+what.y);
  float streak=smoothstep(0.,.25,run)*smoothstep(.75,.3,run);
  a=(.2+.75*streak*(.45+.55*lane))*smoothstep(0.,.12,at.x)*smoothstep(1.,.88,at.x)*smoothstep(1.,.8,at.y);solid=.75;
 }else if(what.x<1.5){
  vec2 p=(at-.5)*2.;float r=length(p),g=atan(p.y,p.x),t=time*.35;
  float pulse=.75+.25*sin(time*1.7);
  a=line(r-.95,.012)+line(r-.8,.008)+.8*line(r-.36,.008);
  float rune=step(.5,fract(sin(floor((g+t)*3.8197)*12.9)*43.7))*.7+.3,ticks=fract((g+t)*3.8197);
  a+=line(r-.875,.028)*step(.2,ticks)*step(ticks,.8)*rune*(.6+.4*step(.5,fract(ticks*3.)));
  float in1=step(r,.8);
  a+=in1*(line(box(p,t*1.3,.565),.008)+line(box(p,t*1.3+.7854,.565),.008));
  a+=.22*smoothstep(1.,.2,r)+.5*pow(max(0.,1.-r*2.9),1.5);
  a*=pulse*step(r,1.);ink=mix(ink,vec3(1.),.35*smoothstep(.8,1.4,a));a=min(1.,a);solid=.4;
 }else if(what.x<2.5){
  float x=abs(at.x-.5)*2.;
  a=pow(max(0.,1.-x),1.7)*pow(1.-at.y,1.25)*smoothstep(0.,.05,at.y)*(.55+.25*sin(time*1.1+what.y*20.));
  a+=.5*pow(max(0.,1.-x*4.),2.)*pow(1.-at.y,2.)*smoothstep(0.,.05,at.y);a*=.8;solid=.12;
 }else if(what.x>5.5){
  float r=length(at-.5)*2.,age=what.y/1.7;
  a=age>1.?0.:(line(r-.15-.8*age,.05)+.6*line(r-.7*age,.03))*(1.-age)*step(r,1.);solid=.8;
 }else if(what.x>4.5){
  float x=abs(at.y-.5)*2.,age=what.y/1.2;
  a=age>1.?0.:pow(max(0.,1.-x),2.)*pow(1.-at.x,1.6)*sin(3.1416*age);ink=mix(ink,vec3(1.),smoothstep(.4,.9,a));solid=.3;
 }else if(what.x>3.5){
  // Lines of foam run to the shore and break up.
  float g=at.x*6.2832,run=at.y*2.4+time*.17+.1*sin(g*7.)+.07*sin(g*13.+1.),row=floor(run),w=fract(run);
  a=smoothstep(.5,.62,w)*smoothstep(.78,.66,w)*(.55+.45*sin(g*(17.+4.*sin(row*7.))+row*5.));
  a*=smoothstep(0.,.12,at.y)*pow(1.-at.y,.6);solid=.85;
 }else{
  vec2 p=(at-.5)*vec2(3.2,1.6);
  float d=blob(p,vec2(0.,.05),.72)+blob(p,vec2(-.72,-.18),.6)+blob(p,vec2(.7,-.15),.62)+blob(p,vec2(.3,.22),.5)+blob(p,vec2(-1.12,-.3),.38)+blob(p,vec2(1.15,-.28),.4);
  a=smoothstep(.12,.75,d)*.86*smoothstep(0.,.3,at.y);ink=mix(ink*.86,vec3(1.),smoothstep(.15,.75,at.y));solid=1.;
 }
 if(a<.01)discard;
 gl_FragColor=vec4(ink*a,a*solid);
}`;
// Three comets with long tails wind around the home.
const trailVertex=`
attribute vec3 color,info;uniform float time;varying vec2 at;varying vec3 vTint;
void main(){
 at=uv;vTint=color;
 float a=time*info.y+info.x*6.283-uv.x*2.7,wide=.13*pow(1.-uv.x,.7);
 vec3 p=position;float r=info.z*(1.+.1*sin(a*2.+info.x*9.));
 p+=vec3(r*cos(a),.75*sin(a*.5+info.x*6.283)+(uv.y-.5)*2.*wide,r*.72*sin(a));
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const trailFragment=`
varying vec2 at;varying vec3 vTint;
void main(){
 float x=abs(at.y-.5)*2.,a=pow(max(0.,1.-x),1.4)*pow(1.-at.x,1.3);
 vec3 ink=mix(vTint,vec3(1.),.75*smoothstep(.55,1.,(1.-x)*(1.-at.x*1.4)));
 gl_FragColor=vec4(ink*a,a*.55);
}`;
// The dragon is one skin that follows a curve. `along` runs from the head (0)
// to the tail (1), and `position` is the offset to the side, up and forward.
const dragonVertex=`
attribute vec3 color;attribute float along;uniform float time;uniform vec3 heart,orbit;varying vec3 vTint;varying float glint;
vec3 way(float u){return heart+vec3(orbit.x*cos(u),orbit.y*sin(u*2.+.7)+.16*sin(u*5.),orbit.z*sin(u));}
void main(){
 float u=time*.42-along*2.5;
 vec3 c=way(u),t=normalize(way(u+.02)-c),s=normalize(cross(t,vec3(0.,1.,0.))),v=cross(s,t);
 c+=v*.1*sin(along*17.-time*3.4)*smoothstep(0.,.12,along);
 vec3 n=normalize(s*normal.x+v*normal.y+t*normal.z);
 float day=.62+.38*dot(n,normalize(vec3(.35,.85,.45)));
 glint=pow(max(0.,sin(along*46.-time*5.)),12.)*.45;
 vTint=color*day*1.12+.16*pow(1.-abs(n.z),3.);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(c+s*position.x+v*position.y+t*position.z,1.);
}`;
const dragonFragment=`varying vec3 vTint;varying float glint;void main(){gl_FragColor=vec4(vTint+glint,1.);}`;
const blend={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};
const plain=hex=>new T.Color().setHex(hex,T.LinearSRGBColorSpace);
function geometry(parts,index){
 const g=new T.BufferGeometry();
 for(const [name,data,n] of parts)g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 if(index)g.setIndex(index);
 return g
}

function dragonSkin([body,belly,mane,horn]){
 const pos=[],nor=[],rgb=[],along=[],idx=[],tones=[body,belly,mane,horn].map(plain);
 const put=(x,y,z,nx,ny,nz,c,s)=>{if(!s){x*=1.35;y*=1.35;z*=1.35}const l=Math.hypot(nx,ny,nz)||1;pos.push(x,y,z);nor.push(nx/l,ny/l,nz/l);rgb.push(c.r,c.g,c.b);along.push(s);return along.length-1};
 // A loft of rings: each is [along, forward, centre up, half width, half height].
 const loft=(rings,color,shift=0,n=9)=>{
  const base=along.length;
  rings.forEach(([s,z,y,a,b],i)=>{for(let k=0;k<n;k++){const q=k*tau/n,sx=Math.sin(q),sy=Math.cos(q);put(shift+a*sx,y+b*sy,z,sx*b,sy*a,i?0:.4,color(sy,i),s)}});
  for(let i=0;i<rings.length-1;i++)for(let k=0;k<n;k++){const a=base+i*n+k,b=base+i*n+(k+1)%n;idx.push(a,b,a+n,b,b+n,a+n,a,a+n,b,b,a+n,b+n)}
 };
 const fin=(points,c)=>{const base=along.length;points.forEach(([x,y,z,s])=>put(x,y,z,.6,.6,.2,c,s));for(let i=1;i<points.length-1;i++)idx.push(base,base+i,base+i+1,base,base+i+1,base+i)};
 // Scales in rows that shift like tiles, darker on the back.
 const deep=tones[0].clone().multiplyScalar(.68),shine=tones[0].clone().lerp(tones[1],.42);
 const skin=(up,i)=>up<-.35?(i%2?tones[1]:tones[3]):up>.8?deep:[tones[0],shine][(i+(up>.2?1:0))%2];
 const N=72;
 loft(Array.from({length:N},(_,i)=>{const s=i/(N-1),r=(.17+.05*Math.sin(Math.min(1,s*3)*Math.PI))*(1-s**2.2)+.006;return [s,0,0,r,r]}),skin);
 // Head: skull, snout, jaw, eyes, horns, whiskers and a mane.
 loft([[0,-.1,.02,.17,.17],[0,.05,.07,.24,.22],[0,.2,.08,.23,.2],[0,.34,.03,.17,.13],[0,.52,.01,.16,.1],[0,.62,.01,.1,.07],[0,.66,0,.01,.01]],skin);
 loft([[0,.1,-.1,.15,.06],[0,.32,-.13,.13,.05],[0,.5,-.13,.09,.035],[0,.56,-.13,.01,.01]],()=>tones[1]);
 const white=plain(0xffffff),dark=plain(0x20152e);
 for(const d of sides){
  loft([[0,.17,.2,.01,.01],[0,.21,.2,.065,.07],[0,.27,.2,.065,.07],[0,.31,.2,.01,.01]],()=>white,d*.15);
  loft([[0,.235,.205,.01,.01],[0,.27,.205,.045,.05],[0,.318,.2,.03,.035],[0,.325,.2,.01,.01]],()=>dark,d*.17);
  fin([[d*.09,.22,.06,0],[d*.15,.24,0,0],[d*.3,.52,-.3,0],[d*.2,.42,-.16,0]],tones[3]);
  fin([[d*.2,.4,-.14,0],[d*.17,.36,-.12,0],[d*.38,.44,-.12,0]],tones[3]);
  fin([[d*.12,-.02,.55,0],[d*.14,.03,.52,0],[d*.42,-.1,.25,0],[d*.62,.06,-.1,0]],tones[3]);
  for(let i=0;i<4;i++)fin([[d*(.12+.04*i),.2-.11*i,.02,0],[d*(.18+.03*i),.12-.1*i,.02,0],[d*(.44-.02*i),.24-.17*i,-.36-.05*i,0]],i%2?tones[3]:tones[2]);
  // Four short legs with a fan of claws.
  for(const s of [.2,.56]){fin([[d*.12,-.1,.05,s],[d*.14,-.12,-.09,s],[d*.36,-.32,.02,s],[d*.32,-.3,.1,s]],tones[0]);for(let i=-1;i<2;i++)fin([[d*.33,-.3,.02+.03*i,s],[d*.35,-.27,.07+.03*i,s],[d*(.42+.02*i),-.42,.1+.09*i,s]],tones[3])}
 }
 for(let i=0;i<30;i++){const s=.03+.92*i/30,h=.15*(1-s*.75);fin([[0,.13*(1-s*s),0,s],[0,.13*(1-s*s),0,s+.026],[0,.16*(1-s*s)+h,0,s+.034]],tones[2])}
 for(const d of [-1,0,1])fin([[0,.02,0,.95],[0,-.02,0,.95],[d*.16,.02,0,1.06],[d*.26,.1*(1-Math.abs(d)),0,1.02+.08*(1-Math.abs(d))]],tones[2]);
 return geometry([['position',pos,3],['normal',nor,3],['color',rgb,3],['along',along,1]],idx)
}

// `calm` halves the amount of sparks on weak phones. `outer` is off for the
// map pictures, which show the island alone.
export function islandEffects(index,rank,rx,rz=islandSpan(rank).depth,calm=false,outer=true){
 if(!(rank>1))return null;
 const aqua=index===1,autumn=index===2,night=index===3,look=looks[index];
 const spots=[],reach=[],tint=[],path=[],kind=[],levels=terraces(rank),base=levels.at(-1)?.[2]||0,pz=palaceZ(rz),top=rank===5;
 let seed=31+index*7+rank;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const span=(a,b)=>a+(b-a)*rand();
 const add=(move,sprite,at,far,ink,size,speed,phase=rand())=>{
  const c=plain(ink);spots.push(...at);reach.push(...far);path.push(phase,speed,size,rand()*tau);kind.push(move,sprite);tint.push(c.r,c.g,c.b)
 };
 const many=n=>Math.round(n*(calm?.5:1));
 const pick=list=>list[Math.floor(rand()*list.length)];
 const lots=[0,0,1,1.5,1.9,2.4][rank];

 // The wildlife of the island and a glint in the flowers.
 if(index===0)for(let i=0;i<many(5*lots);i++)add(FLUTTER,WINGS,[span(-.8,.8)*rx,span(.5,1.3),span(-.8,2.4)],[span(.3,.7),.2,span(.2,.5)],pick([0xff8fc0,0xffc23a,0x6fc4ff,0xb98cff]),.32,span(.05,.1));
 if(aqua)for(let i=0;i<many(10*lots);i++)add(RISE,BUBBLE,[span(-.85,.85)*rx,.05,span(-.9,2.5)],[.12,span(.9,1.9),0],0xc8fbff,span(.12,.28),span(.1,.2));
 if(autumn)for(let i=0;i<many(17*lots);i++)add(FALL,PETAL,[span(-.95,.95)*rx,span(2.2,3.4),span(-2.2,2)],[.45,span(2.1,3),.3],pick(look.drift),span(.2,.32),span(.07,.13));
 if(night)for(let i=0;i<many(12*lots);i++)add(FLUTTER,GLOW,[span(-.9,.9)*rx,span(.3,1.5),span(-.8,2.5)],[span(.2,.6),.25,span(.2,.4)],pick([0xfff08a,0xb8ff9a,0x9df4ff]),span(.18,.3),span(.05,.12));
 for(let i=0;i<many(6*lots);i++){const a=span(-2.2,2.2);add(TWINKLE,SPARK,[.95*rx*Math.sin(a),.16,.95*rz*Math.cos(a)],[0,0,0],pick(look.air),span(.2,.34),span(.25,.5))}

 // Sheets of light and water.
 const at=[],uv=[],rgb=[],info=[],idx=[];
 const sheet=(what,ink,phase,extra,nu,nv,put)=>{
  const c=plain(ink),start=at.length/3,p=new T.Vector3();
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){put(i/nu,j/nv,p);at.push(p.x,p.y,p.z);uv.push(i/nu,j/nv);rgb.push(c.r,c.g,c.b);info.push(what,phase,extra);
   if(i<nu&&j<nv){const a=start+j*(nu+1)+i;idx.push(a,a+1,a+nu+1,a+1,a+nu+2,a+nu+1)}}
 };
 const beam=(x,y,z,wide,tall,ink,lean=0)=>sheet(BEAM,ink,rand(),.18,1,5,(u,v,p)=>p.set(x+(u-.5)*wide*(1+.5*v)+lean*v,y+tall*v,z));
 const cloud=(x,y,z,wide,drift)=>sheet(CLOUD,look.cloud,rand(),drift,1,1,(u,v,p)=>p.set(x+(u-.5)*wide,y+(v-.5)*wide*.42,z));
 if(rank>2){
  const [w,d,h]=levels[0];
  for(const s of falls){
   const z=rz*(-.7+d*Math.cos(Math.asin(s/w)));
   sheet(FLOW,look.water,rand(),0,1,7,(u,v,p)=>p.set(rx*s+(u-.5)*(.44+.12*v),h+.07-(h+.02)*v*v,z+.05+.2*Math.sin(v*1.5)));
   for(let i=0;i<many(9);i++)add(SPRAY,DROP,[rx*s+span(-.2,.2),.05,z+.26],[span(-.3,.3),span(.2,.45),span(0,.25)],pick([0xffffff,0xc8f4ff]),span(.05,.1),span(.7,1.1))
  }
  for(let i=0;i<(rank===3?3:2);i++)beam((i-1)*1.3+(rank>3?.65:0),base+.2,pz+.6,.9,3.6,look.air[0],.9);
  if(!autumn)for(let i=0;i<many(9*lots);i++)add(FALL,PETAL,[span(-1,1)*rx,span(2,3.4),span(-2,2.2)],[.5,span(2,3),.3],pick(look.drift),span(.11,.19),span(.05,.1))
 }
 if(rank>3){
  sheet(CIRCLE,look.magic,0,0,1,1,(u,v,p)=>p.set((u-.5)*(top?3.5:3),.13,yardZ+(v-.5)*(top?3.1:2.7)));
  for(let i=0;i<many(18);i++){const a=rand()*tau,r=span(.5,1.35);add(RISE,SPARK,[r*Math.sin(a),.1,yardZ+r*Math.cos(a)],[.1,span(.8,1.7),0],pick(look.air),span(.14,.26),span(.14,.26))}
  for(const s of sides)beam(s*1.18,base+1.6,pz+.34,.55,2.4,look.trail[0]);
  if(!top)for(let i=0;i<many(26);i++){const a=rand()*tau,r=span(1.2,1.42);add(TWINKLE,SPARK,[rx*r*Math.sin(a),-.5,rz*r*Math.cos(a)],[0,0,0],pick(look.air),span(.16,.34),span(.25,.6))}
  for(const [share,z] of islets)add(TWINKLE,GLOW,[rx*share,.9,z],[0,0,0],look.air[0],1.3,.2)
 }
 if(top){
  beam(0,base+2.75,pz,1.15,3.8,look.magic);
  for(const a of [-1.02,-.5,.5,1.02])sheet(FLOW,look.water,rand(),0,1,9,(u,v,p)=>p.set(rx*Math.sin(a)+(u-.5)*(Math.abs(a)<.7?.52:.38)*(1+.35*v),.05-2.7*v*v-.02,rz*Math.cos(a)+.07+.24*Math.sin(Math.min(1,v*2)*1.57)));
  for(let i=0;i<6;i++)cloud((i-2.5)*rx*.46,-2.5+.3*(i%2),rz*1.12+.1*i,2.3+.5*(i%3),.5);
  for(const s of sides)cloud(s*rx*1.05,.2,-rz*1.25,2.2,.35);
  for(let i=0;i<many(20);i++)add(ORBIT,i%4?SPARK:GLOW,[0,base+1.9,pz],[1.9,.5,1.4],pick(look.air),span(.18,.32),.05,i/many(20))
 }

 // Outside the island.
 const outside=outer&&rank>2&&travellers(index,rank,rx,rz,calm);
 if(outside){
  for(const {at:[x,,z],way:[long,tall],phase,k} of outside.leaps)for(const [end,late] of [[-.5,0],[.5,airborne]]){
   const cx=x+long*end*.72;
   sheet(RIPPLE,look.water,(phase-late+1.03)%1,leapSpeed,1,1,(u,v,p)=>p.set(cx+(u-.5)*1.7*k,-.54,z+(v-.5)*1.7*k));
   for(let i=0;i<many(10);i++)add(SPLASH,DROP,[cx+span(-.1,.1),-.5,z],[span(-.5,.5),span(.3,.75)*tall,span(-.2,.4)],pick([0xffffff,look.water]),span(.09,.17),leapSpeed,(phase-late+1.03)%1)
  }
  if(!top){
   sheet(SURF,look.water,0,0,calm?64:96,1,(u,v,p)=>{const a=u*tau,r=wobble(a)*(1.13+.5*v);p.set(rx*r*Math.sin(a),-.535,rz*r*Math.cos(a))});
   for(let i=0;i<many(24);i++){const a=rand()*tau,r=span(1.35,2.3);add(TWINKLE,SPARK,[rx*r*Math.sin(a),-.5,rz*r*Math.cos(a)],[0,0,0],look.water,span(.16,.3),span(.2,.5))}
  }else{
   for(let i=0;i<4;i++)cloud(0,[-1.2,.2,-2.9,1.6][i],[-rz-3,-rz-4,rz+1.4,-rz-5][i],[2.6,2,3,1.7][i],rx*3.4);
   if(night)for(let i=0;i<3;i++){const x=span(.1,1)*rx,y=span(3.2,5),z=-rz-3;sheet(METEOR,look.air[i],rand(),.11+.03*i,1,1,(u,v,p)=>p.set(x+u*2.1-(v-.5)*.07,y+u*.95+(v-.5)*.16,z))}
  }
 }

 const root=new T.Group(),uniforms={time:{value:0},unit:{value:60}};
 const mesh=(Kind,shape,vertexShader,fragmentShader,order,more=blend,extra)=>{
  const m=new Kind(shape,new T.ShaderMaterial({uniforms:{...uniforms,...extra},vertexShader,fragmentShader,...more}));
  m.frustumCulled=false;m.renderOrder=order;root.add(m)
 };
 if(idx.length)mesh(T.Mesh,geometry([['position',at,3],['uv',uv,2],['color',rgb,3],['info',info,3]],idx),sheetVertex,sheetFragment,5,{...blend,side:T.DoubleSide});
 if(outside){
  const hide=new T.Mesh(shield(index,rank,rx,rz),new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide}));hide.renderOrder=1;hide.frustumCulled=false;root.add(hide);
  mesh(T.Mesh,outside.geometry,travelVertex,travelFragment,3,{side:T.DoubleSide})
 }
 if(rank>3){
  const p=[],q=[],c=[],o=[],ix=[],n=40;
  for(let k=0;k<3;k++){
   const ink=plain(look.trail[k]);
   for(let i=0;i<=n;i++)for(const v of [0,1]){p.push(0,base+1.25+.35*(k-1),pz);q.push(i/n,v);c.push(ink.r,ink.g,ink.b);o.push(k/3+.1,.95+.12*k,1.55+.22*k);if(i<n&&!v){const a=k*(n+1)*2+i*2;ix.push(a,a+2,a+1,a+1,a+2,a+3)}}
  }
  mesh(T.Mesh,geometry([['position',p,3],['uv',q,2],['color',c,3],['info',o,3]],ix),trailVertex,trailFragment,6,{...blend,side:T.DoubleSide})
 }
 if(top)mesh(T.Mesh,dragonSkin(look.dragon),dragonVertex,dragonFragment,2,{},{heart:{value:new T.Vector3(0,base+1.75,pz+.1)},orbit:{value:new T.Vector3(2.55,.62,1.75)}});
 mesh(T.Points,geometry([['position',spots,3],['reach',reach,3],['tint',tint,3],['path',path,4],['look',kind,2]]),vertex,fragment,7);
 return {root,count:spots.length/3,
  // `unit` is the number of drawn pixels in one step of the world.
  animate(t,unit){uniforms.time.value=t%3600;uniforms.unit.value=unit},
  dispose(){root.removeFromParent();root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
 }
}
