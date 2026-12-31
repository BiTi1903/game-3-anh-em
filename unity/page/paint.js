// What to draw, in which order, and on which sheets of glass. Things that move on their own get a sheet of their own,
// so moving them costs nothing but a new place on the screen.
import {document,hooks} from './node.js';
import {len,matrix,mul} from './values.js';
import {world,backdropOf,partOf} from './style.js';
import {outOfFlow,isPart} from './box.js';
import {face,letters} from './text.js';
import {reachOf,laid} from './layout.js';
import {Ink} from './ink.js';
import * as F from './fill.js';
import {fitBox,shapes} from './svg.js';
import {drift} from './move.js';
import {top,toScreen,stale} from './page.js';

const I=[1,0,0,1,0,0],same=(a,b)=>a===b||a&&b&&a.length===b.length&&a.every((v,i)=>Math.abs(v-b[i])<1e-4);
const T=(x,y)=>[1,0,0,1,x,y],by=(m,x,y)=>m?[m[0],m[1],m[2],m[3],m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]:T(x,y);
export const place=(m,b)=>{ // a box of four numbers seen through a matrix
  if(!m)return b;const [l,t,r,d]=b;if(!m[1]&&!m[2]&&m[0]>0&&m[3]>0)return [m[0]*l+m[4],m[3]*t+m[5],m[0]*r+m[4],m[3]*d+m[5]];
  let L=Infinity,U=Infinity,R=-Infinity,D=-Infinity;for(const [x,y] of [[l,t],[r,t],[l,d],[r,d]]){const X=m[0]*x+m[2]*y+m[4],Y=m[1]*x+m[3]*y+m[5];L=Math.min(L,X);R=Math.max(R,X);U=Math.min(U,Y);D=Math.max(D,Y);}return [L,U,R,D];};
const meet=(a,b)=>[Math.max(a[0],b[0]),Math.max(a[1],b[1]),Math.min(a[2],b[2]),Math.min(a[3],b[3])],empty=b=>!(b[2]>b[0])||!(b[3]>b[1]),join=(a,b)=>a?[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[2],b[2]),Math.max(a[3],b[3])]:b;
const touch=(a,b)=>a[0]<b[2]&&b[0]<a[2]&&a[1]<b[3]&&b[1]<a[3];

// ---- pieces of drawing, kept while nothing about them changes
let pieces=1;
class Piece{constructor(words,b){this.id=pieces++;this.words=words;this.b=b;this.sent=false;}}
const ink=new Ink(4096);
const finish=b=>ink.n?new Piece(ink.cut(),b):null;
export const outside={canvas:()=>null,view:()=>false,value:null};
let R=1;
const snap=(v,f)=>Math.round((v+f)*R)/R-f;   // edges fall between the dots of the screen
function edgesOf(b,fx,fy){
  const s=b.s,x=snap(0,fx),y=snap(0,fy),w=snap(b.w,fx)-x,h=snap(b.h,fy)-y;
  return {x,y,w,h,bt:b.bt,br:b.br,bb:b.bb,bl:b.bl,pt:b.pt,pr:b.pr,pb:b.pb,pl:b.pl,r:F.corners(s,b.w,b.h)};
}
const FULL=s=>s.bg>>>24||s.bgImage||s.shadow||s.bt||s.br||s.bb||s.bl;
const hasTextFill=s=>s.bgClip&&s.bgClip.includes('text');
function backPiece(b,fx,fy){
  const s=b.s;if(!FULL(s)||hasTextFill(s)||b.el?.localName==='input'&&/^(range|checkbox|radio)$/.test(b.el.type)&&s.appearance!=='none')return null; // a slider or a tick box has only its own look, as in a browser
  const key=`${s.id}|${b.w}|${b.h}|${fx}|${fy}|${R}|${pictureAge(s)}`;if(b.backKey===key)return b.back;b.backKey=key;
  ink.clear();const g=edgesOf(b,fx,fy);if(s.shadow)F.shadowsOut(ink,s,g);F.background(ink,s,g);if(s.shadow)F.shadowsIn(ink,s,g);F.border(ink,s,g);
  let e=0;if(s.shadow)for(const q of s.shadow)if(!q.inset)e=Math.max(e,q.blur*1.5+Math.max(0,q.spread)+Math.max(Math.abs(q.x),Math.abs(q.y)));
  return b.back=finish([g.x-e,g.y-e,g.x+g.w+e,g.y+g.h+e]);
}
export let pictureTime=1;export const picturesChanged=()=>{pictureTime++;};
const pictureAge=s=>(s.bgImage?.some(i=>i?.t==='url')||s.maskImage?.some(i=>i?.t==='url'))?pictureTime:0;
function linePiece(b,fx,fy){ // the outline around it
  const s=b.s;if(!(s.outlineWidth>0)||s.outlineStyle==='none')return null;const key=`${s.id}|${b.w}|${b.h}|${fx}|${fy}|${R}`;if(b.ringKey===key)return b.ring;b.ringKey=key;ink.clear();const g=edgesOf(b,fx,fy);F.outline(ink,s,g);const e=s.outlineWidth+Math.max(0,s.outlineOffset);return b.ring=finish([-e-1,-e-1,b.w+e+1,b.h+e+1]);
}

