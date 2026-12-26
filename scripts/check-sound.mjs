// Play every sound of the published bundle in Chromium and measure what comes
// out, then press buttons in the real game and listen for the shared tap.
import assert from 'node:assert/strict';
import {launchBrowser,localRoutes,site,home} from './local-pages.mjs';
const browser=await launchBrowser();
try{
 const page=await browser.newPage(),asked=[];
 page.on('request',r=>{if(r.url().includes('/art/sound/'))asked.push(r.url().split('/').pop())});
 await localRoutes(page);
 await page.goto(site+'app/offline.html');
 const result=await page.evaluate(async site=>{
  document.head.append(Object.assign(document.createElement('base'),{href:site}));
  const [{soundscape},{cue},{soundBank},{packs}]=await Promise.all(['sound','sound-cues','sound-bank','sound-list'].map(name=>import(site+name+'.js')));
  const files={},load=pack=>files[pack]??=fetch('art/sound/'+pack+'.bin').then(r=>r.arrayBuffer());
  async function render(name,value,level,settings={},repeat=1){
   const bank=soundBank(load),ctx=new OfflineAudioContext(1,44100*5,44100),{tone}=soundscape({sound:true,...settings},()=>ctx,bank);
   // Some answers are dealt by chance: have every clip ready that may come up.
   const clips=new Set(Array.from({length:24},()=>cue(name,value,level).parts.map(([clip])=>clip)).flat());
   for(const clip of clips)await bank.clip(ctx,clip);
   for(const clip of clips)for(let n=1;n<5;n++)await Promise.resolve(bank.clip(ctx,clip+'~'+n)).catch(()=>{});
   for(let i=0;i<repeat;i++)tone(name,value,level);
   const pcm=(await ctx.startRendering()).getChannelData(0);let peak=0,first=-1,last=0,sum=0;
   for(let i=0;i<pcm.length;i++){const v=Math.abs(pcm[i]);if(v>peak)peak=v;if(v>.002){if(first<0)first=i;last=i}sum+=v*v}
   return {name:name+(value??''),peak:+peak.toFixed(3),first:Math.round(first/44.1),length:+(last/44100).toFixed(2),energy:Math.sqrt(sum/pcm.length)}
  }
  const names=['tab',...Object.values(packs).flatMap(line=>line.split(' ').map(w=>w.split(':')[0])).filter(n=>/^[gto]\./.test(n)),
   ...'error reward claim unlock upgrade buy sold deliver oven message request chatSend shutter stamp soundOn tableReady dress apply tryShoe tryHair tryJewel sow plantAll harvest collect water rain replant breed mill cook barn inspect feast shuffle cardWin rack pocket aim bomb bloomWin arenaWin arenaEnd'.split(' '),
   ...'create take place trash add apply mix lid cut bake pour serve layout'.split(' ').map(n=>'pan:'+n),
   ...'shot cannon hit hurt kill dash heal reload count vanish punch spray bump right wrong timeup step blast power gem pop'.split(' ').map(n=>'fx:'+n)];
  const jobs=[...names.map(n=>[n,1]),...Array.from({length:8},(_,i)=>['boss','omen','bossdown'].map(k=>[k+':'+i])).flat(),
   ...Array.from({length:42},(_,i)=>['greet','pet','play','feed'].map(k=>['pet:'+k,i+1,1+i%10])).flat(),
   ...['hatch','level','awaken','trip','home','work','away','helper','join','dance'].map((k,i)=>['pet:'+k,1+i*4,11])];
  const records=[];
  for(let i=0;i<jobs.length;i+=8)records.push(...await Promise.all(jobs.slice(i,i+8).map(job=>render(...job))));
  const crowd=await render('g.boom',0,1,{fxVolume:100},50);
  const silent=await Promise.all([render('pet:feed',6,2,{petVolume:0}),render('tab',0,1,{fxVolume:0}),render('pet:greet',3,1,{sound:false})]);
  return {records,silent,crowd}
 },site);
 const {records}=result,of=key=>[...records].sort((a,b)=>b[key]-a[key]).slice(0,4).map(r=>r.name+' '+r[key]).join(', ');
 console.log(records.length+' sounds. Loudest: '+of('peak')+'. Longest: '+of('length')+'. Latest: '+of('first')+' ms');
 assert.ok(records.every(r=>r.peak>.015&&r.peak<.99),JSON.stringify(records.filter(r=>!(r.peak>.015&&r.peak<.99))));
 assert.ok(records.every(r=>r.first<130),JSON.stringify(records.filter(r=>r.first>=130)));
 assert.ok(records.find(r=>r.name==='tab1').first<20);
 assert.ok(result.crowd.peak<.99);
 assert.ok(result.silent.every(r=>r.peak===0));

 // The game itself. Write down every recording that starts.
 const errors=[],context=await browser.newContext({viewport:{width:844,height:390},serviceWorkers:'block'}),game=await context.newPage();
 game.on('pageerror',e=>errors.push(e.message));game.on('request',r=>{if(r.url().includes('/art/sound/'))asked.push(r.url().split('/').pop().split('.')[0])});
 await localRoutes(game);
 await game.addInitScript(()=>{
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({hero:0,name:'Bé Mây',graphics:'speed',xp:100,coins:100,gems:30}));
  window.heard=[];
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){const one={at:performance.now(),loop:this.loop,seconds:this.buffer.duration};window.heard.push(one);this.addEventListener('ended',()=>{one.end=performance.now()});return start.apply(this,args)}
 });
 await game.goto(home+'?may=1');
 await game.waitForSelector('#islandLoad',{state:'detached'});
 const presses=()=>game.evaluate(()=>window.heard.filter(h=>!h.loop&&h.seconds<20).length);
 await game.locator('#map').click();
 await game.waitForFunction(()=>window.heard.some(h=>!h.loop&&h.seconds<.3),undefined,{timeout:8000});
 // Every kind of button, one after another: each press is heard once.
 const before=await presses();
 await game.locator('#modal [data-act=close],#modal .close').first().click();await game.waitForTimeout(250);
 assert.equal(await presses(),before+1);
 await game.locator('[data-act=settings]').first().click();await game.waitForTimeout(250);
 assert.equal(await presses(),before+2);
 // The lobby has its song and nothing else, and it stops with the sound switch.
 const singing=()=>game.waitForFunction(()=>window.heard.some(h=>h.seconds>20&&!h.loop&&!h.end),undefined,{timeout:8000});
 await singing();
 assert.ok(asked.includes('ui')&&asked.some(name=>/^song-[1-8]$/.test(name)));
 assert.ok(!asked.some(name=>name.startsWith('air-')),'no waves or weather in the lobby');
 assert.ok(!asked.includes('guard')&&!asked.includes('games'),'other places are not downloaded yet');
 await game.locator('#modal [data-act=sound]').click();await game.waitForTimeout(1500);
 assert.ok(await game.evaluate(()=>window.heard.every(h=>h.seconds<20||h.end)));
 const muted=await presses();
 await game.locator('#modal [data-act=close],#modal .close').first().click();await game.waitForTimeout(250);
 assert.equal(await presses(),muted);
 // A storm in Tổ Ấm is heard there and is gone right after walking out.
 await game.locator('[data-act=settings]').first().click();await game.locator('#modal [data-act=sound]').click();
 await game.locator('#modal [data-act=close],#modal .close').first().click();await singing();
 await game.locator('#nest').click();await game.waitForSelector('.nest');
 await game.evaluate(()=>{document.querySelector('.nest').dataset.sky='giong'});
 // The air of the day still fades while the storm comes up.
 for(let i=0;i<60&&!asked.includes('air-storm');i++)await game.waitForTimeout(250);
 assert.ok(asked.includes('air-storm'));
 await game.waitForFunction(()=>window.heard.filter(h=>h.loop&&!h.end).length>2,undefined,{timeout:8000});
 // The song waits outside.
 await game.waitForFunction(()=>window.heard.every(h=>h.seconds<20||h.loop||h.end),undefined,{timeout:2000});
 for(let i=0;i<8&&await game.locator('.nest').count();i++){await game.evaluate(()=>window.anh3Back());await game.waitForTimeout(150)}
 const left=await game.evaluate(()=>performance.now());
 await game.waitForFunction(()=>window.heard.every(h=>!h.loop||h.end),undefined,{timeout:3000});await singing();
 const quiet=await game.evaluate(()=>Math.max(...window.heard.filter(h=>h.loop).map(h=>h.end)))-left;
 assert.ok(quiet<1600,'the storm followed for '+quiet+' ms');
 assert.deepEqual(errors,[]);
 console.log('Game: one shared press sound, the song in the lobby, the storm gone '+Math.max(0,Math.round(quiet))+' ms after leaving Tổ Ấm, silent when switched off')
 // A new player hears the buttons from the very first screen, and the lobby
 // takes over from there without a second press sound.
 const fresh=await (await browser.newContext({viewport:{width:844,height:390},serviceWorkers:'block'})).newPage();
 fresh.on('pageerror',e=>errors.push(e.message));await localRoutes(fresh);
 await fresh.addInitScript(()=>{
  window.heard=[];const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){if(!this.loop&&this.buffer.duration<20)window.heard.push(this.buffer.duration);return start.apply(this,args)}
 });
 const count=()=>fresh.evaluate(()=>window.heard.length);
 await fresh.goto(home+'?may=1');await fresh.locator('.firstTabs [data-t="1"]').click();
 await fresh.waitForFunction(()=>window.heard.length===1,undefined,{timeout:8000});
 await fresh.locator('#firstOptions [data-slot="7"][aria-pressed=false]').first().click();
 await fresh.waitForFunction(()=>window.heard.length>1,undefined,{timeout:8000});
 await fresh.locator('#firstName').fill('Bé Mây');await fresh.locator('#choosePin').click();
 await fresh.waitForSelector('#islandLoad',{state:'detached'});
 // The opening film may cover the lobby first.
 await fresh.waitForTimeout(1500);await fresh.evaluate(()=>{for(const d of document.querySelectorAll('dialog[open]'))d.close()});
 await fresh.waitForTimeout(400);const calm=await count();
 await fresh.locator('#map').click();await fresh.waitForTimeout(400);
 assert.equal(await count(),calm+1);assert.deepEqual(errors,[]);
 console.log('First visit: sounds from the first screen, one press sound after the lobby takes over')
}finally{await browser.close()}
