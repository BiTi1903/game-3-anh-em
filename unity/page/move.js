// Motions: changes that take their time, @keyframes, and element.animate(). Every frame gives a moving element a look
// laid over its own. Only a new place or a new strength of an element costs almost nothing: its sheet is put elsewhere.
import {hooks,Event,EventTarget,DOMException} from './node.js';
import {frames as sheets,valuesOf,fieldsOf,props,world} from './style.js';
import {looksOf,events,compare,svg} from './page.js';
import {ease,len} from './values.js';

export const clock={now:0};
/** When everything that has just stood still may go back into the sheet around it. */
export const calm={at:0};
const LIGHT=new Set(['transform','translate','rotate','scale','opacity']);
const COLOURS=new Set(['bg','btc','brc','bbc','blc','outlineColor','color','fill','stroke','strokeColor','fillText','accent','stopColor','underlineColor']);
const WHOLE=new Set(['display','position','float','fontFamily','content','ox','oy','z','clear','boxSizing','whiteSpace','textAlign','aName','tProp']);
const FIELDS=Object.values(props).filter(t=>t[4]).map(t=>t[0]);

// ---- between two values
const mixColour=(a,b,t)=>{const p=a>>>24,q=b>>>24,o=p+(q-p)*t;if(o<=0)return 0;const f=s=>Math.max(0,Math.min(255,Math.round(((a>>>s&255)*p*(1-t)+(b>>>s&255)*q*t)/o)));return ((Math.max(0,Math.min(255,Math.round(o)))<<24)|(f(16)<<16)|(f(8)<<8)|f(0))>>>0;};
const isLen=v=>typeof v==='number'||v&&typeof v==='object'&&(v.p!==undefined||v.f);
function mixLen(a,b,t){
  if(typeof a==='number'&&typeof b==='number')return a+(b-a)*t;
  if(a.f||b.f)return {f:w=>{const x=len(a,w);return x+(len(b,w)-x)*t;}};
  const A=typeof a==='number'?{p:0,x:a}:a,B=typeof b==='number'?{p:0,x:b}:b,p=A.p+(B.p-A.p)*t,x=A.x+(B.x-A.x)*t;return p?{p,x}:x;
}
const NOTHING={t:['t',0,0],s:['s',1,1],r:['r',0],k:['k',0,0],m:['m',1,0,0,1,0,0]};
function mixMove(a,b,t){
  if(!a&&!b)return null;const A=a||b.map(o=>NOTHING[o[0]]||NOTHING.m),B=b||a.map(o=>NOTHING[o[0]]||NOTHING.m),n=Math.max(A.length,B.length),out=[];
  for(let i=0;i<n;i++){const p=A[i]||NOTHING[B[i][0]],q=B[i]||NOTHING[A[i][0]];if(!p||!q||p[0]!==q[0]||p[0]==='m')return [['mix',A,B,t]];out.push(p[0]==='t'?['t',mixLen(p[1],q[1],t),mixLen(p[2],q[2],t)]:[p[0],...p.slice(1).map((v,k)=>v+(q[k+1]-v)*t)]);}
  return out;
}
const CLEAR={x:0,y:0,blur:0,spread:0,c:0,inset:false};
const mixShadow=(a,b,t)=>{const n=Math.max(a?.length||0,b?.length||0),out=[];for(let i=0;i<n;i++){let p=a?.[i],q=b?.[i];p||={...CLEAR,inset:q.inset};q||={...CLEAR,inset:p.inset};if(p.inset!==q.inset)return t<.5?a:b;const g=k=>p[k]+(q[k]-p[k])*t;out.push({x:g('x'),y:g('y'),blur:Math.max(0,g('blur')),spread:g('spread'),c:mixColour(p.c,q.c,t),inset:p.inset});}return out.length?out:null;};
const REST={blur:0,brightness:1,contrast:1,saturate:1,opacity:1,grayscale:0,sepia:0,invert:0,'hue-rotate':0};
function mixFilter(a,b,t){
  if(!a&&!b)return null;const n=Math.max(a?.length||0,b?.length||0),out=[];
  for(let i=0;i<n;i++){const p=a?.[i],q=b?.[i],f=(p||q).f;if(p&&q&&p.f!==q.f)return t<.5?a:b;
    if(f==='drop-shadow')out.push({f,...mixShadow(p?[p]:null,q?[q]:null,t)[0]});else out.push({f,v:mixLen(p?p.v:REST[f],q?q.v:REST[f],t)});}
  return out;
}
const deep=(a,b,t)=>{
  if(a===b)return a;if(typeof a==='number'&&typeof b==='number')return a+(b-a)*t;if(isLen(a)&&isLen(b))return mixLen(a,b,t);
  if(Array.isArray(a)&&Array.isArray(b)&&a.length===b.length){const o=a.map((v,i)=>deep(v,b[i],t));return o.includes(undefined)?undefined:o;}
  if(a&&b&&typeof a==='object'&&typeof b==='object'&&!Array.isArray(a)){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const v=deep(a[k],b[k],t);if(v===undefined&&a[k]!==b[k])return undefined;o[k]=v;}return o;}
  return undefined;
};
export function mix(k,a,b,t){
  if(a===b||t===0)return a;if(t===1)return b;
  if(COLOURS.has(k))return typeof a==='number'&&typeof b==='number'?mixColour(a,b,t):t<.5?a:b;
  if(k==='transform')return mixMove(a,b,t);
  if(k==='translate'){const p=a||NOTHING.t,q=b||NOTHING.t;return ['t',mixLen(p[1],q[1],t),mixLen(p[2],q[2],t)];}
  if(k==='scale'){const p=a||[1,1],q=b||[1,1];return [p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];}
  if(k==='shadow'||k==='textShadow')return mixShadow(a,b,t);
  if(k==='filter'||k==='backdrop')return mixFilter(a,b,t);
  if(k==='opacity')return Math.max(0,Math.min(1,a+(b-a)*t));
  if(k==='visibility')return t<=0?a:t>=1?b:a==='visible'||b==='visible'?'visible':t<.5?a:b;
  if(k==='bgImage'||k==='maskImage'){if(a&&b){const v=deep(a,b,t);if(v!==undefined)return v;}return t<.5?a:b;}
  if(WHOLE.has(k)||a==null||b==null)return t<.5?a:b;
  const v=deep(a,b,t);if(v===undefined)return t<.5?a:b;
  return v;
}
const canMix=(k,a,b)=>{if(COLOURS.has(k))return typeof a==='number'&&typeof b==='number';if(LIGHT.has(k)||k==='shadow'||k==='textShadow'||k==='filter'||k==='backdrop')return true;if(k==='visibility')return true;if(WHOLE.has(k)||a==null||b==null)return false;if(k==='bgImage'||k==='maskImage')return deep(a,b,.5)!==undefined;return typeof a!=='string'&&typeof b!=='string'&&deep(a,b,.5)!==undefined;};
const same=(a,b)=>a===b||typeof a==='object'&&typeof b==='object'&&a&&b&&JSON.stringify(a)===JSON.stringify(b);

