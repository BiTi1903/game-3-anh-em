import {gardenState,receiveGifts,tend} from '../public/farm.js';
import {aquarium} from '../public/aquarium.js';
import {changeSeason,fishAction} from '../public/world.js';
import {hashText,mac} from './access.js';

// Replay a bounded prefix against an isolated copy of the trusted save.
// An invalid step discards the entire copy. Only the final save writes to D1.
async function replay(db,id,previous,steps,now,updated){
 const seq=previous?.worldSeq??0;
 const actor={_steps:[],worldSeq:seq,worldAt:previous?.worldAt??0,
  farm:gardenState(previous?.farm),aquarium:aquarium(previous?.aquarium,Math.max(now,previous?.worldAt??0))};
 if(previous?.islandSeason)actor.islandSeason=previous.islandSeason;
 if(previous?.islandArchive)actor.islandArchive=previous.islandArchive;
 // A rename, kitchen payment or outfit change can advance the profile
 // revision while a different device has a valid offline journal. Only
 // the previously accepted world clock can advance its lower bound.
 const start=actor.worldAt||previous?.worldStart||updated;
 const earliest=Math.max(0,Math.min(start,now)-60000);
 let inbox;
 try{
  for(const step of steps){
   if(!Array.isArray(step))return false;
   const [at,kind,a,b,c,d]=step;
   if(!Number.isSafeInteger(at)||at<earliest||at<actor.worldAt||at>now+60000)return false;
   if(kind===0){
    if(!Number.isInteger(a)||typeof b!=='string'||!tend(actor,a,b,c,d,at,true))return false
   }else if(kind===1){
    if(!Number.isInteger(b)||typeof a!=='string'||!fishAction(actor,a,b,c,at))return false
   }else if(kind===2){
    if(!Array.isArray(a)||!a.length||a.length>48)return false;
    if(!inbox){
     const host='garden:'+(await hashText(id)).slice(0,10);
     const row=await db.prepare("SELECT json_group_array(frame) AS mail FROM rooms WHERE phase='plaza' AND host=?").bind(host).first();
     inbox=new Map(JSON.parse(row.mail).map(s=>{const gift=JSON.parse(s);return [gift.id,gift]}))
    }
    if(receiveGifts(actor,a.map(key=>inbox.get(key)),at).length!==a.length)return false
   }else if(kind===3){
    if((a!==0&&a!==1)||!changeSeason(actor,a===1,at))return false
   }else return false
  }
  return actor
 }catch{return false}
}

export async function validWorld(db,id,previous,next,steps=[],now=Date.now(),updated=now){
 if(!Array.isArray(steps)||steps.length>1200||'_steps' in next)return false;
 if((next.worldSeq??0)!==(previous?.worldSeq??0)+steps.length)return false;
 const actor=await replay(db,id,previous,steps,now,updated);
 if(!actor)return false;
 try{
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(actor.islandSeason!==next.islandSeason||!equal(actor.islandArchive,next.islandArchive))return false;
  // Both representations must use the same field order and clock. A newly
  // placed ornament or egg has not been through the save loader yet.
  const at=Math.max(now,actor.worldAt);
  const tank=aquarium(next.aquarium,at);
  actor.aquarium.theme=tank.theme;
  if(actor.worldAt!==(next.worldAt??0)||!equal(gardenState(next.farm),actor.farm)||!equal(tank,aquarium(actor.aquarium,at)))return false;
  // Reject out-of-domain balances rather than storing a clamped snapshot.
  return (next.farm?.stars??0)===actor.farm.stars&&(next.aquarium?.pearls??0)===actor.aquarium.pearls
 }catch{return false}
}

// A checkpoint is an authenticated continuation, not a second profile.
// Bind it to the exact account and revision. A failed or concurrent final
// update cannot consume any part of the journal.
const message=(id,rev,state)=>'world-v1:'+id+':'+rev+':'+JSON.stringify(state);
export async function resumeWorld(key,id,rev,checkpoint){
 if(!checkpoint?.state||typeof checkpoint.tag!=='string'||!/^[a-f0-9]{64}$/.test(checkpoint.tag))return null;
 const tag=Uint8Array.from(checkpoint.tag.match(/../g),v=>parseInt(v,16));
 const bytes=new TextEncoder().encode(message(id,rev,checkpoint.state));
 return await crypto.subtle.verify('HMAC',key,tag,bytes)?checkpoint.state:null
}
export async function checkpointWorld(db,key,id,rev,base,steps,now,updated){
 const actor=await replay(db,id,base,steps,now,updated);
 if(!actor)return null;
 const {farm,aquarium,worldSeq,worldAt}=actor;
 const state={farm,aquarium,worldSeq,worldAt};
 if(actor.islandSeason)state.islandSeason=actor.islandSeason;
 if(actor.islandArchive)state.islandArchive=actor.islandArchive;
 return {state,tag:await mac(key,message(id,rev,state))}
}
