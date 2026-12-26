// Storage actions: mill, oven, press, orders, the cloud ship, tasks and boosts.
import {gates,crops,recipes} from './farm-catalog.js?v=b787d2811cca';
import {aquarium} from './aquarium.js?v=b787d2811cca';
import {press,freight,trade,speedups,foodTrades,oven} from './farm-numbers.js?v=b787d2811cca';
import {shiftFor} from './farm-rules-pets.js?v=b787d2811cca';
import {costOfBarn,costOfOven,storePrize,unpackFood,fitsLarder,seedFoodYield,pressCost,pressSeconds,syrupFood,boostTargets,boostsLeft,cookSeconds} from './farm-rules-store.js?v=b787d2811cca';
import {tasks,visitor,shipments,orderStars,orders,orderGold} from './farm-rules-day.js?v=b787d2811cca';
import {spend,record} from './farm-step-shared.js?v=b787d2811cca';

function enlargeStation({farm,action}){
 const barn=action==='upgrade',cost=barn?costOfBarn(farm):costOfOven(farm);
 if(farm.stars<cost||(barn?farm.barn>=6:farm.oven>=3))return false;
 farm.stars-=cost;farm[barn?'barn':'oven']++
}

export const storeSteps={
 tutorial({farm}){
  if(farm.tutorial)return false;
  farm.tutorial=true
 },
 claim({user,farm,index,now}){
  const item=tasks(farm,now,aquarium(user.aquarium,now))[index];
  if(!item||item.claimed||item.value<item.goal)return false;
  (item.today?farm.log:farm).claimed.push(index);
  farm.stars+=item.stars;storePrize(farm,item.food)
 },
 unpack({farm}){
  if(!unpackFood(farm))return false
 },
 seedFood({farm}){
  if(farm.seeds<1||!fitsLarder(farm,seedFoodYield))return false;
  farm.seeds--;farm.food+=seedFoodYield
 },
 millBuild({farm}){
  if(farm.harvests<gates.press||farm.pressBuilt||farm.stars<press.build)return false;
  farm.stars-=press.build;farm.pressBuilt=true
 },
 pressUpgrade({farm,index}){
  const cost=pressCost(farm);
  if(!farm.pressBuilt||farm.press||!cost||farm.stars<cost||index!==farm.pressRank+1)return false;
  farm.stars-=cost;farm.pressRank=index
 },
 press({farm,now}){
  if(!farm.pressBuilt||farm.press||!spend(farm,[[1,press.berries]]))return false;
  farm.press=now+pressSeconds(farm)*1000
 },
 bottle({farm,now}){
  if(!farm.press||farm.press>now)return false;
  farm.press=0;farm.pulp+=press.juice[farm.pressRank]
 },
 syrup({farm}){
  if(!farm.pulp||!spend(farm,[[0,press.carrots]]))return false;
  farm.pulp--;farm.nectar++;storePrize(farm,syrupFood)
 },
 cargo({user,farm,index,crop,now,helperSkill}){
  const order=freight[index],batch=farm.cargo,step=batch?.step||0;
  if(!order||order.need>farm.harvests||step!==crop||batch&&(batch.index!==index||now<batch.ready))return false;
  if(step<2){
   const stage=order.steps[step];
   if(!spend(farm,stage.uses))return false;
   farm.cargo={index,step:step+1,ready:now+stage.seconds*1000}
  }else{
   const tank=aquarium(user.aquarium,now);
   tank.pearls+=order.pearls;user.aquarium=tank;
   const bonusStars=helperSkill?.kind==='order'?helperSkill.value:0;
   farm.seeds+=order.seeds;farm.stars+=order.stars+bonusStars;farm.cargo=null;farm.cargoCount++;
   user.coins=(user.coins||0)+trade.boat;record(farm,'delivered')
  }
 },
 customer({user,farm,index,now,helperSkill}){
  const v=visitor(farm,now);
  if(index!==v.turn||v.done||farm.harvests<gates.deliver||!spend(farm,v.uses))return false;
  const bonusStars=helperSkill?.kind==='order'?helperSkill.value:0;
  farm.stars+=bonusStars;
  farm.visitor=v.turn;record(farm,'delivered');user.coins=(user.coins||0)+v.gold
 },
 buyBoost({farm,index}){
  const item=speedups[index];
  if(!item||farm.stars<item.stars)return false;
  farm.stars-=item.stars;farm.boosts[index]++
 },
 buyBoostFood({farm,index}){
  const item=speedups[index];
  if(!item||farm.food<item.food)return false;
  farm.food-=item.food;farm.boosts[index]++
 },
 tradeFood({user,farm,index,now}){
  const deal=foodTrades[index];
  if(!deal||farm.food<deal.food)return false;
  farm.food-=deal.food;
  if(deal.kind==='pearls'){
   const tank=aquarium(user.aquarium,now);tank.pearls+=deal.amount;user.aquarium=tank
  }else farm[deal.kind]+=deal.amount
 },
 useBoost({farm,index,crop,now}){
  const item=speedups[index];
  if(!item||!farm.boosts[index])return false;
  // Older journals carry no target. They speed up the longest wait.
  const targets=boostTargets(farm,now);
  const target=crop?.kind?targets.find(t=>t.kind===crop.kind&&t.id===crop.id):targets[0];
  if(!target||boostsLeft(farm,now)<=0)return false;
  const cut=ready=>Math.max(now,ready-item.seconds*1000),{kind}=target;
  if(kind==='plot')farm.plots[target.id].ready=cut(target.ready);
  else if(kind==='oven'){for(const j of farm.queue)if(j.ready>now)j.ready=cut(j.ready)}
  else if(kind==='shift')shiftFor(farm,target.id).ready=cut(target.ready);
  else if(kind==='press')farm.press=cut(target.ready);
  else farm[kind].ready=cut(target.ready);
  farm.log.boosts=(farm.log.boosts||0)+1;
  farm.boosts[index]--
 },
 mill({farm,index}){
  if(!crops[index]||!fitsLarder(farm,crops[index].food)||!spend(farm,[[index,crops[index].mill]]))return false;
  farm.food+=crops[index].food
 },
 serve({farm,index}){
  if(!farm.goods[index]||!fitsLarder(farm,recipes[index].food))return false;
  farm.goods[index]--;farm.food+=recipes[index].food
 },
 crate({user,farm,index,now,helperSkill}){
  const pair=shipments[index];
  if(!pair||farm.harvests<gates.crate||pair.some(i=>!farm.goods[i]))return false;
  for(const i of pair)farm.goods[i]--;
  const tank=aquarium(user.aquarium,now);
  tank.pearls+=trade.pearls[index];user.aquarium=tank;
  farm.stars+=orderStars(trade.crate[index],helperSkill);farm.cargoCount++;record(farm,'delivered')
 },
 cook({farm,index,now,level,helperSkill}){
  const recipe=recipes[index];
  if(!recipe||farm.queue.length>=oven.slots+farm.oven||!spend(farm,recipe.uses))return false;
  const duration=cookSeconds(recipe,level,helperSkill);
  farm.queue.push({index,ready:Math.max(now,farm.queue.at(-1)?.ready||0)+duration*1000})
 },
 take({farm,now}){
  if(!farm.queue.length||farm.queue[0].ready>now)return false;
  while(farm.queue[0]?.ready<=now){const item=farm.queue.shift().index;if(item===0)storePrize(farm,recipes[item].food);else farm.goods[item]++;record(farm,'cooked')}
 },
 deliver(step){
  const {user,farm,index,helperSkill}=step;
  if(farm.harvests<gates.deliver)return false;
  const order=orders(farm)[index];
  if(!order||!spend(farm,order[1]))return false;
  farm.stars+=orderStars(order[2],helperSkill);user.coins=(user.coins||0)+orderGold(order[2]);step.orderSize=order[2];record(farm,'delivered')
 },
 upgrade:enlargeStation,oven:enlargeStation
};
