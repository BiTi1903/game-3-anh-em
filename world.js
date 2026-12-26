import {serverNow,actionTime} from './clock.js?v=0540f5a9dc55';
import {companionPath} from './companion.js?v=0540f5a9dc55';
import {aquarium,care,reefMilestones} from './aquarium.js?v=0540f5a9dc55';
import {gardenState,petLevel} from './farm.js?v=0540f5a9dc55';
import {petSkill} from './pet-traits.js?v=0540f5a9dc55';
import {lifeTask} from './growth.js?v=0540f5a9dc55';
import {fishExp} from './experience.js?v=0540f5a9dc55';
import {recordStep,drawFor} from './activity.js?v=0540f5a9dc55';

export function fishAction(user,op,id,args={},now=serverNow()){
 now=actionTime(user,now);
 const tank=user.aquarium??=aquarium({},now);
 // Match the introductory market in both the client and server replay.
 if(user.islandSeason===1&&(op==='buy'||op==='adopt')&&id>=3&&!(reefMilestones(tank)&4))return false;
 const farm=op==='survey'?user.farm||gardenState():args.rich||args.syrup||op==='mix'?user.farm:null;
 if((args.rich||op==='mix')&&!farm)return false;
 // Recompute the perk from the shared save. Older queued meals did not
 // opt into pet help and must replay at their original value.
 const helper=user.farm?.helper;
 const path=helper&&args.helper===helper?companionPath(helper,user.farm.mastery[helper]):null;
 const sk=op==='income'&&helper&&args.helper===helper?petSkill(helper,petLevel(user,helper),!!user.farm.awakened?.includes(helper)):null;
 const pearlBonus=sk?.kind==='pearl'?sk.value:0;
 const seen=[...tank.seen],area=tank.dive?.area;
 if(!care(tank,op,id,now,{...args,path,pearlBonus,farm,random:drawFor(user)}))return false;
 if(op==='survey')user.farm=farm;
 if(op==='feed'||op==='school')lifeTask(user,'fishMeal');
 fishExp(user,op,{id,tank,seen,area});
 recordStep(user,now,1,op,id,args);
 return true
}

// One new start for the three connected areas. An older save can be brought
// back once. The server replays the same transition, including pending actions.
export function changeSeason(user,restore=false,at=serverNow()){
 at=actionTime(user,at);
 const farm=gardenState(user.farm),tank=aquarium(user.aquarium,at);
 if(restore){
  if(user.islandSeason!==1||!user.islandArchive)return false;
  const previous=user.islandArchive;
  user.farm=gardenState(previous.farm);
  user.farm.mail=[...new Set([...user.farm.mail,...farm.mail])].slice(-96);
  user.aquarium=aquarium(previous.aquarium,at);
  user.islandSeason=2;
  delete user.islandArchive
 }else{
  if(user.islandSeason)return false;
  const first=gardenState(),start=aquarium({},at);
  if(JSON.stringify(farm)!==JSON.stringify(first)||JSON.stringify(tank)!==JSON.stringify(start)){
   user.islandArchive={farm,aquarium:tank}
  }
  // Keep the receipt list so delivered gifts cannot be claimed twice.
  first.mail=farm.mail;
  user.farm=first;user.aquarium=start;user.islandSeason=1
 }
 if(user.look){
  if(restore){
   const old=user.islandPreferences||{};
   user.petNames=old.names;user.farmPin=old.pin;user.reefFocus=old.focus;
   user.look[32]=user.farm.hatched.includes(old.pet)?old.pet:0;
   delete user.islandPreferences
  }else{
   if(user.islandArchive)user.islandPreferences={names:user.petNames,pin:user.farmPin,focus:user.reefFocus,pet:user.look[32]};
   delete user.petNames;delete user.farmPin;delete user.reefFocus;
   user.look[32]=0
  }
  delete user.reefTools;delete user.homeGoal;
  user.look[51]=0
 }
 recordStep(user,at,3,restore?1:0);
 return true
}
