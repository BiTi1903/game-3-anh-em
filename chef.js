// Dresses one character. Every part is built in a fixed order, because joined pieces
// keep that order and later parts lie on top of earlier ones.
import * as T from './three.module.min.js?v=32f6b3b0cc66';
import {lookFor} from './closet.js?v=32f6b3b0cc66';
import {group} from './model-colors.js?v=32f6b3b0cc66';
import {adorn} from './finery.js?v=32f6b3b0cc66';
import {hairLocks} from './runway.js?v=32f6b3b0cc66';
import {sparkles} from './sparkle.js?v=32f6b3b0cc66';
import {chefLook} from './chef-look.js?v=32f6b3b0cc66';
import {chefLimbs} from './chef-limbs.js?v=32f6b3b0cc66';
import {chefClothes,chefJewellery,chefBack} from './chef-clothes.js?v=32f6b3b0cc66';
import {chefHead,chefSide,chefEar,chefCurls} from './chef-head.js?v=32f6b3b0cc66';
import {chefGaze,chefEye,chefBrow} from './chef-eyes.js?v=32f6b3b0cc66';
import {chefFace} from './chef-face.js?v=32f6b3b0cc66';
import {chefHat} from './chef-hats.js?v=32f6b3b0cc66';
import {chefCostume,chefPet} from './chef-costumes.js?v=32f6b3b0cc66';
import {chefEffects,chefGun,chefMotion} from './chef-poses.js?v=32f6b3b0cc66';
import {chefTeamKit,chefRide} from './chef-rig.js?v=32f6b3b0cc66';

export function chefs(kit){
 const {carve,sculpt,tailor,compact,cloths,bar,ball,ring,cyl,box,glow,jewel,star,metal,bothSides,label,shade,
  batch,joinRig,unlitLook,skinned}=kit;
 // A dressed character takes a weak phone longer than one frame to build. The
 // steps let a caller spread it over several. chef() runs them in one go.
 function chef(...order){
  const steps=chefSteps(...order);
  for(;;){
   const {done,value}=steps.next();
   if(done)return value
  }
 }
 function* chefSteps(parent,hero,look=[],name='',customer=false,armed=false,hands=null,rig=null,mastery=0){
  const rigged=!!rig;
  if(hero===0||hero===1)look=lookFor(hero,look);
  // What the parts hand on to each other. Each one lists what it adds.
  const who={parent,hero,look,customer,hands,rig,mastery,arenaKit:rig==='arena'};
  chefLook(kit,who);
  const {a,top,limbs,knees,wrists,color,apron,trim,bottom,boot,style,bang,headY}=who;
  chefLimbs(kit,who);
  yield;
  chefClothes(kit,who);
  chefJewellery(kit,who);
  chefBack(kit,who);
  const {accents}=who;
  yield;
  chefHead(kit,who);
  chefGaze(kit,who);
  for(const u of [-1,1]){
   chefEye(kit,who,u);
   chefBrow(kit,who,u);
   chefSide(kit,who,u);
   chefEar(kit,who,u)
  }
  chefCurls(kit,who);
  const {strands,lids}=who;
  yield;
  hairLocks(top,style,bang,color,{carve,ball,group,sculpt,compact,sew:tailor.sew,strands,batch,motion:accents});
  chefFace(kit,who);
  chefHat(kit,who);
  chefCostume(kit,who);
  chefPet(kit,who);
  if(name)label(a,0,2.128,0,1.28,.252,name,'#ffffff','#203d48');
  chefEffects(kit,who);
  if(armed)chefGun(kit,who);
  const {effects}=who;
  yield;
  who.fabricMotion=yield* adorn(look,a,top,limbs,{geo:kit.geo,mesh:kit.mesh,bothSides,carve,sculpt,tailor,compact,silk:cloths,group,bar,ball,ring,cyl,box,glow,jewel,batch,star,color,apron,trim,bottom,boot,gold:metal(look)});
  chefMotion(kit,who);
  const {move,animate,animated}=who;
  if(who.arenaKit)chefTeamKit(kit,who);
  yield;
  if(strands.isMaterial)batch(top,strands);
  batch(lids);batch(lids,true);
  wrists.forEach(b=>batch(b));
  if(rigged){
   knees.forEach(batch);
   batch(top,true)
  }
  batch(top);
  yield;
  [...limbs,effects].forEach(batch);
  yield;
  batch(a);move(null,false,null);
  const actor=who.actor={a,top,limbs,wrists,move,animate,animated,headY,lids};
  const near=rigged?chefRide(kit,who):a;
  actor.disc=shade(a,0,.01,0,1.26,.82);
  sparkles(near,unlitLook());
  if(skinned){
   // Limbs are modelled on straight joints, so that is how they are bound.
   const extent=new T.Box3().setFromObject(near).applyMatrix4(near.matrixWorld.clone().invert());
   for(const joint of [...limbs,...wrists,...knees])joint.rotation.set(0,0,0);
   joinRig(near,effects,extent);move(null,false,null)
  }
  return actor
 }
 return {chef,chefSteps}
}
