import {serverNow,actionTime} from './clock.js';
import {companionPath} from './companion.js';
import {trialProgress} from './pet-trials.js';
import {outing} from './island-games.js';
import {lifeTask} from './growth.js';
import {farmExp} from './experience.js';
import {recordStep,drawFor} from './activity.js';
import {eggs,traits,talent,petDiet,petSkill} from './pet-traits.js';
import {dishes,foodRule} from './fish-food.js';
import {numbers} from './numbers.js';

import {aquarium} from './aquarium.js';
import {catalog,pointCost} from './farm-catalog.js';
export {eggs,pointCost};
export const crops=catalog.crops;
export const recipes=catalog.recipes;
export const floors=catalog.floors;
export const farmNeeds=[0,1,3,0,2];
const unlockAt={mill:1,cook:2,claim:2,work:2,deliver:3,customer:3,upgrade:3,oven:3,build:3,millBuild:12};
export function farmAccess(farm,action,index=0){
 if(action==='tab')return farm.harvests>=farmNeeds[index];
 if(action==='cook'&&(!recipes[index]||farm.harvests<recipes[index].need))return false;
 return farm.harvests>=(unlockAt[action]??0)
}
export const terraces=catalog.terraces;
export const improveCost=i=>Math.ceil(5*(i+1)*1.2);
export const awakenCost=30;
export const levels=[0,2,5,9,14,20,28,38,50,65];
export const abilities=['Chăm vườn','Ghép đôi và thám hiểm','Tưới giảm nửa thời gian chờ','Gieo tất cả chậu trống','Thêm 1 hạt hiếm khi làm việc trên đảo','Mở đường núi tuyết','Thêm 1 phần ăn mỗi 30 phút cây lớn','Nấu nhanh hơn 25%','Mở đường biển mây','Tự gieo lại sau khi hái'];
export const petLevel=(user,id)=>1+levels.findLastIndex(n=>(user.farm?.fed?.[id]||0)>=n);
// Use growth points independently of the mill's yield: one fruit is one meal.
// Both the island and the profile quote the exact gain used on server replay.
export const seedFoodYield=2;
export function evolutionFoodCost(id,nextLevel){
 const t=traits[id];
 if(!t)return 0;
 if(nextLevel===t.start)return 5;
 if(nextLevel===t.peak)return 12;
 if(nextLevel===levels.length)return 25;
 return 0
}
export function mealGain(f,id,crop){
 if(!f.hatched.includes(id)||!petDiet(id).includes(crop))return 0;
 const level=petLevel({farm:f},id);
 if(level===levels.length)return 0;
 const gain=traits[id].crop===crop?Math.min(5,crops[crop].grow+1):Math.min(3,crops[crop].grow);
 return Math.min(gain,levels[level]-f.fed[id])
}
// A grown pet stays full after a meal. Richer crops count as a better dish,
// with the same four fullness steps as the food in the tank.
export const petMeals=['Ăn nhẹ','Bữa thường','Bữa no','Đại tiệc'];
export const petMeal=crop=>{
 const {grow}=crops[crop],tier=grow<5?0:grow<12?1:grow<30?2:3;
 return {tier,name:petMeals[tier],hours:dishes[tier].hours,bond:dishes[tier].petBond}
};
// Garden food sits in one larder that grows with the barn. A batch from the
// mill or the pantry waits until all of it fits, so nothing is lost by a tap.
// Prizes above the limit are not kept.
export const millRate=({mill,food})=>mill+' cây → '+food+' phần';
export const larder=f=>100+25*f.barn;
export const fitsLarder=(f,portions)=>f.food+portions<=larder(f);
export const restartFood=20;
// Perks that add food to a harvest are paid by growing time, so a quick crop
// cannot farm them. The remainder is kept for the next pot.
export const perkSeconds=1800;
export const quickHarvestMin=6;
export const speedups=[
 {name:'Tăng tốc 1 phút',short:'1p',seconds:60,stars:3,food:12},
 {name:'Tăng tốc 5 phút',short:'5p',seconds:300,stars:10,food:40},
 {name:'Tăng tốc 10 phút',short:'10p',seconds:600,stars:18,food:70}
];
export const boostLimit=10;
// Every waiting job is its own target. The oven is a single station, so one
// boost brings its whole queue forward together.
export function boostTargets(f,now){
 const list=f.plots.map((p,id)=>({kind:'plot',id,ready:p?.ready||0}));
 list.push({kind:'oven',id:0,ready:f.queue.at(-1)?.ready||0},{kind:'nest',id:0,ready:f.nest?.ready||0},
  {kind:'trip',id:0,ready:f.trip&&!f.trip.pending?f.trip.ready:0},{kind:'cargo',id:0,ready:f.cargo?.ready||0},{kind:'press',id:0,ready:f.press});
 for(const job of f.homes.flat())list.push({kind:'shift',id:job.id,ready:job.ready});
 return list.filter(t=>t.ready>now).sort((a,b)=>b.ready-a.ready)
}
export const boostsLeft=(f,now)=>boostLimit-(f.log.day===farmDay(now)?f.log.boosts||0:0);
// farm.harvests is the garden score behind every gate. The first six pots
// score one each. Later points cost growing time, so a slow crop is worth
// more than a quick one. Saves keep every point earned under the old rule.
function addGrowth(f,seconds){
 if(f.harvests<6){f.harvests++;return}
 f.growth=(f.growth||0)+seconds;
 while(f.growth>=pointCost(f.harvests)){f.growth-=pointCost(f.harvests);f.harvests++}
}
export function pointsLeft(f,goal){
 const part=f.harvests<goal&&f.growth?f.growth/pointCost(f.harvests):0;
 return Math.max(0,Math.ceil((goal-f.harvests-part)*10-1e-9)/10)
}
export const pointsText=(f,goal)=>goal<=6?'Hái thêm '+Math.max(0,goal-f.harvests)+' chậu':
 'Thêm '+String(pointsLeft(f,goal)).replace('.',',')+' điểm vườn';
