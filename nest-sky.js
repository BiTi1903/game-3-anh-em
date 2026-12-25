import * as T from './three.module.min.js?v=41085aa81d43';
import {hours,lamps,outside,surroundings} from './nest-paint.js?v=41085aa81d43';
import {glare} from './nest-motion.js?v=41085aa81d43';
import {kit} from './nest-kit.js?v=41085aa81d43';
import {items} from './nest-data.js?v=41085aa81d43';
import {cell,storey} from './nest-rules.js?v=41085aa81d43';
import {airNow,partOf} from './nest-weather.js?v=41085aa81d43';
// Sun, moon, clouds, rain, snow and fog around a home. nest-weather.js says
// what the sky is like; this file turns it into light and draws what falls.
const tau=Math.PI*2,mix=(a,b,u)=>a+(b-a)*u,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),soft=u=>u*u*(3-2*u);
const quiet=globalThis.matchMedia?.('(prefers-reduced-motion:reduce)');

// ---- What each sky looks like --------------------------------------------------
// The light of the day, hour by hour. The three named hours sit in it unchanged.
const {sang,chieu,toi}=hours,dawn={sky:0x8fb0e6,low:0xffdcc4,sun:0xffc79a,power:1.25,over:0xe6dcf0,under:0xc9b0a0,fill:.72,at:[11,5.5,9],lamp:.7,glow:.95};
const dusk={sky:0x54487f,low:0xf0a48c,sun:0xff9c74,power:.5,over:0xb59acb,under:0x7d6474,fill:.55,at:[-14,4,5],lamp:1.15,glow:1.25};
const day=[[0,toi],[4.6,toi],[6,dawn],[8,{...sang,at:[6,11,10]}],[11,{...sang,at:[-2,15,9]}],[14,sang],[15.8,sang],[17.5,chieu],[18.5,dusk],[19.4,toi],[24,toi]];
const kinds={
 nang:{},
 may:{grey:.6,top:0x9db1c1,low:0xd3dee6,power:.58,fill:1.12,cloud:.45,lamp:.2,glow:.2},
 mua:{grey:.95,top:0x8ea6b8,low:0xc8d6de,power:.44,fill:1.2,cloud:.75,lamp:.4,glow:.5,rain:.6,wet:1,wind:.12,fog:.1},
 giong:{grey:1,top:0x53656f,low:0x8c9ca6,power:.2,fill:.86,cloud:1,lamp:.75,glow:.8,rain:1,wet:1,wind:.45,fog:.22,storm:1},
 suong:{grey:.9,top:0xc0ccd4,low:0xe3e9ec,power:.42,fill:1.12,cloud:.2,lamp:.4,glow:.4,fog:1},
 tuyet:{grey:.7,top:0xb2c5d6,low:0xe4ebf2,power:.62,fill:1.06,cloud:.35,lamp:.35,glow:.4,snow:.42,cover:.86,wind:.1,fog:.08},
 bao:{grey:1,top:0x9cadbd,low:0xd0dbe4,power:.34,fill:1,cloud:.7,lamp:.65,glow:.7,snow:1,cover:1,wind:1,fog:.55}
};
const seasons={xuan:{petal:1},ha:{},thu:{autumn:1,leaf:1},dong:{cover:.5}};
const colours=['sky','low','sun','over','under'],numbers=['power','fill','lamp','glow','grey','cloud','rain','snow','wet','cover','wind','fog','storm','autumn','petal','leaf','night','x','y','z'],slow=new Set(['cover','wet','autumn']);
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
 if(grey){
  // Clouds dim whatever light there is. At night they are nearly black.
  out.sky=a.setHex(out.sky).lerp(b.setHex(k.top).multiplyScalar(light),grey).getHex();out.low=a.setHex(out.low).lerp(b.setHex(k.low).multiplyScalar(light),grey).getHex();
  out.sun=a.setHex(out.sun).lerp(b.setHex(0xe6eef4),grey*.8).getHex();out.over=a.setHex(out.over).lerp(b.setHex(0xd6e4ee).multiplyScalar(1-out.night*.5),grey*.8).getHex();
  out.power*=k.power;out.fill*=k.fill;out.lamp+=k.lamp*(1-out.night*.7);out.glow+=k.glow*(1-out.night*.7)
 }
 for(const key of ['cloud','rain','snow','wet','wind','fog','storm'])out[key]=k[key]||0;
 out.grey=grey;out.cover=Math.max(k.cover||0,out.wet?0:s.cover||0);
 const dry=!out.rain&&!out.snow&&sky!=='suong';
 out.autumn=s.autumn||0;out.petal=dry?(s.petal||0)*(1-out.night*.6):0;out.leaf=dry?s.leaf||0:0;
 return out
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
const flakeV=shared+`uniform float uSize,uKind,uPx;varying float vTurn;varying float vPick;
void main(){float r=seed.w*6.283;vec3 p;float s=uSize*(.6+.8*fract(seed.w*7.31));vPick=fract(seed.w*13.7);vTurn=0.;
 if(uKind<.5)p=place(vec3(.75+.5*seed.w,.7+.6*seed.w,.75+.5*seed.w))+vec3(sin(uTime*1.3+r),0.,cos(uTime*1.1+r))*.16;
 else if(uKind<1.5){p=place(vec3(1.,.6+.7*seed.w,1.))+vec3(sin(uTime*.9+r),.25*sin(uTime*1.7+r),cos(uTime*.8+r))*.7;vTurn=uTime*(1.+seed.w*2.)+r;}
 else if(uKind<2.5)p=vec3(uMid.x+(seed.x-.5)*uBox.x+sin(uTime*.5+r)*.9,.4+seed.y*2.6+sin(uTime*.9+r*3.)*.3,uMid.z+(seed.z-.5)*uBox.z+cos(uTime*.43+r)*.9);
 else{float n=floor(uTime*1.7+seed.w*9.),u=fract(uTime*1.7+seed.w*9.);p=vec3(fract(seed.x+n*.618)-.5,0.,fract(seed.z+n*.755)-.5)*uBox;p.xz+=floor(uMid.xz/2.)*2.;p.y=.03;s*=.3+u;vTurn=u;}
 vA=step(seed.w,uAmount)*dry(p)*edge(p);if(uKind>1.5&&uKind<2.5)vA*=.35+.65*pow(.5+.5*sin(uTime*1.9+r*5.),2.);if(uKind>2.5)vA*=1.-vTurn;else vA*=step(0.,p.y);
 vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;gl_PointSize=vA<.01?0.:max(1.5,s*uPx/-m.z);}`;
