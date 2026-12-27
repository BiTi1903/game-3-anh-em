import * as T from './three.module.min.js?v=5cec4f74cb7c';
import {kit} from './nest-kit.js?v=5cec4f74cb7c';
import {serverNow} from './clock.js?v=5cec4f74cb7c';
import {depthAt,flyway} from './nest-flyway.js?v=5cec4f74cb7c';
// What hangs in the sky far behind the homes: small islands with waterfalls and a
// gate of stone by day and night, crystals and glowing jellyfish at night, balloons
// and a flight of cranes by day. All of it keeps clear of every lot, and its places
// follow from the street and the clock, so that friends see the same.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
// Everything here: x from the home that all measure from, y, how far behind the land.
export const places={
 isles:[[-35,-4,28,1.5,0],[33,-6,30,1.7,1],[62,3,46,2.1,2],[-68,5,48,2.2,1],[2,-15,44,1.8,2],[-98,-3,40,2,0],[98,-2,38,1.9,0]],
 gate:[21,24,62],
 balloons:[[-24,9,30],[14,13,40],[44,8,34],[-54,14,46],[76,12,50],[-86,8,36]],
 jellies:[[-19,3,27],[12,11,33],[-6,-7,29],[38,7,37],[-46,10,38],[27,-9,32],[62,12,43],[-70,2,34],[84,5,40]],
 crystals:Array.from({length:24},(_,i)=>[-92+i*8+3*Math.sin(i*5.1),-13+((i*37)%29),27+((i*23)%31)])
};
const stone=0x8d7f96,dark=0x6b5f7c,grass=0x7fc163,moss=0x5da45c,wood=0x9a6a45,gem=0x8fe9ff,pink=0xffa9e8;

