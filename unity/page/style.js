// The looks of every element: style sheets, which rule wins, and the finished values the layout and the painter read.
import {compile,matchPart,spots,hasNow,watch,crowd,wants} from './select.js';
import {splitTop} from './node.js';
import {len,length,number,angle,time,colour,image,position,shadows,filters,transform,tracks,areas,line,ease,shape,splitSpace} from './values.js';

// name: [field, inherited, first value, reader, what a change costs: 'L' new layout, 'P' new paint, 'C' only the layer moves, '' nothing]
const word=(...ok)=>s=>ok.includes(s)?s:undefined,any=s=>s,L=(s,c)=>length(s,c),LA=(s,c)=>s==='auto'?s:length(s,c),NN=(s,c)=>{const v=length(s,c);return typeof v==='number'&&v<0?undefined:v;};
const SIZE=(s,c)=>s==='auto'||s==='min-content'||s==='max-content'||s==='fit-content'?s:s==='-webkit-fill-available'||s==='stretch'?'stretch':NN(s,c),MOST=(s,c)=>s==='none'?Infinity:SIZE(s,c);
const COL=(s,c)=>colour(s,c.color,c),WIDTH=(s,c)=>s==='thin'?1:s==='medium'?3:s==='thick'?5:length(s,c),NUM=(s,c)=>number(s,c),LINE=word('none','solid','dashed','dotted','double','hidden','groove','ridge','inset','outset');
const ALIGN=s=>{const v=s.replace(/^(safe|unsafe)\s+/,'');return v==='first baseline'?'baseline':v==='left'||v==='flex-start'?(v==='left'?'start':v):v==='right'?'end':v;},
  // A row that must not slip out at the front when it is too long says so to `spread` in layout.js.
  LINED=s=>(/^safe\s/.test(s)?'safe ':'')+ALIGN(s);
