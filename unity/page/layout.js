// Where every box goes: blocks, lines of words, flex rows, grids and free-standing boxes.
import {len} from './values.js';
import {world} from './style.js';
import {face,wide,letters,pieces} from './text.js';
import {inlineLevel,outOfFlow} from './box.js';

const no=undefined,AUTO='auto';
const near=(a,b)=>Math.abs(a-b)<.01;
// Something in this box changed: it and whatever holds it are laid out again.
export const loose=new Set();
export function spoil(b){for(;b;b=b.parent){if(b.dirty)return;b.dirty=true;b.memo=null;b.wide=null;b.items=null;if(b.kind!=='text'&&b.kind!=='break'&&outOfFlow(b.s)&&b.base&&!b.base.dirty){loose.add(b);return;}}}

const share=(l,pw)=>typeof l==='number'?l:pw===no||pw!==pw?0:len(l,pw);
// lines are whole dots of the screen
const thin=v=>v?Math.max(1,Math.floor(v*world.ratio+.01))/world.ratio:0;
function edges(b,pw){
  const s=b.s;b.bt=thin(s.bt);b.br=thin(s.br);b.bb=thin(s.bb);b.bl=thin(s.bl);
  b.pt=share(s.pt,pw);b.pr=share(s.pr,pw);b.pb=share(s.pb,pw);b.pl=share(s.pl,pw);
  // a tick box of the browser's own look has no room or line around it
  if(b.el?.localName==='input'&&/^(checkbox|radio)$/.test(b.el.type)&&s.appearance!=='none')b.bt=b.br=b.bb=b.bl=b.pt=b.pr=b.pb=b.pl=0;
  b.auto=(s.mt===AUTO?1:0)|(s.mr===AUTO?2:0)|(s.mb===AUTO?4:0)|(s.ml===AUTO?8:0);
  b.mt=s.mt===AUTO?0:share(s.mt,pw);b.mr=s.mr===AUTO?0:share(s.mr,pw);b.mb=s.mb===AUTO?0:share(s.mb,pw);b.ml=s.ml===AUTO?0:share(s.ml,pw);
}
const padW=b=>b.bl+b.br+b.pl+b.pr,padH=b=>b.bt+b.bb+b.pt+b.pb;
const word=v=>typeof v==='string';
// A written width or height as the outside of the box; undefined when it is up to the content.
function said(v,base,b,tall){if(word(v))return no;if(typeof v!=='number'&&(base===no||base!==base))return no;const n=len(v,base),p=tall?padH(b):padW(b);return b.s.boxSizing==='border-box'?Math.max(n,p):Math.max(0,n)+p;}
function sizeW(b,v,pw){if(!word(v))return said(v,pw,b,false);if(v===AUTO)return no;const m=span(b);return v==='min-content'?m[0]:v==='max-content'?m[1]:v==='stretch'?(pw===no?no:pw-b.ml-b.mr):Math.min(Math.max(m[0],pw===no?m[1]:pw-b.ml-b.mr),m[1]);}
const lowW=(b,pw)=>{const v=sizeW(b,b.s.minWidth,pw);return v===no?0:v;},topW=(b,pw)=>{const v=b.s.maxWidth;if(v===Infinity)return v;const n=sizeW(b,v,pw);return n===no?Infinity:n;};
const lowH=(b,ph)=>{const v=said(b.s.minHeight,ph,b,true);return v===no?0:v;},topH=(b,ph)=>{if(b.s.maxHeight===Infinity)return Infinity;const v=said(b.s.maxHeight,ph,b,true);return v===no?Infinity:v;};
const fit=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const scrolls=s=>s.ox!=='visible'&&s.ox!=='clip';

// ---- things with a size of their own
function natural(b){
  const el=b.el,t=el.localName,a=el.attrs;
  if(t==='img')return el.naturalWidth?{w:el.naturalWidth,h:el.naturalHeight,r:el.naturalWidth/el.naturalHeight}:{w:0,h:0,r:null};
  if(t==='canvas'){const w=+(a.get('width')??300),h=+(a.get('height')??150);return {w,h,r:h?w/h:null};}
  if(t==='svg'){const v=(a.get('viewBox')||'').split(/[\s,]+/).map(Number),w=parseFloat(a.get('width')),h=parseFloat(a.get('height')),r=v[2]&&v[3]?v[2]/v[3]:w&&h?w/h:null;return {w:w||no,h:h||no,r,loose:true};}
  if(t==='video')return {w:el.videoWidth||300,h:el.videoHeight||150,r:2};
  if(t==='iframe')return {w:300,h:150,r:null};
  const f=face(b.s);
  if(t==='input'){const k=el.type;if(k==='checkbox'||k==='radio')return {w:13,h:13,r:null};if(k==='range')return {w:129,h:16,r:null};return {w:Math.ceil((+(a.get('size')||20))*wide(f,'0')*.95),h:f.line,r:null};}
  if(t==='textarea')return {w:+(a.get('cols')||20)*wide(f,'0'),h:+(a.get('rows')||2)*f.line,r:null};
  if(t==='select')return {w:Math.max(20,...el.options.map(o=>wide(f,o.textContent.trim())))+20,h:f.line,r:null};
  if(t==='progress')return {w:b.s.fontSize*10,h:b.s.fontSize,r:null};
  return {w:0,h:0,r:null};
}
// Size of a replaced box: outside width and height from what is written and what the picture says.
function atomSize(b,pw,ph,W,H,room){
  const s=b.s,n=natural(b),pad=padW(b),padv=padH(b),ratio=s.ratio||n.r;
  let w=W!==no?W:sizeW2(b,s.width,pw),h=H!==no?H:said(s.height,ph,b,true);
  const lo=lowW2(b,pw),hi=topW2(b,pw),lh=lowH(b,ph),hh=topH(b,ph);
  if(w!==no)w=fit(w,W===no?lo:0,W===no?hi:Infinity);if(h!==no)h=fit(h,H===no?lh:0,H===no?hh:Infinity);
  if(w===no&&h===no){
    let nw=n.w,nh=n.h;
    if(n.loose&&nw===no&&nh===no){if(ratio&&room!==no){nw=Math.max(0,room-pad);nh=nw/ratio;}else{nw=300;nh=ratio?300/ratio:150;}}else if(nw===no)nw=ratio?nh*ratio:300;else if(nh===no)nh=ratio?nw/ratio:150;
    if(s.ratio)nh=nw/s.ratio;
    w=nw+pad;h=nh+padv;
    if(ratio){
      // keep the shape while the limits push
      const cw=x=>fit(x,lo,hi),ch=x=>fit(x,lh,hh);const w1=cw(w),h1=ch(h);
      if(w1!==w&&h1===h){w=w1;h=ch((w-pad)/ratio+padv);}else if(h1!==h&&w1===w){h=h1;w=cw((h-padv)*ratio+pad);}
      else if(w1!==w&&h1!==h){if((w1-pad)/ratio+padv<=h1===w1<w){w=w1;h=ch((w-pad)/ratio+padv);}else{h=h1;w=cw((h-padv)*ratio+pad);}}
    }else{w=cw_(w,lo,hi);h=cw_(h,lh,hh);}
  }else if(h===no){h=ratio?(w-pad)/ratio+padv:(n.h??150)+padv;h=fit(h,lh,hh);}
  else if(w===no){w=ratio?(h-padv)*ratio+pad:(n.w??300)+pad;w=fit(w,lo,hi);}
  return [w,h];
}
const cw_=fit;
const sizeW2=(b,v,pw)=>word(v)?no:said(v,pw,b,false),lowW2=(b,pw)=>{const v=sizeW2(b,b.s.minWidth,pw);return v===no?0:v;},topW2=(b,pw)=>{if(b.s.maxWidth===Infinity)return Infinity;const v=sizeW2(b,b.s.maxWidth,pw);return v===no?Infinity:v;};

// ---- how narrow and how wide a box could be (outside, without margins, not looking at its own written width)
function span(b){
  if(b.wide)return b.wide;
  // shares of an unknown width count as nothing here; the real margins come back afterwards
  const {mt,mr,mb,ml,pt,pr,pb,pl}=b;edges(b,no);const w=spanOf(b);b.mt=mt;b.mr=mr;b.mb=mb;b.ml=ml;b.pt=pt;b.pr=pr;b.pb=pb;b.pl=pl;return w;
}
function spanOf(b){
  const pad=padW(b);let m;
  if(b.kind==='atom'){const w=atomSize(b,no,no,no,no)[0];m=[w,w];return b.wide=m;}
  if(b.kind==='flex'){
    const row=!/^column/.test(b.s.flexDirection),gap=share(b.s.colGap,0),k=b.kids.filter(c=>!outOfFlow(c.s));let lo=0,hi=0;
    if(!row&&b.s.flexWrap!=='nowrap'&&b.capH<1e9){
      // columns that fill up go on beside each other
      const step=share(b.s.rowGap,0);let y=0,wide_=0,all=0;for(const c of k){const [a,z]=reach(c,b.givenH);lo=Math.max(lo,a);const t=(c.kind==='atom'?atomSize(c,no,no,z-c.ml-c.mr,no)[1]:tallAt(c,z-c.ml-c.mr,no,no))+c.mt+c.mb;if(y&&y+step+t>b.capH+.02){all+=wide_+gap;y=0;wide_=0;}y+=(y?step:0)+t;wide_=Math.max(wide_,z);}
      m=[lo,all+wide_];return b.wide=[m[0]+pad,Math.max(m[0],m[1])+pad];
    }
    for(const c of k){const [a,z]=reach(c,b.givenH);if(row){hi+=z;if(b.s.flexWrap==='nowrap')lo+=a;else lo=Math.max(lo,a);}else{lo=Math.max(lo,a);hi=Math.max(hi,z);}}
    if(row&&k.length>1){hi+=gap*(k.length-1);if(b.s.flexWrap==='nowrap')lo+=gap*(k.length-1);}m=[lo,hi];
  }else if(b.kind==='grid')m=gridSpan(b);
  else if(b.inlines)m=lineSpan(b);
  else{let lo=0,hi=0,fl=0;for(const c of b.kids||[]){if(outOfFlow(c.s))continue;const [a,z]=reach(c,no);lo=Math.max(lo,a);if(c.s.float!=='none')fl+=z;else hi=Math.max(hi,z);}m=[lo,Math.max(hi,fl)];}
  return b.wide=[m[0]+pad,Math.max(m[0],m[1])+pad];
}
// What a box asks of the one around it, margins and written sizes counted.
function reach(c,ph){
  edges(c,no);const s=c.s,side=c.ml+c.mr;let lo,hi;
  if(c.kind==='atom'){const [w]=atomSize(c,no,ph,no,no);const soft=typeof s.width==='object'||typeof s.maxWidth==='object';return [(soft?Math.min(w,padW(c)):w)+side,w+side];}
  const w=word(s.width)?(s.width===AUTO?no:sizeW(c,s.width,no)):typeof s.width==='number'?said(s.width,0,c,false):no;
  if(w!==no)lo=hi=w;else{
    const h=s.ratio?said(s.height,ph,c,true):no;
    if(h!==no&&s.width===AUTO){const p=s.boxSizing==='border-box';lo=hi=p?h*s.ratio:(h-padH(c))*s.ratio+padW(c);}else [lo,hi]=span(c);
  }
  const a=lowW(c,no),z=topW(c,no);lo=fit(lo,a,z);hi=fit(hi,a,z);if(a>z)lo=hi=a;
  return [lo+side,hi+side];
}

