import * as T from './three.module.min.js';
import {kit} from './nest-kit.js';
import {bone,flesh} from './nest-flesh.js';
import {auraF,gasBox,gasDone,gasF,ghostly,glowing,ribbonF,ribbons,spread,tones,twice} from './nest-nebula.js';
import {chance,courseOf} from './nest-weather.js';
import {aside,flyway} from './nest-flyway.js';
import {pack} from './native-beasts.js';
// Pink dolphins of the galaxy. They pass the homes in long leaps, one after another, and
// now and then one of them rolls in the air. Where they are follows from the clock that
// everybody shares. Nose to +z, about four units long.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
export const lap=270,pace=7.6;
// Only one pass in nine comes with an invitation. Without a graphics chip only that one is drawn.
const every=9,hop=19,rise=2.3,end=125;
const B=(a,b,r,s,o)=>bone(0,a,b,r,s,{k:.2,...o});
const bones=()=>[
 B([0,.07,1.02],[0,.05,.35],.50,.555),B([0,.05,.35],[0,.05,-.25],.555,.51,{k:.04}),B([0,.05,-.25],[0,.06,-1.0],.51,.31,{k:.04}),B([0,.06,-1.0],[0,.10,-1.82],.31,.095,{k:.05}),
 B([0,.12,1.14],[0,.12,1.14],.455,.455,{k:.10}),B([0,-.10,1.44],[0,-.095,1.78],.17,.13,{k:.14,f:1.35}),B([0,.42,.02],[0,.70,-.30],.17,.05,{k:.24,f:.5})
];
const eye=[.418,.09,1.12,.178];
function shape(low,far){
 const c=low?1.35:1,{pos,nor,ao,idx}=flesh(bones(),far?[.09*c,.09*c,.11*c]:[.054*c,.054*c,.066*c]),skin=[];for(const v of ao)skin.push(v,0);
 const add=(kind,draw)=>{const k=kit(47,low?.6:1);draw(k);const g=k.finish(false).solid,o=skin.length/2,n=g.attributes.position.count;for(const v of g.attributes.position.array)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v);for(const i of g.index.array)idx.push(i+o);for(let i=0;i<n;i++)skin.push(1,kind);g.dispose()};
 if(!far){
  // Fins are thin curved sheets: a swept back fin, two sickles at the side and flukes with a notch.
  add(.3,k=>{
   const m=low?.7:1,nu=Math.round(12*m),nw=Math.round(20*m),sheet=(f,thick,x,out=[1,0])=>{for(const s of [1,-1])k.weave((u,w)=>{const p=f(u,w),t=s*thick*Math.sin(Math.PI*u**.7)*(1-w**3)**.5;p[0]+=t*out[1];p[1]+=t*out[0];return p},nu,nw,0xffffff,s*x>0)};
   sheet((u,w)=>[0,.44+.56*w,.24-.86*w**1.3-u*(.74*(1-w)**.72*(1+.25*w)+.015)],.075,-1,[0,1]);
   for(const x of [-1,1]){
    sheet((u,w)=>[x*(.34+.74*w-.10*w*w),-.22-.20*w-.24*w*w,.66-.12*w-.70*w*w-u*(.42*(1-w*w)**.75*(1+.12*w)+.012)],.06,x);
    sheet((u,w)=>[x*.90*w,.095+.02*w+.10*w*w,-1.60-.56*w**1.7-u*((.26+.52*w**.7*(1-w))*(1-w**4)**.7+.015)],.055,x)
   }
  });
  add(2,k=>{for(const x of [-1,1])k.at(x*eye[0],eye[1],eye[2],{ry:x*-.16},()=>k.ball(0,0,0,.10,eye[3],eye[3],0xffffff,22))})
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('skin',new T.Float32BufferAttribute(skin,2));g.setIndex(idx);return g
}
function veils(low){
 const list=[],n=low?5:9;
 for(const x of [-1,1])for(let i=0;i<n;i++){const u=i/(n-1),X=.1+.66*u,l=1.7+.5*Math.sin(i*2.1);list.push({p:[[x*X,.1,-1.95-.3*u],[x*(X+.05),.12,-2.2-.3*u-.25*l],[x*(X+.06),.12+.08*Math.sin(i),-2.25-.3*u-.65*l],[x*X,.12+.16*Math.sin(i*1.7),-2.3-.3*u-l]],w:.12,hue:u,sway:1.4})}
 for(let i=0;i<4;i++)list.push({p:[[0,.9-.12*i,-.5-.06*i],[.02*(i-1.5),.95-.12*i,-.9],[.05*(i-1.5),.9-.12*i,-1.4],[.08*(i-1.5),.86-.1*i,-2-.1*i]],w:.09,hue:i/3,sway:1});
 return ribbons(list,low?7:12)
}
// The body beats up and down, more and more towards the flukes.
const swim=`uniform float uTime;
float wave(float z,float t){float f=clamp((.7-z)/2.6,0.,1.);return sin(t-f*2.3)*.42*f*f+.05*sin(t+1.2)*(1.-f);}
void swim(inout vec3 p,inout vec3 n,vec4 beast){float t=uTime*beast.y+beast.x,r=max(0.,abs(p.x)-.42)*step(-1.2,p.z),d=(wave(p.z+.05,t)-wave(p.z-.05,t))*10.;p.y+=wave(p.z,t)+r*.34*sin(t*.5+.6);n=normalize(vec3(n.x,n.y,n.z-d*n.y));}`;
const bodyV=`attribute vec2 skin;attribute vec4 beast;varying vec3 vRest,vRestN,vNor,vEye,vLook;varying vec4 vSkin;varying float vHue;
#ifdef AURA
varying float vA;
#endif
${swim}
void main(){vec3 p=position,n=normal;mat3 turn=mat3(instanceMatrix);
#ifdef AURA
 p+=n*AURA*(.8+.2*sin(uTime*1.3+p.z*2.));vA=beast.z;
#endif
 swim(p,n,beast);vec4 w=instanceMatrix*vec4(p,1.),m=modelViewMatrix*w;vRest=position;vRestN=normal;vSkin=vec4(skin,beast.z,beast.x);vHue=beast.w;vNor=normalize(normalMatrix*turn*n);vEye=normalize(-m.xyz);
 vec3 eye=(inverse(modelViewMatrix)*vec4(0.,0.,0.,1.)).xyz;vLook=normalize((w.xyz-eye)*turn);gl_Position=projectionMatrix*m;}`;
