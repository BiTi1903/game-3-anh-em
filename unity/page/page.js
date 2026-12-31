// Keeps the page fresh: what changed is styled again, laid out again and drawn again, nothing else.
import {document,hooks,DOMRect,STATES} from './node.js';
import {hasNow,nearby,about,newPass} from './select.js';
import {styleOf,partOf,heirOf,layoutChanged,paintChanged,moveChanged,feature,usesHas,world,resized,written,media,setRem,Style} from './style.js';
import {Box,grow,dressParts,holders,outOfFlow,isPart,makesRoom,quiet,born,lost} from './box.js';
import {layRoot,spoil,loose,putFree,reachOf} from './layout.js';
import {matrix,mul} from './values.js';

let restyle=new Set(),below=new Set(),asked=new Set(),fresh=true,held=true,busy=false;
export const top=[];           // dialogs above everything
export let painted=0;
const dirtyPaint=new Set();
export const events={moved(){},repaint(){},placed(){},seen(){return false;}};
const live=el=>el.isConnected;

// ---- what a change means
// Only the elements that a rule could mean differently now are styled again. A finger on a button changes a state of
// everything the button is in, up to the page itself, and nearly no rule asks about that.
const note=(el,k,classes)=>{
  const l=feature(k);if(!l)return;let inside=null,beside=null;
  const felt=(n,s)=>{if(!s.reach)restyle.add(n);else if(n!==el)seek(s.reach>1&&n.parentNode||n,new Set([s.to]));else if(s.reach===1)(inside||=new Set()).add(s.to);else (beside||=new Set()).add(s.to);};
  for(const s of l){
    if(s.within){for(let n=el;n&&n.nodeType===1;n=n.parentNode)if(nearby(n,s,k))s.has?asked.add(n):felt(n,s);continue;}
    if(!nearby(el,s,k,classes))continue;
    if(s.has)asked.add(el);else felt(el,s);
  }
  if(inside)seek(el,inside);if(beside)seek(el.parentNode||el,beside);
};
const seek=(top,wanted)=>{const l=[...wanted],go=p=>{for(const n of p.kids)if(n.nodeType===1){for(let i=0;i<l.length;i++)if(about(n,l[i])){restyle.add(n);break;}if(n.kids)go(n);}};if(top.kids)go(top);};
hooks.change=(el,k,old,v,part)=>{
  if(!live(el))return;fresh=false;
  if(k==='class'){const a=new Set((old||'').split(/\s+/)),b=new Set((v||'').split(/\s+/));const both=new Set([...a,...b]);for(const c of a)if(c&&!b.has(c))note(el,'.'+c,both);for(const c of b)if(c&&!a.has(c))note(el,'.'+c,both);note(el,'[class');}
  else if(k==='id'){if(old)note(el,'#'+old);if(v)note(el,'#'+v);}
  else if(k==='style'){restyle.add(el);if(feature('[style'))note(el,'[style');}
  else if(k[0]===':')note(el,k);
  else{note(el,'['+k);if(el.hinted||el.space)el.hinted=undefined;else if(/^(width|height)$/.test(k))el.hinted=undefined;if(el.space||/^(width|height|value|max|src|cols|rows|size|type|viewBox)$/.test(k)){restyle.add(el);const b=el.box;if(b)spoil(b);if(el.space)drawnChanged(el);}
    if(el.matched&&(el.beforePart||el.afterPart))restyle.add(el);}
};
const drawnChanged=el=>{for(let n=el;n&&n.nodeType===1;n=n.parentNode)if(n.localName==='svg'){n.drawn=null;dirtyPaint.add(n);if(n.box)return;}};
hooks.kids=(p,added,gone)=>{
  fresh=false;if(p.nodeType!==1){if(added)for(const n of added)if(n.nodeType===1)below.add(n);return;}
  let el=p;el.regrow=true;if(el.space)drawnChanged(el);
  if(added)for(const n of added)if(n.nodeType===1)below.add(n);
  if(p.byOrder)for(const n of p.childNodes)if(n.nodeType===1)note(n,'::order');
  if(p.byEmpty)note(p,'::empty');
  if(usesHas())asked.add(p);
  structure.add(p);
};
const structure=new Set();
hooks.words=(t,old)=>{fresh=false;const p=t.parentNode;if(!!old!==!!t.text||!old.trim()!==!t.text.trim()){hooks.kids(p,null,null);return;}if(p.space){drawnChanged(p);return;}const b=t.box;if(b){structure.add(p);p.regrow=true;}};
hooks.value=el=>{fresh=false;if(feature(':checked'))note(el,':checked');note(el,':value');if(el.localName==='select'&&el.box)spoil(el.box);dirtyPaint.add(el);};
hooks.gone=n=>{if(n.nodeType===1){restyle.delete(n);below.delete(n);n.hasSeen=null;for(const p of [n,n.beforePart,n.afterPart])if(p&&p.box){lost.push(p);p.box=null;}return;}n.box=null;};
hooks.toplayer=(el,on)=>{const i=top.indexOf(el);if(i>=0)top.splice(i,1);if(on)top.push(el);fresh=false;restyle.add(el);structure.add(el.parentNode||document.body);held=true;};

