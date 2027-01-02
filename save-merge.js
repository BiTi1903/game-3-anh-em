import {eggSpend,eggsMoved} from './mystery-egg.js?v=9d316f31fbff';
// Three-way reconciliation. Never copy a local snapshot over a newer server
// revision. Interdependent balances, purchases and rewards travel together.
const ledger=['coins','gems','xp','tasksDone','daily','purchases','gun','rounds','blooms','kills','wins','duelWins','gardenTimes','mazeStages','mazeBestTime','colorBest','colorBestTime','giftClaims','journey','levelGift','guard','guardBest','guardBestTime','nest'];
const world=['farm','aquarium','islandSeason','islandArchive','worldAt','worldSeq'];
// Choices, not possessions. When two copies differ, the one in play wins and
// nothing counts as lost.
const choices=new Set(['settings','friends','guardDay','nestDrafts']);
const derived=new Set(['looks','battleReceipt','_steps','worldStart','rebasedAt']);
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const changed=(a,b,keys)=>keys.some(k=>!same(a[k],b[k]));
// Keep every independent non-conflicting group (e.g. name, look) while letting
// only the conflicting group(s) fall back to the authoritative server copy.
export function mergePartial(base,local,remote,steps=[]){
 if(!base||local.hero!==remote.hero||base.hero!==remote.hero)return null;
 const merged={...remote};
 // Mystery eggs are paid from the purse and kept in the garden, so a copy that
 // bought or earned one moves both together.
 const joined=eggsMoved(local,base);
 const groups=[...(joined?[[...ledger,...world]]:[ledger,world]),['name','heroNames','followName'],['look','handStyle']];
 const fields=new Set(Object.keys(base).concat(Object.keys(local),Object.keys(remote)));
 for(const group of groups)for(const k of group)fields.delete(k);
 for(const k of fields)if(!derived.has(k))groups.push([k]);
 let dropped=false;
 for(const keys of groups){
  if(!changed(base,local,keys))continue;
  if(!choices.has(keys[0])&&changed(base,remote,keys)&&changed(local,remote,keys)){dropped=true;continue}
  for(const k of keys){
   if(Object.hasOwn(local,k))merged[k]=local[k];
   else delete merged[k]
  }
 }
 const journal=same(merged.worldSeq,remote.worldSeq)?[]:steps;
 if((merged.worldSeq??0)!==(remote.worldSeq??0)+journal.length){
  for(const k of world){
   if(Object.hasOwn(remote,k))merged[k]=remote[k];
   else delete merged[k]
  }
  dropped=true
 }
 const finalSteps=same(merged.worldSeq,remote.worldSeq)?[]:journal;
 if(merged.looks)merged.looks={[merged.hero]:merged.look};
 return {data:merged,steps:finalSteps,dropped}
}
// The same merge, or null when anything of the local copy would be lost.
// Two independent purchases can have the same price. Never add rewards or count
// the same journal twice, even on an ambiguous network retry.
export function mergeProgress(base,local,remote,steps){
 const merged=mergePartial(base,local,remote,steps);
 return !merged||merged.dropped?null:{data:merged.data,steps:merged.steps}
}
// Copies to offer the server, best first, from a save it once turned down or
// that lost to a newer one. A group that has moved on since then stays as it is
// on the server, so nothing is ever counted twice.
export function rescueCopies(backup,remote){
 const {base,data,steps}=backup||{};
 if(!base||!data)return [];
 const copies=[];
 for(const left of [[],ledger,world,[...ledger,...world]]){
  const local={...data};
  for(const k of left)if(Object.hasOwn(base,k))local[k]=base[k];else delete local[k];
  // The gold of an egg goes back with it, and an egg that stays is still paid.
  const spent=eggSpend(data,base),paid=left.includes('coins'),kept=!left.includes('farm');
  if(spent&&paid===kept)local.coins+=kept?-spent:spent;
  if(local.coins<0)continue;
  const merged=mergePartial(base,local,remote,left.includes('worldSeq')?[]:steps||[]);
  if(!merged||!changed(remote,merged.data,Object.keys(merged.data).filter(k=>!derived.has(k))))continue;
  if(!copies.some(c=>same(c.data,merged.data)))copies.push({data:merged.data,steps:merged.steps})
 }
 return copies
}
