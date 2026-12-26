// Garden actions: sowing, watering, picking, pots, rows and seeds.
import {gates,crops,seedPrice} from './farm-catalog.js?v=6d7e96be0085';
import {companionPath} from './companion.js?v=6d7e96be0085';
import {traits} from './pet-traits.js?v=6d7e96be0085';
import {rare,perks,grow} from './farm-numbers.js?v=6d7e96be0085';
import {seedCost,growTime,tierOf,perkSeconds,potKey,expansionPlan,stride,cropUpgrade,floorSeeds,seedTrades,improveCost,quickHarvestMin,harvestPlan} from './farm-rules-garden.js?v=6d7e96be0085';
import {spend} from './farm-step-shared.js?v=6d7e96be0085';

const canPlant=(farm,i)=>farm.seeds>=seedCost(i);

function plant(step,i,plot){
 const {farm,now,weather,random,helperSkill}=step;
 farm.seeds-=seedCost(i);
 const duration=growTime(farm,i,plot);
 const lucky=helperSkill?.kind==='lucky'?helperSkill.value/100:0;
 const lucked=farm.harvests>=gates.terrace&&random()<((weather.rain?rare.rain:rare.chance)/100+lucky);
 const watered=farm.drops>0;
 if(watered)farm.drops--;
 return {crop:i,ready:now+duration,start:now,watered,...(lucked?{rare:true}:{})}
}

function harvest(step,{i,amount}){
 const {farm,id,weather,level,helperSkill}=step;
 const p=farm.plots[i];
 const floor=tierOf(farm,i);step.picked.push(crops[p.crop].seconds);step.earned+=crops[p.crop].points;
 const rank=farm.research[p.crop];
 let more=0;
 farm.stock[p.crop]+=amount;
 if(id&&farm.mastery[id]===4&&p.crop===traits[id].crop){
  const {crop}=companionPath(id,4);
  if(crop==='food')more+=perks.companion;
  else if(crop!=='stock')farm[crop]++
 }
 const favorite=farm.harvests>=gates.terrace&&p.crop===weather.favorite;
 more+=(rank>=2?perks.research:0)+(level>=7?perks.pet:0)+(helperSkill?.kind==='bounty'?helperSkill.value:0)+
  (farm.awakened.includes(id)?perks.awake:0)+(farm.improved.includes(floor)?perks.improved:0)+(floor===2?perks.autumn:0)+(favorite?perks.season:0);
 farm.crumbs=(farm.crumbs||0)+more*crops[p.crop].seconds;
 farm.food+=Math.floor(farm.crumbs/perkSeconds);farm.crumbs%=perkSeconds;
 if(floor===3&&p.watered)farm.stars+=rare.brook;
 if(p.rare){farm.stars+=rare.stars;farm.seeds+=rare.seeds}
 farm.plots[i]=level>=10&&farm.replant&&canPlant(farm,p.crop)?plant(step,p.crop,i):null;
 return true
}

function dressPot({farm,action,index}){
 if(index>=farm.plots.length)return false;
 const pot=farm.pots[potKey(farm,index)]??={rank:0,style:0};
 if(action==='style')pot.style=(pot.style+1)%4;
 else{
  const cost=grow.potCost[pot.rank];
  if(pot.rank>=3||farm.stars<cost)return false;
  farm.stars-=cost;pot.rank++
 }
}

export const gardenSteps={
 replant({farm,level}){
  if(level<10)return false;
  farm.replant=!farm.replant
 },
 expand({farm,index}){
  const plan=expansionPlan(farm,index%stride);
  if(!plan?.available||plan.id!==index)return false;
  farm.stars-=plan.cost;farm.expanded.push(index)
 },
 style:dressPot,pot:dressPot,
 sprinkle({farm,index,now,level,helperSkill}){
  const p=farm.plots[index];
  if(!p||p.watered||p.ready<=now)return false;
  const plain=1-(level>=3?grow.waterPet:grow.water)/100,keep=helperSkill?.kind==='water'?Math.min(plain,1-helperSkill.value/100):plain;
  p.ready=now+Math.ceil((p.ready-now)*keep);p.watered=true
 },
 research({farm,index,crop}){
  const plan=cropUpgrade(farm,index);
  if(!plan?.available||plan.rank!==crop)return false;
  farm.stars-=plan.cost;farm.stock[index]-=plan.quantity;farm.research[index]=plan.rank
 },
 floorSeeds({farm,index}){
  const amount=floorSeeds(farm,index);
  if(!amount)return false;
  farm.seedGifts.push(index);farm.seeds+=amount
 },
 tradeSeed({farm,index,now}){
  const price=seedPrice[index];
  if(!price||seedTrades(farm,now)<=0||!spend(farm,[price]))return false;
  farm.log.swaps=(farm.log.swaps||0)+1;farm.seeds++
 },
 improve({farm,index,base}){
  const cost=improveCost(index);
  if(farm.harvests<gates.terrace||index>=base||farm.stars<cost||farm.improved.includes(index))return false;
  farm.stars-=cost;farm.improved.push(index)
 },
 rain({farm,now,base}){
  if(base<5||farm.log.rain||!farm.plots.some(p=>p&&p.ready>now))return false;
  farm.log.rain=true;
  for(const p of farm.plots)if(p&&p.ready>now)p.ready=now
 },
 plantAll(step){
  const {farm,crop,level,seed}=step;
  if(level<4||!seed||!canPlant(farm,crop)||!farm.plots.includes(null))return false;
  farm.plots=farm.plots.map((p,i)=>p||(canPlant(farm,crop)?plant(step,crop,i):null))
 },
 collect(step){
  const {farm,id,now}=step;
  if(farm.plots.length<quickHarvestMin)return false;
  const {plots}=harvestPlan(farm,id,now);
  if(!plots.length)return false;
  for(const pot of plots)harvest(step,pot)
 },
 plot(step){
  const {farm,id,index,crop,now,seed}=step;
  if(index>=farm.plots.length||!seed)return false;
  if(!farm.plots[index]&&canPlant(farm,crop))farm.plots[index]=plant(step,crop,index);
  else{
   const [pot]=harvestPlan(farm,id,now,index).plots;
   if(!pot)return false;
   harvest(step,pot)
  }
 }
};
