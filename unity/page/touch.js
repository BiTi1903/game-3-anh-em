// Fingers, scrolling, the focus and typing: what a browser does between the glass and the events of the page.
import {document,hooks,Event,PointerEvent,MouseEvent,FocusEvent,InputEvent,KeyboardEvent,UIEvent,STATES,report} from './node.js';
import {world} from './style.js';
import {hitList,reach} from './paint.js';
import {len,mul} from './values.js';
import * as F from './fill.js';
import {top,toScreen,flush} from './page.js';

const w=globalThis,I=[1,0,0,1,0,0];
/** Told to the loop: something changed its place, or a drawing. */
export const touch={moved(){},now:()=>performance.now(),later(){},keyboard:null};

// ---- what lies under a spot
const undo=(m,x,y)=>{const d=m[0]*m[3]-m[1]*m[2];if(!d)return [NaN,NaN];const a=x-m[4],b=y-m[5];return [(m[3]*a-m[2]*b)/d,(m[0]*b-m[1]*a)/d];};
const spaceOf=sp=>sp.mv?sp.m?mul(sp.mv.now(),sp.m):sp.mv.now():sp.m||I;
const inRound=(x,y,l,t,r,b,q)=>{ // a box with round corners
  if(x<l||y<t||x>=r||y>=b)return false;if(!q)return true;
  const c=(cx,cy,rx,ry)=>rx>0&&ry>0&&((x-cx)/rx)**2+((y-cy)/ry)**2>1;
  if(x<l+q[0]&&y<t+q[1])return !c(l+q[0],t+q[1],q[0],q[1]);if(x>r-q[2]&&y<t+q[3])return !c(r-q[2],t+q[3],q[2],q[3]);
  if(x>r-q[4]&&y>b-q[5])return !c(r-q[4],b-q[5],q[4],q[5]);if(x<l+q[6]&&y>b-q[7])return !c(l+q[6],b-q[7],q[6],q[7]);return true;
};
const inside=(b,x,y,seen)=>{
  for(let c=b.cl;c;c=c.up){let ok=seen.get(c);if(ok===undefined){const [px,py]=undo(spaceOf(c.sp),x,y);seen.set(c,ok=inRound(px,py,...c.rect,c.r)&&!(c.shape&&!inShape(c.shape,px,py)));}if(!ok)return false;}
  const [px,py]=undo(spaceOf(b.sp),x,y),X=px-b.ox,Y=py-b.oy;
  if(b.kind==='inline')return (b.frags||[]).some(f=>X>=f.x&&Y>=f.y&&X<f.x+f.w&&Y<f.y+f.h);
  if(b.s.clip&&!inShape({q:b.s.clip,x:0,y:0,w:b.w,h:b.h},X,Y))return false;
  return inRound(X,Y,0,0,b.w,b.h,F.corners(b.s,b.w,b.h));
};
function inShape(c,x,y){
  const q=c.q,X=x-c.x,Y=y-c.y,W=c.w,H=c.h;
  if(q.t==='inset'){const [t,r,b,l]=[len(q.in[0],H),len(q.in[1],W),len(q.in[2],H),len(q.in[3],W)];return X>=l&&Y>=t&&X<W-r&&Y<H-b;}
  if(q.t==='circle'||q.t==='ellipse'){const cx=len(q.x??{p:.5,x:0},W),cy=len(q.y??{p:.5,x:0},H),rx=typeof q.rx==='object'||typeof q.rx==='number'?len(q.rx,W):Math.min(W,H)/2,ry=typeof q.ry==='object'||typeof q.ry==='number'?len(q.ry,H):rx;return ((X-cx)/rx)**2+((Y-cy)/ry)**2<=1;}
  if(q.t==='polygon'&&q.points){let on=false;const p=q.points.map(v=>[len(v[0],W),len(v[1],H)]);for(let i=0,j=p.length-1;i<p.length;j=i++)if((p[i][1]>Y)!==(p[j][1]>Y)&&X<(p[j][0]-p[i][0])*(Y-p[i][1])/(p[j][1]-p[i][1])+p[i][0])on=!on;return on;}
  return true;
}
export function hit(x,y,want){
  if(x<0||y<0||x>=world.width||y>=world.height)return null;
  const l=hitList()||[],seen=new Map();
  for(let i=l.length;i--;){const b=l[i];
    if(!b.el&&b.veil)return b.veil;                       // behind an open window nothing is touched
    let el=b.el;if(!el||!b.sp)continue;const s=b.s;if(s.visibility!=='visible'||s.pointerEvents==='none')continue;if(el.pseudo)el=el.host;
    if(!inside(b,x,y,seen))continue;
    if(el.localName==='svg'&&el.kids){const k=inSvg(el,x,y);if(k)el=k;}
    let shut=false;for(let n=el;n&&n.nodeType===1;n=n.parentNode)if(n.attrs.has('inert')){shut=true;break;}if(shut)continue;
    if(want&&!want(el))continue;return el;}
  return document.documentElement;
}
// The shape of a drawing under the finger, by the room it takes. Only drawings with parts to press are asked.
function inSvg(root,x,y){let found=null;const go=n=>{for(const k of n.kids||[])if(k.nodeType===1){if(k.look&&(k.look.display==='none'||k.look.pointerEvents==='none'))continue;go(k);if(k.attrs.has('data-act')||k.onclick||k.attrs.has('role')||k.heard){const r=hooks.rect(k);if(r.width&&x>=r.x&&y>=r.y&&x<r.x+r.width&&y<r.y+r.height)found=k;}}};go(root);return found;}
hooks.hit=(x,y)=>hit(x,y);

