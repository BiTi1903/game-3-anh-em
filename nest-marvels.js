import * as T from './three.module.min.js?v=210f3a7f1ae0';
import {kit} from './nest-kit.js?v=210f3a7f1ae0';
import {serverNow} from './clock.js?v=210f3a7f1ae0';
import {chance,courseOf} from './nest-weather.js?v=210f3a7f1ae0';
import {depthAt,flyway} from './nest-flyway.js?v=210f3a7f1ae0';
// Sky swimmers drift well beyond the lots. The clock and origin are shared
// with the river, independent of the viewer's camera.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
// Everything here: x from the home that all measure from, y, how far outside the land.
// From time to time each one fades away and comes back on another side: see seatOf().
export const places={
 rays:[[-16,10,32,1.3],[34,4,44,1.2],[-55,3,45,1.35],[7,-3,37,.92],[68,-6,39,1.5]],
 gate:[26,26,70],
 balloons:[[-24,6,30],[17,9,40],[44,8,34],[-54,14,46],[76,12,50],[-86,8,36]],
 jellies:[[-21,6,27],[10,11,33],[-6,12,29],[38,7,37],[-46,10,38],[27,-9,32],[62,12,43],[-70,2,34],[84,5,40]],
 crystals:Array.from({length:24},(_,i)=>[-92+i*8+3*Math.sin(i*5.1),-13+((i*37)%29),27+((i*23)%31)])
};
const stone=0x8d7f96,dark=0x6b5f7c,gem=0x8fe9ff,pink=0xffa9e8;

// ---- Shapes ------------------------------------------------------------------------
// A manta with swept tips, rolled cephalic fins and a long, trailing tail.
// Local +x points along its flight. Wings curve through the full span.
function manta(low){
 const k=kit(82,low?.6:1),back=0x5079df,bell=0xb9faff,glint=0xffdf9a;
 for(const side of [-1,1]){
  const wing=(u,w)=>{
   const lead=1.63-2.9*w**1.65,chord=(4.05-1.66*Math.sin(Math.PI*w))*(1-w**3.1);
   return [lead-chord*u,.45*Math.sin(Math.PI*u)*(1-w)+.26*w*w-.18*Math.sin(Math.PI*w),side*4.35*w]
  };
  k.weave(wing,low?8:14,low?12:24,back,side<0);
  for(const t of [.06,.77,.92])k.weave((u,w)=>{
   const point=wing(t+u*.027+.04*Math.sin(6*w),w);point[1]+=.016;return point
  },2,18,[t===.77?glint:bell,'glow'],side<0);
  for(let i=0;i<14;i++){
   const [x,y,z]=wing(.25+.35*((i*7)%13)/13,.18+i*.046);
   k.ball(x,y+.01,z,i%4?.053:.105,.036,.047,[bell,'glow'],5)
  }
  k.tube([[1,.04,.63*side],[1.68,.12,.77*side],[2.14,.24,1.05*side],[2.44,.4,.96*side]],.22,bell,{steps:8,s:6,end:.04});
  k.ball(1.24,.22,.76*side,.14,.12,.1,0x162459,8);
  k.ball(1.28,.27,.81*side,.058,.055,.049,[glint,'glow'],6)
 }
 k.ball(.12,.035,0,1.6,.41,.97,back,16);
 k.ball(.18,-.09,0,1.52,.36,.94,bell,14);
 k.tube([[-1.3,0,0],[-2.6,.04,0],[-4.4,.34,0],[-6,.68,0]],.13,[bell,'glow'],{steps:16,s:6,end:.012});
 return k.finish(false).solid
}
const crystal=(k,x,y,z,h,r,rx,rz,c)=>k.at(x,y,z,{rx,rz},()=>{for(let i=0;i<6;i++){const a=i*tau/6,b=a+tau/6,p=(a,r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];k.face([p(a,r*.72,0),p(b,r*.72,0),p(b,r,h*.66),p(a,r,h*.66)],[c,'glow']);k.face([p(a,r,h*.66),p(b,r,h*.66),[0,h,0]],[c,'glow'])}});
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
 k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.56)*1.08*(1+.053*Math.cos(a*12)*w);return [Math.sin(a)*r+.0001,Math.cos(w*Math.PI*.56)*1.08+.085*Math.cos(a*12)*w**5,Math.cos(a)*r]},24,10,0x9fdcff);
 k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.5)*.62;return [Math.sin(a)*r+.0001,.05+Math.cos(w*Math.PI*.5)*.5,Math.cos(a)*r]},12,6,[0xffb7f2,'glow']);
 // Scalloped luminous hem with a pearl at each lobe.
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  k.ball(Math.sin(a)*1.06,-.16,Math.cos(a)*1.06,.075,.085,.075,[0xffe5b8,'glow'],6)
 }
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
const doorF=`varying vec2 vUv;uniform float uTime,uNight;${noise}
void main(){vec2 p=(vUv-.5)*2.;float r=length(p),a=atan(p.y,p.x);if(r>1.)discard;float s=a*3./6.283+1./(r+.32)*1.6-uTime*.16,arm=.5+.5*cos(s*6.283),g=noise(vec2(cos(a),sin(a))*3.*r+vec2(uTime*.12,-uTime*.09)),g2=noise(p*8.+uTime*.2);
 vec3 c=mix(vec3(.10,.07,.42),vec3(.18,.62,1.),arm*g*1.3)+pow(arm,3.)*(.3+g2)*vec3(.75,.4,1.)+exp(-r*r*9.)*vec3(1.,.92,.85)*1.5+smoothstep(.8,1.,r)*vec3(.35,.8,1.)*.8;
 vec2 q=p*13.,id=floor(q);float h=hash(id);c+=step(.86,h)*(1.-smoothstep(.05,.24,length(fract(q)-.5)))*(.5+.5*sin(uTime*2.+h*90.));
 vec3 d=mix(vec3(.72,.9,1.),vec3(1.),arm)+exp(-r*r*7.)*vec3(1.,.9,.6);gl_FragColor=vec4(mix(d,c,uNight),mix(.5*(.35+.65*arm)+.5*exp(-r*r*6.),.94,uNight)*(1.-smoothstep(.96,1.,r)));}`;