// ---- words
const colourOf=(s,v)=>v==='currentcolor'?s.color:v;
function say(o,s,f,t,x,y,w){
  const c=colourOf(s,s.fillText)|0,line=s.strokeText>0?colourOf(s,s.strokeColor):0,write=op=>{o.ints(op,f.font.id).num(f.size,f.apart,x,y).text(t);};
  const F_=()=>{if(c>>>24){o.ints(30,0,c);write(50);}},S_=()=>{if(line>>>24){o.ints(30,1,line|0,40).num(s.strokeText).ints(0,0).num(4);write(51);}};
  if(s.textShadow)for(let k=s.textShadow.length-1;k>=0;k--){const q=s.textShadow[k];o.ints(43,q.c|0).num(q.blur,q.x,q.y);if(line>>>24){o.ints(30,1,0xff000000|0,40).num(s.strokeText).ints(0,0).num(4);write(51);}else{o.ints(30,0,0xff000000|0);write(50);}o.ints(43,0).num(0,0,0);}
  if(/^stroke/.test(s.paintOrder)){S_();F_();}else{F_();S_();}
  const u=s.lineUnder;if(u)for(const d of u){const th=Math.max(1/R,d.width==='auto'?f.size*.0505:len(d.width,f.size)),at=d.kind==='line-through'?y-f.up*.3:d.kind==='overline'?y-f.up:y+(d.off==='auto'?f.size*.1:len(d.off,f.size))+0;o.ints(30,0,d.c|0);o.op(62,x,snap(at,0),w,Math.round(th*R)/R||1/R);}
}
// underlines reach into everything inside
function underOf(b){ // who decorates the words of this box
  let l=null;for(let n=b;n;n=n.parent){const s=n.s;if(n.kind==='text')continue;if(s.underline&&s.underline!=='none'&&n.el!==null)for(const k of s.underline.split(' '))(l||=[]).push({kind:k,c:s.underlineColor,off:s.underlineOffset,width:s.underlineWidth});if(outOfFlow(s)||/^inline-/.test(s.shown)||n.kind==='flex')break;}
  return l;
}
// Letters keep the look of their own text, which may take another colour without a new place.
const inksOf=b=>{let k='';if(b.kids?.length>1||b.kids?.[0]?.kind==='inline')for(const l of b.lines)for(const p of l.parts)if(p.c)k+=p.c.s.id+',';return k;};
function wordsPiece(b,fx,fy,cut){
  const s=b.s,key=`${s.id}|${fx}|${fy}|${b.w}|${R}|${inksOf(b)}|${cut||0}`;if(b.wordsFor===b.lines&&b.wordsKey===key&&!hasTextFill(s))return b.wordsPiece;
  b.wordsFor=b.lines;b.wordsKey=key;for(const l of b.lines)for(const p of l.parts)if(p.c)p.s=p.c.s;
  ink.clear();let L=Infinity,U=Infinity,D=-Infinity,M=-Infinity;const cw=b.w-b.bl-b.br-b.pl-b.pr,left=b.bl+b.pl,dots=s.textOverflow==='ellipsis'&&s.ox!=='visible';
  const u=underOf(b);let n=0;
  for(const l of b.lines){
    n++;if(cut&&n>cut)break;const trim=dots&&l.w>cw+.5||cut&&n===cut&&b.lines.length>cut;let room=trim?left+cw:Infinity,ended=false;
    for(const p of l.parts){
      if(ended||p.box||!p.text)continue;const q=p.s;if(q.visibility!=='visible')continue;let t=p.text,w=p.w;const f=p.f;
      if(trim){const e=f.font.wide('…')*f.size,last=p===l.parts.findLast(x=>x.text);if(p.x+w>room-(last&&!cut?0:e)+.02||cut&&last){const g=letters(t);let k=0,x=0;while(k<g.length){const nw=f.font.wide(g.slice(0,k+1).join(''))*f.size+f.apart*(k+1);if(p.x+nw+e>room+.02)break;x=nw;k++;}t=g.slice(0,k).join('').trimEnd()+'…';w=x+e;ended=true;}}
      if(!t.trim()&&!u)continue;const ux=q.lineUnder;q.lineUnder=p.s===s?u:underOf2(b,p,u);say(ink,q,f,t,p.x,p.y,w);q.lineUnder=ux;
      let e=2+q.strokeText;if(q.textShadow)for(const z of q.textShadow)e=Math.max(e,z.blur*1.5+Math.max(Math.abs(z.x),Math.abs(z.y))+q.strokeText);L=Math.min(L,p.x-e-f.size*.1);M=Math.max(M,p.x+w+e+f.size*.1);U=Math.min(U,p.y-f.up-e);D=Math.max(D,p.y+f.down+e);
    }
  }
  return b.wordsPiece=finish([L,U,M,D]);
}
const underOf2=(b,p,u)=>{const find=k=>{for(const c of k||[]){if(c.kind==='text'&&c.s===p.s&&c.parent.kind==='inline')return c;if(c.kind==='inline'){const r=find(c.kids);if(r)return r;}}return null;};const c=find(b.kids);return c?underOf(c.parent):u;};

