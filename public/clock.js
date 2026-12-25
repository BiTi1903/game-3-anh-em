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
 // Do not nudge countdowns by less than the uncertainty of the answer. After a
 // sleep the two clocks disagree, and only this answer tells which is right.
 if(anchor&&[serverNow(),steadyNow()].every(at=>Math.abs(server-at)<=trip/2+250))return;
 anchor={server,date:Date.now(),mono}
}
export function resetClock(){anchor=null}
// The clock behind daily gifts. A phone's own clock can be set to tomorrow, so
// this one only moves on by itself and with the server's answers. After a sleep
// it may lag until the next answer, which comes as soon as the game is open.
const steadyNow=()=>anchor?Math.round(anchor.server+performance.now()-anchor.mono):Date.now();
// The garden day starts at midnight in Vietnam, as in farmDay.
export const gameDate=(now=steadyNow())=>new Date(now+7*3600000).toISOString().slice(0,10);
// The server refuses an action dated before the previous one.
export const actionTime=(user,now)=>user._steps?Math.max(now,user.worldAt||0):now;
