import {derive,numbers,table} from './numbers.js';

// Never reorder crops, recipes or species. Saved plots and jobs use their indices.
// Name, growing seconds, growth points for a pet, garden points needed, then the
// mill: how much fruit goes in and how much food comes out. Then the garden
// points one pot pays and the rare seeds one pot takes. A pot pays the same
// points however many the player already has.
const crops=[
 ['Cà rốt',60,1,0,3,1,1],['Dâu tây',240,3,0,2,1,4],['Bí vàng',720,7,0,1,2,12],['Bắp',360,5,10,1,1,6],
 ['Nho tím',900,10,45,1,3,15],['Thanh long',1800,18,80,1,5,30],['Lúa mì',120,2,3,3,1,2],['Táo đỏ',600,8,25,1,2,10],
 ['Hướng dương',1200,14,500,1,4,20],['Đào tiên',2100,24,1400,1,6,35],['Việt quất',2700,32,4000,1,8,45],['Sen trắng',3600,50,7500,1,12,60],
 ['Dâu tinh tú',720,32,80,1,8,20,1],['Sen nguyệt',1800,85,1400,1,18,55,2],['Quả phượng',3000,160,7500,1,32,90,3]
].map(([name,seconds,grow,need,mill,food,points,seeds=0])=>({name,seconds,grow,need,mill,food,points,seeds}));
table('garden.crops',{area:'garden',title:'Cây trồng',name:c=>c.name,
 note:'Điểm vườn trả cho mỗi chậu đã hái, không phụ thuộc người chơi đang có bao nhiêu điểm.'},crops,{
 seconds:['Thời gian trồng',{time:'s',min:1}],points:['Điểm vườn mỗi chậu'],need:['Điểm vườn để mở'],seeds:['Hạt hiếm mỗi chậu',{max:99}],
 grow:['XP cho Pet'],mill:['Số cây mỗi lần xay',{min:1,max:99}],food:['Phần ăn mỗi lần xay']
});
const recipes=[
 ['Bánh cà rốt',[[0,2]],15,2],['Mứt dâu',[[1,2]],25,3],['Súp bí',[[2,1],[3,1]],40,5],
 ['Kem cực quang',[[4,1],[5,1]],60,12],['Bánh mì',[[6,2]],20,2],['Bánh táo',[[6,1],[7,1]],35,4],
 ['Ngũ cốc',[[8,1],[3,2]],65,10],['Trà đào',[[9,1],[1,1]],90,11],
 ['Sữa chua quả mọng',[[10,1],[4,1]],105,17],['Bánh sen',[[11,1],[6,2]],120,20],
 ['Thạch sao',[[12,1],[1,1]],90,15],['Mật trăng',[[13,1],[8,1]],115,35],['Nước phượng',[[14,1],[5,1]],180,58]
].map(([name,uses,seconds,food])=>({name,uses,seconds:Math.round(seconds*1.2),food,
 // A recipe opens with its last ingredient, also after a crop's goal changes.
 get need(){return Math.max(...uses.map(([i])=>crops[i].need))}}));
const floors=[0];
const terraces=[
 ['Đồng Cỏ','Hái cây để mở tầng tiếp theo.'],
 ['Đồi Hoa Đào','Cây chín nhanh hơn 20%.'],
 ['Rừng Lá Thu','Thêm 1 phần ăn cho mỗi 30 phút cây lớn.'],
 ['Suối Băng','Cây được pet tưới cho thêm 1 sao khi hái.'],
 ['Vườn Trăng','Hái được hai nông sản nếu kho còn chỗ.']
];

// Garden points that open each terrace, row of pots, station and perk.
const tierNames=['Tầng 2','Tầng 3','Tầng 4','Tầng 5'];
export const gates=numbers('garden.gates',{area:'garden',title:'Mốc mở khóa theo điểm vườn',
 note:'Người đã mở tầng hoặc hàng chậu không bị mất khi tăng mốc.'},{
 floors:[[10,80,1400,7500],'Mở tầng mây',{names:tierNames,rising:true}],
 mill:[1,'Mở Xưởng'],cook:[2,'Mở Công thức, nhiệm vụ và việc của Pet'],deliver:[3,'Mở Giao hàng, nâng kho và lò'],
 crate:[10,'Mở Tàu mây'],press:[45,'Mở Máy ép dâu'],terrace:[80,'Mở nâng tầng và cây đột biến'],
 rows:[[10,500,7500],'Cấp vườn, mở thêm hàng chậu',{names:['Cấp 2','Cấp 3','Cấp 4'],rising:true}],
 widen:[[10,45,400,2400,9000],'Mở rộng tầng, ít nhất',{names:['Tầng 1',...tierNames]}]
});
export const gardenLevels=[0];
derive(()=>{floors.splice(1,floors.length,...gates.floors);gardenLevels.splice(1,gardenLevels.length,...gates.rows)});
// Watering a friend's garden or sending a gift pays points, for so many friends a day.
export const helping=numbers('garden.help',{area:'garden',title:'Giúp bạn bè'},{
 points:[20,'Điểm vườn mỗi lần giúp một bạn'],friends:[10,'Số bạn được tính điểm mỗi ngày',{max:32}]
});
export const seeding=numbers('garden.seeds',{area:'garden',title:'Hạt hiếm'},{
 gifts:[[2,3,4],'Quà mở tầng',{unit:'hạt',names:['Tầng 3','Tầng 4','Tầng 5']}],
 swaps:[[1,2,3],'Lượt đổi mỗi ngày',{max:99,names:['Mở 3 tầng','Mở 4 tầng','Mở 5 tầng']}],
 mutant:[3.5,'Cơ hội cây đột biến',{unit:'%',max:100,step:.5}],mutantRain:[9,'Cơ hội cây đột biến khi mưa',{unit:'%',max:100,step:.5}],
 mutantStars:[3,'Sao từ cây đột biến'],mutantSeeds:[1,'Hạt từ cây đột biến']
});
// Crop, then how many of it buy one rare seed.
export const seedPrice=table('garden.seedPrice',{area:'garden',title:'Đổi nông sản lấy hạt hiếm',name:([i])=>crops[i].name},
 [[0,3],[1,2],[2,1]],{1:['Số nông sản cho 1 hạt',{min:1}]});
// Pets and fish above the lowest grade take this much more work to unlock.
export const rareEffort=1.5;

// Until December 2026 each further point took more growing time than the last.
// Old score, the same work in today's points, today's points per old point.
// Every goal in the tables sits at or just under its old one on this scale, so
// a converted save keeps all it has opened.
export const scoreRule=1;
export const oldScores=[[0,0,1],[3,3,2],[5,7,3],[6,10,6],[18,82,60],[40,1402,180],[75,7702,288]];
export function gardenScore(farm){
 const score=farm?.harvests;
 if(!Number.isSafeInteger(score)||score<=0)return 0;
 if(farm.scoreRule===scoreRule)return Math.min(scoreLimit,score);
 const [from,points,each]=oldScores.findLast(([n])=>score>=n);
 const part=Number.isSafeInteger(farm.growth)&&farm.growth>0?Math.min(each-1,Math.floor(farm.growth/60)):0;
 return Math.min(scoreLimit,points+(score-from)*each+part)
}
export const scoreLimit=99999999;

export const catalog={crops,recipes,floors,terraces};
