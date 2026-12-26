import * as T from './three.module.min.js?v=e697c6430add';
// Keep celestial objects in world space. The low horizon is intentional:
// a camera looking down over a floating island can still see it when tilted up.
const tau=Math.PI*2,clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),far=112;
const canvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;return map};
function round(g,s,stops,r=s/2){const q=g.createRadialGradient(s/2,s/2,0,s/2,s/2,r);for(const [at,c] of stops)q.addColorStop(at,c);g.fillStyle=q;g.fillRect(0,0,s,s)}
const sunFace=g=>{round(g,256,[[0,'#fffdf0'],[.45,'#fff3b8'],[.8,'#ffd965'],[.93,'#ffc648'],[.97,'#ffc64888'],[1,'#ffc64800']],122)};
const sunRays=g=>{
 g.translate(128,128);
 for(let i=0;i<16;i++){g.save();g.rotate(i*tau/16);const long=i%2?92:124,wide=i%2?6:9,q=g.createLinearGradient(0,-58,0,-long);q.addColorStop(0,'#ffe189');q.addColorStop(1,'#ffe18900');g.fillStyle=q;g.beginPath();g.moveTo(-wide,-56);g.quadraticCurveTo(0,-long-6,wide,-56);g.fill();g.restore()}
};
const moonFace=g=>{
 round(g,256,[[0,'#fffef6'],[.7,'#f3f1e2'],[.93,'#d9dcea'],[.97,'#d9dcea88'],[1,'#d9dcea00']],122);
 g.fillStyle='#c9cbdc66';for(const [x,y,r] of [[92,96,22],[150,70,13],[160,140,28],[104,168,15],[70,140,9],[186,100,9],[132,196,11]]){g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
 // The dark side, soft along its edge: a waxing moon.
 g.globalCompositeOperation='destination-out';const q=g.createRadialGradient(44,104,60,44,104,118);q.addColorStop(0,'#000');q.addColorStop(.86,'#000');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,256,256)
};
const glow=g=>round(g,256,[[0,'#ffffffcc'],[.18,'#ffffff77'],[.45,'#ffffff24'],[1,'#ffffff00']]);
const streak=(g,w,h)=>{const q=g.createLinearGradient(0,0,w,0);q.addColorStop(0,'#ffffff00');q.addColorStop(.85,'#dfe9ffcc');q.addColorStop(1,'#ffffff');g.fillStyle=q;g.beginPath();g.moveTo(0,h/2);g.lineTo(w-6,h*.2);g.arc(w-h/2,h/2,h*.32,-Math.PI/2,Math.PI/2);g.closePath();g.fill()};
const starV=`attribute vec2 pick;uniform float uTime,uPx,uAlpha;varying float vA,vBig;varying vec3 vC;
void main(){float t=uTime*(.5+pick.x*1.9)+pick.y*40.;vBig=smoothstep(.9,1.,pick.x);vA=uAlpha*(.5+.5*sin(t)*step(.35,pick.y)+.25);vC=mix(vec3(.8,.88,1.),vec3(1.,.93,.78),pick.y);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=uPx*(1.4+1.6*pick.y+6.5*vBig);}`;
const starF=`varying float vA,vBig;varying vec3 vC;
void main(){vec2 q=gl_PointCoord-.5;float l=length(q),k=mix(1.-smoothstep(.2,.5,l),max(1.-smoothstep(.02,.16,l),max((1.-smoothstep(0.,.035,abs(q.x))),(1.-smoothstep(0.,.035,abs(q.y))))*pow(max(0.,1.-l*2.),1.6)),vBig);if(k*vA<.01)discard;gl_FragColor=vec4(vC,k*vA);}`;
const lightsV='varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
const lightsF=`uniform float uTime,uAlpha;varying vec2 vUv;
vec3 veil(float x,float y,float t,vec3 low,vec3 high){
 float base=.3+.13*sin(x*.8+t*.13)+.06*sin(x*2.1-t*.21)+.025*sin(x*5.3+t*.3),u=y-base,ray=.55+.45*sin(x*9.+sin(x*2.3+t*.2)*3.+t*.25)*sin(x*3.7-t*.17);
 return mix(low,high,clamp(u*2.6,0.,1.))*smoothstep(0.,.05,u)*exp(-max(u,0.)*(3.4+2.*ray))*(.45+.75*ray);}
void main(){float x=vUv.x*16.,side=smoothstep(0.,.18,vUv.x)*(1.-smoothstep(.82,1.,vUv.x))*(1.-smoothstep(.75,1.,vUv.y));
 vec3 c=veil(x,vUv.y,uTime,vec3(.16,.95,.55),vec3(.5,.28,.95))+.7*veil(x*1.3+4.,vUv.y+.16,uTime*1.2,vec3(.12,.75,.85),vec3(.85,.3,.8));gl_FragColor=vec4(c*side*uAlpha,1.);}`;

