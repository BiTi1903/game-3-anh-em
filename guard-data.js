import {numbers,table,derive} from './numbers.js?v=1129b769aa87';
// Vườn Hộ Vệ: everything that is a number or a name. The rules read this file,
// the screens only show it. Distances are in beds, times in seconds.
export const cols=8,rows=5;

// The index is the crop's permanent id on Đảo Mây, so art/fruit-<id>.webp fits.
// `after` is the level (counted from 0) whose first win unlocks the plant.
export const plants=[
 {name:'Cà rốt',role:'Bắn thẳng',kind:'shot',cost:100,cool:5,hp:300,dmg:20,every:1.4,after:-1,
  text:'Phóng cà rốt con dọc theo làn.',star:'Bắn liên tục trong 4 giây.'},
 {name:'Dâu tây',role:'Làm chậm',kind:'frost',cost:150,cool:7,hp:300,dmg:18,every:1.5,after:2,
  text:'Hạt dâu lạnh làm quái đi chậm một nửa.',star:'Bắn liên tục trong 4 giây.'},
 {name:'Bí vàng',role:'Chắn đường',kind:'wall',cost:50,cool:16,hp:2400,after:0,
  text:'Vỏ dày, giữ quái ở phía trước.',star:'Hồi đầy và mọc thêm một lớp vỏ.'},
 {name:'Bắp',role:'Bắn nhanh',kind:'corn',cost:200,cool:8,hp:300,dmg:13,every:1.5,after:6,
  text:'Mỗi lượt nổ bốn hạt bắp liền nhau.',star:'Bắn liên tục trong 4 giây.'},
 {name:'Nho tím',role:'Nảy làn',kind:'bounce',cost:175,cool:8,hp:300,dmg:28,every:1.6,after:8,
  text:'Quả nho trúng một quái rồi nảy sang làn bên cạnh.',star:'Bắn liên tục trong 4 giây.'},
 {name:'Thanh long',role:'Phun lửa gần',kind:'fire',cost:175,cool:8,hp:420,dmg:27,every:.8,range:2.7,after:10,
  text:'Đốt mọi quái trong ba ô trước mặt, xuyên qua khiên.',star:'Lửa quét hết cả làn.'},
 {name:'Lúa mì',role:'Bẫy mặt đất',kind:'thorn',cost:75,cool:9,hp:300,dmg:17,every:.7,after:3,
  text:'Quái giẫm lên bị thương và chậm lại. Chỉ quái khổng lồ phá được.',star:'Gai mọc khắp làn.'},
 {name:'Táo đỏ',role:'Nổ một lần',kind:'bomb',cost:150,cool:28,hp:300,dmg:1100,after:1,
  text:'Nổ tung ba làn xung quanh sau một giây.'},
 {name:'Hướng dương',role:'Tạo nắng',kind:'sun',cost:50,cool:5,hp:260,sun:25,every:11,after:-1,
  text:'Tạo 25 nắng mỗi 11 giây.',star:'Cho ngay 150 nắng.'},
 {name:'Đào tiên',role:'Hồi máu',kind:'heal',cost:100,cool:12,hp:360,dmg:75,every:3,after:15,
  text:'Hồi máu cho chín ô xung quanh.',star:'Hồi đầy cả vườn.'},
 {name:'Việt quất',role:'Ném vòng cung',kind:'lob',cost:200,cool:9,hp:300,dmg:52,every:2.5,after:12,
  text:'Ném qua đầu khiên, nổ lan một ô.',star:'Rải đạn xuống tám quái.'},
 {name:'Sen trắng',role:'Đẩy lùi',kind:'gust',cost:125,cool:12,hp:420,dmg:12,every:5,range:2.6,after:20,
  text:'Thổi quái ở ba làn lùi lại và làm rơi quái bay.',star:'Thổi lùi cả vườn.'},
 {name:'Dâu tinh tú',role:'Tự tìm quái',kind:'homing',cost:225,cool:9,hp:300,dmg:27,every:1.25,after:25,
  text:'Sao bay tới quái gần nhà nhất ở mọi làn.',star:'Bắn liên tục trong 4 giây.'},
 {name:'Sen nguyệt',role:'Ru ngủ',kind:'sleep',cost:100,cool:10,hp:300,sun:15,every:8,range:5,after:31,
  text:'Ru quái đầu làn ngủ 3,5 giây và cho 15 nắng.',star:'Ru ngủ cả vườn 4 giây.'},
 {name:'Quả phượng',role:'Tia xuyên làn',kind:'beam',cost:325,cool:14,hp:360,dmg:95,every:2.8,after:36,
  text:'Tia lửa xuyên hết làn. Hồi sinh một lần khi bị ăn.',star:'Tia lửa quét ba làn.'}
];
for(const p of plants)p.open=p.after+1;
const winsNeeded={min:0,max:80,note:'Số màn đã thắng. Số 0 là có sẵn.'};
table('games.guardPlants',{area:'games',title:'Vườn Hộ Vệ · Cây',name:p=>p.name},plants,{
 open:['Mở khi thắng',{unit:'màn',...winsNeeded}],cost:['Giá nắng',{unit:'nắng'}],cool:['Hồi thẻ',{time:'s',step:.1}],hp:['Máu',{min:1}],
 dmg:[p=>p.kind==='heal'?'Hồi máu':'Sát thương',{}],every:['Mỗi đòn cách nhau',{time:'s',min:.1,step:.05}],range:['Tầm',{unit:'ô',step:.1,max:8}],sun:['Nắng tạo ra',{unit:'nắng'}]
});
export const field=numbers('games.guardField',{area:'games',title:'Vườn Hộ Vệ · Luật chơi'},{
 star:[[1,2.15,3.5],'Sức mạnh cây',{unit:'lần',step:.05,names:['1 sao','2 sao','3 sao']}],
 health:[[1,1.9,2.9],'Máu cây',{unit:'lần',step:.05,min:.1,names:['1 sao','2 sao','3 sao']}],
 price:[[6,12,22,36,54,76,100],'Giá nâng cây',{unit:'hạt',min:1,names:['Cấp 2','Cấp 3','Cấp 4','Cấp 5','Cấp 6','Cấp 7','Cấp 8']}],power:[12,'Mỗi cấp nâng làm cây mạnh thêm',{unit:'%',max:1000}],
 sun:[150,'Nắng lúc bắt đầu',{unit:'nắng'}],sunNight:[400,'Nắng lúc bắt đầu ở Vườn Trăng',{unit:'nắng'}],sunBoss:[400,'Nắng lúc đấu trùm',{unit:'nắng'}],sunEndless:[200,'Nắng lúc vào Vườn vô tận',{unit:'nắng'}],
 sunStock:[1100,'Nắng ở màn Kho nắng',{unit:'nắng'}],sunStockLate:[1600,'Nắng ở màn Kho nắng về sau',{unit:'nắng'}],
 drop:[25,'Mỗi giọt nắng rơi',{unit:'nắng'}],dropEvery:[7.5,'Nắng rơi mỗi',{time:'s',min:.5,step:.5}],dig:[50,'Giá dọn gốc cây',{unit:'nắng'}],
 pet:[42,'Kỹ năng Pet hồi sau',{time:'s',min:1}],lost:[3,'Được 3 sao khi mất không quá',{unit:'cây',max:40}],
 gift:[150,'Giọt sao cho Hướng dương',{unit:'nắng'}],
 blossom:[35,'Ô hoa giúp cây ra đòn nhanh hơn',{unit:'%',max:500}],ice:[35,'Băng trơn làm quái đi nhanh hơn',{unit:'%',max:500}],
 world:[10,'Quái mạnh thêm mỗi vườn',{unit:'%',max:500}],
 tideDry:[20,'Bãi Biển · nước rút trong',{time:'s',min:3}],tideWet:[11,'Bãi Biển · nước dâng trong',{time:'s',min:1}],tideSlow:[45,'Bãi Biển · cây ngập ra đòn chậm đi',{unit:'%',max:100}],tideSwim:[25,'Bãi Biển · quái bơi nhanh hơn',{unit:'%',max:500}],
 ventEvery:[13,'Núi Lửa · miệng lửa phun mỗi',{time:'s',min:4}],ventFoe:[420,'Núi Lửa · lửa đốt quái',{unit:'máu'}],ventPlant:[130,'Núi Lửa · lửa đốt cây',{unit:'máu'}],
 windEvery:[15,'Lâu Đài Mây · gió nổi mỗi',{time:'s',min:3}],windLast:[6,'Lâu Đài Mây · mỗi cơn gió kéo dài',{time:'s',min:1}],windPower:[40,'Lâu Đài Mây · gió đổi tốc độ quái',{unit:'%',max:95}],
 eliteHealth:[80,'Quái tinh anh có thêm máu',{unit:'%',max:1000}],eliteSpeed:[45,'Quái tinh anh nhanh nhẹn đi nhanh hơn',{unit:'%',max:500}],eliteFrom:[11,'Quái tinh anh xuất hiện từ màn',{unit:'màn',min:1,max:80}],
 hardHealth:[45,'Chế độ Khó · quái thêm máu',{unit:'%',max:1000}],hardCrowd:[25,'Chế độ Khó · quái đông hơn',{unit:'%',max:500}],
 flower:[2000,'Giữ hoa · máu mỗi bông hoa quý',{unit:'máu',min:1}],whackTime:[50,'Đuổi chuột · thời gian một màn',{time:'s',min:10,max:300}],whackLives:[8,'Đuổi chuột · số củ được mất',{unit:'củ',min:1,max:20}],fog:[4,'Sương mù · số cột bị che',{unit:'cột',max:7}],
 warn:[2,'Trùm nhắm ô trước khi ra đòn',{time:'s',step:.25,max:10}],rage:[45,'Trùm nổi giận khi máu còn dưới',{unit:'%',max:100}],windWarn:[5,'Lâu Đài Mây · báo trước hướng gió',{time:'s',max:60}],
 shelter:[8,'Pet che chở cặp cây trong',{time:'s',step:.5}],runners:[3,'Màn 8-1 · số Chạy Bộ theo gió xuôi',{unit:'con',max:10}]
});
export const magic=numbers('games.guardMagic',{area:'games',title:'Vườn Hộ Vệ · Phép ở Vườn vô tận'},{
 dmg:[20,'Quả chín mọng · sát thương thêm',{unit:'%',max:1000}],hp:[25,'Vỏ dày · máu thêm',{unit:'%',max:1000}],sun:[25,'Trời trong · nắng thêm',{unit:'%',max:1000}],
 cool:[18,'Tay nhanh · hồi thẻ nhanh hơn',{unit:'%',max:95}],pet:[25,'Pet hăng hái · hồi nhanh hơn',{unit:'%',max:95}],bag:[400,'Túi nắng lớn',{unit:'nắng'}]
});
// Replanting the same crop on a bed raises it to two, then three stars.
export const starPower=[0],starHealth=[0];
// Permanent upgrades, bought with seeds.
export const topLevel=8,upgradeCost=[0];
export const levelPower=n=>1+field.power/100*((n||1)-1);

