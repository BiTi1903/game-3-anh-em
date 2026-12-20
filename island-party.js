import {keeper} from './island-companion.js?v=0b1ae9dd6603';

// Roster snapshots piggyback on the normal lobby heartbeat. No extra poll.
// At most one new guest rig is built in a frame, after the pets have arrived.
export function islandParty(kit,scene){
 const guests=new Map(),ticks=new Map();
 let queue=[],signature='',ownerAction='',ownerUntil=0;
 function remove(actor){
  kit.clear(actor.root);actor.root.removeFromParent()
 }
 function update(roster){
  const next=JSON.stringify(roster.map(p=>[p.id,p.hero,p.look,p.island]));
  if(signature===next)return false;
  signature=next;
  queue=roster.map(p=>({...p,key:p.id+'/'+p.hero+'/'+p.look.join(',')}));
  for(const [key,a] of guests)if(!queue.some(p=>p.key===key)){
   remove(a);guests.delete(key)
  }
  return true
 }
 function wave(action){
  ownerAction=action;ownerUntil=performance.now()+2450
 }
 function draw(visitor,rx,rz,t,now){
  let added=false;
  for(const [i,p] of queue.entries()){
   let actor=guests.get(p.key);
   if(!actor){
    if(added)continue;
    actor=keeper(kit,scene,p);guests.set(p.key,actor);added=true
   }
   if(p.island.turn&&ticks.get(p.id)!==p.island.turn){
    ticks.set(p.id,p.island.turn);actor.until=now+2450;actor.action=p.island.action
   }
   const slot=queue.length===1?.51:queue.length===2?.24+.34*i:(i-1)*.38+.17;
   actor.root.position.set(rx*slot,.03,rz*(.92-.23*slot*slot));
   actor.root.scale.setScalar(Math.min(.72,rx*.15));
   actor.root.rotation.y=-.36;
   actor.draw(t?t+1.6*i:0,now<actor.until?actor.action:'')
  }
  visitor.draw(t,now<ownerUntil?ownerAction:'')
 }
 return {update,wave,draw,get present(){return queue.length>0},hide(){for(const actor of guests.values())actor.root.visible=false},
  clear(){for(const a of guests.values())remove(a);guests.clear();ticks.clear();signature='';queue=[];ownerUntil=0}}
}
