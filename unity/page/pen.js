// The pen of a canvas: what the game draws is written down as words, and the brush in C# draws them on a sheet of its own
// when somebody wants to see it or read it.
import {Element,register,DOMException} from './node.js';
import {Ink} from './ink.js';
import {colour,filters,mul,splitSpace} from './values.js';
import {expand,readValue} from './style.js';
import {face,letters} from './text.js';
import {pictures,filterWords} from './fill.js';
import {events} from './page.js';
import {world} from './style.js';

const out=new Ink(16384);let on=null,sent=null,pathOf=null,pathSent=0,sheets=0;
const alive=new Map();  // sheets and the canvases they belong to
/** Hands everything written so far to the brush. */
export function flushPens(){if(out.n){const n=out.n;out.n=0;on=null;sent=null;pathOf=null;__pen(out.i,n);if(out.i.length>4e5){out.i=new Int32Array(16384);out.f=new Float32Array(out.i.buffer);}}}
/** Sheets nobody holds any more are given back. */
export function sweepPens(){for(const [id,ref] of alive)if(!ref.deref()){alive.delete(id);out.ints(2,id);if(on===id)on=null;}}
const BLENDS={'source-over':3,'destination-over':4,'source-in':5,'destination-in':6,'source-out':7,'destination-out':8,'source-atop':9,'destination-atop':10,xor:11,lighter:12,copy:1,screen:14,overlay:15,darken:16,lighten:17,'color-dodge':18,'color-burn':19,'hard-light':20,'soft-light':21,difference:22,exclusion:23,multiply:24,hue:25,saturation:26,color:27,luminosity:28};
const CAPS={butt:0,round:1,square:2},JOINS={miter:0,round:1,bevel:2},I=[1,0,0,1,0,0];
const colours=new Map(),ink=v=>{let c=colours.get(v);if(c===undefined){c=colour(String(v).trim(),0xff000000);if(colours.size>5000)colours.clear();colours.set(v,c===undefined?null:c);}return c;};
const back=m=>{const d=m[0]*m[3]-m[1]*m[2];if(!d)return null;return [m[3]/d,-m[1]/d,-m[2]/d,m[0]/d,(m[2]*m[5]-m[3]*m[4])/d,(m[1]*m[4]-m[0]*m[5])/d];};

// ---- fonts: "bold 20px Nunito" in the words of a style
const fonts=new Map();
function fontOf(text){
  let f=fonts.get(text);if(f&&f.ratio===world.ratio&&f.face.age===face(f.s).age)return f;
  const s={fontFamily:'sans-serif',fontWeight:400,fontStyle:'normal',fontSize:10,lineHeight:'normal',letterSpacing:0,numeric:'normal'};let ok=false;
  for(const [k,v] of expand('font',text)){if(v===undefined)continue;if(k==='font-size'){const m=/^([\d.]+)(px|pt|em|rem)?/.exec(v);if(m){s.fontSize=+m[1]*({pt:4/3,em:16,rem:16}[m[2]]||1);ok=true;}continue;}const r=readValue(k,v,{em:16,rem:16,vw:1,vh:1,parentWeight:400,env:{}});if(r!==undefined){if(k==='font-family')s.fontFamily=r;else if(k==='font-weight')s.fontWeight=r;else if(k==='font-style')s.fontStyle=r;}}
  if(!ok)return null;f={s,face:face(s),ratio:world.ratio};if(fonts.size>300)fonts.clear();fonts.set(text,f);return f;
}

class Gradient{
  constructor(kind,g){this.kind=kind;this.g=g;this.stops=[];this.age=0;}
  addColorStop(at,c){at=+at;if(!(at>=0&&at<=1))throw new DOMException('stop','IndexSizeError');const v=ink(c);if(v==null)throw new DOMException('colour '+c,'SyntaxError');let i=this.stops.length;while(i&&this.stops[i-1][0]>at)i--;this.stops.splice(i,0,[at,v]);this.age++;}
  words(slot){out.ints(31,slot,this.kind,0,1).num(...this.g).ints(0,this.stops.length);for(const [p,c] of this.stops)out.ints(c|0).num(p);}
}
class Pattern{constructor(src,how){this.src=src;this.x=how==='repeat'||how==='repeat-x'||!how?1:3;this.y=how==='repeat'||how==='repeat-y'||!how?1:3;this.m=I;this.age=0;}setTransform(m){this.m=m?[m.a,m.b,m.c,m.d,m.e,m.f]:I;this.age++;}
  words(slot){const s=sourceOf(this.src);if(!s){out.ints(30,slot,0);return;}out.ints(32,slot,s.kind,s.id,this.x,this.y).num(...this.m);}}

