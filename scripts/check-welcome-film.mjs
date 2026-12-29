// Run after build:github. All URLs, including the two films, are served locally.
import {after,before,test} from 'node:test';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {devices} from 'playwright-core';
import {home,launchBrowser,localRoutes} from './local-pages.mjs';
import {filmShown} from '../public/film-asset.js';

// The film is put away for now. These tests wait for it to come back.
const film={skip:!filmShown&&'the opening film is hidden'};

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});

async function visitor(t,width,height,options={},fresh=false){
 const page=await browser.newPage({viewport:{width,height},serviceWorkers:'block',...options});
 page.setDefaultTimeout(20000);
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

test('The short link keeps the island while login starts, including a rotation',async t=>{
 const {page}=await visitor(t,390,844);
 const launch=Promise.withResolvers(),entry=Promise.withResolvers();
 t.after(()=>{launch.resolve();entry.resolve()});
 await page.route('**/launch.js*',async route=>{await launch.promise;await route.fallback()});
 await page.route('**/main.js*',async route=>{await entry.promise;await route.fallback()});
 await page.goto(home,{waitUntil:'commit'});
 const island=page.locator('#islandLoad');
 await island.locator('img.lit').waitFor();
 const fits=()=>island.evaluate(root=>[...root.children].every(el=>{
  const r=el.getBoundingClientRect();
  return r.left>=0&&r.top>=0&&r.right<=innerWidth&&r.bottom<=innerHeight
 }));
 assert.ok(await fits());
 const first=await island.elementHandle();
 launch.resolve();
 await page.locator('#gate').waitFor({state:'attached'});
 assert.ok(await first.evaluate(el=>el===document.getElementById('islandLoad')));
 await page.setViewportSize({width:568,height:320});
 assert.ok(await fits());
 const motion=()=>island.evaluate(root=>root.getAnimations({subtree:true}).map(a=>a.animationName));
 assert.ok((await motion()).includes('isleFall'));
 assert.ok((await motion()).includes('starOrbit'));
 await page.emulateMedia({reducedMotion:'reduce'});
 assert.deepEqual(await motion(),[]);
 entry.resolve();
 await page.locator('#gate #brand img').waitFor();
 assert.equal(await island.isVisible(),false)
});

const network=(page,net)=>page.addInitScript(value=>Object.defineProperty(navigator,'connection',{value}),net);
// The page asks before it downloads. A film kept on the device plays at once.
async function choose(page,edition='full'){
 await page.waitForFunction(()=>{
  const card=document.querySelector('.filmCard');
  return card?.dataset.step==='ask'||document.querySelector('#welcomeFilm video')?.src
 });
 if(!await page.locator('.filmCard[data-step=ask]').isVisible())return;
 const sharp=page.locator('[data-film='+edition+']');
 await (await sharp.isVisible()?sharp:page.locator('[data-film=light]')).click()
}
async function start(page){
 await page.click('#watchFilm');
 await choose(page);
 await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
 return page.locator('#welcomeFilm video')
}
const closed=page=>page.locator('#welcomeFilm').waitFor({state:'detached'});

const films=media=>media.filter(f=>f.endsWith('.mp4'));
const anyFilm='**/intro/*.mp4*';

for(const [name,w,h] of [['doc',390,844],['ngang',1280,720]]){
 test('The '+name+' film plays with audio to the end without a scrub or reload on rotation',film,async t=>{
  const {page,media}=await visitor(t,w,h);
  await network(page,{downlink:8});
  await page.goto(home);
  await page.fill('#accountName','May');
  assert.deepEqual(media,[]);
  assert.equal(await page.locator('#playLocal').count(),0);
  const video=await start(page);
  assert.ok(await video.evaluate(v=>!v.muted&&v.volume>0&&v.playsInline&&!v.controls&&v.src.startsWith('blob:')));
  assert.deepEqual(await video.evaluate(v=>[v.videoWidth,v.videoHeight,Math.round(v.duration*10)/10]),h>w?[1440,2560,47.6]:[2560,1440,47.6]);
  assert.ok(await video.evaluate(v=>v.clientWidth===innerWidth&&v.clientHeight===innerHeight));
  assert.equal(await page.locator('#welcomeFilm .filmLoad').isVisible(),false);
  await video.evaluate(v=>{v.currentTime=30});
  await page.waitForFunction(()=>!document.querySelector('#welcomeFilm video').seeking);
  assert.ok(await video.evaluate(v=>v.currentTime<10));
  await page.setViewportSize({width:h,height:w});
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('#welcomeFilm video')).objectFit==='contain');
  await video.evaluate(v=>{v.playbackRate=6});
  await page.waitForFunction(()=>document.querySelector('#welcomeFilm video').currentTime>=10);
  assert.equal(await page.locator('#welcomeFilm button:visible').innerText(),'Đóng');
  await page.mouse.click(100,100);
  assert.ok(await video.evaluate(v=>v.isConnected&&!v.paused));
  await closed(page);
  assert.equal(await page.inputValue('#accountName'),'May');
  assert.deepEqual(films(media),[name+'-1440.mp4']);
  media.length=0;
  await page.reload();
  await page.waitForSelector('#accountName');
  assert.deepEqual(media,[])
 })
}

