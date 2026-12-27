// Bits of paper that rain over the screen when something is worth a cheer: a won
// match, the way out of a maze, the first Pet. They take no taps and are gone
// after a few seconds.
const colors=['#ffd257','#ff8fb6','#6fd0b4','#9d86ec','#70b7ff'];
export function paperRain(){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 document.querySelector('.paperRain')?.remove();
 const layer=document.createElement('div'),n=document.body.dataset.graphics==='speed'?18:40;
 layer.className='paperRain';layer.setAttribute('aria-hidden','true');
 for(let i=0;i<n;i++){
  const bit=document.createElement('i'),any=(a,b)=>a+Math.random()*(b-a);
  bit.style.cssText='left:'+any(0,100)+'%;background:'+colors[i%colors.length]+';--sway:'+any(-70,70)+'px;--turn:'+any(360,1080)+'deg;animation-duration:'+any(1.9,3.1)+'s;animation-delay:'+any(0,.7)+'s';
  layer.append(bit)
 }
 document.body.append(layer);
 // An open window sits in the top layer. The paper has to be there, too, and it
 // starts again above a window that opens while it falls.
 const windows=()=>document.querySelectorAll('dialog[open]').length;
 let seen=windows(),watch;
 if(layer.showPopover){
  layer.popover='manual';layer.showPopover();
  watch=setInterval(()=>{const n=windows();if(n>seen){layer.hidePopover();layer.showPopover()}seen=n},150)
 }
 setTimeout(()=>{clearInterval(watch);layer.remove()},4800)
}