// Mother-of-pearl pink: a rose back that runs into a pale belly along a soft wave, a little of
// the galaxy inside the back, and stars that twinkle there. All colours are chosen for the eye,
// so none of them burns out at night or turns grey by day.
const bodyF=`varying vec3 vRest,vRestN,vNor,vEye,vLook;varying vec4 vSkin;varying float vHue;uniform float uTime,uDay;uniform vec3 uEye;
${gasF}
float dot3(vec3 p){p=fract(p*.3183+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float twinkle(vec3 p,float often,float size,float px){vec3 id=floor(p),f=fract(p)-.5;float s=dot3(id);if(s<often)return 0.;vec3 o=(vec3(dot3(id+3.1),dot3(id+5.7),dot3(id+7.9))-.5)*.5;float wide=max(size,px*1.4),l=length(f-o);
 return (1.-smoothstep(wide*.15,wide,l))*(size/wide)*(1.-smoothstep(.5,1.2,px))*(.55+.45*sin(uTime*(1.2+3.*fract(s*37.))+s*90.));}
void main(){
 vec3 n=normalize(vNor),e=normalize(vEye);if(dot(n,e)<0.&&!gl_FrontFacing)n=-n;
 float face=clamp(dot(n,e),0.,1.),edge=1.-face,lit=.5+.5*n.y,ao=vSkin.x,night=1.-uDay,fin=step(.1,vSkin.y);
 vec3 sun=normalize(e+normalize(vec3(.35,.8,.48))),c;float gloss=pow(max(0.,dot(n,sun)),60.),sheen=pow(max(0.,dot(n,sun)),7.);
 if(vSkin.y>1.5){
  // Large round eyes, dark violet with a rosy glow below and three lights in them. Now and then they close.
  vec2 o=(vRest.zy-uEye.xy)/uEye.z;float r=length(o),beat=fract(uTime*.19+vSkin.w*.618),lid=smoothstep(.955,.97,beat)*(1.-smoothstep(.985,1.,beat));
  c=mix(vec3(.09,.04,.17),vec3(.93,.36,.72),smoothstep(.25,-.85,o.y)*(1.-smoothstep(.62,.92,r))*.85);c=mix(c,vec3(.17,.05,.20),smoothstep(.70,.90,r));
  c=mix(c,vec3(.05,.02,.10),(1.-smoothstep(.30,.42,length(o-vec2(.02,.02))))*.8);
  c=mix(c,vec3(1.),max(1.-smoothstep(.23,.29,length(o-vec2(.24,.34))),max((1.-smoothstep(.10,.14,length(o-vec2(-.28,-.30))))*.95,(1.-smoothstep(.05,.09,length(o-vec2(.40,-.16))))*.8)));
  c=mix(c,vec3(1.,.62,.79)-.55*(1.-smoothstep(.05,.13,abs(o.y+.25-.35*o.x*o.x)))*(1.-smoothstep(.7,.85,abs(o.x))),lid);
 }else{
  float y=vRest.y,z=vRest.z,px=length(fwidth(vRest)),tip=fin*max(smoothstep(.45,1.05,abs(vRest.x)),smoothstep(.62,1.,y));
  vec4 a=gas(vRest*.30+vLook*.08+vec3(vSkin.w*.3,uTime*.004,0.)),b=gas(vRest*.75+a.xyz*.35);
  // Where the back ends: low at the cheek, high behind the flipper, low again at the tail.
  float line=y+.13*sin(z*2.1+.5)+.05+.05*(a.r-.5),back=max(smoothstep(-.10,.10,line),fin*.9),high=smoothstep(.02,.52,y+.10*(b.r-.5));
  vec3 rose=mix(vec3(1.,.62,.80),vec3(.97,.36,.66),max(high,fin*.55)),cloud=mix(vec3(.80,.48,.98),vec3(1.,.72,.62),smoothstep(.35,.7,b.g));
  rose=mix(rose,cloud,smoothstep(.40,.78,a.r*.6+b.r*.4)*(.42+.20*night)*(1.-.5*tip));rose=mix(rose,vec3(.82,.60,1.),tip*.60);
  c=mix(vec3(1.,.925,.955),rose,back);
  // A thin bright seam between the two, as on a shell.
  c+=vec3(.16,.13,.10)*exp(-line*line*420.)*(1.-fin)*smoothstep(-1.7,-1.2,z)*(1.-smoothstep(.9,1.2,z));
  c*=mix(vec3(.74,.62,.80),vec3(1.),smoothstep(.05,.85,lit))*(.70+.30*ao);
  // Pearl along the edge, a soft shine on top.
  vec3 pearl=.5+.5*cos(6.283*(edge*.9+z*.12+vec3(0.,.33,.62)));c+=pow(edge,2.6)*mix(vec3(1.,.80,.92),pearl,.45)*(.26+.16*night)+(sheen*vec3(1.,.90,.94)*.12+gloss*.5)*(1.-.45*night);
  float shine=(twinkle(vRest*7.+4.,.84,.17,px*7.)+twinkle(vRest*12.,.84,.17,px*12.)*.7)*(1.-smoothstep(.7,1.,z));c+=shine*back*vec3(1.,.95,.86)*(.55+.45*night);
  c*=mix(1.,1.04+.10*back,night);
  // The smile, drawn along the beak and up into the cheek.
  vec2 o=vec2(z,y),m0=vec2(1.93,-.105),m1=vec2(1.36,-.265),m2=vec2(1.12,-.13);float l=9.;vec2 was=m0;for(int i=1;i<9;i++){float u=float(i)/8.;vec2 at=mix(mix(m0,m1,u),mix(m1,m2,u),u),d=at-was,q=o-was;l=min(l,length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.)));was=at;}
  c=mix(c,vec3(.60,.14,.36),(1.-smoothstep(.010,.022+px*.6,l))*.88*(1.-fin));
  vec2 cheek=(o-vec2(.90,-.09))/vec2(.16,.11);c=mix(c,vec3(1.,.36,.56),.62*exp(-dot(cheek,cheek)*1.3)*smoothstep(.3,.65,abs(vRestN.x))*(1.-fin));
 }
 gl_FragColor=vec4(c,vSkin.z);}`;
