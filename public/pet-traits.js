import {rareEffort,rareScore} from './farm-catalog.js';
import {numbers,table,derive} from './numbers.js';
import {friendship,work,perkMinutes} from './farm-numbers.js';
import {petNames} from './pet-names.js';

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
 // species, harvests required, incubation cost and seconds, parents, parent level.
 // Plain numbers: the map below raises every egg from grade Hiếm up.
 [1,0,0,10],[2,2,0,20],[3,3,1,30],[4,5,2,40],[5,6,2,45],
 [6,6,2,60,[1,2]],[7,9,3,70,[3,4]],[8,12,4,90,[4,5]],[9,15,4,105,[1,3]],
 [10,18,5,120,[2,7]],[11,20,6,140,[7,10]],[12,24,4,120,[1,6],3],[13,30,5,150,[2,6],3],
 [14,48,8,300,[12,13],5],[15,60,10,420,[6,14],5],
 [16,22,7,180,[3,9],3],[17,30,9,240,[5,8],3],[18,72,12,300,[7,11],6],
 [19,90,15,390,[13,16],6],[20,110,18,480,[12,17],7],[21,180,25,600,[18,20],9],
 [22,8,3,50,[1,3]],[23,26,7,165,[4,22],3],[24,15,5,105,[5,8]],
 [25,52,9,225,[8,24],5],[26,23,7,140,[7,10],3],[27,84,14,320,[13,26],6],
 [28,120,17,375,[6,15],7],[29,210,24,540,[20,28],9],
 [30,150,38,780,[16,23],8],[31,195,48,960,[20,25],9],[32,240,60,1200,[18,28],10],
 // The four guardians. One rests on each island.
 [33,270,72,1500,[20,30],10],[34,165,44,840,[11,21],8],[35,180,46,900,[24,29],9],[36,255,66,1350,[13,27],10],
 // Dragon, phoenix and dinosaurs, each in a light of its own.
 [37,265,70,1440,[14,19],10],[38,230,58,1140,[15,28],9],[39,245,62,1260,[10,11],9],
 [40,170,45,870,[16,24],8],[41,185,48,930,[9,22],9],[42,200,52,1020,[9,25],9]
].map(([pet,need,stars,seconds,parents=[],level=2])=>{
 const grade=need>=150?4:need>=72?3:need>=24?2:need>=6?1:0,effort=grade?rareEffort:1;
 return {pet,grade,parents,need:grade?rareScore(need):need,stars:Math.ceil(Math.ceil(stars*1.2)*effort),seconds:Math.round(seconds*1.2*effort),
  // One more level is close to half as many meals again. Level 2 is only two meals.
  level:grade&&level>2?Math.min(10,level+1):level}
});
// The plain garden score is the single source of rarity for skills, icons and labels.
export const petGrades=['Thường','Hiếm','Sử thi','Huyền thoại','Thần thoại'];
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

export function skillText(kind,value,extra=0){
 if(kind==='grow')return 'Giảm '+value+'% thời gian trồng cây';
 if(kind==='cook')return 'Nấu Xưởng & Ép nhanh hơn '+value+'%';
 if(kind==='order')return '+'+value+' sao mỗi đơn hàng / tàu / khách';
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
