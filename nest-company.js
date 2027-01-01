import {companionMotion,walkingLook} from './nest-companions.js?v=0d1ad2426ba9';
import * as T from './three.module.min.js?v=0d1ad2426ba9';
import {animatePet,petBounds} from './pets.js?v=0d1ad2426ba9';
import {items} from './nest-data.js?v=0d1ad2426ba9';
import {model} from './nest-models.js?v=0d1ad2426ba9';
import {grade} from './nest-fine.js?v=0d1ad2426ba9';
import {bodyOf,stir} from './nest-motion.js?v=0d1ad2426ba9';
import {person,sunlit} from './nest-paint.js?v=0d1ad2426ba9';
import {capacity,occupied,vehicleAt} from './nest-seats.js?v=0d1ad2426ba9';
import {canRide,driverFit,acts,grounded,limbs,takeSeat} from './nest-play.js?v=0d1ad2426ba9';
import {restFit} from './nest-fit.js?v=0d1ad2426ba9';
import {stepOf,stepUnder} from './nest-work.js?v=0d1ad2426ba9';
import {openAt,opening} from './nest-open.js?v=0d1ad2426ba9';
import {breathe,doze,easer,joints,repose,rock,rocked,rocks,tuckIn} from './nest-body.js?v=0d1ad2426ba9';
import {handOver} from './nest-props.js?v=0d1ad2426ba9';
import {carry,liftAt} from './nest-lift.js?v=0d1ad2426ba9';
// The other players: in this home and in the homes beside it. nest-meet.js says
// who comes, where they are and when they leave. Here they get a body that walks,
// sits, rides and plays just as its owner does on another screen.
const turn=a=>Math.atan2(Math.sin(a),Math.cos(a)),fine=v=>Math.round(v*1000)/1000,size=.72;
// What somebody looks like now, as plain numbers: the kind (0 on foot, 1 sitting,
// 2 lying, 3 busy with something), the floor, the place and the way they face.
// Busy people add how the body is turned, how every joint is bent, and the
// vehicle they are on, with its stars.
export function poseOf(hero,now){
 const {actor,rest}=hero,a=actor.a,busy=now||(hero.gesture||hero.dance)&&!hero.path.length;
 if(!busy){
  const it=rest?.it;
  return {p:[rest?rest.lie?2:1:0,hero.f,hero.x,hero.y,hero.z,turn(hero.yaw)].map(fine),it:it&&rest.seat!==undefined?[it.id,it.c,it.s,fine(it.x),fine(it.z),rest.seat]:null}
 }
 const p=[3,hero.f,...a.position.toArray(),turn(hero.yaw),...a.quaternion.toArray(),...joints(actor).map(([o,k])=>o[k])];
 if(!now)return {p:p.map(fine),it:null};
 if(!now.b)return null;
 const {it,b}=now,{run,rev,gait,steer}=b.userData.trip,was=now.foreign?{x:999,z:999}:now.was||it,r=b.rotation;
 return {p:[...p,...b.position.toArray(),r.x,turn(r.y),r.z,run,rev,gait,steer].map(fine),it:[it.id,it.c,it.s,fine(was.x),fine(was.z),...now.seat===undefined?[]:[now.seat,...canRide(it.id)?[b.userData.star||0]:[]]]}
}
// The name over somebody's head, as wide as the name.
function tag(text){
 const el=document.createElement('canvas'),g=el.getContext('2d'),font='800 60px Nunito,sans-serif';g.font=font;
 el.width=Math.ceil(g.measureText(text).width||200)+56;el.height=92;g.font=font;
 g.fillStyle='#fffcf3';g.strokeStyle='#2f2461';g.lineWidth=5;g.beginPath();g.roundRect(4,4,el.width-8,84,40);g.fill();g.stroke();
 g.fillStyle='#2f2461';g.textAlign='center';g.textBaseline='middle';g.fillText(text,el.width/2,50);
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,fog:false,toneMapped:false}));s.userData.wide=el.width/92*.36;s.scale.set(s.userData.wide,.36,1);s.raycast=()=>{};s.renderOrder=5;return s
}
// Nearer than six steps the name keeps the size it has on the screen there, so a
// friend who stands close by is not hidden behind it.
function hang(sign,x,y,z,lens){
 const size=lens?Math.min(1,Math.max(.14,Math.hypot(lens.x-x,lens.y-y,lens.z-z)/6)):1;
 sign.position.set(x,y-.18*(1-size),z);sign.scale.set(sign.userData.wide*size,.36*size,1)
}
const body=26,most=36,angles=new Set([5,29,30,31]);
// Between two messages: halfway there is halfway in every number.
export function between(a,b,u){
 if(a.length!==b.length||a[0]!==b[0])return b;
 const out=b.map((v,i)=>i<2?v:angles.has(i)?a[i]+turn(v-a[i])*u:a[i]+(v-a[i])*u);
 if(b[0]===3){
  const s=a[6]*b[6]+a[7]*b[7]+a[8]*b[8]+a[9]*b[9]<0?-1:1;let l=0;
  for(let i=6;i<10;i++){out[i]=a[i]+(b[i]*s-a[i])*u;l+=out[i]**2}
  l=Math.sqrt(l)||1;for(let i=6;i<10;i++)out[i]/=l
 }
 return out
}
// host: world, extras, low, cpu, paint, kit(), bodies, home(), lane, shown(f),
// ridden(), lens() where the camera is, changed() when a body comes or goes, and parked()
// when a vehicle is free again.
export function company(host){
 const {world,extras,low,cpu,paint}=host,crowd=new Map(),room=cpu?2:low?4:8;
 let here='',on=false;
 // Where the home that somebody is in stands, seen from the home in the middle.
 const offset=at=>at===here?{x:0,z:0}:(n=>n&&{x:n.x,z:n.dz})(host.lane.list.find(n=>n.id===at));
 const usable=(p,it)=>Array.isArray(p)&&(p[0]===3?p.length===body||p.length===most&&!!it&&Object.hasOwn(items,it[0]):p.length===6);
 function closeTap(q){
  if(!q.it||acts[q.it[0]]?.do!=='wash'||q.at!==here)return;
  const it=host.home().items.find(it=>occupied(q.it,q.to?.[1],it.id,it.x,it.z,it.f)),b=it&&host.bodies.get(it.n);
  if(b&&host.ridden()!==b){delete b.userData.trip;stir(b,0)}
 }
 function undress(q,evict=false){
  if(!evict)closeTap(q);tidy(q);if(q.actor){handOver(q.actor);tuckIn(q.actor,null)}
  if(q.root){host.kit().clear(q.root);q.root.removeFromParent()}
  if(q.sign){q.sign.material.map.dispose();q.sign.material.dispose();q.sign.removeFromParent()}
  unride(q);q.root=q.actor=q.sign=q.dog=q.steps=q.ease=q.pose=null;host.changed()
 }
 // The piece itself stays where it was. Only its owner says that it stands elsewhere
 // now (`parked` in nest-meet.js): a place guessed here would no longer match theirs.
 function unride(q){
  const w=q.ride;if(!w)return;
  w.b.removeFromParent();q.ride=null;host.parked()
 }
 // What somebody takes along while they are busy: the step under their feet, the
 // real cup or teddy in their hands and the cupboard that stands open.
 function tidy(q){
  still(q);const w=q.work;if(!w)return;
  w.open?.(null);if(w.hidden)w.hidden.visible=w.hidden.userData.show!==false;q.work=null;if(q.actor)stepUnder(q.actor,0,paint);host.changed()
 }
 // The rocking chair under somebody.
 function sway(q,a,t){
  if(q.at!==here||!q.it||!rocks(q.it[0]))return false;
  const it=host.home().items.find(it=>occupied(q.it,q.to[1],it.id,it.x,it.z,it.f)),b=it&&host.bodies.get(it.n);if(!b)return false;
  if(q.chair!==b){still(q);q.chair=b;host.changed()}
  rock(b,a,t-q.lain);return true
 }
 function still(q){if(q.chair){rocked(q.chair);q.chair=null;host.changed()}}
 function busyWith(q,dt){
  const id=q.it?.[0],a=q.now.length===most&&!canRide(id)?acts[id]:null,it=a&&q.at===here&&q.fixture?.it||null,b=it&&host.bodies.get(it.n);
  if(q.work&&(q.work.b!==b||q.work.it!==it))tidy(q);
  if(b&&!q.work){q.work={it,b,since:0,open:a.do==='use'?opening(it,host):null,hidden:a.hold?b:null};host.changed()}
  const w=q.work;
  if(w){
   // Whoever sits at the desk (the first leg is bent) needs no step.
   w.since+=dt;w.open?.(openAt(a,w.since));if(w.hidden)w.hidden.visible=false;
   if(stepUnder(q.actor,q.now[14]<-1?0:stepOf(host.home(),it,a),paint))host.changed()
  }
  if(handOver(q.actor,a?.prop,paint,a?.hold&&it||null))host.changed()
 }
 // Dressing somebody takes a phone longer than one frame, so it goes in steps.
 function* build(q){
  const kit=host.kit();q.root=new T.Group();q.root.visible=false;world.add(q.root);
  const actor=yield* kit.chefSteps(q.root,q.hero,walkingLook(q.look),'',true,false,null,'kitchen');
  actor.a.scale.multiplyScalar(size);q.scale=actor.a.scale.clone();person(actor.a);if(!low)sunlit(actor.a);yield;
  if(q.pet&&(!low||!cpu)){const rig=kit.petModel(q.root,...q.pet),b=petBounds(rig),s=.62/Math.max(.4,b.max.y-b.min.y||1);person(rig);if(!low)sunlit(rig);rig.scale.multiplyScalar(s);q.dog={rig,id:q.pet[0],foot:b.min.y*s,x:null,z:0,y:0,yaw:0};yield}
  if(!cpu){q.sign=tag(q.name);q.sign.visible=false;extras.add(q.sign)}
  q.actor=actor;q.fresh=true;host.changed()
 }
 function enter(who){
  const old=crowd.get(who.id),q=old||{id:who.id,to:null,from:null,at:null,heard:0,span:.15};
  if(old&&JSON.stringify([old.hero,old.look,old.pet,old.name])!==JSON.stringify([who.hero,who.look,who.pet,who.name]))undress(old);
  const was=old&&offset(old.at),is=offset(who.at),shift=was&&is?{x:was.x-is.x,z:was.z-is.z}:null;
  Object.assign(q,{name:who.name,hero:who.hero,look:who.look,pet:who.pet,at:who.at});crowd.set(who.id,q);
  // Over a bridge they walk on from where they are, in the numbers of the next home.
  if(q.now&&shift){q.now=q.now.slice();q.now[2]+=shift.x;q.now[4]+=shift.z}else q.now=null;
  q.to=null;move(who.id,who.p,who.it)
 }
 function move(id,p,it){
  const q=crowd.get(id);if(!q||!usable(p,it))return;
  const t=performance.now();q.span=Math.min(.26,Math.max(.09,(t-q.heard)/1000))+.02;q.heard=t;
  // Somebody who goes upstairs by a button, or was out of sight, is simply there.
  if(q.it&&(!it||!occupied(it,p[1],q.it[0],q.it[3],q.it[4],q.to?.[1])))closeTap(q);
  q.from=q.now&&Math.hypot(q.now[2]-p[2],q.now[3]-p[3],q.now[4]-p[4])<5?q.now:p;q.to=p;q.it=it||null;q.since=0
 }
 function leave(id){const q=crowd.get(id);if(q){undress(q);crowd.delete(id)}}
 // The piece of this home that somebody uses, matched once per floor and position
 // and not once per animation frame.
 function fixtureOf(q){
  const list=q.at===here&&host.home().items,old=q.fixture,[id,,,x,z]=q.it,f=q.to[1];
  if(!list)return q.fixture=null;
  if(old&&old.list===list&&old.id===id&&old.f===f&&old.x===x&&old.z===z&&old.it&&host.bodies.has(old.it.n))return old;
  let it=list.find(v=>v.id===id&&v.f===f&&Math.abs(x-v.x)<.01&&Math.abs(z-v.z)<.01);
  // The owner knows where it stood. This copy of the home is behind, so it follows:
  // otherwise the old one stays in the yard and somebody else could drive it.
  if(!it&&q.id===here&&driver(q)&&Math.abs(x)<900){
   it=vehicleAt(list,id,x,z,v=>host.ridden()!==host.bodies.get(v.n)&&![...crowd.values()].some(o=>o!==q&&o.at===here&&o.it&&occupied(o.it,o.to?.[1],v.id,v.x,v.z,v.f)));
   if(it){Object.assign(it,{x,z});host.parked()}
  }
  return q.fixture={list,id,f,x,z,it}
 }
 // The vehicle under somebody. The one that is parked here stays hidden meanwhile.
 function drive(q,p,o,t){
  const [id,c,s,,,,star=0]=q.it,ride=canRide(id);
  // Only the driver draws a vehicle. A passenger sends their own seated pose.
  if(ride&&q.it[5]>0){unride(q);return}
  const real=fixtureOf(q)?.it,b=real&&host.bodies.get(real.n);
  if(!ride){
   // A swing or a wheel goes round here as well.
   if(b&&host.ridden()!==b){b.userData.trip={run:p[32],rev:p[33],gait:p[34],steer:p[35]};stir(b,t)}
   if(b&&q.it.length===6&&acts[id]?.do==='ride')takeSeat(q.actor.a,b,id,q.it[5],driverFit(id,s));
   unride(q);return
  }
  const key=[id,c,s,star].join(':');
  if(q.ride?.key!==key){
   unride(q);const g=model(id,Number.isInteger(c)?c:0,grade(low),false,star);if(g.wait)return;
   q.ride={key,b:bodyOf(g,key=>key==='glass'?paint.glass:paint.solid,{plain:true}),real:null,it:null};q.ride.b.rotation.order='YXZ';q.ride.b.scale.setScalar(Math.min(300,Math.max(30,s))/100);world.add(q.ride.b);host.changed()
  }
  const w=q.ride,taken=b&&host.ridden()!==b?b:null;if(taken!==w.real){w.real=taken;w.it=taken?real:null;host.parked()}
  w.b.visible=q.root.visible;w.b.position.set(p[26]+o.x,p[27],p[28]+o.z);w.b.rotation.set(p[29],p[30],p[31]);w.b.userData.trip={run:p[32],rev:p[33],gait:p[34],steer:p[35]};stir(w.b,t)
 }
 function follow(q,p,o,dt,t){
  const d=q.dog,x=p[2]+o.x,z=p[4]+o.z;if(!d)return;
  // It trots behind and waits beside whoever sits or plays.
  if(d.x===null||Math.hypot(d.x-x,d.z-z)>7){d.x=x-Math.sin(p[5]+.7)*1.32;d.z=z-Math.cos(p[5]+.7)*1.32;d.y=p[3]}
  const dx=x-d.x,dz=z-d.z,far=Math.hypot(dx,dz),go=p[0]===0&&far>1.4?Math.min(far-1.32,dt*Math.min(4,far*1.8)):0;
  if(go){d.x+=dx/far*go;d.z+=dz/far*go;d.yaw+=turn(Math.atan2(dx,dz)-d.yaw)*Math.min(1,dt*10)}
  if(p[0]===0)d.y+=(p[3]-d.y)*Math.min(1,dt*9);
  if(!go&&far<.95){
   const reach=1-Math.exp(-dt*7);
   d.x+=(x-Math.sin(p[5]+.7)*1.32-d.x)*reach;d.z+=(z-Math.cos(p[5]+.7)*1.32-d.z)*reach
  }
  companionMotion(d,go,dt,t);animatePet(d.rig,t*1000)
 }
 // A person's seat is authoritative even before their model has loaded.
 // Keep a lightweight transform for passengers if the driver is off budget.
 const driver=q=>q.it&&canRide(q.it[0])&&!q.it[5]&&q.to?.length===most;
 function lift(it){
  if(on)for(const q of crowd.values()){
   if(q.at!==here||!driver(q)||!occupied(q.it,q.to[1],it.id,it.x,it.z,it.f))continue;
   if(q.ride?.it===it&&q.ride.b.visible)return q.ride.b;
   const b=q.anchor??=new T.Group(),p=q.to;
   b.position.fromArray(p,26);b.rotation.set(p[29],p[30],p[31],'YXZ');
   b.userData.trip={run:p[32],rev:p[33],gait:p[34],steer:p[35]};
   return b
  }
  return null
 }
 // Vehicles that an owner has driven to another home: home -> [id,x,z].
 const trips=new Map();
 const gone=it=>{const w=trips.get(here);return !!w&&w[0]===it.id&&vehicleAt(host.home().items,...w)===it};
 const visible=[];
 function frame(dt,t){
  visible.length=0;
  const eye=host.eye?.(),active=host.active?.();
  for(const q of crowd.values()){
   const o=offset(q.at),p=q.to;
   // Before the driver is dressed or in view, so that nobody takes the parked one.
   if(p&&q.at===here&&driver(q))fixtureOf(q);
   if(!o||!p||!host.shown(p[1],q.at===here?null:q.at)){
    if(q.root?.visible){q.root.visible=false;host.changed()}tidy(q);
    if(q.sign)q.sign.visible=false;
    if(q.ride)unride(q);
    continue
   }
   const same=active&&q.it&&q.at===here&&occupied(q.it,p[1],active.id,active.x,active.z,active.f);
   const dx=p[2]+o.x-(eye?.x||0),dz=p[4]+o.z-(eye?.z||0);
   q.rank=(same?0:q.at===here?driver(q)?1:2:3)*1000+Math.min(900,dx*dx+dz*dz)-(q.root?4:0);
   q.offset=o;visible.push(q)
  }
  if(visible.length>room){
   visible.sort((a,b)=>a.rank-b.rank);
   visible.length=room
  }
  // Keep hidden bodies warm while there is room (e.g. a quick stair trip).
  // An arriving guest takes precedence over every one of them.
  let kept=visible.length;
  for(const q of crowd.values())if(q.root&&!visible.includes(q)&&++kept>room)undress(q,true);
  let busy=false;
  for(const q of visible){
   const o=q.offset;
   if(!q.actor){
    if(busy)continue;
    busy=true;q.steps??=build(q);q.steps.next();if(!q.actor)continue;q.steps=null
   }
   if(!q.root.visible){q.root.visible=true;host.changed()}if(q.sign)q.sign.visible=true;
   q.since+=dt;const p=q.now=between(q.from,q.to,Math.min(1,q.since/q.span)),{actor}=q,a=actor.a,x=p[2]+o.x,z=p[4]+o.z;let pose=null,chair=false;
   a.scale.copy(q.scale);if(q.it&&(p.length===most||p[0]===1||p[0]===2))a.scale.multiplyScalar(driverFit(q.it[0],q.it[2]));
   q.fresh=false;
   if(p[0]===0){a.position.set(x,p[3],z);a.rotation.set(0,p[5],0);actor.ride(x,z,p[5],dt,0);actor.animated&&actor.animate(t)}
   else if(p[0]<3){
    const id=q.it?.[0],seat=q.it?.[5]||0;pose=id&&!canRide(id)&&(items[id].lie||items[id].seat)&&seat<capacity(id)?restFit(id,seat,size*driverFit(id,100)):null;if(q.pose!==pose){q.pose=pose;q.lain=t}
    a.position.set(x,p[3],z);a.rotation.set(pose?.kind==='lie'?pose.tilt-Math.PI/2:0,p[5],0,'YXZ');repose(actor,pose,t);actor.animated&&actor.animate(t);if(pose?.kind==='lie')doze(actor,t-q.lain);chair=sway(q,a,t)
   }
   else{a.position.set(x,p[3],z);a.quaternion.set(p[6],p[7],p[8],p[9]);joints(actor).forEach(([part,key],i)=>{part[key]=p[10+i]});actor.animated&&actor.animate(t)}
   if(p.length===most&&q.it)drive(q,p,o,t);else unride(q);
   if(!pose)q.pose=null;if(tuckIn(actor,pose,paint))host.changed();breathe(actor,t);
   if(!chair)still(q);busyWith(q,dt);if(actor.disc)actor.disc.visible=p[0]===0||p[0]===3&&(!q.it||grounded(q.it[0]))&&!actor.step;
   // Whoever comes by, sits down or gets up goes there in one movement.
   q.ease??=easer(actor);q.ease.step(p[0]===3?'use'+(q.it?.[0]||''):p[0]?'rest'+(q.it?.join()||''):'walk',dt,pose?.kind==='lie');
   follow(q,p,o,dt,t);a.visible=true;
   if(q.fall){const k=liftAt({...q.fall,age:(performance.now()-q.fall.at)/1000});if(k)carry(a,k,pose=>limbs(actor,pose));else q.fall=null;host.stirred?.()}
   if(q.sign)hang(q.sign,a.position.x,a.position.y+(p[0]===2?.8:q.ride?1.85:1.55*(q.it?driverFit(q.it[0],q.it[2]):1)),a.position.z,host.lens?.())
  }
 }
 // While the player builds or decorates nobody walks through the picture.
 function show(yes){
  on=yes;if(yes)return;
  for(const q of crowd.values()){if(q.root)q.root.visible=false;if(q.sign)q.sign.visible=false;tidy(q);unride(q)}
 }
 return {
  enter,move,leave,show,frame:(dt,t)=>{if(on)frame(dt,t)},
  // The home in the middle has another name. Whoever was on screen keeps their place.
  settle(at){
   if(at===here)return;
   const was=new Map([...crowd.values()].map(q=>[q,offset(q.at)]));here=at;
   for(const [q,o] of was)if(!o||!offset(q.at)){q.now=null;q.from=q.to;q.fresh=true;if(q.dog)q.dog.x=null}
  },
  // The player crossed: everything moved by the distance between the two homes.
  walkOn(at,dx,dz){here=at;for(const q of crowd.values())for(const o of [q.actor?.a.position,q.dog])if(o&&o.x!==null){o.x-=dx;o.z-=dz}},
  // Where one of them is, for what they can be heard doing.
  spot(id){const q=crowd.get(id);return q?.to&&q.at===here?{name:q.name,f:q.to[1],x:q.to[2],z:q.to[4]}:null},
  // Somebody arrives here by Tele: whoever stands there falls out of the light.
  drop(x,z,o){
   let best=null,near=1.2;for(const q of crowd.values())if(q.at===here&&q.to){const d=Math.hypot(q.to[2]-x,q.to[4]-z);if(d<near){near=d;best=q}}
   if(best)best.fall={way:'down',...o,at:performance.now()};return !!best
  },
  // Who stands in this home, for doors that open.
  guests:()=>on?[...crowd.values()].filter(q=>q.at===here&&q.root?.visible&&q.now).map(q=>({x:q.now[2],y:q.now[3],z:q.now[4]})):[],
  // A parked vehicle that somebody is driving elsewhere.
  lift,
  // The owner is out with it, in another home. Nothing stands here until they are back.
  gone,
  away(home,what){if(what)trips.set(home,what);else trips.delete(home);host.parked()},
  forget(keeps){for(const home of [...trips.keys()])if(!keeps(home))trips.delete(home);host.parked()},
  // The vehicles of a home that are not in their places, for the homes next door.
  outOf(home){
   const list=[...crowd.values()].filter(q=>q.at===home&&driver(q)&&Math.abs(q.it[3])<900).map(({it})=>[it[0],it[3],it[4]]);
   if(trips.has(home))list.push(trips.get(home));return list
  },
  occupied(it){
   let mask=0;
   if(on)for(const q of crowd.values())if(q.at===here&&q.it)mask|=occupied(q.it,q.to?.[1],it.id,it.x,it.z,it.f);
   return mask
  },
  // Somebody here sits at a piece of this kind.
  playing:is=>on&&[...crowd.values()].some(q=>q.at===here&&q.it&&is(q.it[0])),
  get here(){return here},
  takes:b=>[...crowd.values()].some(q=>q.ride?.real===b),
  loose:()=>[...crowd.values()].flatMap(q=>[q.root,q.ride?.b,q.work?.open?.body,q.chair]).filter(Boolean),
  clear(){for(const id of [...crowd.keys()])leave(id);trips.clear()},
  get list(){return [...crowd.values()].map(({id,name,at,actor,root,now})=>({id,name,at,dressed:!!actor,shown:!!root?.visible,now}))}
 }
}
