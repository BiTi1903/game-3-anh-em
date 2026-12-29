import {items} from './nest-data.js?v=db65233fbc1e';
import {addItem,decode,encode,footprint} from './nest-rules.js?v=db65233fbc1e';
import {isManor,laterFor,manors,renewals} from './nest-manors.js?v=db65233fbc1e';
import {trouble} from './nest-hands.js?v=db65233fbc1e';
// A grand home can get a better piece after it was bought. Its owners receive that
// piece once, and where the old one still stands on the spot of the plan it changes
// places with the new one. Nothing is taken away: the old piece stays in the store.
const at=(it,[id,x,z,r=0])=>it.id===id&&!it.f&&it.r===r&&Math.hypot(it.x-x,it.z-z)<.02;
const meets=(a,b)=>{const p=footprint(a,-.02),q=footprint(b,-.02);return Math.abs(a.x-b.x)<p.half+q.half&&Math.abs(a.z-b.z)<p.deep+q.deep};
// Nothing tall on the spot, no wall through it and no room around it.
function clear(home,it,level){
 if(trouble(home,it,level))return false;
 if(home.items.some(o=>o!==it&&!o.f&&o.y<.05&&items[o.id].kind==='f'&&items[o.id].h>.12&&meets(it,o)))return false;
 const p=footprint(it,-.02);
 return ![...home.floors[0].walls.values()].some(w=>w.x+(w.d?0:1)>it.x-p.half&&w.x<it.x+p.half&&w.z+(w.d?1:0)>it.z-p.deep&&w.z<it.z+p.deep)
}
// The plan with the new piece, or null when it has to wait in the store.
// Homes without an old piece keep their plan: what is new waits in the store.
export function renewPlan(plan,{old,fresh,moves},{level,own,paid,counts}){
 const home=decode(plan,{level,own,paid,counts}),was=home.items.find(it=>at(it,old));if(!was)return null;
 home.items=home.items.filter(it=>it!==was);
 for(const [from,to] of moves){const it=home.items.find(q=>at(q,from));if(it)Object.assign(it,{x:to[1],z:to[2],r:to[3]||0})}
 const [id,x,z,r=0]=fresh,it=addItem(home,id,{x,z,r});
 return clear(home,it,level)?encode(home):null
}
// Changes the state. Returns the homes that got something: [{name, piece, count, stands}].
export function renewHomes(state){
 const out=[];
 for(const id of state?.manors||[])for(const key of isManor(id)?laterFor(id):[]){
  if(state.renewed.includes(key))continue;
  const q=renewals[key];let count=0;state.renewed.push(key);for(const k in q.gives){state.own[k]=(state.own[k]||0)+q.gives[k];count+=q.gives[k]}
  if(!q.fresh){out.push({name:manors[id].name,count,stands:false});continue}
  const piece=q.fresh[0];
  const more={level:state.level,own:state.own,paid:state.skins,counts:state.counts},plan=renewPlan(state.plan,q,more);
  if(plan)state.plan=plan;
  for(const s of state.saves)if(s)s.plan=renewPlan(s.plan,q,more)||s.plan;
  out.push({name:manors[id].name,piece:items[piece].name,count,stands:!!plan})
 }
 return out
}
