import {rareEffort} from './farm-catalog.js?v=046799bbb8cd';

// Permanent milestones. Do not spend completions or invalidate an egg that
// was already paid for when the hatchery requirements changed.
const labels={trips:'Thám hiểm',jobs:'Nhận quà ca làm',delivered:'Giao hàng',awakened:'Pet thức tỉnh'};
// Plain goals. Every pet here is above the lowest grade, so all are raised.
const trials={
 12:{trips:2},13:{jobs:3},
 14:{jobs:6,trips:4},15:{delivered:6,trips:5},
 18:{delivered:8,jobs:8},19:{jobs:10,trips:6},
 20:{trips:8,delivered:12},21:{jobs:18,trips:12,awakened:2},
 25:{jobs:5,delivered:4},27:{jobs:12,delivered:10},
 28:{trips:10,jobs:14},29:{trips:15,delivered:20,awakened:3},
 30:{delivered:16,jobs:12,awakened:1},31:{trips:14,jobs:20,awakened:2},
 32:{trips:18,delivered:24,jobs:25,awakened:3},
 33:{trips:20,delivered:26,jobs:28,awakened:3},34:{delivered:18,jobs:16,awakened:1},
 35:{trips:14,jobs:18,awakened:2},36:{trips:18,delivered:25,jobs:26,awakened:3}
};
export function trialProgress(farm,pet){
 return Object.entries(trials[pet]||{}).map(([key,plain])=>{
  const goal=Math.round(plain*rareEffort);
  const value=key==='awakened'?farm.awakened?.length:farm[key];
  return {key,label:labels[key],value:Math.min(goal,value||0),goal}
 })
}