const layers=f=>(s,c)=>{const l=[];for(const p of splitTop(s,',')){const v=f(p.trim(),c);if(v===undefined)return undefined;l.push(v);}return l;};
const REPEAT=s=>{const w=s.split(/\s+/);return s==='repeat-x'?['repeat','no-repeat']:s==='repeat-y'?['no-repeat','repeat']:[w[0],w[1]||w[0]];},BSIZE=(s,c)=>{if(s==='cover'||s==='contain')return s;const w=splitSpace(s).map(x=>x==='auto'?x:length(x,c));return [w[0],w[1]??'auto'];};
const DUR=layers((s,c)=>time(s,c)),IMG=layers((s,c)=>image(s,c.color,c));
const TABLE={
  color:['color',1,0xff000000,(s,c)=>colour(s,c.parentColor,c),'P'],'font-size':['fontSize',1,16,null,'L'],'font-family':['fontFamily',1,'sans-serif',s=>splitTop(s,',').map(x=>x.trim().replace(/^["']|["']$/g,'')).join(','),'L'],
  'font-weight':['fontWeight',1,400,(s,c)=>s==='normal'?400:s==='bold'?700:s==='bolder'?(c.parentWeight<350?400:c.parentWeight<550?700:900):s==='lighter'?(c.parentWeight<550?100:c.parentWeight<750?400:700):number(s,c),'L'],'font-style':['fontStyle',1,'normal',word('normal','italic','oblique'),'L'],
  'font-variant-numeric':['numeric',1,'normal',any,'L'],'line-height':['lineHeight',1,'normal',(s,c)=>{if(s==='normal')return s;const n=+s;if(!isNaN(n))return {m:n};const v=length(s,c);if(v===undefined){const k=number(s,c);return k===undefined?undefined:{m:k};}return len(v,c.em);},'L'],
  'letter-spacing':['letterSpacing',1,0,(s,c)=>s==='normal'?0:length(s,c),'L'],'word-spacing':['wordSpacing',1,0,(s,c)=>s==='normal'?0:length(s,c),'L'],'text-align':['textAlign',1,'start',word('start','end','left','right','center','justify'),'L'],'text-transform':['textTransform',1,'none',any,'L'],'white-space':['whiteSpace',1,'normal',word('normal','nowrap','pre','pre-wrap','pre-line','break-spaces'),'L'],
  'word-break':['wordBreak',1,'normal',any,'L'],'overflow-wrap':['overflowWrap',1,'normal',any,'L'],'text-wrap':['textWrap',1,'wrap',any,'L'],'text-indent':['textIndent',1,0,L,'L'],visibility:['visibility',1,'visible',word('visible','hidden','collapse'),'P'],cursor:['cursor',1,'auto',any,''],'pointer-events':['pointerEvents',1,'auto',any,''],
  'list-style-type':['listStyle',1,'disc',any,'L'],'text-shadow':['textShadow',1,null,(s,c)=>shadows(s,c.color,c),'P'],'-webkit-text-stroke-width':['strokeText',1,0,WIDTH,'P'],'-webkit-text-stroke-color':['strokeColor',1,'currentcolor',(s,c)=>s==='currentcolor'?s:COL(s,c),'P'],'-webkit-text-fill-color':['fillText',1,'currentcolor',(s,c)=>s==='currentcolor'?s:COL(s,c),'P'],'paint-order':['paintOrder',1,'normal',any,'P'],
  fill:['fill',1,0xff000000,(s,c)=>s==='none'?null:/^url/.test(s)?s:COL(s,c),'P'],stroke:['stroke',1,null,(s,c)=>s==='none'?null:/^url/.test(s)?s:COL(s,c),'P'],'stroke-width':['strokeWidth',1,1,(s,c)=>isNaN(+s)?length(s,c):+s,'P'],'stroke-linecap':['lineCap',1,'butt',any,'P'],'stroke-linejoin':['lineJoin',1,'miter',any,'P'],'stroke-dasharray':['dash',1,null,(s,c)=>s==='none'?null:s.split(/[\s,]+/).map(x=>isNaN(+x)?len(length(x,c)??0,100):+x),'P'],'stroke-dashoffset':['dashOffset',1,0,(s,c)=>isNaN(+s)?len(length(s,c)??0,100):+s,'P'],'fill-rule':['fillRule',1,'nonzero',any,'P'],'clip-rule':['clipRule',1,'nonzero',any,'P'],'fill-opacity':['fillOpacity',1,1,NUM,'P'],'stroke-opacity':['strokeOpacity',1,1,NUM,'P'],'stroke-miterlimit':['miter',1,4,NUM,'P'],'text-anchor':['anchor',1,'start',any,'P'],
  'accent-color':['accent',1,'auto',(s,c)=>s==='auto'?s:COL(s,c),'P'],'image-rendering':['pixels',1,'auto',any,'P'],direction:['direction',1,'ltr',any,''],'border-spacing':['spacing',1,0,(s,c)=>length(splitSpace(s)[0],c),'L'],'border-collapse':['collapse',1,'separate',any,'L'],
  display:['display',0,'inline',s=>s==='-webkit-box'?'-webkit-box':s==='flow-root'?'block':s==='-webkit-flex'?'flex':s,'L'],position:['position',0,'static',word('static','relative','absolute','fixed','sticky'),'L'],float:['float',0,'none',any,'L'],clear:['clear',0,'none',any,'L'],'box-sizing':['boxSizing',0,'content-box',any,'L'],
  width:['width',0,'auto',SIZE,'L'],height:['height',0,'auto',SIZE,'L'],'min-width':['minWidth',0,'auto',SIZE,'L'],'min-height':['minHeight',0,'auto',SIZE,'L'],'max-width':['maxWidth',0,Infinity,MOST,'L'],'max-height':['maxHeight',0,Infinity,MOST,'L'],'aspect-ratio':['ratio',0,null,(s,c)=>{if(s==='auto')return null;const w=splitSpace(s).filter(x=>x!=='auto'&&x!=='/');const v=number(w[0],c)/(w[1]===undefined?1:number(w[1],c));return v>0?v:null;},'L'],
  top:['top',0,'auto',LA,'L'],right:['right',0,'auto',LA,'L'],bottom:['bottom',0,'auto',LA,'L'],left:['left',0,'auto',LA,'L'],
  'margin-top':['mt',0,0,LA,'L'],'margin-right':['mr',0,0,LA,'L'],'margin-bottom':['mb',0,0,LA,'L'],'margin-left':['ml',0,0,LA,'L'],'padding-top':['pt',0,0,NN,'L'],'padding-right':['pr',0,0,NN,'L'],'padding-bottom':['pb',0,0,NN,'L'],'padding-left':['pl',0,0,NN,'L'],
  'border-top-width':['bt',0,3,WIDTH,'L'],'border-right-width':['br',0,3,WIDTH,'L'],'border-bottom-width':['bb',0,3,WIDTH,'L'],'border-left-width':['bl',0,3,WIDTH,'L'],'border-top-style':['bts',0,'none',LINE,'L'],'border-right-style':['brs',0,'none',LINE,'L'],'border-bottom-style':['bbs',0,'none',LINE,'L'],'border-left-style':['bls',0,'none',LINE,'L'],
  'border-top-color':['btc',0,'currentcolor',COL,'P'],'border-right-color':['brc',0,'currentcolor',COL,'P'],'border-bottom-color':['bbc',0,'currentcolor',COL,'P'],'border-left-color':['blc',0,'currentcolor',COL,'P'],
  'border-top-left-radius':['rtl',0,0,(s,c)=>pairOf(s,c),'P'],'border-top-right-radius':['rtr',0,0,(s,c)=>pairOf(s,c),'P'],'border-bottom-right-radius':['rbr',0,0,(s,c)=>pairOf(s,c),'P'],'border-bottom-left-radius':['rbl',0,0,(s,c)=>pairOf(s,c),'P'],
  'outline-width':['outlineWidth',0,3,WIDTH,'P'],'outline-style':['outlineStyle',0,'none',s=>s==='auto'?'solid':s,'P'],'outline-color':['outlineColor',0,'currentcolor',COL,'P'],'outline-offset':['outlineOffset',0,0,L,'P'],
  'background-color':['bg',0,0,COL,'P'],'background-image':['bgImage',0,null,(s,c)=>{const v=IMG(s,c);return v&&v.every(x=>x===null)?null:v;},'P'],'background-position-x':['bgX',0,null,layers((s,c)=>position(s,c)[0]),'P'],'background-position-y':['bgY',0,null,layers((s,c)=>position('0 '+s,c)[1]),'P'],'background-size':['bgSize',0,null,layers(BSIZE),'P'],'background-repeat':['bgRepeat',0,null,layers(REPEAT),'P'],'background-clip':['bgClip',0,null,layers(any),'P'],'background-origin':['bgOrigin',0,null,layers(any),'P'],'background-blend-mode':['bgBlend',0,null,layers(any),'P'],'background-attachment':['bgFixed',0,null,any,'P'],
  'mask-image':['maskImage',0,null,(s,c)=>{const v=IMG(s,c);return v&&v.every(x=>x===null)?null:v;},'P'],'mask-position-x':['maskX',0,null,layers((s,c)=>position(s,c)[0]),'P'],'mask-position-y':['maskY',0,null,layers((s,c)=>position('0 '+s,c)[1]),'P'],'mask-size':['maskSize',0,null,layers(BSIZE),'P'],'mask-repeat':['maskRepeat',0,null,layers(REPEAT),'P'],'mask-composite':['maskJoin',0,null,layers(any),'P'],
  'box-shadow':['shadow',0,null,(s,c)=>shadows(s,c.color,c),'P'],opacity:['opacity',0,1,(s,c)=>{const n=/%$/.test(s)?parseFloat(s)/100:number(s,c);return n===undefined?n:Math.min(1,Math.max(0,n));},'C'],filter:['filter',0,null,(s,c)=>filters(s,c.color,c),'C'],'backdrop-filter':['backdrop',0,null,(s,c)=>filters(s,c.color,c),'P'],'mix-blend-mode':['blend',0,'normal',any,'P'],isolation:['isolation',0,'auto',any,'P'],'clip-path':['clip',0,null,(s,c)=>shape(s,c),'P'],
  transform:['transform',0,null,(s,c)=>transform(s,c),'C'],translate:['translate',0,null,(s,c)=>{if(s==='none')return null;const w=splitSpace(s).map(x=>length(x,c));return w[0]===undefined?undefined:['t',w[0],w[1]??0];},'C'],rotate:['rotate',0,0,(s,c)=>s==='none'?0:angle(s,c),'C'],scale:['scale',0,null,(s,c)=>{if(s==='none')return null;const w=splitSpace(s).map(x=>/%$/.test(x)?parseFloat(x)/100:number(x,c));return w[0]===undefined?undefined:[w[0],w[1]??w[0]];},'C'],'transform-origin':['transformOrigin',0,[{p:.5,x:0},{p:.5,x:0}],(s,c)=>position(splitSpace(s).slice(0,2).join(' '),c),'C'],'transform-box':['transformBox',0,'view-box',any,'P'],'will-change':['willChange',0,'auto',any,'P'],
  'z-index':['z',0,'auto',s=>s==='auto'?s:parseInt(s),'P'],'overflow-x':['ox',0,'visible',word('visible','hidden','auto','scroll','clip'),'L'],'overflow-y':['oy',0,'visible',word('visible','hidden','auto','scroll','clip'),'L'],'text-overflow':['textOverflow',0,'clip',any,'P'],'-webkit-line-clamp':['clamp',0,0,s=>s==='none'?0:+s,'L'],
  'flex-direction':['flexDirection',0,'row',any,'L'],'flex-wrap':['flexWrap',0,'nowrap',any,'L'],'flex-grow':['grow',0,0,NUM,'L'],'flex-shrink':['shrink',0,1,NUM,'L'],'flex-basis':['basis',0,'auto',(s,c)=>s==='content'?'max-content':SIZE(s,c),'L'],order:['order',0,0,NUM,'L'],
  'align-items':['alignItems',0,'normal',ALIGN,'L'],'align-self':['alignSelf',0,'auto',ALIGN,'L'],'align-content':['alignContent',0,'normal',LINED,'L'],'justify-content':['justifyContent',0,'normal',LINED,'L'],'justify-items':['justifyItems',0,'normal',ALIGN,'L'],'justify-self':['justifySelf',0,'auto',ALIGN,'L'],'row-gap':['rowGap',0,0,(s,c)=>s==='normal'?0:length(s,c),'L'],'column-gap':['colGap',0,0,(s,c)=>s==='normal'?0:length(s,c),'L'],
  'grid-template-columns':['cols',0,null,(s,c)=>tracks(s,c),'L'],'grid-template-rows':['rows',0,null,(s,c)=>tracks(s,c),'L'],'grid-template-areas':['areas',0,null,areas,'L'],'grid-auto-columns':['autoCols',0,null,(s,c)=>tracks(s,c),'L'],'grid-auto-rows':['autoRows',0,null,(s,c)=>tracks(s,c),'L'],'grid-auto-flow':['autoFlow',0,'row',any,'L'],
  'grid-row-start':['r0',0,null,line,'L'],'grid-row-end':['r1',0,null,line,'L'],'grid-column-start':['c0',0,null,line,'L'],'grid-column-end':['c1',0,null,line,'L'],columns:['columns',0,0,s=>parseInt(s)||0,'L'],
  'object-fit':['fit',0,'fill',any,'P'],'object-position':['fitAt',0,[{p:.5,x:0},{p:.5,x:0}],(s,c)=>position(s,c),'P'],'vertical-align':['valign',0,'baseline',(s,c)=>/^[a-z-]+$/.test(s)?s:length(s,c),'L'],'text-decoration-line':['underline',0,'none',any,'P'],'text-decoration-color':['underlineColor',0,'currentcolor',COL,'P'],'text-underline-offset':['underlineOffset',1,'auto',LA,'P'],'text-decoration-thickness':['underlineWidth',0,'auto',LA,'P'],
  content:['content',0,'normal',any,'L'],'counter-reset':['countReset',0,null,any,'L'],'counter-increment':['countUp',0,null,any,'L'],appearance:['appearance',0,'auto',any,'P'],resize:['resize',0,'none',any,''],
  'transition-property':['tProp',0,null,layers(any),''],'transition-duration':['tTime',0,null,DUR,''],'transition-delay':['tWait',0,null,DUR,''],'transition-timing-function':['tEase',0,null,layers(any),''],
  'animation-name':['aName',0,null,s=>s==='none'?null:layers(any)(s),''],'animation-duration':['aTime',0,null,DUR,''],'animation-delay':['aWait',0,null,DUR,''],'animation-timing-function':['aEase',0,null,layers(any),''],'animation-iteration-count':['aCount',0,null,layers(s=>s==='infinite'?Infinity:+s),''],'animation-direction':['aWay',0,null,layers(any),''],'animation-fill-mode':['aFill',0,null,layers(any),''],'animation-play-state':['aState',0,null,layers(any),''],'animation-timeline':['aLine',0,null,layers(any),''],
  'touch-action':['touch',0,'auto',any,''],'overscroll-behavior-x':['overX',0,'auto',any,''],'overscroll-behavior-y':['overY',0,'auto',any,''],'scroll-snap-type':['snap',0,'none',any,''],'scroll-snap-align':['snapAt',0,'none',any,''],'scroll-behavior':['smooth',0,'auto',any,''],'scrollbar-width':['bar',0,'auto',any,'L'],'user-select':['select',0,'auto',any,''],
  'scroll-padding-top':['spt',0,0,LA,''],'scroll-padding-right':['spr',0,0,LA,''],'scroll-padding-bottom':['spb',0,0,LA,''],'scroll-padding-left':['spl',0,0,LA,''],'scroll-margin-top':['smt',0,0,L,''],'scroll-margin-right':['smr',0,0,L,''],'scroll-margin-bottom':['smb',0,0,L,''],'scroll-margin-left':['sml',0,0,L,''],
  'container-type':['contain',0,'normal',any,'L'],'container-name':['containName',0,'none',any,''],'content-visibility':['contentShown',0,'visible',any,'P'],
  // drawn shapes
  d:['d',0,null,s=>s,'P'],cx:['cx',0,null,(s,c)=>length(/[a-z%]$/.test(s)?s:s+'px',c),'P'],cy:['cy',0,null,(s,c)=>length(/[a-z%]$/.test(s)?s:s+'px',c),'P'],r:['r',0,null,(s,c)=>length(/[a-z%]$/.test(s)?s:s+'px',c),'P'],'stop-color':['stopColor',0,0xff000000,COL,'P'],'stop-opacity':['stopOpacity',0,1,NUM,'P'],
};
function pairOf(s,c){const w=splitSpace(s).map(x=>length(x,c));return w[0]===undefined?undefined:w.length>1?[w[0],w[1]]:w[0];}
export const props=TABLE;
const NAMES=Object.keys(TABLE),INHERIT=NAMES.filter(k=>TABLE[k][1]).map(k=>TABLE[k][0]),OWN=NAMES.filter(k=>!TABLE[k][1]).map(k=>TABLE[k][0]);
const FIRST=Object.fromEntries(NAMES.map(k=>[TABLE[k][0],TABLE[k][2]]));
export const Style=new Function('F',`let n=0;return class Style{static next(){return ++n;}constructor(p){this.id=this.own=this.twin=++n;this.reads=null;this.sets=null;this.vars=p?p.vars:{};${INHERIT.map(k=>`this.${k}=p?p.${k}:F.${k};`).join('')}${OWN.map(k=>`this.${k}=F.${k};`).join('')}this.rules=null;this.up=p;this.heir=0;this.takes=false;this.leans=false;this.hand=false;}}`)(FIRST);
const sameLook=new Function('a','b','return '+[...INHERIT,...OWN].map(f=>`a.${f}===b.${f}`).join('&&')),sameVars=(a,b)=>{if(a===b)return true;let n=0;for(const k in a){if(a[k]!==b[k])return false;n++;}for(const k in b)n--;return n===0;};
const sameForKids=new Function('a','b','return '+[...INHERIT,'vars'].map(f=>`a.${f}===b.${f}`).join('&&')),kidsKey=new Function('s','n','return '+[...INHERIT,'vars'].map(f=>`n(s.${f})`).join("+'|'+"));
const sameBut=new Function('a','b','return '+INHERIT.map(f=>`a.${f}===b.${f}`).join('&&'));
const things=new WeakMap(),heirs=new Map();let thing=0;
const nameOf=v=>{if(v===null||typeof v!=='object')return String(v);let n=things.get(v);if(!n)things.set(v,n='@'+(++thing));return n;};
/** A number for all that children take over from a look: equal numbers, equal children. */
export function heirOf(s){
  if(s.heir)return s.heir;let n;const p=s.up;
  if(p&&p.heir&&sameForKids(s,p))n=p.heir>>2;else{const k=kidsKey(s,nameOf);n=heirs.get(k);if(!n)heirs.set(k,n=heirs.size+1);}
  return s.heir=n*4+(/flex|grid|-webkit-box/.test(s.display)?2:0)+(s.leans?1:0);
}
// A value such as --drawer on the frame of a screen is handed down to everything in it, but only few elements read it. The
// others keep their look: they get a twin of it that carries the new values further down and is drawn just like it.
const twins=new Map(),differ=new Map();
const news=(a,b)=>{const k=a.own+'|'+b.own;let d=differ.get(k);if(!d){if(differ.size>400)differ.clear();d=[];for(const n in a.vars)if(a.vars[n]!==b.vars[n])d.push(n);for(const n in b.vars)if(!(n in a.vars))d.push(n);differ.set(k,d);}return d;};
/** The twin of a look for another parent that differs only in values the look does not read. Null when it has to be made anew. */
function carried(old,parent,list){
  const up=old.up;if(!up||!parent||old.rules!==list||old.takes||old.leans||parent.leans!==up.leans||up===parent||heirOf(up)%4!==heirOf(parent)%4||!sameBut(up,parent))return null;
  const d=news(up,parent);if(old.reads)for(const n of d)if(old.reads.has(n))return null;
  const key=old.own+'|'+parent.own;let s=twins.get(key);if(s)return s;
  s=Object.assign(Object.create(Style.prototype),old);s.own=Style.next();s.up=parent;s.heir=0;s.quiet=null;
  if(!old.sets)s.vars=parent.vars;else{s.vars=Object.assign(Object.create(null),parent.vars);for(const n of old.sets)s.vars[n]=old.vars[n];}
  if(twins.size>4000)twins.clear();twins.set(key,s);return s;
}
const groups={L:[],P:[],C:[]};for(const k of NAMES)groups[TABLE[k][4]]?.push(TABLE[k][0]);
const changed=k=>new Function('a','b','return '+groups[k].map(f=>`a.${f}!==b.${f}`).join('||'));
export const layoutChanged=changed('L'),paintChanged=changed('P'),moveChanged=changed('C');

// ---- shorthands
const four=(a,b,c,d)=>s=>{const w=splitSpace(s);return [[a,w[0]],[b,w[1]??w[0]],[c,w[2]??w[0]],[d,w[3]??w[1]??w[0]]];},two=(a,b)=>s=>{const w=splitSpace(s);return [[a,w[0]],[b,w[1]??w[0]]];};
const isLine=w=>LINE(w)!==undefined,isWide=w=>/^(thin|medium|thick)$/.test(w)||/^[-+.\d]|^(calc|min|max|clamp)\(/.test(w);
const edge=(...sides)=>s=>{let w='medium',l='none',c='currentcolor';for(const x of splitSpace(s))if(isLine(x))l=x;else if(isWide(x))w=x;else c=x;return sides.flatMap(k=>[[`border-${k}-width`,w],[`border-${k}-style`,l],[`border-${k}-color`,c]]);};
const each=(suffix,...sides)=>s=>{const w=splitSpace(s);return sides.map((k,i)=>[`border-${k}-${suffix}`,w[i]??w[0]]);};
const gridLine=(a,b)=>s=>{const w=s.split('/').map(x=>x.trim());return [[a,w[0]],[b,w[1]??(isNaN(+w[0])&&!/span/.test(w[0])&&w[0]!=='auto'?w[0]:'auto')]];};
const TIME=/^[-+.\d][\d.]*m?s$|^calc\(.*s/;
const BACK=['background-image','background-position-x','background-position-y','background-size','background-repeat','background-attachment','background-origin','background-clip'],MASK=['mask-image','mask-position-x','mask-position-y','mask-size','mask-repeat'];
function backLayer(s){
  const o={'image':'none',px:'0%',py:'0%',size:'auto',repeat:'repeat',color:null,box:[]},pos=[];let sizing=false,size=[];
  for(const w of splitSpace(s)){
    if(w==='/'){sizing=true;continue;}
    if(/^(-webkit-)?(repeating-)?(linear|radial|conic)-gradient\(|^url\(|^image-set\(/i.test(w))o.image=w;else if(w==='none')o.image='none';
    else if(/^(repeat|no-repeat|repeat-x|repeat-y|space|round)$/.test(w))o.repeat=o.rep?o.rep+' '+w:w,o.rep=w;else if(/^(scroll|fixed|local)$/.test(w)){}
    else if(/^(border|padding|content)-box$|^text$/.test(w))o.box.push(w);
    else if(/^(left|right|top|bottom|center|cover|contain|auto)$/.test(w)||isWide(w)||/^env\(/.test(w)){if(sizing&&size.length<2&&!/^(left|right|top|bottom|center)$/.test(w))size.push(w);else pos.push(w);}
    else o.color=w;
  }
  if(size.length)o.size=size.join(' ');
  if(pos.length){if(pos.length<=2){let [a,b]=pos;if(b===undefined){if(/^(top|bottom)$/.test(a)){b=a;a='50%';}else b='50%';}else if(/^(top|bottom)$/.test(a)||/^(left|right)$/.test(b))[a,b]=[b,a];o.px=a;o.py=b;}else o.px=o.py=pos.join(' ');}
  return o;
}
const backdrop=(prefix)=>s=>{const l=splitTop(s,',').map(x=>backLayer(x.trim())),j=f=>l.map(f).join(','),out=[[prefix+'-image',j(o=>o.image)],[prefix+'-position-x',j(o=>o.px)],[prefix+'-position-y',j(o=>o.py)],[prefix+'-size',j(o=>o.size)],[prefix+'-repeat',j(o=>o.repeat)]];if(prefix==='background')out.push(['background-origin',j(o=>o.box[0]||'padding-box')],['background-clip',j(o=>o.box[1]||o.box[0]||'border-box')],['background-color',l.at(-1).color||'transparent']);return out;};
const SHORT={
  margin:four('margin-top','margin-right','margin-bottom','margin-left'),padding:four('padding-top','padding-right','padding-bottom','padding-left'),inset:four('top','right','bottom','left'),
  'margin-inline':two('margin-left','margin-right'),'margin-block':two('margin-top','margin-bottom'),'padding-inline':two('padding-left','padding-right'),'padding-block':two('padding-top','padding-bottom'),'inset-inline':two('left','right'),'inset-block':two('top','bottom'),
  'margin-inline-start':s=>[['margin-left',s]],'margin-inline-end':s=>[['margin-right',s]],'margin-block-start':s=>[['margin-top',s]],'margin-block-end':s=>[['margin-bottom',s]],'padding-inline-start':s=>[['padding-left',s]],'padding-inline-end':s=>[['padding-right',s]],'padding-block-start':s=>[['padding-top',s]],'padding-block-end':s=>[['padding-bottom',s]],'inline-size':s=>[['width',s]],'block-size':s=>[['height',s]],'max-inline-size':s=>[['max-width',s]],'min-inline-size':s=>[['min-width',s]],'max-block-size':s=>[['max-height',s]],'min-block-size':s=>[['min-height',s]],
  border:edge('top','right','bottom','left'),'border-top':edge('top'),'border-right':edge('right'),'border-bottom':edge('bottom'),'border-left':edge('left'),'border-inline':edge('left','right'),'border-block':edge('top','bottom'),
  'border-width':s=>four('border-top-width','border-right-width','border-bottom-width','border-left-width')(s),'border-style':four('border-top-style','border-right-style','border-bottom-style','border-left-style'),'border-color':four('border-top-color','border-right-color','border-bottom-color','border-left-color'),
  'border-radius':s=>{const [a,b]=s.split('/').map(x=>splitSpace(x.trim())),g=w=>[w[0],w[1]??w[0],w[2]??w[0],w[3]??w[1]??w[0]],p=g(a),q=b&&g(b);return ['top-left','top-right','bottom-right','bottom-left'].map((k,i)=>[`border-${k}-radius`,q?p[i]+' '+q[i]:p[i]]);},
  outline:s=>{let w='medium',l='none',c='currentcolor';for(const x of splitSpace(s))if(isLine(x)||x==='auto')l=x;else if(isWide(x))w=x;else c=x;return [['outline-width',w],['outline-style',l],['outline-color',c]];},
  gap:two('row-gap','column-gap'),'grid-gap':two('row-gap','column-gap'),overflow:two('overflow-x','overflow-y'),'overscroll-behavior':two('overscroll-behavior-x','overscroll-behavior-y'),'scroll-padding':four('scroll-padding-top','scroll-padding-right','scroll-padding-bottom','scroll-padding-left'),'scroll-padding-block':two('scroll-padding-top','scroll-padding-bottom'),'scroll-padding-inline':two('scroll-padding-left','scroll-padding-right'),'scroll-margin':four('scroll-margin-top','scroll-margin-right','scroll-margin-bottom','scroll-margin-left'),
  'place-items':two('align-items','justify-items'),'place-content':two('align-content','justify-content'),'place-self':two('align-self','justify-self'),
  flex:s=>{if(s==='none')return [['flex-grow','0'],['flex-shrink','0'],['flex-basis','auto']];if(s==='auto')return [['flex-grow','1'],['flex-shrink','1'],['flex-basis','auto']];const n=[];let b=null;for(const w of splitSpace(s))if(/^[\d.]+$/.test(w)&&n.length<2)n.push(w);else b=w;return [['flex-grow',n[0]??'1'],['flex-shrink',n[1]??'1'],['flex-basis',b??'0%']];},
  'flex-flow':s=>{const o=[];for(const w of splitSpace(s))o.push([/wrap/.test(w)?'flex-wrap':'flex-direction',w]);return o;},
  font:s=>{const w=splitSpace(s);let i=0,style='normal',weight='400';for(;i<w.length;i++){if(/^(italic|oblique)$/.test(w[i]))style=w[i];else if(/^(bold|bolder|lighter|\d+)$/.test(w[i]))weight=w[i];else if(w[i]!=='normal')break;}const size=w[i++];let lh='normal';if(w[i]==='/'){lh=w[i+1];i+=2;}return [['font-style',style],['font-weight',weight],['font-size',size],['line-height',lh],['font-family',w.slice(i).join(' ')],['font-variant-numeric','normal']];},
  background:backdrop('background'),mask:backdrop('mask'),'background-position':s=>{const l=splitTop(s,',').map(x=>backLayer(x.trim()));return [['background-position-x',l.map(o=>o.px).join(',')],['background-position-y',l.map(o=>o.py).join(',')]];},'mask-position':s=>{const l=splitTop(s,',').map(x=>backLayer(x.trim()));return [['mask-position-x',l.map(o=>o.px).join(',')],['mask-position-y',l.map(o=>o.py).join(',')]];},
  'grid-column':gridLine('grid-column-start','grid-column-end'),'grid-row':gridLine('grid-row-start','grid-row-end'),
  'grid-area':s=>{const w=s.split('/').map(x=>x.trim()),n=x=>x!==undefined&&isNaN(+x)&&!/span/.test(x)&&x!=='auto'?x:'auto';const a=w[0],b=w[1]??n(a),c=w[2]??n(a),d=w[3]??n(b);return [['grid-row-start',a],['grid-column-start',b],['grid-row-end',c],['grid-column-end',d]];},
  'grid-template':s=>{if(s==='none')return [['grid-template-rows','none'],['grid-template-columns','none'],['grid-template-areas','none']];if(!/["']/.test(s)){const w=splitTop(s,'/').map(x=>x.trim());return [['grid-template-rows',w[0]],['grid-template-columns',w[1]??'none'],['grid-template-areas','none']];}
    const cut=s.lastIndexOf('/')>Math.max(s.lastIndexOf('"'),s.lastIndexOf("'"))?s.lastIndexOf('/'):-1,cols=cut<0?'none':s.slice(cut+1).trim(),body=cut<0?s:s.slice(0,cut),rows=[],names=[];for(const m of body.matchAll(/("[^"]*"|'[^']*')\s*([^"']*)/g)){names.push(m[1]);rows.push(m[2].trim()||'auto');}return [['grid-template-areas',names.join(' ')],['grid-template-rows',rows.join(' ')],['grid-template-columns',cols]];},
  grid:s=>SHORT['grid-template'](s),
  'list-style':s=>[['list-style-type',/none/.test(s)?'none':s]],'text-decoration':s=>{const o={l:'none',c:'currentcolor',w:'auto'};for(const w of splitSpace(s))if(/^(none|underline|line-through|overline)$/.test(w))o.l=w;else if(isWide(w))o.w=w;else if(!/^(solid|dotted|dashed|wavy|double)$/.test(w))o.c=w;return [['text-decoration-line',o.l],['text-decoration-color',o.c],['text-decoration-thickness',o.w]];},
  '-webkit-text-stroke':s=>{let w='0',c='currentcolor';for(const x of splitSpace(s))if(isWide(x))w=x;else c=x;return [['-webkit-text-stroke-width',w],['-webkit-text-stroke-color',c]];},
  container:s=>{const [n,t]=s.split('/').map(x=>x.trim());return [['container-name',n],['container-type',t||'normal']];},
  transition:s=>{if(s==='none')return [['transition-property','none'],['transition-duration','0s'],['transition-delay','0s'],['transition-timing-function','ease']];const l=splitTop(s,',').map(x=>{const o={p:'all',d:null,w:null,e:'ease'};for(const w of splitSpace(x.trim()))if(TIME.test(w))o.d===null?o.d=w:o.w=w;else if(ease(w))o.e=w;else o.p=w;return o;}),j=f=>l.map(f).join(',');return [['transition-property',j(o=>o.p)],['transition-duration',j(o=>o.d||'0s')],['transition-delay',j(o=>o.w||'0s')],['transition-timing-function',j(o=>o.e)]];},
  animation:s=>{const l=splitTop(s,',').map(x=>{const o={n:'none',d:null,w:null,e:'ease',c:'1',way:'normal',f:'none',s:'running'};for(const w of splitSpace(x.trim()))if(TIME.test(w))o.d===null?o.d=w:o.w=w;else if(ease(w))o.e=w;else if(w==='infinite'||/^[\d.]+$/.test(w))o.c=w;else if(/^(normal|reverse|alternate|alternate-reverse)$/.test(w))o.way=w;else if(/^(forwards|backwards|both)$/.test(w))o.f=w;else if(/^(running|paused)$/.test(w))o.s=w;else if(w!=='none')o.n=w;return o;}),j=f=>l.map(f).join(',');return [['animation-name',l.every(o=>o.n==='none')?'none':j(o=>o.n)],['animation-duration',j(o=>o.d||'0s')],['animation-delay',j(o=>o.w||'0s')],['animation-timing-function',j(o=>o.e)],['animation-iteration-count',j(o=>o.c)],['animation-direction',j(o=>o.way)],['animation-fill-mode',j(o=>o.f)],['animation-play-state',j(o=>o.s)],['animation-timeline','auto']];},
};
const ALIAS={'-webkit-mask-image':'mask-image','-webkit-mask':'mask','-webkit-mask-size':'mask-size','-webkit-mask-repeat':'mask-repeat','-webkit-mask-position':'mask-position','-webkit-backdrop-filter':'backdrop-filter','-webkit-user-select':'user-select','-webkit-appearance':'appearance','-webkit-background-clip':'background-clip','-webkit-transform':'transform','word-wrap':'overflow-wrap','text-wrap-mode':'text-wrap','text-wrap-style':'text-wrap','grid-row-gap':'row-gap','grid-column-gap':'column-gap','-webkit-box-orient':'','-webkit-tap-highlight-color':'','-webkit-touch-callout':''};
const expanded=new Map();
// One declaration as its long names.
export function expand(k,v){
  k=ALIAS[k]??k;const key=k+':'+v;let l=expanded.get(key);if(l)return l;
  const wide=/^(inherit|initial|unset|revert|revert-layer)$/.test(v),f=SHORT[k];
  if(k==='')l=[];else if(!f)l=TABLE[k]?[[k,v]]:[];else try{l=wide?longs(k).map(n=>[n,v]):f(v);}catch{l=[];}
  if(expanded.size>20000)expanded.clear();expanded.set(key,l);return l;
}
const sample={font:'400 1px/1 a',background:'red',mask:'none',flex:'1','grid-area':'1','grid-template':'none',animation:'none',transition:'none',border:'1px solid red',container:'a / size','flex-flow':'row wrap'};
const longs=k=>[...new Set(SHORT[k](sample[k]||'1px').map(x=>x[0]))];

// ---- sheets
const rules=[],frames=new Map(),faces=[];export {frames,faces};
let index=null,noted=new Map(),hasRules=false;
export const world={width:1,height:1,ratio:1,env:{},coarse:true,reduced:false,ch:.5};
function blocks(text,visit){
  let i=0;const n=text.length;
  while(i<n){
    let q='',d=0,j=i;for(;j<n;j++){const c=text[j];if(q){if(c==='\\')j++;else if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='(')d++;else if(c===')')d--;else if(!d&&(c==='{'||c===';'))break;}
    if(j>=n)break;const head=text.slice(i,j).trim();if(text[j]===';'){i=j+1;continue;}
    let k=j+1,deep=1;q='';for(;k<n&&deep;k++){const c=text[k];if(q){if(c==='\\')k++;else if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='{')deep++;else if(c==='}')deep--;}
    visit(head,text.slice(j+1,k-1));i=k;
  }
}
export function declarations(text){
  const out=[];for(const part of splitTop(text,';')){const i=part.indexOf(':');if(i<0)continue;let k=part.slice(0,i).trim(),v=part.slice(i+1).trim();if(!k||!v)continue;if(!k.startsWith('--'))k=k.toLowerCase();let strong=false;if(/!\s*important$/i.test(v)){strong=true;v=v.replace(/\s*!\s*important$/i,'');}out.push([k,v.replace(/\s+/g,' '),strong]);}
  return out;
}
export function addSheet(text,origin=1){
  text=text.replace(/\/\*[\s\S]*?\*\//g,'');
  const read=(t,media,box)=>blocks(t,(head,body)=>{
    if(head[0]==='@'){
      const m=/^@([\w-]+)\s*([\s\S]*)$/.exec(head),kind=m[1].toLowerCase(),rest=m[2].trim();
      if(kind==='media')read(body,[...media,query(rest)],box);
      else if(kind==='supports'){if(supports(rest))read(body,media,box);}
      else if(kind==='container'){const c=/^([\w-]+)?\s*(.*)$/s.exec(rest),named=c[1]&&c[1]!=='not'&&!rest.startsWith('(');read(body,media,[...box,{name:named?c[1]:null,test:query(named?c[2]:rest)}]);}
      else if(kind==='layer')read(body,media,box);
      else if(/keyframes$/.test(kind)){const list=[];blocks(body,(h,b)=>{const d=declarations(b);for(const p of h.split(','))list.push({at:p.trim()==='from'?0:p.trim()==='to'?1:parseFloat(p)/100,decl:d});});list.sort((a,b)=>a.at-b.at);frames.set(rest.replace(/^["']|["']$/g,''),list);}
      else if(kind==='font-face')faces.push(Object.fromEntries(declarations(body).map(d=>[d[0],d[1]])));
      return;
    }
    let list;try{list=compile(head);}catch{return;}
    const decl=declarations(body);if(!decl.length)return;const strong=decl.some(d=>d[2]);
    for(const s of list)rules.push({s,decl,strong,plain:decl.some(d=>!d[2]),origin,media,box,rank:0,order:rules.length});
  });
  read(text,[],[]);index=null;
}
export function clearSheets(){rules.length=0;index=null;frames.clear();faces.length=0;}
function supports(s){s=s.trim();if(/^not\s/.test(s))return !supports(s.slice(4));if(/\)\s*and\s*\(/.test(s))return s.split(/\)\s*and\s*\(/).every(x=>supports('('+x.replace(/^\(|\)$/g,'')+')'));if(/animation-timeline/.test(s))return false;if(/-webkit-scrollbar/.test(s))return false;return true;}
// Conditions on the window or on a box.
function query(text){
  const alts=splitTop(text,',').map(alt=>{
    let t=alt.trim(),no=false;if(/^not\s/i.test(t)){no=true;t=t.slice(4).trim();}
    const tests=splitAnd(t).map(part=>{
      part=part.trim();if(/^(only\s+)?(screen|all)$/i.test(part))return ()=>true;if(/^print$/i.test(part))return ()=>false;
      if(/^not\s/.test(part)){const f=query(part.slice(4));return b=>!f(b);}
      const inner=part.replace(/^\(|\)$/g,'').trim();if(/^\(|\)\s*or\s*\(/.test(inner)){const l=inner.split(/\s+or\s+/).map(x=>query(x));return b=>l.some(f=>f(b));}
      let m=/^(.+?)\s*(<=|>=|<|>|=)\s*(.+?)(?:\s*(<=|<)\s*(.+))?$/.exec(inner);
      if(m){const v=x=>/^(width|height|aspect-ratio)$/.test(x)?b=>x==='width'?b.w:x==='height'?b.h:b.w/b.h:()=>ratio(x),a=v(m[1]),b=v(m[3]),cmp=(o,x,y)=>o==='<='?x<=y:o==='>='?x>=y:o==='<'?x<y:o==='>'?x>y:x===y;if(m[4]){const c=v(m[5]);return z=>cmp(m[2],a(z),b(z))&&cmp(m[4],b(z),c(z));}return z=>cmp(m[2],a(z),b(z));}
      m=/^([\w-]+)\s*:\s*(.+)$/.exec(inner);const k=(m?m[1]:inner).toLowerCase(),val=m?m[2].trim():null;
      switch(k){
        case 'min-width':return b=>b.w>=ratio(val);case 'max-width':return b=>b.w<=ratio(val);case 'min-height':return b=>b.h>=ratio(val);case 'max-height':return b=>b.h<=ratio(val);
        case 'width':return b=>b.w===ratio(val);case 'height':return b=>b.h===ratio(val);
        case 'orientation':return b=>(b.h>=b.w)===(val==='portrait');
        case 'min-aspect-ratio':return b=>b.w/b.h>=ratio(val);case 'max-aspect-ratio':return b=>b.w/b.h<=ratio(val);
        case 'hover':case 'any-hover':return ()=>(val==='hover')===!world.coarse;case 'pointer':case 'any-pointer':return ()=>(val==='coarse')===world.coarse;
        case 'prefers-reduced-motion':return ()=>(val==='reduce'||val===null)===world.reduced;case 'prefers-color-scheme':return ()=>val==='light';
        case 'prefers-contrast':case 'forced-colors':case 'prefers-reduced-transparency':case 'prefers-reduced-data':return ()=>val==='no-preference'||val==='none';
        case 'display-mode':return ()=>val==='standalone'||val==='browser'&&false;case 'dynamic-range':case 'color-gamut':return ()=>false;case 'update':return ()=>val==='fast';case 'scripting':return ()=>val==='enabled';
      }
      return ()=>false;
    });
    return b=>tests.every(f=>f(b))!==no;
  });
  return b=>alts.some(f=>f(b));
}
const splitAnd=t=>{const out=[];let d=0,from=0;for(let i=0;i<t.length;i++){if(t[i]==='(')d++;else if(t[i]===')')d--;else if(!d&&/[\s)]/.test(t[i-1]||'')&&/^and[\s(]/i.test(t.slice(i,i+4))){out.push(t.slice(from,i));i+=2;from=i+1;}}out.push(t.slice(from));return out;};
const context=()=>({em:16,rem:16,vw:world.width/100,vh:world.height/100,cqw:world.width/100,cqh:world.height/100,ch:8,env:world.env});
let zero=s=>s.fontSize*.56;export const measureZero=f=>{zero=f;};
const ratio=x=>{const m=/^([\d.]+)\s*\/\s*([\d.]+)$/.exec(x);if(m)return m[1]/m[2];const n=+x;return isNaN(n)?length(x,context()):n;};
export const media=text=>query(text)({w:world.width,h:world.height});

const TAKES=/\binherit\b/;
function build(){
  const size={w:world.width,h:world.height};rules.sort((a,b)=>a.origin-b.origin||a.s.weight-b.s.weight||a.order-b.order);
  index={id:new Map(),cls:new Map(),tag:new Map(),attr:new Map(),rest:[]};noted=new Map();hasRules=false;
  const put=(m,k,r)=>{const l=m.get(k);l?l.push(r):m.set(k,[r]);};
  rules.forEach((r,i)=>{
    r.rank=i;r.live=r.media.every(f=>f(size));if(!r.live)return;if(r.wants===undefined)r.wants=wants(r.s);
    spots(r.s,(k,spot)=>{const l=noted.get(k);if(l)l.push(spot);else noted.set(k,[spot]);if(spot.has)hasRules=true;});
    r.takes??=r.decl.some(d=>TAKES.test(d[1])&&!d[0].startsWith('--')&&(SHORT[ALIAS[d[0]]??d[0]]?longs(ALIAS[d[0]]??d[0]):[ALIAS[d[0]]??d[0]]).some(n=>!TABLE[n]?.[1]));
    const c=r.s.parts[0];
    if(c.id)put(index.id,c.id,r);else if(c.classes)put(index.cls,c.classes.at(-1),r);
    else{const t=c.tests?.find(x=>x.own),is=c.tests?.find(x=>x.positive&&x.list.every(s=>s.parts[0].id||s.parts[0].classes||s.parts[0].tag));
      if(t)put(index.attr,t.attr,r);else if(c.tag)put(index.tag,c.tag,r);
      else if(is){const seen=new Set();for(const s of is.list){const p=s.parts[0],key=p.id?'#'+p.id:p.classes?'.'+p.classes.at(-1):p.tag;if(seen.has(key))continue;seen.add(key);p.id?put(index.id,p.id,r):p.classes?put(index.cls,p.classes.at(-1),r):put(index.tag,p.tag,r);}}
      else index.rest.push(r);}
  });
}
/** The places where rules look at something: a class, an attribute, a state. */
export const feature=k=>{if(!index)build();return noted.get(k);};
export const usesHas=()=>hasRules;
export function resized(){index=null;matched.clear();looks.clear();parsed.clear();}

const matched=new Map();let listId=0;
const EMPTY={id:0,list:[],before:null,after:null,backdrop:null,strong:false,box:false,takes:false};
// Every rule that speaks to this element, weakest first.
function rulesFor(el){
  if(!index)build();const found=[];watch.on=true;
  const p=el.parentNode,over=p&&p.nodeType===1?crowd(p):null;
  const try_=l=>{next:for(let i=0;i<l.length;i++){const r=l[i],q=r.wants;if(q!==null){if(!over)continue;for(let k=0;k<q.length;k+=2)if((over[q[k]]&q[k+1])!==q[k+1])continue next;}if(matchPart(el,r.s)&&found.indexOf(r)<0)found.push(r);}};
  const id=el.attrs.get('id');if(id&&index.id.has(id))try_(index.id.get(id));
  const own=el.names?.list;if(own)for(let i=0;i<own.length;i++){const l=index.cls.get(own[i]);if(l)try_(l);}
  for(const k of el.attrs.keys()){const l=index.attr.get(k);if(l)try_(l);}
  const t=index.tag.get(el.localName);if(t)try_(t);try_(index.rest);watch.on=false;
  if(!found.length)return EMPTY;
  found.sort((a,b)=>a.rank-b.rank);let key='';for(const r of found)key+=r.rank+',';
  let m=matched.get(key);if(m)return m;
  const pick=e=>{const l=found.filter(r=>r.s.element===e);return l.length?l:null;};
  m={id:++listId,list:pick(null)||[],before:pick('before'),after:pick('after'),backdrop:pick('backdrop'),placeholder:pick('placeholder'),bar:pick('-webkit-progress-bar'),fill:pick('-webkit-progress-value'),box:found.some(r=>r.box.length),strong:found.some(r=>r.strong),takes:found.some(r=>r.takes)};
  matched.set(key,m);return m;
}

// ---- finished values
const VAR=/var\(/;
let reading=null;
export function fillVars(v,vars,depth=0){
  if(!VAR.test(v))return v;if(depth>20)return null;
  let out='',i=0;
  for(;;){
    const j=v.indexOf('var(',i);if(j<0)return out+v.slice(i);
    out+=v.slice(i,j);let d=1,k=j+4,q='';for(;k<v.length&&d;k++){const c=v[k];if(q){if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='(')d++;else if(c===')')d--;}
    const inner=v.slice(j+4,k-1),cut=splitTop(inner,','),name=cut[0].trim(),got=vars[name];let r;reading?.add(name);
    if(got!==undefined&&got!==null)r=got;else if(cut.length>1)r=fillVars(inner.slice(inner.indexOf(',')+1).trim(),vars,depth+1);else return null;
    if(r===null)return null;out+=r;i=k;
  }
}
const parsed=new Map(),RELATIVE=/\d(em|rem|vw|vh|dv[wh]|sv[wh]|lv[wh]|vmin|vmax|cq\w+|ch|lh|ex)\b|env\(|currentcolor/i,BAD=Symbol('bad');
export const unread=new Map();
export function readValue(k,v,c){
  const t=TABLE[k],bends=RELATIVE.test(v);if(!bends){const key=k+':'+v;let r=parsed.get(key);if(r===undefined){r=t[3](v,c);if(r===undefined){unread.set(key,1);r=BAD;}if(k!=='font-weight')parsed.set(key,r);}return r===BAD?undefined:r;}
  // values that lean on something are kept for the exact thing they lean on, so equal looks stay equal objects
  const key=`${k}:${v}|${c.em}|${c.cqw}|${c.cqh}|${/currentcolor/i.test(v)?c.color:''}`;let r=parsed.get(key);if(r===undefined){r=t[3](v,c);if(r===undefined){unread.set(k+':'+v,1);r=BAD;}if(parsed.size>30000)parsed.clear();parsed.set(key,r);}
  return r===BAD?undefined:r;
}
const FONT_SIZES={'xx-small':9,'x-small':10,small:13,medium:16,large:18,'x-large':24,'xx-large':32};
let looks=new Map();
export const forget=()=>{looks=new Map();twins.clear();matched.clear();parsed.clear();expanded.clear();};
// Sizes of the box an element's @container rules and cq units look at.
export const boxOf=(el,name)=>{for(let n=el.parentNode;n&&n.nodeType===1;n=n.parentNode){const s=n.look0;if(s&&s.contain!=='normal'&&(!name||s.containName.split(' ').includes(name)))return n;}return null;};
const sizeOf=n=>n?.room||null;
const INLINE_ONLY=/^(transform|translate|rotate|scale|opacity|left|top|right|bottom|width|height|filter|z-index|visibility|cursor)$/;
/** `known`: the rules that speak to the element are the same as before. */
export function styleOf(el,parent,known){
  const m=known&&el.matched||rulesFor(el);if(m===el.matched&&known&&el.look0&&!m.box){const s=carried(el.look0,parent,m.list);if(s)return s;}
  el.matched=m;return compute(el,m.list,parent,el.inlined?.map.size?el.inlined.map:null,m);
}
// The look of a node that belongs to no page.
export const bare=(el,parent)=>compute(el,[],parent,el.inlined?.map.size?el.inlined.map:null,EMPTY);
export const backdropOf=(el,parent)=>{const l=el.matched?.backdrop;return l?compute(el,l,parent,null,el.matched,'backdrop'):null;};
export function partOf(el,which,parent){const l=el.matched?.[which];if(!l)return null;const old=el[which+'Part']?.look0;if(old&&!el.matched.box){const s=old.up===parent?null:carried(old,parent,l);if(s)return s;}return compute(el,l,parent,null,el.matched,which);}
// Attributes that speak like styles: weaker than the page's rules, stronger than the browser's own.
const DRAWN=/^(fill|stroke|opacity|clip-path|clip-rule|mask|filter|transform|stop-|color$|font-|text-anchor|letter-spacing|display$|visibility|paint-order|vector-effect|d$|cx$|cy$|r$|rx$|ry$|x$|y$|dominant-baseline|word-spacing|pointer-events|overflow$)/;
function hintsOf(el){
  if(el.hinted!==undefined)return el.hinted;let out=null;const n=el.localName,put=(k,v)=>{(out||=[]).push(k,v);};
  if(el.space){if(n!=='svg')put('transform-origin','0 0');for(const [k,v] of el.attrs)if(n==='svg'&&(k==='width'||k==='height'))put(k,/[a-z%]$/.test(v)?v:v+'px');else if(DRAWN.test(k)&&(k!=='transform'||n!=='svg'))put(k,k==='transform'?drawnMove(v):/^(stroke-width|stroke-dashoffset|font-size|letter-spacing)$/.test(k)&&!isNaN(+v)?v+'px':k==='font-size'&&!isNaN(+v)?v+'px':v);}
  else if(/^(img|canvas|video|iframe|table|td|th|col)$/.test(n)){const w=el.attrs.get('width'),h=el.attrs.get('height');if(n!=='canvas'){if(w)put('width',/%$/.test(w)?w:parseFloat(w)+'px');if(h)put('height',/%$/.test(h)?h:parseFloat(h)+'px');}if(w&&h&&!/%/.test(w+h)&&/img|canvas|video/.test(n))put('aspect-ratio',`auto ${parseFloat(w)} / ${parseFloat(h)}`);}
  if(el.attrs.has('hidden')&&0)put('display','none');
  if(out)out.key=out.join('|');return el.hinted=out;
}
// transform="translate(1 2) rotate(30 5 5)" in the words of a style sheet
const drawnMove=v=>{let out='';for(const m of v.matchAll(/(\w+)\s*\(([^)]*)\)/g)){const a=m[2].trim().split(/[\s,]+/).map(Number),k=m[1];if(k==='translate')out+=`translate(${a[0]}px,${a[1]||0}px) `;else if(k==='rotate')out+=a.length>2?`translate(${a[1]}px,${a[2]}px) rotate(${a[0]}deg) translate(${-a[1]}px,${-a[2]}px) `:`rotate(${a[0]}deg) `;else if(k==='scale')out+=`scale(${a[0]},${a[1]??a[0]}) `;else if(k==='matrix')out+=`matrix(${a.join(',')}) `;else if(k==='skewX'||k==='skewY')out+=`${k}(${a[0]}deg) `;}return out.trim()||'none';};
function compute(el,list,parent,inline,m,part){
  let keep=list;const home=m.box||parent?.leans?boxOf(el,null):null;
  if(m.box)keep=list.filter(r=>r.box.every(b=>{const s=sizeOf(b.name?boxOf(el,b.name):home);return s&&b.test(s);}));
  const room=sizeOf(home),hints=part?null:hintsOf(el),key=inline?null:`${hints?hints.key:''}${m.id}${part||''}|${parent?(m.takes?'='+parent.own:heirOf(parent)):0}|${m.box?keep.map(r=>r.rank).join(','):''}|${room?room.w+'x'+room.h:''}`;
  if(key){const s=looks.get(key);if(s)return s;}
  const s=new Style(parent);s.rules=keep;
  // which declaration wins for each name; the strong ones come last
  const all=[];let custom=null;
  const take=(k,v)=>{if(k.startsWith('--')){(custom||={})[k]=v;}else all.push(k,v);};
  if(hints){for(const r of keep)if(!r.origin)for(const d of r.decl)take(d[0],d[1]);for(let i=0;i<hints.length;i+=2)take(hints[i],hints[i+1]);}
  for(const r of keep)if(r.plain&&(!hints||r.origin))for(const d of r.decl)if(!d[2])take(d[0],d[1]);
  if(inline)for(const [k,v] of inline)if(!v.endsWith(' !important'))take(k,v);
  if(m.strong)for(const r of keep)if(r.strong)for(const d of r.decl)if(d[2])take(d[0],d[1]);
  if(inline)for(const [k,v] of inline)if(v.endsWith(' !important'))take(k,v.slice(0,-11));
  reading=new Set();
  if(custom){s.sets=Object.keys(custom).filter(k=>custom[k]!=='inherit');const vars=Object.assign(Object.create(null),s.vars);for(const k in custom)if(custom[k]!=='inherit')vars[k]=custom[k];
    // names that lean on each other are filled in one after another
    for(const k in custom)if(vars[k]!=null&&VAR.test(vars[k])){const open=new Set(),go=n=>{const v=vars[n];if(v==null||!VAR.test(v))return;if(open.has(n)){vars[n]=null;return;}open.add(n);for(const x of v.matchAll(/var\(\s*(--[\w-]+)/g))if(vars[x[1]]!==undefined&&custom[x[1]]!==undefined)go(x[1]);if(custom[n]!==undefined&&vars[n]!=null){const inh=Object.create(null);Object.assign(inh,vars);if(v.includes(`var(${n})`))inh[n]=s.vars[n];vars[n]=fillVars(v,inh);}open.delete(n);};go(k);}
    s.vars=vars;}
  const long=new Map();
  for(let i=0;i<all.length;i+=2){let k=all[i],v=all[i+1];if(VAR.test(v)){v=fillVars(v,s.vars);if(v===null){for(const [n] of SHORT[ALIAS[k]??k]?longs(ALIAS[k]??k).map(x=>[x]):[[ALIAS[k]??k]])long.set(n,'unset');continue;}v=v.trim();}
    for(const [n,x] of expand(k,v)){if(long.has(n)){
        // a value nobody here can read never beats one that can be read
        if(x!==undefined&&!/^(inherit|initial|unset|revert)$/.test(x)&&n!=='font-size'&&n!=='color'&&TABLE[n]&&!RELATIVE.test(x)&&readValue(n,x,{em:16,rem:16,vw:1,vh:1,cqw:1,cqh:1,color:0,parentColor:0,parentWeight:400,env:world.env})===undefined)continue;long.delete(n);}long.set(n,x);}}
  if(reading.size)s.reads=reading;reading=null;
  const c={em:parent?.fontSize||16,rem:rem||16,vw:world.width/100,vh:world.height/100,get ch(){return zero(s);},env:world.env,color:s.color,parentColor:parent?.color??0xff000000,parentWeight:parent?.fontWeight??400,cqw:0,cqh:0};
  s.leans=!!parent?.leans;let asked=false;
  const box_=()=>{if(asked)return;asked=true;const b=boxOf(el,null);if(b){const q=n=>{for(let x=b;x;x=boxOf(x,null)){const r=sizeOf(x);if(r&&(n==='w'||x.look0.contain==='size'))return r[n]/100;}return (n==='w'?world.width:world.height)/100;};c.cqw=q('w');c.cqh=q('h');}else{c.cqw=c.vw;c.cqh=c.vh;}};
  let cqUsed=false;for(const v of long.values())if(v!==undefined&&v.includes('cq')&&/\dcq/.test(v)){cqUsed=true;box_();break;}
  const wide=(k,v,t)=>{const inh=v==='inherit'||(v==='unset'||v==='revert'||v==='revert-layer')&&t[1];if(v==='inherit'&&!t[1])s.takes=true;return inh?(parent?parent[t[0]]:t[2]):t[2];};
  const fs=long.get('font-size');
  if(fs!==undefined){let v;if(/^(inherit|unset|revert)$/.test(fs))v=c.em;else if(fs==='initial')v=16;else if(FONT_SIZES[fs])v=FONT_SIZES[fs];else if(fs==='smaller')v=c.em/1.2;else if(fs==='larger')v=c.em*1.2;else{const l=length(fs,c);if(l!==undefined)v=len(l,c.em);}if(v!==undefined&&v>=0)s.fontSize=v;}
  c.em=s.fontSize;if(!parent)c.rem=s.fontSize;
  const col=long.get('color');if(col!==undefined){if(/^(inherit|initial|unset|revert)$/.test(col))s.color=wide('color',col,TABLE.color);else{const v=colour(col,c.parentColor,c);if(v!==undefined)s.color=v;}}c.color=s.color;
  const lh=long.get('line-height');
  for(const k of ['font-family','font-weight','font-style'])if(long.has(k)){const v=long.get(k);long.delete(k);const m=[...long];long.clear();long.set(k,v);for(const [a,b] of m)long.set(a,b);}
  for(const [k,v] of long){
    if(k==='font-size'||k==='color')continue;const t=TABLE[k];if(!t||v===undefined)continue;
    if(v==='inherit'||v==='initial'||v==='unset'||v==='revert'||v==='revert-layer'){s[t[0]]=wide(k,v,t);continue;}
    const r=readValue(k,v,c);if(r!==undefined)s[t[0]]=r;
  }
  if(cqUsed)s.leans=true;
  settle(s,el,part);
  // the same words read again give the look that is there already
  if(inline&&!part){const old=el.look0;if(old&&old.rules&&old.hand===true&&old.up?.own===parent?.own&&sameLook(s,old)&&sameVars(s.vars,old.vars)&&s.leans===old.leans)return old;s.hand=true;}
  if(key&&!cqUsed&&(!s.takes||m.takes))looks.set(key,s);return s;
}
// The words of one step of a motion, read for an element that looks like s: field by field.
export function valuesOf(decl,s){
  const c={em:s.fontSize,rem:rem||16,vw:world.width/100,vh:world.height/100,get ch(){return zero(s);},env:world.env,color:s.color,parentColor:s.up?.color??0xff000000,parentWeight:400,cqw:world.width/100,cqh:world.height/100},out={};
  for(let [k,v] of decl){v=String(v).trim();if(k.startsWith('--')){continue;}if(VAR.test(v)){v=fillVars(v,s.vars);if(v===null)continue;v=v.trim();}
    for(const [n,x] of expand(k,v)){const t=TABLE[n];if(!t||x===undefined)continue;if(x==='inherit'){out[t[0]]=s.up?s.up[t[0]]:t[2];continue;}if(/^(initial|unset|revert)$/.test(x)){out[t[0]]=t[2];continue;}let r=n==='font-size'?length(x,c):n==='color'?colour(x,s.color,c):readValue(n,x,c);if(r==='currentcolor')r=s.color;if(r!==undefined)out[t[0]]=r;}}
  return out;
}
// The plain names a short one stands for.
export const fieldsOf=k=>{k=ALIAS[k]??k;if(k==='all')return null;return (SHORT[k]?longs(k):[k]).map(n=>TABLE[n]?.[0]).filter(Boolean);};
let rem=16;export const setRem=v=>{rem=v;};
function settle(s,el,part){
  const now=s.color;if(s.bts==='none'||s.bts==='hidden')s.bt=0;if(s.brs==='none'||s.brs==='hidden')s.br=0;if(s.bbs==='none'||s.bbs==='hidden')s.bb=0;if(s.bls==='none'||s.bls==='hidden')s.bl=0;if(s.outlineStyle==='none')s.outlineWidth=0;
  if(s.btc==='currentcolor')s.btc=now;if(s.brc==='currentcolor')s.brc=now;if(s.bbc==='currentcolor')s.bbc=now;if(s.blc==='currentcolor')s.blc=now;if(s.outlineColor==='currentcolor')s.outlineColor=now;if(s.underlineColor==='currentcolor')s.underlineColor=now;
  if(s.ox!==s.oy){const v=x=>x==='visible'||x==='clip';if(v(s.ox)&&!v(s.oy))s.ox=s.ox==='clip'?'hidden':'auto';else if(v(s.oy)&&!v(s.ox))s.oy=s.oy==='clip'?'hidden':'auto';}
  s.shown=s.display;
  if(s.position==='absolute'||s.position==='fixed'||s.float!=='none'||s.up&&/flex|grid|-webkit-box/.test(s.up.display)&&!part?.startsWith?.('back')){const d=s.display;s.display=d==='inline'||d==='inline-block'?'block':d==='inline-flex'?'flex':d==='inline-grid'?'grid':d;}
}
// Written-out value for getComputedStyle.
export function written(s,k,box){
  k=k.startsWith('--')?k:ALIAS[k]??k;if(k.startsWith('--'))return s.vars[k]??'';const t=TABLE[k];if(!t)return '';const v=s[t[0]];
  if(typeof v==='number'&&/color|^fill$|^stroke$/.test(k)){const a=(v>>>24)/255,r=`${v>>>16&255}, ${v>>>8&255}, ${v&255}`;return a===1?`rgb(${r})`:`rgba(${r}, ${+a.toFixed(3)})`;}
  if(box&&(k==='width'||k==='height'))return (k==='width'?box.w-(s.boxSizing==='border-box'?0:box.pl+box.pr+box.bl+box.br):box.h-(s.boxSizing==='border-box'?0:box.pt+box.pb+box.bt+box.bb))+'px';
  if(k==='line-height')return v==='normal'?v:(v.m!==undefined?v.m*s.fontSize:v)+'px';
  if(typeof v==='number')return /opacity|weight|order|z-index|grow|shrink|line-clamp/.test(k)?String(v):v+'px';
  if(v===null)return 'none';if(typeof v==='object'&&v.p!==undefined)return v.p*100+'%';return typeof v==='string'?v:'';
}
export {hasNow};
