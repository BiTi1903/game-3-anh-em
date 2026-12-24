import {serverNow} from './clock.js?v=8c39f1afaf41';

export const time=ms=>{
 const t=Math.max(0,Math.ceil(ms/1000));
 return t<60?t+'s':t>=3600?Math.floor(t/3600)+'g '+String(Math.floor(t%3600/60)).padStart(2,'0')+'p':Math.floor(t/60)+'p '+String(t%60).padStart(2,'0')+'s'
};
// The same length in full words, where a line has room for them.
export const longTime=ms=>{
 const t=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;
 return (h?[h+' giờ',m&&m+' phút']:m?[m+' phút',s&&s+' giây']:[s+' giây']).filter(Boolean).join(' ')
};
// A fixed length reads better without its empty seconds or minutes.
export const span=ms=>time(ms).replace(/ 00[sp]$/,'');
export const button=(op,label,index=0,disabled=false,cls='')=>'<button class="'+cls+'" data-farm="'+op+'" data-index="'+index+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
export const timer=(ready,label)=>'<span data-until="'+ready+'" data-done="'+label+'">'+time(ready-serverNow())+'</span>';

// All labels, buttons and accessible descriptions use one server timestamp.
export function updateTimers(root,now){
  let countdown=false;
  for(const el of root.querySelectorAll('[data-until]')){
   const ms=+el.dataset.until-now;
   if(ms>0)countdown=true;
   const seconds=Math.ceil(ms/1000);
   const value=ms<=0?el.dataset.done:el.closest('.tripClock')?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'long' in el.dataset?longTime(ms):time(ms);
   if(el.textContent!==value)el.textContent=value;
   if(el.parentElement.classList.contains('tripClock')){
    const btn=el.parentElement.parentElement;
    el.parentElement.classList.toggle('ready',ms<=0);
    if(btn.getAttribute('aria-description')!==value)btn.setAttribute('aria-description',value)
   }
   if(el.parentElement.matches('button:not([data-farm=port])')&&el.parentElement.disabled!==(ms>0))el.parentElement.disabled=ms>0
  }
  return countdown
}
