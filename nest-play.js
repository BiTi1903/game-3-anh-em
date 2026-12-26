import * as T from './three.module.min.js?v=a3682af61f0d';
import {items,rideSpeed} from './nest-data.js?v=a3682af61f0d';
import {footprint} from './nest-rules.js?v=a3682af61f0d';
import {kit} from './nest-kit.js?v=a3682af61f0d';
import {pose,stir} from './nest-motion.js?v=a3682af61f0d';
import {spells} from './nest-spells.js?v=a3682af61f0d';
// Using what stands in the yard: driving, flying, swinging, sliding, swimming.
// nest-scene.js asks for one frame at a time and nest.js decides what a tap means.
const pi=Math.PI,tau=pi*2,turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));

// How each vehicle is ridden. at: the seat, seen from the middle of the piece ·
// sit: how the rider holds on · turn: how fast it comes round · fly: how high
// above the roof line it cruises. The speeds are rideSpeed in nest-data.js.
const ride=(at,sit,o={})=>({at,sit,turn:4,...o});
export const rides={
 bicycle:ride([0,.92,-.25],'bike',{lean:1}),ebike:ride([0,.7,-.3],'moto',{lean:1}),tandem:ride([0,.93,.17],'bike',{lean:1}),trike:ride([0,.39,-.14],'bike',{turn:5}),
 kickscooter:ride([0,.138,-.06],'kick',{turn:5,lean:1}),skateboard:ride([0,.13,0],'board',{turn:5,lean:1}),
 scooter:ride([0,.82,-.3],'moto',{lean:1}),xemay:ride([0,.76,-.3],'moto',{lean:1}),sportbike:ride([0,.8,-.34],'moto',{lean:1}),
 pony:ride([0,1.24,-.04],'saddle'),buffalo:ride([0,1.2,-.1],'saddle',{turn:2.6}),
 xichlo:ride([0,.99,-.62],'bike'),foodcart:ride([0,0,-1.42],'push',{turn:3}),
 tuktuk:ride([0,.6,.2],'drive'),golfcart:ride([-.26,.6,-.22],'drive'),car:ride([0,.2,-.12],'drive'),jeep:ride([-.3,.97,-.1],'drive'),
 icecream:ride([-.24,.44,.48],'drive'),pickup:ride([-.26,.42,.1],'drive'),police:ride([-.24,.3,-.04],'drive'),digger:ride([-.24,.84,-.2],'drive',{turn:2.4}),
 camper:ride([-.3,.48,.76],'drive'),firetruck:ride([-.28,.5,.56],'drive'),racecar:ride([0,.52,-.16],'drive'),hotrod:ride([-.2,.75,-.46],'drive'),
 convertible:ride([-.24,.68,.04],'drive'),bus:ride([-.3,.74,.96],'drive',{turn:3}),carriage:ride([0,.93,.86],'drive'),tractor:ride([0,.86,-.44],'drive',{turn:3}),
 sleigh:ride([0,.52,.38],'drive',{fly:.8}),hbumper:ride([0,.5,-.2],'drive',{turn:5}),gcloud:ride([0,.42,0],'float',{fly:.6}),
 airballoon:ride([0,.12,0],'wave',{fly:1.6}),helicopter:ride([0,.84,.06],'drive',{fly:2.2}),biplane:ride([0,.93,-.16],'drive',{fly:1.8}),
 coralgt:ride([-.28,.5,-.13],'drive',{fit:.57}),tide:ride([-.28,.5,-.13],'drive',{fit:.64}),auroragt:ride([-.28,.5,-.13],'drive',{fit:.57,fly:2})
};
// Everything else somebody can do outside. on: the part of the model that
// carries the player · back: how far from the middle they stand.
const act=(do_,say,o={})=>({do:do_,say,...o});
export const acts={
 swing:act('ride','Đu xích đu',{at:[0,.5,.02],sit:'swing',on:0}),eggswing:act('ride','Đu xích đu',{at:[0,.62,.06],sit:'swing',on:0}),
 seesaw:act('ride','Chơi bập bênh',{at:[1.04,.5,0],face:-pi/2,mate:[-1.04,.5,0],sit:'hold',on:0}),roundabout:act('ride','Quay vòng',{at:[.58,.18,0],face:-pi/2,mate:[-.58,.18,0],sit:'grip',on:0}),
 hcarousel:act('ride','Cưỡi ngựa gỗ',{at:[1.04,.9,0],face:pi,sit:'saddle',on:1}),hammock:act('ride','Nằm võng đu đưa',{at:[-.1,.46,0],face:pi/2,sit:'lie',on:0}),
 trampoline:act('bounce','Nhún nhảy'),slide:act('slide','Chơi cầu trượt'),pool:act('swim','Bơi'),jacuzzi:act('soak','Ngâm bồn',{at:[-.3,.2,-.25]}),
 bathtub:act('soak','Ngâm bồn',{at:[-.42,.06,0],face:pi/2}),clawtub:act('soak','Ngâm bồn',{at:[-.42,.2,0],face:pi/2}),
 hoop:act('shoot','Ném bóng rổ',{back:1.9}),goalpost:act('kick','Sút bóng',{back:2.2}),monkeybars:act('hang','Đu thang'),treehouse:act('climb','Leo lên nhà cây'),
 treadmill:act('run','Chạy bộ'),
 bbq:act('use','Nướng đồ ăn',{arms:'cook'}),campfire:act('use','Sưởi ấm',{arms:'warm'}),stove:act('use','Nấu ăn',{arms:'cook'}),stovewood:act('use','Nấu ăn',{arms:'cook'}),
 bed_veg:act('use','Tưới rau',{arms:'pour'}),flowerbed:act('use','Tưới hoa',{arms:'pour'}),flowerround:act('use','Tưới hoa',{arms:'pour'}),greenhouse:act('use','Chăm cây',{arms:'pour'}),
 well:act('use','Múc nước',{arms:'pull'}),telescope:act('use','Ngắm sao',{arms:'look'}),sandbox:act('use','Xây lâu đài cát',{arms:'dig'}),snowman:act('use','Đắp người tuyết',{arms:'dig'}),
 fountain:act('use','Thả đồng xu',{arms:'toss'}),pond:act('use','Cho cá ăn',{arms:'toss'}),gaspump:act('use','Đổ xăng',{arms:'pour'}),mailbox:act('use','Mở thùng thư',{arms:'look'}),
 windmill:act('use','Ngắm cối xay',{arms:'wave'}),basketboat:act('soak','Chèo thuyền thúng',{at:[0,.02,-.08],row:1}),drums:act('use','Đánh trống',{arms:'drum'}),arcade:act('use','Chơi máy',{arms:'drum'}),pooltable:act('use','Chơi bida',{arms:'pull'}),
 ymoon:act('ride','Đu xích đu trăng',{at:[0,.52,.05],sit:'swing',on:0}),yfount:act('use','Thả xu ước nguyện',{arms:'toss'}),yfall:act('use','Cho cá chép ăn',{arms:'toss'}),yswan:act('use','Cho thiên nga ăn',{arms:'toss'}),ywish:act('use','Treo điều ước',{arms:'pull'})
};
// The little driver sits inside the cockpit at every size of the car.
export const driverFit=(id,scale)=>rides[id]?.fit?rides[id].fit*clamp(scale,30,300)/100:1;
export const canRide=id=>Object.hasOwn(rides,id),canAct=id=>Object.hasOwn(acts,id);
// What the button beside a piece says.
export function verbOf(id){
 const q=items[id],r=rides[id];
 if(r)return r.fly?'Bay thử':r.sit==='saddle'?'Cưỡi':r.sit==='push'?'Đẩy xe':r.sit==='bike'||r.sit==='kick'||r.sit==='board'?'Chạy xe':'Lái xe';
 return acts[id]?.say||spells[id]?.say||(q.lie?'Nằm nghỉ':q.seat?'Ngồi':'')
}

