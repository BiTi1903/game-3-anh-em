import * as T from './three.module.min.js?v=f31e3864b624';
import {items} from './nest-data.js?v=f31e3864b624';
import {kindAt} from './nest-rules.js?v=f31e3864b624';
import {heightOf,inside,laden,outside,under} from './nest-tops.js?v=f31e3864b624';
import {capacity,restSpots} from './nest-seats.js?v=f31e3864b624';
import {ray,restFit} from './nest-fit.js?v=f31e3864b624';
import {kit} from './nest-kit.js?v=f31e3864b624';
import {reach,repose} from './nest-body.js?v=f31e3864b624';
import {openings} from './nest-open.js?v=f31e3864b624';
// Working at a piece of furniture: where the player stands, the step that lifts short
// people to a counter, a chair that already waits at the desk, and hands that touch
// what they are busy with. nest-chores.js names the gesture, `gestures` bends the arms.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),size=.72,both=v=>[v,v];
// These hands lie on top of something.
const onTop=new Set(['cook','chop','scrub','type','sip','reach','drum','rock','shake','groom','paint','cue']);
// These things lie low: the player kneels down to them.
const low=.6;

// What the player leans on: the table under a cake, the counter itself.
export const support=(home,it)=>kindAt(it)==='t'&&home.items.find(o=>o!==it&&o.f===it.f&&kindAt(o)==='f'&&under(o,it))||it;
// The height that the hands work at, or 0 when it is out of their way.
function workTop(it,on,a){const top=a.top?a.top*it.s/100:on!==it?it.y:(heightOf(it.id)||items[it.id].h)*it.s/100;return top>low+.04&&top<1.15?top:0}
// How high the step under the feet is. Every screen finds the same one.
export function stepOf(home,it,a){
 if(!a||a.at||a.do!=='use'&&!(a.do==='wash'&&it.id==='basin')||a.arms&&!onTop.has(a.arms))return 0;
 if(kindAt(it)==='w')return clamp(it.y+items[it.id].h*it.s/200-1.08,0,.4);
 const top=workTop(it,support(home,it),a);return top?clamp(top-low,0,.5):0
}
// One place at one side of the piece, with everything a gesture needs to know.
// `free` says whether feet may stand there.
export function station(home,it,a,hero,free,taken){
 const on=support(home,it),s=on.s/100,q=items[on.id],w=q.w*s/2,d=q.d*s/2,step=stepOf(home,it,a);
 const h=inside(on,hero.x,hero.z),c=inside(on,it.x,it.z),hu=h.u*s,hv=h.v*s,cu=c.u*s,cv=c.v*s,wall=kindAt(it)==='w',opens=!!openings[it.id]&&on===it;
 // The side the player came to. A wall and a cupboard have only a front.
 const front=wall||Math.abs(hu)-w<=Math.abs(hv)-d+.12,sign=wall||(front?hv:hu)>=0?1:-1,top=step?low+step:on===it?q.h*s:it.y;
 const gap=step?a.arms==='paint'?.3:.21:a.arms==='pour'?.42:opens?.44:top<low?.21:.36,along=clamp((front?cu:cv)+(opens&&openings[it.id].length===1&&!openings[it.id][0].out?-openings[it.id][0].hinge*.14*s:0),(front?hu:hv)-.6,(front?hu:hv)+.6),far=(front?d:w)+gap;
 const put=(k,f)=>front?outside(on,k/s,sign*f/s):outside(on,sign*f/s,k/s),turn=on.r*Math.PI/180+(front?sign>0?Math.PI:0:sign>0?-Math.PI/2:Math.PI/2);
 let at=null;
 for(const k of [along,front?hu:hv]){const o=put(k,far);if(!wall&&free(o.x,o.z)){at=o;break}}
 at??={x:hero.x,z:hero.z};
 const chair=['type','sip','read'].includes(a.arms)&&workTop(it,on,a)&&chairAt(home,on,{front,sign,w,d,s},taken);
 const aim=Math.hypot(it.x-at.x,it.z-at.z)>.05?Math.atan2(it.x-at.x,it.z-at.z):turn,off=Math.atan2(Math.sin(aim-turn),Math.cos(aim-turn));
 const o={x:at.x,z:at.z,yaw:Math.abs(off)<.9?turn+off*(on===it&&!wall?.2:.7):aim,step,kneel:!step&&!wall&&top<low+.05&&['dig','pull','warm'].includes(a.arms)||it.id==='petbowl'?1:0,
  // In lengths of the player: how high the top is and how far its edge.
  top:(top-step)/size,edge:Math.max(.12,(Math.hypot(at.x-put(along,0).x,at.z-put(along,0).z)-(front?d:w))/size),wall};
 if(chair){
  const fit=restFit(chair.id,0,size),r=chair.r*Math.PI/180,k=chair.s/100;
  Object.assign(o,{chair,fit,step:0,kneel:0,x:chair.x+(fit.x*Math.cos(r)+fit.z*Math.sin(r))*k,z:chair.z+(fit.z*Math.cos(r)-fit.x*Math.sin(r))*k,y:chair.y+fit.y*k,yaw:r+fit.face,top:(top-chair.y-fit.y*k)/size});
  const u=inside(on,o.x,o.z);o.edge=((front?sign*u.v*s-d:sign*u.u*s-w))/size
 }
 // The front of a cupboard or an animal, where a hand can touch it.
 const rise=.62*size+step,z=[inside(it,o.x,o.z)].map(({u,v})=>{const l=Math.hypot(u,v)||1,k=it.s/100;const t=on===it&&!wall&&ray(it.id,u,Math.max(.05,(rise-it.y)/k),v,-u/l,0,-v/l,l);return t?t.far*k/size:null})[0];
 o.face=z;return o
}
// A single chair that looks at the table and is free.
function chairAt(home,on,{front,sign,w,d,s},taken){
 return home.items.find(o=>{
  const q=items[o.id];if(o===on||o.f!==on.f||!q.seat||q.lie||capacity(o.id)!==1||q.w>.75||o.hung||taken?.(o))return false;
  const {u,v}=inside(on,o.x,o.z),across=(front?u:v)*s,out=(front?v:u)*s*sign-(front?d:w),look=(o.r-on.r)*Math.PI/180,[lx,lz]=[Math.sin(look),Math.cos(look)];
  return Math.abs(across)<(front?w:d)+.05&&out>-.35&&out<.5&&-(front?lz:lx)*sign>.7&&!laden(o,home.items,restSpots(o.id),q.seat,false)
 })
}