export const syrupFood=5;
export const bondStep=50;
export const foodTrades=[
 {food:20,kind:'stars',amount:4,label:'+4 sao'},
 {food:35,kind:'seeds',amount:1,label:'+1 hạt hiếm'},
 {food:25,kind:'pearls',amount:6,label:'+6 ngọc cá'}
];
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
export const capacity=f=>24+f.barn*12;
export const stored=f=>f.stock.reduce((a,b)=>a+b,0);
export function activePetSkill(f){
 const id=f?.helper;
 if(!id||!f.hatched?.includes(id))return null;
 return petSkill(id,petLevel({farm:f},id),!!f.awakened?.includes(id))
}
export function cookSeconds(recipe,level,skill){
 const pct=skill?.kind==='cook'?skill.value:0;
 const rate=level>=8?75:100;
 return Math.max(3,Math.ceil(recipe.seconds*rate*(100-pct)/10000))
}
export function routeSeconds(seconds,skill){
 const pct=skill?.kind==='expedition'?skill.value:0;
 return Math.max(20,Math.ceil(seconds*(100-pct)/100))
}
export const orderStars=(base,skill)=>base+(skill?.kind==='order'?skill.value:0);
export const routeStars=(route,level,skill)=>route.stars+Math.floor(level/2)+(skill?.kind==='expedition'?skill.extra:0);
export const pressSeconds=f=>{
 const base=45-10*f.pressRank,sk=activePetSkill(f);
 return sk?.kind==='cook'?Math.max(5,Math.ceil(base*(100-sk.value)/100)):base
};
export const pressCost=f=>f.pressRank<2?Math.ceil(8*(f.pressRank+1)*1.2):0;
export const costOfBarn=f=>Math.ceil((6+f.barn*4)*1.2);
export const costOfOven=f=>Math.ceil((10+f.oven*10)*1.2);
export const routes=[
 {name:'Đồng cỏ',level:2,seconds:144,stars:1,food:1},
 {name:'Đỉnh núi tuyết',level:6,seconds:504,stars:8,food:4},
 {name:'Biển mây',level:9,seconds:1440,stars:24,food:10}
];
// Each resident has an independent shift. The habitat supplies the cost
// and base rewards. The pet supplies its own level, bonuses and duration.
// Food from one shift, with every bonus, never passes the habitat's cap.
export const habitats=[
 {name:'Đồi Cỏ May',pets:[1,2,3,4,9,22,23,30,34,40,42],crop:0,seconds:72,stars:1,food:1,cap:8},
 {name:'Đầm Vỏ Ốc',pets:[5,8,17,20,24,25,31,35,41],crop:3,seconds:216,stars:4,food:2,cap:10},
 {name:'Nhà Lá Thu',pets:[7,10,11,16,18,26,27,32,36,37,39],crop:4,seconds:360,stars:8,food:3,cap:15},
 {name:'Đài Sao',pets:[6,12,13,14,15,19,21,28,29,33,38],crop:5,seconds:576,stars:12,food:5,cap:24}
];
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
export const gilding=numbers('pets.gild',{area:'pets',title:'Ánh kim'},{
 shards:[5,'Số mảnh để hóa Ánh kim',{unit:'mảnh',min:1,max:1000}],
 chance:[10,'Tỉ lệ nở ra Ánh kim',{unit:'%',max:100}],
 relicChance:[40,'Tỉ lệ nở ra Ánh kim khi có trứng ánh kim',{unit:'%',max:100}],
 stars:[1,'Sao thêm mỗi ca của Pet Ánh kim',{unit:'sao',max:1000}]
});
const giftWords=(food,seeds,stars)=>[[food,'phần ăn'],[seeds,'hạt hiếm'],[stars,'sao']].filter(([n])=>n).map(([n,unit])=>'+'+n+' '+unit).join(', ');
// What each shift pays on top once the island is at its last level.
export const islandPerk=area=>giftWords(lodging.giftFood[area],lodging.giftSeeds[area],lodging.giftStars[area]);
export const islandSlots=rank=>lodging.slots[rank-1];
export const unlockedIsland=(f,i)=>i===0||!!f.layout[i]?.length;

