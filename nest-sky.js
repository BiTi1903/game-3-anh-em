import * as T from './three.module.min.js?v=8acb9f0976c7';
import {hours,lamps,outside,surroundings} from './nest-paint.js?v=8acb9f0976c7';
import {glare} from './nest-motion.js?v=8acb9f0976c7';
import {kit} from './nest-kit.js?v=8acb9f0976c7';
import {items} from './nest-data.js?v=8acb9f0976c7';
import {cell,storey} from './nest-rules.js?v=8acb9f0976c7';
import {serverNow} from './clock.js?v=8acb9f0976c7';
import {airNow,courseOf,flightAt,openSky,partOf} from './nest-weather.js?v=8acb9f0976c7';
import {halfTime,timedBy} from './nest-flyway.js?v=8acb9f0976c7';
import {orbs} from './nest-orbs.js?v=8acb9f0976c7';
import {signOn,signTour,spread} from './nest-signs.js?v=8acb9f0976c7';
import {cloudField} from './nest-clouds.js?v=8acb9f0976c7';
import {beasts} from './nest-beasts.js?v=8acb9f0976c7';
import {river} from './nest-river.js?v=8acb9f0976c7';
import {marvels} from './nest-marvels.js?v=8acb9f0976c7';
import {veil} from './nest-veil.js?v=8acb9f0976c7';
import {isDark} from './nest-dusk.js?v=8acb9f0976c7';
// Sun, moon, clouds, rain, snow and fog around a home. nest-weather.js says
// what the sky is like; this file turns it into light and draws what falls.
const mix=(a,b,u)=>a+(b-a)*u,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
const quiet=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');

// ---- What each sky looks like --------------------------------------------------
// The light of the day, hour by hour. The three named hours sit in it unchanged.
const {sang,chieu,toi}=hours,dawn={sky:0x8fb0e6,low:0xffdcc4,sun:0xffc79a,power:1.25,over:0xe6dcf0,under:0xc9b0a0,fill:.72,at:[11,5.5,9],lamp:.7,glow:.95};
const dusk={sky:0x54487f,low:0xf0a48c,sun:0xff9c74,power:.5,over:0xb59acb,under:0x7d6474,fill:.55,at:[-14,4,5],lamp:1.15,glow:1.25};
const day=[[0,toi],[4.6,toi],[6,dawn],[8,{...sang,at:[6,11,10]}],[11,{...sang,at:[-2,15,9]}],[14,sang],[15.8,sang],[17.5,chieu],[18.5,dusk],[19.4,toi],[24,toi]];
const kinds={
 nang:{},
 may:{grey:.6,top:0x9db1c1,low:0xd3dee6,power:.72,fill:1.02,cloud:.45,lamp:.2,glow:.2},
 mua:{grey:.95,top:0x8ea6b8,low:0xc8d6de,power:.56,fill:1.04,cloud:.75,lamp:.4,glow:.5,rain:.6,wet:1,wind:.12,fog:.1},
 giong:{grey:1,top:0x53656f,low:0x8c9ca6,power:.42,fill:.98,cloud:1,lamp:.75,glow:.8,rain:1,wet:1,wind:.45,fog:.22,storm:1},
 suong:{grey:.9,top:0xc0ccd4,low:0xe3e9ec,power:.5,fill:1.05,cloud:.2,lamp:.4,glow:.4,fog:1},
 tuyet:{grey:.7,top:0xb2c5d6,low:0xe4ebf2,power:.62,fill:1.06,cloud:.35,lamp:.35,glow:.4,snow:.42,cover:.86,wind:.1,fog:.08},
 bao:{grey:1,top:0x9cadbd,low:0xd0dbe4,power:.34,fill:1,cloud:.7,lamp:.65,glow:.7,snow:1,cover:1,wind:1,fog:.55}
};
// What a season adds, whatever the weather: things in the air by day (petal,
// leaf, flutter, fluff) and by night (fly, lantern, and how strong the aurora is), what lies on the
// lawn (litter: petals, carpet: leaves, glint: ice), a light snow that never
// quite stops in winter, and a tint of the sky by day.
const seasons={
 xuan:{petal:1,flutter:1,litter:1,fly:.55,aurora:.9,tint:[0xa4d6fb,0xfff0f4]},
 ha:{flutter:.6,fluff:1,fly:1,hot:1,aurora:.85,tint:[0x5bb9f7,0xd9f4ff]},
 thu:{autumn:1,leaf:1,carpet:1,fly:.5,lantern:1,aurora:.9,tint:[0x9ccaea,0xffeccd]},
 dong:{glint:1,aurora:1.15,tint:[0xaed4f2,0xf4f9ff]}
};
const colours=['sky','low','sun','over','under'],numbers=['power','fill','lamp','glow','grey','cloud','rain','snow','wet','cover','wind','fog','storm','autumn','petal','leaf','flutter','fluff','fly','lantern','litter','carpet','glint','aurora','hot','night','x','y','z'],slow=new Set(['cover','wet','autumn','litter','carpet','glint']);
const a=new T.Color(),b=new T.Color();
// One flat list of colours and strengths, so that two skies can be mixed.
export function airOf({t,sky,season}){
 let i=0;while(i<day.length-2&&t>=day[i+1][0])i++;
 const [t0,p]=day[i],[t1,q]=day[i+1],u=soft(clamp((t-t0)/(t1-t0))),k=kinds[sky]||kinds.nang,s=seasons[season]||{},out={};
 for(const key of colours)out[key]=a.setHex(p[key]).lerp(b.setHex(q[key]),u).getHex();
 for(const key of ['power','fill','lamp','glow'])out[key]=mix(p[key],q[key],u);
 [out.x,out.y,out.z]=[0,1,2].map(n=>mix(p.at[n],q.at[n],u));
 // Sun and moon change places while it is dim.
 out.power*=1-.8*Math.max(0,1-Math.abs(t-18.95)/.5)-.8*Math.max(0,1-Math.abs(t-5.3)/.7);
 out.night=t<4.6||t>19.4?1:t<6.4?clamp((6.4-t)/1.8):t>18?clamp((t-18)/1.4):0;
 const grey=k.grey||0,light=1-out.night*.8;
 if(s.tint){const u=(1-out.night)*.5*clamp((out.y-6)/6);out.sky=a.setHex(out.sky).lerp(b.setHex(s.tint[0]),u).getHex();out.low=a.setHex(out.low).lerp(b.setHex(s.tint[1]),u).getHex()}
 if(grey){
  // Clouds dim whatever light there is. At night they are nearly black.
  out.sky=a.setHex(out.sky).lerp(b.setHex(k.top).multiplyScalar(light),grey).getHex();out.low=a.setHex(out.low).lerp(b.setHex(k.low).multiplyScalar(light),grey).getHex();
  out.sun=a.setHex(out.sun).lerp(b.setHex(0xe6eef4),grey*.8).getHex();out.over=a.setHex(out.over).lerp(b.setHex(0xd6e4ee).multiplyScalar(1-out.night*.5),grey*.8).getHex();
  out.power*=k.power;out.fill*=k.fill;out.lamp+=k.lamp*(1-out.night*.7);out.glow+=k.glow*(1-out.night*.7)
 }
 for(const key of ['cloud','rain','snow','wet','wind','fog','storm'])out[key]=k[key]||0;
 out.grey=grey;out.cover=k.cover||0;
 const dry=!out.rain&&!out.snow&&sky!=='suong';
 out.autumn=s.autumn||0;out.petal=dry?(s.petal||0)*(1-out.night*.6):0;out.leaf=dry?s.leaf||0:0;
 const daily=1-out.night,open=dry?1:0;
 out.flutter=open*(s.flutter||0)*daily*(1-grey*.6);out.fluff=open*(s.fluff||0)*daily;out.lantern=open*(s.lantern||0)*out.night;
 // Fireflies stay away from rain and frost, not from a cloud or two.
 out.fly=out.rain||out.cover>.3?0:(s.fly??.6)*out.night;
 out.litter=(s.litter||0)*(1-out.cover);out.carpet=(s.carpet||0)*(1-out.cover);out.glint=(s.glint||0)*(1-grey*.7);out.aurora=s.aurora||0;out.hot=s.hot||0;
 return out
}

