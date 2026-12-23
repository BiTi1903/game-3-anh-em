import {plants,levelCount,topLevel,upgradeCost,worlds,perWorld,dice} from './guard-data.js?v=fca3f420f878';
import {rating} from './guard-rules.js?v=fca3f420f878';
import {numbers} from './numbers.js?v=fca3f420f878';
import {guardPay as pay,seedsPerExp} from './guard-pay.js?v=fca3f420f878';
// The saved part of Vườn Hộ Vệ. The page and the server read the same file,
// so a reward and the check on it cannot drift apart.
const whole=(v,max=1e6)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
export function guardState(v={}){
 v=v&&typeof v==='object'?v:{};
 const wins=[];
 // Levels open one after another, so the first empty one ends the list.
 for(const n of Array.isArray(v.wins)?v.wins.slice(0,levelCount):[]){
  if(!(whole(n,3)))break;
  wins.push(whole(n,3))
 }
 return {wins,seeds:whole(v.seeds),ranks:plants.map((_,i)=>Math.max(1,whole(v.ranks?.[i],topLevel))),
  team:(Array.isArray(v.team)?v.team:[]).filter((id,i,a)=>plants[id]&&a.indexOf(id)===i).slice(0,8),
  pet:whole(v.pet,99),day:typeof v.day==='string'?v.day.slice(0,10):''}
}
export const has=(state,id)=>plants[id].after<state.wins.length;
export const totalStars=state=>state.wins.reduce((a,b)=>a+b,0);
export const {goals:slotGoals}=numbers('games.guardSlots',{area:'games',title:'Vườn Hộ Vệ · Ô cây trong đội'},{
 goals:[[25,70],'Tổng sao để mở',{unit:'sao',min:1,rising:true,names:['Ô thứ 7','Ô thứ 8']}]
});
export const slots=state=>6+slotGoals.filter(n=>totalStars(state)>=n).length;
export const spent=ranks=>ranks.reduce((sum,n)=>sum+upgradeCost.slice(1,n).reduce((a,b)=>a+b,0),0);

export function upgrade(user,id){
 const s=user.guard=guardState(user.guard),price=upgradeCost[s.ranks[id]];
 if(!plants[id]||!has(s,id)||s.ranks[id]>=topLevel||s.seeds<price)return false;
 s.seeds-=price;s.ranks[id]++;
 return true
}
// The same garden for everyone on the same day.
export function dailyPlan(date){
 const seed=[...date].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,17)>>>0,roll=dice(seed);
 const rest=plants.map((_,i)=>i).filter(i=>i!==8),shooters=[0,1,3,4,10,12],team=[8];
 for(const list of [shooters,shooters,rest,rest,rest]){
  const free=list.filter(i=>!team.includes(i));
  team.push(free[Math.floor(roll()*free.length)])
 }
 return {seed,mode:'daily',level:Math.floor(roll()*worlds.length)*perWorld,team}
}
// Pays for a finished match and returns what was paid. Every reward stays
// under goldPerExp and seedsPerExp, the server's own limits.
export function settle(user,g,date=''){
 const s=user.guard=guardState(user.guard),won=g.state==='won',stars=rating(g);
 const gift={xp:0,coins:0,seeds:0,plant:null,stars,first:false,best:false,slot:false};
 const room=slots(s);
 if(g.mode==='endless'){
  // The wave that broke through does not count.
  const waves=Math.max(0,g.wave-1),time=Math.max(1,Math.round(g.time*10)/10);
  gift.waves=waves;gift.xp=waves*pay.wave;gift.coins=waves*pay.waveGold;gift.seeds=Math.floor(waves*pay.waveSeeds);
  if(waves&&(waves>(user.guardBest||0)||waves===user.guardBest&&time<user.guardBestTime)){
   gift.best=true;user.guardBest=waves;user.guardBestTime=time
  }
 }else if(g.mode==='daily'){
  if(won&&s.day!==date){s.day=date;gift.first=true;gift.xp=pay.daily;gift.coins=pay.dailyGold;gift.seeds=pay.dailySeeds}
  else if(won){gift.xp=pay.extra;gift.coins=pay.extraGold}
 }else if(won&&g.level<=s.wins.length){
  const old=s.wins[g.level]||0,more=Math.max(0,stars-old);
  gift.first=!old;
  gift.xp=(old?pay.again:pay.first)+more*pay.star;gift.coins=(old?pay.againGold:pay.firstGold)+more*pay.starGold;gift.seeds=(old?pay.againSeeds:pay.firstSeeds)+more*pay.starSeeds;
  s.wins[g.level]=Math.max(old,stars);
  if(!old){const id=plants.findIndex(p=>p.after===g.level);if(id>=0)gift.plant=id}
 }else if(!won&&g.wave>2){gift.xp=pay.lose;gift.coins=pay.loseGold}
 gift.slot=slots(s)>room;
 user.xp=(user.xp||0)+gift.xp;user.coins=(user.coins||0)+gift.coins;s.seeds+=gift.seeds;
 return gift
}
// Called by the server for every save.
export function validGuard(next,prev,gain){
 if(next.guard===undefined)return prev?.guard===undefined;
 const now=next.guard,old=guardState(prev?.guard),clean=guardState(now);
 if(!now||typeof now!=='object'||JSON.stringify(now)!==JSON.stringify(clean))return false;
 if(old.wins.some((n,i)=>!(clean.wins[i]>=n))||old.ranks.some((n,i)=>clean.ranks[i]<n))return false;
 if((clean.wins.length-old.wins.length)*pay.first>gain)return false;
 if(clean.ranks.some((n,i)=>n>1&&!has(clean,i)))return false;
 return clean.seeds+spent(clean.ranks)-old.seeds-spent(old.ranks)<=gain*seedsPerExp()
}