// Where a path is written down. Shared by the pen and by Path2D.
class Path{
  constructor(d){this.way=new Ink(32);if(d instanceof Path2D)this.way.add(d.way.cut());else if(typeof d==='string'&&d)this.way.ints(19).text(d);}
  held(){return this.way;}
  moveTo(x,y){this.held().op(11,x,y);}lineTo(x,y){this.held().op(12,x,y);}
  quadraticCurveTo(a,b,x,y){this.held().op(13,a,b,x,y);}bezierCurveTo(a,b,c,d,x,y){this.held().op(14,a,b,c,d,x,y);}
  arc(x,y,r,a,b,back){if(r<0)throw new DOMException('radius','IndexSizeError');this.held().op(15,x,y,r,r,0,a,b).ints(back?1:0);}
  ellipse(x,y,rx,ry,turn,a,b,back){if(rx<0||ry<0)throw new DOMException('radius','IndexSizeError');this.held().op(15,x,y,rx,ry,turn,a,b).ints(back?1:0);}
  arcTo(a,b,c,d,r){this.held().op(113,a,b,c,d,r);}
  rect(x,y,w,h){this.held().op(16,x,y,w,h);}
  roundRect(x,y,w,h,r=0){
    let l=(Array.isArray(r)?r:[r]).map(v=>typeof v==='object'?[+v.x||0,+v.y||0]:[+v||0,+v||0]);l=l.length===1?[l[0],l[0],l[0],l[0]]:l.length===2?[l[0],l[1],l[0],l[1]]:l.length===3?[l[0],l[1],l[2],l[1]]:l;
    if(w<0){x+=w;w=-w;l=[l[1],l[0],l[3],l[2]];}if(h<0){y+=h;h=-h;l=[l[3],l[2],l[1],l[0]];}
    const k=Math.min(1,w/(l[0][0]+l[1][0]||1),w/(l[3][0]+l[2][0]||1),h/(l[0][1]+l[3][1]||1),h/(l[1][1]+l[2][1]||1));this.held().op(17,x,y,w,h,...l.flat().map(v=>v*k));
  }
  closePath(){this.held().ints(18);}
}
export class Path2D extends Path{addPath(p,m){this.way.add(p.way.cut());}}

