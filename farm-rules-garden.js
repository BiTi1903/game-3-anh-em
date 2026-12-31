// Garden rules: what is open, rows and pots, growing time, seeds and the harvest that fits.
import {gates,recipes,floors,gardenLevels,seeding,crops} from './farm-catalog.js?v=058fd32e70cc';
import {companionPath} from './companion.js?v=058fd32e70cc';
import {traits} from './pet-traits.js?v=058fd32e70cc';
import {derive} from './numbers.js?v=058fd32e70cc';
import {money} from './format.js?v=058fd32e70cc';
import {land,perks,mastery,grow,research,perkMinutes} from './farm-numbers.js?v=058fd32e70cc';
import {activePetSkill} from './farm-rules-pets.js?v=058fd32e70cc';
import {capacity,stored} from './farm-rules-store.js?v=058fd32e70cc';
import {farmDay} from './farm-rules-day.js?v=058fd32e70cc';

// The gate behind each tab and each action. The points are in the catalog.
const tabGates=[null,'mill','deliver',null,'cook'];
export const tabNeed=index=>gates[tabGates[index]]||0;
const gateOf={mill:'mill',cook:'cook',claim:'cook',work:'cook',deliver:'deliver',customer:'deliver',upgrade:'deliver',oven:'deliver',build:'deliver',millBuild:'press'};
export function farmAccess(farm,action,index=0){
 if(action==='tab')return farm.harvests>=tabNeed(index);
 if(action==='cook'&&(!recipes[index]||farm.harvests<recipes[index].need))return false;
 return farm.harvests>=(gates[gateOf[action]]??0)
}
export const improveCost=i=>land.improve[i];
export let perkSeconds;
derive(()=>{perkSeconds=perks.seconds});
// Perks that add food to a harvest are paid by growing time, so a quick crop
// cannot farm them. The remainder is kept for the next pot.
export const quickHarvestMin=6;
// farm.harvests is the garden score behind every gate. Each crop pays its own
// points from the catalog, and so does helping a friend.
export const pointsLeft=(f,goal)=>Math.max(0,goal-f.harvests);
export const points=money;
export const pointsText=(f,goal)=>'Còn thiếu '+points(pointsLeft(f,goal))+' điểm vườn';
function harvestYield(farm,floor,p,id){
 const extra=id&&farm.mastery[id]===4&&p.crop===traits[id].crop&&companionPath(id,4).crop==='stock';
 return 1+Number(floor===4)+Number(farm.research[p.crop]>=3)+Number(!!extra)
}
// Fit complete pots. When space is tight prefer the smallest yields so a
// larger pot cannot block six smaller ones. Apply the result in plot order.
export function harvestPlan(farm,id,now,only){
 const free=capacity(farm)-stored(farm);
 let room=free;
 const ripe=[],plots=[];
 const end=only===undefined?farm.plots.length:only+1;
 let total=0;
 for(let i=only??0;i<end;i++){
  const p=farm.plots[i];
  if(!p||p.ready>now)continue;
  const amount=harvestYield(farm,tierOf(farm,i),p,id);
  ripe.push({i,amount});total+=amount
 }
 if(total<=free)return {plots:ripe,missing:0};
 ripe.sort((a,b)=>a.amount-b.amount);
 for(const pot of ripe){
  if(room<pot.amount)break;
  plots.push(pot);room-=pot.amount
 }
 const missing=!plots.length&&ripe.length?ripe[0].amount-free:0;
 return {plots:plots.sort((a,b)=>a.i-b.i),missing}
}
// Base rows keep their old index. Purchased rows follow them in purchase order.
// Old saves retain every unlocked row, including purchased extensions.
export const tiers=f=>f.opened??floors.filter(n=>n<=f.harvests).length;
// Route IDs are shared by the journey sheet and the unlock checks.
const tierTasks=[[],[],[0,1],[2,3],[2,3]];
export const needsBoth=floor=>floor===4;
export function pendingTasks(f,floor){
 const tasks=tierTasks[floor]||[];
 if(!tasks.length)return tasks;
 const done=[f.hatched.length,f.cooked,f.cargoCount,f.jobs];
 const missing=tasks.filter(i=>!done[i]);
 return needsBoth(floor)||missing.length===tasks.length?missing:[]
}
export function progress(f){
 while(f.opened<floors.length&&f.harvests>=floors[f.opened]&&!pendingTasks(f,f.opened).length){
  f.plots.splice(f.opened*3,0,null,null,null);f.opened++
 }
}