// ---- marks a finger leaves
let hot=[],pressed=[];
const chain=el=>{const l=[];for(let n=el;n&&n.nodeType===1;n=n.parentNode)l.push(n);return l;};
const swap=(old,now,bit)=>{const a=new Set(now);for(const e of old)if(!a.has(e))e.mark(bit,false);const b=new Set(old);for(const e of now)if(!b.has(e))e.mark(bit,true);return now;};
const press=el=>{const l=chain(el),c=l.find(e=>e.localName==='label')?.control;if(c)l.push(c);pressed=swap(pressed,l,STATES.active);};

// ---- fingers
const fingers=new Map(),holders=new Map();   // holders: who keeps a finger
hooks.hold=(el,id,on)=>{if(on===undefined)return holders.get(id)?.el===el;const f=fingers.get(id);if(on){if(!f)return false;const old=holders.get(id);if(old?.el===el)return;if(old)say(f,'lostpointercapture',old.el,false);holders.set(id,{el});say(f,'gotpointercapture',el,false);}else if(holders.get(id)?.el===el){holders.delete(id);say(f||{id,x:0,y:0},'lostpointercapture',el,false);}};
const fire=(el,e)=>{e.isTrusted=true;return el.dispatchEvent(e);};
function eventOf(C,type,f,o={}){
  const e=new C(type,{bubbles:true,cancelable:true,composed:true,clientX:f.x,clientY:f.y,screenX:f.x,screenY:f.y,pageX:f.x,pageY:f.y,movementX:f.dx||0,movementY:f.dy||0,pointerId:f.id,pointerType:f.kind||'touch',isPrimary:!!f.first,width:f.w||1,height:f.h||1,pressure:f.on?.5:0,buttons:f.on?1:0,button:type==='pointermove'?-1:0,view:w,...o});
  Object.defineProperties(e,{offsetX:{get(){return offset(e)[0];}},offsetY:{get(){return offset(e)[1];}},x:{value:f.x},y:{value:f.y},getCoalescedEvents:{value:()=>[e]},getPredictedEvents:{value:()=>[]}});return e;
}
const offset=e=>{if(e.off)return e.off;const b=e.target?.box;if(!b)return [e.clientX,e.clientY];const [x,y]=undo(toScreen(b),e.clientX,e.clientY);return e.off=[x-b.bl,y-b.bt];};
const say=(f,type,el,cancelable=true)=>fire(el,eventOf(PointerEvent,type,f,{cancelable,bubbles:!/enter|leave/.test(type)}));
// A photo that is held is kept, as in a browser: the button that saves it is next to it.
function savePhoto(img){for(let i=0,p=img.parentElement;p&&i<3;i++,p=p.parentElement){const a=p.querySelector('a[download]');if(a){a.click();return;}}}
const targetOf=f=>{const h=holders.get(f.id)?.el;return h?.isConnected?h:null;};

