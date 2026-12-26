// What every group of farm actions needs: who lives here, paying crops and counting a job.
import {enough} from './farm-rules-store.js?v=0540f5a9dc55';

export const owns=(farm,k)=>farm.hatched.includes(k);

export function record(farm,key){
 farm[key]++;farm.log[key]=(farm.log[key]||0)+1
}

export function spend(farm,uses){
 if(!enough(farm,uses))return false;
 for(const [i,n] of uses)farm.stock[i]-=n;
 return true
}
