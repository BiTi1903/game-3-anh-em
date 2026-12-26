import {numbers} from './numbers.js?v=eac5bb93b082';
import {payRate} from './battle-rewards.js?v=eac5bb93b082';
// The corner of the four seasons. Every day a few things of the season lie in
// the yard. Whoever walks over them gets gold and EXP, and the corner of that
// season grows: a peach tree, sunflowers, a Mid-Autumn corner, a snowman.
const xp={unit:'EXP',min:1};
export const finds=numbers('nest.finds',{area:'nest',title:'Tổ Ấm · Góc bốn mùa'},{
 most:[5,'Số món rơi trong sân mỗi ngày',{unit:'món',min:1,max:12}],xp:[4,'EXP mỗi món',xp],all:[20,'EXP thưởng thêm khi nhặt đủ trong ngày',xp],gold:[8,'Vàng mỗi EXP',{unit:'vàng'}],
 grow:[5,'Số món để góc mùa lớn thêm một bậc',{unit:'món',min:1,max:200}]
});
payRate(()=>finds.gold);
export const stages=4;
export const corners={
 xuan:{thing:'nụ đào',name:'Cây đào',steps:['Cây non','Đâm chồi','Trổ nụ','Nở hoa','Nở rộ, treo đèn']},
 ha:{thing:'hạt nắng',name:'Vườn hướng dương',steps:['Mới gieo','Một bông','Ba bông','Năm bông','Cả vườn nở rộ']},
 thu:{thing:'lá phong',name:'Góc Trung Thu',steps:['Đống lá nhỏ','Thêm bí ngô','Thêm rơm','Treo đèn ông sao','Rực rỡ đèn lồng']},
 dong:{thing:'nắm tuyết',name:'Người tuyết',steps:['Ụ tuyết','Có thân','Hai tầng','Có mặt cười','Đội mũ, quàng khăn']}
};
export const cornerIds=Object.keys(corners);
const count=v=>Number.isSafeInteger(v)&&v>0?v:0;
// What a save keeps: the day, which of its things are gone (one bit each) and
// how many of each season were ever found.
export function findsOf(raw){
 const q=raw&&typeof raw==='object'?raw:{};
 return {day:typeof q.day==='string'?q.day.slice(0,10):'',got:count(q.got)%4096,...Object.fromEntries(cornerIds.map(k=>[k,count(q[k])]))}
}
export const foundToday=(f,day)=>f.day===day?Array.from({length:finds.most},(_,i)=>f.got>>i&1).reduce((a,b)=>a+b,0):0;
export const stageOf=(f,season)=>Math.min(stages,Math.floor((f?.[season]||0)/finds.grow));
// Takes the thing number i of today. Returns what it pays, or null.
export function pickUp(f,season,i,day){
 if(!corners[season]||i<0||i>=finds.most)return null;
 if(f.day!==day){f.day=day;f.got=0}
 if(f.got>>i&1)return null;
 const before=stageOf(f,season);f.got|=1<<i;f[season]++;
 const n=foundToday(f,day),done=n===finds.most,earned=finds.xp+(done?finds.all:0),stage=stageOf(f,season);
 return {n,done,xp:earned,gold:earned*finds.gold,stage,grown:stage>before}
}
// The server's check: nothing is lost, and no more is found than days allow.
export function validFinds(now,was){
 if(now===undefined)return true;
 if(!now||typeof now!=='object'||Array.isArray(now)||Object.keys(now).some(k=>k!=='day'&&k!=='got'&&!corners[k]))return false;
 if(typeof now.day!=='string'||!/^(\d{4}-\d\d-\d\d)?$/.test(now.day)||!Number.isInteger(now.got)||now.got<0||now.got>4095)return false;
 const old=findsOf(was);let more=0;
 for(const k of cornerIds){if(!Number.isSafeInteger(now[k])||now[k]<old[k])return false;more+=now[k]-old[k]}
 // A phone may have been offline for days, or still have older numbers.
 const days=!now.day?-1:old.day?Math.max(0,Math.round((Date.parse(now.day)-Date.parse(old.day))/86400000)):30;
 return more<=12*(days+1)
}
