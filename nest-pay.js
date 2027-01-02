import {numbers} from './numbers.js?v=5027aef10d0d';
import {payRate} from './battle-rewards.js?v=5027aef10d0d';
// What Tổ Ấm pays. The lobby reads these, so they stay apart from the big tables.
const gold={unit:'vàng'};
export const nestPay=numbers('nest.pay',{area:'nest',title:'Tổ Ấm · Thưởng'},{
 job:[35,'EXP hoàn thành đơn thiết kế',{unit:'EXP',min:1}],jobGold:[280,'Vàng hoàn thành đơn',gold],star:[10,'EXP mỗi sao',{unit:'EXP',min:1}],starGold:[80,'Vàng mỗi sao',gold],
 guest:[15,'EXP khách ghé mỗi ngày',{unit:'EXP',min:1}],guestPer:[60,'Điểm ấm cúng cho thêm 1 EXP',{unit:'điểm',min:1}],guestMost:[60,'EXP khách ghé nhiều nhất',{unit:'EXP',min:1}],guestGold:[8,'Vàng mỗi EXP khách ghé',gold],
 up:[60,'EXP mỗi lần nâng cấp nhà',{unit:'EXP',min:1}]
});
// The lobby lists this prize too, so its numbers live here and not beside the songs.
export const tune=numbers('nest.tune',{area:'nest',title:'Tổ Ấm · Đánh đàn',note:'Cách chấm nốt khi người chơi tự đánh theo nhịp. Mỗi bài thưởng một lần, khi lần đầu đạt 3 sao ở Đúng nhịp.'},{
 perfect:[90,'Tuyệt khi lệch không quá',{unit:'phần nghìn giây',min:20,max:400}],
 good:[210,'Được khi lệch không quá',{unit:'phần nghìn giây',min:40,max:600}],
 gap:[240,'Hai lần chạm cách nhau ít nhất',{unit:'phần nghìn giây',min:80,max:1000,note:'Nốt dày hơn thì một lần chạm đánh cả cụm.'}],
 fall:[1900,'Nốt rơi từ trên xuống mất',{unit:'phần nghìn giây',min:600,max:6000}],
 stars:[[50,75,92],'Điểm cần có',{unit:'%',min:1,max:100,rising:true,names:['1 sao','2 sao','3 sao']}],
 xp:[[5,10,15],'EXP lần đầu đạt 3 sao',{unit:'EXP',min:1,names:['Bài dễ','Bài vừa','Bài khó']}],
 gold:[[40,80,120],'Vàng lần đầu đạt 3 sao',{unit:'vàng',names:['Bài dễ','Bài vừa','Bài khó']}]
});
payRate(()=>Math.max(nestPay.jobGold/nestPay.job,nestPay.starGold/nestPay.star,nestPay.guestGold));
