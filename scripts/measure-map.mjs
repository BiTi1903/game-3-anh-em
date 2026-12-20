// Standalone measurements, never a pass/fail FPS threshold. Only local data.
// Times in ms from click to the next rAF and first submitted canvas frame.
import {chromium} from 'playwright-core';
import {existsSync} from 'node:fs';
import {spawn} from 'node:child_process';
import {once} from 'node:events';

const executablePath=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium',chromium.executablePath()].find(p=>p&&existsSync(p));

 const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB_PATH:':memory:',PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});
 let browser;
 try{
 const [line]=await once(server.stdout,'data'),url='http://127.0.0.1:'+Number(String(line).trim().split(' ').at(-1));
 browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 const p=await browser.newPage({viewport:{width:360,height:740},serviceWorkers:'block',hasTouch:true,isMobile:true});
 p.setDefaultTimeout(30000);
 const wait=ms=>p.waitForTimeout(ms),click=s=>p.locator(s).first().click();
 const size=async(width,height)=>{await p.setViewportSize({width,height});await wait(600)};
 p.on('pageerror',e=>console.log('ERROR',e.message));
 await p.route('**/*',async r=>{
  const a=new URL(r.request().url());if(a.origin!==url)return r.abort();
  if(a.pathname==='/frame-meter.js'){
    const response=await r.fetch();
    return r.fulfill({response,body:(await response.text()).replace('export function present(canvas,now){','export function present(canvas,now){window.framesSeen?.push([canvas.className,performance.now()]);')})
  }
  return r.continue()
 });
 await p.addInitScript(()=>{
  window.framesSeen=[];window.taps=[];
  document.addEventListener('click',e=>{
   const b=e.target.closest('button');if(!b)return;
   const at=performance.now(),name=b.dataset.act||b.dataset.farm||b.dataset.reef||b.id;
   const tap={name:name==='tab'?'tab'+(b.dataset.index||b.dataset.id):name,at};
   if(name==='tab'&&b.dataset.farm){
    const page=document.querySelector('.gardenPage');
    const watch=new MutationObserver(()=>{tap.content=Math.round(performance.now()-at);watch.disconnect()});
    watch.observe(page,{childList:true})
   }
   window.taps.push(tap);
   requestAnimationFrame(()=>tap.frame=Math.round(performance.now()-at))
  },true)
 });
 async function stats(name){
  await wait(800);const since=await p.evaluate(()=>performance.now());await wait(3200);
  console.log(name,await p.evaluate(since=>{
   const by=Object.groupBy(framesSeen.filter(f=>f[1]>=since),f=>f[0]);
   const groups=Object.entries(by).map(([k,list])=>{
    const span=list.at(-1)[1]-list[0][1];
    const gaps=list.slice(1).map((f,i)=>f[1]-list[i][1]).sort((a,b)=>a-b);
    return {canvas:k,frames:list.length,fps:span?Math.round(10000*(list.length-1)/span)/10:0,p95ms:Math.round(gaps[Math.floor(.95*gaps.length)]||0)}
   });
   const taps=window.taps.splice(0).map(({name,frame,at,content})=>{
    const first=name.startsWith('tab')?null:framesSeen.find(f=>f[1]>=at);
    return {name,frame,content,draw:first?Math.round(first[1]-at):undefined}
   });
   window.framesSeen=[];
   return JSON.stringify({groups,taps})
  },since));
 }
 await p.goto(url+'/');
 // --full keeps the same gestures and adds every unlocked terrace row,
 // pet and fish species. Keep the original fixture for comparisons.
 await p.evaluate(full=>{
  const count=full?60:15;
  const farm={
   nursery:2,hatched:full?Array.from({length:32},(_,i)=>i+1):[1,2,3,4,5,6,7,8,9,22,23],
   harvests:full?480:85,fed:{1:65,2:6},tutorial:true,food:5,stock:Array(10).fill(3),
   expanded:full?Array.from({length:15},(_,i)=>i):[],
   plots:Array.from({length:count},(_,i)=>({crop:i%(full?15:5),ready:Date.now()-30000}))
  };
  const fish=Array.from({length:20},(_,key)=>({key,id:full?key+10:key%15,meals:15,bond:key===16?75:0}));
  localStorage.setItem('anh3.d1.local.v1',JSON.stringify({
   hero:0,name:'Mây',islandSeason:1,graphics:'speed',farm,aquarium:{version:2,pearls:500,rank:3,fish}
  }))
 },process.argv.includes('--full'));
 const home=async()=>{await p.goto(url+'/?may=1');await p.waitForSelector('#menu [data-act=dress]');await wait(600)};
 await home();await size(844,390);
 await click('#hobbies [data-act=farm]');await p.waitForSelector('.gardening');await stats('garden');
 for(const n of [1,0,4,0,3]){await click('nav [data-farm=tab][data-index="'+n+'"]');await wait(220)}
 await p.waitForSelector('.mapWindow');await size(360,740);
 await click('.isle[data-index="0"]');await p.waitForSelector('.clearing:not([data-arriving]) .petWorld canvas');await stats('island');
 for(const id of [2,1,3,4,1]){await click('.residents [data-index="'+id+'"]');await wait(280)}
 await stats('care');
 await home();await size(568,320);await click('#hobbies [data-act=fish]');await p.waitForSelector('.lagoon canvas');await stats('tank');
 await click('[data-reef=book]');
 for(const key of [19,0,16,4,1]){await click('.schoolJump [data-id="'+key+'"]');await wait(230)}
 for(const id of [1,4,0,1,0]){await click('.reefTabs [data-id="'+id+'"]');await wait(230)}
 console.log('book',await p.evaluate(()=>JSON.stringify(window.taps.map(({name,frame})=>[name,frame]))));
 }finally{server.kill();await browser?.close()}
