import * as T from './three.module.min.js';
import {kit} from './nest-kit.js';
import {pack} from './beast-pack.js';
import {jellies as school,rays} from './nest-drifters.js';
import {dolphins} from './nest-dolphins.js';
import {rift} from './nest-rift.js';
import {serverNow} from './clock.js';
import {chance,courseOf} from './nest-weather.js';
import {depthAt,flyway,foreOf,steady} from './nest-flyway.js';
// Sky swimmers drift well beyond the lots. The clock and origin are shared
// with the river, independent of the viewer's camera.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
// Everything here: x from the home that all measure from, y, how far outside the land.
// From time to time each one fades away and comes back on another side: see seatOf().
// The gate alone never moves. Its last number counts from the front edge of the street.
export const places={
 rays:[[-16,10,32,1.3],[34,4,44,1.2],[-55,3,45,1.35],[7,-3,37,.92],[68,-6,39,1.5]],
 gate:[17,9,92],
 balloons:[[-24,6,30],[17,9,40],[44,8,34],[-54,14,46],[76,12,50],[-86,8,36]],
 jellies:[[-21,6,27],[10,11,33],[-6,12,29],[38,7,37],[-46,10,38],[27,-9,32],[62,12,43],[-70,2,34],[84,5,40]],
 crystals:Array.from({length:24},(_,i)=>[-92+i*8+3*Math.sin(i*5.1),-13+((i*37)%29),27+((i*23)%31)])
};

