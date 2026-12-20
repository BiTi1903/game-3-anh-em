// Give the browser a paint opportunity for the button, label and preview.
// Only the most recent selection owns the next expensive render.
export function afterPaint(){
 let frame=0,timer=0;
 function cancel(){
  cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=0
 }
 function run(fn){
  cancel();
  frame=requestAnimationFrame(()=>{
   frame=0;
   timer=setTimeout(()=>{timer=0;fn()},0)
  })
 }
 return {run,cancel}
}
