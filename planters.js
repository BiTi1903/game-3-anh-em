import * as T from './three.module.min.js?v=8dd2139d2fd3';
import {studio,group} from './models.js?v=8dd2139d2fd3';
import {software} from './render.js?v=8dd2139d2fd3';

// Bake small, orthographic 3D stills on demand. A full five-tier garden
// reuses the same still for every identical pot or seedling, even on CPU.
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
export function potImage(t,{style=0,rank=0}={}){
 if(!style&&!rank)return 'art/ceramic-'+t+'.webp';
 return still('pot'+t+style+rank,(scene,{cyl,ring,ball,carve})=>{
  const body=[0xcd6745,0xde698e,0xd7933d,0x419fbe,0x9357ad][t];
  const trim=[0xffdd9e,0x99e3bb,0xebb5ff,0xffe396][style];
  const pot=group(scene,0,-.09,0);
  carve(pot,'vessel',body);
  cyl(pot,0,.495,0,.70,.02,0x573322,.7,24);
  ring(pot,0,.49,0,.745,.048,trim,true,24);
  ring(pot,0,-.37,0,.60,.045,trim,true,24);
  for(let j=0;j<rank;j++)ring(pot,0,.29-j*.066,0,.709-j*.007,.024,0xffd455,true,22);
  for(let j=-2;j<=2;j++){
   const g=group(pot);g.rotation.y=j*.62;
   if(style===1){
    for(let i=0;i<2;i++)ball(g,(i-.5)*.11,-.041,.742,.059,.127,.027,trim,8).rotation.z=(i-.5)*1.21
   }else if(style===2){
    for(let i=0;i<5;i++)ball(g,.086*Math.cos(i*1.26),-.049+.09*Math.sin(i*1.26),.741,.065,.067,.032,trim,8);
    ball(g,0,-.046,.773,.058,.054,.03,0xffce66)
   }else if(style===3){
    for(let i=0;i<4;i++)ball(g,0,-.061,.753,.039,.165,.039,trim,7).rotation.z=i*.785
   }else if(j===0)for(let i=-1;i<=1;i++)ball(g,i*.078,-.042,.741,.032,.105,.028,trim,7).rotation.z=-i*.45
  }
 })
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
