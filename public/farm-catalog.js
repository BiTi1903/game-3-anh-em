// Never reorder crops, recipes or species. Saved plots and jobs use their indices.
// Name, seconds, growth points for a pet, garden score needed, then the mill:
// how much fruit goes in and how much food comes out. Every crop gives close to
// 0.8 food per pot and minute, so a long crop pays as well as a quick one.
const crops=[
 ['Cà rốt',15,1,0,3,1],['Dâu tây',60,3,0,2,1],['Bí vàng',180,7,0,1,2],['Bắp',90,5,6,1,1],
 ['Nho tím',240,10,12,1,3],['Thanh long',420,18,18,1,5],['Lúa mì',30,2,3,3,1],['Táo đỏ',150,8,9,1,2],
 ['Hướng dương',300,14,25,1,4],['Đào tiên',480,24,40,1,6],['Việt quất',600,32,55,1,8],['Sen trắng',900,50,75,1,12],
 ['Dâu tinh tú',180,32,18,1,8],['Sen nguyệt',480,85,40,1,18],['Quả phượng',720,160,75,1,32]
].map(([name,seconds,grow,need,mill,food])=>({name,seconds:Math.round(seconds*1.2),grow,need,mill,food}));
const recipes=[
 ['Bánh cà rốt',[[0,2]],15,2],['Mứt dâu',[[1,2]],25,3],['Súp bí',[[2,1],[3,1]],40,5],
 ['Kem cực quang',[[4,1],[5,1]],60,12],['Bánh mì',[[6,2]],20,2],['Bánh táo',[[6,1],[7,1]],35,4],
 ['Ngũ cốc',[[8,1],[3,2]],65,10],['Trà đào',[[9,1],[1,1]],90,11],
 ['Sữa chua quả mọng',[[10,1],[4,1]],105,17],['Bánh sen',[[11,1],[6,2]],120,20],
 ['Thạch sao',[[12,1],[1,1]],90,15],['Mật trăng',[[13,1],[8,1]],115,35],['Nước phượng',[[14,1],[5,1]],180,58]
].map(([name,uses,seconds,food])=>({name,uses,seconds:Math.round(seconds*1.2),food,need:Math.max(...uses.map(([i])=>crops[i].need))}));
const floors=[0,6,18,40,75];
const terraces=[
 ['Đồng Cỏ','Hái cây để mở tầng tiếp theo.'],
 ['Đồi Hoa Đào','Cây chín nhanh hơn 20%.'],
 ['Rừng Lá Thu','Thêm 1 phần ăn cho mỗi 30 phút cây lớn.'],
 ['Suối Băng','Cây được pet tưới cho thêm 1 sao khi hái.'],
 ['Vườn Trăng','Hái được hai nông sản nếu kho còn chỗ.']
];

// Growing seconds behind one more garden point. The first six pots score one
// each whatever they grow.
export const pointCost=score=>score<6?0:score<18?360:score<40?3600:score<75?10800:17280;
// Pets and fish above the lowest grade take this much more work to unlock.
// Their tables keep the plain numbers, so a new entry is raised the same way.
export const rareEffort=1.5;
// Later points cost more growing time, so a goal is raised by its time and
// not by its number. The first six pots count like the points after them.
export function rareScore(score){
 const cost=n=>Math.max(360,pointCost(n));
 let left=0,goal=0;
 for(let n=0;n<score;n++)left+=cost(n)*rareEffort;
 while(left>=cost(goal)/2)left-=cost(goal++);
 return goal
}

export const catalog={crops,recipes,floors,terraces};
