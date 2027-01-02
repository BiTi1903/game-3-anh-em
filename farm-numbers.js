import {numbers,table,derive} from './numbers.js?v=5bb69453489a';
import {catalog} from './farm-catalog.js?v=5bb69453489a';
import {decimal} from './format.js?v=5bb69453489a';
// Costs, times and rewards of Đảo Mây and Đảo Pet. farm.js holds the rules
// that use them. The gates, points and seeds are declared beside their rules.
const star={unit:'sao'},food={unit:'phần ăn'},percent={unit:'%',max:100},bond={unit:'thân thiết',max:100};
const ranks=n=>Array.from({length:n},(_,i)=>'Cấp '+(i+1));
const {crops,recipes}=catalog;

export const store=numbers('garden.store',{area:'garden',title:'Kho nông sản & kho phần ăn'},{
 capacity:[24,'Sức chứa ban đầu',{unit:'nông sản',min:1}],perBarn:[12,'Thêm mỗi cấp kho',{unit:'nông sản'}],
 larder:[100,'Phần ăn chứa được ban đầu',{...food,min:1}],larderBarn:[25,'Phần ăn thêm mỗi cấp kho',food],
 cost:[[8,12,17,22,27,32],'Giá nâng kho',{...star,names:ranks(7).slice(1)}]
});
export const oven=numbers('garden.oven',{area:'garden',title:'Lò nấu'},{
 slots:[3,'Ô chờ ban đầu',{unit:'ô',min:1,max:20}],
 cost:[[12,24,36],'Giá nâng lò',{...star,names:ranks(4).slice(1)}],
 fast:[25,'Pet cấp 8 giảm thời gian nấu',{unit:'%',max:95}],least:[3,'Món nhanh nhất cũng mất',{time:'s',min:1}]
});
table('garden.recipes',{area:'garden',title:'Món ở Xưởng',name:r=>r.name},recipes,{
 'uses.0.1':['Số cây thứ nhất',r=>({unit:'cây',min:1,note:crops[r.uses[0][0]].name})],
 'uses.1.1':['Số cây thứ hai',r=>({unit:'cây',min:1,note:crops[r.uses[1]?.[0]]?.name})],
 seconds:['Thời gian nấu',{time:'s',min:1}],food:['Phần ăn nhận được',food]
});
export const press=numbers('garden.press',{area:'garden',title:'Cối ép & mật dâu'},{
 build:[8,'Giá xây cối ép',star],cost:[[10,20],'Giá nâng cối',{...star,min:1,names:['Cấp 2','Cấp 3']}],
 seconds:[[45,35,25],'Thời gian ép',{time:'s',min:1,names:ranks(3)}],
 juice:[[1,1,2],'Nước cốt mỗi mẻ',{min:1,names:ranks(3)}],berries:[2,'Dâu tây mỗi mẻ',{unit:'cây',min:1}],
 carrots:[1,'Cà rốt để nấu mật',{unit:'cây',min:1}],syrup:[5,'Phần ăn khi nấu mật',food]
});

// Permanent rows: an order is found again by its place in this list.
export const requests=[
 ['Bếp Mây',[[0,2]],3],['Quán Gió',[[1,1],[0,1]],5],['Tiệm Bánh',[[2,1]],6],
 ['Hội chợ',[[3,2],[1,1]],8],['Trà Chiều',[[4,1],[0,2]],10],['Lễ hội',[[5,1],[4,1]],14],
 ['Lò bánh',[[6,3]],5],['Quầy nước ép',[[7,1],[1,1]],8],['Nhà chim',[[8,1],[3,2]],13],
 ['Tiệc trà',[[9,1],[4,2]],18],['Bếp hoàng gia',[[10,2],[7,1]],23],['Đền cổ',[[11,1],[9,1]],30]
];
table('garden.requests',{area:'garden',title:'Đơn hàng',name:r=>r[0]},requests,{
 '1.0.1':['Số cây thứ nhất',r=>({unit:'cây',min:1,note:crops[r[1][0][0]].name})],
 '1.1.1':['Số cây thứ hai',r=>({unit:'cây',min:1,note:crops[r[1][1]?.[0]]?.name})],2:['Thưởng',star]
});
export const trade=numbers('garden.trade',{area:'garden',title:'Thưởng giao hàng & khách ghé'},{
 order:[6,'Vàng mỗi đơn hàng',{unit:'vàng'}],orderStar:[3,'Vàng thêm cho mỗi sao của đơn',{unit:'vàng'}],boat:[60,'Vàng mỗi chuyến Tàu mây',{unit:'vàng'}],
 visitor:[[18,21,24],'Vàng khách trả',{unit:'vàng',names:['Bà Mây','Thợ bánh An','Thuyền trưởng Lam']}],
 wants:[2,'Số cây khách cần',{unit:'cây',min:1}],stay:[600,'Khách đổi sau',{time:'s',min:60}],
 crate:[[5,6,7,8,9,10],'Sao mỗi thùng hàng',star],pearls:[[8,12,16,20,24,28],'Ngọc mỗi thùng hàng',{unit:'ngọc'}]
});