// The sky while it turns from one kind of weather, or one season, into the next.
// Clouds gather before the first drop falls, and the rain stops before they part.
const early=new Set(['rain','snow','fog','storm']);
export function airMix(air){
 if(!air.from)return airOf(air);
 const {t,from,to,fading}=air,blend=(p,q,how)=>{
  const out={};
  for(const key of numbers)out[key]=mix(p[key],q[key],soft(how(key,q[key]>p[key])));
  for(const key of colours)out[key]=a.setHex(p[key]).lerp(b.setHex(q[key]),soft(how(key,q.grey>p.grey))).getHex();
  return out
 };
 const at=sky=>fading.season<1?blend(airOf({t,sky,season:from.season}),airOf({t,sky,season:to.season}),()=>fading.season):airOf({t,sky,season:to.season});
 if(fading.sky>=1)return at(to.sky);
 const u=fading.sky,p=at(from.sky),q=at(to.sky),darker=q.grey>=p.grey;
 // Let precipitation start first and leave the ground damp until it stops.
 return blend(p,q,(key,more)=>{
  if(key==='wet'||key==='cover')return more?clamp((u-.5)*2):clamp((u-.6)/.4);
  return early.has(key)?more?clamp((u-(key==='storm'?.6:.38))/(key==='storm'?.4:.62)):clamp(u/.6):darker?clamp(u/.7):clamp((u-.25)/.75)
 })
}

