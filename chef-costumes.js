// Costumes and jokes worn over the clothes, and the pet standing alongside.
import * as T from './three.module.min.js?v=e5adaa8e8d1e';
import {brass,espresso,ivory,navy,peach,pi,red} from './model-colors.js?v=e5adaa8e8d1e';
import {petGrade} from './pet-traits.js?v=e5adaa8e8d1e';
import {petGrowth} from './pets.js?v=e5adaa8e8d1e';

export function chefCostume(kit,who){
 const {box,ball,orb,mesh,ring,cyl,bar}=kit;
 const {costume,a,silly,limbs}=who;
 if(costume===1){
  box(a,0,.629,.309,.652,.578,.146,0xbd5a24,.067);
  box(a,0,.629,.389,.587,.51,.079,0xffdda1,.039);
  for(const u of [-1,1]){
   ball(a,.153*u,.848,.336,.205,.132,.097,0xb55228);
   ball(a,.152*u,.845,.383,.18,.104,.066,0xffdda1);
   orb(a,.102*u,.654,.427,.024,espresso);ball(a,.171*u,.597,.43,.05,.025,.01,peach)
  }
  mesh(a,new T.TorusGeometry(.046,.01,8,16,pi),espresso,0,.599,.441).rotation.z=pi
 }else if(costume===2){
  ring(a,0,.514,0,.387,.131,brass,true);
  orb(a,0,.68,.434,.146,brass);ball(a,0,.635,.581,.121,.043,.081,0xff691f);
  for(const u of [-1,1])orb(a,.076*u,.706,.542,.023,espresso)
 }else if(costume===3){
  box(a,0,.63,0,.613,.52,.66,red,.049);
  box(a,0,.638,.343,.1,.55,.02,brass);box(a,0,.637,.343,.625,.099,.023,brass);
  for(const u of [-1,1])ring(a,u*.096,.662,.38,.08,.029,brass)
 }
 if(silly===1)for(const foot of [limbs[0],limbs[2]]){
  ball(foot,0,-.352,.09,.132,.124,.199,0xff761c);
  for(const u of [-1,1]){
   orb(foot,.087*u,-.319,.222,.048,ivory);orb(foot,.087*u,-.314,.256,.023,navy);
   ball(foot,.056*u,-.312,-.122,.053,.082,.081,red).rotation.z=-.34*u
  }
  ring(foot,0,-.377,.289,.039,.014,red)
 }else if(silly===2){
  box(a,0,.74,-.324,.473,.424,.202,ivory,.051);
  box(a,0,.953,-.322,.505,.069,.24,ivory,.032);
  box(a,.149,.841,-.433,.107,.047,.028,brass,.012);
  cyl(a,0,.384,-.488,.131,.217,ivory,.163);
  cyl(a,0,.541,-.502,.235,.18,ivory,.105);
  cyl(a,0,.635,-.502,.201,.019,0x53cbd8);
  ring(a,0,.652,-.502,.222,.039,ivory,true);
  for(const u of [-1,1])bar(a,[.214*u,.888,.169],[.239*u,.642,-.331],.033,0x89d4ed)
 }else if(silly===3){
  let q=[0,.429,-.187];for(let i=0;i<=24;i++){
   const next=[.081*Math.cos(i*.47),.475+.081*Math.sin(i*.47),-.273-i*.013];bar(a,q,next,.029,peach);q=next
  }
 }
}

export function chefPet(kit,who){
 const {petModel}=kit;
 const {look,arenaKit,a,mastery}=who;
 if(look[32]&&!arenaKit){
  const grade=look[51]||0,level=petGrowth(grade);
  const pet=petModel(a,look[32],grade,mastery);
  if(petGrade(look[32])===4){
   // Wide wings go behind the arm and the feet stay on the ground, so the
   // camera does not have to step back from the hero.
   pet.scale.multiplyScalar(.8);
   // A long body stands further out, or its head would hide the hero's face.
   const box=new T.Box3().setFromObject(pet);
   pet.position.set(look[32]>=39?.98+.04*level:.76+.05*level,-box.min.y,look[32]>=39?-.5:-.34)
  }else pet.position.set((look[32]>=8?.869:.69)+.065*level,(look[32]>=8?.563:.45)+.049*level,.064)
 }
}