function enter(f,el){ // over and out, for whoever listens
  const old=f.over;if(old===el)return;const a=chain(old),b=chain(el);if(old?.isConnected){say(f,'pointerout',old);for(const n of a)if(!b.includes(n)&&n.isConnected)say(f,'pointerleave',n,false);}
  f.over=el;if(el){say(f,'pointerover',el);for(const n of b.slice().reverse())if(!a.includes(n))say(f,'pointerenter',n,false);}
}
/** Which ways a finger may scroll from here, and what it would move. */
function roads(el){
  let x=true,y=true;const list=[];
  for(let n=el;n&&n.nodeType===1;n=n.parentNode){
    const b=n.box,s=n.look;if(!s)continue;const t=s.touch||'auto';
    if(t==='none')x=y=false;else if(t!=='auto'&&t!=='manipulation'){if(!/pan-x|pan-left|pan-right/.test(t))x=false;if(!/pan-y|pan-up|pan-down/.test(t))y=false;}
    if(b&&b.kind!=='atom'){const r=reachable(n);if(r){const q={el:n,x:x&&r.x>0&&(s.ox==='auto'||s.ox==='scroll'),y:y&&r.y>0&&(s.oy==='auto'||s.oy==='scroll')};if(q.x||q.y)list.push(q);if(s.overX&&s.overX!=='auto'&&(s.ox==='auto'||s.ox==='scroll'))x=false;if(s.overY&&s.overY!=='auto'&&(s.oy==='auto'||s.oy==='scroll'))y=false;}}
    if(!x&&!y)break;if(n.state&32)break;
  }
  return list;
}
const reachable=el=>{const b=el.box;if(!b)return null;const s=b.s;if((s.ox==='visible'||s.ox==='clip')&&(s.oy==='visible'||s.oy==='clip')&&el!==document.documentElement)return null;reach(b);return {x:Math.max(0,(b.sw||0)-(b.w-b.bl-b.br)),y:Math.max(0,(b.sh||0)-(b.h-b.bt-b.bb))};};

