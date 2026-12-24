import {serverNow} from './clock.js?v=d24e2abe64f2';
import {numbers,table} from './numbers.js?v=d24e2abe64f2';
import {dishes,bag,feedRule,loadFood,spendMeal,addFood,startBag,foodStock,countTask,getFood} from './fish-food.js?v=d24e2abe64f2';
import {activePower,fishPower} from './fish-powers.js?v=d24e2abe64f2';
import {companionMeal} from './companion.js?v=d24e2abe64f2';
import {rareEffort} from './farm-catalog.js?v=d24e2abe64f2';
import {tankPlan,sale,evolve,breeding,diving} from './reef-numbers.js?v=d24e2abe64f2';
import {decorate,decorPoint,ornaments,polishCost,salvage} from './reef-decor.js?v=d24e2abe64f2';
// Species IDs 0–7 are the original collection. A separate permanent key
// identifies individuals so selling a fish never changes another fish's meals.
// The table keeps plain prices and shell costs. Grades above the lowest are
// raised below.
const plainSpecies=[
 ['Cá hề',0,'#ff7526','#fff9ed','#672b40'],
 ['Cá bướm',6,'#ffdd55','#17305a','#e88b18'],
 ['Cá thiên thần',22,'#69dfff','#2756a5','#342683'],
 ['Cá chép đào',45,'#fff3df','#ff536b','#a82932'],
 ['Cá cánh voan',80,'#b798ff','#ffdeff','#5633b7'],
 ['Cá ngọc bích',120,'#37dfac','#baffee','#056484'],
 ['Cá mặt trời',180,'#ffba47','#fff78d','#c34c38'],
 ['Cá cực quang',265,'#7ff8ff','#fffdec','#8261d4'],
 ['Cá nóc chanh',60,'#f2cb46','#fff9e4','#683927'],
 ['Cá đuối sao',190,'#3948aa','#fff09e','#72dfff'],
 ['Cá phát sáng',230,'#2183af','#98ffff','#194086'],
 ['Cá rồng san hô',330,'#d73762','#fff598','#95174d'],
 ['Kình ngư trăng',480,'#7788da','#fffaf1','#345691'],
 ['Long ngư cầu vồng',660,'#ff9bb2','#fff7b8','#7c46a9'],
 ['Phượng ngư thiên hà',900,'#6455c4','#7efffc','#e279b9'],
 ['Kỳ lân băng',1050,'#7bcce7','#fffaf0','#3565a7'],
 ['Sư tử hỏa san',1220,'#eb472a','#ffdc74','#60203b'],
 ['Cá kiếm ánh trăng',1390,'#4964bc','#b5f7ff','#24356a'],
 ['Hải vương ngọc',1580,'#15aa8b','#fff2af','#224367'],
 ['Thiên long tinh tú',1900,'#49358a','#ffce83','#ec799f'],
 // New entries include their own minimum tank rank and shell cost.
 ['Cá heo xanh',68,'#309bea','#bdfaff','#1759a7',1,0],
 ['Cá heo trắng',155,'#eafaff','#fff5df','#92bde7',1,0],
 ['Cá heo hồng',265,'#ff8cb7','#ffe6ea','#d85093',2,1],
 ['Cá mập trắng',325,'#7998b5','#ffffff','#304c73',2,2],
 ['Cá voi',395,'#425381','#efeaff','#212f64',2,2],
 ['Cá voi xanh',555,'#197fae','#9af6ff','#184588',3,3],
 ['Cá ngũ sắc',35,'#ff739d','#ffeda6','#764ee5',0,0],
 ['Cá nóc mật ong',29,'#f6a529','#fff8a8','#83395d',0,0],
 ['Cá đuối cực quang',200,'#3772ba','#74ffdf','#9b6dee',2,1],
 ['Cá xiêm sao băng',110,'#3156cb','#ffde84','#ff5294',1,0],
 // The five-colour court. The library shows them in a rank of their own.
 ['Xiêm Vương Thất Bảo',1250,'#7a5bff','#ffd36b','#ff5c93',3,8],
 ['Khổng Tước Lưu Ly',1450,'#18b7a4','#ffe08a','#3aa6ff',3,9],
 ['Hồ Điệp Tiên Ngư',1650,'#ff7fb8','#fff1b8','#9a68ff',3,10],
 ['Kình Ngư Cầu Vồng',2200,'#3f7ff0','#ffd98a','#9a68ff',3,12],
 ['Lý Ngư Hóa Long',2400,'#f0452f','#ffd15c','#c3221f',3,14]
].map(([name,price,...rest])=>[name,Math.round(price*1.2),...rest]);
// The number columns of the species. `worth` is the plain price a sale is based on.
const needs=plainSpecies.map(([name,worth,,,,rank,shells],id)=>({name,worth,
 rank:rank??(id>=12?3:id>=9||id===7?2:id>=4?1:0),
 shells:Math.round((shells??(id>=15?5+id-15:id>=12?3:id>=9?1:0))*rareEffort)}));
