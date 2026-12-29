// Two tabs of one browser on the published bundle. The release run keeps a fixed number of
// cases, so this suite stands alone: npm run test:ui:tabs, after npm run build:github.
import {after,before,test} from 'node:test';
import assert from 'node:assert/strict';
import {account,launchBrowser,home,localRoutes,leftGoals,signIn} from './local-pages.mjs';

let browser;
before(async()=>{browser=await launchBrowser()});
after(async()=>{await browser?.close()});

const portrait={width:390,height:844},landscape={width:568,height:320};
test('One tab plays at a time: the second asks, the first saves and steps aside, and either can take over',async t=>{
 const context=await browser.newContext({viewport:landscape,reducedMotion:'reduce',serviceWorkers:'block'});
 t.after(()=>context.close());
 await context.addInitScript(()=>{localStorage.setItem('anh3.welcomeFilm.v1','1');localStorage.setItem('anh3.installSeen','1')});
 const server=account({hero:0,name:'Bé Mây',graphics:'speed',coins:100,...leftGoals()});
 const errors=[];
 async function tab(){
  const page=await context.newPage();
  page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(e.message));
  await localRoutes(page);
  return page
 }
 const playing=async page=>{
  await page.waitForSelector('#islandLoad',{state:'detached'});
  assert.equal(await page.locator('#otherTab,#signedOut').count(),0)
 };
 const first=await tab();
 await signIn(first,server);await playing(first);
 // Reloading the only tab asks nothing.
 await first.reload();await playing(first);
 const second=await tab(),entered=signIn(second,server);
 await second.waitForSelector('#otherTab[open]');
 // Until the player chooses, the first tab goes on undisturbed.
 await playing(first);
 await second.keyboard.press('Escape');await second.keyboard.press('Escape');
 assert.ok(await second.isVisible('#otherTab[open]'));
 // A change made a moment before moving is in the save that the new tab opens.
 await first.evaluate(()=>{document.querySelector('#profile').click()});
 await first.fill('#nickname','Mây Mới');await first.click('[data-act=rename]');
 await second.click('#otherTab button');await entered;await playing(second);
 assert.equal(server.data.name,'Mây Mới');
 await second.waitForSelector('#profile .fullName:text("Mây Mới")');
 await first.waitForSelector('#otherTab[open]');
 const taken=server.taken.length;
 await first.waitForTimeout(1500);
 assert.equal(server.taken.length,taken);
 // Back again, then the other tab closes and nothing is asked.
 await first.click('#otherTab button');await playing(first);
 await second.waitForSelector('#otherTab[open]');
 await second.close();
 await first.reload();await playing(first);
 // Signing in by password in a new tab takes over without a question and stays signed in.
 await first.evaluate(()=>localStorage.removeItem('anh3.remember.v1'));
 const third=await tab();
 await signIn(third,server);await playing(third);
 await first.waitForSelector('#otherTab[open]');
 await third.reload();await playing(third);
 // On this device alone, without an account, the same holds.
 const solo=await browser.newContext({viewport:portrait,reducedMotion:'reduce',serviceWorkers:'block'});
 t.after(()=>solo.close());
 await solo.addInitScript(()=>{if(!localStorage.getItem('anh3.d1.local.v1'))localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',graphics:'speed'}))});
 const one=await solo.newPage(),two=await solo.newPage();
 await localRoutes(one);await localRoutes(two);
 await one.goto(home+'?may=1');await playing(one);
 await two.goto(home+'?may=1');await two.waitForSelector('#otherTab[open]');
 await two.click('#otherTab button');await playing(two);
 await one.waitForSelector('#otherTab[open]');
 assert.deepEqual(errors,[])
});