let lastTap={t:0,x:0,y:0,n:0};
const SLOP=9;
/** A finger or a mouse did something. what: 1 down, 2 move, 3 up, 4 taken away. Times are in milliseconds. */
export function finger(what,id,x,y,t,kind='touch',size=1){
  let f=fingers.get(id);
  if(what===1){
    if(f)finger(4,id,x,y,t,kind);flush();const el=hit(x,y);
    f={id,x,y,x0:x,y0:y,t0:t,dx:0,dy:0,kind,first:![...fingers.values()].some(q=>q.first),on:true,over:null,el,far:false,trail:[[t,x,y]],roll:null,w:size,h:size};fingers.set(id,f);
    const stopped=stopRolls(el);f.still=stopped;
    hot=swap(hot,chain(el),STATES.hover);press(el);
    enter(f,el);f.kept=say(f,'pointerdown',el);if(kind==='mouse'&&f.kept)f.md=fire(el,eventOf(MouseEvent,'mousedown',f,{detail:1}));
    f.roads=kind==='touch'?roads(el):[];if(f.first&&!f.range)rangeStart(f);
    if(kind==='touch'&&f.first){f.long=setTimeout(()=>{if(fingers.get(id)===f&&!f.far&&!f.roll){f.longed=true;const on=targetOf(f)||f.el;if(fire(on,eventOf(MouseEvent,'contextmenu',f,{button:2}))&&on.localName==='img')savePhoto(on);}},500);}
    return;
  }
  if(!f){if(kind!=='mouse'||what!==2)return;const m=mouse;m.dx=x-m.x;m.dy=y-m.y;m.x=x;m.y=y;const el=hit(x,y);hot=swap(hot,chain(el),STATES.hover);enter(m,el);say(m,'pointermove',el);fire(el,eventOf(MouseEvent,'mousemove',m));return;}
  f.dx=x-f.x;f.dy=y-f.y;f.x=x;f.y=y;
  if(what===2){
    f.trail.push([t,x,y]);while(f.trail.length>2&&t-f.trail[0][0]>120)f.trail.shift();
    if(f.range){rangeTo(f);}
    if(f.roll){rollBy(f);return;}
    if(!f.far&&Math.hypot(x-f.x0,y-f.y0)>SLOP){
      f.far=true;clearTimeout(f.long);
      if(!f.range&&f.kept!==null&&fingers.size===1){
        const ax=Math.abs(x-f.x0),ay=Math.abs(y-f.y0),way=ax>ay?'x':'y',sign=way==='x'?f.x0-x:f.y0-y;
        const can=q=>q[way]&&room(q.el,way,sign),q=f.roads.find(can);
        if(q){startRoll(f,q,way);return;}
      }
      if(kind==='touch')press(null);
    }
    const el=targetOf(f);if(!el&&kind==='mouse')enter(f,hit(x,y));
    say(f,'pointermove',el||(f.el.isConnected?f.el:document.documentElement));if(kind==='mouse')fire(el||f.el,eventOf(MouseEvent,'mousemove',f));
    return;
  }
  // up or gone
  clearTimeout(f.long);fingers.delete(id);f.on=false;const held=targetOf(f),el=held||(f.el.isConnected?f.el:document.documentElement);
  if(f.roll){press(null);endRoll(f);holders.delete(id);return;}
  if(what===4){say(f,'pointercancel',el,false);}else say(f,'pointerup',el);
  if(kind==='mouse'&&what===3)fire(el,eventOf(MouseEvent,'mouseup',f));
  if(holders.get(id)){const h=holders.get(id).el;holders.delete(id);say(f,'lostpointercapture',h,false);}
  enter(f,null);if(f.range)rangeEnd(f);
  if(what===4||f.longed&&kind==='touch'&&false){press(null);return;}
  // a tap: the same thing was under the finger at both ends
  const still=!f.far||kind==='mouse',end=held||(f.far?hit(x,y):f.el);
  if(still&&f.first&&!f.still&&end){
    let common=null;const a=chain(f.el);for(const n of chain(end))if(a.includes(n)){common=n;break;}
    if(common?.isConnected){const near=t-lastTap.t<400&&Math.hypot(x-lastTap.x,y-lastTap.y)<30;lastTap={t,x,y,n:near?lastTap.n+1:1};const n=lastTap.n;touch.later(()=>tap(common,f,n));touch.later(()=>press(null));return;}
  }
  press(null);
}
const mouse={id:1,x:0,y:0,kind:'mouse',first:true,on:false,over:null};
function tap(el,f,n){
  if(!el.isConnected)return;
  if(f.kind==='touch'&&f.kept&&!fire(el,eventOf(MouseEvent,'mousedown',f,{detail:n}))){}else moveFocus(el);
  if(f.kind==='touch'&&f.kept)fire(el,eventOf(MouseEvent,'mouseup',f,{detail:n}));
  if(!el.isConnected)return;caretTo(el,f);
  click(el,f,n);if(n===2)fire(el,eventOf(MouseEvent,'dblclick',f,{detail:2}));
}
/** A press as the page sees it, with what the browser does by itself afterwards. */
export function click(el,f,n=1){
  for(const q of chain(el))if(q.disabled&&/^(button|input|select|textarea)$/.test(q.localName))return false;
  const e=eventOf(PointerEvent,'click',f,{detail:n}),doer=chain(el).find(q=>q.act);
  if(!fire(el,e))return false;if(doer&&doer.isConnected)doer.act(e);return true;
}
const canFocus=el=>el.look&&el.box&&!el.disabled&&(el.attrs.has('tabindex')||/^(button|input|select|textarea|summary)$/.test(el.localName)||el.localName==='a'&&el.attrs.has('href'));
function moveFocus(el){let q=chain(el).find(canFocus);if(!q){const l=chain(el).find(n=>n.localName==='label');if(l)return;}if(q)hooks.focus(q,true,{byTouch:true});else if(document.focused)hooks.focus(document.focused,false);}