const period=()=>lodging.minutes*60000;
export function islandStatus(f,index,now=serverNow()){
 const lodge=f.lodges[index],rank=lodge?.rank||1;
 const top=rank>=5,cost=top?0:lodging.cost[rank-1],jobs=top?0:lodging.jobs[rank-1],residents=top?0:lodging.residents[rank-1];
 const cycles=lodgedCycles(lodge,now),rate=lodging.stars[rank-1];
 return {rank,top,cost,jobs,residents,rate,most:rate*lodging.cycles,slots:islandSlots(rank),stars:cycles*rate,next:lodge?lodge.start+(cycles+1)*period():0,
  canUpgrade:!top&&f.stars>=cost&&f.layout[index].length>=residents&&f.jobs>=jobs}
}
function lodgedCycles(lodge,now){
 return lodge?Math.max(0,Math.min(lodging.cycles,Math.floor((now-lodge.start)/period()))):0
}
export const homeFor=id=>habitats.findIndex(h=>h.pets.includes(id));
// Permanent species IDs, independent of the order of the portraits.
export const petWork=[null,
 'Gom hạt','Canh vườn','Nhổ cà rốt','Hái dâu','Mò ngọc','Hứng sương','Tìm mật','Dò vỏ ốc',
 'Chở gỗ','Tuần rừng','Gom nắng','Dệt mây','Hái lông vũ','Thắp đèn','Kết tinh băng','Ươm mầm',
 'Dẫn đàn cá','Nhặt lá đỏ','Đưa thư','Tìm san hô','Soi đường','Hái măng','Thụ phấn','Trồng rong',
 'Lọc nước','Nhặt hạt dẻ','Gom lá vàng','Đếm sao','Vẽ ngân hà','Tưới hoa','Tìm ngọc lam','Tìm nấm',
 'Gọi mưa lành','Rắc phúc lộc','Giữ mạch nước','Thắp bình minh',
 'Rèn sắt lò lửa','Giăng cực quang','Dọn đường rừng','Chăm hồ sen','Đào tinh thể','Mài kính màu'
];
export const shiftFor=(f,id)=>f.homes[homeFor(id)]?.find(job=>job.id===id);
export function homeYield(index,level,id=0,awakened=false){
 const h=habitats[index];
 const prize={food:h.food+Math.floor(level/4),stars:h.stars+Math.floor(level/3),seconds:Math.ceil(h.seconds*(1-(level-1)*.04))};
 if(h.pets.includes(id)){
  const {stat,value}=talent(id,level,awakened);
  if(stat==='speed')prize.seconds=Math.ceil(prize.seconds*(100-value)/100);
  else prize[stat]+=value
 }
 return prize
}
const requests=[
 ['Bếp Mây',[[0,2]],3],['Quán Gió',[[1,1],[0,1]],5],['Tiệm Bánh',[[2,1]],6],
 ['Hội chợ',[[3,2],[1,1]],8],['Trà Chiều',[[4,1],[0,2]],10],['Lễ hội',[[5,1],[4,1]],14],
 ['Lò bánh',[[6,3]],5],['Quầy nước ép',[[7,1],[1,1]],8],['Nhà chim',[[8,1],[3,2]],13],
 ['Tiệc trà',[[9,1],[4,2]],18],['Bếp hoàng gia',[[10,2],[7,1]],23],['Đền cổ',[[11,1],[9,1]],30]
];
export function orders(f){
 const available=requests.filter(([,uses])=>uses.every(([i])=>crops[i].need<=f.harvests));
 return [0,1,2].map(i=>available[(i+f.delivered)%available.length])
}
const story=[
 ['Hái cây đầu tiên','harvests',1,2,2],['Đón pet đầu tiên','pets',1,2,2],['Làm món ở xưởng','cooked',1,4,3],
 ['Giao hàng','delivered',3,6,5],['Mở 3 tầng mây','opened',3,8,10],['Ấp 5 loài pet','pets',5,10,12],
 ['Thám hiểm thành công','trips',3,12,15],['Nâng kho','barn',2,12,16],['Pet đạt cấp 10','best',10,15,20],
 ['Mở vườn sen','opened',5,20,30],['Sưu tập đủ pet','pets',eggs.length,50,65]
];
const daily=[['Hái nông sản','harvests',6,3,3],['Nướng bánh, nấu món','cooked',2,4,4],['Giao đơn hàng','delivered',2,5,5],['Đi thám hiểm','trips',1,5,4]];
export const farmDay=now=>Math.floor((now+7*3600000)/86400000);
// Append permanent goals after the original daily IDs. Their progress
// derives from the same validated tank and garden during server replay.
const milestones=[
 ['Hái 1 ô, đón Pet và cho cá ăn','welcome',3,3,3],
 ['Hái 6 ô, nuôi 2 Pet và gặp 3 loài cá','keeper',3,7,6],
 ['Giao tàu, nhận quà Pet và lặn biển','voyager',3,12,10],
 ['Nâng cấp 3 giống cây','varieties',3,5,4],
 ['Nhận quà 8 ca làm của Pet','jobs',8,7,6],
 ['Sưu tập 8 loài cá','reef',8,8,7]
];
export function tasks(f,now=serverNow(),tank){
 const log=f.log.day===farmDay(now)?f.log:{};
 const best=Math.max(0,...Object.values(f.fed));
 const steps=(...list)=>list.filter(Boolean).length;
 const welcome=steps(f.harvests,f.hatched.length,tank?.fish?.some(a=>a.meals>0)||tank?.reserve?.some(a=>a.meals>0));
 const keeper=steps(f.harvests>=6,f.hatched.length>=2,tank?.seen?.length>=3);
 const voyager=steps(f.cargoCount,f.jobs,tank?.visits?.some(Boolean));
 const total={...f,welcome,keeper,voyager,varieties:f.research.filter(Boolean).length,reef:tank?.seen?.length,pets:f.hatched.length,best:1+levels.findLastIndex(n=>best>=n)};
 return [...story,...daily,...milestones].map(([name,key,goal,stars,food],i)=>{
  const today=i>=story.length&&i<story.length+daily.length,src=today?log:total;
  return {key,name,goal,stars,food,today,value:Math.min(goal,src[key]||0),claimed:!!src.claimed?.includes(i)}
 })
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
function progress(f){
 while(f.opened<floors.length&&f.harvests>=floors[f.opened]&&!pendingTasks(f,f.opened).length){
  f.plots.splice(f.opened*3,0,null,null,null);f.opened++
 }
}
export const canGild=(f,id)=>!!eggs.find(e=>e.pet===id&&e.parents.length)&&f.hatched.includes(id)&&!f.variants.includes(id);
export const shipments=[[1,4],[3,2],[4,7],[5,9],[8,10],[11,12]];

// Extension IDs 0–4 are the original second rows. Each later set of
// five adds another row without moving plants or renumbering pot upgrades.
const stride=5;
export const gardenLevels=[0,6,25,75];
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
 const need=Math.max(floors[n]+6,gardenLevels[row]),cost=expansionCost(n)*row;
 return {id:n+stride*(row-1),row,cost,need,available:f.harvests>=need&&f.stars>=cost}
}
// Never collect or spend resources automatically when following a shortcut.
export function jobTarget(f,now){
 const jobs=f.homes.flat().sort((a,b)=>a.ready-b.ready);
 if(jobs[0]?.ready<=now)return jobs[0].id;
 const free=f.hatched.filter(k=>!away(f,k));
 const stocked=free.find(k=>{
  const seed=habitats[homeFor(k)].crop;
  return f.stock[seed]&&f.harvests>=crops[seed].need
 });
 return stocked||jobs[0]?.id||free[0]||f.hatched[0]||0
}
export const away=(f,k)=>f.trip?.id===k?'Thám hiểm':shiftFor(f,k)?'Làm việc':'';
export const expansionCost=n=>10+5*n;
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
export const furnitureCost=kind=>[12,18,26,35][kind];
export function climate(now){
 const local=new Date(now+7*3600000),hour=local.getUTCHours(),season=Math.floor((local.getUTCMonth()+1)%12/3);
 const rain=(farmDay(now)+Math.floor(hour/3))%4===0;
 const night=hour>=18||hour<6;
 return {season,night,rain,favorite:[1,3,7,2][season],name:['Xuân','Hạ','Thu','Đông'][season]+' · '+(rain?'Mưa':night?'Đêm':'Nắng')}
}
export function visitor(f,now){
 const turn=Math.floor(now/600000),i=turn%3;
 const choices=crops.slice(0,12).map((c,j)=>c.need<=f.harvests?j:-1).filter(j=>j>=0);
 return {name:['Bà Mây','Thợ bánh An','Thuyền trưởng Lam'][i],turn,ready:(turn+1)*600000,
  uses:[[choices[turn%choices.length],2]],gold:18+i*3,done:f.visitor===turn}
}
// Timestamps and ten-minute delivery IDs must not be clipped like inventory.
const stamp=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const count=n=>Number.isSafeInteger(n)&&n>0?Math.min(999999,n):0;
const flags=(list,max)=>Array.from({length:max},(_,i)=>i).filter(i=>Array.isArray(list)&&list.includes(i));
export function gardenState(raw={}){
 raw=raw||{};
 const harvests=count(raw.harvests);
 const unlocked=tiers({harvests});
 const base=raw.opened?Math.min(unlocked,Math.max(1,count(raw.opened))):unlocked;
 const expanded=[];
 for(const id of Array.isArray(raw.expanded)?raw.expanded:[]){
  if(Number.isInteger(id)&&id>=0&&id<stride*(gardenLevels.length-1)&&id%stride<base&&
    !expanded.includes(id)&&(id<stride||expanded.includes(id-stride)))expanded.push(id)
 }
 const pots={};
 for(let i=0;i<3*stride*gardenLevels.length;i++){
  const v=raw.pots?.[i];
  if(v)pots[i]={rank:Math.min(3,count(v.rank)),style:Math.min(3,count(v.style))}
 }
 const plots=Array.from({length:(base+expanded.length)*3},(_,i)=>{
  const p=raw.plots?.[i];
  return p&&Number.isInteger(p.crop)&&crops[p.crop]&&Number.isSafeInteger(p.ready)?
   {crop:p.crop,ready:p.ready,watered:!!p.watered,...(p.rare?{rare:true}:{}),...(Number.isSafeInteger(p.start)?{start:p.start}:{})}:null
 });
 // The old pet unlocks were based on account XP and tasks. The hatchery
 // starts a new collection without resetting plots, storage or baking jobs.
 const nursery=raw.nursery===2?raw:{};
 const hatched=eggs.map(e=>e.pet).filter(id=>Array.isArray(nursery.hatched)&&nursery.hatched.includes(id));
 const fed={};
 for(const id of hatched)fed[id]=Math.min(count(nursery.fed?.[id]),levels.at(-1));
 const awakened=hatched.filter(id=>fed[id]===levels.at(-1)&&Array.isArray(nursery.awakened)&&nursery.awakened.includes(id));
 const improved=flags(raw.improved,base);
 const job=(v,list)=>v&&Number.isInteger(v.index)&&list[v.index]&&Number.isSafeInteger(v.ready);
 const copy=v=>({index:v.index,ready:v.ready});
 const oven=Math.min(3,count(raw.oven));
 const queue=Array.isArray(raw.queue)?raw.queue.filter(v=>job(v,recipes)).slice(0,3+oven).map(copy):[];
 const nest=job(nursery.nest,eggs)&&!hatched.includes(eggs[nursery.nest.index].pet)?copy(nursery.nest):null;
 const journey=nursery.trip;
 const trip=job(journey,routes)&&hatched.includes(journey.id)?{...copy(journey),id:journey.id,
  level:Math.min(10,count(journey.level))||petLevel({farm:{fed}},journey.id)}:null;
 // A habitat stores only the order of its residents. Ignore unknown IDs
 // and append any newly hatched species in their original order.
 const layout=habitats.map(({pets},i)=>{
  const saved=Array.isArray(nursery.layout?.[i])?nursery.layout[i]:[];
  return [...new Set([...saved.slice(0,pets.length),...pets])].filter(k=>pets.includes(k)&&hatched.includes(k))
 });
 const lodges=layout.map((pets,i)=>{
  const lodge=nursery.lodges?.[i];
  if(!lodge||![2,3,4,5].includes(lodge.rank)||!pets.length||!Number.isSafeInteger(lodge.start)||lodge.start<0)return null;
  return {rank:lodge.rank,start:lodge.start}
 });
 // Old saves have a single job or null in each island slot. Accept both
 // formats and normalize to one bounded list, earliest completion first.
 const homes=habitats.map((h,i)=>{
  const saved=nursery.homes?.[i];
  if(!saved)return [];
  const sessions=Array.isArray(saved)?saved.slice(0,h.pets.length):[saved];
  const shifts=[];
  for(const session of sessions){
   if(!session||!h.pets.includes(session.id)||!hatched.includes(session.id)||
      !Number.isSafeInteger(session.ready)||session.ready<0||shifts.some(j=>j.id===session.id))continue;
   const {id,ready}=session,level=Math.min(petLevel({farm:{fed}},id),count(session.level));
   if(level)shifts.push({id,ready,level,awakened:level===10&&awakened.includes(id)&&session.awakened===true})
  }
  return shifts.sort((a,b)=>a.ready-b.ready||a.id-b.id)
 });
 // Convert conflicting legacy assignments to outstanding rewards. They remain
 // claimable at their original time without granting concurrent job benefits.
 if(trip&&shiftFor({homes},trip.id))trip.pending=true;
 const preferred=hatched.includes(nursery.preferred)?nursery.preferred:hatched.includes(nursery.helper)?nursery.helper:hatched[0]||0;
 const helper=[preferred,...hatched].find(k=>k&&!away({trip,homes},k))||0;
 const building=v=>({kind:v.kind,pet:v.kind?0:v.pet,rank:Math.min(3,count(v.rank)||1)});
 const builds=layout.map((pets,i)=>{
  const old=Array.isArray(raw.builds?.[i])?raw.builds[i]:[];
  const used=new Set();
  return old.filter(v=>{
   if(!v||!Number.isInteger(v.kind)||!furnitureCost(v.kind)||!Number.isInteger(v.slot)||v.slot<0||v.slot>=12||used.has(v.slot)||(!v.kind&&!pets.includes(v.pet)))return false;
   used.add(v.slot);return true
  }).map(v=>({slot:v.slot,...(v.x!=null?locationOf(v):{}),...building(v)}))
 });
 const mastery=Object.fromEntries(hatched.map(id=>[id,Math.min(4,count(raw.mastery?.[id]))]));
 const research=crops.map((_,i)=>Math.min(3,count(raw.research?.[i])));
 const affection=Object.fromEntries(hatched.map(id=>[id,Math.min(100,count(raw.affection?.[id]))]));
 const kin={};
 for(const {pet,parents} of eggs){
  const source=raw.kin?.[pet];
  if(hatched.includes(pet)&&hatched.includes(source)&&parents.includes(source))kin[pet]=source
 }
 const variants=flags(raw.variants,eggs.length+1).filter(k=>hatched.includes(k));
 const press=stamp(raw.press);
 const batch=raw.cargo;
 const cargo=job(batch,freight)&&[1,2].includes(batch.step)?{...copy(batch),step:batch.step}:null;
 const mail=Array.isArray(raw.mail)?raw.mail.filter(id=>typeof id==='string'&&id.length<=48).slice(-96):[];
 const barn=Math.min(6,count(raw.barn)),kept=raw.foodRule===foodRule;
 const foodBefore=count(kept?raw.foodBefore:raw.food),crumbs=Math.min(perkSeconds-1,count(raw.crumbs));
 const food=Math.min(kept?larder({barn}):restartFood,kept||!harvests?count(raw.food):restartFood);
 const log={day:count(raw.log?.day),swaps:Math.min(3,count(raw.log?.swaps)),rain:raw.log?.rain===true,...(count(raw.log?.boosts)?{boosts:Math.min(boostLimit,count(raw.log.boosts))}:{}),claimed:flags(raw.log?.claimed,story.length+daily.length)};
 for(const [,key] of daily)log[key]=count(raw.log?.[key]);
 const vault=habitats.map((h,i)=>(Array.isArray(raw.vault?.[i])?raw.vault[i]:[]).slice(0,24)
  .filter(v=>Number.isInteger(v?.kind)&&furnitureCost(v.kind)&&(v.kind||layout[i].includes(v.pet)))
  .map(building));
 const shards=Object.fromEntries(hatched.map(k=>[k,Math.min(count(raw.shards?.[k]),gilding.shards)]));
 const games=Object.fromEntries(hatched.map(k=>[k,Array.from({length:raw.games?.[k]?.[4]?5:4},(_,i)=>stamp(raw.games?.[k]?.[i]))]));
 const discoveries=habitats.map((_,i)=>count(raw.discoveries?.[i]));
 const adopted=Object.fromEntries(hatched.filter(k=>stamp(raw.adopted?.[k])).map(k=>[k,raw.adopted[k]]));
 return {adopted,discoveries,kin,seedGifts:flags(raw.seedGifts,base).filter(i=>i>=2),opened:base,jobs:count(raw.jobs),shards,vault,games,goods:recipes.map((_,i)=>count(raw.goods?.[i])),
  plots,expanded,pots,fed,awakened,improved,builds,mastery,research,affection,variants,preferred,mail,drops:count(raw.drops),
  visitor:stamp(raw.visitor),cargo,cargoCount:count(raw.cargoCount),press,pulp:count(raw.pulp),pressBuilt:raw.pressBuilt===true,pressRank:raw.pressBuilt===true?Math.min(2,count(raw.pressRank)):0,nectar:count(raw.nectar),seeds:count(raw.seeds),relics:count(raw.relics),
  replant:raw.replant!==false,food,foodRule,...(foodBefore?{foodBefore}:{}),...(crumbs?{crumbs}:{}),harvests,...(count(raw.growth)?{growth:Math.min(count(raw.growth),Math.max(0,pointCost(harvests)-1))}:{}),stock:crops.map((_,i)=>count(raw.stock?.[i])),
  boosts:speedups.map((_,i)=>count(raw.boosts?.[i])),
  barn,oven,stars:count(raw.stars),delivered:count(raw.delivered),queue,nest,hatched,trip,homes,layout,lodges,
  helper,nursery:2,tutorial:nursery.tutorial===true,
  trips:count(raw.trips),cooked:count(raw.cooked),claimed:flags(raw.claimed,story.length+daily.length+milestones.length).filter(i=>i<story.length||i>=story.length+daily.length),log}
}
// Explicit claims also let returning players collect gifts for previously opened floors.
export const floorSeeds=(f,i)=>Number.isInteger(i)&&i>=2&&i<tiers(f)&&!f.seedGifts.includes(i)?i:0;
export const seedTrades=(f,now)=>Math.max(0,tiers(f)-2-(f.log.day===farmDay(now)?f.log.swaps||0:0));
export const seedPrice=[[0,3],[1,2],[2,1]];
export const seedCost=i=>Math.max(0,i-11);
export function growTime(f,i,plot){
 const upgrade=f.pots[potKey(f,plot)]?.rank||0;
 const mist=f.helper===6?1-.05*f.mastery[6]:1;
 const sk=activePetSkill(f);
 const growBonus=sk?.kind==='grow'?1-sk.value/100:1;
 return Math.round(crops[i].seconds*1000*(tierOf(f,plot)===1?.8:1)*(1-upgrade*.1)*
  (1-f.research[i]*.08)*mist*growBonus*(f.drops?.75:1))
}