// ---- one motion
let made=0;
export class Animation extends EventTarget{
  constructor(el,list,o={}){
    super();this.target=el;this.list=list;this.order=++made;this.kind='w';this.id=o.id||'';
    this.wait=+o.delay||0;this.after=+o.endDelay||0;this.time=o.duration==='auto'||o.duration===undefined?0:+o.duration||0;this.count=o.iterations===undefined?1:+o.iterations;this.way=o.direction||'normal';this.fill=o.fill==='auto'||!o.fill?'none':o.fill;this.ease=ease(o.easing||'linear')||(x=>x);this.from=o.iterationStart||0;
    this.playbackRate=1;this.start=null;this.soon=0;this.hold=null;this.ended=false;this.dead=false;this.adds=o.composite==='add'||o.composite==='accumulate';
    const me=this;this.effect={target:el,getComputedTiming:()=>({duration:me.time,delay:me.wait,iterations:me.count,progress:me.place(me.currentTime)?.p??null}),getTiming:()=>({duration:me.time,delay:me.wait,iterations:me.count,direction:me.way,fill:me.fill}),updateTiming:t=>{if(t.duration!==undefined)me.time=+t.duration;if(t.delay!==undefined)me.wait=+t.delay;if(t.iterations!==undefined)me.count=+t.iterations;wake(el);},getKeyframes:()=>me.list,setKeyframes:l=>{me.list=framesOf(l);me.read=null;wake(el);}};
    this.renew();
  }
  renew(){let ok,no;this.finished=new Promise((a,b)=>{ok=a;no=b;});this.finished.catch(()=>{});this.ok=ok;this.no=no;this.ready=Promise.resolve(this);}
  get long(){return this.wait+this.time*this.count+this.after;}
  get currentTime(){if(this.dead)return null;if(this.hold!==null)return this.hold;if(this.soon!==null)return this.soon;if(this.start===null)return null;return (clock.now-this.start)*this.playbackRate;}
  set currentTime(v){if(v===null)return this.cancel();if(this.hold!==null||!this.playbackRate)this.hold=+v;else this.soon=+v;if(v<this.long)this.again();this.dead=false;add(this);}
  get startTime(){return this.start;}set startTime(v){this.start=v;this.soon=null;this.hold=null;add(this);}
  get playState(){if(this.dead||this.currentTime===null)return 'idle';if(this.hold!==null&&!this.ended)return 'paused';return this.ended?'finished':'running';}
  get pending(){return false;}get timeline(){return timeline;}
  again(){if(this.ended){this.ended=false;this.renew();}}
  play(){const t=this.currentTime;this.dead=false;const back=this.playbackRate<0;let at=t===null?back?this.long:0:t;if(!back&&at>=this.long)at=0;else if(back&&at<=0)at=this.long;this.hold=null;this.soon=at;this.again();add(this);}
  pause(){if(this.hold===null)this.hold=this.currentTime??0;this.start=this.soon=null;wake(this.target);}
  reverse(){this.playbackRate=-this.playbackRate;const t=this.hold??this.currentTime??0;this.hold=t;this.play();}
  updatePlaybackRate(v){const t=this.currentTime;this.playbackRate=v;if(t!==null&&this.hold===null)this.soon=t;}
  finish(){const t=this.playbackRate<0?0:this.long;this.dead=false;if(t===Infinity)throw new DOMException('endless','InvalidStateError');this.hold=null;this.soon=t;add(this);this.close();wake(this.target);}
  cancel(){if(this.dead)return;const live=this.currentTime!==null;this.dead=true;this.start=this.hold=this.soon=null;drop(this);if(live&&!this.ended){this.no(new DOMException('stopped','AbortError'));this.renew();}this.ended=false;if(live)queueMicrotask(()=>this.dispatchEvent(new Event('cancel')));}
  close(){if(this.ended)return;this.ended=true;this.ok(this);queueMicrotask(()=>{if(this.ended)this.dispatchEvent(new Event('finish'));});}
  persist(){}commitStyles(){const v=this.values(this.target.look0,this.currentTime);for(const k in v){if(k==='opacity')this.target.style.opacity=v[k];else if(k==='translate'&&v[k])this.target.style.translate=v[k].slice(1).map(q=>typeof q==='number'?q+'px':`calc(${q.p*100}% + ${q.x}px)`).join(' ');}}
  // Which part of the motion a moment falls in: {p} runs from 0 to 1, null outside of it.
  place(t){
    if(t===null)return null;const end=this.wait+this.time*this.count,both=this.fill==='both',early=t<this.wait||t===this.wait&&this.playbackRate<0&&false,late=t>=end;
    if(early&&!(both||this.fill==='backwards'))return null;if(late&&!(both||this.fill==='forwards')&&!(t===end&&this.time===0&&false))return null;
    let q=early?0:late?this.count:(t-this.wait)/(this.time||1),n=Math.floor(q),x=q-n;if(late&&x===0&&q>0){n--;x=1;}if(!this.time&&late){x=1;n=Math.max(0,Math.ceil(this.count)-1);}
    const odd=n%2===1,back=this.way==='reverse'||this.way==='alternate'&&odd||this.way==='alternate-reverse'&&!odd;if(back)x=1-x;return {p:x,n,early,late};
  }
  tracks(s){
    if(this.read&&this.readFor===s.own)return this.read;const m=new Map();
    for(const f of this.list){const v=f.values||valuesOf(f.decl,s);for(const k in v){let l=m.get(k);if(!l)m.set(k,l=[]);l.push({at:f.at,v:v[k],ease:f.ease});}}
    this.readFor=s.own;return this.read=m;
  }
  values(s,t){
    const at=this.place(t);if(!at)return null;const out={},whole=this.kind==='a'?at.p:this.ease(at.p);
    for(const [k,l] of this.tracks(s)){
      let i=0;while(i<l.length&&l[i].at<=whole)i++;let a=l[i-1],b=l[i];
      if(!a){if(l[0].at>0&&whole>=0)a={at:0,v:s[k],ease:null};else{a=l[0];b=l[1]||a;}}if(!b){if(a.at<1)b={at:1,v:s[k]};else{b=a;a=l[l.length-2]||a;}}
      const span=b.at-a.at;let x=span?(whole-a.at)/span:1;const e=a.ease||(this.kind==='a'?this.ease:null);if(e&&x>=0&&x<=1)x=e(x);
      let v=mix(k,a.v,b.v,x);if(this.adds){if(k==='transform')v=[...(s.transform||[]),...(v||[])];else if(typeof v==='number')v+=s[k];}out[k]=v;
    }
    return out;
  }
}
const timeline={get currentTime(){return clock.now;}};export {timeline};