export const neededRank=id=>needs[id]?.rank??0;
export const needShells=id=>needs[id]?.shells??0;
export const species=plainSpecies.map(([name,price,...rest],id)=>[name,Math.round(price*(needs[id].rank?rareEffort:1)),...rest]);
const fishRow=(_,id)=>needs[id].name;
table('reef.species',{area:'reef',title:'Giá mua cá',name:fishRow},species,{1:['Giá mua',{unit:'ngọc'}]});
table('reef.needs',{area:'reef',title:'Điều kiện mở & giá trị loài cá',name:fishRow},needs,{
 rank:['Cấp bể cần có',{choices:['Cấp 1','Cấp 2','Cấp 3','Cấp 4'],max:3}],shells:['Vỏ cần có',{unit:'vỏ'}],
 worth:['Giá trị khi bán',{unit:'ngọc',note:'Đặt thấp hơn giá mua, nếu không người chơi có thể mua đi bán lại để lấy ngọc.'}]
});
export const furniture=ornaments;
export const dives=[['Rừng tảo',1,72,8],['Rạn tím',3,360,30],['Vực ánh trăng',5,1440,80],['Đền sao',6,2160,135]];
table('reef.dives',{area:'reef',title:'Lặn biển',name:d=>d[0]},dives,{
 1:['Cấp cá cần có',{min:1,max:6}],2:['Thời gian lặn',{time:'s',min:1}],3:['Thưởng ngọc',{unit:'ngọc'}]
});
export const tankLimits=tankPlan.room;
export const fishLimit=t=>Math.max(tankLimits[t.rank]??20,t.cap||0);
export const nextRoom=t=>t.rank<4?fishLimit({rank:t.rank+1,cap:t.cap})-fishLimit(t):0;
export const filtration=t=>tankPlan.filter[t.rank]??tankPlan.filter.at(-1);
export const pollution=t=>5*t.dirt/filtration(t);
// The dirt value is authoritative. IDs only describe which patches remain.
export function glassPatches(t){
 const count=Math.ceil(pollution(t)),spots=[];
 for(const i of Array.isArray(t.patches)?t.patches.slice(0,5):[]){
  if(spots.length===count)break;
  if(Number.isInteger(i)&&i>=0&&i<5&&!spots.includes(i))spots.push(i)
 }
 for(let i=0;spots.length<count;i++)if(!spots.includes(i))spots.push(i);
 return spots
}
function patchState(t){
 const patches=glassPatches(t);
 return patches.some((i,k)=>i!==k)?{patches}:{}
}
const mealLimit=(t,stock,filtered=true)=>{
 const space=filtration(t)-t.dirt;
 return Math.max(0,Math.min(5,stock,filtered?space*3-(t.silt||0):space))
};
export function mealCount(t,now=serverNow(),stock=foodStock(t,now).total){
 const limit=mealLimit(t,stock);
 let count=0;
 for(const f of t.fish){
  if(count>=limit)break;
  if(f.key!==t.dive?.key&&!wait(f,now))count++
 }
 return count
}
export function schoolMeal(t,now=serverNow(),stock=foodStock(t,now).total,filtered=true){
 return t.fish.filter(f=>f.key!==t.dive?.key&&!wait(f,now)).sort((a,b)=>a.fed-b.fed||a.key-b.key)
  .slice(0,mealLimit(t,stock,filtered))
}
export const nextTank=t=>tankPlan.cost[t.rank];
const count=(n,max=999999)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
export const decorCost=polishCost;
export const decorRefund=salvage;
const valid=id=>Number.isInteger(id)&&!!species[id];
export const markings=['Tự nhiên','Vân ngọc','Sao biển','Cực quang'];
export const nature=f=>(f.id*5+f.key)%3;
export const waters=dives.map(([name])=>name);
export const biomes=['Rạn San Hô',...waters];
export const surveys=[
 {goal:1,pearls:6,drops:2,seeds:0},
 {goal:2,pearls:18,drops:3,seeds:1},
 {goal:2,pearls:35,drops:4,seeds:2},
 {goal:3,pearls:80,drops:6,seeds:4}
];
table('reef.surveys',{area:'reef',title:'Khảo sát vùng biển',name:(_,i)=>waters[i]},surveys,{
 goal:['Số lần lặn',{unit:'lần',min:1}],pearls:['Thưởng ngọc',{unit:'ngọc'}],drops:['Thưởng giọt sương'],seeds:['Thưởng hạt hiếm',{unit:'hạt'}]
});
// `full` is how long the last meal lasts, in minutes. Older saves named the
// dish instead, and its hours still count for that meal.
const oldDishes=[8,12,18,24];
const fullOf=(old,legacy)=>!count(old?.fed)?0:legacy?60*oldDishes[count(old.diet,3)]:count(old.full,60*240);
const fishData=(id,key,old,now,legacy)=>({id,key,mark:count(old?.mark,3),form:count(old?.form,4),meals:count(old?.meals,90),fed:count(old?.fed,now),bond:count(old?.bond,100),rare:!!old?.rare,
 ...(fullOf(old,legacy)?{full:fullOf(old,legacy)}:{}),
 ...(Number.isSafeInteger(old?.life)?{life:count(old.life,now)}:{}),
 ...(Number.isSafeInteger(old?.rest)?{rest:count(old.rest,now)}:{})});
