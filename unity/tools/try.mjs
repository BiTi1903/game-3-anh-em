// Plays the app on an emulator through the debugging port of its page. The pictures are of
// the whole screen, so they show both the page and what Unity draws under it.
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {writeFile} from 'node:fs/promises';
import {chromium} from 'playwright-core';
import {homeSave} from './home.mjs';

const to=process.argv[2],adb=(...a)=>execFileSync('adb',a,{maxBuffer:1e8}),wait=ms=>new Promise(done=>setTimeout(done,ms));
const shot=async n=>writeFile(to+'/'+n+'.png',adb('exec-out','screencap','-p'));
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB_PATH:':memory:',PORT:'8137',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});await once(server.stdout,'data');
let page;
for(let i=0;i<14&&!page;i++){
 if(i===3)await shot('0-mo').catch(()=>{});
 await wait(3000);
 try{
  const name=String(adb('shell','cat','/proc/net/unix')).match(/webview_devtools_remote_\d+/)?.[0];if(!name)continue;
  adb('forward','tcp:9333','localabstract:'+name);const b=await chromium.connectOverCDP('http://127.0.0.1:9333',{timeout:20000});page=b.contexts()[0]?.pages()[0]
 }catch(e){if(i>11)console.log(String(e).slice(0,300))}
}
if(!page){await shot('0-khong-mo').catch(()=>{});console.log(String(adb('shell','ps','-A')).split('\n').filter(l=>/daobian|webview/i.test(l)).join('\n'));console.log(String(adb('shell','top','-b','-n1','-m8')).split('\n').slice(0,16).join('\n'));throw Error('No page')}
page.on('pageerror',e=>console.log('PAGE ERROR',String(e.stack).slice(0,300)));
console.log('opened',page.url(),await page.evaluate(()=>navigator.userAgent),await page.evaluate(()=>typeof window.anh3Unity));
await page.waitForTimeout(6000);await shot('1-dang-nhap');
await page.evaluate(s=>localStorage.setItem('anh3.d1.local.v1',s),JSON.stringify(await homeSave(9)));
await page.goto(new URL('/?may=1',page.url()).href);await page.waitForSelector('#nest',{timeout:120000});await wait(25000);await shot('2-sanh');
await page.evaluate(()=>document.querySelector('#lobby [data-act="dress"]').click());await wait(20000);await shot('3-thoi-trang');
await page.evaluate(()=>document.querySelector('#modal .exit').click());await wait(2000);
await page.evaluate(()=>document.querySelector('#nest').click());await page.waitForSelector('.nsDock button',{state:'attached',timeout:240000});await wait(60000);await shot('4-nha');
await page.evaluate(()=>{for(const b of document.querySelectorAll('dialog[open] button'))if(/Để sau/.test(b.textContent))b.click()});await wait(5000);await shot('5-nha');
adb('shell','settings','put','system','accelerometer_rotation','0');adb('shell','settings','put','system','user_rotation','1');await wait(15000);await shot('6-ngang');
adb('shell','input','keyevent','4');await wait(5000);await shot('7-tro-ve');
console.log('played');server.kill();process.exit(0);
