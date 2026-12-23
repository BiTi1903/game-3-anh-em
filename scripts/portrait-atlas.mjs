// Regenerate after changing a companion. Every picture is the in-game rig at its first stage.
import {chromium} from 'playwright-core';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';

const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader',...(process.getuid?.()===0?['--no-sandbox']:[])]});
try{
 const page=await browser.newPage();
 const origin='http://127.0.0.1:3118/',dir=resolve('public');
 await page.route('**/*',async r=>{
  const url=r.request().url(),file=resolve(dir,url.slice(origin.length));
  if(url===origin)return r.fulfill({contentType:'text/html',body:'<body></body>'});
  if(!url.startsWith(origin)||!file.startsWith(dir+sep)||!/\.(js|webp)$/.test(file))return r.abort();
  return r.fulfill({contentType:file.endsWith('js')?'application/javascript':'image/webp',body:await readFile(file)})
 });
 await page.goto(origin);
 const url=await page.evaluate(async()=>{
  const T=await import('./three.module.min.js'),{studio}=await import('./models.js');
  const {petBounds}=await import('./pets.js'),{traits}=await import('./pet-traits.js');
  const cell=200,columns=6,big=cell*3;
  const atlas=document.createElement('canvas');atlas.width=atlas.height=cell*columns;
  const ctx=atlas.getContext('2d');ctx.imageSmoothingQuality='high';
  const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
  renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.setSize(big,big);
  const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,20);
  // The same lights as the companion's own stage.
  for(const [color,power,...at] of [[0xfff4e8,1.86,4.1,5.3,6.8],[0xcbe9ff,1.68,-4.5,4.2,-5.5],[0xffe1da,.46,2.5,-2.5,3.5]]){
   const light=new T.DirectionalLight(color,power);light.position.set(...at);scene.add(light)
  }
  scene.add(new T.HemisphereLight(0xf6fbff,0xffe4e2,1.58));
  let loaded;const kit=studio({redraw:()=>loaded?.()});
  for(let id=1;id<traits.length;id++){
   // The first use of each coat waits for its drawn texture.
   const wait=new Promise(done=>{loaded=done;setTimeout(done,700)});
   const pet=kit.petModel(scene,id,0);
   await wait;
   const {min,max}=petBounds(pet);
   const half=Math.max(max.x-min.x,max.y-min.y)*.565;
   for(const name of ['stardust','aura']){const light=pet.getObjectByName(name);if(light)light.visible=false}
   pet.rotation.y=-.12;
   cam.left=cam.bottom=-half;cam.right=cam.top=half;cam.updateProjectionMatrix();
   cam.position.set((max.x+min.x)/2,(max.y+min.y)/2,4);
   renderer.render(scene,cam);
   ctx.drawImage(renderer.domElement,(id-1)%columns*cell,Math.floor((id-1)/columns)*cell,cell,cell);
   kit.clear(pet);pet.removeFromParent()
  }
  return atlas.toDataURL('image/webp',.8)
 });
 await writeFile('public/art/portraits.webp',Buffer.from(url.split(',')[1],'base64'))
}finally{await browser.close()}
