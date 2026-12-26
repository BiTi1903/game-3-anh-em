import {table} from './numbers.js?v=eac5bb93b082';
import {petNames} from './pet-names.js?v=eac5bb93b082';

// Permanent milestones. Do not spend completions or invalidate an egg that
// was already paid for when the hatchery requirements changed.
const labels={trips:'Thám hiểm',jobs:'Nhận quà ca làm',delivered:'Giao hàng',awakened:'Pet thức tỉnh'};
const trials={
 12:{trips:3},13:{jobs:5},
 14:{jobs:9,trips:6},15:{delivered:9,trips:8},
 18:{delivered:12,jobs:12},19:{jobs:15,trips:9},
 20:{trips:12,delivered:18},21:{jobs:27,trips:18,awakened:3},
 25:{jobs:8,delivered:6},27:{jobs:18,delivered:15},
 28:{trips:15,jobs:21},29:{trips:23,delivered:30,awakened:5},
 30:{delivered:24,jobs:18,awakened:2},31:{trips:21,jobs:30,awakened:3},
 32:{trips:27,delivered:36,jobs:38,awakened:5},
 33:{trips:30,delivered:39,jobs:42,awakened:5},34:{delivered:27,jobs:24,awakened:2},
 35:{trips:21,jobs:27,awakened:3},36:{trips:27,delivered:38,jobs:39,awakened:5},
 37:{trips:29,delivered:38,jobs:41,awakened:5},38:{trips:26,delivered:35,awakened:5},
 39:{trips:27,jobs:39,awakened:5},40:{delivered:27,jobs:26,awakened:2},
 41:{trips:21,delivered:30,awakened:3},42:{jobs:32,delivered:32,awakened:3}
};
table('pets.trials',{area:'pets',title:'Thử thách trước khi ấp',name:(_,pet)=>petNames[pet]},trials,
 Object.fromEntries(Object.entries(labels).map(([key,label])=>[key,[label]])));
export function trialProgress(farm,pet){
 return Object.entries(trials[pet]||{}).map(([key,goal])=>{
  const value=key==='awakened'?farm.awakened?.length:farm[key];
  return {key,label:labels[key],value:Math.min(goal,value||0),goal}
 })
}