// ---- Shapes ------------------------------------------------------------------------
// A rock that hangs in the air: `r` wide, `h` deep, with a round lawn on top.
function rock(k,r,h,seed){
 const edge=a=>r*(1+.13*Math.sin(a*3+seed)+.08*Math.sin(a*5+seed*2)+.04*Math.sin(a*9+seed));
 k.weave((u,w)=>{const a=u*tau,e=edge(a)*Math.max(0,1-w)**.62*(1-.2*Math.sin(w*9+a*4+seed)*w)+.02;return [Math.sin(a)*e,-h*w**.85-.1+.22*Math.sin(a*7+w*11+seed)*w*(1-w)*r*.5,Math.cos(a)*e]},26,12,stone,true);
 k.weave((u,w)=>{const a=u*tau,e=edge(a)*(1+.05*Math.sin(w*3))*w+.01;return [Math.sin(a)*e,.34*r*.22*(1-w*w)*1.6-.12*w**6,Math.cos(a)*e]},26,6,grass,true);
 // The lawn hangs over the edge.
 k.weave((u,w)=>{const a=u*tau,e=edge(a)*(1.03-.12*w),d=.16*r*(1+.5*Math.sin(a*8+seed)+.35*Math.sin(a*13));return [Math.sin(a)*e,-.1-d*w,Math.cos(a)*e]},40,3,moss,true);
 // Smaller rocks that broke off, and roots of light below.
 for(let i=0;i<5;i++){const a=i*2.4+seed,d=r*(.62+.2*(i%2)),y=-h*(.34+.13*i);k.ball(Math.sin(a)*d,y,Math.cos(a)*d,.26+.1*(i%3),.34+.12*(i%2),.26,i%2?dark:stone,7)}
 return edge
}
function tree(k,x,y,z,s,c){k.at(x,y,z,{s},()=>{k.tube([[0,-.1,0],[.06,.6,0],[-.05,1.15,.05]],.13,wood,{steps:5,s:6,end:.07});k.crown(0,1.55,0,[[0,0,0,.62],[.48,-.16,.1,.44,-.08],[-.46,-.12,-.08,.46,-.05],[.06,.42,-.05,.42,.1],[-.05,-.1,.46,.42,.05]],c,9)})}
const crystal=(k,x,y,z,h,r,rx,rz,c)=>k.at(x,y,z,{rx,rz},()=>{for(let i=0;i<6;i++){const a=i*tau/6,b=a+tau/6,p=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];k.face([p(a,r*.72,0),p(b,r*.72,0),p(b,r,h*.66),p(a,r,h*.66)],[c,'glow']);k.face([p(a,r,h*.66),p(b,r,h*.66),[0,h,0]],[c,'glow'])}});
function isle(kind,low){
 const k=kit(60+kind,low?.6:1);let fall=null;
 if(kind===0){
  // A pond, a waterfall and a small pavilion between trees.
  rock(k,3.2,4.6,1);k.at(.7,.32,.9,()=>k.ball(0,0,0,1.25,.07,1.05,[0x7fd4ef,'gloss'],16));fall=[1.1,.24,2.7,1.15,6.4];
  k.at(-1.1,.38,-.7,()=>{k.cyl(0,0,0,.95,.14,0xe9e0f2,{s:12});for(let i=0;i<6;i++){const a=i*tau/6;k.cyl(Math.sin(a)*.72,.14,Math.cos(a)*.72,.07,1.05,0xfaf4ff,{s:7})}k.lathe(0,1.18,0,[[1.05,0],[.95,.12],[.5,.42],[.12,.72],[0,.95]],0xd9698f,12);k.ball(0,2.2,0,.1,.1,.1,[0xffe08a,'glow'],8);k.ball(0,.55,0,.16,.2,.16,[0xffd27a,'glow'],8)});
  tree(k,1.7,.24,-1.3,1.15,0x6cb95d);tree(k,-2.1,.14,1.1,.85,0xf4a6c4);tree(k,.3,.34,-1.9,.8,0x86c96a)
 }else if(kind===1){
  // A grove of crystals around an arch of rock.
  rock(k,2.7,4.9,4);k.tube([[-1.5,.1,-.2],[-1.35,1.7,-.3],[-.2,2.6,-.2],[1.1,1.9,-.1],[1.45,.1,.1]],.42,stone,{steps:12,s:8,end:.4});k.tube([[-1.4,1.9,-.3],[-.2,2.95,-.2],[1.1,2.2,-.1]],.3,moss,{steps:9,s:7,end:.2});
  for(const [x,z,h,r,rx,rz,c] of [[-.2,.6,1.7,.26,.1,.08,gem],[.35,.8,1.15,.2,.3,-.32,pink],[-.75,.75,1.05,.19,.2,.4,0xb9a4ff],[1.7,-1,1.3,.2,-.2,-.2,gem],[-1.8,-.9,1.1,.2,-.2,.3,pink]])crystal(k,x,.2,z,h,r,rx,rz,c);
  crystal(k,.5,-3.2,.4,-1.9,.24,.1,.1,gem);crystal(k,-.8,-2.4,-.3,-1.5,.2,-.1,-.2,pink);tree(k,1.4,.16,1.2,.75,0x9b7fe0)
 }else{
  // An old lighthouse with a warm lamp, and water on both sides.
  rock(k,2.9,5.6,7);k.lathe(-.5,.3,-.4,[[.85,0],[.72,.3],[.56,2.6],[.66,2.75],[.66,2.92],[0,2.92]],0xf6efe8,14);for(const y of [.9,1.9])k.lathe(-.5,.3+y,-.4,[[.71-.07*y,0],[.68-.07*y,.42]],0xe0708c,14);
  k.cyl(-.5,3.2,-.4,.34,.62,[0xffdf8c,'glow'],{s:10});k.lathe(-.5,3.8,-.4,[[.6,0],[.32,.34],[0,.7]],0x5f6fc4,12);k.ball(-.5,4.55,-.4,.07,.12,.07,[0xffe9a8,'glow'],7);
  tree(k,1.3,.22,-1,1.05,0xf0b354);tree(k,1.5,.16,.8,.7,0x79c06a);tree(k,-1.9,.12,.6,.8,0xe58a5e);fall=[.35,.2,2.62,.85,7.4]
 }
 return {solid:k.finish(false).solid,fall}
}
function balloon(low){
 const k=kit(71,low?.6:1);
 for(let i=0;i<12;i++)k.weave((u,w)=>{const a=(i+u)*tau/12,y=1-w,r=2.05*Math.sin(Math.PI*Math.min(1,.04+w*.86))**.72*(1-.42*w*w)*(1+.05*Math.sin(u*Math.PI));return [Math.sin(a)*r,1.5+4.4*y,Math.cos(a)*r]},4,12,i%3===0?0xffffff:i%3===1?0xd2d2d2:0xf3e6c4,true);
 k.box(0,0,0,.72,.52,.72,0x9d6a3c,.06);k.box(0,.5,0,.8,.09,.8,0x6f4526,.03);k.ball(0,1.12,0,.13,.22,.13,[0xffd05a,'glow'],8);
 for(const x of [-1,1])for(const z of [-1,1])k.rod(x*.34,.55,z*.34,x*.58,1.72,z*.58,.022,0x6f4526,{s:4});
 for(let i=0;i<4;i++)k.ball(((i%2)*2-1)*.42,.3,(i>1?1:-1)*.42,.1,.14,.1,0xe8d3a8,6);
 return k.finish(false).solid
}
function gate(low){
 const k=kit(72,low?.6:1);k.hoop(0,0,0,5,.62,stone,{s:low?26:44});k.hoop(0,0,.42,4.62,.1,[gem,'glow'],{s:low?26:44});k.hoop(0,0,.34,5.44,.07,[pink,'glow'],{s:low?26:44});
 for(let i=0;i<12;i++)k.at(Math.sin(i*tau/12)*5.1,Math.cos(i*tau/12)*5.1,0,{rz:-i*tau/12},()=>{const big=i%3===0;k.box(0,-.62,0,big?1.25:.8,big?1.5:1.1,big?1.5:1.25,i%2?dark:stone,.12);k.ball(0,.08,big?.78:.66,big?.26:.16,big?.34:.2,.1,[i%2?pink:gem,'glow'],8);if(big)crystal(k,0,.8,0,1.5,.3,0,0,gem)});
 return k.finish(false).solid
}
function jelly(low){
 const k=kit(73,low?.6:1);
 k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.56)*1.0*(1+.05*Math.cos(a*8)*w);return [Math.sin(a)*r+.0001,Math.cos(w*Math.PI*.56)*.95,Math.cos(a)*r]},24,10,0x9fdcff);
 k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.5)*.62;return [Math.sin(a)*r+.0001,.05+Math.cos(w*Math.PI*.5)*.5,Math.cos(a)*r]},12,6,[0xffb7f2,'glow']);
 for(let i=0;i<(low?6:10);i++){const a=i*tau/(low?6:10),x=Math.sin(a)*.86,z=Math.cos(a)*.86;k.tube([[x,-.1,z],[x*.92,-1.1,z*.92],[x*.8,-2.3,z*.8],[x*.9,-3.5-.5*(i%3),z*.9]],.045,[0xbfe6ff,'glow'],{steps:low?6:10,s:4,end:.01})}
 for(let i=0;i<4;i++){const a=i*tau/4+.4;k.weave((u,w)=>{const x=(.22+.13*Math.sin(w*9+i))*(1-.4*w)*(.4+u),b=a+.3*Math.sin(w*6+i);return [Math.sin(b)*x,-.05-2.6*w,Math.cos(b)*x]},4,low?8:14,[0xffb7f2,'glow'],i%2>0)}
 return k.finish(false).solid
}
function shard(low){const k=kit(74,low?.6:1);for(const [x,z,h,r,rx,rz] of [[0,0,1.7,.4,0,0],[.35,.1,1.15,.28,.15,-.6],[-.36,.05,1.05,.26,-.1,.62],[.02,.34,.85,.22,.75,0],[0,-.34,.9,.22,-.7,.1]])crystal(k,x*.5,0,z*.5,h,r,rx,rz,0xffffff);crystal(k,0,.1,0,-1.2,.34,0,0,0xffffff);return k.finish(false).solid}
function crane(low){
 const k=kit(75,low?.6:1),white=0xffffff,ink=0x3c4660;
 k.tube([[0,0,-.75],[0,.02,-.3],[0,.02,.25],[0,.1,.6],[0,.2,1.05],[0,.22,1.35]],.17,white,{steps:10,s:7,end:.06});k.ball(0,.235,1.42,.075,.075,.1,white,7);k.ball(0,.3,1.42,.045,.03,.06,0xe8483f,6);k.rod(0,.225,1.5,0,.2,1.82,.03,0xf0b354,{top:.006,s:5});
 // Long wings with a soft edge of feathers, black at the tips.
 const wing=(x,from,to,c)=>k.weave((u,w)=>{const v=from+(to-from)*w,lead=.34+.13*Math.sin(v*Math.PI*.8)-.62*v**2.4,chord=(.74-.2*v)*Math.max(0,1-v**5)**.5*(1+.07*Math.cos(v*44)*u);return [x*(.06+2.3*v),.05*(1-u)*(1-v),lead-chord*u]},low?3:5,low?6:14,c,x<0);
 for(const x of [-1,1]){wing(x,0,.74,white);wing(x,.74,1,ink)}
 k.face([[-.1,.02,-.6],[.1,.02,-.6],[.2,.0,-1.15],[0,.0,-1.22],[-.2,.0,-1.15]],ink,true);for(const x of [-1,1])k.rod(x*.05,-.06,-.5,x*.05,-.09,-1.7,.018,ink,{s:4});
 return k.finish(false).solid
}

