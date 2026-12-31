// Drawn signs: <svg> inside the page and .svg files, in the words of the brush.
import {len,mul,matrix} from './values.js';
import {gradient,picture,pictures,filterWords,blendOf} from './fill.js';
import {face} from './text.js';
import {bare} from './style.js';
import {Ink} from './ink.js';
import {parse} from './node.js';

const num=(el,k,base,d=0)=>{const v=el.attrs.get(k);if(v===undefined||v===null)return d;return /%$/.test(v)?parseFloat(v)/100*base:parseFloat(v)||0;};
const fade=(c,a)=>a>=1?c|0:((Math.round((c>>>24)*Math.max(0,a))<<24)|(c&0xffffff));
const CAPS={butt:0,round:1,square:2},JOINS={miter:0,round:1,bevel:2};
// How the drawing's own measures fit the box it shows in.
export function fitBox(el,w,h){
  const v=(el.attrs.get('viewBox')||'').trim().split(/[\s,]+/).map(Number);if(v.length!==4||!(v[2]>0)||!(v[3]>0))return {m:[1,0,0,1,0,0],vw:w,vh:h};
  const p=(el.attrs.get('preserveAspectRatio')||'xMidYMid meet').trim();let sx=w/v[2],sy=h/v[3],x=0,y=0;
  if(!p.startsWith('none')){const s=/slice/.test(p)?Math.max(sx,sy):Math.min(sx,sy);const ax=/xMin/.test(p)?0:/xMax/.test(p)?1:.5,ay=/YMin/.test(p)?0:/YMax/.test(p)?1:.5;x=(w-v[2]*s)*ax;y=(h-v[3]*s)*ay;sx=sy=s;}
  return {m:[sx,0,0,sy,x-v[0]*sx,y-v[1]*sy],vw:v[2],vh:v[3],clip:/slice/.test(p)};
}
// The outline of one shape; false when it has none.
export function outlineOf(o,el,s,vw,vh){
  const D=Math.hypot(vw,vh)/Math.SQRT2;
  switch(el.localName){
    case 'path':{const d=s?.d&&/path\(/.test(s.d)?s.d.replace(/^path\(["']?|["']?\)$/g,''):el.attrs.get('d');if(!d)return false;o.ints(10,19).text(d);return true;}
    case 'circle':case 'ellipse':{const cx=s?.cx!=null&&el.attrs.get('cx')===undefined?len(s.cx,vw):num(el,'cx',vw),cy=s?.cy!=null&&el.attrs.get('cy')===undefined?len(s.cy,vh):num(el,'cy',vh);let rx,ry;if(el.localName==='circle')rx=ry=s?.r!=null?len(s.r,D):num(el,'r',D);else{rx=num(el,'rx',vw);ry=num(el,'ry',vh);}if(!(rx>0)||!(ry>0))return false;o.ints(10).op(15,cx,cy,rx,ry,0,0,Math.PI*2).ints(0,18);return true;}
    case 'rect':{const w=num(el,'width',vw),h=num(el,'height',vh);if(!(w>0)||!(h>0))return false;let rx=num(el,'rx',vw,-1),ry=num(el,'ry',vh,-1);if(rx<0)rx=ry;if(ry<0)ry=rx;rx=Math.min(Math.max(0,rx),w/2);ry=Math.min(Math.max(0,ry),h/2);o.ints(10);if(rx>0&&ry>0)o.op(17,num(el,'x',vw),num(el,'y',vh),w,h,rx,ry,rx,ry,rx,ry,rx,ry);else o.op(16,num(el,'x',vw),num(el,'y',vh),w,h);return true;}
    case 'line':o.ints(10).op(11,num(el,'x1',vw),num(el,'y1',vh)).op(12,num(el,'x2',vw),num(el,'y2',vh));return true;
    case 'polyline':case 'polygon':{const p=(el.attrs.get('points')||'').trim().split(/[\s,]+/).map(Number);if(p.length<4)return false;o.ints(10);for(let i=0;i+1<p.length;i+=2)o.op(i?12:11,p[i],p[i+1]);if(el.localName==='polygon')o.ints(18);return true;}
  }
  return false;
}
// Room a shape takes, from the numbers of its path; curves by their handles.
export function roomOf(el,s,vw,vh){
  const t=el.localName;if(t==='circle'||t==='ellipse'){const cx=num(el,'cx',vw),cy=num(el,'cy',vh),r=el.attrs.get('r'),rx=t==='circle'?(s?.r!=null?len(s.r,vw):+r||0):num(el,'rx',vw),ry=t==='circle'?rx:num(el,'ry',vh);return [cx-rx,cy-ry,2*rx,2*ry];}
  if(t==='rect'||t==='image')return [num(el,'x',vw),num(el,'y',vh),num(el,'width',vw),num(el,'height',vh)];
  if(t==='line'){const a=num(el,'x1',vw),b=num(el,'y1',vh),c=num(el,'x2',vw),d=num(el,'y2',vh);return [Math.min(a,c),Math.min(b,d),Math.abs(c-a),Math.abs(d-b)];}
  if(t==='path'||t==='polyline'||t==='polygon'){const p=t==='path'?points(el.attrs.get('d')||''):(el.attrs.get('points')||'').trim().split(/[\s,]+/).map(Number);let l=Infinity,u=Infinity,r=-Infinity,d=-Infinity;for(let i=0;i+1<p.length;i+=2){l=Math.min(l,p[i]);r=Math.max(r,p[i]);u=Math.min(u,p[i+1]);d=Math.max(d,p[i+1]);}return l===Infinity?[0,0,0,0]:[l,u,r-l,d-u];}
  let l=Infinity,u=Infinity,r=-Infinity,d=-Infinity;for(const k of el.children){const b=roomOf(k,k.look,vw,vh);if(!b[2]&&!b[3])continue;const m=k.look?.transform?matrix({...k.look,transform:k.look.transform,transformOrigin:[0,0],translate:null,rotate:0,scale:null},0,0):null,c=m?[[b[0],b[1]],[b[0]+b[2],b[1]],[b[0],b[1]+b[3]],[b[0]+b[2],b[1]+b[3]]].map(([x,y])=>[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]]):[[b[0],b[1]],[b[0]+b[2],b[1]+b[3]]];for(const [x,y] of c){l=Math.min(l,x);r=Math.max(r,x);u=Math.min(u,y);d=Math.max(d,y);}}
  return l===Infinity?[0,0,0,0]:[l,u,r-l,d-u];
}
const known=new Map();
export function points(d){
  let out=known.get(d);if(out)return out;out=[];let x=0,y=0,sx=0,sy=0,qx=0,qy=0,last='';const re=/([a-zA-Z])|([-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?)/g;const l=[];let m;
  while((m=re.exec(d)))l.push(m[1]||+m[2]);
  let i=0,c='';const N=()=>l[i++];const put=(a,b)=>out.push(a,b);
  // arcs write their flags without spaces: split them again
  while(i<l.length){
    if(typeof l[i]==='string')c=l[i++];const r=c>='a',C=c.toUpperCase(),ox=r?x:0,oy=r?y:0;
    if(C==='Z'){x=sx;y=sy;if(typeof l[i]!=='string'&&i<l.length)i++;continue;}
    if(C==='M'||C==='L'){x=ox+N();y=oy+N();put(x,y);if(C==='M'){sx=x;sy=y;c=r?'l':'L';}}
    else if(C==='H'){x=ox+N();put(x,y);}else if(C==='V'){y=oy+N();put(x,y);}
    else if(C==='C'||C==='S'||C==='Q'||C==='T'){const n={C:6,S:4,Q:4,T:2}[C],p=[x,y];for(let k=0;k<n;k+=2)p.push(ox+N(),oy+N());if(C==='S'){p.splice(2,0,/[CS]/.test(last)?2*x-qx:x,/[CS]/.test(last)?2*y-qy:y);}if(C==='T'){p.splice(2,0,/[QT]/.test(last)?2*x-qx:x,/[QT]/.test(last)?2*y-qy:y);}
      const f=p.length===8?t=>[0,1].map(k=>(1-t)**3*p[k]+3*(1-t)**2*t*p[2+k]+3*(1-t)*t*t*p[4+k]+t**3*p[6+k]):t=>[0,1].map(k=>(1-t)**2*p[k]+2*(1-t)*t*p[2+k]+t*t*p[4+k]);for(let k=1;k<=8;k++)put(...f(k/8));qx=p.at(-4);qy=p.at(-3);x=p.at(-2);y=p.at(-1);}
    else if(C==='A'){const rx=Math.abs(N()),ry=Math.abs(N()),t=N();let f=String(N()),g;if(f.length>1){const s=f;f=s[0];g=s[1];if(s.length>2)l.splice(i,0,+s.slice(2));}else{g=String(N());if(g.length>1){const s=g;g=s[0];l.splice(i,0,+s.slice(1));}}const X=ox+N(),Y=oy+N();
      // through the middle of the arc
      const R=t*Math.PI/180,co=Math.cos(R),si=Math.sin(R),dx=(x-X)/2,dy=(y-Y)/2,x1=co*dx+si*dy,y1=-si*dx+co*dy;let a=rx||1e-6,b=ry||1e-6;const k=x1*x1/a/a+y1*y1/b/b;if(k>1){a*=Math.sqrt(k);b*=Math.sqrt(k);}const q=Math.sqrt(Math.max(0,(a*a*b*b-a*a*y1*y1-b*b*x1*x1)/((a*a*y1*y1+b*b*x1*x1)||1)))*(f===g?-1:1),cx=q*a*y1/b,cy=-q*b*x1/a,ccx=co*cx-si*cy+(x+X)/2,ccy=si*cx+co*cy+(y+Y)/2,t0=Math.atan2((y1-cy)/b,(x1-cx)/a);let dt=Math.atan2((-y1-cy)/b,(-x1-cx)/a)-t0;if(g==='1'&&dt<0)dt+=2*Math.PI;if(g==='0'&&dt>0)dt-=2*Math.PI;
      for(let j=1;j<=12;j++){const u=t0+dt*j/12;put(ccx+co*a*Math.cos(u)-si*b*Math.sin(u),ccy+si*a*Math.cos(u)+co*b*Math.sin(u));}x=X;y=Y;}
    else{i++;}
    last=C;
  }
  if(known.size>3000)known.clear();known.set(d,out);return out;
}
const refer=(v,root)=>{const m=/^url\(\s*["']?#([^"')]+)/.exec(v||'');return m?root.querySelector('#'+m[1]):null;};
// Gradients inside the drawing
function ink(o,slot,v,alpha,s,el,root,look,vw,vh){
  if(v===null||v===undefined)return false;
  if(typeof v==='number'){if(!(v>>>24)||alpha<=0)return false;o.ints(30,slot,fade(v,alpha));return true;}
  const g=refer(v,root);if(!g)return false;let from=g;while(!from.children.some(c=>c.localName==='stop')&&from.attrs.get('href')){const n=root.querySelector(from.attrs.get('href'));if(!n)break;from=n;}
  const box=g.attrs.get('gradientUnits')!=='userSpaceOnUse',b=box?roomOf(el,s,vw,vh):[0,0,1,1],stops=from.children.filter(c=>c.localName==='stop').map(c=>{const q=look(c),p=c.attrs.get('offset')||'0';return [fade(q.stopColor,q.stopOpacity*alpha),/%$/.test(p)?parseFloat(p)/100:+p||0];});
  if(!stops.length)return false;const N=(k,d,base)=>num(g,k,box?1:base,d),W=box?1:vw,H=box?1:vh;const tr=look(g).transform||(g.attrs.get('gradientTransform')?bareMove(g.attrs.get('gradientTransform')):null);
  let m=box?[b[2]||1e-6,0,0,b[3]||1e-6,b[0],b[1]]:[1,0,0,1,0,0];if(tr)m=mul(m,matrix({transform:tr,transformOrigin:[0,0],translate:null,rotate:0,scale:null},0,0));
  const tile={reflect:2,repeat:1}[g.attrs.get('spreadMethod')]||0;
  if(g.localName==='linearGradient'){o.ints(31,slot,0,tile,1).num(N('x1',0,W),N('y1',0,H),N('x2',W,W),N('y2',0,H),0,0);}
  else{const cx=N('cx',.5*W,W),cy=N('cy',.5*H,H),r=N('r',.5*W,W);o.ints(31,slot,1,tile,1).num(N('fx',cx,W),N('fy',cy,H),0,cx,cy,r);}
  o.ints(1).num(...m).ints(stops.length);for(const [c,p] of stops){o.ints(c|0);o.num(p);}
  return true;
}
let bareMove=()=>null;export const useMove=f=>{bareMove=f;};
// Shapes shown again by <use> take their colours from the <use>, not from where they were written.
const borrowed=(look,r,s)=>{const near=new Map(),f=n=>{let q=near.get(n);if(q)return q;if(n!==r&&!r.contains(n))return look(n);q=bare(n,n===r?s:f(n.parentNode));near.set(n,q);return q;};return f;};
// Draws everything under el. look gives the finished style of a node.
export function shapes(o,el,root,look,vw,vh,scale=[1,1]){
  for(const k of el.children){
    const s=look(k);if(!s||s.display==='none'||s.shown==='none')continue;const t=k.localName;
    if(/^(defs|clipPath|mask|linearGradient|radialGradient|symbol|title|desc|metadata|style|filter|pattern|script)$/.test(t))continue;
    const moved=s.transform||s.translate||s.rotate||s.scale,clip=s.clip===null&&typeof k.attrs.get('clip-path')==='string'?refer(k.attrs.get('clip-path'),root):null,hold=s.opacity<1&&(t==='g'||s.fill!==null&&s.stroke!==null)||s.filter||s.blend!=='normal',save=moved||clip||hold;
    if(s.opacity<=0)continue;
    if(save)o.ints(3);
    if(moved){const fill=s.transformBox==='fill-box'||s.transformBox==='content-box',b=fill?roomOf(k,s,vw,vh):[0,0,vw,vh],m=matrix(s,b[2],b[3]);if(m)o.op(6,...mul(mul([1,0,0,1,b[0],b[1]],m),[1,0,0,1,-b[0],-b[1]]));}
    if(clip){o.ints(10);const p=new Ink();for(const c of clip.children){p.clear();if(outlineOf(p,c,look(c),vw,vh))o.add(p.cut().slice(1));}o.ints(20,0);}
    if(hold){o.ints(70);o.num(s.opacity);o.ints(blendOf(s.blend));filterWords(o,s.filter||[]);}
    const a=hold?1:s.opacity;
    if(s.visibility==='visible'||t==='g'||t==='svg'||t==='use'){
      if(t==='g'||t==='a')shapes(o,k,root,look,vw,vh,scale);
      else if(t==='svg'){const w=num(k,'width',vw,vw),h=num(k,'height',vh,vh),f=fitBox(k,w,h);o.ints(3).op(6,1,0,0,1,num(k,'x',vw),num(k,'y',vh)).op(6,...f.m);shapes(o,k,root,look,f.vw,f.vh,scale);o.ints(4);}
      else if(t==='use'){const r=root.querySelector(k.attrs.get('href')||k.attrs.get('xlink:href')||'#_');if(r){const own=borrowed(look,r,s);o.ints(3).op(6,1,0,0,1,num(k,'x',vw),num(k,'y',vh));if(r.localName==='symbol'){const w=num(k,'width',vw,vw),h=num(k,'height',vh,vh),f=fitBox(r,w,h);o.op(6,...f.m);shapes(o,r,root,own,f.vw,f.vh,scale);}else shapes(o,{children:[r]},root,own,vw,vh,scale);o.ints(4);}}
      else if(t==='text'){words(o,k,s,look,vw,vh,a,root);}
      else if(t==='image'){const p=pictures.get(k.attrs.get('href')||k.attrs.get('xlink:href')||'');if(p?.w)picture(o,p,num(k,'x',vw),num(k,'y',vh),num(k,'width',vw,p.w),num(k,'height',vh,p.h));}
      else{
        const p=new Ink(64);if(outlineOf(p,k,s,vw,vh)){
          o.add(p.cut());const first=/^stroke/.test(s.paintOrder);
          const F=()=>{if(t!=='line'&&ink(o,0,s.fill,s.fillOpacity*a,s,k,root,look,vw,vh))o.ints(21,s.fillRule==='evenodd'?1:0);},S=()=>{const w=len(s.strokeWidth,vw);if(!(w>0)||!ink(o,1,s.stroke,s.strokeOpacity*a,s,k,root,look,vw,vh))return;const own=k.attrs.get('vector-effect')==='non-scaling-stroke',[sx,sy]=scale;if(own)o.op(25,sx,0,0,sy,0,0).ints(3).op(6,1/sx,0,0,1/sy,0,0);o.ints(40).num(w).ints(CAPS[s.lineCap]??0,JOINS[s.lineJoin]??0).num(s.miter);const d=s.dash;if(d&&d.some(v=>v>0)){const L=k.attrs.get('pathLength'),unit=L?lengthOf(k,s,vw,vh)/+L:1;o.ints(41).num(s.dashOffset*unit).ints(d.length).num(...d.map(v=>v*unit));}o.ints(22);if(d&&d.some(v=>v>0)){o.ints(41).num(0).ints(0);}if(own)o.ints(4).op(25,1/sx,0,0,1/sy,0,0);};
          if(first){S();F();}else{F();S();}
        }
      }
    }
    if(hold)o.ints(4);if(save)o.ints(4);
  }
}
export function lengthOf(el,s,vw,vh){if(el.localName==='circle'){const r=s?.r!=null?len(s.r,vw):num(el,'r',vw);return 2*Math.PI*r;}if(el.localName==='line')return Math.hypot(num(el,'x2',vw)-num(el,'x1',vw),num(el,'y2',vh)-num(el,'y1',vh));const p=points(el.attrs.get('d')||'');let n=0;for(let i=2;i+1<p.length;i+=2)n+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1]);return n;}
function words(o,k,s,look,vw,vh,a,root){
  const t=k.textContent.replace(/\s+/g,' ').trim();if(!t)return;const f=face(s),w=f.font.wide(t)*f.size;let x=num(k,'x',vw),y=num(k,'y',vh);if(s.anchor==='middle')x-=w/2;else if(s.anchor==='end')x-=w;const b=k.attrs.get('dominant-baseline');if(b==='middle'||b==='central')y+=(f.up-f.down)/2;
  const F=()=>{if(ink(o,0,s.fill,s.fillOpacity*a,s,k,root,look,vw,vh)){o.ints(50,f.font.id).num(f.size,f.apart,x,y).text(t);}},S=()=>{const q=len(s.strokeWidth,vw);if(q>0&&ink(o,1,s.stroke,s.strokeOpacity*a,s,k,root,look,vw,vh)){o.ints(40).num(q).ints(0,JOINS[s.lineJoin]??0).num(s.miter);o.ints(51,f.font.id).num(f.size,f.apart,x,y).text(t);}};
  if(/^stroke/.test(s.paintOrder)){S();F();}else{F();S();}
}
// A drawing kept in a file.
export function fromFile(text){
  const root=parse(text.replace(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>/gi,'')).find(n=>n.localName==='svg');if(!root)return null;
  const looks=new Map(),look=el=>{let s=looks.get(el);if(!s){s=bare(el,el.parentNode?.nodeType===1?look(el.parentNode):null);looks.set(el,s);}return s;};
  const v=(root.attrs.get('viewBox')||'').trim().split(/[\s,]+/).map(Number),w=parseFloat(root.attrs.get('width'))||v[2]||300,h=parseFloat(root.attrs.get('height'))||v[3]||150,f=fitBox(root,w,h),o=new Ink(1024);
  o.ints(3).op(6,...f.m);shapes(o,root,root,look,f.vw,f.vh);o.ints(4);
  return {words:o.cut(),w,h,sized:!!root.attrs.get('width')};
}
