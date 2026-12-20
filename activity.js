// Online actions are submitted with the existing profile write. No network
// request per gesture. Offline-only games retain their independent random stream.
export function recordStep(user,at,...event){
 if(!user._steps)return;
 user.worldSeq=(user.worldSeq||0)+1;
 user.worldAt=at;
 user._steps.push([at,...event])
}
export function drawFor(user){
 if(!user._steps)return Math.random;
 // Replayable cosmetic / breeding rolls. A retry of the same action has
 // exactly the same outcome, including when several eggs open offline.
 let state=Math.imul((user.worldSeq||0)+1,2654435761)^(user.worldAt||0);
 return ()=>{
  state=Math.imul(state,1664525)+1013904223|0;
  return (state>>>0)/4294967296
 }
}

// Keep one immutable prefix in flight. Acknowledgements can resume the same
// journal after a timeout, but only the final revision consumes the prefix.
export const batchSize=24;
export function progressSender(send){
 let prefix;
 return async function submit(data,rev,steps,progress){
  const base=(data.worldSeq||0)-steps.length;
  if(prefix&&(prefix.rev!==rev||prefix.base!==base||prefix.offset>=steps.length))prefix=null;
  let offset=prefix?.offset||0;
  while(steps.length-offset>batchSize){
   const stop=offset+batchSize;
   const {checkpoint}=await send({stage:true,rev,steps:steps.slice(offset,stop),checkpoint:prefix?.checkpoint});
   if(checkpoint?.state?.worldSeq!==base+stop)throw Error('Chưa xác nhận được tiến độ.');
   prefix={checkpoint,offset:stop,rev,base};
   offset=stop;progress?.(stop,steps.length)
  }
  const result=await send({data,rev,steps:steps.slice(offset),checkpoint:prefix?.checkpoint});
  if(result.rev!==rev+1)throw Error('Chưa xác nhận được phiên bản lưu.');
  prefix=null;
  return result
 }
}