// ---- Light -------------------------------------------------------------------------
const noise=`float hash(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float noise(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}`;
const plainV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const fallF=`varying vec2 vUv;uniform float uTime,uLit;${noise}
void main(){float y=1.-vUv.y,x=vUv.x-.5,t=uTime*1.1;float a=noise(vec2(vUv.x*15.,y*5.-t*3.)),b=noise(vec2(vUv.x*34.,y*9.-t*4.6)),edge=1.-smoothstep(.3+.12*a,.5,abs(x)),k=edge*(.5+.6*a)*(1.-smoothstep(.45,1.,y+.25*b));
 vec3 c=mix(vec3(.55,.82,.95),vec3(1.),smoothstep(.45,.9,a*.6+b*.5+y*.2));gl_FragColor=vec4(c*uLit,k*.9);}`;
const doorF=`varying vec2 vUv;uniform float uTime,uNight;${noise}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float s=a*3./6.283+1./(r+.32)*1.6-uTime*.16,arm=.5+.5*cos(s*6.283),g=noise(vec2(cos(a),sin(a))*3.*r+vec2(uTime*.12,-uTime*.09)),g2=noise(p*8.+uTime*.2);
 vec3 c=mix(vec3(.10,.07,.42),vec3(.18,.62,1.),arm*g*1.3)+pow(arm,3.)*(.3+g2)*vec3(.75,.4,1.)+exp(-r*r*9.)*vec3(1.,.92,.85)*1.5+smoothstep(.8,1.,r)*vec3(.35,.8,1.)*.8;
 vec2 q=p*13.,id=floor(q);float h=hash(id);c+=step(.86,h)*(1.-smoothstep(.05,.24,length(fract(q)-.5)))*(.5+.5*sin(uTime*2.+h*90.));
 vec3 d=mix(vec3(.72,.9,1.),vec3(1.),arm)+exp(-r*r*7.)*vec3(1.,.9,.6);gl_FragColor=vec4(mix(d,c,uNight),mix(.5*(.35+.65*arm)+.5*exp(-r*r*6.),.94,uNight)*(1.-smoothstep(.96,1.,r)));}`;
