// The socket is the fast path. Without it, back off between unchanged snapshots.
// A fresh input or moving projectile restores the normal rate immediately.
export const quickPolls=60;
export function roomCadence(){
 let signature='',still=0,polls=0;
 function delay({playing,socket,hidden,unsynced,payload,remote,photo,maze,race,kitchen,table,elapsed}){
  if(unsynced)return 1500;
  if(!playing){
   signature='';still=polls=0;
   if(hidden)return 12000;
   if(table)return 9500;
   return photo?380:maze?Math.max(26,(race?125:350)-elapsed):kitchen?6500:1700
  }
  if(hidden)return 1000;
  if(socket){still=polls=0;return Math.max(10,85-elapsed)}
  // A guest sends only input. Check the received scene before slowing down.
  const {frame:f=remote,ctrl:c}=payload;
  const next=JSON.stringify([c,f?.p?.map(p=>[p.x,p.y,p.cell,p.k,p.hp,p.health,p.aimX,p.aimY,p.pitch])]);
  const action=c?.[0]||c?.[1]||c?.[4]||c?.[5]||f?.b?.length||f?.bombs?.length||f?.flames?.length;
  still=next&&next===signature&&!action?still+1:0;
  signature=next;
  // Every poll is a server request and a database write. Bridge a short
  // drop at full speed, then slow down until the socket is back.
  polls++;
  return Math.max(15,(still>=4?450:polls>quickPolls?400:155)-elapsed)
 }
 // Taps may ask for an early poll, but not faster than the slower rate.
 delay.tapGap=()=>polls>quickPolls?300:90;
 return delay
}

// A round starts with the full roster. Subsequent snapshots reuse static
// appearance by seat, never by array order. Bots carry their own appearance.
export function restoreRoster(frame,players){
 if(!frame?.compact)return frame;
 if(!Array.isArray(frame.p)||frame.p.length>4)return null;
 for(const motion of frame.p){
  if(!motion)return null;
  if(motion.bot)continue;
  const seat=players.find(p=>p.id===motion.id);
  if(!seat)return null;
  const {hero,name,look,gun}=seat;
  Object.assign(motion,{hero,name,look,gun})
 }
 delete frame.compact;
 return frame
}
