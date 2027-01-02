import {whenIdle} from './render-idle.js?v=0c5c727eaeac';
// Work the player did not ask for yet, such as the fitting room, the next
// outfit or a download, waits here. It must never compete with a finger, a
// scene that has just opened or a frame that is already late.
const clock=()=>performance.now();
const fingers=new Set();
let touched=-Infinity,held=-Infinity,opened=-Infinity,late=-Infinity;
const page=globalThis.document;
// How long a button may take from each of these to the next. Its answer to the click is
// painted with the next picture, however long it worked on it.
const after={pointerdown:160,pointerup:70,click:250};
function touch(e){
 touched=clock();
 if(e.type==='pointerdown')fingers.add(e.pointerId);
 else if(e.type==='pointerup'||e.type==='pointercancel')fingers.delete(e.pointerId);
 const on=e.target?.closest?.('button');if(on&&!on.disabled&&after[e.type]){
  held=touched+after[e.type];
  if(e.type==='click')requestAnimationFrame(()=>setTimeout(()=>{if(!fingers.size)held=-Infinity},0))
 }
}
for(const type of ['pointerdown','pointerup','pointercancel','click','keydown','wheel','scroll'])
 page?.addEventListener(type,touch,{capture:true,passive:true});
// A finger that was down when the app went to the background never comes up.
page?.addEventListener('visibilitychange',()=>{fingers.clear();opened=clock()});

export const interacting=()=>fingers.size>0||clock()-touched<400;
// A button is being pressed and has not answered yet. A character that is drawn anew just
// then only keeps the answer waiting.
export const answering=()=>clock()<held;
// The screens report these two, the background jobs only read them.
export function arrive(){opened=clock()}
export function stumble(){late=clock()}
export function calm(slow=false){
 const now=clock();
 return !page?.hidden&&!fingers.size&&now-touched>=600&&now-opened>=1500&&(slow||now-late>=1000)
}
// Run one job at the next quiet moment. A device that is late all the time
// would never have one, so after 12 seconds only the player can hold it back.
export function whenCalm(run){
 const since=clock();
 let timer=0,idle=null,quiet=0;
 const ready=()=>calm(clock()-since>12000);
 function look(){
  timer=0;
  if(!ready()){quiet=0;timer=setTimeout(look,250);return}
  quiet||=clock();
  idle=whenIdle(room=>{
   idle=null;
   // A busy phone never reports a long idle slot. Quiet for 0.65 s will do.
   if((room||clock()-quiet>650)&&ready())run();else timer=setTimeout(look,60)
  })
 }
 look();
 return ()=>{clearTimeout(timer);idle?.();idle=null}
}