// ---- things that draw themselves: pictures, canvases, signs, fields
function insides(b){const s=b.s;return [b.bl+b.pl,b.bt+b.pt,b.w-b.bl-b.br-b.pl-b.pr,b.h-b.bt-b.bb-b.pt-b.pb];}
function fitted(s,w,h,nw,nh){let W=w,H=h;if(s.fit==='contain'||s.fit==='scale-down'){const k=Math.min(w/nw,h/nh,s.fit==='scale-down'?1:Infinity);W=nw*k;H=nh*k;}else if(s.fit==='cover'){const k=Math.max(w/nw,h/nh);W=nw*k;H=nh*k;}else if(s.fit==='none'){W=nw;H=nh;}return [len(s.fitAt[0],w-W),len(s.fitAt[1],h-H),W,H];}
function selfPiece(b,fx,fy){
  const el=b.el,s=b.s,t=el.localName,[x,y,w,h]=insides(b);if(!(w>0)||!(h>0))return null;
  if(t==='svg'){
    const key=`${s.id}|${w}|${h}|${R}`;if(el.drawn&&b.selfKey===key&&el.drawnBox===b)return b.self;b.selfKey=key;el.drawnBox=b;el.drawn=true;ink.clear();const f=fitBox(el,w,h);ink.ints(3).op(6,...by(f.m.slice(),0,0).map((v,i)=>i===4?v+x:i===5?v+y:v));shapes(ink,el,el,k=>k.look,f.vw,f.vh,[f.m[0],f.m[3]]);ink.ints(4);if(ink.n<10)return b.self=null;const e=s.ox==='visible'?Math.max(w,h)*.5:0;return b.self=new Piece(ink.cut(),[x-e,y-e,x+w+e,y+h+e]);
  }
  if(t==='img'){
    const p=F.pictures.get(el.currentSrc||el.src||'');const key=`${s.id}|${w}|${h}|${p?.id}|${p?.w}|${R}|${fx}|${fy}`;if(b.selfKey===key)return b.self;b.selfKey=key;ink.clear();if(!p?.w)return b.self=null;
    const [dx,dy,W,H]=fitted(s,w,h,el.naturalWidth||p.w,el.naturalHeight||p.h),x0=snap(x+dx,fx),y0=snap(y+dy,fy);const over=W>w+.5||H>h+.5||s.fit==='cover';if(over)ink.ints(3).op(23,snap(x,fx),snap(y,fy),snap(x+w,fx)-snap(x,fx),snap(y+h,fy)-snap(y,fy));F.picture(ink,p,x0,y0,snap(x+dx+W,fx)-x0,snap(y+dy+H,fy)-y0);if(over)ink.ints(4);return b.self=finish([x-1,y-1,x+w+1,y+h+1]);
  }
  if(t==='canvas'){
    const c=outside.canvas(el);if(!c)return null;const key=`${s.id}|${w}|${h}|${c.id}|${c.version}|${R}`;if(b.selfKey===key)return b.self;b.selfKey=key;ink.clear();const [dx,dy,W,H]=fitted(s,w,h,c.w,c.h);ink.ints(42,s.pixels==='pixelated'?0:1);const over=W>w+.5||H>h+.5;if(over)ink.ints(3).op(23,x,y,w,h);ink.ints(60,1,c.id).num(0,0,c.w,c.h,x+dx,y+dy,W,H);if(over)ink.ints(4);return b.self=finish([x,y,x+w,y+h]);
  }
  return fieldPiece(b,x,y,w,h);
}
const dim=(c,k)=>((Math.round((c>>>24)*k)<<24)|(c&0xffffff))>>>0;
function fieldPiece(b,x,y,w,h){
  const el=b.el,s=b.s,t=el.localName,f=face(s),state=el.state||0,key=`${s.id}|${w}|${h}|${el.value}|${el.checked}|${state}|${el.attrs.get('placeholder')}|${el.selectionStart},${el.selectionEnd}|${outside.blink?.(el)||0}|${el.sx||0},${el.sy||0}|${R}|${el.attrs.get('max')}`;if(b.selfKey===key)return b.self;b.selfKey=key;ink.clear();
  const accent=s.accent==='auto'?0xff1a73e8:s.accent;
  if(t==='progress'){
    // The browser shows the page's own bar only when nothing asks for the machine's look, and both then sit inside each other.
    const v=Math.max(0,el.position),bar=partOf(el,'bar',s),fill=partOf(el,'fill',bar||s),part=(q,X,Y,W,H)=>{if(!(W>0)||!q)return;F.background(ink,q,{x:X,y:Y,w:W,h:H,bt:0,br:0,bb:0,bl:0,pt:0,pr:0,pb:0,pl:0,r:F.corners(q,W,H)});};
    if(s.appearance!=='none'){const r=Math.min(h/2,4),q=[r,r,r,r,r,r,r,r];ink.ints(30,0,0xffefefef|0);F.round(ink.ints(74),x,y,w,h,q);if(v>0){ink.ints(30,0,accent|0);F.round(ink.ints(74),x,y,w*v,h,q);}}
    else{part(bar,x,y,w,h);part(fill,x,y,w*v,h);}
    return b.self=finish([x,y,x+w,y+h]);
  }
  if(t==='input'){const k=el.type;
    if(k==='checkbox'||k==='radio'){if(s.appearance==='none')return b.self=null;const r=k==='radio'?w/2:Math.min(2,w/6),q=[r,r,r,r,r,r,r,r];if(el.checked){ink.ints(30,0,accent|0);F.round(ink.ints(74),x,y,w,h,q);if(k==='radio'){ink.ints(30,0,-1);F.round(ink.ints(74),x+w*.12,y+h*.12,w*.76,h*.76,q.map(v=>v*.76));ink.ints(30,0,accent|0);F.round(ink.ints(74),x+w*.24,y+h*.24,w*.52,h*.52,q.map(v=>v*.52));}else ink.ints(30,1,-1,40).num(w*.14).ints(0,0).num(4).ints(10).op(11,x+w*.2,y+h*.52).op(12,x+w*.42,y+h*.73).op(12,x+w*.8,y+h*.28).ints(22);}else{ink.ints(30,0,0xff767676|0);F.round(ink.ints(74),x,y,w,h,q);ink.ints(30,0,-1);F.round(ink.ints(74),x+1,y+1,w-2,h-2,q.map(v=>Math.max(0,v-1)));}return b.self=finish([x,y,x+w,y+h]);}
    if(k==='range'){const lo=+(el.attrs.get('min')??0),hi=+(el.attrs.get('max')??100),v=hi>lo?(Math.min(hi,Math.max(lo,+el.value))-lo)/(hi-lo):0,r=8,cy=y+h/2,cx=x+r+v*(w-2*r);const bar=(a,z,c)=>{ink.ints(30,0,c|0);F.round(ink.ints(74),a,cy-2,Math.max(0,z-a),4,[2,2,2,2,2,2,2,2]);};if(s.appearance!=='none'){bar(x,x+w,0xffefefef);bar(x,cx,accent);}ink.ints(30,0,accent|0);F.round(ink.ints(74),cx-r,cy-r,2*r,2*r,[r,r,r,r,r,r,r,r]);return b.self=finish([x-4,y-8,x+w+4,y+h+8]);}
  }
  // letters typed into a field
  const area=t==='textarea';let v=String(el.value??''),hint=!v&&t!=='select';if(hint)v=el.attrs.get('placeholder')||'';if(t==='select')v=el.selectedOptions?.[0]?.textContent.trim()||'';if(t==='input'&&el.type==='password'&&!hint)v='•'.repeat(letters(v).length);
  const c=hint?(el.matched?.placeholder?placeholderColour(el,s):0xff757575):s.color,q=Object.create(s,{color:{value:c},fillText:{value:'currentcolor'},textShadow:{value:null}}),rows=area?fold(v,f,w):[v];
  ink.ints(3).op(23,x,area?y:Math.min(y,y+(h-f.line)/2),w,area?h:Math.max(h,f.line));const typing=document.activeElement===el&&t!=='select',mid=area?0:(h-f.line)/2,sx=el.sx||0,sy=el.sy||0;
  const al=s.textAlign,shift=r=>{const k=f.font.wide(r)*f.size+f.apart*letters(r).length;return al==='center'?Math.max(0,(w-k)/2):al==='right'||al==='end'?Math.max(0,w-k):0;};
  // which letter a finger means, for a place inside the box
  b.spot=(X,Y)=>{if(hint||t==='select')return 0;const i=area?Math.max(0,Math.min(rows.length-1,Math.floor((Y-y+sy)/f.line))):0;let n=0;for(let k=0;k<i;k++)n+=rows[k].length+(v[n+rows[k].length]==='\n'?1:0);const r=rows[i],g=letters(r),px=X-(x+shift(r)-sx);let was=0,k=0;for(;k<g.length;k++){const to=L(g.slice(0,k+1).join(''));if(px<(was+to)/2)break;was=to;}return n+g.slice(0,k).join('').length;};
  let at=0;const from=el.selectionStart??0,to=el.selectionEnd??from,L=r=>f.font.wide(r)*f.size+f.apart*letters(r).length,lead=(f.line-f.up-f.down)/2;
  rows.forEach((r,i)=>{const X=x+shift(r)-sx,Y=y+mid+i*f.line-sy;
    if(typing&&!hint&&to>from&&to>at&&from<at+r.length+1){const a=Math.max(0,from-at),z=Math.min(r.length,to-at);if(z>a){ink.ints(30,0,0x661a73e8).op(62,X+L(r.slice(0,a)),Y+lead,L(r.slice(a,z)),f.up+f.down);}}
    if(r)say(ink,q,f,r,X,Y+lead+f.up,0);
    if(typing&&from===to&&!outside.blink?.(el)&&from>=at&&(from<=at+r.length)&&(i===rows.length-1||from<at+r.length+1)){const cx=X+(hint?0:L(r.slice(0,from-at)));ink.ints(30,0,s.color|0).op(62,snap(cx,0),Y+lead,Math.max(1,Math.round(R)/R),f.up+f.down);}
    at+=r.length+(rows[i+1]!==undefined&&v[at+r.length]==='\n'?1:0);});
  ink.ints(4);if(t==='select'&&s.appearance!=='none'){const ax=x+w-9,ay=y+h/2;ink.ints(30,1,s.color|0,40).num(1.5).ints(1,1).num(4).ints(10).op(11,ax-4,ay-2).op(12,ax,ay+2).op(12,ax+4,ay-2).ints(22);}
  return b.self=finish([x-2,y-2,x+w+2,y+Math.max(h,f.line)+2]);
}
const placeholderColour=(el,s)=>{for(const r of el.matched.placeholder)for(const d of r.decl)if(d[0]==='color')return colourFor(d[1],s);return 0xff757575;};
let colourFor=()=>0xff757575;export const useColours=f=>{colourFor=f;};
export function fold(v,f,w){const out=[];for(const p of v.split('\n')){let l='';for(const m of p.match(/\s+|\S+/g)||['']){if(l&&f.font.wide(l+m)*f.size>w+.5&&m.trim()){out.push(l);l=m;}else l+=m;while(f.font.wide(l)*f.size>w+.5&&letters(l).length>1&&!/\s/.test(l.trim())){const g=letters(l);let k=1;while(k<g.length&&f.font.wide(g.slice(0,k+1).join(''))*f.size<=w+.5)k++;out.push(g.slice(0,k).join(''));l=g.slice(k).join('');}}out.push(l);}return out;}
function markPiece(b){ // the dot or number of a list item
  const s=b.s;if(s.shown!=='list-item'||s.listStyle==='none'||b.marker===s.id&&0)return null;const key=`${s.id}|${b.line}`;let n=0;if(s.listStyle==='decimal'){for(const k of b.el.parentNode.children){if(k.localName==='li')n++;if(k===b.el)break;}}if(b.markKey===key+n)return b.mark;b.markKey=key+n;
  ink.clear();const f=face(s),y=b.line>=0?b.line:f.up;if(n){const t=n+'.';ink.ints(30,0,s.color|0,50,f.font.id).num(f.size,0,-f.font.wide(t+' ')*f.size,y).text(t);}else{const r=f.size*.175,cx=-f.size*.65,cy=y-f.up*.33;ink.ints(30,0,s.color|0);F.round(ink.ints(74),cx-r,cy-r,2*r,2*r,Array(8).fill(r));}
  return b.mark=finish([-f.size*2,y-f.size,0,y+4]);
}

