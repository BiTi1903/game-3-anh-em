// Run after build:github. All URLs, including the two films, are served locally.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {home,launchBrowser,localRoutes} from './local-pages.mjs';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});

async function visitor(t,width,height,options={}){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',...options});
 page.setDefaultTimeout(8000);
 const errors=[],media=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.on('request',req=>{
  const path=new URL(req.url()).pathname;
  if(path.includes('/intro/'))media.push(path.split('/').at(-1))
 });
 t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
 await localRoutes(page);
 return {page,media}
}

for(const [name,w,h] of [['doc',390,844],['ngang',1280,720]]){
 test('Only the '+name+' film precedes a first sign-in',async t=>{
  const {page,media}=await visitor(t,w,h);
  await page.goto(home);
  await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
  assert.equal(await page.locator('#accountName').count(),0);
  const video=page.locator('#welcomeFilm video');
  assert.equal(await video.evaluate(v=>v.muted&&v.playsInline),true);
  assert.equal(await video.evaluate(v=>v.videoHeight>v.videoWidth),h>w);
  await page.click('[aria-label="Bật tiếng"]');
  assert.equal(await video.evaluate(v=>v.muted),false);
  await page.click('[aria-label="Tắt tiếng"]');
  await page.setViewportSize({width:h,height:w});
  if(name==='doc')await page.click('.filmSkip');
  // Play to the end. The fixture serves the entire file without byte ranges.
  else await video.evaluate(v=>{v.playbackRate=5});
  await page.waitForSelector('#accountName');
  assert.equal(await page.locator('#welcomeFilm').count(),0);
  assert.ok(media.includes(name+'.mp4')&&media.every(file=>file.startsWith(name+'.')));
  media.length=0;
  await page.reload();
  await page.waitForSelector('#accountName');
  assert.deepEqual(media,[])
 })
}

test('Room links and reduced motion skip all film downloads',async t=>{
 for(const query of ['?phong=ABCDEF','']){
  const {page,media}=await visitor(t,568,320,{reducedMotion:query?'no-preference':'reduce'});
  await page.goto(home+query);
  await page.waitForSelector('#accountName');
  assert.equal(page.url(),home+query);
  assert.deepEqual(media,[])
 }
});

test('A missing film does not block sign-in',async t=>{
 const {page,media}=await visitor(t,390,844);
 await page.route('**/intro/doc.mp4',r=>r.abort());
 await page.goto(home);
 await page.waitForSelector('#accountName');
 assert.ok(media.includes('doc.mp4'));
 assert.equal(await page.locator('#welcomeFilm').count(),0)
});

test('A WebView can require a tap before starting playback',async t=>{
 const {page}=await visitor(t,568,320);
 await page.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   HTMLMediaElement.prototype.play=play;
   return Promise.reject(new DOMException('Tap required','NotAllowedError'))
  }
 });
 await page.goto(home);
 await page.click('.filmStart');
 await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
 await page.keyboard.press('Escape');
 await page.waitForSelector('#accountName')
});

test('A stalled player releases the form and the movie element',async t=>{
 const {page}=await visitor(t,390,844);
 await page.addInitScript(()=>{
  HTMLMediaElement.prototype.play=()=>new Promise(()=>{})
 });
 await page.goto(home);
 await page.waitForSelector('#welcomeFilm video');
 await page.waitForSelector('#accountName');
 assert.equal(await page.locator('#welcomeFilm').count(),0)
});
