// The tree of boxes the layout works on: one for each element that shows, one for each run of words.
import {styleOf,partOf,Style,boxOf} from './style.js';
import {cased} from './text.js';

const REPLACED=new Set(['img','svg','canvas','input','textarea','select','progress','video','iframe','object']);
export class Box{
  constructor(el,s,kind){
    this.el=el;this.s=s;this.kind=kind;this.parent=null;this.base=null;this.kids=null;this.text='';
    this.x=0;this.y=0;this.w=0;this.h=0;this.bt=0;this.br=0;this.bb=0;this.bl=0;this.pt=0;this.pr=0;this.pb=0;this.pl=0;this.mt=0;this.mr=0;this.mb=0;this.ml=0;this.auto=0;
    this.dirty=true;this.dW=-2;this.dH=-2;this.dP=-2;this.memo=null;this.wide=null;this.widePh=-2;this.line=-1;this.lastLine=-1;
    this.tp=0;this.tn=0;this.bp=0;this.bn=0;this.thru=false;this.lines=null;this.items=null;this.frags=null;this.held=null;this.sx=0;this.sy=0;this.sw=0;this.sh=0;this.part=null;this.inlines=false;this.replaced=false;this.ax=0;this.ay=0;this.place=null;this.short=false;this.areaOf=null;this.ground=null;
  }
  get inner(){return this.w-this.bl-this.br-this.pl-this.pr;}
}
// Elements that came into sight or went out of it since the last look: motions start and end with them.
export const born=[],lost=[];
export const outOfFlow=s=>s.position==='absolute'||s.position==='fixed';
const kindOf=(el,s)=>{
  if(el&&!el.pseudo&&REPLACED.has(el.localName))return 'atom';const d=s.display;
  return d==='inline'?'inline':d==='flex'||d==='inline-flex'?'flex':d==='grid'||d==='inline-grid'?'grid':d==='table'||d==='inline-table'?'grid':'block';
};
export const inlineLevel=b=>b.kind==='text'||b.kind==='break'||b.kind==='inline'||/^inline/.test(b.s.display);
export const makesRoom=s=>s.position!=='static'||s.transform||s.translate||s.rotate||s.scale||s.filter||s.backdrop||s.contain!=='normal'||/transform|filter/.test(s.willChange);
const makesFixedRoom=s=>s.transform||s.translate||s.rotate||s.scale||s.filter||s.backdrop||s.contain!=='normal'||/transform|filter/.test(s.willChange);

