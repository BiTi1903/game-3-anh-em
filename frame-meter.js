// Count actual draws of the foreground scene, never the rAF callbacks it skips.
// The badge is opt-in and needs no extra animation loop.
let enabled=false,badge,source,start,last,count,timer;

function hide(){
 clearTimeout(timer);
 badge?.remove();badge=source=null
}
export function enableMeter(on){
 enabled=!!on;
 if(!enabled)hide()
}
export function present(canvas,now){
 if(!enabled||document.hidden||!canvas.isConnected)return;
 if(canvas!==source||now-last>1500){
  hide();source=canvas;start=last=now;count=0;
  timer=setTimeout(hide,1800);return
 }
 if(now<=last)return;
 last=now;count++;
 const span=now-start;
 if(span<750)return;
 const text=Math.round(1000*count/span)+' FPS';
 start=now;count=0;
 if(!badge?.isConnected){
  badge=document.createElement('span');
  badge.id='fpsMeter';badge.setAttribute('aria-hidden','true');
  (canvas.closest('dialog[open]')||document.body).append(badge);
  if(badge.showPopover){
   badge.popover='manual';
   badge.showPopover()
  }
 }
 if(badge.textContent!==text)badge.textContent=text;
 clearTimeout(timer);timer=setTimeout(hide,1800)
}
