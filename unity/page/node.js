// The page of the game inside the app: elements, their words, their events. Only what the game uses.
import {compile,matches} from './select.js';

// Whoever draws the page listens here for what changed.
export const hooks={change(){},kids(){},words(){},flush(){},focus(){},scroll(){},rect(){return {x:0,y:0,width:0,height:0}},gone(){},style(){return null},toplayer(){},animate(){return null},animations(){return []},reach(b){return b},stuck(){return [0,0]},image(){},hit(){return null},hold(){},value(){}};

const VOID=new Set('area base br col embed hr img input link meta source track wbr'.split(' ')),RAW=new Set(['script','style','textarea','title']);
const ENTITIES={amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0',times:'×',middot:'·',hellip:'…',ndash:'–',mdash:'—',copy:'©',rarr:'→',larr:'←',laquo:'«',raquo:'»',ldquo:'“',rdquo:'”',lsquo:'‘',rsquo:'’',bull:'•',deg:'°',shy:'\u00ad'};
export const unescape=s=>s.indexOf('&')<0?s:s.replace(/&(?:#x([\da-f]+)|#(\d+)|([a-z]+\d*));?/gi,(m,x,d,n)=>x?String.fromCodePoint(parseInt(x,16)):d?String.fromCodePoint(+d):ENTITIES[n]??m);
const escapeText=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\u00a0/g,'&nbsp;'),escapeName=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/\u00a0/g,'&nbsp;');

export class DOMException extends Error{constructor(m='',name='Error'){super(m);this.name=name;}}
export class Event{
  constructor(type,o={}){this.type=type;this.bubbles=!!o.bubbles;this.cancelable=!!o.cancelable;this.composed=!!o.composed;this.defaultPrevented=false;this.target=null;this.currentTarget=null;this.eventPhase=0;this.timeStamp=performance.now();this.isTrusted=false;this.stopped=false;this.halted=false;}
  preventDefault(){if(this.cancelable)this.defaultPrevented=true;}
  stopPropagation(){this.stopped=true;}
  stopImmediatePropagation(){this.stopped=this.halted=true;}
  composedPath(){return this.path||[];}
  get returnValue(){return !this.defaultPrevented;}
}
const kind=(Base,fields)=>class extends Base{constructor(type,o={}){super(type,o);for(const k in fields)this[k]=o[k]??fields[k];}};
export const CustomEvent=kind(Event,{detail:null}),UIEvent=kind(Event,{view:null,detail:0}),FocusEvent=kind(UIEvent,{relatedTarget:null}),
  InputEvent=kind(UIEvent,{data:null,inputType:'',isComposing:false}),KeyboardEvent=kind(UIEvent,{key:'',code:'',repeat:false,ctrlKey:false,shiftKey:false,altKey:false,metaKey:false,isComposing:false}),
  MouseEvent=kind(UIEvent,{clientX:0,clientY:0,screenX:0,screenY:0,pageX:0,pageY:0,offsetX:0,offsetY:0,movementX:0,movementY:0,button:0,buttons:0,ctrlKey:false,shiftKey:false,altKey:false,metaKey:false,relatedTarget:null}),
  PointerEvent=kind(MouseEvent,{pointerId:0,width:1,height:1,pressure:0,pointerType:'',isPrimary:false}),WheelEvent=kind(MouseEvent,{deltaX:0,deltaY:0,deltaMode:0}),
  ProgressEvent=kind(Event,{lengthComputable:false,loaded:0,total:0}),MessageEvent=kind(Event,{data:null,origin:'',ports:null}),CloseEvent=kind(Event,{code:1000,reason:'',wasClean:true}),
  AnimationEvent=kind(Event,{animationName:'',elapsedTime:0,pseudoElement:''}),TransitionEvent=kind(Event,{propertyName:'',elapsedTime:0,pseudoElement:''}),StorageEvent=kind(Event,{key:null,newValue:null,oldValue:null}),ErrorEvent=kind(Event,{message:'',error:null}),PopStateEvent=kind(Event,{state:null}),ToggleEvent=kind(Event,{oldState:'',newState:''}),SubmitEvent=kind(Event,{submitter:null});

export class EventTarget{
  addEventListener(type,fn,o){
    if(!fn)return;const all=(this.heard||=new Map()),list=all.get(type)||all.set(type,[]).get(type),capture=o===true||!!o?.capture;
    if(o?.signal?.aborted||list.some(l=>l.fn===fn&&l.capture===capture))return;
    list.push({fn,capture,once:!!o?.once});o?.signal?.addEventListener('abort',()=>this.removeEventListener(type,fn,capture),{once:true});
  }
  removeEventListener(type,fn,o){const list=this.heard?.get(type),capture=o===true||!!o?.capture,i=list?.findIndex(l=>l.fn===fn&&l.capture===capture)??-1;if(i>=0)this.heard.set(type,list.toSpliced(i,1));}
  hear(e,capture){
    e.currentTarget=this;const list=this.heard?.get(e.type);
    if(list)for(const l of list){if(l.capture!==capture)continue;if(l.once)this.removeEventListener(e.type,l.fn,l.capture);try{typeof l.fn==='function'?l.fn.call(this,e):l.fn.handleEvent(e);}catch(x){report(x);}if(e.halted)return;}
    if(!capture){const own=this['on'+e.type];if(typeof own==='function')try{if(own.call(this,e)===false)e.preventDefault();}catch(x){report(x);}}
  }
  dispatchEvent(e){
    const path=[];for(let n=this;n;n=n.parentNode||(n===document?window:null))path.push(n);
    e.target=this;e.path=path;e.stopped=false;
    for(let i=path.length-1;i>=0&&!e.stopped;i--){e.eventPhase=i?1:2;path[i].hear(e,true);}
    for(let i=0;i<path.length&&!e.stopped;i++){if(i&&!e.bubbles)break;e.eventPhase=i?3:2;path[i].hear(e,false);}
    e.currentTarget=null;e.eventPhase=0;return !e.defaultPrevented;
  }
}
export const report=x=>{console.error(x?.stack||x);};

let changes=0;export const age=()=>changes;
export class Node extends EventTarget{
  constructor(){super();this.parentNode=null;this.kids=null;this.at=0;}
  get parentElement(){return this.parentNode?.nodeType===1?this.parentNode:null;}
  get childNodes(){return this.kids||none;}
  get firstChild(){return this.kids?.[0]||null;}
  get lastChild(){return this.kids?.at(-1)||null;}
  place(){const k=this.parentNode?.kids;if(!k)return -1;if(k[this.at]!==this)for(let i=0;i<k.length;i++)k[i].at=i;return this.at;}
  get nextSibling(){return this.parentNode?.kids[this.place()+1]||null;}
  get previousSibling(){return this.parentNode?.kids[this.place()-1]||null;}
  get isConnected(){let n=this;while(n.parentNode)n=n.parentNode;return n===document;}
  get ownerDocument(){return document;}
  contains(n){for(;n;n=n.parentNode)if(n===this)return true;return false;}
  getRootNode(){let n=this;while(n.parentNode)n=n.parentNode;return n;}
  hasChildNodes(){return !!this.kids?.length;}
  put(list,at){
    const nodes=[];for(const n of list)if(n instanceof DocumentFragment){nodes.push(...n.childNodes);n.kids=null;}else nodes.push(n);
    if(!nodes.length)return;
    let spot=at==null?null:this.kids[at];
    // What is put in front of itself goes in front of the next one.
    while(spot&&nodes.includes(spot))spot=spot.nextSibling;
    for(const n of nodes){if(n.contains(this))throw new DOMException('loop','HierarchyRequestError');if(n.parentNode)n.parentNode.take(n);}
    const kids=this.kids||=[],i=spot?spot.place():kids.length;
    kids.splice(i,0,...nodes);for(let j=i;j<kids.length;j++)kids[j].at=j;
    for(const n of nodes)n.parentNode=this;
    changes++;noted(this,'childList',nodes,none);
    if(this.isConnected){hooks.kids(this,nodes,null);for(const n of nodes)joined(n);}
  }
  take(n,quiet){const live=n.isConnected;const i=n.place();this.kids.splice(i,1);n.parentNode=null;changes++;if(!quiet)noted(this,'childList',none,[n]);if(live){hooks.kids(this,null,n);left(n);}}
  appendChild(n){this.put([n]);return n;}
  insertBefore(n,spot){this.put([n],spot?spot.place():null);return n;}
  removeChild(n){if(n.parentNode!==this)throw new DOMException('not a child','NotFoundError');this.take(n);return n;}
  replaceChild(n,old){this.put([n],old.place());this.take(old);return old;}
  remove(){this.parentNode?.take(this);}
  before(...l){this.parentNode?.put(l.map(node),this.place());}
  after(...l){this.parentNode?.put(l.map(node),this.place()+1);}
  replaceWith(...l){const p=this.parentNode;if(!p)return;const next=this.nextSibling;p.take(this);p.put(l.map(node),next?next.place():null);}
  get textContent(){if(this.nodeType===3)return this.data;let s='';for(const k of this.childNodes)if(k.nodeType!==8)s+=k.textContent;return s;}
  set textContent(v){
    v=v==null?'':String(v);if(this.nodeType===3){this.data=v;return;}
    if(this.kids?.length===1&&this.kids[0].nodeType===3&&v){this.kids[0].data=v;return;}
    this.empty();if(v)this.put([new Text(v)]);
  }
  empty(){if(!this.kids?.length)return;const old=this.kids,live=this.isConnected;this.kids=null;changes++;for(const n of old)n.parentNode=null;noted(this,'childList',none,old);if(live){hooks.kids(this,null,old[0]);for(const n of old)left(n);}}
  cloneNode(deep){const c=this.copy();if(deep)for(const k of this.childNodes){const n=k.cloneNode(true);n.parentNode=c;n.at=(c.kids||=[]).push(n)-1;}return c;}
  compareDocumentPosition(o){return this===o?0:this.contains(o)?20:o.contains(this)?10:order(this,o)<0?4:2;}
}
const none=Object.freeze([]);
export const order=(a,b)=>{const path=n=>{const l=[];for(;n;n=n.parentNode)l.unshift(n);return l;},p=path(a),q=path(b);let i=0;while(p[i]&&p[i]===q[i])i++;return !p[i]?-1:!q[i]?1:p[i].place()-q[i].place();};
const node=n=>n instanceof Node?n:new Text(String(n));
const joined=n=>{if(n.nodeType!==1)return;n.enter?.();if(n.kids)for(const k of n.kids)joined(k);},left=n=>{hooks.gone(n);n.leave?.();if(n.kids)for(const k of n.kids)left(k);};

export class Text extends Node{
  constructor(s=''){super();this.text=String(s);}
  get nodeType(){return 3;}get nodeName(){return '#text';}
  get data(){return this.text;}set data(v){v=v==null?'':String(v);if(v===this.text)return;const old=this.text;this.text=v;changes++;noted(this,'characterData',none,none,null,old);if(this.parentNode&&this.isConnected)hooks.words(this,old);}
  get nodeValue(){return this.text;}set nodeValue(v){this.data=v;}
  get length(){return this.text.length;}
  copy(){return new Text(this.text);}
}
export class Comment extends Node{constructor(s=''){super();this.data=s;}get nodeType(){return 8;}get nodeName(){return '#comment';}copy(){return new Comment(this.data);}}

class Names{
  constructor(el){this.el=el;this.list=[];}
  read(v){this.list=v?[...new Set(v.split(/\s+/).filter(Boolean))]:[];}
  write(old){const v=this.list.join(' ');this.el.attrs.set('class',v);this.el.changed('class',old,v);}
  contains(c){return this.list.includes(c);}
  add(...l){const old=this.value;let n=0;for(const c of l)if(c&&!this.list.includes(c)){this.list.push(c);n++;}if(n)this.write(old);}
  remove(...l){const old=this.value,k=this.list.filter(c=>!l.includes(c));if(k.length!==this.list.length){this.list=k;this.write(old);}}
  toggle(c,on){const has=this.list.includes(c),want=on===undefined?!has:!!on;if(want!==has)want?this.add(c):this.remove(c);return want;}
  replace(a,b){if(!this.contains(a))return false;this.remove(a);this.add(b);return true;}
  get value(){return this.el.attrs.get('class')||'';}set value(v){this.el.className=v;}
  get length(){return this.list.length;}item(i){return this.list[i]??null;}forEach(f){this.list.forEach(f);}
  [Symbol.iterator](){return this.list[Symbol.iterator]();}toString(){return this.value;}
}
const dash=k=>k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),camel=k=>k.replace(/-([a-z])/g,(m,c)=>c.toUpperCase());
const property=new Map(),propertyOf=k=>{let p=property.get(k);if(!p){p=k==='cssFloat'?'float':k.startsWith('--')?k:dash(k).replace(/^(webkit|moz|ms)-/,'-$1-');property.set(k,p);}return p;};
// What one element says about its own looks.
export class Inline{
  constructor(el){this.el=el;this.map=new Map();this.mark=0;}
  read(text){this.map.clear();for(const part of splitTop(text||'',';')){const i=part.indexOf(':');if(i<0)continue;const k=part.slice(0,i).trim();let v=part.slice(i+1).trim();const strong=/!\s*important$/i.test(v);if(strong)v=v.replace(/\s*!\s*important$/i,'');if(v)this.map.set(k.startsWith('--')?k:k.toLowerCase(),strong?v+' !important':v);}this.mark++;}
  get cssText(){let s='';for(const [k,v] of this.map)s+=`${s?' ':''}${k}: ${v};`;return s;}
  set cssText(v){this.el.setAttribute('style',v);}
  said(k){this.mark++;const old=null;this.el.attrs.set('style',null);this.el.changed('style',old,null,k);}
  setProperty(k,v,strong){if(v==null||v===''){this.removeProperty(k);return;}v=String(v);if(strong)v+=' !important';if(this.map.get(k)===v)return;this.map.set(k,v);this.said(k);}
  removeProperty(k){const v=this.map.get(k);if(v===undefined)return '';this.map.delete(k);this.said(k);return v;}
  getPropertyValue(k){return (this.map.get(k)||'').replace(/ !important$/,'');}
  getPropertyPriority(k){return / !important$/.test(this.map.get(k)||'')?'important':'';}
  get length(){return this.map.size;}
}
const inlineProxy={
  get(t,k){if(typeof k==='symbol'||k in t)return typeof t[k]==='function'?t[k].bind(t):t[k];return t.getPropertyValue(propertyOf(k));},
  set(t,k,v){if(k==='cssText'){t.cssText=v;return true;}if(k in t){t[k]=v;return true;}t.setProperty(propertyOf(k),v);return true;},
};
export function splitTop(s,by){const out=[];let depth=0,from=0,quote='';for(let i=0;i<s.length;i++){const c=s[i];if(quote){if(c==='\\')i++;else if(c===quote)quote='';}else if(c==='"'||c==="'")quote=c;else if(c==='('||c==='['||c==='{')depth++;else if(c===')'||c===']'||c==='}')depth--;else if(c===by&&!depth){out.push(s.slice(from,i));from=i+1;}}out.push(s.slice(from));return out;}
const dataProxy={
  get:(el,k)=>typeof k==='symbol'?undefined:el.attrs.get('data-'+dash(k)),
  set(el,k,v){el.setAttribute('data-'+dash(k),v);return true;},
  has:(el,k)=>el.attrs.has('data-'+dash(k)),
  deleteProperty(el,k){el.removeAttribute('data-'+dash(k));return true;},
  ownKeys:el=>[...el.attrs.keys()].filter(k=>k.startsWith('data-')).map(k=>camel(k.slice(5))),
  getOwnPropertyDescriptor:(el,k)=>el.attrs.has('data-'+dash(k))?{value:el.attrs.get('data-'+dash(k)),enumerable:true,configurable:true,writable:true}:undefined,
};

