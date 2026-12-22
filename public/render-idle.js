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
 // A busy phone calls back often but with two or three spare milliseconds,
 // so the browser's own timeout never fires. Count the wait from the start.
 function schedule(run,since=performance.now()){
  cancel();
  release=whenIdle(room=>{
   release=null;
   if(document.hidden)return;
   if(!room&&performance.now()-since<650||navigator.scheduling?.isInputPending?.()){schedule(run,since);return}
   run()
  })
 }
 return {schedule,cancel}
}