// Extension IDs 0–4 are the original second rows. Each later set of
// five adds another row without moving plants or renumbering pot upgrades.
export const stride=5;
export const gardenRank=f=>gardenLevels.filter(goal=>f.harvests>=goal).length;
export const tierRows=(f,n)=>1+f.expanded.filter(id=>id%stride===n).length;
export const potKey=(f,i)=>i<tiers(f)*3?i:3*(stride+f.expanded[Math.floor(i/3)-tiers(f)])+i%3;
export const tierOf=(f,i)=>Math.floor(potKey(f,i)/3)%stride;
export const rowOf=(f,i)=>Math.floor(potKey(f,i)/(stride*3));
export function rowStart(f,n,row=0){
 const offset=row?f.expanded.indexOf(n+stride*(row-1)):-1;
 return 3*(offset<0?n:tiers(f)+offset)
}
export function expansionPlan(f,n){
 const row=tierRows(f,n);
 if(n>=tiers(f)||row>=gardenLevels.length)return null;
 const need=Math.max(gates.widen[n],gardenLevels[row]),cost=expansionCost(n)*row;
 return {id:n+stride*(row-1),row,cost,need,available:f.harvests>=need&&f.stars>=cost}
}
const expansionCost=n=>land.row[n];
// Explicit claims also let returning players collect gifts for previously opened floors.
export const floorSeeds=(f,i)=>Number.isInteger(i)&&i>=2&&i<tiers(f)&&!f.seedGifts.includes(i)?seeding.gifts[i-2]:0;
export const seedSwaps=f=>seeding.swaps[tiers(f)-3]||0;
export const seedTrades=(f,now)=>Math.max(0,seedSwaps(f)-(f.log.day===farmDay(now)?f.log.swaps||0:0));
export const seedCost=i=>crops[i].seeds;
// Pots the player can sow with each crop now. Ordinary seeds never run out.
export const seedPots=(f,i)=>seedCost(i)?Math.floor(f.seeds/seedCost(i)):Infinity;
export function growTime(f,i,plot){
 const upgrade=f.pots[potKey(f,plot)]?.rank||0;
 const mist=f.helper===6?1-mastery.mist/100*f.mastery[6]:1;
 const sk=activePetSkill(f);
 const growBonus=sk?.kind==='grow'?1-sk.value/100:1;
 return Math.round(crops[i].seconds*1000*(tierOf(f,plot)===1?1-grow.hill/100:1)*(1-upgrade*(grow.pot/100))*
  (1-f.research[i]*(research.faster/100))*mist*growBonus*(f.drops?1-grow.drop/100:1))
}
export const dryPots=(f,now)=>f.plots.filter(p=>p&&!p.watered&&p.ready>now).length;
export const cropRanks=['Hạt mầm','Nảy lộc','Trĩu quả','Bội thu'];
export function cropUpgrade(f,i){
 if(!crops[i]||f.research[i]>=3)return null;
 const rank=f.research[i]+1,cost=research.cost[rank-1],quantity=research.crops[rank-1];
 return {rank,cost,quantity,available:crops[i].need<=f.harvests&&f.stars>=cost&&f.stock[i]>=quantity}
}
export function harvestBonus(rank){
 return (rank*research.faster)+'% nhanh hơn'+(rank>=2?' · +'+perks.research+' phần ăn/'+perkMinutes()+' phút':'')+(rank===3?' · +1 nông sản':'')
}
