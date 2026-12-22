import {serverNow,actionTime} from './clock.js?v=04aed9ca5f3d';
import {companionPath} from './companion.js?v=04aed9ca5f3d';
import {aquarium,care,reefMilestones,schoolMeal} from './aquarium.js?v=04aed9ca5f3d';
import {gardenState,petLevel} from './farm.js?v=04aed9ca5f3d';
import {petSkill} from './pet-traits.js?v=04aed9ca5f3d';
import {lifeTask} from './growth.js?v=04aed9ca5f3d';
import {recordStep,drawFor} from './activity.js?v=04aed9ca5f3d';

export function fishAction(user,op,id,args={},now=serverNow()){
 now=actionTime(user,now);
 const tank=user.aquarium??=aquarium({},now);
 // Match the introductory market in both the client and server replay.
 if(user.islandSeason===1&&(op==='buy'||op==='adopt')&&id>=3&&!(reefMilestones(tank)&4))return false;
 const farm=op==='survey'?user.farm||gardenState():args.rich?user.farm:null;
 if(args.rich&&!farm)return false;
 // Recompute the perk from the shared save. Older queued meals did not
 // opt into pet help and must replay at their original value.
 const helper=user.farm?.helper;
 const path=helper&&args.helper===helper?companionPath(helper,user.farm.mastery[helper]):null;
 const sk=op==='income'&&helper&&args.helper===helper?petSkill(helper,petLevel(user,helper),!!user.farm.awakened?.includes(helper)):null;
 const pearlBonus=sk?.kind==='pearl'?sk.value:0;
 if(!care(tank,op,id,now,{...args,path,pearlBonus,farm,random:drawFor(user)}))return false;
 if(op==='survey')user.farm=farm;
 if(op==='feed'||op==='school')lifeTask(user,'fishMeal');
 recordStep(user,now,1,op,id,args);
 return true
}

// One tap for the whole school, hungriest first. It repeats the single meal, so
// food, water, pearls and the server replay match feeding fish one by one.
// Stops when the food runs out or the glass needs a wipe.
export function feedSchool(user,args={},now=serverNow()){
 const fed=[],stock=()=>args.rich?user.farm?.food:undefined;
 for(;;){
  const [next]=schoolMeal(user.aquarium,now,stock());
  if(!next||!fishAction(user,'feed',next.key,{...args,filtered:true},now))return fed;
  fed.push(next)
 }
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
  delete user.reefTools;
  user.look[51]=0
 }
 recordStep(user,at,3,restore?1:0);
 return true
}
