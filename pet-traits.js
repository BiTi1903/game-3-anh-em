import {numbers,table,derive} from './numbers.js?v=0487890ad15c';
import {friendship,work,perkMinutes} from './farm-numbers.js?v=0487890ad15c';
import {petNames} from './pet-names.js?v=0487890ad15c';

// Same permanent IDs as eggs. Unlocks are derived from the pet's actual level,
// so existing saves gain their specialities without a second XP counter.
export const traits=[null,
 ['Hoa kẹo','Cánh hoa đào','Bông đường mùa xuân',0,2,6,'food'],
 ['Chuông lá','Lá ngọc','Mèo thần tài',6,3,7,'stars'],
 ['Bông tuyết','Tai pha lê','Vũ điệu cực quang',0,2,8,'speed'],
 ['Nụ dâu','Dây hoa dâu','Nàng tiên mùa quả',1,4,7,'food'],
 ['Gai san hô','Quạt san hô','Rạn san hô vàng',3,3,6,'stars'],
 ['Sừng sương','Nhánh sương lam','Thần gió đầu non',5,3,8,'speed'],
 ['Sao tím','Đuôi tinh tú','Dải ngân hà',4,4,9,'stars'],
 ['Vây hồng','Cánh sóng','Vũ khúc thủy triều',1,2,7,'speed'],
 ['Ngà băng','Giáp băng hà','Đỉnh tuyết vĩnh cửu',2,4,8,'food'],
 ['Nanh lửa','Vuốt lửa','Chúa tể núi lửa',7,3,7,'speed'],
 ['Bờm mật','Tia nắng','Mặt trời hoàng gia',8,5,9,'stars'],
 ['Sừng mây','Cặp sừng thiên thanh','Thiên Vân giáng thế',9,4,8,'food'],
 ['Hồng vũ','Cánh lửa','Phượng hoàng tái sinh',8,3,9,'speed'],
 ['Sừng dung nham','Mũi giáo hỏa long','Trái tim núi lửa',5,5,8,'stars'],
 ['Lam vũ','Phiến băng','Bão tuyết phương Bắc',10,2,9,'food'],
 ['Lộc non','Gạc hoa rừng','Mùa xuân bất tận',7,3,6,'food'],
 ['Mầm đảo','Đảo hoa nổi','Thiên đường giữa biển',3,4,7,'food'],
 ['Lửa hồ ly','Cửu vĩ','Huyền thoại trăng rằm',9,3,9,'stars'],
 ['Lông hồng','Cánh bình minh','Bầu trời rạng đông',8,2,6,'speed'],
 ['Vảy bích','Vây ngọc trai','Long cung thức giấc',11,4,9,'stars'],
 ['Lông vàng','Giáp cánh vàng','Chúa tể trời cao',10,5,9,'speed'],
 ['Mầm tre','Lá ngọc','Rừng trúc vĩnh xuân',0,2,7,'food'],
 ['Đốm cầu vồng','Cánh lăng kính','Nữ hoàng vườn hoa',8,4,8,'stars'],
 ['San hô non','Mai ngọc','Đảo báu lưu ly',3,3,6,'food'],
 ['Nụ anh đào','Cành hoa hồng','Mùa hoa dưới nước',9,2,8,'speed'],
 ['Đuôi lá thu','Đốm lửa','Ngọn lửa phong linh',7,3,8,'stars'],
 ['Mắt ngọc','Quạt vàng','Vũ hội hoàng gia',4,5,9,'speed'],
 ['Mi bạc','Cánh trăng','Sứ giả đêm rằm',10,3,7,'food'],
 ['Dải tinh vân','Vây sao chổi','Bầu trời vô tận',11,4,9,'stars'],
 ['Mầm ngọc','Gạc lưu ly','Mưa hoa ngọc diệp',12,3,8,'food'],
 ['Râu vàng','Sóng san hô','Thủy triều long cung',13,4,8,'speed'],
 ['Đốm nắng','Vành trăng tím','Vũ khúc nhật thực',14,5,9,'stars'],
 ['Vảy ngũ sắc','Bờm mây lửa','Thần long hiển linh',14,4,9,'speed'],
 ['Bờm thất bảo','Vó mây lành','Kỳ lân ban phúc',12,4,8,'stars'],
 ['Mai lưu ly','Đỉnh pha lê','Vạn niên trường thọ',11,5,9,'food'],
 ['Lông ngũ sắc','Đuôi mắt ngọc','Phượng hoàng triều nhật',13,4,9,'speed'],
 ['Tim dung nham','Cánh hỏa ngục','Rồng lửa thức giấc',5,4,9,'stars'],
 ['Lông tuyết tinh','Màn cực quang','Đêm phương Bắc',10,4,9,'speed'],
 ['Gai hổ phách','Vương miện hổ phách','Tiếng gầm bạo chúa',7,5,9,'speed'],
 ['Dây hoa cổ thụ','Hồ sen trên lưng','Cổ long nghìn tuổi',9,4,8,'food'],
 ['Sừng ngà','Quạt tử tinh','Bức tường pha lê',4,4,8,'stars'],
 ['Phiến kính màu','Đuôi kiếm vàng','Hoàng hôn lưu ly',8,5,9,'food']
].map(row=>{
 if(!row)return null;
 const [bud,bloom,legend,crop,start,peak,stat]=row;
 return {bud,bloom,legend,crop,start,peak,stat}
});
const petName=(_,id)=>petNames[id];
table('pets.traits',{area:'pets',title:'Cấp tiến hóa của từng Pet',name:petName},traits,{
 start:['Tiến hóa lần 1 ở cấp',{min:2,max:9}],peak:['Tiến hóa lần 2 ở cấp',{min:2,max:9}]
});

