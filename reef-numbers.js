import {numbers} from './numbers.js?v=3e38f317e5d8';
// Prices, times and rewards of Đảo San Hô that are not a column of a table.
const pearl={unit:'ngọc'},percent={unit:'%',max:100},shell={unit:'vỏ'};
const tanks=['Cấp 1','Cấp 2','Cấp 3','Cấp 4','Cấp 5'];
const forms=['Vây lụa','Vảy ngọc','Vương miện','Thức tỉnh'];

export const tankPlan=numbers('reef.tank',{area:'reef',title:'Bể cá'},{
 cost:[[158,398,938,1320],'Giá nâng bể',{...pearl,min:1,names:tanks.slice(1)}],
 room:[[3,5,10,15,20],'Số cá nuôi được',{unit:'con',min:1,max:20,rising:true,names:tanks}],
 filter:[[5,10,15,20,25],'Lượng bẩn chịu được',{min:1,max:999,rising:true,names:tanks}],
 clear:[70,'Bể phải sạch từ mức này mới ra ngọc',percent]
});
export const sale=numbers('reef.sale',{area:'reef',title:'Bán cá'},{
 base:[30,'Cá cấp 1 bán được, so với giá trị loài',percent],level:[4,'Thêm mỗi cấp',{unit:'%',max:50}],
 rare:[10,'Cá đột biến thêm',pearl],form:[[5,21,61,136],'Theo bậc tiến hóa',{...pearl,names:forms}]
});
export const evolve=numbers('reef.evolve',{area:'reef',title:'Cá lớn & tiến hóa'},{
 level:[3,'Điểm trưởng thành cho mỗi cấp cá',{unit:'điểm',min:1,max:15}],
 need:[[2,4,6,6],'Cấp cá cần có',{min:1,max:6,names:forms}],bond:[[6,18,36,65],'Thân thiết cần có',{max:100,names:forms}],
 cost:[[12,42,110,270],'Giá',{...pearl,names:forms}],shells:[[0,1,3,5],'Vỏ',{...shell,names:forms}],
 meal:[[1,2,4,5],'Ngọc thêm mỗi bữa ăn',{...pearl,names:forms}],
 species:[11,'Thức tỉnh: cộng vào giá theo số thứ tự loài',pearl],rank:[1,'Thức tỉnh: thêm vỏ mỗi hạng loài',shell]
});
export const breeding=numbers('reef.breeding',{area:'reef',title:'Ghép đôi cá'},{
 cost:[52,'Giá, so với giá mua loài con',{unit:'%',max:1000}],least:[12,'Giá thấp nhất',pearl],
 seconds:[48,'Thời gian ấp cơ bản',{time:'s',min:1}],species:[21.6,'Thời gian thêm theo số thứ tự loài',{unit:'giây',step:.1}],
 rarer:[50,'Loài trên hạng thường ấp lâu hơn',{unit:'%',max:1000}],
 rare:[5,'Tỷ lệ cá đột biến cơ bản',percent],bond:[5,'Mỗi điểm thân thiết của cặp cha mẹ, chia cho',{min:1,note:'Số càng nhỏ, thân thiết càng tăng tỷ lệ.'}],
 parent:[5,'Mỗi cha mẹ đột biến thêm',percent],most:[55,'Tỷ lệ tối đa',percent],mark:[25,'Tỷ lệ ra hoa văn mới',percent]
});
export const diving=numbers('reef.diving',{area:'reef',title:'Thưởng thêm khi lặn'},{
 form:[[2,4,8,10],'Ngọc theo bậc tiến hóa, nhân với thứ tự vùng lặn',{...pearl,names:forms}],
 faster:[10,'Mỗi bậc tiến hóa giảm thời gian lặn (tối đa 3 bậc)',{unit:'%',max:15}]
});
