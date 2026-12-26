// The farm rules every screen, test and the server import. The rules themselves are in farm-rules-*.js,
// the save in farm-save.js and the actions in farm-step*.js. This file runs one action or a whole batch.
import {crops,gates,helping} from './farm-catalog.js?v=84ef87604b26';
import {serverNow,actionTime} from './clock.js?v=84ef87604b26';
import {recordStep} from './activity.js?v=84ef87604b26';
import {petDiet} from './pet-traits.js?v=84ef87604b26';
import {shareMeals} from './meal-plan.js?v=84ef87604b26';
import {aquarium} from './aquarium.js?v=84ef87604b26';
import {levels,habitats,grow} from './farm-numbers.js?v=84ef87604b26';
import {away,petStage,petLevel,petFullUntil} from './farm-rules-pets.js?v=84ef87604b26';
import {tiers,progress} from './farm-rules-garden.js?v=84ef87604b26';
import {storePrize} from './farm-rules-store.js?v=84ef87604b26';
import {tasks,farmDay} from './farm-rules-day.js?v=84ef87604b26';
import {gardenState,helpKey} from './farm-save.js?v=84ef87604b26';
import {applyStep} from './farm-step.js?v=84ef87604b26';
export {crops,recipes,floors,terraces,gates,gardenLevels,helping,seeding,seedPrice} from './farm-catalog.js?v=84ef87604b26';
export {eggs,parentsNeeded} from './pet-traits.js?v=84ef87604b26';
export {requests,freight,speedups,foodTrades,levels,routes,habitats,store,oven,press,trade,perkMinutes,grow,research,rare,perks,growth,friendship,work,mastery,
 builds} from './farm-numbers.js?v=84ef87604b26';
export {awakenCost,awakenCrops,bondStep,abilities,petLevel,evolutionFoodCost,mealGain,petMeal,petHunger,petFullUntil,petStage,hungryPets,petPace,
 activePetSkill,homeFor,petWork,shiftFor,jobTarget,away,dragons,masteryNames,specialtyBonus,petUpgrade} from './farm-rules-pets.js?v=84ef87604b26';
export {routeSeconds,routeStars,islandTiers,lodging,islandPerk,islandSlots,unlockedIsland,islandStatus,homeYield,locationOf,siteOpen,furnitureCost,islandPrize,
 buildBonus,improveBuilding} from './farm-rules-isles.js?v=84ef87604b26';
export {gilding,canGild,canBreed} from './farm-rules-hatch.js?v=84ef87604b26';
export {tabNeed,farmAccess,improveCost,perkSeconds,quickHarvestMin,pointsLeft,points,pointsText,harvestPlan,tiers,needsBoth,pendingTasks,gardenRank,tierRows,
 potKey,tierOf,rowOf,rowStart,expansionPlan,floorSeeds,seedSwaps,seedTrades,seedCost,seedPots,growTime,dryPots,cropRanks,cropUpgrade,harvestBonus} from './farm-rules-garden.js?v=84ef87604b26';
export {boostLimit,syrupFood,seedFoodYield,millRate,larder,fitsLarder,larderRoom,heldFood,boostTargets,boostsLeft,capacity,stored,cookSeconds,pressSeconds,
 pressCost,costOfBarn,costOfOven,enough} from './farm-rules-store.js?v=84ef87604b26';
export {orderGold,orderStars,orders,farmDay,tasks,shipments,climate,visitor} from './farm-rules-day.js?v=84ef87604b26';
export {gardenState} from './farm-save.js?v=84ef87604b26';

export function tend(user,id,action,index=0,crop=0,now=serverNow(),replaying=false){
 // These retired actions exist only to restore journals from older clients.
 if(!replaying&&['feed','feedOne','snack','treat'].includes(action))return false;
 if(!replaying)now=actionTime(user,now);
 // Server replay already owns a private normalized copy.
 const farm=replaying?user.farm:gardenState(user.farm);
 if(!applyStep(user,farm,id,action,index,crop,now))return false;
 user.farm=gardenState(farm);
 return true
}

// A horizontal sweep repeats the first pot's action, never uproots a growing
// crop and never plants in gaps during a harvest. Commit the row once in UI.
export function sweep(user,id,from,to,crop,now=serverNow(),water=false){
 now=actionTime(user,now);
 const farm=gardenState(user.farm);
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<0||
    Math.floor(from/3)!==Math.floor(to/3)||Math.max(from,to)>=farm.plots.length)return false;
 const first=farm.plots[from];
 if(water?!first||first.ready<=now:first&&first.ready>now)return false;
 // One copy for the row, but preserve the precise ordered replay journal.
 const base=tiers(farm);
 let changed=false;
 for(let i=from;;i+=Math.sign(to-from)){
  const index=i>=base*3?i+(tiers(farm)-base)*3:i;
  const p=farm.plots[index];
  const eligible=water?p&&!p.watered&&p.ready>now:first?p&&p.ready<=now:!p;
  if(eligible&&applyStep(user,farm,id,water?'sprinkle':'plot',index,crop,now))changed=true;
  if(i===to)break
 }
 if(changed)user.farm=gardenState(farm);
 return changed
}

