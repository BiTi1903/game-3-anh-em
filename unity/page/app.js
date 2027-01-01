// The page of the game inside the app: opens it, listens to the app and hands over a new picture whenever something changed.
// Everything runs on one thread. The app calls `anh3(kind,id,words,bytes)`, one call for each thing that happened, so that
// promises settle in between, and then `anh3(0)` again and again as long as the answer is 0.
import {document,hooks,parse,Event,report,ProgressEvent} from './node.js';
import * as web from './web.js';
import {addSheet,faces,world,media,resized} from './style.js';
import {flush,resize,stale,needs,events,root} from './page.js';
import {draw,send,order,picturesChanged,outside} from './paint.js';
import {pictures} from './fill.js';
import {fromFile} from './svg.js';
import {spoil} from './layout.js';
import {newFonts} from './text.js';
import {flushPens,sweepPens,sourceOf} from './pen.js';
import {tick,resting,calm} from './move.js';
import {touch,finger,wheel,written,key,closed,roll,rolling,tellScrolls,keepInside} from './touch.js';
import {made} from './url.js';
import {mirror,partOf} from './mirror.js';
import {flushSound,sweepSounds} from './sound.js';

const {app}=web,w=globalThis,jobs=[];
/** Does something soon, in a turn of its own. */
export const soon=f=>{jobs.push(f);};
// What public/unity-view.js finds in place of a graphics chip.
if(__told('unity'))w.anh3Unity={postMessage:b=>__unity(b),look:(view,W,H,to)=>!!__look(view,W,H,to),
  // How many bytes the picture still has to hear.
  behind:()=>+__told('behind')||0,
  // A canvas as a picture for a 3D view, without waiting for its dots: gives the number they come under.
  lend:c=>{const s=sourceOf(c);if(s?.kind!==1||!s.w||!s.h)return 0;flushPens();return __lend(s.id,s.w,s.h);}};
// The screens Unity itself puts up, see public/unity-ui.js and Assets/Ui/Ui.cs.
if(__told('ui'))w.anh3Ui={say:(name,words)=>__ui(name,words),heard:null,
  // A canvas as a picture for such a screen, shown there as `live:key`.
  picture(key,c){const s=sourceOf(c);if(s?.kind!==1||!s.w||!s.h)return;flushPens();__uiPicture(key,s.id,s.w,s.h);},
  // What a part of the page shows, as rows from which Unity puts up its own (public/unity-mirror.js).
  rows:(el,hud,place)=>mirror(el,{hud,place,draw(key,what,W,H){const k=world.ratio,c=new w.OffscreenPaper(Math.ceil(W*k),Math.ceil(H*k));c.getContext('2d').drawImage(what,0,0,c.width,c.height);w.anh3Ui.picture(key,c);}}),
  part:partOf,age:c=>c.sheet?.version||0};
app.wake=()=>{};touch.later=soon;
let paint=true,places=false,frames=0,blink=0,blinkAt=0;
events.repaint=()=>{paint=true;};events.moved=()=>{paint=true;};events.placed=()=>{places=true;};
touch.moved=whole=>{places=true;if(whole)paint=true;};

