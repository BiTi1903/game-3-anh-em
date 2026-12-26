import {ingredient,vessels} from './pantry.js?v=07266b106086';
import {pack,unpack} from './cafe-net.js?v=07266b106086';
import {kitchenPay} from './battle-rewards.js?v=07266b106086';

const clamp=(v,min,max)=>Number.isFinite(v)?Math.min(max,Math.max(min,v)):min;
export const dishName=k=>({cup:'Trà sữa',tea:'Trà sữa',cake:'Bánh kem',pizza:'Pizza'})[k];
// Keep the kitchen mesh data, but never send seat, room or inventory fields.
// Apply the same limits to a remote guest's prop before building its geometry.
function prop(d){
 if(!d||!Object.hasOwn(vessels,d.kind)||!Array.isArray(d.parts))return null;
 const kind=d.kind,cup=kind==='cup';
 const parts=d.parts.slice(0,48).filter(p=>typeof p?.id==='string'&&Object.hasOwn(ingredient,p.id))
  .map(p=>({id:p.id,amount:clamp(p.amount,1,900),x:clamp(p.x??0,-.42,.42),z:clamp(p.z??0,-.42,.42)}));
 return {kind,parts,size:cup?clamp(d.size,350,900):clamp(d.size,18,42),style:Math.trunc(clamp(d.style,0,2)),
  color:clamp(d.color,0,0xffffff),baked:clamp(d.baked,0,2),mixed:!!d.mixed,cut:!!d.cut,lid:!!d.lid}
}
export function packProp(d){
 return Array.isArray(d.parts)?JSON.stringify(prop(d)):pack(d)
}
export function unpackProp(raw){
 if(!raw||typeof raw!=='string'||raw.length>25000)return null;
 try{return prop(JSON.parse(raw))||unpack(raw)}catch{return null}
}
export function photoBook(user){
 const props=[];
 for(const [i,item] of (user.notebook||[]).entries()){
  const d=prop(item);
  if(d)props.push({name:dishName(d.kind)+' · '+(i===0?'Vừa làm':i+1),d})
 }
 return props.concat(Array.isArray(user.book)?user.book:[])
}
export function applyDish(user,result,serveStreak=0){
  const dish=result.finished;
  user.sales??={pizza:0,tea:0};
  const {coins=0,stars=0}=result,k=dish.kind==='cup'?'tea':dish.kind;
  user.latestDish=prop(dish);
  user.notebook=[dish,...(user.notebook||[])].slice(0,16);
  let bonus=0;
  if(coins>0&&stars>=4){serveStreak++;if(serveStreak>=2)bonus=Math.min(kitchenPay.streakMax,(serveStreak-1)*kitchenPay.streak)}
  else if(stars>0)serveStreak=0;
  const totalCoins=coins+bonus;
  if(totalCoins){user.coins+=totalCoins;user.xp+=stars*kitchenPay.xp+(bonus?kitchenPay.streakXp:0);user.sales[k]=(user.sales[k]||0)+1;}
  const tasks={cook:1,[k]:1,serve:stars?1:0,happy:coins>0&&stars>=3?1:0};
  return {tasks,totalCoins,bonus,serveStreak,stars}
}
