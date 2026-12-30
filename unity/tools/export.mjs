// Takes one home of level nine out of the game, as it stands, for the Unity trial:
//   node unity/tools/export.mjs            (from the root of the repository)
// Writes unity/Assets/Home: home.glb, home.json (planets, lamps, sun) and the two skies.
// Nothing of it is kept in git: the build makes it anew from the game.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync,readFileSync} from 'node:fs';
import {mkdir,writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {homeSave} from './home.mjs';
import {glb} from './glb.mjs';

const root=new URL('../../',import.meta.url),out=new URL('../Assets/Home/',import.meta.url);
const executablePath=[process.env.CHROME_BIN,'/opt/pw-browsers/chromium','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p));
const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,DB_PATH:':memory:',PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});
let browser;
try{
 const [line]=await once(server.stdout,'data'),url='http://127.0.0.1:'+Number(String(line).trim().split(' ').at(-1));
 browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--no-sandbox']});
 const page=await browser.newPage({viewport:{width:900,height:500},serviceWorkers:'block'});page.setDefaultTimeout(120000);
 page.on('pageerror',e=>console.log('ERROR',e.message));
 // Opens the parts of the scene that the game keeps to itself, in this one page only.
 const change={
  '/nest-page.js':[['ui.scene=nestScene(','window.nestUI=ui;ui.scene=nestScene(']],
  '/render.js':[['/swiftshader|llvmpipe|softpipe|software|basic render/i','/nothing/']],
  '/nest-scene.js':[['  cpu,low,camera,goal','  T,scene,renderer,sun,cpu,low,camera,goal']]
 };
 await page.route('**/*',async r=>{
  const a=new URL(r.request().url());if(a.origin!==url)return r.abort();
  const list=change[a.pathname];if(!list)return r.continue();
  const response=await r.fetch();let body=await response.text();
  for(const [x,y] of list){if(!body.includes(x))throw Error('Update export.mjs: '+a.pathname);body=body.replace(x,y)}
  return r.fulfill({response,body})
 });
 // A morning in June, so that every build shows the same season.
 await page.addInitScript(([save,now])=>{let seed=7;Math.random=()=>(seed=seed*16807%2147483647)/2147483647;const d=now-Date.now(),real=Date.now.bind(Date);Date.now=()=>real()+d;localStorage.setItem('anh3.d1.local.v1',JSON.stringify(save))},[await homeSave(9),Date.parse('2026-06-10T03:00:00Z')]);
 await page.goto(url+'/?may=1');await page.waitForSelector('#nest');await page.waitForSelector('#islandLoad',{state:'detached'}).catch(()=>{});
 await page.evaluate(()=>document.querySelector('#nest').click());await page.waitForSelector('.nsDock button',{state:'attached'});await page.waitForSelector('.nestDoor',{state:'detached'});
 await page.addScriptTag({content:readFileSync(new URL('collect.js',import.meta.url),'utf8').replace('export ','window.collect=')});
 const at=(hour,o)=>page.evaluate(async([hour,o])=>{
  const s=nestUI.scene;s.setAir({hour,sky:'nang',season:'ha'},{now:true});s.set({out:true});s.flush();s.frameWhole({yaw:.6,pitch:.42,now:true});
  for(let i=0;i<4;i++)await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));s.flush();return collect(o)
 },[hour,o]);
 const day=await at('sang',{}),night=await at('toi',{skyOnly:true}),tris=day.groups.reduce((n,g)=>n+g.tris,0);
 if(tris<1e6||day.sprites.length<6)throw Error('The home is not complete: '+tris);
 await mkdir(out,{recursive:true});
 const file=(name,data)=>writeFile(new URL(name,out),data),png=s=>Buffer.from(s.split(',')[1],'base64');
 // Unity leaves out a name that ends with ~. Trial.cs brings the home in once URP is set.
 await file('home.glb~',glb(day));
 await file('sky_day.jpg',png(day.sky));await file('sky_night.jpg',png(night.sky));
 const worlds=day.sprites.filter(q=>q.far);if(worlds.length)await file('worlds.png',png(day.pictures.find(q=>q.name===worlds[0].pic).url));
 await file('home.json',JSON.stringify({sun:day.sun,moon:night.sun,lights:day.lights,worlds:worlds.map(({at,size,box})=>({at,size,box}))}));
 console.log('Triangles',tris,'surfaces',day.groups.length,'worlds',worlds.length,'lamps',day.lights.length)
}finally{await browser?.close();server.kill()}
