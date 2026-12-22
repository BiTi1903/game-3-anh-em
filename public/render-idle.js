// Defer a single cancellable job. On Safari allow a quiet interval after paint.
export function whenIdle(run,host=globalThis){
 if(typeof host.requestIdleCallback==='function'){
  const id=host.requestIdleCallback(deadline=>run(deadline.didTimeout||deadline.timeRemaining()>=9),{timeout:650});
  return ()=>host.cancelIdleCallback?.(id)
 }
 const id=host.setTimeout(()=>run(true),120);
 return ()=>host.clearTimeout(id)
}

export function idleSlot(){
 let release;
 function cancel(){release?.();release=null}
 function schedule(run){
  cancel();
  release=whenIdle(room=>{
   release=null;
   if(document.hidden)return;
   if(!room||navigator.scheduling?.isInputPending?.()){schedule(run);return}
   run()
  })
 }
 return {schedule,cancel}
}
