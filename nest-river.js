import * as T from './three.module.min.js?v=efd8852fa77c';
import {kit} from './nest-kit.js?v=efd8852fa77c';
import {counts,herd,sizes} from './nest-herd.js?v=efd8852fa77c';
import {kinds,pack as sculpted} from './beast-pack.js?v=efd8852fa77c';
import {serverNow} from './clock.js?v=efd8852fa77c';
import {chance,climate,courseOf,trailAt} from './nest-weather.js?v=efd8852fa77c';
import {aside,between,flyway,steady} from './nest-flyway.js?v=efd8852fa77c';
// A river of light runs through the sky around the homes, each time on another side, and a herd gallops along on
// it: the Milky Way with animals of stars at night, a band of rainbow cloud with
// animals of pearl by day. Like the dragon it follows the street and the clock, so
// everybody sees the same animals in the same place.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
const reach=132,wide=5.1,pace=7.2,lean=.62,near2=46**2,far2=53**2;
const noise=`float hash(vec3 p){p=fract(p*vec3(.1031,.1130,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1.,0.,0.)),f.x),mix(hash(i+vec3(0.,1.,0.)),hash(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hash(i+vec3(0.,0.,1.)),hash(i+vec3(1.,0.,1.)),f.x),mix(hash(i+vec3(0.,1.,1.)),hash(i+vec3(1.)),f.x),f.y),f.z);}`;
// ---- The river -------------------------------------------------------------------
// The gas of it is a picture that repeats without a seam, drawn once: a phone reads it
// far faster than it could reckon the noise for every point.
function gas(){
 const n=256,out=new Uint8Array(n*n*4),grid=new Float32Array(64*64);let roll=77;for(let i=0;i<grid.length;i++){roll=roll*16807%2147483647;grid[i]=roll/2147483647}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  let v=0;for(let o=0,k=.5,f=8;o<4;o++,k*=.5,f*=2){const X=x/n*f,Y=y/n*f,i=X|0,j=Y|0,a=soft(X-i),b=soft(Y-j),g=(p,q)=>grid[(q%f%64)*64+(p%f+o*17)%64];v+=k*((g(i,j)*(1-a)+g(i+1,j)*a)*(1-b)+(g(i,j+1)*(1-a)+g(i+1,j+1)*a)*b)}
  const at=(y*n+x)*4;out[at]=out[at+1]=out[at+2]=v*255;out[at+3]=255
 }
 const t=new T.DataTexture(out,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t
}
const bandV='attribute vec2 run;varying vec2 vRun;varying float vFar;void main(){vRun=run;vec4 m=modelViewMatrix*vec4(position,1.);vFar=-m.z;gl_Position=projectionMatrix*m;}';
const bandF=`varying vec2 vRun;varying float vFar;uniform float uTime,uDay,uShow;${noise}
uniform sampler2D uGas;float cloud(vec2 p,float t){return texture2D(uGas,p*.125+vec2(t*.05,t*.11)).r;}
void main(){float s=vRun.x,v=vRun.y,ends=1.-smoothstep(.72,1.,abs(s)/${reach}.);vec2 q=vec2((s-uTime*2.6)*.16,v*1.5);
 // Three fine strands travel through a veil of opal. Premultiplied so that
 // the highlights can shine at night without washing out the daytime sky.
 float wave=sin(.105*s-uTime*.64),bend=cloud(q*.8,uTime*.03)-.47;
 float u=v+bend*.46+.08*wave,gas=cloud(q+vec2(bend*1.7,bend*2.),uTime*.05);
 float body=exp(-u*u*3.)*(1.-smoothstep(.64,1.,abs(v))),core=exp(-u*u*34.);
 float silk=0.,widthK=mix(1150.,490.,smoothstep(50.,120.,vFar));
 for(int i=0;i<3;i++){
  float a=float(i)-1.,d=u-.34*a-.065*sin(.24*s-uTime*.85+3.*a);
  silk+=exp(-d*d*widthK)*(.72+.28*cos(.38*s-uTime*1.5+a));
 }
 float h=clamp(.5+u*.72+.08*wave,0.,1.);
 vec3 fire=mix(vec3(.43,.16,.84),vec3(.04,.78,1.),h);
 vec3 night=fire*(.38+.9*gas)+vec3(.96,.35,.7)*pow(gas,3.)+vec3(.56,.78,1.)*(.23*core+.62*silk);
 vec3 pearl=mix(vec3(.46,.68,1.),vec3(.36,.95,.94),smoothstep(.05,.44,h));
 pearl=mix(pearl,vec3(1.,.87,.55),smoothstep(.4,.62,h));
 pearl=mix(pearl,vec3(.99,.56,.83),smoothstep(.62,.93,h));
 pearl=mix(pearl,vec3(1.),clamp(.12+gas*.35+silk*.56+.22*core,0.,1.));
 float sparkle=0.;
 for(int i=0;i<2;i++){
  float k=1.+float(i)*.77;vec2 g=vec2(s-uTime*(2.8+k),v*10.)*k;
  vec2 id=floor(g);float r=hash(vec3(id,k));vec2 o=fract(g)-.5-(vec2(hash(vec3(id,9.)),hash(vec3(id,4.)))-.5)*.6;
  float l=length(o);sparkle+=step(.79,r)*(1.-smoothstep(.0,.15,l))*(.62+.38*sin(uTime*(1.+3.*fract(r*57.))+r*80.));
 }
 float show=ends*body*uShow;
 gl_FragColor=show*(mix(vec4(night,.60),vec4(pearl*.87,.87),uDay)+vec4(vec3(1.,.96,.83)*sparkle,0.));}`;
