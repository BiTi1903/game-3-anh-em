import {plants,charms,charmGoals,levelCount,topLevel,upgradeCost,worlds,perWorld,dice,forms,formGoals,trek,dailyRule,petKinds} from './guard-data.js?v=d5ef087946b5';
import {rating} from './guard-rules.js?v=d5ef087946b5';
import {numbers} from './numbers.js?v=d5ef087946b5';
import {guardPay as pay,seedsPerExp} from './guard-pay.js?v=d5ef087946b5';
// The saved part of Vườn Hộ Vệ. The page and the server read the same file,
// so a reward and the check on it cannot drift apart.
const whole=(v,max=1e6)=>Number.isSafeInteger(v)&&v>=0?Math.min(v,max):0;
// Levels open one after another, so the first empty one ends the list.
function stars(list){
 const out=[];
 for(const n of Array.isArray(list)?list.slice(0,levelCount):[]){
  if(!whole(n,3))break;
  out.push(whole(n,3))
 }
 return out
}
// One shape at most for each plant.
const shapes=list=>ids(list,forms,forms.length).filter((id,i,a)=>a.findIndex(o=>forms[o].plant===forms[id].plant)===i).sort((a,b)=>a-b);
const ids=(list,all,max)=>(Array.isArray(list)?list:[]).filter((id,i,a)=>Number.isInteger(id)&&all[id]&&a.indexOf(id)===i).slice(0,max);
export function guardState(v={}){
 v=v&&typeof v==='object'?v:{};
 return {wins:stars(v.wins),seeds:whole(v.seeds),ranks:plants.map((_,i)=>Math.max(1,whole(v.ranks?.[i],topLevel))),
  team:ids(v.team,plants,8),pet:whole(v.pet,99),day:typeof v.day==='string'?v.day.slice(0,10):'',
  hard:stars(v.hard),kit:ids(v.kit,charms,3),goals:ids(v.goals,goals,goals.length).sort((a,b)=>a-b),forms:shapes(v.forms),trek:whole(v.trek,99)}
}
export const has=(state,id)=>plants[id].after<state.wins.length;
const sum=list=>list.reduce((a,b)=>a+b,0);
export const totalStars=state=>sum(state.wins)+sum(state.hard);
// Rows 0 and 1 of the shapes open at the first goal, 2 and 3 at the second…
export const formOpen=(state,id)=>state.wins.length>=formGoals[id>>1];
export const shaped=state=>state.forms.filter(id=>formOpen(state,id));
export function shape(user,plant,id){
 const s=user.guard=guardState(user.guard),rest=s.forms.filter(i=>forms[i].plant!==plant);
 if(id!==null&&(forms[id]?.plant!==plant||!formOpen(s,id)))return false;
 s.forms=id===null?rest:[...rest,id].sort((a,b)=>a-b);return true
}
// A plant that was just unlocked is lent at the team's usual rank, for the one
// level that introduces it. Returns the plant and that rank.
export function loan(state,level,team){
 const id=plants.findIndex(p=>p.after===level-1&&level>0),others=team.filter(i=>i!==id);
 if(id<0||!has(state,id)||state.wins[level]||!others.length)return null;
 const rank=Math.round(sum(others.map(i=>state.ranks[i]))/others.length);
 return rank>state.ranks[id]?{id,rank}:null
}
// The hard version of a garden opens once its boss has been beaten.
export const hardOpen=(state,level)=>level<=state.hard.length&&state.wins.length>=(Math.floor(level/perWorld)+1)*perWorld;
export const hasCharm=(state,id)=>state.wins.length>=charms[id].open;
export const charmRoom=state=>charmGoals.filter(n=>state.wins.length>=n).length;
export const worn=state=>state.kit.filter(id=>hasCharm(state,id)).slice(0,charmRoom(state));
export const {goals:slotGoals}=numbers('games.guardSlots',{area:'games',title:'Vườn Hộ Vệ · Ô cây trong đội'},{
 goals:[[25,70],'Tổng sao để mở',{unit:'sao',min:1,rising:true,names:['Ô thứ 7','Ô thứ 8']}]
});
export const slots=state=>6+slotGoals.filter(n=>totalStars(state)>=n).length;
// Achievements read only what is saved, so the server can check a claim too.
const count=(name,of,read)=>({name,of,read});
export const goals=[
 count('Thắng 5 màn',5,s=>s.wins.length),count('Thắng 20 màn',20,s=>s.wins.length),count('Thắng 40 màn',40,s=>s.wins.length),count('Thắng cả 80 màn',80,s=>s.wins.length),
 count('Được 3 sao ở 5 màn',5,s=>s.wins.filter(n=>n===3).length),count('Được 3 sao ở 25 màn',25,s=>s.wins.filter(n=>n===3).length),count('Được 3 sao ở 60 màn',60,s=>s.wins.filter(n=>n===3).length),
 count('Hạ 1 trùm',1,s=>Math.floor(s.wins.length/perWorld)),count('Hạ 4 trùm',4,s=>Math.floor(s.wins.length/perWorld)),count('Hạ cả 8 trùm',8,s=>Math.floor(s.wins.length/perWorld)),
 count('Nâng 3 cây lên cấp 3',3,s=>s.ranks.filter(n=>n>2).length),count('Nâng 8 cây lên cấp 5',8,s=>s.ranks.filter(n=>n>4).length),count('Nâng một cây lên cấp cao nhất',1,s=>s.ranks.filter(n=>n>=topLevel).length),
 count('Trụ 10 đợt ở Vườn vô tận',10,(s,u)=>u.guardBest||0),count('Trụ 25 đợt ở Vườn vô tận',25,(s,u)=>u.guardBest||0),count('Trụ 40 đợt ở Vườn vô tận',40,(s,u)=>u.guardBest||0),
 count('Thắng 5 màn Khó',5,s=>s.hard.length),count('Thắng 30 màn Khó',30,s=>s.hard.length)
];
export const goalDone=(state,user,id)=>goals[id].read(state,user)>=goals[id].of;
export function claimGoal(user,id){
 const s=user.guard=guardState(user.guard);
 if(!goals[id]||s.goals.includes(id)||!goalDone(s,user,id))return null;
 s.goals=[...s.goals,id].sort((a,b)=>a-b);
 user.xp=(user.xp||0)+pay.goal;user.coins=(user.coins||0)+pay.goalGold;s.seeds+=pay.goalSeeds;
 return {xp:pay.goal,coins:pay.goalGold,seeds:pay.goalSeeds}
}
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
 return {seed,mode:'daily',level:Math.floor(roll()*worlds.length)*perWorld,team,kind:petKinds[Math.floor(roll()*petKinds.length)],ranks:plants.map(()=>dailyRule.rank)}
}
// The gardens of one expedition, the gentle ones first. `grade` is how many
// gardens the player has cleared: the foes keep up with the plants.
export function trekPlan(seed,leg=0,grade=0){
 const roll=dice(seed),mix=list=>list.map(w=>[roll(),w]).sort((a,b)=>a[0]-b[0]).map(p=>p[1]);
 const road=[...mix([0,1,2,3]),...mix([4,5,6,7])],step=trek.legs>1?(road.length-1)/(trek.legs-1):0;
 return {seed:seed+leg*101,trip:seed,mode:'trek',leg,grade,level:road[Math.round(leg*step)]*perWorld}
}
// Three things to choose from after a leg: two that help and the seeds.
export function trekGifts(g){
 const roll=dice(g.leg*31+Math.round(g.time*30)),bag=['dmg','hp','sun','cool','pet','bag',...(g.guards.every(Boolean)?[]:['guard']),...(g.stars>1?[]:['gift'])];
 const two=[0,1].map(()=>bag.splice(Math.floor(roll()*bag.length),1)[0]);
 return [...two,'chest']
}
// Pays for a finished match and returns what was paid. Every reward stays
// under goldPerExp and seedsPerExp, the server's own limits.
export function settle(user,g,date=''){
 const s=user.guard=guardState(user.guard),won=g.state==='won',stars=rating(g);
 const gift={xp:0,coins:0,seeds:0,plant:null,charm:null,stars,first:false,best:false,slot:false};
 const room=slots(s),list=g.hard?s.hard:s.wins;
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
 }else if(g.mode==='trek'&&won){
  const end=g.leg+1>=trek.legs;
  gift.leg=g.leg+1;gift.end=end;gift.xp=pay.trek+(end?pay.trekEnd:0);gift.coins=pay.trekGold+(end?pay.trekEndGold:0);gift.seeds=pay.trekSeeds+(end?pay.trekEndSeeds:0)+(g.chest?pay.trekChest:0);
  if(gift.leg>s.trek){gift.best=true;s.trek=gift.leg}
 }else if(won&&(g.hard?hardOpen(s,g.level):g.level<=s.wins.length)){
  const old=list[g.level]||0,more=Math.max(0,stars-old);
  gift.first=!old;
  gift.xp=(old?pay.again:pay.first)+more*pay.star;gift.coins=(old?pay.againGold:pay.firstGold)+more*pay.starGold;gift.seeds=(old?pay.againSeeds:pay.firstSeeds)+more*pay.starSeeds;
  list[g.level]=Math.max(old,stars);
  if(!old&&!g.hard){
   const id=plants.findIndex(p=>p.after===g.level),charm=charms.findIndex(c=>c.open===g.level+1);
   if(id>=0)gift.plant=id;
   if(charm>=0)gift.charm=charm
  }
 }else if(!won&&g.wave>2){gift.xp=pay.lose;gift.coins=pay.loseGold}
 gift.slot=slots(s)>room;
 user.xp=(user.xp||0)+gift.xp;user.coins=(user.coins||0)+gift.coins;s.seeds+=gift.seeds;
 return gift
}
// Called by the server for every save.
export function validGuard(next,prev,gain){
 if(next.guard===undefined)return prev?.guard===undefined;
 const now=next.guard,old=guardState(prev?.guard),clean=guardState(now);
 if(!now||typeof now!=='object'||Array.isArray(now)||Object.keys(now).some(k=>!Object.hasOwn(clean,k)))return false;
 // A page from before the shapes and expeditions leaves those two out, and only
 // a choice and a record are lost then.
 // A page from before hard levels, charms and achievements sends none of them.
 if(Object.keys(clean).some(k=>now[k]===undefined?!['forms','trek'].includes(k)&&(!['hard','kit','goals'].includes(k)||clean[k].length!==old[k].length):JSON.stringify(now[k])!==JSON.stringify(clean[k])))return false;
 if(['wins','hard'].some(k=>old[k].some((n,i)=>!(clean[k][i]>=n)))||old.goals.some(id=>!clean.goals.includes(id))||old.ranks.some((n,i)=>clean.ranks[i]<n))return false;
 if((clean.wins.length-old.wins.length+clean.hard.length-old.hard.length)*pay.first+(clean.goals.length-old.goals.length)*pay.goal>gain)return false;
 if(clean.hard.length>Math.floor(clean.wins.length/perWorld)*perWorld||clean.goals.some(id=>!old.goals.includes(id)&&!goalDone(clean,next,id)))return false;
 if(clean.ranks.some((n,i)=>n>1&&!has(clean,i)))return false;
 return clean.seeds+spent(clean.ranks)-old.seeds-spent(old.ranks)<=gain*seedsPerExp()
}
