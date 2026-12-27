// Regenerate after changing the character model. The three friends on the login page
// are the in-game rig, drawn large and scaled down so that the edges are smooth.
import {atlasPage,savePicture} from './atlas-page.mjs';

// Slots of a look, see public/closet.js.
const friends=[
 {hero:0,look:{37:2,38:7}},
 {hero:1,look:{38:1}},
 {hero:0,look:{7:10,9:4,16:1,21:3,23:3,24:2,37:6,38:4,48:3}}
];
await atlasPage(async page=>{
 for(const [n,friend] of friends.entries()){
  const url=await page.evaluate(async({hero,look:worn})=>{
   const T=await import('./three.module.min.js'),{studio}=await import('./models.js');
   const {player}=await import('./player.js');
   const wide=480,high=500,times=3;
   const renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});
   renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.setSize(wide*times,high*times);
   const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,20);
   // The same lights as the fitting room.
   for(const [color,power,...at] of [[0xfff4e8,1.86,4.1,5.3,6.8],[0xcbe9ff,1.68,-4.5,4.2,-5.5],[0xffe1da,.46,2.5,-2.5,3.5]]){
    const light=new T.DirectionalLight(color,power);light.position.set(...at);scene.add(light)
   }
   scene.add(new T.HemisphereLight(0xf6fbff,0xffe4e2,1.58));
   const kit=studio({avatar:'portrait'}),look=player({hero}).look.slice();
   for(const [slot,value] of Object.entries(worn))look[slot]=value;
   look[32]=0;
   const actor=kit.chef(scene,hero,look,'',true,false,null,null,0);
   // Eyes, prints and jewels are drawn pictures that arrive a moment later.
   await new Promise(done=>setTimeout(done,2500));
   const {min,max}=new T.Box3().setFromObject(actor.a);
   const half=(max.y-min.y)/2*1.1;
   actor.a.rotation.y=-.12;
   cam.top=half;cam.bottom=-half;cam.right=half*wide/high;cam.left=-cam.right;cam.updateProjectionMatrix();
   cam.position.set((max.x+min.x)/2,(max.y+min.y)/2,4);
   renderer.render(scene,cam);
   const small=document.createElement('canvas');small.width=wide;small.height=high;
   const ctx=small.getContext('2d');ctx.imageSmoothingQuality='high';
   ctx.drawImage(renderer.domElement,0,0,wide,high);
   return small.toDataURL('image/webp',.9)
  },friend);
  await savePicture('welcome-'+n,url)
 }
},{webgl:true});