// ---- laying out: given the outside width, and the outside height if it is known, sets the inside and the height
export function layout(b,W,H,ph){
  if(!b.dirty&&near(b.dW,W)&&(H===no?b.dH===-1:near(b.dH,H))&&(ph===no?b.dP===-1:b.dP===ph))return;
  b.w=W;b.dW=W;b.dH=H===no?-1:H;b.dP=ph===no?-1:ph;b.tp=b.tn=b.bp=b.bn=0;b.thru=false;b.line=b.lastLine=-1;
  const s=b.s;if(b.kind==='flex')b.capH=topH(b,ph)-padH(b);
  if(b.kind==='atom'){b.h=H!==no?H:atomSize(b,no,ph,W,no)[1];keep(b,W,H,ph);b.dirty=false;held(b);return;}
  let given=H;
  if(given===no){given=said(s.height,ph,b,true);if(given!==no)given=fit(given,lowH(b,ph),topH(b,ph));if(given!==no&&lowH(b,ph)>given)given=lowH(b,ph);}
  let shape=no;if(given===no&&s.ratio){shape=s.boxSizing==='border-box'?W/s.ratio:(W-padW(b))/s.ratio+padH(b);if(b.s.oy!=='visible')given=fit(shape,lowH(b,ph),topH(b,ph));}
  const run=h=>{b.givenH=h===no?no:h-padH(b);const c=b.kind==='flex'?flex(b,W,h):b.kind==='grid'?grid(b,W,h):b.inlines?lines(b,W,h):flow(b,W,h);return c+padH(b);};
  let tall=run(given===no&&shape!==no&&b.kind==='block'?fit(shape,lowH(b,ph),topH(b,ph)):given); // a part of a height that comes from the width is a part of something known
  if(given!==no)b.h=given;
  else{
    if(shape!==no)tall=Math.max(tall,shape);const lo=lowH(b,ph),hi=topH(b,ph),v=fit(tall,lo,hi),w=lo>v?lo:v;
    if(!near(w,tall)&&(b.kind==='flex'||b.kind==='grid'||b.kids?.some(k=>k.kind!=='text'&&k.kind!=='break'&&(typeof k.s.height==='object')))){b.dirty=true;b.capped=w<tall;run(w);b.capped=false;}
    else if(shape!==no&&(b.kind==='flex'||b.kind==='grid'))run(w);
    b.h=w;if(w>0&&b.thru)b.thru=false;
  }
  // what is left of the height goes round the content of a button, or where the page wants it
  if(b.kind==='block'&&b.h>tall+.01){const how=b.el?.localName==='button'?'center':s.alignContent.replace('safe ','');if(how==='center'||how==='end'||how==='flex-end')sink(b,(b.h-tall)*(how==='center'?.5:1));}
  b.dirty=false;keep(b,W,H,ph);held(b);
}
function keep(b,W,H,ph){(b.memo||=[]).push([W,H,ph,b.h,b.line,b.lastLine,b.tp,b.tn,b.bp,b.bn,b.thru]);if(b.memo.length>6)b.memo.shift();}
// Only the height is asked for: an answer given before is enough.
function tallAt(b,W,H,ph){
  if(!b.dirty&&b.memo)for(const m of b.memo)if(near(m[0],W)&&m[1]===H&&m[2]===ph){b.line=m[4];b.lastLine=m[5];return m[3];}
  layout(b,W,H,ph);return b.h;
}

// ---- blocks one under the other
const ownRoom=b=>b.kind!=='block'||b.s.ox!=='visible'||b.s.oy!=='visible'||outOfFlow(b.s)||b.s.float!=='none'||b.s.contain!=='normal'||/^inline/.test(b.s.display)||b.s.display==='-webkit-box'||!b.parent||b.parent.kind==='flex'||b.parent.kind==='grid'||b.el&&(b.el.localName==='button'||b.el.localName==='fieldset');
const widthIn=(c,room)=>{
  // the width a block takes in a row of its own
  let w=sizeW(c,c.s.width,room);
  if(w===no){
    if(c.s.ratio&&c.s.width===AUTO){const h=said(c.s.height,c.parent?.givenH,c,true);if(h!==no)w=c.s.boxSizing==='border-box'?h*c.s.ratio:(h-padH(c))*c.s.ratio+padW(c);}
    if(w===no){const all=Math.max(0,room-c.ml-c.mr);if(c.el&&(c.el.localName==='button')||c.s.float!=='none'){const m=span(c);w=Math.min(Math.max(m[0],all),m[1]);}else w=all;}
  }
  const lo=lowW(c,room),hi=topW(c,room);return Math.max(lo,Math.min(hi,w));
};
function flow(b,W,H){
  const s=b.s,cw=Math.max(0,W-padW(b)),left=b.bl+b.pl,top=b.bt+b.pt,ch=H===no?no:H-padH(b);let y=0,p=0,n=0,started=false,floats=null;
  if(s.display==='-webkit-box'&&s.clamp)return clampFlow(b,cw,left,top);
  const own=ownRoom(b),openTop=!own&&!b.bt&&!b.pt,openEnd=!own&&!b.bb&&!b.pb&&H===no;
  for(const c of b.kids||[]){
    if(c.kind!=='text'&&c.kind!=='break'&&outOfFlow(c.s)){c.sx=left;c.sy=top+y+(started||!openTop?p+n:0);c.place=null;continue;}
    edges(c,cw);let w;
    if(c.s.float!=='none'){w=c.kind==='atom'?atomSize(c,cw,ch,no,no)[0]:widthIn(c,cw);layout(c,w,no,ch);floats||=[];const at=c.s.float==='right'?cw-w-c.mr:c.ml;c.x=left+at;c.y=top+y+p+n+c.mt;floats.push({left:c.s.float==='left',edge:c.s.float==='left'?at+w+c.mr:at-c.ml,to:y+p+n+c.mt+c.h+c.mb});shift(c,cw,ch);continue;}
    if(c.kind==='atom'){const z=atomSize(c,cw,ch,no,no);w=z[0];layout(c,w,z[1],ch);}
    else{w=widthIn(c,cw);if(floats&&c.el===null){const now=y+p+n;let l=0,r=cw;for(const f of floats)if(f.to>now)f.left?l=Math.max(l,f.edge):r=Math.min(r,f.edge);if(l||r<cw){c.floatLeft=l;w=r-l;}else c.floatLeft=0;}else c.floatLeft=0;layout(c,w,no,ch);}
    p=Math.max(p,c.mt,c.tp);n=Math.min(n,c.mt,c.tn);
    if(c.thru){c.x=left+c.ml;c.y=top+y+p+n;p=Math.max(p,c.mb,c.bp);n=Math.min(n,c.mb,c.bn);shift(c,cw,ch);continue;}
    if(!started&&openTop){b.tp=p;b.tn=n;}else y+=p+n;started=true;
    const spare=cw-w-c.ml-c.mr;let x=c.ml+(c.floatLeft||0);if(spare>0){if((c.auto&10)===10)x=spare/2;else if(c.auto&8)x=c.ml+spare;else if(!c.auto&&c.w<cw&&false)x=c.ml;}
    c.x=left+x;c.y=top+y;y+=c.h;if(b.line<0&&c.line>=0)b.line=c.y+c.line;if(c.lastLine>=0)b.lastLine=c.y+c.lastLine;shift(c,cw,ch);
    p=Math.max(0,c.mb,c.bp);n=Math.min(0,c.mb,c.bn);
  }
  if(!started&&openTop&&openEnd&&!said(s.minHeight,0,b,true)){b.thru=true;b.tp=p;b.tn=n;b.bp=p;b.bn=n;return 0;}
  if(openEnd&&started){b.bp=p;b.bn=n;}else if(started||!openTop)y+=p+n;else{b.tp=p;b.tn=n;}
  if(floats&&own)for(const f of floats)y=Math.max(y,f.to);
  return y;
}
const sink=(b,d)=>{if(!b.kids)return;for(const c of b.kids)if(c.kind!=='text'&&!outOfFlow(c.s))c.y+=d;if(b.lines)for(const l of b.lines){l.y+=d;for(const p of l.parts)if(p.text)p.y+=d;}if(b.line>=0)b.line+=d;if(b.lastLine>=0)b.lastLine+=d;for(const c of b.kids)if(c.frags)moveFrags(c,d);};
const moveFrags=(c,d)=>{for(const f of c.frags)f.y+=d;for(const k of c.kids||[])if(k.frags)moveFrags(k,d);else if(k.kind!=='text'&&k.kind!=='break'&&k.kind!=='inline')k.y+=d;};
// Relative boxes stand a little off their place.
function shift(c,cw,ch){
  c.offX=c.offY=0;const s=c.s;if(s.position!=='relative')return;
  let dx=0,dy=0;if(s.left!==AUTO)dx=share(s.left,cw);else if(s.right!==AUTO)dx=-share(s.right,cw);if(s.top!==AUTO&&(typeof s.top==='number'||ch!==no))dy=share(s.top,ch);else if(s.bottom!==AUTO&&(typeof s.bottom==='number'||ch!==no))dy=-share(s.bottom,ch);
  c.x+=dx;c.y+=dy;c.offX=dx;c.offY=dy;
}
// Old way to cut a text after some lines.
function clampFlow(b,cw,left,top){
  let y=0,left_=b.s.clamp;b.cut=null;
  for(const c of b.kids||[]){if(outOfFlow(c.s)){c.sx=left;c.sy=top+y;continue;}edges(c,cw);layout(c,widthIn(c,cw),no,no);y+=c.mt;c.x=left+c.ml;c.y=top+y;if(c.lines&&c.inlines){if(left_>0&&c.lines.length>left_){const l=c.lines[left_-1];c.cut=left_;y+=l.y+l.h;left_=0;b.line<0&&(b.line=c.y+c.line);return y;}left_-=c.lines.length;}y+=c.h+c.mb;if(b.line<0)b.line=c.y+c.line;}
  return y;
}

