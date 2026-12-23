// Which game files are on this device, and downloading the rest ahead of use.
// sw.js stores and checks the files. This module decides what to ask it for and
// when. Accounts and progress are elsewhere and are never touched here.
import {assetList} from './asset-list.js?v=046799bbb8cd';
import {revision} from './asset-release.js?v=046799bbb8cd';
import {calm} from './calm.js?v=046799bbb8cd';
import {places} from './places.js?v=046799bbb8cd';

const names={basic:'Tài nguyên cơ bản',hero:'Nhân vật',outfit:'Trang phục',pets:places.pets,reef:places.fish,garden:places.farm,kitchen:'Nhà bếp',clips:'Video giới thiệu'};
const key='anh3.assets';
// asked: the first download screen was answered. on: keep this device complete,
// also after an update. hd: include the detail that only large screens load.
const plan={asked:false,on:false,wifi:true,hd:Math.min(globalThis.innerWidth,globalThis.innerHeight)>=640};
try{Object.assign(plan,JSON.parse(localStorage.getItem(key)))}catch{}
function remember(change){
 Object.assign(plan,change);
 try{localStorage.setItem(key,JSON.stringify(plan))}catch{}
 tell()
}
export const assetPlan=()=>({...plan});

let files=[],opening;
const saved=new Set(),watchers=new Set();
// phase: idle, loading or checking. problem: why the last download stopped.
let phase='idle',problem='',hurry=false,checked=0,ticket=0;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const tell=()=>{for(const watcher of watchers)watcher()};
export function watchAssets(watcher){watchers.add(watcher);return ()=>watchers.delete(watcher)}

