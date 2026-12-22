import assert from 'node:assert/strict';
import test from 'node:test';
import {launchBrowser,home,localRoutes} from './local-pages.mjs';

test('New section clips match the target, allow skipping, and respect local preferences',async t=>{
 const browser=await launchBrowser();
 t.after(()=>browser.close());
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(60000);
 const errors=[],clips=new Set();
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(r.url().includes('/clips/'))clips.add(r.url().split('/').at(-1))});
 await localRoutes(p);
 await p.addInitScript(()=>{
  // Measure in the same browser task as playback, even on busy CI runners.
  window.starts=[];
  document.addEventListener('play',e=>{
   const d=e.target.closest('#areaClip');
   if(!d||window.starts.length>=6)return;
   const skip=d.querySelector('button'),r=skip.getBoundingClientRect();
   window.starts.push({src:e.target.src,height:r.height,left:r.left,right:r.right,width:innerWidth});
   skip.click()
  },true);
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Mây',islandSeason:1,graphics:'speed',sound:false,
   farm:{nursery:2,hatched:[1,2],helper:1,tutorial:true,harvests:62,opened:3}}))
 });
 const tap=q=>p.locator(q+':visible').first().tap();
 let count=0;
 const check=async key=>{
  console.log('Entering',key);
  await p.waitForFunction(n=>window.starts.length>n,count);
  const r=await p.evaluate(i=>window.starts[i],count++);
  assert.ok(r.src.endsWith('/clips/'+key+'.mp4'),r.src);
  assert.ok(r.height>=44&&r.left>=0&&r.right<=r.width,JSON.stringify(r));
  await p.waitForSelector('#areaClip',{state:'detached'})
 };
 await p.goto(home+'?may=1');
 await check('lobby');
 await p.waitForSelector('#islandLoad',{state:'detached'});
 assert.ok([...clips].every(f=>f==='lobby.mp4'));
 await tap('#hobbies [data-act=pets]');
 await check('pets');
 await p.waitForSelector('.mapWindow');
 await tap('[data-farm=nursery][data-index="1"]');
 await check('album');
 await p.waitForSelector('.speciesCard');
 await tap('header [data-farm=exit]');
 await p.waitForSelector('#modal',{state:'hidden'});
 await p.setViewportSize({width:668,height:360});
 await tap('#hobbies [data-act=farm]');
 await check('farm');
 await p.waitForSelector('.grove');
 await tap('header [data-farm=exit]');
 await p.waitForSelector('#modal',{state:'hidden'});
 await tap('#menu [data-act=dress]');
 await check('dress');
 await p.waitForSelector('#modal[open]');
 await p.evaluate(()=>window.anh3Back());
 await p.waitForSelector('#modal',{state:'hidden'});
 await tap('#hobbies [data-act=fish]');
 await check('fish');
 await p.waitForSelector('#tableGames:not([hidden])');
 await p.evaluate(()=>window.anh3Back());
 await p.waitForSelector('#lobby:not([hidden])');
 await tap('#hobbies [data-act=farm]');
 await p.waitForSelector('.grove');
 assert.equal(await p.locator('#areaClip').count(),0);
 await tap('header [data-farm=exit]');
 await tap('#tools [data-act=settings]');
 await tap('[data-auto-clips]');
 await tap('[data-clip=dress]');
 await p.waitForFunction(()=>document.querySelector('#areaClip video')?.currentTime>.05);
 await p.waitForSelector('#areaClip',{state:'detached'});
 assert.equal(await p.locator('[data-auto-clips]').getAttribute('aria-pressed'),'false');
 assert.ok(clips.has('dress.mp4'));
 assert.deepEqual(errors,[])
});

test('A slow media response cannot trap the player, and reduced motion prevents automatic playback',async t=>{
 const browser=await launchBrowser();
 t.after(()=>browser.close());
 const p=await browser.newPage({serviceWorkers:'block'});
 const site='https://clips.test/';
 let requests=0;
 await p.route('**/*',route=>{
  const file=route.request().url().slice(site.length);
  if(file==='')return route.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'});
  if(['clips.js','places.js'].includes(file))return route.fulfill({path:'public/'+file});
  if(file.endsWith('.mp4')){requests++;return}
  return route.abort()
 });
 await p.goto(site);
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.evaluate(async()=>{const {previewClip}=await import('./clips.js');await previewClip('pets',{})});
 assert.equal(requests,0);
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.evaluate(async()=>{const {previewClip}=await import('./clips.js');await previewClip('pets',{})});
 assert.ok(requests>0);
 assert.equal(await p.locator('#areaClip').count(),0)
});