// ---- Shapes ------------------------------------------------------------------------
// Rays and jellyfish for devices without a graphics chip, see nest-drifters.js for all others.
// Few pixels are left of them far away, so tails and tentacles keep a certain width.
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
  // Lines and spots thinner than a pixel break up into crumbs: one broad light hem.
  k.weave((u,w)=>{const p=wing(.8+u*.2,w);p[1]+=.05;return p},2,8,bell,side<0);
  k.tube([[1,.04,.63*side],[1.68,.12,.77*side],[2.14,.24,1.05*side],[2.44,.4,.96*side]],.22,bell,{steps:8,s:6,end:.04});
  k.ball(1.24,.22,.76*side,.14,.12,.1,0x162459,8);
  k.ball(1.28,.27,.81*side,.058,.055,.049,[glint,'glow'],6)
 }
 k.ball(.12,.035,0,1.6,.41,.97,back,16);
 k.ball(.18,-.09,0,1.52,.36,.94,bell,14);
 k.tube([[-1.3,0,0],[-2.6,.04,0],[-4.4,.34,0],[-6,.68,0]],.17,[bell,'glow'],{steps:8,s:5,end:.07});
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
function jelly(low){
 const k=kit(73,low?.6:1);
 k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.56)*1.08*(1+.053*Math.cos(a*12)*w);return [Math.sin(a)*r+.0001,Math.cos(w*Math.PI*.56)*1.08+.085*Math.cos(a*12)*w**5,Math.cos(a)*r]},24,10,0x9fdcff);
 k.weave((u,w)=>{const a=u*tau,r=Math.sin(w*Math.PI*.5)*.62;return [Math.sin(a)*r+.0001,.05+Math.cos(w*Math.PI*.5)*.5,Math.cos(a)*r]},12,6,[0xffb7f2,'glow']);
 // Scalloped luminous hem with a pearl at each lobe.
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  k.ball(Math.sin(a)*1.06,-.16,Math.cos(a)*1.06,.075,.085,.075,[0xffe5b8,'glow'],6)
 }
 for(let i=0;i<(low?6:10);i++){const a=i*tau/(low?6:10),x=Math.sin(a)*.86,z=Math.cos(a)*.86;k.tube([[x,-.1,z],[x*.92,-1.1,z*.92],[x*.8,-2.3,z*.8],[x*.9,-3.5-.5*(i%3),z*.9]],.1,[0xbfe6ff,'glow'],{steps:low?6:10,s:4,end:.055})}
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
// homes() and anchor() as in nest-river.js. sees(position, radius): what is worth a
// drawing, by default whatever the camera has in its picture.
export function marvels({group,low,cpu,models=false,homes,anchor,camera,clock=serverNow,sees=null}){
 const root=new T.Group();root.visible=false;group.add(root);
 const time={value:0},night={value:0},day={value:0},glow={value:0},glowing=o=>{const m=new T.MeshLambertMaterial({vertexColors:true,...o});if(!cpu)m.onBeforeCompile=s=>{s.uniforms.uGlow=glow;s.uniforms.uDim=night;s.vertexShader='attribute vec3 surf;varying float vLamp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvLamp=surf.z;');s.fragmentShader='uniform float uGlow,uDim;varying float vLamp;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*(clamp(vLamp,0.,1.)*uGlow+vec3(.13,.16,.3)*uDim);')};return m};
 const add=(o,order=0)=>{o.raycast=()=>{};o.renderOrder=order;o.visible=false;root.add(o);return o};
 const shaded=(vertexShader,fragmentShader,o={})=>new T.ShaderMaterial({transparent:true,fog:false,toneMapped:false,vertexColors:true,vertexShader,fragmentShader,uniforms:{uTime:time,uNight:night},...o});
 const M=new T.Matrix4(),q=new T.Quaternion(),e=new T.Euler(),p=new T.Vector3(),s=new T.Vector3(),w=new T.Vector3(),sight=new T.Frustum(),lens=new T.Matrix4(),ball=new T.Sphere(),z=new Map();
 const many=low?5:9,floats=[],swimmers=[],herd=(shape,material,n)=>{const beast=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);shape.setAttribute('beast',beast);const m=add(new T.InstancedMesh(shape,material,n),0);m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.beast=beast;return m};
 const side=new T.Matrix4().makeRotationY(Math.PI/2);const kin={rays:swimmers,jellies:[]};let friend=null,gate=null,stands=places.gate[0],shut=0,aside=0,drift=0,jellies=null,flock=null,bloom=null,shards=null,cranes=null,balloons=[],way=null,at=null,key='',made=false,secs=0,seen=false,seenAt=0,shows=0;
 function* make(){
  if(models){own=pack({low,names:['ray']});own.ready();root.add(own)}else if(!cpu)flock=rays({low,time,day});const ray=cpu&&manta(true),skin=cpu&&new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  for(const where of places.rays.slice(0,cpu?3:low?4:5)){
   const o=add(own?new T.Object3D():cpu?new T.Mesh(ray,skin):flock.one());o.userData.size=where[3];swimmers.push(o);floats.push([o,where])
  }
  yield;
  pod=dolphins({low,cpu,models,camera,time,day,add,within:(at,r)=>within(at,r)});pod.load();yield* pod.make();yield;
  if(cpu){
   const cap=jelly(true),pearl=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
   for(const where of places.jellies.slice(0,3)){
    const o=add(new T.Mesh(cap,pearl));o.userData.size=1.55;floats.push([o,where]);kin.jellies.push(o)
   }
  }
  if(!cpu){
   gate=add(rift({low,time,night}));yield;
   bloom=school({low,time});jellies=bloom.shapes.map((g,i)=>{const o=herd(g,bloom.coats[i],many);o.renderOrder=3-i;return o});yield;
   shards=herd(shard(low),shaded(shardV,shardF,{side:T.DoubleSide}),low?7:12);yield;
   cranes=herd(crane(low),shaded(craneV,craneF,{side:T.DoubleSide}),low?5:9);yield
  }
  const shape=balloon(low||cpu),dyes=[0xff8a80,0x7ec8ff,0xffc757,0xa58bf0,0x7ddba3,0xff9fce];
  balloons=places.balloons.slice(0,cpu?2:low?4:6).map((where,i)=>{const m=add(new T.Mesh(shape,glowing({color:dyes[i]})));m.userData.size=1.15+.2*(i%3);return m})
 }
 let pod=null,own=null;const making=make(),tick=steady(clock);let first=null;
 // From a seat to the world, into p. Things move over slowly when a deeper home comes
 // into sight. dx, dz: how far they roam around it.
 function sit(id,where,k,dx=0,dz=0){
  const seat=seatOf(id,where,secs),list=homes(),front=list[0].d/2,{side}=seat,out=seat.clear,back=side==='back',X=at+seat.x+dx;
  const edge=back?front-depthAt(list,X,75):side==='front'?front+foreOf(list):side==='left'?Math.min(...list.map(h=>h.x-h.w/2)):Math.max(...list.map(h=>h.x+h.w/2));
  const name=id*4096+(seat.n&4095),old=z.get(name),v=old===undefined||k>=1?edge:old+(edge-old)*k;z.set(name,v);
  if(back||side==='front')p.set(X,seat.y,back?v-out:v+out);else p.set((side==='left'?v-out:v+out)+dx,seat.y,front-11+seat.x);
  p.z+=dz+drift;
  return seat
 }
 // Is any of it in the picture? From above most of the animals are outside of it, and cost nothing there.
 const within=sees||((at,r)=>{ball.center.copy(at);ball.radius=r;return sight.intersectsSphere(ball)});
 // Close to the eye they would cover everything: there they make room.
 const near=(at,from,to)=>soft(clamp((camera.position.distanceTo(at)-from)/(to-from)));
 const put=(m,i,size,a,b=0,hue=0)=>{q.setFromEuler(e);m.setMatrixAt(i,M.compose(p,q,s.setScalar(size)));m.beast.setXYZW(i,a,b,hue,0)};
 return {
  root,get gate(){return shows&&gate?.visible?gate.position:null},
  get busy(){
   if(!shows||!made)return false;const now=performance.now();if(now-seenAt<400)return seen;seenAt=now;camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   ball.radius=9;return seen=floats.some(([o])=>{ball.center.copy(o.position);return sight.intersectsSphere(ball)})||!!gate&&(ball.radius=20,ball.center.copy(gate.position),sight.intersectsSphere(ball))
  },
  // The dolphins, for whoever wants to look: see view() in nest-river.js.
  get podId(){return pod?.id},get podBusy(){return shows&&!!pod?.busy},view:(to,from,tall,ship)=>shows?pod?.view(to,from,tall,ship)??null:null,
  // The ray or the jellyfish closest to a ship at `by`, seen from its side. With by.hold
  // it stays the same one until that fades away. Answers as view() does.
  drifter(kind,to,from,by){
   if(!shows||!made)return null;
   const list=kin[kind],there=o=>o?.userData.there>.4,off=o=>Math.hypot(o.position.x-by.x,o.position.z-by.z);
   let o=by.hold&&friend?.kind===kind&&there(friend.o)?friend.o:null;
   if(!o)for(const q of list)if(there(q)&&(!o||off(q)<off(o)))o=q;
   if(!o)return null;if(by.hold)friend={kind,o};
   to.copy(o.position);from.set(by.x-to.x,0,by.z-to.z);if(from.lengthSq()<.01)from.set(0,0,1);from.setLength(20).add(to).y+=3;return 60
  },
  moved(dx,dz=0){pod?.moved();stands-=dx;aside-=dz;drift-=dz;if(at!==null)at-=dx;key='';z.clear()},
  async ready(){while(!made){made=!!making.next().done;await new Promise(done=>setTimeout(done))}},
  // dark and light: how much of the clear night or the clear day there is. mist: 1
  // when nothing far away can be seen.
  update(dt,{dark,light,mist,dim,scale=700}){
   shows=mist<.8;root.visible=shows;if(!shows)return;
   if(!made){made=!!making.next().done;if(!made)return}
   const want=anchor(),k=at===null||Math.abs(want-at)>200?1:1-Math.exp(-dt*.5);at=k===1?want:at+(want-at)*k;
   // Large numbers are coarse on the graphics chip and make waves stutter: it counts from now.
   camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   secs=tick(dt)/1000;const T0=secs%36000;first??=secs;if(z.size>240)z.clear();time.value=secs-first;drift*=Math.exp(-dt*.3);night.value=dim;day.value=1-dim;glow.value=.25+1.1*dim;
   // The gate does not follow the others: neither who is here nor what is built next door
   // moves it. Over a bridge it stays where it was, until it is left far behind.
   if(gate){
    const [x,y,z]=places.gate,off=Math.hypot(stands-x,aside)>50;shut=clamp(shut+(off?dt:-dt)/1.6);if(shut===1&&off){stands=x;aside=0}
    gate.visible=shut<1;gate.scale.setScalar(1-soft(shut));gate.position.set(stands,y,homes()[0].d/2-z+aside);gate.userData.lens(scale)
   }
   own?.clear();
   floats.forEach(([o,where],i)=>{
    const ray=i<swimmers.length,phase=T0*.09+i*2.41;
    const seat=sit(i,where,k,ray?12*Math.sin(phase):0,ray?6*Math.cos(phase):0);
    o.scale.setScalar(Math.max(.01,seat.k)*o.userData.size);
    o.userData.there=ray||dark>.25?seat.k:0;o.position.copy(p);o.position.y+=(ray?2.2:.7)*Math.sin(T0*.22+i*1.9);
    const room=sees?1:near(o.position,5,10);o.scale.multiplyScalar(Math.max(.01,room));o.visible=(ray||dark>.25)&&seat.k>.01&&room>.01&&within(o.position,12*o.scale.x);
    if(ray)o.rotation.set(.36+.24*Math.sin(phase*3),Math.atan2(Math.sin(phase),2*Math.cos(phase)),.16*Math.sin(T0*.22+i*1.9+1.57),'YXZ');
    // The model swims along +z, the old one along +x. It turns into the curve and beats its wings in its own time.
    if(own&&o.visible){o.updateMatrix();own.run('ray',M.copy(o.matrix).multiply(side),{phase:T0*(.20+.02*(i%3))+i*.37,shown:room,who:i*.21%1,day:day.value})}
   });
   own?.show(camera,scale,T0);
   balloons.forEach((m,i)=>{m.visible=light>.02;if(!m.visible)return;const seat=sit(40+i,places.balloons[i],k,7*Math.sin(T0*.021+i*2.1));m.visible=seat.k>.01;m.scale.setScalar(Math.max(.01,seat.k)*m.userData.size);m.position.copy(p);m.position.y+=1.6*Math.sin(T0*.13+i*1.7)+30*(1-soft(clamp(light)));m.rotation.set(0,T0*.03+i,.03*Math.sin(T0*.5+i))});
   if(jellies){
    let n=0;for(const o of kin.jellies)o.userData.there=0;
    if(dark>.02)for(let i=0;i<many;i++){
     const seat=sit(60+i,places.jellies[i],k,3.4*Math.sin(T0*.045+i*2.3),2*Math.sin(T0*.06+i)),big=(1.55+.65*((i*7)%4)/3)*Math.max(.01,seat.k);
     p.y+=1.5*Math.sin(T0*.11+i)+.22*Math.sin(time.value*1.7+i*1.7-.9);const spot=kin.jellies[i]??={position:new T.Vector3(),userData:{}};spot.position.copy(p).y-=1.4*big;spot.userData.there=dark*seat.k;if(!within(p,7*big))continue;
     e.set(.16*Math.sin(T0*.3+i),0,.2*Math.sin(T0*.23+i*2));for(const m of jellies)put(m,n,big,i*1.7,dark*seat.k*near(p,17,25),((i*5)%9)/8);n++
    }
    for(const m of jellies){m.visible=n>0;m.count=n;if(n)m.instanceMatrix.needsUpdate=m.beast.needsUpdate=true}
   }
   pod.update({homes:homes(),from:at,secs,show:soft(clamp((dark+light-.1)/.2)),scale});
   if(shards){shards.visible=dark>.02;if(dark>.02){for(let i=0;i<shards.count;i++){const seat=sit(80+i,places.crystals[(i*2+1)%24],k);p.y+=.8*Math.sin(T0*.16+i*2.7);e.set(i+T0*.05*(i%2?1:-1),i*2+T0*.07,i*.7);put(shards,i,(.55+.75*((i*11)%7)/6)*Math.max(.01,seat.k),i,dark*seat.k,((i*5)%8)/7)}shards.instanceMatrix.needsUpdate=shards.beast.needsUpdate=true}}
   if(cranes){cranes.visible=light>.02;if(light>.02){
    const list=homes(),lap=(secs*5.2+20)/270,round=Math.floor(lap),now=list.map(h=>[h.x,h.w,h.deep??h.d,h.fore||0].map(v=>v.toFixed(1))).join('|')+at.toFixed(1)+'/'+round;if(now!==key){key=now;way=flyway(list,{front:list[0].d/2,at,turned:round%2===0,kind:'cranes',course:courseOf(round,977)})}
    for(let i=0;i<cranes.count;i++){const row=(i+1)>>1,side=i%2?1:-1,along=(lap-round)*270-125-row*2.1;way.place(along,p,w);way.place(along+.8,s);const X=s.x-p.x,Y=s.y-p.y,Z=s.z-p.z;p.addScaledVector(w,side*row*1.75);p.y+=.35*Math.sin(T0*.7+i)+.3*row;e.set(-Math.atan2(Y,Math.hypot(X,Z))*.6,Math.atan2(X,Z),0,'YXZ');put(cranes,i,1.35,i*.9,light*soft(clamp((125-Math.abs(along))/20))*near(p,9,17),5.2+.5*(i%3))}e.order='XYZ';
    cranes.instanceMatrix.needsUpdate=cranes.beast.needsUpdate=true}}
  },
  end(){pod?.end();flock?.end();bloom?.end();root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())m?.dispose();if(o.isInstancedMesh)o.dispose()})}
 }
}