const rayV=`uniform float uTime;varying vec3 vC,vN,vE,vP;
void main(){
 vec3 p=position;float span=abs(p.z)*.23,t=uTime*1.33+length(modelMatrix[0].xyz)*4.;
 p.y+=span*(1.32*sin(t-span*1.54+.28*p.x)+.25);
 p.z*=1.-.08*span*abs(cos(t-span));
 float tail=max(0.,-p.x-1.7);
 p.z+=.19*tail*sin(t*.87-tail*1.2);p.y+=.1*tail*cos(t-tail);
 vec4 m=modelViewMatrix*vec4(p,1.);
 vP=position;vC=color;vN=normalMatrix*normal;vE=-m.xyz;gl_Position=projectionMatrix*m;
}`;
const rayF=`uniform float uNight,uTime;varying vec3 vC,vN,vE,vP;
void main(){
 float rim=pow(1.-abs(dot(normalize(vN),normalize(vE))),2.);
 float line=smoothstep(.39,.65,vC.g),sun=.5+.5*cos(vP.z*1.4-vP.x+.7*uTime);
 vec3 blue=mix(vec3(.05,.14,.48),vec3(.54,.23,.83),sun);
 vec3 day=mix(vec3(.13,.53,.79),vec3(.32,.87,.82),sun);
 vec3 c=mix(day,blue,uNight);
 c=mix(c,vec3(.99,.95,.77)*(.74+.26*sun),line);
 c+=rim*vec3(.34,.72,.94)+.55*max(0.,vC.g-.86);
 if(vC.b<.18)c=vec3(.035,.06,.21);
 gl_FragColor=vec4(c,1.);
}`;
const jellyV=`attribute vec4 beast;attribute vec3 surf;varying vec3 vN,vE,vC,vP;varying float vA,vHue,vGlow;uniform float uTime;
void main(){vec3 p=position;float t=uTime*1.7+beast.x,b=sin(t),down=max(0.,-p.y);p.xz*=1.+.17*b*(1.-smoothstep(.2,1.,p.y))*exp(-down*.6);p.y*=1.-.1*b*step(0.,p.y);
 p.x+=sin(t*.6-down*1.3+beast.x)*.24*down;p.z+=cos(t*.5-down*1.1)*.2*down;vC=color;vP=position;vA=beast.y;vHue=beast.z;vGlow=surf.z;vec4 m=modelViewMatrix*instanceMatrix*vec4(p,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const jellyF=`varying vec3 vN,vE,vC,vP;varying float vA,vHue,vGlow;uniform float uTime;