const flakeF=`uniform vec3 uColor,uOther;uniform float uAlpha,uKind;varying float vA,vTurn,vPick;
void main(){vec2 q=gl_PointCoord-.5;float k;
 if(uKind>.5&&uKind<1.5){float c=cos(vTurn),s=sin(vTurn);q=mat2(c,-s,s,c)*q;q.y*=1.6+.9*sin(vTurn*1.7);k=1.-smoothstep(.36,.48,length(q));}
 else if(uKind>2.5){float d=length(vec2(q.x,q.y*2.));k=smoothstep(.3,.38,d)*(1.-smoothstep(.42,.5,d));}
 else k=1.-smoothstep(uKind>1.5?.02:.2,.5,length(q));
 if(k*vA<.01)discard;gl_FragColor=vec4(mix(uColor,uOther,vPick),k*vA*uAlpha);}`;

export function heavens({scene,extras,renderer,paint,low,cpu,canvas,sun,sky,lot,storeys,home,goal,view,say,changed}){
 let look={hour:'sang',sky:'nang',season:'ha'},calm=false,was=null,now=null,want=null,next=0,seenAir='',flash=0,bolt=0,later=0,blossom=false,rainbowUntil=0,envKey='',skyKey='',shine=1;
 const moved=new T.Vector3(),fall=new T.Vector3(),v=new T.Vector3();
 // The picture behind everything.
 const backdrop=document.createElement('canvas');backdrop.width=8;backdrop.height=256;
 const pen=backdrop.getContext('2d'),css=c=>'#'+c.toString(16).padStart(6,'0');let skyTexture=null,env=null;
 if(!cpu)scene.fog=new T.Fog(0xffffff,900,1000);
 const group=new T.Group();extras.add(group);
 // ---- Clouds ------------------------------------------------------------------
 let isles=[];const clouds=new T.Group();group.add(clouds);const puffMat=low?new T.MeshLambertMaterial({color:0xffffff,transparent:true,opacity:.9}):new T.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.9,envMapIntensity:1.1});
 {
  const puff=[];for(let i=0;i<3;i++){const g=kit(20+i);g.crown(0,0,0,[[0,0,0,1.1],[1.1,-.12,.1,.8],[-1.15,-.15,0,.85],[.45,.35,-.2,.75],[-.5,.3,.2,.7],[1.9,-.3,0,.45]],0xffffff,10);puff.push(g.finish(false).solid)}
  for(let i=0;i<13;i++)clouds.add(new T.Mesh(puff[i%3],puffMat))
 }
 // ---- Stars, sun and moon, rainbow, lightning ------------------------------------
 let stars=null,disc=null,bow=null,spark=null;const rnd=(n=>()=>(n=n*16807%2147483647)/2147483647)(77);
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o});
 if(!cpu){
  const n=low?170:420,p=new Float32Array(n*3);
  for(let i=0;i<n;i++){const r=rnd()*tau,y=rnd()*1.35-.45,c=Math.sqrt(Math.max(.05,1-y*y));p.set([Math.sin(r)*c*118,y*118,Math.cos(r)*c*118],i*3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));stars=new T.Points(g,new T.PointsMaterial(plain({color:0xeaf0ff,size:low?1.6:2.2,sizeAttenuation:false,opacity:0})));
  const el=document.createElement('canvas');el.width=el.height=128;const c=el.getContext('2d'),shade=c.createRadialGradient(64,64,20,64,64,64);shade.addColorStop(0,'#fff');shade.addColorStop(.34,'#fffbe6');shade.addColorStop(.4,'#fff3c466');shade.addColorStop(1,'#fff3c400');c.fillStyle=shade;c.fillRect(0,0,128,128);
  const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;disc=new T.Sprite(new T.SpriteMaterial(plain({map})));disc.scale.setScalar(20);
  const ring=new T.RingGeometry(34,40,72,7,0,Math.PI),at=ring.attributes.position,rgb=[],hues=[0x8f6bd8,0x5f86e6,0x4fb6e2,0x62c98a,0xf2dc5c,0xf5a04e,0xe8615c];
  for(let i=0;i<at.count;i++){const u=(Math.hypot(at.getX(i),at.getY(i))-34)/6*6,k=Math.min(5,Math.floor(u));a.setHex(hues[k]).lerp(b.setHex(hues[k+1]),u-k);rgb.push(a.r,a.g,a.b)}
  ring.setAttribute('color',new T.Float32BufferAttribute(rgb,3));bow=new T.Mesh(ring,new T.MeshBasicMaterial(plain({vertexColors:true,opacity:0,side:T.DoubleSide})));
  spark=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial(plain({color:0xf4f6ff})));spark.geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(24*6),3));
  for(const o of [stars,disc,bow,spark]){o.visible=false;o.frustumCulled=false;o.raycast=()=>{};group.add(o)}
 }
 // ---- Rain, snow, petals, leaves and fireflies ------------------------------------
 const uniforms={uTime:{value:0},uRows:lamps.rows,uMapBox:lamps.box,uRoof:outside.map,uOpen:{value:0},uMid:{value:new T.Vector3()},uBox:{value:new T.Vector3(30,15,30)},uMoved:{value:moved},uPx:{value:600},uFall:{value:fall}};
 const bits=[];
 function bit(kind,n,size,color,other,alpha){
  const lines=kind===9,k=lines?2:1,seed=new Float32Array(n*k*4),tail=lines&&new Float32Array(n*2),g=new T.BufferGeometry();
  for(let i=0;i<n;i++){const s=[rnd(),rnd(),rnd(),(i+.5)/n];for(let j=0;j<k;j++){seed.set(s,(i*k+j)*4);if(lines)tail[i*2+j]=j}}
  g.setAttribute('position',new T.BufferAttribute(new Float32Array(n*k*3),3));g.setAttribute('seed',new T.BufferAttribute(seed,4));if(lines)g.setAttribute('tail',new T.BufferAttribute(tail,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:lines?rainV:flakeV,fragmentShader:lines?rainF:flakeF,uniforms:{...uniforms,uAmount:{value:0},uSize:{value:size},uKind:{value:kind},uColor:{value:new T.Color().setRGB(...color)},uOther:{value:new T.Color().setRGB(...other||color)},uAlpha:{value:alpha}}});
  const o=lines?new T.LineSegments(g,m):new T.Points(g,m);o.frustumCulled=false;o.visible=false;o.raycast=()=>{};o.renderOrder=4;group.add(o);bits.push(o);return o
 }
 const falls=cpu?null:{rain:bit(9,low?420:1300,0,[.86,.93,.98],null,.5),splash:bit(3,low?70:240,.26,[.92,.97,1],null,.55),snow:bit(0,low?520:1900,.1,[1,1,1],null,.95),petal:bit(1,low?40:90,.17,[1,.76,.84],[1,.9,.94],.95),leaf:bit(1,low?40:90,.22,[.86,.36,.1],[.95,.7,.18],.95),fly:bit(2,46,.2,[1,.89,.48],null,.95)};
 // Without a GPU the same weather is a sheet over the picture.
 let sheet=null;
 if(cpu&&canvas.after){sheet=document.createElement('div');sheet.className='nsAir';sheet.setAttribute('aria-hidden','true');sheet.innerHTML='<i></i><i></i>';canvas.after(sheet);
  const tile=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return 'url('+c.toDataURL()+')'};
  sheet.style.setProperty('--rain',tile(160,240,g=>{g.strokeStyle='#e6f2fb99';g.lineWidth=1.4;for(let i=0;i<20;i++){const x=rnd()*156,y=rnd()*210;g.beginPath();g.moveTo(x+3,y);g.lineTo(x,y+24);g.stroke()}}));
  sheet.style.setProperty('--snow',tile(200,240,g=>{g.fillStyle='#fff';for(let i=0;i<24;i++){g.globalAlpha=.5+.5*rnd();g.beginPath();g.arc(6+rnd()*188,6+rnd()*228,1.2+rnd()*2.2,0,tau);g.fill()}}))
 }
 // ---- Turning strengths into light --------------------------------------------------
 function apply(){
  const n=now,k=1+flash;
  const key=n.sky+','+n.low+','+Math.round(flash*20);
  if(key!==skyKey){
   skyKey=key;const lit=c=>flash?a.setHex(c).lerp(b.setHex(0xdfe8ff),flash*.45).getHex():c;
   if(cpu)scene.background=new T.Color(n.low).lerp(new T.Color(n.sky),.4);
   else{
    const g=pen.createLinearGradient(0,0,0,256);g.addColorStop(0,css(lit(n.sky)));g.addColorStop(.75,css(lit(n.low)));g.addColorStop(1,css(lit(n.low)));pen.fillStyle=g;pen.fillRect(0,0,8,256);
    if(!skyTexture){skyTexture=new T.CanvasTexture(backdrop);skyTexture.colorSpace=T.SRGBColorSpace}
    skyTexture.needsUpdate=true;scene.background=skyTexture;scene.fog.color.setHex(n.low)
   }
  }
  sun.color.setHex(n.sun);sun.intensity=n.power*k;sky.color.setHex(n.over);sky.groundColor.setHex(n.under);sky.intensity=n.fill*(low?1.7:1)*(1+flash*1.6);
  lamps.power.value=n.lamp*2.1;lamps.glow.value=n.glow;glare(n.glow);
  outside.cover.value=n.cover;outside.wet.value=n.wet;outside.fallen.value=n.autumn;
  puffMat.color.setHex(0xffffff).lerp(b.setHex(0x7d8a96),n.cloud*.75);
  if(!cpu&&!low){const shineNow=mix(.72,.5,n.night);if(Math.abs(shineNow-shine)>.004||shine===1){shine=shineNow;for(const m of Object.values(paint))if(m.isMaterial)m.envMapIntensity=shine}}
  if(sheet){
   const s=sheet.style;s.setProperty('--dark',(n.night*.42+n.storm*.16).toFixed(2));s.setProperty('--mist',(n.fog*.5).toFixed(2));s.setProperty('--lit',flash.toFixed(2));
   sheet.dataset.fall=n.rain>.05?'rain':n.snow>.05?'snow':'';sheet.dataset.hard=n.rain>.8||n.snow>.8?'1':''
  }
 }
 // The reflections cost a few pictures, so they follow the sky in large steps.
 function reflect(){
  if(low||cpu)return;const key=Math.round(now.night*3)+','+Math.round(now.grey*2)+','+a.setHex(now.low).getHSL({}).h.toFixed(1);if(key===envKey)return;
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
 let easing=false,sunAt='';
 function aim(at=performance.now(),jump=false){
  next=at+(cpu?20000:4000);was=airNow(look,{calm});want=airOf(was);blossom=!calm&&(home()?.items||[]).some(i=>['sakura','dao','mai'].includes(i.id));if(calm)want.petal=want.leaf=0;
  if(was.after&&!(rainbowUntil>at))rainbowUntil=at+1e9;else if(!was.after&&rainbowUntil>at+1e6)rainbowUntil=0;
  const words=was.sky+was.season+partOf(was.t);if(words!==seenAir){if(seenAir&&!jump)say?.({...was});seenAir=words}
  if(!now||jump){now={...want};easing=false;settle()}else easing=true
 }
 function settle(){apply();reflect();const key=[now.x,now.y,now.z].map(n=>n.toFixed(1)).join();if(key!==sunAt){sunAt=key;sunPlace()}changed()}
 function strike(){
  const p=spark.geometry.attributes.position,r=goal.yaw+Math.PI+(rnd()-.5)*1.1,far=46;let x=goal.x+Math.sin(r)*far,z=goal.z+Math.cos(r)*far,y=26;
  for(let i=0;i<24;i++){const X=x+(rnd()-.5)*3.4,Z=z+(rnd()-.5)*3.4,Y=y-2.1;p.setXYZ(i*2,x,y,z);p.setXYZ(i*2+1,X,Y,Z);x=X;y=Y;z=Z}p.needsUpdate=true
 }
 return {
  get look(){return look},get at(){return was},get now(){return now},
  // `null` as a season means none: rooms of guests have no snow or leaves.
  set(next,o={}){look={hour:'sang',sky:'nang',...next};if('calm' in o)calm=o.calm;aim(performance.now(),!!o.now||!now)},
  calm(on){if(calm!==on){calm=on;aim()}},
  after(){if(!cpu&&!quiet?.matches)rainbowUntil=performance.now()+30000},
  // The homes next door: a cloud that drifts there sinks below them.
  beside(list){isles=list},
  layClouds(){const r=lot().w*.8+7;clouds.children.forEach((m,i)=>{const a=i*2.4,d=r+((i*37)%11);const y=-7.5+((i*53)%9)*.95+(i%4?0:1);m.userData={a,d,y};m.position.set(Math.sin(a)*d,y,Math.cos(a)*d);m.scale.setScalar(1+((i*29)%7)/5);m.rotation.y=a})},
  sunPlace,
  // Does anything here need new pictures? A still sky lets the game rest.
  get busy(){return easing||flash>0||!cpu&&!!now&&(now.rain+now.snow+now.petal+now.leaf+now.night*(now.grey<.5?1:0)>.02||blossom)},
  tick(at,dt){
   if(!now)return;if(at>next)aim(at);
   if(easing){easing=blend(1-Math.exp(-dt*1.5));settle()}
   if(now.storm>.5&&!calm){
    if(!later)later=at+4000+Math.random()*7000;
    if(at>later){later=at+6000+Math.random()*11000;bolt=at;if(spark){strike();spark.visible=true}say?.('thunder')}
    // One soft swell of light. Never a flicker.
    const u=(at-bolt)/520,f=bolt&&u<1&&!quiet?.matches?(1-u)**2*Math.min(1,u*9):0;if(f||flash){flash=f;apply();changed(true)}if(spark&&u>.4)spark.visible=false
   }else{later=0;if(flash){flash=0;apply();changed(true)}if(spark)spark.visible=false}
  },
  // Once a drawn frame.
  drift(t,dt,camera,tall){
   for(const m of clouds.children){const u=m.userData;const x=m.position.x=Math.sin(u.a+t*.008)*u.d,z=m.position.z=Math.cos(u.a+t*.008)*u.d;m.position.y=u.y-7*Math.max(0,...isles.map(n=>Math.min(1,(n.r-Math.hypot(x-n.x,z-n.z))/4)))}
   if(cpu||!now)return;
   const rain=now.rain>.02,mist=now.fog,far=Math.hypot(camera.position.x-goal.x,camera.position.y-goal.y,camera.position.z-goal.z);
   fall.set(now.wind*7,-13,now.wind*3);const speed=rain?1:0;
   moved.x+=dt*(rain?fall.x:.25+now.wind*5.4);moved.y+=dt*(rain?fall.y:now.snow>.02?-1.1-now.wind*1.6:-.5);moved.z+=dt*(rain?fall.z:.1+now.wind*2.2);if(speed)fall.normalize();
   uniforms.uTime.value=t%3600;uniforms.uOpen.value=view.out?1:0;uniforms.uMid.value.set(goal.x,6.5,goal.z);const l=lot(),w=Math.ceil(Math.min(Math.max(l.w,l.d)+10,Math.max(18,far*1.15))/8)*8;uniforms.uBox.value.set(w,15,w);
   uniforms.uPx.value=renderer.getDrawingBufferSize(size2).y*camera.projectionMatrix.elements[5]*.5;
   const dim=1-now.night*.45,show=(o,k)=>{o.visible=k>.02;o.material.uniforms.uAmount.value=k};
   show(falls.rain,now.rain);show(falls.splash,now.rain);show(falls.snow,now.snow);show(falls.petal,Math.max(now.petal*.5,blossom?1-now.rain-now.snow:0));show(falls.leaf,now.leaf);show(falls.fly,now.night*(now.grey<.5&&!now.snow&&now.cover<.4?1:0));
   falls.snow.material.uniforms.uSize.value=.1+.05*now.wind;falls.snow.material.uniforms.uColor.value.setRGB(dim,dim,1-now.night*.3);falls.rain.material.uniforms.uAlpha.value=.5-.2*now.night;
   const veil=Math.sqrt(mist);scene.fog.near=mix(far*1.5+40,far*.34,veil);scene.fog.far=mix(far*6+400,far*1.95+4,Math.sqrt(veil));
   const clear=1-now.grey;stars.material.opacity=now.night*clear;stars.visible=stars.material.opacity>.02;
   disc.position.copy(v.set(now.x,now.y,now.z).normalize()).setY(.1+.05*v.y).multiplyScalar(110);disc.position.x*=-1;disc.position.z=-Math.abs(disc.position.z);disc.material.opacity=clear*.9;disc.scale.setScalar(now.night>.5?13:20);disc.visible=clear>.05;
   const arc=rainbowUntil>performance.now()&&!now.rain&&now.night<.3&&now.grey<.7?.3:0;bow.material.opacity+=(arc-bow.material.opacity)*Math.min(1,dt*.6);bow.visible=bow.material.opacity>.01;
   if(bow.visible){bow.scale.setScalar(.68);bow.position.set(goal.x-Math.sin(goal.yaw)*42,-10,goal.z-Math.cos(goal.yaw)*42);bow.rotation.y=goal.yaw}
  },
  restore(){envKey=skyKey='';if(now)settle()},
  end(){env?.dispose();skyTexture?.dispose();sheet?.remove();for(const o of bits){o.geometry.dispose();o.material.dispose()}for(const o of [stars,disc,bow,spark])if(o){o.geometry?.dispose?.();o.material.map?.dispose();o.material.dispose()}outside.cover.value=outside.wet.value=outside.fallen.value=0}
 };
}
const size2=new T.Vector2();

// ---- Where the sky can reach -------------------------------------------------------
// Red says that a spot of a floor lies under a roof, green how high the house
// is there. It shares its place in the world with the map of the lamps.
const fine=3;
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