// :has() is asked again only where it was asked before
function askAgain(){
  const done=new Set();
  for(const el of asked)for(let n=el;n&&n.nodeType===1;n=n.parentNode){
    if(done.has(n))break;done.add(n);check(n);
    if(n.parentNode?.hasBeside)for(const k of n.parentNode.kids)if(k.nodeType===1&&k!==n&&!done.has(k)&&k.hasSeen){done.add(k);check(k);}
  }
  asked.clear();
}
const check=n=>{if(!n.hasSeen)return;for(const [list,was] of n.hasSeen){const now=hasNow(n,list);if(now!==was){n.hasSeen.set(list,now);note(n,list);}}};

// ---- styling
const parentLook=el=>{const p=el.parentNode;return p&&p.nodeType===1?p.look0:null;};
let relaid=false;
export const looksOf={apply:null};   // motions change looks here
function dress(el,parent,known){
  const old=el.look0,s=styleOf(el,parent,known);
  el.look0=s;
  if(s!==old){
    if(old&&old.twin!==s.twin&&events.changed)events.changed(el,old,s);
    const look=looksOf.apply?looksOf.apply(el,s,old):s,was=el.look;el.look=look;
    compare(el,was,look);
  }
  dressPartsOf(el);
}
function dressPartsOf(el){if(el.matched?.before||el.matched?.after||el.beforePart||el.afterPart){dressParts(el);for(const p of [el.beforePart,el.afterPart])if(p&&p.changedFrom){const o=p.changedFrom;p.changedFrom=null;if(events.changed)events.changed(p,o,p.look0);if(looksOf.apply)p.look=looksOf.apply(p,p.look0,o);compare(p,o,p.look);}if(el.regrow)structure.add(el);}}
export function compare(el,was,now){
  if(was===now)return;const p=isPart(el)?el.host:el.parentNode;
  // the same look with other values to hand down: nothing of it is seen
  if(was&&was.twin===now.twin&&was.light===undefined&&now.light===undefined){const b=el.box;if(b){b.s=now;if(b.kids)for(const k of b.kids)if(k.el===null)refreshRun(k,now,false);}return;}
  if(!was||was.display!==now.display||was.shown!==now.shown||was.float!==now.float||was.position!==now.position||was.textTransform!==now.textTransform||was.content!==now.content){let q=p;while(q&&q.look&&q.look.display==='contents')q=q.parentNode;if(q&&q.nodeType===1){q.regrow=true;structure.add(q);}if(was&&was.textTransform!==now.textTransform||was?.display==='contents'!==(now.display==='contents')){el.regrow=true;structure.add(el);}held=true;}
  const b=el.box;if(b){b.s=now;const moved=!was||layoutChanged(was,now);if(b.kids)for(const k of b.kids)if(k.el===null)refreshRun(k,now,moved);
    if(moved){spoil(b);if(b.kind==='inline'&&b.parent)spoil(b.parent);if(was&&was.order!==now.order||was&&was.alignSelf!==now.alignSelf){if(b.parent)spoil(b.parent);}
      if(was&&(was.ox!==now.ox||was.contain!==now.contain))held=true;else if(outOfFlow(now)&&b.base)loose.add(b);}
    if(was&&!!makesRoom(was)!==!!makesRoom(now))held=true;
  }
  dirtyPaint.add(el);
}
const refreshRun=(k,s,moved)=>{if(k.kind==='text'){k.s=s;return;}const a=quiet(s);k.s=a;if(moved)spoil(k);if(k.kids)for(const t of k.kids)if(t.kind==='text'||t.kind==='break')t.s=t.kind==='break'?t.s:s;};
function walk(el,parent){dress(el,parent);if(el.kids)for(const k of el.kids){if(k.nodeType===1)walk(k,el.look0);else if(k.box&&k.nodeType===3&&k.box.s!==el.look){k.box.s=el.look;}}}
// The style of the parent changed: children follow, as far as they take something over from it.
function under(el,was){
  if(!el.kids)return;const s=el.look0,same=was&&heirOf(was)===heirOf(s);
  for(const k of el.kids)if(k.nodeType===1){if(same&&k.look0&&!k.look0.takes)continue;const old=k.look0;dress(k,s,true);if(k.look0!==old)under(k,old);}else if(k.box)k.box.s=el.look;
}
function styleAll(){
  let n=0;newPass();
  while(asked.size||restyle.size||below.size){
    if(++n>12){asked.clear();restyle.clear();below.clear();break;}
    if(asked.size)askAgain();
    const deep=[...below].filter(live);below=new Set();const one=[...restyle].filter(live);restyle=new Set();
    // from the top down, each branch once
    const roots=deep.filter(el=>{for(let p=el.parentNode;p&&p.nodeType===1;p=p.parentNode)if(deepSet.has(p))return false;return true;},deepSet=new Set(deep));
    for(const el of roots){if(el.parentNode?.nodeType===1&&!el.parentNode.look0){walk(document.documentElement,null);break;}walk(el,parentLook(el));}
    one.sort((a,b)=>depth(a)-depth(b));for(const el of one){if(inside(el,deepSet))continue;if(el.parentNode?.nodeType===1&&!el.parentNode.look0)continue;const old=el.look0;dress(el,parentLook(el));if(el.look0!==old)under(el,old);}
  }
}
let deepSet=new Set();
const depth=el=>{let d=0;for(;el.parentNode;el=el.parentNode)d++;return d;},inside=(el,set)=>{for(let n=el;n;n=n.parentNode)if(set.has(n))return true;return false;};