// ---- Arms and legs ------------------------------------------------------------
function limbs(actor,{hip=[0,0],knee=[0,0],arm=[0,0],out=.12,wide=.09,elbow=0,spine=0,nod=0,look=0,bob=0}){
 const j=actor.joints;
 if(j){j.spine.rotation.set(spine,0,0);j.spine.position.y=.5+bob}
 for(let i=0;i<2;i++){
  const s=i?1:-1;actor.limbs[i*2].rotation.set(hip[i],0,s*wide);if(j)j.knees[i].rotation.x=knee[i];
  actor.limbs[i*2+1].rotation.set(arm[i],0,s*out);actor.wrists?.[i]?.rotation.set(elbow,0,0)
 }
 actor.top.rotation.set(nod,look,0)
}
const both=v=>[v,v];
// Each way to hold on, from the time and how far the wheels have turned.
const holds={
 bike:(t,g)=>{const a=g.run*3,s=Math.sin(a),c=Math.cos(a);return {hip:[-.95-.42*s,-.95+.42*s],knee:[1-.42*c,1+.42*c],arm:both(-1.08),out:.2,spine:.16}},
 moto:()=>({hip:both(-1.12),knee:both(1.5),wide:.2,arm:both(-1.12),out:.24,spine:.14}),
 saddle:(t,g)=>({hip:both(-.92),knee:both(1),wide:.5,arm:both(-.82),out:.1,bob:Math.abs(Math.sin(g.run*3.4))*.05*g.gait,spine:.06}),
 drive:(t,g)=>({hip:both(-1.45),knee:both(1.3),arm:[-1.2-.1*g.steer,-1.2+.1*g.steer],out:.02,look:-g.steer*.25}),
 float:t=>({hip:both(-1.5),knee:both(1.9),wide:.4,arm:both(-.3),out:.7,look:Math.sin(t*.7)*.2}),
 wave:t=>({arm:[-.25,-2.6],out:.3+.2*Math.sin(t*5),look:Math.sin(t*.5)*.4}),
 board:(t,g)=>({hip:[-.22,.12],knee:both(.32),wide:.2,arm:[-.2,-.2],out:.75+.12*Math.sin(t*2),look:-.9,spine:.06}),
 kick:(t,g)=>{const s=Math.sin(g.run*2.4);return {hip:[-.05,s*.55*g.gait],knee:[.1,Math.max(0,s)*.5*g.gait],arm:both(-1.15),out:.02}},
 push:(t,g)=>{const s=Math.sin(g.run*4.6)*.55*g.gait;return {hip:[s,-s],knee:[Math.max(0,s)*.7,Math.max(0,-s)*.7],arm:both(-1.3),out:.05,spine:.12*g.gait}},
 swing:(t,g)=>{const s=Math.sin(g.rev*1.9)*g.gait;return {hip:both(-1.35-.2*s),knee:both(1.15+.5*s),arm:both(-.6),out:.55,spine:-.1*s}},
 hold:(t,g)=>({hip:both(-1.2),knee:both(1.2),wide:.3,arm:both(-1.05),out:.05}),
 grip:t=>({arm:both(-1.2),out:.2,look:Math.sin(t*.9)*.5}),
 lie:t=>({arm:[-2.7,0],out:.3,look:Math.sin(t*.5)*.2})
};
const arms={
 cook:t=>({arm:[-.5,-1.15+.22*Math.sin(t*6)],out:.1+.08*Math.cos(t*6),elbow:-.4,nod:.18}),
 warm:t=>({arm:both(-1.25+.06*Math.sin(t*2)),out:.12,elbow:-.1,nod:.1}),
 pour:t=>({arm:[-.2,-1.1+.16*Math.sin(t*1.8)],out:.12,spine:.18,nod:.2,look:Math.sin(t*.9)*.3}),
 pull:t=>{const s=Math.sin(t*3.2);return {arm:[-1.2+.5*s,-1.2-.5*s],out:.05,spine:.1+.06*s}},
 look:t=>({arm:both(-1.35),out:.02,elbow:-.7,spine:.12,nod:.05+.04*Math.sin(t)}),
 dig:t=>{const s=Math.sin(t*4);return {hip:both(-1.5),knee:both(2.1),arm:[-1+.3*s,-1-.3*s],out:.06,spine:.3,low:.3}},
 toss:t=>{const u=t%2.4/2.4;return {arm:[-.1,u<.25?-.6-u*6:u<.4?-2.1+(u-.25)*9:-.5],out:.14,nod:.08}},
 wave:t=>({arm:[-.1,-2.7],out:.25+.25*Math.sin(t*6),look:Math.sin(t*.6)*.3}),
 drum:t=>({arm:[-1.1+.28*Math.sin(t*11),-1.1-.28*Math.sin(t*11)],out:.12,elbow:-.35,nod:.12+.05*Math.sin(t*11)}),
 reach:t=>({arm:[-.1,-1.35+.08*Math.sin(t*5)],out:.05,spine:.12,nod:.12}),
 shake:t=>({arm:both(-1.25+.1*Math.sin(t*16)),out:.05,elbow:-.2,spine:.08}),
 taste:t=>({arm:[-.1,-1.7+.2*Math.sin(t*5)],out:.02,elbow:-1.2,nod:.08*Math.sin(t*10)}),
 hug:t=>({arm:both(-1.3),out:-.12+.03*Math.sin(t*4),elbow:-.4,spine:.14,look:.12*Math.sin(t*3)})
};
// One short movement of somebody who stands beside a piece.
export const gesture=(actor,name,t)=>limbs(actor,(arms[name]||arms.reach)(t));

