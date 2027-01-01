// Says in plain rows what a part of the page shows: plates, words, signs, pictures and lists, and where each of them
// stands. Unity puts up its own parts from these rows (Assets/Ui/Mirror.cs, public/unity-mirror.js), so the page need not
// paint them. The numbers come straight from the boxes of the layout.
import {hooks,document} from './node.js';
import {len,mul,matrix} from './values.js';
import {fitBox,shapes} from './svg.js';
import {isPart} from './box.js';
import {Ink} from './ink.js';

const FIELD='\x1f',ROW='\x1e',names=new WeakMap(),named=new Map(),signs=new Map();let count=0,pass=0;
const SKIP=new Set(['unitySheet']);
const nameOf=el=>{let k=names.get(el);if(!k){k='k'+ ++count;names.set(el,k);named.set(k,new WeakRef(el));if(count%2000===0)for(const [n,r] of named)if(!r.deref()?.isConnected)named.delete(n);}return k;};
const n1=v=>Math.round(v*10)/10;
const hue=c=>{const r=(c>>>16&255)/255,g=(c>>>8&255)/255,b=(c&255)/255,M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m,l=(M+m)/2;return {h:d?(M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4)*60:0,s:M?d/M:0,l,a:c>>>24};};
const gradientOf=s=>s.bgImage?.find(i=>i&&i.stops)||null;
const coatOf=s=>{const g=gradientOf(s),c=g?.stops.filter(q=>q.c!==undefined&&q.c>>>24>90);return c?.length?c[c.length>>1].c:s.bg>>>24>60?s.bg:0;};
const sheetOf=s=>s.bgImage?.find(i=>i&&i.t==='url')||null;
const pressed=el=>el.nodeType===1&&(/^(button|a|label|summary)$/.test(el.localName)||el.attrs.has('data-do')||el.onclick);
const light=b=>{for(const k of b.kids||[]){if(k.kind==='text')continue;if(k.replaced&&k.w*k.h>1500||k.s&&sheetOf(k.s)&&k.w*k.h>900)return true;if(light(k))return true;}return false;};