// ---- What falls ------------------------------------------------------------------
// Everything stays in a box around the camera's target and comes back in at the
// other side. The roof map keeps it out of the rooms.
const shared=`uniform float uTime,uRows,uOpen,uAmount;uniform vec3 uMid,uBox,uMoved;uniform vec4 uMapBox;uniform sampler2D uRoof;
attribute vec4 seed;varying float vA;
vec3 place(vec3 speed){return mod(seed.xyz*uBox+uMoved*speed-uMid,uBox)-uBox*.5+uMid;}
float dry(vec3 p){vec2 q=(p.xz-uMapBox.xy)*uMapBox.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 1.;
 float top=texture2D(uRoof,vec2(q.x,q.y/uRows)).g*32.;return top<.1?1.:uOpen*step(top,p.y);}
float edge(vec3 p){vec3 d=abs(p-uMid)/(uBox*.5);return (1.-smoothstep(.75,1.,max(d.x,d.z)))*(1.-smoothstep(.8,1.,d.y));}`;
const rainV=shared+`attribute float tail;uniform vec3 uFall;
void main(){vec3 p=place(vec3(1.,.85+.3*seed.w,1.));vA=step(seed.w,uAmount)*dry(p)*edge(p)*step(0.,p.y)*(1.-tail*.85);p-=normalize(uFall)*tail*(.45+.3*seed.w);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const rainF=`uniform vec3 uColor;uniform float uAlpha;varying float vA;void main(){if(vA<.01)discard;gl_FragColor=vec4(uColor,vA*uAlpha);}`;
// One kind of flake for each number, so that each gets a small program of its own:
// 0 snow, 1 petals and leaves, 2 fireflies, 3 splashes, 4 sky lanterns,
// 5 butterflies, 6 glints of ice, 7 what has fallen on the lawn, 8 dandelion fluff.
const flakeV=shared+`uniform float uSize,uPx,uLeast,uMost;uniform vec2 uLot;uniform vec4 uGate;varying float vTurn;varying float vPick;
void main(){float r=seed.w*6.283,s=uSize*(.6+.8*fract(seed.w*7.31)),k=1.;vec3 p;vPick=fract(seed.w*13.7);vTurn=0.;
#if KIND==0
 p=place(vec3(.75+.5*seed.w,.7+.6*seed.w,.75+.5*seed.w))+vec3(sin(uTime*1.3+r),0.,cos(uTime*1.1+r))*.16;
#elif KIND==1
 p=place(vec3(1.,.6+.7*seed.w,1.))+vec3(sin(uTime*.9+r),.25*sin(uTime*1.7+r),cos(uTime*.8+r))*.7;vTurn=uTime*(1.+seed.w*2.)+r;
#elif KIND==2
 vec2 q=(seed.xz-.5)*(uLot+5.);p=vec3(q.x+sin(uTime*.5+r)*1.3+sin(uTime*1.7+r*3.)*.2,.35+seed.y*seed.y*3.2+sin(uTime*.9+r*3.)*.35,q.y+cos(uTime*.43+r)*1.3);
 k=.12+.88*pow(.5+.5*sin(uTime*(1.1+seed.y)+r*5.),2.);
#elif KIND==3
 float n=floor(uTime*1.7+seed.w*9.),u=fract(uTime*1.7+seed.w*9.);p=vec3(fract(seed.x+n*.618)-.5,0.,fract(seed.z+n*.755)-.5)*uBox;p.xz+=floor(uMid.xz/2.)*2.;p.y=.03;s*=.3+u;k=1.-u;
#elif KIND==4
 float a=seed.x*6.283+uTime*.006,d=max(uLot.x,uLot.y)*.5+4.+seed.z*24.,h=fract(seed.y+uTime*(.008+.006*seed.w));p=vec3(sin(a)*d+sin(uTime*.3+r)*.8,h*38.-15.,cos(a)*d);
 k=smoothstep(0.,.12,h)*(1.-smoothstep(.8,1.,h));vTurn=sin(uTime*.8+r)*.12;
 // In front of the gate they burn low, so that the eye can follow what turns in there.
 vec3 gate=uGate.xyz-cameraPosition;float off=length(cross(normalize(p-cameraPosition),gate));k*=1.-.72*uGate.w*step(0.,dot(p-cameraPosition,gate))*(1.-smoothstep(9.,15.,off));
#elif KIND==5
 vec2 q=(seed.xz-.5)*(uLot-1.);float t=uTime*.45+r*3.;p=vec3(q.x+sin(t)*2.6+sin(t*2.7)*.5,.75+seed.y*1.1+sin(uTime*1.1+r*3.)*.3+sin(uTime*7.+r)*.05,q.y+cos(t*.9)*2.6);
 vPick=floor(vPick*3.)*.5;vTurn=uTime*(9.+4.*seed.y)+r;
#elif KIND==6
 vec2 q=(seed.xz-.5)*(uLot+2.);p=vec3(q.x,.07,q.y);k=pow(max(0.,sin(uTime*(.9+seed.w)+r*9.)),18.);
#elif KIND==7
 vec2 q=(seed.xz-.5)*(uLot+2.);p=vec3(q.x,.035,q.y);vTurn=r*7.;
#else
 p=place(vec3(.8,-.45-.4*seed.w,.8))+vec3(sin(uTime*.7+r),.3*sin(uTime*1.1+r),cos(uTime*.6+r))*.6;vTurn=sin(uTime*.6+r)*.6;
#endif
 vec4 m=viewMatrix*vec4(p,1.);
 // Nothing that flies past the lens covers the picture.
 vA=step(seed.w,uAmount)*k*smoothstep(2.5,6.5,-m.z);
#if KIND==4
#elif KIND==2||KIND==5||KIND==6||KIND==7
 vA*=dry(p);
#elif KIND==3
 vA*=dry(p)*edge(p);
#else
 vA*=dry(p)*edge(p)*step(0.,p.y);
#endif
 gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:max(uLeast*uPx,min(s*uPx/-m.z,uPx*uMost));}`;
const flakeF=`uniform vec3 uColor,uOther;uniform float uAlpha;varying float vA,vTurn,vPick;
vec2 spin(vec2 q,float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c)*q;}
float blob(vec2 q,vec2 at,vec2 r){return 1.-smoothstep(.82,1.,length((q-at)/r));}
void main(){vec2 q=gl_PointCoord-.5;float k,l=length(q);vec3 c=mix(uColor,uOther,vPick);
#if KIND==0
 k=1.-smoothstep(.2,.5,l);
#elif KIND==1
 q=spin(q,vTurn);q.y*=1.6+.9*sin(vTurn*1.7);k=1.-smoothstep(.36,.48,length(q));c*=.9+.16*smoothstep(-.12,.12,q.x);
#elif KIND==2
 // A small hot light in a soft halo.
 float core=1.-smoothstep(.05,.13,l),halo=pow(max(0.,1.-l*2.),2.4);k=max(core,halo*.7);c=mix(c,vec3(1.,1.,.86),core);
#elif KIND==3
 float d=length(vec2(q.x,q.y*2.));k=smoothstep(.3,.38,d)*(1.-smoothstep(.42,.5,d));
#elif KIND==4
 q=spin(q,vTurn);float up=q.y+.5,w=.17+.07*sin(clamp((.78-up)/.56,0.,1.)*2.2),body=(1.-smoothstep(w-.025,w,abs(q.x)))*smoothstep(.2,.24,up)*(1.-smoothstep(.73,.76,up)),halo=pow(max(0.,1.-l*2.),2.);
 c=mix(uOther,uColor,smoothstep(.25,.7,up));c=mix(c,vec3(1.,.96,.72),body*smoothstep(.5,.74,up)*(1.-smoothstep(0.,.2,abs(q.x)))*.9);c*=1.-.25*body*(1.-smoothstep(.0,.02,abs(abs(q.x)-w*.5)-.004));k=max(body,halo*.42);
#elif KIND==5
 float open=.22+.78*abs(sin(vTurn));vec2 w=vec2(abs(q.x)/open,q.y);
 float up=blob(w,vec2(.23,-.13),vec2(.21,.19)),low=blob(w,vec2(.17,.14),vec2(.15,.15)),rim=1.-max(blob(w,vec2(.22,-.13),vec2(.15,.13)),blob(w,vec2(.16,.14),vec2(.1,.1))),body=blob(q,vec2(0.),vec2(.035,.22));
 c=vPick<.25?uColor:vPick<.75?uOther:vec3(.55,.74,1.);c=mix(c,vec3(1.),blob(w,vec2(.24,-.15),vec2(.05,.05))*.8);c=mix(c,c*.42,rim);c=mix(c,vec3(.22,.16,.2),body);k=max(max(up,low),body);
#elif KIND==6
 k=max(pow(max(0.,1.-l*5.),1.5),max((1.-smoothstep(0.,.03,abs(q.x))),(1.-smoothstep(0.,.03,abs(q.y))))*pow(max(0.,1.-l*2.),2.));
#elif KIND==7
 q.y*=1.7;q=spin(q,vTurn);q.y*=1.5+.4*sin(vTurn*3.);k=1.-smoothstep(.36,.46,length(q));c*=.84+.3*step(0.,q.x);
#else
 // Fine hairs around a seed.
 q=spin(q,vTurn);float a=atan(q.x,-q.y),fan=step(-.1,-q.y)*(.35+.65*pow(abs(cos(a*4.5)),3.));k=max(fan*(1.-smoothstep(.2,.48,l)),(1.-smoothstep(.0,.03,abs(q.x)))*step(0.,q.y)*step(q.y,.42));
#endif
 if(k*vA<.01)discard;gl_FragColor=vec4(c,k*vA*uAlpha);}`;

export function heavens({scene,extras,renderer,paint,low,cpu,canvas,sun,sky,lot,home,camera,goal,view,indoors=()=>false,rooms=()=>[],lit=()=>[],touring=()=>false,sheltered=()=>false,people=()=>[{id:'',x:0}],say,changed}){
 let look={hour:'sang',sky:'nang',season:'ha'},calm=false,was=null,now=null,want=null,next=0,seenAir='',flash=0,bolt=0,later=0,blossom=false,envKey='',skyKey='',shine=1,room=0;
 const moved=new T.Vector3(),fall=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
 // The picture behind everything.
 const backdrop=document.createElement('canvas');backdrop.width=8;backdrop.height=256;
 const pen=backdrop.getContext('2d'),css=c=>'#'+c.toString(16).padStart(6,'0');let skyTexture=null,env=null;
 if(!cpu)scene.fog=new T.Fog(0xffffff,900,1000);
 const group=new T.Group();extras.add(group);
 // ---- Clouds ------------------------------------------------------------------
 let isles=[],dry='',field=null,clouds=null,puffMat=null;
 if(cpu){
  // The renderer without a graphics chip draws plain round puffs.
  clouds=new T.Group();group.add(clouds);puffMat=new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.9});
  const puff=[];for(let i=0;i<3;i++){const g=kit(20+i);g.crown(0,0,0,[[0,0,0,1.1],[1.1,-.12,.1,.8],[-1.15,-.15,0,.85],[.45,.35,-.2,.75],[-.5,.3,.2,.7],[1.9,-.3,0,.45]],0xffffff,10);puff.push(g.finish(false).solid)}
  for(let i=0;i<13;i++)clouds.add(new T.Mesh(puff[i%3],puffMat))
 }else field=cloudField({group,low});
 // ---- Sun, moon and stars, rainbow, lightning ------------------------------------
 let bow=null,spark=null;const bodies=orbs({group,low,cpu,renderer}),land=()=>[{x:0,w:lot().w,d:lot().d,dry},...isles],models=!cpu&&!renderer.isUnity&&!!globalThis.DecompressionStream,fauna=beasts({group,low,cpu,models,camera,homes:land,say:what=>say?.(what)});
 // What stands and runs far behind the homes, measured from the home that all share.
 const zodiac=signTour(),mark=()=>timedBy(people()).x,stream=river({group,low,cpu,models,camera,homes:land,anchor:mark}),yonder=marvels({group,low,cpu,models,camera,homes:land,anchor:mark});
 let passed=null,watched=0,timed=null;const rnd=(n=>()=>(n=n*16807%2147483647)/2147483647)(77);
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o});
 {
  const ring=new T.RingGeometry(34,40,low?36:72,7,0,Math.PI),at=ring.attributes.position,rgb=[],hues=[0x8f6bd8,0x5f86e6,0x4fb6e2,0x62c98a,0xf2dc5c,0xf5a04e,0xe8615c];
  for(let i=0;i<at.count;i++){const u=clamp(Math.hypot(at.getX(i),at.getY(i))-34,0,6),k=Math.min(5,Math.floor(u));a.setHex(hues[k]).lerp(b.setHex(hues[k+1]),u-k);rgb.push(a.r,a.g,a.b)}
  ring.setAttribute('color',new T.Float32BufferAttribute(rgb,3));bow=new T.Mesh(ring,new T.MeshBasicMaterial(plain({vertexColors:true,opacity:0,side:T.DoubleSide})));
  bow.visible=false;bow.raycast=()=>{};group.add(bow);
 }
 if(!cpu){
  spark=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial(plain({color:0xf4f6ff})));spark.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(24*6),3));
  spark.visible=false;spark.frustumCulled=false;spark.raycast=()=>{};group.add(spark)
 }
 // ---- Rain, snow, petals, leaves and fireflies ------------------------------------
 const uniforms={uTime:{value:0},uRows:lamps.rows,uMapBox:lamps.box,uRoof:outside.map,uOpen:{value:0},uMid:{value:new T.Vector3()},uBox:{value:new T.Vector3(30,15,30)},uMoved:{value:moved},uPx:{value:600},uFall:{value:fall},uLot:{value:new T.Vector2(24,20)},uGate:{value:new T.Vector4()}};
 const bits=[];
 function bit(kind,n,size,color,other,alpha,glows){
  const lines=kind===9,k=lines?2:1,seed=new Float32Array(n*k*4),tail=lines&&new Float32Array(n*2),g=new T.BufferGeometry();
  for(let i=0;i<n;i++){const s=[rnd(),rnd(),rnd(),(i+.5)/n];for(let j=0;j<k;j++){seed.set(s,(i*k+j)*4);if(lines)tail[i*2+j]=j}}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*k*3),3));g.setAttribute('seed',new T.BufferAttribute(seed,4));if(lines)g.setAttribute('tail',new T.BufferAttribute(tail,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:glows?T.AdditiveBlending:T.NormalBlending,defines:{KIND:kind},vertexShader:lines?rainV:flakeV,fragmentShader:lines?rainF:flakeF,uniforms:{...uniforms,uAmount:{value:0},uSize:{value:size},uLeast:{value:[2,5,6].includes(kind)?.0085:.0012},uMost:{value:kind===4?.09:kind===2||kind===5?.05:.026},uColor:{value:new T.Color().setRGB(...color)},uOther:{value:new T.Color().setRGB(...other||color)},uAlpha:{value:alpha}}});
  const o=lines?new T.LineSegments(g,m):new T.Points(g,m);o.frustumCulled=false;o.visible=false;o.raycast=()=>{};o.renderOrder=4;group.add(o);bits.push(o);return o
 }
 const falls=cpu?null:{rain:bit(9,low?420:1300,0,[.86,.93,.98],null,.5),splash:bit(3,low?70:240,.26,[.92,.97,1],null,.55),snow:bit(0,low?520:1900,.1,[1,1,1],null,.95),petal:bit(1,low?40:90,.17,[1,.76,.84],[1,.9,.94],.95),leaf:bit(1,low?40:90,.22,[.86,.36,.1],[.95,.7,.18],.95),fly:bit(2,low?44:130,.62,[1,.86,.36],[.78,1,.42],.95,true),
  lantern:bit(4,low?16:34,2.3,[1,.62,.2],[.93,.27,.12],.96),flutter:bit(5,low?8:18,.6,[1,.62,.78],[1,.8,.26],1),glint:bit(6,low?90:260,.42,[1,1,1],[.72,.9,1],.95,true),
  litter:bit(7,low?110:320,.22,[1,.72,.82],[1,.88,.93],.95),carpet:bit(7,low?110:320,.27,[.84,.3,.08],[.96,.68,.16],.95),fluff:bit(8,low?26:70,.24,[1,1,1],[1,.98,.9],.9)};
 // Without a GPU the same weather is a sheet over the picture.
 const sheet=cpu&&canvas.after?veil({canvas,camera,rnd,home,rooms,lit,isDark:()=>isDark(home()),sheltered}):null;
 // ---- Turning strengths into light --------------------------------------------------
 function apply(){
  const n=now,k=1+flash;
  const key=n.sky+','+n.low+','+Math.round(flash*20);
  if(key!==skyKey){
   skyKey=key;const lit=c=>flash?a.setHex(c).lerp(b.setHex(0xdfe8ff),flash*.45).getHex():c;
   if(cpu)scene.background=new T.Color(n.low).lerp(new T.Color(n.sky),mix(.4,1,n.night));
   else{
    const g=pen.createLinearGradient(0,0,0,256);g.addColorStop(0,css(lit(n.sky)));g.addColorStop(.75,css(lit(n.low)));g.addColorStop(1,css(lit(n.low)));pen.fillStyle=g;pen.fillRect(0,0,8,256);
    if(!skyTexture){skyTexture=new T.CanvasTexture(backdrop);skyTexture.colorSpace=T.SRGBColorSpace}
    skyTexture.needsUpdate=true;scene.background=skyTexture;scene.fog.color.setHex(n.low)
   }
  }
  sun.color.setHex(n.sun);sun.intensity=n.power*k*(1.2-.2*n.night);sky.color.setHex(n.over);sky.groundColor.setHex(n.under);sky.intensity=n.fill*(low?1.7:1)*(1+flash*1.6)*(low?1:.7+.3*n.night);
  lamps.power.value=n.lamp*2.1;lamps.mood.value.set(clamp(n.power/2.2)*(1-n.grey)*(1-n.night),n.grey*(1-.6*n.night));lamps.glow.value=n.glow;lamps.room.value=(.3-.16*n.night)*(lamps.indoors??1);glare(n.glow);
  outside.cover.value=n.cover;outside.wet.value=n.wet;outside.fallen.value=n.autumn;outside.wind.value=quiet?.matches?0:1+1.3*n.wind;
  puffMat?.color.setHex(0xffffff).lerp(b.setHex(0x7d8a96),n.cloud*.75);
  if(!cpu&&!low){const shineNow=mix(.56,.5,n.night);if(Math.abs(shineNow-shine)>.004||shine===1){shine=shineNow;for(const m of Object.values(paint))if(m.isMaterial)m.envMapIntensity=shine}}
  sheet?.set(n,flash)
 }
 // The reflections cost a few pictures, so they follow the sky in large steps.
 function reflect(){
  if(low||cpu)return;const key=Math.round(now.night*5)+','+Math.round(now.grey*3)+','+a.setHex(now.low).getHSL({}).h.toFixed(1);if(key===envKey)return;
  envKey=key;env?.dispose();env=surroundings(renderer,now,now.night);scene.environment=env.texture
 }
 function sunPlace(){
  const l=lot(),r=Math.hypot(l.w,l.d)/2+18.2;v.set(now.x,now.y,now.z).normalize().multiplyScalar(r);sun.position.copy(v);sun.target.position.set(0,0,0)
 }
 function blend(k,all){
  let far=0;
  for(const key of numbers){const d=want[key]-now[key],u=all?1:slow.has(key)?1-(1-k)**.3:k;if(Math.abs(d)>.002){now[key]+=d*u;far+=Math.abs(d)}else now[key]=want[key]}
  for(const key of colours)if(now[key]!==want[key]){const p=a.setHex(now[key]),q=b.setHex(want[key]),d=Math.abs(p.r-q.r)+Math.abs(p.g-q.g)+Math.abs(p.b-q.b);now[key]=all||d<.012?want[key]:p.lerp(q,k).getHex();if(d>=.012)far+=d}
  return far>.01
 }
 let easing=false,sunAt='',seenAt=-1,quick=false;
 function aim(at=performance.now(),jump=false){
  was=airNow(look,{calm});want=airMix(was);next=at+(cpu?20000:was.from?1000:4000);quick=look.hour!=='auto'||calm;blossom=!calm&&(home()?.items||[]).some(i=>['sakura','dao','mai'].includes(i.id));if(calm)for(const k of ['petal','leaf','flutter','fluff','lantern'])want[k]=0;if(calm&&was.sky==='nang')want.snow=0;
  const words=was.sky+was.season+partOf(was.t);if(words!==seenAir){if(seenAir&&!jump)say?.({...was});seenAir=words}
  if(!now||jump){now={...want};easing=false;settle()}else easing=true
 }
 // Is the dragon of the day in the air, or the whale of the night? The clock and the
 // homes with somebody in them say it, never this device alone. Whoever comes while
 // it flies sees the rest of the way.
 function watch(at){
  if(at<watched)return;watched=at+500;fauna.tick();
  if(calm||look.season!=='auto'||look.hour!=='auto'){fauna.stop();passed=null;return}
  const q=flightAt(serverNow(),Math.max(...Object.values(halfTime)));if(!q||passed===q.n)return;
  passed=q.n;const dark=airMix(airNow(openSky(),{now:q.at})).night;
  // After a jump to another home the same flight goes on, timed as before.
  const all=people(),by=timed?.n===q.n&&all.find(h=>h.id===timed.id)||timedBy(all);timed={n:q.n,id:by.id};
  fly(dark>.6?'whale':dark<.25?'dragon':'',{time:q.at,pace:q.pace,turned:q.n%2>0,at:by.x,course:courseOf(q.n,311)})
 }
 const fly=(kind,o={})=>{if(kind)fauna.start(kind,o)};
 function settle(){apply();reflect();const key=[now.x,now.y,now.z].map(n=>n.toFixed(1)).join();const moved=key!==sunAt;if(moved){sunAt=key;sunPlace()}changed(false,moved)}
 function strike(){
  const p=spark.geometry.attributes.position,r=rnd()*Math.PI*2,far=52;let x=Math.sin(r)*far,z=Math.cos(r)*far,y=26;
  for(let i=0;i<24;i++){const X=x+(rnd()-.5)*3.4,Z=z+(rnd()-.5)*3.4,Y=y-2.1;p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,X,Y,Z);x=X;y=Y;z=Z}p.needsUpdate=true
 }
 return {
  // The home has changed: lamps, walls or the floor in view. print(): the night and the
  // weather over a photo, which the canvas alone does not show without a graphics chip.
  stir(){sheet?.stir()},shade(...a){sheet?.shade(...a,touring())},print(...a){sheet?.print(...a)},
  get look(){return look},get at(){return was},get now(){return now},
  // `null` as a season means none: rooms of guests have no snow or leaves.
  set(next,o={}){look={hour:'sang',sky:'nang',...next};if(o.now){fauna.stop();passed=null;watched=performance.now()+1500}if('calm' in o)calm=o.calm;aim(performance.now(),!!o.now||!now)},
  calm(on){if(calm!==on){calm=on;aim()}},
  // The homes next door: a cloud that drifts there sinks below them.
  // dry: the edges of this home where a bridge took the place of a spring.
  beside(list,edges=[]){isles=list;dry=edges.join();fauna.relay()},
  // The player walked over a bridge: the next home is the middle now. dz: how far its
  // front edge lies before that of the last one.
  moved(dx,dz=0){bodies.moved(dx,dz);fauna.moved(dx,dz);fauna.relay();stream.moved(dx,dz);yonder.moved(dx,dz)},
  layClouds(){field?.lay(lot().w);if(!clouds)return;const r=lot().w*.8+7;clouds.children.forEach((m,i)=>{const a=i*2.4,d=r+((i*37)%11);const y=-7.5+((i*53)%9)*.95+(i%4?0:1);m.userData={a,d,y,s:1+((i*29)%7)/5};m.position.set(Math.sin(a)*d,y,Math.cos(a)*d);m.scale.setScalar(m.userData.s);m.rotation.y=a})},
  sunPlace,fly,
  // What is rare in the sky now, the herd first: [{kind: 'river', 'dragon', 'whale', 'dolphins' or 'angels', id of
  // this pass, left: seconds, dark}]. view(): where a camera sees it best.
  get rare(){
   const dark=!!now&&now.night>.5,list=[],herd=stream.view(v,w,false),beast=fauna.view(v,w,false),pod=yonder.view(v,w,false),flock=yonder.flock(v,w,false);
   if(herd!==null)list.push({kind:'river',id:'river'+stream.now.n,left:herd,dark});
   if(beast!==null)list.push({kind:fauna.now.kind,id:fauna.now.kind+fauna.now.time,left:beast,dark});
   if(pod!==null)list.push({kind:'dolphins',id:'dolphins'+yonder.podId,left:pod,dark});
   if(flock!==null)list.push({kind:'angels',id:'angels'+yonder.flockId,left:flock,dark});
   return list
  },
  // by: the ship that wants to fly along, {x, z, hold}. It may go to every animal out there.
  view(kind,to,from,tall,by){return kind==='rays'||kind==='jellies'?by?yonder.drifter(kind,to,from,by):null:kind==='sign'?zodiac.view(to,from,tall,spread(land()),performance.now()):kind==='river'?stream.view(to,from,tall):kind==='dolphins'?yonder.view(to,from,tall,!!by):kind==='angels'?yonder.flock(to,from,tall):fauna.now?.kind===kind?fauna.view(to,from,tall):null},
  // What a ship at `by` can fly along with at this moment, the rare ones first.
  herds(by){const list=[];for(const kind of ['river','dragon','whale','dolphins','rays','jellies']){const left=this.view(kind,v,w,false,by);if(left!==null&&left>4)list.push({kind,left,y:v.y,far:Math.hypot(v.x-by.x,v.z-by.z)})}return list},
  // The signs of the zodiac: which one a ray meets, and which one the camera goes to see.
  get signsOut(){return !!(open&&now&&now.grey<.45)},
  signOn(ray){const all=land();return this.signsOut?signOn(ray,spread(all),p=>all.some(l=>Math.abs(p.x-l.x)<l.w/2+1.5&&Math.abs(p.z-(l.z||0))<l.d/2+1.5)):-1},
  seeSign(id){zodiac.choose(id)},
  // Does anything here need new pictures? A still sky lets the game rest.
  get busy(){return easing||bodies.busy||flash>0||fauna.busy||stream.busy||yonder.podBusy||!cpu&&yonder.busy||!cpu&&!!now&&(now.rain+now.snow+now.petal+now.leaf+now.flutter+now.fluff+now.fly+now.lantern+now.night*(now.grey<.9?1:0)>.02||blossom)},
  tick(at,dt){
   if(!now)return;if(at>next)aim(at);watch(at);
   if(easing){easing=blend(1-Math.exp(-dt*(quick?1.5:.7)));settle()}
   if(now.storm>.5&&!calm){
    if(!later)later=at+4000+Math.random()*7000;
    if(at>later){later=at+6000+Math.random()*11000;bolt=at;if(spark){strike();spark.visible=true}say?.('thunder')}
    // One soft swell of light. Never a flicker.
    const u=(at-bolt)/520,f=bolt&&u<1&&!quiet?.matches?(1-u)**2*Math.min(1,u*9):0;if(f||flash){flash=f;apply();changed(true)}if(spark&&u>.4)spark.visible=false
   }else{later=0;if(flash){flash=0;apply();changed(true)}if(spark)spark.visible=false}
  },
  // Once a drawn frame.
  // The animals move first and `along` lets the camera go along before anything looks through
  // it. The other way round it is a picture behind them, and they jump whenever one comes late.
  drift(t,dt,camera,along){
   const open=look.season==='auto'&&look.hour==='auto',tall=cpu?600:renderer.getDrawingBufferSize(size2).y*.5;
   if(now){
    // Rooms of guests and lamps on trial look at a plain sky.
    const clear=open?clamp(1.25-now.grey*1.25):0,scale=cpu?600:tall*camera.projectionMatrix.elements[5];
    yonder.update(dt,{dark:now.night*clear,light:(1-now.night)*clear,mist:open?now.fog:1,dim:now.night,scale});
    // The timed trail shines through clouds and fog, even during a storm.
    stream.update(t,dt,{amount:open?1:0,light:1-now.night,scale});
    fauna.update(dt,t,{px:scale,still:!!quiet?.matches})
   }
   along?.();
   if(clouds)for(const m of clouds.children){m.visible=!now||now.night<.5||now.grey>.4;const u=m.userData;const x=m.position.x=Math.sin(u.a+t*.008)*u.d,z=m.position.z=Math.cos(u.a+t*.008)*u.d;m.position.y=u.y-7*Math.max(0,...isles.map(n=>Math.min(1,(n.r-Math.hypot(x-n.x,z-n.z))/4)));
    // A cloud melts where it would hide the sun or the moon.
    const face=bodies.facing;m.scale.setScalar(u.s*(face?1-.999*soft(clamp((v.copy(m.position).sub(camera.position).normalize().dot(face)-.955)/.03)):1))}
   if(!now)return;
   const scale=cpu?600:tall*camera.projectionMatrix.elements[5];
   if(!cpu||t-seenAt>.05){seenAt=t;bodies.update(now,{t,dt,camera,px:cpu?1:renderer.getPixelRatio(),still:!!quiet?.matches,open,sign:zodiac.id>=0,season:was.season,scale,lots:[{x:0,z:0,...lot()},...isles]})}
   // The aurora wanders over roofs and lawn, too.
   if(!cpu&&bodies.glow){const k=open?.34*now.aurora*now.night*clamp(1.1-now.grey):0;sky.color.setHex(now.over).lerp(a.copy(bodies.glow).multiplyScalar(.8),k)}
   // The bow is on the horizon opposite the sun, independent of walking or orbiting.
   const arc=was.after&&now.grey<.2&&now.night<.05?.4:0;
   bow.material.opacity+=(arc-bow.material.opacity)*(cpu?1:Math.min(1,dt*1.3));bow.visible=bow.material.opacity>.01;
   if(bow.visible){
    const bearing=Math.atan2(now.x,now.z);
    bow.rotation.y=bearing;bow.position.set(-Math.sin(bearing)*72,-20,-Math.cos(bearing)*72);
    bow.scale.setScalar(.79)
   }
   if(cpu)return;
   const rain=now.rain>.02,mist=now.fog,far=Math.hypot(camera.position.x-goal.x,camera.position.y-goal.y,camera.position.z-goal.z);
   field.update(now,{t,dt,camera,season:was.season,isles,facing:bodies.facing,far});
   fall.set(now.wind*7,-13,now.wind*3);const speed=rain?1:0;
   moved.x+=dt*(rain?fall.x:.25+now.wind*5.4);moved.y+=dt*(rain?fall.y:now.snow>.02?-1.1-now.wind*1.6:-.5);moved.z+=dt*(rain?fall.z:.1+now.wind*2.2);if(speed)fall.normalize();
   uniforms.uTime.value=t%3600;uniforms.uOpen.value=view.out?1:0;uniforms.uMid.value.set(goal.x,6.5,goal.z);const l=lot(),w=Math.ceil(Math.min(Math.max(l.w,l.d)+10,Math.max(18,far*1.15))/8)*8;uniforms.uBox.value.set(w,15,w);uniforms.uLot.value.set(l.w,l.d);
   uniforms.uPx.value=scale;{const at=yonder.gate;uniforms.uGate.value.set(at?.x||0,at?.y||0,at?.z||0,at?1:0)}
   const dim=1-now.night*.45,show=(o,k)=>{o.visible=k>.02;o.material.uniforms.uAmount.value=k};
   show(falls.rain,now.rain);show(falls.splash,now.rain);show(falls.snow,now.snow);show(falls.petal,Math.max(now.petal*.5,blossom?1-now.rain-now.snow:0));show(falls.leaf,now.leaf);for(const k of ['fly','lantern','flutter','glint','litter','carpet','fluff'])show(falls[k],now[k]);
   falls.snow.material.uniforms.uSize.value=.1+.05*now.wind;falls.snow.material.uniforms.uColor.value.setRGB(dim,dim,1-now.night*.3);falls.rain.material.uniforms.uAlpha.value=.5-.2*now.night;
   // The mist hangs outside: the far half of the island pales, what is looked at
   // hardly does. The air of a room stays clear for whoever walks inside it, and
   // `room` goes to 1 for them.
   room+=((indoors()?1:0)-room)*Math.min(1,dt*2.4);
   const veil=Math.sqrt(mist),near=mix(Math.max(far*.8,2.5),far+14,room);
   scene.fog.near=mix(far*1.5+40,near,veil);scene.fog.far=mix(far*6+400,near+mix(14+far,60,room),Math.sqrt(veil));
  },
  // Under the loading screen: the pictures of the clouds and, at night, the universe.
  async ready(){await yonder.ready();await stream.ready();if(cpu)return bodies.ready();await fauna.ready();await Promise.race([Promise.all([field.ready(),bodies.ready()]),new Promise(done=>setTimeout(done,4000))])},
  restore(){bodies.lost();envKey=skyKey='';if(now)settle()},
  end(){env?.dispose();skyTexture?.dispose();sheet?.end();for(const o of bits){o.geometry.dispose();o.material.dispose()}bodies.end();field?.end();fauna.end();stream.end();yonder.end();for(const o of [bow,spark])if(o){o.geometry?.dispose?.();o.material.map?.dispose();o.material.dispose()}outside.cover.value=outside.wet.value=outside.fallen.value=0}
 };
}
const size2=new T.Vector2();

// ---- Where the sky can reach -------------------------------------------------------
// Red says that a spot of a floor lies under a roof, green how high the house
// is there. It shares its place in the world with the map of the lamps.
const fine=4;
export function roofPicture(home,rows,box,rooms){
 const W=Math.round(box.w*fine),D=Math.round(box.d*fine),data=new Uint8Array(W*D*rows*4);
 for(let j=0;j<D;j++)for(let i=0;i<W;i++){
  const x=Math.floor(box.x+(i+.5)/fine),z=Math.floor(box.z+(j+.5)/fine),key=cell(x,z);let under=false,top=0;
  for(let f=rows-1;f>=0;f--){
   const inside=!!rooms[f]?.at(x+.5,z+.5)?.inside,k=((f*D+j)*W+i)*4;
   if(inside||under){data[k]=255;top=Math.max(top,(f+1)*storey+(under?0:1.1))}
   if(inside||home.floors[f]?.tiles.has(key)&&f)under=true
  }
  if(top)for(let f=0;f<rows;f++)data[((f*D+j)*W+i)*4+1]=Math.min(255,Math.round(top*8))
 }
 const t=new T.DataTexture(data,W,D*rows);t.magFilter=t.minFilter=T.NearestFilter;t.needsUpdate=true;return t
}
export const leafy=id=>!!items[id]?.tags.includes('plant');
