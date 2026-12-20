// Rebuild both sheets with node scripts/garden-atlas.mjs. Use the same
// 3D assets and orthographic framing as the in-game gallery.
import {chromium} from 'playwright-core';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--disable-webgl']});
try{
 const page=await browser.newPage();
 const origin='http://127.0.0.1:3118/',dir=resolve('public');
 await page.route('**/*',async r=>{
  const url=r.request().url(),file=resolve(dir,url.slice(origin.length));
  if(url===origin)return r.fulfill({contentType:'text/html',body:'<body></body>'});
  if(!url.startsWith(origin)||!file.startsWith(dir+sep)||!file.endsWith('.js'))return r.abort();
  return r.fulfill({contentType:'application/javascript',body:await readFile(file)})
 });
 await page.goto(origin);
 const {seedlings,portraits}=await page.evaluate(async()=>{
  const T=await import('./three.module.min.js');
  const {studio}=await import('./models.js');
  const {stage}=await import('./doll.js');
  const {software}=await import('./render.js');
  const {eggs}=await import('./farm.js');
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
  const scratch=document.createElement('canvas'),doll=stage(scratch,true,true);
  sheet.width=600;sheet.height=600;
  if(eggs.length>36)throw Error('Add more rows to the portrait sheet and update the CSS.');
  for(const {pet} of eggs){
   const look=[];
   look[32]=pet;look[51]=0;
   doll.dress(-1,look);
   ctx.drawImage(scratch,(pet-1)%6*100,Math.floor((pet-1)/6)*100,100,100)
  }
  doll.dispose();
  return {seedlings,portraits:sheet.toDataURL('image/webp',.96)}
 });
 for(const [name,url] of Object.entries({seedlings,portraits})){
  await writeFile('public/art/'+name+'.webp',Buffer.from(url.split(',')[1],'base64'))
 }
}finally{await browser.close()}