// ---- what a plate is made of
function plate(b,el,press,hud){
  const s=b.s,c=coatOf(s),q=c?hue(c):null,edge=s.bt>.4&&s.bb>.4&&s.bl>.4&&(s.btc==='currentcolor'||s.btc>>>24>40),on=el.getAttribute('aria-pressed')==='true'||el.getAttribute('aria-selected')==='true'||el.getAttribute('aria-current')==='true';
  if(el.localName==='header'||/\bmodal-head\b/.test(el.className))return '';const ring=press&&b.w<56&&Math.abs(b.w-b.h)<2&&radius(b)>b.w/2-2;
  const yellow=q&&q.h>28&&q.h<58&&q.s>.42&&q.l>.45,red=q&&(q.h>330||q.h<20)&&q.s>.5&&q.l>.35&&q.l<.8,green=q&&q.h>90&&q.h<185&&q.s>.45&&q.l<.6;
  if(press){
    if(!q&&!edge)return on?'chosen':'';const big=light(b)&&b.h>70;if(ring&&!yellow&&!red)return on?'chosen':'pill';
    if(hud&&!big)return on?'chosen':yellow?'gold':red?'rose':'pill';
    return big?on?'cardOn':'card':on?'chosen':yellow||/\bgo\b/.test(el.className)?'gold':red?'rose':green?'jade':'plum';
  }
  if(!q&&!edge)return '';
  if(b.h<=17&&b.w>40)return el.children.length?'dark':'bar';
  if(b.h<=34&&b.w<170)return !q?'':yellow?'spark':red?'dot':green?'leaf':'pill';
  return light(b)&&b.h>60&&!b.kids.some(k=>k.el&&pressed(k.el))&&b.w*b.h<60000?'card':'well';
}
function picture(out,d,b,x,y){
  const i=sheetOf(b.s),k=b.s.bgImage.indexOf(i),at=(l,d)=>l?l[k%l.length]:d,z=at(b.s.bgSize,['auto','auto']),px=at(b.s.bgX,0),py=at(b.s.bgY,0),p=v=>v?.f?[0,n1(v.f(0))]:v&&typeof v==='object'?[v.p||0,v.x||0]:[0,+v||0],w=b.w-b.bl-b.br,h=b.h-b.bt-b.bb;
  const m=typeof z==='string'?z:'size',bw=m==='size'&&z[0]!=='auto'?len(z[0],w):0,bh=m==='size'&&z[1]!=='auto'?len(z[1],h):0;
  out.push([d,'p',n1(x+b.bl),n1(y+b.bt),n1(w),n1(h),file(i.url),m,n1(bw),n1(bh),...p(px),...p(py),Math.round(radius(b))].join(FIELD));
}
const radius=b=>{const r=b.s.rtl;const v=Array.isArray(r)?r[0]:r;return Math.min(b.w/2,b.h/2,v?len(v,b.w):0);};
const file=u=>{u=String(u);if(/^(data|blob):/.test(u))return u;return u.replace(/^https?:\/\/[^/]+\/[^/]+\//,'').replace(/^(\.\/|\/)/,'').replace(/[?#].*$/,'');};

// ---- signs: each is drawn once, white when it has one colour, which Unity then chooses
function signOf(el,b,draw){
  const colours=new Set(),look=(k)=>k.look;
  const seek=e=>{for(const k of e.children){const s=k.look;if(!s||s.display==='none')continue;if(/^(path|circle|rect|line|ellipse|poly)/.test(k.localName)){if(s.fill!==null)colours.add(s.fill);if(s.stroke!==null)colours.add(s.stroke);}seek(k);}};
  seek(el);const mono=colours.size<2,one=[...colours][0],W=Math.max(1,b.w-b.bl-b.br-b.pl-b.pr),H=Math.max(1,b.h-b.bt-b.bb-b.pt-b.pb);
  const key='sign/'+Math.round(W)+'x'+Math.round(H)+(mono?'':[...colours].join())+el.outerHTML;let id=signs.get(key);
  if(!id){
    signs.set(key,id='sign/m'+signs.size);const o=new Ink(256),f=fitBox(el,W,H),white=k=>{const s=look(k);if(!mono||!s)return s;const q=Object.create(s);if(s.fill!==null)q.fill=0xffffffff|0;if(s.stroke!==null)q.stroke=0xffffffff|0;return q;};
    o.ints(3).op(6,...f.m);shapes(o,el,el,white,f.vw,f.vh,[f.m[0],f.m[3]]);o.ints(4);draw(id,{width:W,height:H,bitmap:{words:o.cut(),w:W,h:H}},W,H);
  }
  return [id,mono&&typeof one==='number'?one>>>0:0];
}

// ---- the walk
function place(b){if(b.mirrorAt===pass)return;b.mirrorAt=pass;const up=b.base||b.parent;if(!up||b===root){b.mx=b===root?0:b.x;b.my=b===root?0:b.y;return;}place(up);b.mx=up.mx+b.x;b.my=up.my+b.y;}
let root=null;
function words(out,d,b,x,y,inside){
  const s=b.s,in0=b.bl+b.pl,cw=b.w-b.bl-b.br-b.pl-b.pr,cut=b.cut||0;let n=0;
  for(const l of b.lines){
    n++;if(cut&&n>cut)break;let run=null;const put=()=>{if(!run)return;const t=run.t.replace(/\s+/g,' ').trim();if(t){const f=run.f,w=run.r-run.x,tight=cut===n&&b.lines.length>cut||s.textOverflow==='ellipsis'&&w>cw+.5;out.push([d,'t',n1(x+run.x),n1(y+l.y),n1(tight?cw:w),n1(l.h),n1(f.size),run.s.fontWeight,run.s.color>>>0,tight?1:lean(run)?2:0,t+(cut===n&&b.lines.length>cut?'…':'')].join(FIELD));}run=null;};
    const first=l.parts.find(p=>p.text||p.box),lastly=l.parts.findLast(p=>p.text||p.box),lean=run=>{const a=(first?.x??in0)-in0,z=in0+cw-(lastly?lastly.x+lastly.w:cw);return Math.abs(a)<2&&(z>3||!inside)};
    for(const p of l.parts){
      if(p.box||!p.text){if(p.box)put();continue;}const q=p.c?p.c.s:s;if(q.visibility!=='visible')continue;
      if(run&&run.s.color===q.color&&run.f.size===p.f.size&&run.s.fontWeight===q.fontWeight&&p.x-run.r<p.f.size){if(p.x-run.r>p.f.size*.12&&!run.t.endsWith(' '))run.t+=' ';run.t+=p.text;run.r=p.x+p.w;}else{put();run={x:p.x,r:p.x+p.w,t:p.text,f:p.f,s:q};}
    }
    put();
  }
}
function visit(out,d,b,ox,oy,o,inside=false){
  if(b.kind==='text'||b.kind==='break')return;place(b);const s=b.s,el=b.el&&!isPart(b.el)?b.el:null;if(b.el&&!el)return;
  const solid=b===root||el&&el.parentNode===root.el?1:s.opacity; // a window hides what is in it, for Unity to show
  if(s.visibility!=='visible'||solid<.04)return;let x=b.mx-ox,y=b.my-oy,deep=d,still=null;
  if(el&&b!==root&&b.kind!=='inline'){
    if(el.localName==='svg'){const [id,c]=signOf(el,b,o.draw),disc=coatOf(s);if(disc&&b.w>1){out.push([d,'b',n1(x),n1(y),n1(b.w),n1(b.h),'tint'+(disc>>>0),'',Math.round(radius(b)),'',1].join(FIELD));d++;x=y=0;}if(b.w>1)out.push([d,'g',n1(x+b.bl+b.pl),n1(y+b.bt+b.pt),n1(b.w-b.bl-b.br-b.pl-b.pr),n1(b.h-b.bt-b.bb-b.pt-b.pb),'live:'+id,c].join(FIELD));return;}
    if(el.localName==='canvas'){if(SKIP.has(el.id))return;out.push([d,'c',n1(x),n1(y),n1(b.w),n1(b.h),nameOf(el)].join(FIELD));o.canvases.push([el,nameOf(el)]);return;}
    if(el.localName==='progress'){const r=Math.min(1,Math.max(0,(+el.getAttribute('value')||0)/(+el.getAttribute('max')||1)));out.push([d,'b',n1(x),n1(y),n1(b.w),n1(b.h),'dark','',5,'',1].join(FIELD));if(r>0)out.push([d+1,'b',0,0,n1(Math.max(b.h,b.w*r)),n1(b.h),'bar','',5,'',1].join(FIELD));return;}
    if(el.localName==='img'){out.push([d,'p',n1(x),n1(y),n1(b.w),n1(b.h),file(el.currentSrc||el.src||''),s.fit==='cover'?'cover':'contain',0,0,0,0,0,0,Math.round(radius(b))].join(FIELD));return;}
    if(el.type==='range'){const lo=+el.min||0,hi=+(el.max||100);out.push([d,'r',n1(x),n1(y),n1(b.w),n1(b.h),nameOf(el),Math.round((+el.value-lo)/(hi-lo||1)*1000)/1000].join(FIELD));return;}
    if(/^(checkbox|radio)$/.test(el.type)){out.push([d,'k',n1(x),n1(y),n1(b.w),n1(b.h),nameOf(el),el.checked?1:0].join(FIELD));return;}
    if(/^(input|textarea)$/.test(el.localName)){out.push([d,'i',n1(x),n1(y),n1(b.w),n1(b.h),nameOf(el),n1(s.fontSize),document.activeElement===el?1:0,el.type==='password'?'•'.repeat((el.value||'').length):el.value||'',el.getAttribute('placeholder')||''].join(FIELD));return;}
  }
  const own=b!==root||el&&pressed(el),press=el&&own&&pressed(el),look=el&&own?plate(b,el,press,o.hud):'',pic=el&&b.s.bgImage&&sheetOf(s);
  if(b.kind!=='inline'||look||press){
    const on=el&&/^(true)$/.test(el.getAttribute('aria-pressed')||'');
    if(look||press||solid<.95&&own){out.push([d,'b',n1(x),n1(y),n1(b.w),n1(b.h),look,press?nameOf(el):'',Math.round(radius(b)),(el.disabled||el.getAttribute('aria-disabled')==='true'?'d':'')+(on?'o':'')+(s.ox!=='visible'||s.oy!=='visible'?'c':''),n1(solid)].join(FIELD));deep=d+1;ox=b.mx;oy=b.my;x=y=0;}
    if(pic&&b.w>2)picture(out,deep,b,x,y);
  }
  // A list that goes on past its edge: what is in it is told whole.
  if(el&&(/auto|scroll/.test(s.oy)||/auto|scroll/.test(s.ox))&&b.kids){
    const cw=Math.max(el.scrollWidth,b.w-b.bl-b.br),ch=Math.max(el.scrollHeight,b.h-b.bt-b.bb),along=/auto|scroll/.test(s.oy)&&ch>b.h-b.bt-b.bb+2,across=/auto|scroll/.test(s.ox)&&cw>b.w-b.bl-b.br+2;
    if(along||across){
      // What sticks to an edge stands still beside the list.
      let t=0,u=0;if(along)for(const k of b.kids)if(k.el&&!isPart(k.el)&&k.s.position==='sticky'&&k.w>b.w*.8){place(k);if(k.s.top!=='auto'&&k.my-b.my<=t+2){t=k.my-b.my+k.h;(still||=[]).push(k);}else if(k.s.bottom!=='auto'&&k.my+k.h-b.my>=ch-u-2){u+=k.h;(still||=[]).push(k);k.mirrorLow=b.h-u;}}
      if(still)for(const k of still){const low=k.mirrorLow;k.mirrorLow=undefined;visit(out,deep,k,ox,low===undefined?oy:oy+(k.my-b.my)-low,o);}
      out.push([deep,'s',n1(x),n1(y+t),n1(b.w),n1(b.h-t-u),nameOf(el),n1(across?cw:b.w),n1((along?ch:b.h)-t-u),n1(el.sx||0),n1(el.sy||0)].join(FIELD));deep++;ox=b.mx;oy=b.my+t;x=y=0;
    }
  }
  if(b.lines)words(out,deep,b,b.mx-ox,b.my-oy,inside||press);
  const flow=[],free=[];for(const k of b.kids||[]){if(k.kind==='text'||k.kind==='break'||still?.includes(k))continue;(k.s.position!=='static'&&k.kind!=='text'?free:flow).push(k);}
  free.sort((p,q)=>(p.s.z==='auto'?0:p.s.z)-(q.s.z==='auto'?0:q.s.z));const low=free.filter(k=>k.s.z<0);
  for(const k of [...low,...flow,...free.filter(k=>!(k.s.z<0))])visit(out,deep,k,ox,oy,o,inside||press);
}
/** Rows for what stands in an element, and its place on the screen. Nothing when it does not show. */
export function mirror(el,o){
  const r=hooks.rect(el),b=el.box;if(!b||el.hidden||r.width<1||r.height<1||b.s.visibility!=='visible')return null;
  root=b;pass++;place(b);const out=[],own={canvases:[],...o},c=coatOf(b.s);
  const [x,y]=toPage(b);if(!o.place)visit(out,0,b,b.mx,b.my,own);
  return {at:[n1(x),n1(y),n1(b.w),n1(b.h)],coat:!!c,round:Math.round(radius(b)),rows:out.join(ROW),canvases:own.canvases};
}
// Where a box stands when nothing moves it for a moment, such as the way in: the looks before any animation.
function toPage(b){
  let m=[1,0,0,1,0,0];const up=[];for(let n=b;n;n=n.base||n.parent)up.push(n);
  for(let i=up.length-1;i>=0;i--){const n=up[i],p=up[i+1];let x=n.x,y=n.y;if(p?.el&&!isPart(p.el)&&p.base){x-=p.el.sx||0;y-=p.el.sy||0;}m=mul(m,[1,0,0,1,x,y]);const t=n.kind!=='text'&&n.kind!=='inline'&&matrix(n.el?.look0||n.s,n.w,n.h);if(t)m=mul(m,t);}
  return [m[4],m[5]];
}
export const partOf=name=>named.get(name)?.deref()||null;
