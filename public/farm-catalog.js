// Never reorder crops, recipes or species. Saved plots and jobs use their indices.
const crops=[
 ['Cà rốt',15,1,0],['Dâu tây',60,3,0],['Bí vàng',180,7,0],['Bắp',90,5,6],
 ['Nho tím',240,10,12],['Thanh long',420,18,18],['Lúa mì',30,2,3],['Táo đỏ',150,8,9],
 ['Hướng dương',300,14,25],['Đào tiên',480,24,40],['Việt quất',600,32,55],['Sen trắng',900,50,75],
 ['Dâu tinh tú',180,32,18],['Sen nguyệt',480,85,40],['Quả phượng',720,160,75]
].map(([name,seconds,food,need])=>({name,seconds,food,need}));
const recipes=[
 ['Bánh cà rốt',[[0,2]],15,5],['Mứt dâu',[[1,2]],25,12],['Súp bí',[[2,1],[3,1]],40,23],
 ['Kem cực quang',[[4,1],[5,1]],60,50],['Bánh mì',[[6,2]],20,9],['Bánh táo',[[6,1],[7,1]],35,19],
 ['Ngũ cốc',[[8,1],[3,2]],65,43],['Trà đào',[[9,1],[1,1]],90,52],
 ['Sữa chua quả mọng',[[10,1],[4,1]],105,77],['Bánh sen',[[11,1],[6,2]],120,105],
 ['Thạch sao',[[12,1],[1,1]],90,78],['Mật trăng',[[13,1],[8,1]],115,190],['Nước phượng',[[14,1],[5,1]],180,360]
].map(([name,uses,seconds,food])=>({name,uses,seconds,food,need:Math.max(...uses.map(([i])=>crops[i].need))}));
const floors=[0,6,18,40,75];
const terraces=[
 ['Đồng Cỏ','Hái cây để mở tầng tiếp theo.'],
 ['Đồi Hoa Đào','Cây chín nhanh hơn 20%.'],
 ['Rừng Lá Thu','Mỗi chậu thu hoạch thêm 1 phần ăn.'],
 ['Suối Băng','Cây được pet tưới cho thêm 1 sao khi hái.'],
 ['Vườn Trăng','Hái được hai nông sản nếu kho còn chỗ.']
];

export const catalog={crops,recipes,floors,terraces};