// ---- pictures
const shown=new Map(),asks=new Map();let ids=1<<20;
const settle=(p,ok)=>{p.state=ok?1:2;const l=p.wait;p.wait=[];if(ok){picturesChanged();paint=true;}for(const f of l)soon(()=>f(ok));};
function ask(url){
  let p=shown.get(url);if(p)return p;p={url,state:0,id:0,w:0,h:0,words:null,wait:[],at:0};shown.set(url,p);
  const own=web.ownFile(url),svg=t=>{const q=t&&fromFile(t);if(q)Object.assign(p,{words:q.words,w:q.w,h:q.h});settle(p,!!q);};
  if(/^data:image\/svg\+xml/i.test(url)){const i=url.indexOf(','),t=url.slice(i+1);svg(/;base64/i.test(url.slice(0,i))?new TextDecoder().decode(Uint8Array.from(atob(t),c=>c.charCodeAt(0))):decodeURIComponent(t));return p;}
  if(own!==null&&/\.svg$/.test(own)){svg(__read(own));return p;}
  const id=++ids;asks.set(id,p);let bytes=null;if(/^blob:/.test(url)){const b=made.get(url);if(!b){asks.delete(id);settle(p,false);return p;}if(/svg/.test(b.type)){asks.delete(id);svg(new TextDecoder().decode(b.data));return p;}bytes=b.data.slice().buffer;}else if(/^data:/.test(url))bytes=Uint8Array.from(atob(url.slice(url.indexOf(',')+1)),c=>c.charCodeAt(0)).buffer;
  __picture(id,bytes?null:own??url,bytes);return p;
}
pictures.get=url=>{if(!url)return null;const p=ask(url);if(p.lazy){const l=p.lazy;p.lazy=null;for(const el of l)hooks.image(el,true);}return p.state===1?p:null;};
pictures.drop=p=>{if(p.loose&&p.id){__forget(p.id);p.id=0;}};
hooks.image=(el,now)=>{
  const url=el.src;if(!url){return;}
  if(!now&&el.loading==='lazy'&&!shown.has(url)){ // asked when it first comes into sight
    let l=lazy.get(url);if(!l)lazy.set(url,l=new Set());l.add(el);return;}
  const p=ask(url),done=ok=>{if(el.src!==url||el.told===url+(ok?1:0)&&el.picture===p)return;if(ok){el.picture=p;el.naturalWidth=p.w;el.naturalHeight=p.h;if(el.box)spoil(el.box);stale();paint=true;}else el.failed=true;soon(()=>{if(el.src===url)el.dispatchEvent(new Event(ok?'load':'error'));});};
  if(p.state)done(p.state===1);else p.wait.push(done);
};
const lazy=new Map(),plainGet=pictures.get;
pictures.get=url=>{const l=lazy.get(url);if(l){lazy.delete(url);for(const el of l)if(el.src===url)hooks.image(el,true);}return plainGet(url);};
outside.canvas=el=>{const s=el.sheet;if(!s)return null;s.dirty=false;return {id:s.id,version:s.version,w:s.w,h:s.h};};
outside.view=el=>el.view||0;
outside.blink=el=>document.focused===el?blink:0;
w.createImageBitmap=(v,...a)=>{
  const o=typeof a.at(-1)==='object'&&a.length?a.pop():{},cut=a.length===4?a:null;
  const make=s=>{const W=Math.round(o.resizeWidth||(cut?cut[2]:s.width)),H=Math.round(o.resizeHeight||(cut?cut[3]:s.height)),c=new w.OffscreenPaper(W,H),g=c.getContext('2d');if(o.imageOrientation==='flipY'){g.translate(0,H);g.scale(1,-1);}cut?g.drawImage(s,...cut,0,0,W,H):g.drawImage(s,0,0,W,H);return new ImageBitmap(c);};
  if(v instanceof ImageData){const c=new w.OffscreenPaper(v.width,v.height);c.getContext('2d').putImageData(v,0,0);return Promise.resolve(make(c));}
  if(v instanceof Blob){const u=URL.createObjectURL(v),i=new Image();i.src=u;return i.decode().then(()=>{const p=shown.get(u);shown.delete(u);URL.revokeObjectURL(u);if(!cut&&!o.resizeWidth&&o.imageOrientation!=='flipY'&&p.id){p.loose=true;return new ImageBitmap(null,p);}return make(i);},()=>{throw new DOMException('decode','InvalidStateError');});}
  try{return Promise.resolve(make(v));}catch(x){return Promise.reject(x);}
};