// ---- who is moving
const running=new Set();   // elements with something to do every frame
const drawn=el=>el.space&&el.localName!=='svg';
const wake=el=>{if(el)running.add(el);};
function add(a){const el=a.target,l=el.moves||=[];if(!l.includes(a)){l.push(a);l.sort((p,q)=>'taw'.indexOf(p.kind)-'taw'.indexOf(q.kind)||p.order-q.order);}wake(el);}
function drop(a){const el=a.target,l=el.moves;if(!l)return;const i=l.indexOf(a);if(i>=0)l.splice(i,1);wake(el);}
let looks=0;
function over(s,v){
  const q=Object.create(s);let light=true;for(const k in v){if(same(v[k],s[k]))continue;q[k]=v[k];if(!LIGHT.has(k))light=false;}
  Object.defineProperty(q,'id',{value:light?s.id:s.id+'~'+(++looks)});q.light=light;return q;
}
looksOf.apply=(el,s)=>{
  const l=el.moves;if(!l||!l.length)return s;let v=null;for(const a of l){const o=a.values(s,a.currentTime);if(o)v=v?Object.assign(v,o):o;}
  return v?over(s,v):s;
};
const lightOnly=a=>{for(const k of a.tracks(a.target.look0).keys())if(!LIGHT.has(k))return false;return true;};

