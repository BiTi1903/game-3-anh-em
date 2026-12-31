// What a script expects around it in a browser, made from the few things the app can do. Names starting with __ are C#.
import {document,hooks,HTML,Event,CustomEvent,UIEvent,FocusEvent,InputEvent,KeyboardEvent,MouseEvent,PointerEvent,WheelEvent,ProgressEvent,MessageEvent,CloseEvent,AnimationEvent,TransitionEvent,StorageEvent,ErrorEvent,PopStateEvent,ToggleEvent,SubmitEvent,EventTarget,DOMException,Node,Text,Comment,Element,Document,DocumentFragment,DOMRect,MutationObserver,Picture,report,make} from './node.js';
import {URL,URLSearchParams,made} from './url.js';
import {world,media} from './style.js';
import {getComputedStyle,flush} from './page.js';
import {Path2D,ImageData,ImageBitmap,Loose,Canvas,Pen} from './pen.js';
import {timeline} from './move.js';

export const app={site:'https://app/',api:null,live:null,started:0};
const w=globalThis,put=(k,v)=>Object.defineProperty(w,k,{value:v,writable:true,configurable:true,enumerable:false});
put('window',w);put('self',w);put('top',w);put('parent',w);put('frames',w);put('closed',false);put('name','');put('isSecureContext',true);put('origin','');

// ---- time
const t0=__now();put('performance',{now:()=>__now()-t0,timeOrigin:Date.now(),mark(){},measure(){},clearMarks(){},clearMeasures(){},getEntriesByType:()=>[],getEntriesByName:()=>[],getEntries:()=>[]});
let ids=0;const clocks=new Map(),due=[]; // a small heap: the next one is first
const before=(a,b)=>a.at<b.at||a.at===b.at&&a.id<b.id;
const rise=e=>{let i=due.push(e)-1;while(i){const p=(i-1)>>1;if(!before(due[i],due[p]))break;[due[i],due[p]]=[due[p],due[i]];i=p;}};
const pull=()=>{const top=due[0],e=due.pop();if(due.length){due[0]=e;let i=0;for(;;){let k=i*2+1;if(k>=due.length)break;if(k+1<due.length&&before(due[k+1],due[k]))k++;if(!before(due[k],due[i]))break;[due[i],due[k]]=[due[k],due[i]];i=k;}}return top;};
const later=(fn,ms,args,again)=>{const e={id:++ids,fn:typeof fn==='function'?fn:()=>{},at:performance.now()+Math.max(again?4:0,+ms||0),every:again?Math.max(4,+ms||0):0,args};clocks.set(e.id,e);rise(e);return e.id;};
put('setTimeout',(f,ms,...a)=>later(f,ms,a,false));put('setInterval',(f,ms,...a)=>later(f,ms,a,true));put('clearTimeout',id=>{clocks.delete(id);});put('clearInterval',w.clearTimeout);
put('queueMicrotask',f=>{Promise.resolve().then(f).catch(report);});
const call=(f,...a)=>{try{f(...a);}catch(x){report(x);}};
/** Rings the next clock that is due and says 0, or says in how many milliseconds one will be. -1: there is none. */
export function ring(){
  while(due.length&&clocks.get(due[0].id)!==due[0])pull();if(!due.length)return -1;const now=performance.now(),e=due[0];if(e.at>now)return e.at-now;
  pull();if(e.every){e.at=Math.max(e.at+e.every,now);rise(e);}else clocks.delete(e.id);call(e.fn,...e.args);return 0;
}
let asks=new Map(),taken=new Map();put('requestAnimationFrame',f=>{asks.set(++ids,f);return ids;});put('cancelAnimationFrame',id=>{asks.delete(id);taken.delete(id);});
export const wantsFrame=()=>asks.size>0;
/** What wanted to run before the next picture. */
export const takeFrames=()=>{const l=taken=asks;asks=new Map();return [...l.keys()].map(id=>now=>{const f=l.get(id);l.delete(id);if(f)call(f,now);});};
const rests=new Map();put('requestIdleCallback',(f,o)=>{const id=++ids;rests.set(id,{f,by:performance.now()+(o?.timeout||60000)});return id;});put('cancelIdleCallback',id=>{rests.delete(id);});
export const wantsRest=()=>rests.size>0;
/** One thing that could wait until there was time. */
export function rest(ms){const [id,r]=rests.entries().next().value,end=performance.now()+ms;rests.delete(id);call(r.f,{didTimeout:performance.now()>r.by,timeRemaining:()=>Math.max(0,end-performance.now())});}

