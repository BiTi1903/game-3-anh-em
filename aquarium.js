import {loadFood,spendMeal,foodStock,countTask,getFood} from './fish-food.js?v=fb7d7d9dc15b';
import {activePower,fishPower} from './fish-powers.js?v=fb7d7d9dc15b';
import {companionMeal} from './companion.js?v=fb7d7d9dc15b';
import {decorate,decorPoint,ornaments,polishCost,salvage} from './reef-decor.js?v=fb7d7d9dc15b';
// Species IDs 0–7 are the original collection. A separate permanent key
// identifies individuals so selling a fish never changes another fish's meals.
export const species=[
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
 ['Thiên long tinh tú',1900,'#49358a','#ffce83','#ec799f']
];
export const furniture=ornaments;
export const dives=[['Rừng tảo',1,60,8],['Rạn tím',3,300,30],['Vực ánh trăng',5,1200,80],['Đền sao',6,1800,135]];
export const fishLimit=t=>8+t.rank*4;
export const filtration=t=>5*(1+t.rank);
export const pollution=t=>5*t.dirt/filtration(t);
const mealLimit=(t,stock)=>Math.max(0,Math.min(5,stock,filtration(t)-t.dirt));
export function mealCount(t,now=Date.now(),stock=foodStock(t,now).total){
 const limit=mealLimit(t,stock);
 let count=0;
 for(const f of t.fish){
  if(count>=limit)break;
  if(f.key!==t.dive?.key&&!wait(f,now))count++
 }
 return count
}
export function schoolMeal(t,now=Date.now(),stock=foodStock(t,now).total){
 return t.fish.filter(f=>f.key!==t.dive?.key&&!wait(f,now)).sort((a,b)=>a.fed-b.fed||a.key-b.key)
  .slice(0,mealLimit(t,stock))
}
export const nextTank=t=>[38,110,265][t.rank];
const count=(n,max=999999)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
export const decorCost=polishCost;
export const decorRefund=salvage;
const valid=id=>Number.isInteger(id)&&!!species[id];
export const temperaments=['Hiếu động','Điềm tĩnh','Hòa đồng'];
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
const fishData=(id,key,old,now)=>({id,key,mark:count(old?.mark,3),form:count(old?.form,4),meals:count(old?.meals,90),fed:count(old?.fed,now),bond:count(old?.bond,100),rare:!!old?.rare});
export function aquarium(raw={},now=Date.now()){
 raw=raw||{};
 const fish=[],rank=count(raw.rank,3),list=Array.isArray(raw.fish)?raw.fish:[];
 const keys=new Set();
 function read(list,limit,out){
  for(const f of list.slice(0,limit)){
   if(!valid(f?.id)||!Number.isSafeInteger(f.key)||f.key<0||f.key>1e12||keys.has(f.key))continue;
   keys.add(f.key);out.push(fishData(f.id,f.key,f,now))
  }
 }
 if(raw.version===2){
  read(list,fishLimit({rank}),fish);
 }else{
  for(let id=0;id<species.length;id++){
   const old=list.find(f=>f?.id===id);
   if(!id||old)fish.push(fishData(id,id,old,now))
  }
 }
 if(!fish.length)fish.push(fishData(0,0,null,now));
 const reserve=[];
 for(const f of fish)keys.add(f.key);
 read(Array.isArray(raw.reserve)?raw.reserve:[],20,reserve);
 const seen=species.map((_,i)=>i).filter(i=>fish.some(f=>i===f.id)||reserve.some(f=>i===f.id)||Array.isArray(raw.seen)&&raw.seen.includes(i));
 const dive=raw.dive,egg=raw.egg;
 const visits=dives.map((_,i)=>count(raw.visits?.[i]));
 const mapped=surveys.map(({goal},i)=>visits[i]>=goal&&raw.mapped?.[i]===true);
 const region=Number.isInteger(raw.region)&&visits[raw.region-1]>0?raw.region:0;
 const timed=v=>Number.isSafeInteger(v?.ready)&&v.ready>=0;
 const decor=Array.isArray(raw.decor)?raw.decor.slice(0,12).filter(d=>Number.isInteger(d?.type)&&furniture[d.type]).map(d=>({type:d.type,rank:count(d.rank,3)||1,x:decorPoint(d.x),z:decorPoint(d.z)})):[];
 return {version:2,fish,reserve,seen,rank,rations:loadFood(raw.rations,rank),decor,visits,region,mapped,next:Math.max(count(raw.next,1e12),...[...keys].map(k=>k+1)),
  pearls:count(raw.pearls),dirt:count(raw.dirt,filtration({rank})),theme:count(raw.theme,2),shells:count(raw.shells),
  dive:timed(dive)&&Number.isInteger(dive.area)&&dives[dive.area]&&fish.some(f=>f.key===dive.key)?{area:dive.area,key:dive.key,ready:dive.ready}:null,
  egg:timed(egg)&&valid(egg.id)?{id:egg.id,ready:egg.ready,rare:!!egg.rare,mark:count(egg.mark,3)}:null}
}
export const level=f=>Math.min(6,1+Math.floor(f.meals/3));
// A second meal is available at 30% hunger. A patient, clean feeding
// earns a care bonus while a hungry animal never loses levels offline.
export const mealGap=36000;
export const wait=(f,now=Date.now())=>!f.fed?0:Math.max(0,Math.ceil((f.fed+mealGap-now)/1000));
export function condition(t,f,now=Date.now()){
 const hunger=f.fed?Math.min(100,Math.max(0,Math.floor((now-f.fed)/1200))):85;
 return {hunger,health:100-Math.ceil(pollution(t)*11)-Math.floor(hunger/5),joy:Math.min(100,85+Math.floor(f.bond/3)-Math.floor(hunger/2)-Math.ceil(pollution(t)*6))}
}
export function mealBonus(tank,f,now=Date.now()){
 const c=condition(tank,f,now);
 if(!f.fed||c.hunger<45||c.health<70||c.joy<50)return 0;
 return 2+(nature(f)===2&&tank.fish.some(a=>a!==f&&a.id===f.id&&tank.dive?.key!==a.key)?1:0)
}
export const sellPrice=f=>Math.floor(species[f.id][1]*.28)+level(f)+(f.rare?10:0)+[0,5,21,61,136][f.form||0];
export const neededRank=id=>id>=12?3:id>=9||id===7?2:id>=4?1:0;
export const needShells=id=>id>=15?5+id-15:id>=12?3:id>=9?1:0;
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
 return {id,cost:Math.max(10,Math.ceil(species[id][1]*.52)),seconds:40+id*18,chance:Math.min(55,5+Math.floor((a.bond+b.bond)/5)+(a.rare?5:0)+(b.rare?5:0))}
}
export function care(tank,action,id,now=Date.now(),args={}){
 const fish=tank.fish.find(f=>f.key===id);
 const free=f=>f&&tank.dive?.key!==f.key;
 const room=tank.fish.length<fishLimit(tank);
 function add(type,rare=false,mark=0){
  tank.fish.push(fishData(type,tank.next++,{rare,mark},now));
  if(!tank.seen.includes(type))tank.seen.push(type);
  tank.seen.sort((a,b)=>a-b)
 }
 if(action==='pack'||action==='fishTask')return getFood(tank,action,id,now);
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
 }else if(action==='sell'&&free(fish)&&tank.fish.length>(tank.dive?2:1)){
  tank.pearls+=sellPrice(fish);tank.fish.splice(tank.fish.indexOf(fish),1)
 }else if(action==='shelter'&&free(fish)&&tank.reserve.length<20&&tank.fish.length>(tank.dive?2:1)){
  tank.reserve.push(tank.fish.splice(tank.fish.indexOf(fish),1)[0])
 }else if(action==='release'&&tank.fish.length+Number(!!tank.egg)<fishLimit(tank)){
  const at=tank.reserve.findIndex(a=>a.key===id);
  if(at<0)return false;
  tank.fish.push(tank.reserve.splice(at,1)[0])
 }else if(action==='school'){
  const list=schoolMeal(tank,now,args.farm?.food);
  if(!list.length||id!==list.length)return false;
  for(const f of list)care(tank,'feed',f.key,now,args)
 }else if(action==='clean'&&tank.dirt){
  tank.dirt=0;countTask(tank,1,now)
 }else if(action==='feed'&&free(fish)&&tank.dirt<filtration(tank)&&!wait(fish,now)){
  const farm=args.farm,bonus=mealBonus(tank,fish,now);
  if(farm?!(farm.food>=1):!spendMeal(tank,now))return false;
  countTask(tank,0,now);
  const syrup=args.syrup!==false&&farm&&farm.nectar>0;
  if(farm)farm.food--;
  if(syrup)farm.nectar--;
  fish.fed=now;fish.meals=Math.min(90,fish.meals+(farm?2:1));tank.dirt++;
  fish.bond=Math.min(100,fish.bond+(farm?5:2)+Number(tank.region===neededRank(fish.id)+1));
  tank.pearls+=2+bonus+level(fish)+(farm?2:0)+fishBonus(fish)+(fish.rare?1:0)+(syrup?3:0);
  companionMeal(fish,tank,args.path)
 }else if(action==='evolve'){
  const plan=fishUpgrade(tank,fish);
  if(!plan?.available||args.form!==plan.form)return false;
  tank.pearls-=plan.cost;tank.shells-=plan.shells;fish.form=plan.form
 }else if(action==='upgrade'&&tank.pearls>=nextTank(tank)){
  const {free,at}=foodStock(tank,now);
  tank.rations.free=free+5;tank.rations.at=at;
  tank.pearls-=nextTank(tank);tank.rank++
 }else if(action==='breed'&&room&&!tank.egg&&free(fish)){
  const mate=tank.fish.find(f=>f.key===args.mate),plan=breedPlan(fish,mate);
  if(!plan||!free(mate)||tank.pearls<plan.cost||tank.rank<neededRank(plan.id))return false;
  tank.pearls-=plan.cost;
  // A new pattern occasionally emerges. Otherwise a parent passes on its markings.
  const random=args.random||Math.random;
  const mark=random()<.25?1+Math.floor(random()*3):(random()<.5?fish:mate).mark;
  tank.egg={id:plan.id,mark,ready:now+plan.seconds*1000,rare:random()*100<plan.chance}
 }else if(action==='hatch'&&tank.egg&&room&&tank.egg.ready<=now){
  add(tank.egg.id,tank.egg.rare,tank.egg.mark);tank.egg=null
 }else if(action==='dive'&&tank.fish.length>1&&fish&&!tank.dive&&Number.isInteger(args.area)&&dives[args.area]&&level(fish)>=dives[args.area][1]){
  tank.dive={area:args.area,key:id,ready:now+diveDuration(fish,args.area)*1000}
 }else if(action==='return'&&tank.dive&&tank.dive.ready<=now){
  tank.visits[tank.dive.area]++;
  const diver=tank.fish.find(f=>f.key===tank.dive.key);
  tank.pearls+=diveReward(diver,tank.dive.area);tank.shells+=diveShells(diver,tank.dive.area);tank.dive=null;
  countTask(tank,2,now)
 }else return decorate(tank,action,id,args);
 return true
}

