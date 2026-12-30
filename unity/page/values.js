// Reading CSS values: lengths, colours, gradients, tracks, shadows, motions. Text in, plain numbers and small objects out.
import {splitTop} from './node.js';

// ---- lengths. A plain number is pixels; {p,x} is a share of something plus pixels; {f} is anything that bends.
export const len=(l,base)=>typeof l==='number'?l:l.f?l.f(base):l.p*base+l.x;
export const known=l=>typeof l==='number';
const UNITS={px:()=>1,em:c=>c.em,rem:c=>c.rem,vw:c=>c.vw,vh:c=>c.vh,dvw:c=>c.vw,dvh:c=>c.vh,svw:c=>c.vw,svh:c=>c.vh,lvw:c=>c.vw,lvh:c=>c.vh,vmin:c=>Math.min(c.vw,c.vh),vmax:c=>Math.max(c.vw,c.vh),cqw:c=>c.cqw,cqi:c=>c.cqw,cqh:c=>c.cqh,cqb:c=>c.cqh,cqmin:c=>Math.min(c.cqw,c.cqh),cqmax:c=>Math.max(c.cqw,c.cqh),ch:c=>c.ch,lh:c=>c.lh||c.em*1.2,ex:c=>c.em*.5,pt:()=>4/3,cm:()=>96/2.54,mm:()=>96/25.4,in:()=>96};
const ANGLES={deg:1,turn:360,rad:180/Math.PI,grad:.9};
const TOKEN=/\s*(?:([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(%|[a-z]+)?|([a-z-]+)\(|([()+*\/,-])|([a-z-]+))/iy;
// number: {n,p,k,f}; k is what it counts: 0 plain, 1 length, 2 angle, 3 time
function sum(s,c){
  let i=0,tok=null;
  const next=()=>{TOKEN.lastIndex=i;const m=TOKEN.exec(s);if(!m){tok=null;if(s.slice(i).trim())throw 0;return;}i=TOKEN.lastIndex;tok=m;};
  // "a -b" inside calc is a sum only with spaces, so signs are glued to numbers where a value may start
  const value=()=>{
    if(!tok)throw 0;const t=tok;
    if(t[1]!==undefined){next();const n=+t[1],u=t[2]?.toLowerCase();if(!u)return {n,p:0,k:0};if(u==='%')return {n:0,p:n/100,k:1};if(UNITS[u])return {n:n*UNITS[u](c),p:0,k:1};if(ANGLES[u])return {n:n*ANGLES[u],p:0,k:2};if(u==='s')return {n:n*1000,p:0,k:3};if(u==='ms')return {n,p:0,k:3};throw 0;}
    if(t[4]==='('){next();const v=add();if(tok?.[4]!==')')throw 0;next();return v;}
    if(t[4]==='-'){next();return times(value(),{n:-1,p:0,k:0});}
    if(t[4]==='+'){next();return value();}
    if(t[3]!==undefined){
      const f=t[3].toLowerCase();next();
      if(f==='env'){const name=tok[5]||tok[0].trim();next();let back={n:0,p:0,k:1};if(tok?.[4]===','){next();back=add();}if(tok?.[4]!==')')throw 0;next();const v=c.env?.[name];return v===undefined?back:{n:v,p:0,k:1};}
      const list=[];if(tok?.[4]!==')')for(;;){list.push(add());if(tok?.[4]!==',')break;next();}if(tok?.[4]!==')')throw 0;next();
      return call(f,list);
    }
    if(t[5]){const w=t[5].toLowerCase();next();if(w==='pi')return {n:Math.PI,p:0,k:0};if(w==='infinity')return {n:Infinity,p:0,k:0};}
    throw 0;
  };
  const product=()=>{let a=value();while(tok&&(tok[4]==='*'||tok[4]==='/')){const o=tok[4];next();const b=value();a=o==='*'?(a.k===0&&!a.p?times(b,a):times(a,b)):times(a,{n:1/b.n,p:0,k:0});}return a;};
  const add=()=>{let a=product();for(;;){if(tok&&(tok[4]==='+'||tok[4]==='-')){const o=tok[4];next();const b=product();a=plus(a,o==='+'?b:times(b,{n:-1,p:0,k:0}));}else if(tok&&tok[1]!==undefined&&/^[+-]/.test(tok[1]))a=plus(a,product());else return a;}};
  next();const v=add();if(tok)throw 0;return v;
}
const at=v=>v.f||(b=>v.n+v.p*b);
const plus=(a,b)=>a.f||b.f?{n:0,p:0,k:a.k||b.k,f:y=>at(a)(y)+at(b)(y)}:{n:a.n+b.n,p:a.p+b.p,k:a.k||b.k};
const times=(a,b)=>a.f?{n:0,p:0,k:a.k||b.k,f:y=>a.f(y)*b.n}:{n:a.n*b.n,p:a.p*b.n,k:a.k||b.k};
function call(f,l){
  const k=l.some(v=>v.k===1)?1:l[0]?.k||0,bends=l.some(v=>v.f||v.p);
  const run=f==='min'?v=>Math.min(...v):f==='max'?v=>Math.max(...v):f==='clamp'?v=>Math.max(v[0],Math.min(v[1],v[2])):f==='calc'?v=>v[0]:f==='abs'?v=>Math.abs(v[0]):f==='sign'?v=>Math.sign(v[0]):f==='sin'?v=>Math.sin(v[0]*(l[0].k===2?Math.PI/180:1)):f==='cos'?v=>Math.cos(v[0]*(l[0].k===2?Math.PI/180:1)):f==='round'?v=>Math.round(v[0]/(v[1]||1))*(v[1]||1):f==='mod'?v=>v[0]-Math.floor(v[0]/v[1])*v[1]:null;
  if(!run)throw 0;if(f==='calc')return l[0];
  if(!bends)return {n:run(l.map(v=>v.n)),p:0,k};
  return {n:0,p:0,k,f:b=>run(l.map(v=>at(v)(b)))};
}
const PLAIN=/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)(px|%)?$/;
export function length(s,c){
  const m=PLAIN.exec(s);if(m){if(m[2]==='%')return {p:m[1]/100,x:0};if(m[2]||+m[1]===0)return +m[1];return undefined;}
  try{const v=sum(s,c);if(v.f)return {f:v.f};if(v.k===0&&v.n!==0||v.k>1)return undefined;return v.p?{p:v.p,x:v.n}:v.n;}catch{return undefined;}
}
export function number(s,c){const n=+s;if(!isNaN(n)&&s!=='')return n;try{const v=sum(s,c);return v.k===0?v.n:v.p&&!v.n?v.p:undefined;}catch{return undefined;}}
export function angle(s,c){try{const v=sum(s,c);return v.k===2||v.n===0?v.n:undefined;}catch{return undefined;}}
export function time(s,c){try{const v=sum(s,c);return v.k===3||v.n===0?v.n:undefined;}catch{return undefined;}}

// ---- colours, as one number aarrggbb
const NAMED={};'aliceblue f0f8ff antiquewhite faebd7 aqua 00ffff aquamarine 7fffd4 azure f0ffff beige f5f5dc bisque ffe4c4 black 000000 blanchedalmond ffebcd blue 0000ff blueviolet 8a2be2 brown a52a2a burlywood deb887 cadetblue 5f9ea0 chartreuse 7fff00 chocolate d2691e coral ff7f50 cornflowerblue 6495ed cornsilk fff8dc crimson dc143c cyan 00ffff darkblue 00008b darkcyan 008b8b darkgoldenrod b8860b darkgray a9a9a9 darkgreen 006400 darkkhaki bdb76b darkmagenta 8b008b darkolivegreen 556b2f darkorange ff8c00 darkorchid 9932cc darkred 8b0000 darksalmon e9967a darkseagreen 8fbc8f darkslateblue 483d8b darkslategray 2f4f4f darkturquoise 00ced1 darkviolet 9400d3 deeppink ff1493 deepskyblue 00bfff dimgray 696969 dodgerblue 1e90ff firebrick b22222 floralwhite fffaf0 forestgreen 228b22 fuchsia ff00ff gainsboro dcdcdc ghostwhite f8f8ff gold ffd700 goldenrod daa520 gray 808080 green 008000 greenyellow adff2f grey 808080 honeydew f0fff0 hotpink ff69b4 indianred cd5c5c indigo 4b0082 ivory fffff0 khaki f0e68c lavender e6e6fa lavenderblush fff0f5 lawngreen 7cfc00 lemonchiffon fffacd lightblue add8e6 lightcoral f08080 lightcyan e0ffff lightgoldenrodyellow fafad2 lightgray d3d3d3 lightgreen 90ee90 lightpink ffb6c1 lightsalmon ffa07a lightseagreen 20b2aa lightskyblue 87cefa lightslategray 778899 lightsteelblue b0c4de lightyellow ffffe0 lime 00ff00 limegreen 32cd32 linen faf0e6 magenta ff00ff maroon 800000 mediumaquamarine 66cdaa mediumblue 0000cd mediumorchid ba55d3 mediumpurple 9370db mediumseagreen 3cb371 mediumslateblue 7b68ee mediumspringgreen 00fa9a mediumturquoise 48d1cc mediumvioletred c71585 midnightblue 191970 mintcream f5fffa mistyrose ffe4e1 moccasin ffe4b5 navajowhite ffdead navy 000080 oldlace fdf5e6 olive 808000 olivedrab 6b8e23 orange ffa500 orangered ff4500 orchid da70d6 palegoldenrod eee8aa palegreen 98fb98 paleturquoise afeeee palevioletred db7093 papayawhip ffefd5 peachpuff ffdab9 peru cd853f pink ffc0cb plum dda0dd powderblue b0e0e6 purple 800080 rebeccapurple 663399 red ff0000 rosybrown bc8f8f royalblue 4169e1 saddlebrown 8b4513 salmon fa8072 sandybrown f4a460 seagreen 2e8b57 seashell fff5ee sienna a0522d silver c0c0c0 skyblue 87ceeb slateblue 6a5acd slategray 708090 snow fffafa springgreen 00ff7f steelblue 4682b4 tan d2b48c teal 008080 thistle d8bfd8 tomato ff6347 turquoise 40e0d0 violet ee82ee wheat f5deb3 white ffffff whitesmoke f5f5f5 yellow ffff00 yellowgreen 9acd32'.split(' ').forEach((v,i,l)=>{if(i%2)NAMED[l[i-1]]=(0xff000000|parseInt(v,16))>>>0;});
export const pack=(r,g,b,a=1)=>{const q=v=>Math.max(0,Math.min(255,Math.round(v)));return ((q(a*255)<<24)|(q(r)<<16)|(q(g)<<8)|q(b))>>>0;};
export const parts=c=>[c>>>16&255,c>>>8&255,c&255,(c>>>24)/255];
const hue=(h,s,l)=>{h=((h%360)+360)%360;const k=n=>(n+h/30)%12,a=s*Math.min(l,1-l),f=n=>l-a*Math.max(-1,Math.min(k(n)-3,Math.min(9-k(n),1)));return [f(0)*255,f(8)*255,f(4)*255];};
const colours=new Map();
export function colour(s,now=0xff000000,c={em:16}){
  const l=s.toLowerCase();if(l==='currentcolor')return now;
  let v=colours.get(l);if(v!==undefined)return v===null?undefined:v;
  v=shade(l,now,c);if(!l.includes('currentcolor')&&colours.size<4000)colours.set(l,v===undefined?null:v);return v;
}
function shade(s,now,c){
  if(s==='transparent')return 0;if(NAMED[s]!==undefined)return NAMED[s];
  if(s[0]==='#'){const h=s.slice(1);if(!/^[\da-f]+$/.test(h))return undefined;if(h.length===3||h.length===4){const d=[...h].map(x=>parseInt(x+x,16));return pack(d[0],d[1],d[2],(d[3]??255)/255);}if(h.length===6)return (0xff000000|parseInt(h,16))>>>0;if(h.length===8)return ((parseInt(h.slice(6),16)<<24)|parseInt(h.slice(0,6),16))>>>0;return undefined;}
  const m=/^([a-z-]+)\((.*)\)$/s.exec(s);if(!m)return undefined;
  if(m[1]==='color-mix'){
    const l=splitTop(m[2],',').map(x=>x.trim());const one=x=>{const q=/\s+([\d.]+)%$|^([\d.]+)%\s+/.exec(x),k=splitSpace(x),pct=k.find(y=>/%$|^calc\(/.test(y)),name=k.filter(y=>y!==pct).join(' ');return {c:colour(name,now,c),p:pct===undefined?null:pct.endsWith('%')?parseFloat(pct)/100:pctOf(pct,c)};};
    const a=one(l[1]),b=one(l[2]);if(a.c===undefined||b.c===undefined)return undefined;let p=a.p,q=b.p;if(p==null&&q==null)p=q=.5;else if(p==null)p=1-q;else if(q==null)q=1-p;const t=p+q||1,k=Math.min(1,t);p/=t;q/=t;
    const A=parts(a.c),B=parts(b.c),al=A[3]*p+B[3]*q;if(!al)return 0;const mix=i=>(A[i]*A[3]*p+B[i]*B[3]*q)/al;return pack(mix(0),mix(1),mix(2),al*k);
  }
  const l=m[2].replace(/[,/]/g,' ');const v=splitSpace(l);
  const n=(x,full)=>{if(x===undefined)return undefined;if(x.endsWith('%'))return parseFloat(x)/100*full;return number(x,c);};
  if(m[1]==='rgb'||m[1]==='rgba'){const a=v[3]===undefined?1:n(v[3],1);return pack(n(v[0],255),n(v[1],255),n(v[2],255),a);}
  if(m[1]==='hsl'||m[1]==='hsla'){const h=parseFloat(v[0]),r=hue(h,parseFloat(v[1])/100,parseFloat(v[2])/100);return pack(...r,v[3]===undefined?1:n(v[3],1));}
  if(m[1]==='oklch'||m[1]==='oklab'){let L=n(v[0],1),a,b;if(m[1]==='oklch'){const C=n(v[1],.4),H=parseFloat(v[2])*Math.PI/180;a=C*Math.cos(H);b=C*Math.sin(H);}else{a=n(v[1],.4);b=n(v[2],.4);}const x=(L+.3963377774*a+.2158037573*b)**3,y=(L-.1055613458*a-.0638541728*b)**3,z=(L-.0894841775*a-1.291485548*b)**3,g=u=>255*(u<=.0031308?12.92*u:1.055*u**(1/2.4)-.055);return pack(g(4.0767416621*x-3.3077115913*y+.2309699292*z),g(-1.2684380046*x+2.6097574011*y-.3413193965*z),g(-.0041960863*x-.7034186147*y+1.707614701*z),v[3]===undefined?1:n(v[3],1));}
  return undefined;
}
const pctOf=(s,c)=>{const v=length(s,c);return typeof v==='object'?v.p??v.f?.(1):v;};
const split=new Map();
export function splitSpace(s){let v=split.get(s);if(v)return v;v=[];let d=0,q='',w='';for(let i=0;i<s.length;i++){const ch=s[i];if(q){w+=ch;if(ch==='\\')w+=s[++i];else if(ch===q)q='';continue;}if(ch==='"'||ch==="'"){q=ch;w+=ch;continue;}if(ch==='(')d++;else if(ch===')')d--;if(!d&&/\s/.test(ch)){if(w)v.push(w);w='';}else if(!d&&ch==='/'){if(w)v.push(w);v.push('/');w='';}else w+=ch;}if(w)v.push(w);if(split.size>6000)split.clear();split.set(s,v);return v;}
export {splitTop};

// ---- pictures: gradients and files
const SIDES={top:[.5,0],bottom:[.5,1],left:[0,.5],right:[1,.5]};
export function image(s,now,c){
  if(s==='none')return null;const m=/^(-webkit-)?([a-z-]+)\((.*)\)$/is.exec(s);if(!m)return undefined;const f=m[2].toLowerCase();
  if(f==='url'){let u=m[3].trim();if(/^["']/.test(u))u=u.slice(1,-1).replace(/\\(.)/g,'$1');return {t:'url',url:u};}
  if(f==='image-set'){const first=splitTop(m[3],',')[0].trim();return image(splitSpace(first)[0].startsWith('url')?splitSpace(first)[0]:`url(${splitSpace(first)[0]})`,now,c);}
  const g=/^(repeating-)?(linear|radial|conic)-gradient$/.exec(f);if(!g)return undefined;
  const args=splitTop(m[3],',').map(x=>x.trim()),out={t:g[2],again:!!g[1],stops:[]};let i=0;
  if(out.t==='linear'){
    out.angle=180;const a=args[0];
    if(/^to\s/i.test(a)){const w=a.toLowerCase().split(/\s+/).slice(1);if(w.length===2){out.corner=[w.includes('right')?1:w.includes('left')?-1:0,w.includes('bottom')?1:w.includes('top')?-1:0];}else out.angle={top:0,right:90,bottom:180,left:270}[w[0]];i=1;}
    else{const v=colour(a.split(/\s/)[0],now,c)===undefined?angle(a,c):undefined;if(v!==undefined){out.angle=v;i=1;}}
  }else{
    const a=args[0],isStop=colour(splitSpace(a)[0],now,c)!==undefined;
    if(!isStop){
      i=1;const w=splitSpace(a),p=w.indexOf('at');const pos=p<0?[]:w.slice(p+1),pre=p<0?w:w.slice(0,p);out.pos=position(pos.length?pos.join(' '):'50% 50%',c);
      if(out.t==='radial'){out.size='farthest-corner';out.circle=pre.includes('circle');const sizes=[];for(const x of pre)if(/^(closest|farthest)-(side|corner)$/.test(x))out.size=x;else if(x!=='circle'&&x!=='ellipse')sizes.push(length(x,c));if(sizes.length){out.size=sizes;if(sizes.length===1)out.circle=true;}}
      else{const k=pre.indexOf('from');out.from=k<0?0:angle(pre[k+1],c);}
    }else{out.pos=position('50% 50%',c);if(out.t==='radial'){out.size='farthest-corner';out.circle=false;}else out.from=0;}
  }
  for(;i<args.length;i++){const w=splitSpace(args[i]),col=colour(w[0],now,c),spot=x=>out.t==='conic'?(v=>v===undefined?length(x,c):{p:v/360,x:0})(/%$/.test(x)?undefined:angle(x,c)):length(x,c);
    if(col===undefined){const h=spot(w[0]);if(h===undefined)return undefined;out.stops.push({hint:h});continue;}
    if(w.length===1)out.stops.push({c:col,at:null});else for(const x of w.slice(1)){const v=spot(x);if(v===undefined)return undefined;out.stops.push({c:col,at:v});}}
  return out;
}
export function position(s,c){
  const w=splitSpace(s),one=(x,horizontal)=>{const k={left:0,top:0,center:.5,right:1,bottom:1}[x];return k!==undefined?{p:k,x:0}:length(x,c);};
  if(w.length===1){if(/^(top|bottom)$/.test(w[0]))return [{p:.5,x:0},one(w[0])];return [one(w[0]),{p:.5,x:0}];}
  if(w.length===2){if(/^(top|bottom)$/.test(w[0])||/^(left|right)$/.test(w[1]))return [one(w[1]),one(w[0])];return [one(w[0]),one(w[1])];}
  let x={p:.5,x:0},y={p:.5,x:0};
  for(let i=0;i<w.length;i++){const k=w[i],n=w[i+1],has=n!==undefined&&!/^(left|right|top|bottom|center)$/.test(n),v=has?length(n,c):0;if(has)i++;const neg=typeof v==='number'?{p:1,x:-v}:{p:1-v.p,x:-v.x};if(k==='left')x=v;else if(k==='right')x=neg;else if(k==='top')y=v;else if(k==='bottom')y=neg;}
  return [x,y];
}

// ---- shadows, filters, transforms
export function shadows(s,now,c,text){
  if(s==='none')return null;const out=[];
  for(const part of splitTop(s,',')){const o={x:0,y:0,blur:0,spread:0,c:now,inset:false},n=[];for(const w of splitSpace(part.trim())){if(w==='inset'){o.inset=true;continue;}const v=length(w,c);if(v!==undefined&&typeof v==='number')n.push(v);else{const k=colour(w,now,c);if(k===undefined)return undefined;o.c=k;}}if(n.length<2)return undefined;o.x=n[0];o.y=n[1];o.blur=n[2]||0;o.spread=n[3]||0;out.push(o);}
  return out;
}
export function filters(s,now,c){
  if(s==='none')return null;const out=[];
  for(const w of splitSpace(s)){const m=/^([a-z-]+)\((.*)\)$/s.exec(w);if(!m)return undefined;const f=m[1],a=m[2].trim();
    if(f==='drop-shadow'){const v=shadows(a,now,c);if(!v)return undefined;out.push({f,...v[0]});}
    else if(f==='blur')out.push({f,v:a?length(a,c):0});
    else if(f==='hue-rotate')out.push({f,v:a?angle(a,c):0});
    else{const v=a?(/%$/.test(a)?parseFloat(a)/100:number(a,c)):1;if(v===undefined)return undefined;out.push({f,v});}}
  return out;
}
export function transform(s,c){
  if(s==='none')return null;const out=[];
  for(const w of splitSpace(s)){const m=/^([a-z\d]+)\((.*)\)$/is.exec(w);if(!m)return undefined;const f=m[1].toLowerCase(),a=splitTop(m[2],',').map(x=>x.trim());
    const L=x=>length(x,c)??0,N=x=>/%$/.test(x)?parseFloat(x)/100:number(x,c),A=x=>angle(x,c)??0;
    if(f==='translate')out.push(['t',L(a[0]),a[1]===undefined?0:L(a[1])]);else if(f==='translate3d')out.push(['t',L(a[0]),L(a[1])]);else if(f==='translatex')out.push(['t',L(a[0]),0]);else if(f==='translatey')out.push(['t',0,L(a[0])]);else if(f==='translatez'||f==='perspective')continue;
    else if(f==='scale'||f==='scale3d')out.push(['s',N(a[0]),N(a[1]??a[0])]);else if(f==='scalex')out.push(['s',N(a[0]),1]);else if(f==='scaley')out.push(['s',1,N(a[0])]);
    else if(f==='rotate'||f==='rotatez')out.push(['r',A(a[0])]);else if(f==='rotatex')out.push(['s',1,Math.cos(A(a[0])*Math.PI/180)]);else if(f==='rotatey')out.push(['s',Math.cos(A(a[0])*Math.PI/180),1]);
    else if(f==='skew')out.push(['k',A(a[0]),a[1]===undefined?0:A(a[1])]);else if(f==='skewx')out.push(['k',A(a[0]),0]);else if(f==='skewy')out.push(['k',0,A(a[0])]);
    else if(f==='matrix')out.push(['m',...a.map(N)]);else return undefined;}
  return out;
}
export const mul=(a,b)=>[a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
export function step(o,w,h){const R=Math.PI/180;switch(o[0]){case 't':return [1,0,0,1,len(o[1],w),len(o[2],h)];case 's':return [o[1],0,0,o[2],0,0];case 'r':{const c=Math.cos(o[1]*R),s=Math.sin(o[1]*R);return [c,s,-s,c,0,0];}case 'k':return [1,Math.tan(o[2]*R),Math.tan(o[1]*R),1,0,0];case 'mix':return blend(o[1],o[2],o[3],w,h);default:return o.slice(1);}}
const apart=m=>{ // a matrix as a move, a turn, a stretch and a slant
  let [a,b,c,d,e,f]=m;let sx=Math.hypot(a,b);if(sx){a/=sx;b/=sx;}let k=a*c+b*d;c-=a*k;d-=b*k;let sy=Math.hypot(c,d);if(sy){c/=sy;d/=sy;k/=sy;}if(a*d-b*c<0){a=-a;b=-b;k=-k;sx=-sx;}return {e,f,r:Math.atan2(b,a),sx,sy,k};
};
function blend(A,B,t,w,h){
  const at={transformOrigin:[0,0],translate:null,rotate:0,scale:null},M=l=>matrix({...at,transform:l},w,h)||[1,0,0,1,0,0],p=apart(M(A)),q=apart(M(B)),g=k=>p[k]+(q[k]-p[k])*t;
  let turn=q.r-p.r;if(turn>Math.PI)turn-=2*Math.PI;if(turn<-Math.PI)turn+=2*Math.PI;const r=p.r+turn*t,c=Math.cos(r),s=Math.sin(r),sx=g('sx'),sy=g('sy'),k=g('k');
  return [c*sx,s*sx,c*k*sy-s*sy,s*k*sy+c*sy,g('e'),g('f')];
}
// Everything that moves a box: translate, rotate, scale, transform, around its origin. null when it stays put.
export function matrix(s,w,h){
  if(!s.transform&&!s.translate&&!s.rotate&&!s.scale)return null;
  const ox=len(s.transformOrigin[0],w),oy=len(s.transformOrigin[1],h);let m=[1,0,0,1,ox,oy];
  if(s.translate)m=mul(m,step(s.translate,w,h));if(s.rotate)m=mul(m,step(['r',s.rotate],w,h));if(s.scale)m=mul(m,step(['s',s.scale[0],s.scale[1]],w,h));
  if(s.transform)for(const o of s.transform)m=mul(m,step(o,w,h));
  return mul(m,[1,0,0,1,-ox,-oy]);
}

// ---- grid tracks
export function tracks(s,c){
  if(s==='none')return null;const list=[],names={};
  const size=w=>{
    if(w==='auto'||w==='min-content'||w==='max-content')return {min:w,max:w};
    if(/fr$/.test(w)&&!isNaN(parseFloat(w)))return {min:'auto',max:w,fr:parseFloat(w)};
    let m=/^minmax\((.*)\)$/s.exec(w);if(m){const [a,b]=splitTop(m[1],',').map(x=>size(x.trim()));if(!a||!b)return undefined;return {min:a.min,max:b.max,fr:b.fr};}
    m=/^fit-content\((.*)\)$/s.exec(w);if(m)return {min:'auto',max:'max-content',fit:length(m[1].trim(),c)};
    const l=length(w,c);return l===undefined?undefined:{min:l,max:l};
  };
  const read=(text,into,mark)=>{for(const w of splitSpace(text)){
    if(w[0]==='['){for(const n of w.slice(1,-1).split(/\s+/))(names[n]||=[]).push(into.length+1);continue;}
    const m=/^repeat\((.*)\)$/s.exec(w);
    if(m){const cut=splitTop(m[1],','),count=cut[0].trim(),body=cut.slice(1).join(',').trim(),inner=[];if(!read(body,inner))return false;if(/^auto-/.test(count)){into.push({auto:count,list:inner});continue;}const n=number(count,c);for(let i=0;i<n;i++)into.push(...inner);continue;}
    const t=size(w);if(!t)return false;into.push(t);}return true;};
  if(!read(s,list))return undefined;list.names=names;return list;
}
export function areas(s){if(s==='none')return null;const rows=[...s.matchAll(/"([^"]*)"|'([^']*)'/g)].map(m=>(m[1]??m[2]).trim().split(/\s+/)),out={rows:rows.length,cols:rows[0]?.length||0,at:{}};rows.forEach((r,y)=>r.forEach((n,x)=>{if(/^\.+$/.test(n))return;const a=out.at[n]||=[x,y,x+1,y+1];a[0]=Math.min(a[0],x);a[2]=Math.max(a[2],x+1);a[3]=y+1;}));return out;}
export function line(s){if(s==='auto')return null;const w=s.split(/\s+/);const i=w.indexOf('span');if(i>=0){const r=w.filter((_,k)=>k!==i);return {span:+r[0]||1};}return isNaN(+w[0])?{name:w[0]}:{n:+w[0]};}

// ---- how things ease
const bezier=(x1,y1,x2,y2)=>{const f=(a,b,t)=>((1-3*b+3*a)*t+(3*b-6*a))*t*t+3*a*t,d=(a,b,t)=>3*(1-3*b+3*a)*t*t+2*(3*b-6*a)*t+3*a;return x=>{if(x<=0)return x1>0?x*y1/x1:0;if(x>=1)return x2<1?1+(x-1)*(1-y2)/(1-x2):1;let t=x;for(let i=0;i<8;i++){const e=f(x1,x2,t)-x,k=d(x1,x2,t);if(Math.abs(e)<1e-6)break;if(Math.abs(k)<1e-6)break;t-=e/k;}if(!(t>=0&&t<=1)||Math.abs(f(x1,x2,t)-x)>1e-4){let a=0,b=1;t=x;for(let i=0;i<40;i++){const v=f(x1,x2,t);if(Math.abs(v-x)<1e-6)break;if(v<x)a=t;else b=t;t=(a+b)/2;}}return f(y1,y2,t);};};
const EASES={linear:x=>x,ease:bezier(.25,.1,.25,1),'ease-in':bezier(.42,0,1,1),'ease-out':bezier(0,0,.58,1),'ease-in-out':bezier(.42,0,.58,1)},eases=new Map();
export function ease(s){
  if(EASES[s])return EASES[s];let f=eases.get(s);if(f)return f;let m=/^cubic-bezier\((.*)\)$/.exec(s);
  if(m)f=bezier(...m[1].split(',').map(Number));
  else if((m=/^steps\((.*)\)$/.exec(s))||/^step-/.test(s)){const [n,how]=m?m[1].split(',').map(x=>x.trim()):[1,s==='step-start'?'start':'end'],k=+n,up=how==='start'||how==='jump-start',both=how==='jump-both',non=how==='jump-none';f=x=>{let v=Math.floor(x*k+1e-9)+(up||both?1:0);const total=both?k+1:non?k-1:k;return Math.min(total,Math.max(0,v))/total;};}
  else if((m=/^linear\((.*)\)$/.exec(s))){const pts=m[1].split(',').map(x=>{const w=x.trim().split(/\s+/);return {v:+w[0],at:w[1]?parseFloat(w[1])/100:null};});pts[0].at??=0;pts.at(-1).at??=1;for(let i=1;i<pts.length;i++)if(pts[i].at==null){let j=i;while(pts[j].at==null)j++;const a=pts[i-1].at;for(let k=i;k<j;k++)pts[k].at=a+(pts[j].at-a)*(k-i+1)/(j-i+1);}f=x=>{for(let i=1;i<pts.length;i++)if(x<=pts[i].at){const a=pts[i-1],b=pts[i];return a.v+(b.v-a.v)*(x-a.at)/((b.at-a.at)||1);}return pts.at(-1).v;};}
  if(f)eases.set(s,f);return f;
}

export function shape(s,c){
  if(s==='none')return null;const m=/^([a-z-]+)\((.*)\)$/s.exec(s);if(!m)return undefined;const f=m[1],a=m[2];
  if(f==='polygon'){const l=splitTop(a,',').map(x=>x.trim());const rule=/^(evenodd|nonzero)$/.test(l[0])?l.shift():'nonzero';return {t:f,rule,pts:l.map(p=>splitSpace(p).map(x=>length(x,c)))};}
  if(f==='circle'||f==='ellipse'){const w=splitSpace(a),i=w.indexOf('at'),r=(i<0?w:w.slice(0,i)).map(x=>length(x,c)??x);return {t:f,r,pos:position(i<0?'50% 50%':w.slice(i+1).join(' '),c)};}
  if(f==='inset'){const [box,round]=a.split(/\s*\bround\b\s*/),w=splitSpace(box.trim()).map(x=>length(x,c));return {t:f,in:[w[0],w[1]??w[0],w[2]??w[0],w[3]??w[1]??w[0]],round:round?splitSpace(round).map(x=>length(x,c)):null};}
  if(f==='path'){return {t:f,d:a.replace(/^[^"']*["']|["']$/g,'')};}
  return undefined;
}
