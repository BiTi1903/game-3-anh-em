// Run after build:github. All URLs, including the two films, are served locally.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {home,launchBrowser,localRoutes} from './local-pages.mjs';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});

async function visitor(t,width,height,options={},fresh=false){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',...options});
 page.setDefaultTimeout(8000);
 const errors=[],media=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',req=>{
  const path=new URL(req.url()).pathname;
  if(path.includes('/intro/'))media.push(path.split('/').at(-1))
 });
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
 if(!fresh)await page.addInitScript(()=>localStorage.setItem('anh3.welcomeFilm.v1','1'));
 await localRoutes(page);
 return {page,media}
}

const network=(page,net)=>page.addInitScript(value=>Object.defineProperty(navigator,'connection',{value}),net);
async function start(page){
 await page.click('#watchFilm');
 await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
 return page.locator('#welcomeFilm video')
}
const closed=page=>page.locator('#welcomeFilm').waitFor({state:'detached'});

for(const [name,w,h] of [['doc',390,844],['ngang',1280,720]]){
 test('The '+name+' trailer starts on demand with sound and only shows Skip after 10 seconds',async t=>{
  const {page,media}=await visitor(t,w,h);
  await network(page,{downlink:8});
  await page.goto(home);
  await page.fill('#accountName','May');
  assert.deepEqual(media,[]);
  assert.equal(await page.locator('#playLocal').count(),0);
  const video=await start(page);
  assert.equal(await video.evaluate(v=>!v.muted&&v.volume>0&&v.playsInline&&!v.controls),true);
  assert.deepEqual(await video.evaluate(v=>[v.videoWidth,v.videoHeight]),h>w?[1080,1920]:[1920,1080]);
  assert.equal(await page.locator('#welcomeFilm button').count(),1);
  assert.equal(await page.locator('.filmSkip').isVisible(),false);
  await video.evaluate(v=>{v.currentTime=13});
  await page.waitForFunction(()=>!document.querySelector('#welcomeFilm video').seeking);
  assert.ok(await video.evaluate(v=>v.currentTime<10));
  await page.setViewportSize({width:h,height:w});
  // Accelerate actual playback without seeking. Local files have no byte ranges.
  await video.evaluate(v=>{v.playbackRate=3});
  await page.waitForFunction(()=>document.querySelector('#welcomeFilm video').currentTime>=8);
  assert.equal(await page.locator('.filmSkip').isVisible(),false);
  await page.getByRole('button',{name:'Bỏ qua'}).waitFor();
  assert.ok(await video.evaluate(v=>v.currentTime>=10));
  if(name==='doc')await page.click('.filmSkip');
  else await page.waitForFunction(()=>!document.querySelector('#welcomeFilm'));
  await closed(page);
  assert.equal(await page.inputValue('#accountName'),'May');
  assert.ok(media.includes(name+'.mp4')&&media.every(file=>file.startsWith(name+'.')));
  media.length=0;
  await page.reload();
  await page.waitForSelector('#accountName');
  assert.deepEqual(media,[])
 })
}

test('A high density screen opens just its 4K film on a fast connection',async t=>{
 for(const [name,w,h,dpr] of [['doc',390,844,3],['ngang',1600,900,2]]){
  const {page,media}=await visitor(t,w,h,{deviceScaleFactor:dpr});
  await network(page,{effectiveType:'4g',downlink:24});
  await page.goto(home);
  const video=await start(page);
  assert.deepEqual(await video.evaluate(v=>[v.videoWidth,v.videoHeight]),h>w?[2160,3840]:[3840,2160]);
  assert.deepEqual([...new Set(media.filter(f=>f.endsWith('.mp4')))],[name+'-4k.mp4']);
  await page.keyboard.press('Escape');
  await closed(page)
 }
});

test('Slow and metered links use smaller videos, failed 4K falls back to Full HD',async t=>{
 for(const [net,width] of [[{downlink:1.8},1280],[{downlink:10,saveData:true},854],[{downlink:24},1920]]){
  const {page,media}=await visitor(t,1280,720,{deviceScaleFactor:2});
  await network(page,net);
  await page.route('**/intro/ngang-4k.mp4',r=>r.abort());
  await page.goto(home);
  const video=await start(page);
  assert.equal(await video.evaluate(v=>v.videoWidth),width);
  assert.equal(media.includes('ngang-4k.mp4'),width===1920);
  assert.equal(media.includes('ngang.mp4'),width===1920);
  await page.keyboard.press('Escape');
  await closed(page)
 }
});

test('Room links and reduced motion skip all film downloads',async t=>{
 for(const query of ['?phong=ABCDEF','']){
  const {page,media}=await visitor(t,568,320,{reducedMotion:query?'no-preference':'reduce'},true);
  await page.goto(home+query);
  await page.waitForSelector('#accountName');
  assert.equal(page.url(),home+query);
  assert.deepEqual(media,[])
 }
});

test('A missing film does not block sign-in',async t=>{
 const {page,media}=await visitor(t,390,844);
 await network(page,{downlink:8});
 await page.route('**/intro/*.mp4',r=>r.abort());
 await page.goto(home);
 await page.click('#watchFilm');
 await page.locator('.warn').waitFor();
 assert.deepEqual([...new Set(media.filter(f=>f.endsWith('.mp4')))],['doc.mp4','doc-720.mp4','doc-480.mp4']);
 await closed(page);
 await page.fill('#accountName','May')
});

test('A WebView blocking audio allows a fresh attempt from the film icon',async t=>{
 const {page}=await visitor(t,568,320);
 await page.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   HTMLMediaElement.prototype.play=play;
   return Promise.reject(new DOMException('Tap required','NotAllowedError'))
  }
 });
 await page.goto(home);
 await page.click('#watchFilm');
 await page.locator('.warn').waitFor();
 await closed(page);
 const video=await start(page);
 assert.equal(await video.evaluate(v=>v.muted),false);
 await page.keyboard.press('Escape');
 await closed(page);
 assert.equal(await page.locator('.warn').innerText(),'')
});

test('A stalled player releases the form and the movie element',async t=>{
 const {page}=await visitor(t,390,844);
 await page.addInitScript(()=>{
  HTMLMediaElement.prototype.play=()=>new Promise(()=>{});
  const schedule=window.setTimeout;
  window.setTimeout=(fn,ms,...args)=>schedule(fn,ms===15000?500:ms,...args)
 });
 await page.goto(home);
 await page.click('#watchFilm');
 await page.waitForSelector('#welcomeFilm video');
 await page.locator('.warn').waitFor();
 await closed(page);
 await page.fill('#accountName','May')
});

test('First visit plays before the form, recovers blocked autoplay, and reloads without media',async t=>{
 const {page,media}=await visitor(t,390,844,{},true);
 await page.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   HTMLMediaElement.prototype.play=play;
   return Promise.reject(new DOMException('Gesture required','NotAllowedError'))
  }
 });
 await page.goto(home);
 const v=page.locator('#welcomeFilm video');
 await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
 assert.equal(await page.locator('#accountName').count(),0);
 assert.ok(await v.evaluate(x=>x.muted));
 await page.mouse.click(150,300);
 assert.equal(await v.evaluate(x=>x.muted),false);
 await v.evaluate(x=>x.playbackRate=4);
 await page.click('.filmSkip');
 await page.waitForSelector('#accountName');
 media.length=0;
 await page.reload();
 await page.waitForSelector('#watchFilm');
 assert.deepEqual(media,[])
});
