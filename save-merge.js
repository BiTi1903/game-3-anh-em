// Three-way reconciliation. Never copy a local snapshot over a newer server
// revision. Interdependent balances, purchases and rewards travel together.
const ledger=['coins','gems','xp','tasksDone','daily','purchases','gun','rounds','kills','wins','duelWins','gardenTimes','mazeStages','mazeBestTime','colorBest','colorBestTime','giftClaims','journey','guard','guardBest','guardBestTime'];
const world=['farm','aquarium','islandSeason','islandArchive','worldAt','worldSeq'];
const derived=new Set(['looks','battleReceipt','_steps','worldStart','rebasedAt']);
const same=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
const changed=(a,b,keys)=>keys.some(k=>!same(a[k],b[k]));
export function mergeProgress(base,local,remote,steps=[]){
 if(!base||local.hero!==remote.hero||base.hero!==remote.hero)return null;
 const merged={...remote};
 const groups=[ledger,world,['name','heroNames','followName'],['look','handStyle']];
 const fields=new Set(Object.keys(base).concat(Object.keys(local),Object.keys(remote)));
 for(const group of groups)for(const k of group)fields.delete(k);
 for(const k of fields)if(!derived.has(k))groups.push([k]);
 for(const keys of groups){
  if(!changed(base,local,keys))continue;
  if(changed(base,remote,keys)){
   // Two independent purchases can have the same price. Never add rewards
   // or count the same journal twice, even on an ambiguous network retry.
   if(changed(local,remote,keys))return null;
   continue
  }
  for(const k of keys){
   if(Object.hasOwn(local,k))merged[k]=local[k];
   else delete merged[k]
  }
 }
 const journal=same(merged.worldSeq,remote.worldSeq)?[]:steps;
 if((merged.worldSeq??0)!==(remote.worldSeq??0)+journal.length)return null;
 if(merged.looks)merged.looks={[merged.hero]:merged.look};
 return {data:merged,steps:journal}
}
// Keep every independent non-conflicting group (e.g. name, look) while letting
// only the conflicting group(s) fall back to the authoritative server copy.
export function mergePartial(base,local,remote,steps=[]){
 if(!base||local.hero!==remote.hero||base.hero!==remote.hero)return null;
 const merged={...remote};
 const groups=[ledger,world,['name','heroNames','followName'],['look','handStyle']];
 const fields=new Set(Object.keys(base).concat(Object.keys(local),Object.keys(remote)));
 for(const group of groups)for(const k of group)fields.delete(k);
 for(const k of fields)if(!derived.has(k))groups.push([k]);
 let dropped=false;
 for(const keys of groups){
  if(!changed(base,local,keys))continue;
  if(changed(base,remote,keys)&&changed(local,remote,keys)){dropped=true;continue}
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
