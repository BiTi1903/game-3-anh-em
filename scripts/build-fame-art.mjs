// Draw the picture of Sảnh Danh Vọng, for its door in the lobby and its loading
// screen, from the hall's own 3D models. Run it again after they change:
//   node scripts/build-fame-art.mjs
import {atlasPage,savePicture} from './atlas-page.mjs';

await atlasPage(async page=>{
await savePicture('fame-hall',await page.evaluate(async()=>{
 document.body.dataset.graphics='detail';
 const T=await import('/three.module.min.js'),{draw,scenery,podiums,crown}=await import('/fame-sets.js'),{paints,surroundings,hours}=await import('/nest-paint.js'),{bodyOf,stir}=await import('/nest-motion.js');
 const W=480,H=368,r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(W*2,H*2);r.setClearColor(0,0);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.98;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 const s=new T.Scene(),paint=paints(false);s.environment=surroundings(r,hours.sang).texture;
 const sun=new T.DirectionalLight(0xfff0d4,3);sun.position.set(-5,11,12);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-6,right:6,top:8,bottom:-4,far:40});sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;
 s.add(sun,new T.HemisphereLight(0xffffff,0xb88ad8,1.05));
 const put=(fn,x=0,y=0,z=0,k=1,seed)=>{const b=bodyOf(draw(fn,1,seed),key=>paint[key],{plain:true});stir(b,1.3);b.position.set(x,y,z);b.scale.setScalar(k);b.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true});s.add(b);return b};
 put(scenery.fame,0,0,.9,.72);
 put(k=>{k.lathe(0,-1.15,0,[[0,0],[2.4,.2],[3.8,.7],[4.25,1.02],[4.15,1.13],[0,1.13]],[0x8a63d6,'pearl'],60);k.hoop(0,-.06,0,4.22,.09,[0xffd257,'metal'],{lie:true,s:60})});
 for(const [i,[x,z,h,q]] of [[0,-.4,1.55,1],[-2.15,.9,.86,.86],[2.15,.9,.56,.86]].entries()){put(k=>podiums.fame(k,q,h,i),x,0,z,1,i+3);put(k=>crown(k,i),x,h+(i?.32:.4),z,i?2.2:3.3)}
 const cam=new T.PerspectiveCamera(26,W/H,.1,90);cam.position.set(0,5.2,21);cam.lookAt(0,2.2,0);r.render(s,cam);
 // Crop to what is drawn, so that the picture fills its place.
 const big=document.createElement('canvas');big.width=W*2;big.height=H*2;const g=big.getContext('2d',{willReadFrequently:true});g.drawImage(r.domElement,0,0);
 const d=g.getImageData(0,0,W*2,H*2).data;let a=W*2,b=H*2,c=0,e=0;for(let y=0;y<H*2;y+=2)for(let x=0;x<W*2;x+=2)if(d[(y*W*2+x)*4+3]>12){a=Math.min(a,x);c=Math.max(c,x);b=Math.min(b,y);e=Math.max(e,y)}
 const k=Math.min(W/(c-a),H/(e-b)),out=document.createElement('canvas');out.width=W;out.height=H;const o=out.getContext('2d');o.imageSmoothingQuality='high';o.filter='saturate(1.2) contrast(1.05)';o.drawImage(big,a,b,c-a,e-b,(W-(c-a)*k)/2,(H-(e-b)*k)/2,(c-a)*k,(e-b)*k);
 return out.toDataURL('image/webp',.88)
}))
},{webgl:true});
