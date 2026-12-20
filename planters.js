import * as T from './three.module.min.js?v=dbc1a91abdb4';
import {studio} from './models.js?v=dbc1a91abdb4';
import {software} from './render.js?v=dbc1a91abdb4';

// Bake small, orthographic 3D stills on demand. A full five-tier garden
// reuses the same still for every identical seedling, even on CPU.
const cache=new Map();
function still(key,make){
 if(cache.has(key))return cache.get(key);
 const canvas=document.createElement('canvas'),renderer=software(canvas,true,36864);
 renderer.setSize(156,156);
 const scene=new T.Scene(),kit=studio();
 const cam=new T.OrthographicCamera(-1,1,1,-1,.01,20);
 cam.position.set(0,2.65,9);cam.lookAt(0,0,0);
 make(scene,kit);renderer.render(scene,cam);
 const url=canvas.toDataURL();kit.dispose(scene);renderer.dispose();
 if(cache.size>=72)cache.delete(cache.keys().next().value);
 cache.set(key,url);return url
}
// One Blender sheet per terrace. Share it across plots, visits and upgrades.
export function potStyle(t,{style=0,rank=0}={}){
 return 'background:url(art/planters-'+t+'.webp) '+style*100/3+'% '+rank*100/3+'% / 400% 400% no-repeat'
}
export function sprout(crop,phase){
 return still('seed'+crop%4+phase,(scene,{bar,ball,carve})=>{
  const height=phase==='shoot'?.03:.58;
  bar(scene,[0,-.9,0],[0,height,0],.052,0x478b46);
  for(let j=0;j<(height<.1?2:6);j++){
   const sign=j%2?1:-1,y=height-.22-Math.floor(j/2)*.39;
   const leaf=carve(scene,'leaf',[0x6fb946,0x509847,0x87cd53,0x419a65][(j+crop)%4],0,y-.18,j%3*.065);
   leaf.rotation.z=-sign*1.07;leaf.scale.set(sign*.71,.91,.77)
  }
  if(phase==='bloom'){
   for(let i=0;i<6;i++)ball(scene,.22*Math.cos(i*1.047),.49+.22*Math.sin(i*1.047),.21,.16,.16,.115,crop%2?0xffadbc:0xfff4d9,9);
   ball(scene,0,.49,.29,.15,.15,.116,0xffb62d)
  }
 })
}

// The same cultivar is visible on the pot, in the seed tray and in the index.
export function produce(i){return 'art/fruit-'+i+'.webp'}
