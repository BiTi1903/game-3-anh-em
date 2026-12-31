import {numbers} from './numbers.js?v=d6ecbc5ffe70';
import {petGrade} from './pet-traits.js?v=d6ecbc5ffe70';
import {neededRank} from './aquarium.js?v=d6ecbc5ffe70';
import {requests,trade} from './farm-numbers.js?v=d6ecbc5ffe70';
import {payRate} from './battle-rewards.js?v=d6ecbc5ffe70';

// One character level for the whole game. The first levels come quickly. From
// level 16 on, each level takes 100 EXP. No level needs more EXP than under the
// old flat 100 a level, so nobody dropped a level when this table arrived.
const curve=numbers('hero.levels',{area:'hero',title:'Cấp nhân vật',note:'Tổng EXP để đạt mỗi cấp. Tăng số này thì người chơi có thể tụt cấp.'},{
 early:[[20,50,100,170,250,340,440,550,670,800,940,1080,1230],'EXP để đạt',{unit:'EXP',min:1,rising:true,names:Array.from({length:13},(_,i)=>'Cấp '+(i+2))}],
 later:[100,'Từ cấp 16, mỗi cấp thêm',{unit:'EXP',min:1}],
 fifteen:[1400,'EXP để đạt cấp 15',{unit:'EXP',min:1,note:'Luôn cao hơn cấp 14 ít nhất 1 EXP.'}]
});
const fifteenth=()=>Math.max(curve.early.at(-1)+1,curve.fifteen);
export const expFor=level=>level<2?0:curve.early[level-2]??fifteenth()+curve.later*(level-15);
export function levelOf(xp=0){
 let level=1;
 // Past the table every level costs the same, so start close to the answer.
 if(xp>=expFor(15))level=15+Math.floor((xp-fifteenth())/curve.later);
 while(xp>=expFor(level+1))level++;
 return level
}
export function levelProgress(xp=0){
 const level=levelOf(xp),from=expFor(level);
 return {level,have:xp-from,need:expFor(level+1)-from}
}

// What each finished action pays. Battles keep their own table in
// battle-rewards.js, the kitchen, the maze and the colour game pay on the spot.
const e={unit:'EXP'};
const pay=numbers('hero.exp',{area:'hero',title:'EXP mỗi việc',note:'Trận đấu và các trò nhỏ có bảng riêng trong khu Trò chơi.'},{
 mission:[10,'Xong một nhiệm vụ hôm nay',e],meal:[1,'Cho Pet ăn',e],order:[4,'Giao đơn hàng',e],orderStar:[.5,'Giao đơn: thêm cho mỗi sao của đơn',{...e,step:.1}],guest:[6,'Phục vụ khách ghé vườn',e],
 crate:[8,'Gửi thùng món',e],cargo:[12,'Tàu mây về',e],dish:[2,'Nhận một món nấu xong',e],shift:[4,'Nhận quà ca làm của Pet',e],
 garden:[5,'Nhận quà nhiệm vụ vườn',e],trip:[[10,20,30],'Thám hiểm về',{...e,names:['Đồng cỏ','Đỉnh núi tuyết','Biển mây']}],
 hatch:[[10,20,30,40,50],'Đón Pet',{...e,names:['Thường','Hiếm','Sử thi','Huyền thoại','Thần thoại']}],
 harvest:[0,'Hái một chậu, cộng thêm',e],harvestTime:[120,'Hái cây: 1 EXP cho mỗi khoảng trồng',{time:'s',min:60}],
 fishMeal:[1,'Cho cá ăn',e],fishFound:[[10,20,30,40],'Gặp loài cá mới',{...e,names:['Phổ biến','Hiếm','Sử thi','Thần thoại']}],
 dive:[[8,16,24,32],'Cá lặn biển về',{...e,names:['Rừng tảo','Rạn tím','Vực ánh trăng','Đền sao']}],
 tableWin:[20,'Thắng ván Tiến lên, Bida, Cờ caro online',e],tableLose:[8,'Thua ván Tiến lên, Bida, Cờ caro online',e]
});
export const exp={
 get mission(){return pay.mission},get meal(){return pay.meal},get guest(){return pay.guest},
 get crate(){return pay.crate},get cargo(){return pay.cargo},get dish(){return pay.dish},get shift(){return pay.shift},
 get garden(){return pay.garden},get trip(){return pay.trip},get fishMeal(){return pay.fishMeal},
 order:stars=>pay.order+Math.floor(stars*pay.orderStar),
 hatch:grade=>pay.hatch[grade],get harvestTime(){return pay.harvestTime},
 // The garden points count the minutes of growing. Paying by their total carries
 // the rest of each pot over, so an hour of carrots and an hour of lotus pay alike.
 harvest:(points,earned,pots)=>pay.harvest*pots+Math.floor(points*60/pay.harvestTime)-Math.floor((points-earned)*60/pay.harvestTime),
 fishFound:rank=>pay.fishFound[rank],dive:area=>pay.dive[area],table:won=>won?pay.tableWin:pay.tableLose
};
payRate(()=>Math.max(...requests.map(([,,stars])=>(trade.order+trade.orderStar*stars)/Math.max(1,exp.order(stars)))));
payRate(()=>trade.boat/Math.max(1,exp.cargo));
// The server replays garden and tank steps on a copy without a character.
// Only the player's own profile earns EXP, and it is checked as one total.
export function gainExp(user,amount){
 if(user.look&&amount>0)user.xp=(user.xp||0)+amount
}
// One finished round at a table against other seats.
export function tableExp(user,save,won,toast){
 const amount=exp.table(won);
 gainExp(user,amount);save();toast('Nhân vật +'+amount+' EXP',true)
}
export function farmExp(user,action,{picked,earned,stars,before,farm}){
 let total=picked.length?exp.harvest(farm.harvests,earned,picked.length):0;
 if(action==='meal')total+=exp.meal;
 else if(action==='claim')total+=exp.garden;
 else if(action==='take')total+=exp.dish*(farm.cooked-before.cooked);
 else if(action==='deliver')total+=exp.order(stars);
 else if(action==='customer')total+=exp.guest;
 else if(action==='crate')total+=exp.crate;
 else if(action==='cargo'&&farm.cargoCount>before.cargoCount)total+=exp.cargo;
 else if(action==='gather'||action==='gatherAll')total+=exp.shift*(farm.jobs-before.jobs);
 else if(action==='return')total+=exp.trip[before.route];
 else if(action==='hatch'||action==='openEgg'&&farm.hatched.length>before.pets)total+=exp.hatch(petGrade(farm.hatched.at(-1)));
 gainExp(user,total)
}
// Only the first fish of a species pays, so buying and selling earns nothing.
export function fishExp(user,op,{id,tank,seen,area}){
 if(op==='feed')gainExp(user,exp.fishMeal);
 else if(op==='school')gainExp(user,exp.fishMeal*id);
 else if(op==='return')gainExp(user,exp.dive(area));
 else for(const k of tank.seen)if(!seen.includes(k))gainExp(user,exp.fishFound(neededRank(k)))
}