// Four plants learn two other shapes, one plant after each of the bosses of
// gardens 5 to 8. The player picks a shape for free before a match, and each one
// gives something up. Percentages are of the plant's own number. Two rows per
// plant: a row's place is its permanent code, so new ones go at the end.
export const forms=[
 {plant:11,name:'Sen Bão',dmg:100,every:100,hp:100,cool:100,push:180,lanes:1},
 {plant:11,name:'Sen Sương',dmg:60,every:100,hp:100,cool:100,push:50,lanes:3,slow:2.5},
 {plant:0,name:'Cà Rốt Xiên',dmg:100,every:115,hp:100,cool:100,pierce:75},
 {plant:0,name:'Cà Rốt Liên Thanh',dmg:90,every:60,hp:100,cool:100,range:4.5},
 {plant:2,name:'Bí Gai',dmg:100,every:100,hp:70,cool:100,spike:45},
 {plant:2,name:'Bí Đá',dmg:100,every:100,hp:160,cool:150},
 {plant:14,name:'Phượng Xòe',dmg:45,every:100,hp:100,cool:100,lanes:3},
 {plant:14,name:'Phượng Rực',dmg:190,every:160,hp:100,cool:100,lanes:1}
];
const part={unit:'%',min:1,max:1000};
table('games.guardForms',{area:'games',title:'Vườn Hộ Vệ · Dạng của cây',name:f=>f.name},forms,{
 dmg:[f=>f.plant===2?null:'Sát thương so với dạng gốc',f=>f.plant===2?null:part],every:['Thời gian giữa hai đòn so với dạng gốc',f=>f.plant===2?null:part],
 hp:['Máu so với dạng gốc',part],cool:['Thời gian hồi thẻ so với dạng gốc',part],push:['Sức đẩy so với dạng gốc',part],slow:['Làm chậm trong',{time:'s',step:.5,max:30}],
 pierce:['Sát thương lên quái thứ hai',{unit:'%',max:100}],range:['Chỉ bắn khi quái cách không quá',{unit:'ô',min:1,max:8,step:.5}],spike:['Quái cắn bị đau mỗi cú',{unit:'máu',max:5000}]
});
export const {goals:formGoals}=numbers('games.guardFormGoals',{area:'games',title:'Vườn Hộ Vệ · Mở dạng của cây'},{
 goals:[[50,60,70,80],'Số màn thắng để mở',{unit:'màn',max:80,names:['Sen trắng','Cà rốt','Bí vàng','Quả phượng']}]
});
// What winning a level gives for the first time: a plant, a charm or two shapes.
export const prizesAt=level=>[
 ...plants.flatMap((p,plant)=>p.after===level?[{plant,name:p.name}]:[]),
 ...charms.flatMap((c,charm)=>c.open===level+1?[{charm,name:c.name}]:[]),
 ...formGoals.flatMap((n,i)=>n===level+1?[{plant:forms[i*2].plant,shapes:true,name:'2 dạng '+plants[forms[i*2].plant].name}]:[])
];

