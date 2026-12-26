import {numbers,table} from './numbers.js?v=359abe34f7f1';
import {payRate} from './battle-rewards.js?v=359abe34f7f1';
// Khách quý of Tổ Ấm: the hard orders for players who have been here a while.
// Six ranks open with the home level and the stars earned so far, and inside a
// rank one order opens after another. Every order gives a finish that no shop
// sells. The rules of a room are measured in nest-orders.js. This file only
// holds the list and what is open, so the server can read it too.

// Orders 1 to 24 are the everyday guests. The number of an order is saved in
// player profiles: append only, never reorder.
export const everyday=24;
const pay={unit:'EXP',min:1},gold={unit:'vàng'};
export const ranks=[
 {name:'Khách phương xa',ink:['#ffe3ea','#e0607f'],level:4,stars:20,xp:60,gold:480,starXp:16,starGold:128},
 {name:'Khách sành điệu',ink:['#d9f1ea','#1f8a78'],level:5,stars:34,xp:80,gold:640,starXp:20,starGold:160},
 {name:'Khách kỳ lạ',ink:['#e6dcff','#7350c4'],level:6,stars:48,xp:100,gold:800,starXp:24,starGold:192},
 {name:'Khách quyền quý',ink:['#d8ecfb','#2b73ad'],level:7,stars:62,xp:125,gold:1000,starXp:28,starGold:224},
 {name:'Khách hoàng gia',ink:['#ffe6c4','#b4491f'],level:8,stars:78,xp:155,gold:1240,starXp:34,starGold:272},
 {name:'Khách thần tiên',ink:['#fff0c2','#9a6a00'],level:9,stars:95,xp:200,gold:1600,starXp:42,starGold:336}
];
table('nest.ranks',{area:'nest',title:'Khách quý · Bậc và thưởng',name:r=>r.name},ranks,{
 level:['Mở ở cấp nhà',{unit:'cấp',min:1,max:10}],stars:['Tổng sao đơn khách cần có',{unit:'sao'}],
 xp:['EXP hoàn thành đơn',pay],gold:['Vàng hoàn thành đơn',gold],starXp:['EXP mỗi sao',pay],starGold:['Vàng mỗi sao',gold]
});
payRate(()=>Math.max(...ranks.flatMap(r=>[r.gold/r.xp,r.starGold/r.starXp])));

// How far a wish reaches, in metres.
const metre={unit:'m',step:.1,min:.5,max:8};
export const reach=numbers('nest.reach',{area:'nest',title:'Khách quý · Cách đo yêu cầu'},{light:[2.6,'Đèn chiếu sáng xa',metre],near:[1.1,'Đặt sát bên, cách nhiều nhất',metre],view:[1.5,'Cạnh cửa sổ, cách nhiều nhất',metre]});