// Each shipment reserves only the ingredients for the step being started.
// Completed batches stay on the dock until the owner explicitly sends them.
export const freight=[
 ['Tiệm bánh ven biển',10,'Xay bột',[[6,2]],20,'Nướng bánh dâu',[[1,1],[0,1]],35,4,6,0],
 ['Lễ hội đèn lồng',80,'Ủ nước nho',[[4,2]],40,'Sên kẹo rồng',[[5,1],[3,1]],65,8,10,1],
 ['Đài quan sát',1400,'Sấy đào tiên',[[9,1],[7,1]],80,'Đóng hộp trà hoa',[[8,1],[1,2]],105,13,16,2],
 ['Yến tiệc Vườn Trăng',7500,'Ướp sen',[[11,1],[10,1]],120,'Làm bánh trăng',[[6,2],[9,1]],150,20,24,3]
].map(([name,need,prep,first,t1,pack,second,t2,stars,pearls,seeds])=>({
 name,need,steps:[{name:prep,uses:first,seconds:t1},{name:pack,uses:second,seconds:t2}],stars,pearls,seeds
}));
const cargo=(step,use)=>['Bước '+(step+1)+' · cây thứ '+(use?'hai':'nhất'),o=>({unit:'cây',min:1,note:crops[o.steps[step].uses[use]?.[0]]?.name})];
table('garden.freight',{area:'garden',title:'Tàu mây',name:o=>o.name},freight,{
 need:['Điểm vườn để mở',{unit:'điểm'}],
 'steps.0.uses.0.1':cargo(0,0),'steps.0.uses.1.1':cargo(0,1),'steps.0.seconds':['Thời gian bước 1',{time:'s',min:1}],
 'steps.1.uses.0.1':cargo(1,0),'steps.1.uses.1.1':cargo(1,1),'steps.1.seconds':['Thời gian bước 2',{time:'s',min:1}],
 stars:['Thưởng sao',star],pearls:['Thưởng ngọc',{unit:'ngọc'}],seeds:['Thưởng hạt hiếm',{unit:'hạt'}]
});

