// Every resident in one frame: where it goes, how it moves and where its label sits.
import {group} from './models.js?v=237cbc6f3fae';
import {petGrade} from './pet-traits.js?v=237cbc6f3fae';
import {rest} from './pet-rest.js?v=237cbc6f3fae';
import {answers} from './island-rigs.js?v=237cbc6f3fae';

// The side of a resident's label box. The projected size scales it.
const petBox=100;

export function islandResidents(app){
 const {view,small,detail,weak,pacing,actors,distant,shadowMatrix,point,screenMatrix,move,wakeRig}=app;
 // The large shapes of a pet throw its shadow. Horns, gems and stardust would each cost a
 // draw call for a spot that nobody can see.
 function cast(part){
  const list=[];let most=0;
  part.updateWorldMatrix(true,true);
  part.traverse(m=>{
   if(!m.isMesh)return;
   m.castShadow=false;if(m.material.transparent||m.name==='aura'||m.name==='stardust')return;
   if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
   const size=m.geometry.boundingSphere.radius*m.matrixWorld.getMaxScaleOnAxis();most=Math.max(most,size);list.push([m,size])
  });
  for(const [m,size] of list)m.castShadow=size>most*.3
 }
 // Pick the next walk: a nap, a visit to a house or a game with a friend.
 function wander(a,now,chosen){
  const {homeX,homeZ,radius}=a;
  const lodge=view.where.stops.find(b=>b.pet===a.id);
  const visit=lodge||view.where.stops.find(b=>b.kind===a.habit[2]&&b.kind);
  a.visit=visit&&Math.random()<.46?visit:null;
  const energy=a.habit[0],sleepy=energy<1.2;
  const rest=!chosen&&(a.visit?.kind===0||Math.random()<(a.weary?.4:sleepy?.32:energy>2?.06:.14));
  const friend=!rest&&!a.visit&&Math.random()<(energy>2?.56:.32)&&[...actors.values()].find(b=>
   b!==a&&!b.busy&&!b.chase&&!b.visit&&!(view.highlight&&b.id===view.active)&&!(b.nap>now)&&!(b.until>now)&&
   Math.abs(b.homeX-homeX)<radius*1.85&&Math.abs(b.homeZ-homeZ)<radius);
  a.wander=now+(rest&&sleepy?4500:2200)+Math.random()*3200;
  a.nap=rest?a.wander:0;
  a.dx=(Math.random()-.5)*Math.min(radius,view.rx*.48);
  a.dz=(Math.random()-.5)*.68;
  a.gait=a.habit[0]*(.81+.38*Math.random());
  a.chase=null;
  if(friend){
   const game={start:now,x:(homeX+friend.homeX)/2,z:(homeZ+friend.homeZ)/2,
    radius:Math.min(radius,friend.radius)*.61};
   a.chase=friend.chase=game;
   a.lane=1;friend.lane=-1;
   friend.wander=a.wander=now+3200;
   move(a,'pet');move(friend,'pet')
  }
 }
 // Move, turn and pose one resident. A shot is what stays the same for all of them.
 function pose(a,shot){
  const {now,t,dt,reduced,preview,pixels}=shot;
  const {root,body,rig,button,seed,homeX,homeZ,radius}=a;
  const chosen=a.id===view.active&&view.highlight,responding=now<a.reactUntil;
  const walking=!preview&&!reduced&&!view.paused&&!a.busy&&!chosen;
  const called=(walking||!view.paused&&!a.busy&&chosen)&&now<a.until;
  if(walking&&!called&&now>=a.wander)wander(a,now,chosen);
  const play=walking&&!called&&a.chase;
  const visit=called?a.destination:walking&&a.visit;
  const settled=visit&&Math.hypot(a.x-visit.x,a.z-visit.z)<radius*.73;
  // A nap closes the eyes and lowers the body. The pet keeps breathing.
  const asleep=!responding&&walking&&(!called||visit)&&now<a.nap&&(!visit||settled);
  const mood=responding?({8:'≈',9:'💧',10:'Gừ!',11:'Gào!',12:'🔥',13:'❄',14:'✧',29:'✦'}[a.id]||'♥'):asleep?'Zzz':play?now-play.start<900?'♥':'♪':settled?['♥','≈','✦','☀'][visit.kind]:'';
  if(mood!==a.mood){button.dataset.mood=mood;a.mood=mood}
  let dx=called?a.goalX:chosen?a.x:homeX+(walking?a.dx:0);
  let dz=called?a.goalZ:chosen?a.z:homeZ+(walking?a.dz:0);
  if(play){
   const arc=(now-play.start)*.00196;
   dx=play.x+play.radius*a.lane*Math.cos(arc);
   dz=play.z+play.radius*a.lane*Math.sin(arc)
  }else if(visit){
   dx=visit.x*.81;dz=visit.z*.76+.18
  }
  if(walking&&!called)for(const b of actors.values()){
   if(a===b||b.x==null)continue;
   const x=dx-b.x,z=dz-b.z,d2=x*x+.5*z*z;
   const gap=(radius+b.radius)*(b.id===view.active?.62:.41);
   if(d2>=gap*gap)continue;
   const push=gap/Math.max(.001,Math.sqrt(d2))-1;
   dx+=x*push;dz+=z*push
  }
  const guided=called&&chosen&&!view.quest;
  const strideRate=guided?Math.min(5,(3.8+a.habit[0])/Math.max(.01,Math.hypot(dx-a.x,dz-a.z))):3.2;
  const ease=reduced?1:Math.min(1,dt*(called?strideRate:play?6:a.gait||2));
  if(walking&&!called){
   const reach=Math.max(1,Math.hypot(dx/view.rx,dz/view.rz)/.84);
   dx/=reach;dz/=reach;
   // The large ones would cover the house from behind it.
   if(petGrade(a.id)===4)dz=Math.max(dz,-.12)
  }
  const stepX=(dx-a.x)*ease,stepZ=(dz-a.z)*ease;
  a.x+=stepX;a.z+=stepZ;
  root.position.set(a.x,0,a.z);
  point.copy(root.position).applyMatrix4(screenMatrix);
  const px=(1+point.x)*view.width/2,py=(1-point.y)*view.height/2;
  const side=Math.round(Math.max(44,pixels*radius));
  const visible=px>-side&&py>-side&&px<view.width+side&&py<view.height+side;
  if(button.hidden===visible)button.hidden=!visible;
  root.visible=visible;
  if(!visible)return;
  if(view.shadows){
   shadowMatrix.makeScale(radius,radius,radius).setPosition(a.x,0,a.z).multiply(view.shadowPlane);
   view.shadows.setMatrixAt(view.shadows.count++,shadowMatrix)
  }
  const speed=reduced?0:Math.min(1,Math.hypot(stepX,stepZ)*16/radius);
  const facing=chosen&&!guided||reduced||responding?0:Math.atan2(stepX/radius*34,.35);
  const angle=facing-body.rotation.y;
  body.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(reduced?1:Math.min(1,dt*5));
  const stride=Math.sin(t*(4+1.4*a.habit[0])+seed);
  const lift=walking&&a.habit[1]>=.15&&!asleep?.095*(1+Math.sin(t*2.7+seed)):0;
  body.position.y=a.foot+.045+Math.abs(stride)*speed*a.habit[1]+lift-(a.doze=(a.doze||0)+((asleep?.05:0)-(a.doze||0))*(reduced?1:Math.min(1,dt*4)));
  let roll=stride*speed*.09;
  if(responding&&!reduced){
   const pulse=Math.sin(Math.min(1,(a.reactUntil-now)/900)*Math.PI);
   const hop=pulse*pulse;
   body.position.y+=hop*(a.habit[1]>=.15?.14:.065);
   roll+=.075*hop*Math.sin(8*pulse+seed);
   if(a.id===8){body.position.y+=pulse*.34;roll+=pulse*.47}
   if(a.id===10||a.id===11)body.position.z=.09*pulse
  }else body.position.z=0;
  body.rotation.z+=(roll-body.rotation.z)*(reduced?1:Math.min(1,dt*10));
  body.scale.y=(reduced?1:1+(asleep?.028:.014)*Math.sin(t*(asleep?1.6:2.9)+seed))/a.diameter;
  body.rotation.x=settled&&visit.kind===1?.24+.12*stride:a.doze*1.6;
  // Leave the close-up at a smaller size than it starts at, so a slow pinch
  // cannot swap the model back and forth. Only the player's own zoom ends it: the
  // resolution drops and returns by itself, and would swap the model each time.
  if(chosen&&!detail&&!small){
   const covered=side*view.ratio;
   if(view.near?covered<190:covered*view.scale>=230){view.near=!view.near;view.primeAfterDraw=true}
  }
  // Without a graphics card the residents take turns, three at a time.
  const turn=(Math.floor(now/4500)+a.index)%Math.max(1,Math.ceil(view.count/3))===0;
  const lively=!weak||chosen||responding||turn&&!view.moving&&!pacing.strained;
  // Without joints the prepared model hops and turns in one piece.
  if(lively&&!a.rig&&(!shot.jointless||chosen))shot.jointless=a;
  const rigid=!lively||!a.rig||now<a.rigReady;
  // The evolved pet's two floor rings read as a persistent selection.
  // Hide them before baking the unselected pose as well.
  if(rig?.evolutionSeal)rig.evolutionSeal.visible=false;
  if(rigid&&!a.proxy){
   a.proxy=rest(distant,body,rig,group(body))
  }
  if(a.proxy)a.proxy.visible=rigid;
  // After sustained slow frames, batch the resting close-up once at full
  // precision. Breathing and light remain live. Any input restores the rig.
  if(rigid&&rig?.parent)rig.removeFromParent();
  else if(!rigid&&!rig.parent)wakeRig(a,t);
  if(!rigid&&(!weak||chosen||responding||now>=(a.nextPose||0))){
   rig.sleeping=asleep;
   rig.animate(reduced&&!responding?0:t+(a.shift||0));
   a.nextPose=now+80
  }
  if(app.shades&&(a.casts!==a.rig||a.castsStill!==a.proxy)){a.casts=a.rig;a.castsStill=a.proxy;for(const part of [a.rig,a.proxy])if(part)cast(part)}
  if(a.aura){
   a.aura.burst(responding&&!reduced?1-(a.reactUntil-now)/(a.reactFor||1400):0);
   // Now and then one of them dances for itself.
   if(lively&&!rigid&&!responding&&!asleep&&walking&&!called&&now>(a.nextDance??=now+9000+seed%7*2600)){
    a.nextDance=now+26000+Math.random()*24000;
    a.reactFor=answers.dance;a.reactUntil=now+a.reactFor;move(a,'dance')
   }
  }
  if(a.pin){
   a.pin.position.set(a.charm===1?-.25:0,body.position.y+.51+(a.charm===3?.08:0),.16);
   a.pin.rotation.y=body.rotation.y
  }
  if(a.marker){
   a.marker.visible=view.highlight&&chosen;
   if(a.marker.visible)a.marker.scale.setScalar(.352*(reduced?1:1+.035*Math.sin(t*3.2)))
  }
  label(a,px,py,side);
 }
 function label(a,px,py,side){
  const {button}=a;
  // The size reaches the button as a scale. A new width and height for nine
  // pets on every zoom frame would lay out and paint the page again.
  const above=py+side*.03+21>view.height;
  if(a.above!==above||a.labelHost!==button){
   button.classList.toggle('labelAbove',above);a.above=above;a.labelHost=button
  }
  const x=Math.round(px),y=Math.round(py);
  // At home the box is empty and takes no taps, so it can wait for the fingers.
  if((side!==a.side||a.screenX!==x||a.screenY!==y)&&!(view.moving&&!button.firstChild)){
   const size=side/petBox;
   button.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+size.toFixed(4)+') translate(-50%,-82%)';
   // Only a visited island writes a name on its pets.
   if(side!==a.side&&button.firstChild)button.style.setProperty('--unscale',(1/size).toFixed(4));
   a.side=side;a.screenX=x;a.screenY=y
  }
 }
 return {pose};
}