// The look of an element changed: what should take its time does.
events.changed=(el,old,s)=>{
  if(!el.box&&!(drawn(el)&&el.ownerSVGElement?.box))return;
  if(s.aName!==old.aName&&!same(s.aName,old.aName)||s.aName&&(!same(s.aTime,old.aTime)||s.aCount!==old.aCount&&!same(s.aCount,old.aCount)))named(el,s);
  else if(s.aName&&!same(s.aState,old.aState))for(const a of el.moves||[])if(a.kind==='a'){const p=at(s.aState,a.spot);p==='paused'?a.pause():a.hold!==null&&!a.ended&&a.play();}
  if(!s.tTime||old.display==='none'||s.display==='none'){if(el.moves)for(const a of el.moves.filter(a=>a.kind==='t'&&!same(a.to,s[a.field])))a.cancel();return;}
  const now=el.look||old,names=s.tProp||['all'];const seen=new Set();
  for(let i=names.length-1;i>=0;i--){
    const long=at(s.tTime,i)||0,wait=at(s.tWait,i)||0;let list=names[i]==='none'?[]:fieldsOf(names[i]);if(list===null)list=FIELDS;
    for(const k of list){
      if(seen.has(k))continue;seen.add(k);const had=el.moves?.find(a=>a.kind==='t'&&a.field===k);
      if(had?same(had.to,s[k]):s[k]===old[k]||same(s[k],old[k])){continue;}
      let from=now[k];if(had)had.cancel();if(!(long+wait>0)||same(from,s[k])||!canMix(k,from,s[k]))continue;
      let time=long;if(had&&same(had.first,s[k])){const p=had.shown??1;time=long*Math.max(0,Math.min(1,p));}
      const a=new Animation(el,[{at:0,values:{[k]:from}},{at:1,values:{[k]:s[k]}}],{duration:time,delay:wait,fill:'backwards',easing:at(s.tEase,i)||'ease'});a.kind='t';a.field=k;a.first=from;a.to=s[k];add(a);
    }
  }
  if(el.moves)for(const a of el.moves.filter(a=>a.kind==='t'&&!same(a.to,s[a.field])))a.cancel();
};
const at=(l,i)=>l&&l.length?l[i%l.length]:undefined;
const read=new WeakMap();
const stepsOf=list=>{let l=read.get(list);if(!l){l=list.map(f=>{const e=f.decl.find(d=>d[0]==='animation-timing-function');return {at:f.at,decl:f.decl.filter(d=>d!==e),ease:e?ease(e[1]):null};});read.set(list,l);}return l;};
function named(el,s){
  const names=s.aName||[],old=(el.moves||[]).filter(a=>a.kind==='a'),keep=new Set();
  names.forEach((n,i)=>{
    if(n==='none')return;const had=old.find(a=>a.name===n&&!keep.has(a)),list=sheets.get(n);if(!list)return;
    const o={duration:at(s.aTime,i)||0,delay:at(s.aWait,i)||0,iterations:at(s.aCount,i)??1,direction:at(s.aWay,i)||'normal',fill:at(s.aFill,i)||'none',easing:at(s.aEase,i)||'ease'};
    if(had){keep.add(had);had.time=o.duration;had.wait=o.delay;had.count=o.iterations;had.way=o.direction;had.fill=o.fill;had.ease=ease(o.easing)||had.ease;had.spot=i;wake(el);return;}
    const a=new Animation(el,stepsOf(list),o);a.kind='a';a.name=a.animationName=n;a.spot=i;if(at(s.aState,i)==='paused'){a.hold=0;a.soon=null;}keep.add(a);add(a);
  });
  for(const a of old)if(!keep.has(a))a.cancel();
}
// Elements that came into sight start their motions from the beginning, those that left forget them.
events.seen=(born,lost)=>{
  let any=false;
  const go=(el,f)=>{f(el);if(el.localName==='svg'&&el.kids){const deep=n=>{for(const k of n.kids||[])if(k.nodeType===1){f(k);deep(k);}};deep(el);}};
  for(const el of lost)go(el,n=>{if(n.moves)for(const a of n.moves.slice())if(a.kind!=='w')a.cancel();if(n.moving)n.moving=0;});
  for(const el of born)go(el,n=>{if(!n.look0)return;if(n.look0.aName)named(n,n.look0);if(n.moves?.length){const was=n.look;n.look=looksOf.apply(n,n.look0);if(n.look!==was){compare(n,was,n.look);any=true;}wake(n);}});
  return any;
};