// ---- lines of words
function gather(b){
  const out=[];let spaced=true,joined=null;
  // brk: a line may end before this one
  const go=(k,flat)=>{
    for(const c of k){
      if(c.kind==='text'){
        const s=c.s,ws=s.whiteSpace,keep=/^pre|break/.test(ws)&&ws!=='pre-line',wraps=ws!=='nowrap'&&ws!=='pre',f=face(s),split=/anywhere|break-word/.test(s.overflowWrap)||/break/.test(s.wordBreak);
        let t=c.text;
        for(const [li,ln] of (ws==='normal'||ws==='nowrap'?[t]:t.split('\n')).entries()){
          if(li){out.push({t:'br',s,f});spaced=true;}
          const bits=keep?ln.split(/( |\t)/):ln.split(/([ \t\n\r\f]+)/);
          for(let i=0;i<bits.length;i++){
            const w=bits[i];if(!w)continue;
            if(i%2){if(!keep&&spaced)continue;spaced=true;out.push({t:'space',w:f.space*(keep&&w==='\t'?4:1),s,f,c,o:c.parent,wraps,keep});continue;}
            const l=pieces(w);
            for(let j=0;j<l.length;j++){const last=out.at(-1);let brk=wraps&&(j>0||spaced&&out.length>0||joined==='atom');out.push({t:'word',text:l[j],w:wide(f,l[j]),s,f,c,o:c.parent,brk,split});spaced=false;joined='word';}
          }
        }
      }else if(c.kind==='break'){out.push({t:'br',s:c.s,f:face(c.s),box:c});spaced=true;}
      else if(outOfFlow(c.s))out.push({t:'free',box:c});
      else if(c.s.float!=='none')out.push({t:'float',box:c});
      else if(c.kind==='inline'){edges(c,no);out.push({t:'open',box:c,w:c.ml+c.bl+c.pl,s:c.s});go(c.kids||[]);out.push({t:'shut',box:c,w:c.mr+c.br+c.pr,s:c.s});}
      else{const wraps=c.parent.s.whiteSpace!=='nowrap'&&c.parent.s.whiteSpace!=='pre';out.push({t:'atom',box:c,brk:wraps&&out.length>0,s:c.s,wraps});spaced=false;joined='atom';}
    }
  };
  go(b.kids||[]);
  // a break before a word is really before the marks that open just ahead of it
  for(let i=1;i<out.length;i++)if((out[i].t==='word'||out[i].t==='atom')&&out[i].brk){let j=i;while(j>0&&out[j-1].t==='open')j--;if(j<i){out[j].brk=true;out[i].brk=false;}}
  return b.items=out;
}
function lineSpan(b){
  const it=b.items||gather(b);let lo=0,hi=0,run=0,all=0,gap=0,wait=0,fl=0;
  const f0=b.s.textIndent;all=run=typeof f0==='number'?f0:0;
  for(const u of it){
    if(u.t==='free')continue;
    if(u.t==='float'){const [a,z]=reach(u.box,no);lo=Math.max(lo,a);fl+=z;continue;}
    if(u.t==='br'){hi=Math.max(hi,all);all=0;lo=Math.max(lo,run);run=0;gap=wait=0;continue;}
    if(u.t==='space'){gap+=u.w;wait+=u.w;continue;}
    let a=u.w,z=u.w;if(u.t==='atom'){[a,z]=reach(u.box,no);}
    if(u.brk){lo=Math.max(lo,run);run=0;wait=0;}else if(z||u.t==='word'){run+=wait;wait=0;}
    if(u.t==='word'&&u.split&&/anywhere/.test(u.s.overflowWrap)&&a){for(const c of letters(u.text))lo=Math.max(lo,wide(u.f,c));}
    else run+=a;
    if(z||u.t==='word'){all+=gap+z;gap=0;}
  }
  lo=Math.max(lo,run);hi=Math.max(hi,all)+fl;return [lo,Math.max(lo,hi)];
}
const shutOf=b=>{let w=0;for(;b&&b.kind==='inline';b=b.parent)w+=0;return w;};
function breakLines(b,it,cw,ch,floats){
  // greedy: fill a line, go back to the last place it may end
  const out=[];let from=0,i=0,x=0,gap=0,best=-1;const indent=share(b.s.textIndent,cw);x=indent;let room=cw-(floats?.(0)||0);
  const push=(to,next)=>{out.push([from,to]);from=next;x=0;gap=0;best=-1;room=cw-(floats?.(out.length)||0);};
  while(i<it.length){
    const u=it[i];
    if(u.t==='br'){push(i,i+1);out.at(-1).hard=true;i++;continue;}
    if(u.t==='free'||u.t==='float'){i++;continue;}
    if(u.brk&&i>from)best=i;
    if(u.t==='space'){gap+=u.w;i++;continue;}
    const w=u.w;
    if(x+gap+w>room+.02&&w>0){
      if(best>from){const at=best;push(at,at);i=at;continue;}
      if(u.t==='word'&&u.split&&u.text.length>1&&(x+gap+w>room)){
        // no place to end: cut the word itself
        const l=letters(u.text);let k=0,t='',tw=0;for(;k<l.length;k++){const nw=wide(u.f,t+l[k]);if(x+gap+nw>room&&(k>0||x+gap>0&&i>from))break;t+=l[k];tw=nw;}
        if(k===0){push(i,i);continue;}
        if(k<l.length){it.splice(i,1,{...u,text:t,w:tw},{...u,text:l.slice(k).join(''),w:wide(u.f,l.slice(k).join('')),brk:false});push(i+1,i+1);i++;continue;}
      }
    }
    x+=gap+w;gap=0;i++;
  }
  if(from<it.length||!out.length||out.at(-1)?.hard)out.push([from,it.length]);
  return out;
}
function lines(b,W,H){
  const s=b.s,cw=Math.max(0,W-padW(b)),left=b.bl+b.pl,top=b.bt+b.pt,ch=H===no?no:H-padH(b);let it=b.items||gather(b);
  // atoms get their own size first
  for(const u of it)if(u.t==='atom'){const c=u.box;edges(c,cw);let w;if(c.kind==='atom'){const z=atomSize(c,cw,ch,no,no,cw-c.ml-c.mr);w=z[0];layout(c,w,z[1],ch);}else{w=sizeW(c,s_w(c),cw);if(w===no){const h=c.s.ratio?said(c.s.height,ch,c,true):no;if(h!==no)w=c.s.boxSizing==='border-box'?h*c.s.ratio:(h-padH(c))*c.s.ratio+padW(c);else{const m=span(c),room=cw-c.ml-c.mr;w=Math.min(Math.max(m[0],room),m[1]);}}w=Math.max(lowW(c,cw),Math.min(topW(c,cw),w));layout(c,w,no,ch);}u.w=c.w+c.ml+c.mr;}
    else if(u.t==='open'){edges(u.box,cw);u.w=u.box.ml+u.box.bl+u.box.pl;}else if(u.t==='shut')u.w=u.box.mr+u.box.br+u.box.pr;
  if(it.some(u=>u.cutUp))it=b.items=gather(b);
  // pictures that float take the side of the first lines
  let floats=null,fl=0,fr=0,flTo=0;const f0=face(s);
  for(const u of it)if(u.t==='float'){const c=u.box;edges(c,cw);const w=c.kind==='atom'?atomSize(c,cw,ch,no,no)[0]:widthIn(c,cw);layout(c,w,no,ch);const lefty=c.s.float==='left';c.x=left+(lefty?fl+c.ml:cw-fr-w-c.mr);c.y=top+c.mt;if(lefty)fl+=w+c.ml+c.mr;else fr+=w+c.ml+c.mr;flTo=Math.max(flTo,c.h+c.mt+c.mb);shift(c,cw,ch);}
  if(fl||fr)floats=n=>n*f0.line<flTo-.01?fl+fr:0;
  let list=breakLines(b,it,cw,ch,floats);it=b.items;
  if(list.length>1&&list.length<=10&&/balance/.test(s.textWrap)&&!floats){let lo=cw/list.length*.5,hi=cw;const n=list.length;if(it.every(u=>!(u.t==='word'&&u.split&&u.w>cw))){for(let k=0;k<14&&hi-lo>.5;k++){const m=(lo+hi)/2,t=breakLines(b,it.slice(),m,ch,null);if(t.length<=n&&fitsAll(it,t,m))hi=m;else lo=m;}list=breakLines(b,it,hi,ch,null);}}
  else if(list.length>1&&/pretty/.test(s.textWrap)&&!floats)list=pretty(b,it,list,cw,ch);
  const out=[];let y=0;const align=s.textAlign,edge=align==='center'?.5:align==='right'||align==='end'?1:0;
  const open=[];for(const c of b.kids||[])clearFrags(c);
  const frag=(box,x,up,down,ly)=>({x,y:0,w:0,h:up+down+box.pt+box.pb+box.bt+box.bb,first:true,last:false,box});
  list.forEach(([from,to],li)=>{
    // the space at the end of a line hangs out of sight
    let end=to;while(end>from&&(it[end-1].t==='space'&&!it[end-1].keep||it[end-1].t==='free'))end--;
    let start=from;while(start<end&&it[start].t==='space'&&!it[start].keep)start++;
    let w=li?0:share(s.textIndent,cw);const base0=w;for(let i=start;i<to;i++){const u=it[i];if(i<end||u.t==='shut'||u.t==='open')w+=u.t==='br'?0:u.w||0;}
    const shortBy=floats?.(li)||0,offL=shortBy?fl:0;let x=left+offL+Math.max(0,(cw-shortBy-w))*edge+base0;
    // heights: how far each thing goes above and below the line of the letters
    const half=f=>f.half||=(()=>{const r=world.ratio,a=f.up+Math.floor((f.line-f.up-f.down)/2*r+1e-6)/r;return [a,f.line-a];})();
    // A block written inside words, as a field in its label, stands on a line without letters: that is as high as the block.
    let solid=false;for(let i=start;i<to;i++){const u=it[i];if(u.t==='atom'){solid=!solid&&!inlineLevel(u.box);if(!solid)break;}else if(u.t==='word'){solid=false;break;}}
    let [A,D]=solid?[0,0]:half(f0);const lift=[0];let dy=0;const later=[];
    const raise=(st,f,parentF)=>{const v=st.valign;if(typeof v==='number')return -v;if(typeof v==='object')return -len(v,f.line);return v==='sub'?parentF.size*.2:v==='super'?-parentF.size*.34:v==='middle'?0:0;};
    // boxes still open from the line before count too
    const seen=[];let depth=0;for(const o of open){dy=o.dy;const [a,d]=half(face(o.box.s));if(!solid){A=Math.max(A,a-dy);D=Math.max(D,d+dy);}seen.push(o.dy);}
    const stack=open.map(o=>o.dy);
    for(let i=start;i<to;i++){
      const u=it[i];
      if(u.t==='open'){const p=stack.at(-1)??0,f=face(u.box.s),pf=u.box.parent.kind==='inline'?face(u.box.parent.s):f0;let d=p+raise(u.box.s,f,pf);if(u.box.s.valign==='middle')d=p+(f.up-f.down)/2-pf.font.x*pf.size/2;u.dy=d;stack.push(d);const [a,z]=half(f);if(!solid){A=Math.max(A,a-d);D=Math.max(D,z+d);}}
      else if(u.t==='shut')stack.pop();
      else if(u.t==='atom'){
        const c=u.box,h=c.h+c.mt+c.mb,p=stack.at(-1)??0,pf=c.parent.kind==='inline'?face(c.parent.s):f0,v=c.s.valign;let a;
        if(v==='top'||v==='bottom'){later.push([u,h,v]);continue;}
        if(v==='middle')a=h/2+pf.font.x*pf.size/2;else if(v==='text-top')a=pf.up;else if(v==='text-bottom')a=h-pf.down;
        else{const bl=c.kind==='atom'||scrolls(c.s)&&c.kind==='block'?-1:(c.kind==='block'?(c.lastLine>=0?c.lastLine:-1):c.line);a=bl<0?h:c.mt+bl;if(typeof v==='number')a+=v;else if(typeof v==='object')a+=len(v,pf.line);else if(v==='sub')a-=pf.size*.2;else if(v==='super')a+=pf.size*.34;}
        a-=p;u.up=a;A=Math.max(A,a);D=Math.max(D,h-a);
      }
      else if(u.t==='word'&&u.f!==f0&&u.o.kind!=='inline'){const [a,z]=half(u.f);A=Math.max(A,a);D=Math.max(D,z);}
    }
    for(const [u,h,v] of later){if(v==='top'){u.up=A;if(h>A+D)D=h-A;}else{if(h>A+D)A=h-D;u.up=h-D;}}
    // an empty line that holds only marks takes no room
    const real=[];const holds=it.slice(from,to).some(u=>u.t==='word'||u.t==='atom'||u.t==='space'&&u.keep||(u.t==='open'||u.t==='shut')&&(u.w||u.box.bt||u.box.pt))||list[li].hard;
    const h=holds?A+D:0,line=top+y+A,parts=[];let run=null;
    const st2=open.map(o=>o);for(const o of st2){o.frag=frag(o.box,x,0,0);const f=face(o.box.s);o.frag.y=line+o.dy-f.up-o.box.pt-o.box.bt;o.frag.h=f.up+f.down+o.box.pt+o.box.pb+o.box.bt+o.box.bb;o.frag.first=false;}
    for(let i=start;i<to;i++){
      const u=it[i],hang=i>=end;
      if(u.t==='open'){const c=u.box,f=face(c.s);x+=c.ml;const o={box:c,dy:u.dy};o.frag=frag(c,x,0,0);o.frag.y=line+u.dy-f.up-c.pt-c.bt;o.frag.h=f.up+f.down+c.pt+c.pb+c.bt+c.bb;open.push(o);x+=c.bl+c.pl;run=null;}
      else if(u.t==='shut'){const o=open.pop(),c=u.box;x+=c.pr+c.br;o.frag.w=x-o.frag.x;o.frag.last=true;(c.frags||=[]).push(o.frag);x+=c.mr;run=null;}
      else if(u.t==='word'||u.t==='space'){
        if(hang)continue;const d=open.at(-1)?.dy||0;
        if(u.t==='space'){if(run&&run.s===u.s&&run.c.parent===u.o){run.text+=' ';run.w+=u.w;}else{run={text:' ',x,y:line+d,w:u.w,s:u.s,f:u.f,c:u.c};parts.push(run);}x+=u.w;continue;}
        if(run&&run.s===u.s&&run.c.parent===u.o){run.text+=u.text;run.w+=u.w;}else{run={text:u.text,x,y:line+d,w:u.w,s:u.s,f:u.f,c:u.c};parts.push(run);}x+=u.w;
      }
      else if(u.t==='atom'){const c=u.box;c.x=x+c.ml;c.y=line-u.up+c.mt;x+=u.w;parts.push({box:c});run=null;shift(c,cw,ch);}
      else if(u.t==='free'){const c=u.box;c.sx=/^inline/.test(c.s.shown)?x:left;c.sy=top+y+(/^inline/.test(c.s.shown)||!parts.length?0:h);c.place=null;}
      else if(u.t==='br'&&u.box){}
    }
    for(const o of open){o.frag.w=x-o.frag.x;if(o.frag.w>.01||o.box.frags||o.box.pl||o.box.bl)(o.box.frags||=[]).push(o.frag);}
    if(holds||parts.length){out.push({y:top+y,h,base:line,w,parts,from,to});if(b.line<0)b.line=line;b.lastLine=line;}
    y+=h;
  });
  b.lines=out;for(const c of b.kids||[])settleInline(c,cw,ch);
  if(b.clampLines=s.clamp&&s.display==='-webkit-box'&&out.length>s.clamp?s.clamp:0){b.cut=s.clamp;const l=out[s.clamp-1];y=l.y+l.h-top;}else b.cut=0;
  if(flTo>y&&ownRoom(b))y=flTo;
  return y;
}
const s_w=c=>c.s.width;
const fitsAll=(it,l,w)=>l.every(([a,z])=>{let x=0;while(z>a&&it[z-1].t==='space')z--;for(let i=a;i<z;i++)x+=it[i].w||0;return x<=w+.02;});
// No lonely word on the last line when the lines before can spare one.
function pretty(b,it,list,cw,ch){
  const alone=([a,z])=>{while(z>a&&it[z-1].t==='space')z--;while(a<z&&it[a].t==='space')a++;for(let i=a;i<z;i++)if(it[i].t==='space')return false;return true;};
  if(list.length<2||!alone(list.at(-1)))return list;
  // narrow the page a little until the last word has company, without adding a line
  for(let k=1;k<=24;k++){const t=breakLines(b,it.slice(),cw*(1-k*.02),ch,null);if(t.length>list.length)break;if(!alone(t.at(-1))&&fitsAll(it,t,cw))return t;}
  return list;
}
function clearFrags(c){if(c.kind==='inline'){c.frags=null;for(const k of c.kids||[])clearFrags(k);}}
// The box of an inline mark is the one around all its pieces.
function settleInline(c,cw,ch){
  if(c.kind!=='inline')return;const f=c.frags;if(!f){c.w=c.h=0;}else{let x=Infinity,y=Infinity,r=-Infinity,d=-Infinity;for(const g of f){x=Math.min(x,g.x);y=Math.min(y,g.y);r=Math.max(r,g.x+g.w);d=Math.max(d,g.y+g.h);}c.x=x;c.y=y;c.w=r-x;c.h=d-y;}
  c.dirty=false;for(const k of c.kids||[]){settleInline(k,cw,ch);if(k.kind==='text'||k.kind==='break')k.dirty=false;else if(k.kind!=='inline'&&!outOfFlow(k.s)){k.x-=c.x;k.y-=c.y;}}
  if(c.frags){c.off=[0,0];shift(c,cw,ch);}held(c);
}

