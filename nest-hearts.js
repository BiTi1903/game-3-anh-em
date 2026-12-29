import {numbers} from './numbers.js?v=0ab269fc483d';
import {farmDay} from './farm-rules-day.js?v=0ab269fc483d';

// Nhà đẹp: guests leave a heart, and every Monday in Vietnam the count starts
// again. The Worker counts with the same file. Hearts pay nothing, but the
// first three homes wear a cup on their name plate for the week after.
export const hearts=numbers('nest.hearts',{area:'nest',title:'Tổ Ấm · Nhà đẹp trong tuần',note:'Mỗi người thả một tim cho một nhà trong một tuần. Tim để xếp hạng, ba nhà đứng đầu đeo cúp trên bảng tên suốt tuần sau.'},{
 daily:[10,'Tim mỗi người được thả một ngày',{unit:'tim',max:100}],
 listed:[20,'Số nhà hiện trong bảng xếp hạng',{unit:'nhà',min:3,max:50}]
});
export const medals=3;
// Weeks are numbered. farmDay 4 was a Monday.
export const weekOf=now=>Math.floor((farmDay(now)+3)/7);
export const daysLeft=now=>(weekOf(now)+1)*7-3-farmDay(now);
