import {numbers} from './numbers.js?v=efdc162e0c78';
import {money} from './format.js?v=efdc162e0c78';
import {places} from './places.js?v=efdc162e0c78';

// Sảnh Danh Vọng: which boards have a hall, how each one is scored and what
// the page says about it. The Worker ranks with the same file.
export const listed=10;
export const ladderSize=500;
export const fame=numbers('hero.fame',{area:'hero',title:'Sảnh Danh Vọng',note:'Bốn bảng độc lập cho Đảo Mây, Đảo Pet, Đảo San Hô và Tổ Ấm. Tim chỉ để cổ vũ.'},{
 minutes:[5,'Tính lại bảng sau mỗi',{unit:'phút',min:1,max:1440}],
 hearts:[5,'Tim mỗi người được tặng một ngày',{unit:'tim',max:100}],
 days:[7,'Hiện số tim nhận trong',{unit:'ngày',min:1,max:60}]
});

// One hall each. `hall` is its name as a place, `pose` what the winner does when
// the player has not picked a pose. fame-themes.js holds how each hall looks.
export const boards=[
 {key:'farm',hall:'Sảnh '+places.farm,name:'Vua '+places.farm,value:r=>money(r[1])+' điểm',more:r=>money(r[2])+' đơn',color:0x7dbb2f,pose:2,how:()=>'Điểm vườn. Bằng nhau xét số đơn đã giao.'},
 {key:'pets',hall:'Sảnh '+places.pets,name:'Bạn của Pet',value:r=>r[1]+' Pet',more:r=>'Tổng cấp '+r[2],color:0x7c8cff,pose:11,how:()=>'Số Pet đã có. Bằng nhau xét tổng cấp Pet.'},
 {key:'fish',hall:'Sảnh '+places.fish,name:'Vua '+places.fish,value:r=>r[1]+' loài',more:r=>'Bể cấp '+r[2],color:0x17b4dc,pose:16,how:()=>'Số loài cá đã gặp. Bằng nhau xét cấp bể.'},
 {key:'nest',hall:'Sảnh Tổ Ấm',name:'Nhà thiết kế Tổ Ấm',value:r=>money(r[1])+' sao',more:r=>'Nhà cấp '+r[2],color:0x2fb8a4,pose:7,how:()=>'Tổng sao của các đơn khách ở Tổ Ấm. Bằng nhau xét cấp nhà.'}
];