// `cost` is what one of them takes from a wave's budget.
export const foes={
 nibble:{name:'Bụng Đói',hp:190,speed:.235,bite:75,cost:1,from:0,text:'Lững thững đi tìm rau quả để ăn.'},
 pot:{name:'Đội Nồi',hp:190,armor:340,speed:.225,bite:75,cost:2.2,from:1,text:'Chiếc nồi trên đầu đỡ được rất nhiều đòn.'},
 dash:{name:'Chạy Bộ',hp:165,speed:.5,bite:75,cost:2,from:3,text:'Chạy nhanh gấp đôi. Đặt vật chắn sớm.'},
 shield:{name:'Khiên Gỗ',hp:210,shield:520,speed:.21,bite:75,cost:3.4,from:5,text:'Khiên chặn đạn bay thẳng. Dùng lửa, bẫy hoặc Việt quất.'},
 frog:{name:'Ếch Nhảy',hp:270,speed:.31,bite:75,cost:2.8,from:7,text:'Nhảy qua cây đầu tiên nó gặp.'},
 balloon:{name:'Bóng Bay',hp:230,speed:.27,fly:true,bite:75,cost:2.8,from:10,text:'Bay qua đầu mọi cây. Bắn rơi hoặc dùng Sen trắng.'},
 slime:{name:'Mẹ Bầy',hp:360,speed:.2,bite:75,cost:3.4,from:13,text:'Khi gục sẽ tách ra ba con nhỏ.'},
 mini:{name:'Bé Con',hp:75,speed:.33,bite:45,cost:.6,from:99,small:true,text:'Bé nhưng ham ăn, thường đi cả đàn.'},
 medic:{name:'Thầy Lang',hp:280,speed:.22,bite:60,cost:3.2,from:16,text:'Hồi máu cho quái đứng gần. Hạ nó trước.'},
 mole:{name:'Chuột Chũi',hp:270,speed:.23,bite:80,cost:3.2,from:20,text:'Đào hầm qua hàng trước rồi trồi lên giữa vườn.'},
 drum:{name:'Trống Trận',hp:320,speed:.21,bite:70,cost:3.4,from:23,text:'Tiếng trống làm quái ở ba làn đi nhanh hơn.'},
 giant:{name:'Khổng Lồ',hp:2500,speed:.125,bite:0,cost:12,from:26,big:true,text:'Đập bẹp cây chỉ bằng một cú. Đừng để nó tới gần.'},
 mud:{name:'Ném Bùn',hp:260,speed:.22,bite:75,cost:3.4,from:30,text:'Đứng từ xa ném bùn vào cây gần nhất.'},
 crab:{name:'Cua Băng',hp:330,armor:240,speed:.22,bite:80,cost:3.8,from:33,cold:true,text:'Không sợ lạnh. Khi gục làm đóng băng cây bên cạnh.'},
 ghost:{name:'Bóng Mờ',hp:270,speed:.25,bite:75,cost:3.8,from:41,text:'Đạn thẳng bay xuyên qua cho tới khi nó vào nửa vườn.'},
 puffer:{name:'Cá Nóc',hp:320,speed:.24,bite:75,cost:3,from:50,text:'Gục là nổ, làm đau mọi cây đứng cạnh. Hạ nó từ xa.'},
 snail:{name:'Ốc Mượn Hồn',hp:460,speed:.18,bite:70,cost:3.8,from:52,text:'Gần gục thì rút vào vỏ vài giây, đạn thẳng không làm gì được.'},
 thief:{name:'Khỉ Trộm Nắng',hp:260,speed:.4,bite:60,cost:3.4,from:55,text:'Vừa chạy vừa lấy trộm nắng. Hạ được thì lấy lại hết.'},
 ember:{name:'Nhím Lửa',hp:380,speed:.24,bite:115,cost:4,from:60,hot:true,text:'Không sợ lửa nhưng rất sợ lạnh. Ăn cây nhanh hơn quái khác.'},
 bear:{name:'Gấu Ngủ Gật',hp:760,speed:.15,bite:90,cost:4.4,from:63,text:'Đi rất chậm. Bị đau quá nửa thì tỉnh giấc và lao tới.'},
 witch:{name:'Phù Thủy Mây',hp:330,speed:.2,bite:60,cost:4.2,from:70,text:'Ru cây gần nhất trong làn ngủ thiếp đi.'},
 kite:{name:'Diều Thả Lính',hp:280,speed:.36,fly:true,bite:0,cost:4,from:73,text:'Bay vào giữa vườn, thả ba Bé Con rồi bay mất. Bắn rơi trước khi nó tới.'}
};
export const bosses=[
 {name:'Vua Bụng Đói',hp:5200,calls:['pot','dash'],trick:'stomp',text:'Dậm chân làm đau hàng cây đầu tiên và gọi lính.'},
 {name:'Ong Chúa',hp:7600,calls:['pot','balloon','frog'],trick:'honey',text:'Bắn mật làm cây dính cứng vài giây.'},
 {name:'Cụ Gốc Cây',hp:10500,calls:['shield','mole','slime'],trick:'stump',text:'Mọc gốc cây chắn ô trống và gọi chuột chũi.'},
 {name:'Chúa Tuyết',hp:13500,calls:['dash','crab','mud'],trick:'freeze',text:'Đóng băng cả một làn cây.'},
 {name:'Nguyệt Thực',hp:16000,calls:['pot','ghost','drum','crab','giant'],trick:'eclipse',text:'Mở cổng trăng giữa vườn và hút bớt nắng.'},
 {name:'Bạch Tuộc Mực',hp:19000,calls:['pot','puffer','thief','snail'],trick:'ink',text:'Phun mực làm cây mờ mắt và gọi thủy triều dâng.'},
 {name:'Rồng Nham Thạch',hp:22500,calls:['shield','ember','drum','bear'],trick:'lava',text:'Phun lửa dọc một làn và đánh thức mọi miệng lửa.'},
 {name:'Vua Giông',hp:26000,calls:['dash','kite','witch','ghost','giant'],trick:'storm',text:'Nhắm ba cây mạnh nhất rồi gọi sét đánh. Nổi giận thì gọi thêm gió xuôi.'}
];
for(const f of Object.values(foes))f.open=f.from+1;
// Plants that answer a foe, shown while the team is chosen. Advice only.
const answers={nibble:[0,2],pot:[5,10,7],dash:[2,1,6],shield:[10,5,6],frog:[2,1,12],balloon:[11,12,0],slime:[5,10,4],mini:[5,6,4],medic:[12,10,14],mole:[12,2,7],drum:[10,12,14],giant:[7,13,14],mud:[12,10,14],crab:[5,10,14],ghost:[10,12,5],puffer:[0,12,10],snail:[5,10,14],thief:[12,1,3],ember:[1,10,2],bear:[7,13,14],witch:[12,10,14],kite:[12,11,3]};
const bossAnswers=[[2,0,7],[0,3,9],[10,5,3],[5,0,9],[3,14,5],[12,14,9],[1,14,9],[14,12,9]];
for(const [k,f] of Object.entries(foes))f.beat=answers[k];
bosses.forEach((b,i)=>b.beat=bossAnswers[i]);
table('games.guardFoes',{area:'games',title:'Vườn Hộ Vệ · Quái',name:f=>f.name},foes,{
 open:['Xuất hiện từ màn',f=>f.from===99?null:{unit:'màn',min:1,max:80}],hp:['Máu',{min:1}],armor:['Giáp',{}],shield:['Khiên',{}],
 speed:['Tốc độ',{unit:'ô/giây',step:.005,min:.01,max:5}],bite:['Sức ăn',{}],cost:['Độ hiếm trong đợt',{step:.1,min:.1,max:100,note:'Số lớn thì mỗi đợt ra ít con hơn.'}]
});
for(const b of bosses)Object.assign(b,{call:10.5,cast:13});
table('games.guardBosses',{area:'games',title:'Vườn Hộ Vệ · Trùm',name:b=>b.name},bosses,{hp:['Máu',{min:1}],call:['Gọi lính mỗi',{time:'s',min:2,step:.5}],cast:['Ra chiêu mỗi',{time:'s',min:2,step:.5}]});

