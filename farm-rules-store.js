// Storage rules: barn, larder, mill, oven, press and the boosts that shorten a wait.
import {derive} from './numbers.js?v=eac5bb93b082';
import {boosts,press,growth,store,oven} from './farm-numbers.js?v=eac5bb93b082';
import {activePetSkill} from './farm-rules-pets.js?v=eac5bb93b082';
import {farmDay} from './farm-rules-day.js?v=eac5bb93b082';

export let boostLimit,syrupFood,seedFoodYield;
derive(()=>{boostLimit=boosts.daily;syrupFood=press.syrup;seedFoodYield=growth.seed});
// Garden food sits in one larder that grows with the barn. A batch from the
// mill or the pantry waits until all of it fits, so nothing is lost by a tap.
// The part of a prize that does not fit waits in heldFood and moves in as soon
// as there is room. Only the small bonus of a harvest stops at the limit.
export const millRate=({mill,food,unit})=>mill+' '+unit+' → '+food+' phần ăn';
export const larder=f=>store.larder+store.larderBarn*f.barn;
export const fitsLarder=(f,portions)=>f.food+portions<=larder(f);
export const larderRoom=f=>Math.max(0,larder(f)-f.food);
export const heldFood=f=>f.heldFood||0;
export function storePrize(f,portions){
 const fits=Math.min(larderRoom(f),portions);
 f.food+=fits;
 if(portions>fits)f.heldFood=heldFood(f)+portions-fits
}
export function unpackFood(f){
 const moved=Math.min(larderRoom(f),heldFood(f));
 if(moved){f.food+=moved;f.heldFood-=moved}
 return moved
}
// Every waiting job is its own target. The oven is a single station, so one
// boost brings its whole queue forward together.
export function boostTargets(f,now){
 const list=f.plots.map((p,id)=>({kind:'plot',id,ready:p?.ready||0}));
 list.push({kind:'oven',id:0,ready:f.queue.at(-1)?.ready||0},{kind:'nest',id:0,ready:f.nest?.ready||0},
  {kind:'trip',id:0,ready:f.trip&&!f.trip.pending?f.trip.ready:0},{kind:'cargo',id:0,ready:f.cargo?.ready||0},{kind:'press',id:0,ready:f.press});
 for(const job of f.homes.flat())list.push({kind:'shift',id:job.id,ready:job.ready});
 return list.filter(t=>t.ready>now).sort((a,b)=>b.ready-a.ready)
}
export const boostsLeft=(f,now)=>boostLimit-(f.log.day===farmDay(now)?f.log.boosts||0:0);
export const capacity=f=>store.capacity+f.barn*store.perBarn;
export const stored=f=>f.stock.reduce((a,b)=>a+b,0);
export function cookSeconds(recipe,level,skill){
 const pct=skill?.kind==='cook'?skill.value:0;
 const rate=level>=8?100-oven.fast:100;
 return Math.max(oven.least,Math.ceil(recipe.seconds*rate*(100-pct)/10000))
}
export const pressSeconds=f=>{
 const base=press.seconds[f.pressRank],sk=activePetSkill(f);
 return sk?.kind==='cook'?Math.max(5,Math.ceil(base*(100-sk.value)/100)):base
};
export const pressCost=f=>press.cost[f.pressRank]||0;
export const costOfBarn=f=>store.cost[f.barn]??0;
export const costOfOven=f=>oven.cost[f.oven]??0;

export function enough(f,uses){return uses.every(([i,n])=>f.stock[i]>=n)}