// ---- The step -----------------------------------------------------------------------
const steps=new Map();
export function stepUnder(actor,high,paint){
 const h=Math.round(high*50)/50;if((actor.step?.userData.h||0)===h)return false;
 actor.step?.removeFromParent();actor.step=null;if(!h)return true;
 let g=steps.get(h);
 if(!g){
  const k=kit(9),oak=[0xd6a068,'wood'],dark=[0xb27c47,'wood'];
  k.box(0,h-.035,0,.46,.035,.34,oak,.012);for(const x of [-.19,.19])k.box(x,0,0,.035,h-.03,.28,dark,.01);if(h>.14)k.box(0,h*.4,0,.36,.03,.05,dark,.008);
  k.box(0,h-.002,0,.38,.004,.26,0x8fd0c0,.002);g=k.finish().solid;steps.set(h,g)
 }
 const m=actor.step=new T.Mesh(g,paint.solid);m.castShadow=m.receiveShadow=true;m.raycast=()=>{};m.userData.h=h;
 // It hangs on the player but stands on the floor at its own size.
 const k=1/actor.a.scale.x;m.scale.setScalar(k);m.position.y=-h*k;actor.a.add(m);return true
}

// ---- What the hands do ----------------------------------------------------------------
// p: a station. Points are [x, y, z] from the feet of the player, in their lengths.
const sin=Math.sin,cos=Math.cos;
export const gestures={
 cook:(t,p)=>({spine:.26,nod:.12,r:[.12+.05*cos(t*5),p.top+.2,p.edge+.12+.05*sin(t*5)],l:[-.2,p.top+.09,p.edge+.05],look:.12*sin(t*.7)}),
 chop:(t,p)=>({spine:.28,nod:.16,r:[.12,p.top+.12+.12*Math.max(0,sin(t*9)),p.edge+.09],l:[-.08-.03*sin(t*1.1),p.top+.09,p.edge+.12]}),
 scrub:(t,p)=>({spine:.3,nod:.16,r:[.1+.06*cos(t*6),p.top+.05,p.edge+.11+.05*sin(t*6)],l:[-.12,p.top+.06+.02*sin(t*6),p.edge+.1]}),
 type:(t,p)=>({spine:.2,nod:.06,r:[.11+.03*sin(t*2.3),p.top+.1+.025*Math.max(0,sin(t*13)),p.edge+.12],l:[-.11+.03*sin(t*1.9),p.top+.1+.025*Math.max(0,sin(t*11+1)),p.edge+.12],look:.1*sin(t*.8)}),
 // A sip or a bite, then a pause with the cup in front of the chest.
 sip:(t,p)=>{const u=t%4.4/4.4,k=u<.18?u/.18:u<.42?1:u<.6?1-(u-.42)/.18:0,s=k*k*(3-2*k);return {spine:.05-.07*s,nod:.16*s,r:[.2-.1*s,.72+.26*s,.24+.02*s],l:p.step||p.chair?[-.2,p.top+.09,Math.min(.26,p.edge+.08)]:[-.18,.62,.18],look:(1-s)*.28*sin(t*.6)}},
 reach:(t,p)=>({spine:.3,nod:.1,r:[.1,p.top+.2+.05*sin(t*3),p.edge+.3],l:[-.2,p.top+.09,p.edge+.06]}),
 drum:(t,p)=>({spine:.14,nod:.05+.04*sin(t*11),r:[.14,p.top+.1+.09*Math.max(0,sin(t*11)),p.edge+.12],l:[-.14,p.top+.1+.09*Math.max(0,-sin(t*11)),p.edge+.12]}),
 rock:(t,p)=>({spine:.16+.05*sin(t*2),nod:.14,r:[.2,p.top+.06,p.edge+.05+.05*sin(t*2)],l:[-.2,p.top+.06,p.edge+.05+.05*sin(t*2)],look:.1*sin(t)}),
 // Pull a drawer out, look inside, push it back a little.
 pull:(t,p)=>{const s=.5+.5*sin(t*1.7),z=Math.min(p.face??.4,.42)-.06*s;return {spine:.22-.1*s,nod:.2,r:[.13,p.kneel?.62:.66,z],l:[-.13,p.kneel?.62:.66,z+.05*sin(t*3.1)],look:.18*sin(t*1.2)}},
 dig:(t,p)=>{const s=sin(t*3.4);return {spine:.42,nod:.05,r:[.16,.5+.09*s,.34+.05*s],l:[-.16,.5-.09*s,.34-.05*s]}},
 pet:(t,p)=>{const z=Math.min(p.face??.36,.46);return {spine:z>.33?.24:.08,nod:.08,r:[.14+.09*sin(t*2.4),.72+.05*cos(t*2.4),z-.06],l:[-.18,.6,.16],look:.12*sin(t*.9)}},
 hug:(t,p)=>{const z=Math.min(p.face??.3,.36);return {spine:.14+.03*sin(t*2),nod:.06,r:[.24,.7,z],l:[-.24,.74,z],look:.2*sin(t*1.3),roll:.12*sin(t*1.3)}},
 // The real thing between two hands.
 hold:(t,p)=>({spine:.02+.02*sin(t*2),nod:.2,r:[.13,.7+.02*sin(t*2),.28],l:[-.13,.7+.02*sin(t*2),.28],look:.14*sin(t*1.1)}),
 shake:(t,p)=>{const s=Math.max(0,sin(t*1.1))*sin(t*17)*.05;return {spine:.03,nod:.18,r:[.13+s,.74+s*.5,.28],l:[-.13+s,.74+s*.5,.28]}},
 // Up beside the head: hangers, apples, wishes on a branch.
 up:(t,p)=>{const s=sin(t*2.2);return {spine:-.04,nod:-.16,r:[.4,1.1+.05*s,.16],l:[-.38,1.02-.08*s,.18],look:.18*sin(t*1.1)}},
 paint:(t,p)=>{const z=Math.min((p.face??.45)-.16,.44);return {spine:.12,nod:.02,r:[.13+.1*cos(t*2.1),.82+.09*sin(t*2.9),z],l:[-.2,.66,.22],look:.1*sin(t*.9)}},
 // The left hand is the bridge, the right one pushes the cue.
 cue:(t,p)=>({spine:.42,nod:-.08,r:[.24,p.top+.12,.02+.07*sin(t*3)],l:[-.02,p.top+.1,p.edge+.2],look:-.06}),
 pour:t=>({arm:[-.2,-1.1+.16*sin(t*1.8)],out:.12,elbow:0,spine:.18,nod:.2,look:sin(t*.9)*.3}),
 read:t=>({arm:both(-.72),out:-.02,elbow:-.72,nod:.26+.03*sin(t),look:sin(t*1.3)*.12}),
 // One hand combs, from the parting down to the shoulder.
 groom:t=>{const u=t%1.7/1.7,s=Math.min(1,u*1.5);return {spine:.02,nod:-.03,r:[.43-.02*s,1.13-.3*s,.16+.02*sin(t)],l:[-.2,.66,.2],look:-.2+.12*sin(t*.8)}},
 warm:t=>({spine:.1,nod:.08,r:[.17,.7+.02*sin(t*2),.27],l:[-.17,.7+.02*sin(t*2+1),.27],look:.12*sin(t*.7)})
};
const mixed={r:1,l:0};
// Bend somebody at their station. True when this gesture has hands of its own.
export function labour(actor,name,t,p){
 const g=gestures[name];if(!g||!actor.joints||!actor.wrists)return null;
 const o=g(t,p),j=actor.joints;
 if(p.chair){repose(actor,p.fit,t);j.spine.rotation.x=(o.spine||0)*.7}
 else{
  j.spine.rotation.set(o.spine||0,0,0);j.spine.position.y=.5+.004*sin(t*1.7);
  for(let i=0;i<2;i++){actor.limbs[i*2].rotation.set(p.kneel?-.12:0,0,(i?1:-1)*(p.kneel?.12:.05));j.knees[i].rotation.x=p.kneel?1.62:0}
 }
 if(o.arm)for(let i=0;i<2;i++){actor.limbs[i*2+1].rotation.set(o.arm[i],0,(i?1:-1)*o.out);actor.wrists[i].rotation.set(o.elbow,0,0)}
 else for(const side in mixed)if(o[side])reach(actor,mixed[side],...o[side]);
 actor.top.rotation.set((o.nod||0)-(o.spine||0)*.35,o.look||0,0);return o
}
// How far kneeling lowers the hips.
export const kneeling=.2;