export class DOMRect{constructor(x=0,y=0,w=0,h=0){this.x=x;this.y=y;this.width=w;this.height=h;}get left(){return Math.min(this.x,this.x+this.width);}get right(){return Math.max(this.x,this.x+this.width);}get top(){return Math.min(this.y,this.y+this.height);}get bottom(){return Math.max(this.y,this.y+this.height);}toJSON(){return {x:this.x,y:this.y,width:this.width,height:this.height,top:this.top,right:this.right,bottom:this.bottom,left:this.left};}}

export class Element extends Node{
  constructor(tag,space){super();this.localName=tag;this.space=space||'';this.attrs=new Map();this.state=0;}
  get nodeType(){return 1;}get tagName(){return this.space?this.localName:this.localName.toUpperCase();}get nodeName(){return this.tagName;}
  get namespaceURI(){return this.space?'http://www.w3.org/2000/svg':'http://www.w3.org/1999/xhtml';}
  copy(){const e=make(this.localName,this.space);for(const [k,v] of this.attrs)e.setAttribute(k,v??this.getAttribute(k));return e;}
  get attributes(){return [...this.attrs.keys()].map(name=>({name,value:this.getAttribute(name)}));}
  getAttribute(k){const v=this.attrs.get(k);return v===undefined?null:v===null&&k==='style'?this.style.cssText:v;}
  hasAttribute(k){return this.attrs.has(k);}
  getAttributeNames(){return [...this.attrs.keys()];}
  setAttribute(k,v){
    v=String(v);if(!this.space)k=k.toLowerCase();const old=this.attrs.get(k);if(old===v)return;
    this.attrs.set(k,v);if(k==='class')this.classList.read(v);else if(k[0]==='o'&&k[1]==='n'&&!this.space)this[k]=new Function('event',v);else if(k==='style')this.inline.read(v);
    this.changed(k,old??null,v);
  }
  setAttributeNS(s,k,v){this.setAttribute(k,v);}
  removeAttribute(k){if(!this.attrs.has(k))return;const old=this.attrs.get(k);this.attrs.delete(k);if(k==='class')this.classList.read('');else if(k==='style')this.inline.read('');this.changed(k,old,null);}
  toggleAttribute(k,on){const want=on===undefined?!this.hasAttribute(k):!!on;if(want){if(!this.hasAttribute(k))this.setAttribute(k,'');}else this.removeAttribute(k);return want;}
  changed(k,old,v,part){changes++;this.attr?.(k,v,old);if(watchers)noted(this,'attributes',none,none,k,old);hooks.change(this,k,old,v,part);}
  mark(bit,on){const s=on?this.state|bit:this.state&~bit;if(s===this.state)return;this.state=s;changes++;hooks.change(this,':'+STATE_NAMES[bit],null,null);}
  get id(){return this.attrs.get('id')||'';}set id(v){this.setAttribute('id',v);}
  get className(){return this.attrs.get('class')||'';}set className(v){this.setAttribute('class',v);}
  get classList(){return this.names||=new Names(this);}
  set classList(v){this.className=v;}
  get inline(){return this.inlined||=new Inline(this);}
  get style(){return this.styled||=new Proxy(this.inline,inlineProxy);}
  set style(v){this.setAttribute('style',v);}
  get dataset(){return this.data_||=new Proxy(this,dataProxy);}
  get children(){return (this.kids||none).filter(k=>k.nodeType===1);}
  get childElementCount(){return this.children.length;}
  get firstElementChild(){for(const k of this.childNodes)if(k.nodeType===1)return k;return null;}
  get lastElementChild(){const l=this.childNodes;for(let i=l.length;i--;)if(l[i].nodeType===1)return l[i];return null;}
  get nextElementSibling(){const k=this.parentNode?.kids;if(!k)return null;for(let i=this.place()+1;i<k.length;i++)if(k[i].nodeType===1)return k[i];return null;}
  get previousElementSibling(){const k=this.parentNode?.kids;if(!k)return null;for(let i=this.place()-1;i>=0;i--)if(k[i].nodeType===1)return k[i];return null;}
  append(...l){this.put(l.map(node));}
  prepend(...l){this.put(l.map(node),this.kids?.length?0:null);}
  replaceChildren(...l){this.empty();this.put(l.map(node));}
  get innerHTML(){return this.childNodes.map(k=>html(k,RAW.has(this.localName))).join('');}
  set innerHTML(v){v=String(v);this.empty();if(!v)return;const nodes=parse(v,this);if(nodes.length)this.put(nodes);}
  get outerHTML(){return html(this);}
  set outerHTML(v){this.replaceWith(...parse(String(v),this.parentNode));}
  insertAdjacentHTML(where,v){this.insertAt(where,parse(String(v),/^(before|after)(begin|end)$/i.test(where)&&/begin$/i.test(where)&&/^before/i.test(where)?this.parentNode:this));}
  insertAdjacentElement(where,n){this.insertAt(where,[n]);return n;}
  insertAdjacentText(where,s){this.insertAt(where,[new Text(s)]);}
  insertAt(where,list){where=where.toLowerCase();if(where==='beforebegin')this.before(...list);else if(where==='afterend')this.after(...list);else if(where==='afterbegin')this.prepend(...list);else this.append(...list);}
  matches(s){return matches(this,compile(s),this);}
  closest(s){const c=compile(s);for(let n=this;n&&n.nodeType===1;n=n.parentNode)if(matches(n,c,this))return n;return null;}
  getElementsByTagName(t){return this.querySelectorAll(t);}
  getElementsByClassName(t){return this.querySelectorAll(t.trim().split(/\s+/).map(c=>'.'+c).join(''));}
  getBoundingClientRect(){const r=hooks.rect(this);return new DOMRect(r.x,r.y,r.width,r.height);}
  getClientRects(){const r=this.getBoundingClientRect();return r.width||r.height?[r]:[];}
  measured(k){hooks.flush();return this.box?.[k]??0;}
  get offsetWidth(){return Math.round(hooks.style(this,true)?this.measured('w'):0);}get offsetHeight(){hooks.flush();return Math.round(this.measured('h'));}
  get clientWidth(){if(this===document.documentElement)return innerWidth;hooks.flush();const b=this.box;return b?Math.round(b.w-b.bl-b.br):0;}
  get clientHeight(){if(this===document.documentElement)return innerHeight;hooks.flush();const b=this.box;return b?Math.round(b.h-b.bt-b.bb):0;}
  get clientLeft(){hooks.flush();return this.box?.bl||0;}get clientTop(){hooks.flush();return this.box?.bt||0;}
  get scrollWidth(){hooks.flush();const b=this.box;return b?Math.round(Math.max(hooks.reach(b).sw||0,b.w-b.bl-b.br)):0;}
  get scrollHeight(){hooks.flush();const b=this.box;return b?Math.round(Math.max(hooks.reach(b).sh||0,b.h-b.bt-b.bb)):0;}
  get offsetParent(){hooks.flush();for(let n=this.parentNode;n&&n.nodeType===1;n=n.parentNode)if(n===document.body||hooks.style(n)?.position!=='static')return this.box?n:null;return null;}
  get offsetTop(){const p=this.offsetParent;return Math.round(this.getBoundingClientRect().y-(p?p.getBoundingClientRect().y+(p.box?.bt||0)-(p.scrollTop||0):0));}
  get offsetLeft(){const p=this.offsetParent;return Math.round(this.getBoundingClientRect().x-(p?p.getBoundingClientRect().x+(p.box?.bl||0)-(p.scrollLeft||0):0));}
  get scrollTop(){return this.sy||0;}set scrollTop(v){hooks.scroll(this,null,+v);}
  get scrollLeft(){return this.sx||0;}set scrollLeft(v){hooks.scroll(this,+v,null);}
  scrollTo(a,b){const o=typeof a==='object'&&a?a:{left:a,top:b};hooks.scroll(this,o.left??null,o.top??null,o.behavior);}
  scroll(a,b){this.scrollTo(a,b);}
  scrollBy(a,b){const o=typeof a==='object'&&a?a:{left:a,top:b};hooks.scroll(this,(this.sx||0)+(o.left||0),(this.sy||0)+(o.top||0),o.behavior);}
  scrollIntoView(o){hooks.scroll(this,null,null,o,true);}
  setPointerCapture(id){hooks.hold(this,id,true);}releasePointerCapture(id){hooks.hold(this,id,false);}hasPointerCapture(id){return hooks.hold(this,id);}
  get hidden(){return this.attrs.has('hidden');}set hidden(v){this.toggleAttribute('hidden',!!v);}
  get inert(){return this.attrs.has('inert');}set inert(v){this.toggleAttribute('inert',!!v);}
  get title(){return this.attrs.get('title')||'';}set title(v){this.setAttribute('title',v);}
  get tabIndex(){return +(this.attrs.get('tabindex')??(/^(button|input|select|textarea|a|summary)$/.test(this.localName)?0:-1));}set tabIndex(v){this.setAttribute('tabindex',v);}
  get lang(){return this.attrs.get('lang')||'';}set lang(v){this.setAttribute('lang',v);}
  get role(){return this.attrs.get('role');}set role(v){this.setAttribute('role',v);}
  get draggable(){return this.attrs.get('draggable')==='true';}set draggable(v){this.setAttribute('draggable',v);}
  get innerText(){return this.textContent;}set innerText(v){this.textContent=v;}
  focus(o){hooks.focus(this,true,o);}blur(){hooks.focus(this,false);}
  click(){if(this.disabled)return;this.dispatchEvent(new PointerEvent('click',{bubbles:true,cancelable:true,composed:true,detail:0}))&&this.act?.();}
  dispatchEvent(e){if(e.type!=='click'||e.isTrusted||e.detail===0)return super.dispatchEvent(e);return super.dispatchEvent(e);}
  animate(frames,o){return hooks.animate(this,frames,o);}
  getAnimations(o){return hooks.animations(this,o);}
  checkVisibility(o){hooks.flush();const s=hooks.style(this);if(!this.isConnected||!this.box||!s)return false;if(o?.visibilityProperty||o?.checkVisibilityCSS)if(s.visibility!=='visible')return false;if(o?.opacityProperty||o?.checkOpacity)for(let n=this;n?.nodeType===1;n=n.parentNode)if(hooks.style(n)?.opacity===0)return false;return true;}
  get popover(){return this.attrs.has('popover')?this.attrs.get('popover')||'auto':null;}set popover(v){v===null?this.removeAttribute('popover'):this.setAttribute('popover',v);}
  showPopover(){if(!this.attrs.has('popover')||!this.isConnected||this.state&128)return;this.mark(128,true);hooks.toplayer(this,true);}
  hidePopover(){if(!(this.state&128))return;this.mark(128,false);hooks.toplayer(this,false);}
  togglePopover(on){(on??!(this.state&128))?this.showPopover():this.hidePopover();return !!(this.state&128);}
  requestFullscreen(){return Promise.resolve();}
  requestPointerLock(){}
  computedStyleMap(){return {get:k=>hooks.style(this)?.[k]};}
}
for(const k of ['role','label','hidden','pressed','expanded','selected','current','live','checked','disabled','valuenow','busy','controls','haspopup','modal']){const name='aria'+k[0].toUpperCase()+k.slice(1);Object.defineProperty(Element.prototype,name,{get(){return this.getAttribute('aria-'+k);},set(v){v==null?this.removeAttribute('aria-'+k):this.setAttribute('aria-'+k,v);},configurable:true});}
export const STATES={hover:1,active:2,focus:4,'focus-visible':8,checked:16,modal:32,open:64,'popover-open':128};const STATE_NAMES=Object.fromEntries(Object.entries(STATES).map(([k,v])=>[v,k]));

