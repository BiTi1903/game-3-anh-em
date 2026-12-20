// Test the published bundle in isolation. All requests are intercepted, including
// calls to the real Worker and requests from service workers.
import {chromium} from 'playwright-core';
import {existsSync,statSync} from 'node:fs';
import {resolve,sep} from 'node:path';
import assert from 'node:assert/strict';

const executablePath=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium',chromium.executablePath()].find(p=>p&&existsSync(p));
if(!executablePath){
 if(process.env.CI)throw Error('Chromium required for release tests');
 console.warn('Install Chromium or set CHROME_BIN to run UI tests.');
 process.exit(0)
}
const browser=await chromium.launch({executablePath,args:['--disable-webgl','--disable-dev-shm-usage']});
const site='http://127.0.0.1:3018/game-3-anh-em/',dir=resolve('dist/github');
const sizes=[{width:320,height:568},{width:568,height:320}];
try{
 const page=await browser.newPage({viewport:sizes[0],isMobile:true,hasTouch:true,reducedMotion:'reduce',serviceWorkers:'block'});
 const errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 page.setDefaultTimeout(18000);
 await page.route('**/*',route=>{
  const url=new URL(route.request().url());
  if(!url.href.startsWith(site))return route.abort();
  const path=resolve(dir,url.pathname.slice(new URL(site).pathname.length)||'index.html');
  if(!path.startsWith(dir+sep)||!statSync(path,{throwIfNoEntry:false})?.isFile())return route.abort();
  return route.fulfill({path})
 });
 await page.routeWebSocket('**/*',ws=>ws.close());
 const click=q=>page.locator(q).first().click();
 async function reachable(q){
  await page.locator(q).first().waitFor();
  for(const viewport of sizes){
   await page.setViewportSize(viewport);
   await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
   const bad=await page.locator(q).evaluateAll(elements=>elements.filter(el=>{
    const {left,top,width,height}=el.getBoundingClientRect();
    const hit=document.elementFromPoint(left+width/2,top+height/2);
    return !hit||!el.contains(hit)
   }).map(el=>el.outerHTML.slice(0,100)));
   assert.deepEqual(bad,[],viewport.width+'px '+q+' '+JSON.stringify(bad))
  }
 }
 await page.goto(site+'?may=1');
 await page.locator('#firstName').fill('Mây');
 await reachable('#gender button,#choosePin');
 assert.equal(await page.locator('#firstFit input[type=file]').count(),0);
 assert.equal(await page.locator('#firstFit .firstTitle span').isVisible(),true);
 await click('#choosePin');await click('[data-tour=skip]');
 await reachable('#map, #menu [data-act=dress], #menu [data-act=quests]');
 await click('[data-act=settings]');
 for(const [id,mode] of [[1,'speed'],[2,'detail'],[0,null]]){
  const q='[data-act=graphics][data-id="'+id+'"]';
  await click(q);
  assert.equal(await page.locator(q).getAttribute('aria-pressed'),'true');
  if(mode)assert.equal(await page.locator('body').getAttribute('data-graphics'),mode)
 }
 await click('#modal .exit');
 await click('#menu [data-act=dress]');
 await reachable('.mirror [data-room=like],.mirror [data-room=compare],.mirror [data-room=photo]');
 await click('[data-room=like]');await click('[data-room=compare]');
 assert.equal(await page.locator('[data-room=compare]').getAttribute('aria-pressed'),'true');
 await click('#modal .exit');
 await click('[data-act=cameraMenu]');await click('[data-act=soloPhoto]');
 await reachable('#snap10,#printName');
 await click('#modal .exit');
 await click('#map');await click('#modal [data-act=fish]');
 await reachable('[data-reef=feed],[data-reef=book],[data-reef=exit]');
 await click('[data-reef=feed]');
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('anh3.d1.local.v1'))?.aquarium?.pearls===3);
 await click('[data-reef=exit]');await click('#modal [data-act=kitchen]');
 await click('[data-pan=create]');await page.locator('.panorama').waitFor();
 await reachable('.panTop [data-pan=book],.panTop [data-pan=more],.panTop [data-pan=poses],.panTop [data-pan=back]');
 assert.equal(await page.locator('.panTop [data-pan=book]').evaluate(e=>getComputedStyle(e).color),'rgb(18, 55, 86)');
 await click('.panTop [data-pan=back]');
 await page.locator('#map').waitFor();
 assert.deepEqual(errors,[]);
 console.log('Passed local Pages UI checks in portrait and landscape.');
}finally{await browser.close()}