// ---- flex
function flex(b,W,H){
  const s=b.s,row=!/^column/.test(s.flexDirection),back=/reverse$/.test(s.flexDirection),wraps=s.flexWrap!=='nowrap',cw=Math.max(0,W-padW(b)),ch=H===no?no:Math.max(0,H-padH(b)),left=b.bl+b.pl,top=b.bt+b.pt;
  const mainRoom=row?cw:ch,gap=share(row?s.colGap:s.rowGap,row?cw:ch),across=share(row?s.rowGap:s.colGap,row?ch:cw);
  const kids=[];let sorted=false;for(const c of b.kids||[])if(!outOfFlow(c.s)){kids.push(c);if(c.s.order)sorted=true;}if(sorted)kids.sort((a,z)=>a.s.order-z.s.order);
  const alignOf=c=>{let a=c.s.alignSelf;if(a===AUTO)a=s.alignItems;return a==='normal'?'stretch':a;};
  const one=!wraps,list=[];
  for(const c of kids){
    edges(c,cw);const cs=c.s,al=alignOf(c),it={c,al,lo:0,hi:0,base:0,size:0,cross:no,fixed:false};
    const autoCross=row?cs.height===AUTO:cs.width===AUTO,stretch=al==='stretch'&&autoCross&&!(c.auto&(row?5:10));it.stretch=stretch;
    // the size across, when it is known before anything else
    let cross=row?said(cs.height,ch,c,true):sizeW(c,cs.width,cw);
    if(cross!==no)cross=row?fit(cross,lowH(c,ch),topH(c,ch)):Math.max(lowW(c,cw),Math.min(topW(c,cw),cross));
    else if(stretch&&one&&(row?ch!==no:true))cross=row?Math.max(lowH(c,ch),Math.min(topH(c,ch),ch-c.mt-c.mb)):Math.max(lowW(c,cw),Math.min(topW(c,cw),cw-c.ml-c.mr));
    else if(!row){if(c.kind==='atom')cross=atomSize(c,cw,ch,no,no,cw)[0];else{const m=span(c),all=cw-c.ml-c.mr;cross=Math.min(Math.max(m[0],all),m[1]);cross=Math.max(lowW(c,cw),Math.min(topW(c,cw),cross));}}
    it.cross=cross;
    const pad=row?padW(c):padH(c),ratio=cs.ratio||c.kind==='atom'&&natural(c).r;
    const viaRatio=()=>{const p=cs.ratio&&cs.boxSizing==='border-box';if(row)return p?cross*ratio:(cross-padH(c))*ratio+pad;return p?cross/ratio:(cross-padW(c))/ratio+pad;};
    const content=()=>{if(row){if(c.kind==='atom')return atomSize(c,cw,ch,no,cross===no?no:cross)[0];return ratio&&cross!==no?viaRatio():span(c)[1];}if(c.kind==='atom')return atomSize(c,cw,ch,cross,no)[1];return natTall(c,cross,ch);};
    let v=cs.basis;if(v===AUTO)v=row?cs.width:cs.height;
    let base;
    if(!word(v))base=said(v,mainRoom,c,!row);else if(row&&v!==AUTO)base=sizeW(c,v,cw);
    if(base===no)base=content();
    // it may not get smaller than what it holds
    let lo,hi;if(row){hi=topW(c,cw);const m=cs.minWidth;if(m===AUTO){if(scrolls(cs))lo=0;else{let k=c.kind==='atom'?(ratio&&cross!==no&&cs.width===AUTO?viaRatio():atomSize(c,cw,ch,no,no)[0]):span(c)[0];if(ratio&&cross!==no&&c.kind!=='atom')k=Math.max(k,viaRatio());const w=word(cs.width)?no:said(cs.width,cw,c,false);if(w!==no)k=Math.min(k,w);lo=Math.min(k,hi);}}else lo=lowW(c,cw);}
    else{hi=topH(c,ch);if(cs.minHeight===AUTO){if(cs.oy!=='visible'&&cs.oy!=='clip')lo=0;else{let k=c.kind==='atom'?base:natTall(c,cross,ch,true);const h=said(cs.height,ch,c,true);if(h!==no)k=Math.min(k,h);lo=Math.min(k,hi);}}else lo=lowH(c,ch);}
    lo=Math.max(lo,pad);it.lo=lo;it.hi=Math.max(hi,lo);it.base=base;it.size=fit(base,lo,it.hi);it.out=row?c.ml+c.mr:c.mt+c.mb;list.push(it);
  }
  // rows
  const rows=[];
  const limit=mainRoom===no&&!row&&b.capH<1e9?b.capH:mainRoom;if(!wraps||limit===no)rows.push(list);else{let r=[],x=0;for(const it of list){const w=it.size+it.out;if(r.length&&x+gap+w>limit+.02){rows.push(r);r=[];x=0;}x+=(r.length?gap:0)+w;r.push(it);}if(r.length||!rows.length)rows.push(r);}
  // main sizes: share what is left, or take back what is missing
  let widest=0;
  for(const r of rows){
    const gaps=gap*Math.max(0,r.length-1);let hyp=gaps;for(const it of r)hyp+=it.size+it.out;widest=Math.max(widest,hyp);
    const room=mainRoom===no?fit(hyp,(row?lowW(b,no):lowH(b,no))-(row?padW(b):padH(b)),Infinity):mainRoom,grows=hyp<room;
    for(const it of r){const f=grows?it.c.s.grow:it.c.s.shrink;it.fixed=!f||(grows?it.base>it.size:it.base<it.size);if(!it.fixed)it.size=it.base;}
    for(let k=0;k<40;k++){
      let used=gaps,fs=0,scaled=0;for(const it of r){used+=(it.fixed?it.size:it.base)+it.out;if(!it.fixed){fs+=grows?it.c.s.grow:it.c.s.shrink;scaled+=it.c.s.shrink*Math.max(0,it.base-(row?padW(it.c):padH(it.c)));}}
      if(!fs)break;let free=room-used;if(k===0)r.free0=free;if(fs<1&&Math.abs(r.free0*fs)<Math.abs(free))free=r.free0*fs;
      let off=0;for(const it of r)if(!it.fixed){const want=it.base+(free===0?0:grows?free*it.c.s.grow/fs:scaled?free*it.c.s.shrink*Math.max(0,it.base-(row?padW(it.c):padH(it.c)))/scaled:0);it.size=fit(want,it.lo,it.hi);it.off=it.size-want;off+=it.off;}
      let left_=0;for(const it of r)if(!it.fixed){if(Math.abs(off)<1e-6||(off>0?it.off>0:it.off<0))it.fixed=true;else left_++;}if(!left_)break;
    }
  }
  // sizes across
  for(const r of rows){
    let up=0,down=0,most=0;
    for(const it of r){const c=it.c;let h;
      if(row){if(it.cross!==no)h=it.cross;else h=c.kind==='atom'?atomSize(c,cw,ch,it.size,no)[1]:tallAt(c,it.size,no,ch);}else h=it.cross;
      it.tall=h;const o=row?c.mt+c.mb:c.ml+c.mr;
      if(row&&it.al==='baseline'&&!(c.auto&5)){if(it.cross!==no)tallAt(c,it.size,h,ch);const l=c.line>=0?c.line:h;it.rise=l+c.mt;up=Math.max(up,it.rise);down=Math.max(down,h+o-it.rise);}
      else most=Math.max(most,h+o);}
    r.up=up;r.cross=Math.max(most,up+down);
  }
  const crossRoom=row?ch:cw;let total=across*(rows.length-1);if(one&&crossRoom!==no)rows[0].cross=crossRoom;else if(one&&row){rows[0].cross=Math.max(rows[0].cross,lowH(b,no)-padH(b));}
  for(const r of rows)total+=r.cross;
  let cy=0,between=across;
  if(crossRoom!==no&&!one){const free=crossRoom-total,a=s.alignContent;if(a==='normal'||a==='stretch'){if(free>0)for(const r of rows)r.cross+=free/rows.length;}else [cy,between]=spread(a,free,rows.length,across);}
  const order=s.flexWrap==='wrap-reverse'?rows.slice().reverse():rows;let far=0;
  for(const r of order){
    let used=gap*Math.max(0,r.length-1),autos=0;for(const it of r){used+=it.size+it.out;const a=it.c.auto;if(row){if(a&8)autos++;if(a&2)autos++;}else{if(a&1)autos++;if(a&4)autos++;}}
    const room=mainRoom===no?used:mainRoom,free=room-used;let x=0,step=gap;const each=autos&&free>0?free/autos:0;
    if(!autos||free<=0)[x,step]=spread(s.justifyContent,free,r.length,gap,back);
    const go=back?r.slice().reverse():r;
    for(const it of go){
      const c=it.c;let h=it.tall;if(it.stretch){h=r.cross-(row?c.mt+c.mb:c.ml+c.mr);h=row?Math.max(lowH(c,ch),Math.min(topH(c,ch),h)):Math.max(lowW(c,cw),Math.min(topW(c,cw),h));h=Math.max(h,row?padH(c):padW(c));}
      if(row)layout(c,it.size,it.stretch||it.cross!==no||c.kind==='atom'?h:no,ch);else layout(c,h,mainRoom!==no||it.size!==it.base||c.kind==='atom'||!near(it.size,natTall(c,h,ch))?it.size:no,ch);
      const a=c.auto;let m0=row?c.ml:c.mt,m1=row?c.mr:c.mb;if(row?a&8:a&1)m0+=each;if(row?a&2:a&4)m1+=each;
      x+=m0;const main=x;x+=it.size+m1+step;
      const ch2=row?c.h:c.w,c0=row?c.mt:c.ml,c1=row?c.mb:c.mr,spare=r.cross-ch2-c0-c1;let y=c0;const am=row?[a&1,a&4]:[a&8,a&2];
      if(am[0]&&am[1])y+=Math.max(0,spare)/2;else if(am[0])y+=Math.max(0,spare);else if(am[1]);else if(it.al==='center')y+=spare/2;else if(it.al==='end'||it.al==='flex-end')y+=spare;else if(it.al==='baseline'&&row)y+=r.up-it.rise;
      const px=row?main:cy+y,py=row?cy+y:main;c.x=left+px;c.y=top+py;
      shift(c,cw,ch);
    }
    if(r===rows[0]&&r.length){const f=(r.find(it=>row&&it.al==='baseline')||r[0]).c;b.line=f.y-f.offY+(f.line>=0?f.line:f.h);}
    far=Math.max(far,used);cy+=r.cross+between;
  }
  b.lastLine=b.line;
  for(const c of b.kids||[])if(outOfFlow(c.s)){c.sx=left;c.sy=top;c.place={row,al:c.s.alignSelf===AUTO?s.alignItems:c.s.alignSelf,ju:s.justifyContent,x:left,y:top,w:cw,h:ch,back};}
  const inside=row?cy-between+(rows.length?0:0):far;
  if(b.place0=c=>c)for(const c of b.kids||[])if(c.place&&c.place.h===no&&outOfFlow(c.s))c.place.h=Math.max(0,row?total:far);
  return Math.max(0,row?total:far);
}
// The height a box takes by itself at some width.
function natTall(c,w,ph,bare){
  if(!bare||c.s.height===AUTO&&c.s.minHeight===AUTO||true){const s=c.s;if(typeof s.height==='number'||typeof s.height==='object'&&ph!==no){const keep=c.memo;const m=c.memo?.find(m=>near(m[0],w)&&m[1]==='c');if(m)return m[3];const st=s.height;c.s=Object.create(s,{height:{value:AUTO}});const was=c.dirty;c.dirty=true;layout(c,w,no,ph);const h=c.h,l=c.line;c.s=s;c.dirty=true;c.memo=(keep||[]).concat([[w,'c',ph,h,l,l,0,0,0,0,false]]);return h;}}
  return tallAt(c,w,no,ph);
}
const spread=(how,free,n,gap,back)=>{
  if(how.startsWith('safe '))how=free<0?'start':how.slice(5);
  switch(how){
    case 'center':return [free/2,gap];case 'end':return [free,gap];case 'flex-end':return [back?0:free,gap];case 'flex-start':case 'normal':return [back?free:0,gap];
    case 'space-between':return free>0&&n>1?[0,gap+free/(n-1)]:[back&&free<=0?free:0,gap];case 'space-around':return free>0?[free/n/2,gap+free/n]:[free/2*0,gap];case 'space-evenly':return free>0?[free/(n+1),gap+free/(n+1)]:[0,gap];
  }
  return [0,gap];
};