// Each shipment reserves only the ingredients for the step being started.
// Completed batches stay on the dock until the owner explicitly sends them.
export const freight=[
 ['Tiệm bánh ven biển',6,'Xay bột',[[6,2]],20,'Nướng bánh dâu',[[1,1],[0,1]],35,4,6,0],
 ['Lễ hội đèn lồng',18,'Ủ nước nho',[[4,2]],40,'Sên kẹo rồng',[[5,1],[3,1]],65,8,10,1],
 ['Đài quan sát',40,'Sấy đào tiên',[[9,1],[7,1]],80,'Đóng hộp trà hoa',[[8,1],[1,2]],105,13,16,2],
 ['Yến tiệc Vườn Trăng',75,'Ướp sen',[[11,1],[10,1]],120,'Làm bánh trăng',[[6,2],[9,1]],150,20,24,3]
].map(([name,need,prep,first,t1,pack,second,t2,stars,pearls,seeds])=>({
 name,need,steps:[{name:prep,uses:first,seconds:t1},{name:pack,uses:second,seconds:t2}],stars,pearls,seeds
}));
export function enough(f,uses){return uses.every(([i,n])=>f.stock[i]>=n)}
export function canBreed(f,egg){
 return !!egg&&!f.nest&&!f.hatched.includes(egg.pet)&&f.harvests>=egg.need&&f.stars>=egg.stars&&
  egg.parents.every(id=>f.hatched.includes(id)&&petLevel({farm:f},id)>=egg.level)&&
  trialProgress(f,egg.pet).every(m=>m.value===m.goal)
}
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
function applyStep(user,farm,id,action,index,crop,now){
 const owns=k=>farm.hatched.includes(k);
 if(!Number.isInteger(index)||index<0||!Number.isSafeInteger(now)||id!==0&&!owns(id))return false;
 // Season 1 profiles share the same checks in the browser and Worker.
 // Restored saves may already own stations from before harvest gates.
 if(user.islandSeason===1&&!farmAccess(farm,action,index))return false;
 if(farm.log.day!==farmDay(now))farm.log={day:farmDay(now),claimed:[]};
 const base=tiers(farm),weather=climate(now),random=drawFor(user);
 const level=id?petLevel({farm},id):0;
 const helperSkill=activePetSkill(farm);
 if(['plantAll','collect','plot','replant','cook','sprinkle'].includes(action)&&id&&id!==farm.helper)return false;
 if(['meal','evolveFeed','feed','feedOne','treat','awaken'].includes(action)&&away(farm,id))return false;
 const seed=Number.isInteger(crop)&&crops[crop]?.need<=farm.harvests;
 const canPlant=i=>farm.seeds>=seedCost(i);
 function plant(i,plot){
  farm.seeds-=seedCost(i);
  const duration=growTime(farm,i,plot);
  const lucky=helperSkill?.kind==='lucky'?helperSkill.value/100:0;
  const rare=farm.harvests>=18&&random()<((weather.rain?.09:.035)+lucky);
  const watered=farm.drops>0;
  if(watered)farm.drops--;
  return {crop:i,ready:now+duration,start:now,watered,...(rare?{rare:true}:{})}
 }
 function record(key){
  farm[key]++;farm.log[key]=(farm.log[key]||0)+1
 }
 function spend(uses){
  if(!enough(farm,uses))return false;
  for(const [i,n] of uses)farm.stock[i]-=n;
  return true
 }
 const picked=[],earlier={cooked:farm.cooked,jobs:farm.jobs,cargoCount:farm.cargoCount,route:farm.trip?.index};
 if(action==='tutorial'){
  if(farm.tutorial)return false;
  farm.tutorial=true
 }else if(action==='claim'){
  const item=tasks(farm,now,aquarium(user.aquarium,now))[index];
  if(!item||item.claimed||item.value<item.goal)return false;
  (item.today?farm.log:farm).claimed.push(index);
  farm.stars+=item.stars;farm.food+=item.food
 }else if(action==='helper'){
  if(!owns(id)||away(farm,id))return false;
  farm.helper=farm.preferred=id
 }else if(action==='replant'){
  if(level<10)return false;
  farm.replant=!farm.replant
 }else if(action==='meal'){
  if(!owns(id)||!petDiet(id).includes(index))return false;
  const grown=level===levels.length;
  if(grown&&(farm.games[id][4]>now||farm.affection[id]>=100))return false;
  if(!spend([[index,1]]))return false;
  const dish=petMeal(index);
  if(grown)farm.games[id][4]=now+dish.hours*3600000;
  else farm.fed[id]+=mealGain(farm,id,index);
  const bond=grown?dish.bond:index===traits[id].crop?2:1;
  farm.affection[id]=Math.min(100,farm.affection[id]+bond)
 }else if(action==='evolveFeed'){
  if(!owns(id)||level>=levels.length)return false;
  const cost=evolutionFoodCost(id,level+1);
  if(!cost||farm.food<cost)return false;
  farm.food-=cost;farm.fed[id]=levels[level];
  farm.affection[id]=Math.min(100,farm.affection[id]+3)
 }else if(action==='seedFood'){
  if(farm.seeds<1||!fitsLarder(farm,seedFoodYield))return false;
  farm.seeds--;farm.food+=seedFoodYield
 }else if(action==='treat'){
  if(!owns(id)||level===levels.length)return false;
  const favorite=traits[id].crop;
  if(!spend([[favorite,1]]))return false;
  const portions=crops[favorite].grow+1;
  const eaten=Math.min(levels[level]-farm.fed[id],portions);
  farm.affection[id]=Math.min(100,farm.affection[id]+2);farm.fed[id]+=eaten;
  farm.food+=portions-eaten
 }else if(action==='snack'){
  if(!owns(id)||away(farm,id)||level!==levels.length||!farm.food||farm.games[id][4]>now)return false;
  farm.food--;farm.affection[id]=Math.min(100,farm.affection[id]+1);
  farm.games[id][4]=now+30000
 }else if(action==='feed'||action==='feedOne'){
  if(!owns(id)||!farm.food||level===levels.length)return false;
  // Old offline journals still replay the whole meal to the next level.
  const amount=action==='feedOne'?1:Math.min(farm.food,levels[level]-farm.fed[id]);
  farm.food-=amount;farm.fed[id]+=amount
 }else if(action==='awaken'){
  if(level!==10||farm.awakened.includes(id)||farm.stars<awakenCost||!spend([[5,2],[8,1]]))return false;
  farm.stars-=awakenCost;farm.awakened.push(id)
 }else if(action==='expand'){
  const plan=expansionPlan(farm,index%stride);
  if(!plan?.available||plan.id!==index)return false;
  farm.stars-=plan.cost;farm.expanded.push(index)
 }else if(action==='style'||action==='pot'){
  if(index>=farm.plots.length)return false;
  const pot=farm.pots[potKey(farm,index)]??={rank:0,style:0};
  if(action==='style')pot.style=(pot.style+1)%4;
  else{
   const cost=(pot.rank+1)*3;
   if(pot.rank>=3||farm.stars<cost)return false;
   farm.stars-=cost;pot.rank++
  }
 }else if(action==='sprinkle'){
  const p=farm.plots[index];
  if(!p||p.watered||p.ready<=now)return false;
  const keep=helperSkill?.kind==='water'?Math.min(level>=3?.5:.8,1-helperSkill.value/100):(level>=3?.5:.8);
  p.ready=now+Math.ceil((p.ready-now)*keep);p.watered=true
 }else if(action==='millBuild'){
  if(farm.harvests<12||farm.pressBuilt||farm.stars<8)return false;
  farm.stars-=8;farm.pressBuilt=true
 }else if(action==='pressUpgrade'){
  const cost=pressCost(farm);
  if(!farm.pressBuilt||farm.press||!cost||farm.stars<cost||index!==farm.pressRank+1)return false;
  farm.stars-=cost;farm.pressRank=index
 }else if(action==='press'){
  if(!farm.pressBuilt||farm.press||!spend([[1,2]]))return false;
  farm.press=now+pressSeconds(farm)*1000
 }else if(action==='bottle'){
  if(!farm.press||farm.press>now)return false;
  farm.press=0;farm.pulp+=farm.pressRank===2?2:1
 }else if(action==='syrup'){
  if(!farm.pulp||!spend([[0,1]]))return false;
  farm.pulp--;farm.nectar++;farm.food+=syrupFood
 }else if(action==='cargo'){
  const order=freight[index],batch=farm.cargo,step=batch?.step||0;
  if(!order||order.need>farm.harvests||step!==crop||batch&&(batch.index!==index||now<batch.ready))return false;
  if(step<2){
   const stage=order.steps[step];
   if(!spend(stage.uses))return false;
   farm.cargo={index,step:step+1,ready:now+stage.seconds*1000}
  }else{
   const tank=aquarium(user.aquarium,now);
   tank.pearls+=order.pearls;user.aquarium=tank;
   const bonusStars=helperSkill?.kind==='order'?helperSkill.value:0;
   farm.seeds+=order.seeds;farm.stars+=order.stars+bonusStars;farm.cargo=null;farm.cargoCount++;
   user.coins=(user.coins||0)+18;record('delivered')
  }
 }else if(action==='customer'){
  const v=visitor(farm,now);
  if(index!==v.turn||v.done||farm.harvests<3||!spend(v.uses))return false;
  const bonusStars=helperSkill?.kind==='order'?helperSkill.value:0;
  farm.stars+=bonusStars;
  farm.visitor=v.turn;record('delivered');user.coins=(user.coins||0)+v.gold
 }else if(action==='brush'||action==='bath'||action==='ball'||action==='stroke'){
  if(!owns(id)||away(farm,id))return false;
  const play=['brush','bath','ball','stroke'].indexOf(action);
  if(farm.games[id][play]>now)return false;
  farm.games[id][play]=now+30000;
  farm.affection[id]=Math.min(100,farm.affection[id]+(action==='stroke'?1:3))
 }else if(action==='explore'){
  const day=farmDay(now);
  if(!owns(id)||away(farm,id)||homeFor(id)!==index||farm.harvests<2||
     farm.discoveries[index]>=day||crop!==outing(index,day).path.join(''))return false;
  farm.discoveries[index]=day;
  farm.affection[id]=Math.min(100,farm.affection[id]+3);
  farm.stars+=2
 }else if(action==='gild'){
  if(!canGild(farm,id)||away(farm,id)||farm.shards[id]<gilding.shards&&!farm.relics)return false;
  if(farm.shards[id]<gilding.shards)farm.relics--;
  farm.variants.push(id)
 }else if(action==='storeBuild'||action==='restoreBuild'){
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
 }else if(action==='mastery'){
  const plan=petUpgrade(farm,id);
  if(!plan?.available||index!==plan.rank)return false;
  farm.stars-=plan.cost;farm.food-=plan.food;farm.mastery[id]=plan.rank
 }else if(action==='research'){
  const plan=cropUpgrade(farm,index);
  if(!plan?.available||plan.rank!==crop)return false;
  farm.stars-=plan.cost;farm.stock[index]-=plan.quantity;farm.research[index]=plan.rank
 }else if(action==='upgradeBuild'){
  const {area,rank}=crop||{};
  if(!Number.isInteger(area)||!farm.layout[area]?.includes(id))return false;
  const building=farm.builds[area].find(b=>b.slot===index);
  if(!building||building.rank+1!==rank||farm.homes[area].length)return false;
  const price=improveBuilding(building),tank=aquarium(user.aquarium,now);
  if(!price||tank.pearls<price)return false;
  tank.pearls-=price;user.aquarium=tank;building.rank=rank
 }else if(action==='build'||action==='moveBuild'){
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
 }else if(action==='floorSeeds'){
  const amount=floorSeeds(farm,index);
  if(!amount)return false;
  farm.seedGifts.push(index);farm.seeds+=amount
 }else if(action==='tradeSeed'){
  const price=seedPrice[index];
  if(!price||seedTrades(farm,now)<=0||!spend([price]))return false;
  farm.log.swaps=(farm.log.swaps||0)+1;farm.seeds++
 }else if(action==='improve'){
  const cost=improveCost(index);
  if(farm.harvests<18||index>=base||farm.stars<cost||farm.improved.includes(index))return false;
  farm.stars-=cost;farm.improved.push(index)
 }else if(action==='rain'){
  if(base<5||farm.log.rain||!farm.plots.some(p=>p&&p.ready>now))return false;
  farm.log.rain=true;
  for(const p of farm.plots)if(p&&p.ready>now)p.ready=now
 }else if(action==='plantAll'){
  if(level<4||!seed||!canPlant(crop)||!farm.plots.includes(null))return false;
  farm.plots=farm.plots.map((p,i)=>p||(canPlant(crop)?plant(crop,i):null))
 }else if(action==='buyBoost'){
  const item=speedups[index];
  if(!item||farm.stars<item.stars)return false;
  farm.stars-=item.stars;farm.boosts[index]++
 }else if(action==='buyBoostFood'){
  const item=speedups[index];
  if(!item||farm.food<item.food)return false;
  farm.food-=item.food;farm.boosts[index]++
 }else if(action==='tradeFood'){
  const deal=foodTrades[index];
  if(!deal||farm.food<deal.food)return false;
  farm.food-=deal.food;
  if(deal.kind==='pearls'){
   const tank=aquarium(user.aquarium,now);tank.pearls+=deal.amount;user.aquarium=tank
  }else farm[deal.kind]+=deal.amount
 }else if(action==='feast'){
  if(!owns(id)||away(farm,id)||farm.food<5||farm.affection[id]>=100)return false;
  farm.food-=5;farm.affection[id]=Math.min(100,farm.affection[id]+5)
 }else if(action==='useBoost'){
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
 }else if(action==='collect'){
  if(farm.plots.length<quickHarvestMin)return false;
  const {plots}=harvestPlan(farm,id,now);
  if(!plots.length)return false;
  for(const pot of plots)harvest(pot)
 }else if(action==='plot'&&index<farm.plots.length&&seed){
  if(!farm.plots[index]&&canPlant(crop))farm.plots[index]=plant(crop,index);
  else{
   const [pot]=harvestPlan(farm,id,now,index).plots;
   if(!pot)return false;
   harvest(pot)
  }
 }else if(action==='mill'){
  if(!crops[index]||!fitsLarder(farm,crops[index].food)||!spend([[index,crops[index].mill]]))return false;
  farm.food+=crops[index].food
 }else if(action==='serve'){
  if(!farm.goods[index]||!fitsLarder(farm,recipes[index].food))return false;
  farm.goods[index]--;farm.food+=recipes[index].food
 }else if(action==='crate'){
  const pair=shipments[index];
  if(!pair||farm.harvests<6||pair.some(i=>!farm.goods[i]))return false;
  for(const i of pair)farm.goods[i]--;
  const tank=aquarium(user.aquarium,now);
  tank.pearls+=8+index*4;user.aquarium=tank;
  farm.stars+=orderStars(5+index,helperSkill);farm.cargoCount++;record('delivered')
 }else if(action==='cook'){
  const recipe=recipes[index];
  if(!recipe||farm.queue.length>=3+farm.oven||!spend(recipe.uses))return false;
  const duration=cookSeconds(recipe,level,helperSkill);
  farm.queue.push({index,ready:Math.max(now,farm.queue.at(-1)?.ready||0)+duration*1000})
 }else if(action==='take'){
  if(!farm.queue.length||farm.queue[0].ready>now)return false;
  while(farm.queue[0]?.ready<=now){const item=farm.queue.shift().index;if(item===0)farm.food+=recipes[item].food;else farm.goods[item]++;record('cooked')}
 }else if(action==='deliver'){
  if(farm.harvests<3)return false;
  const order=orders(farm)[index];
  if(!order||!spend(order[1]))return false;
  farm.stars+=orderStars(order[2],helperSkill);user.coins=(user.coins||0)+6;record('delivered')
 }else if(action==='upgrade'||action==='oven'){
  const barn=action==='upgrade',cost=barn?costOfBarn(farm):costOfOven(farm);
  if(farm.stars<cost||(barn?farm.barn>=6:farm.oven>=3))return false;
  farm.stars-=cost;farm[barn?'barn':'oven']++
 }else if(action==='breed'){
  const egg=eggs[index];
  if(!canBreed(farm,egg))return false;
  farm.stars-=egg.stars;farm.nest={index,ready:now+egg.seconds*1000}
 }else if(action==='hatch'){
  if(!farm.nest||farm.nest.ready>now)return false;
  const pet=eggs[farm.nest.index].pet;
  const parents=eggs[farm.nest.index].parents;
  // The closer parent passes down colour and one work speciality.
  if(parents.length)farm.kin[pet]=parents.reduce((a,b)=>farm.affection[a]>=farm.affection[b]?a:b);
  if(parents.length&&random()<(farm.relics?gilding.relicChance:gilding.chance)/100){
   farm.variants.push(pet);if(farm.relics)farm.relics--
  }
  farm.adopted[pet]=now;
  farm.hatched.push(pet);if(!farm.preferred)farm.preferred=pet;farm.nest=null
 }else if(action==='buildIsland'||action==='pickup'){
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
 }else if(action==='swap'){
  const lineup=farm.layout[homeFor(id)];
  if(!lineup||id===index||!lineup.includes(index))return false;
  const from=lineup.indexOf(id),to=lineup.indexOf(index);
  lineup[from]=index;lineup[to]=id
 }else if(action==='work'){
  const home=habitats[index];
  if(away(farm,id)||!home||!home.pets.includes(id)||farm.harvests<crops[home.crop].need||!spend([[home.crop,1]]))return false;
  const awakened=farm.awakened.includes(id);
  farm.homes[index].push({id,level,awakened,ready:now+islandPrize(farm,index,id,level,awakened).seconds*1000})
 }else if(action==='gather'||action==='gatherAll'){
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
   farm.food+=prize.food;farm.stars+=prize.stars;farm.seeds+=prize.seeds
  }
  if(remaining===jobs.length)return false;
  jobs.length=remaining
 }else if(action==='travel'){
  const route=routes[index];
  if(!route||level<route.level||farm.trip||away(farm,id))return false;
  const sk=petSkill(id,level,farm.awakened.includes(id));
  farm.trip={id,index,level,ready:now+routeSeconds(route.seconds,sk)*1000}
 }else if(action==='return'){
  if(!farm.trip||farm.trip.pending||farm.trip.ready>now)return false;
  const route=routes[farm.trip.index];
  const sk=petSkill(farm.trip.id,farm.trip.level,farm.awakened.includes(farm.trip.id));
  farm.stars+=routeStars(route,farm.trip.level,sk);
  farm.food+=route.food;farm.seeds+=1+farm.trip.index;
  if(farm.trip.id===12)farm.seeds+=farm.mastery[12];
  if(farm.trip.id===20&&farm.mastery[20]){
   const tank=aquarium(user.aquarium,now);tank.pearls+=farm.mastery[20]*4;user.aquarium=tank
  }
  if(farm.trip.index===2)farm.relics++;
  farm.trip=null;record('trips')
 }else return false;
 function harvest({i,amount}){
  const p=farm.plots[i];
  const floor=tierOf(farm,i);picked.push(crops[p.crop].seconds);
  const rank=farm.research[p.crop];
  let perks=0;
  farm.stock[p.crop]+=amount;
  if(id&&farm.mastery[id]===4&&p.crop===traits[id].crop){
   const {crop}=companionPath(id,4);
   if(crop==='food')perks+=5;
   else if(crop!=='stock')farm[crop]++
  }
  const favorite=farm.harvests>=18&&p.crop===weather.favorite;
  perks+=Number(rank>=2)+Number(level>=7)+(helperSkill?.kind==='bounty'?helperSkill.value:0)+
   2*Number(farm.awakened.includes(id))+Number(farm.improved.includes(floor))+Number(floor===2)+Number(favorite);
  farm.crumbs=(farm.crumbs||0)+perks*crops[p.crop].seconds;
  farm.food+=Math.floor(farm.crumbs/perkSeconds);farm.crumbs%=perkSeconds;
  if(floor===3&&p.watered)farm.stars++;
  if(p.rare){farm.stars+=3;farm.seeds++}
  farm.plots[i]=level>=10&&farm.replant&&canPlant(p.crop)?plant(p.crop,i):null;
  return true
 }
 for(const seconds of picked)addGrowth(farm,seconds);
 if(picked.length)farm.log.harvests=(farm.log.harvests||0)+picked.length;
 farm.food=Math.min(farm.food,larder(farm));
 progress(farm);
 if(picked.length)lifeTask(user,'harvest',picked.length);
 else if(action==='mill'||action==='take')lifeTask(user,'mill');
 else if(action==='meal'||action==='feed'||action==='feedOne'||action==='treat'||action==='snack')lifeTask(user,'petMeal');
 else if(action==='gather'||action==='gatherAll'||action==='return')lifeTask(user,'islandJob');
 farmExp(user,action,{picked,before:earlier,farm});
 recordStep(user,now,0,id,action,index,crop);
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
export const dryPots=(f,now)=>f.plots.filter(p=>p&&!p.watered&&p.ready>now).length;
export const waterAll=(user,id,now=serverNow())=>
 repeat(user,now,(farm,step)=>farm.plots.forEach((_,i)=>step(id,'sprinkle',i)));