// ---- sheets of style
const sheetsRead=new Set();
hooks.sheet=el=>{
  if(el.localName==='style'){if(el.isConnected&&!el.done){el.done=true;addSheet(el.textContent);stale();resized();}return;}
  if(!/\bstylesheet\b/.test(el.rel)||!el.href||!el.isConnected||el.done===el.href)return;el.done=el.href;const own=web.ownFile(new URL(el.href,document.baseURI).href);
  if(own!==null&&!sheetsRead.has(own)){sheetsRead.add(own);const t=__read(own);addSheet(t);for(const f of faces.slice(known))face(f);known=faces.length;stale();if(document.documentElement)resize(world.width,world.height);}soon(()=>el.dispatchEvent(new Event('load')));
};
let known=0;
function face(f){const l=[],r=f['unicode-range'];if(r)for(const p of r.split(',')){const m=/U\+([\da-f]+)(?:-([\da-f]+))?/i.exec(p);if(m)l.push(parseInt(m[1],16),parseInt(m[2]||m[1],16));}const v=(f['font-weight']||'400').split(' ').map(Number),u=/url\(["']?([^"')]+)/.exec(f.src||'');if(u){__face(f['font-family'].replace(/["']/g,''),u[1].replace(/^\.?\//,''),v[0],v[1]??v[0],l.join(','));newFonts();}}

// ---- opening
/** {site, api, w, h, ratio, env, search} */
function open(q){
  Object.assign(app,q);web.goTo(q.site+(q.search||''));world.coarse=q.coarse!==false;resize(q.w,q.h,q.ratio,q.env||{});
  addSheet(__read('ua.css'),0);const text=__read('index.html'),nodes=parse(text);
  document.put(nodes.filter(n=>n.nodeType===1));flush();
  document.readyState='interactive';soon(()=>document.dispatchEvent(new Event('DOMContentLoaded',{bubbles:true})));
  soon(()=>{document.readyState='complete';document.dispatchEvent(new Event('readystatechange'));w.dispatchEvent(new Event('load'));w.dispatchEvent(new Event('pageshow'));});
}

// ---- one picture
let gone=0;
function show(now){
  const placed=tick(now);if(rolling())roll(now);
  flush();keepInside();if(web.watch())flush();
  const f=document.focused;if(f&&/^(input|textarea)$/.test(f.localName)&&now-blinkAt>530){blinkAt=now;blink^=1;paint=true;}
  if(calm.at&&now>=calm.at){calm.at=0;paint=true;}
  if(paint){paint=false;const t=performance.now(),o=send(draw(root,now));app.drawn=(app.drawn||0)+performance.now()-t;flushPens();if(o.n)__draw(o.i,o.n);places=true;}
  if(placed)places=true;
  if(places){places=false;flushPens();const o=order();__order(o.i,o.n);}
  if(++frames%240===0){sweepPens();flushPens();sweepSounds();}
}
const wants=()=>paint||places||calm.at>0||needs()||!resting()||rolling()||web.wantsFrame()||!!document.focused&&/^(input|textarea)$/.test(document.focused.localName);
const beat=now=>{tellScrolls();const l=web.takeFrames();for(const f of l)jobs.push(()=>f(now));jobs.push(()=>show(now));};
/** 0: there is more to do at once. Above 0: nothing to do for so many milliseconds. Below 0: the same, but a picture is wanted. */
function next(){
  if(jobs.length){const f=jobs.shift();try{f();}catch(x){report(x);}return 0;}
  const ms=web.ring();if(ms===0)return 0;
  const p=wants();if(!p&&web.wantsRest()&&ms>12){web.rest(8);return 0;}
  const wait=ms<0?1e9:Math.max(.01,ms);return p?-wait:wait;
}
const heads=text=>{const i=text.indexOf('\n');return [text.slice(0,i<0?text.length:i),i<0?'':text.slice(i+1)];};
w.anh3=(kind,id,words,bytes)=>{const v=turn(kind,id,words,bytes);flushSound();return v;};
const turn=(kind,id,words,bytes)=>{
  try{switch(kind){
    case 0:return next();
    case 1:beat(id);return 0;
    case 2:open(JSON.parse(words));return 0;
    case 3:{const [a,h]=heads(words),[s,t='']=a.split('|');web.answered(id,+s,t,h,bytes);return 0;}
    case 4:{const [k,code,...t]=words.split('|');web.heard(id,+k,t.join('|'),bytes,+code);return 0;}
    case 5:{const p=asks.get(id);asks.delete(id);if(p){const [n,W,H]=words.split(',').map(Number);if(W){p.id=n;p.w=W;p.h=H;}settle(p,W>0);}return 0;}
    case 6:{const [what,x,y,t,kind,size]=words.split(',');blink=0;finger(+what,id,+x,+y,+t,kind||'touch',+size||1);return 0;}
    case 7:{const q=JSON.parse(words),turned=(q.w>q.h)!==(world.width>world.height);resize(q.w,q.h,q.ratio,q.env);web.sizeChanged(turned);return 0;}
    case 8:web.seenNow(!!id);return 0;
    case 9:{if(!web.back())__leave();return 0;}
    case 10:{const [a,b,...t]=words.split('|');blink=0;blinkAt=performance.now();written(t.join('|'),+a,+b);return 0;}
    case 11:key(words,words,id!==2);return 0;
    case 12:closed();return 0;
    case 13:web.online(!!id);return 0;
    case 14:{const [x,y,dx,dy]=words.split(',').map(Number);wheel(x,y,dx,dy);return 0;}
    case 15:visualViewport.cover=id;visualViewport.dispatchEvent(new Event('resize'));return 0;
    case 16:app.heard?.(id,words,bytes);return 0;
    case 18:w.anh3Ui?.heard?.(words);return 0;
    case 17:w.dispatchEvent(new Event('pagehide'));return 0;
  }}catch(x){report(x);}return 0;
};
export {app};
