// Opens the game as a player with a home of level nine and goes through the screens of the
// Unity app. `inject` runs in the page first, `change` rewrites a script on its way in.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {homeSave} from './home.mjs';

const root=new URL('../../',import.meta.url);
const executablePath=[process.env.CHROME_BIN,'/opt/pw-browsers/chromium','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p));
export async function play(run,{inject=()=>{},change={},level=9,save,size={width:412,height:892}}={}){
 const server=spawn(process.execPath,['server.mjs'],{cwd:root,env:{...process.env,DB_PATH:':memory:',PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});
 let browser;
 try{
  const [line]=await once(server.stdout,'data'),url='http://127.0.0.1:'+Number(String(line).trim().split(' ').at(-1));
  browser=await chromium.launch({executablePath,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage','--no-sandbox']});
  const page=await browser.newPage({viewport:size,isMobile:true,hasTouch:true,serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 14; wv) Chrome/130 Mobile Anh3Android/3.5.1 Anh3Unity/2'});
  page.setDefaultTimeout(60000);page.on('pageerror',e=>console.log('ERROR',e.stack?.slice(0,500)));
  await page.route('**/*',async r=>{
   const a=new URL(r.request().url());if(a.origin!==url)return r.abort();
   // The graphics of a server may be drawn by a processor: the game must not notice.
   const list=[...(a.pathname==='/render.js'?[['/swiftshader|llvmpipe|softpipe|software|basic render/i','/nothing/']]:[]),...(change[a.pathname]||[])];
   if(!list.length)return r.continue();
   const response=await r.fetch();let body=await response.text();
   for(const [x,y] of list){if(!body.includes(x))throw Error('Update play.mjs: '+a.pathname+' '+x);body=body.replace(x,y)}
   return r.fulfill({response,body})
  });
  await page.addInitScript(([save,now])=>{const d=now-Date.now(),real=Date.now.bind(Date);Date.now=()=>real()+d;localStorage.setItem('anh3.d1.local.v1',JSON.stringify(save))},[save||homeSave(level),Date.parse('2026-06-10T03:00:00Z')]);
  await page.addInitScript(inject);
  // Waits until the number that `count` gives has stayed the same for a while.
  const calm=async(count,most=30000)=>{let was=-1,same=0;for(const end=Date.now()+most;Date.now()<end&&same<4;await page.waitForTimeout(500)){const n=await page.evaluate(count);same=n&&n===was?same+1:0;was=n}};
  const open=async()=>{await page.goto(url+'/?may=1');await page.waitForSelector('#nest');await page.waitForSelector('#islandLoad',{state:'detached'}).catch(()=>{})};
  const press=name=>page.evaluate(q=>document.querySelector(q)?.click(),name);
  return await run({page,url,open,press,calm,
   async dress(){await press('#lobby [data-act="dress"]');await page.waitForSelector('.mirror canvas',{state:'attached'})},
   async nest(){await press('#nest');await page.waitForSelector('.nsDock button',{state:'attached',timeout:150000});await page.waitForSelector('.nestDoor',{state:'detached'}).catch(()=>{})}})
 }finally{await browser?.close();server.kill()}
}