const dustV=`attribute vec4 grain;varying float vA,vPick;uniform float uPx;void main(){vec4 m=viewMatrix*vec4(position,1.);vA=grain.x;vPick=grain.z;gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:clamp(grain.y*uPx/-m.z,1.5,uPx*.03);}`;
const dustF=`uniform float uDay;varying float vA,vPick;void main(){vec2 q=gl_PointCoord-.5;float l=length(q),k=pow(max(0.,1.-l*2.),2.4)+max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),2.)*step(.5,vPick);k*=vA;if(k<.01)discard;vec3 c=mix(mix(vec3(.45,.75,1.),vec3(1.,.7,.95),vPick),mix(vec3(1.,.9,.5),vec3(1.),vPick),uDay);gl_FragColor=vec4(c*min(1.,k),min(1.,k)*uDay*.8);}`;

// Software mode cannot draw instanced geometry or shaders. Share one small model per
// species and one swinging leg, used four times. Each species keeps its own
// colour and the one thing it is known by, large enough for a small screen: branched
// antlers, a single horn, three tails, a mane. y: the length of the legs, z: half the
// body, head: [forward, up, long, wide], tone: body, light parts, the thing itself.
const simple=[
 {y:1.42,z:.8,head:[1.45,2.42,.36,.15],tone:[0x3f86ff,0xd8f0ff,0xfff3c4],extra(k,h,f){
  for(const x of [-1,1]){const p=[[.08*x,h+.12,f-.14],[.3*x,h+.62,f-.34],[.52*x,h+1.12,f-.26],[.5*x,h+1.5,f-.02]];k.tube(p,.075,0xfff3c4,{steps:5,s:4,end:.03});
   for(const [i,dx,dy,dz] of [[1,.02,.42,.4],[2,.34,.3,-.16],[2,-.16,.4,.26]])k.rod(...p[i],p[i][0]+dx*x,p[i][1]+dy,p[i][2]+dz,.055,0xfff3c4,{top:.02,s:4})}
  k.rod(0,1.6,-1,0,1.86,-1.34,.13,0xffffff,{top:.03,s:5})}},
 {y:1.4,z:.8,head:[1.5,2.34,.46,.17],tone:[0xa653f2,0xffd9f7,0xffd45e],extra(k,h,f){
  k.rod(0,h+.1,f+.08,0,h+1.02,f+.62,.085,0xffd45e,{top:.01,s:5});
  // The mane runs down the neck, the tail is long and full.
  for(let i=0;i<5;i++)k.ball(0,h+.12-i*.2,f-.3-i*.13,.1,.2,.17,i%2?0xff9de4:0xffd9f7,5);
  k.tube([[0,1.55,-1],[0,1.62,-1.45],[0,1.2,-1.95],[0,.95,-2.35]],.2,0xff9de4,{steps:6,s:5,end:.04});
  for(const x of [-1,1])k.rod(.1*x,h+.08,f-.14,.17*x,h+.36,f-.2,.06,0xffd9f7,{top:.01,s:4})}},
 {y:.84,z:.62,head:[1.12,1.26,.38,.2],tone:[0x12b796,0xeafff4,0xeafff4],extra(k,h,f){
  for(const x of [-1,0,1]){k.tube([[0,.94,-.7],[.3*x,1.2,-1.15],[.62*x,1.62-.16*Math.abs(x),-1.6]],.17,0x25d9b0,{steps:5,s:5,end:.24});k.ball(.7*x,1.8-.18*Math.abs(x),-1.76,.21,.25,.25,0xffffff,6)}
  for(const x of [-1,1])k.rod(.13*x,h+.06,f-.16,.23*x,h+.48,f-.24,.12,0x25d9b0,{top:.01,s:4})}},
 {y:1.05,z:.74,head:[1.24,1.48,.34,.24],tone:[0xff8b2c,0xffe9b0,0xd9431f],extra(k,h,f){
  for(let i=0;i<9;i++){const a=i/9*tau;k.ball(Math.sin(a)*.38,h+.02+Math.cos(a)*.4,f-.3,.22,.22,.24,i%2?0xd9431f:0xf5602a,5)}
  k.ball(0,h-.42,f-.42,.3,.36,.3,0xd9431f,6);
  k.tube([[0,1.12,-.9],[0,1,-1.35],[0,1.3,-1.8]],.07,0xff8b2c,{steps:4,s:4,end:.05});k.ball(0,1.4,-1.9,.17,.2,.17,0xd9431f,5)}}
];
export function simpleAnimal(q){
 const k=kit(5,.7),leg=kit(6,.7),{y,z}=q,[body,pale]=q.tone,[f,h,r,w]=q.head;
 k.ball(0,y,0,.35,.38,z*1.3,body,8);k.ball(0,y-.12,.05,.27,.3,z*1.1,pale,7);
 k.rod(0,y,z*.7,0,h,f-.15,.25,body,{top:.15,s:6});
 k.ball(0,h,f,w,w,r,body,7);k.ball(0,h-.05,f+r*.62,w*.72,w*.66,r*.55,pale,6);
 for(const x of [-1,1])k.ball(w*.82*x,h+.05,f+r*.2,.055,.07,.06,0x1c1440,5);
 // Pale socks and dark hooves stay apart from the band of light they run on.
 leg.ball(0,0,0,.17,.24,.2,body,6);leg.rod(0,0,0,0,-y*.55,0,.15,body,{top:.09,s:5});leg.rod(0,-y*.55,0,0,-y*.9,0,.09,pale,{top:.075,s:5});leg.rod(0,-y*.9,0,0,-y,0,.09,0x2a1c5e,{top:.1,s:5});
 q.extra(k,h,f);
 return [k.finish(false).solid,leg.finish(false).solid]
}
// homes(): the land in sight, the home in the middle first. anchor(): where the home
// stands that everybody measures from.
export function river({group,low,cpu=false,models=false,homes,anchor,camera,clock=serverNow}){
 const time={value:0},day={value:0},show={value:0},blend={transparent:true,depthWrite:false,fog:false,toneMapped:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
 const N=low?72:128,g=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(N*6),3).setUsage(T.DynamicDrawUsage),run=new Float32Array(N*4),idx=[];
 for(let i=0;i<N;i++){const s=(i/(N-1)*2-1)*reach;run.set([s,-1,s,1],i*4);if(i)idx.push(i*2-2,i*2,i*2-1,i*2-1,i*2,i*2+1)}
 g.setAttribute('position',pos);g.setAttribute('run',new T.BufferAttribute(run,2));g.setIndex(idx);
 const mist=cpu?null:gas();
 const band=new T.Mesh(g,cpu?new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexColors:true}):new T.ShaderMaterial({...blend,side:T.DoubleSide,vertexShader:bandV,fragmentShader:bandF,uniforms:{uTime:time,uDay:day,uShow:show,uGas:{value:mist}}}));
 if(cpu){
  const colors=[];
  for(let i=0;i<N;i++)for(const c of [0x75dfff,0xe3acff])colors.push(...new T.Color(c).toArray());
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 }
 const root=new T.Group();root.visible=false;group.add(root);const add=(o,order)=>{o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;root.add(o);return o};add(band,-1);
 // How many of each kind there are.
 const herds=low?3:4,long=reach*2,stock=[],many=n=>(low?Math.ceil(n/2):n)*herds;let strewn=null;
 let seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
 function* make(){
  if(pack)yield* pack.make();
  for(const [kind,size] of sizes.entries()){
   const n=many(counts[kind]),runner=()=>({kind,size:size*(1.13+.26*rnd()),phase:rnd()*tau,beat:7.6/Math.sqrt(size)*(.94+.12*rnd())});
   if(cpu){
    const q=simple[kind],[body,leg]=simpleAnimal(q);
    for(let i=0;i<n;i++){
     const mat=new T.MeshLambertMaterial({vertexColors:true,transparent:true});
     const mesh=add(new T.Mesh(body,mat),0);
     // Each leg swings from its own hip, so that none comes off the body.
     for(const [x,z] of [[-1,1],[1,-1],[1,1],[-1,-1]]){const o=new T.Mesh(leg,mat);o.position.set(.17*x,q.y,q.z*.86*z);o.raycast=()=>{};mesh.add(o)}
     mesh.visible=false;
     stock.push({mesh,...runner()})
    }
    yield;continue
   }
   for(let i=0;i<n;i++)stock.push(runner())
  }
 }
 // Sculpted ones, if the files and the chip allow: see beast-pack.js.
 const own=models?sculpted({low,names:kinds}):null;if(own)root.add(own);
 const pack=cpu||own?null:herd({low,time,day,add,count:many}),making=make();let made=false;
 // Every picture is counted anew.
 const clear=()=>{own?.clear();if(pack)for(const k of pack.kinds)for(const m of k.all)m.count=0};
 const enter=(m,i,a,alpha)=>{m.setMatrixAt(m.count,mat);m.beast.setXYZW(m.count++,a.phase,a.beat,alpha,(i*.37)%1)};
 // Every pass strews them anew along the whole river: alone, in pairs or a few
 // together, in five lanes. Whoever shares a lane runs equally fast.
 function strew(n){
  const list=stock.map((a,i)=>[chance(n*61+i),a]).sort((a,b)=>a[0]-b[0]).map(q=>q[1]),step=long/list.length;
  list.forEach((a,i)=>{const lane=(i*2+n%5+5)%5;a.back=(i+.9*chance(n*67+i)+(i%3?0:.55))*step;a.off=(lane-2)*1.55+(chance(n*71+i)-.5)*.5;a.lane=.88+.06*((lane*3+n%5+5)%5);a.high=.9*chance(n*73+i)});strewn=n
 }
 const M=low?90:260,dg=new T.BufferGeometry(),dp=new T.BufferAttribute(new Float32Array(M*3),3).setUsage(T.DynamicDrawUsage),dgr=new T.BufferAttribute(new Float32Array(M*4),4).setUsage(T.DynamicDrawUsage);dg.setAttribute('position',dp);dg.setAttribute('grain',dgr);
 const px={value:600};if(!cpu)add(new T.Points(dg,new T.ShaderMaterial({...blend,vertexShader:dustV,fragmentShader:dustF,uniforms:{uPx:px,uDay:day}})),1);
 const dice=Float32Array.from({length:M*4},rnd);
 // ---- Where it runs ---------------------------------------------------------------
 const p=new T.Vector3(),w=new T.Vector3(),q=new T.Vector3(),up=new T.Vector3(0,1,0),across=new T.Vector3(),z=new T.Vector3(),x=new T.Vector3(),mat=new T.Matrix4(),ball=new T.Sphere(),sight=new T.Frustum(),lens=new T.Matrix4();
 let way=null,pass=null,at=null,key='',seenAt=0,laid=null,edge=0;const tick=steady(clock);
 const lift=s=>-2.2+1.28*Math.sin(s*.066+pass.phase)+.55*Math.sin(s*.135-pass.phase);
 function point(s,p,w){
  way.place(s,p,w);p.y+=lift(s);return p
 }
 // look: the homes in sight. When they change, the river moves over in a few seconds.
 function lay(look,dt){
  const next=flyway(homes(),{front:homes()[0].d/2,at,kind:'river',turned:pass.turned,course:courseOf(pass.n)}),name=pass.n+'/'+look,front=homes()[0].d/2;
  if(way)way.dz+=front-edge;edge=front;
  if(!way||laid?.split('/')[0]!==''+pass.n)way=next;else if(laid!==name)way=(way.deep||0)<3?between(way,next):next;else if(way.to)way.to=next;else way=next;
  if(way.to&&(way.k+=dt/2.5)>=1)way=next;laid=name;
  for(let i=0;i<N;i++){const s=run[i*4];point(s,p,w);across.copy(w).multiplyScalar(Math.cos(lean)).addScaledVector(up,Math.sin(lean));for(const [j,e] of [[0,-1],[1,1]])pos.setXYZ(i*2+j,p.x+across.x*e*wide,p.y+across.y*e*wide,p.z+across.z*e*wide)}
  pos.needsUpdate=true;if(cpu){g.computeVertexNormals();g.computeBoundingSphere()}
 }
 const spot=(a,t)=>((t*pace*a.lane-a.back)%long+long)%long-reach;
 return {
  root,
  // Does it move in the picture? Looked up now and then only.
  get busy(){
   if(show.value<.02||!way)return false;const now=performance.now();if(now-seenAt>400){seenAt=now;camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));root.userData.seen=[-96,-64,-32,0,32,64,96].some(s=>{point(s,ball.center);ball.radius=20;return sight.intersectsSphere(ball)})}
   return root.userData.seen
  },
  get now(){return pass},
  moved(dx,dz=0){if(at!==null)at-=dx;if(way){way.dx-=dx;way.dz-=dz}key=''},
  // While it can be seen well: what to look at, from where, and the seconds left. The
  // camera flies along between the homes and the river, ahead of those that come and
  // slower than they run, so that one after another passes close by.
  view(to,from,tall){
   if(!way||!made||!pass||show.value<.3)return null;
   const s=(pass.age-climate.trail/2)*1.7;aside({place:point},s+(tall?13:9),from,w).addScaledVector(w,tall?-11:-12);point(s-(tall?5:3),to);to.y+=1.2;from.y=Math.max(from.y,to.y)+(tall?4:3.2);return climate.trail-pass.age
  },
  // Shape everything while a loading screen is up.
  // The page may draw between two steps.
  async ready(){own?.ready();while(!made){made=!!making.next().done;await new Promise(done=>setTimeout(done))}},
  // amount: how much of it can be seen, light: 0 at night, 1 by day.
  update(t,dt,{amount,light,scale}){
   const event=trailAt(tick(dt));
   if(pass?.n!==event?.n)key='';
   pass=event;amount*=event?.alpha||0;
   show.value=amount;day.value=light;root.visible=amount>.02;if(!root.visible)return;
   if(!made)made=!!making.next().done;
   const want=anchor();at=at===null||Math.abs(want-at)>200?want:Math.abs(want-at)<.05?want:at+(want-at)*(1-Math.exp(-dt*.5));
   const look=homes().map(h=>[h.x,h.w,h.deep??h.d,h.fore||0].map(v=>v.toFixed(1))).join('|'),now=look+at.toFixed(2);if(now!==key||way.to){key=now;lay(look,dt)}
   const T0=pass.age+pass.phase*8;time.value=T0;px.value=scale;
   if(!made)return;
   if(strewn!==pass.n)strew(pass.n);
   camera.updateMatrixWorld();sight.setFromProjectionMatrix(lens.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));clear();
   if(cpu)band.material.opacity=.44*amount;
   // Keep four out of five, rotating the gap through the species every pass.
   for(const [index,a] of stock.entries()){
    if(cpu)a.mesh.visible=false;
    if((index+pass.n)%5===0){a.s=null;continue}
    const s=a.s=spot(a,T0);point(s,p,w);ball.center.copy(p);ball.radius=9;if(!sight.intersectsSphere(ball))continue;point(s+.6,q);z.copy(q).sub(p).normalize();across.copy(w).multiplyScalar(Math.cos(lean*.7)).addScaledVector(up,Math.sin(lean*.7));
    p.addScaledVector(across,a.off);p.y+=.25+a.high;x.crossVectors(up,z).normalize();q.crossVectors(z,x);mat.makeBasis(x,q,z);
    const alpha=amount*soft(clamp((reach-Math.abs(s))/26));
    if(cpu){
     const o=a.mesh,t=T0*a.beat+a.phase;
     o.visible=true;o.material.opacity=alpha;o.position.copy(p);o.position.y+=.16*Math.sin(t);
     o.scale.setScalar(a.size);o.quaternion.setFromRotationMatrix(mat);
     for(const [i,leg] of o.children.entries())leg.rotation.x=(i<2?.67:-.67)*Math.sin(t+(i%2?.5:0));
    }else if(own)own.run(kinds[a.kind],mat.scale(w.setScalar(a.size)).setPosition(p),{phase:(T0*a.beat+a.phase)/tau,shown:alpha,who:(index*.37)%1,day:light});
    else{
     const k=pack.kinds[a.kind],near=a.near=p.distanceToSquared(camera.position)<(a.near?far2:near2);mat.scale(w.setScalar(a.size)).setPosition(p);
     enter(alpha>.995?near?k.near:k.far:near?k.dimNear:k.dimFar,index,a,alpha);enter(near?k.aura:k.farAura,index,a,alpha);enter(near?k.hair:k.farHair,index,a,alpha)
    }
   }
   if(cpu)return;
   own?.show(camera,scale,T0);
   if(pack)for(const k of pack.kinds)for(const m of k.all){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.beast.needsUpdate=true}
   // Sparks rise from the hooves. Each is a function of the clock and keeps no state.
   for(let i=0;i<M;i++){
    const a=stock[i%stock.length];if(a.s===null){dgr.setX(i,0);continue}
    const life=1.5+dice[i*4],age=(T0/life+dice[i*4+1])%1,s=a.s-age*life*pace*.8;if(s<-reach){dgr.setX(i,0);continue}
    point(s,p,w);p.addScaledVector(w,a.off*.8+(dice[i*4+2]-.5)*1.3).y+=.2+a.off*.45+age*(.4+1.5*dice[i*4+3]);dp.setXYZ(i,p.x,p.y,p.z);dgr.setXYZW(i,amount*Math.min(1,age*9)*(1-age),.32+.5*dice[i*4+3],dice[i*4+2],0)
   }
   dp.needsUpdate=dgr.needsUpdate=true
  },
  end(){mist?.dispose();pack?.end();own?.end();root.removeFromParent();root.traverse(o=>{o.geometry?.dispose();for(const m of [o.material].flat())m?.dispose();o.dispose?.()})}
 }
}