export const millAll=(user,id,crop,keep=0,now=serverNow())=>
 repeat(user,now,(farm,step)=>{while(farm.stock[crop]-crops[crop].mill>=keep&&step(id,'mill',crop));});
export const claimAll=(user,id,now=serverNow())=>
 repeat(user,now,(farm,step,at)=>tasks(farm,at,aquarium(user.aquarium,at))
  .forEach((t,i)=>{if(!t.claimed&&t.value>=t.goal)step(id,'claim',i)}));
const spare=(f,keep)=>f.stock.map((n,i)=>n-(keep.get(i)||0));
// One meal for each resident at home below the last level, favourite food first.
export function mealPlan(f,area,keep=new Map()){
 const stock=spare(f,keep),plan=[];
 for(const id of f.layout[area]||[]){
  if(!f.hatched.includes(id)||away(f,id)||petLevel({farm:f},id)>=levels.length)continue;
  const crop=petDiet(id).find(i=>stock[i]>0);
  if(crop===undefined)continue;
  stock[crop]--;plan.push([id,crop])
 }
 return plan
}
export const feedIsland=(user,area,keep,now=serverNow())=>
 repeat(user,now,(farm,step)=>mealPlan(farm,area,keep).forEach(([id,crop])=>step(id,'meal',crop)));