// One tap for a whole garden, stock, island or prize list. It repeats the same
// step a player would tap: each one is checked and journalled on its own, so
// the server replays it as is and journals from older clients stay valid.
// Returns how many steps went through. The pinned order keeps its goods.
function repeat(user,now,run){
 now=actionTime(user,now);
 const farm=gardenState(user.farm);
 let count=0;
 run(farm,(id,action,index=0,crop=0)=>{
  if(!applyStep(user,farm,id,action,index,crop,now))return false;
  count++;return true
 },now);
 if(count)user.farm=gardenState(farm);
 return count
}
export const waterAll=(user,id,now=serverNow())=>
 repeat(user,now,(farm,step)=>farm.plots.forEach((_,i)=>step(id,'sprinkle',i)));
export const millAll=(user,id,crop,keep=0,now=serverNow(),most=Infinity)=>
 repeat(user,now,(farm,step)=>{for(let n=0;n<most&&farm.stock[crop]-crops[crop].mill>=keep&&step(id,'mill',crop);)n++});
export const claimAll=(user,id,now=serverNow())=>
 repeat(user,now,(farm,step,at)=>tasks(farm,at,aquarium(user.aquarium,at))
  .forEach((t,i)=>{if(!t.claimed&&t.value>=t.goal)step(id,'claim',i)}));
const spare=(f,keep)=>f.stock.map((n,i)=>n-(keep.get(i)||0));
// One meal for each resident at home that still grows or is hungry. The worn
// out come first, then the hungry, then whoever has been full the shortest.
// With `hungry` the pets that only eat to grow are left alone.
export function mealPlan(f,area,keep=new Map(),now=serverNow(),hungry=false){
 const pets=(f.layout[area]||[]).filter(id=>f.hatched.includes(id)&&!away(f,id)&&
  (petStage(f,id,now)||!hungry&&petLevel({farm:f},id)<levels.length));
 pets.sort((a,b)=>petStage(f,b,now)-petStage(f,a,now)||petFullUntil(f,a)-petFullUntil(f,b)||a-b);
 return shareMeals(pets.map(id=>[id,petDiet(id)]),spare(f,keep))
}
// Serve exactly the plan that the player saw.
export const feedPets=(user,plan,now=serverNow())=>
 repeat(user,now,(farm,step)=>plan.forEach(([id,crop])=>step(id,'meal',crop)));
// Every free resident starts a shift. The garden helper keeps its place and a
// worn-out pet rests.
export function shiftPlan(f,area,keep=new Map(),now=serverNow()){
 const {crop}=habitats[area];
 if(f.harvests<Math.max(gates.cook,crops[crop].need))return [];
 return f.layout[area].filter(id=>f.hatched.includes(id)&&id!==f.helper&&!away(f,id)&&petStage(f,id,now)<2)
  .slice(0,Math.max(0,spare(f,keep)[crop]))
}
export const workIsland=(user,area,keep,now=serverNow())=>
 repeat(user,now,(farm,step,at)=>shiftPlan(farm,area,keep,at).forEach(id=>step(id,'work',area)));

// Messages stay readable on the server across a lost connection. Record the
// receipt with the benefit in the same versioned farm save.
export function receiveGifts(user,messages,now=serverNow()){
 now=actionTime(user,now);
 const farm=gardenState(user.farm),received=[];
 for(const m of messages){
  if(!m||!/^\d+-[0-9a-f]{10}$/.test(m.id)||farm.mail.includes(m.id))continue;
  if(m.kind==='water'){
   const growing=farm.plots.find(p=>p&&!p.watered&&p.ready>now);
   if(growing){growing.ready-=Math.ceil((growing.ready-now)*grow.friend/100);growing.watered=true}
   else farm.drops++
  }else if(m.kind==='gift')storePrize(farm,grow.gift);
  else continue;
  farm.mail.push(m.id);received.push(m)
 }
 if(received.length){
  user.farm=gardenState(farm);
  recordStep(user,now,2,received.map(m=>m.id))
 }
 return received
}

// Watering a friend's garden or sending a gift pays points, once for each
// friend and day. The server checks the step against the delivered help.
export const helpsLeft=(f,now)=>Math.max(0,helping.friends-(f.helped||[]).filter(k=>+k.slice(0,5)===farmDay(now)).length);
export function helpFriend(user,friend,day,now=serverNow()){
 now=actionTime(user,now);
 const farm=gardenState(user.farm),today=farmDay(now),key=day+'-'+friend;
 if(!helpKey.test(key)||day!==today&&day!==today-1)return 0;
 const list=(farm.helped||[]).filter(k=>+k.slice(0,5)>=today-1);
 if(list.includes(key)||list.filter(k=>+k.slice(0,5)===day).length>=helping.friends)return 0;
 farm.helped=[...list,key];farm.harvests+=helping.points;
 progress(farm);
 user.farm=gardenState(farm);
 recordStep(user,now,4,friend,day);
 return helping.points
}