// ---- sliders
function rangeStart(f){const el=chain(f.el).find(n=>n.localName==='input'&&n.type==='range');if(!el||el.disabled)return;f.range=el;f.was=el.value;const way=roads(el);f.roads=way.filter(q=>!q.x);f.roads=[];rangeTo(f);}
function rangeTo(f){const el=f.range,b=el.box;if(!b)return;const [x]=undo(toScreen(b),f.x,f.y),th=len(el.thumb?.w??16,0)||16,lo=+(el.min||0),hi=+(el.max||100),k=Math.min(1,Math.max(0,(x-b.bl-b.pl-th/2)/(b.w-b.bl-b.br-b.pl-b.pr-th))),old=el.value;el.value=lo+(hi-lo)*k;if(el.value!==old)fire(el,new InputEvent('input',{bubbles:true}));}
function rangeEnd(f){if(f.range.value!==f.was)fire(f.range,new Event('change',{bubbles:true}));}

// ---- scrolling
const put=(el,x,y)=>{
  const r=reachable(el);if(!r)return false;x=Math.max(0,Math.min(r.x,x));y=Math.max(0,Math.min(r.y,y));
  if(x===(el.sx||0)&&y===(el.sy||0))return false;const first=!el.sx&&!el.sy;el.sx=x;el.sy=y;scrolled.add(el);held.add(el);touch.moved(first||!x&&!y);return true;
};
const scrolled=new Set();
/** Tells who listens that things were scrolled. Once for each picture, as a browser does. */
export function tellScrolls(){if(!scrolled.size)return;const l=[...scrolled];scrolled.clear();for(const el of l)if(el.isConnected)fire(el,new Event('scroll'));}
const room=(el,way,sign)=>{const r=reachable(el);if(!r)return false;const at=way==='x'?el.sx||0:el.sy||0,max=r[way];return sign>0?at<max-.5:at>.5;};
const rolls=new Map(); // scrollers that still run
function stopRolls(el){let any=false;for(const n of chain(el)){const r=rolls.get(n);if(r){if(!r.asked&&Math.hypot(r.vx||0,r.vy||0)>.05)any=true;rolls.delete(n);settleSnap(n,true);}}return any;}
function startRoll(f,q,way){
  press(null);say(f,'pointercancel',targetOf(f)||(f.el.isConnected?f.el:document.documentElement),false);holders.delete(f.id);enter(f,null);
  // both ways at once only where the box can go both ways
  f.roll={el:q.el,x:q.x&&(way==='x'||q.y),y:q.y&&(way==='y'||q.x),sx:q.el.sx||0,sy:q.el.sy||0,fx:f.x,fy:f.y};if(q.x&&q.y){const ax=Math.abs(f.x-f.x0),ay=Math.abs(f.y-f.y0);if(ax>ay*2.2)f.roll.y=false;else if(ay>ax*2.2)f.roll.x=false;}else{f.roll.x=way==='x';f.roll.y=way==='y';}
  fire(q.el,new Event('scrollstart'));
}
function rollBy(f){const r=f.roll;put(r.el,r.sx+(r.x?r.fx-f.x:0),r.sy+(r.y?r.fy-f.y:0));}
function endRoll(f){
  const r=f.roll,l=f.trail,a=l[0],b=l.at(-1),dt=b[0]-a[0],idle=touch.now()-b[0];let vx=0,vy=0;if(dt>8&&idle<90){vx=r.x?-(b[1]-a[1])/dt:0;vy=r.y?-(b[2]-a[2])/dt:0;}
  const cap=v=>Math.max(-7,Math.min(7,v));vx=cap(vx);vy=cap(vy);if(Math.hypot(vx,vy)<.06)vx=vy=0;
  const el=r.el,s=el.look,at=[el.sx||0,el.sy||0];let to=[at[0]+vx*TAU,at[1]+vy*TAU];
  const snap=snapped(el,to[0],to[1],vx,vy);
  if(snap){glide(el,snap[0],snap[1],Math.min(520,220+Math.hypot(snap[0]-at[0],snap[1]-at[1])*.5));return;}
  if(vx||vy)rolls.set(el,{vx,vy,x:at[0],y:at[1],t:touch.now()});else ended(el);touch.moved(false);
}
const TAU=325;
const ended=el=>{fire(el,new Event('scrollend'));};
function glide(el,x,y,time,asked){const r=reachable(el);if(!r)return;x=Math.max(0,Math.min(r.x,x));y=Math.max(0,Math.min(r.y,y));if(Math.abs(x-(el.sx||0))<.5&&Math.abs(y-(el.sy||0))<.5){rolls.delete(el);put(el,x,y);return;}rolls.set(el,{x0:el.sx||0,y0:el.sy||0,x1:x,y1:y,t:touch.now(),time,asked});touch.moved(false);}
/** One step of everything that rolls by itself. */
export function roll(now){
  for(const [el,r] of rolls){
    if(!el.box){rolls.delete(el);continue;}const t=now-r.t;
    if(r.time!==undefined){const k=Math.min(1,Math.max(0,t/r.time)),e=1-(1-k)**3;put(el,r.x0+(r.x1-r.x0)*e,r.y0+(r.y1-r.y0)*e);if(k>=1){rolls.delete(el);ended(el);}continue;}
    const k=1-Math.exp(-Math.max(0,t)/TAU),moved=put(el,r.x+r.vx*TAU*k,r.y+r.vy*TAU*k);if(Math.hypot(r.vx,r.vy)*Math.exp(-t/TAU)<.02||!moved&&t>40){rolls.delete(el);ended(el);}
  }
}
export const rolling=()=>rolls.size>0;
// Places where a list likes to stop.
function snapped(el,x,y,vx,vy){
  const s=el.look,v=s?.snap;if(!v||v==='none'||!el.box)return null;const across=/^(x|both|inline)/.test(v),down=/^(y|both|block)/.test(v),must=/mandatory/.test(v),b=el.box,r=reachable(el),W=b.w-b.bl-b.br,H=b.h-b.bt-b.bb;
  const base=hooks.rect(el),ox=base.x+b.bl-(el.sx||0),oy=base.y+b.bt-(el.sy||0),pad=k=>{const q=s[k];return q===null||q===undefined||q==='auto'?0:len(q,k==='spl'||k==='spr'?W:H);};
  let bx=null,by=null;const go=n=>{for(const k of n.childNodes)if(k.nodeType===1&&k.box&&k.look){const a=k.look.snapAt;if(a&&a!=='none'){const [ay,ax=ay]=a.split(' '),q=hooks.rect(k),l=q.x-ox,t=q.y-oy;
      if(across&&ax!=='none'){const p=Math.max(0,Math.min(r.x,ax==='start'?l-pad('spl')-(k.look.sml||0):ax==='end'?l+q.width-W+pad('spr'):l+q.width/2-(W+pad('spl')-pad('spr'))/2));if(bx===null||Math.abs(p-x)<Math.abs(bx-x))bx=p;}
      if(down&&ay!=='none'){const p=Math.max(0,Math.min(r.y,ay==='start'?t-pad('spt')-(k.look.smt||0):ay==='end'?t+q.height-H+pad('spb'):t+q.height/2-(H+pad('spt')-pad('spb'))/2));if(by===null||Math.abs(p-y)<Math.abs(by-y))by=p;}}
    if(!k.look.snap||k.look.snap==='none')go(k);}};go(el);
  if(bx!==null&&!must&&Math.abs(bx-x)>W*.3)bx=null;if(by!==null&&!must&&Math.abs(by-y)>H*.3)by=null;
  if(bx===null&&by===null)return null;return [bx??Math.max(0,Math.min(r.x,x)),by??Math.max(0,Math.min(r.y,y))];
}
const settleSnap=()=>{};
hooks.scroll=(el,x,y,how,into)=>{
  // A list that is put where it already is asks for nothing, so the page need not be laid out for it now.
  if(!into&&!rolls.has(el)&&(x===null||x===(el.sx||0))&&(y===null||y===(el.sy||0)))return;
  flush();if(into){bring(el,x===null&&typeof how==='object'?how:how);return;}
  if(!el.box)return;x=x===null||x!==x?el.sx||0:x;y=y===null||y!==y?el.sy||0:y;const smooth=how==='smooth'||(!how||how==='auto')&&el.look?.smooth==='smooth';
  if(smooth&&!world.reduced)glide(el,x,y,Math.min(700,250+Math.hypot(x-(el.sx||0),y-(el.sy||0))*.35),true);else{rolls.delete(el);put(el,x,y);}
};
// Scrolls every box around an element until it shows.
function bring(el,o){
  o=o===true||o===undefined||o===null?{block:'start'}:o===false?{block:'end'}:o;const by=o.block||'start',bx=o.inline||'nearest';
  for(let n=el.parentNode;n&&n.nodeType===1;n=n.parentNode){
    const r=reachable(n);if(!r||!(r.x||r.y))continue;const b=n.box,z=hooks.rect(n),q=hooks.rect(el),W=b.w-b.bl-b.br,H=b.h-b.bt-b.bb,to=(how,at,size,view)=>how==='start'?at:how==='end'?at+size-view:how==='center'?at+size/2-view/2:at<0?size>view?at+size-view:at:at+size>view?size>view?at:at+size-view:0;
    const mt=len(el.look?.smt||0,0),ml=len(el.look?.sml||0,0);const dx=to(bx,q.x-z.x-b.bl-(ml||0),q.width+(ml||0),W),dy=to(by,q.y-z.y-b.bt-(mt||0),q.height+(mt||0),H);
    if(Math.abs(dx)>.5||Math.abs(dy)>.5)hooks.scroll(n,(n.sx||0)+dx,(n.sy||0)+dy,o.behavior);
  }
}
/** After the page was laid out again a list may have become shorter. */
export function keepInside(){for(const el of [...held])if(!el.isConnected||!el.sx&&!el.sy)held.delete(el);else if(el.box)put(el,el.sx||0,el.sy||0);}
const held=new Set();   // everything that is scrolled away from its start
/** The wheel of a mouse. */
export function wheel(x,y,dx,dy){const el=hit(x,y);if(!el)return;const f={id:1,x,y,kind:'mouse',first:true};if(!fire(el,eventOf(w.WheelEvent,'wheel',f,{deltaX:dx,deltaY:dy})))return;const way=Math.abs(dx)>Math.abs(dy)?'x':'y',q=roads(el).find(q=>q[way]&&room(q.el,way,way==='x'?dx:dy));if(q)put(q.el,(q.el.sx||0)+dx,(q.el.sy||0)+dy);}

