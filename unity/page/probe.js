// Lays out a saved page and says where every element went. Used to compare with a browser (unity/tools/compare.mjs).
import {URL} from './url.js';globalThis.URL=URL;
import {document,parse,hooks} from './node.js';
import {addSheet,clearSheets,faces,world,unread,props,readValue} from './style.js';
import {flush,resize,stale,root,compare} from './page.js';
import {draw,send,order,picturesChanged} from './paint.js';
import {pictures} from './fill.js';
import {fromFile} from './svg.js';
globalThis.document=document;globalThis.location={href:'https://biti1903.github.io/game-3-anh-em/'};
hooks.image=()=>{};
const files=new Map();pictures.get=u=>{u=u.replace(/^https?:\/\/[^/]+\/game-3-anh-em\//,'').replace(/[?#].*$/,m=>/^data:/.test(u)?m:'');let p=files.get(u);if(p===undefined){if(/^data:image\/svg\+xml/.test(u))p=fromFile(decodeURIComponent(u.slice(u.indexOf(',')+1)));else if(/\.svg$/.test(u)){const t=__read(u);p=t?fromFile(t):null;}else{const [id,w,h]=__image(u).split(',').map(Number);p=w?{id,w,h}:null;}files.set(u,p);if(!p)print('no picture '+u.slice(0,60));}return p;};
globalThis.probe=(k,id,words)=>{
  const q=JSON.parse(words);clearSheets();world.coarse=q.coarse!==false;resize(q.w,q.h,q.shot?q.ratio:1);addSheet(__read('ua.css'),0);for(const c of q.css)addSheet(c);
  for(const f of faces){const r=f['unicode-range'];const l=[];if(r)for(const p of r.split(',')){const m=/U\+([\da-f]+)(?:-([\da-f]+))?/i.exec(p);l.push(parseInt(m[1],16),parseInt(m[2]||m[1],16));}const w=(f['font-weight']||'400').split(' ').map(Number);__face(f['font-family'].replace(/["']/g,''),/url\(["']?([^"')]+)/.exec(f.src)[1],w[0],w[1]??w[0],l.join(','));}
  
  document.empty();const nodes=parse(q.html);document.put(nodes.filter(n=>n.nodeType===1));
  let i=0;const els=[];const go=n=>{for(const c of n.childNodes)if(c.nodeType===1){els.push(c);go(c);}};go(document);
  els.forEach((e,i)=>{const x=q.els[i];if(!x)return;if(x.n){e.naturalWidth=x.n[0];e.naturalHeight=x.n[1];e.picture=1;}if(x.v!==undefined)e.words=x.v;if(x.modal)e.mark(32,true),document.__top=e;if(x.s){e.sx=x.s[0];e.sy=x.s[1];}});
  const t=Date.now();stale();flush();const ms=Date.now()-t;
  const out=els.map(e=>{const r=hooks.rect(e);return [r.x,r.y,r.width,r.height];});
  if(q.shot){const t0=Date.now(),l=draw(root),t1=Date.now(),o=send(l),t2=Date.now();__draw(o.i,o.n);const w=order();__order(w.i,w.n);print('draw '+(t1-t0)+' send '+(t2-t1)+' words '+o.n);__shot(q.shot,q.w,q.h,q.ratio);const t3=Date.now(),l2=draw(root),o2=send(l2);print('again '+(Date.now()-t3)+' ms words '+o2.n);}
  // the browser's own answer for every property, read the same way
  const off=new Map(),SKIP=/^(width|height|top|right|bottom|left|margin-|grid-template|d$|cx$|cy$|r$|transition|animation|border-spacing|inline|block)/,same=(a,b)=>a===b||typeof a==='number'&&typeof b==='number'&&(Math.abs(a-b)<.02||a>1e6&&colourNear(a,b))||a&&b&&typeof a==='object'&&typeof b==='object'&&Object.keys(b).length===Object.keys(a).length&&Object.keys(a).every(k=>same(a[k],b[k]));
  const PLAIN={'background-blend-mode':'normal','background-attachment':'scroll','mask-size':'auto','mask-repeat':'repeat','mask-composite':'add','mask-origin':'border-box','mask-clip':'border-box','mask-position-x':'0%','mask-position-y':'0%','grid-auto-columns':'auto','grid-auto-rows':'auto','counter-reset':'none','counter-increment':'none','scroll-padding-top':'auto','scroll-padding-right':'auto','scroll-padding-bottom':'auto','scroll-padding-left':'auto','background-clip':'border-box','background-origin':'padding-box','background-position-x':'0%','background-position-y':'0%','background-size':'auto','background-repeat':'repeat','min-width':'0px','min-height':'0px','outline-width':'3px',scale:'1',rotate:'0deg',translate:'0px'};
  const colourNear=(a,b)=>[0,8,16,24].every(n=>Math.abs((a>>>n&255)-(b>>>n&255))<=1);
  if(q.sets){const rows=q.sets.map(r=>r.split(','));els.forEach((e,i)=>{const x=q.els[i],s=e.look;if(!x||!s)return;const row=rows[x.c];if(!x.vis){const v=q.dict[row[q.props.indexOf('display')]],w=q.dict[row[q.props.indexOf('visibility')]];if(v==='none'!==(s.display==='none')||v!=='none'&&w!==s.visibility){let u=e.parentNode;while(u&&u.look&&u.look.display!=='none')u=u.parentNode;if(!u?.look){let l=off.get('hidden');if(!l)off.set('hidden',l={n:0,at:[]});l.n++;l.at.push([i,v+' '+w,s.display+' '+s.visibility]);}}return;}const c={em:s.fontSize,rem:16,vw:q.w/100,vh:q.h/100,cqw:1,cqh:1,ch:8,env:world.env,color:s.color,parentColor:s.color,parentWeight:400};
    q.props.forEach((k,j)=>{if(SKIP.test(k))return;const v=q.dict[row[j]];if(v===''||v===undefined)return;const f=props[k][0],mine=k==='display'?s.display:k==='text-wrap'&&/nowrap|pre$/.test(s.whiteSpace)?'nowrap':s[f];let r;if(PLAIN[k]===v&&(mine===null||mine==='auto'||mine===0))return;if(/currentcolor/.test(mine)||k==='user-select'||k==='appearance'||k==='scrollbar-width'||k==='transform-origin')return;if(k==='line-height'&&mine?.m!==undefined){if(Math.abs(parseFloat(v)-mine.m*s.fontSize)>.02){let l=off.get(k);if(!l)off.set(k,l={n:0,at:[]});l.n++;l.at.push([i,v,mine.m*s.fontSize]);}return;}if(k==='color'||k==='font-size'){r=k==='color'?readValue('background-color',v,c):parseFloat(v);}else r=readValue(k,/image$/.test(k)?v.replaceAll('https://biti1903.github.io/game-3-anh-em/',''):v.replace('flow-start','flex-start').replace('flow-end','flex-end').replace('flow-root','block'),c);if(!same(r,mine)){let l=off.get(k);if(!l)off.set(k,l={n:0,at:[]});l.n++;if(l.at.length<3)l.at.push([i,v,JSON.stringify(mine)]);}});});}
  __out(JSON.stringify({ms,out,off:[...off],unread:[...unread.keys()].slice(0,200)}));
};