export const grow=numbers('garden.grow',{area:'garden',title:'Cây lớn nhanh hơn & tưới nước'},{
 pot:[10,'Mỗi cấp chậu giảm thời gian trồng',{unit:'%',max:30}],potCost:[[3,6,9],'Giá nâng chậu',{...star,names:ranks(3)}],
 hill:[20,'Tầng Đồi Hoa Đào giảm thời gian trồng',{unit:'%',max:90}],drop:[25,'Giọt sương giảm thời gian trồng',{unit:'%',max:90}],
 water:[20,'Tưới giảm thời gian chờ',percent],waterPet:[50,'Tưới khi Pet từ cấp 3',percent],friend:[25,'Bạn tưới giúp giảm thời gian chờ',percent],
 gift:[2,'Quà của bạn',food]
});
export const research=numbers('garden.research',{area:'garden',title:'Nâng giống cây'},{
 cost:[[3,6,10],'Giá',{...star,names:ranks(3)}],crops:[[2,3,4],'Nông sản cùng loại cần có',{unit:'cây',names:ranks(3)}],
 faster:[8,'Mỗi cấp giảm thời gian trồng',{unit:'%',max:30}]
});
export const rare=numbers('garden.rare',{area:'garden',title:'Cây đột biến & giọt sao'},{
 chance:[3.5,'Tỷ lệ cây đột biến',{...percent,step:.1}],rain:[9,'Tỷ lệ khi trời mưa',{...percent,step:.1}],
 stars:[3,'Sao mỗi cây đột biến',star],seeds:[1,'Hạt hiếm mỗi cây đột biến',{unit:'hạt'}],
 brook:[1,'Sao mỗi cây đã tưới ở Suối Băng',star]
});
export const perks=numbers('garden.perks',{area:'garden',title:'Phần ăn cộng thêm khi thu hoạch',note:'Mỗi dòng là số phần ăn nhận thêm sau một khoảng thời gian cây lớn, tính theo dòng đầu tiên.'},{
 seconds:[1800,'Tính mỗi khi cây lớn đủ',{time:'s',min:60}],
 research:[1,'Giống cây cấp 2',food],pet:[1,'Pet chăm vườn cấp 7',food],awake:[2,'Pet chăm vườn đã thức tỉnh',food],
 improved:[1,'Tầng đã nâng cấp',food],autumn:[1,'Tầng Rừng Lá Thu',food],season:[1,'Cây hợp mùa',food],companion:[5,'Pet Thần thoại hái cây ruột',food]
});
// 'n phút' in every text about food added by growing time.
export const perkMinutes=()=>String(Math.round(perks.seconds/6)/10).replace('.',',');
export const speedups=[
 {name:'Tăng tốc 1 phút',short:'1p',seconds:60,stars:3,food:12},
 {name:'Tăng tốc 5 phút',short:'5p',seconds:300,stars:10,food:40},
 {name:'Tăng tốc 10 phút',short:'10p',seconds:600,stars:18,food:70}
];
table('garden.speedups',{area:'garden',title:'Bùa tăng tốc',name:(_,i)=>'Bùa '+(+i+1)},speedups,{
 seconds:['Rút ngắn',{time:'s',min:60}],stars:['Giá bằng sao',star],food:['Giá bằng phần ăn',food]
});
derive(()=>{
 for(const s of speedups){
  const minutes=s.seconds/60;
  s.short=(Number.isInteger(minutes)?minutes:decimal(minutes))+'p';
  s.name='Tăng tốc '+s.short.replace('p',' phút')
 }
});
export const boosts=numbers('garden.boosts',{area:'garden',title:'Giới hạn tăng tốc'},{daily:[10,'Lượt dùng mỗi ngày',{unit:'lượt',min:1,max:999}]});
export const foodTrades=[{food:20,kind:'stars',amount:4},{food:35,kind:'seeds',amount:1},{food:25,kind:'pearls',amount:6}];
const goods={stars:'sao',seeds:'hạt hiếm',pearls:'ngọc cá'};
table('garden.foodTrades',{area:'garden',title:'Đổi phần ăn',name:t=>'Đổi lấy '+goods[t.kind]},foodTrades,{food:['Trả',food],amount:['Nhận']});
derive(()=>{for(const t of foodTrades)t.label='+'+t.amount+' '+goods[t.kind]});
export const land=numbers('garden.land',{area:'garden',title:'Mở thêm hàng chậu & nâng tầng'},{
 row:[[10,15,20,25,30],'Giá mở hàng chậu (nhân với số thứ tự của hàng)',{...star,names:catalog.terraces.map(t=>t[0])}],
 improve:[[6,12,18,24,30],'Giá nâng tầng',{...star,names:catalog.terraces.map(t=>t[0])}]
});

