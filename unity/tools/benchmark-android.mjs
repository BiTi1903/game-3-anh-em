import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import {readFile} from 'node:fs/promises';
import { join, resolve, extname, sep } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import assert from 'node:assert/strict';
import { homeSave } from './home.mjs';

const out = process.argv[2];
const home = readFileSync('public/index.html', 'utf8').match(/rel="canonical" href="([^"]+)"/)[1];
const adb = (...args) => execFileSync('adb', args, { maxBuffer: 24e6, timeout: 30000 });
const sampleHome = {...homeSave(9), graphics:"speed"};
const summarize = values => {
  if (!values.length) return null;
  const sorted = values.slice().sort((a, b) => a - b);
  const round = n => +n.toFixed(2);
  return {
    n: values.length,
    fps: round(1000 * values.length / values.reduce((a, b) => a + b, 0)),
    p50: round(sorted[Math.floor((sorted.length - 1) * .50)]),
    p95: round(sorted[Math.floor((sorted.length - 1) * .95)]),
    pctOver33: round(100 * values.filter(v => v > 33.4).length / values.length)
  };
};

async function debuggerUrl() {
  for (let i = 0; i < 60; i++) {
    try {
      const pid=String(adb('shell','pidof','vn.biti1903.daobian.unity')).trim().split(/\s+/)[0];
      const socketNames=String(adb('shell','cat','/proc/net/unix'));
      const name=pid && socketNames.includes('webview_devtools_remote_'+pid) ? 'webview_devtools_remote_'+pid : null;
      if (name) {
        adb('forward', 'tcp:9333', 'localabstract:' + name);
        const pages = await (await fetch('http://127.0.0.1:9333/json', { signal: AbortSignal.timeout(3000) })).json();
        const match=pages.find(p=>p.type==='page' && p.url.startsWith(home)) ?? pages.find(p=>p.type==='page');
        if (match) return match.webSocketDebuggerUrl;
      }
    } catch {}
    if(i===12 || i===30) {
      console.log('Restarting the app to recover the debugging socket');
      adb('shell','am','force-stop','vn.biti1903.daobian.unity');
      adb('shell','am','start','-n','vn.biti1903.daobian.unity/vn.game3anhem.anh3.GameActivity');
    }
    await wait(2000);
  }
  throw Error('Could not connect to Android WebView');
}

const socket = new WebSocket(await debuggerUrl());
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
const pending = new Map();
let id = 0;
socket.onmessage = ({data}) => {
  const msg = JSON.parse(data);
  if (msg.method==='Fetch.requestPaused') {
    serve(msg.params).catch(error=>console.log('ASSET',String(error).slice(0,180)));
    return;
  }
  if (!msg.id) return;
  const call = pending.get(msg.id);
  if (!call) return;
  pending.delete(msg.id);
  clearTimeout(call.timer);
  if (msg.error) call.reject(Error(msg.error.message));
  else call.resolve(msg.result);
};
function ask(method, params = {}) {
  return new Promise((resolve, reject) => {
    const key = ++id;
    const timer = setTimeout(() => { pending.delete(key); reject(Error(method + ' timed out')); }, 35000);
    pending.set(key, { resolve, reject, timer });
    socket.send(JSON.stringify({ id: key, method, params }));
  });
}
// Keep the origin expected by the native bridge while serving the pinned source.
const root=resolve('public');
const address=new URL(home);
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8',
 '.json':'application/json','.woff2':'font/woff2','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml',
 '.ogg':'audio/ogg','.mp3':'audio/mpeg','.wasm':'application/wasm','.ktx2':'image/ktx2'};