test('Playback is held until the very last bytes have arrived',film,async t=>{
 const {page,media}=await visitor(t,390,844,{deviceScaleFactor:3});
 await network(page,{effectiveType:'4g',downlink:24});
 await page.addInitScript(()=>{
  const fetchFile=window.fetch;
  window.fetch=async(...args)=>{
   const res=await fetchFile(...args);
   if(!res.url.includes('.mp4'))return res;
   const body=res.body.pipeThrough(new TransformStream({
    flush(){return new Promise(resolve=>{window.sendEnd=resolve})}
   }));
   return new Response(body,{headers:res.headers})
  }
 });
 await page.goto(home);
 await page.click('#watchFilm');
 await choose(page);
 await page.waitForFunction(()=>window.sendEnd!==undefined);
 const video=page.locator('#welcomeFilm video');
 assert.ok(await video.evaluate(v=>!v.src&&v.paused&&!v.currentTime));
 assert.ok(await page.locator('#welcomeFilm progress').isVisible());
 await page.evaluate(()=>window.sendEnd());
 await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
 assert.deepEqual(films(media),['doc-1440.mp4'])
});

test('Metered and slow links still request only the 2K file on replay. Partial and low resolution responses never play',film,async t=>{
 for(const [net,status] of [[{downlink:1.8},206],[{downlink:10,saveData:true},200]]){
  const {page,media}=await visitor(t,1280,720);
  await network(page,net);
  await page.addInitScript(()=>{window.played=false;document.addEventListener('play',()=>{window.played=true},true)});
  await page.route(anyFilm,r=>r.fulfill({status,path:'dist/github/intro/ngang-1080.mp4'}));
  await page.goto(home);
  await page.click('#watchFilm');
  await choose(page);
  await page.locator('.warn').waitFor();
  await closed(page);
  assert.equal(await page.evaluate(()=>window.played),false);
  assert.deepEqual(films(media),['ngang-1440.mp4'])
 }
});

test('A device without a 2K decoder gets the Full HD film',film,async t=>{
 for(const honest of [true,false]){
  const {page,media}=await visitor(t,390,844);
  // One phone says so in advance, the other fails while opening the file.
  if(honest)await page.addInitScript(()=>{navigator.mediaCapabilities.decodingInfo=async()=>({supported:false})});
  else{
   const blank=Buffer.alloc((await readFile('dist/github/intro/doc-1440.mp4')).length);
   await page.route('**/intro/doc-1440.mp4*',r=>r.fulfill({status:200,contentType:'video/mp4',body:blank}))
  }
  await page.goto(home);
  const video=await start(page);
  assert.equal(await video.evaluate(v=>v.videoWidth),1080);
  assert.equal(await page.locator('.filmLoad').isVisible(),false);
  assert.deepEqual(films(media),honest?['doc-1080.mp4']:['doc-1440.mp4','doc-1080.mp4'])
 }
});

