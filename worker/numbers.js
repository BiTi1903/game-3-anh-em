import {applyNumbers,numbersNow} from '../public/numbers.js';
import {settings} from './settings.js';

// The numbers published on the admin page, for this isolate. Read again after
// a few seconds, or at once when a player already has a newer revision.
const fresh=5000,grace=86400000;
let seen={rev:0,at:0,db:null};
export const numbersRev=()=>seen.rev;
export async function useNumbers(db,atLeast=0){
 if(db.storage||seen.db===db&&Date.now()-seen.at<fresh&&seen.rev>=atLeast)return;
 const at=Date.now(),{rev,settings:{numbers={}}}=await settings(db);
 // Requests overlap. A slow read must not bring an older revision back.
 if(seen.db===db&&rev<seen.rev)return;
 if(seen.db!==db||rev!==seen.rev)applyNumbers(numbers);
 seen={rev,at,db}
}
// A player who was offline, or saved in the seconds after a change, still
// played by the revision before it. That one stays good for a day.
export async function numbersAt(db,rev){
 if(!Number.isSafeInteger(rev)||rev<0||rev>=seen.rev)return numbersNow();
 const next=await db.prepare("SELECT at FROM admin_events WHERE target='site' AND revision=?").bind(rev+1).first();
 if(!next||Date.now()-next.at>grace)return numbersNow();
 if(!rev)return {};
 const old=await db.prepare("SELECT snapshot FROM admin_events WHERE target='site' AND revision=?").bind(rev).first();
 return old?.snapshot?JSON.parse(old.snapshot).numbers||{}:numbersNow()
}
