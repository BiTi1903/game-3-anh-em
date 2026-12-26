// Pet actions: meals, games, mastery, trips, eggs and hatching.
import {crops,gates} from './farm-catalog.js?v=390bff94b0d8';
import {outing} from './island-games.js?v=390bff94b0d8';
import {petDiet,traits,eggs,petSkill} from './pet-traits.js?v=390bff94b0d8';
import {eggsLeft,unmet,mystery,giftTaken,giftReady,rollEgg} from './mystery-egg.js?v=390bff94b0d8';
import {aquarium} from './aquarium.js?v=390bff94b0d8';
import {levels,friendship,routes,mastery} from './farm-numbers.js?v=390bff94b0d8';
import {petHunger,hourMs,away,petStage,petMeal,mealGain,fillPet,evolutionFoodCost,petMeals,awakenCost,awakenCrops,homeFor,petUpgrade,petPace} from './farm-rules-pets.js?v=390bff94b0d8';
import {routeSeconds,routeStars} from './farm-rules-isles.js?v=390bff94b0d8';
import {gilding,canGild,canBreed} from './farm-rules-hatch.js?v=390bff94b0d8';
import {storePrize} from './farm-rules-store.js?v=390bff94b0d8';
import {farmDay} from './farm-rules-day.js?v=390bff94b0d8';
import {mysteryBox} from './farm-save.js?v=390bff94b0d8';
import {owns,spend,record} from './farm-step-shared.js?v=390bff94b0d8';

function welcome(step,{pet,parents},relic){
 const {farm,now,random}=step;
 // Lower grades hatch without their parents. Only those at home count.
 const family=parents.filter(k=>owns(farm,k)),golden=relic&&farm.relics;
 // The closer parent passes down colour and one work speciality.
 if(family.length)farm.kin[pet]=family.reduce((a,b)=>farm.affection[a]>=farm.affection[b]?a:b);
 if(family.length&&random()<(golden?gilding.relicChance:gilding.chance)/100){
  farm.variants.push(pet);if(golden)farm.relics--
 }
 farm.adopted[pet]=now;farm.games[pet]=[0,0,0,0,now+petHunger.start*hourMs];
 farm.hatched.push(pet);if(!farm.preferred)farm.preferred=pet
}

function eat({farm,id,action,level}){
 if(!owns(farm,id)||!farm.food||level===levels.length)return false;
 // Old offline journals still replay the whole meal to the next level.
 const amount=action==='feedOne'?1:Math.min(farm.food,levels[level]-farm.fed[id]);
 farm.food-=amount;farm.fed[id]+=amount
}

function playTogether({farm,id,action,now}){
 if(!owns(farm,id)||away(farm,id))return false;
 const play=['brush','bath','ball','stroke'].indexOf(action);
 if(farm.games[id][play]>now)return false;
 farm.games[id][play]=now+friendship.wait*1000;
 farm.affection[id]=Math.min(100,farm.affection[id]+(action==='stroke'?friendship.stroke:friendship.play))
}

