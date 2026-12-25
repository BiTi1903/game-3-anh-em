import {numbers} from './numbers.js?v=777867e9d46d';

// The same rules drive the score panel, solo play and durable online payouts.
const xp={unit:'EXP',min:1},gold={unit:'vàng'};
export const bloomXp=numbers('games.bloomPay',{area:'games',title:'Bom Hoa · Thưởng một trận'},{
 win:[35,'Thắng',xp],draw:[20,'Hòa',xp],lose:[12,'Thua',xp],gold:[4,'Vàng cho mỗi EXP nhận được',gold]
});
export const arenaXp=numbers('games.arenaPay',{area:'games',title:'Đấu súng · Thưởng một trận'},{
 xp:[60,'EXP mỗi trận',xp],xpKill:[5,'EXP mỗi lần hạ',{unit:'EXP'}],xpWin:[25,'EXP thêm khi thắng',{unit:'EXP'}],
 gold:[140,'Vàng mỗi trận',gold],goldKill:[30,'Vàng mỗi lần hạ',gold],goldWin:[100,'Vàng thêm khi thắng',gold]
});
export const mazePay=numbers('games.mazePay',{area:'games',title:'Mê cung · Thưởng'},{
 xp:[25,'EXP khi thoát',xp],xpLose:[5,'EXP khi về sau',xp],gold:[80,'Vàng khi thoát',gold],goldLevel:[10,'Vàng thêm mỗi cấp vườn',gold],
 goldRace:[210,'Vàng khi thắng cuộc đua',gold],goldLose:[25,'Vàng khi về sau',gold]
});
export const colorPay=numbers('games.colorPay',{area:'games',title:'Tìm màu · Thưởng mỗi màn'},{
 xp:[8,'EXP màn mới vượt qua lần đầu',xp],gold:[15,'Vàng màn mới',gold],goldLevel:[8,'Vàng thêm mỗi màn, màn mới',gold],
 xpAgain:[3,'EXP màn đã từng qua',xp],goldAgain:[8,'Vàng màn đã từng qua',gold]
});
export const kitchenPay=numbers('games.kitchenPay',{area:'games',title:'Bếp · Thưởng một món'},{
 gold:[38,'Vàng mỗi sao',gold],from:[3,'Trả vàng từ',{unit:'sao',min:1,max:5}],xp:[5,'EXP mỗi sao',xp],
 streak:[25,'Vàng thêm mỗi món liên tiếp từ 4 sao',gold],streakMax:[100,'Vàng thêm tối đa',gold],streakXp:[5,'EXP thêm khi có chuỗi',{unit:'EXP'}]
});
const bloom=bloomXp,arena=arenaXp;
export function battleReward(kind,player,winner){
 const won=winner===player.id;
 if(kind==='bloom'){
  const xp=winner<0?bloom.draw:won?bloom.win:bloom.lose;
  return {xp,coins:xp*bloom.gold,rounds:1}
 }
 const kills=player.k,win=Number(won&&kills>0);
 return {xp:arena.xp+arena.xpKill*kills+arena.xpWin*win,coins:arena.gold+arena.goldKill*kills+arena.goldWin*win,rounds:1,kills,wins:win,duelWins:win}
}
export const mazeReward=(win,race,level)=>win?{xp:mazePay.xp,coins:race?mazePay.goldRace:mazePay.gold+mazePay.goldLevel*level}:{xp:mazePay.xpLose,coins:mazePay.goldLose};
// Only a level beyond the player's record pays in full. The first levels take a
// few seconds each, so paying them again made this game worth three others.
export const colorReward=(level,best=0)=>level>best?{xp:colorPay.xp,coins:colorPay.gold+colorPay.goldLevel*level}:{xp:colorPay.xpAgain,coins:colorPay.goldAgain};

// The server checks a save by the gold it may hold for the EXP it gained. The
// limit follows the rewards above, so a raise here is not taken for cheating.
export const cheat=numbers('hero.limits',{area:'hero',title:'Giới hạn chống gian lận',note:'Bản lưu vượt các mức này bị máy chủ từ chối. Chỉ tăng khi bạn đã tăng thưởng rất nhiều.'},{
 gold:[9,'Vàng tối đa cho mỗi EXP',{unit:'vàng',min:1}],start:[3000,'EXP nhận được ngay lúc đầu',{unit:'EXP',min:100}],
 perSecond:[5,'EXP nhận thêm mỗi giây',{unit:'EXP',min:1}],max:[20000,'EXP tối đa mỗi lần lưu',{unit:'EXP',min:100}]
});
const rates=[
 ()=>bloom.gold,()=>arena.gold/arena.xp,()=>arena.goldKill/Math.max(1,arena.xpKill),()=>(arena.gold+arena.goldWin)/(arena.xp+arena.xpWin),
 ()=>(arena.gold+3*arena.goldKill+arena.goldWin)/(arena.xp+3*arena.xpKill+arena.xpWin),
 ()=>(mazePay.gold+10*mazePay.goldLevel)/mazePay.xp,()=>mazePay.goldRace/mazePay.xp,()=>mazePay.goldLose/mazePay.xpLose,
 ()=>colorPay.goldAgain/colorPay.xpAgain,
 ()=>(kitchenPay.gold*kitchenPay.from+kitchenPay.streakMax)/(kitchenPay.xp*kitchenPay.from),()=>kitchenPay.gold/kitchenPay.xp
];
export const payRate=fn=>rates.push(fn);
export const goldPerExp=()=>Math.max(cheat.gold,...rates.map(rate=>rate()));