// ---- layout
export let root=null;
function layoutAll(){
  const html=document.documentElement;if(!html?.look0)return;
  if(structure.size){
    for(const el of [...structure]){if(!live(el)||el.nodeType!==1)continue;let q=el;while(q&&q.look&&q.look.display==='contents'){q.regrow=true;q=q.parentNode;}if(q&&q.nodeType===1){q.regrow=true;if(q.box){const b=grow(q)||q.box;if(!b)continue;spoil(b);if(b.base&&outOfFlow(b.s))loose.add(b);}}}
    structure.clear();held=true;
  }
  if(!root||root.el!==html){html.regrow=true;root=grow(html);held=true;}
  if(held){holders(root,loose);held=false;relist=true;}
  const w=world.width,h=world.height;
  if(root.dirty||root.dW!==w||root.dP!==h){root.isRoot=true;layRoot(root,w,h);relaid=true;}
  // A part that nothing asked to be laid out again keeps its old places, also the free boxes in it that did change.
  if(loose.size){for(const b of [...loose].map(b=>[deepness(b),b]).sort((a,b)=>a[0]-b[0]).map(q=>q[1])){if(!b.dirty||!b.base||!connected(b))continue;putFree(b);relaid=true;}loose.clear();}
}
const deepness=b=>{let d=0;for(let n=b;n;n=n.base||n.parent)d++;return d;};
export let relist=true;
const connected=b=>{for(let n=b;n;n=n.parent)if(n===root)return true;return false;};
// Boxes asked by @container: when their room changed the looks under them may change too.
const rooms=new Set();
function roomsChanged(){
  let any=false;const go=b=>{if(b.el&&b.s.contain!=='normal'){const w=b.w-b.bl-b.br-b.pl-b.pr,h=b.h-b.bt-b.bb-b.pt-b.pb,r=b.el.room;if(!r||Math.abs(r.w-w)>.01||b.s.contain==='size'&&Math.abs(r.h-h)>.01){b.el.room={w,h};for(const k of b.el.childNodes)if(k.nodeType===1)below.add(k);any=true;}}if(b.kids)for(const k of b.kids)if(k.kind!=='text')go(k);};
  if(root)go(root);return any;
}
export function flush(){
  if(fresh||busy||!document.documentElement)return;busy=true;
  try{
    for(let i=0;i<6;i++){styleAll();relaid=false;layoutAll();fresh=true;const moves=(born.length||lost.length)&&events.seen(born.splice(0),lost.splice(0));if(!relaid&&!below.size&&!moves)break;const again=roomsChanged();if(!again&&!moves)break;}
    if(relaid)events.moved();
    if(dirtyPaint.size){events.repaint(dirtyPaint);dirtyPaint.clear();}
  }finally{busy=false;}
}
export const stale=()=>{fresh=false;};export const needs=()=>!fresh;
export function resize(w,h,ratio,env){world.width=w;world.height=h;if(ratio)world.ratio=ratio;if(env)world.env=env;resized();fresh=false;if(document.documentElement){below.add(document.documentElement);if(root)spoil(root);}}
hooks.flush=flush;
hooks.style=(el,fast)=>{if(!fast)flush();return el.look;};

