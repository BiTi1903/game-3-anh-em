// Independent farm inventory. No conversion to ranked XP, gems or coins.
export const crops=[
 {name:'Cà rốt',seconds:15,food:1,need:0},
 {name:'Dâu tây',seconds:60,food:3,need:0},
 {name:'Bí vàng',seconds:180,food:7,need:0},
 {name:'Bắp',seconds:90,food:5,need:6},
 {name:'Nho tím',seconds:240,food:10,need:12},
 {name:'Thanh long',seconds:420,food:18,need:18}
];
export const recipes=[
 {name:'Bánh cà rốt',uses:[[0,2]],seconds:15,food:5},
 {name:'Mứt dâu',uses:[[1,2]],seconds:25,food:12},
 {name:'Súp bí',uses:[[2,1],[3,1]],seconds:40,food:23},
 {name:'Kem cực quang',uses:[[4,1],[5,1]],seconds:60,food:50}
];
export const levels=[0,2,5,9,14,20,28,38,50,65];
export const harvestGoals={1:1,2:3,12:12,13:24};
export const floors=[0,6,18];
export const petLevel=(user,id)=>1+levels.findLastIndex(n=>(user.farm?.fed?.[id]||0)>=n);
export const capacity=f=>24+f.barn*12;
export const stored=f=>f.stock.reduce((a,b)=>a+b,0);
export const costOfBarn=f=>6+f.barn*4;
export const eggs=[
 {parents:[1,2],pet:6,seconds:60,stars:2},
 {parents:[1,6],pet:12,seconds:120,stars:4},
 {parents:[2,6],pet:13,seconds:150,stars:5},
 {parents:[12,13],pet:14,seconds:300,stars:8},
 {parents:[6,14],pet:15,seconds:420,stars:10}
];
const requests=[
 ['Bếp Mây',[[0,2]],3],['Quán Gió',[[1,1],[0,1]],5],['Tiệm Bánh',[[2,1]],6],
 ['Hội chợ',[[3,2],[1,1]],8],['Trà Chiều',[[4,1],[0,2]],10],['Lễ hội',[[5,1],[4,1]],14]
];
export function orders(f){
 const available=requests.filter(([,uses])=>uses.every(([i])=>crops[i].need<=f.harvests));
 return [0,1,2].map(i=>available[(i+f.delivered)%available.length])
}
const count=n=>Number.isSafeInteger(n)&&n>0?Math.min(999999,n):0;
const validId=id=>Number.isInteger(id)&&id>0&&id<=15;
export function gardenState(raw){
 const harvests=count(raw?.harvests);
 const plots=Array.from({length:floors.filter(n=>n<=harvests).length*3},(_,i)=>{
  const p=raw?.plots?.[i];
  return p&&Number.isInteger(p.crop)&&crops[p.crop]&&Number.isSafeInteger(p.ready)?
   {crop:p.crop,ready:p.ready,watered:!!p.watered}:null
 });
 const fed={};
 for(let id=1;id<=15;id++)if(raw?.fed?.[id])fed[id]=Math.min(count(raw.fed[id]),levels.at(-1));
 const job=(v,list)=>v&&Number.isInteger(v.index)&&list[v.index]&&Number.isSafeInteger(v.ready);
 const queue=Array.isArray(raw?.queue)?raw.queue.filter(v=>job(v,recipes)).slice(0,3):[];
 const nest=job(raw?.nest,eggs)?raw.nest:null;
 const hatched=eggs.map(e=>e.pet).filter(id=>Array.isArray(raw?.hatched)&&raw.hatched.includes(id));
 const trip=raw?.trip&&validId(raw.trip.id)&&Number.isSafeInteger(raw.trip.ready)?raw.trip:null;
 return {plots,fed,replant:raw?.replant!==false,food:count(raw?.food),harvests,stock:crops.map((_,i)=>count(raw?.stock?.[i])),
  barn:Math.min(6,count(raw?.barn)),stars:count(raw?.stars),delivered:count(raw?.delivered),queue,nest,hatched,trip,
  helper:validId(raw?.helper)?raw.helper:0}
}
export function enough(f,uses){return uses.every(([i,n])=>f.stock[i]>=n)}
export function tend(user,id,action,index,crop=0,now=Date.now(),owns=()=>false){
 const farm=gardenState(user.farm),level=petLevel(user,id);
 const plant=i=>({crop:i,ready:now+1000*crops[i].seconds,watered:false});
 function spend(uses){
  if(!enough(farm,uses))return false;
  for(const [i,n] of uses)farm.stock[i]-=n;
  return true
 }
 const plot=farm.plots[index];
 if(!Number.isInteger(index)&&index!==undefined)return false;
 if(action==='helper'){
  if(!validId(id)||!owns(id))return false;
  farm.helper=id
 }else if(action==='replant'){
  if(level<10||!owns(id))return false;
  farm.replant=!farm.replant
 }else if(action==='feed'){
  if(!validId(id)||!farm.food||level>=levels.length)return false;
  const amount=Math.min(farm.food,levels[level]-(farm.fed[id]||0));
  farm.food-=amount;farm.fed[id]=(farm.fed[id]||0)+amount
 }else if(action==='water'){
  if(!id||level<3||!farm.plots.some(p=>p&&!p.watered&&p.ready>now))return false;
  for(const p of farm.plots)if(p&&!p.watered&&p.ready>now){
   p.ready=now+Math.ceil((p.ready-now)/2);p.watered=true
  }
 }else if(action==='collect'){
  if(!id||level<5||stored(farm)>=capacity(farm)||!farm.plots.some(p=>p&&p.ready<=now))return false;
  for(let i=0;i<farm.plots.length;i++)harvest(i)
 }else if(action==='plot'&&index>=0&&index<farm.plots.length&&Number.isInteger(crop)&&crops[crop]?.need<=farm.harvests){
  if(!plot)farm.plots[index]=plant(crop);
  else if(!harvest(index))return false
 }else if(action==='mill'){
  if(!crops[index]||!spend([[index,1]]))return false;
  farm.food+=crops[index].food
 }else if(action==='cook'){
  const recipe=recipes[index];
  if(!recipe||farm.queue.length>=3||!spend(recipe.uses))return false;
  farm.queue.push({index,ready:Math.max(now,farm.queue.at(-1)?.ready||0)+recipe.seconds*1000})
 }else if(action==='take'){
  if(!farm.queue.length||farm.queue[0].ready>now)return false;
  while(farm.queue[0]?.ready<=now)farm.food+=recipes[farm.queue.shift().index].food
 }else if(action==='deliver'){
  const order=orders(farm)[index];
  if(!order||!spend(order[1]))return false;
  farm.stars+=order[2];farm.delivered++
 }else if(action==='upgrade'){
  if(farm.stars<costOfBarn(farm)||farm.barn>=6)return false;
  farm.stars-=costOfBarn(farm);farm.barn++
 }else if(action==='breed'){
  const egg=eggs[index];
  if(!egg||farm.nest||owns(egg.pet)||farm.stars<egg.stars||!egg.parents.every(p=>owns(p)&&petLevel(user,p)>=2))return false;
  farm.stars-=egg.stars;farm.nest={index,ready:now+egg.seconds*1000}
 }else if(action==='hatch'){
  if(!farm.nest||farm.nest.ready>now)return false;
  const pet=eggs[farm.nest.index].pet;
  farm.hatched.push(pet);farm.helper=pet;farm.nest=null
 }else if(action==='travel'){
  if(!validId(id)||level<2||farm.trip||!owns(id))return false;
  farm.trip={id,ready:now+120000}
 }else if(action==='return'){
  if(!farm.trip||farm.trip.ready>now)return false;
  farm.stars+=1+Math.floor(petLevel(user,farm.trip.id)/2);farm.trip=null
 }else return false;
 function harvest(i){
  const p=farm.plots[i];
  if(!p||p.ready>now||stored(farm)>=capacity(farm))return false;
  farm.stock[p.crop]++;if(level>=7)farm.food++;
  farm.harvests++;
  farm.plots[i]=level>=10&&farm.replant?plant(p.crop):null;
  return true
 }
 user.farm=gardenState(farm);
 return true
}