// Eight gardens, each with one rule of its own.
export const worlds=[
 {name:'Đồng Cỏ',rule:'Nắng rơi từ trời. Nơi học cách giữ vườn.'},
 {name:'Đồi Hoa Đào',rule:'Cây trồng trên ô hoa ra đòn nhanh hơn 35%.'},
 {name:'Rừng Lá Thu',rule:'Gốc cây chiếm chỗ. Dùng xẻng dọn, tốn 50 nắng.'},
 {name:'Suối Băng',rule:'Hai làn băng trơn làm quái đi nhanh hơn.'},
 {name:'Vườn Trăng',rule:'Đêm không có nắng rơi. Cổng trăng thả quái giữa vườn.'},
 {name:'Bãi Biển',rule:'Thủy triều phủ ba cột ngoài. Cây ngập nước ra đòn chậm lại.'},
 {name:'Núi Lửa',rule:'Miệng lửa phun định kỳ, đốt cả quái lẫn cây đứng trên đó.'},
 {name:'Lâu Đài Mây',rule:'Gió đổi chiều. Gió ngược giữ chân quái, gió xuôi đẩy quái đi nhanh.'}
];
export const perWorld=10,levelCount=worlds.length*perWorld;
export const modes={
 plain:{name:'Giữ vườn',goal:'Chặn hết các đợt quái'},
 cart:{name:'Xe hàng',goal:'Trồng cây xe chở tới',text:'Xe chở cây tới tận tay. Không cần nắng.'},
 roll:{name:'Lăn bí',goal:'Lăn bí trúng quái',text:'Đặt bí ở hai cột đầu cho lăn vào quái. Bí nảy sang làn khác sau mỗi cú trúng.'},
 stock:{name:'Kho nắng',goal:'Dùng khéo số nắng có sẵn',text:'Chỉ có số nắng này, không có thêm. Hướng dương nghỉ, Sen nguyệt chỉ ru ngủ. Nhổ cây lấy lại một phần nắng.'},
 boss:{name:'Đấu trùm',goal:'Hạ trùm của khu vườn'},
 fog:{name:'Sương mù',goal:'Giữ vườn trong sương',text:'Sương che các cột ngoài. Hướng dương, Thanh long và Quả phượng soi sáng quanh mình.'},
 keep:{name:'Giữ hoa quý',goal:'Không để mất bông hoa nào',text:'Ba bông hoa quý nằm sát nhà. Mất một bông là thua.'},
 whack:{name:'Đuổi chuột',goal:'Gõ chuột trước khi chúng lấy củ',text:'Chuột trồi lên thì chạm thật nhanh. Đừng chạm nhầm Thỏ Con.'},
 endless:{name:'Vườn vô tận',goal:'Trụ càng lâu càng tốt',text:'Quái mạnh dần theo từng đợt. Cứ năm đợt được chọn một phép.'},
 daily:{name:'Thử thách ngày',goal:'Mọi người cùng một điều kiện'},
 trek:{name:'Viễn chinh',goal:'Qua nhiều vườn liền một chuyến'}
};
// Modes that are played outside the road of levels.
export const free=mode=>['endless','daily','trek'].includes(mode);
export const dailyRule=numbers('games.guardDaily',{area:'games',title:'Vườn Hộ Vệ · Thử thách ngày'},{
 rank:[3,'Cấp của mọi cây',{unit:'cấp',min:1,max:8}],waves:[9,'Số đợt',{unit:'đợt',min:1,max:30}]
});
export const trek=numbers('games.guardTrek',{area:'games',title:'Vườn Hộ Vệ · Viễn chinh'},{
 open:[20,'Mở khi thắng',{unit:'màn',max:80}],legs:[5,'Số chặng',{unit:'chặng',min:2,max:8}],waves:[6,'Số đợt mỗi chặng',{unit:'đợt',min:2,max:20}],
 health:[22,'Quái mạnh thêm mỗi chặng',{unit:'%',max:500}],crowd:[14,'Quái đông thêm mỗi chặng',{unit:'%',max:500}],
 grow:[14,'Quái mạnh thêm theo mỗi khu vườn đã thắng',{unit:'%',max:500}],fuller:[6,'Quái đông thêm theo mỗi khu vườn đã thắng',{unit:'%',max:500}]
});
// Every level is one row the owner can edit. `foes` is a set, one bit for each
// kind in foeKeys, so a new kind goes at the end of `foes`. Zero lets the level choose by the kinds that are open.
export const modeKeys=['plain','cart','roll','stock','boss','fog','keep','whack'];
export const foeKeys=Object.keys(foes);
const special={4:'cart',12:'whack',14:'roll',17:'stock',22:'keep',24:'cart',32:'fog',34:'roll',37:'stock',42:'keep',44:'cart',47:'fog',52:'keep',54:'roll',57:'fog',62:'whack',64:'cart',67:'stock',72:'fog',74:'roll',77:'keep'};
export const levelName=i=>(1+Math.floor(i/perWorld))+'-'+(1+i%perWorld);
// Levels that leave the common plan, so that none is much harder or easier than
// its neighbours. scripts/measure-guard.mjs measures them.
const tuned={
 17:{sun:1500,hard:40},22:{sun:550},28:{hard:50},31:{crowd:95},32:{crowd:90},34:{crowd:110},35:{hard:60},36:{crowd:80},37:{sun:1800,hard:70},39:{health:125},
 44:{health:130},49:{sun:900,health:90},50:{crowd:80},52:{crowd:120},54:{crowd:115,hard:80},57:{crowd:90},59:{hard:140},
 61:{hard:120},62:{crowd:110,hard:80},64:{crowd:120,health:130},67:{hard:40},69:{health:130},70:{hard:85},72:{hard:80},73:{crowd:90},74:{crowd:110,hard:70},75:{crowd:95},77:{crowd:110}
};
export const levels=Array.from({length:levelCount},(_,i)=>{
 const w=Math.floor(i/perWorld),mode=i%perWorld===perWorld-1?'boss':special[i]||'plain';
 return {mode:modeKeys.indexOf(mode),waves:mode==='roll'?7+Math.max(0,w-1):mode==='boss'||mode==='whack'?1:Math.min(w>4?12:11,4+Math.floor(i%perWorld*.6)+w),crowd:mode==='keep'?85:100,health:100,sun:mode==='keep'?w===4?600:350:0,rest:19,foes:0,hard:100,...tuned[i]}
});
table('games.guardLevels',{area:'games',title:'Vườn Hộ Vệ · Từng màn',note:'Sửa bằng hình ở mục Vườn Hộ Vệ trên menu.',name:(_,i)=>'Màn '+levelName(+i)},levels,{
 mode:['Kiểu màn',{choices:modeKeys.map(k=>modes[k].name)}],waves:['Số đợt',{unit:'đợt',min:1,max:30}],crowd:['Độ đông',{unit:'%',min:10,max:500}],health:['Máu quái',{unit:'%',min:10,max:1000}],
 sun:['Nắng lúc đầu',{unit:'nắng',max:9000,note:'Số 0 là theo luật chung.'}],rest:['Nghỉ giữa hai đợt',{time:'s',min:4,max:90}],
 hard:['Phần thêm ở chế độ Khó',{unit:'%',max:300,note:'Số 100 là thêm đủ máu và độ đông theo Luật chơi. Số 0 là chỉ thêm quái tinh anh.'}],
 foes:['Quái trong màn',{max:2**foeKeys.length-1,flags:foeKeys.map(k=>foes[k].name),none:'Tự chọn theo mốc xuất hiện'}]
});
export const levelMode=i=>modeKeys[levels[i]?.mode]||'plain';

