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