export function aquarium(raw={},now=serverNow()){
 raw=raw||{};
 const fish=[],rank=count(raw.rank,4),list=Array.isArray(raw.fish)?raw.fish:[];
 const legacy=raw.rations?.rule!==feedRule;
 const keys=new Set();
 function read(list,limit,out){
  for(const f of list.slice(0,limit)){
   if(!valid(f?.id)||!Number.isSafeInteger(f.key)||f.key<0||f.key>1e12||keys.has(f.key))continue;
   keys.add(f.key);out.push(fishData(f.id,f.key,f,now,legacy))
  }
 }
 if(raw.version===2){
  read(list,20,fish);
 }else{
  for(let id=0;id<species.length;id++){
   const old=list.find(f=>f?.id===id);
   if(!id||old)fish.push(fishData(id,id,old,now,legacy))
  }
 }
 if(!fish.length)fish.push(fishData(0,0,null,now));
 const reserve=[];
 for(const f of fish)keys.add(f.key);
 read(Array.isArray(raw.reserve)?raw.reserve:[],20,reserve);
 const seen=species.map((_,i)=>i).filter(i=>fish.some(f=>i===f.id)||reserve.some(f=>i===f.id)||Array.isArray(raw.seen)&&raw.seen.includes(i));
 const dive=raw.dive,egg=raw.egg;
 const timed=v=>Number.isSafeInteger(v?.ready)&&v.ready>=0;
 const validEgg=timed(egg)&&valid(egg.id);
 // Preserve grandfathered slot capacity for legacy saves without changing rank or filtration.
 const occupied=fish.length+Number(validEgg);
 const cap=Math.max(count(raw.cap,20),occupied);
 const visits=dives.map((_,i)=>count(raw.visits?.[i]));
 const mapped=surveys.map(({goal},i)=>visits[i]>=goal&&raw.mapped?.[i]===true);
 const region=Number.isInteger(raw.region)&&visits[raw.region-1]>0?raw.region:0;
 const decor=Array.isArray(raw.decor)?raw.decor.slice(0,12).filter(d=>Number.isInteger(d?.type)&&furniture[d.type]).map(d=>({type:d.type,rank:count(d.rank,3)||1,x:decorPoint(d.x),z:decorPoint(d.z)})):[];
 const dirt=count(raw.dirt,filtration({rank}));
 return {version:2,fish,reserve,seen,rank,...(cap>(tankLimits[rank]??20)?{cap}:{}),rations:loadFood(raw.rations,rank,!fish.some(f=>f.meals||f.fed)),decor,visits,region,mapped,next:Math.max(count(raw.next,1e12),...[...keys].map(k=>k+1)),
  ...(raw.tide?{tide:{at:count(raw.tide.at,now),bank:count(raw.tide.bank,bankLimit(rank)),...(count(raw.tide.tip,99)?{tip:count(raw.tide.tip,99)}:{})}}:{}),
  ...(raw.wiped?{wiped:true}:{}),...(count(raw.silt,2)?{silt:count(raw.silt,2)}:{}),
  pearls:count(raw.pearls),dirt,...patchState({rank,dirt,patches:raw.patches}),theme:count(raw.theme,2),shells:count(raw.shells),
  dive:timed(dive)&&Number.isInteger(dive.area)&&dives[dive.area]&&fish.some(f=>f.key===dive.key)?{area:dive.area,key:dive.key,ready:dive.ready}:null,
  egg:validEgg?{id:egg.id,ready:egg.ready,rare:!!egg.rare,mark:count(egg.mark,3)}:null}
}
export const level=f=>Math.min(6,1+Math.floor(f.meals/evolve.level));
// A fish is full, then hungry, then worn out. It is never lost: one meal of
// any grade brings it back from either.
export const hunger=numbers('reef.hunger',{area:'reef',title:'Cá đói'},{
 weak:[24,'Đói bao lâu thì đói lả',{time:'h',min:1,max:999}],
 pearls:[30,'Ngọc khi cá đói, so với lúc no',{unit:'%',max:100}],
 again:[50,'Ăn tiếp được khi độ no còn lại bằng',{unit:'% của viên cám mới',min:1,max:100}],
 fry:[5,'Cá cấp 1 ăn tiếp được sau',{time:'m',min:1}]
});
export const fullTime=f=>60000*(f?.full||60*dishes[0].hours);
// A fish takes a meal once what is left of the last one is at most half of
// what the new one brings. So a richer grade can follow a light one at once,
// and no meal is ever wasted. A fry at level 1 digests in minutes.
export function nextMeal(f,grade=0){
 const ready=f.fed+fullTime(f)-dishes[grade].hours*hour*hunger.again/100;
 return Math.max(f.fed,level(f)===1?Math.min(ready,f.fed+hunger.fry*60000):ready)
}
export const wait=(f,now=serverNow(),grade=0)=>!f.fed?0:Math.max(0,Math.ceil((nextMeal(f,grade)-now)/1000));
export const hungerOf=(f,now=serverNow())=>f.fed?Math.min(100,Math.max(0,Math.floor(((f.rest??now)-f.fed)*100/fullTime(f)))):
 Math.min(100,60+Math.floor(elapsed(f,now)*40/fullTime(f)));