// ---- spaces: a mover is something whose place changes without drawing anything again
class Mover{constructor(up,m,kind,b){this.up=up;this.m=m;this.kind=kind;this.b=b;}
  now(){const b=this.b;let m=this.m||I;if(this.kind==='scroll')m=by(m,-(b.el.sx||0),-(b.el.sy||0));else if(this.kind==='stick'){const [x,y]=stuck(b);m=by(m,x,y);}else if(this.kind==='move'){const t=matrix(b.s,b.w,b.h);if(t)m=mul(m,t);}return this.up?mul(this.up.now(),m):m;}
  fade(){return (this.kind==='move'?this.b.s.opacity:1)*(this.up?this.up.fade():1);}
}
export function stuck(b){
  // how far a sticky box is pushed to stay in sight
  let sc=b.parent;while(sc&&!(sc.s.ox!=='visible'&&sc.s.ox!=='clip'))sc=sc.parent;const s=b.s;let x=0,y=0,px=b.x,py=b.y;for(let n=b.parent;n&&n!==sc;n=n.parent){px+=n.x;py+=n.y;}
  const el=sc?.el,W=sc?sc.w-sc.bl-sc.br-sc.pl-sc.pr:world.width,H=sc?sc.h-sc.bt-sc.bb-sc.pt-sc.pb:world.height,ox=px-(sc?sc.bl+sc.pl:0)-(el?.sx||0),oy=py-(sc?sc.bt+sc.pt:0)-(el?.sy||0),p=b.parent,pl=p.bl+p.pl,pt=p.bt+p.pt;
  if(s.top!=='auto')y=Math.max(0,len(s.top,H)-oy);if(s.bottom!=='auto'){const d=oy+y+b.h-(H-len(s.bottom,H));if(d>0)y-=d;}if(s.left!=='auto')x=Math.max(0,len(s.left,W)-ox);if(s.right!=='auto'){const d=ox+x+b.w-(W-len(s.right,W));if(d>0)x-=d;}
  if(p!==sc||1){const maxY=(p===sc?Math.max(p.sh,p.h)-p.pb:p.h-p.bb-p.pb)-(b.y+b.h+b.mb),minY=pt+b.mt-b.y,maxX=(p===sc?Math.max(p.sw,p.w)-p.pr:p.w-p.br-p.pr)-(b.x+b.w+b.mr),minX=pl+b.ml-b.x;y=y>0?Math.min(y,Math.max(0,maxY)):Math.max(y,Math.min(0,minY));x=x>0?Math.min(x,Math.max(0,maxX)):Math.max(x,Math.min(0,minX));}
  return [x,y];
}
const isScroller=b=>b.kind!=='atom'&&b.s.ox!=='visible'&&b.s.ox!=='clip';
export const scrolls=b=>{if(b.s.oy==='hidden'&&b.s.ox==='hidden'&&!b.el?.sx&&!b.el?.sy)return false;reach(b);return b.sh>b.h-b.bt-b.bb+.5||b.sw>b.w-b.bl-b.br+.5;};
export const reach=b=>{const at=turn+laid;if(b.reachAt!==at){reachOf(b);b.reachAt=at;}return b;};
hooks.reach=reach;hooks.stuck=b=>{for(let p=b.parent;p;p=p.parent)if(isScroller(p)){reach(p);break;}return stuck(b);};
export let turn=1;
const movesAlone=b=>b.el&&(b.el.moving>0||b.el.restless>now_||/transform|opacity/.test(b.s.willChange));
let now_=0;
class Clip{constructor(up,sp,rect,r,shape){this.up=up;this.sp=sp;this.rect=rect;this.r=r;this.shape=shape;this.key=null;}}

// Where a box stands: its space, its offset in it and what cuts it.
let pass=0,movers=null;
function settle(b){
  if(b.pass===pass)return;b.pass=pass;const up=b.base||b.parent;let sp,x,y,cl;
  if(!up){sp=home;x=b.x;y=b.y;cl=null;}else{settle(up);if(!up.inAt)inner(up);sp=up.inSp;x=up.inX+b.x;y=up.inY+b.y;cl=up.inCl;}
  b.inAt=false;b.own=false;
  if(b.kind!=='text'&&b.kind!=='inline'){
    if(b.s.position==='sticky'){const m=new Mover(sp.mv,by(sp.m,x,y),'stick',b);movers.push(m);sp={mv:m,m:null};x=y=0;b.own=true;}
    if(b.el&&(movesAlone(b)||b.s.transform||b.s.translate||b.s.rotate||b.s.scale)){
      if(movesAlone(b)){const m=new Mover(sp.mv,by(sp.m,x,y),'move',b);movers.push(m);sp={mv:m,m:null};x=y=0;b.own=true;}
      else{const m=matrix(b.s,b.w,b.h);if(m){sp={mv:sp.mv,m:mul(by(sp.m,x,y),m)};x=y=0;}}
    }
  }
  b.sp=sp;b.ox=x;b.oy=y;b.cl=cl;
}
function inner(b){
  b.inAt=true;let sp=b.sp,x=b.ox,y=b.oy,cl=b.cl;const s=b.s;
  if(b.kind!=='inline'&&b.kind!=='text'&&b!==root_){
    if(s.clip&&b.el){const [w,h]=[b.w,b.h];if(F.plainBox(s.clip)){const q=s.clip.in,t=len(q[0],h),r=len(q[1],w),d=len(q[2],h),l=len(q[3],w);cl=new Clip(cl,sp,[x+l,y+t,x+w-r,y+h-d],null,null);}else cl=new Clip(cl,sp,[x,y,x+w,y+h],null,{q:s.clip,x,y,w,h});b.cutBy=cl;}else b.cutBy=null;
    if(s.ox!=='visible'||s.oy!=='visible'){
      const r=F.corners(s,b.w,b.h),q=r&&F.shrink(r,b.bt,b.br,b.bb,b.bl);let l=x+b.bl,t=y+b.bt,rr=x+b.w-b.br,d=y+b.h-b.bb;if(s.ox==='visible'){l=-1e6;rr=1e6;}if(s.oy==='visible'){t=-1e6;d=1e6;}
      cl=new Clip(cl,sp,[l,t,rr,d],q&&q.some(v=>v>.01)?q:null,null);
      if(isScroller(b)&&b.el&&scrolls(b)){const m=new Mover(sp.mv,by(sp.m,x,y),'scroll',b);movers.push(m);sp={mv:m,m:null};x=y=0;}else if(b.el&&(b.el.sx||b.el.sy)){x-=b.el.sx||0;y-=b.el.sy||0;}
    }
  }
  b.inSp=sp;b.inX=x;b.inY=y;b.inCl=cl;
}
let home,root_;

