// Shows the native models in a browser without Unity, with the light of KitCore.hlsl:
//   node unity/tools/kit-view.mjs <folder for pictures> [model ...]
// Without names it shows the lobby, held upright and sideways, with a doll in place of the player.
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {chromium} from 'playwright-core';

const root=new URL('../../',import.meta.url),out=process.argv[2]||'/tmp/kit',names=process.argv.slice(3);
const page=`<!doctype html><style>body{margin:0}canvas{display:block}</style><script type="module">
import * as T from '/public/three.module.min.js';import {setting,lens,spotAt,dusk,depthOf,scaleOf} from '/public/lobby-world.js';
const core=(await(await fetch('/unity/Assets/Resources/Kit/KitCore.hlsl')).text());
const words='precision highp float;\\n#define float2 vec2\\n#define float3 vec3\\n#define float4 vec4\\n#define lerp mix\\n#define frac fract\\n#define saturate(x) clamp(x,0.,1.)\\n#define atan2 atan\\nuniform vec4 kitSun,kitInk,kitHigh,kitSide,kitLow;uniform float kitTime;\\n'+core;
const s=new T.Vector3(...dusk.sun).normalize(),uniforms={kitSun:{value:new T.Vector4(...s,dusk.fog)},kitInk:{value:new T.Vector4(...dusk.ink,1)},kitHigh:{value:new T.Vector4(...dusk.high,dusk.exposure)},kitSide:{value:new T.Vector4(...dusk.side,dusk.haze)},kitLow:{value:new T.Vector4(...dusk.low,dusk.stars)},kitTime:{value:3}};
const make=(vertex,fragment,more={})=>new T.ShaderMaterial({uniforms,vertexShader:words+'varying vec3 at,n;varying vec4 c,sf;'+vertex,fragmentShader:words+'varying vec3 at,n;varying vec4 c,sf;'+fragment,toneMapped:false,...more});
const solid=make('attribute vec4 lit,surf;varying vec4 air;void main(){c=lit;sf=surf;n=mat3(modelMatrix)*normal;at=(modelMatrix*vec4(position,1.)).xyz;at=KitWind(at,surf.w,kitTime);air=KitHaze(at-cameraPosition);gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}','varying vec4 air;void main(){gl_FragColor=vec4(KitShow(mix(KitLight(at,at-cameraPosition,normalize(n),pow(c.rgb,vec3(2.2))*4.,c.a,sf,1.,kitTime),air.rgb,air.a)),1.);}'),leaf=solid.clone();leaf.uniforms=uniforms;leaf.side=T.DoubleSide;
const sky=make('void main(){at=position*100.+cameraPosition;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}','void main(){gl_FragColor=vec4(KitShow(KitSky(normalize(at-cameraPosition),kitTime)),1.);}',{side:T.BackSide,depthWrite:false}),sea=make('void main(){at=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);}','void main(){gl_FragColor=vec4(KitShow(KitSea(at,at-cameraPosition,kitTime)),1.);}');
const had={};async function load(name){if(!had[name])had[name]=(async()=>{const b=await(await fetch('/unity/Assets/Resources/Kit/'+name+'.kit')).arrayBuffer(),d=new DataView(b),k=d.getUint32(4,true),steps=d.getUint32(8,true);let p=28;const a=d.getUint32(p+4,true),l=d.getUint32(p+8,true);p+=12*steps;
 const buf=new ArrayBuffer(k*24);new Uint8Array(buf).set(new Uint8Array(b,p,k*24));const g=new T.BufferGeometry(),f=new T.InterleavedBuffer(new Float32Array(buf),6),i8=new T.InterleavedBuffer(new Int8Array(buf),24),u8=new T.InterleavedBuffer(new Uint8Array(buf),24);
 g.setAttribute('position',new T.InterleavedBufferAttribute(f,3,0));g.setAttribute('normal',new T.InterleavedBufferAttribute(i8,3,12,true));g.setAttribute('lit',new T.InterleavedBufferAttribute(u8,4,16,true));g.setAttribute('surf',new T.InterleavedBufferAttribute(u8,4,20,true));
 g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(p+k*24,p+k*24+(a+l)*12)),1));g.addGroup(0,a*3,0);g.addGroup(a*3,l*3,1);return g})();return new T.Mesh(await had[name],[solid,leaf])}
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.outputColorSpace=T.LinearSRGBColorSpace;document.body.append(r.domElement);
window.shoot=async(w,h,name)=>{const scene=new T.Scene();r.setPixelRatio(1);r.setSize(w,h);const back=new T.Mesh(new T.SphereGeometry(1,32,24),sky);back.frustumCulled=false;back.renderOrder=-1;scene.add(back);const camera=new T.PerspectiveCamera();camera.matrixAutoUpdate=true;
 if(name){const o=await load(name);scene.add(o);const g=o.geometry;g.computeBoundingSphere();const q=g.boundingSphere;camera.fov=28;camera.aspect=w/h;camera.updateProjectionMatrix();camera.position.copy(q.center).add(new T.Vector3(.25,.32,1).normalize().multiplyScalar(q.radius*4.1*(w<h?1.5:1)));camera.lookAt(q.center)}
 else{
  const wide=w>h,water=new T.Mesh(new T.PlaneGeometry(400,400).rotateX(-Math.PI/2),sea);water.position.y=-3;scene.add(water);
  for(const [n,x,y,z,size,turn] of setting(wide)){const o=await load(n);const m=new T.Mesh(o.geometry,o.material);m.position.set(x,y,z);m.scale.setScalar(size);m.rotation.y=turn;scene.add(m)}
  const view={x:0,y:0,w,h},hero=wide?{x:w*.33,y:h*.16,w:w*.34,h:h*.70}:{x:0,y:h*.27,w,h:h*.53},half=wide?1.18:1.02,l=lens(view,hero,half,0,-.02+half*1.92);
  const isles=wide?[[.106,.617,.172],[.82,.69,.11],[.93,.69,.1]]:[[.175,.20,.30],[.5,.195,.34],[.83,.20,.29]];
  for(const [i,n] of ['isle-mystery','isle-nest','isle-guard'].entries()){const [fx,fy,fw]=isles[i],o=await load(n),[x,y,z,step]=spotAt(l,view,fx*w,fy*h,depthOf(wide));o.position.set(x,y,z);o.scale.setScalar(scaleOf(fw*w,w)*step/4.1);scene.add(o)}
  const doll=new T.Group(),m=new T.MeshBasicMaterial({color:0xe9b7a0}),hair=new T.MeshBasicMaterial({color:0x8a3f2a}),dress=new T.MeshBasicMaterial({color:0xc0557a});for(const [g,mm,y] of [[new T.SphereGeometry(.58,24,18),hair,1.5],[new T.ConeGeometry(.45,.8,20),dress,.62],[new T.CylinderGeometry(.2,.22,.3,16),m,.15]]){const q=new T.Mesh(g,mm);q.position.y=y;doll.add(q)}scene.add(doll);
  camera.position.set(...l.eye);const [a,b,c,d,n,f]=l.box;camera.projectionMatrix.makePerspective(a,b,c,d,n,f);camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 r.render(scene,camera);const n=r.info.render.triangles,dot=new Uint8Array(4),gl=r.getContext(),t=performance.now();for(let i=0;i<6;i++){r.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,dot)}return n+' triangles, '+((performance.now()-t)/6).toFixed(0)+' ms'};window.ready=true</script>`;
