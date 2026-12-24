import {numbers} from './numbers.js?v=ea415ef08a57';
import {payRate} from './battle-rewards.js?v=ea415ef08a57';
// What a match of Vườn Hộ Vệ pays. The server checks a save with this table.
const xp={unit:'EXP',min:1},gold={unit:'vàng'},seed={unit:'hạt'};
export const guardPay=numbers('games.guardPay',{area:'games',title:'Vườn Hộ Vệ · Thưởng'},{
 first:[30,'EXP thắng lần đầu',xp],again:[12,'EXP thắng lại',xp],star:[6,'EXP mỗi sao mới',{unit:'EXP'}],
 firstGold:[200,'Vàng thắng lần đầu',gold],againGold:[70,'Vàng thắng lại',gold],starGold:[40,'Vàng mỗi sao mới',gold],
 firstSeeds:[6,'Hạt thắng lần đầu',seed],againSeeds:[2,'Hạt thắng lại',seed],starSeeds:[2,'Hạt mỗi sao mới',seed],
 wave:[4,'EXP mỗi đợt ở Vườn vô tận',xp],waveGold:[25,'Vàng mỗi đợt ở Vườn vô tận',gold],waveSeeds:[.7,'Hạt mỗi đợt ở Vườn vô tận',{unit:'hạt',step:.1}],
 daily:[40,'EXP Thử thách ngày',xp],dailyGold:[300,'Vàng Thử thách ngày',gold],dailySeeds:[10,'Hạt Thử thách ngày',seed],
 extra:[8,'EXP chơi lại Thử thách ngày',xp],extraGold:[40,'Vàng chơi lại Thử thách ngày',gold],
 goal:[30,'EXP mỗi thành tựu',xp],goalGold:[200,'Vàng mỗi thành tựu',gold],goalSeeds:[14,'Hạt mỗi thành tựu',seed],
 lose:[4,'EXP khi thua sau đợt 2',xp],loseGold:[20,'Vàng khi thua sau đợt 2',gold]
});
const p=guardPay;
const rate=(first,again,star,wave,daily,extra,lose,goal)=>()=>Math.max(first()/p.first,again()/p.again,(first()+3*star())/(p.first+3*p.star),(again()+3*star())/(p.again+3*p.star),wave()/p.wave,daily()/p.daily,extra()/p.extra,lose()/p.lose,goal()/p.goal);
payRate(rate(()=>p.firstGold,()=>p.againGold,()=>p.starGold,()=>p.waveGold,()=>p.dailyGold,()=>p.extraGold,()=>p.loseGold,()=>p.goalGold));
// Seeds a save may gain for each point of EXP.
export const seedsPerExp=()=>Math.max(.5,rate(()=>p.firstSeeds,()=>p.againSeeds,()=>p.starSeeds,()=>p.waveSeeds,()=>p.dailySeeds,()=>0,()=>0,()=>p.goalSeeds)());