// Every free resident starts a shift. The garden helper keeps its place.
export function shiftPlan(f,area,keep=new Map()){
 const {crop}=habitats[area];
 if(f.harvests<Math.max(unlockAt.work,crops[crop].need))return [];
 return f.layout[area].filter(id=>f.hatched.includes(id)&&id!==f.helper&&!away(f,id))
  .slice(0,Math.max(0,spare(f,keep)[crop]))
}
export const workIsland=(user,area,keep,now=serverNow())=>
 repeat(user,now,(farm,step)=>shiftPlan(farm,area,keep).forEach(id=>step(id,'work',area)));

// Messages stay readable on the server across a lost connection. Record the
// receipt with the benefit in the same versioned farm save.
export function receiveGifts(user,messages,now=serverNow()){
 now=actionTime(user,now);
 const farm=gardenState(user.farm),received=[];
 for(const m of messages){
  if(!m||!/^\d+-[0-9a-f]{10}$/.test(m.id)||farm.mail.includes(m.id))continue;
  if(m.kind==='water'){
   const growing=farm.plots.find(p=>p&&!p.watered&&p.ready>now);
   if(growing){growing.ready-=Math.ceil((growing.ready-now)/4);growing.watered=true}
   else farm.drops++
  }else if(m.kind==='gift')farm.food+=2;
  else continue;
  farm.mail.push(m.id);received.push(m)
 }
 if(received.length){
  user.farm=gardenState(farm);
  recordStep(user,now,2,received.map(m=>m.id))
 }
 return received
}