/** An endless even slide, and nothing else on the element: where it begins and ends, since when, how long one takes. */
export function drift(el){
  const l=el.moves;if(l?.length!==1)return null;const a=l[0],s=el.look0;if(a.kind!=='a'||a.count!==Infinity||a.way!=='normal'||a.hold!==null||a.start===null||a.playbackRate!==1||!(a.time>0)||clock.now<a.start+a.wait||a.ease(.3)!==.3||a.ease(.7)!==.7)return null;
  const t=a.tracks(s);if(t.size!==1||!t.has('transform'))return null;const q=t.get('transform');if(q.length>2||q.some(k=>k.ease||k.at!==0&&k.at!==1))return null;
  const of=n=>{const k=q.find(k=>k.at===n);return k?k.v:s.transform;},from=of(0),to=of(1),still=v=>!v||!v.length||v.length===1&&v[0][0]==='t';
  return still(from)&&still(to)?{from,to,since:(a.start+a.wait)/1000,time:a.time/1000}:null;
}

/** One step of everything that moves. Says whether a place changed, which costs little; anything else is marked to be drawn again. */
export function tick(now){
  clock.now=now;let placed=false;
  for(const el of [...running]){
    const l=el.moves||[],s=el.look0;let busy=0,light=0;
    for(const a of l.slice()){
      if(a.soon!==null&&a.hold===null){a.start=now-a.soon/(a.playbackRate||1);a.soon=null;}
      const t=a.currentTime;if(t===null)continue;const over=a.playbackRate<0?t<=0:t>=a.long;
      if(a.kind==='t')a.shown=a.time?Math.min(1,Math.max(0,(t-a.wait)/a.time)):1;
      if(over&&a.hold===null){const was=a.ended;a.close();if(!was&&a.kind!=='w'&&!el.pseudo){const e=new Event(a.kind==='t'?'transitionend':'animationend',{bubbles:true});if(a.kind==='t')e.propertyName=Object.keys(props).find(k=>props[k][0]===a.field);else e.animationName=a.name;e.elapsedTime=a.time/1000;queueMicrotask(()=>el.dispatchEvent(e));}
        if(a.kind==='t'||!(a.fill==='both'||a.fill==='forwards')||a.playbackRate<0&&a.fill!=='both'&&a.fill!=='backwards'){const i=l.indexOf(a);if(i>=0)l.splice(i,1);}}
      else if(a.hold===null){busy++;if(s&&lightOnly(a))light++;}
    }
    if(!s||!el.box&&!drawn(el)){if(!busy){running.delete(el);el.moving=0;}continue;}
    // An endless glow is painted anew every time, so it gets every second picture: nobody sees the others.
    if(busy&&!light&&l.length===busy&&now-(el.turned||0)<30&&now>=(el.turned||0)&&l.every(a=>a.kind==='a'&&a.count===Infinity))continue;el.turned=now;
    const was=el.look,look=looksOf.apply(el,s),move=light;
    if(!busy)running.delete(el);
    if(look!==was){
      el.look=look;
      if(drawn(el)){compare(el,was,look);const p=el.ownerSVGElement;if(p){p.drawn=null;compare(p,p.look,p.look);events.repaint(new Set([p]));}}
      else if(move&&el.moving&&(look.light||look===s)&&(was.light||was===s)&&!!(was.transform||was.translate||was.rotate||was.scale)===!!(look.transform||look.translate||look.rotate||look.scale)){if(el.box)el.box.s=look;if(el.kids)for(const k of el.kids)if(k.nodeType===3&&k.box)k.box.s=look;placed=true;}
      else{compare(el,was,look);if(el.kids)for(const k of el.kids)if(k.nodeType===3&&k.box)k.box.s=look;events.repaint(new Set([el]));}
    }
    if(!!el.moving!==!!move){if(!move)calm.at=el.restless=now+300;events.repaint(new Set([el]));}
    el.moving=move;
  }
  return placed;
}
export const resting=()=>running.size===0;