// Two levels carry a small scene of their own while they are plain ones.
// gale: runners come with the first fair wind. split: a kite in one lane and a
// witch in another at the same time. lend: a pet skill for who has none like it.
const scenes={70:{gale:true},73:{split:true,lend:'expedition'}};
export const sceneOf=i=>levelMode(i)==='plain'&&scenes[i]||{};

// Two crops side by side make each other stronger.
export const combos=[
 {pair:[0,1],name:'Giỏ dã ngoại',key:'rate',value:15},
 {pair:[8,2],name:'Hàng rào vàng',key:'hp',value:30},
 {pair:[0,6],name:'Ruộng quê',key:'rate',value:20},
 {pair:[3,5],name:'Bắp nướng',key:'dmg',value:25},
 {pair:[4,10],name:'Hai chùm tím',key:'dmg',value:20},
 {pair:[1,9],name:'Vườn ngọt',key:'hp',value:40},
 {pair:[2,11],name:'Tường sen',key:'hp',value:40},
 {pair:[8,13],name:'Ngày và đêm',key:'sun',value:25},
 {pair:[12,14],name:'Sao băng lửa',key:'dmg',value:25}
];
export const comboWords={rate:'ra đòn nhanh hơn',dmg:'gây thêm sát thương',hp:'chịu đòn tốt hơn',sun:'cho thêm nắng'};
table('games.guardCombos',{area:'games',title:'Vườn Hộ Vệ · Cây hợp sức',name:c=>c.name},combos,{value:[c=>'Hai cây '+comboWords[c.key],{unit:'%',max:1000}]});

