// The socket is the fast path. Without it, back off between unchanged snapshots.
// A fresh input or moving projectile restores the normal rate immediately.
export function roomCadence(){
 let signature='',still=0;
 return function delay({playing,socket,hidden,unsynced,payload,photo,maze,race,kitchen,table,elapsed}){
  if(unsynced)return 1500;
  if(!playing){
   signature='';still=0;
   if(hidden)return 12000;
   if(table)return 9500;
   return photo?380:maze?Math.max(26,(race?125:350)-elapsed):kitchen?6500:1700
  }
  if(hidden)return 1000;
  if(socket){still=0;return Math.max(10,85-elapsed)}
  const {frame:f,ctrl:c}=payload;
  const next=JSON.stringify(c||f?.p?.map(p=>[p.x,p.y,p.cell,p.k,p.hp,p.health,p.aimX,p.aimY,p.pitch]));
  const action=c?.[0]||c?.[1]||c?.[4]||c?.[5]||f?.b?.length||f?.bombs?.length||f?.flames?.length;
  still=next&&next===signature&&!action?still+1:0;
  signature=next;
  return Math.max(15,(still>=4?450:155)-elapsed)
 }
}