test('The Full HD film is kept on the device and replays without a request, sideways and after the first visit too',film,async t=>{
 for(const [name,w,h,fresh,honest] of [['ngang',1280,720,false,true],['doc',390,844,true,true],['doc',390,844,false,false]]){
  const {page,media}=await visitor(t,w,h,{},fresh);
  await page.addInitScript(()=>localStorage.setItem('anh3.installSeen','1'));
  if(honest)await page.addInitScript(()=>{navigator.mediaCapabilities.decodingInfo=async()=>({supported:false})});
  else await page.route('**/intro/doc-1440.mp4*',async r=>r.fulfill({status:200,contentType:'video/mp4',body:Buffer.alloc((await readFile('dist/github/intro/doc-1440.mp4')).length)}));
  await page.goto(home);
  if(fresh){
   await choose(page);
   await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
   await page.click('.filmSkip');await closed(page)
  }else await start(page);
  const kept=()=>page.evaluate(async()=>{
   const store=await caches.open('anh3-intro');
   return Promise.all((await store.keys()).map(async key=>[new URL(key.url).pathname.split('/').at(-1),(await (await store.match(key)).blob()).size]))
  });
  const size=(await readFile('dist/github/intro/'+name+'-1080.mp4')).length;
  await page.waitForFunction(async size=>{
   const store=await caches.open('anh3-intro'),sizes=await Promise.all((await store.keys()).map(async key=>(await (await store.match(key)).blob()).size));
   return sizes.includes(size)
  },size);
  assert.deepEqual(await kept(),[[name+'-1080.mp4',size]],'only the edition that was watched');
  media.length=0;
  await page.route(anyFilm,r=>r.abort('internetdisconnected'));
  await page.reload();
  assert.equal(await (await start(page)).evaluate(v=>Math.min(v.videoWidth,v.videoHeight)),1080);
  assert.deepEqual(films(media),[])
 }
});

test('Room links and reduced motion skip all film downloads',film,async t=>{
 for(const query of ['?phong=ABCDEF','']){
  const {page,media}=await visitor(t,568,320,{reducedMotion:query?'no-preference':'reduce'},true);
  await page.goto(home+query);
  await page.waitForSelector('#accountName');
  assert.equal(page.url(),home+query);
  assert.deepEqual(media,[])
 }
});

test('The film can be left at any time and never blocks the first visit',film,async t=>{
 // Playing, still loading and offline, by the button, Escape and Back.
 for(const [state,leave] of [['play','button'],['load','key'],['gone','back'],['gone','button']]){
  const {page,media}=await visitor(t,...(leave==='button'?[390,844]:[568,320]),{isMobile:true,hasTouch:true},true);
  await page.addInitScript(()=>localStorage.setItem('anh3.installSeen','1'));
  if(state==='load')await page.route(anyFilm,()=>{});
  if(state==='gone')await page.route(anyFilm,r=>r.abort());
  await page.goto(home);
  const skip=page.locator('#welcomeFilm .filmSkip');
  await skip.waitFor();
  assert.equal(await skip.innerText(),'Vào game');
  const box=await skip.boundingBox();
  assert.ok(box.height>=44&&box.y>=0&&box.x+box.width<=page.viewportSize().width);
  await choose(page);
  if(state==='play')await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
  if(state==='gone')await page.locator('.filmRetry button').waitFor();
  if(leave==='button')await skip.tap();
  else if(leave==='key')await page.keyboard.press('Escape');
  else assert.ok(await page.evaluate(()=>window.anh3Back()));
  await closed(page);
  await page.waitForSelector('#accountName');
  assert.equal(await page.evaluate(()=>localStorage.getItem('anh3.welcomeFilm.v1')),'1');
  assert.ok(films(media).every(f=>f.endsWith('-1440.mp4')));
  media.length=0;
  await page.reload();
  await page.waitForSelector('#accountName');
  assert.deepEqual(media,[]);
  await page.close()
 }
});

