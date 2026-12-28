import {numbers} from './numbers.js?v=4d1a19b6e784';
import {farmDay} from './farm-rules-day.js?v=4d1a19b6e784';

// Nhà đẹp: guests leave a heart, and every Monday in Vietnam the count starts
// again. The Worker counts with the same file. Hearts pay nothing.
export const hearts=numbers('nest.hearts',{area:'nest',title:'Tổ Ấm · Nhà đẹp trong tuần',note:'Mỗi người thả một tim cho một nhà trong một tuần. Tim chỉ để xếp hạng, không có thưởng.'},{
 daily:[10,'Tim mỗi người được thả một ngày',{unit:'tim',max:100}],
 listed:[20,'Số nhà hiện trong bảng xếp hạng',{unit:'nhà',min:3,max:50}]
});
// Weeks are numbered. farmDay 4 was a Monday.
export const weekOf=now=>Math.floor((farmDay(now)+3)/7);
export const daysLeft=now=>(weekOf(now)+1)*7-3-farmDay(now);
