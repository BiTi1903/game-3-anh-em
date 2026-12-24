import {numbers} from './numbers.js?v=8c39f1afaf41';
// Gold, gems and gun upgrades outside the clothes shop.
export const purse=numbers('shop.purse',{area:'shop',title:'Vàng & kim cương'},{
 coins:[0,'Vàng lúc tạo tài khoản',{unit:'vàng'}],gems:[30,'Kim cương lúc tạo tài khoản',{unit:'kim cương'}],
 trade:[10,'Mỗi lần đổi, trả',{unit:'kim cương',min:1}],tradeGold:[300,'Mỗi lần đổi, nhận',{unit:'vàng'}],
 code:[10000,'Mã quà tặng',{unit:'vàng'}]
});
export const guns=numbers('shop.guns',{area:'shop',title:'Nâng súng'},{
 cost:[[300,600,900,1200],'Giá lên',{unit:'vàng',names:['Bậc 1','Bậc 2','Bậc 3','Bậc 4']}]
});