// '#' in a name stands for the goal.
// '@' stands for the garden points of Tàu mây.
const row=r=>r[0].replace('#','…').replace('@','…');
export const story=[
 ['Hái cây đầu tiên','harvests',1,2,2],['Đón Pet đầu tiên','pets',1,2,2],['Làm món ở xưởng','cooked',1,4,3],
 ['Giao hàng','delivered',3,6,5],['Mở # tầng mây','opened',3,8,10],['Ấp # loài Pet','pets',5,10,12],
 ['Thám hiểm thành công','trips',3,12,15],['Nâng kho','barn',2,12,16],['Pet đạt cấp #','best',10,15,20],
 ['Mở vườn sen','opened',5,20,30],['Sưu tập đủ Pet','pets',42,50,65]
];
export const daily=[['Hái nông sản','harvests',6,3,3],['Nướng bánh, nấu món','cooked',2,4,4],['Giao đơn hàng','delivered',2,5,5],['Đi thám hiểm','trips',1,5,4]];
export const milestones=[
 ['Hái 1 ô, đón Pet và cho cá ăn','welcome',3,3,3],
 ['Đạt @ điểm vườn, nuôi 2 Pet và gặp 3 loài cá','keeper',3,7,6],
 ['Giao tàu, nhận quà Pet và lặn biển','voyager',3,12,10],
 ['Nâng cấp # giống cây','varieties',3,5,4],
 ['Nhận quà # ca làm của Pet','jobs',8,7,6],
 ['Sưu tập # loài cá','reef',8,8,7]
];
const top={opened:5,best:10,barn:6,varieties:15};
const pay={3:['Thưởng sao',star],4:['Thưởng phần ăn',food]};
const goal=['Mục tiêu',r=>({min:1,max:top[r[1]]??9999})];
table('garden.story',{area:'garden',title:'Nhiệm vụ một lần',name:row},[...story,...milestones],{
 2:['Mục tiêu',r=>['welcome','keeper','voyager'].includes(r[1])||r[0]==='Sưu tập đủ Pet'?null:goal[1](r)],...pay
});
table('garden.daily',{area:'garden',title:'Nhiệm vụ mỗi ngày',name:row},daily,{2:goal,...pay});

