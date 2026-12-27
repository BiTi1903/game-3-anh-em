import {serverNow} from './clock.js?v=b4621a977968';

const split=ms=>{
 const t=Math.max(0,Math.ceil(ms/1000));
 return t<60?[[t,0]]:t>=3600?[[Math.floor(t/3600),2],[Math.floor(t%3600/60),1]]:[[Math.floor(t/60),1],[t%60,0]]
};
const words=['giây','phút','giờ'],marks=['s','p','g'];
// Whole words in a sentence. The seconds keep two digits, so a running clock
// does not move the words around it.
export const time=ms=>split(ms).map(([n,unit],i)=>(i?String(n).padStart(2,'0'):n)+' '+words[unit]).join(' ');
// Under a pot, on a portrait and in a tab there is no room for the words.
export const brief=ms=>split(ms).map(([n,unit],i)=>(i?String(n).padStart(2,'0'):n)+marks[unit]).join(' ');
// A fixed length reads better without its empty seconds or minutes.
export const span=ms=>time(ms).replace(/ 00 (giây|phút)$/,'');
export const button=(op,label,index=0,disabled=false,cls='')=>'<button class="'+cls+'" data-farm="'+op+'" data-index="'+index+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
// A button that cannot run yet still answers a tap with its reason.
export function hold(b,reason){
 if((b.dataset.lock||'')===reason)return;
 if(reason){b.dataset.lock=reason;b.setAttribute('aria-disabled','true')}
 else{delete b.dataset.lock;b.removeAttribute('aria-disabled')}
}
export const timer=(ready,label,small=false)=>'<span data-until="'+ready+'" data-done="'+label+'"'+(small?' data-brief':'')+'>'+(small?brief:time)(ready-serverNow())+'</span>';

// All labels, buttons and accessible descriptions use one server timestamp.
export function updateTimers(root,now){
  let countdown=false;
  for(const el of root.querySelectorAll('[data-until]')){
   const ms=+el.dataset.until-now;
   if(ms>0)countdown=true;
   const value=ms<=0?el.dataset.done:('brief' in el.dataset?brief:time)(ms);
   if(el.textContent!==value)el.textContent=value;
   if(el.parentElement.classList.contains('tripClock')){
    const btn=el.parentElement.parentElement;
    el.parentElement.classList.toggle('ready',ms<=0);
    const spoken=ms<=0?value:'Còn '+time(ms);
    if(btn.getAttribute('aria-description')!==spoken)btn.setAttribute('aria-description',spoken)
   }
   if(el.parentElement.matches('button:not([data-farm=port])')&&el.parentElement.disabled!==(ms>0))el.parentElement.disabled=ms>0
  }
  return countdown
}
