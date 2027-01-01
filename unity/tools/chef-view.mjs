// Shows the characters of the Unity app in a browser without Unity:
//   node unity/tools/chef-view.mjs <folder for pictures> [first hair style] [how many] [hero 0|1] [back|side, body, guest, hat, sets, old in any mix]
import {createServer} from 'node:http';
import {mkdir,readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {chromium} from 'playwright-core';
const root=new URL('../../public/',import.meta.url),[out='/tmp/chef',first='0',many='6',hero='0',view='']=process.argv.slice(2);
const page=`<!doctype html><style>body{margin:0}</style><script>addEventListener('unhandledrejection',e=>{console.error(e.reason?.stack||e.reason);window.ready=true});addEventListener('error',e=>{console.error(e.message+' '+e.filename+':'+e.lineno);window.ready=true},true)</script><script type="module">
const view=${JSON.stringify(view)};globalThis.anh3Fine=!view.includes('old');
const T=await import('/three.module.min.js'),{studio}=await import('/models.js'),{cleanLook}=await import('/closet.js'),{outfitSet}=await import('/outfit-sets.js');
const n=${+many},W=330,H=view.includes('body')?470:330,r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
r.setSize(W*3,H*Math.ceil(n/3));r.setScissorTest(true);r.setClearColor(0xcdb7dd);document.body.append(r.domElement);
const S=studio({avatar:view.includes('guest')?'guest':'portrait'});
for(let i=0;i<n;i++){const look=cleanLook([]);look[7]=(${+first}+i)%26;look[9]=i%6;look[10]=(i>>1)%6;look[11]=i%7;look[12]=i%5;look[17]=i%5;look[8]=i%8;if(view.includes('hat')){if(i<7)look[19]=1+i%7;else if(i<10)look[34]=i-6;else look[43]=1}else if(view.includes('sets'))look.splice(0,look.length,...outfitSet({hero:${+hero},purchases:[],coins:0,look:cleanLook([])},${+first}+i).look);else look[1]=9;
 const scene=new T.Scene(),cam=view.includes('body')?new T.OrthographicCamera(-.85,.85,2.1,-.32,.1,20):new T.OrthographicCamera(-.85,.85,2.02,.32,.1,20);
 for(const [c,k,...at] of [[0xffedd6,1.92,4.1,5.3,6.8],[0xffc79c,2.9,-3.1,4.9,-5.2],[0xffc9dc,.55,2.5,-2.5,3.5]]){const l=new T.DirectionalLight(c,k);l.position.set(...at);scene.add(l)}
 scene.add(new T.HemisphereLight(0xf1ebff,0xffdcd0,1.5));const a=new T.Group();scene.add(a);S.chef(a,${+hero},look,'',!view.includes('cook'));a.updateMatrixWorld(true);a.rotation.y=view.includes('back')?2.6:view.includes('side')?-1.1:-.25;
 cam.position.set(0,.6,8);cam.lookAt(0,.6,0);cam.position.y=0;cam.rotation.set(0,0,0);
 const y=Math.floor(i/3);r.setViewport(i%3*W,(Math.ceil(n/3)-1-y)*H,W,H);r.setScissor(i%3*W,(Math.ceil(n/3)-1-y)*H,W,H);r.render(scene,cam);console.log('hair '+look[7]+': '+r.info.render.triangles+' triangles, '+r.info.render.calls+' draws')}
window.ready=true</script>`;
const server=createServer(async(q,a)=>{const path=q.url.split('?')[0];if(path==='/')return a.setHeader('content-type','text/html').end(page);try{const b=await readFile(new URL('.'+path,root));a.setHeader('content-type',path.endsWith('.js')?'text/javascript':path.endsWith('.webp')?'image/webp':'application/octet-stream').end(b)}catch{a.writeHead(404).end()}}).listen(0);
await mkdir(out,{recursive:true});const executablePath=[process.env.CHROME_BIN,'/opt/pw-browsers/chromium','/usr/bin/google-chrome'].find(p=>p&&existsSync(p));
const browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']});
try{const tab=await browser.newPage({viewport:{width:990,height:Math.ceil(many/3)*(view.includes('body')?470:330)}});tab.on('pageerror',e=>console.log(e.stack.slice(0,600)));tab.on('console',m=>(m.type()==='error'||m.text().startsWith('hair '))&&console.log(m.text().slice(0,300)));
 // Every haircut on either of the two, also those the shop keeps for the other one.
 await tab.route('**/closet.js',async r=>{const a=await r.fetch();r.fulfill({response:a,body:(await a.text()).replace('const l=cleanLook(raw);','if(raw[1]===9){const l=cleanLook(raw);l[1]=9;return l}const l=cleanLook(raw);if(l)return l;')})});
 await tab.goto('http://localhost:'+server.address().port);await tab.waitForFunction('window.ready',null,{timeout:40000});await tab.screenshot({path:out+'/hair-'+first+(view?'-'+view:'')+'.png'})
}finally{await browser.close();server.close()}
