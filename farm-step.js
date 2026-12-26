// One farm action. The browser runs it on a tap and the server replays the same journal.
// Each action checks first and returns false before it changes anything.
import {crops} from './farm-catalog.js?v=390bff94b0d8';
import {lifeTask} from './growth.js?v=390bff94b0d8';
import {farmExp} from './experience.js?v=390bff94b0d8';
import {drawFor,recordStep} from './activity.js?v=390bff94b0d8';
import {petLevel,activePetSkill,away} from './farm-rules-pets.js?v=390bff94b0d8';
import {farmAccess,tiers,progress} from './farm-rules-garden.js?v=390bff94b0d8';
import {larder,unpackFood} from './farm-rules-store.js?v=390bff94b0d8';
import {farmDay,climate} from './farm-rules-day.js?v=390bff94b0d8';
import {owns} from './farm-step-shared.js?v=390bff94b0d8';
import {gardenSteps} from './farm-step-garden.js?v=390bff94b0d8';
import {storeSteps} from './farm-step-store.js?v=390bff94b0d8';
import {petSteps} from './farm-step-pets.js?v=390bff94b0d8';
import {islandSteps} from './farm-step-isles.js?v=390bff94b0d8';

// Every action has one owner. A name the client made up finds nothing.
const actions=new Map(Object.entries({...gardenSteps,...storeSteps,...petSteps,...islandSteps}));

export function applyStep(user,farm,id,action,index,crop,now){
 if(!Number.isInteger(index)||index<0||!Number.isSafeInteger(now)||id!==0&&!owns(farm,id))return false;
 // Season 1 profiles share the same checks in the browser and Worker.
 // Restored saves may already own stations from before harvest gates.
 if(user.islandSeason===1&&!farmAccess(farm,action,index))return false;
 if(farm.log.day!==farmDay(now))farm.log={day:farmDay(now),claimed:[]};
 const base=tiers(farm),weather=climate(now),random=drawFor(user);
 const level=id?petLevel({farm},id):0;
 const helperSkill=activePetSkill(farm);
 if(['plantAll','collect','plot','replant','cook','sprinkle'].includes(action)&&id&&id!==farm.helper)return false;
 if(['meal','evolveFeed','feed','feedOne','treat','awaken'].includes(action)&&away(farm,id))return false;
 const seed=Number.isInteger(crop)&&crops[crop]?.need<=farm.harvests;
 const earlier={cooked:farm.cooked,jobs:farm.jobs,cargoCount:farm.cargoCount,route:farm.trip?.index,pets:farm.hatched.length};
 const step={user,farm,id,action,index,crop,now,base,weather,random,level,helperSkill,seed,earned:0,orderSize:0,picked:[]};
 const run=actions.get(action);
 if(!run||run(step)===false)return false;
 const {earned,orderSize,picked}=step;
 farm.harvests+=earned;
 if(picked.length)farm.log.harvests=(farm.log.harvests||0)+picked.length;
 farm.food=Math.min(farm.food,larder(farm));
 unpackFood(farm);
 progress(farm);
 if(picked.length)lifeTask(user,'harvest',picked.length);
 else if(action==='mill'||action==='take')lifeTask(user,'mill');
 else if(action==='meal'||action==='feed'||action==='feedOne'||action==='treat'||action==='snack')lifeTask(user,'petMeal');
 else if(action==='gather'||action==='gatherAll'||action==='return')lifeTask(user,'islandJob');
 farmExp(user,action,{picked,earned,stars:orderSize,before:earlier,farm});
 recordStep(user,now,0,id,action,index,crop);
 return true
}