// ---- the walk, back to front
let out,hits,marks;
const item=(p,b,sp,x,y,cl)=>{if(p)out.push({p,m:by(sp.m,x,y),mv:sp.mv,cl,b});};
const context=b=>{const s=b.s;return b.el&&(s.z!=='auto'&&(s.position!=='static'||b.parent&&(b.parent.kind==='flex'||b.parent.kind==='grid'))||s.position==='fixed'||s.position==='sticky'||s.opacity<1||s.transform||s.translate||s.rotate||s.scale||s.filter||s.backdrop||s.clip||s.maskImage||s.blend!=='normal'||s.isolation==='isolate'||s.contain!=='normal'&&s.contain!=='inline-size'&&false||/transform|opacity|filter/.test(s.willChange)||movesAlone(b))||b===root_;};
const lifted=b=>b.kind!=='text'&&b.kind!=='break'&&(b.s.position!=='static'||context(b));
const seen=b=>b.s.visibility==='visible';
function collect(b,list){
  if(!b.kids)return;let kids=b.kids;if((b.kind==='flex'||b.kind==='grid')&&kids.some(k=>k.s.order))kids=[...kids].sort((p,q)=>(p.s.order||0)-(q.s.order||0));
  for(const c of kids){if(c.kind==='text'||c.kind==='break')continue;if(c.el&&!isPart(c.el)&&c.el.state&160&&c.el!==atTop)continue;if(lifted(c)){list.push(c);if(!context(c))collect(c,list);}else collect(c,list);}
}
let atTop=null;
function paintContext(b){ // a box that keeps everything of its own together
  settle(b);if(!b.inAt)inner(b);const s=b.s;if(s.opacity<=0&&!movesAlone(b)){return hidden(b);}
  const own=movesAlone(b),fade=s.opacity<1&&!own,group=s.filter||s.maskImage||s.blend!=='normal'||fade||hasTextFill(s)&&false,from=out.length;
  if(s.backdrop&&s.backdrop.some(q=>q.f==='blur'&&len(q.v,0)>0))out.push({glass:s.backdrop,b,m:by(b.sp.m,b.ox,b.oy),mv:b.sp.mv,cl:b.cl,r:F.corners(s,b.w,b.h)});
  if(group)out.push({push:b,alpha:own?1:s.opacity,mv:b.sp.mv,cl:b.cl,m:by(b.sp.m,b.ox,b.oy)});
  const list=[];collect(b,list);const order=list.map((c,i)=>[c,context(c)&&c.s.z!=='auto'?c.s.z:0,i]).sort((p,q)=>p[1]-q[1]||p[2]-q[2]);
  ground(b,true);let i=0;for(;i<order.length&&order[i][1]<0;i++)lift(order[i][0]);
  floor(b);float_(b);ceiling(b);
  for(;i<order.length;i++)lift(order[i][0]);
  if(group){
    out.push({pop:b,mv:b.sp.mv,cl:b.cl,m:by(b.sp.m,b.ox,b.oy)});let mixed=false;for(let k=from;k<out.length;k++)if(out[k].mv!==b.sp.mv||out[k].view||out[k].glass){mixed=true;break;}
    if(mixed){ // parts of it move by themselves or are 3D pictures: each piece fades on its own
      const list=out.splice(from),veil=F.edgeFade(s,b.w,b.h);b.veil=veil;for(const q of list){if(q.push===b||q.pop===b)continue;if(fade)q.fade=(q.fade??1)*s.opacity;if(veil&&!q.veil)q.veil=b;if(s.filter&&q.p)(q.fx||=[]).push(...s.filter);out.push(q);}
    }
  }
  ringOf(b);
}
function hidden(b){} // see-through things still catch touches; nobody relies on it
const lift=c=>{if(context(c))paintContext(c);else{settle(c);if(!c.inAt)inner(c);ground(c,true);floor(c);float_(c);ceiling(c);ringOf(c);}};
const ringOf=b=>{if(b.kind!=='text'&&b.kind!=='inline'&&seen(b)&&b.s.outlineWidth>0){const [fx,fy]=frac(b);item(linePiece(b,fx,fy),b,b.sp,b.ox,b.oy,b.cl);}};
const frac=b=>{const m=b.sp.m;if(m&&(m[1]||m[2]||m[0]!==1||m[3]!==1))return [0,0];const x=((m?m[4]:0)+b.ox)*R,y=((m?m[5]:0)+b.oy)*R;return [Math.round((x-Math.round(x))*16)/16/R,Math.round((y-Math.round(y))*16)/16/R];};
// its own back
function ground(b,force){
  settle(b);if(!b.inAt)inner(b);if(b.kind==='text')return;
  if(b.kind==='inline'){return;}
  if(b.el){hits.push(b);const cut=b.cutBy||b.cl;if(seen(b)){const [fx,fy]=frac(b);item(backPiece(b,fx,fy),b,b.sp,b.ox,b.oy,cut);if(b.s.shown==='list-item')item(markPiece(b),b,b.sp,b.ox,b.oy,cut);if(b.kind==='atom')atom(b,cut,fx,fy);else if(hasTextFill(b.s))gradientWords(b,cut);}}
}
function atom(b,cut,fx,fy){
  const t=b.el.localName;if(t==='iframe'||t==='video'){return;}
  if(t==='canvas'){const live=b.el.live&&b.el.sheet,v=live?live.id:outside.view(b.el);if(v){if(live)live.shown=true;const [x,y,w,h]=insides(b);out.push({view:v,live:!!live,b,box:[x,y,w,h],m:by(b.sp.m,b.ox,b.oy),mv:b.sp.mv,cl:cut,r:F.corners(b.s,b.w,b.h)});return;}}
  let cl=cut;const own=t==='input'&&/^(range|checkbox|radio)$/.test(b.el.type)&&b.s.appearance!=='none',r=own?null:F.corners(b.s,b.w,b.h);if(r||t==='svg'&&b.s.ox!=='visible'){cl=new Clip(cut,b.sp,[b.ox+b.bl,b.oy+b.bt,b.ox+b.w-b.br,b.oy+b.h-b.bb],r&&F.shrink(r,b.bt,b.br,b.bb,b.bl),null);if(t==='svg'&&!r)cl=cut;}
  item(selfPiece(b,fx,fy),b,b.sp,b.ox,b.oy,cl);
}
function gradientWords(b,cut){
  // the background shows only where the letters are
  const [fx,fy]=frac(b);const s=b.s,lines=wordsUnder(b),key=`${s.id}|${b.w}|${b.h}|${fx}|${R}|${lines.length}|${lines.map(l=>l[0].wordsPiece?.id).join()}`;
  if(b.inkKey!==key){b.inkKey=key;const g=edgesOf(b,fx,fy);ink.clear();const keep=ink.cut();const t=new Ink(512);t.ints(70).num(1).ints(3,0);F.background(t,s,g);t.ints(70).num(1).ints(6,0);
    for(const [q,x,y] of lines)for(const l of q.lines)for(const p of l.parts)if(p.text){t.ints(30,0,0xff000000|0,50,p.f.font.id).num(p.f.size,p.f.apart,x+p.x,y+p.y).text(p.text);}
    t.ints(4,4);b.inkPiece=new Piece(t.cut(),[-4,-4,b.w+4,b.h+4]);}
  item(b.inkPiece,b,b.sp,b.ox,b.oy,cut);
}
const wordsUnder=b=>{const l=[],go=(k,x,y)=>{if(k.lines)l.push([k,x,y]);for(const c of k.kids||[])if(c.kind!=='text'&&c.kind!=='break'&&!outOfFlow(c.s))go(c,x+c.x,y+c.y);};go(b,0,0);return l;};
// The same for words inside a line: the colours run on over the lines they are broken into.
function inkedWords(b,c){
  let all=0;for(const f of c.frags)all+=f.w;let gone=0;
  const mine=p=>{for(let n=p.c;n&&n!==b;n=n.parent)if(n===c)return true;return false;};
  c.frags.forEach((f,i)=>{
    const words=[];for(const l of b.lines||[])for(const p of l.parts)if(p.text&&p.c&&mine(p)&&p.x>=f.x-.5&&p.x<f.x+f.w+.5&&p.y>f.y&&p.y<f.y+f.h+p.f.size*.5)words.push(p);
    const key=`${c.s.id}|${all}|${gone}|${f.w}|${f.h}|${R}|${words.map(p=>p.text+(p.x-f.x)).join('|')}`,k=(c.fragPieces||=[])[i];let q=k;
    if(!k||k.key!==key){const t=new Ink(512);t.ints(70).num(1).ints(3,0);if(gone)t.op(6,1,0,0,1,-gone,0);F.background(t,c.s,edgesOf({s:c.s,w:all,h:f.h,bt:c.bt,br:c.br,bb:c.bb,bl:c.bl,pt:c.pt,pr:c.pr,pb:c.pb,pl:c.pl},0,0));if(gone)t.op(6,1,0,0,1,gone,0);t.ints(70).num(1).ints(6,0);
      for(const p of words)t.ints(30,0,0xff000000|0,50,p.f.font.id).num(p.f.size,p.f.apart,p.x-f.x,p.y-f.y).text(p.text);
      t.ints(4,4);q=new Piece(t.cut(),[-4,-4,f.w+4,f.h+4]);q.key=key;c.fragPieces[i]=q;}
    item(q,c,b.inSp,b.inX+f.x,b.inY+f.y,b.inCl);gone+=f.w;});
}
// backs of the plain blocks inside
function floor(b){for(const c of b.kids||[]){if(c.kind==='text'||c.kind==='break'||c.kind==='inline'||lifted(c)||c.s.float!=='none')continue;if(b.kind==='flex'||b.kind==='grid'||/^inline-/.test(c.s.display)||c.kind==='atom'&&b.inlines)continue;settle(c);if(!c.inAt)inner(c);ground(c);if(c.kind!=='flex'&&c.kind!=='grid'||true)floor(c);}}
function float_(b){for(const c of b.kids||[]){if(c.kind==='text'||c.kind==='break'||lifted(c))continue;if(c.s.float!=='none'){whole(c);continue;}if(b.kind==='flex'||b.kind==='grid'||/^inline-/.test(c.s.display))continue;float_(c);}}
const whole=c=>{settle(c);if(!c.inAt)inner(c);ground(c);floor(c);float_(c);ceiling(c);ringOf(c);};
// words and everything that sits between them
function ceiling(b){
  if(b.lines){inlineBacks(b,b.kids);if(seenWords(b)){const [fx,fy]=frac(b),src=b;item(wordsPiece(src,fx,fy,b.cut),b,b.inSp,b.inX,b.inY,b.inCl);}
    for(const c of b.kids||[])inlineAtoms(c);return;}
  for(const c of b.kids||[]){
    if(c.kind==='text'||c.kind==='break'||lifted(c)||c.s.float!=='none')continue;
    if(b.kind==='flex'||b.kind==='grid'||/^inline-/.test(c.s.display))whole(c);else{settle(c);if(!c.inAt)inner(c);ceiling(c);ringOf(c);}
  }
}
const seenWords=b=>true;
const inlineAtoms=c=>{if(c.kind==='text'||c.kind==='break'||outOfFlow(c.s))return;if(c.kind==='inline'){settle(c);if(!c.inAt)inner(c);if(lifted(c))return;for(const k of c.kids||[])inlineAtoms(k);return;}if(!lifted(c)&&c.s.float==='none')whole(c);};
function inlineBacks(b,kids){for(const c of kids||[]){if(c.kind!=='inline')continue;settle(c);if(!c.inAt)inner(c);if(c.el&&!isPart(c.el)||c.el)hits.push(c);if(c.frags&&seen(c)&&hasTextFill(c.s)){inkedWords(b,c);}else if(c.frags&&seen(c)&&(FULL(c.s))){c.frags.forEach((f,i)=>{const q={s:c.s,w:f.w,h:f.h,bt:c.bt,br:f.last?c.br:0,bb:c.bb,bl:f.first?c.bl:0,pt:c.pt,pr:f.last?c.pr:0,pb:c.pb,pl:f.first?c.pl:0};const key=`${c.s.id}|${f.w}|${f.h}|${R}`,k=(c.fragPieces||=[])[i];let p=k;if(!k||k.key!==key){p=backPiece(q,0,0);if(p)p.key=key;c.fragPieces[i]=p;}item(p,c,b.inSp,b.inX+f.x,b.inY+f.y,b.inCl);});}inlineBacks(b,c.kids);}}