const walk=(root,f)=>{const kids=root.kids;if(!kids)return false;for(const k of kids)if(k.nodeType===1&&(f(k)||walk(k,f)))return true;return false;};
const queries={
  querySelector(s){const c=compile(s);let found=null;walk(this,n=>matches(n,c,this)&&(found=n));return found;},
  querySelectorAll(s){const c=compile(s),out=[];walk(this,n=>{if(matches(n,c,this))out.push(n);});out.item=i=>out[i]??null;return out;},
};
Object.assign(Element.prototype,queries);
export class DocumentFragment extends Node{get nodeType(){return 11;}get nodeName(){return '#document-fragment';}copy(){return new DocumentFragment();}append(...l){this.put(l.map(node));}prepend(...l){this.put(l.map(node),this.kids?.length?0:null);}replaceChildren(...l){this.empty();this.put(l.map(node));}}
Object.assign(DocumentFragment.prototype,queries);for(const k of ['children','firstElementChild','lastElementChild','childElementCount'])Object.defineProperty(DocumentFragment.prototype,k,Object.getOwnPropertyDescriptor(Element.prototype,k));

// Boxes to press and to write in.
const said=(C,k,name=k.toLowerCase(),bool)=>Object.defineProperty(C.prototype,k,bool?{get(){return this.attrs.has(name);},set(v){this.toggleAttribute(name,!!v);},configurable:true}:{get(){return this.attrs.get(name)||'';},set(v){this.setAttribute(name,v);},configurable:true});
class Control extends Element{get form(){return this.closest('form');}checkValidity(){return !(this.required&&!this.value);}reportValidity(){return this.checkValidity();}setCustomValidity(){}get labels(){return [];}get validity(){return {valid:this.checkValidity()};}}
said(Control,'disabled','disabled',true);said(Control,'name');said(Control,'required','required',true);said(Control,'readOnly','readonly',true);said(Control,'placeholder');said(Control,'autofocus','autofocus',true);
class Button extends Control{get type(){return this.attrs.get('type')||'submit';}set type(v){this.setAttribute('type',v);}get value(){return this.attrs.get('value')||'';}set value(v){this.setAttribute('value',v);}act(){if(this.type==='submit'){const f=this.form;if(f)f.requestSubmit(this);}else if(this.type==='reset')this.form?.reset();}}
class Input extends Control{
  constructor(t,s){super(t,s);this.words=null;this.selectionStart=this.selectionEnd=0;}
  get type(){return (this.attrs.get('type')||'text').toLowerCase();}set type(v){this.setAttribute('type',v);}
  get value(){if(this.type==='checkbox'||this.type==='radio')return this.attrs.get('value')??'on';let v=this.words??this.attrs.get('value')??'';if(this.type==='range'){const lo=+(this.min||0),hi=+(this.max||100),st=this.step==='any'?0:+(this.step||1);let n=v===''||isNaN(+v)?(lo+hi)/2:+v;n=Math.min(hi,Math.max(lo,n));if(st)n=Math.min(hi,lo+Math.round((n-lo)/st)*st);v=String(+n.toFixed(6));}return v;}
  set value(v){v=v==null?'':String(v);if(this.type==='checkbox'||this.type==='radio'){this.setAttribute('value',v);return;}if(this.words===v)return;this.words=v;this.selectionStart=this.selectionEnd=v.length;changes++;hooks.value(this);}
  get valueAsNumber(){return +this.value;}set valueAsNumber(v){this.value=v;}
  get defaultValue(){return this.attrs.get('value')||'';}
  get checked(){return this.ticked??this.attrs.has('checked');}set checked(v){this.ticked=!!v;if(v&&this.type==='radio'&&this.name)for(const o of (this.form||document).querySelectorAll('input[type=radio]'))if(o!==this&&o.name===this.name)o.checked=false;this.mark(STATES.checked,!!v);}
  get maxLength(){return +(this.attrs.get('maxlength')??-1);}set maxLength(v){this.setAttribute('maxlength',v);}
  attr(k){if(k==='checked'&&this.ticked===undefined)this.mark(STATES.checked,this.attrs.has('checked'));}
  select(){this.selectionStart=0;this.selectionEnd=this.value.length;hooks.value(this);}setSelectionRange(a,b){this.selectionStart=a;this.selectionEnd=b;hooks.value(this);}
  setRangeText(s,a=this.selectionStart,b=this.selectionEnd){const v=this.value;this.value=v.slice(0,a)+s+v.slice(b);this.selectionStart=this.selectionEnd=a+s.length;}
  act(){if(this.type==='checkbox'||this.type==='radio'){if(this.type==='radio'&&this.checked)return;this.checked=this.type==='radio'||!this.checked;this.dispatchEvent(new Event('input',{bubbles:true}));this.dispatchEvent(new Event('change',{bubbles:true}));}else if(this.type==='submit')this.form?.requestSubmit(this);}
  get files(){return [];}
}
for(const k of ['min','max','step','pattern','autocomplete','accept'])said(Input,k);said(Input,'multiple','multiple',true);
class TextArea extends Input{get type(){return 'textarea';}get value(){return this.words??this.textContent;}set value(v){super.value=v;}}said(TextArea,'rows');
class Select extends Control{get options(){return this.querySelectorAll('option');}get selectedIndex(){const o=this.options,i=this.chosen??o.findIndex(x=>x.attrs.has('selected'));return i<0&&o.length?0:i;}set selectedIndex(v){this.chosen=v;hooks.value(this);}get value(){return this.options[this.selectedIndex]?.value??'';}set value(v){this.chosen=this.options.findIndex(o=>o.value===String(v));hooks.value(this);}get selectedOptions(){const o=this.options[this.selectedIndex];return o?[o]:[];}get type(){return 'select-one';}}
class Option extends Element{get value(){return this.attrs.get('value')??this.textContent.trim();}set value(v){this.setAttribute('value',v);}get text(){return this.textContent;}get selected(){const s=this.closest('select');return s?.options[s.selectedIndex]===this;}set selected(v){const s=this.closest('select');if(s&&v)s.selectedIndex=s.options.indexOf(this);}}
said(Option,'disabled','disabled',true);
class Form extends Element{
  get elements(){const l=this.querySelectorAll('input,select,textarea,button,output');return new Proxy(l,{get:(t,k)=>k in t?t[k]:typeof k==='string'?t.find(e=>e.name===k||e.id===k):undefined});}
  requestSubmit(by){for(const e of this.querySelectorAll('input,select,textarea'))if(e.required&&!e.value){e.focus();return;}const e=new SubmitEvent('submit',{bubbles:true,cancelable:true,submitter:by||null});if(this.dispatchEvent(e)&&this.attrs.get('method')==='dialog')this.closest('dialog')?.close(by?.value);}
  submit(){}reset(){for(const e of this.querySelectorAll('input,textarea')){e.words=null;if(e.ticked!==undefined)e.checked=e.attrs.has('checked');hooks.value(e);}}
}
class Label extends Element{get control(){const f=this.attrs.get('for');return f?document.getElementById(f):this.querySelector('input,select,textarea,button');}act(e){const c=this.control;if(c&&!c.disabled&&!(e&&c.contains(e.target))){if(/^(checkbox|radio)$/.test(c.type))c.click();else c.focus();}}}
said(Label,'htmlFor','for');
class Progress extends Element{get value(){return +(this.attrs.get('value')||0);}set value(v){this.setAttribute('value',v);}get max(){return +(this.attrs.get('max')||1);}set max(v){this.setAttribute('max',v);}get position(){return this.attrs.has('value')?Math.min(1,this.value/this.max):-1;}}
class Output extends Control{get value(){return this.textContent;}set value(v){this.textContent=v;}}
class Details extends Element{get open(){return this.attrs.has('open');}set open(v){this.toggleAttribute('open',!!v);}attr(k){if(k==='open'){const on=this.open;queueMicrotask(()=>this.dispatchEvent(new ToggleEvent('toggle',{oldState:on?'closed':'open',newState:on?'open':'closed'})));}}}
class Summary extends Element{act(){const d=this.parentNode;if(d instanceof Details&&d.children.find(k=>k.localName==='summary')===this)d.open=!d.open;}}
class Dialog extends Element{
  constructor(t,s){super(t,s);this.returnValue='';}
  get open(){return this.attrs.has('open');}set open(v){this.toggleAttribute('open',!!v);}
  show(){this.open=true;this.pick();}
  showModal(){if(this.open)throw new DOMException('already open','InvalidStateError');this.mark(STATES.modal,true);this.open=true;hooks.toplayer(this,true);this.pick();}
  pick(){this.before_=document.activeElement;const f=this.querySelector('[autofocus]')||this.querySelectorAll('button,input,select,textarea,a[href],[tabindex]').find(e=>!e.disabled&&e.tabIndex>=0&&!e.closest('[inert],[hidden]'));(f||this).focus({preventScroll:true,quiet:true});}
  close(v){if(!this.open)return;this.open=false;if(v!==undefined)this.returnValue=String(v);const modal=this.state&STATES.modal;this.mark(STATES.modal,false);if(modal)hooks.toplayer(this,false);if(this.before_?.isConnected&&this.contains(document.activeElement))this.before_.focus({preventScroll:true,quiet:true});setTimeout(()=>this.dispatchEvent(new Event('close')),0);}
  leave(){if(this.state&STATES.modal){this.mark(STATES.modal,false);hooks.toplayer(this,false);}}
}
class Anchor extends Element{get href(){const h=this.attrs.get('href');return h==null?'':new URL(h,document.baseURI).href;}set href(v){this.setAttribute('href',v);}act(){const h=this.attrs.get('href');if(h&&!h.startsWith('#'))hooks.link?.(this.href,this);}}said(Anchor,'target');said(Anchor,'download');said(Anchor,'rel');
export class Picture extends Element{
  constructor(t,s){super(t||'img',s);this.picture=null;this.naturalWidth=this.naturalHeight=0;}
  get src(){const v=this.attrs.get('src');return v==null?'':new URL(v,document.baseURI).href;}set src(v){this.setAttribute('src',v);}
  get currentSrc(){return this.src;}
  attr(k){if(k==='src'){this.picture=null;this.failed=false;this.naturalWidth=this.naturalHeight=0;hooks.image(this);}}
  get complete(){return !this.attrs.get('src')||!!this.picture||!!this.failed;}
  get width(){if(this.isConnected){const w=this.offsetWidth;if(w)return w;}return +(this.attrs.get('width')||this.naturalWidth);}set width(v){this.setAttribute('width',v);}
  get height(){if(this.isConnected){const h=this.offsetHeight;if(h)return h;}return +(this.attrs.get('height')||this.naturalHeight);}set height(v){this.setAttribute('height',v);}
  decode(){return this.picture?Promise.resolve():this.failed?Promise.reject(new DOMException('decode','EncodingError')):new Promise((ok,no)=>{this.addEventListener('load',()=>ok(),{once:true});this.addEventListener('error',()=>no(new DOMException('decode','EncodingError')),{once:true});});}
}
said(Picture,'alt');said(Picture,'loading');said(Picture,'decoding');said(Picture,'crossOrigin','crossorigin');said(Picture,'fetchPriority','fetchpriority');said(Picture,'srcset');said(Picture,'sizes');
class Media extends Element{constructor(t,s){super(t,s);this.paused=true;this.currentTime=0;this.duration=NaN;this.volume=1;this.muted=false;this.readyState=0;}play(){return Promise.reject(new DOMException('no video here','NotSupportedError'));}pause(){}load(){}canPlayType(){return '';}}said(Media,'src');said(Media,'poster');
class StyleSheet extends Element{enter(){hooks.sheet?.(this);}attr(){hooks.sheet?.(this);}get sheet(){return {};}}said(StyleSheet,'rel');said(StyleSheet,'href');said(StyleSheet,'as');said(StyleSheet,'media');
class Meta extends Element{}said(Meta,'content');said(Meta,'name');
class Shape extends Element{get ownerSVGElement(){let r=null;for(let n=this.parentNode;n&&n.nodeType===1;n=n.parentNode)if(n.localName==='svg')r=n;return r;}get viewBox(){const v=(this.attrs.get('viewBox')||'0 0 0 0').split(/[\s,]+/).map(Number);return {baseVal:{x:v[0],y:v[1],width:v[2],height:v[3]}};}getTotalLength(){return hooks.length?.(this)||0;}}

