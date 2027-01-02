// The camera of Tổ Ấm. From above it is a map: the land stays under the fingers
// that move it. The rear camera turns with the walk. In first person the
// player looks around from eye height without orbiting the character.
import {deeper} from './nest-fronts.js?v=2b4fac6ec8a1';
import {items} from './nest-data.js?v=2b4fac6ec8a1';
import {covers,edge,footprint,kindAt,lean,storey,wallHigh} from './nest-rules.js?v=2b4fac6ec8a1';
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),ease=(dt,rate)=>1-Math.exp(-dt*rate);
// Part of the way to a value. The last two millimetres are taken at once: nobody sees
// them, and as long as they last a device without a GPU draws the whole home anew.
const toward=(v,to,k)=>Math.abs(to-v)<.002?to:v+(to-v)*k;
export const turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
// How much each camera takes in, in degrees: [screen on its side, held upright].
const lenses={land:[32,40],chase:[50,64],first:[58,76]};
// From near the view is low, like somebody looking into a room, and from far
// away it is high, like a map.
// How far past the edge of the land the view may be drawn, in metres.
const around=7;
export const slope=dist=>.56+.42*clamp((dist-6)/22,0,1);

// Where the ray through a point of the screen meets the floor the camera looks
// at. Close to the horizon it stops, or a finger would throw the land away.
// see: {half: tangent of half the lens, w, h, ox, oy: shift of the picture}.
export function under(g,see,px,py){
 const t=see.half,a=((px+see.ox)*2/see.w-1)*t*see.w/see.h,b=Math.min(1-(py+see.oy)*2/see.h,Math.tan(Math.max(.02,g.pitch-.2))/t)*t;
 const s=Math.sin(g.yaw),c=Math.cos(g.yaw),up=Math.sin(g.pitch),flat=Math.cos(g.pitch),k=Math.min(g.dist*4,up*g.dist/(up-flat*b));
 return {x:g.x+s*flat*g.dist+k*(-s*flat+c*a-s*up*b),z:g.z+c*flat*g.dist+k*(-c*flat-s*a-c*up*b)}
}
// Come to rest at `to` without overshooting: [value, speed].
export function damp(v,to,speed,time,most,dt){
 const w=2/time,x=w*dt,e=1/(1+x+.48*x*x+.235*x*x*x),d=clamp(v-to,-most*time,most*time),q=(speed+w*d)*dt;
 return [v-d+(d+q)*e,(speed-w*q)*e]
}
// How far the camera can stand back from `p` before a wall, a tall piece or a
// tree comes between. tall(w): is this wall up in the picture.
export const bulky=home=>home.items.filter(it=>{const q=items[it.id],s=it.s/100;return kindAt(it)==='f'&&it.y+q.h*s>1.25&&Math.min(q.w,q.d)*s>.5});
export function room({home,f,tall,big=[]},p,yaw,pitch,dist){
 const c=Math.cos(pitch),dx=Math.sin(yaw)*c,dy=Math.sin(pitch),dz=Math.cos(yaw)*c,floor=f*storey,walls=home.floors[f]?.walls,step=.1,gap=.42;
 const near=big.filter(it=>it.f===f&&!covers(it,p.x,p.z,.1)&&Math.hypot(it.x-p.x,it.z-p.z)<dist+footprint(it).half+footprint(it).deep);
 let i=Math.floor(p.x),j=Math.floor(p.z);
 for(let d=step;d<dist+gap;d+=step){
  const x=p.x+dx*d,y=p.y+dy*d-floor,z=p.z+dz*d,u=Math.floor(x),v=Math.floor(z);
  for(const w of [u!==i&&walls?.get(edge(Math.max(u,i),j,1)),v!==j&&walls?.get(edge(u,Math.max(v,j),0))])if(w&&y<(tall(w)?wallHigh:.3))return Math.max(0,d-gap);
  i=u;j=v;
  if(d>.5&&near.some(it=>y>it.y&&y<it.y+items[it.id].h*it.s/100&&covers(it,x,z,.12)))return Math.max(0,d-gap)
 }
 return dist
}

