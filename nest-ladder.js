import {levelOf} from './experience.js?v=b787d2811cca';
import {items} from './nest-data.js?v=b787d2811cca';
import {sets} from './nest-treasure.js?v=b787d2811cca';
// How the collections of Kho báu open. The page and the server ask the same
// questions, so a piece that looks closed cannot be bought by a changed page.
const many=v=>Array.isArray(v)?new Set(v).size:0,stars=nest=>Object.values(nest.jobs||{});
const fish=t=>new Set([...(Array.isArray(t?.seen)?t.seen:[]),...[t?.fish,t?.reserve].flatMap(l=>Array.isArray(l)?l.map(f=>f?.id):[])].filter(Number.isInteger)).size;
const meters={
 kinds:nest=>Object.values(nest.own||{}).filter(n=>n>0).length,stars:nest=>stars(nest).reduce((n,v)=>n+v,0),full:nest=>stars(nest).filter(v=>v>2).length,
 gleam:nest=>Object.values(nest.shine||{}).filter(v=>v>1).length,skins:nest=>many(nest.skins),
 hero:(_,user)=>levelOf(user?.xp),pets:(_,user)=>many(user?.farm?.hatched),fish:(_,user)=>fish(user?.aquarium),garden:(_,user)=>Number(user?.farm?.harvests)||0,guard:(_,user)=>user?.guard?.wins?.length||0
};
export const reached=(goal,nest,user)=>meters[goal](nest,user);
const where=new Map(sets.flatMap(set=>set.ids.map((id,i)=>[id,{set,i}])));
export const placeOf=id=>where.get(id)||null;
export const isPrize=id=>{const at=where.get(id);return !!at&&at.i===at.set.ids.length-1};
// One collection as the player sees it now. A piece is `own`, `open` (can be
// bought), `gift` (the last one, ready to take), `next` (its goal is not met)
// or `shut` (the piece before it comes first). `goal` is what the first missing
// piece asks for, also while the collection itself is still closed.
export function ladder(set,nest,user){
 const closed=nest.level<set.level;let turn=true,have=0;
 const list=set.ids.map((id,i)=>{
  if(nest.own[id]>0){have++;return {id,state:'own'}}
  const step=set.steps[i],now=turn&&!closed;turn=false;
  if(!step)return {id,state:now?'gift':'shut'};
  const at=now?reached(step.goal,nest,user):0;
  return {id,...step,at,state:!now?'shut':at>=step.need?'open':'next'}
 });
 const now=list.find(q=>q.state!=='own')||null,step=set.steps[list.indexOf(now)];
 return {set,closed,list,have,now,goal:step?{...step,at:reached(step.goal,nest,user)}:null}
}
export const ladders=(nest,user)=>sets.map(set=>ladder(set,nest,user));
// A second copy may be bought at any time, but the gift is one of a kind.
export function mayBuy(id,nest,user){
 const at=where.get(id);if(!at)return items[id].level<=nest.level;
 return nest.own[id]>0?!isPrize(id):ladder(at.set,nest,user).list[at.i].state==='open'
}
export const openNow=(nest,user)=>ladders(nest,user).flatMap(l=>l.list.filter(q=>q.state==='open'||q.state==='gift').map(q=>q.id));
// The server's side: every new piece came in its turn, with its goal met before
// or after the change. `now` and `was` are homes, `next` and `prev` whole saves.
export function fairLadder(now,was,next,prev){
 for(const {ids,steps,level} of sets)for(const [i,id] of ids.entries()){
  if(!(now.own[id]>0)||was.own?.[id]>0){if(isPrize(id)&&now.own[id]>1)return false;continue}
  if(now.level<level||ids.slice(0,i).some(k=>!(now.own[k]>0)))return false;
  const step=steps[i];
  if(!step){if(now.own[id]!==1)return false;continue}
  if(reached(step.goal,now,next)<step.need&&!(prev&&reached(step.goal,was,prev)>=step.need))return false
 }
 return true
}