// What is written in a template waits in its content until it is taken out.
class Template extends Element{content=new DocumentFragment();get innerHTML(){return this.content.childNodes.map(k=>html(k,false)).join('');}set innerHTML(v){while(this.content.firstChild)this.content.firstChild.remove();const l=parse(String(v),this);if(l.length)this.content.append(...l);}}

const classes={template:Template,button:Button,input:Input,textarea:TextArea,select:Select,option:Option,form:Form,label:Label,progress:Progress,output:Output,details:Details,summary:Summary,dialog:Dialog,a:Anchor,img:Picture,video:Media,audio:Media,link:StyleSheet,style:StyleSheet,meta:Meta};
export const register=(tag,C)=>{classes[tag]=C;};
export function make(tag,space){if(!space&&tag==='svg')space='svg';if(space)return new Shape(tag,space);tag=tag.toLowerCase();const C=classes[tag]||Element;return new C(tag);}
export const HTML={HTMLElement:Element,HTMLTemplateElement:Template,HTMLButtonElement:Button,HTMLInputElement:Input,HTMLTextAreaElement:TextArea,HTMLSelectElement:Select,HTMLFormElement:Form,HTMLLabelElement:Label,HTMLDialogElement:Dialog,HTMLDetailsElement:Details,HTMLAnchorElement:Anchor,HTMLImageElement:Picture,HTMLVideoElement:Media,HTMLMediaElement:Media,SVGElement:Shape};

