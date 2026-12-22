// Ready times are checked by the server, so the garden and fish tank follow its
// clock instead of the phone's. Until the first answer, offline and in the Worker
// this is simply the device clock.
let anchor;
export function serverNow(){
 if(!anchor)return Date.now();
 // Date keeps counting while the phone sleeps. The monotonic clock keeps
 // counting when the phone's time is moved back. The later one is right.
 return Math.round(anchor.server+Math.max(Date.now()-anchor.date,performance.now()-anchor.mono))
}
// Call once per answer with performance.now() from just before the request.
export function followServer(time,sent){
 if(!Number.isSafeInteger(time)||time<=0)return;
 const mono=performance.now(),trip=Math.max(0,mono-sent),server=time+trip/2;
 // Do not nudge countdowns by less than the uncertainty of the answer.
 if(Math.abs(server-serverNow())<=trip/2+250)return;
 anchor={server,date:Date.now(),mono}
}
export function resetClock(){anchor=null}
// The garden day starts at midnight in Vietnam, as in farmDay.
export const gameDate=(now=serverNow())=>new Date(now+7*3600000).toISOString().slice(0,10);
// The server refuses an action dated before the previous one.
export const actionTime=(user,now)=>user._steps?Math.max(now,user.worldAt||0):now;
