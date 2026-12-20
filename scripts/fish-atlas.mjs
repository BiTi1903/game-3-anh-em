// Regenerate after changing a base species. All images come from the in-game rig.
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
 if(process.argv.includes('--decor')){
  const url=await page.evaluate(async()=>{
   const T=await import('./three.module.min.js');
   const {studio}=await import('./models.js'),{software}=await import('./render.js');
   const {reef}=await import('./reef-models.js'),{furniture}=await import('./aquarium.js');
   const world=new T.Scene(),kit=studio({compact:true}),bed=reef(kit,world,false);
   const canvas=document.createElement('canvas'),sheet=document.createElement('canvas');
   sheet.width=4*240;sheet.height=160*Math.ceil(furniture.length/4);
   const ctx=sheet.getContext('2d'),renderer=software(canvas,true);
   renderer.setSize(240,160);
   const camera=new T.OrthographicCamera(-1.5,1.5,1,-1,.01,20);
   camera.position.z=5;
   const scene=new T.Scene();
   furniture.forEach((_,type)=>{
    const item=bed.furnish([{type,x:0,z:0}],1);
    scene.add(item);item.rotation.set(.25,-.22,0);item.position.set(0,0,0);item.scale.setScalar(1);
    const bounds=new T.Box3().setFromObject(item),size=bounds.getSize(new T.Vector3());
    const scale=Math.min(2.68/size.x,1.8/size.y);
    item.scale.setScalar(scale);item.position.copy(bounds.getCenter(new T.Vector3())).multiplyScalar(-scale);
    renderer.render(scene,camera);ctx.drawImage(canvas,type%4*240,Math.floor(type/4)*160,240,160)
   });
   return sheet.toDataURL('image/webp',.94)
  });
  await writeFile('public/art/reef-decor.webp',Buffer.from(url.split(',')[1],'base64'))
 }else{
 const url=await page.evaluate(async()=>{
  const {specimenStudio}=await import('./fish-guide.js');
  const {species}=await import('./aquarium.js');
  const studio=specimenStudio(),sheet=document.createElement('canvas');
  sheet.width=5*280;sheet.height=Math.ceil(species.length/5)*176;
  const ctx=sheet.getContext('2d');
  species.forEach((_,i)=>ctx.drawImage(studio.picture(i+'-0-0-0'),i%5*280,Math.floor(i/5)*176));
  studio.dispose();
  return sheet.toDataURL('image/webp',.93)
 });
 await writeFile('public/art/reef-book.webp',Buffer.from(url.split(',')[1],'base64'))
 }
}finally{await browser.close()}
