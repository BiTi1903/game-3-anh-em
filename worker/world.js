import {gardenState,helpFriend,receiveGifts,tend} from '../public/farm.js';
import {aquarium} from '../public/aquarium.js';
import {changeSeason,fishAction} from '../public/world.js';
import {recordStep} from '../public/activity.js';
import {scoreRule} from '../public/farm-catalog.js';
import {numbersNow,withNumbers} from '../public/numbers.js';
import {feedRule} from '../public/fish-food.js';
import {hashText,mac} from './access.js';

// Fit a journal from a device with a wrong clock between the last accepted
// action and the server's own time. Correct journals pass through unchanged.
function alignSteps(steps,floor,now){
 if(!steps.length||!steps.every(s=>Array.isArray(s)&&Number.isSafeInteger(s[0])))return steps;
 const last=steps.reduce((n,s)=>Math.max(n,s[0]),0);
 let shift=Math.min(0,now-last),prev=floor;
 if(steps[0][0]+shift<floor)shift=floor-steps[0][0];
 return steps.map(([at,...rest])=>{prev=Math.max(prev,Math.min(now,at+shift));return [prev,...rest]})
}

// Replay a bounded prefix against an isolated copy of the trusted save.
// An invalid step discards the entire copy. Only the final save writes to D1.
// With adapt, a well-formed step that today's rules refuse is skipped, but it
// still takes its place in the journal so later steps keep their numbering.
// Everything after the inbox runs in one go, so the numbers the caller chose
// cannot change halfway through.
const helpStep=s=>Array.isArray(s)&&s[1]===4&&/^[0-9a-f]{10}$/.test(s[2])&&Number.isSafeInteger(s[3]);
async function readInbox(db,id,steps){
 if(!Array.isArray(steps))return null;
 const mail=steps.some(s=>Array.isArray(s)&&s[1]===2),helps=steps.filter(helpStep).slice(0,64);
 if(!mail&&!helps.length)return null;
 const me=(await hashText(id)).slice(0,10),inbox=new Map();
 if(mail){
  const row=await db.prepare("SELECT json_group_array(frame) AS mail FROM rooms WHERE phase='plaza' AND host=?").bind('garden:'+me).first();
  for(const s of JSON.parse(row.mail)){const gift=JSON.parse(s);inbox.set(gift.id,gift)}
 }
 // Points for helping a friend need the help this account really sent.
 if(helps.length){
  const codes=helps.map(([,,friend,day])=>'garden:'+day+':'+friend+':'+me);
  const row=await db.prepare("SELECT json_group_array(code) AS sent FROM rooms WHERE phase='plaza' AND code IN ("+codes.map(()=>'?').join(',')+")").bind(...codes).first();
  for(const code of JSON.parse(row.sent))inbox.set(code.slice(0,-11),true)
 }
 return inbox
}
function replay(inbox,previous,steps,now,updated,adapt=false){
 const seq=previous?.worldSeq??0;
 let actor={_steps:[],worldSeq:seq,worldAt:previous?.worldAt??0,
  farm:gardenState(previous?.farm),aquarium:aquarium(previous?.aquarium,Math.max(now,previous?.worldAt??0))};
 if(previous?.islandSeason)actor.islandSeason=previous.islandSeason;
 if(previous?.islandArchive)actor.islandArchive=previous.islandArchive;
 // A rename, kitchen payment or outfit change can advance the profile
 // revision while a different device has a valid offline journal. Only
 // the previously accepted world clock can advance its lower bound.
 const start=actor.worldAt||previous?.worldStart||updated;
 const earliest=Math.max(0,Math.min(start,now)-60000);
 if(adapt)steps=alignSteps(steps,start||0,now);
 try{
  for(const step of steps){
   if(!Array.isArray(step))return false;
   const [at,kind,a,b,c,d]=step;
   if(!Number.isSafeInteger(at)||at<earliest||at<actor.worldAt||at>now+60000)return false;
   let before;
   if(adapt){actor._steps=[];before=structuredClone(actor)}
   const attempt=run=>{
    if(!adapt)return run();
    let done=false;
    try{done=run()}catch{ /* An old step may not fit the current rules. */ }
    if(!done){actor=before;recordStep(actor,...step)}
    return true
   };
   if(kind===0){
    if(!Number.isInteger(a)||typeof b!=='string'||!attempt(()=>tend(actor,a,b,c,d,at,true)))return false
   }else if(kind===1){
    if(!Number.isInteger(b)||typeof a!=='string'||!attempt(()=>fishAction(actor,a,b,c,at)))return false
   }else if(kind===2){
    if(!Array.isArray(a)||!a.length||a.length>48)return false;
    if(!attempt(()=>receiveGifts(actor,a.map(key=>inbox.get(key)),at).length===a.length))return false
   }else if(kind===3){
    if((a!==0&&a!==1)||!attempt(()=>changeSeason(actor,a===1,at)))return false
   }else if(kind===4){
    if(!helpStep(step)||!attempt(()=>!!inbox.get('garden:'+b+':'+a)&&!!helpFriend(actor,a,b,at)))return false
   }else return false
  }
  return actor
 }catch{return false}
}