// ---- sheets
let sheets=[],names=1;
const outerClip=(cl,mv)=>{for(let c=cl;c;c=c.up)if(c.sp.mv!==mv)return c;return null;};
const clipBox=(cl,mv)=>{let b=null;for(let c=cl;c&&c.sp.mv===mv;c=c.up){const r=place(c.sp.m,c.rect);b=b?meet(b,r):r;}return b;};
// what is left of the screen after all the cuts
export function window_(cl){let b=[-1e5,-1e5,1e5,1e5];for(let c=cl;c;c=c.up){const m=c.sp.mv?mul(c.sp.mv.now(),c.sp.m||I):c.sp.m;b=meet(b,place(m,c.rect));}return b;}
export const list={};
export let frame=null;
export function draw(root,time=0){
  R=world.ratio;now_=time;pass++;turn++;movers=[];out=[];hits=[];home={mv:null,m:null};root_=root;atTop=null;
  if(!root)return null;
  root.pass=0;paintContext(root);
  for(const el of top){const b=el.box;if(!b)continue;atTop=el;const back=el.state&32?backdropOf(el,el.look0):null;if(back&&(back.bg>>>24)){const key=back.id+'|'+world.width+'|'+world.height;if(el.veilKey!==key){el.veilKey=key;ink.clear();ink.ints(30,0,back.bg|0).op(62,0,0,world.width,world.height);el.veil=finish([0,0,world.width,world.height]);}out.push({p:el.veil,m:I,mv:null,cl:null,b});if(back.backdrop)out.splice(-1,0,{glass:back.backdrop,b:{w:world.width,h:world.height},m:I,mv:null,cl:null,r:null});}
    if(el.state&32)hits.push({veil:el});paintContext(b);}
  return layers();
}
const boundsOf=q=>place(q.m,q.p.b);
function layers(){
  const list=[],open=[];let lastGroup=null;
  const screen=(mv,b,fade)=>{let q=mv?place(mv.now(),b):b;if(mv&&mv.kind!=='scroll'){const g=40+Math.max(q[2]-q[0],q[3]-q[1])*.25;q=[q[0]-g,q[1]-g,q[2]+g,q[3]+g];}return q;};
  const add=(l,q,b)=>{l.items.push(q);if(b){l.b=join(l.b,b);l.on=join(l.on,screen(l.mv,l.cut?b:b));}};
  let group=null;
  for(const q of out){
    if(q.glass||q.view){list.push({special:q,mv:q.mv,on:screen(q.mv,place(q.m,[0,0,q.b.w,q.b.h])),items:[]});group=null;continue;}
    const oc=outerClip(q.cl,q.mv),fade=q.fade??1;let b=null;
    if(q.p){b=boundsOf(q);if(q.fx){const e=F.spreadOf(q.fx);b=[b[0]-e,b[1]-e,b[2]+e,b[3]+e];}const c=clipBox(q.cl,q.mv);if(c){b=meet(b,c);if(empty(b))continue;}}
    if(group){add(group.l,q,b);if(q.push)group.deep++;if(q.pop&&!--group.deep){const e=group.spread;if(e&&group.l.b){const l=group.l;l.b=[l.b[0]-e,l.b[1]-e,l.b[2]+e,l.b[3]+e];}group=null;}continue;}
    const on=b?screen(q.mv,b):null;let l=null;
    for(let i=list.length-1;i>=0;i--){const k=list[i];if(!k.special&&k.mv===q.mv&&k.oc===oc&&k.fade===fade&&k.veil===q.veil){l=k;break;}if(!b||k.on&&touch(k.on,on))break;}
    if(!l){l={mv:q.mv,oc,fade,veil:q.veil,items:[],b:null,on:null};list.push(l);}
    if(q.push){group={l,deep:1,spread:q.push.s.filter?F.spreadOf(q.push.s.filter):0};l.items.push(q);if(!l.on)l.on=[-1e5,-1e5,1e5,1e5];continue;}
    add(l,q,b);
  }
  return list.filter(l=>l.special||l.b);
}
export const hitList=()=>hits;
export const spaces=()=>movers;

