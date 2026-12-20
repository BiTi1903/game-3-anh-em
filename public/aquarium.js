// A small independent economy, stored with the profile. Only completed actions
// are saved. Positions, particles and food in flight are local to this visit.
export const species=[
 ['Cá hề',0,'#ff822d','#fffbea','#993527'],
 ['Cá bướm',6,'#ffda47','#152d58','#dd720b'],
 ['Cá thiên thần',12,'#69e5ff','#346ac6','#342683'],
 ['Cá chép đào',20,'#fff3df','#ff536b','#e16055'],
 ['Cá cánh voan',30,'#cb96ff','#ffdeff','#5c36bb'],
 ['Cá ngọc bích',42,'#49f3c2','#1263a5','#056484'],
 ['Cá mặt trời',60,'#ffba47','#fff78d','#ee4758'],
 ['Cá cực quang',85,'#7ff8ff','#fffdec','#9773ff']
];
const count=(n,max=9999)=>Number.isSafeInteger(n)?Math.min(max,Math.max(0,n)):0;
export function aquarium(raw={},now=Date.now()){
 const fish=[];
 for(let id=0;id<species.length;id++){
  const old=Array.isArray(raw?.fish)&&raw.fish.find(f=>f?.id===id);
  if(!id||old)fish.push({id,meals:count(old?.meals,60),fed:count(old?.fed,now)})
 }
 return {fish,pearls:count(raw?.pearls),dirt:count(raw?.dirt,5),theme:count(raw?.theme,2)}
}
export const level=f=>Math.min(6,1+Math.floor(f.meals/3));
export const wait=(f,now=Date.now())=>Math.max(0,Math.ceil((f.fed+12000-now)/1000));
export function care(tank,action,id,now=Date.now()){
 const fish=tank.fish.find(f=>f.id===id);
 if(action==='adopt'){
  const cost=species[id]?.[1];
  if(fish||!cost||cost>tank.pearls)return false;
  tank.pearls-=cost;tank.fish.push({id,meals:0,fed:0});return true
 }
 if(action==='clean'&&tank.dirt){tank.dirt=0;return true}
 if(action==='feed'&&fish&&tank.dirt<5&&!wait(fish,now)){
  fish.fed=now;fish.meals=Math.min(60,fish.meals+1);tank.dirt++;
  tank.pearls=Math.min(9999,tank.pearls+2+level(fish));return true
 }
 return false
}