// Meal levels track care. A separate permanent rank is bought per individual.
export const forms=['Nguyên bản','Vây lụa','Vảy ngọc','Vương miện','Thức tỉnh'];
export const formName=(id,form)=>form===4?fishPower(id).name:forms[form];
export const rarity=['Phổ biến','Hiếm','Sử thi','Thần thoại'];
export const fishBonus=f=>[0,1,2,4,5][f.form||0]+(activePower(f)?.meal||0);
export const diveReward=(f,i)=>dives[i][3]+[0,1,2,4,5][f.form||0]*(i+1)*2+(activePower(f)?.treasure||0);
export const diveShells=(f,i)=>1+i+(activePower(f)?.shells||0);
export const diveDuration=(f,i)=>Math.round(dives[i][2]*(1-.1*Math.min(3,f.form||0)-(activePower(f)?.speed||0)/100));
export function fishUpgrade(tank,f){
 if(!f||f.form>=4)return null;
 const form=(f.form||0)+1;
 const [need,bond,cost,shells]=[[2,6,12,0],[4,18,42,1],[6,36,100,3],[6,65,240+f.id*10,5+neededRank(f.id)]][form-1];
 const available=level(f)>=need&&f.bond>=bond&&tank.pearls>=cost&&tank.shells>=shells&&tank.dive?.key!==f.key;
 return {form,need,bond,cost,shells,available}
}
// A chip, the details and an action must all identify the same individual.
export function schoolMatches(tank,filter,now=Date.now()){
 if(!filter)return tank.fish;
 return tank.fish.filter(f=>filter===1?f.key!==tank.dive?.key&&!wait(f,now):
  filter===2?f.rare||neededRank(f.id)>0:filter===3&&fishUpgrade(tank,f)?.available)
}
export const hybrids=[
 [0,1,3],[1,2,8],[3,8,5],[4,5,7],[5,7,10],[7,10,12],[9,11,13],[12,13,14],
 [7,12,15],[6,11,16],[9,15,17],[13,16,18],[14,18,19]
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
 'Thân dài óng sắc cầu vồng, hai râu cong màu hổ phách.',
 'Đuôi phượng nhiều tầng, ánh tím và xanh ngọc đan xen.',
 'Sừng băng xoắn trên trán, vây trong như sương.',
 'Vây lưng tỏa thành bờm đỏ. Vằn vàng như những đốm lửa.',
 'Mõm kiếm dài, lưng lam bạc và đuôi hình trăng non.',
 'Thân xanh lục tròn, vây xếp tầng viền vàng.',
 'Râu vàng, vảy tím điểm sao và dải đuôi nhiều lớp.'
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