const server=createServer(async(q,a)=>{const path=q.url.split('?')[0];if(path==='/')return a.setHeader('content-type','text/html').end(page);try{const b=await readFile(new URL('.'+path,root));a.setHeader('content-type',path.endsWith('.js')?'text/javascript':'application/octet-stream').end(b)}catch{a.writeHead(404).end()}}).listen(0);
await mkdir(out,{recursive:true});const executablePath=[process.env.CHROME_BIN,'/opt/pw-browsers/chromium','/usr/bin/google-chrome'].find(p=>p&&existsSync(p));
const browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
try{
 const tab=await browser.newPage();tab.on('console',m=>m.type()==='error'&&console.log(m.text().slice(0,900)));tab.on('pageerror',e=>console.log(e.message));await tab.goto('http://localhost:'+server.address().port);await tab.waitForFunction('window.ready');
 for(const [name,w,h,model] of names.length?names.map(n=>[n,760,600,n]):[['lobby-tall',480,1040],['lobby-wide',1160,540]]){await tab.setViewportSize({width:w,height:h});const n=await tab.evaluate(([w,h,m])=>shoot(w,h,m),[w,h,model]);await tab.screenshot({path:out+'/'+name+'.png'});console.log(name,n)}
}finally{await browser.close();server.close()}