// ---- grid
function gridPlaces(b,cols,rows){
  const s=b.s,ar=s.areas,byRow=!/column/.test(s.autoFlow),dense=/dense/.test(s.autoFlow);let nc=Math.max(cols.length,ar?.cols||0),nr=Math.max(rows.length,ar?.rows||0);const nc0=Math.max(1,nc),nr0=Math.max(1,nr);
  const lineAt=(l,col,n,end)=>{if(!l||l.span)return null;if(l.n!==no)return l.n>0?l.n-1:n+1+l.n;const a=ar?.at[l.name.replace(/-(start|end)$/,'')];if(a)return col?(end?a[2]:a[0]):(end?a[3]:a[1]);const nm=(col?cols:rows).names?.[l.name]?.[0];return nm?nm-1:n;};
  const spot=(a,z,col,n)=>{let p=lineAt(a,col,n,/-end$/.test(a?.name||'')),q=lineAt(z,col,n,!/-start$/.test(z?.name||''));if(p!==null&&q!==null){if(p>q)[p,q]=[q,p];if(p===q)q=p+1;return [p,q-p];}if(p!==null)return [p,z?.span||1];if(q!==null)return [q-(a?.span||1),a?.span||1];return [null,a?.span||z?.span||1];};
  const kids=(b.kids||[]).filter(c=>!outOfFlow(c.s)),items=kids.map((c,i)=>{const [c0,cs]=spot(c.s.c0,c.s.c1,true,nc),[r0,rs]=spot(c.s.r0,c.s.r1,false,nr);return {c,c0,cs,r0,rs,i};});if(kids.some(c=>c.s.order))items.sort((a,z)=>a.c.s.order-z.c.s.order||a.i-z.i);
  const taken=new Set(),key=(r,c)=>r*4096+c,free=(r,c,rs,cs)=>{for(let i=0;i<rs;i++)for(let j=0;j<cs;j++)if(taken.has(key(r+i,c+j)))return false;return true;},take=it=>{for(let i=0;i<it.rs;i++)for(let j=0;j<it.cs;j++)taken.add(key(it.r0+i,it.c0+j));};
  // lines before the first one push everything
  let minC=0,minR=0;for(const it of items){if(it.c0!==null)minC=Math.min(minC,it.c0);if(it.r0!==null)minR=Math.min(minR,it.r0);}if(minC<0||minR<0)for(const it of items){if(it.c0!==null)it.c0-=minC;if(it.r0!==null)it.r0-=minR;}
  let major=byRow?nc0:nr0;for(const it of items){if(byRow){if(it.c0!==null)major=Math.max(major,it.c0+it.cs);else major=Math.max(major,it.cs);}else if(it.r0!==null)major=Math.max(major,it.r0+it.rs);else major=Math.max(major,it.rs);}
  for(const it of items)if(it.c0!==null&&it.r0!==null)take(it);
  for(const it of items)if(byRow?it.r0!==null&&it.c0===null:it.c0!==null&&it.r0===null){let k=0;if(byRow){while(!free(it.r0,k,it.rs,it.cs))k++;it.c0=k;major=Math.max(major,k+it.cs);}else{while(!free(k,it.c0,it.rs,it.cs))k++;it.r0=k;major=Math.max(major,k+it.rs);}take(it);}
  let r=0,c=0;
  for(const it of items){
    if(it.c0!==null&&it.r0!==null)continue;if(dense)r=c=0;
    if(byRow){if(it.c0!==null){if(it.c0<c)r++;c=it.c0;while(!free(r,c,it.rs,it.cs))r++;it.r0=r;}else{for(;;){if(c+it.cs>major){c=0;r++;continue;}if(free(r,c,it.rs,it.cs))break;c++;}it.c0=c;it.r0=r;}}
    else{if(it.r0!==null){if(it.r0<r)c++;r=it.r0;while(!free(r,c,it.rs,it.cs))c++;it.c0=c;}else{for(;;){if(r+it.rs>major){r=0;c++;continue;}if(free(r,c,it.rs,it.cs))break;r++;}it.c0=c;it.r0=r;}}
    take(it);
  }
  for(const it of items){nc=Math.max(nc,it.c0+it.cs);nr=Math.max(nr,it.r0+it.rs);}
  return {items,nc,nr};
}
function unroll(list,room,gap,count){
  // repeat(auto-fill, ...) as many as fit
  if(!list)return [];const i=list.findIndex(t=>t.auto);if(i<0){const l=list.slice();l.names=list.names;return l;}
  const r=list[i],rest=list.length-1,size=t=>{const v=typeof t.max==='object'||typeof t.max==='number'?len(t.max,room||0):typeof t.min==='object'||typeof t.min==='number'?len(t.min,room||0):0,m=typeof t.min==='number'||typeof t.min==='object'?len(t.min,room||0):0;return Math.max(typeof t.max==='number'||typeof t.max==='object'?v:m,m);};
  let one=0;for(const t of r.list)one+=size(t);let other=0;for(const t of list)if(!t.auto)other+=size(t)+gap;let n=1;
  if(room!==no&&one>0)n=Math.max(1,Math.floor((room-other+gap+.01)/(one+gap*r.list.length)));
  const l=[...list.slice(0,i)];for(let k=0;k<n;k++)for(const t of r.list)l.push(r.auto==='auto-fit'?{...t,fold:true}:t);l.push(...list.slice(i+1));l.names=list.names;l.rest=rest;return l;
}
const AUTO_TRACK={min:AUTO,max:AUTO};
const fill=(l,n,auto)=>{const out=l.slice();out.names=l.names;for(let i=l.length;i<n;i++)out.push(auto&&auto.length?auto[(i-l.length)%auto.length]:AUTO_TRACK);return out;};
// Sizes of the tracks along one side. room: a number, or 'min' / 'max' when the grid itself is being measured.
function sizeTracks(def,items,from,count,room,gap,ask,stretch){
  const known=typeof room==='number',n=def.length,base=new Array(n).fill(0),top=new Array(n).fill(Infinity),px=v=>typeof v==='number'?v:typeof v==='object'&&v?(known?len(v,room):no):no;
  const lows=[],highs=[];
  for(let i=0;i<n;i++){const t=def[i];let lo=px(t.min),hi=t.fr!==no?no:px(t.max);lows[i]=lo===no?(typeof t.min==='object'?AUTO:t.min):null;highs[i]=t.fr!==no?'fr':hi===no?(typeof t.max==='object'?AUTO:t.max):null;if(lo!==no)base[i]=lo;if(hi!==no)top[i]=Math.max(hi,base[i]);if(t.fold&&!items.some(it=>it[from]<=i&&it[from]+it[count]>i)){base[i]=top[i]=0;lows[i]=highs[i]=null;t.gone=true;}else t.gone=false;}
  const grow=(list,need,arr,cap)=>{let left=need;const open=new Set(list);while(left>1e-6&&open.size){const q=left/open.size;let used=0;for(const i of [...open]){const c=cap?cap(i):Infinity,g=Math.min(q,c-arr[i]);if(g<q-1e-9)open.delete(i);if(g>0){arr[i]+=g;used+=g;}}left-=used;if(used<1e-9)break;}return left;};
  const spans=[...new Set(items.map(it=>it[count]))].sort((a,z)=>a-z);
  for(const sp of spans)for(const flexy of [false,true]){
    for(const it of items){
      if(it[count]!==sp)continue;const a=it[from],l=[];for(let i=a;i<a+sp;i++)l.push(i);const frs=l.filter(i=>highs[i]==='fr');if(sp===1?flexy:(frs.length>0)!==flexy)continue;
      const g=gap*(sp-1);
      if(sp===1){
        const i=a,t=def[i];
        if(lows[i]===AUTO){const v=ask(it,room==='max'&&highs[i]!=='fr'?'max':'auto',highs[i]===null?top[i]:no);base[i]=Math.max(base[i],v);}else if(lows[i]==='min-content')base[i]=Math.max(base[i],ask(it,'min'));else if(lows[i]==='max-content')base[i]=Math.max(base[i],ask(it,'max'));
        if(highs[i]==='min-content')it.t1=1,top[i]=Math.max(top[i]===Infinity?0:top[i],ask(it,'min'));
        else if(highs[i]===AUTO||highs[i]==='max-content'){const m=ask(it,'max');top[i]=Math.max(top[i]===Infinity?0:top[i],t.fit!==no?Math.max(ask(it,'min'),Math.min(m,len(t.fit,known?room:0))):m);}
        if(top[i]<base[i])top[i]=base[i];continue;
      }
      const use=flexy?frs:l,soft=use.filter(i=>lows[i]!==null);
      if(soft.length){let have=g;for(const i of l)have+=base[i];const need=ask(it,'auto')-have;if(need>0){if(flexy){let fs=0;for(const i of soft)fs+=def[i].fr;for(const i of soft)base[i]+=fs?need*def[i].fr/fs:need/soft.length;}else{let left=grow(soft,need,base,i=>top[i]===Infinity?Infinity:top[i]);if(left>1e-6){const more=soft.filter(i=>highs[i]!==null);for(const i of more.length?more:soft)base[i]+=left/(more.length?more.length:soft.length);}}for(const i of soft)if(top[i]<base[i])top[i]=base[i];}
        const big=soft.filter(i=>lows[i]==='max-content');if(big.length){let h=g;for(const i of l)h+=base[i];const q=ask(it,'max')-h;if(q>0)for(const i of big)base[i]+=q/big.length;}}
      if(!flexy){const caps=l.filter(i=>highs[i]!==null);if(caps.length){let have=g;for(const i of l)have+=top[i]===Infinity?base[i]:top[i];const wantMax=caps.filter(i=>highs[i]!=='min-content');const need=ask(it,wantMax.length?'max':'min')-have;const w=wantMax.length?wantMax:caps;if(need>0)for(const i of w)top[i]=(top[i]===Infinity?base[i]:top[i])+need/w.length;else for(const i of w)if(top[i]===Infinity)top[i]=base[i];}}
    }
  }
  const gaps=gap*Math.max(0,def.filter(t=>!t.gone).length-1);
  for(let i=0;i<n;i++)if(top[i]===Infinity&&highs[i]!=='fr')top[i]=base[i];
  if(room==='max'){for(let i=0;i<n;i++)if(highs[i]!=='fr')base[i]=Math.max(base[i],top[i]);}
  else if(known){let free=room-gaps;for(const v of base)free-=v;if(free>0){const l=[];for(let i=0;i<n;i++)if(highs[i]!=='fr'&&top[i]>base[i])l.push(i);grow(l,free,base,i=>top[i]);}}
  else if(room===no){for(let i=0;i<n;i++)if(highs[i]!=='fr')base[i]=Math.max(base[i],top[i]);}
  const fr=[];for(let i=0;i<n;i++)if(highs[i]==='fr'&&!def[i].gone)fr.push(i);
  if(fr.length){
    let one=0;
    if(known){const hard=new Set();for(;;){let left=room-gaps,fs=0;for(let i=0;i<n;i++)if(highs[i]!=='fr'||hard.has(i))left-=base[i];else fs+=def[i].fr;one=Math.max(0,left)/Math.max(1,fs);let again=false;for(const i of fr)if(!hard.has(i)&&one*def[i].fr<base[i]-1e-6){hard.add(i);again=true;}if(!again)break;if(hard.size===fr.length){one=0;break;}}for(const i of fr)base[i]=Math.max(base[i],one*def[i].fr);}
    else{for(const i of fr)one=Math.max(one,base[i]/Math.max(1,def[i].fr));if(room!=='min')for(const it of items){const l=fr.filter(i=>i>=it[from]&&i<it[from]+it[count]);if(!l.length)continue;let left=ask(it,'max')-gap*(it[count]-1),fs=0;for(let i=it[from];i<it[from]+it[count];i++)if(highs[i]==='fr')fs+=def[i].fr;else left-=base[i];one=Math.max(one,left/Math.max(1,fs));}for(const i of fr)base[i]=Math.max(base[i],one*def[i].fr);}
  }
  if(known&&stretch){let free=room-gaps;const l=[];for(let i=0;i<n;i++){free-=base[i];if(highs[i]===AUTO&&!def[i].gone)l.push(i);}if(free>0&&l.length)for(const i of l)base[i]+=free/l.length;}
  return base;
}
const sumOf=(l,def,gap)=>{let v=0,k=0;l.forEach((x,i)=>{if(!def[i].gone){v+=x;k++;}});return v+gap*Math.max(0,k-1);};
function askWidth(it,how,cap){
  const c=it.c,s=c.s;if(how==='max')return reach(c,no)[1];if(how==='min')return reach(c,no)[0];
  // the least an item insists on
  edges(c,no);if(s.minWidth!==AUTO||scrolls(s)){const w=word(s.width)?no:typeof s.width==='number'?said(s.width,0,c,false):no;return Math.max(lowW(c,no),w===no?(s.minWidth!==AUTO&&!scrolls(s)||scrolls(s)?padW(c):0):w)+c.ml+c.mr;}
  const v=reach(c,no)[0];return cap!==no&&cap!==Infinity?Math.min(v,Math.max(cap,padW(c)+c.ml+c.mr)):v;
}
function gridSpan(b){
  const s=b.s,gap=share(s.colGap,0),out=[];
  for(const how of ['min','max']){const cols=unroll(s.cols,no,gap),p=gridPlaces(b,cols,unroll(s.rows,no,0)),def=fill(cols,p.nc,s.autoCols),l=sizeTracks(def,p.items,'c0','cs',how,gap,askWidth,false);out.push(sumOf(l,def,gap));}
  return out;
}
const starts=(l,def,x,gap)=>{const out=[];let k=0;l.forEach((v,i)=>{out.push(x);if(!def[i].gone){x+=v+gap;}});return out;};
function grid(b,W,H){
  const s=b.s,cw=Math.max(0,W-padW(b)),ch=H===no?no:Math.max(0,H-padH(b)),left=b.bl+b.pl,top=b.bt+b.pt,gx=share(s.colGap,cw),gy=share(s.rowGap,ch);
  const cols0=unroll(s.cols,cw,gx),rows0=unroll(s.rows,ch,gy),p=gridPlaces(b,cols0,rows0),cols=fill(cols0,p.nc,s.autoCols),rows=fill(rows0,p.nr,s.autoRows);
  const cj=s.justifyContent,ca=s.alignContent,ws=sizeTracks(cols,p.items,'c0','cs',cw,gx,askWidth,cj==='normal'||cj==='stretch');
  const cx=spread(cj==='normal'||cj==='stretch'?'start':cj,cw-sumOf(ws,cols,gx),cols.filter(t=>!t.gone).length,gx),xs=starts(ws,cols,cx[0],cx[1]);
  const areaW=it=>{const z=it.c0+it.cs-1;return xs[z]+ws[z]-xs[it.c0];};
  const ju=c=>{let a=c.s.justifySelf;if(a===AUTO)a=s.justifyItems;return a;},al=c=>{let a=c.s.alignSelf;if(a===AUTO)a=s.alignItems;return a;};
  for(const it of p.items){
    const c=it.c,aw=areaW(it);edges(c,aw);it.aw=aw;const j=ju(c),autos=c.auto&10;
    if(c.kind==='atom'){it.w=no;}
    else{let w=sizeW(c,c.s.width,aw);if(w===no){const fills=(j==='normal'||j==='stretch')&&!autos;if(c.s.ratio&&!fills||c.s.ratio&&c.s.height!==AUTO){const h=said(c.s.height,no,c,true);if(h!==no)w=h*c.s.ratio;}if(w===no&&fills)w=aw-c.ml-c.mr;else if(w===no){const m=span(c),all=aw-c.ml-c.mr;w=Math.min(Math.max(m[0],all),m[1]);}}it.w=Math.max(lowW(c,aw),Math.min(topW(c,aw),Math.max(w,padW(c))));}
  }
  // how tall each item wants to be at that width
  const tall=(it,ph)=>{const c=it.c;if(c.kind==='atom')return atomSize(c,it.aw,ph,no,no,it.aw)[1]+c.mt+c.mb;
    let w=it.w;if(c.s.ratio&&typeof c.s.height==='object'&&ph===no&&false)w=it.w;return tallAt(c,w,no,ph)+c.mt+c.mb;};
  const askTall=(it,how,cap)=>{const c=it.c;if(how==='auto'&&(c.s.minHeight!==AUTO||c.s.oy!=='visible'&&c.s.oy!=='clip')&&c.kind!=='atom'){const h=said(c.s.height,no,c,true);return Math.max(lowH(c,no),h===no?(c.s.oy!=='visible'&&c.s.oy!=='clip'||true?padH(c):0):h)+c.mt+c.mb;}
    const v=tall(it,no);return cap!==no&&cap!==Infinity?Math.min(v,Math.max(cap,padH(c)+c.mt+c.mb)):v;};
  // letters on one line across a row
  const lined=p.items.filter(it=>al(it.c)==='baseline'&&it.rs===1);
  // rows made by their content keep their size when only a limit makes the grid shorter: then it scrolls
  const own=b.capped&&rows.every(t=>t.fr===no&&typeof t.min!=='object'&&typeof t.max!=='object'),hs=sizeTracks(rows,p.items,'r0','rs',own?no:ch,gy,askTall,ca==='normal'||ca==='stretch');
  const baseUp={};for(const it of lined){const h=tall(it,no);it.rise=(it.c.line>=0?it.c.line:h)+it.c.mt;baseUp[it.r0]=Math.max(baseUp[it.r0]||0,it.rise);}
  let lead=null;const cy=spread(ca==='normal'||ca==='stretch'?'start':ca,ch===no?0:ch-sumOf(hs,rows,gy),rows.filter(t=>!t.gone).length,gy),ys=starts(hs,rows,cy[0],cy[1]);
  for(const it of p.items){
    const c=it.c,z=it.r0+it.rs-1,ah=ys[z]+hs[z]-ys[it.r0],aw=it.aw;edges(c,aw);const j=ju(c),a=al(c);let w=it.w,h=no;
    if(c.kind==='atom'){const sw=j==='stretch'&&c.s.width===AUTO&&!(c.auto&10)?aw-c.ml-c.mr:no,sh=a==='stretch'&&c.s.height===AUTO&&!(c.auto&5)?ah-c.mt-c.mb:no,q=atomSize(c,aw,ah,sw,sh,aw);w=q[0];h=q[1];}
    else{
      h=said(c.s.height,ah,c,true);const fills=(a==='normal'||a==='stretch')&&!(c.auto&5);
      if(h!==no){h=fit(h,lowH(c,ah),topH(c,ah));if(c.s.ratio&&c.s.width===AUTO&&!((j==='normal'||j==='stretch')&&!(c.auto&10)&&c.s.height===AUTO))w=Math.max(lowW(c,aw),Math.min(topW(c,aw),h*c.s.ratio));}
      else if(fills&&!(c.s.ratio&&a==='normal')&&c.s.height===AUTO)h=Math.max(padH(c),Math.max(lowH(c,ah),Math.min(topH(c,ah),ah-c.mt-c.mb)));
    }
    layout(c,w,h,ah);
    const sx=aw-c.w-c.ml-c.mr,sy=ah-c.h-c.mt-c.mb;let x=c.ml,y=c.mt;
    if((c.auto&10)===10)x+=Math.max(0,sx)/2;else if(c.auto&8)x+=Math.max(0,sx);else if(!(c.auto&2)){if(j==='center')x+=sx/2;else if(j==='end'||j==='flex-end')x+=sx;}
    if((c.auto&5)===5)y+=Math.max(0,sy)/2;else if(c.auto&1)y+=Math.max(0,sy);else if(!(c.auto&4)){if(a==='center')y+=sy/2;else if(a==='end'||a==='flex-end')y+=sy;else if(a==='baseline'&&it.rise!==no)y+=baseUp[it.r0]-it.rise;}
    c.x=left+xs[it.c0]+x;c.y=top+ys[it.r0]+y;if(it.r0===0&&(!lead||a==='baseline'&&al(lead.c)!=='baseline'||(a==='baseline')===(al(lead.c)==='baseline')&&it.c0<lead.c0))lead=it;shift(c,aw,ah);
  }
  if(lead){const f=lead.c;b.line=f.y-f.offY+(f.line>=0?f.line:f.h);}b.lastLine=b.line;const inside=sumOf(hs,rows,gy);
  for(const c of b.kids||[])if(outOfFlow(c.s)){
    c.sx=left;c.sy=top;let ax=left,ay=top,aw=cw,ah=ch===no?inside:ch;const cs=c.s;
    // a free box may belong to a place in the grid
    if(cs.c0||cs.c1||cs.r0||cs.r1){const q=gridPlaces({s,kids:[{s:Object.assign(Object.create(cs),{position:'static'}),kind:c.kind}]},cols0,rows0).items[0],end=(arr,sz,i,n)=>i<arr.length?arr[i]:(arr[n-1]+sz[n-1]);const px=cs.c0||cs.c1,py=cs.r0||cs.r1;const x0=px?end(xs,ws,q.c0,xs.length):-b.pl,x1=px?xs[Math.min(xs.length,q.c0+q.cs)-1]+ws[Math.min(xs.length,q.c0+q.cs)-1]:cw+b.pr,y0=py?end(ys,hs,q.r0,ys.length):-b.pt,y1=py?ys[Math.min(ys.length,q.r0+q.rs)-1]+hs[Math.min(ys.length,q.r0+q.rs)-1]:ah+b.pb;c.areaOf=[left+x0,top+y0,x1-x0,y1-y0];ax=left+Math.max(0,x0);ay=top+Math.max(0,y0);if(px)aw=x1-x0;if(py)ah=y1-y0;}else c.areaOf=null;
    c.place={grid:true,al:al(c),ju:ju(c),x:ax,y:ay,w:aw,h:ah};
  }
  return inside;
}

