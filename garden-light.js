import * as T from './three.module.min.js?v=d6ecbc5ffe70';
import {tone} from './garden-clay.js?v=d6ecbc5ffe70';

// The hour, the season, the weather and the height above the ground of the 3D garden of
// Đảo Mây, and the ways to draw its sky, clouds, clay, water, falling petals and sparks.
// All of it moves in the shaders. JavaScript only turns the clock.
const {sin,min,max,floor}=Math,TAU=Math.PI*2;

// One row for each terrace: sky from top to bottom, sunlight, light in the shade, light side and dark side of a cloud.
const heights=[
 [0x0a56d6,0x35a4fb,0xa4e2ff,0xfff0c4,0x8fb4f0,0xffffff,0x9cc4f2],
 [0x4a62ea,0xf58ad4,0xffdcea,0xffe9cf,0xb49af0,0xfffafc,0xe0a8dc],
 [0x5a3cc8,0xff8a4e,0xffdc8a,0xffd694,0xb487d8,0xfff3dc,0xe89a8c],
 [0x1a34b4,0x35a0f4,0xb4f2ff,0xf2f4ff,0x86a0f0,0xf6fdff,0x8db4ee],
 [0x160850,0x4c26bc,0xf07ce0,0xffe2f4,0x9a7cf0,0xf3e0ff,0x8d68d8]
].map(row=>row.map(tone));
const nights=[0x0b0a3e,0x2b2a90,0x7f62cc,0xbfcaff,0x5c56c8,0xb4aaf0,0x4a3fa4].map(tone),rains=[0x4a6a9c,0x8aa8c8,0xd4e0ea,0xe6eaf0,0x8c9cc4,0xe4ecf4,0x8ea2c0].map(tone);
// What the season adds to the sky and to the sunlight.
const seasons={xuan:[0xffc4e4,.12],ha:[0x6fe4ff,.1],thu:[0xffb46a,.16],dong:[0xdff2ff,.2]};
const names=['top','middle','low','sun','shade','lit','dim'];

// 256 dots that repeat. Red: soft noise. Green: round heads of clouds. Blue: the net of
// light in moving water. Alpha: fine grains.
let pattern;
export function* weave(){
 if(pattern)return pattern;
 const n=256,data=new Uint8Array(n*n*4);let seed=77;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647),ease=t=>t*t*(3-2*t);
 const grids=[4,8,16,32,64].map(k=>[k,Float32Array.from({length:k*k},rand)]),knots=[5,10,20].map(k=>[k,Array.from({length:k*k},()=>[rand(),rand()])]);
 const cell=([k,list],u,v)=>{const x=u*k,y=v*k,i=floor(x),j=floor(y);let one=9,two=9;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const [e,f]=list[(j+b+k)%k*k+(i+a+k)%k],d=Math.hypot(i+a+e-x,j+b+f-y);if(d<one){two=one;one=d}else if(d<two)two=d}return [one,two]};
 for(let y=0;y<n;y++){
  if(!(y%20))yield;
  for(let x=0;x<n;x++){
   const u=x/n,v=y/n;let soft=0,part=.5,heads=0,share=.58;
   for(const [k,list] of grids){const a=u*k,b=v*k,p=floor(a),q=floor(b),s=ease(a-p),t=ease(b-q),at=(e,f)=>list[f%k*k+e%k];soft+=part*((at(p,q)*(1-s)+at(p+1,q)*s)*(1-t)+(at(p,q+1)*(1-s)+at(p+1,q+1)*s)*t);part/=2}
   for(const net of knots){heads+=share*max(0,1-cell(net,u,v)[0]*1.05);share*=.5}
   const [one,two]=cell(knots[1],(u+.03*sin(TAU*(v*2+.3))+1)%1,(v+.03*sin(TAU*(u*2+.7))+1)%1),wall=two-one;
   data.set([min(255,max(0,(soft-.18)*1.55*255)),min(255,heads*1.25*255),min(1,.85*Math.exp(-wall*wall*60)+.2*Math.exp(-wall*4))*255,rand()*255],(y*n+x)*4)
  }
 }
 pattern=new T.DataTexture(data,n,n);pattern.wrapS=pattern.wrapT=T.RepeatWrapping;pattern.magFilter=T.LinearFilter;pattern.minFilter=T.LinearMipmapLinearFilter;pattern.generateMipmaps=true;pattern.needsUpdate=true;
 return pattern
}

