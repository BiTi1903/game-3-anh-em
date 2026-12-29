import {applyNumbers,numbersNow} from '../public/numbers.js';
import {settings} from './settings.js';
// The admin page lists the numbers of every file loaded here. A new rule file
// that declares numbers has to be added when nothing else in worker/ loads it.
// The page shows the groups in the order they load.
import '../public/farm-numbers.js';
import '../public/reef-numbers.js';
import '../public/arena-config.js';
import '../public/aquarium.js';
import '../public/battle-rewards.js';
import '../public/bloom-rules.js';
import '../public/color-game.js';
import '../public/pet-trials.js';
import '../public/growth.js';
import '../public/mystery-egg.js';
import '../public/farm.js';
import '../public/garden.js';
import '../public/guard-data.js';
import '../public/guard-pay.js';
import '../public/guard-progress.js';
import '../public/journey.js';
import '../public/fame-rules.js';
import '../public/nest-pay.js';
import '../public/nest-finds.js';
import '../public/nest-weather.js';
import '../public/nest-treasure.js';
import '../public/nest-vip.js';
import '../public/nest-data.js';
import '../public/nest-manors.js';
import '../public/nest-gardens.js';
import '../public/nest-paths.js';
import '../public/nest-music.js';
import '../public/nest-fest.js';
import '../public/nest-galas.js';
import '../public/nest-hearts.js';
import '../public/nest-links.js';
import '../public/pantry.js';
import '../public/shop-numbers.js';
import '../public/topup-packs.js';
import '../public/turn-clock.js';

// The numbers published on the admin page, for this isolate. Read again after
// a few seconds, or at once when a player already has a newer revision.
const fresh=5000,grace=7*86400000;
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
// played by the revision before it. That one stays good for a week.
export async function numbersAt(db,rev){
 if(!Number.isSafeInteger(rev)||rev<0||rev>=seen.rev)return numbersNow();
 const next=await db.prepare("SELECT at FROM admin_events WHERE target='site' AND revision=?").bind(rev+1).first();
 if(!next||Date.now()-next.at>grace)return numbersNow();
 if(!rev)return {};
 const old=await db.prepare("SELECT snapshot FROM admin_events WHERE target='site' AND revision=?").bind(rev).first();
 return old?.snapshot?JSON.parse(old.snapshot).numbers||{}:numbersNow()
}
