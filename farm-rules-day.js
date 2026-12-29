// What the day brings: weather, orders, the visitor and the task list.
import {crops,gates} from './farm-catalog.js?v=f7cd5cb4cf79';
import {serverNow} from './clock.js?v=f7cd5cb4cf79';
import {money} from './format.js?v=f7cd5cb4cf79';
import {seasonAt} from './nest-weather.js?v=f7cd5cb4cf79';
import {trade,requests,levels,story,daily,milestones} from './farm-numbers.js?v=f7cd5cb4cf79';

// A bigger order takes longer to grow, so its gold follows its stars.
export const orderGold=stars=>trade.order+trade.orderStar*stars;
export const orderStars=(base,skill)=>base+(skill?.kind==='order'?skill.value:0);
export function orders(f){
 const available=requests.filter(([,uses])=>uses.every(([i])=>crops[i].need<=f.harvests));
 return [0,1,2].map(i=>available[(i+f.delivered)%available.length])
}
export const farmDay=now=>Math.floor((now+7*3600000)/86400000);
export function tasks(f,now=serverNow(),tank){
 const log=f.log.day===farmDay(now)?f.log:{};
 const best=Math.max(0,...Object.values(f.fed));
 const steps=(...list)=>list.filter(Boolean).length;
 const welcome=steps(f.harvests,f.hatched.length,tank?.fish?.some(a=>a.meals>0)||tank?.reserve?.some(a=>a.meals>0));
 const keeper=steps(f.harvests>=gates.crate,f.hatched.length>=2,tank?.seen?.length>=3);
 const voyager=steps(f.cargoCount,f.jobs,tank?.visits?.some(Boolean));
 const total={...f,welcome,keeper,voyager,varieties:f.research.filter(Boolean).length,reef:tank?.seen?.length,pets:f.hatched.length,best:1+levels.findLastIndex(n=>best>=n)};
 return [...story,...daily,...milestones].map(([name,key,goal,stars,food],i)=>{
  const today=i>=story.length&&i<story.length+daily.length,src=today?log:total;
  return {key,name:name.replace('#',goal).replace('@',money(gates.crate)),goal,stars,food,today,value:Math.min(goal,src[key]||0),claimed:!!src.claimed?.includes(i)}
 })
}
export const shipments=[[1,4],[3,2],[4,7],[5,9],[8,10],[11,12]];
// The crop each season favours, and the short name on the garden's button.
const seasons={xuan:['Xuân',1],ha:['Hạ',3],thu:['Thu',7],dong:['Đông',2]};
export function climate(now){
 // The season is the one over Tổ Ấm, so the two islands never disagree.
 const hour=new Date(now+7*3600000).getUTCHours(),season=seasonAt(now),[word,favorite]=seasons[season];
 const rain=(farmDay(now)+Math.floor(hour/3))%4===0;
 const night=hour>=18||hour<6;
 return {season,night,rain,favorite,name:word+' · '+(rain?'Mưa':night?'Đêm':'Nắng')}
}
export function visitor(f,now){
 const stay=trade.stay*1000,turn=Math.floor(now/stay),i=turn%3;
 const choices=crops.slice(0,12).map((c,j)=>c.need<=f.harvests?j:-1).filter(j=>j>=0);
 return {name:['Bà Mây','Thợ bánh An','Thuyền trưởng Lam'][i],turn,ready:(turn+1)*stay,
  uses:[[choices[turn%choices.length],trade.wants]],gold:trade.visitor[i],done:f.visitor===turn}
}
