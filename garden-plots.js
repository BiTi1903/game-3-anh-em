import {crops} from './farm.js?v=b787d2811cca';
import {brief} from './farm-controls.js?v=b787d2811cca';
import {sprout,produce} from './planters.js?v=b787d2811cca';

export const cropPicture=i=>'<img class="produce" src="'+produce(i)+'" alt="">';
// Only the pot that was touched last spells out its clock. The bar under each
// label still shows how far the others are.
export function paintPlots(f,container,now,held=-1){
  for(const el of container.querySelectorAll('.cloudRow:not(.outOfView) [data-farm=plot]')){
   const i=+el.dataset.index,p=f.plots[i],ms=p?p.ready-now:0;
   const phase=!p?'empty':ms<=0?'ripe':'growing';
   const age=p?1-ms/Math.max(1,p.start!=null?p.ready-p.start:crops[p.crop].seconds*1000):0;
   const growth=ms<=0?'':age<.25?'shoot':age<.52?'leaves':age<.75?'bloom':'fruit';
   const imageKey=p?String(p.crop)+(p.rare?'*':''):'';
   const watered=!!p?.watered&&ms>0;
   const changed=el.classList.contains('watered')!==watered;
   if(changed)el.classList.toggle('watered',watered);
   if(el.dataset.phase!==phase||el.dataset.growth!==growth||el.dataset.crop!==imageKey){
    el.dataset.crop=imageKey;
    el.dataset.phase=phase;el.dataset.growth=growth;
    el.classList.toggle('mutant',!!p?.rare);
    el.querySelector('b').innerHTML=!p?'＋':!growth||growth==='fruit'?cropPicture(p.crop):sprout(p.crop,growth);
   }else if(!changed&&ms<=0)continue;
   if(changed||el.dataset.caption!==phase+imageKey){
    el.dataset.caption=phase+imageKey;
    el.setAttribute('aria-label','Chậu '+(i+1)+(p?' · '+crops[p.crop].name:'')+' · '+(phase==='ripe'?'Thu hoạch':!p?'Gieo hạt':watered?'Đã tưới':'Đang lớn · Tưới'))
   }
   // The style sheet draws a drop before the label of a pot that can be watered.
   const label=!p?'Gieo':ms<=0?(p.rare?'✦ Hái':'Hái'):p.watered?'✓ '+(i===held?brief(ms):'Đã tưới'):i===held?brief(ms):'Tưới';
   if(ms>0){
    const fill=Math.max(0,Math.floor(age*100))+'%';
    if(el.style.getPropertyValue('--grown')!==fill)el.style.setProperty('--grown',fill)
   }
   if(el.lastChild.textContent!==label)el.lastChild.textContent=label
  }
 }
