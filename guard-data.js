import {numbers,table,derive} from './numbers.js?v=0475e9fc674b';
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
const levels={min:0,max:50,note:'Số màn đã thắng. Số 0 là có sẵn.'};
table('games.guardPlants',{area:'games',title:'Vườn Hộ Vệ · Cây',name:p=>p.name},plants,{
 open:['Mở khi thắng',{unit:'màn',...levels}],cost:['Giá nắng',{unit:'nắng'}],cool:['Hồi thẻ',{time:'s',step:.1}],hp:['Máu',{min:1}],
 dmg:[p=>p.kind==='heal'?'Hồi máu':'Sát thương',{}],every:['Mỗi đòn cách nhau',{time:'s',min:.1,step:.05}],range:['Tầm',{unit:'ô',step:.1,max:8}],sun:['Nắng tạo ra',{unit:'nắng'}]
});
export const field=numbers('games.guardField',{area:'games',title:'Vườn Hộ Vệ · Luật chơi'},{
 star:[[1,2.15,3.5],'Sức mạnh cây',{unit:'lần',step:.05,names:['1 sao','2 sao','3 sao']}],
 health:[[1,1.9,2.9],'Máu cây',{unit:'lần',step:.05,min:.1,names:['1 sao','2 sao','3 sao']}],
 price:[[6,12,22,36],'Giá nâng cây',{unit:'hạt',min:1,names:['Cấp 2','Cấp 3','Cấp 4','Cấp 5']}],power:[12,'Mỗi cấp nâng làm cây mạnh thêm',{unit:'%',max:1000}],
 sun:[150,'Nắng lúc bắt đầu',{unit:'nắng'}],sunNight:[400,'Nắng lúc bắt đầu ở Vườn Trăng',{unit:'nắng'}],sunBoss:[400,'Nắng lúc đấu trùm',{unit:'nắng'}],sunEndless:[200,'Nắng lúc vào Vườn vô tận',{unit:'nắng'}],
 sunStock:[1100,'Nắng ở màn Kho nắng',{unit:'nắng'}],sunStockLate:[1600,'Nắng ở màn Kho nắng về sau',{unit:'nắng'}],
 drop:[25,'Mỗi giọt nắng rơi',{unit:'nắng'}],dropEvery:[7.5,'Nắng rơi mỗi',{time:'s',min:.5,step:.5}],dig:[50,'Giá dọn gốc cây',{unit:'nắng'}],
 pet:[42,'Kỹ năng Pet hồi sau',{time:'s',min:1}],lost:[3,'Được 3 sao khi mất không quá',{unit:'cây',max:40}],
 gift:[150,'Giọt sao cho Hướng dương',{unit:'nắng'}],
 blossom:[35,'Ô hoa giúp cây ra đòn nhanh hơn',{unit:'%',max:500}],ice:[35,'Băng trơn làm quái đi nhanh hơn',{unit:'%',max:500}],
 world:[10,'Quái mạnh thêm mỗi vườn',{unit:'%',max:500}]
});
export const magic=numbers('games.guardMagic',{area:'games',title:'Vườn Hộ Vệ · Phép ở Vườn vô tận'},{
 dmg:[20,'Quả chín mọng · sát thương thêm',{unit:'%',max:1000}],hp:[25,'Vỏ dày · máu thêm',{unit:'%',max:1000}],sun:[25,'Trời trong · nắng thêm',{unit:'%',max:1000}],
 cool:[18,'Tay nhanh · hồi thẻ nhanh hơn',{unit:'%',max:95}],pet:[25,'Pet hăng hái · hồi nhanh hơn',{unit:'%',max:95}],bag:[400,'Túi nắng lớn',{unit:'nắng'}]
});
// Replanting the same crop on a bed raises it to two, then three stars.
export const starPower=[0],starHealth=[0];
// Permanent upgrades, bought with seeds.
export const topLevel=5,upgradeCost=[0];
export const levelPower=n=>1+field.power/100*((n||1)-1);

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
 ghost:{name:'Bóng Mờ',hp:270,speed:.25,bite:75,cost:3.8,from:41,text:'Đạn thẳng bay xuyên qua cho tới khi nó vào nửa vườn.'}
};
export const bosses=[
 {name:'Vua Bụng Đói',hp:5200,calls:['pot','dash'],trick:'stomp',text:'Dậm chân làm đau hàng cây đầu tiên và gọi lính.'},
 {name:'Ong Chúa',hp:7600,calls:['pot','balloon','frog'],trick:'honey',text:'Bắn mật làm cây dính cứng vài giây.'},
 {name:'Cụ Gốc Cây',hp:10500,calls:['shield','mole','slime'],trick:'stump',text:'Mọc gốc cây chắn ô trống và gọi chuột chũi.'},
 {name:'Chúa Tuyết',hp:13500,calls:['dash','crab','mud'],trick:'freeze',text:'Đóng băng cả một làn cây.'},
 {name:'Nguyệt Thực',hp:16000,calls:['pot','ghost','drum','crab','giant'],trick:'eclipse',text:'Mở cổng trăng giữa vườn và hút bớt nắng.'}
];
for(const f of Object.values(foes))f.open=f.from+1;
table('games.guardFoes',{area:'games',title:'Vườn Hộ Vệ · Quái',name:f=>f.name},foes,{
 open:['Xuất hiện từ màn',f=>f.from===99?null:{unit:'màn',min:1,max:50}],hp:['Máu',{min:1}],armor:['Giáp',{}],shield:['Khiên',{}],
 speed:['Tốc độ',{unit:'ô/giây',step:.005,min:.01,max:5}],bite:['Sức ăn',{}],cost:['Độ hiếm trong đợt',{step:.1,min:.1,max:100,note:'Số lớn thì mỗi đợt ra ít con hơn.'}]
});
table('games.guardBosses',{area:'games',title:'Vườn Hộ Vệ · Trùm',name:b=>b.name},bosses,{hp:['Máu',{min:1}]});

