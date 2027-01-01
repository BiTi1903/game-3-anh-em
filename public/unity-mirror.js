// Parts of the page that the Unity app puts up again by itself (unity/page/mirror.js, unity/Assets/Ui/Mirror.cs). The rules,
// the words and the place of each part stay with the page, whose own parts are there but unseen: a press on a part of
// Unity presses them.
import {ageOf,partOf,rows,screen,snap} from './unity-ui.js';

const FIELD='\x1f',ROW='\x1e',PART='\x1d';
/** `parts` are [selector, where it comes from, kind], the lowest first. `before` is asked before each telling and may say no. */
export function mirrorOf(name,box,parts,{before=()=>true,press=()=>false}={}){
 const told=new Map(),drawn=new Map(),canvases=new Map(),dirty=new Set();let due=false,alive=true,all=true;
 const find=q=>q?box.querySelector(q):box;
 const show=screen(name,{press(what){
  const [kind,key,x,y]=what.split(':');if(press(kind))return;
  const el=partOf(/^(scroll|value)$/.test(kind)?key:kind);if(!el?.isConnected)return;
  if(kind==='scroll'){el.scrollLeft=+x;el.scrollTop=+y}
  else if(kind==='value'){el.value=String(+el.min+(+el.max-+el.min)*x);el.dispatchEvent(new Event('input',{bubbles:true}));if(y==='1')el.dispatchEvent(new Event('change',{bubbles:true}))}
  else if(/^(INPUT|TEXTAREA)$/.test(el.nodeName)&&el.type!=='checkbox')el.focus();else el.click()
 }});
 function pictures(list){for(const [c,k] of list){const key=name+'/'+k,age=ageOf(c);if(drawn.get(key)!==age){drawn.set(key,age);snap(key,c)}}}
 function tell(){
  due=false;if(!alive||!before())return;
  const out=[],flat=kind=>kind!=='g'&&kind!=='v'&&kind!=='w';
  parts.forEach(([q,from,kind],z)=>{
   const el=find(q),known=told.get(q),gone=()=>{canvases.delete(q);if(known){told.delete(q);out.push(q+FIELD)}};
   if(!el){gone();return}
   if(known&&!all&&!dirty.has(el)){ // only its place can be another
    const at=rows(el,true,true)?.at.join(FIELD);if(!at){gone();return}
    if(at!==known.at){known.at=at;out.push([q,z,from,kind,known.look,at].join(FIELD))}return
   }
   const now=rows(el,flat(kind));if(!now){gone();return}
   canvases.set(q,now.canvases);
   const at=now.at.join(FIELD),look=(now.coat||kind==='w'?1:0)+FIELD+now.round;
   if(known&&known.rows===now.rows&&known.at===at&&known.look===look)return;
   const same=known?.rows===now.rows;told.set(q,{rows:now.rows,at,look});
   out.push([q,z,from,kind,look,at].join(FIELD)+(same?'':ROW+now.rows))
  });
  all=false;dirty.clear();
  if(out.length)show.tell(out.join(PART));
  for(const l of canvases.values())pictures(l)
 }
 function soon(){if(alive&&!due){due=true;requestAnimationFrame(tell)}}
 // Drawings in a card come after the card.
 const look=setInterval(()=>{for(const l of canvases.values())if(l.length)pictures(l)},300);
 const mark=t=>{
  if(t.id==='unitySheet')return false;
  if(t===box||parts.length===1){all=true;return true}
  let n=t;while(n&&n.parentNode!==box)n=n.parentNode;if(!n||n.id==='unitySheet'||n.matches?.('.nsView,.nsAir'))return false;
  for(const [q] of parts){const el=find(q);if(el&&(el===n||n.contains(el)))dirty.add(el)}return true
 };
 const watch=new MutationObserver(list=>{let any=false;for(const m of list)if(mark(m.target.nodeType===1?m.target:m.target.parentNode||box))any=true;if(any)soon()});
 watch.observe(box,{subtree:true,childList:true,characterData:true,attributes:true});
 const again=e=>{if(mark(e.target))soon()},turned=()=>{all=true;soon()},heard=['input','focusin','focusout','change'];
 for(const k of heard)box.addEventListener(k,again);addEventListener('resize',turned);soon();
 return {soon,whole:turned,stop(){alive=false;clearInterval(look);watch.disconnect();for(const k of heard)box.removeEventListener(k,again);removeEventListener('resize',turned);show.hide()}}
}