// Charms are earned by winning levels and worn before a match.
export const charms=[
 {name:'Túi nắng',key:'sun',open:5,value:75,unit:'nắng',text:v=>'Bắt đầu với thêm '+v+' nắng.'},
 {name:'Hạt sao',key:'star',open:10,value:1,unit:'giọt',text:v=>'Có sẵn '+v+' giọt sao.'},
 {name:'Chuông gọi Pet',key:'pet',open:15,value:25,unit:'%',text:v=>'Kỹ năng Pet hồi nhanh hơn '+v+'%.'},
 {name:'Dây cỏ',key:'slow',open:20,value:6,unit:'%',text:v=>'Quái đi chậm hơn '+v+'%.'},
 {name:'Găng làm vườn',key:'cool',open:25,value:12,unit:'%',text:v=>'Thẻ cây hồi nhanh hơn '+v+'%.'},
 {name:'Cỏ bốn lá',key:'dig',open:30,value:100,unit:'%',text:v=>'Nhổ cây lấy lại '+v+'% nắng.'},
 {name:'Vỏ gỗ sồi',key:'hp',open:35,value:20,unit:'%',text:v=>'Cây thêm '+v+'% máu.'},
 {name:'Phân bón vàng',key:'dmg',open:40,value:10,unit:'%',text:v=>'Cây gây thêm '+v+'% sát thương.'},
 {name:'Còi cứu hộ',key:'guard',open:50,value:35,unit:'giây',text:v=>'Pet canh làn đầu tiên lao ra sẽ quay lại sau '+v+' giây. Sao canh làn vẫn mất.'},
 {name:'Mây hồng',key:'sky',open:55,value:40,unit:'%',text:v=>'Nắng rơi từ trời thêm '+v+'%.'},
 {name:'Dải ruy băng',key:'combo',open:60,value:60,unit:'%',text:v=>'Cây hợp sức mạnh thêm '+v+'%.'},
 {name:'Kính ngắm',key:'boss',open:70,value:20,unit:'%',text:v=>'Trùm và quái tinh anh chịu thêm '+v+'% sát thương.'}
];
table('games.guardCharms',{area:'games',title:'Vườn Hộ Vệ · Bùa',name:c=>c.name},charms,{open:['Mở khi thắng',{unit:'màn',...winsNeeded}],value:['Tác dụng',c=>({unit:c.unit,max:c.unit==='giọt'?3:c.unit==='nắng'?2000:c.unit==='giây'?600:c.key==='slow'||c.key==='cool'||c.key==='pet'?90:500})]});
export const {goals:charmGoals}=numbers('games.guardCharmSlots',{area:'games',title:'Vườn Hộ Vệ · Ô bùa'},{
 goals:[[5,30,60],'Số màn thắng để mở',{unit:'màn',max:80,rising:true,names:['Ô thứ 1','Ô thứ 2','Ô thứ 3']}]
});

