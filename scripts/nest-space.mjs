// Draws the universe around Tổ Ấm:
//   node scripts/nest-space.mjs cosmos   the deep sky, six sides of a cube, art/nest-cosmos.webp
//   node scripts/nest-space.mjs worlds   the planets, art/nest-worlds.webp
//   node scripts/nest-space.mjs sky      all around by night and by day, for devices without
//                                        a graphics chip: art/nest-night.webp, nest-day.webp
// Draw the sky again after a change in nest-cosmos.js, nest-whirl.js, or nest-starway.js.
import {atlasPage,savePicture} from './atlas-page.mjs';
import {readFile} from 'node:fs/promises';
const module=async(page,file,names)=>{await page.addScriptTag({type:'module',content:(await readFile(new URL(file,import.meta.url),'utf8'))+';Object.assign(window,{'+names+'})'});await page.waitForFunction(n=>window[n],names.split(',')[0])};
const want=process.argv.slice(2),all=!want.length;
await atlasPage(async page=>{
 page.on('pageerror',e=>console.error(e.message));
 if(all||want.includes('cosmos')){
  await module(page,'./nest-nebula.mjs','painter,faces');
  await savePicture('nest-cosmos',await page.evaluate(async()=>{const s=1024,p=painter(s),o=document.createElement('canvas');o.width=s*3;o.height=s*2;const g=o.getContext('2d');for(const [i,m] of faces.entries()){await p.face(m);g.drawImage(p.canvas,i%3*s,Math.floor(i/3)*s)}return o.toDataURL('image/webp',.92)}))
 }
 if(all||want.includes('worlds')){
  await page.addScriptTag({type:'module',content:(await readFile(new URL('./nest-worlds.mjs',import.meta.url),'utf8'))+';window.world={paintWorld,worlds}'});await page.waitForFunction(()=>window.world);
  await savePicture('nest-worlds',await page.evaluate(()=>{const {paintWorld,worlds}=window.world,s=640,o=document.createElement('canvas');o.width=s*3;o.height=s*2;const g=o.getContext('2d');g.imageSmoothingQuality='high';Object.keys(worlds).forEach((k,i)=>g.drawImage(paintWorld(s*2,k),i%3*s,Math.floor(i/3)*s,s,s));return o.toDataURL('image/webp',.88)}))
 }
 if(all||want.includes('sky'))for(const [name,day] of [['nest-night',0],['nest-day',1]]){
  await savePicture(name,await page.evaluate(async day=>{
   const load=f=>import('/'+f),T=await load('three.module.min.js'),{cosmos}=await load('nest-cosmos.js'),{whirl}=await load('nest-whirl.js'),{starway}=await load('nest-starway.js'),{mist}=await load('nest-aurora.js');
   const size=1024,renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),scene=new T.Scene(),group=new T.Group(),noise=mist(256);renderer.setPixelRatio(1);renderer.setSize(size,size);scene.background=new T.Color(day?0xa8d8ff:0x0b1030);scene.add(group);
   const add=(o,order)=>{o.frustumCulled=false;o.renderOrder=order;group.add(o);return o},sky=cosmos({group,low:false,cpu:false,renderer}),parts=[whirl({add,low:false,noise}),starway({add,low:false,noise})];
   const camera=new T.PerspectiveCamera(90,1,.1,400);camera.position.set(.7,20,.4);camera.updateMatrixWorld();await sky.ready();
   const n={night:1-day,grey:0,power:2,low:0x9fd8ff,hot:0},go=()=>{sky.update(n,{t:5,dt:3,camera,px:1,still:true,dark:1-day,sun:new T.Vector3(.5,.7,.3).normalize()});const k=day?.4:1.1;parts[0].update({t:5,dt:3,night:k,scale:800,still:true});parts[1].update({t:5,dt:3,show:k,still:true});};
   for(let i=0;i<40;i++){go();await new Promise(done=>setTimeout(done,100))}
   for(const o of group.children)if(o.isSprite)o.material.visible=false;
   const sides=[];
   for(const [d,up] of [[[1,0,0],[0,1,0]],[[-1,0,0],[0,1,0]],[[0,1,0],[0,0,1]],[[0,-1,0],[0,0,-1]],[[0,0,1],[0,1,0]],[[0,0,-1],[0,1,0]]]){
    camera.up.set(...up);camera.lookAt(.7+d[0],20+d[1],.4+d[2]);camera.updateMatrixWorld();renderer.render(scene,camera);const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');g.drawImage(renderer.domElement,0,0);
    const e=camera.matrixWorld.elements;sides.push({d,x:[e[0],e[1],e[2]],y:[e[4],e[5],e[6]],px:g.getImageData(0,0,size,size).data})
   }
   const W=2048,H=1024,out=document.createElement('canvas');out.width=W;out.height=H;const g=out.getContext('2d'),img=g.createImageData(W,H),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
   for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const sum=[0,0,0];
    for(const [u,v] of [[.25,.25],[.75,.25],[.25,.75],[.75,.75]]){
     const a=(i+u)/W*Math.PI*2,b=(j+v)/H*Math.PI,p=[Math.sin(a)*Math.sin(b),Math.cos(b),Math.cos(a)*Math.sin(b)];let q=sides[0],most=-9;for(const s of sides){const k=dot(p,s.d);if(k>most){most=k;q=s}}
     const x=Math.min(size-1,Math.floor((dot(p,q.x)/most+1)*size/2)),y=Math.min(size-1,Math.floor((1-dot(p,q.y)/most)*size/2)),o=(Math.max(0,y)*size+Math.max(0,x))*4;for(let k=0;k<3;k++)sum[k]+=q.px[o+k]/4
    }
    const o=(j*W+i)*4;for(let k=0;k<3;k++)img.data[o+k]=sum[k];img.data[o+3]=255
   }
   g.putImageData(img,0,0);renderer.dispose();return out.toDataURL('image/webp',.86)
  },day))
 }
},{webgl:true});