// A page opened before the food or score rules changed drops the fields it does
// not know, and starts the fish food again by its own rule. Copy back only what
// the stored save already holds. The replay below still has to match.
function keepFoodRule(previous,next){
 const farm=previous?.farm,bag=previous?.aquarium?.rations;
 if(farm?.foodRule&&next.farm&&next.farm.foodRule===undefined){
  for(const k of ['foodRule','foodBefore','crumbs'])if(farm[k]!==undefined)next.farm[k]=farm[k]
 }
 if(farm?.scoreRule===scoreRule&&next.farm&&next.farm.scoreRule===undefined){
  next.farm.scoreRule=scoreRule;
  if(farm.helped)next.farm.helped=farm.helped
 }
 // Nor does it know the mystery eggs.
 if(farm?.mystery&&next.farm&&next.farm.mystery===undefined){
  next.farm.mystery=farm.mystery;
  if(next.farm.log?.day===farm.log.day)for(const k of ['eggs','gift'])if(farm.log[k])next.farm.log[k]=farm.log[k]
 }
 const sent=next.aquarium;
 if(farm?.hunger&&next.farm&&next.farm.hunger===undefined)next.farm.hunger=farm.hunger;
 if(bag?.rule!==feedRule||!sent?.rations||sent.rations.rule===feedRule)return;
 sent.rations=structuredClone(bag);
 for(const list of ['fish','reserve'])for(const f of Array.isArray(sent[list])?sent[list]:[]){
  const old=previous.aquarium[list]?.find(o=>o.key===f?.key);
  if(old?.full&&old.fed===f.fed)f.full=old.full
 }
}

export async function validWorld(db,id,previous,next,steps=[],now=Date.now(),updated=now,numbers=numbersNow()){
 const inbox=await readInbox(db,id,steps);
 return withNumbers(numbers,()=>matches(inbox,previous,next,steps,now,updated))
}
function matches(inbox,previous,next,steps,now,updated){
 if(!Array.isArray(steps)||steps.length>1200||'_steps' in next)return false;
 if((next.worldSeq??0)!==(previous?.worldSeq??0)+steps.length)return false;
 const actor=replay(inbox,previous,steps,now,updated);
 if(!actor)return false;
 keepFoodRule(previous,next);
 // The same page does not know the food that waits for room. Nothing was played
 // in this save, so it still waits.
 if(!steps.length&&previous?.farm?.heldFood&&next.farm&&next.farm.heldFood===undefined)next.farm.heldFood=previous.farm.heldFood;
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

// A page opened before a release keeps playing by the old rules. Its result
// cannot match ours, so keep the actions and store our own replay of them.
// Nothing here comes from the submitted farm or tank except the tank theme.
// The submitted clock is kept only to recognise a resend of the same journal.
const worldFields=['farm','aquarium','islandSeason','islandArchive','worldAt','worldSeq'];
export async function rebaseWorld(db,id,previous,next,steps=[],now=Date.now(),updated=now){
 const inbox=await readInbox(db,id,steps);
 if(!Array.isArray(steps)||!steps.length||steps.length>1200||'_steps' in next)return false;
 if((next.worldSeq??0)!==(previous?.worldSeq??0)+steps.length)return false;
 const actor=replay(inbox,previous,steps,now,updated,true);
 if(!actor)return false;
 next.rebasedAt=next.worldAt;
 actor.aquarium.theme=aquarium(next.aquarium,Math.max(now,actor.worldAt)).theme;
 for(const k of worldFields){
  if(actor[k]===undefined)delete next[k];else next[k]=actor[k]
 }
 // A pet whose egg did not hatch under the current rules cannot follow.
 if(next.look?.[32]&&!next.farm.hatched.includes(next.look[32]))next.look[32]=next.look[51]=0;
 return true
}
// Recognise a resent save whose first copy was stored after a rebase.
export function sameJournal(stored,sent){
 const rest=data=>{
  const copy={...data};
  for(const k of worldFields)delete copy[k];
  delete copy.rebasedAt;
  copy.look=copy.look?.map((v,i)=>i===32||i===51?0:v);
  return JSON.stringify(copy)
 };
 return !!sent.worldAt&&stored.rebasedAt===sent.worldAt&&stored.worldSeq===sent.worldSeq&&rest(stored)===rest(sent)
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
export async function checkpointWorld(db,key,id,rev,base,steps,now,updated,numbers=numbersNow()){
 const inbox=await readInbox(db,id,steps);
 const actor=withNumbers(numbers,()=>replay(inbox,base,steps,now,updated))||replay(inbox,base,steps,now,updated,true);
 if(!actor)return null;
 const {farm,aquarium,worldSeq,worldAt}=actor;
 const state={farm,aquarium,worldSeq,worldAt};
 if(actor.islandSeason)state.islandSeason=actor.islandSeason;
 if(actor.islandArchive)state.islandArchive=actor.islandArchive;
 return {state,tag:await mac(key,message(id,rev,state))}
}