// The first crop is the favourite. A second choice helps species whose
// favourite may only unlock after the player has hatched them.
const alternate=[null,
 2,1,null,0, 1,3,1,3, 0,2,7,5, 1,4,5,4,
 5,7,6,5, 8,6,1,6, 1,4,8,9, 10,4,5,9,
 11,9,7,8, 14,4,6,11, 12,10
];
export const petDiet=id=>traits[id]?[traits[id].crop,...(alternate[id]==null?[]:[alternate[id]])]:[];

export const eggs=[
 // Species, grade, garden points required, incubation cost in stars and time in
 // seconds, parents, parent level. These are the numbers the game uses. The
 // first egg hatches within the first visit, so a new player meets the pet at once.
 [1,0,0,0,10],[2,0,2,0,96],[3,0,3,2,144],[4,0,7,3,192],[5,1,25,5,324],[6,1,25,5,432,[1,2]],
 [7,1,55,6,504,[3,4]],[8,1,80,8,648,[4,5]],[9,1,80,8,756,[1,3]],[10,1,140,9,864,[2,7]],
 [11,1,320,12,1008,[7,10]],[12,2,680,8,864,[1,6],4],[13,2,1200,9,1080,[2,6],4],
 [14,2,4200,15,2160,[12,13],6],[15,2,7500,18,3024,[6,14],6],[16,1,500,14,1296,[3,9],4],
 [17,2,1200,17,1728,[5,8],4],[18,3,10000,23,2160,[7,11],7],[19,3,18000,27,2808,[13,16],7],
 [20,3,26000,33,3456,[12,17],8],[21,4,56000,45,4320,[18,20],10],[22,1,45,6,360,[1,3]],
 [23,2,860,14,1188,[4,22],4],[24,1,80,9,756,[5,8]],[25,2,5300,17,1620,[8,24],6],
 [26,1,560,14,1008,[7,10],4],[27,3,15000,26,2304,[13,26],7],[28,3,31000,32,2700,[6,15],8],
 [29,4,69000,44,3888,[20,28],10],[30,4,43000,69,5616,[16,23],9],[31,4,63000,87,6912,[20,25],10],
 [32,4,82000,108,8640,[18,28],10],[33,4,95000,131,10800,[20,30],10],
 [34,4,50000,80,6048,[11,21],9],[35,4,56000,84,6480,[24,29],10],
 [36,4,89000,120,9720,[13,27],10],[37,4,93000,126,10368,[14,19],10],
 [38,4,78000,105,8208,[15,28],10],[39,4,84000,113,9072,[10,11],10],
 [40,4,52000,81,6264,[16,24],9],[41,4,58000,87,6696,[9,22],10],[42,4,65000,95,7344,[9,25],10]
].map(([pet,grade,need,stars,seconds,parents=[],level=2])=>({pet,grade,parents,need,stars,seconds,level}));
table('pets.eggs',{area:'pets',title:'Trứng Pet',name:e=>petNames[e.pet]},eggs,{
 need:['Điểm vườn để ấp'],stars:['Giá ấp',{unit:'sao'}],seconds:['Thời gian ấp',{time:'s',min:1}],
 level:['Cấp Pet bố mẹ cần có',{min:1,max:10}]
});
// The grade of the egg is the single source of rarity for skills, icons and labels.
export const petGrades=['Thường','Hiếm','Sử thi','Huyền thoại','Thần thoại'];
// Parents pass on their colour to every child, but only an egg from the red
// grade up waits for them.
export const hatching=numbers('pets.hatching',{area:'pets',title:'Luật ấp trứng'},{
 parentGrade:[3,'Cần Pet bố mẹ từ phẩm',{max:5,choices:['Thường (xanh)','Hiếm (tím)','Sử thi (vàng)','Huyền thoại (đỏ)','Thần thoại (ngũ sắc)','Không phẩm nào']}]
});
export const parentsNeeded=egg=>egg.grade>=hatching.parentGrade?egg.parents:[];
export const petGrade=id=>eggs[id-1]?.grade??0;