// The four lineages have their own garden, expedition or island specialty.
export const dragons=[6,12,14,20];
export const masteryNames=['Tập sự','Đồng hành','Hộ vệ','Huyền thoại','Thần thoại'];
export const cropRanks=['Hạt mầm','Nảy lộc','Trĩu quả','Bội thu'];
export function specialtyBonus(k,rank){
 if(k===6)return 'Chăm vườn · Giảm '+(5*rank)+'% thời gian gieo';
 if(k===12)return 'Thám hiểm · Thêm '+rank+' hạt hiếm';
 if(k===14)return 'Làm việc · Thêm '+(2*rank)+' sao';
 if(k===20)return 'Thám hiểm · Thêm '+(4*rank)+' ngọc cá';
 if(traits[k].stat==='speed')return 'Làm việc · Nhanh hơn '+(8*rank)+'%';
 return 'Làm việc · Thêm '+(traits[k].stat==='food'?rank+' phần ăn':rank+' sao')
}
export function petUpgrade(f,k){
 if(!f.hatched.includes(k)||f.mastery[k]>=4)return null;
 const rank=f.mastery[k]+1,need=[3,7,10,10][rank-1],bond=rank===4?75:rank*10,cost=[6,16,35,60][rank-1],food=[6,18,35,80][rank-1];
 const challenge=rank===4?companionPath(k,rank):null;
 const available=petLevel({farm:f},k)>=need&&f.affection[k]>=bond&&f.stars>=cost&&f.food>=food&&
  (rank<3||f.awakened.includes(k))&&!away(f,k)&&(!challenge||f[challenge.task]>=challenge.goal);
 return {need,bond,cost,food,rank,challenge,available}
}
export function cropUpgrade(f,i){
 if(!crops[i]||f.research[i]>=3)return null;
 const rank=f.research[i]+1,cost=rank===3?10:rank*3,quantity=rank+1;
 return {rank,cost,quantity,available:crops[i].need<=f.harvests&&f.stars>=cost&&f.stock[i]>=quantity}
}
export function harvestBonus(rank){
 return (rank*8)+'% nhanh hơn'+(rank>=2?' · +1 phần ăn/30 phút':'')+(rank===3?' · +1 nông sản':'')
}
export function islandPrize(f,area,id,level,awakened){
 const result=homeYield(area,level,id,awakened),rank=f.mastery[id]||0;
 if(!level)return result;
 if(id===14)result.stars+=rank*2;
 else if(!dragons.includes(id)){
  const stat=traits[id].stat;
  if(stat==='speed')result.seconds=Math.ceil(result.seconds*(1-.08*rank));
  if(stat==='food')result.food+=rank;
  if(stat==='stars')result.stars+=rank
 }
 const inherited=traits[f.kin?.[id]]?.stat;
 if(inherited==='speed')result.seconds=Math.ceil(result.seconds*.94);
 if(inherited==='food')result.food++;
 if(inherited==='stars')result.stars++;
 result.food+=Math.floor(f.affection[id]/bondStep);
 if(f.variants.includes(id))result.stars+=gilding.stars;
 result.seeds=Number(level>=5);
 const grade=f.lodges[area]?.rank||1;
 if(lodging.faster[grade-1])result.seconds=Math.ceil(result.seconds*(100-lodging.faster[grade-1])/100);
 if(grade===5){
  result.food+=lodging.giftFood[area];
  result.seeds+=lodging.giftSeeds[area];
  result.stars+=lodging.giftStars[area]
 }
 for(const b of f.builds[area]){
  if(b.pet===id)result.stars+=b.rank;
  if(b.kind===1)result.food+=b.rank;
  if(b.kind===2)result.seeds+=b.rank===3?1:0;
  if(b.kind===3)result.stars+=b.rank;
  if(b.kind===2)result.food+=b.rank*2
 }
 result.food=Math.min(result.food,habitats[area].cap);
 return result
}
export const buildBonus=(kind,rank)=>['Chủ nhà +'+rank+' sao','+'+rank+' phần ăn','+'+rank*2+' phần ăn'+(rank===3?' · +1 hạt':''),'+'+rank+' sao'][kind];
export const improveBuilding=b=>b.rank<3?(b.rank+1)*Math.ceil(furnitureCost(b.kind)/2):0;
