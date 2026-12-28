// The water of the shelf "Hồ bơi": where it lies inside each pool, what stands in
// it, and how somebody swims through it. No drawing here. All measures are metres
// from the middle of the model, before it is turned or resized.
//
// y: the skin of the water · x, z: half sizes · at: its middle · shape: how far
// the bank of a pond lies from an ellipse · rocks: [x, z, radius] to swim around ·
// starts: where the swimmers get in · leap: what the second button says and the
// way it goes, [seconds, x, y, z, how].
const pi=Math.PI,tau=pi*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// The bank of the lagoon. nest-pools.js draws the same line.
export const shore=a=>1+.075*Math.sin(2*a+.6)+.055*Math.sin(3*a-1);
// The flume of the slide: one turn and a quarter round a post, then straight on.
export const flume={x:-1.9,z:-.1,r:.95,top:2.12,foot:.74,out:1.05};
export function flumeAt(t){
 const {x,z,r,top,foot,out}=flume,round=1.25*tau,arc=round*r,at=t*(arc+out),y=top+(foot-top)*t**.92;
 if(at>arc)return {x:x+at-arc,y,z:z+r,yaw:pi/2};
 const a=at/r-round;return {x:x+Math.sin(a)*r,y,z:z+Math.cos(a)*r,yaw:Math.atan2(Math.cos(a),-Math.sin(a))}
}
const slip=Array.from({length:15},(_,i)=>{const p=flumeAt(i/14);return [.19,p.x,p.y+.05,p.z,'slip']});
export const basins={
 wpool:{y:.5,at:[.32,0],x:2.42,z:1.62,starts:[[1.6,.9],[-.2,.9],[1.6,-.8],[-.2,-.8]],
  leap:['Nhảy cầu',[[.7,-2.72,1.02,0,'climb'],[.75,-1.75,1.02,0,'walk'],[.35,-1.62,1.02,0,'ready'],[.85,.1,.5,0,'flip']]]},
 wslide:{y:.52,at:[.9,0],x:2.02,z:1.82,rocks:[[2.15,-1.15,.12]],starts:[[1.9,1.1],[.5,-1],[1.3,-.6],[.4,.4]],
  leap:['Trượt',[[.9,-2.85,.06,-2.38,'hop'],[1.5,-2.85,2.14,-1.2,'climb'],[.5,-2.85,2.14,-.5,'walk'],[.45,-2.85,2.17,-.12,'sit'],...slip,[.45,.35,.52,.85,'splash']]]},
 wlagoon:{y:.5,at:[.1,.25],x:2.55,z:1.78,shape:shore,rocks:[[-1.72,-.7,.62],[.2,-1.62,.85],[1.75,.5,.4]],starts:[[-.4,.9],[.7,.8],[-1.2,.5],[.9,-.2]],
  leap:['Nhảy thác',[[1.1,1.1,1.66,-1.7,'climb'],[.4,1.1,1.66,-1.45,'ready'],[.95,.75,.5,.35,'flip']]]},
 winfin:{y:.78,at:[-.62,.28],x:2.5,z:1.48,starts:[[.8,.8],[-.8,.8],[.8,-.6],[-.8,-.6]],
  leap:['Nhảy bom',[[.8,2.45,.86,-.3,'hop'],[.55,1.98,.86,-.3,'walk'],[.8,.35,.78,.1,'bomb']]]},
 wsky:{y:.66,at:[0,.42],x:2.7,z:1.42,starts:[[1.4,.8],[-1.4,.8],[1.4,-.3],[-1.4,-.3]],
  leap:['Nhảy lộn vòng',[[.8,0,.72,-1.5,'hop'],[.4,0,.72,-1.3,'walk'],[.35,0,.72,-1.2,'ready'],[.9,0,.66,.6,'flip']]]},
 wmoon:{y:.66,at:[0,.3],x:2.2,z:2,shape:()=>1,starts:[[.9,.7],[-.9,.7],[.8,-.6],[-.8,-.6]],
  leap:['Nhảy dưới trăng',[[.8,0,.72,-2.15,'hop'],[.4,0,.72,-1.95,'walk'],[.35,0,.72,-1.8,'ready'],[.95,0,.66,.2,'flip']]]},
 wroyal:{y:.74,at:[0,.3],x:2.6,z:1.5,starts:[[1.3,.8],[-1.3,.8],[.7,-.5],[-.7,-.5]],
  leap:['Nhảy hóa rồng',[[.8,0,.8,-1.7,'hop'],[.4,0,.8,-1.42,'walk'],[.35,0,.8,-1.3,'ready'],[.95,0,.74,.5,'flip']]]},
 wneon:{y:.68,at:[0,.36],x:2.75,z:1.42,starts:[[1.4,.8],[-1.4,.8],[1.4,-.4],[-1.4,-.4]],
  leap:['Nhảy bom neon',[[.8,-1.4,.74,-1.6,'hop'],[.4,-1.4,.74,-1.35,'walk'],[.35,-1.4,.74,-1.2,'ready'],[.85,-.9,.68,.5,'bomb']]]}
};
// The pools whose water runs over their front. A railing would stand in the view.
const open=new Set(['winfin','wsky','wmoon','wroyal','wneon']);
export const seamless=id=>open.has(id);
export const canSwim=id=>Object.hasOwn(basins,id);
// The way of a leap for somebody who swims at `s`: first to the bank nearest to
// where it begins, then along the list. Every line is [seconds from the start, x, y, z, how].
export function leapOf(id,s,speed){
 const q=basins[id],list=q.leap[1],edge=keepIn(q,{x:list[0][1],z:list[0][3]}),out=[[0,s.x,q.y,s.z,'swim']];
 let t=Math.hypot(edge.x-s.x,edge.z-s.z)/(speed*1.25);if(t>.05)out.push([t,edge.x,q.y,edge.z,'swim']);
 for(const [sec,...rest] of list)out.push([t+=sec,...rest]);
 return out
}
// How far a point lies from the middle of the water: 1 is at the bank. `room`
// keeps the shoulders of a swimmer off the wall.
export function reachOf(q,x,z,room=.3){
 const u=(x-q.at[0])/(q.x-room),v=(z-q.at[1])/(q.z-room);
 return q.shape?Math.hypot(u,v)/q.shape(Math.atan2(u,v)):Math.max(Math.abs(u),Math.abs(v))
}
// Keep a point in the water and out of the rocks.
export function keepIn(q,p,{room=.3,rocks=q.rocks||[]}={}){
 for(const [x,z,r] of rocks){const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz)||.001,least=r+room*.8;if(d<least){p.x=x+dx/d*least;p.z=z+dz/d*least}}
 if(q.shape){const k=reachOf(q,p.x,p.z,room);if(k>1){p.x=q.at[0]+(p.x-q.at[0])/k;p.z=q.at[1]+(p.z-q.at[1])/k}}
 else{p.x=clamp(p.x,q.at[0]-q.x+room,q.at[0]+q.x-room);p.z=clamp(p.z,q.at[1]-q.z+room,q.at[1]+q.z-room)}
 return p
}
// One step of a swimmer `s` {x,z,v,yaw}. `want` is the pull of the stick, up to 1
// long, seen from the pool. `speed` is in metres of the model a second.
export function swim(q,s,want,speed,dt,bounds){
 const pull=want?Math.min(1,Math.hypot(want.x,want.z)):0;
 if(pull>.05){const off=turn(Math.atan2(want.x,want.z)-s.yaw);s.yaw=turn(s.yaw+off*(1-Math.exp(-dt*5)));s.v+=(speed*pull*Math.max(.15,Math.cos(off))-s.v)*(1-Math.exp(-dt*3))}
 else s.v*=Math.exp(-dt*1.8);
 const x=s.x,z=s.z;s.x+=Math.sin(s.yaw)*s.v*dt;s.z+=Math.cos(s.yaw)*s.v*dt;keepIn(q,s,bounds);
 // Whoever swims against the bank slows down.
 const gone=Math.hypot(s.x-x,s.z-z)/Math.max(dt,.001);if(gone<s.v*.6)s.v+=(gone-s.v)*Math.min(1,dt*6);
 return s
}