test('A missing film does not block sign-in',film,async t=>{
 const {page,media}=await visitor(t,390,844);
 await network(page,{downlink:8});
 await page.route(anyFilm,r=>r.abort());
 await page.goto(home);
 await page.click('#watchFilm');
 await choose(page);
 await page.locator('.warn').waitFor();
 assert.deepEqual(films(media),['doc-1440.mp4']);
 await closed(page);
 await page.fill('#accountName','May')
});

test('A WebView blocking audio allows a fresh attempt from the film icon',film,async t=>{
 const {page}=await visitor(t,568,320);
 await page.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   if(this.muted)HTMLMediaElement.prototype.play=play;
   return Promise.reject(new DOMException('Tap required','NotAllowedError'))
  }
 });
 await page.goto(home);
 await page.click('#watchFilm');
 await choose(page);
 await page.locator('.warn').waitFor();
 await closed(page);
 const video=await start(page);
 assert.equal(await video.evaluate(v=>v.muted),false);
 assert.equal(await page.locator('.warn').innerText(),'')
});

test('A stalled player releases the form and the movie element',film,async t=>{
 const {page}=await visitor(t,390,844);
 await page.addInitScript(()=>{
  HTMLMediaElement.prototype.play=()=>new Promise(()=>{});
  const schedule=window.setTimeout;
  window.setTimeout=(fn,ms,...args)=>schedule(fn,ms===25000?1800:ms,...args)
 });
 await page.goto(home);
 await page.click('#watchFilm');
 await choose(page);
 await page.waitForSelector('#welcomeFilm video');
 await page.locator('.warn').waitFor();
 await closed(page);
 await page.fill('#accountName','May')
});

test('First visit plays before the form, recovers blocked autoplay, and reloads without media',film,async t=>{
 const {page,media}=await visitor(t,390,844,{},true);
 await page.addInitScript(()=>{
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(){
   HTMLMediaElement.prototype.play=play;
   return Promise.reject(new DOMException('Gesture required','NotAllowedError'))
  }
 });
 await page.goto(home);
 await choose(page);
 const v=page.locator('#welcomeFilm video');
 await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
 assert.equal(await page.locator('#accountName').count(),0);
 assert.deepEqual(films(media),['doc-1440.mp4']);
 assert.deepEqual(await v.evaluate(x=>[x.videoWidth,x.videoHeight]),[1440,2560]);
 assert.ok(await v.evaluate(x=>x.muted));
 await page.mouse.click(150,300);
 assert.equal(await v.evaluate(x=>x.muted),false);
 await v.evaluate(x=>x.playbackRate=8);
 await closed(page);
 await page.waitForSelector('#accountName');
 media.length=0;
 await page.reload();
 await page.waitForSelector('#watchFilm');
 assert.deepEqual(media,[])
});

for(const name of ['iPhone 13','Pixel 7']){
 test('A first visit on '+name+' keeps the install guide closed until the film ends',film,async t=>{
  const {page}=await visitor(t,390,664,{...devices[name]},true);
  await page.goto(home);
  await choose(page);
  await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>.5);
  assert.equal(await page.locator('#installGuide').count(),0);
  assert.ok(await page.evaluate(()=>!!document.elementFromPoint(innerWidth/2,innerHeight/2).closest('#welcomeFilm')));
  await page.evaluate(()=>{
   window.overlap=false;
   new MutationObserver(()=>{window.overlap||=!!document.querySelector('#welcomeFilm')&&!!document.querySelector('#installGuide')}).observe(document.body,{childList:true})
  });
  await page.locator('#welcomeFilm video').evaluate(v=>{v.playbackRate=8});
  await closed(page);
  await page.locator('#installGuide').waitFor();
  assert.equal(await page.evaluate(()=>window.overlap),false);
  assert.equal(await page.locator('#accountName').count(),1);
  await page.tap('#installGuide .playNow');
  await page.locator('#installGuide').waitFor({state:'detached'});
  await page.fill('#accountName','May');
  await page.reload();
  await page.waitForSelector('#accountName');
  await page.waitForTimeout(400);
  assert.equal(await page.locator('#installGuide').count(),0)
 })
}