async function serve({requestId,request}) {
  const u=new URL(request.url);
  if (u.origin!==address.origin || request.method!=='GET'){
    await ask('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});return;
  }
  const path=decodeURIComponent(u.pathname).replace(/^\/(?:dao-bi-an\/|game-3-anh-em\/)?/,'') || 'index.html';
  const file=resolve(root,path);
  let body=Buffer.from('Missing'), responseCode=404;
  if(file.startsWith(root+sep))try{body=await readFile(file);responseCode=200;}catch{}
  if(responseCode===200 && path==='unity-view.js'){
    const original=body.toString('utf8');
    const mark='export const unityPort=()=>{';
    assert.ok(original.includes(mark),'expected unityPort definition');
    body=Buffer.from(original.replace(mark,mark+'if(globalThis.perfWebOnly)return null;'));
  }
  await ask('Fetch.fulfillRequest',{requestId,responseCode,body:body.toString('base64'),responseHeaders:[
    {name:'Content-Type',value:mime[extname(file)] ?? 'application/octet-stream'},
    {name:'Cache-Control',value:'no-store'}
  ]});
}

async function evaluate(fn, ...args) {
  const r = await ask('Runtime.evaluate', {expression: '(' + fn + ')(...'+JSON.stringify(args)+')', awaitPromise:true, returnByValue:true });
  if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text);
  return r.result.value;
}
async function until(fn, label, seconds = 120) {
  for (const end = Date.now()+seconds*1000; Date.now()<end;) {
    try { const ans=await evaluate(fn); if(ans) return ans; } catch {}
    await wait(1200);
  }
  throw Error('Timed out: ' + label);
}

function initialize(save, webOnly) {
  const fixed = Date.parse('2026-06-10T03:00:00Z');
  const real = Date.now.bind(Date);
  const start = real();
  Date.now = () => fixed + real() - start;
  localStorage.setItem('anh3.d1.local.v1', JSON.stringify(save));
  window.perfWebOnly = webOnly;
  const capture = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = function (id) {
    if (id !== 899) capture.call(this, id);
  };
  const release = Element.prototype.releasePointerCapture;
  Element.prototype.releasePointerCapture = function (id) {
    if (id !== 899) release.call(this, id);
  };
  const make = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function(type, ...params) {
    const gl = make.call(this, type, ...params);
    if (gl && this.matches('.nsView') && type==='2d') window.perfRenderer ??= 'Canvas2D';
    if (gl && this.matches('.nsView') && /^webgl/.test(type)) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      window.perfRenderer = gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    }
    return gl;
  };
}