function ask(message,wait=60000){
 return new Promise((resolve,reject)=>{
  const worker=navigator.serviceWorker.controller;
  if(!worker)return reject(Error('Chưa có luồng lưu tài nguyên'));
  const {port1,port2}=new MessageChannel();
  const timer=setTimeout(()=>{port1.close();reject(Error('Luồng lưu tài nguyên không trả lời'))},wait);
  port1.onmessage=({data})=>{clearTimeout(timer);port1.close();resolve(data)};
  worker.postMessage({...message,version:revision},[port2])
 })
}
const newWorker=wait=>new Promise(resolve=>{
 const done=()=>{clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',done);resolve()};
 const timer=setTimeout(done,wait);
 navigator.serviceWorker.addEventListener('controllerchange',done)
});
// Right after an update the previous worker is still in charge. It does not know
// these questions, so ask again once the new one has taken over.
async function greet(){
 for(let tries=0;tries<4;tries++){
  const changed=newWorker(2500);
  const state=navigator.serviceWorker.controller&&await ask({task:'saved'},2500).catch(()=>null);
  if(state)return state;
  await changed
 }
}
// False when this browser cannot keep files, or when there is no list to follow.
export function openAssets(){
 return opening??=(async()=>{
  const worker=navigator.serviceWorker;
  if(!worker||!globalThis.caches||!globalThis.crypto?.subtle)return false;
  const list=await assetList();
  if(!list||!worker.controller&&!await worker.getRegistration())return false;
  const state=await greet();
  if(state?.revision!==revision)return false;
  files=Object.entries(names).flatMap(([group])=>(list.groups[group]||[]).map(([path,,bytes,extra])=>({path,bytes,group,extra:!!extra})));
  for(const path of state.paths)saved.add(path);
  return true
 })().catch(()=>false).then(open=>{if(!open)opening=null;return open})
}

const wanted=()=>files.filter(file=>plan.hd||!file.extra);
export function assetStatus(){
 const groups=Object.entries(names).map(([id,name])=>({id,name,total:0,have:0}));
 let total=0,have=0,kept=0;
 for(const file of files){
  const here=saved.has(file.path);
  if(here)kept+=file.bytes;
  if(file.extra&&!plan.hd)continue;
  const group=groups.find(g=>g.id===file.group);
  group.total+=file.bytes;total+=file.bytes;
  if(here){group.have+=file.bytes;have+=file.bytes}
 }
 return {phase,problem,total,have,kept,groups:groups.filter(g=>g.total),waiting:phase==='loading'?hold():'',checked,files:saved.size}
}
// Only Android and ChromeOS tell a page whether it is on Wi-Fi.
export const knowsWifi=()=>!!navigator.connection?.type;
const playing=()=>!!document.querySelector('#battle:not([hidden]),#maze:not([hidden]),#duels:not([hidden]),#kitchen:not([hidden]),#colorGame:not([hidden]),#tableGames:not([hidden])');
// Why nothing may be downloaded at this moment, or ''.
function hold(){
 if(!navigator.onLine)return 'offline';
 if(plan.wifi&&navigator.connection?.type==='cellular')return 'wifi';
 if(hurry)return '';
 if(navigator.connection?.saveData)return 'saver';
 return playing()?'play':''
}
// While the player watches the progress, eight files at a time. Behind the
// game only two, each at a quiet moment, and none during a match.
export function hurryAssets(on){hurry=on;tell()}
export async function loadAssets(){
 if(phase!=='idle'||!await openAssets()||phase!=='idle')return;
 const mine=++ticket,queue=wanted().filter(file=>!saved.has(file.path));
 phase='loading';problem='';tell();
 let misses=0,lost=0;
 async function lane(index){
  let since=performance.now();
  while(queue.length&&mine===ticket){
   if(hold()||index>1&&!hurry){await pause(600);tell();since=performance.now();continue}
   // A device that is late all the time still gets its turn after 12 seconds.
   if(!hurry&&!calm(performance.now()-since>12000)){await pause(250);continue}
   since=performance.now();
   const file=queue.shift();
   const result=await ask({task:'keep',path:file.path}).catch(()=>({ok:false}));
   if(mine!==ticket)return;
   if(result.ok){saved.add(file.path);misses=0;tell()}
   else if(result.full)stop('full');
   else if(++misses>=8)stop('network');
   else lost++
  }
 }
 await Promise.all(Array.from({length:8},(_,index)=>lane(index)));
 if(mine===ticket)stop(lost?'network':'')
}
function stop(reason){ticket++;phase='idle';problem=reason;tell()}
export const pauseAssets=()=>{if(phase==='loading')stop('')};

// Turn on downloads for this device. The browser may then keep the files even
// when the phone is short of space.
export function keepAssets(){
 remember({asked:true,on:true});
 navigator.storage?.persist?.().catch(()=>{});
 return loadAssets()
}
export const skipAssets=()=>remember({asked:true});
export function setAssets(change){
 remember(change);
 // A larger or smaller set needs a new queue.
 if('hd' in change&&phase==='loading'){stop('');loadAssets()}
}
// Read every kept file again and replace the damaged ones. Resolves to the
// number of files that were replaced.
export async function repairAssets(){
 if(!await openAssets())return 0;
 const mine=++ticket,queue=[...saved];
 let damaged=0;
 phase='checking';problem='';checked=0;tell();
 await Promise.all(Array.from({length:6},async()=>{
  while(queue.length&&mine===ticket){
   const path=queue.shift(),result=await ask({task:'check',path}).catch(()=>({ok:true}));
   if(mine!==ticket)return;
   if(!result.ok){saved.delete(path);damaged++}
   checked++;tell()
  }
 }));
 if(mine!==ticket)return damaged;
 stop('');
 if(damaged)await loadAssets();
 return damaged
}
export async function clearAssets(){
 stop('');
 remember({on:false});
 const result=await ask({task:'clear'}).catch(()=>({ok:false}));
 if(result.ok)saved.clear();
 tell();
 return result.ok
}
// After an update or an interrupted download, finish in the background.
export async function resumeAssets(){
 if(!plan.on)return;
 await pause(8000);
 loadAssets()
}
globalThis.addEventListener?.('online',()=>{if(plan.on&&problem==='network')loadAssets()});