test('The install guide keeps its play button in reach before sign-in on every phone size',async t=>{
 for(const [width,height] of [[390,664],[375,553],[320,568],[568,320],[844,390]]){
  for(const name of ['iPhone 13','Pixel 7']){
   const {page}=await visitor(t,width,height,{...devices[name],viewport:{width,height}});
   await page.goto(home);
   await page.locator('#installGuide').waitFor();
   if(name==='Pixel 7'){
    const link=page.locator('#androidApk .apkGet');
    await link.waitFor();
    assert.equal(await link.getAttribute('href'),home+'dao-bi-an-3.5.1.apk');
    assert.equal(await link.getAttribute('download'),'dao-bi-an-3.5.1.apk')
   }
   const hidden=await page.evaluate(async()=>{
    const guide=document.querySelector('#installGuide');
    await Promise.all(guide.getAnimations().map(a=>a.finished));
    const frame=guide.getBoundingClientRect();
    return ['.exit','.playNow'].filter(q=>{
     const b=guide.querySelector(q),{left,right,top,bottom}=b.getBoundingClientRect();
     return top<frame.top||bottom>frame.bottom||frame.top<0||frame.bottom>innerHeight||bottom-top<40||
      ![[left+8,top+8],[right-8,bottom-8]].every(([x,y])=>b.contains(document.elementFromPoint(x,y)))
    })
   });
   assert.deepEqual(hidden,[],name+' '+width+' × '+height);
   // The steps still scroll to their end above the button.
   assert.ok(await page.evaluate(()=>{
    const body=document.querySelector('#installGuide .installBody');
    body.scrollTop=body.scrollHeight;
    const last=body.lastElementChild.getBoundingClientRect(),play=document.querySelector('#installGuide .playNow').getBoundingClientRect();
    return body.clientHeight>=90&&last.bottom<=play.top
   }),name+' '+width+' × '+height);
   await page.close()
  }
 }
});

test('A first install can retry a partial download and keeps the choice of extra files',film,async t=>{
 const {page,media}=await visitor(t,844,390,{isMobile:true,hasTouch:true,userAgent:'Mozilla/5.0 Android Anh3Android/3.5.1'},true);
 await page.addInitScript(()=>localStorage.setItem('anh3.installSeen','1'));
 let broken=true;
 await page.route(anyFilm,r=>broken?r.fulfill({status:206,body:'incomplete'}):r.fallback());
 const waiting=async()=>{
  await choose(page);
  await page.locator('.filmRetry button').waitFor();
  assert.equal(await page.locator('#accountName').count(),0);
  assert.equal(await page.evaluate(()=>localStorage.getItem('anh3.welcomeFilm.v1')),null);
  assert.ok(await page.locator('.filmTitle').getByText('Tải tài nguyên').isVisible())
 };
 await page.goto(home);
 await waiting();
 await page.reload();
 await waiting();
 for(const viewport of [{width:320,height:568},{width:568,height:320},{width:844,height:390}]){
  await page.setViewportSize(viewport);
  await page.locator('.starStage img').evaluate(img=>img.decode());
  assert.ok(await page.locator('.filmCard').evaluate(card=>{
   const r=card.getBoundingClientRect(),skip=document.querySelector('.filmSkip').getBoundingClientRect();
   return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.top>=skip.bottom
  }),viewport.width+'px retry controls fit');
 }
 assert.ok(await page.locator('.starStage .orbit').evaluate(el=>el.getAnimations().some(a=>a.playState==='running')));
 await page.uncheck('.filmLoad input');
 broken=false;
 await page.tap('.filmRetry button');
 await page.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
 assert.equal(await page.locator('#accountName').count(),0);
 const plan=await page.evaluate(()=>JSON.parse(localStorage.getItem('anh3.assets')));
 assert.ok(plan.asked&&!plan.on);
 await page.locator('#welcomeFilm video').evaluate(v=>v.playbackRate=8);
 await closed(page);
 await page.waitForSelector('#accountName');
 assert.deepEqual(films(media),Array(3).fill('ngang-1440.mp4'));
 media.length=0;
 const movie=await start(page);
 assert.equal(await movie.evaluate(v=>v.videoWidth),2560);
 await page.click('#welcomeFilm .filmSkip');
 await closed(page);
 await page.reload();
 await page.waitForSelector('#accountName');
 media.length=0;broken=true;
 await start(page);
 assert.deepEqual(films(media),[],'The icon plays the kept copy')
});

