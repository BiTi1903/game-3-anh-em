import * as T from './three.module.min.js?v=5027aef10d0d';
import {cosmos} from './nest-cosmos.js?v=5027aef10d0d';
import {aurora,mist} from './nest-aurora.js?v=5027aef10d0d';
import {whirl} from './nest-whirl.js?v=5027aef10d0d';
import {signs} from './nest-signs.js?v=5027aef10d0d';
import {starway} from './nest-starway.js?v=5027aef10d0d';
import {falls} from './nest-falls.js?v=5027aef10d0d';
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
export function orbs({group,low,cpu,renderer}){
 const plain=o=>({transparent:true,depthWrite:false,fog:false,toneMapped:false,...o}),all=[],color=new T.Color(),bright={blending:T.AdditiveBlending};
 const add=(o,order=-2)=>{o.visible=false;o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;group.add(o);all.push(o);return o};
 const sprite=(map,o,order)=>add(new T.Sprite(new T.SpriteMaterial(plain({map,...o}))),order);
 let sun,moon,noise=null,lights=null,deepest=null,zodiac=null,springs=null,stream=null;
 if(cpu){
  // Flat pieces for the renderer that knows no sprites.
  const disc=(r,c,opacity,n=40)=>new T.Mesh(new T.CircleGeometry(r,n),new T.MeshBasicMaterial(plain({color:c,opacity,side:T.DoubleSide}))),beams=()=>{const p=[];for(let i=0;i<12;i++){const a=i*tau/12,q=(r,b)=>[Math.sin(a+b)*r,Math.cos(a+b)*r,0];p.push(...q(.56,-.12),...q(.56,.12),...q(i%2?.72:.86,0))}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return new T.Mesh(g,new T.MeshBasicMaterial(plain({color:0xffdf7a,opacity:.9,side:T.DoubleSide})))};
  const set=(...parts)=>{const o=new T.Group();o.add(...parts);for(const [i,m] of parts.entries()){m.position.z=i*.01;m.raycast=()=>{}}return add(o)};
  sun={body:set(beams(),disc(.5,0xffcf52,1),disc(.43,0xffe78f,1))};moon={body:set(disc(.62,0x8fa4dd,.22),disc(.44,0xf1f0e2,1))}
 }else{
  const soft=canvas(256,256,glow);
  sun={haze:sprite(soft,{color:0xffe09a,...bright}),rays:sprite(canvas(256,256,sunRays),{}),body:sprite(canvas(256,256,sunFace),{}),flare:low?null:sprite(soft,{color:0xffd58a,depthTest:false,...bright},6)};
  moon={haze:sprite(soft,{color:0x9db4ff,...bright}),body:sprite(canvas(256,256,moonFace),{rotation:-.35})};
  noise=mist(low?128:256);lights=aurora({add,low,renderer,noise});deepest=whirl({add,low,noise});zodiac=signs({add,low});stream=starway({add,low,noise});springs=falls({add,low,noise})
 }
 const deep=cosmos({group,low,cpu,renderer});
 const facing=new T.Vector3(),centre=new T.Vector3(),way=new T.Vector3();let shown=false;
 // The sprite faces the lens but its centre and radius never depend on the camera.
 function place(o,size,camera){
  o.position.copy(centre);o.scale.set(size,size,1);
  if(cpu)o.quaternion.copy(camera.quaternion)
 }
 return {
  // Where the sun or the moon is seen, or null.
  get facing(){return shown?facing:null},
  // n: the light of nest-sky.js, with `aurora` and `hot` from the season.
  // open: a true sky, not the plain one of a room of guests. lots: the islands, the player's
  // first. season: whose colours the aurora wears. scale: pixels of a thing one metre away.
  update(n,{t,dt,camera,px,still,open=true,lots=[],season='ha',scale=600,sign}){
   const clear=clamp(1-n.grey*1.15),night=clamp((n.night-.5)*3),day=clamp((.5-n.night)*3);
   const high=n.y/Math.hypot(n.x,n.y,n.z),elevation=.012+.07*clamp((high-.2)/.6);
   centre.set(n.x,elevation*Math.hypot(n.x,n.z),n.z).normalize().multiplyScalar(far);
   const size=n.night>.5?8.2:9.2+1.2*n.hot;
   const show=(o,k)=>{if(!o)return;o.visible=k>.02;if(!cpu)o.material.opacity=k};
   const lit=clear*day,dark=clear*night;
   show(sun.body,cpu?lit>.4?1:0:lit);show(moon.body,cpu?dark>.4?1:0:dark);
   if(sun.body.visible)place(sun.body,size,camera);if(moon.body.visible)place(moon.body,size,camera);
   shown=lit>.3||dark>.3;if(shown)facing.copy(centre).sub(camera.position).normalize();
   deep.update(n,{lots:open?lots:null,t,dt,camera,px,still,sun:way.copy(centre).normalize(),dark:n.night*clamp(1.04-n.grey*.86)});
   if(cpu)return;
   show(sun.haze,lit*.85);show(sun.rays,lit*.95);show(sun.flare,lit*(.13+.05*n.hot));show(moon.haze,dark*.5);
   const breath=still?0:Math.sin(t*.7);
   if(lit>.02){
    place(sun.haze,size*(3.6+.15*breath));place(sun.rays,size*(1.92+.06*breath));sun.rays.material.rotation=still?0:t*.05;if(sun.flare)place(sun.flare,size*7.5);
    // The lower the sun, the redder it burns.
    const red=clamp((.62-high)/.35);sun.body.material.color.setRGB(1,1-.24*red,1-.5*red);sun.rays.material.color.copy(sun.body.material.color);sun.haze.material.color.setHex(0xffe09a).lerp(color.setHex(0xff9a5c),red)
   }
   if(moon.haze.visible)place(moon.haze,size*3.4);
   // Clouds dim the aurora but hardly ever put it out. By day the veils need a clear sky.
   const here=open?1:0,polar=here*n.aurora*night*clamp(1.2-n.grey),silk=here*lit*clamp(n.power*.6)*.85;
   lights.update({t,dt,camera,night:polar,day:silk,season,still,lots});
   const under=here*Math.max(n.night*clamp(1.1-n.grey)*.85,(1-n.night)*clamp(1.1-n.grey)*(1-n.fog)*.4);
   deepest.update({t,dt,night:under,scale,still});stream.update({t,dt,show:under,still});
   zodiac.update({t,dt,lots,night:here*Math.max(dark,lit*(sign?.8:.22)),still});
   springs.update({t,lots,night:n.night,dim:(1-.3*n.grey)*clamp(.35+n.power*.5),cold:n.cover,still})
  },
  // The colour that the aurora throws on the land, or null.
  get glow(){return lights?.glow||null},
  moved(dx,dz){deepest?.moved(dx,dz);zodiac?.moved(dx,dz);stream?.moved(dx,dz)},
  get busy(){return !!deep.busy},
  ready:()=>deep.ready(),lost(){deep.lost?.();lights?.lost()},
  end(){deep.end();lights?.end();zodiac?.end();noise?.dispose();for(const o of all)o.traverse(q=>{if(!q.isSprite)q.geometry?.dispose();q.material?.map?.dispose();q.material?.dispose()})}
 }
}
