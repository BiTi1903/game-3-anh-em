import {serverNow} from './clock.js?v=6766019c0347';
// Four dishes, shared by the tank and by grown pets. A dearer dish keeps the
// animal full for longer. The first uses pellets, the others garden food.
// Name, cost, hours full, growth points and bond for a fish, bond for a pet.
export const dishes=[
 ['Cám viên',1,8,1,2,2],['Rau vườn',2,12,2,5,3],['Bánh tảo',5,18,4,6,5],['Tiệc biển',10,24,6,8,8]
].map(([name,cost,hours,growth,bond,petBond])=>({name,cost,hours,growth,bond,petBond}));
// Only successful actions advance this clock. Opening a menu, previewing
// several portions or reloading a save must never add an extra portion.
// A full tank of twenty eats about sixty pellets a day; the free bag refills
// seventy-two.
export const refillMs=1200000,packPrice=10,packSize=5;
// Balances earned under the old, far more generous rules restart once. The
// former amount stays in the save as a receipt. Raise this to restart again.
export const foodRule=1;
export const rationCapacity=rank=>(rank+1)*5;
export const fishTasks=[
 ['Cho cá ăn',3,3],['Lau bể',2,2],['Lặn biển',1,4]
];
const dayAt=now=>Math.floor((now+7*3600000)/86400000);
const int=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
export function loadFood(raw,rank){
 const cap=rationCapacity(rank),kept=raw?.rule===foodRule;
 const before=int(kept?raw.before:raw?.extra,999);
 return {
  rule:foodRule,...(before?{before}:{}),
  free:kept?int(raw.free,cap):cap,extra:kept?int(raw.extra,999):0,at:kept?int(raw.at,Number.MAX_SAFE_INTEGER):0,
  day:int(raw?.day,100000000),done:fishTasks.map(([,goal],i)=>int(raw?.done?.[i],goal)),claimed:int(raw?.claimed,7)
 }
}
export function foodStock(tank,now=serverNow()){
 const r=tank.rations,cap=rationCapacity(tank.rank);
 const ticks=r.at&&r.free<cap?Math.max(0,Math.floor((now-r.at)/refillMs)):0;
 const free=Math.min(cap,r.free+ticks),at=free>=cap?0:r.at+ticks*refillMs;
 return {cap,free,at,total:free+r.extra,next:at?at+refillMs:0}
}
export function spendMeal(tank,now){
 const {free,at,total}=foodStock(tank,now);
 if(!total)return false;
 const r=tank.rations;
 if(free)r.free=free-1;
 else r.extra--;
 r.at=at||now;
 return true
}
export function foodProgress(tank,now=serverNow()){
 const r=tank.rations;
 return r.day===dayAt(now)?r:{day:dayAt(now),done:[0,0,0],claimed:0}
}
export function countTask(tank,i,now){
 const r=Object.assign(tank.rations,foodProgress(tank,now));
 r.done[i]=Math.min(fishTasks[i][1],r.done[i]+1)
}
export function getFood(tank,action,i,now){
 const r=tank.rations;
 if(action==='pack'){
  if(i!==0||tank.pearls<packPrice||r.extra+packSize>999)return false;
  tank.pearls-=packPrice;r.extra+=packSize;
  return true
 }
 const task=fishTasks[i];
 if(action!=='fishTask'||!Number.isInteger(i)||!task||r.day!==dayAt(now)||r.done[i]<task[1]||(r.claimed&(1<<i))||r.extra+task[2]>999)return false;
 r.claimed|=1<<i;r.extra+=task[2];
 return true
}