const fresh=()=>({fill:'#000000',line:'#000000',fillInk:0xff000000,lineInk:0xff000000,alpha:1,blend:'source-over',width:1,cap:'butt',join:'miter',miter:10,dash:[],dashAt:0,shade:'rgba(0, 0, 0, 0)',shadeInk:0,shadeBlur:0,shadeX:0,shadeY:0,smooth:true,quality:'low',font:'10px sans-serif',align:'start',base:'alphabetic',filter:'none',apart:'0px',m:I});
const PLAIN={globalAlpha:'alpha',lineCap:'cap',lineJoin:'join',miterLimit:'miter',lineDashOffset:'dashAt',shadowBlur:'shadeBlur',shadowOffsetX:'shadeX',shadowOffsetY:'shadeY',imageSmoothingEnabled:'smooth',imageSmoothingQuality:'quality',textAlign:'align',textBaseline:'base'};
export class Pen extends Path{
  constructor(canvas,sheet){super();this.canvas=canvas;this.sheet=sheet;this.s=fresh();this.kept=[];this.at=null;this.placed=null;}
  held(){const m=this.s.m;if(!this.way.n)this.at=m;else if(this.at!==m){const q=back(m);if(q&&!m.every((v,i)=>v===this.at[i]))this.way.op(25,...mul(q,this.at));this.at=m;}return this.way;}
  beginPath(){this.way.n=0;if(pathOf===this)pathOf=null;}
  save(){this.kept.push({...this.s});this.go();out.ints(3);}
  restore(){if(!this.kept.length)return;this.s=this.kept.pop();this.go();out.ints(4);this.placed=null;}
  reset(){this.s=fresh();this.kept=[];this.way.n=0;this.go();out.ints(7);this.placed=null;this.sheet.touch();}
  // turns the brush to this sheet
  go(){if(on!==this.sheet.id){on=this.sheet.id;out.ints(1,this.sheet.id,this.sheet.w,this.sheet.h);}else if(out.n>2e5){flushPens();on=this.sheet.id;out.ints(1,on,this.sheet.w,this.sheet.h);}}
  // gets the brush ready: `what` is 1 to fill, 2 to draw lines, 0 for pictures
  ready(what){
    this.go();const s=this.s;if(this.placed!==s.m){this.placed=s.m;out.op(5,...s.m);}
    const q=sent||={fill:NaN,line:NaN,alpha:1,blend:'source-over',shade:0,shadeBlur:0,shadeX:0,shadeY:0,smooth:1,filter:'none',pen:'',dash:''};
    if(what===1)this.paint(0,s.fillInk,'fill');else if(what===2)this.paint(1,s.lineInk,'line');
    if(what===2){const k=s.width+s.cap+s.join+s.miter;if(q.pen!==k){q.pen=k;out.ints(40).num(s.width).ints(CAPS[s.cap]??0,JOINS[s.join]??0).num(s.miter);}const d=s.dash.length?s.dash.join()+'@'+s.dashAt:'';if(q.dash!==d){q.dash=d;out.ints(41).num(s.dashAt).ints(s.dash.length).num(...s.dash);}}
    if(q.alpha!==s.alpha){q.alpha=s.alpha;out.op(36,s.alpha);}if(q.blend!==s.blend){q.blend=s.blend;out.ints(37,BLENDS[s.blend]??3);}
    const c=s.shadeBlur||s.shadeX||s.shadeY?s.shadeInk:0,shows=c>>>24?c:0;if(q.shade!==shows||shows&&(q.shadeBlur!==s.shadeBlur||q.shadeX!==s.shadeX||q.shadeY!==s.shadeY)){q.shade=shows;q.shadeBlur=s.shadeBlur;q.shadeX=s.shadeX;q.shadeY=s.shadeY;out.ints(38,shows|0).num(s.shadeBlur,s.shadeX,s.shadeY);}
    if(what!==1&&what!==2||s.fillInk instanceof Pattern||s.lineInk instanceof Pattern){const v=!s.smooth?0:s.quality==='high'?2:1;if(q.smooth!==v){q.smooth=v;out.ints(42,v);}}
    if(q.filter!==s.filter){q.filter=s.filter;out.ints(39);filterWords(out,s.filter==='none'?[]:filters(s.filter,0xff000000,{em:16})||[]);}
    this.sheet.touch();
  }
  paint(slot,v,k){const q=sent;if(typeof v==='number'){if(q[k]!==v){q[k]=v;out.ints(30,slot,v|0);}return;}if(q[k]!==v||q[k+'Age']!==v.age||v instanceof Pattern){q[k]=v;q[k+'Age']=v.age;v.words(slot);}}
  // the path in the space of now, only what the brush has not seen
  lay(){this.held();if(pathOf!==this||pathSent>this.way.n){out.ints(10);pathSent=0;pathOf=this;}if(pathSent<this.way.n){out.add(this.way.i.subarray(pathSent,this.way.n));pathSent=this.way.n;}}
  shape(p){out.ints(10).add(p.way.i.subarray(0,p.way.n));pathOf=null;}
  fill(p,rule){if(typeof p==='string'||!p){rule=p;p=null;}this.ready(1);p?this.shape(p):this.lay();out.ints(21,rule==='evenodd'?1:0);}
  stroke(p){this.ready(2);p?this.shape(p):this.lay();out.ints(22);}
  clip(p,rule){if(typeof p==='string'||!p){rule=p;p=null;}this.go();if(this.placed!==this.s.m){this.placed=this.s.m;out.op(5,...this.s.m);}p?this.shape(p):this.lay();out.ints(20,rule==='evenodd'?1:0);}
  isPointInPath(){return false;}isPointInStroke(){return false;}
  fillRect(x,y,w,h){this.ready(1);out.op(62,...straight(x,y,w,h));}strokeRect(x,y,w,h){this.ready(2);out.op(63,...straight(x,y,w,h));}
  clearRect(x,y,w,h){this.go();const s=this.s;if(this.placed!==s.m){this.placed=s.m;out.op(5,...s.m);}out.op(61,...straight(x,y,w,h));this.sheet.touch();}
  // ---- where things go
  set(m){this.s.m=m;}
  translate(x,y){if(x||y)this.set(mul(this.s.m,[1,0,0,1,+x,+y]));}scale(x,y){this.set(mul(this.s.m,[+x,0,0,+y,0,0]));}
  rotate(a){if(a){const c=Math.cos(a),s=Math.sin(a);this.set(mul(this.s.m,[c,s,-s,c,0,0]));}}
  transform(a,b,c,d,e,f){this.set(mul(this.s.m,[a,b,c,d,e,f]));}
  setTransform(a,b,c,d,e,f){this.set(a===undefined?I:typeof a==='object'?[a.a,a.b,a.c,a.d,a.e,a.f]:[a,b,c,d,e,f]);}resetTransform(){this.set(I);}
  getTransform(){const [a,b,c,d,e,f]=this.s.m;return {a,b,c,d,e,f,is2D:true};}
  setLineDash(l){this.s.dash=l.some(v=>v>0)?(l.length%2?[...l,...l]:[...l]).map(Number):[];}getLineDash(){return [...this.s.dash];}
  // ---- colours and pictures
  createLinearGradient(a,b,c,d){return new Gradient(0,[a,b,c,d,0,0]);}createRadialGradient(a,b,r,c,d,q){return new Gradient(1,[a,b,r,c,d,q]);}
  createConicGradient(a,x,y){return new Gradient(2,[x,y,360,a*180/Math.PI,0,0]);}createPattern(src,how){return new Pattern(src,how);}
  drawImage(src,...a){
    const s=sourceOf(src);if(!s||!s.w||!s.h)return;let x=0,y=0,w=s.w,h=s.h,X,Y,W,H;
    if(a.length===2){[X,Y]=a;W=s.width??w;H=s.height??h;}else if(a.length===4)[X,Y,W,H]=a;else [x,y,w,h,X,Y,W,H]=a;
    if(!W||!H||!w||!h)return;
    if(s.width&&a.length>4&&s.width!==s.w){const k=s.w/s.width,q=s.h/s.height;x*=k;w*=k;y*=q;h*=q;}
    this.ready(0);
    if(s.words){const g=this.s.alpha<1||this.s.blend!=='source-over';out.ints(3);out.op(23,X,Y,W,H);if(g)out.ints(70).num(this.s.alpha).ints(BLENDS[this.s.blend]??3,0);out.ints(36).num(1);out.ints(37,3);out.op(6,W/w,0,0,H/h,X-x*W/w,Y-y*H/h);out.add(s.words);if(g)out.ints(4);out.ints(4);sent=null;pathOf=null;out.ints(38,0).num(0,0,0).ints(39,0,42,1,41).num(0).ints(0,37,3,36).num(1);return;}
    out.ints(60,s.kind,s.id).num(x,y,w,h,X,Y,W,H);
  }
  // ---- letters
  measureText(t){t=String(t);const f=fontOf(this.s.font)||fontOf('10px sans-serif'),k=parseFloat(this.s.apart)||0,w=f.face.font.wide(t)*f.s.fontSize+k*letters(t).length,up=f.face.font.up*f.s.fontSize,down=f.face.font.down*f.s.fontSize;return {width:w,actualBoundingBoxLeft:0,actualBoundingBoxRight:w,actualBoundingBoxAscent:up*.75,actualBoundingBoxDescent:down*.6,fontBoundingBoxAscent:up,fontBoundingBoxDescent:down};}
  letters(op,t,x,y,most){
    t=String(t).replace(/[\t\n\r\f\v]/g,' ');if(!t||most<=0)return;const f=fontOf(this.s.font)||fontOf('10px sans-serif'),s=this.s,z=f.s.fontSize,up=f.face.font.up*z,down=f.face.font.down*z,k=parseFloat(s.apart)||0,w=f.face.font.wide(t)*z+k*letters(t).length,squeeze=most<w?most/w:1;
    const al=s.align==='center'?.5:s.align==='right'||s.align==='end'?1:0,b=s.base,dy=b==='middle'?(up-down)/2:b==='top'||b==='hanging'?up*(b==='top'?1:.8):b==='bottom'||b==='ideographic'?-down:0;
    this.ready(op===50?1:2);if(squeeze<1){out.ints(3).op(6,squeeze,0,0,1,x,0);x=0;}out.ints(op,f.face.font.id).num(z,k,x-w*al,y+dy).text(t);if(squeeze<1)out.ints(4);
  }
  fillText(t,x,y,m){this.letters(50,t,x,y,m);}strokeText(t,x,y,m){this.letters(51,t,x,y,m);}
  // ---- plain dots
  createImageData(w,h){if(typeof w==='object')return new ImageData(w.width,w.height);return new ImageData(w,h);}
  getImageData(x,y,w,h){this.go();flushPens();const d=new ImageData(w,h);__dots(this.sheet.id,x|0,y|0,d.width,d.height,d.data);return d;}
  putImageData(d,x,y,a=0,b=0,w=d.width,h=d.height){
    this.go();const X=(x|0)+a,Y=(y|0)+b;if(w<=0||h<=0)return;out.ints(64,X,Y,w,h);out.need(w*h);const from=new Int32Array(d.data.buffer,d.data.byteOffset,d.width*d.height);if(w===d.width)out.i.set(from.subarray(b*w,(b+h)*w),out.n);else for(let r=0;r<h;r++)out.i.set(from.subarray((b+r)*d.width+a,(b+r)*d.width+a+w),out.n+r*w);out.n+=w*h;this.sheet.touch();
  }
  getContextAttributes(){return {alpha:true,desynchronized:false,willReadFrequently:false};}
  get fillStyle(){return this.s.fill;}set fillStyle(v){if(v===this.s.fill)return;if(v&&typeof v==='object'){this.s.fill=this.s.fillInk=v;return;}const c=ink(v);if(c==null)return;this.s.fill=v;this.s.fillInk=c;}
  get strokeStyle(){return this.s.line;}set strokeStyle(v){if(v===this.s.line)return;if(v&&typeof v==='object'){this.s.line=this.s.lineInk=v;return;}const c=ink(v);if(c==null)return;this.s.line=v;this.s.lineInk=c;}
  get shadowColor(){return this.s.shade;}set shadowColor(v){const c=ink(v);if(c==null)return;this.s.shade=v;this.s.shadeInk=c;}
  get lineWidth(){return this.s.width;}set lineWidth(v){v=+v;if(v>0&&v<Infinity)this.s.width=v;}
  get globalCompositeOperation(){return this.s.blend;}set globalCompositeOperation(v){if(BLENDS[v])this.s.blend=v;}
  get font(){return this.s.font;}set font(v){if(fontOf(v))this.s.font=v;}
  get filter(){return this.s.filter;}set filter(v){this.s.filter=v||'none';}
  get letterSpacing(){return this.s.apart;}set letterSpacing(v){this.s.apart=v;}
}
for(const [k,f] of Object.entries(PLAIN))Object.defineProperty(Pen.prototype,k,{get(){return this.s[f];},set(v){if(typeof this.s[f]==='number'){v=+v;if(v!==v)return;}this.s[f]=v;}});
const straight=(x,y,w,h)=>[w<0?x+w:x,h<0?y+h:y,Math.abs(w),Math.abs(h)];