// HTML from the game's own texts: well formed, with the few shortcuts people write.
const ATTR=/([^\s=>"'/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g,CLOSES={li:['li'],p:['p'],option:['option'],tr:['tr','td','th'],td:['td','th'],th:['td','th'],dt:['dt','dd'],dd:['dt','dd'],tbody:['thead','tr','td','th']},ENDS_P=new Set('div p ul ol section article header footer h1 h2 h3 h4 table form dl figure main nav aside blockquote details hr pre'.split(' ')),HOLDS={li:'ul,ol',tr:'table',td:'tr',th:'tr',dt:'dl',dd:'dl',option:'select',tbody:'table'};
export function parse(text,context){
  const root=new DocumentFragment();let top=root,space=context?.space&&context.localName!=='foreignObject'?'svg':'',i=0;const n=text.length,stack=[];
  const add=k=>{k.parentNode=top;k.at=(top.kids||=[]).push(k)-1;},push=e=>{add(e);stack.push(top,space);top=e;},pop=()=>{space=stack.pop();top=stack.pop();};
  while(i<n){
    let j=text.indexOf('<',i);if(j<0)j=n;
    if(j>i){add(new Text(unescape(text.slice(i,j))));i=j;if(i>=n)break;}
    if(text.startsWith('<!--',i)){const e=text.indexOf('-->',i+4);i=e<0?n:e+3;continue;}
    if(text[i+1]==='!'){i=text.indexOf('>',i)+1||n;continue;}
    if(text[i+1]==='/'){const e=text.indexOf('>',i),name=text.slice(i+2,e).trim(),low=name.toLowerCase();i=e+1;let t=top,d=0;while(t!==root&&t.localName.toLowerCase()!==low){t=t.parentNode;d++;}if(t!==root)for(;d>=0;d--)pop();continue;}
    if(!/[a-z]/i.test(text[i+1]||'')){add(new Text('<'));i++;continue;}
    let e=i+1,q='';for(;e<n;e++){const c=text[e];if(q){if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='>')break;}
    let body=text.slice(i+1,e);i=e+1;const shut=body.endsWith('/');if(shut)body=body.slice(0,-1);
    const m=/^[^\s/>]+/.exec(body)[0],inSvg=space==='svg'||m.toLowerCase()==='svg',tag=inSvg?m:m.toLowerCase();
    if(!inSvg){const c=CLOSES[tag];if(c)while(top!==root&&c.includes(top.localName))pop();if(ENDS_P.has(tag)&&top!==root&&top.localName==='p')pop();}
    const el=make(tag,inSvg?'svg':'');ATTR.lastIndex=m.length;let a;
    while((a=ATTR.exec(body)))el.setAttribute(a[1],unescape(a[2]??a[3]??a[4]??''));
    if(shut&&inSvg||!inSvg&&VOID.has(tag)){add(el);continue;}
    if(!inSvg&&RAW.has(tag)){const low=text.toLowerCase().indexOf('</'+tag,i),stop=low<0?n:low;add(el);const s=text.slice(i,stop);if(s){const t=new Text(tag==='textarea'||tag==='title'?unescape(s):s);t.parentNode=el;el.kids=[t];}i=low<0?n:text.indexOf('>',stop)+1;continue;}
    push(el);if(inSvg)space=tag==='foreignObject'?'':'svg';
  }
  const out=root.kids||[];for(const k of out)k.parentNode=null;return out;
}
const html=(n,raw)=>{if(n.nodeType===3)return raw?n.text:escapeText(n.text);if(n.nodeType===8)return `<!--${n.data}-->`;let s='<'+n.localName;for(const k of n.attrs.keys())s+=` ${k}="${escapeName(n.getAttribute(k))}"`;s+='>';return !n.space&&VOID.has(n.localName)?s:s+(n.kids||none).map(k=>html(k,RAW.has(n.localName))).join('')+`</${n.localName}>`;};

export class Document extends Node{
  get nodeType(){return 9;}get nodeName(){return '#document';}
  get documentElement(){return this.childNodes.find(k=>k.nodeType===1)||null;}
  get body(){return this.documentElement?.children.find(k=>k.localName==='body')||null;}get head(){return this.documentElement?.children.find(k=>k.localName==='head')||null;}
  createElement(t){return make(t);}createElementNS(s,t){return make(t,/svg/.test(s)?'svg':'');}createTextNode(s){return new Text(s);}createComment(s){return new Comment(s);}createDocumentFragment(){return new DocumentFragment();}
  getElementById(id){let f=null;walk(this,n=>n.attrs.get('id')===id&&(f=n));return f;}
  getElementsByTagName(t){return this.querySelectorAll(t);}getElementsByClassName(t){return this.querySelectorAll(t.trim().split(/\s+/).map(c=>'.'+c).join(''));}
  get activeElement(){return this.focused?.isConnected?this.focused:this.body;}
  get baseURI(){return globalThis.location?.href||'https://app/';}get URL(){return this.baseURI;}
  get title(){return this.querySelector('title')?.textContent||'';}set title(v){const t=this.querySelector('title');if(t)t.textContent=v;}
  elementFromPoint(x,y){hooks.flush();return hooks.hit(x,y);}elementsFromPoint(x,y){const l=[];for(let n=this.elementFromPoint(x,y);n?.nodeType===1;n=n.parentNode)l.push(n);return l;}
  hasFocus(){return true;}exitPointerLock(){}exitFullscreen(){return Promise.resolve();}execCommand(){return false;}getSelection(){return {removeAllRanges(){},toString:()=>'',rangeCount:0};}
  getAnimations(){return hooks.animations(null);}importNode(n,d){return n.cloneNode(d);}
  createRange(){return {setStart(){},setEnd(){},selectNodeContents(n){this.node=n;},getBoundingClientRect(){return (this.node?.parentElement||this.node)?.getBoundingClientRect()||new DOMRect();}};}
  copy(){return new Document();}
}
Object.assign(Document.prototype,queries);
export const document=new Document();

// Watching for changes.
let watchers=0;const watching=new Set();
function noted(target,type,addedNodes,removedNodes,attributeName=null,oldValue=null){
  if(!watchers)return;
  for(const w of watching)for(const [n,o] of w.on){
    if(n!==target&&!(o.subtree&&n.contains(target)))continue;
    if(type==='childList'?!o.childList:type==='characterData'?!o.characterData:!(o.attributes??(o.attributeFilter||o.attributeOldValue))||o.attributeFilter&&!o.attributeFilter.includes(attributeName))continue;
    w.records.push({type,target,addedNodes,removedNodes,attributeName,oldValue});if(!w.due){w.due=true;queueMicrotask(()=>{w.due=false;const r=w.records;w.records=[];if(r.length&&w.on.size)try{w.fn(r,w);}catch(x){report(x);}});}break;
  }
}
export class MutationObserver{
  constructor(fn){this.fn=fn;this.on=new Map();this.records=[];}
  observe(n,o){this.on.set(n,o);if(!watching.has(this)){watching.add(this);watchers++;}}
  disconnect(){this.on.clear();this.records=[];if(watching.delete(this))watchers--;}
  takeRecords(){const r=this.records;this.records=[];return r;}
}