export function condition(t,f,now=serverNow()){
 const empty=hungerOf(f,now);
 const base=100-Math.ceil(pollution(t)*10)-Math.floor(empty*.15);
 const health=Math.ceil(base*Math.min(1,lifeLeft(f,now)/(hunger.weak*hour)));
 return {hunger:empty,health,joy:Math.min(100,85+Math.floor(f.bond/3)-Math.floor(empty/2)-Math.ceil(pollution(t)*6))}
}
export function mealBonus(tank,f,now=serverNow()){
 const c=condition(tank,f,now);
 if(!f.fed||c.hunger<20||c.health<70||c.joy<50)return 0;
 return 2+(nature(f)===2&&tank.fish.some(a=>a!==f&&a.id===f.id&&tank.dive?.key!==a.key)?1:0)
}
// A grown fish sells for up to half its plain price, below what an egg costs.
// The rise for rarer grades is left out, so it adds no pearls to owned fish.
export const sellPrice=f=>Math.floor(needs[f.id].worth*(sale.base/100+sale.level/100*(level(f)-1)))+level(f)+(f.rare?sale.rare:0)+(sale.form[f.form-1]||0);
export const canSell=(t,f)=>t.reserve.includes(f)||t.fish.includes(f)&&t.dive?.key!==f.key&&t.fish.length>(t.dive?2:1);
// The colour of a species. Tank, prices and pearls still follow neededRank.
const fiveHued=new Set([13,14,19,26,30,31,32,33,34]);
export const fishGrade=id=>fiveHued.has(id)?4:neededRank(id);
// The species guide must choose two eligible individuals for this exact
// recipe. Never silently substitute a different species as the parent.
export function pairing(tank,target){
 const recipe=hybrids.find(r=>r[2]===target);
 if(!recipe)return null;
 return recipe.slice(0,2).map(id=>tank.fish.filter(f=>f.id===id&&level(f)>=2&&tank.dive?.key!==f.key)
  .sort((a,b)=>b.bond-a.bond)[0])
}
export function breedPlan(a,b){
 if(!a||!b||a.key===b.key||level(a)<2||level(b)<2)return null;
 const ids=[a.id,b.id].sort((x,y)=>x-y);
 const id=hybrids.find(([i,j])=>i===ids[0]&&j===ids[1])?.[2]??ids[1];
 return {id,cost:Math.max(breeding.least,Math.ceil(species[id][1]*(breeding.cost/100))),
  seconds:Math.round((breeding.seconds+id*breeding.species)*(neededRank(id)?1+breeding.rarer/100:1)),
  chance:Math.min(breeding.most,breeding.rare+Math.floor((a.bond+b.bond)/breeding.bond)+(a.rare?breeding.parent:0)+(b.rare?breeding.parent:0))}
}
// Old saves opt in via one journal event on their first tank visit. Reading
// a profile (including a friend's visit) must never start or reset a clock.
const hour=3600000,unit=10*hour;
export const pearls=numbers('reef.pearls',{area:'reef',title:'Ngọc cá tạo theo thời gian',note:'Tính bằng phần mười ngọc mỗi giờ khi cá no.'},{
 base:[30,'Mỗi cá'],level:[9,'Thêm mỗi cấp cá'],rank:[18,'Thêm mỗi bậc loài'],form:[15,'Thêm mỗi bậc nâng'],rare:[21,'Thêm cho cá ánh kim'],
 // The clam holds about a day of income for a tank of each rank.
 bank:[[720,1200,2400,4000,6000],'Con sò chứa tối đa',{unit:'ngọc',min:1,max:99999,names:['Bể cấp 1','Bể cấp 2','Bể cấp 3','Bể cấp 4','Bể cấp 5']}]
});
const bankLimit=rank=>pearls.bank[rank]*unit;
const birth=f=>Math.max(f.life??0,f.fed||0);
const elapsed=(f,now)=>f.life===undefined?0:Math.max(0,(f.rest??now)-birth(f));
export const lifeLeft=(f,now=serverNow())=>Math.max(0,fullTime(f)+hunger.weak*hour-elapsed(f,now));
// 0 full, 1 hungry, 2 worn out.
export const hungerStage=(f,now=serverNow())=>!lifeLeft(f,now)?2:Number(elapsed(f,now)>=fullTime(f));
export const fullLeft=(f,now=serverNow())=>Math.max(0,fullTime(f)-elapsed(f,now));
export function schoolStatus(tank,now=serverNow()){
 let danger=null,ready=0,hungry=0,tired=0;
 for(const fish of tank?.fish||[]){
  if(fish.key===tank.dive?.key||fish.rest!==undefined)continue;
  const stage=hungerStage(fish,now);
  if(stage){
   hungry++;if(stage===2)tired++;
   if(!danger||lifeLeft(fish,now)<lifeLeft(danger,now))danger=fish
  }
  if(!wait(fish,now))ready++
 }
 return {danger,ready,hungry,tired}
}
export const clearEnough=t=>pollution(t)<=(100-tankPlan.clear)/20;
const hasMeal=f=>f.fed>0&&f.fed>=f.life;
// Tenths per hour. Keep the remainder across collections and never
// apply the new rate retroactively to a level, water or roster change.
const rate=f=>pearls.base+pearls.level*(level(f)-1)+pearls.rank*neededRank(f.id)+pearls.form*f.form+(f.rare?pearls.rare:0);
export const pearlRate=(f,stage=0)=>Math.floor(rate(f)*[100,hunger.pearls,0][stage]/100)/10;
function accrued(t,now){
 const {at,bank}=t.tide;
 if(now<=at||!clearEnough(t))return bank;
 let total=bank;
 for(const f of t.fish)if(hasMeal(f)&&f.rest===undefined){
  // A full fish pays in full, a hungry one pays a part of it.
  const empty=f.fed+fullTime(f),full=Math.min(now,empty)-Math.max(at,f.fed);
  const lean=Math.min(now,empty+hunger.weak*hour)-Math.max(at,empty);
  if(full>0)total+=full*rate(f);
  if(lean>0)total+=Math.floor(lean*rate(f)*hunger.pearls/100)
 }
 return Math.min(bankLimit(t.rank),total)
}
export function dividends(t,now=serverNow()){
 const pending=t.tide?accrued(t,now):0;
 let speed=0;
 if(clearEnough(t))for(const f of t.fish){
  if(f.rest===undefined&&hasMeal(f))speed+=10*pearlRate(f,hungerStage(f,now))
 }
 const amount=Math.min(999999-t.pearls,Math.floor(pending/unit));
 const limit=bankLimit(t.rank),fill=Math.min(1,pending/limit);
 const stage=!amount?0:pending>=limit?5:Math.min(4,1+Math.floor(fill*4));
 return {amount,speed:Math.round(speed)/10,fill,stage,full:pending>=limit,nearFull:pending>=.9*limit}
}
function resumeFish(f,now){
 if(f.rest===undefined)return;
 const paused=now-f.rest;
 f.life+=paused;
 if(f.fed)f.fed+=paused;
 delete f.rest
}
export function care(t,action,id,now=serverNow(),args={}){
 if(!t.tide){
  if(action==='income')return false;
  if(action!=='watch')return changeTank(t,action,id,now,args);
  t.tide={at:now,bank:0};
  for(const f of [...t.fish,...t.reserve]){
   f.life=now;
   if(t.reserve.includes(f)||t.dive?.key===f.key)f.rest=now
  }
  startBag(t,now);
  return true
 }
 if(now<t.tide.at)return false;
 // The first visit after the food restart winds up the bag. Fish wait, worn
 // out, until their next meal: older clients still report starved fish with
 // this step, which no longer removes anything.
 if(action==='watch')return startBag(t,now)||t.fish.some(f=>!lifeLeft(f,now));
 let bank=accrued(t,now),tip=t.tide.tip||0;
 if(action==='income'){
  const amount=Math.min(999999-t.pearls,Math.floor(bank/unit));
  if(!amount)return false;
  // Carry hundredths of a bonus pearl, so many small collections pay the
  // same as one large collection.
  tip+=amount*(args.pearlBonus||0);
  const extra=Math.floor(tip/100);tip%=100;
  t.pearls=Math.min(999999,t.pearls+amount+extra);bank-=amount*unit
 }else if(!changeTank(t,action,id,now,args))return false;
 t.tide={at:now,bank,...(tip?{tip}:{})};
 return true
}
function changeTank(tank,action,id,now,args){
 const fish=tank.fish.find(f=>f.key===id);
 const free=f=>f&&tank.dive?.key!==f.key;
 const room=tank.fish.length<fishLimit(tank);
 function add(type,rare=false,mark=0){
  tank.fish.push(fishData(type,tank.next++,{rare,mark,life:tank.tide?now:undefined},now));
  if(!tank.seen.includes(type))tank.seen.push(type);
  tank.seen.sort((a,b)=>a-b)
 }
 if(action==='pack'||action==='mix'||action==='fishTask')return getFood(tank,action,id,now,args.farm);
 const tired=f=>!!tank.tide&&hungerStage(f,now)===2;
 if(action==='region'){
  if(!Number.isInteger(id)||!biomes[id]||id&&!tank.visits[id-1]||tank.region===id)return false;
  tank.region=id
 }else if(action==='survey'){
  const mission=surveys[id],farm=args.farm;
  if(!Number.isInteger(id)||!mission||!farm||tank.mapped[id]||tank.visits[id]<mission.goal)return false;
  tank.mapped[id]=true;tank.pearls+=mission.pearls;
  farm.drops=(farm.drops||0)+mission.drops;farm.seeds=(farm.seeds||0)+mission.seeds
 }else if(action==='adopt'||action==='buy'){
  if(!valid(id)||tank.fish.length+Number(!!tank.egg)>=fishLimit(tank)||tank.rank<neededRank(id)||tank.shells<needShells(id))return false;
  if(action==='adopt'&&tank.fish.some(f=>f.id===id))return false;
  const cost=species[id][1]||5;
  if(cost>tank.pearls)return false;
  tank.pearls-=cost;tank.shells-=needShells(id);add(id)
 }else if(action==='sell'){
  const kept=fish||tank.reserve.find(f=>f.key===id);
  if(!canSell(tank,kept))return false;
  const list=fish?tank.fish:tank.reserve;
  tank.pearls=Math.min(999999,tank.pearls+sellPrice(kept));list.splice(list.indexOf(kept),1)
 }else if(action==='shelter'&&free(fish)&&tank.reserve.length<20&&tank.fish.length>(tank.dive?2:1)){
  if(tank.tide)fish.rest=now;
  tank.reserve.push(tank.fish.splice(tank.fish.indexOf(fish),1)[0])
 }else if(action==='release'&&tank.fish.length+Number(!!tank.egg)<fishLimit(tank)){
  const at=tank.reserve.findIndex(a=>a.key===id);
  if(at<0)return false;
  resumeFish(tank.reserve[at],now);
  tank.fish.push(tank.reserve.splice(at,1)[0])
 }else if(action==='school'){
  const list=schoolMeal(tank,now,args.farm?Math.floor(args.farm.food/Math.max(1,dishes[1].garden)):undefined,!!args.filtered);
  if(!list.length||id!==list.length)return false;
  for(const f of list)changeTank(tank,'feed',f.key,now,args)
 }else if(action==='wipe'&&tank.dirt&&id===tank.dirt){
  const patches=glassPatches(tank);
  const target=args.patch===undefined?patches.at(-1):args.patch;
  if(!patches.includes(target))return false;
  tank.dirt=Math.max(0,tank.dirt-tank.rank-1);
  tank.patches=patches.filter(i=>i!==target);
  if(!tank.patches.length)delete tank.patches;
  tank.wiped=true;
  if(!tank.dirt)countTask(tank,1,now)
 }else if(action==='clean'&&tank.dirt){
  // Offline actions recorded before direct wiping cleared all spots at once.
  tank.dirt=0;delete tank.patches;countTask(tank,1,now)
 }else if(action==='feed'&&free(fish)&&tank.dirt<filtration(tank)){
  // Older journals paid for a dish with garden food on the spot, and named no
  // dish when it was the plain greens.
  const farm=args.farm,direct=!!farm&&args.grade===undefined;
  const grade=direct?args.dish??1:args.grade||0,dish=dishes[grade],bonus=mealBonus(tank,fish,now);
  if(!dish||!Number.isInteger(grade)||direct&&!(grade&&dish.garden)||wait(fish,now,grade))return false;
  if(direct?farm.food<dish.garden:!spendMeal(tank,grade,now))return false;
  countTask(tank,0,now);
  const syrup=farm?.nectar>0&&(direct?args.syrup!==false:args.syrup===true);
  if(direct)farm.food-=dish.garden;
  if(syrup)farm.nectar--;
  // Old journals charged one unit per meal. New filters catch two out of
  // three portions after the single starter fish demonstrates the first spot.
  if(!args.filtered||(!tank.wiped&&!tank.dirt&&!fish.meals&&tank.fish.length===1))tank.dirt++;
  else if(tank.silt===2){delete tank.silt;tank.dirt++}
  else tank.silt=(tank.silt||0)+1;
  // Only a fry can eat this early. A light meal never cuts short a richer one.
  const rest=fish.fed?Math.ceil((fish.fed+fullTime(fish)-now)/60000):0;
  fish.fed=now;fish.full=Math.max(60*dish.hours,rest);
  fish.meals=Math.min(90,fish.meals+dish.growth);
  fish.bond=Math.min(100,fish.bond+dish.bond+Number(tank.region===neededRank(fish.id)+1));
  tank.pearls+=Math.round((2+bonus+level(fish)+fishBonus(fish)+(fish.rare?1:0))*dish.tip/100)+(syrup?3:0);
  companionMeal(fish,tank,args.path)
 }else if(action==='evolve'){
  const plan=fishUpgrade(tank,fish);
  if(!plan?.available||args.form!==plan.form)return false;
  tank.pearls-=plan.cost;tank.shells-=plan.shells;fish.form=plan.form
 }else if(action==='upgrade'&&tank.pearls>=nextTank(tank)){
  const {free,at}=foodStock(tank,now);
  tank.rations.free=free+bag.step;tank.rations.at=at;
  tank.pearls-=nextTank(tank);tank.rank++;
  if(tank.patches)tank.patches=glassPatches(tank)
 }else if(action==='breed'&&room&&!tank.egg&&free(fish)){
  const mate=tank.fish.find(f=>f.key===args.mate),plan=breedPlan(fish,mate);
  if(!plan||!free(mate)||tired(fish)||tired(mate)||tank.pearls<plan.cost||tank.rank<neededRank(plan.id))return false;
  tank.pearls-=plan.cost;
  // A new pattern occasionally emerges. Otherwise a parent passes on its markings.
  const random=args.random||Math.random;
  const mark=random()<breeding.mark/100?1+Math.floor(random()*3):(random()<.5?fish:mate).mark;
  tank.egg={id:plan.id,mark,ready:now+plan.seconds*1000,rare:random()*100<plan.chance}
 }else if(action==='hatch'&&tank.egg&&room&&tank.egg.ready<=now){
  add(tank.egg.id,tank.egg.rare,tank.egg.mark);tank.egg=null
 }else if(action==='dive'&&tank.fish.length>1&&fish&&!tired(fish)&&!tank.dive&&Number.isInteger(args.area)&&dives[args.area]&&level(fish)>=dives[args.area][1]){
  if(tank.tide)fish.rest=now;
  tank.dive={area:args.area,key:id,ready:now+diveDuration(fish,args.area)*1000}
 }else if(action==='return'&&tank.dive&&tank.dive.ready<=now){
  tank.visits[tank.dive.area]++;
  const diver=tank.fish.find(f=>f.key===tank.dive.key);
  resumeFish(diver,now);
  tank.pearls+=diveReward(diver,tank.dive.area);tank.shells+=diveShells(diver,tank.dive.area);
  // Deeper water brings home a better grade.
  addFood(tank,tank.dive.area,bag.dive[tank.dive.area]);tank.dive=null;
  countTask(tank,2,now)
 }else return decorate(tank,action,id,args);
 return true
}

