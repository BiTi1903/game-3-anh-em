import {gardenState,receiveGifts,tend} from '../public/farm.js';
import {aquarium} from '../public/aquarium.js';
import {fishAction} from '../public/world.js';
import {hashText} from './access.js';

// The revision + world sequence range identifies the batch. The existing
// conditional profile UPDATE commits its effects and receipt together.
export async function validWorld(db,id,previous,next,steps=[],now=Date.now(),updated=now){
 if(!Array.isArray(steps)||steps.length>1200||'_steps' in next)return false;
 const seq=previous?.worldSeq??0;
 if((next.worldSeq??0)!==seq+steps.length)return false;
 const actor={_steps:[],worldSeq:seq,worldAt:previous?.worldAt??0,
  farm:gardenState(previous?.farm),aquarium:aquarium(previous?.aquarium,Math.max(now,previous?.worldAt??0))};
 const earliest=Math.max(0,Math.min(updated,now)-60000);
 let inbox;
 try{
  for(const step of steps){
   if(!Array.isArray(step))return false;
   const [at,kind,a,b,c,d]=step;
   if(!Number.isSafeInteger(at)||at<earliest||at<actor.worldAt||at>now+60000)return false;
   if(kind===0){
    if(!Number.isInteger(a)||typeof b!=='string'||!tend(actor,a,b,c,d,at))return false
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
   }else return false
  }
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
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
