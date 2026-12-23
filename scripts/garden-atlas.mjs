// Rebuild the seedlings with node scripts/garden-atlas.mjs. The pictures of the
// companions come from scripts/portrait-atlas.mjs.
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
 const pictures=await page.evaluate(async()=>{
  const T=await import('./three.module.min.js');
  const {studio}=await import('./models.js');
  const {software}=await import('./render.js');
  const canvas=document.createElement('canvas'),kit=studio(),scene=new T.Scene();
  const renderer=software(canvas,true,192*192),cam=new T.OrthographicCamera(-1,1,1,-1,.01,20);
  renderer.setSize(192,192);
  cam.position.set(0,2.65,9);cam.lookAt(0,0,0);
  function seedling(crop,phase){
   const {bar,ball,carve}=kit;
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
   renderer.render(scene,cam);
   kit.clear(scene)
  }
  const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d');
  sheet.width=4*192;sheet.height=3*192;
  ['shoot','leaves','bloom'].forEach((phase,row)=>{
   for(let crop=0;crop<4;crop++){
    seedling(crop,phase);
    ctx.drawImage(canvas,192*crop,192*row)
   }
  });
  kit.dispose(scene);renderer.dispose();
  const seedlings=sheet.toDataURL('image/webp',.97);
  return {seedlings}
 });
 for(const [name,url] of Object.entries(pictures)){
  await savePicture(name,url)
 }
});