const byGrade={names:petGrades};
const workScale=numbers('pets.talent',{area:'pets',title:'Năng khiếu làm việc theo phẩm',note:'Nhân với số lần tiến hóa: 1 sau lần đầu, 2 sau lần hai, 3 khi đã thức tỉnh.'},{
 speed:[[5,8,11,14,18],'Làm nhanh hơn',{unit:'%',max:30,...byGrade}],
 food:[[1,1,2,2,3],'Thêm phần ăn',{unit:'phần ăn',...byGrade}],
 stars:[[1,1,2,3,5],'Thêm sao',{unit:'sao',...byGrade}]
});

export function talent(id,level,awakened=false){
 const t=traits[id];
 const grade=petGrade(id);
 const tier=level===10&&awakened?3:level>=t.peak?2:level>=t.start?1:0;
 const value=tier*workScale[t.stat][grade];
 return {tier,grade,stat:t.stat,value,name:['Sơ sinh',t.bud,t.bloom,t.legend][tier]}
}

// Each species has its own unique active Helper skill scaled by rarity (grade)
// and evolution tier (0 base, 1 bud, 2 bloom, 3 awakened).
const skillDefs=[null,
 ['cook','Bếp Mochi Ấm',[4,6,8,10]],
 ['order','Mèo Chiêu Tài',[1,1,2,2]],
 ['grow','Nhảy Gieo Nhanh',[4,5,7,8]],
 ['bounty','Hái Dâu Ngọt',[1,1,2,2]],
 ['pearl','Bong Bóng Ngọc',[10,12,15,18]],
 ['grow','Hơi Sương Mát',[8,10,13,15]],
 ['lucky','Đuôi Sao May',[3,4,6,7]],
 ['water','Mưa Sóng Hồng',[56,59,62,64]],
 ['bounty','Kho Tuyết Đầy',[1,2,2,3]],
 ['cook','Lửa Bếp Rực',[10,13,16,18]],
 ['order','Ấn Vàng Hoàng Gia',[2,2,3,4]],
 ['expedition','Gió Mây Dẫn Lối',[16,20,24,28],2],
 ['cook','Lửa Phượng Nấu Nhanh',[18,22,26,30]],
 ['order','Kho Báu Hỏa Long',[3,4,5,6]],
 ['water','Sương Băng Thần Kỳ',[62,65,69,72]],
 ['grow','Mầm Xanh Thần Tốc',[9,11,14,16]],
 ['grow','Đất Đảo Phì Nhiêu',[14,17,21,24]],
 ['order','Trăng Rằm Tụ Lộc',[5,6,8,9]],
 ['grow','Nắng Sớm Nảy Lộc',[20,24,28,32]],
 ['pearl','Triều Châu Long Cung',[28,33,39,44]],
 ['expedition','Chúa Tể Bầu Trời',[32,38,44,50],6],
 ['bounty','Rừng Trúc Bội Thu',[2,2,3,4]],
 ['lucky','Phấn Hoa Đột Biến',[6,8,10,12]],
 ['pearl','Ngọc Mai San Hô',[12,15,18,20]],
 ['pearl','Triều Hoa Ngọc Bích',[18,22,26,30]],
 ['expedition','Đường Tắt Rừng Thu',[10,13,16,20],1],
 ['lucky','Vũ Khúc Ngọc Hiếm',[10,13,15,18]],
 ['expedition','Cánh Đêm Xuyên Mây',[24,28,33,38],4],
 ['pearl','Biển Sao Vô Tận',[40,46,53,60]],
 ['grow','Mưa Ngọc Diệp',[28,33,38,42]],
 ['water','Thủy Triều Thần Thánh',[72,76,81,85]],
 ['order','Nhật Thực Thịnh Vượng',[8,10,12,14]],
 ['expedition','Thần Long Cưỡi Mây',[34,40,46,52],7],
 ['bounty','Kỳ Lân Thất Bảo Ban Lộc',[3,3,4,5]],
 ['pearl','Linh Quy Tụ Ngọc',[42,48,55,62]],
 ['cook','Lửa Phượng Ngũ Sắc',[24,28,32,36]],
 ['bounty','Lửa Rồng Ủ Chín',[3,3,4,5]],
 ['grow','Cực Quang Gọi Mầm',[20,24,28,32]],
 ['expedition','Bạo Chúa Mở Đường',[34,40,46,52],7],
 ['pearl','Hồ Sen Ngọc Bích',[42,48,55,62]],
 ['order','Tử Tinh Chiêu Khách',[8,10,12,14]],
 ['lucky','Lưu Ly Đổi Sắc',[12,14,17,20]]
];
const skillUnits={grow:'% thời gian trồng giảm',cook:'% thời gian nấu giảm',order:'sao mỗi đơn',lucky:'% cây đột biến',bounty:'phần ăn mỗi mốc cây lớn',water:'% thời gian chờ giảm',pearl:'% ngọc sò',expedition:'% thời gian đi giảm'};
const skill=r=>({unit:skillUnits[r[0]],max:['order','bounty'].includes(r[0])?999:r[0]==='pearl'?1000:95});
table('pets.skills',{area:'pets',title:'Kỹ năng Pet chăm vườn',name:petName},skillDefs,{
 '2.0':['Sơ sinh',skill],'2.1':['Tiến hóa lần 1',skill],'2.2':['Tiến hóa lần 2',skill],'2.3':['Thức tỉnh',skill],3:['Sao thêm khi thám hiểm',{unit:'sao'}]
});