export function orbs({group,low,cpu}){
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o}),all=[],color=new T.Color(),bright={blending:T.AdditiveBlending};
 const add=(o,order=-2)=>{o.visible=false;o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;group.add(o);all.push(o);return o};
 const sprite=(map,o,order)=>add(new T.Sprite(new T.SpriteMaterial(plain({map,...o}))),order);
 const shaded=(vertexShader,fragmentShader,uniforms,o)=>new T.ShaderMaterial(plain({vertexShader,fragmentShader,uniforms,...o}));
 let sun,moon,stars,fall,lights,start=0,next=0,from=null;
 if(cpu){
  // Flat pieces for the renderer that knows no sprites.
  const disc=(r,c,opacity,n=40)=>new T.Mesh(new T.CircleGeometry(r,n),new T.MeshBasicMaterial(plain({color:c,opacity,side:T.DoubleSide}))),beams=()=>{const p=[];for(let i=0;i<12;i++){const a=i*tau/12,q=(r,b)=>[Math.sin(a+b)*r,Math.cos(a+b)*r,0];p.push(...q(.56,-.12),...q(.56,.12),...q(i%2?.72:.86,0))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return new T.Mesh(g,new T.MeshBasicMaterial(plain({color:0xffdf7a,opacity:.9,side:T.DoubleSide})))};
  const set=(...parts)=>{const o=new T.Group();o.add(...parts);for(const [i,m] of parts.entries()){m.position.z=i*.01;m.raycast=()=>{}}return add(o)};
  sun={body:set(beams(),disc(.5,0xffcf52,1),disc(.43,0xffe78f,1))};moon={body:set(disc(.62,0x8fa4dd,.22),disc(.44,0xf1f0e2,1))}
 }else{
  const soft=canvas(256,256,glow);
  sun={haze:sprite(soft,{color:0xffe09a,...bright}),rays:sprite(canvas(256,256,sunRays),{}),body:sprite(canvas(256,256,sunFace),{}),flare:low?null:sprite(soft,{color:0xffd58a,depthTest:false,...bright},6)};
  moon={haze:sprite(soft,{color:0x9db4ff,...bright}),body:sprite(canvas(256,256,moonFace),{rotation:-.35})};
  const n=low?220:560,p=new Float32Array(n*3),pick=new Float32Array(n*2),rnd=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);
  for(let i=0;i<n;i++){const r=rnd()*tau,y=rnd()*1.5-.68,c=Math.sqrt(Math.max(.05,1-y*y));p.set([Math.sin(r)*c*118,y*118,Math.cos(r)*c*118],i*3);pick.set([rnd(),rnd()],i*2)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('pick',new T.BufferAttribute(pick,2));
  stars=add(new T.Points(g,shaded(starV,starF,{uTime:{value:0},uPx:{value:1},uAlpha:{value:0}})),-3);
  fall=sprite(canvas(256,16,streak),bright,-2);
  if(!low){
   const veil=new T.CylinderGeometry(122,122,95,48,1,true,.48,5.3);
   lights=add(new T.Mesh(veil,shaded(lightsV,lightsF,{uTime:{value:0},uAlpha:{value:0}},{...bright,side:T.BackSide})),-3);
   lights.position.y=9
  }
 }
 const facing=new T.Vector3(),centre=new T.Vector3();let shown=false;
 // The sprite faces the lens but its centre and radius never depend on the camera.
 function place(o,size,camera){
  o.position.copy(centre);o.scale.set(size,size,1);
  if(cpu)o.quaternion.copy(camera.quaternion)
 }
 return {
  // Where the sun or the moon is seen, or null.
  get facing(){return shown?facing:null},
  // n: the light of nest-sky.js, with `aurora` and `hot` from the season.
  update(n,{t,camera,px,still}){
   const clear=clamp(1-n.grey*1.15),night=clamp((n.night-.5)*3),day=clamp((.5-n.night)*3);
   const high=n.y/Math.hypot(n.x,n.y,n.z),elevation=.012+.07*clamp((high-.2)/.6);
   centre.set(n.x,elevation*Math.hypot(n.x,n.z),n.z).normalize().multiplyScalar(far);
   const size=n.night>.5?8.2:9.2+1.2*n.hot;
   const show=(o,k)=>{if(!o)return;o.visible=k>.02;if(!cpu)o.material.opacity=k};
   const lit=clear*day,dark=clear*night;
   show(sun.body,cpu?lit>.4?1:0:lit);show(moon.body,cpu?dark>.4?1:0:dark);
   if(sun.body.visible)place(sun.body,size,camera);if(moon.body.visible)place(moon.body,size,camera);
   shown=lit>.3||dark>.3;if(shown)facing.copy(centre).sub(camera.position).normalize();
   if(cpu)return;
   show(sun.haze,lit*.85);show(sun.rays,lit*.95);show(sun.flare,lit*(.13+.05*n.hot));show(moon.haze,dark*.5);
   const breath=still?0:Math.sin(t*.7);
   if(lit>.02){
    place(sun.haze,size*(3.6+.15*breath));place(sun.rays,size*(1.92+.06*breath));sun.rays.material.rotation=still?0:t*.05;if(sun.flare)place(sun.flare,size*7.5);
    // The lower the sun, the redder it burns.
    const red=clamp((.62-high)/.35);sun.body.material.color.setRGB(1,1-.24*red,1-.5*red);sun.rays.material.color.copy(sun.body.material.color);sun.haze.material.color.setHex(0xffe09a).lerp(color.setHex(0xff9a5c),red)
   }
   if(moon.haze.visible)place(moon.haze,size*3.4);
   const s=stars.material.uniforms;s.uAlpha.value=n.night*clear;stars.visible=s.uAlpha.value>.02;s.uTime.value=still?0:t%3600;s.uPx.value=px;
   if(lights){
    const u=lights.material.uniforms,k=n.aurora*night*clamp(1.15-n.grey);u.uAlpha.value=k*.8;lights.visible=k>.02;
    if(lights.visible)u.uTime.value=still?0:t%3600
   }
   // Now and then a shooting star, more of them in summer.
   if(dark>.5&&!still){
    if(!next)next=t+3+Math.random()*6;
    if(t>next){start=t;next=t+(n.hot>.5?5:9)+Math.random()*10;from=Math.random()*tau}
    const u=(t-start)/.95;fall.visible=from!==null&&u<1;
    if(fall.visible){
     const turn=from+.56*u;
     fall.position.set(Math.sin(turn)*far,28-u*42,Math.cos(turn)*far);
     fall.scale.set(16,.75,1);fall.material.rotation=Math.PI+.62;fall.material.opacity=Math.sin(Math.PI*u)*dark
    }
   }else{next=0;fall.visible=false}
  },
  end(){for(const o of all)o.traverse(q=>{if(!q.isSprite)q.geometry?.dispose();q.material?.map?.dispose();q.material?.dispose()})}
 }
}
