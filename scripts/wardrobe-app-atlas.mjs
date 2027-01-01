// The same tiles as wardrobe-atlas.mjs for the Unity app, where the characters have their own hair, face and cloth:
// CHROME_BIN=/opt/pw-browsers/chromium node scripts/wardrobe-app-atlas.mjs
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
 page.on('console',m=>m.type()==='error'&&!/ERR_FAILED/.test(m.text())&&console.log(m.text().slice(0,200)));
 for(const hero of [0,1]){
  const urls=await page.evaluate(async hero=>{
   globalThis.anh3Chef=true;
   const T=await import('./three.module.min.js'),{studio}=await import('./models.js'),{sheets,lookup,cropThumb}=await import('./wardrobe-thumbs.js');
   const {outfitSet}=await import('./outfit-sets.js'),{items,choose}=await import('./wardrobe.js'),user=(await import('./player.js')).player({hero});
   const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(200,200);
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,20),S=studio({avatar:'portrait',redraw(){}});
   for(const [c,k,...at] of [[0xfff3e6,1.9,4.1,5.3,6.8],[0xffdcb4,2.2,-2.6,4.9,-5.2],[0xffdcc8,.55,2.5,-2.5,3.5]]){const l=new T.DirectionalLight(c,k);l.position.set(...at);scene.add(l)}
   scene.add(new T.HemisphereLight(0xf8f4ff,0xffdcd0,1.5));
   const draw=(look,frame,yaw)=>{
    const a=new T.Group();a.rotation.y=yaw;scene.add(a);S.chef(a,hero,look,'',true);
    const [y,half]=frame||[.93,1.06];cam.left=cam.bottom=-half;cam.right=cam.top=half;cam.position.set(0,y,8);cam.updateProjectionMatrix();
    r.render(scene,cam);a.removeFromParent();a.traverse(m=>{if(m.isMesh&&!m.geometry.shared)m.geometry.dispose()})
   };
   // The cloth comes after the first picture that needs it.
   for(let i=0;i<48;i++)draw(outfitSet(user,i%40).look,false,0);
   await new Promise(done=>setTimeout(done,5000));
   return sheets.map((_,sheet)=>{
    const {cells,rows}=lookup(hero,sheet),atlas=document.createElement('canvas');atlas.width=1000;atlas.height=rows*100;const ctx=atlas.getContext('2d');ctx.imageSmoothingQuality='high';
    for(const [slot,group] of cells)for(const [id,index] of group){
     const look=slot?choose(user.look,slot,items(slot)[id]):outfitSet(user,id).look,{frame,yaw}=cropThumb(slot,look);
     draw(look,frame,yaw);ctx.drawImage(r.domElement,index%10*100,Math.floor(index/10)*100,100,100)
    }
    return atlas.toDataURL('image/webp',.89)
   })
  },hero);
  for(const [i,url] of urls.entries())await savePicture('fitting-app-'+hero+'-'+i,url)
 }
},{webgl:true});
