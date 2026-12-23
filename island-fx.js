import * as T from './three.module.min.js?v=0475e9fc674b';
import {islandSpan,houseSize} from './pet-islands.js?v=0475e9fc674b';
import {islets} from './island-grand.js?v=0475e9fc674b';

// Living effects of an upgraded island. They move on the graphics chip, in one
// draw call for the sparks and one for the aurora, so they also run over the
// still picture of the ground that phones keep behind the pets.
//  2 butterflies, bubbles, leaves or fireflies
//  3 lamps and bulbs glow, petals drift by, sparks rise over the houses
//  4 sky lanterns take off, lights glitter on the water
//  5 fireworks, a ring of stars around the roof and the island's own show
const tau=Math.PI*2,sides=[-1,1];
const TWINKLE=0,FALL=1,RISE=2,ORBIT=3,SPRAY=4,BURST=5,FLUTTER=6;
const GLOW=0,SPARK=1,PETAL=2,WINGS=3,BUBBLE=4,LANTERN=5,DROP=6;
const looks=[
 {drift:[0xffffff,0xffa9cf,0xffe07a],lamp:0xffe58a,air:[0xffef9a,0xffffff,0xffb7dc],lantern:[0xffb04a,0xff8f7a,0xffe27a],show:[0xff5f8f,0xffd23f,0x6fe36a,0x5cc8ff,0xc58aff]},
 {drift:[0xffffff,0xc9fbff,0xffd6ea],lamp:0xfff1b8,air:[0xffffff,0xbdfcff,0xffd1ea],lantern:[0xffb7d4,0xfff0b0,0x9ff4ff],show:[0xff7fb6,0xffffff,0x8df6ff,0xffe27a,0xb79bff]},
 {drift:[0xff8a2b,0xffd24a,0xe8472c],lamp:0xffd36a,air:[0xffe07a,0xffb04a,0xfff3c4],lantern:[0xff7a2e,0xffb83e,0xff5a3a],show:[0xff4f2e,0xffc02e,0xffef9a,0xff8f3a,0xff6f8f]},
 {drift:[0xfff3a8,0xd9c2ff,0xa8f4ff],lamp:0xfff0a8,air:[0xfff3a8,0xffffff,0xb5f3ff],lantern:[0xd59bff,0x9ec8ff,0xffe59a],show:[0xffe27a,0xc99bff,0x8df0ff,0xff9ad8,0xffffff]}
];
const vertex=`
attribute vec3 reach,tint;attribute vec4 path;attribute vec2 look;
uniform float time,unit,still;
varying vec3 vTint;varying vec4 vLook;
void main(){
 float kind=look.x,phase=path.x,speed=path.y,size=path.z,f=fract(phase+time*speed);
 vec3 p=position;float fade=1.,turn=path.w+time*.7,flap=1.;
 if(kind<.5){fade=.55+.45*sin(time*speed*6.283+phase*6.283);size*=.8+.3*fade;turn=0.;}
 else if(kind<1.5){p+=vec3(reach.x*sin(f*6.283*1.5+phase*20.),-reach.y*f,reach.z*sin(f*6.283+phase*9.));fade=smoothstep(0.,.12,f)*smoothstep(1.,.86,f);turn+=f*9.;flap=.35+.65*abs(cos(f*17.+phase*9.));}
 else if(kind<2.5){p+=vec3(reach.x*sin(f*6.283+phase*20.),reach.y*f,reach.z*f);fade=smoothstep(0.,.14,f)*smoothstep(1.,.66,f);turn=.12*sin(time+phase*9.);}
 else if(kind<3.5){float a=6.283*f;p+=vec3(reach.x*sin(a),reach.y*sin(a*2.+phase*6.),reach.z*cos(a));fade=.6+.4*sin(time*3.+phase*40.);}
 else if(kind<4.5){p+=vec3(reach.x*f,4.*reach.y*f*(1.-f),reach.z*f);fade=smoothstep(1.,.7,f);}
 else if(kind<5.5){
  // Each shell waits, bursts at a new place and rains down.
  float shell=floor(phase+time*speed),b=min(1.,f*2.4),e=1.-pow(1.-b,3.);
  p+=vec3(sin(shell*12.9+position.x*3.)*.9,cos(shell*7.7)*.35,0.)+reach*e-vec3(0.,.55*b*b,0.);
  fade=(1.-smoothstep(.55,1.,b))*step(f,.4166)*(1.-still);size*=.55+.75*(1.-b);turn=time*2.;
 }else{float a=time*speed*6.283+phase*6.283;p+=vec3(reach.x*sin(a),reach.y*sin(a*2.3+phase),reach.z*cos(a*1.4));turn=.5*sin(a*1.7);flap=.25+.75*abs(sin(time*9.+phase*30.));}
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
 else if(kind<5.5){
  float w=.36+.12*r.y,box=max(abs(r.x)/w,abs(r.y)/.56);
  float lit=1.-smoothstep(.86,1.,box),halo=.42*pow(max(0.,1.-d),1.6);
  a=max(lit,halo);ink=mix(ink,mix(vec3(1.,.95,.7),ink,smoothstep(-.5,.5,r.y)),lit);solid=mix(.35,1.,lit);
 }else{a=1.-smoothstep(.55,.95,d);ink=mix(ink,vec3(1.),.55*(1.-smoothstep(.0,.5,d)));solid=.9;}
 a*=vLook.y;
 if(a<.01)discard;
 gl_FragColor=vec4(ink*a,a*solid);
}`;
const veil=`
uniform float time;varying vec2 at;varying vec3 vTint;
void main(){
 float w=.5+.5*sin(at.x*17.+time*.9+2.*sin(at.x*5.-time*.4));
 float a=pow(1.-at.y,1.5)*smoothstep(0.,.25,at.y)*1.5*smoothstep(0.,.18,at.x)*smoothstep(1.,.82,at.x)*(.3+.6*w);
 gl_FragColor=vec4(vTint*a,a*.25);
}`;
const curtain=`
attribute vec3 color;uniform float time;varying vec2 at;varying vec3 vTint;
void main(){at=uv;vTint=color;vec3 p=position;p.y+=.12*sin(uv.x*9.+time*.7);p.z+=.2*sin(uv.x*7.-time*.5);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const blend={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor};

// `calm` halves the amount on weak phones.
export function islandEffects(index,rank,rx,rz=islandSpan(rank).depth,calm=false){
 if(!(rank>1))return null;
 const aqua=index===1,autumn=index===2,night=index===3,look=looks[index],k=houseSize(rank),lz=-rz*.62;
 const spots=[],reach=[],tint=[],path=[],kind=[],color=new T.Color();
 let seed=31+index*7+rank;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const span=(a,b)=>a+(b-a)*rand();
 const add=(move,sprite,at,far,ink,size,speed,phase=rand())=>{
  spots.push(...at);reach.push(...far);path.push(phase,speed,size,rand()*tau);kind.push(move,sprite);
  color.setHex(ink,T.LinearSRGBColorSpace);tint.push(color.r,color.g,color.b)
 };
 const many=n=>Math.round(n*(calm?.5:1));
 const pick=list=>list[Math.floor(rand()*list.length)];
 const lots=[0,0,1,1.6,2.1,2.8][rank];

 // Rank 2. The wildlife of the island.
 if(index===0)for(let i=0;i<many(5*lots);i++)add(FLUTTER,WINGS,[span(-.8,.8)*rx,span(.5,1.3),span(-1.2,2.4)],[span(.3,.7),.2,span(.2,.5)],pick([0xff8fc0,0xffc23a,0x6fc4ff,0xb98cff]),.3,span(.05,.1));
 if(aqua)for(let i=0;i<many(10*lots);i++)add(RISE,BUBBLE,[span(-.85,.85)*rx,.05,span(-1.6,2.5)],[.12,span(.9,1.9),0],0xc8fbff,span(.12,.28),span(.1,.2));
 if(autumn)for(let i=0;i<many(17*lots);i++)add(FALL,PETAL,[span(-.95,.95)*rx,span(2.2,3.2),span(-2.2,2)],[.45,span(2.1,3),.3],pick(look.drift),span(.2,.32),span(.07,.13));
 if(night)for(let i=0;i<many(12*lots);i++)add(FLUTTER,GLOW,[span(-.9,.9)*rx,span(.3,1.5),span(-1.6,2.5)],[span(.2,.6),.25,span(.2,.4)],pick([0xfff08a,0xb8ff9a,0x9df4ff]),span(.16,.28),span(.05,.12));
 for(let i=0;i<many(6*lots);i++){const a=span(-2.2,2.2);add(TWINKLE,SPARK,[.95*rx*Math.sin(a),.16,.95*rz*Math.cos(a)],[0,0,0],pick(look.air),span(.2,.34),span(.25,.5))}
 if(rank>2){
  // Rank 3. Lamp light, drifting petals and sparks over the yard.
  for(let j=0;j<rank-1;j++)for(const s of sides)add(TWINKLE,GLOW,[rx*(.76-j*.08)*s,.72,rz*(.07+j*.21)],[0,0,0],look.lamp,.85,.16+.03*j);
  if(!autumn)for(let i=0;i<many(8*lots);i++)add(FALL,PETAL,[span(-1,1)*rx,span(2,3.2),span(-2,2.2)],[.5,span(2,3),.3],pick(look.drift),span(.1,.17),span(.05,.1));
  for(let i=0;i<many(7*lots);i++)add(RISE,SPARK,[span(-1.5,1.5)*k,span(.2,.9),lz+span(.8,1.4)*k],[.15,span(1,2),0],pick(look.air),span(.16,.3),span(.12,.22));
  const [share,z]=islets[0];add(TWINKLE,GLOW,[rx*share,.7,z],[0,0,0],look.lamp,1.5,.14)
 }
 if(rank>3){
  // Rank 4. Sky lanterns, and lights on the sea.
  for(let i=0;i<many(rank===5?13:8);i++)add(RISE,LANTERN,[span(-1.15,1.15)*rx,span(.4,1.2),span(-4.6,-3)],[span(.1,.4),span(2.6,3.8),-.4],pick(look.lantern),span(.46,.72),span(.028,.05));
  for(let i=0;i<many(26);i++){const a=rand()*tau,r=span(1.2,1.42);add(TWINKLE,SPARK,[rx*r*Math.sin(a),-.5,rz*r*Math.cos(a)],[0,0,0],pick(look.air),span(.16,.34),span(.25,.6))}
  for(let i=0;i<10;i++){const a=(i<5?-1:1)*(.42+.27*(i%5)),r=1.2+.035*(i%2);add(TWINKLE,GLOW,[rx*r*Math.sin(a),-.36,rz*r*Math.cos(a)],[0,0,0],look.lamp,.7,.18)}
  const [share,z]=islets[1];add(TWINKLE,GLOW,[rx*share,1.25,z],[0,0,0],look.lamp,1.2,.2)
 }
 if(rank>4){
  // Rank 5. A ring of stars circles the roof while fireworks open above.
  for(let i=0;i<many(26);i++)add(ORBIT,i%4?SPARK:GLOW,[0,1.75*k,lz],[1.75*k,.16,1.2*k],i%4?pick(look.air):look.lamp,i%4?span(.16,.3):.34,.045,i/many(26));
  const rays=calm?18:32;
  for(let n=0;n<3;n++)for(let i=0;i<rays;i++){
   const y=1-2*(i+.5)/rays,a=i*2.4,r=Math.sqrt(1-y*y),far=1.3+.35*(i%2);
   add(BURST,DROP,[(n-1)*rx*.62,3.7+.35*(n===1),-3.6],[r*Math.sin(a)*far,y*far,r*Math.cos(a)*.3],look.show[(n*2+i%2)%5],i%2?.2:.15,.15,.33*n)
  }
  if(index===0)for(const s of sides)for(let i=0;i<many(16);i++)add(FALL,DROP,[rx*s*.98+span(.17,.35),3.1+.25*s,-3.4],[.03,1.05,.04],0xc8f2ff,span(.05,.1),span(.5,.8));
  if(aqua)for(const s of sides)for(let i=0;i<many(34);i++){const a=rand()*tau;add(SPRAY,DROP,[s*1.2*k,.35,lz+.62*k],[span(.2,.75)*Math.sin(a),span(1,1.7),span(.2,.6)*Math.cos(a)],pick([0xffffff,0xa8f2ff,0x7fe3ff]),span(.08,.15),span(.45,.65))}
  if(autumn)for(let i=0;i<many(24);i++)add(ORBIT,PETAL,[0,span(.6,2.4),lz],[span(1.9,2.4)*k,.2,span(1.3,1.7)*k],pick([0xffd24a,0xfff0a6,0xffa93f]),span(.16,.24),span(.05,.08));
  if(night)for(let i=0;i<many(5);i++)add(FALL,SPARK,[span(-.6,1)*rx,span(3.4,4.2),-4.2],[1.4,1.5,0],0xffffff,.4,span(.12,.2))
 }

 const root=new T.Group(),uniforms={time:{value:0},unit:{value:60},still:{value:0}};
 const g=new T.BufferGeometry();
 for(const [name,data,n] of [['position',spots,3],['reach',reach,3],['tint',tint,3],['path',path,4],['look',kind,2]])g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 const points=new T.Points(g,new T.ShaderMaterial({uniforms,vertexShader:vertex,fragmentShader:fragment,...blend}));
 points.frustumCulled=false;points.renderOrder=6;root.add(points);
 if(night&&rank>4){
  const n=48,at=[],uv=[],rgb=[],idx=[],hues=[0x6fffd0,0x7fb8ff,0xd08bff].map(c=>new T.Color().setHex(c,T.LinearSRGBColorSpace));
  for(let i=0;i<=n;i++)for(const v of [0,1]){
   const u=i/n,c=hues[0].clone().lerp(hues[1],Math.min(1,u*2)).lerp(hues[2],Math.max(0,u*2-1));
   at.push((u-.5)*2.5*rx,2.5+1.7*v+.35*Math.sin(u*6),-4.6+.4*Math.sin(u*8));uv.push(u,v);rgb.push(c.r,c.g,c.b);
   if(i<n&&!v)idx.push(i*2,i*2+2,i*2+1,i*2+1,i*2+2,i*2+3)
  }
  const sheet=new T.BufferGeometry();sheet.setIndex(idx);
  for(const [name,data,size] of [['position',at,3],['uv',uv,2],['color',rgb,3]])sheet.setAttribute(name,new T.Float32BufferAttribute(data,size));
  const aurora=new T.Mesh(sheet,new T.ShaderMaterial({uniforms,vertexShader:curtain,fragmentShader:veil,side:T.DoubleSide,...blend}));
  aurora.frustumCulled=false;aurora.renderOrder=5;root.add(aurora)
 }
 return {root,count:spots.length/3,
  // `unit` is the number of drawn pixels in one step of the world.
  animate(t,unit,still=false){uniforms.time.value=t%3600;uniforms.unit.value=unit;uniforms.still.value=still?1:0},
  dispose(){root.removeFromParent();root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
 }
}