// ---- element.animate()
const dash=k=>k==='cssFloat'?'float':k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()).replace(/^(webkit)-/,'-$1-');
function framesOf(f){
  if(!f)return [];const out=[];
  if(Array.isArray(f)){for(const q of f){const o={at:q.offset??null,decl:[],ease:q.easing&&q.easing!=='linear'?ease(q.easing):null};for(const k in q)if(!/^(offset|easing|composite)$/.test(k)&&q[k]!=null)o.decl.push([dash(k),String(q[k])]);out.push(o);}}
  else{const n=Math.max(...Object.keys(f).filter(k=>!/^(offset|easing|composite)$/.test(k)).map(k=>[].concat(f[k]).length));
    for(const k in f){if(/^(offset|easing|composite)$/.test(k))continue;const l=[].concat(f[k]);l.forEach((v,i)=>{const p=f.offset?.[i]??(l.length===1?1:i/(l.length-1));let o=out.find(x=>Math.abs(x.at-p)<1e-6);if(!o)out.push(o={at:p,decl:[],ease:null});o.decl.push([dash(k),String(v)]);if(f.easing){const e=[].concat(f.easing);o.ease=ease(e[i%e.length]);}});}
    out.sort((a,b)=>a.at-b.at);return out;}
  if(out.length===1&&out[0].at===null)out[0].at=1;if(out.length){out[0].at??=0;out.at(-1).at??=1;}
  for(let i=1;i<out.length;i++)if(out[i].at===null){let j=i;while(out[j].at===null)j++;const a=out[i-1].at;for(let k=i;k<j;k++)out[k].at=a+(out[j].at-a)*(k-i+1)/(j-i+1);}
  return out;
}
hooks.animate=(el,f,o)=>{const a=new Animation(el,framesOf(f),typeof o==='number'?{duration:o}:o||{});add(a);return a;};
const all=new Set();
hooks.animations=(el,o)=>{const l=[];const take=n=>{for(const a of n.moves||[])if(!a.dead&&!(a.ended&&a.fill==='none'))l.push(a);for(const p of [n.beforePart,n.afterPart])if(p&&o?.subtree)take(p);};if(!el){for(const n of running)if(n.isConnected||n.host?.isConnected)take(n);return l;}take(el);if(o?.subtree)for(const n of el.querySelectorAll('*'))take(n);return l;};