const veilV=`attribute vec3 way;attribute vec4 hair,strand,beast;varying vec4 vHair;varying vec2 vMore;
${swim}${spread}
vec3 flow(vec3 p){float v=hair.y,t=uTime*2.+hair.w,k=v*(.25+.75*v)*strand.w;p.x+=sin(t-v*4.)*.13*k;p.y+=cos(t*.8-v*3.6)*.12*k;vec3 n=vec3(0.,1.,0.);swim(p,n,beast);return p;}
void main(){mat4 m=modelViewMatrix*instanceMatrix;vec3 a=(m*vec4(flow(position),1.)).xyz,b=(m*vec4(flow(position+way*.03),1.)).xyz;float v=hair.y;vHair=hair;vMore=vec2(strand.z,beast.z);
 gl_Position=projectionMatrix*vec4(spread(a,b,hair.x,max(hair.z*length(instanceMatrix[0].xyz)*(.4+.9*v)*(1.-.55*v*v),-a.z*.0011)),1.);}`;
const sparkV=`attribute vec4 grain;varying float vA,vPick;uniform float uPx;void main(){vec4 m=viewMatrix*vec4(position,1.);vA=grain.x;vPick=grain.z;gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:clamp(grain.y*uPx/-m.z,1.5,uPx*.03);}`;
const sparkF=`uniform float uDay;varying float vA,vPick;void main(){vec2 q=gl_PointCoord-.5;float l=length(q),k=pow(max(0.,1.-l*2.),2.4)+max(1.-smoothstep(0.,.03,abs(q.x)),1.-smoothstep(0.,.03,abs(q.y)))*pow(max(0.,1.-l*2.),2.);k*=vA;if(k<.01)discard;vec3 c=mix(vec3(1.,.55,.82),vec3(1.,.90,.75),vPick);gl_FragColor=vec4(c*min(1.,k),min(1.,k)*uDay*.7);}`;
// A plain one for devices without a graphics chip.
function plain(){
 const k=kit(47,.5),pink=0xff8fc4,pale=0xffe3f1;
 k.ball(0,0,.1,.5,.5,1.35,pink,10);k.ball(0,-.12,.2,.44,.42,1.15,pale,10);k.ball(0,.1,1.05,.42,.42,.45,pink,9);k.ball(0,-.1,1.55,.2,.12,.3,pale,7);k.rod(0,0,-.9,0,.08,-1.8,.3,pink,{top:.1,s:7});k.rod(0,.4,0,0,.95,-.45,.17,pink,{top:.02,s:4});
 for(const x of [-1,1]){k.rod(x*.35,-.25,.5,x*1.05,-.55,.05,.16,pink,{top:.03,s:5});k.rod(0,.08,-1.75,x*.8,.12,-2.2,.14,pink,{top:.03,s:5});k.ball(x*.41,.08,1.2,.06,.14,.14,0x1b1230,8);k.ball(x*.46,.13,1.25,.03,.05,.05,[0xffffff,'glow'],6)}
 return k.finish(false).solid
}
// add(object, order), within(place, radius): is it in the picture. All as in nest-marvels.js.
export function dolphins({low,cpu,native=false,time,day,add,within}){
 const n=cpu?3:low?4:6,own=native?add(pack(),0):null,gas=cpu||own?null:gasBox(low),px={value:700},kinds=[],calves=[];let sparks=null,way=null,key='',round=0,along=0,known=false,shown=false;
 const p=new T.Vector3(),q=new T.Vector3(),w=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),up=new T.Vector3(0,1,0),M=new T.Matrix4(),g3=new T.Vector3();
 function* make(){
  if(cpu){const g=plain();for(let i=0;i<n;i++)calves.push(add(new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})),0));return}
  if(!own)yield* drawn();
  const m=low?36:84,g=new T.BufferGeometry();for(const [name,s] of [['position',3],['grain',4]])g.setAttribute(name,new T.BufferAttribute(new Float32Array(m*s),s).setUsage(T.DynamicDrawUsage));
  sparks=add(new T.Points(g,new T.ShaderMaterial({...glowing,vertexShader:sparkV,fragmentShader:sparkF,uniforms:{uPx:px,uDay:day}})),2);sparks.frustumCulled=false
 }
 function* drawn(){
  const uniforms={uTime:time,uDay:day,uGas:{value:gas},uTone:tones([[.52,.16,.44],[1,.46,.76],[.80,.50,1],[1,.86,.96]]),uEye:{value:new T.Vector3(eye[2],eye[1],eye[3])}};
  const solid=new T.ShaderMaterial({side:T.DoubleSide,fog:false,toneMapped:false,vertexShader:bodyV,fragmentShader:bodyF,uniforms});
  const born=(g,m,order)=>{const beast=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);g.setAttribute('beast',beast);const o=add(new T.InstancedMesh(g,m,n),order);o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.count=0;o.beast=beast;kinds.push(o);return o};
  const near=shape(low,false),again=new T.BufferGeometry();for(const a of ['position','normal','skin'])again.setAttribute(a,near.attributes[a]);again.setIndex(near.index);yield;
  born(near,solid,0);born(twice(again),ghostly(solid),0);
  born(shape(low,true),new T.ShaderMaterial({...glowing,side:T.BackSide,defines:{AURA:'.13'},vertexShader:bodyV,fragmentShader:auraF,uniforms}),1).userData.aura=true;
  born(veils(low),new T.ShaderMaterial({...glowing,defines:{LATE:'.3'},vertexShader:veilV,fragmentShader:ribbonF,uniforms}),2).userData.aura=true;
 }
 // How far behind the first, how far to the side and how large number i is.
 const seat=i=>({lag:i*4.3+1.1*((i*7)%3),off:(i%2?1:-1)*(1.3+.8*(i%3)),size:(i===n-1||i===2?.72:1)*(low?1.25:1.3),lift:.5*((i*5)%3)});
 // The place of one whose leap is `a` units along the way.
 const at=(a,o,out)=>{way.place(a,out,w).addScaledVector(w,o.off);out.y+=rise*Math.sin((a+o.lag*.35)/hop*tau)+o.lift;return out};
 return {
  make,
  // homes, from: the land and where it is measured from. secs: the clock. show: 0 to 1.
  update({homes,from,secs,show,scale}){
   for(const m of [...kinds,...calves]){m.visible=false;if(m.count!==undefined)m.count=0}own?.clear();if(own)own.visible=false;if(sparks)sparks.visible=false;known=shown=false;
   const all=secs*pace/lap;round=Math.floor(all);along=(all-round)*lap-lap/2;if(show<.02||cpu&&round%every)return;known=true;
   const name=homes.map(h=>[h.x,h.w,h.deep??h.d,h.fore||0].map(v=>v.toFixed(1))).join('|')+from.toFixed(1)+'/'+round;
   // Never in front: there they would come right before the usual view.
   if(name!==key){key=name;const course=courseOf(round,1733);way=flyway(homes,{front:homes[0].d/2,at:from,turned:chance(round+517)<.5,kind:'dolphins',course:{...course,side:course.side==='front'?'back':course.side}})}
   px.value=scale;
   for(let i=0;i<n;i++){
    const o=seat(i),a=along-o.lag+8,alpha=show*soft(clamp((end-Math.abs(a))/18));if(alpha<.02)continue;
    at(a,o,p);if(!within(p,4.5*o.size))continue;at(a+.7,o,q);z.copy(q).sub(p).normalize();x.crossVectors(up,z).normalize();y.crossVectors(z,x);
    // One leap in five it rolls once around itself, at the top.
    const leap=(a+o.lag*.35)/hop,k=Math.floor(leap),turn=.18*Math.sin(secs*1.3+i)+(chance(k*13+i*7+round*31)<.2?soft(clamp((leap-k)*1.6-.2))*tau:0);
    g3.copy(x);x.multiplyScalar(Math.cos(turn)).addScaledVector(y,Math.sin(turn));y.multiplyScalar(Math.cos(turn)).addScaledVector(g3,-Math.sin(turn));M.makeBasis(x,y,z).scale(g3.setScalar(o.size)).setPosition(p);
    shown=true;
    if(own){
     // The body follows the arc of the leap, and a beat runs through it down to the flukes.
     const t=secs%3600*(5.2+.5*(i%3))+i*1.9,line=(d,out)=>{at(a+1.1*o.size-d,o,out);const e=1.1-d/o.size,f=clamp((.7-e)/2.6);out.y+=(Math.sin(t-f*2.3)*.42*f*f+.05*Math.sin(t+1.2)*(1-f))*o.size;return out};
     const lift=.34*Math.sin(t*.5+.6);own.visible=true;own.swim('dolphin',line,o.size,{roll:turn,shown:alpha,who:i/n,day:day.value,turned:l=>[l?-lift:lift,0]});continue
    }
    if(cpu){const c=calves[i];c.visible=true;c.position.copy(p);c.quaternion.setFromRotationMatrix(M.makeBasis(x,y,z));c.scale.setScalar(o.size*Math.max(.05,alpha));continue}
    for(const m of [alpha>.995?kinds[0]:kinds[1],kinds[2],kinds[3]]){m.setMatrixAt(m.count,M);m.beast.setXYZW(m.count++,i*1.9,5.2+.5*(i%3),alpha,i/n)}
   }
   for(const m of kinds){m.visible=m.count>0;if(m.visible)m.instanceMatrix.needsUpdate=m.beast.needsUpdate=true}
   if(!shown||cpu)return;
   // Stardust stays behind along the leaps. Each grain is a function of the clock.
   const {position:P,grain:G}=sparks.geometry.attributes;sparks.visible=true;
   for(let j=0;j<P.count;j++){
    const o=seat(j%n),life=1.1+1.3*chance(j+90),t=secs/life+chance(j+300),age=t%1,roll=chance(j*7+Math.floor(t)%997),a=along-o.lag+6-age*life*pace;
    at(a,o,p);const r=.5*Math.sqrt(chance(j+Math.floor(t)%991*3));p.y+=Math.sin(roll*tau)*r-age*age*.7;p.addScaledVector(w,Math.cos(roll*tau)*r);P.setXYZ(j,p.x,p.y,p.z);G.setXYZW(j,show*soft(clamp((end-Math.abs(a))/18))*Math.min(1,age*8)*(1-age),.3+.5*roll,chance(j+31),0)
   }
   P.needsUpdate=G.needsUpdate=true
  },
  // Is one of them in the picture? Then the game keeps drawing.
  get busy(){return shown},
  get id(){return round},
  // As in nest-river.js.
  view(to,from,tall){
   if(!known||!way||round%every||Math.abs(along)>92)return null;const mid=along-(n-1)*2.1;
   aside(way,mid+(tall?5:7),from,w).addScaledVector(w,tall?28:20);way.place(mid,to);to.y+=.6;from.y=to.y+2.2;return (92-along)/pace
  },
  moved(){key=''},
  end(){if(gas)gasDone()}
 }
}