// ---- sending: only what changed since the last time
const box4=b=>[Math.floor(b[0]),Math.floor(b[1]),Math.ceil(b[2]),Math.ceil(b[3])];
const clipSame=(a,b)=>{while(a&&b){if(a===b)return true;if(a.sp.mv!==b.sp.mv||!same(a.sp.m||I,b.sp.m||I)||!same(a.rect,b.rect)||!!a.r!==!!b.r||a.r&&!same(a.r,b.r)||!!a.shape!==!!b.shape||a.shape&&a.shape.q!==b.shape.q)return false;a=a.up;b=b.up;}return a===b;};
const inside=(cl,mv)=>{const l=[];for(let c=cl;c&&c.sp.mv===mv;c=c.up)l.unshift(c);return l;};
const clipKey=(cl,mv)=>{let k='';for(const c of inside(cl,mv)){c.key||=[...(c.sp.m||I),...c.rect,...(c.r||[])].map(v=>Math.round(v*32)).join()+(c.shape?JSON.stringify(c.shape):'');k+=c.key+';';}return k;};
const rough=m=>m.map((v,i)=>i<4?Math.round(v*4096):Math.round(v*R*16)).join();
function sign(q,mv){return (q.p?'p'+q.p.id:q.push?'g'+groupKey(q.push):'e')+'@'+rough(q.m)+(q.cl?'#'+clipKey(q.cl,mv):'')+(q.fx?JSON.stringify(q.fx):'');}
const groupKey=b=>b.s.id+'|'+b.w+'|'+b.h+(b.s.maskImage?'|'+pictureAge(b.s):'');
function clipWords(o,c){
  o.ints(3);o.num(...(c.sp.m||I));const at=o.n;o.ints(0);
  if(c.shape){o.op(6,1,0,0,1,c.shape.x,c.shape.y);F.shapeWords(o,c.shape.q,c.shape.w,c.shape.h);}else{const [l,t,r,b]=c.rect;if(c.r)F.round(o.ints(24),l,t,r-l,b-t,c.r).ints(0);else{const m=c.sp.m,flat=!m||!m[1]&&!m[2]&&m[0]===1&&m[3]===1,x=flat&&m?m[4]:0,y=flat&&m?m[5]:0,q=(v,f)=>flat&&Math.abs(v)<1e5?Math.round((v+f)*R)/R-f:v;o.op(23,q(l,x),q(t,y),q(r,x)-q(l,x),q(b,y)-q(t,y));}}
  o.i[at]=o.n-at-1;
}
let last=[];const pieceWords=new Ink(8192);
/** Turns the sheets into words: pieces, sheets that changed with the spots to draw again, and the order of everything. */
export function send(list){
  const o=pieceWords.clear(),used=new Set(),keep=[];
  for(const l of list){
    if(l.special)continue;const id=(l.mv?l.mv.b.name||=names++:0)+'|'+(l.mv?.kind||'')+'|'+(l.fade)+'|'+(l.oc?1:0)+(l.veil?'v':'');let n=0;while(used.has(id+'/'+n))n++;used.add(id+'/'+n);const key=id+'/'+n;
    const old=last.find(k=>k.key===key);l.key=key;l.id=old?old.id:names++;
    const scale=l.scale=scaleOf(l),signs=l.items.map(q=>sign(q,l.mv)),b=box4(l.b.map(v=>v*scale));l.dots=b;
    l.signs=signs;l.boxes=l.items.map(q=>q.p?box4((q.fx?boundsOf(q):meet(boundsOf(q),clipBox(q.cl,q.mv)||[-1e9,-1e9,1e9,1e9])).map(v=>v*scale)):null);
    // which spots differ
    let dirty=null;if(!old||old.scale!==scale)dirty=[b];
    else if(signs.length!==old.signs.length||signs.some((v,i)=>v!==old.signs[i])){
      dirty=[];const grouped=(k,i)=>k.items[i].push||k.items[i].pop;const where=new Map();old.signs.forEach((v,i)=>{const w=where.get(v);w?w.push(i):where.set(v,[i]);});const hit=new Uint8Array(old.signs.length);let at=0;
      const group=(k,i)=>{let d=0,a=null;for(let j=i;j>=0;j--){if(k.items[j].pop&&j!==i)d++;if(k.items[j].push){if(!d){a=j;break;}d--;}}return a;};
      const spot=(k,i)=>{if(k.boxes[i]){const g=deepIn(k,i);dirty.push(g||k.boxes[i]);}else{const g=deepIn(k,i);if(g)dirty.push(g);}};
      signs.forEach((v,i)=>{const w=where.get(v);let f=-1;if(w)while(w.length){const j=w[0];if(j>=at){f=j;w.shift();break;}w.shift();}if(f>=0){hit[f]=1;at=f+1;}else spot(l,i);});
      hit.forEach((v,i)=>{if(!v)spot(old,i);});dirty=few(dirty.filter(r=>r[2]>r[0]&&r[3]>r[1]));
    }
    l.dirty=dirty;keep.push(l);
    if(dirty){
      for(const q of l.items)if(q.p&&!q.p.sent){q.p.sent=true;o.ints(1,q.p.id,q.p.words.length).add(q.p.words);}
      o.ints(3,l.id).num(scale).ints(...b);const at=o.n;o.ints(0);let cur=[],n=0;
      const setClip=cl=>{const want=inside(cl,l.mv);let k=0;while(k<cur.length&&k<want.length&&cur[k]===want[k])k++;while(cur.length>k){o.ints(4);cur.pop();}for(;k<want.length;k++){clipWords(o,want[k]);cur.push(want[k]);}};
      const stack=[];
      for(let i=0;i<l.items.length;i++){const q=l.items[i];
        if(q.push){setClip(q.cl);stack.push(cur);cur=[];const s=q.push.s;o.ints(1);const a=o.n;o.ints(0);o.num(...q.m).ints(...(deepIn(l,i)||[0,0,0,0]));const g=o.n;o.ints(70).num(q.alpha).ints(F.blendOf(s.blend));F.filterWords(o,s.filter||[]);o.i[a]=o.n-g;const base=cur;cur=[...inside(q.cl,l.mv)];stack[stack.length-1]=cur.slice();continue;}
        if(q.pop){const back=stack.pop();while(cur.length>back.length){o.ints(4);cur.pop();}const s=q.pop.s;o.ints(2);const a=o.n;o.ints(0);if(s.maskImage){o.num(...q.m);const g=o.n;const b_=q.pop;o.ints(70).num(1).ints(6,0);F.mask(o,s,{x:0,y:0,w:b_.w,h:b_.h,bt:0,br:0,bb:0,bl:0,pt:0,pr:0,pb:0,pl:0,r:null});o.ints(4);o.i[a]=o.n-g;}cur=back;continue;}
        setClip(q.cl);if(q.fx){const e=Math.ceil(F.spreadOf(q.fx)*scale),[x0,y0,x1,y1]=l.boxes[i];o.ints(1);const a=o.n;o.ints(0).num(...I).ints(x0-e,y0-e,x1+e,y1+e);const g=o.n;o.ints(70).num(1).ints(3);F.filterWords(o,q.fx);o.i[a]=o.n-g;}
        const bx=l.boxes[i];o.ints(0,q.p.id).num(...q.m).ints(...bx);if(q.fx)o.ints(2,0);
      }
      setClip(null);o.ints(9);o.i[at]=o.n-at-1;o.ints(dirty.length);for(const r of dirty)o.ints(...r);
    }
  }
  for(const k of last)if(!keep.some(l=>l.id===k.id))o.ints(4,k.id);
  last=keep;frame=list;return o;
}
// the whole group is drawn again when something inside it changes and it is blurred, faded or masked
function deepIn(k,i){let d=0,a=-1;for(let j=i;j>=0;j--){if(k.items[j].pop&&j!==i)d++;else if(k.items[j].push){if(!d){a=j;break;}d--;}}if(a<0)return null;let b=null;d=0;for(let j=a;j<k.items.length;j++){if(k.items[j].push)d++;if(k.boxes[j])b=b?join(b,k.boxes[j]):k.boxes[j];if(k.items[j].pop&&!--d)break;}const f=k.items[a].push.s.filter,e=f?Math.ceil(F.spreadOf(f)*k.scale):0;return b&&[b[0]-e,b[1]-e,b[2]+e,b[3]+e];}
const few=l=>{const o=[];for(const r of l){let done=false;for(const q of o)if(r[0]>=q[0]&&r[1]>=q[1]&&r[2]<=q[2]&&r[3]<=q[3]){done=true;break;}if(!done)o.push(r.slice());}while(o.length>12){let best=Infinity,p=0,q=1;for(let i=0;i<o.length;i++)for(let j=i+1;j<o.length;j++){const u=join(o[i],o[j]),c=(u[2]-u[0])*(u[3]-u[1])-(o[i][2]-o[i][0])*(o[i][3]-o[i][1])-(o[j][2]-o[j][0])*(o[j][3]-o[j][1]);if(c<best){best=c;p=i;q=j;}}o[p]=join(o[p],o[q]);o.splice(q,1);}return o;};
const scaleOf=l=>{if(!l.mv)return R;let k=1;for(let m=l.mv;m;m=m.up){const a=m.m;if(a)k*=Math.sqrt(Math.abs(a[0]*a[3]-a[1]*a[2]));if(m.kind==='move'){const t=m.b.s;if(t.scale||t.transform){const q=matrix(t,m.b.w,m.b.h);if(q)k*=Math.max(1,Math.min(3,Math.sqrt(Math.abs(q[0]*q[3]-q[1]*q[2]))||1));}}}k=k>.95&&k<1.05?1:k<1?Math.max(.25,Math.ceil(k*8)/8):Math.min(3,Math.ceil(k*4)/4);return R*k;};

