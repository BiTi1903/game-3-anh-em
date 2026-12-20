import * as T from './three.module.min.js?v=bd68ab824a1c';
import {studio,group} from './models.js?v=bd68ab824a1c';
import {software} from './render.js?v=bd68ab824a1c';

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
export function produce(i){
 return still('fruit'+i,(scene,{carve,ball,bar})=>{
  const p=group(scene);
  const mint=0x62b849,gold=0xffc245,leaf=0x329257;
  function petal(parent,shape,color,x,y,z,turn,w,h=w){
   const part=carve(parent,shape,color,x,y,z);
   part.rotation.z=turn;part.scale.set(w,h,w);return part
  }
  function leaves(y,size,color=mint){
   for(const s of [-1,1])petal(p,'leaf',s>0?color:leaf,0,y,-.04,s*1.06,size*.79,size)
  }
  if(i===0){
   leaves(.33,.82);p.rotation.z=-.6;
   petal(p,'leaf',leaf,0,.27,-.06,0,.51,.7);
   petal(p,'root',0xff7521,0,-.056,0,0,1.26,1.16);
   for(let j=0;j<3;j++)ball(p,(j%2-.5)*.22,.17-.22*j,.407-.083*j,.126,.019,.024,0xf4561d,8)
  }else if(i===2||i===7||i===9){
   const count=i===2?10:2,color=[0xff9625,0xdf3941,0xff9287][i===2?0:i===7?1:2];
   for(let j=0;j<count;j++){
    const g=group(p);g.rotation.y=j*Math.PI*2/count;
    ball(g,i===2?.431:.17,-.059,0,i===2?.34:.51,i===2?.618:.675,i===2?.29:.614,color,18).rotation.z=.12
   }
   bar(p,[0,.38,0],[.08,.83,0],.071,0x744732);
   leaves(.59,.65)
  }else if(i===3||i===6){
   p.rotation.z=-.38;
   if(i===3){
    for(let j=0;j<7;j++)for(let k=0;k<8;k++){
     const a=k*Math.PI/4,r=.275-.076*(j/6)**3;
     ball(p,r*Math.sin(a),-.49+.187*j,r*Math.cos(a),.117,.126,.116,j%2?0xffd248:gold,9)
    }
   }else{
    bar(p,[0,-.91,0],[0,.65,0],.051,0xc79028);
    for(let j=0;j<9;j++)petal(p,'bud',j%2?0xffb92f:0xffdf69,0,-.36+.134*j,.05,j===8?0:j%2?-.82:.82,.51,.54)
   }
   for(const s of [-1,1])petal(p,'leaf',s>0?leaf:mint,s*.05,-.8,.27,-s*.46,.89,1.28)
  }else if(i===4||i===10){
   leaves(.54,.72);
   for(let j=0;j<3;j++)for(let k=0;k<(i===4?4-j:2-j%2);k++){
    const x=(k-(i===4?3-j:1-j%2)*.5)*(i===4?.346:.65);
    const z=(j%2)*.29;
    ball(p,x,.31-j*.41,z,i===4?.245:.378,i===4?.263:.382,i===4?.26:.386,
     i===4?(k%2?0x793db8:0xa153c8):0x465ab8,14);
    ball(p,x-.057,.43-j*.41,z+(i===4?.202:.338),.062,.049,.031,0xc9bff2,8)
   }
  }else if(i===8||i===11||i===13){
   p.rotation.x=-.48;
   for(let j=0;j<16;j++){
    const flower=i===8;
    const groupColor=flower?[gold,0xff9d15]:i===11?[0xfff6dd,0xffc4cc]:[0xcadfff,0x9270e3];
    const a=j*Math.PI/8,r=flower?.31:.187;
    petal(p,'bud',groupColor[j%2],-r*Math.sin(a),r*Math.cos(a),j%2?0:.145,a,flower?.49:.68,j%2?.96:.77)
   }
   ball(p,0,0,.252,.379,.379,.211,i===8?0x71351f:gold,16);
   for(let j=0;j<11;j++)ball(p,.26*Math.cos(j*.571),.26*Math.sin(j*.571),.42,.047,.047,.047,i===8?0xd3782b:0xfff8aa,8)
  }else{
   const color=i===1?0xe43445:i===5?0xf73b7e:i===12?0x8241cb:0xff641d;
   p.rotation.z=-.18;
   petal(p,'berry',color,0,-.052,0,0,1.36,1.47);
   for(let j=0;j<7;j++){
    const a=j*Math.PI*2/7;
    const cap=group(p,0,.6,0);cap.rotation.y=a;
    petal(cap,'leaf',i===14?gold:j%2?mint:leaf,0,0,0,-1.28,.43,.64)
   }
   for(let j=0;j<5;j++)for(let k=0;k<4;k++){
    const a=(j-2)*.51+.17*(k%2),r=.643-.028*k*k;
    const x=r*Math.sin(a),y=.34-k*.264,z=r*Math.cos(a);
    if(i===14||i===5)petal(p,'bud',i===5?0xa8d753:gold,x,y,z,-a*.68,.34,.45);
    else ball(p,x,y,z,.04,.063,.042,i===12?0xffda66:0xffd99a,8)
   }
  }
 })
}
