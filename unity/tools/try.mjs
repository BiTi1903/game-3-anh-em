// Plays the app on an emulator through the debugging port of its page. The pictures are of
// the whole screen, so they show both the page and what Unity draws under it.
import {spawn,execFileSync} from 'node:child_process';
import {once} from 'node:events';
import {readFile,writeFile} from 'node:fs/promises';
import {homeSave} from './home.mjs';

const to=process.argv[2],adb=(...a)=>execFileSync('adb',a,{maxBuffer:1e8,timeout:60000}),wait=ms=>new Promise(done=>setTimeout(done,ms));
// Every picture is printed at once, so that a run that stops half-way still shows them.
let heard=0;
const shot=async n=>{
 try{await writeFile(to+'/'+n+'.png',adb('exec-out','screencap','-p'));execFileSync('python3',['-c',"import sys;from PIL import Image;Image.open(sys.argv[1]+'.png').convert('RGB').save(sys.argv[1]+'.jpg',quality=60)",to+'/'+n]);console.log('PICTURE emu-'+n+' '+(await readFile(to+'/'+n+'.jpg')).toString('base64'))}catch(e){console.log('No picture',n,String(e).slice(0,120))}
 const said=String(adb('logcat','-d','-s','Unity:*')).split('\n');for(const l of said.slice(heard,heard+40))console.log('  ',l.slice(6,300));heard=said.length;
 console.log('  ',String(adb('shell','top','-b','-n1','-m4')).split('\n').slice(-5).map(l=>l.trim().slice(0,90)).join(' | '))
};
const server=spawn(process.execPath,['server.mjs'],{env:{...process.env,DB_PATH:':memory:',PORT:'8137',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});await once(server.stdout,'data');
await wait(9000);await shot('0-mo');
// The page of a WebView answers the plain protocol of the debugger, not that of a whole browser.
let page;
for(let i=0;i<20&&!page;i++){
 await wait(2000);
 try{
  const name=String(adb('shell','cat','/proc/net/unix')).match(/webview_devtools_remote_\d+/)?.[0];if(!name)continue;
  adb('forward','tcp:9333','localabstract:'+name);const at=(await(await fetch('http://127.0.0.1:9333/json')).json()).find(q=>q.type==='page'&&q.url.includes('8137'));if(at)page=await open(at.webSocketDebuggerUrl)
 }catch(e){if(i>17)console.log(String(e).slice(0,300))}
}
async function open(url){
 const w=new WebSocket(url),calls=new Map();let n=0;await new Promise((done,no)=>{w.onopen=done;w.onerror=no});
 w.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){calls.get(m.id)?.(m);calls.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('PAGE ERROR',(m.params.exceptionDetails.exception?.description||'').slice(0,300));else if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')console.log('CONSOLE',JSON.stringify(m.params.args.map(a=>a.value||a.description)).slice(0,300))};
 const ask=(method,params={})=>new Promise(done=>{calls.set(++n,done);w.send(JSON.stringify({id:n,method,params}));setTimeout(()=>done({}),90000)});await ask('Runtime.enable');
 const it={
  async evaluate(f,...a){const r=await ask('Runtime.evaluate',{expression:`(${f})(${a.map(x=>JSON.stringify(x)).join()})`,awaitPromise:true,returnByValue:true});if(r.result?.exceptionDetails)throw Error(r.result.exceptionDetails.exception?.description);return r.result?.result?.value},
  async waitForSelector(q,{timeout=60000}={}){for(const end=Date.now()+timeout;Date.now()<end;await wait(1000))if(await it.evaluate(q=>!!document.querySelector(q),q).catch(()=>false))return;throw Error('No '+q)},
  goto:url=>ask('Page.navigate',{url}),waitForTimeout:wait
 };return it
}
if(!page){await shot('0-khong-mo').catch(()=>{});throw Error('No page')}
const state=async name=>console.log(name,await page.evaluate(()=>JSON.stringify({at:location.href,live:document.documentElement.className,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>d.id),size:[innerWidth,innerHeight,devicePixelRatio],bridge:typeof anh3Unity})));
await state('opened');
await page.waitForTimeout(6000);await shot('1-dang-nhap');
await page.evaluate(s=>localStorage.setItem('anh3.d1.local.v1',s),JSON.stringify(homeSave(9)));
await page.goto('http://localhost:8137/?may=1');await page.waitForSelector('#nest',{timeout:120000});await wait(25000);await shot('2-sanh');await state('lobby');
await page.evaluate(()=>document.querySelector('#lobby [data-act="dress"]').click());await wait(20000);await shot('3-thoi-trang');
await page.evaluate(()=>document.querySelector('#modal .exit').click());await wait(2000);
await page.evaluate(()=>document.querySelector('#nest').click());await page.waitForSelector('.nsDock button',{state:'attached',timeout:240000});await wait(60000);await shot('4-nha');await state('home');
await page.evaluate(()=>{for(const b of document.querySelectorAll('button'))if(/Để sau/.test(b.textContent))b.click()});await wait(5000);await shot('5-nha');
adb('shell','settings','put','system','accelerometer_rotation','1');adb('emu','rotate');await wait(15000);await shot('6-ngang');await wait(45000);await shot('6-ngang-sau');console.log(String(adb('shell','dumpsys','SurfaceFlinger')).split('\n').filter(l=>/daobian/.test(l)&&/(buffer|size|SurfaceView|geomBufferSize)/i.test(l)).slice(0,14).join('\n'));
for(let i=0;i<3;i++){adb('emu','rotate');await wait(1500)}await wait(20000);
for(const [i,name] of ['trang-tri','xay'].entries()){await page.evaluate(i=>{const b=document.querySelectorAll('.nsDock button');b[i+1]?.click()},i);await wait(12000);await shot('7-'+name)}
const fps=await page.evaluate(()=>new Promise(done=>{let n=0;const t=performance.now(),f=()=>{n++;performance.now()-t<4000?requestAnimationFrame(f):done(n/4)};f()}));console.log('page frames each second',fps);
adb('shell','input','keyevent','4');await wait(5000);await shot('8-tro-ve');
console.log('played');server.kill();process.exit(0);
