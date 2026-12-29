// How a Tele carries somebody: drawn up into the light, and dropped at the other end.
// Only the numbers. nest-scene.js and nest-company.js put them on a body.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),tau=Math.PI*2,hover=.42,high=8.5,settle=.5;
const soft=k=>{const u=clamp(k);return u*u*(3-2*u)};
// way: 'hover' waits in the air, 'up' goes from there, 'down' falls and lands.
// age, time: seconds, time is how long an 'up' takes and when a 'down' lands. from: how
// far up a fall begins and a rise ends. Returns y in metres, spin, how tall, wide and bent the body is, how
// high the arms are, 0 to 1, and what is left of the body, 0 to 1. null once it is over.
export function liftAt({way,age,time=1,from,low=0}){
 from??=high;const bob=Math.sin(age*3.4)*.035;
 if(way==='hover'){const k=soft(age/.45);return {y:hover*k+bob*k,spin:0,tall:1,wide:1,arms:.45*k,bend:.35*k,there:1}}
 if(way==='up'){
  // It floats for a while, then something pulls.
  const u=clamp(age/time),float=soft(age/.45),k=clamp((u-.42)/.58),pull=k*k*k;
  return {y:mix(low,hover,float)+bob*float*(1-k)+(from-hover)*pull,spin:tau*3*k*k,tall:1+.32*soft(k*1.3),wide:1-.62*soft(k),arms:Math.max(.45*float,soft(k*2.4)),bend:.35*float*(1-k),there:1-soft((k-.82)/.18)}
 }
 const fall=Math.min(.62,time),began=time-fall,u=(age-began)/fall;
 if(age>time+settle)return null;
 if(u<0)return {y:from,spin:0,tall:1.3,wide:.4,arms:1,bend:0,there:0};
 if(u<1)return {y:from*(1-u*u),spin:-tau*1.5*(1-u)**2,tall:1+.24*(1-u*.4),wide:mix(.45,.92,soft(u*1.8)),arms:1-.25*u,bend:.2*u,there:soft(u*5)};
 // The knees take the landing, and the body springs back twice.
 const v=(age-time)/settle,swing=Math.cos(v*tau*1.25)*Math.exp(-v*4.6);
 return {y:0,spin:0,tall:1-.27*swing,wide:1+.17*swing,arms:.75*(1-soft(v*1.6)),bend:Math.max(0,swing),there:1}
}
const mix=(a,b,k)=>a+(b-a)*k;
// a: the group of a body that has just been put in its place. limbs(): see nest-play.js.
export function carry(a,q,pose){
 a.position.y+=q.y;a.rotateY(q.spin);const k=Math.max(.02,q.there);
 a.scale.set(a.scale.x*q.wide*k,a.scale.y*q.tall*k,a.scale.z*q.wide*k);if(q.there<.02)a.visible=false;
 pose?.({arm:[-2.75*q.arms,-2.75*q.arms],out:.16+.3*q.arms,elbow:-.25*(1-q.arms),hip:[-1.05*q.bend,-.55*q.bend],knee:[1.5*q.bend,1.1*q.bend],nod:-.32*q.arms})
}