// What a rule counts, for the admin page.
export const ruleNames={
 cost:'Tổng giá đồ nhiều nhất',most:'Số món nhiều nhất',same:'Số bản nhiều nhất của một món',none:'Số món bị cấm được phép',top:'Số món bày trên bàn',wall:'Số món treo tường',
 near:'Số món đặt gần',view:'Số món cạnh cửa sổ',sides:'Số món có đèn hai bên',out:'Số món ngoài sân',up:'Số món trên tầng',
 open:'Phần trăm sàn để trống',bright:'Phần trăm sàn có đèn chiếu',paper:'Phần trăm tường dán đúng mẫu',floor:'Phần trăm sàn lát đúng mẫu',
 rooms:'Số phòng riêng',hues:'Số màu sơn khác nhau',tint:'Số món sơn đúng màu',cosy:'Điểm ấm cúng',mix:'Số phong cách'
};
// Shells: the walls, the ground and the light a guest already has. x runs to
// the right, z towards the front, both in metres from the middle of the land.
const hall=(w,d,o={})=>q=>{
 const x=-Math.floor(w/2),z=-Math.floor(d/2),{tile=2,inner=0,outer=0,glass=9,door=2}=o;
 q.room(x,z,x+w,z+d,tile,inner,outer);q.open(x+Math.floor(w/2),z+d,0,door);
 for(let i=1;i<w-1;i+=2)q.open(x+i,z,0,glass);for(let i=1;i<d-1;i+=2)q.open(x,z+i,1,glass);
 if(w>6){q.open(x+1,z+d,0,glass);q.open(x+w-2,z+d,0,glass)}
};
const job=(rank,who,name,like,say,o)=>({rank,who,name,like,say,level:1,hour:'sang',ground:0,roof:[0,0],...o});
export const vipJobs=[
 // ---- Khách phương xa: one twist each
 job(0,25,'Quán trà anh đào','xanh','Hoa vừa nở rộ! Bày sẵn trà bánh lên bàn giúp em nhé.',{size:[7,5],ground:4,roof:[4,2],plan:hall(7,5,{tile:2,outer:2}),
  needs:{table:3,seat:6,flower:4,food:4},rules:[{is:'top',kind:'food',n:4}],loved:8,variety:16,gift:'bonsai',skin:'w32'}),
 job(0,22,'Gánh phở khuya','viet','Vốn em ít lắm. Mở quán sao cho ấm mà vẫn vừa túi tiền nha!',{size:[7,5],hour:'toi',roof:[1,1],plan:hall(7,5,{tile:10,inner:30,outer:30,glass:12,door:1}),
  needs:{cook:1,table:3,seat:6,food:3,light:4},rules:[{is:'cost',n:2400}],loved:8,variety:15,gift:'xemay',skin:'f25'}),
 job(0,24,'Phòng ngủ đáy biển','bien','Dưới biển tối lắm. Thắp đèn cho sáng khắp phòng giúp mình nhé.',{size:[7,6],hour:'toi',ground:3,roof:[3,4],plan:hall(7,6,{tile:18,inner:4,outer:4,glass:10}),
  needs:{bed:1,store:2,light:4,rug:1,art:2},rules:[{is:'bright',n:85}],loved:7,variety:16,gift:'aquarium',skin:'w33'}),
 job(0,23,'Tiệm bánh bảy màu','keo','Tiệm của em phải đủ màu như cầu vồng. Sơn lại đồ đạc nha!',{size:[7,6],roof:[3,2],plan:hall(7,6,{tile:7,inner:2,outer:2,door:5}),
  needs:{table:3,seat:6,food:6,store:2,light:2},rules:[{is:'hues',n:7}],loved:10,variety:18,gift:'fridgeretro',skin:'f24'}),
 // ---- Khách sành điệu: two twists, or more than one room
 job(1,26,'Thư viện lò sưởi','moc','Mùa thu là để ngồi bên lửa, đọc sách, và có chỗ duỗi chân.',{size:[8,8],hour:'chieu',ground:1,roof:[0,7],
  plan:q=>{q.tile(-4,-4,4,0,1);q.tile(-4,0,0,4,1);q.line(-4,-4,4,-4,23,0);q.line(-4,-4,-4,4,23,0);q.line(4,-4,4,0,0,23);q.line(0,0,4,0,0,23);q.line(0,0,0,4,0,23);q.line(-4,4,0,4,0,23);q.open(-2,4,0,1);for(const x of [-3,-1,1,2])q.open(x,-4,0,9);for(const z of [-2,0,2])q.open(-4,z,1,8);q.open(2,0,0,11)},
  needs:{book:6,seat:4,table:2,light:4,rug:2,fire:1},rules:[{is:'near',kind:'seat',to:'fire',n:3},{is:'open',n:55}],loved:12,variety:20,gift:'fireplace',skin:'f26'}),
 job(1,19,'Khách sạn ban mai','hien','Mỗi khách một phòng ngủ riêng, thêm phòng tắm chung. Đèn đầu giường phải đủ hai bên!',{size:[10,8],hour:'chieu',roof:[2,8],
  plan:q=>{q.room(-5,-4,0,1,2,0,1);q.room(0,-4,5,1,2,0,1);q.room(-5,1,-1,4,17,0,1);q.room(-1,1,5,4,3,0,1);q.open(-3,1,0,4);q.open(2,1,0,4);q.open(-1,2,1,4);q.open(1,4,0,2);q.open(3,4,0,9);for(const x of [-4,-2,1,3])q.open(x,-4,0,9);q.open(5,-2,1,9);q.open(-5,-2,1,9);q.open(-5,2,1,10)},
  needs:{bed:2,store:3,light:6,bath:1,toilet:1,sink:1,mirror:1},rules:[{is:'rooms',list:[0,0,4],n:3},{is:'sides',kind:'bed',to:'light',n:2}],loved:12,variety:20,gift:'lamparc',skin:'o13'}),
 job(1,30,'Vườn của kỳ lân','tien','Ta ngủ trong nhà, nhưng tim ta ở ngoài vườn.',{size:[6,5],level:2,ground:0,roof:[3,5],
  plan:q=>{q.room(-6,-5,0,0,2,3,3);q.open(-3,0,0,3);q.open(-5,0,0,11);q.open(-5,-5,0,11);q.open(-2,-5,0,11);q.open(0,-3,1,11);q.open(-6,-3,1,11)},
  needs:{plant:10,flower:5,seat:4,water:1,light:4},rules:[{is:'out',kind:'plant',n:8},{is:'view',kind:'seat',n:2}],loved:10,variety:22,gift:'gate',skin:'g5'}),
 job(1,31,'Nhà hàng san hô','bien','Bếp trưởng khó tính lắm: món ăn phải lên bàn, mà đồ đạc thì gọn thôi.',{size:[9,7],ground:3,roof:[2,4],plan:hall(9,7,{tile:17,inner:4,outer:1,glass:9}),
  needs:{table:4,seat:10,food:5,light:5,water:1,pet:1},rules:[{is:'top',kind:'food',n:5},{is:'most',n:34}],loved:8,variety:22,gift:'fishtank',skin:'f27'}),
 // ---- Khách kỳ lạ: three twists
 job(2,28,'Đài ngắm trăng','trang','Dán bầu trời sao lên tường, thắp đèn thật sáng, rồi ngồi bên cửa sổ đợi trăng.',{size:[9,8],hour:'toi',roof:[3,6],
  plan:q=>{q.tile(-2,-4,2,4,1);q.tile(-4,-2,4,2,1);const o=9;q.line(-2,-4,2,-4,o,0);q.line(-2,4,2,4,0,o);q.line(-4,-2,-4,2,o,0);q.line(4,-2,4,2,0,o);q.line(-2,-4,-2,-2,o,0);q.line(-2,2,-2,4,o,0);q.line(2,-4,2,-2,0,o);q.line(2,2,2,4,0,o);q.line(-4,-2,-2,-2,o,0);q.line(2,-2,4,-2,o,0);q.line(-4,2,-2,2,0,o);q.line(2,2,4,2,0,o);q.open(-1,4,0,3);for(const x of [-1,0])q.open(x,-4,0,10);for(const z of [-1,0]){q.open(-4,z,1,10);q.open(4,z,1,10)}},
  needs:{table:2,seat:5,light:6,book:3,art:3,rug:1},rules:[{is:'paper',ids:[20],n:80},{is:'view',kind:'seat',n:3},{is:'bright',n:85}],loved:10,variety:24,gift:'telescope',skin:'w34'}),
 job(2,32,'Tiệm thuốc phép','phep','Không máy móc gì hết! Phép thuật cần kệ, lửa và thật nhiều thứ treo trên tường.',{size:[9,7],hour:'mua',roof:[5,6],
  plan:q=>{q.room(-5,-4,1,1,1,0,23);q.room(1,-4,5,3,10,0,23);q.open(1,-2,1,4);q.open(-2,1,0,3);q.open(-4,1,0,11);q.open(-4,-4,0,10);q.open(-2,-4,0,10);q.open(3,-4,0,10);q.open(5,-1,1,10);q.open(3,3,0,11)},
  needs:{store:4,cook:1,fire:2,book:3,light:6,table:2,art:3},rules:[{is:'none',kinds:['screen','fridge'],n:0},{is:'wall',n:6},{is:'cosy',n:900}],loved:10,variety:26,gift:'recorder',skin:'w35'}),
 job(2,27,'Vũ hội mùa xuân','sang','Sàn nhảy phải thật rộng, và ghế phải gần nhạc công.',{size:[10,8],level:2,hour:'toi',ground:4,roof:[6,8],plan:hall(10,8,{tile:11,inner:27,outer:1,glass:11,door:3}),
  needs:{music:2,seat:10,light:6,rug:2,art:5,flower:3},rules:[{is:'open',n:60},{is:'near',kind:'seat',to:'music',n:4},{is:'cosy',n:800}],loved:20,variety:24,gift:'piano',skin:'f28'}),
 job(2,41,'Tết ba thế hệ','le','Ông bà, bố mẹ và tụi nhỏ cùng về ăn Tết. Mỗi phòng một việc, chi tiêu vừa thôi nha!',{size:[12,9],level:2,roof:[1,0],
  plan:q=>{q.room(-6,-5,-1,-1,0,5,30);q.room(-1,-5,4,-1,0,5,30);q.room(-6,-1,0,4,10,5,30);q.room(0,-1,4,4,8,5,30);q.open(-4,-1,0,4);q.open(1,-1,0,4);q.open(0,1,1,4);q.open(-3,4,0,1);q.open(-5,4,0,12);q.open(2,4,0,12);for(const x of [-5,-3,0,2])q.open(x,-5,0,12);q.open(-6,1,1,12);q.open(4,1,1,12)},
  needs:{bed:3,fest:7,food:5,table:2,seat:8,cook:1,sink:1,fridge:1},rules:[{is:'rooms',list:[0,0,2,3],n:4},{is:'cost',n:5200},{is:'same',n:4}],loved:9,variety:30,gift:'mai',skin:'w36'}),
 // ---- Khách quyền quý: the guest lets you build
 job(3,38,'Nhà gỗ đỉnh tuyết','bang','Nhà mới có bốn bức tường thôi. Bạn chia phòng giúp ta, nhớ chỗ sưởi ấm.',{size:[10,8],level:2,hour:'chieu',ground:2,roof:[0,3],build:true,plan:hall(10,8,{tile:1,inner:23,outer:23,glass:8,door:1}),
  needs:{bed:2,fire:1,seat:5,light:8,bath:1,toilet:1,sink:1,store:3},rules:[{is:'rooms',list:[0,4],n:2},{is:'near',kind:'seat',to:'fire',n:3},{is:'bright',n:85}],loved:10,variety:30,gift:'stovewood',skin:'r7'}),
 job(3,20,'Thủy cung mini','bien','Khách tham quan cần lối đi rộng, sàn xanh như nước và tường đầy tranh.',{size:[11,8],level:2,ground:3,roof:[2,3],build:true,plan:hall(11,8,{tile:4,inner:0,outer:4,glass:9}),
  needs:{water:4,pet:6,seat:6,light:7,plant:4,art:5},rules:[{is:'open',n:58},{is:'floor',ids:[18,27],n:70},{is:'wall',n:6},{is:'cosy',n:1100}],loved:12,variety:32,gift:'pool',skin:'o14'}),
 job(3,21,'Rạp xiếc trong nhà','hoi','Càng nhiều màu càng vui! Nhưng đừng đặt hoài một món nha.',{size:[11,9],level:2,hour:'toi',ground:4,roof:[3,0],build:true,plan:hall(11,9,{tile:7,inner:12,outer:12,glass:10,door:3}),
  needs:{play:9,music:2,seat:12,light:7,food:4},rules:[{is:'hues',n:9},{is:'same',n:4},{is:'open',n:50}],loved:8,variety:36,gift:'arcade',skin:'w37'}),
 job(3,35,'Nhà vườn của ông','viet','Ông chỉ cần nhà gọn, vườn xanh, không tivi không máy tính.',{size:[9,7],level:4,roof:[4,1],build:true,
  plan:q=>{q.room(-7,-6,2,1,10,30,30);q.open(-3,1,0,1);for(const x of [-6,-5,-1,0])q.open(x,1,0,12);for(const x of [-6,-3,0])q.open(x,-6,0,12);q.open(-7,-3,1,12);q.open(2,-3,1,12);q.tile(-7,1,2,2,20)},
  needs:{bed:2,cook:1,sink:1,fridge:1,table:3,seat:8,food:4,plant:12,water:2},rules:[{is:'rooms',list:[0,2,3],n:3},{is:'out',kind:'plant',n:9},{is:'none',kinds:['screen'],n:0},{is:'cost',n:6500}],loved:16,variety:34,gift:'xichlo',skin:'o15'}),
 // ---- Khách hoàng gia: upstairs, and four twists at once
 job(4,37,'Lò rèn dung nham','rong','Đỏ, thật đỏ! Và đừng để cây cỏ gần ta, cháy hết đấy.',{size:[11,8],level:2,hour:'toi',ground:1,roof:[5,8],build:true,plan:q=>{q.room(-6,-4,1,4,10,21,21);q.room(1,-4,5,4,10,21,21);q.open(1,0,1,4);q.open(-3,4,0,3);for(const x of [-5,-1])q.open(x,4,0,11);for(const x of [-5,-3,-1,3])q.open(x,-4,0,11);q.open(-6,0,1,11);q.open(5,0,1,11);q.open(2,4,0,11)},
  needs:{fire:5,store:4,table:3,seat:6,light:8,art:5,water:1},rules:[{is:'none',kinds:['plant','flower'],n:0},{is:'tint',ids:[3,14],n:12,name:'đỏ hoặc san hô'},{is:'wall',n:7},{is:'cosy',n:1500}],loved:9,variety:34,gift:'clockbig',skin:'f29'}),
 job(4,40,'Nhà cổ hai tầng','viet','Nhà xưa thì phòng ngủ ở trên gác, dưới nhà để tiếp khách và nấu nướng.',{size:[9,7],level:3,hour:'chieu',roof:[4,1],build:true,
  plan:q=>{q.room(-5,-5,4,2,10,30,30);q.room(-5,-5,4,2,0,30,30,1);q.open(-1,2,0,1);for(const x of [-4,-3,1,2])q.open(x,2,0,12);for(const x of [-4,-1,2]){q.open(x,-5,0,12);q.open(x,-5,0,12,1);q.open(x,2,0,12,1)}for(const f of [0,1]){q.open(-5,-2,1,12,f);q.open(4,-2,1,12,f)}},
  needs:{bed:3,table:4,seat:10,store:5,light:8,art:6,food:4,cook:1,sink:1,fridge:1},rules:[{is:'rooms',list:[0,0,2,3],n:4},{is:'up',kind:'bed',n:2},{is:'none',kinds:['screen'],n:0},{is:'same',n:4}],loved:24,variety:38,gift:'tuche',skin:'r9'}),
 job(4,33,'Điện ngũ sắc','rong','Ngai vàng ở giữa, đèn chầu hai bên, và đủ mười sắc màu.',{size:[12,9],level:2,hour:'toi',roof:[4,0],build:true,plan:hall(12,9,{tile:12,inner:28,outer:10,glass:11,door:3}),
  needs:{seat:12,art:8,light:10,music:2,rug:3,fire:2,table:3},rules:[{is:'hues',n:10},{is:'sides',kind:'seat',to:'light',n:2},{is:'open',n:52},{is:'cosy',n:1800}],loved:10,variety:38,gift:'chandelier',skin:'w38'}),
 job(4,39,'Học viện phép thuật','phep','Học trò học dưới nhà, ngủ trên gác. Bàn học nào cũng phải có ánh sáng.',{size:[10,8],level:3,hour:'mua',roof:[5,6],build:true,
  plan:q=>{q.room(-5,-5,5,3,1,22,22);q.room(-5,-5,5,3,1,22,22,1);q.open(0,3,0,3);for(const x of [-4,-2,2,4]){q.open(x,3,0,11);q.open(x,3,0,11,1);q.open(x,-5,0,11);q.open(x,-5,0,11,1)}for(const f of [0,1])for(const z of [-3,0]){q.open(-5,z,1,11,f);q.open(5,z,1,11,f)}},
  needs:{book:8,table:8,seat:12,store:5,light:12,bed:4,music:1,rug:3},rules:[{is:'rooms',list:[5,5,0,6],n:4},{is:'up',kind:'bed',n:4},{is:'bright',n:80},{is:'view',kind:'seat',n:4}],loved:12,variety:42,gift:'cabinet',skin:'f30'}),
 // ---- Khách thần tiên: everything the player has learnt
 job(5,29,'Trạm nghỉ ngân hà','sao','Phi hành đoàn cần ngủ, tắm, chơi, và nhìn đâu cũng thấy sao.',{size:[12,9],level:3,hour:'toi',ground:2,roof:[2,8],build:true,
  plan:q=>{q.room(-6,-5,6,4,15,11,11);q.room(-6,-5,2,4,15,11,11,1);q.open(-1,4,0,2);for(const x of [-5,-3,2,4]){q.open(x,4,0,10);q.open(x,-5,0,10)}for(const x of [-5,-3,-1]){q.open(x,4,0,10,1);q.open(x,-5,0,10,1)}for(const z of [-3,0]){q.open(-6,z,1,10);q.open(6,z,1,10);q.open(-6,z,1,10,1)}},
  needs:{bed:4,screen:5,table:5,seat:10,light:14,food:4,plant:6,play:4,rug:3,bath:1,toilet:1,sink:1},rules:[{is:'rooms',list:[0,0,4,7],n:4},{is:'up',kind:'bed',n:2},{is:'paper',ids:[20,39],n:65},{is:'bright',n:85}],loved:12,variety:50,limit:110,gift:'deskgame',skin:'w39'}),
 job(5,42,'Khu rừng thủy tinh','tien','Mang cả khu rừng vào nhà, nhưng đừng để cái cây nào giống cái cây nào.',{size:[10,8],level:4,ground:4,roof:[3,4],build:true,
  plan:q=>{q.room(-7,-6,3,2,17,3,3);q.open(-2,2,0,3);for(const x of [-6,-4,0,2])q.open(x,2,0,9);for(const x of [-6,-4,-2,0,2])q.open(x,-6,0,9);for(const z of [-5,-3,-1]){q.open(-7,z,1,9);q.open(3,z,1,9)}},
  needs:{plant:18,flower:10,water:3,seat:8,light:12,pet:4,table:3},rules:[{is:'out',kind:'plant',n:10},{is:'view',kind:'seat',n:6},{is:'same',n:3},{is:'hues',n:10},{is:'cosy',n:2100}],loved:16,variety:50,limit:110,gift:'fountain',skin:'f31'}),
 job(5,34,'Bảo tàng bảy báu','trang','Báu vật bảy phương về chung một nhà. Mỗi món chỉ được có đôi, treo kín tường, mà lối đi vẫn rộng.',{size:[14,10],level:4,hour:'chieu',roof:[6,9],build:true,
  plan:q=>{q.room(-7,-6,0,4,11,27,1);q.room(0,-6,7,4,11,27,1);q.open(0,-1,1,4);q.open(0,-2,1,4);q.open(-4,4,0,3);for(const x of [-6,-2,1,3,5])q.open(x,4,0,11);for(const x of [-5,-2,2,5])q.open(x,-6,0,11);q.open(-7,-3,1,11);q.open(-7,1,1,11);q.open(7,-3,1,11);q.open(7,1,1,11)},
  needs:{art:18,light:12,seat:6,store:5,music:3,water:2},rules:[{is:'mix',each:5,n:7},{is:'wall',n:14},{is:'same',n:2},{is:'open',n:58},{is:'cosy',n:2000}],loved:10,variety:56,limit:110,gift:'grand',skin:'r10'}),
 job(5,36,'Nhà trên chín tầng mây','thien','Ta có một khoảng trời trống. Hãy xây cho ta ngôi nhà đẹp nhất bạn từng nghĩ tới.',{size:[14,10],level:6,ground:0,roof:[4,9],build:true,
  plan:q=>{q.tile(-1,6,1,8,20)},
  needs:{bed:3,sofa:2,cook:1,fridge:1,sink:2,bath:1,toilet:1,music:1,book:3,play:3,screen:1,plant:10,light:16,art:8},rules:[{is:'rooms',list:[0,0,1,2,3,4,5,6],n:8},{is:'up',kind:'bed',n:2},{is:'bright',n:80},{is:'same',n:5},{is:'cosy',n:3200}],loved:12,variety:75,limit:160,gift:'car',skin:'w40'})
];

// ---- What is open ------------------------------------------------------------
export const starsOf=done=>Object.values(done||{}).reduce((n,v)=>n+v,0);
export const rankOpen=(rank,level,done)=>level>=ranks[rank].level&&starsOf(done)>=ranks[rank].stars;
// The numbers of the orders of one rank, in the order in which they open.
export const ordersOf=rank=>vipJobs.flatMap((j,i)=>j.rank===rank?[i+everyday+1]:[]);
export function orderOpen(number,level,done){
 const job=vipJobs[number-everyday-1];if(!job)return false;
 if(done?.[number])return true;
 const list=ordersOf(job.rank),at=list.indexOf(number);
 return rankOpen(job.rank,level,done)&&(!at||!!done?.[list[at-1]])
}
// The server's check: an order that is new in this save was open to its player.
export function vipAllowed(now,was){
 return Object.keys(now.jobs).every(k=>k<=everyday||was.jobs?.[k]||rankOpen(vipJobs[k-everyday-1]?.rank??0,now.level,now.jobs)&&ordersOf(vipJobs[k-everyday-1].rank).every(n=>n>=k||now.jobs[n]))
}