test('A film download resumes after losing Wi-Fi, retries a damaged range and replays offline',film,async t=>{
 const {page}=await visitor(t,390,844,{isMobile:true,hasTouch:true});
 await page.addInitScript(()=>localStorage.setItem('anh3.installSeen','1'));
 const data=await readFile('dist/github/intro/doc-1440.mp4');
 let interrupted=true,active=0,peak=0,damaged=true;
 const requests=[];
 await page.route(anyFilm,async route=>{
  const header=route.request().headers().range;
  const [,a,b]=/^bytes=(\d+)-(\d+)$/.exec(header);
  const first=Number(a),last=Number(b);
  requests.push(header);
  active++;peak=Math.max(peak,active);
  try{
   await new Promise(resolve=>setTimeout(resolve,75));
   if(interrupted&&last===data.length-1)return await route.abort('internetdisconnected');
   let body=data.subarray(first,last+1);
   if(damaged&&first===0){body=Buffer.from(body);body[0]^=1;damaged=false}
   await route.fulfill({status:206,headers:{'Content-Range':`bytes ${first}-${last}/${data.length}`},contentType:'video/mp4',body})
  }finally{active--}
 });
 await page.goto(home);
 await page.click('#watchFilm');
 await choose(page);
 await page.locator('.warn').waitFor();
 await closed(page);
 assert.ok(peak>1&&peak<=4);
 const first=requests.find(s=>s.startsWith('bytes=0-'));
 assert.equal(requests.filter(s=>s===first).length,2,'A damaged range must be fetched again');
 const saved=await page.evaluate(async()=> (await (await caches.open('anh3-intro')).keys()).length);
 assert.ok(saved>0);
 const distinct=new Set(requests).size;
 requests.length=0;
 interrupted=false;
 await page.reload();
 await start(page);
 assert.equal(requests.length,distinct-saved,'Only missing pieces should cross the network');
 const video=page.locator('#welcomeFilm video');
 assert.deepEqual(await video.evaluate(v=>[v.videoWidth,v.videoHeight,Math.round(v.duration*10)/10]),[1440,2560,47.6]);
 await video.evaluate(v=>v.playbackRate=8);
 await closed(page);
 requests.length=0;
 await page.reload();
 await start(page);
 assert.deepEqual(requests,[])
});
// Part of the release checks until the film was put away. It goes back there with the film.
test('A Full HD film is downloaded once',film,async t=>{
 const p=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'});
 t.after(()=>p.close());
 p.setDefaultTimeout(20000);
 await localRoutes(p);
 await p.addInitScript(()=>{
  localStorage.setItem('anh3.welcomeFilm.v1','1');localStorage.setItem('anh3.installSeen','1');
  navigator.mediaCapabilities.decodingInfo=async()=>({supported:false})
 });
 const asked=[];
 p.on('request',r=>{if(r.url().includes('.mp4'))asked.push(r.url())});
 await p.goto(home);
 for(const requests of [1,0]){
  asked.length=0;
  await p.click('#watchFilm');
  if(requests){
   // This device has no 2K, so there is one film to choose. The next visit has it already.
   await p.click('.filmCard[data-step=ask] [data-film=light]');
   assert.equal(await p.locator('[data-film=full]').isVisible(),false)
  }
  await p.waitForFunction(()=>document.querySelector('#welcomeFilm video')?.currentTime>0);
  assert.equal(asked.length,requests);
  await p.waitForFunction(async()=>(await (await caches.open('anh3-intro')).keys()).length===1);
  await p.reload()
 }
});
