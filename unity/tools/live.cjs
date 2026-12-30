// Opens the very app that players get, with the page that is released, on an emulator. It
// looks at the login, then plays offline without an account, so no real data is touched.
const {execFileSync}=require('node:child_process'),{readFileSync,writeFileSync}=require('node:fs');
const to=process.argv[2],adb=(...a)=>execFileSync('adb',a,{maxBuffer:1e8,timeout:60000}),wait=ms=>new Promise(done=>setTimeout(done,ms));
const home=readFileSync(__dirname+'/../../public/index.html','utf8').match(/rel="canonical" href="([^"]+)"/)[1];
let heard=0;
async function shot(n){
 try{writeFileSync(to+'/'+n+'.png',adb('exec-out','screencap','-p'));execFileSync('python3',['-c',"import sys;from PIL import Image;Image.open(sys.argv[1]+'.png').convert('RGB').save(sys.argv[1]+'.jpg',quality=60)",to+'/'+n]);console.log('PICTURE emu-'+n+' '+readFileSync(to+'/'+n+'.jpg').toString('base64'))}catch(e){console.log('No picture',n,String(e).slice(0,120))}
 const said=String(adb('logcat','-d','-s','Unity:*')).split('\n');for(const l of said.slice(heard,heard+30))console.log('  ',l.slice(6,300));heard=said.length
}
async function find(){
 for(let i=0;i<30;i++){
  await wait(3000);
  try{
   const name=String(adb('shell','cat','/proc/net/unix')).match(/webview_devtools_remote_\d+/)?.[0];if(!name)continue;
   adb('forward','tcp:9333','localabstract:'+name);const all=await(await fetch('http://127.0.0.1:9333/json')).json(),at=all.find(q=>q.type==='page'&&q.url.startsWith(home));
   if(at)return at.webSocketDebuggerUrl;console.log('Pages',all.map(q=>q.url).join())
  }catch(e){if(i>27)console.log(String(e).slice(0,300))}
 }
 throw Error('The app did not open '+home)
}
(async()=>{
 const url=await find(),w=new WebSocket(url),calls=new Map();let n=0;await new Promise((done,no)=>{w.onopen=done;w.onerror=no});
 w.onmessage=e=>{const m=JSON.parse(e.data);if(m.id){calls.get(m.id)?.(m);calls.delete(m.id)}else if(m.method==='Runtime.exceptionThrown')console.log('PAGE ERROR',(m.params.exceptionDetails.exception?.description||'').slice(0,300))};
 const ask=(method,params={})=>new Promise(done=>{calls.set(++n,done);w.send(JSON.stringify({id:n,method,params}));setTimeout(()=>done({}),90000)});await ask('Runtime.enable');
 const run=async text=>(await ask('Runtime.evaluate',{expression:text,returnByValue:true,awaitPromise:true})).result?.result?.value;
 const until=async(text,most)=>{for(const end=Date.now()+most;Date.now()<end;await wait(1500))if(await run(text))return;await shot('khong-thay');throw Error('Never: '+text)};
 const state=async()=>console.log('STATE',await run('JSON.stringify([location.href,document.documentElement.className,typeof anh3Unity])'));
 await until("[...document.querySelectorAll('button')].some(b=>b.offsetWidth&&/Vào chơi/.test(b.textContent))",120000);await wait(4000);await shot('1-dang-nhap');await state();
 const {homeSave}=await import('./home.mjs');
 await run(`localStorage.setItem('anh3.d1.local.v1',${JSON.stringify(JSON.stringify(homeSave(9)))})`);await ask('Page.navigate',{url:home+'?may=1'});
 await until("!!document.querySelector('#nest')&&document.documentElement.classList.contains('unityLive')",150000);await wait(25000);await shot('2-sanh');await state();
 await run("document.querySelector('#nest').click()");await until("!!document.querySelector('.nsDock button')",240000);await wait(50000);
 await run("for(const b of document.querySelectorAll('button'))if(/Để sau/.test(b.textContent))b.click()");await wait(8000);await shot('3-to-am');await state();
 console.log('LIVE OK');process.exit(0)
})().catch(e=>{console.log('LIVE FAILED',String(e).slice(0,400));process.exit(1)});
