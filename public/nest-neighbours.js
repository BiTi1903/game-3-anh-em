// Who lives next door. The homes stand in one row, and a bridge leads to the home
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
// '' is the player's own home. side: 1 is right, -1 is left.
export function besides(row,at){
 const list=row.includes(at)?row:['',at,...row.filter(Boolean)],n=list.length,i=list.indexOf(at),next=list[(i+1)%n],last=list[(i-1+n)%n];
 if(n<2)return [];
 // With one friend a single bridge joins the two homes.
 return next===last?[{side:i?-1:1,id:next}]:[{side:1,id:next},{side:-1,id:last}]
}
// One row for as long as the page is open, asked again after a while.
let row=null,asked=0,owner,self='';const homes=new Map();
export function neighbourhood({profile,visit,known}){
 if(owner!==profile){owner=profile;row=null;self='';homes.clear()}
 async function home(id){
  const old=homes.get(id);if(old&&Date.now()-old.at<fresh)return old;
  try{const {nest,name}=await visit({garden:'home',target:id}),got={id,name,nest,at:Date.now()};if(homes.get(id)!==old)return homes.get(id);homes.set(id,got);return got}
  catch{return null}
 }
 return {
  // The homes beside `at`. A friend whose home is closed today is passed over.
  async beside(at){
   if(!row||Date.now()-asked>fresh){const {homes:all,me}=await visit({garden:'homes',known:known()});row=rowOf(all,known(),me);self=me||'';asked=Date.now()}
   for(let tries=0;tries<4;tries++){
    const list=besides(row,at),found=await Promise.all(list.map(q=>q.id?home(q.id):{id:''}));
    if(found.every(Boolean))return list.map((q,i)=>({...q,...found[i]}));
    row=row.filter(id=>!list.some((q,i)=>q.id===id&&!found[i]))
   }
   return []
  },
  // The id that the others know the player by.
  get me(){return self},
  keep(id,name,nest){
   const old=homes.get(id);homes.set(id,{id,name,nest,at:Date.now()});
   return old?.name!==name||JSON.stringify(old.nest)!==JSON.stringify(nest)
  }
 }
}
