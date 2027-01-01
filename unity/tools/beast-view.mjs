// Shows the animals of scripts/kit in a browser without Unity, with the light of BeastCore.hlsl:
//   node unity/tools/beast-view.mjs <folder for pictures> <animal ...> [--step=0] [--run] [--close] [--view=yaw,pitch]
// Four sides of each by night and by day; --run shows eight moments of its run.
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {chromium} from 'playwright-core';

const root=new URL('../../',import.meta.url),out=process.argv[2]||'/tmp/beast',args=process.argv.slice(3),names=args.filter(a=>!a.startsWith('--')),flag=k=>args.find(a=>a.startsWith('--'+k));
const page=`<!doctype html><style>body{margin:0}canvas{display:block}</style><script type="module">
import * as T from '/public/three.module.min.js';
import {pack} from '/public/native-beasts.js';
const core=await(await fetch('/unity/Assets/Resources/Kit/BeastCore.hlsl')).text();
const words='precision highp float;\\n#define float2 vec2\\n#define float3 vec3\\n#define float4 vec4\\n#define lerp mix\\n#define frac fract\\n#define saturate(x) clamp(x,0.,1.)\\n'+core;
async function load(name){
 const b=await(await fetch('/kit/'+name+'.beast')).arrayBuffer(),v=new DataView(b),u=i=>v.getUint32(i,true),f=i=>v.getFloat32(i,true),corners=u(4),steps=u(8),bones=u(12),frames=u(16);let at=36;const many=[];for(let i=0;i<steps;i++,at+=4)many.push(u(at));
 const ib=new T.InterleavedBuffer(new Float32Array(b.slice(at,at+corners*32)),8),raw=new T.InterleavedBuffer(new Int8Array(ib.array.buffer),32),pos=new T.InterleavedBuffer(new Uint8Array(ib.array.buffer),32);at+=corners*32;
 const shapes=many.map(n=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.InterleavedBufferAttribute(ib,3,0));g.setAttribute('nor',new T.InterleavedBufferAttribute(raw,4,12,true));g.setAttribute('ink',new T.InterleavedBufferAttribute(pos,4,16,true));g.setAttribute('surf',new T.InterleavedBufferAttribute(pos,4,20,true));g.setAttribute('joint',new T.InterleavedBufferAttribute(pos,4,24,false));g.setAttribute('hold',new T.InterleavedBufferAttribute(pos,4,28,true));g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(at,at+n*12)),1));at+=n*12;return g});
 return {shapes,bones,frames,ball:[f(20),f(24),f(28),f(32)],run:new Float32Array(b.slice(at))}
}
const vert=words+\`in vec4 nor,ink,surf,joint,hold;uniform vec4 uBone[192];uniform float uTime;out vec3 vN,vV,vP;out vec4 vC,vS;
void main(){vec3 p=BeastFlutter(position,max(0.,nor.w),uTime),q=vec3(0.),n=vec3(0.);for(int i=0;i<4;i++){int b=int(joint[i]+.5)*3;vec4 x=uBone[b],y=uBone[b+1],z=uBone[b+2];float w=hold[i];q+=w*vec3(dot(x,vec4(p,1.)),dot(y,vec4(p,1.)),dot(z,vec4(p,1.)));n+=w*vec3(dot(x.xyz,nor.xyz),dot(y.xyz,nor.xyz),dot(z.xyz,nor.xyz));}
 vec4 w=modelMatrix*vec4(q,1.);vN=mat3(modelMatrix)*n;vV=w.xyz-cameraPosition;vP=position;vC=ink;vS=surf;gl_Position=projectionMatrix*viewMatrix*w;}\`;
const frag=words+\`in vec3 vN,vV,vP;in vec4 vC,vS;uniform float uTime,uDay,uShow;out vec4 o;void main(){vec3 hem=vec3(0.);if(uShow<1.){vec4 d=BeastDust(vP,uShow,uTime);if(d.w<0.)discard;hem=d.rgb;}
 o=vec4(BeastShow(BeastLight(normalize(vN),normalize(vV),vP,length(fwidth(vP)),vC.rgb,vC.a,vS,uDay,uTime,.3)+hem),1.);}\`;
const canvas=document.body.appendChild(document.createElement('canvas')),gl=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});gl.autoClear=false;gl.outputColorSpace=T.LinearSRGBColorSpace;
window.show=async(name,{w,h,cols,cells,step=0,close=1})=>{
 const q=await load(name),rows=Math.ceil(cells.length/cols);gl.setSize(w*cols,h*rows);gl.setScissorTest(true);
 for(const [i,c] of cells.entries()){
  const bone=Array.from({length:192},()=>new T.Vector4(0,0,0,0)),fr=Math.floor((c.at||0)*q.frames);for(let b=0;b<q.bones;b++)for(let r=0;r<3;r++){if(q.frames&&c.at!==undefined)bone[b*3+r].fromArray(q.run,(fr*q.bones+b)*12+r*4);else bone[b*3+r].setComponent(r,1)}
  // A swimmer bends along a leap, as in public/nest-dolphins.js and public/nest-beasts.js.
  if(!q.frames&&c.at!==undefined){
   const p=pack(),n=p.count(name)+p.limbs(name),t=c.at*Math.PI*2,lift=.34*Math.sin(t),dragon=name==='dragon',size=dragon?9:name==='whale'?2:1;
   p.swim(name,(d,o)=>{const z={dolphin:1.1,whale:1.6,dragon:0}[name]-d,f=Math.min(1,Math.max(0,(.7-z/size)/2.6));return dragon?o.set(Math.sin(z*.28+t)*1.1*f,Math.sin(z*.42+t)*1.6*Math.min(1,f+.2),z):o.set(0,(size>1?.5:1)*(Math.sin(z*.33+t)*.9+Math.sin(t*2-f*2.3)*.42*f*f*size),z)},1,{turned:l=>dragon?[0,l?lift:.09+.62*Math.max(0,Math.sin(t))]:[l?-lift:lift,0]});
   const a=p.beasts[0].numbers;for(let b=0;b<n;b++)for(let r=0;r<3;r++)bone[b*3+r].set(...[0,1,2,3].map(i=>a[5+b*12+i*3+r]))}
  const m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:vert,fragmentShader:frag,uniforms:{uBone:{value:bone},uTime:{value:2+(c.at||0)},uDay:{value:c.day},uShow:{value:c.show??1}}}),o=new T.Mesh(q.shapes[Math.min(step,q.shapes.length-1)],m),s=new T.Scene();o.frustumCulled=false;s.add(o);
  s.background=new T.Color().setRGB(...c.day?[.62,.78,.95]:[.07,.05,.17]);
  const cam=new T.PerspectiveCamera(24,w/h,.1,100),[x,y,z,r]=q.ball,mid=new T.Vector3(...c.look||[x,y,z]),far=(c.far||r/1.25/Math.sin(.2094)*.96)*close;cam.position.set(mid.x+Math.sin(c.yaw)*Math.cos(c.pitch)*far,mid.y+Math.sin(c.pitch)*far,mid.z+Math.cos(c.yaw)*Math.cos(c.pitch)*far);cam.lookAt(mid);
  const X=(i%cols)*w,Y=(rows-1-(i/cols|0))*h;gl.setViewport(X,Y,w,h);gl.setScissor(X,Y,w,h);gl.clear();gl.render(s,cam)
 }
};window.ready=true
</script>`;
const server=createServer(async(q,r)=>{const path=new URL(q.url,'http://x').pathname;if(path==='/'){r.setHeader('content-type','text/html');return r.end(page)}try{const body=await readFile(path.startsWith('/kit/')?(process.env.OUT||new URL('unity/Assets/Resources/Kit',root).pathname)+'/'+path.slice(5):new URL('.'+path,root));r.setHeader('content-type',path.endsWith('.js')?'text/javascript':'application/octet-stream');r.end(body)}catch{r.statusCode=404;r.end()}}).listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:[process.env.CHROME_BIN,'/opt/pw-browsers/chromium'].find(p=>p&&existsSync(p)),args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']}),tab=await browser.newPage({viewport:{width:1600,height:1000}});
tab.on('pageerror',e=>console.log('ERROR',e.message));tab.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,900)));
await tab.goto('http://127.0.0.1:'+server.address().port);await tab.waitForFunction(()=>window.ready);
const step=+(flag('step')?.split('=')[1]||0),turned=flag('view')?.slice(7).split(',').map(Number);
for(const name of names){
 const cells=flag('run')?[0,1,2,3,4,5,6,7].map(i=>({at:i/8,day:0,yaw:turned?.[0]??1.35,pitch:turned?.[1]??.08})):flag('close')?[{yaw:.5,pitch:.05,day:0},{yaw:1.3,pitch:.1,day:0}].map(c=>({...c,look:flag('close').split('=')[1].split(',').slice(0,3).map(Number),far:+flag('close').split('=')[1].split(',')[3]})):[...[.65,1.57,2.5].map(yaw=>({yaw,pitch:.14,day:0,at:.1})),...[.65,0,-1.2].map(yaw=>({yaw,pitch:.14,day:1,at:.45}))];
 await tab.evaluate(([n,o])=>show(n,o),[name,{w:flag('close')?800:flag('run')?400:533,h:flag('close')?800:flag('run')?360:500,cols:flag('close')?2:flag('run')?4:3,cells,step}]);
 await tab.locator('canvas').screenshot({path:`${out}/${name}${flag('run')?'-chay':flag('close')?'-gan':''}${step?'-'+step:''}.png`})
}
await browser.close();server.close();
