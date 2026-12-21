import {aura} from './farm-art.js?v=fd46566f0ade';

// Keep the rail and its painted canvases in place when only one pet
// changes. The active button can retain focus and horizontal scroll.
export function updateCare(work,draft){
 const panel=work.querySelector('.carePanel');
 const next=draft.querySelector('.zoneWork');
 const strip=work.querySelector('.residents'),incoming=next.querySelector('.residents');
 const same=strip.childElementCount===incoming.childElementCount&&[...strip.children].every((b,i)=>b.dataset.index===incoming.children[i].dataset.index);
 if(!same){work.replaceWith(next);return}
 for(let i=0;i<strip.children.length;i++){
  const old=strip.children[i],fresh=incoming.children[i];
  const changed=old.firstElementChild.dataset.portrait!==fresh.firstElementChild.dataset.portrait;
  // Keep the actual button as the scroll-snap and focus anchor.
  if(changed||old.classList.contains('wild')!==fresh.classList.contains('wild'))old.replaceChildren(...fresh.childNodes);
  for(const attr of ['class','aria-label','title','aria-pressed'])if(old.getAttribute(attr)!==fresh.getAttribute(attr))old.setAttribute(attr,fresh.getAttribute(attr))
 }
 const top=panel.scrollTop;
 panel.replaceChildren(...next.querySelector('.carePanel').childNodes);
 panel.scrollTop=top;
 const care=work.querySelector('[data-farm=care]'),label=next.querySelector('[data-farm=care]').textContent;
 if(care.textContent!==label)care.textContent=label
}

export function flagResident(page,id,on,grade){
 for(const el of page.querySelectorAll('[data-farm=resident][data-index="'+id+'"]')){
  el.classList.toggle('chosen',on);
  el.setAttribute('aria-pressed',String(on));
  if(el.classList.contains('wanderer')){
   el.querySelectorAll('.gleam').forEach(i=>i.remove());
   if(on)el.insertAdjacentHTML('afterbegin',aura(id,grade))
  }
 }
}

export function alignResidents(strip,oldStrip,oldChosen){
 const chosen=strip.querySelector('.chosen');
 if(strip!==oldStrip){
  const rail=strip.parentNode;
  strip.onscroll=()=>{
   const max=strip.scrollWidth-strip.clientWidth;
   rail.classList.toggle('earlier',strip.scrollLeft>2);
   rail.classList.toggle('later',strip.scrollLeft<max-2)
  };
  strip.onscroll();
  if(chosen)chosen.scrollIntoView({block:'nearest',inline:'center'})
 }else if(chosen&&chosen!==oldChosen)chosen.scrollIntoView({block:'nearest',inline:'nearest'})
}