// ---- the focus and the keyboard
const typed=el=>el&&(el.localName==='textarea'||el.localName==='input'&&/^(text|password|search|email|tel|number|url)$/.test(el.type))&&!el.readOnly&&!el.disabled;
let keys=false;
hooks.focus=(el,on,o={})=>{
  const old=document.focused||null;
  if(on){
    if(!el.isConnected||el.disabled||old===el&&!o.byTouch)return;if(!canFocus(el)&&!el.attrs.has('tabindex')&&!(el.localName==='dialog'))return;
    if(old!==el){if(old)leave(old,el);document.focused=el;el.mark(STATES.focus,true);if(typed(el)||keys&&!o.byTouch)el.mark(STATES['focus-visible'],true);el.was=el.value;fire(el,new FocusEvent('focus',{relatedTarget:old}));fire(el,new FocusEvent('focusin',{bubbles:true,relatedTarget:old}));}
    if(!o.preventScroll&&old!==el)bring(el,{block:'nearest'});
  }else{if(old!==el)return;document.focused=null;leave(el,null);}
  board();
};
function leave(el,to){el.mark(STATES.focus,false);el.mark(STATES['focus-visible'],false);if(typed(el)&&el.was!==undefined&&el.was!==el.value)fire(el,new Event('change',{bubbles:true}));el.was=undefined;if(document.focused===el)document.focused=null;fire(el,new FocusEvent('blur',{relatedTarget:to}));fire(el,new FocusEvent('focusout',{bubbles:true,relatedTarget:to}));}
let shown=null;
// The keyboard of the phone follows the focus.
function board(){const el=document.focused&&typed(document.focused)?document.focused:null;if(el===shown)return;shown=el;touch.later(()=>{if(shown!==el)return;if(el)__type(1,el.value,el.selectionStart|0,el.selectionEnd|0,el.localName==='textarea'?'lines':el.attrs.get('inputmode')||el.type,el.maxLength,el.attrs.get('enterkeyhint')||'',el.placeholder);else __type(0,'',0,0,'',-1,'','');});}
/** The words the phone's keyboard holds now. */
export function written(text,a,b){
  const el=shown;if(!el)return;const max=el.maxLength;if(max>=0&&text.length>max)text=text.slice(0,max);if(el.localName!=='textarea')text=text.replace(/[\r\n]+/g,' ');
  const old=el.value;if(old===text){if(el.selectionStart!==a||el.selectionEnd!==b){el.selectionStart=a;el.selectionEnd=b;hooks.value(el);}return;}
  if(!fire(el,new InputEvent('beforeinput',{bubbles:true,cancelable:true,inputType:text.length<old.length?'deleteContentBackward':'insertText'}))){__type(2,old,old.length,old.length,'',-1,'','');return;}
  el.value=text;el.selectionStart=a;el.selectionEnd=b;const n=text.length-old.length;fire(el,new InputEvent('input',{bubbles:true,inputType:n<0?'deleteContentBackward':'insertText',data:n>0?text.slice(Math.max(0,b-n),b):null}));if(el.value!==text)__type(2,el.value,el.value.length,el.value.length,'',-1,'','');
}
/** A key. Letters go through `written`, this is for Enter, Escape and the arrows. */
export function key(name,code=name,down=true,more={}){
  keys=true;const el=document.activeElement||document.body,e=new KeyboardEvent(down?'keydown':'keyup',{key:name,code,bubbles:true,cancelable:true,...more});if(!fire(el,e)||!down)return;
  if(name==='Enter'){if(el.localName==='input'){if(el.was!==undefined&&el.was!==el.value){el.was=el.value;fire(el,new Event('change',{bubbles:true}));}const f=el.form,b=f?.querySelectorAll('button,input[type=submit]').find(q=>q.type==='submit');if(f)b&&!b.disabled?click(b,mouse,0):b||f.requestSubmit();}else if(el.act)click(el,mouse,0);}
  else if(name===' '&&el.localName==='button')click(el,mouse,0);
}
export function closed(){ // the keyboard was put away by the person
  const el=shown;shown=null;if(el&&document.focused===el)hooks.focus(el,false);
}
// where in the words the finger fell
function caretTo(el,f){
  if(!typed(el)||document.focused!==el||!el.box?.spot)return;const r=hooks.rect(el),i=el.box.spot(f.x-r.x,f.y-r.y);if(el.selectionStart===i&&el.selectionEnd===i)return;
  el.selectionStart=el.selectionEnd=i;hooks.value(el);if(shown===el)__type(2,el.value,i,i,'',-1,'','');
}