// ---- names, events
put('OffscreenPaper',Loose);
for(const k of ['addEventListener','removeEventListener','dispatchEvent','hear'])put(k,EventTarget.prototype[k].bind(w));
for(const [k,v] of Object.entries({document,Event,CustomEvent,UIEvent,FocusEvent,InputEvent,KeyboardEvent,MouseEvent,PointerEvent,WheelEvent,ProgressEvent,MessageEvent,CloseEvent,AnimationEvent,TransitionEvent,StorageEvent,ErrorEvent,PopStateEvent,ToggleEvent,SubmitEvent,EventTarget,DOMException,Node,Text,Comment,Element,Document,DocumentFragment,DOMRect,DOMRectReadOnly:DOMRect,MutationObserver,Image:function(a,b){const i=new Picture('img');if(a!==undefined)i.width=a;if(b!==undefined)i.height=b;return i;},URL,URLSearchParams,getComputedStyle,Path2D,ImageData,ImageBitmap,HTMLCanvasElement:Canvas,CanvasRenderingContext2D:Pen,...HTML}))put(k,v);
document.defaultView=w;document.timeline=timeline;document.readyState='loading';document.hidden=false;document.visibilityState='visible';document.fullscreenElement=null;document.pointerLockElement=null;document.fullscreenEnabled=false;document.compatMode='CSS1Compat';document.characterSet='UTF-8';document.referrer='';document.cookie='';
document.fonts=Object.assign(new EventTarget(),{ready:Promise.resolve(),status:'loaded',load:()=>Promise.resolve([]),check:()=>true,add(){},delete(){},forEach(){}});
Object.defineProperty(document,'scrollingElement',{get:()=>document.documentElement});
/** The app went to sleep or came back. */
export function seenNow(on){if(document.hidden===!on)return;document.hidden=!on;document.visibilityState=on?'visible':'hidden';document.dispatchEvent(new Event('visibilitychange',{bubbles:true}));w.dispatchEvent(new Event(on?'focus':'blur'));if(!on)w.dispatchEvent(new Event('pagehide'));else w.dispatchEvent(new Event('pageshow'));}

// ---- the window
const num=(k,f)=>Object.defineProperty(w,k,{get:f,set(){},configurable:true,enumerable:false});
num('innerWidth',()=>Math.round(world.width));num('innerHeight',()=>Math.round(world.height));num('outerWidth',()=>Math.round(world.width));num('outerHeight',()=>Math.round(world.height));num('devicePixelRatio',()=>world.ratio);num('scrollX',()=>0);num('scrollY',()=>0);num('pageXOffset',()=>0);num('pageYOffset',()=>0);
put('scrollTo',()=>{});put('scroll',()=>{});put('scrollBy',()=>{});put('focus',()=>{});put('blur',()=>{});put('alert',m=>console.warn(m));put('confirm',()=>true);put('prompt',()=>null);put('getSelection',()=>document.getSelection());put('close',()=>{});put('print',w.print);
const turnOf=()=>world.width>world.height?'landscape-primary':'portrait-primary';
put('screen',{get width(){return Math.round(world.width);},get height(){return Math.round(world.height);},get availWidth(){return Math.round(world.width);},get availHeight(){return Math.round(world.height);},colorDepth:24,orientation:Object.assign(new EventTarget(),{get type(){return turnOf();},get angle(){return world.width>world.height?90:0;},lock:how=>{__turn(String(how));return Promise.resolve();},unlock(){__turn('any');}})});
const sight=put('visualViewport',Object.defineProperties(Object.assign(new EventTarget(),{offsetTop:0,offsetLeft:0,pageTop:0,pageLeft:0,scale:1,cover:0}),{width:{get(){return Math.round(world.width);}},height:{get(){return Math.round(world.height-this.cover);}}}));
const asked=new Set();
class Query extends EventTarget{constructor(q){super();this.media=q;this.was=media(q);}get matches(){return media(this.media);}addListener(f){this.addEventListener('change',f);}removeListener(f){this.removeEventListener('change',f);}addEventListener(...a){super.addEventListener(...a);asked.add(this);}}
Object.defineProperty(Query.prototype,'onchange',{get(){return this.on_;},set(f){this.on_=f;asked.add(this);}});
put('matchMedia',q=>new Query(String(q)));
/** The window has another size: everybody who asked is told. */
export function sizeChanged(turned){
  w.dispatchEvent(new Event('resize'));for(const q of asked){const m=q.matches;if(m!==q.was){q.was=m;const e=new Event('change');e.matches=m;e.media=q.media;q.dispatchEvent(e);q.on_?.call(q,e);}}
  visualViewport.dispatchEvent(new Event('resize'));if(turned){screen.orientation.dispatchEvent(new Event('change'));w.dispatchEvent(new Event('orientationchange'));}
}

// ---- where we are
let here;
put('location',{get href(){return here.href;},set href(v){this.assign(v);},get origin(){return here.origin;},get protocol(){return here.protocol;},get host(){return here.host;},get hostname(){return here.hostname;},get port(){return here.port;},get pathname(){return here.pathname;},get search(){return here.search;},get hash(){return here.hash;},set hash(v){here.hash=v?(v[0]==='#'?v:'#'+v):'';},
  assign(v){const u=new URL(v,here.href);if(u.origin===here.origin&&u.pathname===here.pathname){here=u;this.reload();}else __open(u.href);},replace(v){this.assign(v);},reload(){__reload();},toString(){return here.href;}});
