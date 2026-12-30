// CSS selectors: read once, matched from the right.
// While the page is being styled, `seen` leaves notes on the elements about what their looks depend on.
export const watch={on:false};

const cache=new Map();
export function compile(text){let c=cache.get(text);if(!c)cache.set(text,c=read(text));return c;}

const NAME=/(?:\\.|[\w\u0080-\uffff-])+/y,ELEMENTS=new Set(['before','after','backdrop','placeholder','marker','first-line','first-letter','selection']);
function read(text){
  let i=0;const n=text.length;
  const space=()=>{while(i<n&&/\s/.test(text[i]))i++;},name=()=>{NAME.lastIndex=i;const m=NAME.exec(text);if(!m)throw new SyntaxError('selector: '+text);i=NAME.lastIndex;return m[0].replace(/\\(.)/g,'$1');};
  const inside=()=>{let d=1,s=++i,q='';for(;i<n;i++){const c=text[i];if(q){if(c===q)q='';}else if(c==='"'||c==="'")q=c;else if(c==='(')d++;else if(c===')'&&!--d)break;}return text.slice(s,i++);};
  function compound(){
    const c={tag:null,id:null,classes:null,tests:null,element:null,a:0,b:0,c:0};
    const test=f=>(c.tests||=[]).push(f);
    for(;i<n;){
      const ch=text[i];
      if(ch==='*'){i++;}
      else if(ch==='#'){i++;c.id=name();c.a++;}
      else if(ch==='.'){i++;(c.classes||=[]).push(name());c.b++;}
      else if(ch==='['){
        const e=text.indexOf(']',i);let end=e;const q=/^\[[^\]"']*(["'])/.exec(text.slice(i));if(q){const from=i+q[0].length,to=text.indexOf(q[1],from);end=text.indexOf(']',to);}
        const m=/^\s*([\w-]+)\s*(?:([~|^$*]?=)\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))\s*([is])?)?\s*$/.exec(text.slice(i+1,end));if(!m)throw new SyntaxError('selector: '+text);
        i=end+1;c.b++;const k=m[1].toLowerCase(),v=m[3]??m[4]??m[5],op=m[2];
        const f=!op?el=>el.attrs.has(k):el=>{const a=el.attrs.get(k);if(a===undefined)return false;const s=a===null?el.getAttribute(k):a;return op==='='?s===v:op==='^='?!!v&&s.startsWith(v):op==='$='?!!v&&s.endsWith(v):op==='*='?!!v&&s.includes(v):op==='~='?s.split(/\s+/).includes(v):s===v||s.startsWith(v+'-');};
        f.attr=k;f.own=true;test(f);
      }
      else if(ch===':'){
        i++;let double=false;if(text[i]===':'){i++;double=true;}
        const p=name().toLowerCase();let arg=null;if(text[i]==='(')arg=inside();
        if(double||ELEMENTS.has(p)&&arg===null){c.element=p;c.c++;continue;}
        test(pseudo(p,arg,c));
      }
      else if(/[\w\u0080-\uffff\\-]/.test(ch)){c.tag=name();c.c++;}
      else break;
    }
    return c;
  }
  const list=[];
  for(;;){
    space();const parts=[];let join=null;
    if(/[>+~]/.test(text[i])){join=text[i++];space();}
    let first=join;
    for(;;){
      const c=compound();parts.push(c);const was=i;space();const ch=text[i];
      if(i>=n||ch===',')break;
      if(/[>+~]/.test(ch)){c.join=ch;i++;space();}else if(i>was)c.join=' ';else throw new SyntaxError('selector: '+text);
    }
    // from the right: parts[0] is the element itself, join says how the next one stands to it
    const right=[];for(let k=parts.length-1;k>=0;k--)right.push({...parts[k],join:k?parts[k-1].join:first});
    const s={parts:right,lead:first,element:right[0].element,weight:0,text};
    s.weight=parts.reduce((w,c)=>w+c.a*1e6+c.b*1e3+c.c,0);list.push(s);
    if(i>=n)break;i++;
  }
  list.weight=Math.max(...list.map(s=>s.weight));return list;
}
const elementAt=(el,step)=>{for(let n=el;(n=step(n));)if(n.nodeType===1)return n;return null;};
const kids=p=>p?.kids||[];
function rank(el,same,last){let k=0;const p=el.parentNode;if(!p)return 1;const l=p.kids;if(last){for(let i=l.length-1;i>=0;i--){const n=l[i];if(n.nodeType!==1||same&&n.localName!==el.localName)continue;k++;if(n===el)return k;}}else for(let i=0;i<l.length;i++){const n=l[i];if(n.nodeType!==1||same&&n.localName!==el.localName)continue;k++;if(n===el)return k;}return k;}
const lone=el=>{if(watch.on&&el.parentNode)el.parentNode.byOrder=true;return true;};
function nth(arg){
  arg=arg.trim().toLowerCase();let a=0,b=0;if(arg==='odd'){a=2;b=1;}else if(arg==='even')a=2;else{const m=/^([+-]?\d*)n\s*(?:([+-])\s*(\d+))?$/.exec(arg);if(m){a=m[1]===''||m[1]==='+'?1:m[1]==='-'?-1:+m[1];b=m[3]?+(m[2]+m[3]):0;}else b=+arg;}
  return k=>a?(k-b)/a>=0&&(k-b)%a===0:k===b;
}
function pseudo(p,arg,c){
  const weigh=l=>{const w=l.weight;c.a+=Math.floor(w/1e6);c.b+=Math.floor(w/1e3)%1e3;c.c+=w%1e3;};
  const flag=(bit,k)=>{const f=el=>(el.state&bit)!==0;f.state=k;return f;};
  let f;
  switch(p){
    case 'is':case 'where':case '-webkit-any':case 'matches':{const l=compile(arg);if(p!=='where')weigh(l);f=(el,s)=>matches(el,l,s);f.list=l;f.positive=true;return f;}
    case 'not':{const l=compile(arg);weigh(l);f=(el,s)=>!matches(el,l,s);f.list=l;return f;}
    case 'has':{const l=compile(arg);weigh(l);f=el=>has(el,l);f.list=l;f.has=true;return f;}
  }
  c.b++;
  switch(p){
    case 'hover':return flag(1,p);case 'active':return flag(2,p);case 'focus':return flag(4,p);case 'focus-visible':return flag(8,p);
    case 'modal':return flag(32,p);case 'popover-open':return flag(128,p);
    case 'checked':f=el=>el.checked===true||el.selected===true;f.state=p;return f;
    case 'indeterminate':f=el=>el.localName==='progress'&&!el.attrs.has('value');f.attr='value';return f;
    case 'focus-within':f=el=>{for(let n=el.ownerDocument.focused;n;n=n.parentNode)if(n===el)return true;return false;};f.state='focus';f.within=true;return f;
    case 'disabled':f=el=>el.attrs.has('disabled');f.attr='disabled';return f;
    case 'enabled':f=el=>/^(button|input|select|textarea|option|fieldset)$/.test(el.localName)&&!el.attrs.has('disabled');f.attr='disabled';return f;
    case 'required':f=el=>el.attrs.has('required');f.attr='required';return f;
    case 'placeholder-shown':f=el=>el.attrs.has('placeholder')&&!el.value;f.state='value';return f;
    case 'invalid':case 'user-invalid':f=()=>false;return f;case 'valid':f=()=>true;return f;
    case 'link':case 'any-link':f=el=>el.localName==='a'&&el.attrs.has('href');return f;case 'visited':case 'target':case 'fullscreen':case 'autofill':case '-webkit-autofill':case '-webkit-full-screen':case 'picture-in-picture':return ()=>false;
    case 'open':f=el=>el.attrs.has('open');f.attr='open';return f;
    case 'root':return el=>el===el.ownerDocument.documentElement;
    case 'scope':return (el,s)=>el===s;
    case 'defined':case 'host':return ()=>true;
    case 'empty':f=el=>{if(watch.on)el.byEmpty=true;return !kids(el).some(k=>k.nodeType===1||k.nodeType===3&&k.text);};return f;
    case 'first-child':return el=>lone(el)&&!el.previousElementSibling;case 'last-child':return el=>lone(el)&&!el.nextElementSibling;
    case 'only-child':return el=>lone(el)&&!el.previousElementSibling&&!el.nextElementSibling;
    case 'first-of-type':return el=>lone(el)&&rank(el,true)===1;case 'last-of-type':return el=>lone(el)&&rank(el,true,true)===1;case 'only-of-type':return el=>lone(el)&&rank(el,true)===1&&rank(el,true,true)===1;
    case 'nth-child':{const [,num,of]=/^(.*?)(?:\sof\s(.*))?$/.exec(arg),g=nth(num),l=of&&compile(of);if(!l)return el=>lone(el)&&g(rank(el));return el=>{lone(el);if(!matches(el,l,el))return false;let k=0;for(const n of el.parentNode.kids){if(n.nodeType===1&&matches(n,l,n))k++;if(n===el)break;}return g(k);};}
    case 'nth-last-child':{const g=nth(arg);return el=>lone(el)&&g(rank(el,false,true));}
    case 'nth-of-type':{const g=nth(arg);return el=>lone(el)&&g(rank(el,true));}
    case 'nth-last-of-type':{const g=nth(arg);return el=>lone(el)&&g(rank(el,true,true));}
    case 'lang':return el=>true;
  }
  // Something no browser here knows: never matches, like a bad selector.
  f=()=>false;f.unknown=p;return f;
}
function fits(el,c,scope){
  if(c.id!==null&&el.attrs.get('id')!==c.id)return false;
  if(c.tag!==null&&el.localName!==c.tag&&(el.space!==''||el.localName!==c.tag.toLowerCase()))return false;
  if(c.classes!==null){const own=el.names?.list;if(!own)return false;for(let i=0;i<c.classes.length;i++)if(!own.includes(c.classes[i]))return false;}
  if(c.tests!==null)for(let i=0;i<c.tests.length;i++)if(!c.tests[i](el,scope))return false;
  return true;
}
const up=el=>{const p=el.parentNode;return p&&p.nodeType===1?p:null;};
// `stop` keeps :has() inside its own element.
function chain(el,parts,i,scope,stop){
  for(;i<parts.length;i++){
    const join=parts[i-1].join,c=parts[i];
    if(join==='>'){el=up(el);if(!el||!fits(el,c,scope))return false;}
    else if(join==='+'){if(watch.on&&el.parentNode)el.parentNode.byOrder=true;el=el.previousElementSibling;if(!el||!fits(el,c,scope))return false;}
    else if(join==='~'){if(watch.on&&el.parentNode)el.parentNode.byOrder=true;for(let n=el.previousElementSibling;n;n=n.previousElementSibling)if(fits(n,c,scope)&&chain(n,parts,i+1,scope,stop))return true;return false;}
    else{for(let n=up(el);n&&n!==stop;n=up(n))if(fits(n,c,scope)&&chain(n,parts,i+1,scope,stop))return true;return false;}
  }
  return stop===undefined||leads(el,parts,stop);
}
// The first part of a relative selector must stand to the anchor as its own combinator says.
function leads(el,parts,anchor){
  const lead=parts[parts.length-1].join;
  if(lead==='>')return el.parentNode===anchor;if(lead==='+')return el.previousElementSibling===anchor;
  if(lead==='~'){for(let n=el.previousElementSibling;n;n=n.previousElementSibling)if(n===anchor)return true;return false;}
  return true;
}
export function matchOne(el,s,scope){return s.element===null&&fits(el,s.parts[0],scope)&&(s.parts.length===1||chain(el,s.parts,1,scope));}
export function matchPart(el,s){return fits(el,s.parts[0],el)&&(s.parts.length===1||chain(el,s.parts,1,el));}
export function matches(el,list,scope){for(let i=0;i<list.length;i++)if(matchOne(el,list[i],scope))return true;return false;}