async function play(mode) {
  const webOnly = mode === 'Web';
  const script = await ask('Page.addScriptToEvaluateOnNewDocument', {
    source: '('+initialize+')(...'+JSON.stringify([sampleHome, webOnly])+')'
  });
  const start = Date.now();
  await ask('Page.navigate', { url: home + '?may=1' });
  await until(() => {
    const nest=document.querySelector('#nest');
    const loading=document.querySelector('#islandLoad');
    return !!nest && nest.getBoundingClientRect().width>0 &&
      (!loading || loading.hidden || getComputedStyle(loading).display==='none' || getComputedStyle(loading).opacity==='0');
  }, 'lobby', 150).catch(async error=>{
    console.log('PAGE',await evaluate(()=>JSON.stringify({url:location.href,state:document.readyState,
      lang:document.documentElement.className,hasNest:!!document.querySelector('#nest'),
      loadText:document.querySelector('#islandLoad')?.innerText?.slice(0,160),
      gate:document.querySelector('#gate')?.innerText?.slice(0,160)})).catch(()=>null));
    throw error;
  });
  await evaluate(() => document.querySelector('#nest').click());
  await until(() => !!document.querySelector('.nsDock button') && !document.querySelector('.nestDoor'), 'Tổ Ấm', 225);
  console.log('SETUP', JSON.stringify({mode,tookMs:Date.now()-start,...await evaluate(() => ({
    unity:document.documentElement.classList.contains('unityLive'),
    webgl:window.perfRenderer ?? null,
    width:innerWidth,height:innerHeight,dpr:devicePixelRatio,
  }))}));
  assert.equal(await evaluate(() => document.documentElement.classList.contains('unityLive')), !webOnly);
  if (webOnly) assert.ok(await evaluate(() => !!window.perfRenderer), 'web drawing path detected');
  await evaluate(() => {
    for(const b of document.querySelectorAll('button')) if(b.offsetWidth && /Để sau|Bỏ qua/.test(b.textContent)) b.click();
  });
  await wait(23000);
  const scenes = [];
  for (const scene of ['indoor','outdoor']) {
    if(scene==='outdoor'){
      const changed=await evaluate(() => {
        const out=document.querySelector('.nsSide [data-do=out]');
        if (!out) return false;
        if(out.getAttribute('aria-pressed')==='false') out.click();
        if(/Xem trọn|Xem toàn/.test(document.querySelector('.nsSide [data-do=locate]')?.getAttribute('aria-label') ?? ''))
          document.querySelector('.nsSide [data-do=locate]').click();
        return out.getAttribute('aria-pressed')==='true' || document.querySelector('.roofed')!==null;
      });
      assert.ok(changed,'open exterior');
      await wait(6000);
    }
    const prefix=mode.toLowerCase()+'-'+scene;
    writeFileSync(join(out,prefix+'.png'),adb('exec-out','screencap','-p'));
    adb('shell','dumpsys','SurfaceFlinger','--timestats','-enable');
    adb('shell','dumpsys','SurfaceFlinger','--timestats','-clear');
    const webFrames=await evaluate(() => new Promise(resolve => {
      const samples=[];
      const view=document.querySelector('.nsView'), rect=view.getBoundingClientRect();
      const x=rect.left+rect.width*.5,y=rect.top+rect.height*.45;
      const fire=(kind,pos)=>view.dispatchEvent(new PointerEvent(kind,{pointerId:899,pointerType:'mouse',bubbles:true,clientX:pos,clientY:y,button:2,buttons:kind==='pointerup'?0:2}));
      const yaw=view.yawOf?.();
      let begin, previous, moving=false;
      function frame(t) {
        if(begin===undefined){begin=previous=t;fire('pointerdown',x);}
        else samples.push(t-previous);
        previous=t;
        const step=(t-begin)%2800;
        fire('pointermove',x+(step<1400?step:2800-step)*rect.width/3600);
        moving ||= Math.abs((view.yawOf?.() ?? yaw)-yaw)>.02;
        if(t-begin<13000) requestAnimationFrame(frame);
        else {fire('pointerup',x);resolve({samples,moving,elapsed:t-begin});}
      }
      requestAnimationFrame(frame);
    }));
    const compositor=String(adb('shell','dumpsys','SurfaceFlinger','--timestats','-dump'));
    adb('shell','dumpsys','SurfaceFlinger','--timestats','-disable');
    const layers=compositor.split(/(?=^layerName = )/m).map(block=>{
      const layer=block.match(/^layerName = ([^\n]+)/m)?.[1]?.trim();
      const fps=block.match(/^averageFPS = ([\d.]+)/m)?.[1];
      const frames=block.match(/^totalFrames = (\d+)/m)?.[1];
      return {layer,fps:fps==null?null:+fps,frames:frames==null?null:+frames};
    }).filter(v=>v.layer?.includes('daobian.unity'));
    const stats = {mode,scene,raf:summarize(webFrames.samples),moving:webFrames.moving,layers};
    scenes.push(stats);
    console.log('RESULT',JSON.stringify(stats));
    for(const l of compositor.split('\n')) if(/layerName.*(GameActivity|SurfaceView.*daobian)|averageFPS|presentToPresent/i.test(l)) console.log('COMPOSITOR',l.trim().slice(0,250));
    writeFileSync(join(out,prefix+'-raw.json'),JSON.stringify({stats,webFrames,compositor},null,2));
  }
  await ask('Page.removeScriptToEvaluateOnNewDocument', {identifier:script.identifier});
  return scenes;
}
try {
  await ask('Page.enable');
  await ask('Network.enable');
  await ask('Network.setBypassServiceWorker', {bypass:true});
  await ask('Network.setBlockedURLs',{urls:['*://*.workers.dev/*','*://*.pages.dev/api/*']});
  await ask('Fetch.enable',{patterns:[{urlPattern:address.origin+'/*',requestStage:'Request'}]});
  const results=[];
  for (const mode of ['Web']) {
    try { results.push(...await play(mode)); }
    catch (error) { console.log('BENCH ERROR',mode,error.stack); process.exitCode=1; }
  }
  writeFileSync(join(out,'summary.json'),JSON.stringify(results,null,2));
} finally {
  socket.close();
}