// ---- where things are
export function toScreen(b){ // matrix from the inside of a box to the window
  let m=[1,0,0,1,0,0];const up=[];for(let n=b;n;n=n.base||n.parent)up.push(n);
  for(let i=up.length-1;i>=0;i--){const n=up[i],p=up[i+1];let x=n.x,y=n.y;if(p&&p.el&&!isPart(p.el)&&(p.el.sx||p.el.sy)&&p!==root){x-=p.el.sx||0;y-=p.el.sy||0;}if(n.kind!=='text'&&n.s.position==='sticky'&&n.parent){const q=hooks.stuck(n);x+=q[0];y+=q[1];}m=mul(m,[1,0,0,1,x,y]);const t=matrix(n.s,n.w,n.h);if(t&&n.kind!=='text'&&n.kind!=='inline')m=mul(m,t);}
  return m;
}
export const around=(m,x,y,w,h)=>{const p=[[x,y],[x+w,y],[x,y+h],[x+w,y+h]].map(([a,b])=>[m[0]*a+m[2]*b+m[4],m[1]*a+m[3]*b+m[5]]),l=Math.min(...p.map(q=>q[0])),t=Math.min(...p.map(q=>q[1]));return {x:l,y:t,width:Math.max(...p.map(q=>q[0]))-l,height:Math.max(...p.map(q=>q[1]))-t};};
hooks.rect=el=>{flush();const b=el.box;if(!b){if(el.space)return svgRect(el);return {x:0,y:0,width:0,height:0};}return around(toScreen(b),0,0,b.w,b.h);};
export const svg={rect:null};const svgRect=el=>svg.rect?.(el)||{x:0,y:0,width:0,height:0};
export function getComputedStyle(el,part){
  flush();const p=part&&/^::?(before|after)$/.exec(part);const s=p?partOf(el,p[1],el.look0):el.look;const box=el.box;
  if(!s)return new Proxy({},{get:(t,k)=>k==='getPropertyValue'?()=>'':''});
  return new Proxy(s,{get:(t,k)=>{if(k==='getPropertyValue')return n=>written(t,n,box);if(typeof k==='symbol')return undefined;return written(t,k.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()).replace(/^(webkit)-/,'-$1-'),box);}});
}
