// Give the browser a paint opportunity for the button, label and preview.
// Only the most recent selection owns the next expensive render.
export function afterPaint(){
 let frame=0,timer=0;
 function cancel(){
  cancelAnimationFrame(frame);clearTimeout(timer);frame=timer=0
 }
 function run(fn){
  cancel();
  // A saturated graphics queue can delay rAF for hundreds of ms.
  // Don't block navigation on a frame the browser cannot submit yet.
  const finish=()=>{cancel();fn()};
  timer=setTimeout(finish,48);
  frame=requestAnimationFrame(()=>{
   frame=0;clearTimeout(timer);timer=setTimeout(finish,0)
  })
 }
 return {run,cancel}
}
