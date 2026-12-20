import {aquarium,care} from './aquarium.js?v=8dd2139d2fd3';
import {gardenState} from './farm.js?v=8dd2139d2fd3';
import {recordStep,drawFor} from './activity.js?v=8dd2139d2fd3';

export function fishAction(user,op,id,args={},now=Date.now()){
 const tank=user.aquarium??=aquarium({},now);
 const farm=op==='survey'?user.farm||gardenState():args.rich?user.farm:null;
 if(args.rich&&!farm)return false;
 if(!care(tank,op,id,now,{...args,farm,random:drawFor(user)}))return false;
 if(op==='survey')user.farm=farm;
 recordStep(user,now,1,op,id,args);
 return true
}