// ---- boxes that stand free
function held(b){if(b.held)for(const c of b.held)putFree(c);}
// From the box a free one is written in to the one it is measured against.
function between(from,to){let x=0,y=0;for(let n=from;n&&n!==to;n=n.base||n.parent){x+=n.x;y+=n.y;}return [x,y];}
export function putFree(c){laid++;
  const h=c.base,s=c.s;let ox=h.bl,oy=h.bt,pw=h.w-h.bl-h.br,ph=h.h-h.bt-h.bb;if(h.kind==='inline'&&h.frags){ox=h.bl;oy=h.bt;}
  if(!h.parent){ox=oy=0;pw=world.width;ph=world.height;} // the screen, however low the page itself is
  if(c.areaOf&&c.parent===h){[ox,oy,pw,ph]=c.areaOf;}
  if(h.sbar)pw-=h.sbar;
  edges(c,pw);const L=s.left===AUTO?no:share(s.left,pw),R=s.right===AUTO?no:share(s.right,pw),T=s.top===AUTO?no:share(s.top,ph),B=s.bottom===AUTO?no:share(s.bottom,ph);
  let [bx,by]=c.parent===h?[0,0]:between(c.parent,h);const pl=c.place;
  const room=pw-(L??0)-(R??0)-c.ml-c.mr;let w,H=said(s.height,ph,c,true);
  if(H!==no)H=fit(H,lowH(c,ph),topH(c,ph)),H=Math.max(H,lowH(c,ph));
  if(c.kind==='atom'){const z=atomSize(c,pw,ph,no,no,room);w=z[0];H=z[1];}
  else{
    if(c.kind==='flex'){const cap=topH(c,ph)-padH(c);if(cap!==c.capH){c.capH=cap;c.wide=null;}}
    w=sizeW(c,s.width,word(s.width)?room+c.ml+c.mr:pw);
    if(H===no&&T!==no&&B!==no&&s.height===AUTO&&!(s.ratio&&!(L!==no&&R!==no)&&false)){if(!(s.ratio&&(w!==no||L!==no&&R!==no)))H=Math.max(padH(c),Math.max(lowH(c,ph),Math.min(topH(c,ph),ph-T-B-c.mt-c.mb)));}
    if(w===no&&s.ratio&&H!==no&&!(L!==no&&R!==no))w=s.boxSizing==='border-box'?H*s.ratio:(H-padH(c))*s.ratio+padW(c);
    if(w===no){if(L!==no&&R!==no&&s.width===AUTO)w=Math.max(0,room);else{c.givenH=H===no?no:H-padH(c);const m=span(c);let all=room;if(L===no&&R===no&&!pl)all=pw-c.ml-c.mr-Math.max(0,bx+c.sx-ox);w=Math.min(Math.max(m[0],all),m[1]);}}
    w=Math.max(lowW(c,pw),Math.min(topW(c,pw),Math.max(w,padW(c))));
  }
  layout(c,w,H,ph);
  let x,y;
  if(L!==no&&R!==no){const free=pw-L-R-c.w;if((c.auto&10)===10)x=L+(free>0?free/2:0);else if(c.auto&8)x=L+free-c.mr;else if(c.s.justifySelf!==AUTO&&c.s.justifySelf!=='normal'&&s.width!==AUTO){const f=free-c.ml-c.mr;x=L+c.ml+(c.s.justifySelf==='center'?f/2:c.s.justifySelf==='end'?f:0);}else x=L+c.ml;}else if(L!==no)x=L+c.ml;else if(R!==no)x=pw-R-c.mr-c.w;
  if(T!==no&&B!==no){const free=ph-T-B-c.h;if((c.auto&5)===5)y=T+free/2;else if(c.auto&1)y=T+free-c.mb;else if(c.s.alignSelf!==AUTO&&c.s.alignSelf!=='normal'&&s.height!==AUTO){const f=free-c.mt-c.mb;y=T+c.mt+(c.s.alignSelf==='center'?f/2:c.s.alignSelf==='end'?f:0);}else y=T+c.mt;}else if(T!==no)y=T+c.mt;else if(B!==no)y=ph-B-c.mb-c.h;
  if(x!==no)x+=ox;else{x=bx+c.sx+c.ml;if(pl){const side=pl.grid||pl.row?pl.ju:pl.al,f=pl.w-c.w-c.ml-c.mr;x=bx+pl.x+c.ml+(side==='center'?f/2:side==='end'||side==='flex-end'?f:side==='space-around'||side==='space-evenly'?f/2:0);}}
  if(y!==no)y+=oy;else{y=by+c.sy+c.mt;if(pl){const side=pl.grid||pl.row?pl.al:pl.ju,f=(pl.h??0)-c.h-c.mt-c.mb;y=by+pl.y+c.mt+(side==='center'?f/2:side==='end'||side==='flex-end'?f:side==='space-around'||side==='space-evenly'?f/2:0);}}
  c.x=x;c.y=y;c.offX=c.offY=0;
}

