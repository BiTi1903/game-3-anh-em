import {numbers} from './numbers.js?v=87f95fef1d42';
import {payRate} from './battle-rewards.js?v=87f95fef1d42';
// What Tổ Ấm pays. The lobby reads these, so they stay apart from the big tables.
const gold={unit:'vàng'};
export const nestPay=numbers('nest.pay',{area:'nest',title:'Tổ Ấm · Thưởng'},{
 job:[35,'EXP hoàn thành đơn thiết kế',{unit:'EXP',min:1}],jobGold:[280,'Vàng hoàn thành đơn',gold],star:[10,'EXP mỗi sao',{unit:'EXP',min:1}],starGold:[80,'Vàng mỗi sao',gold],
 guest:[15,'EXP khách ghé mỗi ngày',{unit:'EXP',min:1}],guestPer:[60,'Điểm ấm cúng cho thêm 1 EXP',{unit:'điểm',min:1}],guestMost:[60,'EXP khách ghé nhiều nhất',{unit:'EXP',min:1}],guestGold:[8,'Vàng mỗi EXP khách ghé',gold],
 up:[60,'EXP mỗi lần nâng cấp nhà',{unit:'EXP',min:1}]
});
payRate(()=>Math.max(nestPay.jobGold/nestPay.job,nestPay.starGold/nestPay.star,nestPay.guestGold));
