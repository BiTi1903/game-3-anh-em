// The farm save. gardenState reads any older save and returns a complete, bounded one.
import {gardenScore,floors,gardenLevels,crops,recipes,scoreRule} from './farm-catalog.js?v=0540f5a9dc55';
import {petGrades,eggs} from './pet-traits.js?v=0540f5a9dc55';
import {foodRule} from './fish-food.js?v=0540f5a9dc55';
import {levels,oven,routes,habitats,freight,story,daily,speedups,milestones} from './farm-numbers.js?v=0540f5a9dc55';
import {petLevel,shiftFor,away} from './farm-rules-pets.js?v=0540f5a9dc55';
import {furnitureCost,locationOf} from './farm-rules-isles.js?v=0540f5a9dc55';
import {gilding} from './farm-rules-hatch.js?v=0540f5a9dc55';
import {tiers,stride,perkSeconds} from './farm-rules-garden.js?v=0540f5a9dc55';
import {larder,boostLimit} from './farm-rules-store.js?v=0540f5a9dc55';

const restartFood=20;
// Timestamps and ten-minute delivery IDs must not be clipped like inventory.
const stamp=n=>Number.isSafeInteger(n)&&n>=0?n:0;
const count=n=>Number.isSafeInteger(n)&&n>0?Math.min(999999,n):0;
export const mysteryBox=box=>({eggs:count(box?.eggs),bought:count(box?.bought),gifted:count(box?.gifted),grade:Math.min(petGrades.length-1,count(box?.grade))});
const flags=(list,max)=>Array.from({length:max},(_,i)=>i).filter(i=>Array.isArray(list)&&list.includes(i));
export const helpKey=/^\d{5}-[0-9a-f]{10}$/;
export function gardenState(raw={}){
 raw=raw||{};
 const harvests=gardenScore(raw);
 const unlocked=tiers({harvests});
 // A floor stays open when the owner raises its goal later.
 const base=raw.opened?Math.min(floors.length,Math.max(1,count(raw.opened))):unlocked;
 const expanded=[];
 for(const id of Array.isArray(raw.expanded)?raw.expanded:[]){
  if(Number.isInteger(id)&&id>=0&&id<stride*(gardenLevels.length-1)&&id%stride<base&&
    !expanded.includes(id)&&(id<stride||expanded.includes(id-stride)))expanded.push(id)
 }
 const pots={};
 for(let i=0;i<3*stride*gardenLevels.length;i++){
  const v=raw.pots?.[i];
  if(v)pots[i]={rank:Math.min(3,count(v.rank)),style:Math.min(3,count(v.style))}
 }
 const plots=Array.from({length:(base+expanded.length)*3},(_,i)=>{
  const p=raw.plots?.[i];
  return p&&Number.isInteger(p.crop)&&crops[p.crop]&&Number.isSafeInteger(p.ready)?
   {crop:p.crop,ready:p.ready,watered:!!p.watered,...(p.rare?{rare:true}:{}),...(Number.isSafeInteger(p.start)?{start:p.start}:{})}:null
 });
 // The old pet unlocks were based on account XP and tasks. The hatchery
 // starts a new collection without resetting plots, storage or baking jobs.
 const nursery=raw.nursery===2?raw:{};
 const hatched=eggs.map(e=>e.pet).filter(id=>Array.isArray(nursery.hatched)&&nursery.hatched.includes(id));
 const fed={};
 for(const id of hatched)fed[id]=Math.min(count(nursery.fed?.[id]),levels.at(-1));
 // An awakened pet stays grown when the admin page raises the last level.
 const awakened=hatched.filter(id=>fed[id]>=Math.min(65,levels.at(-1))&&Array.isArray(nursery.awakened)&&nursery.awakened.includes(id));
 for(const id of awakened)fed[id]=levels.at(-1);
 const improved=flags(raw.improved,base);
 const job=(v,list)=>v&&Number.isInteger(v.index)&&list[v.index]&&Number.isSafeInteger(v.ready);
 const copy=v=>({index:v.index,ready:v.ready});
 const ovenRank=Math.min(3,count(raw.oven));
 const queue=Array.isArray(raw.queue)?raw.queue.filter(v=>job(v,recipes)).slice(0,oven.slots+ovenRank).map(copy):[];
 const nest=job(nursery.nest,eggs)&&!hatched.includes(eggs[nursery.nest.index].pet)?copy(nursery.nest):null;
 const journey=nursery.trip;
 const trip=job(journey,routes)&&hatched.includes(journey.id)?{...copy(journey),id:journey.id,
  level:Math.min(10,count(journey.level))||petLevel({farm:{fed}},journey.id)}:null;
 // A habitat stores only the order of its residents. Ignore unknown IDs
 // and append any newly hatched species in their original order.
 const layout=habitats.map(({pets},i)=>{
  const saved=Array.isArray(nursery.layout?.[i])?nursery.layout[i]:[];
  return [...new Set([...saved.slice(0,pets.length),...pets])].filter(k=>pets.includes(k)&&hatched.includes(k))
 });
 const lodges=layout.map((pets,i)=>{
  const lodge=nursery.lodges?.[i];
  if(!lodge||![2,3,4,5].includes(lodge.rank)||!pets.length||!Number.isSafeInteger(lodge.start)||lodge.start<0)return null;
  return {rank:lodge.rank,start:lodge.start}
 });
 // Old saves have a single job or null in each island slot. Accept both
 // formats and normalize to one bounded list, earliest completion first.
 const homes=habitats.map((h,i)=>{
  const saved=nursery.homes?.[i];
  if(!saved)return [];
  const sessions=Array.isArray(saved)?saved.slice(0,h.pets.length):[saved];
  const shifts=[];
  for(const session of sessions){
   if(!session||!h.pets.includes(session.id)||!hatched.includes(session.id)||
      !Number.isSafeInteger(session.ready)||session.ready<0||shifts.some(j=>j.id===session.id))continue;
   const {id,ready}=session,level=Math.min(petLevel({farm:{fed}},id),count(session.level));
   if(level)shifts.push({id,ready,level,awakened:level===10&&awakened.includes(id)&&session.awakened===true})
  }
  return shifts.sort((a,b)=>a.ready-b.ready||a.id-b.id)
 });
 // Convert conflicting legacy assignments to outstanding rewards. They remain
 // claimable at their original time without granting concurrent job benefits.
 if(trip&&shiftFor({homes},trip.id))trip.pending=true;
 const preferred=hatched.includes(nursery.preferred)?nursery.preferred:hatched.includes(nursery.helper)?nursery.helper:hatched[0]||0;
 const helper=[preferred,...hatched].find(k=>k&&!away({trip,homes},k))||0;
 const building=v=>({kind:v.kind,pet:v.kind?0:v.pet,rank:Math.min(3,count(v.rank)||1)});
 const builds=layout.map((pets,i)=>{
  const old=Array.isArray(raw.builds?.[i])?raw.builds[i]:[];
  const used=new Set();
  return old.filter(v=>{
   if(!v||!Number.isInteger(v.kind)||!furnitureCost(v.kind)||!Number.isInteger(v.slot)||v.slot<0||v.slot>=12||used.has(v.slot)||(!v.kind&&!pets.includes(v.pet)))return false;
   used.add(v.slot);return true
  }).map(v=>({slot:v.slot,...(v.x!=null?locationOf(v):{}),...building(v)}))
 });
 const mastery=Object.fromEntries(hatched.map(id=>[id,Math.min(4,count(raw.mastery?.[id]))]));
 const research=crops.map((_,i)=>Math.min(3,count(raw.research?.[i])));
 const affection=Object.fromEntries(hatched.map(id=>[id,Math.min(100,count(raw.affection?.[id]))]));
 const kin={};
 for(const {pet,parents} of eggs){
  const source=raw.kin?.[pet];
  if(hatched.includes(pet)&&hatched.includes(source)&&parents.includes(source))kin[pet]=source
 }
 const variants=flags(raw.variants,eggs.length+1).filter(k=>hatched.includes(k));
 const press=stamp(raw.press);
 const batch=raw.cargo;
 const cargo=job(batch,freight)&&[1,2].includes(batch.step)?{...copy(batch),step:batch.step}:null;
 const mail=Array.isArray(raw.mail)?raw.mail.filter(id=>typeof id==='string'&&id.length<=48).slice(-96):[];
 const helped=(Array.isArray(raw.helped)?raw.helped:[]).filter(k=>typeof k==='string'&&helpKey.test(k)).slice(-64);
 const barn=Math.min(6,count(raw.barn)),kept=raw.foodRule===foodRule;
 const foodBefore=count(kept?raw.foodBefore:raw.food),crumbs=Math.min(perkSeconds-1,count(raw.crumbs));
 const food=Math.min(kept?larder({barn}):restartFood,kept||!harvests?count(raw.food):restartFood),held=kept?count(raw.heldFood):0;
 const log={day:count(raw.log?.day),swaps:Math.min(99,count(raw.log?.swaps)),rain:raw.log?.rain===true,...(count(raw.log?.boosts)?{boosts:Math.min(boostLimit,count(raw.log.boosts))}:{}),...(count(raw.log?.eggs)?{eggs:count(raw.log.eggs)}:{}),...(raw.log?.gift===true?{gift:true}:{}),claimed:flags(raw.log?.claimed,story.length+daily.length)};
 for(const [,key] of daily)log[key]=count(raw.log?.[key]);
 const vault=habitats.map((h,i)=>(Array.isArray(raw.vault?.[i])?raw.vault[i]:[]).slice(0,24)
  .filter(v=>Number.isInteger(v?.kind)&&furnitureCost(v.kind)&&(v.kind||layout[i].includes(v.pet)))
  .map(building));
 const shards=Object.fromEntries(hatched.map(k=>[k,Math.min(count(raw.shards?.[k]),gilding.shards)]));
 const games=Object.fromEntries(hatched.map(k=>[k,Array.from({length:raw.games?.[k]?.[4]?5:4},(_,i)=>stamp(raw.games?.[k]?.[i]))]));
 const discoveries=habitats.map((_,i)=>count(raw.discoveries?.[i]));
 const adopted=Object.fromEntries(hatched.filter(k=>stamp(raw.adopted?.[k])).map(k=>[k,raw.adopted[k]]));
 return {adopted,discoveries,kin,seedGifts:flags(raw.seedGifts,base).filter(i=>i>=2),opened:base,jobs:count(raw.jobs),shards,vault,games,goods:recipes.map((_,i)=>count(raw.goods?.[i])),
  plots,expanded,pots,fed,awakened,improved,builds,mastery,research,affection,variants,preferred,mail,drops:count(raw.drops),
  visitor:stamp(raw.visitor),cargo,cargoCount:count(raw.cargoCount),press,pulp:count(raw.pulp),pressBuilt:raw.pressBuilt===true,pressRank:raw.pressBuilt===true?Math.min(2,count(raw.pressRank)):0,nectar:count(raw.nectar),seeds:count(raw.seeds),relics:count(raw.relics),
  replant:raw.replant!==false,food,foodRule,...(raw.hunger===1?{hunger:1}:{}),...(foodBefore?{foodBefore}:{}),...(held?{heldFood:held}:{}),...(crumbs?{crumbs}:{}),harvests,scoreRule,...(helped.length?{helped}:{}),stock:crops.map((_,i)=>count(raw.stock?.[i])),
  boosts:speedups.map((_,i)=>count(raw.boosts?.[i])),...(raw.mystery?{mystery:mysteryBox(raw.mystery)}:{}),
  barn,oven:ovenRank,stars:count(raw.stars),delivered:count(raw.delivered),queue,nest,hatched,trip,homes,layout,lodges,
  helper,nursery:2,tutorial:nursery.tutorial===true,
  trips:count(raw.trips),cooked:count(raw.cooked),claimed:flags(raw.claimed,story.length+daily.length+milestones.length).filter(i=>i<story.length||i>=story.length+daily.length),log}
}