// Meal levels track care. A separate permanent rank is bought per individual.
export const forms=['Nguyên bản','Vây lụa','Vảy ngọc','Vương miện','Thức tỉnh'];
export const formName=(id,form)=>form===4?fishPower(id).name:forms[form];
export const rarity=['Phổ biến','Hiếm','Sử thi','Thần thoại','Ngũ sắc'];
export const fishBonus=f=>(evolve.meal[f.form-1]||0)+(activePower(f)?.meal||0);
export const diveReward=(f,i)=>dives[i][3]+(diving.form[f.form-1]||0)*(i+1)+(activePower(f)?.treasure||0);
export const diveShells=(f,i)=>1+i+(activePower(f)?.shells||0);
export const diveDuration=(f,i)=>Math.round(dives[i][2]*(1-diving.faster/100*Math.min(3,f.form||0)-(activePower(f)?.speed||0)/100));
export function fishUpgrade(tank,f){
 if(!f||f.form>=4)return null;
 const form=(f.form||0)+1;
 const [need,bond,cost,shells]=['need','bond','cost','shells'].map(key=>evolve[key][form-1]+
  (form<4?0:key==='cost'?f.id*evolve.species:key==='shells'?neededRank(f.id)*evolve.rank:0));
 const available=level(f)>=need&&f.bond>=bond&&tank.pearls>=cost&&tank.shells>=shells&&tank.dive?.key!==f.key;
 return {form,need,bond,cost,shells,available}
}
// A chip, the details and an action must all identify the same individual.
export function schoolMatches(tank,filter,now=serverNow()){
 if(!filter)return tank.fish;
 return tank.fish.filter(f=>filter===1?f.key!==tank.dive?.key&&!wait(f,now):
  filter===2?f.rare||neededRank(f.id)>0:filter===3&&fishUpgrade(tank,f)?.available)
}
export const hybrids=[
 [0,1,3],[1,2,8],[3,8,5],[4,5,7],[5,7,10],[7,10,12],[9,11,13],[12,13,14],
 [7,12,15],[6,11,16],[9,15,17],[13,16,18],[14,18,19],
 [2,5,20],[3,20,21],[20,21,22],[9,20,23],[12,21,24],[20,24,25],
 [0,2,26],[1,26,27],[7,9,28],[4,26,29],
 [19,29,30],[14,16,31],[1,14,32],[25,26,33],[13,19,34]
];
export const fieldNotes=[
 'Ba đai trắng nổi trên nền cam, thích luồn qua san hô.',
 'Đuôi vàng khuyết, một dải sẫm vắt ngang thân.',
 'Vây lưng cao và hai tia vây bụng dài như sợi chỉ.',
 'Đốm son trên thân trắng, mỗi vệt tựa một cánh đào.',
 'Cặp dải đuôi lượn như hai tà lụa tím.',
 'Lưng màu ngọc lục, bụng sáng và thân thon.',
 'Thân dẹt gần tròn, các tia vây xòe quanh lưng.',
 'Vệt sáng xanh dọc thân đổi sắc theo góc bơi.',
 'Thân tròn vàng chanh, vây nhỏ và đốm mật ong.',
 'Đôi cánh rộng màu chàm, đuôi dài và những đốm sao.',
 'Dải sáng chạy dọc sống lưng giữa làn nước tối.',
 'Thân đỏ son, vây xếp lớp và hai sợi râu vàng.',
 'Vầng trăng bạc trên lưng xanh, đuôi ngang như cánh chim.',
 'Vảy óng năm màu, gạc vàng, râu dài và sáu dải đuôi lụa.',
 'Năm lông đuôi phượng mắt ngọc, đôi vây xòe như cánh và ba mào sáng.',
 'Sừng băng xoắn trên trán, vây trong như sương.',
 'Vây lưng tỏa thành bờm đỏ. Vằn vàng như những đốm lửa.',
 'Mõm kiếm dài, lưng lam bạc và đuôi hình trăng non.',
 'Thân xanh lục tròn, vây xếp tầng viền vàng.',
 'Gạc pha lê tím, vành sao năm hành tinh xoay quanh thân.',
 'Mõm dài, lưng xanh biếc và chiếc đuôi vẫy lên xuống.',
 'Làn da trắng ngà ánh lam, chóp vây như phủ tuyết.',
 'Chú cá heo màu hoa đào mang một dải sáng hồng bên sườn.',
 'Lưng xám, bụng trắng, vây tam giác cao và ba khe mang.',
 'Lưng chàm điểm những vì sao nhỏ, bụng có nếp gấp.',
 'Thân dài màu xanh thẳm, đuôi rộng và lưng lốm đốm bạc.',
 'Năm dải hồng, vàng, lục, lam, tím, vương miện nhỏ và đuôi quạt năm cánh.',
 'Tròn như giọt mật, mình vàng với những đường vằn nâu.',
 'Đôi cánh tím lướt sóng, viền sáng như trời phương Bắc.',
 'Đuôi lụa đỏ xòe rộng, thân lam điểm đốm vàng.',
 'Vây lụa xòe nửa vầng trăng, chín nan năm màu, đầu đội vương miện.',
 'Đuôi công mở chín mắt ngọc, mào vàng nạm đá quý.',
 'Hai đôi cánh bướm rung trong nước, râu cong đính ngọc.',
 'Chú cá voi phun vòi nước bảy sắc, vòng ngọc quàng quanh lưng.',
 'Cá chép đỏ vượt vũ môn hóa rồng, gạc vàng, ngậm viên ngọc ước.'
];

// These milestones only control the order in which tools are introduced.
// Prices, timers, stock and breeding eligibility are still checked by care().
export function reefMilestones(t,previous=0){
 const all=[...t.fish,...t.reserve];
 const meals=all.reduce((n,f)=>n+f.meals,0);
 const group=t.next>1||!!t.dive||!!t.egg;
 const market=group||meals>=2||t.pearls>=5||t.rank>0;
 const decor=t.decor.length>0||t.rank>0||t.pearls>=12||meals>=4;
 const pairing=t.egg||all.filter(f=>level(f)>=2).length>=2;
 const old=Number.isInteger(previous)?previous&31:0;
 return old|(meals||t.dirt||market||decor?1:0)|(market?2:0)|(group?4:0)|(decor?8:0)|(pairing?16:0)
}