// lot(): the land · open(): is the house seen with its roof · back(p,yaw,pitch,dist):
// see room() · afield(): who flies, maybe far outside of every home, and takes the limits of
// the view along · still(): somebody who wants no movement of its own.
export function nestCamera({camera,lot,ahead=()=>0,open,back,street=()=>null,afield=()=>null,still=()=>false,time=()=>performance.now()}){
 const eye={x:0,y:0,z:0,yaw:.62,pitch:.82,dist:19},goal={...eye},see={half:0,w:1,h:1,ox:0,oy:0},free={w:1,h:1};
 // chase: either camera attached to the player. held: a finger is on the picture. swayed: when the
 // player last turned or moved the view.
 let mode='free',chase=false,held=false,swayed=-1e9,went=-1e9,spin=0,boom=99,lift=0,late=false,fov=0,reach=[2.4,9],glide=null,trail=[];
 let tour=null,vast=0,aloft=false;
 let pinned=0;
 const lens=(on=chase)=>pinned||lenses[on?mode==='first'?'first':'chase':'land'][see.w<see.h?1:0];
 // How far away the camera stands to see so much ground in the free part of the picture.
 function fits(across,deep){const t=Math.tan(lens(false)*Math.PI/360)*2/see.h;return Math.max(across/(t*free.w),deep/(t*free.h))}
 const overview=(k=1)=>{const l=lot();return fits(l.w+1,l.d*.85+5)*k};
 // Stand back until every given point [x,y,z] is in the free part of the picture, and
 // aim at the height that puts them in the middle of it: a palace is taller than its lot.
 function embrace(points){
  const t=Math.tan(lens(false)*Math.PI/360)/see.h,side=t*free.w*.94,up=t*free.h*.9,c=Math.cos(goal.pitch),s=Math.sin(goal.pitch),a=Math.sin(goal.yaw),b=Math.cos(goal.yaw),top=Math.max(...points.map(p=>p[1]));
  const tries=[];
  for(let i=-12;i<=24;i++){
   const y0=top*i/24,rows=[];let d=9;
   for(const [x,y,z] of points){const dx=x-goal.x,dy=y-y0,dz=z-goal.z,out=dx*a+dz*b,near=out*c+dy*s;d=Math.max(d,near+Math.abs(dx*b-dz*a)/side,near+Math.abs(dy*c-out*s)/up);rows.push([dy*c-out*s,near])}
   tries.push([d,y0,rows])
  }
  // A tall narrow screen leaves room above and below: as much of it over the roof as under the ground.
  const off=([d,,rows])=>{const at=rows.map(([v,near])=>v/(d-near));return Math.abs(Math.max(...at)+Math.min(...at))};
  const [dist,y]=tries.reduce((a,b)=>off(b)<off(a)?b:a);
  goal.y=y;goal.dist=vast=dist;aloft=true
 }
 // Keep the editing limits on the player's plot. While walking, let the whole
 // street fit at any bearing, with room above the roofs and in front of the lens.
 const panorama=lots=>{
  const w=lots.x[1]-lots.x[0],d=lots.z[1]-lots.z[0],a=Math.abs(Math.cos(goal.yaw)),b=Math.abs(Math.sin(goal.yaw));
  return fits(w*a+d*b+4,w*b+d*a+12)+.5*(w*b+d*a)+7
 };
 // The middle of the picture may leave the land: far enough to look at the garden islands
 // before the gate, and at the edges, with open space around them.
 const bounds=()=>{
  const l=lot(),own={x:[-l.w/2-around,l.w/2+around],z:[-l.d/2-around*.6,l.d/2+Math.max(deeper(l)+around*.7,ahead()||0)]},lots=street();
  const all=lots?{x:[Math.min(own.x[0],lots.x[0]),Math.max(own.x[1],lots.x[1])],z:[Math.min(own.z[0],lots.z[0]),Math.max(own.z[1],lots.z[1])]}:own,far=afield();
  return far?{x:[Math.min(all.x[0],far.x-4),Math.max(all.x[1],far.x+4)],z:[Math.min(all.z[0],far.z-4),Math.max(all.z[1],far.z+4)]}:all
 };
 function limit(){
  pinned=0;
  if(mode==='first'){goal.pitch=clamp(goal.pitch,-1.25,1.35);goal.dist=0;return}
  if(chase){goal.pitch=clamp(goal.pitch,-.1,1.2);goal.dist=clamp(goal.dist,...reach);return}
  // A little further than the edge, and it comes back by itself: see step().
  const b=bounds(),soft=held?1.6:0;for(const k of ['x','z'])goal[k]=clamp(goal[k],b[k][0]-soft,b[k][1]+soft);
  goal.pitch=clamp(goal.pitch,open()?.12:.3,1.5);goal.dist=clamp(goal.dist,4,Math.max(16,overview(1.3),open()?vast*1.3:0,street()?panorama(b):0))
 }
 // Fit every corner of the tilted box in the visible area, including the corners
 // closer to the lens. Use the final drawer dimensions, not the previous frame.
 function framePiece(it,base,w,h,inset,keepAngle=false){
  const q=items[it.id],k=it.s/200,a=it.r*Math.PI/180,ca=Math.cos(a),sa=Math.sin(a);
  const {t,x,y,z}=lean(it),ct=Math.cos(t),st=Math.sin(t),half=q.h*k;
  const wall=kindAt(it)==='w',flat=q.kind==='r';
  if(!keepAngle){
   goal.pitch=wall?.32:flat?1.23:q.kind==='c'?.43:.56;
   if(wall||flat||q.kind==='f')goal.yaw+=turn(a+(wall||flat?0:.42)-goal.yaw)
  }
  goal.x=it.x+x-half*st*ca;goal.z=it.z+z+half*st*sa;goal.y=base+it.y+y+half*ct;
  const c=Math.cos(goal.yaw-a),s=Math.sin(goal.yaw-a),up=Math.sin(goal.pitch),out=Math.cos(goal.pitch);
  const scale=Math.tan(lenses.land[w<h?1:0]*Math.PI/360)/h;
  const across=Math.max(96,w-inset.left-inset.right)*scale*.76,high=Math.max(90,h-inset.top-inset.bottom)*scale*.74;
  let dist=4;
  for(const dx of [-q.w*k,q.w*k])for(const dy of [-half,half])for(const dz of [-q.d*k,q.d*k]){
   const u=dx*ct-dy*st,v=dx*st+dy*ct,front=u*s+dz*c,depth=front*out+v*up;
   dist=Math.max(dist,depth+Math.abs(u*c-dz*s)/across,depth+Math.abs(v*out-front*up)/high)
  }
  goal.dist=dist;glide=null;limit()
 }
 function pose(){stand();if(entry)descend();if(tour)sail();if(high)climb()}
 // The way in: first the whole home, then down to the player at its gate. It lies over
 // whatever camera is in use and ends where that one stands. home: the middle of the
 // house. A finger or a step of the player makes it hurry.
 let entry=null;
 function swoop(home,time=1.5){
  entry=null;if(still())return;
  const away=Math.hypot(home.x-goal.x,home.z-goal.z),land=lenses.land[see.w<see.h?1:0],d=Math.max(goal.dist*1.9,away*1.7+(see.w<see.h?15:10))*Math.tan(land*Math.PI/360)/Math.tan(lens()*Math.PI/360),p=Math.max(.62,Math.min(1,goal.pitch));
  const x=goal.x+(home.x-goal.x)*.55,z=goal.z+(home.z-goal.z)*.55,at=camera.position.clone().set(x+Math.sin(goal.yaw)*Math.cos(p)*d,1+Math.sin(p)*d,z+Math.cos(goal.yaw)*Math.cos(p)*d);
  camera.position.copy(at);camera.lookAt(x,1,z);entry={at,rot:camera.quaternion.clone(),k:0,time};pose()
 }
 function descend(){
  const u=entry.k*entry.k*(3-2*entry.k),{x,y,z}=camera.position,{at,rot}=entry;
  camera.quaternion.slerp(rot,1-u);camera.position.set(at.x+(x-at.x)*u,at.y+(y-at.y)*u,at.z+(z-at.z)*u)
 }
 function sail(){
  // On the way there and back the camera rises a little, over whatever stands between.
  const u=tour.k*tour.k*(3-2*tour.k),{at,on,look,rot}=tour;
  rot.copy(camera.quaternion);at.copy(camera.position).lerp(on,u);at.y+=Math.sin(Math.PI*u)*7;
  camera.position.copy(on);camera.lookAt(look);camera.quaternion.copy(rot.slerp(camera.quaternion,u));camera.position.copy(at);
  camera.fov=fov+((see.w<see.h?58:46)-fov)*u;camera.updateProjectionMatrix()
 }
 // A Tele is seen from straight above: circles on the ground are round, and what
 // comes down from the sky comes down on the player. It lies over whatever camera is in use.
 // at: the spot on the ground · hold: seconds until it goes back by itself, or when the player walks.
 let high=null;
 function above(at,{now=false,hold=0}={}){
  if(!at){if(high)high.on=false;return}
  const k=now?1:high?.k||0;high={x:at.x,y:at.y,z:at.z,on:true,k,till:hold?time()+hold*1000:0,rot:camera.quaternion.clone(),dist:9}
 }
 function climb(){
  const u=high.k*high.k*(3-2*high.k),tall=see.w<see.h?1:0,wide=lenses.land[tall],t=Math.tan(wide*Math.PI/360),p=Math.PI/2-1e-4;
  // As much of the ground as the largest effect covers.
  const d=high.dist=Math.max(2.75/t,2.15/(t*see.w/see.h)),at=camera.position,x=at.x,y=at.y,z=at.z;high.rot.copy(camera.quaternion);
  camera.position.set(high.x+Math.sin(eye.yaw)*Math.cos(p)*d,high.y+Math.sin(p)*d,high.z+Math.cos(eye.yaw)*Math.cos(p)*d);camera.lookAt(high.x,high.y,high.z);
  camera.quaternion.copy(high.rot.slerp(camera.quaternion,u));
  camera.position.set(x+(camera.position.x-x)*u,y+(camera.position.y-y)*u,z+(camera.position.z-z)*u);
  camera.fov=camera.fov+(wide-camera.fov)*u;camera.updateProjectionMatrix()
 }
 function soar(dt,who){
  if(!high)return;
  if(high.till&&high.on&&(time()>high.till||who&&Math.hypot(who.x-high.x,who.z-high.z)>.35))high.on=false;
  high.k=clamp(high.k+(high.on?dt/.42:-dt/.7),0,1);
  if(!high.on&&!high.k){high=null;camera.fov=fov;camera.updateProjectionMatrix()}
 }
 // Leave the player for a moment and go to see something far away. sight(look,on,tall)
 // fills in what to look at and from where, and answers the seconds that are left, or
 // null when it is over. done() runs when the way back begins. The view of the player
 // stays as it was underneath.
 function watch(sight,done){
  if(!sight){if(tour&&!tour.back){tour.back=true;tour.done?.()}return}
  if(tour){Object.assign(tour,{sight,done,back:false});return true}
  const p=camera.position;tour={sight,done,k:0,back:false,look:p.clone(),on:p.clone(),at:p.clone(),rot:camera.quaternion.clone()};
  if(sight(tour.look,tour.on,see.w<see.h)===null)tour=null;return !!tour
 }
 function travel(dt){
  if(!tour)return;
  // Also on the way back it goes along for as long as there is something: no sudden stop.
  const left=tour.sight(tour.look,tour.on,see.w<see.h);if(!tour.back&&(left===null||left<1.6))watch(null)
  tour.k=still()?+!tour.back:clamp(tour.k+(tour.back?-dt/1.7:dt/2.4),0,1);
  if(tour.back&&!tour.k){tour=null;camera.fov=fov;camera.updateProjectionMatrix()}
 }
 // The animals have moved since step(): go along at once, or they tremble in the picture.
 function after(){if(tour&&tour.sight(tour.look,tour.on,see.w<see.h)!==null)pose()}
 function stand(){
  if(high&&camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  const p=clamp(eye.pitch,-1.5,1.55),c=Math.cos(p),d=chase?Math.min(eye.dist,boom):eye.dist,low=chase?eye.y-1:-1e9;
  const far=d>100?Math.ceil((d+230)/100)*100:300;
  if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix()}
  if(mode==='first'){
   camera.position.set(eye.x,eye.y,eye.z);
   camera.lookAt(eye.x-Math.sin(eye.yaw)*c,eye.y-Math.sin(p),eye.z-Math.cos(eye.yaw)*c);return
  }
  camera.position.set(eye.x+Math.sin(eye.yaw)*c*d,Math.max(low,eye.y+Math.sin(p)*d),eye.z+Math.cos(eye.yaw)*c*d);camera.lookAt(eye.x,eye.y,eye.z)
 }
 const aimed=()=>goal.pitch+lift;
 const moving=()=>!!tour||!!entry||!!high&&high.k!==+high.on||!!glide||late||fov!==lens()||Math.abs(goal.x-eye.x)+Math.abs(goal.y-eye.y)+Math.abs(goal.z-eye.z)+Math.abs(goal.dist-eye.dist)*.3+Math.abs(turn(goal.yaw-eye.yaw))*4+Math.abs(aimed()-eye.pitch)*4>.004;
 function widen(k){const to=lens();if(fov===to)return;fov=k===1||Math.abs(to-fov)<.05?to:fov+(to-fov)*k;camera.fov=fov;camera.updateProjectionMatrix()}
 function resize(w,h,ox,oy,inset){
  Object.assign(see,{w,h,ox,oy,half:Math.tan(lens()*Math.PI/360)});Object.assign(free,{w:Math.max(120,w-inset.left-inset.right),h:Math.max(120,h-inset.top-inset.bottom)});
  if(camera.aspect!==w/h)fov=lens();
  // Panels cover an edge of the screen: aim the middle of the rest at the home.
  camera.aspect=w/h;camera.fov=fov;ox||oy?camera.setViewOffset(w,h,ox,oy,w,h):camera.clearViewOffset();camera.updateProjectionMatrix()
 }
 // The view arrives. Under a finger it does so almost at once.
 function settle(dt){
  // Arrive for good, or the picture kept for a still view would never match.
  const now=dt===Infinity;if(now)entry=null;
  const all=now||!moving(),quick=held||glide,k=all?1:ease(dt,quick?26:10),walk=all?1:ease(dt,chase?11:quick?26:10);
  widen(now?1:ease(dt,6));see.half=Math.tan(lens()*Math.PI/360);
  eye.x+=(goal.x-eye.x)*walk;eye.z+=(goal.z-eye.z)*walk;eye.y+=(goal.y-eye.y)*(all?1:ease(dt,chase?7:10));
  eye.dist+=(goal.dist-eye.dist)*k;eye.pitch+=(aimed()-eye.pitch)*k;eye.yaw+=turn(goal.yaw-eye.yaw)*k;
  if(mode==='back'){
   // Quickly in front of what is in the way, slowly back again. Where there is
   // little room behind the player, the camera climbs and looks down on them, so
   // that it never comes closer than `close`.
   const close=Math.min(eye.dist,Math.max(2.5,reach[0])),plain=back(eye,eye.yaw,goal.pitch,eye.dist),flat=plain*Math.cos(goal.pitch),tight=plain<close;
   const up=tight?Math.max(0,Math.min(1.35,Math.acos(clamp(flat/close,0,1)))-goal.pitch):0;
   lift=now||Math.abs(up-lift)<.002?up:lift+(up-lift)*ease(dt,tight?6:2.6);if(now)eye.pitch=aimed();
   const want=tight?clamp(flat/Math.max(.05,Math.cos(eye.pitch)),.95,close):plain;
   boom=now||Math.abs(want-boom)<.003?want:boom+(want-boom)*ease(dt,want<boom?20:2.6);late=boom!==want||lift!==up
  }else{lift=0;boom=eye.dist;late=false}
  pose()
 }
 // ---- Fingers ----------------------------------------------------------------
 const mark=()=>{const t=time();swayed=t;trail.push({t,x:goal.x,z:goal.z,yaw:goal.yaw,pitch:goal.pitch});while(trail.length>2&&t-trail[0].t>110)trail.shift()};
 function hold(on){
  if(on){held=true;glide=null;trail=[];if(entry)entry.time=Math.min(entry.time,.4);return}
  if(!held)return;held=false;if(!trail.length)return;
  // The view glides on after a flick, as a list does.
  const t=time(),a=trail[0],b=trail.at(-1),s=a&&(b.t-a.t)/1000;trail=[];swayed=t;
  if(!s||s<.02||t-b.t>90||still())return;
  const far=eye.dist*1.6,v={x:clamp((b.x-a.x)/s,-far,far),z:clamp((b.z-a.z)/s,-far,far),yaw:clamp((b.yaw-a.yaw)/s,-4.5,4.5),pitch:clamp((b.pitch-a.pitch)/s,-1.6,1.6)};
  if(chase)v.x=v.z=0;
  if(Math.hypot(v.x,v.z)>eye.dist*.05||Math.abs(v.yaw)+Math.abs(v.pitch)>.35)glide=v
 }
 // Swing around what the camera looks at.
 function orbit(dx,dy){
  if(mode==='back')return;
  const k=chase?1:.8;
  if(chase&&held&&!trail.length)goal.yaw=eye.yaw;
  goal.yaw-=dx*.0074*k;goal.pitch+=dy*.0054*k;limit();mark()
 }
 // The land follows the fingers from one point to another, while it is pinched
 // and twisted around them.
 function drag(from,to,{scale=1,twist=0}={}){
  if(chase){goal.dist*=scale;limit();return}
  const a=under(goal,see,from.x,from.y),was=goal.dist;
  goal.dist*=scale;goal.yaw+=twist;limit();
  if(goal.pitch<1.4)goal.pitch+=slope(goal.dist)-slope(was);
  limit();const b=under(goal,see,to.x,to.y),edges=bounds();
  for(const k of ['x','z']){const by=a[k]-b[k],out=by>0?goal[k]-edges[k][1]:edges[k][0]-goal[k];goal[k]+=out>0?by*Math.max(0,1-out/1.6)*.5:by}
  // Pinching all the way out also returns an off-centre view to the street.
  if(scale>1&&street()){
   const a=clamp((goal.dist/panorama(edges)-.74)/.26,0,1);
   for(const k of ['x','z'])goal[k]+=((edges[k][0]+edges[k][1])*.5-goal[k])*a;
   if(a>0)goal.pitch=Math.max(goal.pitch,1.05*a)
  }
  limit();mark()
 }
 // ---- The player -------------------------------------------------------------
 // who: {x,y,z, head: where they go or null, yaw: where they look, stick: steered
 // by hand, fast: metres a second, up: the height that is watched from above}
 function chaseOf(who,dt,now){
  goal.x=who.x;goal.z=who.z;goal.y=who.eyes??who.y+1.3;
  if(mode==='first'){
   // Never trail behind the eyes through a doorway. Smooth small steps only.
   eye.x=goal.x;eye.z=goal.z;
   if(Math.abs(goal.y-eye.y)>.65)eye.y=goal.y;
   return
  }
  if(who.head!==null)went=now;
  if(now-went>1500){spin=0;return}
  const off=turn((who.head??who.yaw)+Math.PI-goal.yaw),calm=who.stick?clamp(1.15-Math.abs(off)/2.3,0,1):1;
  // A stick pulled towards the player turns the hero, not the world.
  const [yaw,v]=damp(goal.yaw,goal.yaw+off,spin,.42,2*calm+.001,dt);goal.yaw=yaw;spin=v*calm
 }
 // From above the player goes about in the middle of the picture, and the view
 // only comes along when they are about to leave it.
 function keep(who,dt,now){
  // The view of the whole home keeps its height until the player walks or comes closer.
  if(who.fast>.05||goal.dist<vast*.7)aloft=false;if(!aloft)goal.y=toward(goal.y,who.up,ease(dt,5));
  if(held||glide||!(who.fast>.05)||now-swayed<=900)return;
  // What is fast would outrun the picture: look a little ahead of it and keep it in the middle.
  const quick=clamp((who.fast-5)/6,0,1),lead=quick&&who.head!==null?quick*who.fast*.16:0;
  show(lead?{x:who.x+Math.sin(who.head)*lead,z:who.z+Math.cos(who.head)*lead}:who,(who.wide?.1:.22)*(1-quick*.8),ease(dt,(who.wide?6:4.5)+quick*6))
 }
 // Bring the player into so much of the picture, from the middle to every side.
 function show(who,part=.36,far=1){
  const t=see.half*2/see.h*goal.dist*part,c=Math.cos(goal.yaw),s=Math.sin(goal.yaw),x=who.x-goal.x,z=who.z-goal.z,a=x*c-z*s,b=-x*s-z*c;
  const w=free.w*t,h=free.h*t/Math.max(.4,Math.sin(goal.pitch)),da=a-clamp(a,-w,w),db=b-clamp(b,-h,h);
  goal.x+=(da*c-db*s)*far;goal.z+=(-da*s-db*c)*far
 }
 function step(dt,now,who){
  travel(dt);soar(dt,who);
  if(entry){if(who?.fast>.05)entry.time=Math.min(entry.time,.6);entry.k+=dt/entry.time;if(entry.k>=1)entry=null}
  if(glide){
   const slow=Math.exp(-dt*4.4);for(const k in glide){goal[k]+=glide[k]*dt;glide[k]*=slow}limit();
   if(Math.hypot(glide.x,glide.z)<eye.dist*.012&&Math.abs(glide.yaw)+Math.abs(glide.pitch)<.03)glide=null
  }else if(!held&&!chase&&!pinned){const b=bounds();for(const k of ['x','z'])goal[k]=toward(goal[k],clamp(goal[k],...b[k]),ease(dt,9))}
  if(who?.fast>.05)pinned=0;
  if(who)chase?chaseOf(who,dt,now):keep(who,dt,now);
  settle(dt)
 }
 return {
  eye,goal,pose,moving,watch,above,swoop,get high(){return high},embrace,ordinary(){vast=0;aloft=false},get touring(){return !!tour},after,drop(){entry=null;const q=tour;if(!q)return;tour=null;camera.fov=fov;camera.updateProjectionMatrix();if(!q.back)q.done?.()},limit,resize,settle,step,show,hold,orbit,drag,fits,overview,framePiece,stopGlide(){glide=null},
  // Start editing from the displayed lens and pose, even from first person or
  // a chase camera shortened by a wall. Release on the next deliberate move.
  stay(){
   if(chase||!fov)return;
   const dir=camera.getWorldDirection(camera.position.clone()),dist=Math.max(4,eye.dist),at=camera.position.clone().addScaledVector(dir,dist);
   pinned=camera.fov;entry=glide=null;lift=0;
   Object.assign(goal,{x:at.x,y:at.y,z:at.z,dist,pitch:-Math.asin(clamp(dir.y,-1,1)),yaw:Math.atan2(-dir.x,-dir.z)});
   Object.assign(eye,goal)
  },
  get pinned(){return !!pinned},
  get chase(){return chase},get mode(){return mode},
  // Another camera, or the same one for something larger. near, far: how close
  // and how far the fingers can bring it.
  set(kind,near=2.4,far=9){
   if(kind!==mode){
    mode=kind;chase=kind!=='free';spin=lift=0;glide=null;trail=[];boom=eye.dist;
    camera.near=kind==='first'?.055:.3;camera.updateProjectionMatrix()
   }
   reach=[near,far];swayed=went=-1e9;limit()
  }
 }
}
