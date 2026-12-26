import {table} from './numbers.js?v=027aefe916fb';
// What a player can buy with real money. The id of a pack is stored in every
// order: add new packs, never rename or reuse an id. A price of 0 takes a pack
// off the shelf. The server reads this table too and alone decides what an
// order costs and gives.
//   first: gems added the first time a player buys that pack
//   days, daily: a card that also gives gems every day
//   once: one for each player
export const packs={
 tanthu:{name:'Gói tân thủ',price:20000,gems:300,first:0,coins:5000,days:0,daily:0,once:true},
 thethang:{name:'Thẻ tháng',price:49000,gems:300,first:0,coins:0,days:30,daily:40},
 kc10:{name:'Vài viên',price:10000,gems:100,first:100,coins:0,days:0,daily:0},
 kc20:{name:'Túi nhỏ',price:20000,gems:210,first:210,coins:0,days:0,daily:0},
 kc50:{name:'Túi đầy',price:50000,gems:550,first:550,coins:0,days:0,daily:0},
 kc100:{name:'Rương gỗ',price:100000,gems:1150,first:1150,coins:0,days:0,daily:0},
 kc200:{name:'Rương bạc',price:200000,gems:2400,first:2400,coins:0,days:0,daily:0},
 kc500:{name:'Kho báu',price:500000,gems:6500,first:6500,coins:0,days:0,daily:0}
};
const gem={unit:'kim cương'},card=p=>p.days?{...gem}:null;
table('shop.topup',{area:'shop',title:'Gói nạp',name:p=>p.name,note:'Người chơi trả bằng tiền thật. Đơn đã tạo giữ giá và quà lúc tạo. Đặt giá 0 để ngừng bán một gói. Tài khoản nhận tiền nằm ở mục Nạp tiền.'},packs,{
 price:['Giá',{unit:'đồng',max:20000000}],gems:['Kim cương nhận ngay',gem],
 first:['Kim cương thêm khi mua gói này lần đầu',p=>p.once||p.days?null:gem],coins:['Vàng kèm theo',{unit:'vàng'}],
 days:['Số ngày của thẻ',p=>p.days?{unit:'ngày',min:1,max:366}:null],daily:['Kim cương mỗi ngày',card]
});
// Banks that SePay can watch, by their Napas number, and how it sees money
// arrive: 1 on the account itself, 2 only on a virtual account that SePay
// opens, 3 the same and not for a personal account.
export const banks={
 970422:['MB Bank',1],970416:['ACB',1],970415:['VietinBank',1],970423:['TPBank',1],970403:['Sacombank',1],
 970432:['VPBank',2],970418:['BIDV',2],970448:['OCB',2],970426:['MSB',2],970452:['KienlongBank',2],970436:['Vietcombank',3]
};
