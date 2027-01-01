// Draws the pictures of the lobby from its 3D models: the square with the town of the lighthouse
// behind it, the sky over the sea and the three islands that are the doors.
//   node scripts/lobby-stills.mjs <folder with the .kit models> [sky wide tall isles]
// The models come from scripts/kit/lobby.py, the light from scripts/kit/KitCore.hlsl. Measures in metres, seen from the feet of the player.
import {readFile} from 'node:fs/promises';
import {atlasPage,savePicture} from './atlas-page.mjs';

const [folder,...want]=process.argv.slice(2);if(!folder)throw Error('Name the folder with the .kit models');
// [file, metres to the side, lowest, highest, dots per metre]. The css of #base puts the feet in place.
const views={wide:['lobby-terrace',4.3,-1.5,3.1,280],tall:['lobby-terrace-tall',2.1,-2,3.1,400]};
const page=async()=>{
 const T=await import('/three.module.min.js'),{sin,cos}=Math,kit=n=>'/kit/'+n;
 // The hour: the sun low on the left behind the player, a warm violet air.
 const core=await(await fetch(kit('KitCore.hlsl'))).text(),v4=(...a)=>({value:new T.Vector4(...a)}),sun=new T.Vector3(-.50,.34,-.80).normalize();
 const words='precision highp float;\n#define float2 vec2\n#define float3 vec3\n#define float4 vec4\n#define lerp mix\n#define frac fract\n#define saturate(x) clamp(x,0.,1.)\n#define atan2 atan\nuniform vec4 kitSun,kitInk,kitHigh,kitSide,kitLow;uniform float kitTime;\n'+core+'\nvarying vec3 at,n;varying vec4 c,sf,air;';
 const uniforms={kitSun:v4(...sun,18),kitInk:v4(1.6,.95,.55,1),kitHigh:v4(.12,.15,.95,.74),kitSide:v4(1.10,.50,.58,.0065),kitLow:v4(.42,.30,.72,.9),kitTime:{value:3}};
 const make=(vertex,fragment,more={})=>new T.ShaderMaterial({uniforms,vertexShader:words+vertex,fragmentShader:words+fragment,toneMapped:false,...more});
 const solid=side=>make('attribute vec4 lit,surf;void main(){c=lit;sf=surf;n=mat3(modelMatrix)*normal;at=(modelMatrix*vec4(position,1.)).xyz;at=KitWind(at,surf.w,kitTime);air=KitHaze(at-cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}','void main(){gl_FragColor=vec4(KitShow(mix(KitLight(at,at-cameraPosition,normalize(n),pow(c.rgb,vec3(2.2))*4.,c.a,sf,1.,kitTime),air.rgb,air.a)),1.);}',{side});
 const skins=[solid(T.FrontSide),solid(T.DoubleSide)];
 const sky=make('void main(){at=position*100.+cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}','void main(){gl_FragColor=vec4(KitShow(KitSky(normalize(at-cameraPosition),kitTime)),1.);}',{side:T.BackSide,depthWrite:false});
 const sea=make('void main(){at=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}','void main(){gl_FragColor=vec4(KitShow(KitSea(at,at-cameraPosition,kitTime)),1.);}');
 const had={};
 const load=async name=>{had[name]??=(async()=>{
   const b=await(await fetch(kit(name+'.kit'))).arrayBuffer(),d=new DataView(b),k=d.getUint32(4,true),p=28+12*d.getUint32(8,true),a=d.getUint32(32,true),l=d.getUint32(36,true),part=b.slice(p,p+k*24);
   const g=new T.BufferGeometry(),f=new T.InterleavedBuffer(new Float32Array(part),6),i8=new T.InterleavedBuffer(new Int8Array(part),24),u8=new T.InterleavedBuffer(new Uint8Array(part),24);
   for(const [key,from,size,at] of [['position',f,3,0],['normal',i8,3,12],['lit',u8,4,16],['surf',u8,4,20]])g.setAttribute(key,new T.InterleavedBufferAttribute(from,size,at,from!==f));
   g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(p+k*24,p+k*24+(a+l)*12)),1));g.addGroup(0,a*3,0);g.addGroup(a*3,l*3,1);return g})();return new T.Mesh(await had[name],skins)};
 const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.outputColorSpace=T.LinearSRGBColorSpace;r.setClearColor(0,0);
 // Drawn at twice the size and brought down, for smooth rims.
 const shot=(scene,camera,w,h,quality=.86)=>{r.setPixelRatio(1);r.setSize(w*2,h*2);r.render(scene,camera);const o=document.createElement('canvas');o.width=w;o.height=h;const g=o.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(r.domElement,0,0,w,h);return {o,g,url:()=>o.toDataURL('image/webp',quality)}};
 const back=()=>{const m=new T.Mesh(new T.SphereGeometry(1,64,48),sky);m.frustumCulled=false;m.renderOrder=-1;return m};
 // The eye: 1.6 m over the feet and 7.5 m before them. The lens is shifted, so a metre at the feet is as long everywhere.
 const eye=(x0,x1,y0,y1)=>{const c=new T.PerspectiveCamera(),k=.1/7.5,e=1.6;c.position.set(0,e,7.5);c.projectionMatrix.makePerspective(x0*k,x1*k,(y1-e)*k,(y0-e)*k,.1,160);c.projectionMatrixInverse.copy(c.projectionMatrix).invert();return c};
 const put=async(scene,list)=>{for(const [name,x,y,z,size,turn] of list){const o=await load(name);o.position.set(x,y,z);o.scale.setScalar(size);o.rotation.y=turn;scene.add(o)}};
 window.place=async(wide,side,low,high,step)=>{
  const scene=new T.Scene(),water=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-Math.PI/2),sea),list=[['lobby-plaza',0,0,0,1,0],['lobby-bay',wide?-.5:.35,-2.35,-25,wide?1.3:1.12,0],
   ['lobby-ship',wide?-7.5:-2.9,-2.95,-13,.95,.5],['lobby-ship',wide?8.5:3.6,-2.95,-16,1,-2.7],['lobby-ship',wide?15:7,-2.95,-30,1.2,.3]];
  for(let i=0;i<11;i++){const a=(i-5)*.19+.03*sin(i*7);list.push(['cloud',70*sin(a),-2+2.4*(i*i%3),-70*cos(a),5.4+1.9*sin(i*2.3),.4*sin(i*3)])}
  for(let i=0;i<8;i++){const a=(i-3.5)*.25;list.push(['cloud',52*sin(a),-3.6,-52*cos(a),3.1+.8*sin(i*4),.5*cos(i*5)])}
  water.position.y=-3;scene.add(water);await put(scene,list);
  const w=Math.round(side*2*step),h=Math.round((high-low)*step),p=shot(scene,eye(-side,side,low,high),w,h,.84);
  // The clouds run out softly into the sky of the page.
  const g=p.g,fade=g.createLinearGradient(0,0,0,h*.09);fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');g.globalCompositeOperation='destination-out';g.fillStyle=fade;g.fillRect(0,0,w,h*.09);
  return p.url()
 };
 window.heaven=()=>{const scene=new T.Scene();scene.add(back());return shot(scene,eye(-7,7,1.2,8.2),1536,768,.9).url()};
 window.isle=async(name,w,h)=>{const scene=new T.Scene(),o=await load(name);scene.add(o);const b=new T.Box3().setFromObject(o),m=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),c=new T.PerspectiveCamera(16,w/h,1,200);
  const far=Math.max(s.y/2,s.x/2*h/w)*1.01/Math.tan(8*Math.PI/180)+s.z/2;c.position.set(m.x,m.y+far*.10,m.z+far);c.lookAt(m);return shot(scene,c,w,h,.9).url()};
};
const all=!want.length,on=k=>all||want.includes(k);
await atlasPage(async tab=>{
 tab.on('pageerror',e=>console.error(e.message));tab.on('console',m=>m.type()==='error'&&console.error(m.text().slice(0,900)));
 await tab.route('**/kit/*',async r=>r.fulfill({body:await readFile((r.request().url().endsWith('.hlsl')?'scripts/kit/':folder+'/')+r.request().url().split('/').pop())}));await tab.evaluate(page);
 if(on('sky'))await savePicture('lobby-sky',await tab.evaluate(()=>heaven()));
 for(const k of ['wide','tall'])if(on(k)){const [file,...box]=views[k];await savePicture(file,await tab.evaluate(([k,b])=>place(k==='wide',...b),[k,box]))}
 if(on('isles'))for(const [name,w,h] of [['mystery',540,540],['nest',600,500],['guard',420,420]])await savePicture('lobby-isle-'+name,await tab.evaluate(a=>isle(...a),['isle-'+name,w,h]))
},{webgl:true})
