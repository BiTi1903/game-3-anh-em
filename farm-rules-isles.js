// Pet island rules: island levels, buildings, shifts, trips and what each of them pays.
import {serverNow} from './clock.js?v=477293ade952';
import {talent,traits} from './pet-traits.js?v=477293ade952';
import {numbers} from './numbers.js?v=477293ade952';
import {habitats,work,builds,mastery} from './farm-numbers.js?v=477293ade952';
import {dragons,bondStep} from './farm-rules-pets.js?v=477293ade952';

export function routeSeconds(seconds,skill){
 const pct=skill?.kind==='expedition'?skill.value:0;
 return Math.max(20,Math.ceil(seconds*(100-pct)/100))
}
export const routeStars=(route,level,skill)=>route.stars+Math.floor(level/2)+(skill?.kind==='expedition'?skill.extra:0);
// Arrival of the first resident opens its habitat, including past saves.
const levelNames=['Cấp 1','Cấp 2','Cấp 3','Cấp 4','Cấp 5'],islandNames=habitats.map(h=>h.name);
export const islandTiers=['Đồng cỏ','Thủy tinh','Hổ phách','Thiên hà'];
export const lodging=numbers('pets.lodge',{area:'pets',title:'Nâng cấp đảo'},{
 cost:[[8,20,50,100],'Giá nâng',{unit:'sao',names:['Lên cấp 2','Lên cấp 3','Lên cấp 4','Lên cấp 5']}],
 residents:[[2,3,4,5],'Số Pet cần có trên đảo',{min:1,max:9,names:['Lên cấp 2','Lên cấp 3','Lên cấp 4','Lên cấp 5']}],
 jobs:[[0,0,8,20],'Số ca làm cần xong',{unit:'ca',names:['Lên cấp 2','Lên cấp 3','Lên cấp 4','Lên cấp 5']}],
 stars:[[0,1,2,3,4],'Sao đảo tự sinh mỗi lượt',{unit:'sao',max:1000,names:levelNames}],
 minutes:[30,'Một lượt sinh sao dài',{time:'m',min:1}],
 cycles:[12,'Số lượt tích lũy tối đa khi chưa thu',{unit:'lượt',min:1,max:1000}],
 slots:[[4,8,12,12,12],'Ô xây dựng',{unit:'ô',max:12,names:levelNames,rising:true}],
 faster:[[0,0,0,20,20],'Giảm thời gian mỗi ca',{unit:'%',max:90,names:levelNames}],
 giftFood:[[2,0,0,0],'Quà cấp 5 mỗi ca · Phần ăn',{unit:'phần ăn',names:islandNames}],
 giftSeeds:[[0,2,0,1],'Quà cấp 5 mỗi ca · Hạt hiếm',{unit:'hạt',names:islandNames}],
 giftStars:[[0,0,3,2],'Quà cấp 5 mỗi ca · Sao',{unit:'sao',names:islandNames}]
});
const giftWords=(food,seeds,stars)=>[[food,'phần ăn'],[seeds,'hạt hiếm'],[stars,'sao']].filter(([n])=>n).map(([n,unit])=>'+'+n+' '+unit).join(', ');
// What each shift pays on top once the island is at its last level.
export const islandPerk=area=>giftWords(lodging.giftFood[area],lodging.giftSeeds[area],lodging.giftStars[area]);
export const islandSlots=rank=>lodging.slots[rank-1];
export const unlockedIsland=(f,i)=>i===0||!!f.layout[i]?.length;