export const growth=numbers('pets.growth',{area:'pets',title:'Pet lớn lên & thức tỉnh',note:'Khi tăng điểm trưởng thành, Pet chưa thức tỉnh có thể lùi về cấp thấp hơn cho tới khi ăn đủ điểm mới. Pet đã thức tỉnh giữ cấp 10.'},{
 levels:[[2,5,9,14,20,28,38,50,65],'Điểm trưởng thành cần có',{unit:'điểm',min:1,rising:true,names:ranks(10).slice(1)}],
 favorite:[5,'Điểm tối đa mỗi bữa món ruột',{unit:'điểm',min:1}],other:[3,'Điểm tối đa mỗi bữa món khác',{unit:'điểm',min:1}],
 evolve:[[5,12,25],'Phần ăn để tiến hóa',{...food,min:1,names:['Lần 1','Lần 2','Lên cấp 10']}],
 awaken:[30,'Giá thức tỉnh',star],awakenDragon:[2,'Thanh long để thức tỉnh',{unit:'cây',min:1}],awakenSun:[1,'Hướng dương để thức tỉnh',{unit:'cây',min:1}],
 seed:[2,'Phần ăn khi đổi 1 hạt hiếm',food]
});
export const levels=[0];
derive(()=>{levels.splice(1,9,...growth.levels)});
export const friendship=numbers('pets.friendship',{area:'pets',title:'Thân thiết với Pet'},{
 favorite:[2,'Ăn món ruột',bond],meal:[1,'Ăn món khác',bond],evolve:[3,'Tiến hóa',bond],
 stroke:[1,'Vuốt ve',bond],play:[3,'Chải lông, tắm, chơi bóng',bond],wait:[30,'Chờ giữa hai lần',{time:'s',min:1}],
 feastFood:[5,'Giá một bữa tiệc',{...food,min:1}],feast:[5,'Bữa tiệc',bond],
 explore:[3,'Dạo đảo mỗi ngày',bond],exploreStars:[2,'Thưởng dạo đảo',star],
 step:[50,'Mỗi phần ăn thêm khi làm việc cần',{...bond,min:1}],
 charms:[[10,20],'Mở phụ kiện',{...bond,names:['Ngọc biển','Vương miện']}]
});
export const routes=[
 {name:'Đồng cỏ',level:2,seconds:144,stars:1,food:1,seeds:1},
 {name:'Đỉnh núi tuyết',level:6,seconds:504,stars:8,food:4,seeds:2},
 {name:'Biển mây',level:9,seconds:1440,stars:24,food:10,seeds:3}
];
table('pets.routes',{area:'pets',title:'Thám hiểm',name:r=>r.name},routes,{
 level:['Cấp Pet cần có',{min:1,max:10}],seconds:['Thời gian đi',{time:'s',min:1}],stars:['Sao',star],food:['Phần ăn',food],seeds:['Hạt hiếm',{unit:'hạt'}]
});
// Each resident has an independent shift. The habitat supplies the cost
// and base rewards. The pet supplies its own level, bonuses and duration.
// Food from one shift, with every bonus, never passes the habitat's cap.
export const habitats=[
 {name:'Đồi Cỏ May',pets:[1,2,3,4,9,22,23,30,34,40,42],crop:0,seconds:72,stars:1,food:1,cap:8},
 {name:'Đầm Vỏ Ốc',pets:[5,8,17,20,24,25,31,35,41],crop:3,seconds:216,stars:4,food:2,cap:10},
 {name:'Nhà Lá Thu',pets:[7,10,11,16,18,26,27,32,36,37,39],crop:4,seconds:360,stars:8,food:3,cap:15},
 {name:'Đài Sao',pets:[6,12,13,14,15,19,21,28,29,33,38],crop:5,seconds:576,stars:12,food:5,cap:24}
];
table('pets.shifts',{area:'pets',title:'Pet làm việc trên đảo',name:h=>h.name},habitats,{
 seconds:['Thời gian mỗi ca',{time:'s',min:1}],stars:['Sao mỗi ca',star],food:['Phần ăn mỗi ca',food],cap:['Phần ăn tối đa mỗi ca',food]
});
export const work=numbers('pets.work',{area:'pets',title:'Thưởng thêm khi làm việc'},{
 faster:[4,'Mỗi cấp Pet giảm thời gian ca',{unit:'%',max:10}],
 foodLevel:[4,'Thêm 1 phần ăn sau mỗi',{unit:'cấp',min:1,max:10}],starLevel:[3,'Thêm 1 sao sau mỗi',{unit:'cấp',min:1,max:10}],
 seedLevel:[5,'Thêm 1 hạt hiếm từ',{unit:'cấp',min:1,max:11,note:'Đặt 11 để tắt.'}],
 kinSpeed:[6,'Giống cha mẹ làm nhanh',{unit:'%',max:90}],kinFood:[1,'Giống cha mẹ thêm phần ăn',food],kinStars:[1,'Giống cha mẹ thêm sao',star],
 gilded:[1,'Pet ánh kim thêm',star]
});
export const mastery=numbers('pets.mastery',{area:'pets',title:'Nâng bậc Pet'},{
 need:[[3,7,10,10],'Cấp Pet cần có',{min:1,max:10,names:ranks(4)}],bond:[[10,20,30,75],'Thân thiết cần có',{...bond,names:ranks(4)}],
 cost:[[6,16,35,60],'Giá',{...star,names:ranks(4)}],food:[[6,18,35,80],'Phần ăn',{...food,names:ranks(4)}],
 speed:[8,'Mỗi bậc giảm thời gian ca',{unit:'%',max:20}],more:[1,'Mỗi bậc thêm phần ăn hoặc sao',{unit:'mỗi ca'}],
 mist:[5,'Pet Sương · mỗi bậc giảm thời gian trồng',{unit:'%',max:20}],cloud:[1,'Pet Mây · mỗi bậc thêm hạt hiếm khi thám hiểm',{unit:'hạt'}],
 fire:[2,'Pet Hỏa Long · mỗi bậc thêm sao khi làm việc',star],sea:[4,'Pet Long Cung · mỗi bậc thêm ngọc khi thám hiểm',{unit:'ngọc'}]
});
export const builds=numbers('pets.builds',{area:'pets',title:'Công trình trên Đảo Pet'},{
 cost:[[12,18,26,35],'Giá xây',{unit:'ngọc',min:1,names:['Nhà riêng','Thác nước','Hang đá','Đèn sao']}],
 upgrade:[50,'Giá mỗi cấp nâng, so với giá xây',{unit:'%',max:1000}],
 bonus:[[1,1,2,1],'Thưởng mỗi cấp',{names:['Nhà riêng (sao)','Thác nước (phần ăn)','Hang đá (phần ăn)','Đèn sao (sao)']}],
 seed:[1,'Hang đá cấp 3 thêm',{unit:'hạt'}]
});
derive(()=>{
 const text=catalog.terraces;
 text[1][1]='Cây chín nhanh hơn '+grow.hill+'%.';
 text[2][1]='Thêm '+perks.autumn+' phần ăn cho mỗi '+perkMinutes()+' phút cây lớn.';
 text[3][1]='Cây được Pet tưới cho thêm '+rare.brook+' sao khi hái.'
});
