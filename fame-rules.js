import {numbers} from './numbers.js?v=b9971bc26b04';
import {listPrice,options,retiredKey} from './closet.js?v=b9971bc26b04';
import {matchingSet,tierOfSet,tiers,wearingSet} from './outfit-sets.js?v=b9971bc26b04';
import {money} from './format.js?v=b9971bc26b04';
import {places} from './places.js?v=b9971bc26b04';

// Sảnh Danh Vọng: which boards have a hall, how each one is scored and what
// the page says about it. The Worker ranks with the same file.
export const listed=10;
export const fame=numbers('hero.fame',{area:'hero',title:'Sảnh Danh Vọng',note:'Điểm đẹp = giá món đang mặc + thưởng đủ bộ + tim. Điểm danh vọng cộng từ hạng ở mọi bảng, ba người cao nhất đứng ở sảnh đầu tiên.'},{
 minutes:[5,'Tính lại bảng sau mỗi',{unit:'phút',min:1,max:1440}],
 hearts:[5,'Tim mỗi người được tặng một ngày',{unit:'tim',max:100}],
 days:[7,'Tim được tính trong',{unit:'ngày',min:1,max:60}],
 heartPoints:[5,'Mỗi tim thêm',{unit:'điểm đẹp',max:1000}],
 goldPerPoint:[100,'Giá món đang mặc đổi 1 điểm đẹp',{unit:'vàng',min:1}],
 setPoints:[[5,10,18,28,40,60],'Mặc đủ bộ',{unit:'điểm đẹp',max:10000,names:tiers}],
 rankPoints:[[10,8,7,6,5,4,3,2,1,1],'Điểm danh vọng',{unit:'điểm',max:1000,names:Array.from({length:listed},(_,i)=>'Hạng '+(i+1))}]
});

// One hall each. `hall` is its name as a place, `pose` what the winner does when
// the player has not picked a pose. fame-themes.js holds how each hall looks.
export const boards=[
 {key:'beauty',hall:'Sảnh Nhan Sắc',name:'Đẹp nhất',value:r=>money(r[1])+' điểm đẹp',more:r=>r[2]+' tim',color:0xff74b4,pose:10,
  how:()=>'Giá món đang mặc, thưởng đủ bộ và mỗi tim thêm '+fame.heartPoints+' điểm. Tim tính trong '+fame.days+' ngày.'},
 {key:'closet',hall:'Sảnh Thời Trang',name:'Nhiều trang phục nhất',value:r=>r[1]+' món đồ',more:r=>money(r[2])+' vàng',color:0xa56bff,pose:13,how:()=>'Số món quần áo, tóc, giày, cánh, trang sức đã mua. Bằng nhau xét tổng giá.'},
 {key:'level',hall:'Sảnh Tinh Tú',name:'Cấp cao nhất',value:r=>'Cấp '+r[2],more:r=>money(r[1])+' EXP',color:0x5b7bff,pose:9,how:()=>'Xếp theo tổng EXP.'},
 {key:'pvp',hall:'Sảnh Đấu Trường',name:'Vua đấu trường',value:r=>money(r[1])+' điểm',more:r=>r[2]+' trận thắng',color:0xf2483f,pose:18,how:()=>'Tổng điểm mọi trận đấu với người khác. Bằng nhau xét số trận thắng.'},
 {key:'guard',hall:'Sảnh Hộ Vệ',name:'Hộ vệ kiên cường',value:r=>r[1]+' đợt',more:()=>'Vườn vô tận',color:0x34b968,pose:12,how:()=>'Số đợt trụ được ở Vườn vô tận của Vườn Hộ Vệ.'},
 {key:'kitchen',hall:'Sảnh Bếp Ngọt',name:'Đầu bếp trứ danh',value:r=>money(r[1])+' món',more:()=>'Đã bán ở Bếp',color:0xff8f3d,pose:1,how:()=>'Số món đã bán ở Bếp.'},
 {key:'nest',hall:'Sảnh Tổ Ấm',name:'Nhà thiết kế Tổ Ấm',value:r=>r[1]+' sao',more:r=>'Nhà cấp '+r[2],color:0x2fb8a4,pose:7,how:()=>'Tổng sao của các đơn khách ở Tổ Ấm. Bằng nhau xét cấp nhà.'},
 {key:'farm',hall:'Sảnh '+places.farm,name:'Vua '+places.farm,value:r=>money(r[1])+' điểm',more:r=>r[2]+' đơn',color:0x7dbb2f,pose:2,how:()=>'Điểm vườn. Bằng nhau xét số đơn đã giao.'},
 {key:'pets',hall:'Sảnh '+places.pets,name:'Bạn của Pet',value:r=>r[1]+' Pet',more:r=>'Tổng cấp '+r[2],color:0x7c8cff,pose:11,how:()=>'Số Pet đã có. Bằng nhau xét tổng cấp Pet.'},
 {key:'fish',hall:'Sảnh '+places.fish,name:'Vua '+places.fish,value:r=>r[1]+' loài',more:r=>'Bể cấp '+r[2],color:0x17b4dc,pose:16,how:()=>'Số loài cá đã gặp. Bằng nhau xét cấp bể.'}
];
export const crown={key:'fame',hall:'Sảnh Danh Vọng',name:'Danh vọng nhất',value:r=>r[1]+' điểm',more:r=>r[2]?r[2]+' lần đứng đầu':'',color:0xf0a92c,pose:13,
 how:()=>'Vào '+listed+' hạng đầu của bảng nào cũng được cộng điểm: hạng nhất '+fame.rankPoints[0]+' điểm, hạng nhì '+fame.rankPoints[1]+' điểm, hạng ba '+fame.rankPoints[2]+' điểm.'};

// Clothes that were bought: what the shop sells today, each piece once.
const priced=key=>{
 const m=/^(\d+):(\d+)$/.exec(key);
 return m&&!retiredKey(key)&&options[m[1]-7]?.list[m[2]]?listPrice(+m[1],+m[2]):0
};
export function closetOf(purchases){
 let count=0,worth=0;
 for(const key of new Set(Array.isArray(purchases)?purchases:[])){
  const price=typeof key==='string'?priced(key):0;
  if(price){count++;worth+=price}
 }
 return [count,worth]
}
// The clothes somebody wears now. Prices are the ones in the code, so a sale
// does not move the board.
export function beautyOf(hero,look){
 let worth=0;
 for(const {slot} of options)if(slot!==32)worth+=listPrice(slot,look[slot]);
 const set=wearingSet(look)?matchingSet(hero,21,look[21]):-1;
 return Math.floor(worth/fame.goldPerPoint)+(set<0?0:fame.setPoints[tierOfSet(set,hero)])
}
