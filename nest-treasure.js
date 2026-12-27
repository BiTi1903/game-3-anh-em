import {table} from './numbers.js?v=efdc162e0c78';
// Kho báu of Tổ Ấm: collections of eight rare pieces. A collection opens
// with the home level. Its pieces open one after another: a piece can be bought
// when the piece before it is owned and its own goal is met. The last piece is
// a gift for whoever owns the other seven. Never rename an id, and append only.

// What a goal counts, in words. {n} is the number a player must reach.
export const goals={
 kinds:'Sở hữu {n} loại đồ, kể cả đồ trong kho',stars:'Được {n} sao từ đơn khách',full:'Làm {n} đơn khách đạt 3 sao',gleam:'Nâng {n} loại đồ lên 3 sao',skins:'Sở hữu {n} mẫu giấy dán, sàn, cửa, mái',
 hero:'Nhân vật lên cấp {n}',pets:'Đón {n} loại Pet về đảo',fish:'Nuôi {n} loài cá khác nhau',garden:'Đạt {n} điểm vườn',guard:'Thắng {n} màn Vườn Hộ Vệ'
};
// id, name, style, home level, colours of the banner, words, goals of the first
// seven pieces, then the pieces: id | name | width | depth | height | gold |
// comfort | place | kinds | more. The columns are those of nest-data.js.
const set=(id,name,style,level,ink,say,steps,rows,grade)=>({id,name,grade,style,level,ink,say,steps:steps.map(([goal,need])=>({goal,need})),rows,ids:rows.trim().split('\n').map(r=>r.split('|')[0])});
export const sets=[
 set('ngot','Xứ sở kẹo','keo',2,['#ffd9e6','#ff86ac'],'Bánh kẹo to bằng cái nhà, đoàn tàu chạy vòng quanh.',[['kinds',52],['stars',8],['kinds',66],['gleam',2],['full',4],['stars',18],['kinds',82]],`
kstool|Ghế đôn macaron|.5|.5|.42|600|30|f|seat|q.42
klolli|Kẹo mút khổng lồ|.8|.62|1.95|800|34|f|art,play,light|l1.5
kdonut|Sofa bánh vòng|1.6|1.1|1.25|1000|40|f|seat,sofa|q.42
kgum|Máy kẹo viên|.7|.7|1.7|1200|44|f|food,play|
kbed|Giường bánh kem|1.85|2.2|1.25|1500|50|f|bed|b.58
kfount|Đài phun sô-cô-la|1.2|1.2|1.6|1800|56|f|food,water|
khouse|Nhà bánh gừng|2.2|2.2|2.65|2400|66|f|play,light|l.6
ktrain|Đoàn tàu kẹo|3.2|3.2|1.3|3000|90|f|play,music,light|l.8`),
 set('hoi','Hội chợ mây','hoi',3,['#ffe6c2','#ff8a5c'],'Đèn màu, thuyền hải tặc và vòng quay trên cao.',[['full',3],['hero',10],['stars',16],['gleam',4],['full',7],['hero',16],['stars',30]],`
hpop|Xe bắp rang|1.45|.9|2|900|34|f|food,light|l1.2
hclaw|Máy gắp thú|1|1.1|2|1100|38|f|play,screen,light|l1.3
hballoon|Chùm bóng bay|1.1|.95|2.15|1200|40|f|play,art|
hbumper|Xe điện đụng|1.1|1.6|1.3|1500|44|f|play,seat|q.5
hgate|Cổng hội chợ|2.85|.55|3.1|1800|50|f|light,art|l2.2
hship|Thuyền hải tặc|3.4|1.4|3.05|2300|58|f|play,seat|
hcarousel|Vòng quay ngựa gỗ|3.25|3.25|3.5|3200|72|f|play,music,light|l2
hwheel|Đu quay khổng lồ|4.15|1.4|4.5|4200|110|f|play,light|l2.6`),
 set('bien','Thủy cung san hô','bien',4,['#c4f1f7','#3aa9d8'],'Sứa phát sáng, giường vỏ sò và cá heo nhảy múa.',[['fish',6],['stars',20],['fish',10],['skins',8],['fish',15],['gleam',8],['fish',22]],`
bjelly|Đèn sứa biển|.62|.62|1.1|1200|38|c|light,pet|l.7
bcoral|San hô phát sáng|.8|.65|.9|1400|42|f|plant,light,flower|l.5
bchest|Rương ngọc trai|.95|.85|.95|1700|46|f|store|
bshell|Ghế vỏ sò|1.1|1.1|1.2|2000|52|f|seat|q.44
bbed|Giường trai ngọc|2.15|2.4|1.6|2500|60|f|bed,light|b.58,l.6
bseahorse|Cá ngựa ôm ngọc|.7|.7|1.75|2900|66|f|art,light|l1.2
barch|Hồ cá vòm cổng|3.2|1.2|2.65|3800|80|f|water,pet,light|l1.5
bdolphin|Đài phun cá heo|2.6|2.6|1.5|5000|125|f|water,light|l.8`),
 set('tien','Rừng tiên','tien',5,['#dff3c9','#5fae62'],'Nấm khổng lồ, kỳ lân và cái cây biết phát sáng.',[['garden',300],['kinds',100],['garden',900],['full',10],['garden',2000],['skins',12],['garden',4000]],`
tmush|Ghế nấm đỏ|.6|.6|.55|1500|40|f|seat|q.52
tjar|Lọ đom đóm|.24|.24|.38|1700|44|t|light|l.15
tbutter|Đèn đàn bướm|1|1|1|2100|50|c|light,flower|l.5
tswing|Xích đu hoa|1.9|1.1|2.3|2500|56|f|seat,flower,plant|q.6
thouse|Nhà nấm cổ tích|2.2|2.25|3|3000|64|f|play,light|l.9
tgate|Cổng hoa mặt trăng|2.6|.6|2.55|3500|72|f|flower,plant,light|l1.6
tuni|Kỳ lân trắng|1.1|1.85|2.05|4500|88|f|art,pet|
ttree|Cây thần ánh sáng|2.75|2.75|4|6000|140|f|plant,flower,light|l2.4`),
 set('trang','Cung trăng','trang',6,['#fff1c9','#5d74c9'],'Thỏ ngọc giã bánh, chú Cuội và chị Hằng đang chờ.',[['pets',8],['stars',36],['pets',13],['gleam',12],['pets',18],['full',14],['pets',25]],`
gcloud|Đệm mây|.92|.88|.45|1800|44|f|seat|q.4
glan|Đèn ông sao lớn|.85|.32|1|2000|48|c|light,fest|l.5
grabbit|Thỏ ngọc giã bánh|1.1|.95|1.2|2500|54|f|pet,art,fest|
gkeoquan|Đèn kéo quân|.62|.62|.82|2900|60|t|light,fest|l.35
gtable|Bàn trăng rằm|1.15|1.1|.5|3300|66|f|table,light|s.5,l.7
gbed|Giường thuyền trăng|1.7|2.3|1.65|4000|76|f|bed,light|b.62,l1
gtree|Cây đa chú Cuội|2.5|2.5|3.4|5000|92|f|plant,light|l1.9
gmoon|Cổng cung trăng|3.75|2|3.55|7000|155|f|art,light|l2`),
 set('phep','Tháp phép thuật','phep',6,['#e5d8ff','#7a4fd0'],'Sách bay, vạc thần và một chú rồng nhỏ trên nóc tháp.',[['gleam',10],['guard',15],['gleam',16],['stars',45],['guard',30],['gleam',22],['guard',45]],`
pbook|Sách phép bay|.5|.42|.55|2000|46|t|book,light|l.3
pcrystal|Cầu pha lê|.34|.34|.48|2300|50|t|light,play|l.25
pcauld|Vạc thần|1.05|1.05|1.2|2800|58|f|cook,fire,light|l.9
pbroom|Chổi bay|.45|.35|1.65|3200|62|w|art,play|u.5
pclock|Đồng hồ bánh răng|1.05|.6|2.5|3700|70|f|art|
pshelf|Kệ thần dược|1.6|.45|2.3|4400|80|f|store,light|l1.1
pmirror|Gương thần|1.85|.6|2.3|5400|96|f|mirror,light|l1.1
pdragon|Tháp rồng con|2.3|2.3|3.4|7800|165|f|pet,fire,light|l1.4`),
 set('bang','Lâu đài băng','bang',7,['#dff4ff','#4f9fe0'],'Băng pha lê lấp lánh, tuyết rơi không bao giờ tan.',[['guard',20],['hero',22],['skins',18],['guard',40],['kinds',130],['hero',28],['guard',56]],`
ilamp|Đèn tinh thể|.5|.5|1.7|2600|52|f|light|l1.1
ichair|Ghế băng|.65|.68|1.3|3000|56|f|seat|q.48
ibear|Gấu trắng tặng quà|.95|1.05|1.45|3600|64|f|pet,play|
iswan|Thiên nga băng|.9|1.25|1.35|4300|72|f|art,light|l.6
ichand|Đèn chùm băng|1.25|1.25|1.2|5000|82|c|light|l.5
ipiano|Dương cầm pha lê|1.7|1.8|1.75|6000|96|f|music|
ithrone|Ngai băng|1.7|1.3|2.35|7500|115|f|seat,light|q.52,l1.4
icastle|Lâu đài tuyết|3|3|3.5|10000|185|f|art,light|l1.6`),
 set('rong','Điện rồng vàng','rong',8,['#ffe9b8','#c22f36'],'Trống đồng, ngai rồng và rồng vàng Thăng Long.',[['stars',50],['pets',20],['skins',24],['full',18],['hero',30],['gleam',28],['stars',70]],`
rdrum|Trống đồng|.95|.95|.76|3500|60|f|music,art,table|s.75
rurn|Lư hương|.46|.4|.62|3900|64|t|art,fire|
rvase|Bình gốm Chu Đậu|.58|.58|1.1|4600|74|f|art|
rscreen|Bình phong rồng|2.4|.5|2.1|5400|84|f|art|
rlan|Đèn lồng cung đình|.95|.95|1.2|6300|96|c|light|l.6
rpillar|Cột rồng cuốn|.85|.95|2.7|7500|112|f|art|
rthrone|Ngai rồng|1.9|1.3|2|9500|135|f|seat,light|q.6,l1.6
rdragon|Rồng vàng Thăng Long|3.3|2.1|3.2|13000|215|f|art,light|l1.8`),
 set('sao','Trạm vũ trụ','sao',9,['#cfd8ff','#27207a'],'Tên lửa, đĩa bay và cánh cổng sang thiên hà khác.',[['hero',30],['kinds',160],['fish',26],['hero',35],['guard',60],['gleam',36],['hero',40]],`
splanet|Đèn hệ mặt trời|1.4|1.4|1|4500|68|c|light|l.5
srobot|Robot giúp việc|.65|.45|1|5200|74|f|play,screen|
spod|Ghế trứng phi thuyền|1.05|1.05|1.5|6200|86|f|seat,light|q.55,l1
sbed|Giường phi thuyền|1.55|2.45|1.2|7400|98|f|bed,light|b.6,l.8
sdesk|Bàn điều khiển|2|.8|1.4|8800|114|f|table,screen,light|l1.1
sufo|Đĩa bay|2.35|2.35|2.1|10500|135|f|play,light|l1
srocket|Tên lửa|1.85|1.65|3.6|13000|160|f|play,light|l1.2
sgate|Cổng thiên hà|3.3|1.2|3.5|17000|255|f|art,light|l1.8`),
 set('thien','Thiên cung','thien',10,['#fff7e2','#f0b94a'],'Phượng hoàng, ngựa bay và một tòa lâu đài lơ lửng.',[['full',24],['pets',32],['skins',32],['fish',30],['gleam',45],['guard',72],['stars',90]],`
hrug|Thảm mây vàng|3.1|2.2|.04|6000|80|r|rug|
hharp|Đàn hạc vàng|1.4|.45|1.85|7000|90|f|music|
hbath|Bồn tắm vàng|2.05|.95|1.2|8500|105|f|bath|
hchand|Đèn chùm mặt trời|1.35|1.35|1.35|10000|125|c|light|l.7
hbed|Giường thiên thần|2.6|2.6|2.9|12500|150|f|bed,light|b.6,l1.4
hpeacock|Chim công ngọc|2.55|1.1|2|15000|175|f|pet,art,light|l1
hphoenix|Phượng hoàng lửa|3.4|1.6|2.3|20000|210|f|pet,fire,light|l1.5
hpalace|Cung điện lơ lửng|4.1|3.8|3.95|26000|320|f|art,light|l1.8`),
 set('lien','Liên Hoa Lưu Ly','lien',11,['#d6fff1','#169984'],'Đài sen hồng, chuông ngọc và lầu sen trên mặt hồ.',[['kinds',170],['skins',36],['full',26],['hero',41],['gleam',48],['guard',74],['stars',96]],`
jlotus|Đèn sen ngậm ngọc|1.1|1.1|.92|7500|105|f|art,light|l.62
jseat|Ghế cánh sen|1.3|1.25|1.12|8800|120|f|seat|q.51
jbell|Chuông gió lưu ly|1.05|1.05|1.55|10500|138|c|art,light|l.75
jmirror|Gương hồ ngọc|1.55|.65|2.12|13000|160|f|art,light|l1.4
jspring|Suối sen đôi|2.25|2.25|1.85|15500|185|f|art,light|l1.2
jbridge|Cầu sen trăng|2.9|1.6|1.55|19000|215|f|art,light|l1.15
jgate|Cổng ngọc như ý|3.2|1.08|3.3|24000|255|f|art,light|l2.6
jpagoda|Lầu sen lưu ly|3.8|3.8|4.1|30000|380|f|art,light|l2.2`,'Huyền thoại'),
 set('tinhvan','Đền Tinh Tú','tinhvan',13,['#e5deff','#472289'],'Những hành tinh xoay quanh một ngôi đền lơ lửng giữa các vì sao.',[['kinds',190],['full',30],['hero',44],['skins',42],['guard',78],['gleam',55],['stars',108]],`
zxgem|Lõi sao băng|1|1|1.45|9000|125|f|art,light|l1
zxmoon|Đèn trăng khuyết|1.5|1.35|1.68|11000|145|c|light|l.77
zxdesk|Bàn chòm sao|1.8|1.8|.85|13500|165|f|table,light|l.62
zxscope|Kính ngắm ngân hà|1.6|1.7|2|16000|190|f|art,light|l1.6
zxsolar|Thiên cầu vạn sắc|2|2|2.45|19500|220|f|art,light|l1.5
zxthrone|Ngai sao Bắc Đẩu|2|1.5|2.6|24000|255|f|seat,light|q.69,l1.9
zxportal|Cổng xoáy tinh vân|3.5|1.45|3.62|30000|300|f|art,light|l1.8
zxtemple|Thần điện tinh tú|4.2|4.2|4.45|40000|460|f|art,light|l2.4`,'Thần thoại')
];
export const setIds=sets.map(q=>q.id);
table('nest.sets',{area:'nest',title:'Kho báu · Bộ sưu tập',name:q=>q.name},sets,{
 level:['Mở ở cấp nhà',{unit:'cấp',min:1,max:15}],...Object.fromEntries(Array.from({length:7},(_,i)=>['steps.'+i+'.need',[(q)=>'Món '+(i+1)+' · '+goals[q.steps[i].goal].replace('{n}','…'),{min:0}]]))
});
