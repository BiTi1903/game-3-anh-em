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
 ['Đốm nắng','Vành trăng tím','Vũ khúc nhật thực',14,5,9,'stars']
].map(row=>{
 if(!row)return null;
 const [bud,bloom,legend,crop,start,peak,stat]=row;
 return {bud,bloom,legend,crop,start,peak,stat}
});

// The first crop is the favourite. A second choice helps species whose
// favourite may only unlock after the player has hatched them.
const alternate=[null,
 2,1,null,0, 1,3,1,3, 0,2,7,5, 1,4,5,4,
 5,7,6,5, 8,6,1,6, 1,4,8,9, 10,4,5,9
];
export const petDiet=id=>traits[id]?[traits[id].crop,...(alternate[id]==null?[]:[alternate[id]])]:[];

export function talent(id,level,awakened=false){
 const t=traits[id];
 const tier=level===10&&awakened?3:level>=t.peak?2:level>=t.start?1:0;
 const value=tier*(t.stat==='speed'?8:t.stat==='food'?3:1);
 return {tier,stat:t.stat,value,name:['Sơ sinh',t.bud,t.bloom,t.legend][tier]}
}

// The badge colour is shared by the hatchery, portraits and the live model.
export const inheritance={
 speed:{color:0x78dbff,bonus:'làm nhanh hơn 6%'},
 food:{color:0x7ed689,bonus:'+2 phần ăn'},
 stars:{color:0xffaf64,bonus:'+1 sao'}
};
export const inherited=id=>inheritance[traits[id]?.stat];

export const accessories=['Không đeo','Nơ đào','Ngọc biển','Vương miện'];
export const bonds=[0,0,10,20];

export function equippedCharm(farm,choices,id){
 const kind=choices?.[id];
 return Number.isInteger(kind)&&accessories[kind]&&farm?.affection?.[id]>=bonds[kind]?kind:0
}