// The story: every garden's boss keeps the light of one place on the island.
// The player's own pet tells it, `before` on the way in and `after` at the end.
export const chapters=[
 {place:'Cối Xay Gió',before:'Sau trận giông lớn, tám nơi trên đảo tắt đèn và quái đói kéo về. Vua Bụng Đói đang ôm hạt sáng của cối xay. Mình lấy lại nhé!',after:'Cối xay quay lại rồi, gió đưa cả cánh hoa đào về đây. Lên đồi xem ai gọi mình nào.'},
 {place:'Tháp Chuông',before:'Chuông trên tháp im tiếng vì Ong Chúa bịt mật kín cả. Nghe thấy chuông là bạn bè biết đường về.',after:'Boong! Cả đảo nghe thấy rồi. Lá thu trong rừng bên kia đang rung theo.'},
 {place:'Nhà Bí Ngô',before:'Cụ Gốc Cây ngủ quên trước cửa Nhà Bí Ngô, rễ mọc chắn hết lối. Mình mang theo xẻng nhé.',after:'Bếp Nhà Bí Ngô lại đỏ lửa. Uống cốc sữa ấm rồi mình lên núi tuyết.'},
 {place:'Đỉnh Tuyết',before:'Chúa Tuyết làm đóng băng cả con suối. Lên tới đỉnh, mình cắm lại cây đèn dẫn đường.',after:'Đèn trên Đỉnh Tuyết sáng rồi. Từ đây nhìn thấy tháp trăng đang tối om.'},
 {place:'Tháp Trăng',before:'Nguyệt Thực nuốt mất ánh trăng, đêm nay không có nắng rơi. Hãy giữ nắng thật khéo.',after:'Trăng lên lại rồi! Sen trắng tắm trăng và học được hai dạng mới.'},
 {place:'Hải Đăng',before:'Hải đăng tắt nên thuyền không vào bờ được. Bạch Tuộc Mực còn gọi cả thủy triều.',after:'Hải đăng quét sáng mặt biển. Thuyền chở về bí quyết hai dạng mới của Cà rốt.'},
 {place:'Núi Lửa Ấm',before:'Rồng Nham Thạch làm ngọn núi nổi giận. Dỗ được núi thì cả đảo có suối nước nóng.',after:'Núi chỉ còn thở khói ấm thôi. Bí vàng nung trong tro mọc ra hai dạng mới.'},
 {place:'Lâu Đài Mây',before:'Vua Giông gây ra tất cả chuyện này. Hạt sáng cuối cùng ở trên lâu đài kia.',after:'Tám nơi cùng sáng đèn, cơn giông tan hẳn. Quả phượng bay về với hai dạng mới. Cảm ơn bạn!'}
];

// Small seeded generator. A level always sends the same foes.
export function dice(seed){
 let s=seed>>>0;
 return ()=>{
  s=s+0x6d2b79f5>>>0;
  let t=Math.imul(s^s>>>15,1|s);
  t=t+Math.imul(t^t>>>7,61|t)^t;
  return ((t^t>>>14)>>>0)/4294967296
 }
}
// Which foes a level uses: the owner's own choice, or the two plain ones, the
// newest and a few older.
export function levelFoes(i){
 const open=foeKeys.filter(k=>foes[k].from<=i),own=foeKeys.filter((_,n)=>Math.floor(levels[i].foes/2**n)%2);
 if(own.length)return own.sort((a,b)=>foes[a].cost-foes[b].cost);
 if(levelMode(i)==='roll')return ['nibble','pot','dash',...(i>30?['slime']:[]),...(i>60?['bear']:[])];
 if(levelMode(i)==='boss')return bosses[Math.floor(i/perWorld)].calls;
 const fresh=open.slice(-2),older=open.slice(2,-2),roll=dice(i*977+5),picked=[];
 while(older.length&&picked.length<2+(i>25)+(i>55))picked.push(older.splice(Math.floor(roll()*older.length),1)[0]);
 return [...new Set(['nibble',...(i?['pot']:[]),...picked,...fresh])].filter(k=>open.includes(k))
}
// A stronger foe that leads a big wave and always drops starlight.
export const elites={swift:'Nhanh nhẹn',thick:'Dày vỏ',mend:'Tự hồi máu',shell:'Mặc giáp'};