export function petSkill(id,level=1,awakened=false){
 const row=skillDefs[id],t=traits[id];
 if(!row||!t)return null;
 const [kind,name,values,extra=0]=row;
 const tier=level===10&&awakened?3:level>=t.peak?2:level>=t.start?1:0;
 const value=values[tier];
 const grade=petGrade(id);
 return {kind,name,value,extra,tier,grade,gradeName:petGrades[grade],summary:skillText(kind,value,extra)}
}

// The same skill in two or three words, for an egg that is still a secret.
export const skillRoles={grow:'Trồng nhanh',cook:'Nấu nhanh',order:'Thêm sao đơn hàng',lucky:'Cây đột biến',bounty:'Thêm phần ăn',water:'Tưới mau lớn',pearl:'Thêm ngọc cá',expedition:'Thám hiểm'};
export function skillText(kind,value,extra=0){
 if(kind==='grow')return 'Giảm '+value+'% thời gian trồng cây';
 if(kind==='cook')return 'Nấu và ép nhanh hơn '+value+'%';
 if(kind==='order')return 'Thêm '+value+' sao mỗi đơn hàng, chuyến tàu hoặc lượt khách';
 if(kind==='lucky')return '+'+value+'% tỷ lệ cây đột biến hiếm';
 if(kind==='bounty')return '+'+value+' phần ăn mỗi '+perkMinutes()+' phút cây lớn';
 if(kind==='water')return 'Tưới nước giảm '+value+'% thời gian chờ';
 if(kind==='pearl')return '+'+value+'% ngọc cá khi thu sò bể cá';
 if(kind==='expedition')return 'Thám hiểm nhanh '+value+'%'+(extra?' · +'+extra+' sao':'');
 return ''
}

// The badge colour is shared by the hatchery, portraits and the live model.
export const inheritance={speed:{color:0x78dbff},food:{color:0x7ed689},stars:{color:0xffaf64}};
derive(()=>{
 inheritance.speed.bonus='làm nhanh hơn '+work.kinSpeed+'%';
 inheritance.food.bonus='+'+work.kinFood+' phần ăn';
 inheritance.stars.bonus='+'+work.kinStars+' sao'
});
export const inherited=id=>inheritance[traits[id]?.stat];

export const accessories=['Không đeo','Nơ đào','Ngọc biển','Vương miện'];
export const bonds=[0,0];
derive(()=>{bonds[2]=friendship.charms[0];bonds[3]=friendship.charms[1]});

export function equippedCharm(farm,choices,id){
 const kind=choices?.[id];
 return Number.isInteger(kind)&&accessories[kind]&&farm?.affection?.[id]>=bonds[kind]?kind:0
}
