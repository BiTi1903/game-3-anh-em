// Who lives next door. Owners choose their neighbours, up to four (nest-links.js). Who has
// never chosen one lives on the street below: the homes stand in one row, and a bridge leads to the home
// before and to the home after. When there are too many for one row, the player's
// own comes first, then friends in the order they were visited, then whoever played last.
const longest=11,fresh=600000;
// While everybody fits in one row it is the same row for all, in the order of the
// ids: whoever lives to the right of a player has that player on the left, so both
// see each other, and a guest arrives over the bridge that the owner sees.
export function rowOf(homes,known,me){
 const ids=homes.map(h=>h.id);
 if(me&&ids.length<=longest)return [me,...ids].sort().map(id=>id===me?'':id);
 return ['',...ids.sort((a,b)=>rank(known,a)-rank(known,b)).slice(0,longest)]
}
const rank=(known,id)=>{const i=known.indexOf(id);return i<0?known.length:i};
// '' is the player's own home. side: 1 is right, -1 is left. See `slot` in nest-links.js.
export function besides(row,at){
 const list=row.includes(at)?row:['',at,...row.filter(Boolean)],n=list.length,i=list.indexOf(at),next=list[(i+1)%n],last=list[(i-1+n)%n];
 if(n<2)return [];
 // With one friend a single bridge joins the two homes.
 return next===last?[{side:i?-1:1,id:next}]:[{side:1,id:next},{side:-1,id:last}]
}
// One row for as long as the page is open, asked again after a while.
let row=null,asked=0,owner,self='',mine;const homes=new Map();
export function neighbourhood({profile,visit,known}){
 if(owner!==profile){owner=profile;row=null;self='';mine=undefined;homes.clear()}
 async function home(id){
  const old=homes.get(id);if(old&&Date.now()-old.at<fresh)return old;
  try{const {nest,name,near=null}=await visit({garden:'home',target:id}),got={id,name,nest,near,at:Date.now()};if(homes.get(id)!==old)return homes.get(id);homes.set(id,got);return got}
  catch{return null}
 }
 // What the server said about the own links, also in the answer to an invitation.
 function learn(state){self=state.me||self;mine=state.near||null;return state}
 // The homes joined to `at`, or null where nobody was ever chosen.
 async function joinedTo(at){
  if(at)return (await home(at))?.near;
  if(mine===undefined)try{learn(await visit({garden:'links'}))}catch{mine=null}
  return mine
 }
 return {
  learn,
  // Their neighbours are others now, so the next look asks again.
  forget(ids){for(const id of ids)homes.delete(id)},
  // The homes beside `at`. A friend whose home is closed today is passed over.
  async beside(at){
   const near=await joinedTo(at);
   if(near)return (await Promise.all(near.map(async({id,slot})=>id===self?{slot,id:''}:{slot,...await home(id)}))).filter(q=>q.id!==undefined);
   if(!row||Date.now()-asked>fresh){const {homes:all,me}=await visit({garden:'homes',known:known()});self=me||'';row=rowOf(all,known(),me);asked=Date.now()}
   for(let tries=0;tries<4;tries++){
    const others=row.filter(Boolean),list=besides(!await joinedTo('')?row:others.includes(at)?others:[at,...others],at).map(q=>({...q,slot:q.side>0?0:1})),found=await Promise.all(list.map(q=>q.id?home(q.id):{id:''}));
    if(found.every(Boolean))return list.map((q,i)=>({...q,...found[i]}));
    row=row.filter(id=>!list.some((q,i)=>q.id===id&&!found[i]))
   }
   return []
  },
  // The id that the others know the player by.
  get me(){return self},
  keep(id,name,nest,near=homes.get(id)?.near){
   const old=homes.get(id);homes.set(id,{id,name,nest,near,at:Date.now()});
   return old?.name!==name||JSON.stringify([old.nest,old.near])!==JSON.stringify([nest,near])
  }
 }
}