export const goTo=v=>{here=new URL(v);};
const been=[{state:null,url:null}];let spot=0;
put('history',{get length(){return been.length;},get state(){return been[spot].state;},scrollRestoration:'auto',pushState(s,t,u){been.length=spot+1;been.push({state:s,url:u});spot++;if(u)here=new URL(u,here.href);},replaceState(s,t,u){been[spot]={state:s,url:u};if(u)here=new URL(u,here.href);},go(n){const to=spot+n;if(to<0||to>=been.length||!n)return;setTimeout(()=>{spot=to;w.dispatchEvent(new PopStateEvent('popstate',{state:been[spot].state}));},0);},back(){this.go(-1);},forward(){this.go(1);}});
/** The back button of the phone. False when there is nothing to go back to. */
export function back(){const e=new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true});e.isTrusted=true;
  const list=[...document.querySelectorAll('dialog[open]')].filter(d=>d.state&32),d=list.at(-1);if(d){const c=new Event('cancel',{cancelable:true});c.isTrusted=true;if(d.dispatchEvent(c))d.close();return true;}
  if(spot>0){history.back();return true;}return !(document.activeElement||document.body).dispatchEvent(e);}

// ---- what is kept on the phone
class Shelf{constructor(keep,had){Object.defineProperty(this,'m',{value:new Map(Object.entries(had||{}))});Object.defineProperty(this,'keep',{value:keep});}
  getItem(k){return this.m.get(String(k))??null;}setItem(k,v){k=String(k);v=String(v);if(this.m.get(k)===v)return;this.m.set(k,v);this.keep?.(k,v);}removeItem(k){k=String(k);if(this.m.delete(k))this.keep?.(k,null);}clear(){for(const k of [...this.m.keys()])this.removeItem(k);}key(i){return [...this.m.keys()][i]??null;}get length(){return this.m.size;}}
const box=s=>new Proxy(s,{get:(t,k)=>k in t?(typeof t[k]==='function'?t[k].bind(t):t[k]):typeof k==='string'?t.m.get(k):undefined,set:(t,k,v)=>{t.setItem(k,v);return true;},deleteProperty:(t,k)=>{t.removeItem(k);return true;},ownKeys:t=>[...t.m.keys()],has:(t,k)=>k in t||t.m.has(k),getOwnPropertyDescriptor:(t,k)=>t.m.has(k)?{value:t.m.get(k),enumerable:true,configurable:true,writable:true}:undefined});
put('localStorage',box(new Shelf(__keep,JSON.parse(__kept()||'{}'))));put('sessionStorage',box(new Shelf(null)));put('Storage',Shelf);

// ---- letters and bytes
put('TextEncoder',class TextEncoder{get encoding(){return 'utf-8';}encode(s=''){s=String(s);let n=0;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if(c<128)n++;else if(c<2048)n+=2;else if(c>=0xd800&&c<0xdc00&&i+1<s.length&&(s.charCodeAt(i+1)&0xfc00)===0xdc00){n+=4;i++;}else n+=3;}const b=new Uint8Array(n);this.encodeInto(s,b);return b;}
  encodeInto(s,b){let n=0,i=0;for(;i<s.length;i++){let c=s.charCodeAt(i);if(c<128){if(n>=b.length)break;b[n++]=c;}else if(c<2048){if(n+2>b.length)break;b[n++]=192|c>>6;b[n++]=128|c&63;}else{if(c>=0xd800&&c<0xe000){const d=c<0xdc00?s.charCodeAt(i+1):0;if((d&0xfc00)===0xdc00){if(n+4>b.length)break;c=0x10000+((c&1023)<<10)+(d&1023);i++;b[n++]=240|c>>18;b[n++]=128|c>>12&63;b[n++]=128|c>>6&63;b[n++]=128|c&63;continue;}c=0xfffd;}if(n+3>b.length)break;b[n++]=224|c>>12;b[n++]=128|c>>6&63;b[n++]=128|c&63;}}return {read:i,written:n};}});