export function hasNow(el,list){
  const look=(n,s)=>{for(const k of n.kids||[])if(k.nodeType===1){if(fits(k,s.parts[0],el)&&chain(k,s.parts,1,el,el))return true;if((s.lead!=='>'||s.parts.length>1)&&look(k,s))return true;}return false;};
  for(const s of list){
    if(s.lead==='+'||s.lead==='~'){for(let n=el.nextElementSibling;n;n=n.nextElementSibling){if(fits(n,s.parts[0],el)&&chain(n,s.parts,1,el,el))return true;if(s.parts.length>1&&look(n,s))return true;if(s.lead==='+')break;}}
    else if(look(el,s))return true;
  }
  return false;
}
function has(el,list){
  if(!watch.on)return hasNow(el,list);
  const known=el.hasSeen||=new Map();let v=known.get(list);if(v===undefined){const on=watch.on;watch.on=false;v=hasNow(el,list);watch.on=on;known.set(list,v);if(list.some(s=>s.lead==='+'||s.lead==='~')&&el.parentNode)el.parentNode.hasBeside=true;}
  return v;
}

// What a selector looks at, and where: the element itself, something above or beside it, or inside :has().
export function features(s,note,where='self'){
  s.parts.forEach((c,i)=>{
    const at=where!=='self'?where:i?(/[+~]/.test(s.parts[i-1].join)?'beside':'above'):'self';
    if(c.id)note('#'+c.id,at);if(c.classes)for(const k of c.classes)note('.'+k,at);
    if(c.tests)for(const t of c.tests){if(t.attr)note('['+t.attr,at);if(t.state)note(':'+t.state,at);if(t.within)note(':'+t.state,'has');if(t.list)for(const l of t.list)features(l,note,t.has?'has':l.parts.length>1?(at==='self'?'above':at):at);}
  });
}