// ---- One player outside ----------------------------------------------------------
export function playground(host){
 // host: home, level, hero, herd, bodies, size, storey(), ways(skip), ground(x,z),
 // roomy(x,z), paint, world, say(event) and shaken() after something has moved.
 let now=null,ball=null;
 const v=new T.Vector3(),q=new T.Quaternion(),e=new T.Euler(0,0,0,'YXZ'),m=new T.Matrix4(),n=new T.Matrix4(),one=new T.Vector3(1,1,1);
 const bodyOf=it=>host.bodies.get(it.n),scaleOf=it=>it.s/100;
 const tripOf=b=>b.userData.trip??={run:0,rev:0,gait:0,steer:0};
 function toys(){
  if(ball)return ball;
  const k=kit(3);k.ball(0,0,0,.13,.13,.13,0xe07a34,16);k.hoop(0,0,0,.131,.005,0x3b3a42);k.hoop(0,0,0,.131,.005,0x3b3a42,{lie:true});
  ball=new T.Mesh(k.finish(false).solid,host.paint.solid);ball.castShadow=true;ball.visible=false;host.world.add(ball);return ball
 }
 // From the middle of a piece to the world.
 const world=(it,x,y,z)=>{const a=it.r*pi/180,s=scaleOf(it),c=Math.cos(a),d=Math.sin(a);return {x:it.x+(x*c+z*d)*s,y:it.y+host.ground(it.f,it.x,it.z)+y*s,z:it.z+(z*c-x*d)*s}};
 // `show` lets a buyer see somebody on it while it stays where it is.
 function start(it,{show=false}={}){
  const r=rides[it.id],a=acts[it.id],b=bodyOf(it),hero=host.hero;if(!hero||!b||!r&&!a)return false;
  stop();hero.path=[];hero.then=null;hero.rest={it,lie:false,play:true};hero.f=it.f;
  if(r){now={kind:'ride',show,it,r,b,x:it.x,z:it.z,yaw:it.r*pi/180,v:0,stick:null,path:[],alt:0,up:0,lean:0,spool:0,land:null,since:0,was:{x:it.x,z:it.z,r:it.r,f:it.f,y:it.y}};b.rotation.order='YXZ';b.userData.trip={run:0,rev:0,gait:0,steer:0}}
  else{if(show){const g=gate(it);Object.assign(hero,{x:g.x,z:g.z})}now={kind:'act',it,a,b,since:0,count:0,beat:-1};tripOf(b);if(a.do==='shoot'||a.do==='kick')toys().visible=true}
  if(r?.fit){now.before=hero.actor.a.scale.clone();now.fit=driverFit(it.id,it.s);hero.actor.a.scale.multiplyScalar(now.fit)}
  host.shaken(true);return true
 }
 // Leave everything as it stands. A vehicle stays where it was driven.
 function stop(){
  if(!now)return null;const old=now;now=null;if(ball)ball.visible=false;
  for(const p of host.herd)delete p.seat;
  if(host.hero?.rest?.play)host.hero.rest=null;
  if(old.before&&host.hero)host.hero.actor.a.scale.copy(old.before);
  if(old.show){old.b.rotation.set(0,old.it.r*pi/180,(old.it.t||0)*pi/180);delete old.b.userData.trip;stir(old.b,0)}
  else if(old.foreign)old.b.removeFromParent();
  else if(old.kind==='ride'){
   const {it,b}=old;Object.assign(it,{x:Math.round(old.x*20)/20,z:Math.round(old.z*20)/20,r:(Math.round(old.yaw*180/pi)%360+360)%360,y:0});delete it.t;
   b.rotation.set(0,it.r*pi/180,0);old.moved=Math.hypot(it.x-old.was.x,it.z-old.was.z)>.2||Math.abs(turn((it.r-old.was.r)*pi/180))>.15
  }else easing.add(old.b);
  host.shaken(true);return old
 }
 // Swings come to rest by themselves after their rider has left.
 const easing=new Set();
 function settle(dt){
  for(const b of easing){const g=b.userData.trip;if(!g||now?.b===b){easing.delete(b);continue}g.gait*=Math.exp(-dt*1.6);g.rev+=dt*(b.userData.it?.id==='roundabout'?g.gait:1);if(g.gait<.02){g.gait=0;easing.delete(b)}stir(b,g.at||0)}
  return easing.size>0
 }
 // ---- Driving ------------------------------------------------------------------
 // How many of the corners would stand in something.
 function hits(d,x,z,yaw){
  const s=scaleOf(d.it),it=items[d.it.id],w=it.w*s*.4,l=it.d*s*.44,c=Math.cos(yaw),k=Math.sin(yaw),wide=it.w*s>.8,ways=host.ways(d.it);let n=0;
  for(const [a,b] of [[0,0],[w,l],[-w,l],[w,-l],[-w,-l],[0,l],[0,-l]]){const X=x+a*c+b*k,Z=z+b*c-a*k;if(!ways.free(0,X,Z)||wide&&host.roomy(X,Z))n++}
  return n
 }
 function drive(d,dt){
  const {r}=d,g=d.b.userData.trip,air=!!r.fly;let want=d.show?{x:Math.sin(d.yaw)*.6,z:Math.cos(d.yaw)*.6}:d.land?null:d.stick;d.since+=dt;
  if(want&&!d.land)d.path=[];
  if(!want&&d.path.length){
   const p=d.path[0],dx=p.x-d.x,dz=p.z-d.z,far=Math.hypot(dx,dz),last=d.path.length===1;
   if(far<(last?.3:.6)){d.path.shift();d.stuck=0}else{const k=last?Math.min(1,.25+far/1.6):1;want={x:dx/far*k,z:dz/far*k}}
  }
  const power=want?Math.min(1,Math.hypot(want.x,want.z)):0,off=power>.05?turn(Math.atan2(want.x,want.z)-d.yaw):0,rate=clamp(off*2.2,-1,1)*r.turn*(.35+.65*Math.min(1,d.v/1.5));
  if(power>.05)d.yaw=turn(d.yaw+(Math.abs(rate*dt)>Math.abs(off)?off:rate*dt));
  const top=air&&d.up<.5?0:rideSpeed[d.it.id]*power*Math.max(.18,Math.cos(clamp(off,-1.5,1.5)));d.v+=(top-d.v)*(1-Math.exp(-dt*(top>d.v?2.4:4.5)));if(d.v<.02&&!power)d.v=0;
  const step=d.v*dt,dx=d.show?0:Math.sin(d.yaw)*step,dz=d.show?0:Math.cos(d.yaw)*step;
  if(d.span){
   // Follow the found path up to the bridge, then the centre line. Unlike yard
   // collisions, the strip over the gap has no cells in either home's grid.
   const p=d.path[0];
   if(p){const x=p.x-d.x,z=p.z-d.z,k=Math.min(1,step/(Math.hypot(x,z)||1));d.x+=x*k;d.z+=z*k}
  }else if(air){const lot=host.lot(),X=lot.w/2+9,Z=lot.d/2+9;d.x=clamp(d.x+dx,-X,X);d.z=clamp(d.z+dz,-Z,Z)}
  else if(step&&!d.show){
   const was=hits(d,d.x,d.z,d.yaw),ok=(x,z)=>{const h=hits(d,x,z,d.yaw);return !h||h<=was&&was>0&&h<7};
   if(ok(d.x+dx,d.z+dz)){d.x+=dx;d.z+=dz;d.stuck=0}
   else{
    // Slide along a fence instead of stopping dead.
    if(ok(d.x+dx,d.z))d.x+=dx;else if(ok(d.x,d.z+dz))d.z+=dz;else{if(d.v>1.6)host.say('bump');d.v*=.2}
    d.v*=.94;d.stuck=(d.stuck||0)+dt;if(d.stuck>1.2)d.path=[]
   }
  }
  // Take off, cruise above the roofs, and come down once over the clearing.
  const high=!air||d.land&&!d.path.length?0:d.show?.7:r.fly+host.tall();d.up+=((high?1:0)-d.up)*(1-Math.exp(-dt*1.4));
  const lift=high-d.alt;d.alt+=clamp(lift,-dt*2.6,dt*2.6)*Math.min(1,.25+Math.abs(lift));if(d.alt<.03&&!high)d.alt=0;
  d.spool+=((d.land&&d.alt<.2?0:1)-d.spool)*(1-Math.exp(-dt*2.2));
  g.run+=step/scaleOf(d.it);g.rev+=dt*3.4*(air?d.spool:.25+.75*Math.min(1,d.v));g.gait+=(Math.min(1,d.v/1.1)-g.gait)*(1-Math.exp(-dt*8));g.steer+=(clamp(off,-1,1)*Math.min(1,power*2)-g.steer)*(1-Math.exp(-dt*6));
  d.lean+=((r.lean?-1:air?-.7:.12)*g.steer*Math.min(1,d.v/3)*.3-d.lean)*(1-Math.exp(-dt*7));
  const floor=host.ground(d.show?d.it.f:0,d.x,d.z)+(d.show?d.it.y:0),shake=air?Math.sin(d.since*1.6)*.05*d.up:Math.sin(g.run*7)*.008*Math.min(1,d.v);
  d.b.position.set(d.x,floor+d.alt+shake,d.z);d.b.rotation.set(air?.12*d.v/rideSpeed[d.it.id]*d.up:(top-d.v)*-.012,d.yaw,d.lean);stir(d.b,d.since);
  const hero=host.hero,s=scaleOf(d.it),[x,y,z]=r.at,stand=['board','kick','push','wave'].includes(r.sit),a=hero.actor.a;
  v.set(x*s,y*s-(stand?0:.26*(d.fit||1)),z*s).applyEuler(d.b.rotation).add(d.b.position);a.position.copy(v);
  if(r.sit==='push')a.position.y=floor;
  e.set(d.b.rotation.x,d.yaw+(r.sit==='board'?pi/2:0),d.b.rotation.z,'YXZ');a.rotation.copy(e);
  limbs(hero.actor,holds[r.sit](d.since,g));
  Object.assign(hero,{x:d.x,z:d.z,y:d.alt,yaw:d.yaw,f:d.show?d.it.f:0});
  if(d.span&&!d.path.length){
   const {n,then}=d.span;d.span=null;d.v=0;then(n)
  }
  if(d.land&&!d.path.length&&d.alt===0){const fn=d.land;d.land=null;fn()}
 }
 // The nearest place where the whole vehicle fits.
 function berth(d){
  const lot=host.lot(),fits=(x,z)=>Math.abs(x)<lot.w/2-.1&&Math.abs(z)<lot.d/2-.1&&!hits(d,x,z,d.yaw);
  for(let ring=0;ring<26;ring++)for(let i=0;i<Math.max(1,ring*6);i++){const a=i/Math.max(1,ring*6)*tau,x=d.x+Math.sin(a)*ring*.5,z=d.z+Math.cos(a)*ring*.5;if(fits(x,z))return {x,z}}
  return {x:d.was.x,z:d.was.z}
 }
 // Park, then call back. What flies looks for a clearing first.
 function park(then){
  if(now?.kind!=='ride'){then();return}
  now.stick=null;const at=berth(now);
  if(!now.r.fly){if(Math.hypot(at.x-now.x,at.z-now.z)<1.2){now.x=at.x;now.z=at.z}now.v=0;then();return}
  now.path=[at];now.land=then
 }
 function cross(n,then){
  const d=now;if(d?.kind!=='ride'||d.show||d.span||d.land)return false;
  const entry={f:0,x:n.from-n.side*1.65,z:n.z};
  const route=d.r.fly?{points:[entry],arrived:true}:host.ways(d.it).path({f:0,x:d.x,z:d.z},entry);
  if(!route?.arrived||route.points.some(p=>p.f))return false;
  d.stick=null;d.span={n,then};d.path=[...route.points,{x:n.from,z:n.z},{x:n.to+n.side*2.4,z:n.z}];
  return true
 }
 function driveTo(x,z){
  if(now?.kind!=='ride'||now.span||now.land)return false;now.stick=null;
  if(now.r.fly){now.path=[{x,z}];return true}
  const p=host.ways(now.it).path({f:0,x:now.x,z:now.z},{f:0,x,z});if(!p)return false;
  now.path=p.points.slice(1);if(!now.path.length)now.path=[{x,z}];return true
 }
 // ---- Playing --------------------------------------------------------------------
 function place(it,x,y,z,yaw=0,o={}){const hero=host.hero,p=world(it,x,y,z),a=hero.actor.a;a.position.set(p.x,p.y,p.z);hero.yaw=it.r*pi/180+yaw;a.rotation.set(o.tilt||0,hero.yaw,0,'YXZ');Object.assign(hero,{x:p.x,z:p.z,y:p.y})}
 const throwBall=(it,x,y,z)=>{const p=world(it,x,y,z);ball.position.set(p.x,p.y,p.z)};
 const mix=(a,b,u)=>a+(b-a)*u,soft=u=>u*u*(3-2*u);
 // Walk a list of [seconds, x, y, z, how] and say where somebody is.
 function along(list,t){
  let i=0;while(i<list.length-2&&t>=list[i+1][0])i++;
  const a=list[i],b=list[i+1],u=clamp((t-a[0])/(b[0]-a[0]),0,1);return {x:mix(a[1],b[1],u),y:mix(a[2],b[2],u),z:mix(a[3],b[3],u),how:a[4],dx:b[1]-a[1],dz:b[3]-a[3],u}
 }
 const slideRun=[[0,0,0,-1.16,'climb'],[1.7,0,1.16,-.62,'sit'],[2.3,0,1.16,-.36,'sit'],[2.7,0,.72,.18,'slip'],[3.1,0,.2,.86,'slip'],[3.5,0,0,1.34,'stand'],[4,.78,0,1.1,'walk'],[5.3,.78,0,-1.1,'walk'],[5.8,0,0,-1.16,'walk'],[5.9,0,0,-1.16,'climb']];
 const climbRun=[[0,0,0,1.5,'climb'],[1.9,0,1.72,1.1,'climb'],[2.4,.1,1.72,.72,'stand'],[999,.1,1.72,.72,'stand']];
 const beat=(n,name)=>{if(now.beat!==n){now.beat=n;host.say(name)}};
 function play(d,dt,t){
  const {it,a,b}=d,hero=host.hero,g=tripOf(b),s=scaleOf(it),walk=Math.sin(t*9)*.5;d.since+=dt;const u=d.since;g.at=t;
  if(a.do==='ride'){
   g.gait+=(1-g.gait)*(1-Math.exp(-dt*1.4));g.rev+=dt*(it.id==='roundabout'?g.gait:1);
   const part=b.userData.moves[a.on]?.userData.part;
   const seat=(actor,at,face,sitting)=>{
    v.set(at[0],at[1],at[2]);q.setFromAxisAngle(one.set(0,1,0),face||0);one.set(1,1,1);
    m.compose(v,q,one);if(part)m.premultiply(n.copy(part.base).invert()).premultiply(pose(n,part,t,g));
    b.updateMatrixWorld();m.premultiply(b.matrixWorld);m.decompose(v,q,one);actor.position.copy(v);actor.quaternion.copy(q);one.set(1,1,1);if(sitting)actor.position.addScaledVector(new T.Vector3(0,1,0).applyQuaternion(q),-.26)
   };
   stir(b,t);const sitting=!['grip','lie'].includes(a.sit),actor=hero.actor.a;seat(actor,a.at,a.face,sitting);
   if(a.sit==='lie'){q.setFromAxisAngle(new T.Vector3(1,0,0),-pi/2);actor.quaternion.multiply(q);actor.translateY(-.55)}
   Object.assign(hero,{x:it.x,z:it.z,y:actor.position.y});limbs(hero.actor,holds[a.sit](t,g));
   // A pet takes the other end.
   const mate=a.mate&&host.herd[0];if(mate){mate.path=[];mate.seat=true;seat(mate.rig,a.mate,(a.face||0)+pi,false);mate.rig.position.y-=mate.foot;Object.assign(mate,{x:mate.rig.position.x,z:mate.rig.position.z,yaw:0})}
   return
  }
  if(a.do==='bounce'){
   const k=u*2.9,h=Math.abs(Math.sin(k)),n=Math.floor(k/pi),spin=n%3===2?(k/pi-n)*tau:0;beat(n,'bounce');
   place(it,.1*Math.sin(u),.64+h*(.55+.25*(n%3))/s,.1*Math.cos(u),spin);limbs(hero.actor,{hip:n%3===1?both(-1.2*h):both(0),knee:n%3===1?both(1.4*h):both(.3*(1-h)),wide:n%3===0?.1+.5*h:.1,arm:both(-.3-2.3*h),out:.2+.4*h})
  }else if(a.do==='slide'||a.do==='climb'){
   const list=a.do==='slide'?slideRun:climbRun,p=along(list,a.do==='slide'?u%5.8:u),c=Math.sin(u*9)*.5;if(a.do==='slide'&&p.how==='slip')beat(Math.floor(u/5.8),'slide');
   if(p.how==='climb'){place(it,p.x,p.y,p.z,a.do==='climb'?pi:0);limbs(hero.actor,{hip:[-.5-c,-.5+c],knee:[.7+c,.7-c],arm:[-1.9+c,-1.9-c],out:.05})}
   else if(p.how==='sit'||p.how==='slip'){place(it,p.x,p.y+.04-.26/s,p.z,0,{tilt:p.how==='slip'?-.35:0});limbs(hero.actor,{hip:both(-1.35),knee:both(p.how==='slip'?.15:.6),arm:both(p.how==='slip'?-2.7:-.4),out:.5})}
   else if(p.how==='walk'){place(it,p.x,p.y,p.z,Math.atan2(p.dx,p.dz));limbs(hero.actor,{hip:[walk,-walk],arm:[-walk,walk]})}
   else{place(it,p.x,p.y,p.z,0);limbs(hero.actor,a.do==='climb'?arms.wave(t):{arm:both(-2.6),out:.4})}
  }else if(a.do==='swim'){
   const k=u*.75,x=1.15*Math.cos(k),z=.55*Math.sin(k),yaw=Math.atan2(-1.15*Math.sin(k),.55*Math.cos(k)),c=u*4;
   place(it,x,.1/s,z,yaw,{tilt:1.42});host.hero.actor.a.translateY(-.6);host.hero.actor.a.position.y+=.03*Math.sin(u*2);limbs(hero.actor,{hip:[.25*Math.sin(c*2),-.25*Math.sin(c*2)],arm:[-pi/2-1.4*Math.sin(c),-pi/2+1.4*Math.sin(c)],out:.15,nod:-.6});beat(Math.floor(u/2.4),'swim')
  }else if(a.do==='soak'){
   place(it,a.at[0],a.at[1],a.at[2]+(a.row?0:0),a.face||0);host.hero.actor.a.position.y+=.012*Math.sin(u*1.6);
   if(a.row){b.rotation.y=it.r*pi/180+Math.sin(u*.8)*.25;b.rotation.z=Math.sin(u*1.7)*.05;hero.actor.a.rotation.y=b.rotation.y}
   const c=Math.sin(u*2.6);limbs(hero.actor,a.row?{hip:both(-1.5),knee:both(1.6),wide:.3,arm:[-.9+.45*c,-.9-.45*c],out:.12}:{hip:both(-1.5),knee:both(.5),arm:both(-.25+.1*Math.sin(u)),out:.95,nod:-.12,look:Math.sin(u*.5)*.3});if(!a.row)beat(Math.floor(u/3),'swim')
  }else if(a.do==='shoot'){
   const T0=2.7,n=Math.floor(u/T0),w=u%T0,miss=n%4===3,back=a.back;place(it,0,0,back,pi);
   const up=clamp((w-.5)/.45,0,1);limbs(hero.actor,{hip:both(w<.55?-.35:0),knee:both(w<.55?.6:0),arm:both(w<1.6?-1.1-1.7*soft(up):-.4),out:.04,nod:-.2,bob:w<.55?-.05:0});if(w>.75&&w<1.05)hero.actor.a.position.y+=.22*Math.sin((w-.75)/.3*pi);
   if(w<.95)throwBall(it,0,.85+.55*up,back-.32);
   else if(w<1.7){const k=(w-.95)/.75;throwBall(it,miss?.2*k:0,mix(1.45,1.98,k)+1.1*Math.sin(k*pi),mix(back-.32,.1,k))}
   else if(w<2.05){const k=(w-1.7)/.35;if(!miss)beat(n,'score');throwBall(it,miss?.2+.5*k:0,1.98-1.85*k*k,miss?.1+.7*k:.1)}
   else{const k=(w-2.05)/.65;throwBall(it,miss?.7*(1-k):0,.13+.5*Math.abs(Math.sin(k*pi*1.5))*(1-k*.5)+.72*k*k,mix(miss?.8:.1,back-.32,k))}
   ball.rotation.x-=dt*6
  }else if(a.do==='kick'){
   const T0=2.6,n=Math.floor(u/T0),w=u%T0,back=a.back,aim=[-.8,.7,.1,-.45,.95][n%5],high=[.3,1.1,.8,1.25,.4][n%5],run=clamp((w-.35)/.5,0,1);
   place(it,0,0,back-.55*run+.55*clamp((w-1.7)/.7,0,1),pi);const kick=w>.75&&w<1.15?Math.sin((w-.75)/.4*pi):0;limbs(hero.actor,{hip:[kick?.2:walk*(run>0&&run<1?1:0),-1.3*kick-walk*(run>0&&run<1?1:0)],arm:[-.6*kick,.6*kick],out:.2+.3*kick});if(w>1.4&&w<2.3)limbs(hero.actor,{arm:both(-2.7),out:.35});
   const from=back-.95;if(w<.95)throwBall(it,0,.13,from);else if(w<1.45){const k=(w-.95)/.5;throwBall(it,aim*k,mix(.13,high,Math.sin(k*pi/2)),mix(from,-.1,k))}else if(w<1.8){beat(n,'score');const k=(w-1.45)/.35;throwBall(it,aim,Math.max(.13,high-1.6*k*k),-.1+.1*k)}else{const k=(w-1.8)/.8;throwBall(it,aim*(1-k),.13,mix(0,from,soft(clamp(k*1.1,0,1))))}
   ball.rotation.x-=dt*7
  }else if(a.do==='hang'){
   const k=Math.sin(u*.55),c=Math.sin(u*3.4);place(it,k*.82,.62/s,0,Math.cos(u*.55)>0?pi/2:-pi/2);limbs(hero.actor,{hip:[.3*c,-.3*c],knee:both(.35),arm:[-pi+.25*c,-pi-.25*c],out:.04})
  }else if(a.do==='run'){
   const c=Math.sin(u*10);place(it,0,.16,.08,pi*0);limbs(hero.actor,{hip:[.75*c,-.75*c],knee:[Math.max(0,c)*1,Math.max(0,-c)*1],arm:[-.6*c-.3,.6*c-.3],elbow:-1.1,spine:.1,bob:.03*Math.abs(c)})
  }else{
   // Stand in front of it, or beside it when something is in the way.
   const p=arms[a.arms](t);if(d.stand===undefined)d.stand=Math.atan2(it.x-hero.x,it.z-hero.z);
   hero.yaw=d.stand;hero.actor.a.position.set(hero.x,host.ground(hero.f,hero.x,hero.z)-(p.low||0),hero.z);hero.actor.a.rotation.set(0,hero.yaw,0);limbs(hero.actor,p);beat(Math.floor(u/2.6),a.arms)
  }
 }
 // Where somebody should stand to begin.
 function gate(it){const a=acts[it.id],p=footprint(it),r=rides[it.id],f=a?.back??(a?.do==='use'||a?.do==='climb'?p.d+.38:0);if(r?.sit==='push')return world(it,0,0,r.at[2]);return f?world(it,0,0,f/(a?.back?1:scaleOf(it))):{x:it.x,z:it.z}}
 return {
  start,stop,park,driveTo,cross,settle,
  get now(){return now},get busy(){return now||easing.size>0},
  // The wheels, the ball and the seats that move without the rest of the home.
  loose:()=>[now?.b,ball?.visible&&ball,...easing].filter(Boolean),
  stick(x,z){if(now?.kind==='ride'&&!now.land&&!now.span)now.stick=x||z?{x,z}:null},
  frame(dt,t){if(!now)return false;host.hero.actor.animated&&host.hero.actor.animate(t);now.kind==='ride'?drive(now,dt):play(now,dt,t);return true},
  end(){stop();easing.clear();if(ball){ball.geometry.dispose();ball.removeFromParent();ball=null}},
  gate
 }
}
