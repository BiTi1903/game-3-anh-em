// Photographs every hall behind an outfit into public/art/runway-<name>.webp: what shows while the hall itself
// loads, and instead of it on a machine that cannot draw one. Run it after scripts/kit/halls.py or a change
// in public/hall-looks.js: node scripts/hall-stills.mjs [names]
import {createServer} from 'node:http';
import {createRequire} from 'node:module';
import {readFile,writeFile} from 'node:fs/promises';
import {looks} from '../public/hall-looks.js';

let chromium;
try{({chromium}=await import('playwright'))}catch{({chromium}=createRequire('/usr/lib/node_modules/')('playwright'))}
const root=new URL('../public/',import.meta.url),jobs=process.argv[2]?.split(',')??Object.keys(looks);
const server=createServer(async(request,response)=>{
 const file=request.url.split('?')[0].slice(1);
 if(file==='blank.html'){response.setHeader('content-type','text/html');response.end('<body>');return}
 try{
  const data=await readFile(new URL(file,root));
  response.setHeader('content-type',file.endsWith('.js')?'text/javascript':'application/octet-stream');response.end(data)
 }catch{response.statusCode=404;response.end()}
}).listen(0,'127.0.0.1');
await new Promise(done=>server.once('listening',done));
const url='http://127.0.0.1:'+server.address().port+'/blank.html';
const browser=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
await Promise.all([0,1,2].map(async()=>{
 for(let name;name=jobs.shift();){
  const page=await browser.newPage();await page.goto(url);
  const picture=await page.evaluate(async name=>{
   const {hallView}=await import('/hall-view.js'),canvas=document.createElement('canvas'),view=hallView(canvas,{level:2});
   await view.show(name);
   // The feet at .74 of the height: studio.css, lobby-home.css and photo.js count on it.
   Object.assign(view.view,{w:1280,h:1280,dpr:1,foot:[640,947],unit:187,depth:7.5,eye:1.6,yaw:0,feet:[99]});view.draw(7.3);
   for(let quality=.90;;quality-=.04){const data=canvas.toDataURL('image/webp',quality);if(data.length*.75<235000||quality<.5)return data.split(',')[1]}
  },name);
  const data=Buffer.from(picture,'base64');await writeFile(new URL('art/runway-'+name+'.webp',root),data);
  console.log(name,Math.round(data.length/1024)+' KB');await page.close()
 }
}));
await browser.close();server.close();