// A fading edge, said in places on the screen: x or y, four places and what shows at each.
function veilWords(o,b){
  const v=b&&b.veil;if(!v){o.ints(0);return;}const m=mul(b.sp.mv?b.sp.mv.now():I,by(b.sp.m,b.ox,b.oy)),k=v.side?m[0]:m[3],d=v.side?m[4]:m[5];if(m[1]||m[2]||!k){o.ints(0);return;}
  const l=k<0?v.l.slice().reverse():v.l;o.ints(v.side?1:2);o.num(...l.map(q=>q[0]*k+d),...l.map(q=>q[1]));
}
/** Places of all sheets right now: this is all a scroll or a motion costs. */
const spots=new Ink(1024);
export function order(){
  const o=spots.clear();if(!frame)return o;
  for(const l of frame){
    const q=l.special,mv=l.mv,at=mv?mv.now():I,fade=(q?q.fade??1:l.fade)*(mv?mv.fade():1);if(fade<=.002)continue;
    const cl=q?q.cl:l.oc,w=window_(cl);if(empty(w))continue;let rr=null;for(let c=cl;c;c=c.up)if(c.r){const m=c.sp.mv?mul(c.sp.mv.now(),c.sp.m||I):c.sp.m||I;if(!m[1]&&!m[2]){rr=[...place(m,c.rect),...c.r.map((v,i)=>v*Math.abs(m[i%2?3:0]))];break;}}
    if(!rr&&q&&q.r){const m=mul(at,q.m);if(!m[1]&&!m[2])rr=[...place(m,[0,0,q.b.w,q.b.h]),...q.r.map((v,i)=>v*Math.abs(m[i%2?3:0]))];}
    if(q?.view){
      // What only slides on and on is moved by whoever shows it, so it goes on while the game is busy.
      const d=q.live&&mv?.kind==='move'&&mv.b===q.b&&drift(q.b.el),on=v=>{const b=q.b,s=Object.create(b.s);Object.defineProperty(s,'transform',{value:v});let n=mv.m||I;const t=matrix(s,b.w,b.h);if(t)n=mul(n,t);return mul(mv.up?mul(mv.up.now(),n):n,q.m);};
      if(d){const a=on(d.from),z=on(d.to);o.ints(6,q.view);o.num(...a,...q.box,z[4]-a[4],z[5]-a[5],d.since,d.time);}
      else{const m=mul(at,q.m);o.ints(q.live?5:2,q.view);o.num(...m,...q.box);}}
    else if(q){let v=0;for(const f of q.glass)if(f.f==='blur')v=len(f.v,0);const m=mul(at,q.m);o.ints(3,0);o.num(...m,0,0,q.b.w,q.b.h,v);}
    else{let free=false;for(let m=mv;m;m=m.up)if(m.kind==='move'){free=true;break;}o.ints(free?4:1,l.id);o.num(...at);}
    o.num(fade,...w);if(rr)o.ints(1).num(...rr);else o.ints(0);
    veilWords(o,(q||l).veil);
  }
  o.ints(0);return o;
}
