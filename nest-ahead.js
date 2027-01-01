// What the player is likely to ask for next, made ready in quiet moments: the roofs whose
// cards are in view or next to it, and the picture of all groups of furniture.
import {pickSheet} from './nest-view.js?v=479ec333a6a6';

let sheet=null,timer=0,told=false;const heard=new WeakSet();
// The cards in view first, then the rows just above and below, which one short pull brings in.
export function nearby(list,most=9){
 const r=list.getBoundingClientRect(),middle=(r.left+r.right)/2;
 return [...list.querySelectorAll('[data-skin^="r"]')].map(el=>{
  const c=el.getBoundingClientRect(),x=(c.left+c.right)/2,y=(c.top+c.bottom)/2;
  return {style:Number(el.dataset.skin.slice(1)),row:Math.round(Math.max(0,r.top-y,y-r.bottom)),side:Math.abs(x-middle)+Math.max(0,r.left-x,x-r.right)}
 }).sort((a,b)=>a.row-b.row||a.side-b.side).slice(0,most).map(c=>c.style)
}
// The drawer calls this every time it has been filled.
export function makeAhead(el,scene,kind){
 if(kind.startsWith('deco:')&&!sheet){sheet=new Image();sheet.src=pickSheet}
 const list=kind==='build:roof'&&el.querySelector('.nsList');
 if(!list){clearTimeout(timer);if(told){told=false;scene.likelyRoofs(null)}return}
 told=true;const later=ms=>{clearTimeout(timer);timer=setTimeout(()=>{if(list.isConnected)scene.likelyRoofs(nearby(list))},ms)};
 // Its button and its panel are painted before anybody measures them.
 if(!heard.has(list)){heard.add(list);list.addEventListener('scroll',()=>later(160),{passive:true})}
 later(60)
}