void main(){
 float rim=pow(1.-abs(dot(normalize(vN),normalize(vE))),1.8),beat=.5+.5*sin(uTime*1.7+vP.y*3.+vHue*6.);
 float fade=1.-smoothstep(2.,4.4,-vP.y),angle=atan(vP.z,vP.x);
 float rib=pow(.5+.5*cos(angle*12.+vP.y*.85),12.)*smoothstep(.28,.82,length(vP.xz));
 vec3 tint=mix(vec3(.07,.68,1.),vec3(.75,.23,.97),vHue);
 vec3 c=tint*(.17+.67*rim+.13*rib)+vec3(.32,.75,.92)*(.28*rim+.16*beat);
 c=mix(c,mix(vC,tint,.33)*(.39+.35*beat),clamp(vGlow,0.,1.));
 float alpha=fade*vA;
 gl_FragColor=vec4(c*alpha,.32*alpha);
}`;
const shardV=`attribute vec4 beast;varying vec3 vN,vE;varying float vY,vA,vHue;void main(){vY=position.y;vA=beast.y;vHue=beast.z;vec4 m=modelViewMatrix*instanceMatrix*vec4(position,1.);vN=normalize(normalMatrix*mat3(instanceMatrix)*normal);vE=normalize(-m.xyz);gl_Position=projectionMatrix*m;}`;
const shardF=`varying vec3 vN,vE;varying float vY,vA,vHue;uniform float uTime;
void main(){vec3 n=normalize(vN);float f=abs(dot(n,vE)),rim=pow(1.-f,2.),spec=pow(max(0.,dot(reflect(-vE,n),normalize(vec3(.3,.8,.5)))),12.);vec3 a=mix(vec3(.16,.62,1.),vec3(.78,.3,1.),vHue),b=mix(vec3(.75,.95,1.),vec3(1.,.72,.95),vHue);
 vec3 c=mix(a*.6,b,clamp(vY*.42+.18,0.,1.))*(.75+.55*max(0.,n.y*.5+.5))+rim*b*1.1+spec*1.3+a*.25*(.5+.5*sin(uTime*1.1+vHue*20.));gl_FragColor=vec4(c,vA*.95);}`;
const craneV=`attribute vec4 beast;varying vec3 vC;varying float vA;uniform float uTime;
void main(){vec3 p=position;float far=max(0.,abs(p.x)-.08),t=uTime*beast.z+beast.x,glide=smoothstep(-.4,.5,sin(uTime*.35+beast.x*.3));p.y+=far*sin(t)*mix(.18,.6,glide)+far*far*.13*sin(t-1.1)*glide;p.x*=1.-.1*abs(sin(t))*glide;vC=color*(.84+.16*abs(normal.y)*(.8+.2*sin(t)))+.04;vA=beast.y;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);}`;
const craneF='varying vec3 vC;varying float vA;void main(){gl_FragColor=vec4(vC,vA);}';

// Where number `id` of the things above stays at the moment, the same for everybody:
// {n, side, x, y, clear, k: how much of it is there}. now: in seconds.
export function seatOf(id,[x,y,clear],now){
 const long=(7+id%5*2)*60,t=now/long+chance(id+611),n=Math.floor(t),age=(t-n)*long,roll=k=>chance(n*53+id*7+k),way=roll(1),side=way<.38?'back':way<.74?'front':way<.87?'left':'right',end=side==='left'||side==='right';
 return {n,side,x:end?(roll(2)-.5)*76:x*(.65+.4*roll(3))+(roll(2)-.5)*34,y:Math.max(-7,y+(roll(4)-.5)*6),clear:side==='front'?clear+28:end?clear-8:clear,k:soft(clamp(Math.min(age,long-age)/6))}
}
// homes() and anchor() as in nest-river.js.
export function marvels({group,low,cpu,homes,anchor,camera,clock=serverNow}){
 const root=new T.Group();root.visible=false;group.add(root);
 const time={value:0},night={value:0},glow={value:0},glowing=o=>{const m=new T.MeshLambertMaterial({vertexColors:true,...o});if(!cpu)m.onBeforeCompile=s=>{s.uniforms.uGlow=glow;s.uniforms.uDim=night;s.vertexShader='attribute vec3 surf;varying float vLamp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLamp=surf.z;');s.fragmentShader='uniform float uGlow,uDim;varying float vLamp;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(clamp(vLamp,0.,1.)*uGlow+vec3(.13,.16,.3)*uDim);')};return m};
 const add=(o,order=0)=>{o.raycast=()=>{};o.renderOrder=order;o.visible=false;root.add(o);return o};
 const shaded=(vertexShader,fragmentShader,o={})=>new T.ShaderMaterial({transparent:true,fog:false,toneMapped:false,vertexColors:true,vertexShader,fragmentShader,uniforms:{uTime:time,uNight:night},...o});
 const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3(),w=new T.Vector3(),sight=new T.Frustum(),lens=new T.Matrix4(),ball=new T.Sphere(),z=new Map();
 const floats=[],swimmers=[],herd=(shape,material,n)=>{const beast=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);shape.setAttribute('beast',beast);const m=add(new T.InstancedMesh(shape,material,n),0);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.beast=beast;return m};
 let door=null,ring=null,jellies=null,shards=null,cranes=null,balloons=[],way=null,at=null,key='',made=false,secs=0,seen=false,seenAt=0,shows=0;
 const paint=glowing();
 function* make(){
  const ray=manta(low||cpu),skin=cpu?new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}):shaded(rayV,rayF,{transparent:false,side:T.DoubleSide});
  for(const where of places.rays.slice(0,cpu?3:low?4:5)){
   const o=add(new T.Mesh(ray,skin));o.userData.size=where[3];swimmers.push(o);floats.push([o,where])
  }
  yield;
  if(cpu){
   const cap=jelly(true),pearl=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   for(const where of places.jellies.slice(0,3)){
    const o=add(new T.Mesh(cap,pearl));o.userData.size=1.55;floats.push([o,where])
   }
  }
  if(!cpu){
   ring=add(new T.Mesh(gate(low),paint));ring.userData.size=1.35;door=new T.Mesh(new T.CircleGeometry(4.75,low?32:56),shaded(plainV,doorF,{vertexColors:false,depthWrite:false,side:T.DoubleSide}));door.raycast=()=>{};ring.add(door);floats.push([ring,places.gate]);yield;
   jellies=herd(jelly(low),shaded(jellyV,jellyF,{depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor}),low?5:9);jellies.renderOrder=2;yield;
   shards=herd(shard(low),shaded(shardV,shardF,{side:T.DoubleSide}),low?7:12);yield;
   cranes=herd(crane(low),shaded(craneV,craneF,{side:T.DoubleSide}),low?5:9);yield
  }
  const shape=balloon(low||cpu),dyes=[0xff8a80,0x7ec8ff,0xffc757,0xa58bf0,0x7ddba3,0xff9fce];
  balloons=places.balloons.slice(0,cpu?2:low?4:6).map((where,i)=>{const m=add(new T.Mesh(shape,glowing({color:dyes[i]})));m.userData.size=1.15+.2*(i%3);return m})
 }
 const making=make();
 // From a seat to the world, into p. Things move over slowly when a deeper home comes
 // into sight. dx, dz: how far they roam around it.
 function sit(id,where,k,dx=0,dz=0){
  const seat=seatOf(id,where,secs),list=homes(),front=list[0].d/2,{side}=seat,out=seat.clear,back=side==='back',X=at+seat.x+dx;
  const edge=back?front-depthAt(list,X,75):side==='front'?front:side==='left'?Math.min(...list.map(h=>h.x-h.w/2)):Math.max(...list.map(h=>h.x+h.w/2));
  const name=id*4096+(seat.n&4095),old=z.get(name),v=old===undefined||k>=1?edge:old+(edge-old)*k;z.set(name,v);
  if(back||side==='front')p.set(X,seat.y,back?v-out:v+out);else p.set((side==='left'?v-out:v+out)+dx,seat.y,front-11+seat.x);
  p.z+=dz;
  return seat
 }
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
   secs=clock()/1000;const T0=secs%36000;if(z.size>240)z.clear();time.value=T0;night.value=dim;glow.value=.25+1.1*dim;
   floats.forEach(([o,where],i)=>{
    const ray=i<swimmers.length,phase=T0*.048+i*2.41;
    const seat=sit(i,where,k,ray?12*Math.sin(phase):0,ray?6*Math.cos(phase):0);
    o.visible=(ray||o===ring||dark>.25)&&seat.k>.01;o.scale.setScalar(Math.max(.01,seat.k)*o.userData.size);
    o.position.copy(p);o.position.y+=(ray?2.2:.7)*Math.sin(T0*.22+i*1.9);
    if(ray)o.rotation.set(.36+.24*Math.sin(phase*3),Math.atan2(Math.sin(phase),2*Math.cos(phase)),.16*Math.sin(T0*.22+i*1.9+1.57),'YXZ');
    else if(o===ring)o.rotation.set(.04*Math.sin(T0*.17),(seat.side==='left'||seat.side==='right'?Math.PI/2:0)-.28+.06*Math.sin(T0*.11),T0*.015%tau)
   });
   balloons.forEach((m,i)=>{m.visible=light>.02;if(!m.visible)return;const seat=sit(40+i,places.balloons[i],k,7*Math.sin(T0*.021+i*2.1));m.visible=seat.k>.01;m.scale.setScalar(Math.max(.01,seat.k)*m.userData.size);m.position.copy(p);m.position.y+=1.6*Math.sin(T0*.13+i*1.7)+30*(1-soft(clamp(light)));m.rotation.set(0,T0*.03+i,.03*Math.sin(T0*.5+i))});
   if(jellies){jellies.visible=dark>.02;if(dark>.02){for(let i=0;i<jellies.count;i++){const seat=sit(60+i,places.jellies[i],k,3.4*Math.sin(T0*.045+i*2.3),2*Math.sin(T0*.06+i));p.y+=1.5*Math.sin(T0*.11+i)+.22*Math.sin(T0*1.7+i*1.7-.9);e.set(.16*Math.sin(T0*.3+i),0,.2*Math.sin(T0*.23+i*2));put(jellies,i,(1.55+.65*((i*7)%4)/3)*Math.max(.01,seat.k),i*1.7,dark*seat.k,((i*5)%9)/8)}jellies.instanceMatrix.needsUpdate=jellies.beast.needsUpdate=true}}
   if(shards){shards.visible=dark>.02;if(dark>.02){for(let i=0;i<shards.count;i++){const seat=sit(80+i,places.crystals[(i*2+1)%24],k);p.y+=.8*Math.sin(T0*.16+i*2.7);e.set(i+T0*.05*(i%2?1:-1),i*2+T0*.07,i*.7);put(shards,i,(.55+.75*((i*11)%7)/6)*Math.max(.01,seat.k),i,dark*seat.k,((i*5)%8)/7)}shards.instanceMatrix.needsUpdate=shards.beast.needsUpdate=true}}
   if(cranes){cranes.visible=light>.02;if(light>.02){
    const list=homes(),lap=(secs*5.2+20)/270,round=Math.floor(lap),now=list.map(h=>[h.x,h.w,h.d].map(v=>v.toFixed(1))).join('|')+at.toFixed(1)+'/'+round;if(now!==key){key=now;way=flyway(list,{front:list[0].d/2,at,turned:round%2===0,kind:'cranes',course:courseOf(round,977)})}
    for(let i=0;i<cranes.count;i++){const row=(i+1)>>1,side=i%2?1:-1,along=(lap-round)*270-125-row*2.1;way.place(along,p,w);way.place(along+.8,s);const X=s.x-p.x,Y=s.y-p.y,Z=s.z-p.z;p.addScaledVector(w,side*row*1.75);p.y+=.35*Math.sin(T0*.7+i)+.3*row;e.set(-Math.atan2(Y,Math.hypot(X,Z))*.6,Math.atan2(X,Z),0,'YXZ');put(cranes,i,1.35,i*.9,light*soft(clamp((125-Math.abs(along))/20)),5.2+.5*(i%3))}e.order='XYZ';
    cranes.instanceMatrix.needsUpdate=cranes.beast.needsUpdate=true}}
  },
  end(){root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})}
 }
}