export const petSteps={
 helper({farm,id}){
  if(!owns(farm,id)||away(farm,id))return false;
  farm.helper=farm.preferred=id
 },
 petClock({farm,now}){
  // The first visit under the hunger rules. Everyone starts from a full meal.
  if(farm.hunger||!farm.hatched.length)return false;
  farm.hunger=1;
  for(const k of farm.hatched)farm.games[k][4]=now+petHunger.start*hourMs
 },
 meal({farm,id,index,now,level}){
  if(!owns(farm,id)||!petDiet(id).includes(index))return false;
  const grown=level===levels.length;
  if(grown&&(farm.games[id][4]>now||farm.affection[id]>=100&&!petStage(farm,id,now)))return false;
  if(!spend(farm,[[index,1]]))return false;
  const dish=petMeal(index);
  if(!grown)farm.fed[id]+=mealGain(farm,id,index);
  fillPet(farm,id,dish.hours,now);
  const bond=grown?dish.bond:index===traits[id].crop?friendship.favorite:friendship.meal;
  farm.affection[id]=Math.min(100,farm.affection[id]+bond)
 },
 evolveFeed({farm,id,now,level}){
  if(!owns(farm,id)||level>=levels.length)return false;
  const cost=evolutionFoodCost(id,level+1);
  if(!cost||farm.food<cost)return false;
  farm.food-=cost;farm.fed[id]=levels[level];
  fillPet(farm,id,petMeals[2].hours,now);
  farm.affection[id]=Math.min(100,farm.affection[id]+friendship.evolve)
 },
 treat({farm,id,level}){
  if(!owns(farm,id)||level===levels.length)return false;
  const favorite=traits[id].crop;
  if(!spend(farm,[[favorite,1]]))return false;
  const portions=crops[favorite].grow+1;
  const eaten=Math.min(levels[level]-farm.fed[id],portions);
  farm.affection[id]=Math.min(100,farm.affection[id]+2);farm.fed[id]+=eaten;
  farm.food+=portions-eaten
 },
 snack({farm,id,now,level}){
  if(!owns(farm,id)||away(farm,id)||level!==levels.length||!farm.food||farm.games[id][4]>now)return false;
  farm.food--;farm.affection[id]=Math.min(100,farm.affection[id]+1);
  farm.games[id][4]=now+30000
 },
 feed:eat,feedOne:eat,
 awaken({farm,id,level}){
  if(level!==10||farm.awakened.includes(id)||farm.stars<awakenCost||!spend(farm,awakenCrops))return false;
  farm.stars-=awakenCost;farm.awakened.push(id)
 },
 brush:playTogether,bath:playTogether,ball:playTogether,stroke:playTogether,
 explore({farm,id,index,crop,now}){
  const day=farmDay(now);
  if(!owns(farm,id)||away(farm,id)||homeFor(id)!==index||farm.harvests<gates.cook||
     farm.discoveries[index]>=day||crop!==outing(index,day).path.join(''))return false;
  farm.discoveries[index]=day;
  farm.affection[id]=Math.min(100,farm.affection[id]+friendship.explore);
  farm.stars+=friendship.exploreStars
 },
 gild({farm,id}){
  if(!canGild(farm,id)||away(farm,id)||farm.shards[id]<gilding.shards&&!farm.relics)return false;
  if(farm.shards[id]<gilding.shards)farm.relics--;
  farm.variants.push(id)
 },
 mastery({farm,id,index}){
  const plan=petUpgrade(farm,id);
  if(!plan?.available||index!==plan.rank)return false;
  farm.stars-=plan.cost;farm.food-=plan.food;farm.mastery[id]=plan.rank
 },
 feast({farm,id,now}){
  const starving=petStage(farm,id,now);
  if(!owns(farm,id)||away(farm,id)||farm.food<friendship.feastFood||farm.affection[id]>=100&&!starving)return false;
  farm.food-=friendship.feastFood;farm.affection[id]=Math.min(100,farm.affection[id]+friendship.feast);
  fillPet(farm,id,petMeals[2].hours,now)
 },
 breed({farm,index,now}){
  const egg=eggs[index];
  if(!canBreed(farm,egg))return false;
  farm.stars-=egg.stars;farm.nest={index,ready:now+egg.seconds*1000}
 },
 hatch(step){
  const {farm,now}=step;
  if(!farm.nest||farm.nest.ready>now)return false;
  welcome(step,eggs[farm.nest.index],true);farm.nest=null
 },
 buyEgg({user,farm,now}){
  if(!farm.hatched.length||!eggsLeft(farm,farmDay(now))||!unmet(farm).length)return false;
  // The replay on the server has no purse. It checks the gold with the balance.
  if(user.look){
   if((user.coins||0)<mystery.price)return false;
   user.coins-=mystery.price
  }
  const box=farm.mystery=mysteryBox(farm.mystery);
  box.eggs++;box.bought++;farm.log.eggs=(farm.log.eggs||0)+1
 },
 questEgg({user,farm,now}){
  if(!farm.hatched.length||!mystery.gift||giftTaken(farm,farmDay(now))||user.look&&!giftReady(user,farmDay(now)))return false;
  const box=farm.mystery=mysteryBox(farm.mystery);
  box.eggs+=mystery.gift;box.gifted++;farm.log.gift=true
 },
 openEgg(step){
  const {farm,random}=step;
  const box=farm.mystery;
  if(!farm.hatched.length||!box?.eggs)return false;
  const {grade,pet}=rollEgg(farm,random);
  box.eggs--;box.grade=grade;
  // A grade without a new pet pays stars. The golden relic waits for the nest.
  if(pet)welcome(step,eggs.find(e=>e.pet===pet),false);else farm.stars+=mystery.again[grade]
 },
 travel({farm,id,index,now,level}){
  const route=routes[index];
  if(!route||level<route.level||farm.trip||away(farm,id)||petStage(farm,id,now)===2)return false;
  const sk=petSkill(id,level,farm.awakened.includes(id));
  farm.trip={id,index,level,ready:now+Math.round(routeSeconds(route.seconds,sk)*1000*petPace(farm,id,now))}
 },
 return({user,farm,now}){
  if(!farm.trip||farm.trip.pending||farm.trip.ready>now)return false;
  const route=routes[farm.trip.index];
  const sk=petSkill(farm.trip.id,farm.trip.level,farm.awakened.includes(farm.trip.id));
  farm.stars+=routeStars(route,farm.trip.level,sk);
  storePrize(farm,route.food);farm.seeds+=route.seeds;
  if(farm.trip.id===12)farm.seeds+=farm.mastery[12]*mastery.cloud;
  if(farm.trip.id===20&&farm.mastery[20]){
   const tank=aquarium(user.aquarium,now);tank.pearls+=farm.mastery[20]*mastery.sea;user.aquarium=tank
  }
  if(farm.trip.index===2)farm.relics++;
  farm.trip=null;record(farm,'trips')
 }
};