const jellyV=`attribute vec4 beast;attribute vec3 surf;varying vec3 vN,vE,vC;varying float vA,vY,vGlow;uniform float uTime;
void main(){vec3 p=position;float t=uTime*1.7+beast.x,b=sin(t),down=max(0.,-p.y);p.xz*=1.+.17*b*(1.-smoothstep(.2,1.,p.y))*exp(-down*.6);p.y*=1.-.1*b*step(0.,p.y);
 p.x+=sin(t*.6-down*1.3+beast.x)*.24*down;p.z+=cos(t*.5-down*1.1)*.2*down;vC=color;vY=position.y;vA=beast.y;vGlow=surf.z;vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const jellyF=`varying vec3 vN,vE,vC;varying float vA,vY,vGlow;uniform float uTime;
void main(){float rim=pow(1.-abs(dot(normalize(vN),vE)),1.6),beat=.75+.25*sin(uTime*1.7+vY*3.),fade=1.-smoothstep(1.6,3.8,-vY);vec3 c=mix(vec3(.18,.5,1.)*(.22+1.5*rim),vC*(.5+.5*rim),clamp(vGlow,0.,1.))*beat;gl_FragColor=vec4(c*fade*vA,0.)*.95;}`;
const shardV=`attribute vec4 beast;varying vec3 vN,vE;varying float vY,vA,vHue;void main(){vY=position.y;vA=beast.y;vHue=beast.z;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const shardF=`varying vec3 vN,vE;varying float vY,vA,vHue;uniform float uTime;
void main(){vec3 n=normalize(vN);float f=abs(dot(n,vE)),rim=pow(1.-f,2.),spec=pow(max(0.,dot(reflect(-vE,n),normalize(vec3(.3,.8,.5)))),12.);vec3 a=mix(vec3(.16,.62,1.),vec3(.78,.3,1.),vHue),b=mix(vec3(.75,.95,1.),vec3(1.,.72,.95),vHue);
 vec3 c=mix(a*.6,b,clamp(vY*.42+.18,0.,1.))*(.75+.55*max(0.,n.y*.5+.5))+rim*b*1.1+spec*1.3+a*.25*(.5+.5*sin(uTime*1.1+vHue*20.));gl_FragColor=vec4(c,vA*.95);}`;
const craneV=`attribute vec4 beast;varying vec3 vC;varying float vA;uniform float uTime;
void main(){vec3 p=position;float far=max(0.,abs(p.x)-.08),t=uTime*beast.z+beast.x,glide=smoothstep(-.4,.5,sin(uTime*.35+beast.x*.3));p.y+=far*sin(t)*mix(.18,.6,glide)+far*far*.13*sin(t-1.1)*glide;p.x*=1.-.1*abs(sin(t))*glide;vC=color*(.84+.16*abs(normal.y)*(.8+.2*sin(t)))+.04;vA=beast.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`;
const craneF='varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA);}';

// homes() and anchor() as in nest-river.js.
export function marvels({group,low,cpu,homes,anchor,camera,clock=serverNow}){
 const root=new T.Group();root.visible=false;group.add(root);
 const time={value:0},night={value:0},lit={value:1},glow={value:0},glowing=o=>{const m=new T.MeshLambertMaterial({vertexColors:true,...o});if(!cpu)m.onBeforeCompile=s=>{s.uniforms.uGlow=glow;s.uniforms.uDim=night;s.vertexShader='attribute vec3 surf;varying float vLamp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLamp=surf.z;');s.fragmentShader='uniform float uGlow,uDim;varying float vLamp;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(clamp(vLamp,0.,1.)*uGlow+vec3(.13,.16,.3)*uDim);')};return m};
 const add=(o,order=0)=>{o.raycast=()=>{};o.renderOrder=order;o.visible=false;root.add(o);return o};
 const shaded=(vertexShader,fragmentShader,o={})=>new T.ShaderMaterial({transparent:true,fog:false,toneMapped:false,vertexColors:true,vertexShader,fragmentShader,uniforms:{uTime:time,uNight:night,uLit:lit},...o});
 const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3(),w=new T.Vector3(),sight=new T.Frustum(),lens=new T.Matrix4(),ball=new T.Sphere(),z=new Map();
 const floats=[],herd=(shape,material,n)=>{const beast=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);shape.setAttribute('beast',beast);const m=add(new T.InstancedMesh(shape,material,n),0);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.beast=beast;return m};
 let door=null,ring=null,jellies=null,shards=null,cranes=null,balloons=[],way=null,at=null,key='',made=false,seen=false,seenAt=0,shows=0;
 const paint=glowing();
 function* make(){
  const kinds=[];for(let i=0;i<3;i++){kinds.push(isle(i,low||cpu));yield}
  const water=!cpu&&shaded(plainV,fallF,{vertexColors:false,depthWrite:false,side:T.DoubleSide});
  places.isles.slice(0,cpu?3:low?5:7).forEach((where,i)=>{
   const {solid,fall}=kinds[where[4]],o=add(new T.Mesh(solid,paint));o.scale.setScalar(where[3]);o.rotation.y=.4+i*.35;
   if(fall&&water){const [x,y,Z,wide,deep]=fall,g=new T.PlaneGeometry(wide,deep,1,12),a=g.attributes.position;for(let j=0;j<a.count;j++){const d=clamp((deep/2-a.getY(j))/deep);a.setXYZ(j,a.getX(j)*(1+.5*d),y-deep*d*d*.55-deep*d*.45+.04*(1-d),Z+.9*Math.sqrt(d)-.55*(1-d)**6)}const f=new T.Mesh(g,water);f.position.x=x;f.raycast=()=>{};f.renderOrder=1;o.add(f)}
   floats.push([o,where])
  });yield;
  if(!cpu){
   ring=add(new T.Mesh(gate(low),paint));ring.scale.setScalar(1.75);door=new T.Mesh(new T.CircleGeometry(4.75,low?32:56),shaded(plainV,doorF,{vertexColors:false,depthWrite:false,side:T.DoubleSide}));door.raycast=()=>{};ring.add(door);floats.push([ring,places.gate]);yield;
   jellies=herd(jelly(low),shaded(jellyV,jellyF,{depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),low?5:9);jellies.renderOrder=2;yield;
   shards=herd(shard(low),shaded(shardV,shardF,{side:T.DoubleSide}),low?12:24);yield;
   cranes=herd(crane(low),shaded(craneV,craneF,{side:T.DoubleSide}),low?7:11);yield
  }
  const shape=balloon(low||cpu),dyes=[0xff8a80,0x7ec8ff,0xffc757,0xa58bf0,0x7ddba3,0xff9fce];
  balloons=places.balloons.slice(0,cpu?2:low?4:6).map((where,i)=>{const m=add(new T.Mesh(shape,glowing({color:dyes[i]})));m.scale.setScalar(1.15+.2*(i%3));return m})
 }
 const making=make();
 // Behind the land at x. It moves over slowly when a deeper home comes into sight.
 function behind(id,x,clear,k){const list=homes(),want=list[0].d/2-depthAt(list,x,75)-clear,old=z.get(id);const v=old===undefined||k>=1?want:old+(want-old)*k;z.set(id,v);return v}
 const put=(m,i,size,a,b=0,hue=0)=>{q.setFromEuler(e);m.setMatrixAt(i,M.compose(p,q,s.setScalar(size)));m.beast.setXYZW(i,a,b,hue,0)};
 return {
  root,
  get busy(){
   if(!shows||!made)return false;const now=performance.now();if(now-seenAt<400)return seen;seenAt=now;camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   ball.radius=9;return seen=floats.some(([o])=>{ball.center.copy(o.position);return sight.intersectsSphere(ball)})
  },
  moved(dx){if(at!==null)at-=dx;key='';z.clear()},
  ready(){while(!making.next().done);made=true},
  // dark and light: how much of the clear night or the clear day there is. mist: 1
  // when nothing far away can be seen.
  update(dt,{dark,light,mist,dim}){
   shows=mist<.8;root.visible=shows;if(!shows)return;
   if(!made){made=!!making.next().done;if(!made)return}
   const want=anchor(),k=at===null||Math.abs(want-at)>200?1:1-Math.exp(-dt*.5);at=k===1?want:at+(want-at)*k;
   const T0=clock()/1000%36000;time.value=T0;night.value=dim;lit.value=1-.55*dim;glow.value=.25+1.1*dim;
   floats.forEach(([o,[x,y,clear]],i)=>{o.visible=true;const X=at+x;o.position.set(X,y+.7*Math.sin(T0*.22+i*1.9),behind('f'+i,X,clear,k));if(o===ring)o.rotation.set(.04*Math.sin(T0*.17),-.28+.06*Math.sin(T0*.11),T0*.015%tau);if(door)door.rotation.z=0});
   balloons.forEach((m,i)=>{m.visible=light>.02;if(!m.visible)return;const [x,y,clear]=places.balloons[i],X=at+x+7*Math.sin(T0*.021+i*2.1);m.position.set(X,y+1.6*Math.sin(T0*.13+i*1.7)+30*(1-soft(clamp(light))),behind('b'+i,X,clear,k));m.rotation.set(0,T0*.03+i,.03*Math.sin(T0*.5+i))});
   if(jellies){jellies.visible=dark>.02;if(dark>.02){for(let i=0;i<jellies.count;i++){const [x,y,clear]=places.jellies[i],X=at+x+3.4*Math.sin(T0*.045+i*2.3);p.set(X,y+1.5*Math.sin(T0*.11+i)+.22*Math.sin(T0*1.7+i*1.7-.9),behind('j'+i,X,clear,k)+2*Math.sin(T0*.06+i));e.set(.16*Math.sin(T0*.3+i),0,.2*Math.sin(T0*.23+i*2));put(jellies,i,1.25+.5*((i*7)%4)/3,i*1.7,dark)}jellies.instanceMatrix.needsUpdate=jellies.beast.needsUpdate=true}}
   if(shards){shards.visible=dark>.02;if(dark>.02){for(let i=0;i<shards.count;i++){const [x,y,clear]=places.crystals[(i*(low?2:1))%24],X=at+x;p.set(X,y+.8*Math.sin(T0*.16+i*2.7),behind('c'+i,X,clear,k));e.set(i+T0*.05*(i%2?1:-1),i*2+T0*.07,i*.7);put(shards,i,.55+.75*((i*11)%7)/6,i,dark,((i*5)%8)/7)}shards.instanceMatrix.needsUpdate=shards.beast.needsUpdate=true}}
   if(cranes){cranes.visible=light>.02;if(light>.02){
    const list=homes(),now=list.map(h=>[h.x,h.w,h.d].map(v=>v.toFixed(1))).join('|')+at.toFixed(1);if(now!==key){key=now;way=flyway(list,{front:list[0].d/2,at,turned:true,kind:'cranes'})}
    for(let i=0;i<cranes.count;i++){const row=(i+1)>>1,side=i%2?1:-1,along=((T0*5.2-row*2.1)%250+250)%250-125;way.place(along,p,w);way.place(along+.8,s);const X=s.x-p.x,Y=s.y-p.y,Z=s.z-p.z;p.addScaledVector(w,side*row*1.75);p.y+=.35*Math.sin(T0*.7+i)+.3*row;e.set(-Math.atan2(Y,Math.hypot(X,Z))*.6,Math.atan2(X,Z),0,'YXZ');put(cranes,i,1.35,i*.9,light*soft(clamp((125-Math.abs(along))/20)),5.2+.5*(i%3))}e.order='XYZ';
    cranes.instanceMatrix.needsUpdate=cranes.beast.needsUpdate=true}}
  },
  end(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})}
 }
}