// The words and marks before and after an element.
class Part{constructor(el,which){this.pseudo=which;this.host=el;this.parentNode=el;this.nodeType=1;this.localName='::'+which;this.box=null;this.look=null;this.look0=null;}}
const counters=new Map();
const wordsOf=(v,el)=>{
  let out='',any=false;
  for(const m of v.matchAll(/"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|attr\(\s*([\w-]+)\s*\)|counter\(\s*([\w-]+)[^)]*\)/g)){any=true;if(m[3])out+=el.getAttribute(m[3])??'';else if(m[4])out+=counters.get(m[4])??0;else out+=(m[1]??m[2]).replace(/\\([\da-f]{1,6})\s?/gi,(x,h)=>String.fromCodePoint(parseInt(h,16))).replace(/\\(.)/g,'$1');}
  return any?out:null;
};
export function dressParts(el){
  for(const which of ['before','after']){
    const s=el.matched?.[which]?partOf(el,which,el.look0):null,p=el[which+'Part'];let words;
    if(!s||s.display==='none'||s.content==='normal'||s.content==='none'||(words=wordsOf(s.content,el))===null){if(p){el[which+'Part']=null;el.regrow=true;if(p.box)lost.push(p);p.box=null;p.gone=true;}continue;}
    if(!p){const n=el[which+'Part']=new Part(el,which);n.look=n.look0=s;n.words=words;el.regrow=true;continue;}
    if(p.look0!==s){const old=p.look0;p.look0=s;p.changedFrom=old;if(old.display!==s.display||old.position!==s.position||old.content!==s.content)el.regrow=true;p.look=s;}
    // words out of an attribute: only other words need another box
    if(p.words!==words||/counter\(/.test(s.content)){p.words=words;el.regrow=true;}
  }
}
// the look of a box nobody named: letters like around it, nothing else
export const quiet=s=>{let a=s.quiet;if(!a){a=s.quiet=new Style(s);a.display=a.shown='block';a.bt=a.br=a.bb=a.bl=a.outlineWidth=0;}return a;};

// Nothing under a hidden element has a place.
function forgetBoxes(el){if(el.box)lost.push(el);el.box=null;el.regrow=true;for(const p of [el.beforePart,el.afterPart])if(p&&p.box){lost.push(p);p.box=null;}if(el.kids)for(const k of el.kids)if(k.box||k.nodeType===1&&k.look?.display==='contents')forgetBoxes(k);}

// Makes or refreshes the box of an element; its children are looked at again only when something under it changed.
export function grow(el,holder){
  const s=el.look;let b=el.box;
  if(!s||s.display==='none'){if(b)forgetBoxes(el);return null;}
  const kind=kindOf(el,s);
  if(!b||b.kind!==kind){if(!b)born.push(el);b=el.box=new Box(el,s,kind);b.replaced=kind==='atom';el.regrow=true;}
  b.s=s;
  if(el.regrow){el.regrow=false;fillKids(el,b);}
  return b;
}
function fillKids(el,b){
  if(s_=b.s,b.kind==='atom'){b.kids=null;return;}
  const s=b.s,list=[];if(s.countReset)for(const w of [s.countReset.split(/\s+/)])counters.set(w[0],+(w[1]||0));
  collect(el,s,list);
  const packs=b.kind==='flex'||b.kind==='grid'||s.display==='-webkit-box'&&false;
  // spaces between boxes say nothing
  const keepsSpace=/^pre/.test(s.whiteSpace);
  let kids=list;
  if(packs){kids=[];let run=null;for(const k of list){if(k.kind==='text'||k.kind==='break'){if(!run&&k.kind==='text'&&!k.text.trim()&&!keepsSpace)continue;if(!run){run=new Box(null,quiet(s),'block');run.kids=[];run.inlines=true;kids.push(run);}k.parent=run;run.kids.push(k);}else{run=null;kids.push(k);}}}
  else if(b.kind==='block'||b.kind==='inline'){
    const block=list.some(k=>!inlineLevel(k)&&!outOfFlow(k.s)&&k.s.float==='none');
    if(block&&b.kind==='block'){
      kids=[];let run=null;
      for(const k of list){
        if(inlineLevel(k)||outOfFlow(k.s)&&run){if(!run&&k.kind==='text'&&!k.text.trim()&&!keepsSpace)continue;if(!run){run=new Box(null,quiet(s),'block');run.kids=[];run.inlines=true;kids.push(run);}k.parent=run;run.kids.push(k);}
        else{run=null;kids.push(k);}
      }
      kids=kids.filter(k=>!(k.el===null&&k.inlines&&k.kids.every(x=>x.kind==='text'&&!x.text.trim())&&!keepsSpace));
      b.inlines=false;
    }else b.inlines=list.some(k=>inlineLevel(k)&&!(k.kind==='text'&&!k.text.trim()&&!keepsSpace));
    if(!b.inlines&&!block)kids=list.filter(k=>k.kind!=='text');
  }
  for(const k of kids)if(k.parent!==b||k.el===null){k.parent=b;}
  b.kids=kids;b.items=null;
}
let s_;
function collect(el,s,out){
  const add=p=>{const n=el[p+'Part'];if(!n)return;if(n.look.countUp){const w=n.look.countUp.split(/\s+/);counters.set(w[0],(counters.get(w[0])||0)+ +(w[1]||1));}n.regrow=false;const k=n.look;let b=n.box;const kind=kindOf(n,k);if(!b||b.kind!==kind){if(!b)born.push(n);b=n.box=new Box(n,k,kind);}b.s=k;const t=wordsOf(k.content,el);b.kids=t?[wordsBox(t,k,b)]:[];b.inlines=!!t;if(t&&(kind==='flex'||kind==='grid')){const run=new Box(null,quiet(k),'block');run.kids=b.kids;run.inlines=true;run.kids[0].parent=run;run.parent=b;b.kids=[run];b.inlines=false;}b.items=null;out.push(b);};
  add('before');
  if(el.kids)for(const k of el.kids){
    if(k.nodeType===3){if(!k.text)continue;let b=k.box;if(!b)b=k.box=new Box(k,s,'text');b.s=s;b.text=s.textTransform==='none'?k.text:cased(k.text,s.textTransform);out.push(b);continue;}
    if(k.nodeType!==1)continue;const ks=k.look;if(!ks)continue;
    if(ks.countReset){const w=ks.countReset.split(/\s+/);counters.set(w[0],+(w[1]||0));}if(ks.countUp){const w=ks.countUp.split(/\s+/);counters.set(w[0],(counters.get(w[0])||0)+ +(w[1]||1));}
    if(ks.display==='contents'){k.box=null;k.regrow=false;collect(k,ks,out);continue;}
    if(k.localName==='br'){const b=k.box||=new Box(k,ks,'break');b.s=ks;out.push(b);continue;}
    const b=grow(k);if(b)out.push(b);
  }
  add('after');
}
const wordsBox=(t,s,parent)=>{const b=new Box(null,s,'text');b.text=cased(t,s.textTransform);b.parent=parent;return b;};
export const isPart=el=>el instanceof Part;

// Which box a free-standing box measures itself against.
export function holders(root,loose){
  const walk=(b,rel,fix)=>{
    b.held=null;const s=b.s;
    if(b.el!==null||b.kind!=='block'){if(b!==root&&b.kind!=='text'&&makesRoom(s))rel=b;if(b!==root&&b.kind!=='text'&&makesFixedRoom(s))fix=b;}
    if(!b.kids)return;
    for(const k of b.kids){
      if(k.kind!=='text'&&k.kind!=='break'&&outOfFlow(k.s)){const h=k.el?.state&160?root:k.s.position==='fixed'?fix:rel;k.base=h;if(k.dirty)loose.add(k);}else k.base=b;
      walk(k,rel,fix);
    }
    for(const k of b.kids)if(k.kind!=='text'&&k.kind!=='break'&&outOfFlow(k.s))(k.base.held||=[]).push(k);
  };
  walk(root,root,root);
}
