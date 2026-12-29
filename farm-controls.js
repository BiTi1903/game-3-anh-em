import {serverNow} from './clock.js?v=f7cd5cb4cf79';

const split=ms=>{
 const t=Math.max(0,Math.ceil(ms/1000));
 return t<60?[[t,0]]:t>=3600?[[Math.floor(t/3600),2],[Math.floor(t%3600/60),1]]:[[Math.floor(t/60),1],[t%60,0]]
};
const words=['giây','phút','giờ'];
// Whole words, as they are said: 2 phút, 1 phút 3 giây, 7 giờ 59 phút.
export const time=ms=>split(ms).filter(([n],i)=>!i||n).map(([n,unit])=>n+' '+words[unit]).join(' ');
export const span=time;
// Under a pot, on a portrait and in a tab there is no room for two words:
// 19 giây, 6:38, 7 giờ 59.
export const brief=ms=>{
 const [[n,unit],[rest]=[0]]=split(ms),two=String(rest).padStart(2,'0');
 return unit===1?n+':'+two:n+' '+words[unit]+(rest?' '+two:'')
};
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
