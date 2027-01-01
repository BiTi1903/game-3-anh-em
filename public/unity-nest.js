// The home in the Unity app. Its rules, its words and where each part stands stay with the page; Unity puts every button,
// shelf and window up itself from what the page says about them (unity/page/mirror.js, unity/Assets/Ui/Mirror.cs).
// The page's own parts are there but unseen, and a press on a part of Unity presses them.
import {ageOf,cover,holdSheet,laySheet,native,partOf,rows,screen,snap} from './unity-ui.js';

const FIELD='\x1f',ROW='\x1e',PART='\x1d';
// From the lowest to the highest, with the side each comes from.
const parts=[['.nsSide','left','h'],['.nsBack','right','h'],['.nsTalk','right','h'],['.nsEyes','pop','h'],['.nsCall','top','h'],['.nsParty','right','h'],['.nsSaved','pop','h'],['.nsHead','top','h'],['.nsHint','low','n'],['.nsVisitor','left','h'],['.nsOffer','right','h'],['.nsDock','low','d'],['.nsDrawer','low','g'],['.nsShoot','low','h'],['.nsSheet','low','v']];
export function nativeNest(box){
 if(!native||!globalThis.anh3Ui.rows)return {stop(){}};
 box.classList.add('nativeNest');document.documentElement.classList.add('inNest');
 const told=new Map(),drawn=new Map();let due=false,alive=true,all=true;const dirty=new Set();
 const show=screen('nest',{press(what){
  const [kind,name,x,y]=what.split(':');
  if(kind==='veil'){box.querySelector('.nsVeil')?.click();return}
  const el=partOf(kind==='scroll'?name:kind);if(!el?.isConnected)return;
  if(kind==='scroll'){el.scrollLeft=+x;el.scrollTop=+y;return}
  if(/^(INPUT|TEXTAREA)$/.test(el.nodeName))el.focus();else el.click()
 }});
 function pictures(list){
  for(const c of list){const key='nest/'+c[1],age=ageOf(c[0]);if(drawn.get(key)!==age){drawn.set(key,age);snap(key,c[0])}}
 }
 let canvases=new Map();
 function tell(){
  due=false;if(!alive)return;
  const view=box.querySelector('.nsView');if(!view)return;
  if(document.querySelector('#unitySheet')?.previousSibling!==view){laySheet(box);view.after(document.querySelector('#unitySheet'));all=true}
  const guide=box.querySelector('.nsGuide'),top=document.querySelector('dialog[open]');
  cover(!!top||!!guide&&!guide.hidden&&guide.getBoundingClientRect().width>0);
  const out=[];
  parts.forEach(([q,from,kind],z)=>{
   const el=box.querySelector(q),known=told.get(q),now=el&&(all||dirty.has(el)||!known)?rows(el,kind!=='g'&&kind!=='v'):undefined;
   if(now===undefined&&el){ // only its place can be another
    const [x,y,w,h]=rows(el,true,true)?.at||[];if(x===undefined){if(known){told.delete(q);out.push(q+FIELD)}return}
    const at=[x,y,w,h].join(FIELD);if(at!==known.at){known.at=at;out.push([q,z,from,kind,known.look,at].join(FIELD))}return
   }
   if(!now){canvases.delete(q);if(known){told.delete(q);out.push(q+FIELD)}return}
   canvases.set(q,now.canvases);
   const at=now.at.join(FIELD),look=(now.coat?1:0)+FIELD+now.round;
   if(known&&known.rows===now.rows&&known.at===at&&known.look===look)return;
   const same=known?.rows===now.rows;told.set(q,{rows:now.rows,at,look});
   out.push([q,z,from,kind,look,at].join(FIELD)+(same?'':ROW+now.rows))
  });
  all=false;dirty.clear();
  if(out.length)show.tell(out.join(PART));
  for(const l of canvases.values())pictures(l)
 }
 function soon(){if(!due){due=true;requestAnimationFrame(tell)}}
 // Drawings in a card come after the card.
 const look=setInterval(()=>{for(const l of canvases.values())if(l.length){pictures(l)}},300);
 const mark=t=>{
  if(t===box){all=true;return true}
  let n=t;while(n&&n.parentNode!==box)n=n.parentNode;if(!n||n.id==='unitySheet'||n.classList?.contains('nsView')||n.classList?.contains('nsAir'))return false;
  dirty.add(n.classList?.contains('nsVeil')?n.querySelector('.nsSheet'):n);return true
 };
 const watch=new MutationObserver(list=>{let any=false;for(const m of list)if(mark(m.target.nodeType===1?m.target:m.target.parentNode))any=true;if(any)soon()});
 watch.observe(box,{subtree:true,childList:true,characterData:true,attributes:true});
 const doors=new MutationObserver(soon);doors.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 const again=e=>{if(mark(e.target))soon()},turned=()=>{all=true;soon()};
 for(const k of ['input','focusin','focusout'])box.addEventListener(k,again);addEventListener('resize',turned);
 holdSheet('nest',true);soon();
 return {stop(){
  alive=false;clearInterval(look);watch.disconnect();doors.disconnect();removeEventListener('resize',turned);
  document.documentElement.classList.remove('inNest');show.hide();cover(false);holdSheet('nest',false)
 }}
}