// The whole page, or only the free boxes that changed. `laid` counts how often.
export let laid=0;
export function layRoot(b,w,h){laid++;edges(b,w);layout(b,Math.max(0,w-b.ml-b.mr),no,h);b.x=b.ml;b.y=b.mt;}
// How far the inside of a scrolling box reaches.
export function reachOf(b){
  let r=0,d=0;const walk=(k,x,y)=>{for(const c of k){if(c.kind==='text'||c.kind==='break')continue;if(c.kind==='inline'){walk(c.kids||[],x+c.x,y+c.y);continue;}if(outOfFlow(c.s)&&!inside(c,b))continue;let q=c,cx=c.x,cy=c.y;if(outOfFlow(c.s)){const o=between(c.base,b);cx+=o[0];cy+=o[1];}else{cx+=x;cy+=y;}const e=c.s;r=Math.max(r,cx+c.w+(outOfFlow(e)?0:Math.max(0,c.mr)));d=Math.max(d,cy+c.h+(outOfFlow(e)?0:Math.max(0,c.mb)));if(e.ox==='visible'&&c.kids)walkIn(c,cx,cy);}};
  const walkIn=(c,cx,cy)=>{if(c.lines)for(const l of c.lines)for(const p of l.parts)if(p.text){r=Math.max(r,cx+p.x+p.w);d=Math.max(d,cy+l.y+l.h);}walk(c.kids,cx,cy);};
  walkIn(b,0,0);
  b.sw=Math.max(b.w-b.bl-b.br,r+b.pr-b.bl);b.sh=Math.max(b.h-b.bt-b.bb,d+b.pb-b.bt);
}
const inside=(c,b)=>{for(let n=c.base;n;n=n.base)if(n===b)return true;return false;};
export {between};