// Shared by everything below. `frame`: middle and half size of what is seen where the pots stand.
const words=`
uniform float clock,night,rain,high;uniform vec4 frame;uniform vec3 top,middle,low,sun,shade,lit,dim;uniform sampler2D net;
varying vec2 vAt;
vec3 sky(vec2 at){float y=at.y*.5+.5;vec3 c=mix(low,middle,smoothstep(-.05,.5,y));return mix(c,top,smoothstep(.4,1.12,y));}
// Bright places bend towards white only at the very end, so colours stay full.
vec3 calm(vec3 c){c=max(vec3(0.),mix(vec3(dot(c,vec3(.3,.59,.11))),c,1.15));float m=max(c.r,max(c.g,c.b));return m<.6?c:c*(.6+.4*(1.-exp((.6-m)/.4)))/m;}
`;
const ends='\n#include <colorspace_fragment>\n}//',over={blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,transparent:true,depthWrite:false};

// `simple` leaves out the finest parts of the sky for slow phones.
export function gardenLooks(simple=false){
 const sea={clock:{value:0},night:{value:0},rain:{value:0},high:{value:0},frame:{value:new T.Vector4(0,0,3,6)},net:{value:pattern||null},eaves:{value:0},kind:{value:0}};
 for(const k of names)sea[k]={value:new T.Color()};
 const pick=(...more)=>Object.fromEntries(['clock','night','rain','high','frame','net',...names,...more].map(k=>[k,sea[k]]));
 const all=[],look=(name,vertexShader,fragment,more={},own=[])=>{const m=new T.ShaderMaterial({name:'garden-'+name,uniforms:pick(...own),vertexShader,fragmentShader:words+fragment+ends+name,toneMapped:false,...more});all.push(m);return m};
 const heaven=()=>look('sky','varying vec2 vAt;void main(){vAt=position.xy;gl_Position=vec4(position.xy,.9999,1.);}',`
void main(){
 float wide=frame.z/frame.w;vec2 q=vec2(vAt.x*wide,vAt.y);float up=frame.y*.035;vec3 c=sky(vAt);
 // The sun or the moon stands in the upper left with slow rays.
 vec2 lamp=q-vec2(-.62*wide,.74);float far=length(lamp),turn=atan(lamp.y,lamp.x),gas=smoothstep(2.6,4.,high),dark=max(night,gas*.75);
 float rays=.5+.5*sin(turn*8.+clock*.05+1.6*sin(turn*5.-clock*.03));
 c+=sun*(.55*exp(-far*3.2)+.1*rays*exp(-far*1.3))*(1.-.6*dark)*(1.-.75*rain);
 float moon=smoothstep(.105,.098,far)*smoothstep(.078,.092,length(lamp-vec2(.045,.028)));
 if(dark>.02){
  float dust=texture2D(net,q*.21+vec2(clock*.0012,up)).r,band=exp(-pow((q.y-.25-.55*q.x+.5*(dust-.5))*1.9,2.)),wisp=texture2D(net,q*.6+vec2(up*.4,-clock*.001)).r;
  c+=dark*(vec3(.62,.1,.62)*smoothstep(.35,.9,dust*.6+wisp*.4)*(.12+band)*.75+vec3(.05,.34,.8)*smoothstep(.4,.95,1.1-dust*.7-wisp*.3)*(.08+band)*.7);
  for(int i=0;i<2;i++){
   float size=i==0?15.:7.;vec2 at=(q+vec2(0.,up*(i==0?.5:.8)))*size,own=floor(at);float r=fract(sin(dot(own,vec2(12.99,78.23))+float(i))*43758.5);
   vec2 e=fract(at)-.5-.5*(vec2(r,fract(r*31.))-.5);float d=length(e),ray=max(0.,1.-abs(e.x)*22.)*max(0.,1.-abs(e.y)*3.4)+max(0.,1.-abs(e.y)*22.)*max(0.,1.-abs(e.x)*3.4);
   c+=dark*mix(vec3(1.,.88,.7),vec3(.72,.88,1.),fract(r*9.))*step(i==0?.66:.8,r)*(smoothstep(.12,0.,d)+(i==0?0.:.8)*ray)*(.5+.5*sin(clock*(.8+r*2.)+r*60.))*smoothstep(-.7,.2,q.y);
  }
  c=mix(c,vec3(1.35,1.2,1.05),moon*smoothstep(.35,.8,dark));
 }
 ${simple?'':`// Curtains of light over the ice and the garden of the moon.
 float cold=smoothstep(2.2,3.,high)*(1.-.45*smoothstep(3.6,4.4,high))+.35*night;
 if(cold>.01){
  float bend=q.x*1.3+.5*texture2D(net,vec2(q.x*.11+clock*.003,.3)).r;
  for(int i=0;i<2;i++){float k=float(i),line=.34+.2*k+.2*sin(bend*3.1+k*2.+clock*.06)+.16*(texture2D(net,vec2(q.x*.17-clock*.004,.1+k*.4)).r-.5),h=(q.y-line)*2.6,fold=texture2D(net,vec2(q.x*.9+clock*.006+k*.3,.7)).r;
   c+=cold*mix(vec3(.12,.95,.68),vec3(.6,.3,1.),clamp(h*.9+.25*k,0.,1.))*smoothstep(0.,.08,h)*exp(-h*1.9)*(.2+.8*fold)*.62;}
 }`}
 // Three banks of far clouds, each nearer, larger and lower than the last.
 for(int i=${simple?1:0};i<3;i++){
  float k=float(i),size=.34-.07*k;vec2 way=vec2(q.x*size+clock*(.0008+.0007*k)+k*.37,(q.y+up*(1.2+.9*k))*size*1.55+k*.23);
  float big=texture2D(net,way).g,body=big*.72+texture2D(net,way*2.3+.31).g*.28,rise=big-texture2D(net,way+vec2(-.016,.03)).g,bank=smoothstep(.62-.5*k,-.75-.12*k,q.y),cover=smoothstep(.7-.27*bank,.8-.25*bank,body+.08*rain);
  vec3 puff=mix(dim,lit,clamp(.55+rise*2.6+.35*(body-.5),0.,1.));
  c=mix(c,mix(puff,low,.34-.14*k),cover*(.2+.6*bank)*(1.-.35*dark));
 }
 gl_FragColor=vec4(calm(c),1.);`,{depthWrite:false});

 const wind='uniform float clock,rain;attribute vec4 life;varying vec4 vLife;varying vec3 vInk,vUp,vSpot,vOwn;varying vec2 vAt;\n';
 const solid=()=>look('clay',wind+`void main(){
 vLife=life;vInk=color;vOwn=position;vec3 p=position,o=vec3(modelMatrix[3][0],modelMatrix[3][1],0.);
 float t=clock*(1.25+.5*rain)+life.y+o.x*.6+o.y;
 if(life.w>5.5){float beat=fract(clock*.21+life.y*.37+o.x*.31+o.y*.17);p.y-=life.x*(1.-abs(clamp((beat-.5)*42.,-1.,1.)));}
 else{p.x+=life.x*(sin(t)+.4*sin(t*2.3+p.y*3.));p.z+=life.x*.5*cos(t*.8+p.x*2.);p.y-=abs(life.x)*.15*(1.+sin(t));}
 vec4 w=modelMatrix*vec4(p,1.);vSpot=w.xyz;vUp=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;vAt=gl_Position.xy/gl_Position.w;}`,`
varying vec3 vInk,vUp,vSpot,vOwn;varying vec4 vLife;
void main(){
 vec3 n=normalize(vUp),eye=normalize(cameraPosition-vSpot);float skin=vLife.w+.01;if(dot(n,eye)<-.12)n=-n;
 vec3 ink=vInk;vec2 side=vec2(vOwn.x+vOwn.z,vOwn.y);float grain=1.;
 bool leaf=skin>1.&&skin<2.,stone=skin>=2.&&skin<3.,ice=skin>=3.&&skin<4.,gold=skin>=4.&&skin<5.,puff=skin>=5.&&skin<6.;
 if(stone){float a=texture2D(net,side*.31).r,b=texture2D(net,vec2(side.x*.5,side.y*1.7)).r,e=texture2D(net,vOwn.xz*.6).r;float f=mix(a*.5+b*.5,e,abs(n.y));grain=.62+.76*f;n=normalize(n+.55*(vec3(a,e,b)-.5));}
 else if(leaf){float a=texture2D(net,vOwn.xz*.55+vOwn.y*.21).r,b=texture2D(net,vOwn.xz*1.9+vOwn.y*.9).r;grain=.74+.36*a+.2*b;}
 vec3 way=normalize(vec3(-.48,.78,.55));float bare=dot(n,way),day=smoothstep(-.35,.95,bare),up=.5+.5*n.y;
 ink*=grain;
 vec3 c=ink*(mix(shade*.62,mix(low,middle,.35),up)*.62+sun*day*mix(1.02,.62,night));
 float rim=pow(1.-max(0.,dot(n,eye)),3.);vec3 bounce=reflect(-eye,n);float shine=max(0.,dot(bounce,way));
 if(leaf){c+=ink*sun*(.34*pow(max(0.,dot(-n,way))*.6+.4,2.)+.3*rim)*(1.-.5*night);}
 else if(puff){c=mix(dim,lit,clamp(day*.85+.28*up+.12*(texture2D(net,vOwn.xy*.22).r-.5),0.,1.));c+=lit*rim*.28;}
 else if(ice){c=mix(c,ink*1.25+sky(vec2(bounce.x,bounce.y))*.35,.45)+sun*(.9*pow(shine,36.)+.5*rim);}
 else if(gold){c=ink*(shade*.3+sun*(.35+.6*day))+ink*mix(low,sun,.5)*(1.5*pow(shine,7.)+.7*smoothstep(.35,1.,bounce.y))+sun*.8*pow(shine,46.);}
 else if(!stone){c+=sun*(.36*pow(shine,34.)+.1*pow(shine,7.))*(1.-.4*night)+low*rim*.2;}
 c+=ink*vLife.z*(.42+1.7*night);
 // Air lies between the pots and what stands behind them.
 float far=smoothstep(-1.3,-3.4,vSpot.z)*.2+.72*smoothstep(-5.,-22.,vSpot.z);
 if(far>0.)c=mix(c,mix(sky(vAt),lit,.18),far*(1.-.4*vLife.z*night));
 gl_FragColor=vec4(calm(c),1.);`,{vertexColors:true,side:T.DoubleSide});

 // Clouds that sail: `home` says where the middle of each one is, how fast it goes and how it bobs.
 const cloud=()=>look('cloud',`uniform float clock;attribute vec4 home;varying vec3 vUp,vSpot,vOwn;varying float vFar;varying vec2 vAt;void main(){
 float span=36.,x=mod(home.x+clock*home.w+span*.5,span)-span*.5;vec3 p=position+vec3(x,home.y+.09*sin(clock*.4+home.x),home.z);vOwn=position;vSpot=(modelMatrix*vec4(p,1.)).xyz;vUp=normal;vFar=smoothstep(-4.,-24.,home.z);
 gl_Position=projectionMatrix*viewMatrix*vec4(vSpot,1.);vAt=gl_Position.xy/gl_Position.w;}`,`
varying vec3 vUp,vSpot,vOwn;varying float vFar;
void main(){vec3 n=normalize(vUp),eye=normalize(cameraPosition-vSpot);n=normalize(n+.5*(vec3(texture2D(net,vOwn.xy*.3).r,texture2D(net,vOwn.zy*.3+.4).r,.5)-.5));
 float day=dot(n,normalize(vec3(-.5,.8,.45))),rim=pow(1.-max(0.,dot(normalize(vUp),eye)),2.);
 vec3 c=mix(dim,lit,smoothstep(-.7,.65,day+.2*vOwn.y));c+=sun*.1*max(0.,day)+lit*rim*.2;
 c=mix(c,sky(vAt),.12+.62*vFar);gl_FragColor=vec4(calm(c),1.);`);

 // Streams and falls. mark: how far along, how far across, 0 flat to 1 falling, and the inks.
 const water=()=>look('water',`attribute vec4 mark;varying vec4 vMark;varying vec3 vInk,vSpot;varying vec2 vAt;void main(){
 vMark=mark;vInk=color;vec4 w=modelMatrix*vec4(position,1.);vSpot=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;vAt=gl_Position.xy/gl_Position.w;}`,`
varying vec4 vMark;varying vec3 vInk,vSpot;
void main(){
 float fall=vMark.z,run=vMark.x-clock*mix(.16,.95,fall);vec2 p=vec2(vMark.y*mix(.5,.34,fall),run*mix(.5,.2,fall));
 float a=texture2D(net,p).b,b=texture2D(net,p*vec2(1.7,1.4)+vec2(.3,-clock*.05)).b,silk=texture2D(net,vec2(vMark.y*1.1,run*.16)).r;
 float edge=smoothstep(.72,1.,abs(vMark.y)),white=mix(.55*a*b+.35*smoothstep(.5,.95,a),smoothstep(.36,.86,silk+.35*a),fall);
 white=clamp(white+.75*edge*(.4+.6*silk)+vMark.w,0.,1.);
 vec3 c=mix(vInk*(.5+.45*sun),sky(vec2(vAt.x,.7)),.25*(1.-fall));c=mix(c,mix(lit,vec3(1.),.4),white*.86);c+=vInk*night*.45;
 float gone=fall*smoothstep(.15,1.,vMark.w+.25*(silk-.5));
 gl_FragColor=vec4(calm(c),1.-gone);if(gl_FragColor.a<.02)discard;`,{...over,blendSrc:T.SrcAlphaFactor,vertexColors:true,side:T.DoubleSide});

 // Petals, leaves, snow, rain, fireflies and dust around the eye. mark: corner, size, which one.
 const motes=()=>look('mote',`uniform float clock,rain,high,kind,night;uniform vec4 frame;attribute vec4 mark;attribute vec2 seed;varying vec2 vCorner,vAt;varying vec4 vKind;void main(){
 float t=clock,s=seed.x,r=seed.y,drop=step(seed.y,rain*.75);
 // 0 petals, 1 dust of pollen, 2 leaves, 3 snow, 4 stars.
 float k=kind,fall=k<.5?.34:k<1.5?-.06:k<2.5?.46:k<3.5?.4:-.05;fall=mix(fall*(.6+.8*s),7.5+3.*s,drop);
 vec3 box=vec3(frame.z*2.6+3.,frame.w*2.8+3.,9.),p=position*box;
 p.y-=t*fall;p.x+=mix(.35*t*(.3+s)*(k<3.5?1.:.3)+.35*sin(t*(.6+s)+s*40.),-t*1.3,drop);
 p.xy=mod(p.xy-frame.xy+box.xy*.5,box.xy)-box.xy*.5+frame.xy;p.z=position.z*9.-3.4;
 float turn=(k<.5||k>1.5&&k<2.5?t*(.8+s*1.4):0.)+s*6.28,c=cos(turn),e=sin(turn);vec2 q=vec2(mark.x*c-mark.y*e,mark.x*e+mark.y*c);
 if(k<.5||k>1.5&&k<2.5)q.x*=.35+.65*abs(cos(t*(1.1+r)+s*20.));
 float size=mark.z*(k<.5?1.25:k<1.5?.75:k<2.5?1.35:k<3.5?.52:1.);
 if(drop>.5){q=vec2(mark.x*.16+mark.y*.24,mark.y*2.3);size=.085;}
 vCorner=mark.xy;vKind=vec4(drop>.5?9.:k,s,r,.55+.45*sin(t*(1.+s*2.)+s*50.));
 vec4 w=viewMatrix*vec4(p,1.);w.xy+=q*size;gl_Position=projectionMatrix*w;vAt=gl_Position.xy;}`,`
varying vec2 vCorner;varying vec4 vKind;
void main(){float r=length(vCorner),k=vKind.x;vec3 c;float a;
 if(r>1.&&k<8.)discard;
 if(k>8.){a=(1.-abs(vCorner.x))*smoothstep(-1.,.6,vCorner.y)*.42;c=mix(vec3(.8,.92,1.),lit,.4)*a;}
 else if(k<.5){float d=length(vec2(vCorner.x*1.5,vCorner.y+.25*abs(vCorner.x)));if(d>.8)discard;a=.95;c=mix(vec3(1.,.34,.55),vec3(1.,.8,.88),smoothstep(-.7,.7,vCorner.y)+.2*vKind.y)*mix(vec3(1.),sun,.5);}
 else if(k<1.5){float g=pow(1.-r,2.2);a=0.;c=mix(vec3(1.,.86,.42),vec3(.8,1.,.42),vKind.z)*g*(.3+.9*night)*vKind.w;}
 else if(k<2.5){float d=abs(vCorner.x)*1.7+vCorner.y*vCorner.y*.9;if(d>.78)discard;a=.96;c=mix(vec3(.86,.16,.05),vec3(1.,.62,.1),vKind.z)*(.8+.35*vCorner.x)*mix(vec3(1.),sun,.5);}
 else if(k<3.5){a=smoothstep(1.,.35,r)*.9;c=mix(vec3(1.),lit,.3)*a;}
 else{float g=pow(1.-r,3.),ray=max(0.,1.-abs(vCorner.x)*9.)*max(0.,1.-abs(vCorner.y))+max(0.,1.-abs(vCorner.y)*9.)*max(0.,1.-abs(vCorner.x));a=0.;c=mix(vec3(1.,.84,.5),vec3(.78,.8,1.),vKind.z)*(g*.6+ray*.7)*vKind.w;}
 gl_FragColor=vec4(c,a);`,over,['kind']);

 // What a tap sets free. born: when, how long, kind and size. push: where it flies.
 const sparks=()=>look('spark',`uniform float clock;attribute vec4 born,push;attribute vec2 mark;varying vec2 vCorner,vAt;varying vec3 vInk;varying vec2 vKind;void main(){
 float q=(clock-born.x)/max(.01,born.y),t=clock-born.x,k=born.z;vCorner=mark;vInk=color;
 vec3 p=position+push.xyz*t*(1.-.32*min(1.,q));p.y-=push.w*t*t;
 float size=born.w*(k<.5?smoothstep(0.,.12,q)*(1.-q*q):k<1.5?1.-.4*q:smoothstep(0.,.2,q)*(1.+1.4*q));vKind=vec2(k,q);
 float a=t*(2.+born.w*20.),c=cos(a),s=sin(a);vec2 e=k<.5||k>2.5?vec2(mark.x*c-mark.y*s,mark.x*s+mark.y*c):k<1.5?vec2(mark.x*.55,mark.y*1.25):mark;
 vec4 w=viewMatrix*vec4(p,1.);w.xy+=e*size*step(0.,q)*step(q,1.);gl_Position=projectionMatrix*w;vAt=gl_Position.xy;}`,`
varying vec2 vCorner,vKind;varying vec3 vInk;
void main(){float r=length(vCorner),k=vKind.x,q=vKind.y;vec4 o;
 if(k<.5){float ray=max(0.,1.-abs(vCorner.x)*6.)*max(0.,1.-abs(vCorner.y))+max(0.,1.-abs(vCorner.y)*6.)*max(0.,1.-abs(vCorner.x));o=vec4(vInk*(1.4*pow(max(0.,1.-r),3.)+1.3*ray),0.);}
 else if(k<1.5){float d=length(vec2(vCorner.x,vCorner.y*(vCorner.y>0.?.62:1.)));if(d>.8)discard;o=vec4(mix(vInk,vec3(1.),.75*smoothstep(.5,0.,length(vCorner-vec2(-.25,-.1)))),.92);}
 else if(k<2.5){float a=smoothstep(1.,.2,r)*(1.-q)*.5;o=vec4(mix(dim,vInk,.35+.65*smoothstep(-.8,.5,vCorner.y))*a,a);}
 else{float d=abs(vCorner.x)*1.6+vCorner.y*vCorner.y;if(d>.8)discard;o=vec4(vInk*(.85+.3*vCorner.y),1.)*smoothstep(1.,.7,q);}
 gl_FragColor=o;`,{...over,vertexColors:true,depthTest:true});
 const own=names.map(()=>new T.Color()),scratch=new T.Color();
 return {sea,heaven,solid,cloud,water,motes,sparks,
  // `level`: which terrace is in the middle, with a part. The rest as climate() tells it.
  set(level,{season,night,rain}){
   const last=heights.length-1,k=max(0,min(last,level)),i=min(last-1,floor(k)),[tint,much]=seasons[season]||seasons.xuan;
   names.forEach((name,j)=>{const c=own[j].copy(heights[i][j]).lerp(heights[i+1][j],k-i);if(j<4)c.lerp(scratch.set(tint),j<2?much*.3:much);if(rain)c.lerp(rains[j],night?.3:.55-.2*k/last);if(night)c.lerp(nights[j],.86-.2*k/last);sea[name].value.copy(c)});
   sea.night.value=night?1:.16*max(0,k-2.6);sea.rain.value=rain?1:0;sea.high.value=k;
   sea.kind.value=k>3.4?4:k>2.4?3:k>1.4?2:k>.5?0:{xuan:0,ha:1,thu:2,dong:3}[season]??0
  },
  dispose(){for(const m of all)m.dispose()}}
}