export class ImageData{constructor(a,b,c){if(typeof a==='number'){this.width=Math.max(1,Math.abs(a|0));this.height=Math.max(1,Math.abs(b|0));this.data=new Uint8ClampedArray(this.width*this.height*4);}else{this.data=a;this.width=b;this.height=c??a.length/4/b;}this.colorSpace='srgb';}}

// ---- the sheet under a canvas
export class Sheet{
  constructor(owner,w,h){this.id=++sheets;this.w=w;this.h=h;this.version=0;this.owner=new WeakRef(owner);this.dirty=true;alive.set(this.id,this.owner);out.ints(1,this.id,w,h);on=this.id;if(owner.live)out.ints(8,this.id);}
  // `live` on a canvas says that it changes in every picture: then it is shown as it is, and the page around it is left alone.
  touch(){this.version++;if(this.shown){events.placed();return;}if(!this.dirty){this.dirty=true;const c=this.owner.deref();if(c?.box)events.repaint(new Set([c]));}}
  size(w,h){this.w=w;this.h=h;out.ints(1,this.id,w,h,7);on=this.id;this.touch();}
}
const sheetOf=c=>c.sheet||=new Sheet(c,c.width,c.height);
// A picture to draw with: an image, another canvas or a kept copy.
export function sourceOf(v){
  if(!v)return null;if(v.bitmap)return v.bitmap;
  if(v.localName==='canvas'||v instanceof Loose){const s=sheetOf(v);return {kind:1,id:s.id,w:s.w,h:s.h};}
  if(v.localName==='img'){const p=v.picture&&typeof v.picture==='object'?v.picture:pictures.get(v.src);if(!p)return null;return p.words?{words:p.words,w:p.w,h:p.h,width:v.naturalWidth||p.w,height:v.naturalHeight||p.h}:{kind:0,id:p.id,w:p.w,h:p.h};}
  return null;
}
const readers={
  getContext(kind){if(kind!=='2d')return null;return this.pen||=new Pen(this,sheetOf(this));},
  bytes(type,quality){sheetOf(this);flushPens();return __pack(this.sheet.id,/jpe?g/.test(type||'')?1:/webp/.test(type||'')?2:0,Math.round((quality??.92)*100));}
};
export class Canvas extends Element{
  get width(){const v=this.attrs.get('width');return v===undefined?300:parseInt(v)||0;}set width(v){this.resized('width',v);}
  get height(){const v=this.attrs.get('height');return v===undefined?150:parseInt(v)||0;}set height(v){this.resized('height',v);}
  resized(k,v){v=Math.max(0,Math.floor(+v)||0);const old=this[k];if(this.attrs.get(k)!==String(v))this.setAttribute(k,String(v));if(this.sheet){if(old!==v)this.sheet.size(this.width,this.height);else out.ints(1,this.sheet.id,this.width,this.height,7),on=this.sheet.id,this.sheet.touch();if(this.pen){this.pen.s=fresh();this.pen.kept=[];this.pen.placed=null;this.pen.way.n=0;}}}
  toDataURL(type,q){return `data:${type&&/jpe?g|webp/.test(type)?type:'image/png'};base64,`+btoa(String.fromCharCode2(new Uint8Array(this.bytes(type,q))));}
  toBlob(f,type,q){const b=new Blob([this.bytes(type,q)],{type:type||'image/png'});queueMicrotask(()=>f(b));}
  transferControlToOffscreen(){throw new DOMException('not here','NotSupportedError');}
}
Object.assign(Canvas.prototype,readers);register('canvas',Canvas);
/** A canvas that belongs to no page. */
export class Loose{constructor(w,h){this.w_=w|0;this.h_=h|0;}get width(){return this.w_;}set width(v){this.w_=v|0;this.sheet?.size(this.w_,this.h_);if(this.pen){this.pen.s=fresh();this.pen.placed=null;}}get height(){return this.h_;}set height(v){this.h_=v|0;this.sheet?.size(this.w_,this.h_);if(this.pen){this.pen.s=fresh();this.pen.placed=null;}}
  convertToBlob(o={}){return Promise.resolve(new Blob([this.bytes(o.type,o.quality)],{type:o.type||'image/png'}));}transferToImageBitmap(){const c=new Loose(this.w_,this.h_);c.getContext('2d').drawImage(this,0,0);return new ImageBitmap(c);}}
Object.assign(Loose.prototype,readers);
export class ImageBitmap{constructor(canvas,picture){this.canvas=canvas;this.picture=picture;const s=picture||sourceOf(canvas);this.width=s.w;this.height=s.h;}get bitmap(){return this.picture?{kind:0,id:this.picture.id,w:this.width,h:this.height}:this.canvas&&sourceOf(this.canvas);}close(){if(this.picture)pictures.drop?.(this.picture);this.canvas=this.picture=null;}}
