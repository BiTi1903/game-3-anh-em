import {aura} from './farm-art.js?v=2d5f5f10b163';

// Keep the rail and its painted canvases in place when only one pet
// changes. The active button can retain focus and vertical scroll.
export function updateCare(work,draft){
 const panel=work.querySelector('.carePanel');
 const next=draft.querySelector('.zoneWork');
 const strip=work.querySelector('.residents'),incoming=next.querySelector('.residents');
 const same=strip.childElementCount===incoming.childElementCount&&[...strip.children].every((b,i)=>b.dataset.index===incoming.children[i].dataset.index);
 if(!same){work.replaceWith(next);return}
 for(let i=0;i<strip.children.length;i++){
  const old=strip.children[i],fresh=incoming.children[i];
  const changed=old.querySelector('[data-until]')?.dataset.until!==fresh.querySelector('[data-until]')?.dataset.until;
  if(changed)old.removeAttribute('aria-description');
  // Keep the actual button as the scroll-snap and focus anchor.
  if(changed||old.classList.contains('wild')!==fresh.classList.contains('wild'))old.replaceChildren(...fresh.childNodes);
  for(const attr of ['class','aria-label','title','aria-pressed'])if(old.getAttribute(attr)!==fresh.getAttribute(attr))old.setAttribute(attr,fresh.getAttribute(attr))
 }
 const top=panel.scrollTop;
 panel.replaceChildren(...next.querySelector('.carePanel').childNodes);
 panel.scrollTop=top;

}

export function flagResident(page,id,on,grade){
 for(const el of page.querySelectorAll(':is([data-farm=resident],.wanderer)[data-index="'+id+'"]')){
  el.classList.toggle('chosen',on);
  if(el.matches('button'))el.setAttribute('aria-pressed',String(on));
  if(el.classList.contains('wanderer')){
   el.querySelectorAll('.gleam').forEach(i=>i.remove());
   if(on)el.insertAdjacentHTML('afterbegin',aura(id,grade))
  }
 }
}

// Scroll only the rail. The camera and the outer dialog stay anchored.
export function revealResident(button){
 if(!button)return;
 const strip=button.parentElement,box=strip.getBoundingClientRect(),item=button.getBoundingClientRect();
 const bottom=item.bottom+(button.querySelector('.tripClock')?10:0);
 if(item.top<box.top+4)strip.scrollTop+=item.top-box.top-4;
 else if(bottom>box.bottom-4)strip.scrollTop+=bottom-box.bottom+4
}
export function alignResidents(strip,oldStrip,oldChosen){
 const chosen=strip.querySelector('.chosen')||strip.querySelector('.working')||strip.querySelector('.traveling');
 if(strip!==oldStrip){
  const rail=strip.parentNode;
  strip.onscroll=()=>{
   const max=strip.scrollHeight-strip.clientHeight;
   rail.classList.toggle('earlier',strip.scrollTop>2);
   rail.classList.toggle('later',strip.scrollTop<max-2)
  };
  strip.onscroll();
  revealResident(chosen)
 }else if(chosen!==oldChosen)revealResident(chosen)
}