export const utf8=b=>{let out='',i=0;const n=b.length,part=[];while(i<n){let c=b[i++];if(c>=128){const k=c>=240?3:c>=224?2:c>=192?1:0;if(!k||i+k>n&&false)c=0xfffd;else{let v=c&(63>>k),ok=true;for(let j=0;j<k;j++){const d=b[i+j];if((d&192)!==128){ok=false;break;}v=v<<6|d&63;}if(ok){i+=k;c=v;}else c=0xfffd;}}if(c>0xffff){c-=0x10000;part.push(0xd800|c>>10,0xdc00|c&1023);}else part.push(c);if(part.length>8000){out+=String.fromCharCode.apply(null,part);part.length=0;}}return out+String.fromCharCode.apply(null,part);};
const bytesOf=v=>v instanceof Uint8Array?v:ArrayBuffer.isView(v)?new Uint8Array(v.buffer,v.byteOffset,v.byteLength):new Uint8Array(v);
put('TextDecoder',class TextDecoder{constructor(){this.encoding='utf-8';}decode(b){if(!b)return '';b=bytesOf(b);if(b[0]===239&&b[1]===187&&b[2]===191)b=b.subarray(3);return utf8(b);}});
const B64='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';const base=b=>{let s='',i=0;const l=[];for(;i<b.length;i+=3){const n=b[i]<<16|(b[i+1]||0)<<8|(b[i+2]||0);l.push(B64[n>>18]+B64[n>>12&63]+(i+1<b.length?B64[n>>6&63]:'=')+(i+2<b.length?B64[n&63]:'='));if(l.length>4096){s+=l.join('');l.length=0;}}return s+l.join('');};
const unbase=s=>{s=s.replace(/[\s=]/g,'').replace(/-/g,'+').replace(/_/g,'/');const b=new Uint8Array(s.length*3>>2);let n=0,v=0,k=0;for(const c of s){const i=B64.indexOf(c);if(i<0)throw new DOMException('base64','InvalidCharacterError');v=v<<6|i;k+=6;if(k>=8){k-=8;b[n++]=v>>k&255;}}return b;};
put('btoa',s=>{s=String(s);const b=new Uint8Array(s.length);for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);if(c>255)throw new DOMException('letter','InvalidCharacterError');b[i]=c;}return base(b);});
put('atob',s=>{const b=unbase(String(s));let o='';for(let i=0;i<b.length;i+=8000)o+=String.fromCharCode.apply(null,b.subarray(i,i+8000));return o;});
Canvas.prototype.toDataURL=function(type,q){type=/jpe?g|webp/.test(type||'')?type:'image/png';return `data:${type};base64,`+base(new Uint8Array(this.bytes(type,q)));};
put('structuredClone',v=>{const seen=new Map(),go=x=>{if(x===null||typeof x!=='object'){if(typeof x==='function')throw new DOMException('function','DataCloneError');return x;}if(seen.has(x))return seen.get(x);let o;if(x instanceof Date)return new Date(+x);if(x instanceof ArrayBuffer)return x.slice(0);if(ArrayBuffer.isView(x))return x.slice?x.slice():new x.constructor(x.buffer.slice(0));if(x instanceof Map){o=new Map();seen.set(x,o);for(const [a,b] of x)o.set(go(a),go(b));return o;}if(x instanceof Set){o=new Set();seen.set(x,o);for(const a of x)o.add(go(a));return o;}o=Array.isArray(x)?[]:{};seen.set(x,o);for(const k of Object.keys(x))o[k]=go(x[k]);return o;};return go(v);});
put('Blob',class Blob{constructor(l=[],o={}){this.type=(o.type||'').toLowerCase();const p=l.map(x=>x instanceof Blob?x.data:typeof x==='string'?new TextEncoder().encode(x):x instanceof ArrayBuffer||ArrayBuffer.isView(x)?bytesOf(x):new TextEncoder().encode(String(x)));if(p.length===1&&!(l[0] instanceof ArrayBuffer&&false))this.data=p[0].slice();else{this.data=new Uint8Array(p.reduce((n,b)=>n+b.length,0));let at=0;for(const b of p){this.data.set(b,at);at+=b.length;}}}
  get size(){return this.data.length;}arrayBuffer(){return Promise.resolve(this.data.slice().buffer);}bytes(){return Promise.resolve(this.data.slice());}text(){return Promise.resolve(utf8(this.data));}slice(a=0,b=this.size,type=''){return new Blob([this.data.subarray(a,b)],{type});}stream(){return streamOf(this.data);}});
put('File',class File extends Blob{constructor(l,name,o={}){super(l,o);this.name=name;this.lastModified=o.lastModified??Date.now();}});
put('FileReader',class FileReader extends EventTarget{go(b,f){this.readyState=1;b.arrayBuffer().then(a=>{this.result=f(new Uint8Array(a));this.readyState=2;this.dispatchEvent(new ProgressEvent('load'));this.dispatchEvent(new ProgressEvent('loadend'));});}readAsDataURL(b){this.go(b,a=>`data:${b.type||'application/octet-stream'};base64,`+base(a));}readAsText(b){this.go(b,utf8);}readAsArrayBuffer(b){this.go(b,a=>a.buffer);}abort(){}});
put('FormData',class FormData{constructor(form){this.l=[];if(form)for(const e of form.querySelectorAll('input,select,textarea')){const n=e.name;if(!n||e.disabled)continue;if((e.type==='checkbox'||e.type==='radio')&&!e.checked)continue;this.l.push([n,e.value]);}}get(k){return this.l.find(p=>p[0]===k)?.[1]??null;}getAll(k){return this.l.filter(p=>p[0]===k).map(p=>p[1]);}has(k){return this.l.some(p=>p[0]===k);}set(k,v){this.delete(k);this.l.push([k,String(v)]);}append(k,v){this.l.push([k,String(v)]);}delete(k){this.l=this.l.filter(p=>p[0]!==k);}entries(){return this.l[Symbol.iterator]();}keys(){return this.l.map(p=>p[0])[Symbol.iterator]();}values(){return this.l.map(p=>p[1])[Symbol.iterator]();}[Symbol.iterator](){return this.entries();}forEach(f){for(const [k,v] of this.l)f(v,k,this);}});

