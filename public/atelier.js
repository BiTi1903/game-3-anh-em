// Append-only pairs. Each part is a distinct shop item, including when worn solo.
// Palette order: main fabric, facing, accent, hair, matching everyday dye.
export const atelier=[
 {name:'Dâu Sữa',hair:12,colors:[0xe34971,0xfff3dd,0xffb6c0,0x72333a,1],items:['Cardigan Dâu','Váy Carô Dâu','Mary Jane Dâu','Nơ Dâu Sữa','Băng đô Dâu']},
 {name:'Cà Phê Kem',hair:13,colors:[0x824533,0xffebc6,0xefa43a,0x432637,11],items:['Ghi lê Mocha','Quần Mocha','Oxford Kem','Nơ Mocha','Mũ Bánh Quy']},
 {name:'Sóng Đào',hair:16,colors:[0x2067aa,0xfff7ef,0xff6869,0x3b2849,2],items:['Áo cổ Sóng','Váy thủy thủ','Giày San Hô','Vây Sóng Đào','Mũ Sóng Đào']},
 {name:'Hải Đăng',hair:17,colors:[0x163364,0xfff5dd,0xe34348,0x283257,6],items:['Khoác Hải Đăng','Quần ven biển','Bốt Hải Đăng','Vây Hải Đăng','Mũ Hải Đăng']},
 {name:'Mèo Synth',hair:12,colors:[0x4f2c92,0x62f8e3,0xff669c,0xb8a4ff,5],items:['Áo Synth','Váy nhịp số','Sneaker Synth','Cánh Synth','Tai mèo Synth']},
 {name:'DJ Đêm',hair:15,colors:[0x242342,0x2cdeee,0xd19aff,0x513697,6],items:['Bomber DJ','Cargo DJ','Bốt nhịp số','Cánh âm tần','Tai nghe DJ']},
 {name:'Hồ Ly Lửa',hair:14,colors:[0xc22f40,0xffdf91,0xfff3da,0xfce2bd,7],items:['Áo Hồ Ly','Váy lửa','Hài đốm lửa','Đuôi Hồ Ly','Tai Hồ Ly']},
 {name:'Bạch Hồ',hair:17,colors:[0x224168,0xffe3a0,0x68ebeb,0xd1e5ff,2],items:['Áo Bạch Hồ','Quần Bạch Hồ','Bốt Bạch Hồ','Đuôi Bạch Hồ','Tai Bạch Hồ']},
 {name:'Hồng Nhung',hair:16,colors:[0x762348,0xffc662,0xe34369,0x45203b,7],items:['Áo nhung hồng','Váy hoa hồng','Hài nhung','Cánh hồng','Kẹp hồng nhung']},
 {name:'Bá Tước',hair:13,colors:[0x301d43,0xf7c879,0xcb3052,0x2b2037,6],items:['Vest Bá Tước','Quần Bá Tước','Oxford Đỏ','Cánh nhung','Mũ Bá Tước']},
 {name:'Trăng Sao',hair:14,colors:[0x5231af,0xffdf85,0x85f7ff,0x93aaff,12],items:['Áo Ngân Tinh','Váy thiên thanh','Hài Trăng','Cánh Trăng','Vương miện Trăng']},
 {name:'Tinh Tú',hair:15,colors:[0x192761,0xa4fbff,0xffd66b,0x4769bd,6],items:['Áo Tinh Tú','Quần tinh vân','Giày Sao','Cánh Sao','Vương miện Sao']}
];
const haircuts=['Buộc hai bên','Mái cà phê','Suối mây','Tóc layer','Đuôi ruy băng','Rẽ ngôi gió'];
const fees=[[420,340,180,380,240],[600,500,250,600,300],[860,720,360,950,500],
 [1200,980,450,1400,680],[1500,1200,550,1800,820],[1900,1500,680,2200,990]];
export const offsets={7:12,21:41,23:40,24:12,28:23,43:25};
export function extendCatalog(options,cuts,prices){
 for(const [i,slot] of [7,21,23,24,28,43].entries()){
  const names=options[slot-7].list;
  if(names.length!==offsets[slot])throw new Error('Sai vị trí trang phục '+slot);
  const pieces=slot===7?haircuts:atelier.map(style=>style.items[i-1]);
  for(const [n,name] of pieces.entries()){
   const id=names.push(name)-1;
   cuts[slot][n%2].push(id);
   prices[slot][id]=slot===7?300:fees[n>>1][i-1]
  }
 }
}
