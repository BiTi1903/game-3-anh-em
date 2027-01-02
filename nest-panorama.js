import * as T from './three.module.min.js?v=8775b02ae7a1';
import {plainSigns} from './nest-signs.js?v=8775b02ae7a1';
// The universe around Tổ Ấm without a graphics chip: two paintings of everything that
// nest-cosmos.js shows, one of the night and one of the day (scripts/nest-space.mjs draws
// them), on a ball around the eye, with sharp stars and the planets in front of it.
const wide=2048,tall=1024,far=150;
export const load=src=>new Promise((done,no)=>{const o=new Image();o.onload=()=>done(o);o.onerror=no;o.src=src});
function ball(){
 const n=48,m=24,p=[],u=[],idx=[];
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,b=j/m*Math.PI;p.push(Math.sin(a)*Math.sin(b),Math.cos(b),Math.cos(a)*Math.sin(b));u.push(i/n,1-j/m);if(i<n&&j<m){const q=j*(n+1)+i;idx.push(q,q+1,q+n+1,q+1,q+n+2,q+n+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(p.map(v=>-v),3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(idx);g.scale(far,far,far);g.computeBoundingSphere();return g
}
export function painted({add,all,orbits,toward,renderer,rnd}){
 const plain=o=>new T.MeshBasicMaterial({fog:false,toneMapped:false,side:T.DoubleSide,...o});
 const dome=add(new T.Mesh(ball(),plain({})),-9),p=[],tau=Math.PI*2;
 // The stars are small diamonds in one piece.
 for(let i=0;i<620;i++){const at=toward(rnd()*tau,rnd()*2.1-1.35).multiplyScalar(120),r=.12+.5*rnd()**5,side=new T.Vector3(0,1,0).cross(at).normalize().multiplyScalar(r),up=at.clone().cross(side).normalize().multiplyScalar(r),q=(a,b)=>p.push(at.x+side.x*a+up.x*b,at.y+side.y*a+up.y*b,at.z+side.z*a+up.z*b);q(1,0);q(-1,0);q(0,1);q(1,0);q(0,-1);q(-1,0)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();
 const stars=add(new T.Mesh(g,plain({color:0xf2f5ff,transparent:true,depthWrite:false})),-8),square=new T.PlaneGeometry(1,1),worlds=[],zodiac=plainSigns({add});
 let paper=null,art=null,wait=null,key='',ended=false,lost=false,shown='';
 const get=()=>wait||=Promise.all(['art/nest-night.webp','art/nest-day.webp','art/nest-worlds.webp','art/nest-signs.webp'].map(load)).then(list=>{
  if(ended)return;paper=document.createElement('canvas');paper.width=wide;paper.height=tall;
  const s=list[2].width/3,size=288,maps=new Map(),map=k=>{if(!maps.has(k)){const c=document.createElement('canvas');c.width=c.height=size;c.getContext('2d').drawImage(list[2],k%3*s,Math.floor(k/3)*s,s,s,0,0,size,size);maps.set(k,new T.CanvasTexture(c))}return maps.get(k)};
  for(const [k,at,size] of orbits){const o=add(new T.Mesh(square,plain({map:map(k),transparent:true,depthWrite:false})),-7);o.userData={at:at.clone().multiplyScalar(110),low:at.y<0};o.scale.setScalar(size*1.54);worlds.push(o)}
  zodiac.figures(list[3]);art=list
 }).catch(()=>{lost=true});
 // Night and day run into each other in a few steps, and grey weather lies over both.
 function mix(n,dark){
  const night=Math.round(dark*8)/8,grey=Math.round(Math.min(1,n.grey*1.05)*6)/6,warm=n.night>.98||n.night<.02?0:Math.round(4*(1-Math.abs(n.night*2-1)))/4,now=[night,grey,warm].join();
  if(now===key)return;key=now;const c=paper.getContext('2d',{willReadFrequently:true});
  c.globalAlpha=1;c.drawImage(art[1],0,0,wide,tall);if(night){c.globalAlpha=night;c.drawImage(art[0],0,0,wide,tall)}
  if(warm){const w=c.createLinearGradient(0,0,0,tall);w.addColorStop(.2,'#ff9a6400');w.addColorStop(.46,'#ffb27a');w.addColorStop(.75,'#d668a000');c.globalAlpha=warm*.55;c.fillStyle=w;c.fillRect(0,0,wide,tall)}
  if(grey){c.globalAlpha=grey*.9;c.fillStyle='#'+new T.Color(n.low).lerp(new T.Color(n.sky),.6).getHexString();c.fillRect(0,0,wide,tall)}
  c.globalAlpha=1;dome.material.map?.dispose();const map=new T.CanvasTexture(paper);map.userData.soft=true;dome.material.map=map;shown=''
 }
 return {
  ready:()=>get(),
  // The paintings are on their way: a still view waits for them.
  get busy(){return !lost&&!shown},
  update(n,{dark,camera,lots}){
   if(!art){get();return}
   const bare=n.grey<.45;mix(n,dark);dome.visible=true;stars.visible=bare&&dark>.45;
   for(const o of worlds)o.visible=bare&&(o.userData.low||dark>.5);
   for(const o of [dome,stars])o.position.copy(camera.position);
   for(const o of worlds)if(o.visible){o.position.copy(camera.position).add(o.userData.at);o.lookAt(camera.position)}
   const here=!!lots&&bare;zodiac.show(here);if(here&&zodiac.place(lots))shown='';
   const now=[key,here,stars.visible,bare,dark>.5].join();if(now!==shown){shown=now;renderer?.backdrop?.([dome,stars,...worlds,...zodiac.meshes])}
  },
  end(){ended=true;renderer?.backdrop?.([]);for(const o of all){o.geometry.dispose();o.material.map?.dispose();o.material.dispose()}}
 }
}