// ---- stopping things
put('AbortSignal',class AbortSignal extends EventTarget{constructor(){super();this.aborted=false;this.reason=undefined;}throwIfAborted(){if(this.aborted)throw this.reason;}static abort(r){const s=new AbortSignal();stop(s,r);return s;}static timeout(ms){const s=new AbortSignal();setTimeout(()=>stop(s,new DOMException('too long','TimeoutError')),ms);return s;}static any(l){const s=new AbortSignal();for(const q of l){if(q.aborted){stop(s,q.reason);break;}q.addEventListener('abort',()=>stop(s,q.reason),{once:true});}return s;}});
const stop=(s,r)=>{if(s.aborted)return;s.aborted=true;s.reason=r===undefined?new DOMException('stopped','AbortError'):r;s.dispatchEvent(new Event('abort'));};
put('AbortController',class AbortController{constructor(){this.signal=new AbortSignal();}abort(r){stop(this.signal,r);}});

// ---- the net
put('Headers',class Headers{constructor(v){this.m=new Map();if(v)for(const [k,x] of v instanceof Headers?v.m:Array.isArray(v)?v:Object.entries(v))this.append(k,x);}get(k){return this.m.get(String(k).toLowerCase())??null;}has(k){return this.m.has(String(k).toLowerCase());}set(k,v){this.m.set(String(k).toLowerCase(),String(v));}append(k,v){k=String(k).toLowerCase();const o=this.m.get(k);this.m.set(k,o===undefined?String(v):o+', '+v);}delete(k){this.m.delete(String(k).toLowerCase());}entries(){return this.m.entries();}keys(){return this.m.keys();}values(){return this.m.values();}forEach(f){for(const [k,v] of this.m)f(v,k,this);}[Symbol.iterator](){return this.m.entries();}});
const streamOf=data=>{let at=0;const read=()=>{if(at>=data.length)return Promise.resolve({done:true,value:undefined});const v=data.subarray(at,at+65536);at+=v.length;return Promise.resolve({done:false,value:v});};return {locked:false,getReader(){return {read,cancel:()=>{at=data.length;return Promise.resolve();},releaseLock(){},closed:Promise.resolve()};},cancel(){at=data.length;return Promise.resolve();},async *[Symbol.asyncIterator](){for(;;){const {done,value}=await read();if(done)return;yield value;}}};};
const bodyOf=b=>b==null?null:b instanceof Blob?b.data:typeof b==='string'?new TextEncoder().encode(b):b instanceof ArrayBuffer||ArrayBuffer.isView(b)?bytesOf(b):b instanceof URLSearchParams?new TextEncoder().encode(b.toString()):new TextEncoder().encode(String(b));
class Said{ // what a request and an answer have in common
  eat(){if(this.bodyUsed)return Promise.reject(new TypeError('body used'));this.bodyUsed=true;return Promise.resolve(this.data||new Uint8Array(0));}
  arrayBuffer(){return this.eat().then(b=>b.byteOffset||b.byteLength!==b.buffer.byteLength?b.slice().buffer:b.buffer);}bytes(){return this.eat();}text(){return this.eat().then(utf8);}json(){return this.text().then(JSON.parse);}blob(){return this.eat().then(b=>new Blob([b],{type:this.headers.get('content-type')||''}));}get body(){return this.data?streamOf(this.data):null;}
}
put('Request',class Request extends Said{constructor(v,o={}){super();const r=v instanceof Request?v:null;this.url=r?r.url:new URL(v,document.baseURI).href;this.method=(o.method||r?.method||'GET').toUpperCase();this.headers=new Headers(o.headers||r?.headers);this.data=o.body!==undefined?bodyOf(o.body):r?.data||null;this.signal=o.signal||r?.signal||null;this.cache=o.cache||r?.cache||'default';this.kind=typeof o.body==='string'?'text/plain;charset=UTF-8':o.body instanceof URLSearchParams?'application/x-www-form-urlencoded;charset=UTF-8':'';}clone(){return new Request(this);}});
put('Response',class Response extends Said{constructor(b=null,o={}){super();this.data=b&&typeof b.getReader==='function'?null:bodyOf(b);this.status=o.status??200;this.statusText=o.statusText||'';this.headers=new Headers(o.headers);this.url=o.url||'';this.redirected=false;this.type='basic';}get ok(){return this.status>=200&&this.status<300;}clone(){const r=new Response(null,{status:this.status,statusText:this.statusText,headers:this.headers,url:this.url});r.data=this.data;return r;}static json(v,o){return new Response(JSON.stringify(v),{...o,headers:{'content-type':'application/json',...o?.headers}});}static error(){return new Response(null,{status:0});}});
const waits=new Map();
const TYPES={json:'application/json',js:'text/javascript',css:'text/css',html:'text/html',svg:'image/svg+xml',png:'image/png',jpg:'image/jpeg',webp:'image/webp',mp3:'audio/mpeg',ogg:'audio/ogg',m4a:'audio/mp4',wav:'audio/wav',txt:'text/plain'};
/** The name of a file of the game when an address points at one. */
export const ownFile=u=>u.startsWith(app.site)?decodeURIComponent(u.slice(app.site.length).replace(/[?#].*$/,'')):null;
/** The same address on the server of the game, whether the page asks from its own folder or from the root. */
const served=url=>{const u=new URL(url),at=app.api&&u.origin===here.origin?u.pathname.indexOf('/api/'):-1;return at===0||at>0&&at===here.pathname.lastIndexOf('/')?app.api+u.pathname.slice(at)+u.search:url;};
put('fetch',(v,o={})=>{
  let r;try{r=new Request(v,o);}catch(x){return Promise.reject(x);}const s=r.signal;if(s?.aborted)return Promise.reject(s.reason);
  if(/^data:/.test(r.url)){const i=r.url.indexOf(','),h=r.url.slice(5,i),b=/;base64/.test(h)?unbase(r.url.slice(i+1)):new TextEncoder().encode(decodeURIComponent(r.url.slice(i+1)));return Promise.resolve(new Response(b,{headers:{'content-type':h.replace(/;base64/,'')}}));}
  if(/^blob:/.test(r.url)){const b=made.get(r.url);return b?Promise.resolve(new Response(b.data,{headers:{'content-type':b.type}})):Promise.reject(new TypeError('Failed to fetch'));}
  // the rules of the game live on their own server
  r.url=served(r.url);
  const own=r.method==='GET'?ownFile(r.url):null;
  return new Promise((ok,no)=>{
    const id=++ids;if(r.kind&&!r.headers.has('content-type'))r.headers.set('content-type',r.kind);const gone=()=>{if(waits.delete(id)){__drop(id);no(s.reason);}};
    waits.set(id,{ok(status,text,head,data){s?.removeEventListener('abort',gone);const q=new Response(null,{status,statusText:text,headers:JSON.parse(head||'{}'),url:r.url});if(own!==null&&!q.headers.has('content-type'))q.headers.set('content-type',TYPES[own.split('.').pop()]||'application/octet-stream');q.data=data?new Uint8Array(data):null;ok(q);},no(m){s?.removeEventListener('abort',gone);no(new TypeError('Failed to fetch'+(m?': '+m:'')));}});
    s?.addEventListener('abort',gone,{once:true});
    if(own!==null)__file(id,own,r.url);else __fetch(id,r.method,r.url,JSON.stringify(Object.fromEntries(r.headers)),r.data?(r.data.byteOffset||r.data.byteLength!==r.data.buffer.byteLength?r.data.slice().buffer:r.data.buffer):null,o.keepalive?1:0);
  });
});
/** An answer from the net or from a file came back. */
export function answered(id,status,text,head,data){const q=waits.get(id);if(!q)return;waits.delete(id);if(status>0)q.ok(status,text,head,data);else q.no(text);}

const lines=new Map();
put('WebSocket',class WebSocket extends EventTarget{
  constructor(u,p){super();let a=new URL(u,document.baseURI);if(a.protocol==='https:')a.protocol='wss:';else if(a.protocol==='http:')a.protocol='ws:';if(app.api&&a.pathname.startsWith('/api/')&&a.host===here.host){const s=new URL(app.api);a.protocol=s.protocol==='https:'?'wss:':'ws:';a.hostname=s.hostname;a.port=s.port;}this.url=a.href;this.readyState=0;this.bufferedAmount=0;this.binaryType='blob';this.protocol='';this.extensions='';this.id=++ids;lines.set(this.id,this);__line(this.id,this.url,[].concat(p||[]).join(','));}
  send(d){if(this.readyState===0)throw new DOMException('not open','InvalidStateError');if(this.readyState!==1)return;if(typeof d==='string')__say(this.id,d,null);else{const b=bodyOf(d);__say(this.id,null,b.byteOffset||b.byteLength!==b.buffer.byteLength?b.slice().buffer:b.buffer);}}
  close(code=1000,why=''){if(this.readyState>1)return;this.readyState=2;__hang(this.id,code,why);}
});
Object.assign(WebSocket,{CONNECTING:0,OPEN:1,CLOSING:2,CLOSED:3});Object.assign(WebSocket.prototype,{CONNECTING:0,OPEN:1,CLOSING:2,CLOSED:3});
/** Something happened on a line: 1 it is open, 2 words, 3 bytes, 4 it is closed, 5 it broke. */
export function heard(id,kind,text,data,code){const s=lines.get(id);if(!s)return;
  if(kind===1){if(s.readyState===0){s.readyState=1;s.protocol=text||'';s.dispatchEvent(new Event('open'));}}
  else if(kind===2)s.dispatchEvent(new MessageEvent('message',{data:text}));
  else if(kind===3)s.dispatchEvent(new MessageEvent('message',{data:s.binaryType==='arraybuffer'?data:new Blob([data])}));
  else if(kind===4||kind===5){if(s.readyState===3)return;s.readyState=3;lines.delete(id);if(kind===5)s.dispatchEvent(new Event('error'));s.dispatchEvent(new CloseEvent('close',{code:code||1006,reason:text||'',wasClean:kind===4}));}
}
put('MessageChannel',class MessageChannel{constructor(){const port=()=>Object.assign(new EventTarget(),{postMessage(d){const to=this.other;setTimeout(()=>to.dispatchEvent(new MessageEvent('message',{data:d})),0);},start(){},close(){}});this.port1=port();this.port2=port();this.port1.other=this.port2;this.port2.other=this.port1;}});

// ---- the phone
put('navigator',{userAgent:__told('agent'),language:'vi-VN',languages:['vi-VN','vi'],platform:'Linux armv8l',vendor:'',onLine:true,maxTouchPoints:5,hardwareConcurrency:+__told('cores')||4,deviceMemory:+__told('memory')||4,cookieEnabled:true,webdriver:false,standalone:true,
  vibrate(p){__shake([].concat(p).join(','));return true;},clipboard:{writeText:t=>{__copy(String(t));return Promise.resolve();},readText:()=>Promise.resolve('')},share:o=>{__share(o.title||'',o.text||'',o.url||'',o.files?.[0]?.data?.slice().buffer||null,o.files?.[0]?.name||'');return Promise.resolve();},canShare:o=>true,
  storage:{estimate:()=>Promise.resolve({usage:0,quota:1e9}),persist:()=>Promise.resolve(true),persisted:()=>Promise.resolve(true)},getGamepads:()=>[],sendBeacon(u,b){fetch(u,{method:'POST',body:b,keepalive:true}).catch(()=>{});return true;}});
export function online(on){if(navigator.onLine===on)return;navigator.onLine=on;w.dispatchEvent(new Event(on?'online':'offline'));}
put('open',u=>{if(u)__open(new URL(u,document.baseURI).href);return null;});hooks.link=(u,a)=>{if(a.attrs.has('download')){if(/^(blob|data):/.test(u))fetch(u).then(r=>r.arrayBuffer()).then(b=>__save(a.download||'anh.png',b));return;}__open(u);};
const sum=__sum;put('crypto',{getRandomValues(a){const b=new Uint8Array(__random(a.byteLength));new Uint8Array(a.buffer,a.byteOffset,a.byteLength).set(b);return a;},randomUUID(){const b=new Uint8Array(__random(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;const h=[...b].map(v=>v.toString(16).padStart(2,'0')).join('');return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;},subtle:{digest(how,d){const b=bytesOf(d);return Promise.resolve(sum(b.slice().buffer));}}});

// ---- who watches sizes and sight
const sizes=new Set(),sights=new Set();
put('ResizeObserver',class ResizeObserver{constructor(f){this.f=f;this.on=new Map();}observe(e){this.on.set(e,null);sizes.add(this);app.wake?.();}unobserve(e){this.on.delete(e);}disconnect(){this.on.clear();sizes.delete(this);}});
put('IntersectionObserver',class IntersectionObserver{constructor(f,o={}){this.f=f;this.root=o.root||null;this.rootMargin=o.rootMargin||'0px';this.pad=(o.rootMargin||'0px').split(/\s+/).map(parseFloat);this.steps=[].concat(o.threshold??0);this.thresholds=this.steps;this.on=new Map();}observe(e){this.on.set(e,-1);sights.add(this);app.wake?.();}unobserve(e){this.on.delete(e);}disconnect(){this.on.clear();sights.delete(this);}takeRecords(){return [];}});
/** Asks the watchers after the page was laid out. Says whether anybody was told something. */
export function watch(){
  let any=false;
  for(let n=0;n<4;n++){let told=false;
    for(const o of [...sizes]){const l=[];for(const [e,was] of o.on){const b=e.box,W=b?b.w-b.bl-b.br-b.pl-b.pr:0,H=b?b.h-b.bt-b.bb-b.pt-b.pb:0;if(was&&Math.abs(was[0]-W)<.01&&Math.abs(was[1]-H)<.01||!was&&!b)continue;o.on.set(e,[W,H]);const box=[{inlineSize:W,blockSize:H}],full=[{inlineSize:b?.w||0,blockSize:b?.h||0}],R=world.ratio;l.push({target:e,contentRect:new DOMRect(b?.pl||0,b?.pt||0,W,H),contentBoxSize:box,borderBoxSize:full,devicePixelContentBoxSize:[{inlineSize:Math.round(W*R),blockSize:Math.round(H*R)}]});}
      if(l.length){told=any=true;call(o.f.bind(o),l,o);}}
    if(!told)break;flush();}
  for(const o of [...sights]){const l=[],p=o.pad,z=o.root?o.root.getBoundingClientRect():{x:0,y:0,width:world.width,height:world.height},T=z.y-(p[0]||0),R=z.x+z.width+(p[1]??p[0]??0),B=z.y+z.height+(p[2]??p[0]??0),L=z.x-(p[3]??p[1]??p[0]??0);
    for(const [e,was] of o.on){const r=e.box?e.getBoundingClientRect():new DOMRect();const x=Math.max(L,r.x),y=Math.max(T,r.y),X=Math.min(R,r.x+r.width),Y=Math.min(B,r.y+r.height),on=!!e.box&&X>=x&&Y>=y,area=r.width*r.height,ratio=on?area?Math.max(0,X-x)*Math.max(0,Y-y)/area:1:0;let k=on?1:0;for(const s of o.steps)if(on&&ratio>=s&&s>0)k++;if(k===was)continue;o.on.set(e,k);l.push({target:e,isIntersecting:on,intersectionRatio:ratio,boundingClientRect:r,intersectionRect:on?new DOMRect(x,y,X-x,Y-y):new DOMRect(),rootBounds:new DOMRect(L,T,R-L,B-T),time:performance.now()});}
    if(l.length){any=true;call(o.f.bind(o),l,o);}}
  return any;
}
export const watching=()=>sizes.size+sights.size>0;

// ---- numbers and days in Vietnamese, for an engine that speaks no language
const group=(n,o={})=>{const lo=o.minimumFractionDigits??0,hi=Math.max(lo,o.maximumFractionDigits??Math.max(lo,3));if(!isFinite(n))return isNaN(n)?'NaN':n<0?'-∞':'∞';let [a,b='']=Math.abs(n).toFixed(hi).split('.');while(b.length>lo&&b.endsWith('0'))b=b.slice(0,-1);const zero=!/[1-9]/.test(a+b);return (n<0&&!zero?'-':'')+a.replace(/\B(?=(\d{3})+$)/g,'.')+(b?','+b:'');};
Number.prototype.toLocaleString=function(l,o){return group(+this,o);};
const two=n=>String(n).padStart(2,'0');
const day=(d,o={})=>{
  if(isNaN(d))return 'Invalid Date';let date='',time='';const D=d.getDate(),M=d.getMonth()+1,Y=d.getFullYear(),h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
  if(o.dateStyle||o.timeStyle){if(o.dateStyle)date=`${two(D)}/${two(M)}/${o.dateStyle==='short'?two(Y%100):Y}`;if(o.timeStyle)time=`${two(h)}:${two(m)}${o.timeStyle==='short'?'':':'+two(s)}`;}
  else{const p=[];if(o.day)p.push(o.day==='2-digit'?two(D):D);if(o.month)p.push(o.month==='2-digit'?two(M):M);if(o.year)p.push(o.year==='2-digit'?two(Y%100):Y);date=p.join(p.length===2&&!o.year&&o.day==='2-digit'?'-':'/');if(o.hour)time=o.hour==='2-digit'?two(h):String(h);if(o.minute)time+=(time?':':'')+two(m);if(o.second)time+=':'+two(s);}
  return time&&date?`${time} ${date}`:time||date;
};
Date.prototype.toLocaleDateString=function(l,o){return day(this,o&&(o.day||o.month||o.year||o.dateStyle)?o:{day:'numeric',month:'numeric',year:'numeric'});};
Date.prototype.toLocaleTimeString=function(l,o){return day(this,o&&(o.hour||o.minute||o.timeStyle)?o:{hour:'2-digit',minute:'2-digit',second:'2-digit'});};
Date.prototype.toLocaleString=function(l,o){return day(this,o||{hour:'2-digit',minute:'2-digit',second:'2-digit',day:'numeric',month:'numeric',year:'numeric'});};
if('e\u0301'.normalize('NFC').length!==1||'é'.normalize('NFD').length!==2)String.prototype.normalize=function(f='NFC'){const s=String(this);return /^[\0-\x7f]*$/.test(s)?s:__normal(f,s);};
put('CSS',{supports:()=>false,escape:s=>String(s).replace(/[^\w-\u0080-\uffff]/g,c=>'\\'+c)});
