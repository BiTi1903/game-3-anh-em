// First download, reopening and an update, with the real service worker.
// Needs dist/github from npm run build:github. Serves it like GitHub Pages:
// every file has an ETag and must be asked for again on the next visit.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createHash} from 'node:crypto';
import {existsSync,readFileSync,statSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import {launchBrowser,openIsle} from './local-pages.mjs';

const dir=resolve('dist/github'),assets='/game-3-anh-em/';
const types={js:'text/javascript',css:'text/css',html:'text/html;charset=utf-8',json:'application/json',webp:'image/webp',png:'image/png',svg:'image/svg+xml',woff2:'font/woff2',mp4:'video/mp4'};
const changed=new Map();
let browser,server,home,sent=[],lag=0,active=0,peak=0,groups=0;
before(async()=>{
 server=http.createServer((req,res)=>{
  let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
  path=path.startsWith(assets)?path.slice(assets.length):path.slice(1);
  if(!path||path.endsWith('/'))path+='index.html';
  const file=resolve(dir,path);
  if(!file.startsWith(dir+sep)||!existsSync(file)||!statSync(file).isFile()){res.writeHead(404);return res.end()}
  const body=changed.get(path)||readFileSync(file),tag='"'+createHash('md5').update(body).digest('hex')+'"';
  const head={'Content-Type':types[path.split('.').at(-1)]||'application/octet-stream','Cache-Control':'max-age=0',ETag:tag};
  if(req.headers['if-none-match']===tag){res.writeHead(304,head);return res.end()}
  sent.push(path);
  // How many groups are on their way at once. A real network takes a while.
  if(!lag){res.writeHead(200,head);return res.end(body)}
  const group=path.startsWith('bundles/');if(group){active++;peak=Math.max(peak,active);groups++}
  setTimeout(()=>{if(group)active--;res.writeHead(200,head);res.end(body)},lag)
 });
 await new Promise(ready=>server.listen(0,ready));
 home='http://localhost:'+server.address().port+'/dao-bi-an/?may=1';
 browser=await launchBrowser()
});
after(async()=>{await browser?.close();server?.close()});

test('Files are downloaded once, reused on the next visit, and only a changed one after an update',async()=>{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await context.addInitScript(()=>{if(!localStorage.getItem('anh3.d1.local.v1'))localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',islandSeason:1,coins:500}));localStorage.setItem('anh3.installSeen','1')});
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
 const visit=async()=>{sent=[];await page.goto(home);await page.waitForSelector('#map')};
 const lobby=()=>page.waitForSelector('#islandLoad',{state:'detached'});
 const complete=()=>page.waitForFunction(()=>/Đã tải đủ/.test(document.querySelector('.assetNote')?.textContent));
 await visit();
 await page.evaluate(async()=>{
  const store=await caches.open('anh3-intro');
  const film=name=>new URL('intro/'+name,document.baseURI).href,body=()=>new Response('example',{headers:{'Content-Length':'7'}});
  await store.put(film('doc-1440.mp4?v=48s'),body());
  await store.put(film('doc-4k.mp4?v=25s'),body())
 });
 await page.tap('.assetGate [data-asset=all]');
 await complete();
 assert.ok(sent.some(path=>path.startsWith('bundles/')));
 assert.ok(sent.filter(path=>path.startsWith('art/model/')).length<60);
 assert.ok(!sent.some(path=>path.startsWith('intro/')));
 await page.tap('.assetGate [data-asset=play]');
 await lobby();

 await visit();await lobby();
 await page.waitForTimeout(4000);
 assert.equal(await page.locator('.assetGate').count(),0);
 assert.deepEqual(sent,[],'A complete device must not download again');

 // Publish a release in which one picture differs.
 const list=JSON.parse(readFileSync(resolve(dir,'asset-list.json'),'utf8')),from=list.revision,to='c'.repeat(12);
 const picture=Buffer.concat([readFileSync(resolve(dir,'art/stickers.webp')),Buffer.from([0])]);
 const entry=Object.values(list.groups).flat().find(([path])=>path==='art/stickers.webp');
 entry[1]=createHash('sha256').update(picture).digest('hex').slice(0,12);
 const code=/\.(js|css|html)$/,own=[...Object.values(list.groups).flat().map(([path])=>path),'launch.js','dao-bi-an/index.html'];
 for(const path of own.filter(path=>code.test(path))){
  const text=readFileSync(resolve(dir,path),'utf8');
  if(!text.includes(from))continue;
  const next=text.replaceAll(from,to);changed.set(path,Buffer.from(next));
  const row=Object.values(list.groups).flat().find(([name])=>name===path);
  if(row)row[1]=createHash('sha256').update(next).digest('hex').slice(0,12)
 }
 list.revision=to;changed.set('asset-list.json',Buffer.from(JSON.stringify(list)));changed.set('art/stickers.webp',picture);
 await visit();await lobby();
 await page.evaluate(()=>document.querySelector('[data-act=settings]').click());
 await complete();
 const art=sent.filter(path=>/^(art|app|clips)\//.test(path));
 assert.deepEqual(art,['art/stickers.webp']);
 assert.ok(!sent.some(path=>path.startsWith('bundles/')));
 assert.ok(!sent.includes('three.module.min.js'),'Unchanged code must be reused');

 assert.deepEqual(await page.evaluate(async()=>(await (await caches.open('anh3-intro')).keys()).map(key=>key.url.split('/').at(-1))),['doc-1440.mp4?v=48s'],'The film of an older release is removed');
 // Clearing removes the files and nothing else.
 await page.tap('[data-asset=clear]');
 assert.equal(await page.locator('[data-asset=clear]').innerText(),'Bấm lần nữa để xóa');
 assert.equal(await page.evaluate(()=>caches.has('anh3-intro')),true);
 await page.tap('[data-asset=clear]');
 await page.waitForFunction(()=>/Đã xóa/.test(document.querySelector('.assetNote').textContent));
 const state=await page.evaluate(async()=>({files:(await (await caches.open('anh3-files')).keys()).length,name:JSON.parse(localStorage.getItem('anh3.d1.local.v1')).name}));
 assert.deepEqual(state,{files:1,name:'Bé Mây'});
 assert.equal(await page.evaluate(()=>caches.has('anh3-intro')),false);
 assert.deepEqual(errors,[]);
 await context.close()
});

test('On Đảo Pet the rest comes in one group at a time, and not at all under a finger',async()=>{
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await context.addInitScript(()=>{
  const ids=[1,2,3,4];
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',islandSeason:1,graphics:'speed',xp:5600,coins:500,farm:{nursery:2,hatched:ids,helper:1,fed:Object.fromEntries(ids.map(i=>[i,26])),tutorial:true,harvests:62,opened:3,stars:21,food:15,foodRule:1,barn:5}}));
  localStorage.setItem('anh3.installSeen','1');
  if(sessionStorage.getItem('fill'))localStorage.setItem('anh3.assets',JSON.stringify({asked:true,on:true,wifi:true,hd:false}));
  else localStorage.setItem('anh3.assets',JSON.stringify({asked:true,on:false,wifi:true,hd:false}))
 });
 const page=await context.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(30000);
 const lobby=async()=>{await page.waitForSelector('#map');await page.waitForSelector('#islandLoad',{state:'detached'})};
 await page.goto(home);await lobby();await page.waitForFunction(()=>navigator.serviceWorker.controller);
 // Hold the queue in the lobby until the island is open.
 await page.evaluate(()=>sessionStorage.setItem('fill','1'));
 await page.reload();await lobby();
 const hold=()=>page.evaluate(()=>document.dispatchEvent(new PointerEvent('pointerdown',{pointerId:77}))),free=()=>page.evaluate(()=>document.dispatchEvent(new PointerEvent('pointerup',{pointerId:77})));
 await hold();await openIsle(page,'pets');await page.waitForSelector('.skyFarm.atlasMode');
 lag=150;await page.waitForTimeout(1200);active=peak=groups=0;
 await page.waitForTimeout(1500);assert.equal(groups,0);
 await free();await page.waitForTimeout(5000);
 assert.ok(groups>2,'groups on the island: '+groups);assert.equal(peak,1);
 // Back in the lobby they come four at a time again.
 await page.locator('#modal .skyFarm header [data-farm=exit]').tap();await page.locator('#modal .exit').tap();
 await page.waitForFunction(()=>!document.querySelector('#modal[open]'));
 for(let i=0;i<60&&peak<2;i++)await page.waitForTimeout(150);
 assert.ok(peak>1&&peak<=4,'lanes in the lobby: '+peak);
 lag=0;await context.close();assert.deepEqual(errors,[])
});
