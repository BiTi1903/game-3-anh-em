// Pet rules: levels, meals, hunger, skills, mastery, and where each pet is right now.
import {crops} from './farm-catalog.js?v=dd851ab2fa81';
import {serverNow} from './clock.js?v=dd851ab2fa81';
import {companionPath} from './companion.js?v=dd851ab2fa81';
import {traits,petDiet,petSkill} from './pet-traits.js?v=dd851ab2fa81';
import {derive,table,numbers} from './numbers.js?v=dd851ab2fa81';
import {growth,friendship,grow,perks,perkMinutes,oven,levels,habitats,mastery} from './farm-numbers.js?v=dd851ab2fa81';

// Single numbers follow the admin page through a live binding.
export let awakenCost,awakenCrops,bondStep;
derive(()=>{awakenCost=growth.awaken;awakenCrops=[[5,growth.awakenDragon],[8,growth.awakenSun]];bondStep=friendship.step});
export const abilities=['Chăm vườn','Ghép đôi và thám hiểm','','Gieo tất cả chậu trống','Thêm 1 hạt hiếm khi làm việc trên đảo','Mở đường núi tuyết','','','Mở đường biển mây','Tự gieo lại sau khi hái'];
derive(()=>{
 abilities[2]='Tưới giảm '+grow.waterPet+'% thời gian chờ';
 abilities[6]='Thêm '+perks.pet+' phần ăn mỗi '+perkMinutes()+' phút cây lớn';
 abilities[7]='Nấu nhanh hơn '+oven.fast+'%'
});
export const petLevel=(user,id)=>1+levels.findLastIndex(n=>(user.farm?.fed?.[id]||0)>=n);
// Use growth points independently of the mill's yield: one fruit is one meal.
// Both the island and the profile quote the exact gain used on server replay.
export function evolutionFoodCost(id,nextLevel){
 const t=traits[id];
 if(!t)return 0;
 if(nextLevel===t.start)return growth.evolve[0];
 if(nextLevel===t.peak)return growth.evolve[1];
 if(nextLevel===levels.length)return growth.evolve[2];
 return 0
}
export function mealGain(f,id,crop){
 if(!f.hatched.includes(id)||!petDiet(id).includes(crop))return 0;
 const level=petLevel({farm:f},id);
 if(level===levels.length)return 0;
 const gain=traits[id].crop===crop?Math.min(growth.favorite,crops[crop].grow+1):Math.min(growth.other,crops[crop].grow);
 return Math.min(gain,levels[level]-f.fed[id])
}
// A meal keeps a pet full. Richer crops count as a better dish. A pet that
// still grows may eat on while full, a grown one waits until it is hungry.
export const petMeals=[['Ăn nhẹ',8,2],['Bữa thường',12,3],['Bữa no',18,5],['Đại tiệc',24,8]].map(([name,hours,bond])=>({name,hours,bond}));
table('pets.meals',{area:'pets',title:'Bữa ăn của Pet',name:m=>m.name},petMeals,{hours:['No trong',{time:'h',min:1,max:240}],bond:['Thân thiết của Pet cấp 10',{max:100}]});
export const petMeal=crop=>{
 const {grow}=crops[crop],tier=grow<5?0:grow<12?1:grow<30?2:3;
 return {tier,...petMeals[tier]}
};
// A pet is full, then hungry, then worn out. It never leaves and never loses a
// level or its bond: one meal of any kind brings it back.
export const petHunger=numbers('pets.hunger',{area:'pets',title:'Pet đói'},{
 start:[8,'No sẵn khi mới nở',{time:'h',min:1,max:240}],
 weak:[24,'Đói bao lâu thì đói lả',{time:'h',min:1,max:999}],
 slow:[50,'Làm việc, thám hiểm lâu hơn khi đói',{unit:'%',max:900}]
});
export const hourMs=3600000;
export const petFullUntil=(f,id)=>f.hunger&&f.games[id]?.[4]||0;
export function petStage(f,id,now=serverNow()){
 const until=petFullUntil(f,id);
 return !until||now<until?0:now<until+petHunger.weak*hourMs?1:2
}
export const hungryPets=(f,now=serverNow())=>f?.hunger?f.hatched.filter(id=>!away(f,id)&&petStage(f,id,now)):[];
// A hungry pet takes longer over a shift or a trip.
export const petPace=(f,id,now=serverNow())=>petStage(f,id,now)?1+petHunger.slow/100:1;
export function fillPet(f,id,hours,now){
 f.games[id][4]=Math.max(petFullUntil(f,id),now+hours*hourMs)
}
export function activePetSkill(f){
 const id=f?.helper;
 if(!id||!f.hatched?.includes(id))return null;
 return petSkill(id,petLevel({farm:f},id),!!f.awakened?.includes(id))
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

// The four lineages have their own garden, expedition or island specialty.
export const dragons=[6,12,14,20];
export const masteryNames=['Tập sự','Đồng hành','Hộ vệ','Huyền thoại','Thần thoại'];
export function specialtyBonus(k,rank){
 if(k===6)return 'Chăm vườn · Giảm '+(mastery.mist*rank)+'% thời gian gieo';
 if(k===12)return 'Thám hiểm · Thêm '+(mastery.cloud*rank)+' hạt hiếm';
 if(k===14)return 'Làm việc · Thêm '+(mastery.fire*rank)+' sao';
 if(k===20)return 'Thám hiểm · Thêm '+(mastery.sea*rank)+' ngọc cá';
 if(traits[k].stat==='speed')return 'Làm việc · Nhanh hơn '+(mastery.speed*rank)+'%';
 return 'Làm việc · Thêm '+mastery.more*rank+(traits[k].stat==='food'?' phần ăn':' sao')
}
export function petUpgrade(f,k){
 if(!f.hatched.includes(k)||f.mastery[k]>=4)return null;
 const rank=f.mastery[k]+1,need=mastery.need[rank-1],bond=mastery.bond[rank-1],cost=mastery.cost[rank-1],food=mastery.food[rank-1];
 const challenge=rank===4?companionPath(k,rank):null;
 const available=petLevel({farm:f},k)>=need&&f.affection[k]>=bond&&f.stars>=cost&&f.food>=food&&
  (rank<3||f.awakened.includes(k))&&!away(f,k)&&(!challenge||f[challenge.task]>=challenge.goal);
 return {need,bond,cost,food,rank,challenge,available}
}