export const period=()=>lodging.minutes*60000;
export function islandStatus(f,index,now=serverNow()){
 const lodge=f.lodges[index],rank=lodge?.rank||1;
 const top=rank>=5,cost=top?0:lodging.cost[rank-1],jobs=top?0:lodging.jobs[rank-1],residents=top?0:lodging.residents[rank-1];
 const cycles=lodgedCycles(lodge,now),rate=lodging.stars[rank-1];
 return {rank,top,cost,jobs,residents,rate,most:rate*lodging.cycles,slots:islandSlots(rank),stars:cycles*rate,next:lodge?lodge.start+(cycles+1)*period():0,
  canUpgrade:!top&&f.stars>=cost&&f.layout[index].length>=residents&&f.jobs>=jobs}
}
export function lodgedCycles(lodge,now){
 return lodge?Math.max(0,Math.min(lodging.cycles,Math.floor((now-lodge.start)/period()))):0
}
export function homeYield(index,level,id=0,awakened=false){
 const h=habitats[index];
 const prize={food:h.food+Math.floor(level/work.foodLevel),stars:h.stars+Math.floor(level/work.starLevel),seconds:Math.ceil(h.seconds*(1-(level-1)*(work.faster/100)))};
 if(h.pets.includes(id)){
  const {stat,value}=talent(id,level,awakened);
  if(stat==='speed')prize.seconds=Math.ceil(prize.seconds*(100-value)/100);
  else prize[stat]+=value
 }
 return prize
}
// Store normalized island coordinates so placement survives rotation of
// the device and island expansion. Old slots keep their perimeter positions.
export function locationOf(b){
 if(Number.isFinite(b.x)&&Number.isFinite(b.z)&&Math.hypot(b.x,b.z)<=.9)return {x:b.x,z:b.z};
 const angle=(b.slot%4*3+Math.floor(b.slot/4)+1.55)*Math.PI/6;
 return {x:.89*Math.sin(angle),z:-.86*Math.cos(angle)}
}
export function siteOpen(list,point,except=-1){
 if(!point||!Number.isFinite(point.x)||!Number.isFinite(point.z)||Math.hypot(point.x,point.z)>.9)return false;
 if(Math.abs(point.x)<.195&&point.z<-.34)return false;
 return list.every(b=>{
  const {x,z}=locationOf(b);
  return b.slot===except||Math.hypot(point.x-x,point.z-z)>=.3
 })
}
export const furnitureCost=kind=>builds.cost[kind];
export function islandPrize(f,area,id,level,awakened){
 const result=homeYield(area,level,id,awakened),rank=f.mastery[id]||0;
 if(!level)return result;
 if(id===14)result.stars+=rank*mastery.fire;
 else if(!dragons.includes(id)){
  const stat=traits[id].stat;
  if(stat==='speed')result.seconds=Math.ceil(result.seconds*(1-mastery.speed/100*rank));
  if(stat==='food')result.food+=rank*mastery.more;
  if(stat==='stars')result.stars+=rank*mastery.more
 }
 const inherited=traits[f.kin?.[id]]?.stat;
 if(inherited==='speed')result.seconds=Math.ceil(result.seconds*(1-work.kinSpeed/100));
 if(inherited==='food')result.food+=work.kinFood;
 if(inherited==='stars')result.stars+=work.kinStars;
 result.food+=Math.floor(f.affection[id]/bondStep);
 result.stars+=f.variants.includes(id)?work.gilded:0;
 result.seeds=Number(level>=work.seedLevel);
 const grade=f.lodges[area]?.rank||1;
 if(lodging.faster[grade-1])result.seconds=Math.ceil(result.seconds*(100-lodging.faster[grade-1])/100);
 if(grade===5){
  result.food+=lodging.giftFood[area];
  result.seeds+=lodging.giftSeeds[area];
  result.stars+=lodging.giftStars[area]
 }
 for(const b of f.builds[area]){
  const gain=b.rank*builds.bonus[b.kind];
  if(b.pet===id||b.kind===3)result.stars+=gain;
  if(b.kind===1||b.kind===2)result.food+=gain;
  if(b.kind===2&&b.rank===3)result.seeds+=builds.seed
 }
 result.food=Math.min(result.food,habitats[area].cap);
 return result
}
export function buildBonus(kind,rank){
 const gain=rank*builds.bonus[kind];
 return kind===0?'Chủ nhà +'+gain+' sao':'+'+gain+(kind===3?' sao':' phần ăn'+(kind===2&&rank===3&&builds.seed?' · +'+builds.seed+' hạt':''))
}
export const improveBuilding=b=>b.rank<3?(b.rank+1)*Math.ceil(furnitureCost(b.kind)*builds.upgrade/100):0;
