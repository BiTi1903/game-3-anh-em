// The 3D hall behind an outfit, on the page's side. One canvas and one worker serve the mirror, the lobby and
// the camera: they go to the screen in front. The picture of the same hall (art/runway-*.webp) lies under it, for the
// time a hall needs to load and for machines that cannot draw one.
import {lowPower,softwareDriver} from './render.js?v=4ccb618202d2';

const hosts=new Map(),frames=new WeakMap();
let worker,canvas,active,clock=0,quiet=0,serial=0,shown=0,failed=0,sent='',shots=new Map();
const could=()=>failed<2&&typeof Worker==='function'&&typeof document==='object'&&!!globalThis.HTMLCanvasElement?.prototype.transferControlToOffscreen&&typeof DecompressionStream==='function'&&!softwareDriver();
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const levelNow=()=>lowPower()?0:document.body.dataset.graphics==='detail'?2:1;

function visible(host){
 if(!host.isConnected||document.hidden||!host.clientWidth)return false;
 const box=host.closest('dialog');
 return box?box.open:!host.matches('[hidden],[data-opening]')&&!document.querySelector('dialog[open]')
}
function end(){
 worker?.terminate();canvas?.remove();worker=canvas=active=null;sent='';shown=0;
 for(const done of shots.values())done(null);shots.clear()
}
function fail(){failed++;end()}
function begin(){
 canvas=document.createElement('canvas');canvas.className='hallCanvas';canvas.setAttribute('aria-hidden','true');
 try{
  const surface=canvas.transferControlToOffscreen(),level=levelNow();
  worker=new Worker(new URL('./hall-worker.js?v=4ccb618202d2',import.meta.url),{type:'module'});worker.level=level;
  const own=worker;
  worker.onerror=e=>{e.preventDefault();if(worker===own)fail()};
  worker.onmessage=({data})=>{
   if(worker!==own)return;
   if(data.fail)fail();
   else if(data.ready===serial){shown=serial;canvas.classList.add('on');active?.dispatchEvent(new Event('hallready'))}
   else if(data.shot){shots.get(data.shot)?.(data.image);shots.delete(data.shot)}
  };
  worker.postMessage({canvas:surface,level,look:globalThis.devicePixelRatio||1},[surface])
 }catch{fail()}
}
// Where the player stands within the host. Reading the layout is only needed when something there moved.
function measure(host){
 const f=frames.get(host);if(!f)return null;
 const a=host.getBoundingClientRect(),b=f.canvas.getBoundingClientRect();if(!b.width||!a.width)return null;
 const k=b.height/f.h;
 return {w:host.clientWidth,h:host.clientHeight,foot:[b.left-a.left-host.clientLeft+f.foot[0]*k,b.top-a.top-host.clientTop+f.foot[1]*k],unit:f.unit*k,depth:f.depth,eye:f.eye,feet:f.feet}
}
function send(){
 const place=measure(active);if(!place)return;
 const key=JSON.stringify(place,(k,v)=>typeof v==='number'?Math.round(v*50)/50:v);
 if(key!==sent){sent=key;worker.postMessage({view:place})}
}
function tick(){
 let best;
 for(const [host] of hosts){if(!host.isConnected){hosts.delete(host);continue}if(frames.has(host)&&visible(host))best=host}
 if(!hosts.size){clearInterval(clock);clock=0;end();return}
 if(!best){
  // Another screen is in front. The hall rests, and after a while gives its memory back.
  if(worker&&!quiet++)worker.postMessage({rest:true});
  if(quiet>80)end();
  return
 }
 if(worker&&worker.level!==levelNow())end();
 if(!worker){begin();if(!worker)return}
 if(quiet){quiet=0;worker.postMessage({rest:false})}
 const {name}=hosts.get(best);
 if(best!==active||canvas.parentNode!==best||canvas.dataset.hall!==name){
  const moved=canvas.parentNode!==best;
  canvas.classList.remove('on');active=best;sent='';canvas.dataset.hall=name;
  if(moved)best.append(canvas);
  send();worker.postMessage({show:name,serial:++serial,still:still(),yaw:frames.get(best).yaw})
 }else send()
}
// Which hall belongs behind this box, or none.
export function hallBehind(host,name){
 if(!could())return;
 if(!name){
  hosts.delete(host);
  if(host===active){canvas.classList.remove('on');canvas.dataset.hall='';active=null;shown=0;worker?.postMessage({show:null,serial:++serial})}
  return
 }
 hosts.delete(host);hosts.set(host,{name});
 clock||=setInterval(tick,250);tick()
}
// Called for every frame of the player: where the feet are, how long a metre is, which way they look.
export function hallFrame(host,frame){
 const old=frames.get(host);frames.set(host,frame);
 if(host!==active||!worker)return;
 if(!old||old.w!==frame.w||old.h!==frame.h||old.unit!==frame.unit||old.foot[1]!==frame.foot[1]||old.feet.length!==frame.feet.length)send();
 if(!old||old.yaw!==frame.yaw||old.pace!==frame.pace)worker.postMessage({yaw:frame.yaw,pace:frame.pace})
}
export const hallOn=host=>host===active&&shown===serial&&!!worker;
// The hall as it stands now, large enough to print. Null when there is none.
export function hallShot(host,w,h){
 if(!hallOn(host))return Promise.resolve(null);
 return new Promise(done=>{
  const id=++hallShot.last,late=setTimeout(()=>{shots.delete(id);done(null)},9000);
  shots.set(id,image=>{clearTimeout(late);done(image)});worker.postMessage({shot:id,w,h})
 })
}
hallShot.last=0;