// The five terraces of Đảo Mây, each with one rule of its own.
export const worlds=[
 {name:'Đồng Cỏ',rule:'Nắng rơi từ trời. Nơi học cách giữ vườn.'},
 {name:'Đồi Hoa Đào',rule:'Cây trồng trên ô hoa ra đòn nhanh hơn 35%.'},
 {name:'Rừng Lá Thu',rule:'Gốc cây chiếm chỗ. Dùng xẻng dọn, tốn 50 nắng.'},
 {name:'Suối Băng',rule:'Hai làn băng trơn làm quái đi nhanh hơn.'},
 {name:'Vườn Trăng',rule:'Đêm không có nắng rơi. Cổng trăng thả quái giữa vườn.'}
];
export const perWorld=10,levelCount=worlds.length*perWorld;
export const modes={
 plain:{name:'Giữ vườn'},
 cart:{name:'Xe hàng',text:'Xe chở cây tới tận tay. Không cần nắng.'},
 roll:{name:'Lăn bí',text:'Đặt bí ở hai cột đầu cho lăn vào quái. Bí nảy sang làn khác sau mỗi cú trúng.'},
 stock:{name:'Kho nắng',text:'Có sẵn một kho nắng lớn và không có thêm. Trồng thật khéo.'},
 boss:{name:'Đấu trùm'},
 endless:{name:'Vườn vô tận',text:'Quái mạnh dần theo từng đợt. Cứ năm đợt được chọn một phép.'},
 daily:{name:'Thử thách ngày',text:'Mỗi ngày một khu vườn và sáu cây chọn sẵn.'}
};
const special={4:'cart',14:'roll',17:'stock',24:'cart',34:'roll',37:'stock',44:'cart'};
export const levelMode=i=>i%perWorld===perWorld-1?'boss':special[i]||'plain';
export const levelName=i=>(1+Math.floor(i/perWorld))+'-'+(1+i%perWorld);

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
// Which foes a level uses: the two plain ones, the newest and a few older.
export function levelFoes(i){
 const open=Object.keys(foes).filter(k=>foes[k].from<=i);
 if(levelMode(i)==='roll')return ['nibble','pot','dash',...(i>30?['slime']:[])];
 if(levelMode(i)==='boss')return bosses[Math.floor(i/perWorld)].calls;
 const fresh=open.slice(-2),older=open.slice(2,-2),roll=dice(i*977+5),picked=[];
 while(older.length&&picked.length<2+(i>25))picked.push(older.splice(Math.floor(roll()*older.length),1)[0]);
 return [...new Set(['nibble',...(i?['pot']:[]),...picked,...fresh])].filter(k=>open.includes(k))
}

// A pet's farm skill decides what it does here. Rarity and growth add strength.
export const petPowers={
 cook:{name:'Bếp lửa',text:'Đốt làn đông quái nhất.'},
 order:{name:'Mưa nắng',text:'Tặng ngay một túi nắng.'},
 grow:{name:'Thúc cây',text:'Mọi cây ra đòn nhanh gấp đôi trong ít giây.'},
 bounty:{name:'Bữa tiệc',text:'Hồi máu cho cả vườn.'},
 pearl:{name:'Bong bóng',text:'Nhốt mọi quái trong bong bóng ít giây.'},
 lucky:{name:'Mưa sao',text:'Sao rơi trúng quái ở khắp vườn.'},
 water:{name:'Sóng nước',text:'Đẩy lùi cả đàn và làm chậm.'},
 expedition:{name:'Gió lốc',text:'Quật quái đầu mỗi làn và thổi rơi quái bay.'}
};
export let petWait;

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
derive(()=>{
 for(const p of plants)p.after=p.open-1;
 for(const f of Object.values(foes))f.from=f.open-1;
 starPower.splice(1,3,...field.star);starHealth.splice(1,3,...field.health);upgradeCost.splice(1,4,...field.price);
 petWait=field.pet;
 const say=n=>String(n).replace('.',','),[,,,,,,,,sun]=plants;
 sun.text='Tạo '+sun.sun+' nắng mỗi '+say(sun.every)+' giây.';sun.star='Cho ngay '+field.gift+' nắng.';
 plants[13].text='Ru quái đầu làn ngủ 3,5 giây và cho '+plants[13].sun+' nắng.';
 worlds[1].rule='Cây trồng trên ô hoa ra đòn nhanh hơn '+field.blossom+'%.';
 worlds[2].rule='Gốc cây chiếm chỗ. Dùng xẻng dọn, tốn '+field.dig+' nắng.';
 const text={dmg:'Cây gây thêm '+magic.dmg+'% sát thương.',hp:'Cây thêm '+magic.hp+'% máu, hồi đầy ngay.',sun:'Mọi nguồn nắng thêm '+magic.sun+'%.',
  cool:'Thẻ cây hồi nhanh hơn '+magic.cool+'%.',pet:'Kỹ năng Pet hồi nhanh hơn '+magic.pet+'%.',bag:'Nhận ngay '+magic.bag+' nắng.'};
 for(const p of perks)p.text=text[p.key]||p.text
});
