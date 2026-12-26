import {serverNow} from './clock.js?v=4442ab9e092c';
import {numbers,table} from './numbers.js?v=4442ab9e092c';
// Four grades of fish food, each with a stock of its own. A better grade keeps
// a fish full for longer and is harder to come by: the lowest refills by
// itself, the others come from chores, dives, garden food or pearls.
// Name, hours full, growth points, bond, share of the pearls a meal pays, then
// how to get one: size and price of a pack, garden food for one, tank rank.
export const dishes=[
 ['Cám viên',1,1,1,50,5,10,0,0],['Cám rau',3,2,2,100,3,18,2,0],
 ['Cám tảo',6,3,4,150,2,40,5,1],['Cám rồng',12,5,7,200,1,60,15,2]
].map(([name,hours,growth,bond,tip,pack,price,garden,rank])=>({name,hours,growth,bond,tip,pack,price,garden,rank}));
table('reef.dishes',{area:'reef',title:'Cám cho cá',name:d=>d.name},dishes,{
 hours:['No trong',{time:'h',min:1,max:240}],growth:['Điểm lớn',{max:90}],bond:['Thân thiết',{max:100}],
 tip:['Ngọc mỗi bữa',{unit:'%',max:1000}],pack:['Số viên mỗi gói',{min:1,max:99}],price:['Giá một gói',{unit:'ngọc'}],
 garden:['Đổi một viên',{unit:'phần ăn',note:'0 là không đổi được'}],rank:['Mua, đổi từ bể cấp',{max:4,note:'0 là cấp 1'}]
});
export const bag=numbers('reef.bag',{area:'reef',title:'Túi cám tự hồi'},{
 base:[10,'Sức chứa ở bể cấp 1',{unit:'viên',min:1,max:500}],step:[5,'Thêm cho mỗi cấp bể',{unit:'viên',max:500}],
 refill:[10,'Tự hồi một viên sau',{time:'m',min:1}],
 dive:[[1,1,1,1],'Cám mang về từ',{unit:'viên',max:99,names:['Rừng tảo','Rạn tím','Vực ánh trăng','Đền sao']}]
});
// A chore pays its own grade. The last one is for a day with all of them done.
export const fishTasks=[
 ['Cho cá ăn',3,5,0],['Lau bể',2,2,1],['Lặn biển',1,1,2],['Xong cả ba việc',null,1,3]
].map(([name,goal,prize,grade])=>({name,goal,prize,grade}));
table('reef.tasks',{area:'reef',title:'Nhiệm vụ cám mỗi ngày',name:t=>t.name},fishTasks,{
 goal:['Số lần cần làm',{min:1,max:99}],prize:['Thưởng cám',{unit:'viên',max:99}]
});
// Raise a rule to start those balances again. The former amount stays in the
// save as a receipt. Garden food and fish food restart separately.
export const foodRule=1,feedRule=2;
export const rationCapacity=rank=>bag.base+bag.step*rank;
export const refillMs=()=>bag.refill*60000;
const most=999,sum=list=>list.reduce((a,b)=>a+b,0);
const dayAt=now=>Math.floor((now+7*3600000)/86400000);
const int=(v,max)=>Number.isSafeInteger(v)?Math.max(0,Math.min(max,v)):0;
// `untouched` is a tank that has not served its first meal. It keeps the bag
// a new player starts with.
export function loadFood(raw,rank,untouched=false){
 const cap=rationCapacity(rank),kept=raw?.rule===feedRule;
 const before=int(kept?raw.before:int(raw?.extra,most)+int(raw?.free,most),2*most);
 const stock=dishes.map((_,i)=>kept?int(raw.stock?.[i],most):0);
 return {
  rule:feedRule,...(before?{before}:{}),
  free:kept?int(raw.free,cap):!raw||untouched?cap:0,stock,at:kept?int(raw.at,Number.MAX_SAFE_INTEGER):0,
  day:int(raw?.day,100000000),done:[0,1,2].map(i=>int(raw?.done?.[i],fishTasks[i].goal)),claimed:int(raw?.claimed,15)
 }
}
// The bag of the lowest grade and what it holds right now.
export function foodStock(tank,now=serverNow()){
 const r=tank.rations,cap=rationCapacity(tank.rank),wait=refillMs();
 const ticks=r.at&&r.free<cap?Math.max(0,Math.floor((now-r.at)/wait)):0;
 const free=Math.min(cap,r.free+ticks),at=free>=cap?0:r.at?r.at+ticks*wait:0;
 return {cap,free,at,total:free+r.stock[0],next:at?at+wait:0}
}
export const stockOf=(tank,grade,now=serverNow())=>grade?tank.rations.stock[grade]||0:foodStock(tank,now).total;
// After the restart the bag is empty and its clock stands still until the
// player opens the tank.
export const bagIdle=tank=>!tank.rations.at&&tank.rations.free<rationCapacity(tank.rank);
export function startBag(tank,now){
 if(!bagIdle(tank))return false;
 tank.rations.at=now;return true
}
export function spendMeal(tank,grade,now){
 const r=tank.rations;
 if(grade){
  if(!r.stock[grade])return false;
  r.stock[grade]--;return true
 }
 const {free,at,total}=foodStock(tank,now);
 if(!total)return false;
 if(free)r.free=free-1;
 else r.stock[0]--;
 r.at=at||now;
 return true
}
export function addFood(tank,grade,amount){
 const {stock}=tank.rations;
 stock[grade]=Math.min(most,stock[grade]+amount)
}
export function foodProgress(tank,now=serverNow()){
 const r=tank.rations;
 return r.day===dayAt(now)?r:{day:dayAt(now),done:[0,0,0],claimed:0}
}
export function countTask(tank,i,now){
 const r=Object.assign(tank.rations,foodProgress(tank,now));
 r.done[i]=Math.min(fishTasks[i].goal,r.done[i]+1)
}
export const taskCount=(r,i)=>i<3?r.done[i]:sum(r.done.map((n,j)=>Number(n>=fishTasks[j].goal)));
export const taskGoal=i=>i<3?fishTasks[i].goal:3;
export const taskReady=(r,i)=>!(r.claimed&1<<i)&&taskCount(r,i)>=taskGoal(i);
// What stops a player from buying or trading for this grade, or ''.
export function whyNot(tank,action,grade,farm){
 const dish=dishes[grade],size=action==='mix'?1:dish.pack;
 if(tank.rank<dish.rank)return 'Cần bể cấp '+(dish.rank+1);
 if(tank.rations.stock[grade]+size>most)return 'Kho đầy';
 if(action==='pack')return tank.pearls<dish.price?'Thiếu ngọc':'';
 return !dish.garden?'Không đổi được':!farm||farm.food<dish.garden?'Thiếu phần ăn':''
}
export function getFood(tank,action,i,now,farm){
 const r=tank.rations;
 if(!Number.isInteger(i)||!dishes[i])return false;
 if(action==='pack'||action==='mix'){
  if(whyNot(tank,action,i,farm))return false;
  if(action==='mix')farm.food-=dishes[i].garden;
  else tank.pearls-=dishes[i].price;
  addFood(tank,i,action==='mix'?1:dishes[i].pack);
  return true
 }
 const task=fishTasks[i];
 if(r.day!==dayAt(now)||!taskReady(r,i)||r.stock[task.grade]+task.prize>most)return false;
 r.claimed|=1<<i;addFood(tank,task.grade,task.prize);
 return true
}
