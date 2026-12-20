import {group} from './models.js?v=0b1ae9dd6603';
import {personality} from './island-games.js?v=0b1ae9dd6603';

export const accessories=['Không đeo','Nơ đào','Ngọc biển','Vương miện'];
export const bonds=[0,0,10,20];

// One compact rig per open garden. Keep it outside cached landscape passes.
export function keeper(kit,scene,user){
 const look=user.look.slice();
 look[32]=look[38]=0;
 const root=group(scene);
 const actor=kit.chef(root,user.hero,look,'',true);
 kit.shade(root,0,.02,0,1.2,.72);
 root.rotation.y=.4;
 root.visible=false;
 return {root,place(rx,rz,many){
  root.scale.setScalar(Math.min(.78,rx*(many?.15:.22)));
  root.position.set(-rx*(many?.26:.38),.03,rz*(many?.8:.59))
 },draw(time,action=''){
  root.visible=true;
  const dance=action==='dance',wave=action==='wave',heart=action==='heart';
  const beat=Math.sin(time*(dance?7:1.4));
  actor.top.rotation.z=(dance?.19:.05)*beat;
  actor.top.position.y=actor.headY+(dance?.07*Math.abs(beat):.018*Math.cos(time*2.4));
  actor.top.rotation.y=.12*Math.sin(time*1.12);
  actor.limbs[1].rotation.z=heart?-2.1:dance?-1.4-.4*beat:-.18;
  actor.limbs[3].rotation.z=heart?2.1:wave?2.4+.44*Math.sin(time*12):dance?1.4-.4*beat:1.1+.18*beat;
  actor.limbs[0].rotation.x=dance?.38*beat:0;
  actor.limbs[2].rotation.x=-actor.limbs[0].rotation.x
 }}
}
export function greet(a,player,now){
 if(!a||a.busy||a.commandUntil>now)return;
 const mood=personality(a.id),p=player.root.position;
 a.goalX=p.x+a.radius*(mood===0?1.02:.69);
 a.goalZ=p.z-.28;
 a.until=now+2700;a.wander=a.until;a.nap=0;a.visit=a.chase=a.destination=null;
 a.reactUntil=now+1700;
 a.rig.react(mood===2?'play':'pet')
}
export function changeCharm(actor,user){
 const id=actor.id;
 const choice=user?.petCharms?.[id];
 const kind=Number.isInteger(choice)&&accessories[choice]&&user.farm?.affection?.[id]>=bonds[choice]?choice:0;
 if((actor.charm||0)===kind)return;
 const kit=actor.maker;
 if(actor.pin){kit.clear(actor.pin);actor.pin.removeFromParent();actor.pin=null}
 actor.charm=kind;
 if(!kind)return;
 const pin=actor.pin=group(actor.root);
 const gold=0xffc241;
 if(kind===1){
  for(const j of [-1,1])kit.ball(pin,j*.095,0,0,.102,.088,.055,0xff5281,8);
  kit.ball(pin,0,0,.032,.06,.06,.05,gold,8)
 }else if(kind===2){
  kit.ring(pin,0,0,0,.12,.021,gold);
  kit.ball(pin,0,0,0,.086,.105,.08,0x33dfff,8)
 }else{
  kit.ring(pin,0,0,0,.16,.038,gold,true);
  for(let j=0;j<5;j++){
   const t=j*Math.PI*.4;
   kit.ball(pin,.14*Math.cos(t),.08,.14*Math.sin(t),.052,.1,.052,gold,8)
  }
 }
 kit.batch(pin)
}