// A pet's farm skill decides what it does here. Rarity and growth add strength.
export const petPowers={
 cook:{name:'Bếp lửa',text:'Đốt làn đông quái nhất.'},
 order:{name:'Mưa nắng',text:'Tặng ngay một túi nắng. Ở màn Kho nắng thì hồi ngay mọi thẻ cây.'},
 grow:{name:'Thúc cây',text:'Mọi cây ra đòn nhanh gấp đôi trong ít giây.'},
 bounty:{name:'Bữa tiệc',text:'Hồi máu cho cả vườn.'},
 pearl:{name:'Bong bóng',text:'Nhốt mọi quái trong bong bóng ít giây.'},
 lucky:{name:'Mưa sao',text:'Sao rơi trúng quái ở khắp vườn.'},
 water:{name:'Sóng nước',text:'Đẩy lùi cả đàn và làm chậm.'},
 expedition:{name:'Gió lốc',text:'Quật quái đầu mỗi làn và thổi rơi quái bay.'}
};
export let petWait;
// The pet everyone gets in the challenge of the day.
export const petKinds=Object.keys(petPowers);

export const perks=[
 {key:'dmg',name:'Quả chín mọng',text:'Cây gây thêm 20% sát thương.'},
 {key:'hp',name:'Vỏ dày',text:'Cây thêm 25% máu, hồi đầy ngay.'},
 {key:'sun',name:'Trời trong',text:'Mọi nguồn nắng thêm 25%.'},
 {key:'cool',name:'Tay nhanh',text:'Thẻ cây hồi nhanh hơn 18%.'},
 {key:'pet',name:'Pet hăng hái',text:'Kỹ năng Pet hồi nhanh hơn 25%.'},
 {key:'guard',name:'Gọi Pet canh làn',text:'Mọi Pet canh làn quay lại.'},
 {key:'gift',name:'Ba giọt sao',text:'Nhận đủ ba giọt sao.'},
 {key:'bag',name:'Túi nắng lớn',text:'Nhận ngay 400 nắng.'}
];
// Offered on an expedition only: a prize for the next leg in place of help.
export const chest={key:'chest',name:'Rương hạt giống'};
derive(()=>{
 for(const p of plants)p.after=p.open-1;
 for(const f of Object.values(foes))f.from=f.open-1;
 starPower.splice(1,3,...field.star);starHealth.splice(1,3,...field.health);upgradeCost.splice(1,topLevel-1,...field.price);
 petWait=field.pet;
 const say=n=>String(n).replace('.',','),[,,,,,,,,sun]=plants;
 sun.text='Tạo '+sun.sun+' nắng mỗi '+say(sun.every)+' giây.';sun.star='Cho ngay '+field.gift+' nắng.';
 plants[13].text='Ru quái đầu làn ngủ 3,5 giây và cho '+plants[13].sun+' nắng.';
 worlds[1].rule='Cây trồng trên ô hoa ra đòn nhanh hơn '+field.blossom+'%.';
 worlds[5].rule='Thủy triều phủ ba cột ngoài. Cây ngập nước ra đòn chậm hơn '+field.tideSlow+'%.';
 worlds[2].rule='Gốc cây chiếm chỗ. Dùng xẻng dọn, tốn '+field.dig+' nắng.';
 modes.daily.text='Hôm nay ai cũng có cùng vườn, sáu cây cấp '+dailyRule.rank+', cùng Pet và không đeo bùa.';
 modes.trek.text=trek.legs+' chặng liền nhau, chặng sau khó hơn. Pet canh làn và phép giữ nguyên tới hết chuyến. Sau mỗi chặng được chọn một món.';
 for(const f of forms)f.text=formText(f);
 const text={dmg:'Cây gây thêm '+magic.dmg+'% sát thương.',hp:'Cây thêm '+magic.hp+'% máu, hồi đầy ngay.',sun:'Mọi nguồn nắng thêm '+magic.sun+'%.',
  cool:'Thẻ cây hồi nhanh hơn '+magic.cool+'%.',pet:'Kỹ năng Pet hồi nhanh hơn '+magic.pet+'%.',bag:'Nhận ngay '+magic.bag+' nắng.'};
 for(const p of perks)p.text=text[p.key]||p.text
});

// What a shape gives and what it gives up, in one line.
function formText(f){
 const say=n=>String(Math.round(n*10)/10).replace('.',','),base=plants[f.plant],bits=[];
 const more=(v,up,down)=>v>100?bits.push(up+' '+say(v-100)+'%'):v<100&&bits.push(down+' '+say(100-v)+'%');
 if(f.lanes)bits.push(base.kind==='beam'?f.lanes>1?'tia quét ba làn':'dồn vào một làn':f.lanes>1?'thổi ba làn':'chỉ thổi một làn');
 if(f.pierce)bits.push('xuyên tới quái thứ hai với '+say(f.pierce)+'% lực');
 if(f.range)bits.push('chỉ bắn khi quái còn cách '+say(f.range)+' ô');
 if(f.push)more(f.push,'đẩy xa hơn','đẩy yếu hơn');
 if(f.slow)bits.push('làm chậm '+say(f.slow)+' giây');
 if(f.spike)bits.push('quái cắn bị đau '+say(f.spike)+' máu mỗi cú');
 if(base.dmg)more(f.dmg,'mạnh hơn','yếu hơn');
 if(base.every)more(f.every,'ra đòn chậm hơn','ra đòn nhanh hơn');
 more(f.hp,'nhiều máu hơn','ít máu hơn');more(f.cool,'hồi thẻ lâu hơn','hồi thẻ nhanh hơn');
 const line=bits.join(', ');
 return line[0].toUpperCase()+line.slice(1)+'.'
}
