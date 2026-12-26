// Island actions: buildings, island levels, shifts and the order of the residents.
import {crops} from './farm-catalog.js?v=dd851ab2fa81';
import {aquarium} from './aquarium.js?v=dd851ab2fa81';
import {habitats} from './farm-numbers.js?v=dd851ab2fa81';
import {homeFor,away,petStage,petPace} from './farm-rules-pets.js?v=dd851ab2fa81';
import {islandStatus,siteOpen,locationOf,furnitureCost,lodgedCycles,lodging,period,islandPrize,improveBuilding} from './farm-rules-isles.js?v=dd851ab2fa81';
import {canGild,gilding} from './farm-rules-hatch.js?v=dd851ab2fa81';
import {storePrize} from './farm-rules-store.js?v=dd851ab2fa81';
import {spend} from './farm-step-shared.js?v=dd851ab2fa81';

function stashBuilding({farm,id,action,index,crop}){
 const {area}=crop||{};
 if(!Number.isInteger(area)||!farm.layout[area]?.includes(id)||farm.homes[area].length)return false;
 const list=farm.builds[area],vault=farm.vault[area];
 if(action==='storeBuild'){
  const at=list.findIndex(b=>b.slot===index);
  if(at<0||vault.length>=24)return false;
  const {kind,pet,rank}=list.splice(at,1)[0];vault.push({kind,pet,rank})
 }else{
  const b=vault[index];
  if(!b||!b.kind&&list.some(v=>v.pet===b.pet))return false;
  const slot=Array.from({length:islandStatus(farm,area).slots},(_,i)=>i)
   .find(i=>!list.some(v=>v.slot===i)&&siteOpen(list,locationOf({slot:i})));
  if(slot==null)return false;
  list.push({slot,...b});vault.splice(index,1)
 }
}

function placeBuilding({user,farm,id,action,index,crop,now}){
 const {area,kind,from,point}=crop||{},list=farm.builds[area];
 if(!Number.isInteger(area)||!list||farm.homes[area].length||!farm.layout[area].includes(id)||index>=islandStatus(farm,area).slots)return false;
 const relocating=action==='moveBuild';
 const destination=point??locationOf({slot:index});
 if(!siteOpen(list,destination,relocating?from:-1)||list.some(b=>b.slot===index&&(!relocating||b.slot!==from)))return false;
 if(relocating){
  const building=list.find(b=>b.slot===from);
  if(!building||from===index&&!point)return false;
  building.slot=index;
  if(point)Object.assign(building,locationOf(point));
  else{delete building.x;delete building.z}
 }else{
  const price=furnitureCost(kind);
  if(!Number.isInteger(kind)||!price||!kind&&[...list,...farm.vault[area]].some(b=>b.pet===id))return false;
  const tank=aquarium(user.aquarium,now);
  if(tank.pearls<price)return false;
  tank.pearls-=price;user.aquarium=tank;
  list.push({slot:index,kind,pet:kind?0:id,rank:1,...(point?locationOf(point):{})})
 }
}

function tendIsland({farm,action,index,now}){
 if(!habitats[index])return false;
 const {stars,rank,cost,canUpgrade}=islandStatus(farm,index,now);
 if(action==='buildIsland'){
  if(!canUpgrade)return false;
  farm.stars+=stars-cost;
  farm.lodges[index]={rank:rank+1,start:now}
 }else{
  if(!stars)return false;
  farm.stars+=stars;
  const lodge=farm.lodges[index],cycles=lodgedCycles(lodge,now);
  lodge.start=cycles===lodging.cycles?now:lodge.start+period()*cycles
 }
}

function collectShifts({farm,id,action,index,now}){
 const jobs=farm.homes[index];
 if(!jobs?.length)return false;
 // Single claims and batch claims must pay the same rewards in queue order.
 let remaining=0;
 for(const job of jobs){
  if(job.ready>now||action==='gather'&&job.id!==id){
   jobs[remaining++]=job;
   continue
  }
  const prize=islandPrize(farm,index,job.id,job.level,job.awakened);
  farm.jobs++;
  if(canGild(farm,job.id))farm.shards[job.id]=Math.min(gilding.shards,farm.shards[job.id]+1);
  storePrize(farm,prize.food);farm.stars+=prize.stars;farm.seeds+=prize.seeds
 }
 if(remaining===jobs.length)return false;
 jobs.length=remaining
}

export const islandSteps={
 storeBuild:stashBuilding,restoreBuild:stashBuilding,
 upgradeBuild({user,farm,id,index,crop,now}){
  const {area,rank}=crop||{};
  if(!Number.isInteger(area)||!farm.layout[area]?.includes(id))return false;
  const building=farm.builds[area].find(b=>b.slot===index);
  if(!building||building.rank+1!==rank||farm.homes[area].length)return false;
  const price=improveBuilding(building),tank=aquarium(user.aquarium,now);
  if(!price||tank.pearls<price)return false;
  tank.pearls-=price;user.aquarium=tank;building.rank=rank
 },
 build:placeBuilding,moveBuild:placeBuilding,
 buildIsland:tendIsland,pickup:tendIsland,
 swap({farm,id,index}){
  const lineup=farm.layout[homeFor(id)];
  if(!lineup||id===index||!lineup.includes(index))return false;
  const from=lineup.indexOf(id),to=lineup.indexOf(index);
  lineup[from]=index;lineup[to]=id
 },
 work({farm,id,index,now,level}){
  const home=habitats[index];
  if(away(farm,id)||petStage(farm,id,now)===2||!home||!home.pets.includes(id)||farm.harvests<crops[home.crop].need||!spend(farm,[[home.crop,1]]))return false;
  const awakened=farm.awakened.includes(id);
  farm.homes[index].push({id,level,awakened,ready:now+Math.round(islandPrize(farm,index,id,level,awakened).seconds*1000*petPace(farm,id,now))})
 },
 gather:collectShifts,gatherAll:collectShifts
};
