import {numbers,table,derive} from './numbers.js?v=8acb9f0976c7';
import {sets} from './nest-treasure.js?v=8acb9f0976c7';
import {special} from './nest-special.js?v=8acb9f0976c7';
import {purse} from './shop-numbers.js?v=8acb9f0976c7';
import {vipJobs,ruleNames} from './nest-vip.js?v=8acb9f0976c7';
import {hangs,heightOf} from './nest-tops.js?v=8acb9f0976c7';
import {gradeOf} from './nest-grades.js?v=8acb9f0976c7';
export {nestPay} from './nest-pay.js?v=8acb9f0976c7';
// Everything that can stand in Tổ Ấm and what it costs. The page and the server
// read the same tables. Ids are saved in player profiles: never rename one.

const prices=numbers('nest.tele',{area:'nest',title:'Hiệu ứng Tele'},{
 lotus:[1200,'Sen Ngọc',{unit:'vàng',min:1}],solar:[3200,'Nhật Thực',{unit:'vàng',min:1}],
 prism:[25,'Cánh Pha Lê',{unit:'kim cương',min:1}],nova:[60,'Thiên Hà',{unit:'kim cương',min:1}],
 ray:[650,'Trụ Ánh Sáng',{unit:'vàng',min:1}],sakura:[1900,'Mưa Hoa Đào',{unit:'vàng',min:1}],
 frost:[2700,'Băng Tinh',{unit:'vàng',min:1}],rune:[35,'Thánh Trận',{unit:'kim cương',min:1}],
 aurora:[48,'Cực Quang',{unit:'kim cương',min:1}],
 phoenix:[900,'Phượng Hoàng Lửa',{unit:'kim cương',min:1}],dragons:[1400,'Song Long Chầu Nguyệt',{unit:'kim cương',min:1}],
 astral:[2200,'Cổng Thần Vũ Trụ',{unit:'kim cương',min:1}],
 foxfire:[3200,'Cửu Vĩ Thiên Hồ',{unit:'kim cương',min:1}],swords:[4500,'Vạn Kiếm Quy Tông',{unit:'kim cương',min:1}],
 chronos:[6800,'Đồng Hồ Thời Không',{unit:'kim cương',min:1}]
});
export const bridges={
 wood:{name:'Gỗ đèn lồng',half:1.15},
 jade:{name:'Ngọc bích',half:1.34},
 cloud:{name:'Đường mây',half:1.5},
 rainbow:{name:'Cầu vồng ngang',half:1.65},
 royal:{name:'Hoàng gia',half:1.78},
 city:{name:'Đại lộ ánh sao',half:1.95}
};
// `rank` orders the shop and colours the name (grade-name.js), 0 plain to 4 rarest.
export const portals={
 mist:{name:'Mây trắng',rank:0,price:0},
 lotus:{name:'Sen Ngọc',rank:0,get price(){return prices.lotus}},
 solar:{name:'Nhật Thực',rank:1,get price(){return prices.solar}},
 prism:{name:'Cánh Pha Lê',rank:2,get gems(){return prices.prism}},
 nova:{name:'Thiên Hà',rank:2,get gems(){return prices.nova}},
 ray:{name:'Trụ Ánh Sáng',rank:0,get price(){return prices.ray}},
 sakura:{name:'Mưa Hoa Đào',rank:1,get price(){return prices.sakura}},
 frost:{name:'Băng Tinh',rank:1,get price(){return prices.frost}},
 rune:{name:'Thánh Trận',rank:2,get gems(){return prices.rune}},
 aurora:{name:'Cực Quang',rank:2,get gems(){return prices.aurora}},
 // grand: the masterpieces, drawn in nest-portals-grand.js
 phoenix:{name:'Phượng Hoàng Lửa',rank:3,grand:true,get gems(){return prices.phoenix}},
 dragons:{name:'Song Long Chầu Nguyệt',rank:3,grand:true,get gems(){return prices.dragons}},
 astral:{name:'Cổng Thần Vũ Trụ',rank:3,grand:true,get gems(){return prices.astral}},
 // myth: dearer still, drawn in nest-portals-myth.js
 foxfire:{name:'Cửu Vĩ Thiên Hồ',rank:4,grand:true,myth:true,get gems(){return prices.foxfire}},
 swords:{name:'Vạn Kiếm Quy Tông',rank:4,grand:true,myth:true,get gems(){return prices.swords}},
 chronos:{name:'Đồng Hồ Thời Không',rank:4,grand:true,myth:true,get gems(){return prices.chronos}}
};

export const cats=[
 ...special.map(q=>[q.id,q.name,q.icon]),
 ['khach','Phòng khách'],['thang','Cầu thang','up'],['ngu','Phòng ngủ'],['bep','Bếp & ăn'],['tam','Phòng tắm'],['lam','Học & chơi'],['den','Đèn'],
 ['tuong','Treo tường'],['tham','Thảm'],['cay','Cây & hoa'],['nho','Đồ nhỏ'],['vuon','Sân vườn'],['xe','Xe cộ'],['viet','Quê Việt'],['le','Lễ hội'],['thu','Thú cưng']
];
export const styles={moc:'Mộc mạc',keo:'Kẹo ngọt',hien:'Hiện đại',sang:'Hoàng gia',viet:'Quê Việt',le:'Lễ hội',xanh:'Thiên nhiên',hoi:'Hội chợ',bien:'Đại dương',tien:'Cổ tích',trang:'Cung trăng',phep:'Phép thuật',bang:'Băng tuyết',rong:'Cung đình',sao:'Vũ trụ',thien:'Thiên cung',lanh:'Lấp lánh',mong:'Vườn mộng mơ',dieu:'Nhạc viện',he:'Mùa hè',lien:'Lưu ly',tinhvan:'Tinh tú'};
// The styles with their own shelf in the shop. The others belong to Kho báu.
export const shopStyles=['moc','keo','hien','sang','viet','le','xanh'];
// What a guest can ask for. The words follow "cần".
export const kinds={seat:'ghế',sofa:'sofa',bed:'giường',table:'bàn',store:'tủ hoặc kệ',light:'đèn',plant:'cây xanh',art:'tranh hoặc đồ treo',rug:'thảm',cook:'bếp nấu',sink:'bồn rửa',fridge:'tủ lạnh',bath:'bồn tắm hoặc vòi sen',toilet:'bồn cầu',play:'đồ chơi',music:'nhạc cụ',screen:'màn hình',book:'sách',pet:'đồ cho thú cưng',water:'hồ nước',fire:'lửa ấm',fest:'đồ lễ hội',mirror:'gương',food:'món ăn',flower:'hoa',ride:'xe',stair:'cầu thang'};

// id | name | group | width | depth | height | gold | comfort | home level |
// place (f floor, r rug, w wall, t on a table, c ceiling) | style | kinds | more
//   l  height of a lamp   (what may stand on a piece is measured in nest-tops.js)
//   q  height of a seat   b height of a mattress     u  usual height on a wall
//   g  diamonds, for a piece that gold cannot buy
const rows=`
sofa2|Sofa đôi|khach|1.7|.85|.85|260|12|1|f|moc|seat,sofa|q.42
sofa3|Sofa dài ba chỗ|khach|2.3|.9|.85|420|17|2|f|hien|seat,sofa|q.42
sofal|Sofa góc chữ L|khach|2.5|1.7|.8|780|26|4|f|hien|seat,sofa|q.42
armchair|Ghế bành|khach|.95|.9|.95|170|8|1|f|moc|seat|q.42
royalsofa|Trường kỷ nhung|khach|1.9|.85|1.1|1300|34|7|f|sang|seat,sofa|q.45
cloudsofa|Sofa mây|khach|2|1|.95|900|28|5|f|keo|seat,sofa|q.44
beanbag|Ghế lười|khach|.9|.9|.7|110|6|1|f|keo|seat|q.42
rocker|Ghế bập bênh|khach|.7|1|1.05|190|9|2|f|moc|seat|q.45
stool|Ghế đôn tròn|khach|.45|.45|.42|45|3|1|f|moc|seat|q.42
ottoman|Đôn nệm|khach|.7|.5|.4|80|4|1|f|sang|seat|q.4
coffee|Bàn trà gỗ|khach|1.1|.65|.42|120|6|1|f|moc|table|
coffeer|Bàn trà tròn|khach|.9|.9|.42|140|6|1|f|hien|table|
glasstable|Bàn trà kính|khach|1.1|.7|.42|320|12|4|f|hien|table|
side|Bàn nhỏ cạnh sofa|khach|.5|.5|.52|70|4|1|f|moc|table|
tvstand|Kệ tivi|khach|1.7|.45|.48|180|8|1|f|moc|store|
tv|Tivi màn hình rộng|khach|1.3|.25|.85|480|16|2|t|hien|screen|a
retrotv|Tivi cổ|khach|.6|.45|.6|210|9|2|t|moc|screen|a
bookcase|Tủ sách cao|khach|1.1|.35|2|240|10|1|f|moc|store,book|
booklow|Kệ sách thấp|khach|1.2|.35|.85|150|7|1|f|moc|store,book|
shelfcube|Kệ ô vuông|khach|1.2|.38|1.2|190|8|2|f|hien|store|
cabinet|Tủ trưng bày kính|khach|1|.42|1.9|620|20|5|f|sang|store|
console|Bàn console|khach|1.2|.35|.8|160|7|2|f|sang|table|
fireplace|Lò sưởi|khach|1.5|.55|1.25|850|28|4|f|sang|fire,light|l.4
clockbig|Đồng hồ quả lắc|khach|.5|.35|1.95|560|18|5|f|sang|store|
coatrack|Cây treo áo|khach|.5|.5|1.7|90|4|1|f|moc|store|
shoebox|Tủ giày|khach|1|.35|.9|130|6|1|f|hien|store|
screen|Bình phong|khach|1.6|.3|1.7|280|11|3|f|viet|art|
fan|Quạt cây|khach|.45|.45|1.3|95|5|1|f|hien|store|a
bed1|Giường đơn|ngu|1.05|2.05|.95|220|12|1|f|moc|bed|b.48
bed2|Giường đôi|ngu|1.75|2.1|1.05|380|18|1|f|moc|bed|b.5
bedcloud|Giường mây|ngu|1.8|2.15|1.2|980|32|5|f|keo|bed|b.5
bedroyal|Giường màn công chúa|ngu|1.9|2.2|2.3|1900|48|8|f|sang|bed|b.55
bedlow|Giường bệt kiểu Nhật|ngu|1.7|2.1|.5|460|19|3|f|hien|bed|b.36
bunk|Giường tầng|ngu|1.1|2.1|1.85|540|22|3|f|keo|bed|b.45
crib|Nôi em bé|ngu|.75|1.2|.95|260|11|2|f|keo|bed|
night|Tủ đầu giường|ngu|.5|.42|.52|85|5|1|f|moc|store|
wardrobe|Tủ quần áo|ngu|1.3|.6|2.05|320|13|1|f|moc|store|
wardrobe3|Tủ áo cửa lùa|ngu|1.9|.62|2.2|720|22|5|f|hien|store|
dresser|Tủ ngăn kéo|ngu|1.1|.48|.88|180|8|1|f|moc|store|
vanity|Bàn trang điểm|ngu|1.1|.5|1.5|360|15|2|f|keo|table,mirror|
vanityroyal|Bàn phấn hoàng gia|ngu|1.2|.5|1.65|1150|32|7|f|sang|table,mirror|
mirrorfloor|Gương đứng|ngu|.65|.4|1.7|190|9|2|f|hien|mirror|
bench|Ghế cuối giường|ngu|1.3|.45|.48|130|6|2|f|sang|seat|q.48
tent|Lều chơi|ngu|1.3|1.3|1.6|330|14|3|f|keo|play|
toybox|Rương đồ chơi|ngu|.9|.5|.55|140|7|2|f|keo|play,store|
counter|Tủ bếp dưới|bep|1|.6|.88|130|6|1|f|hien|store|
countersink|Tủ bếp có bồn rửa|bep|1|.6|.88|220|9|1|f|hien|sink|
stove|Bếp và lò nướng|bep|.75|.6|.9|320|13|1|f|hien|cook|
stovewood|Bếp củi gang|bep|1|.7|1.6|690|22|5|f|moc|cook,fire|l.4
fridge|Tủ lạnh|bep|.75|.68|1.8|360|14|1|f|hien|fridge|
fridgeretro|Tủ lạnh bo tròn|bep|.7|.65|1.5|520|18|3|f|keo|fridge|
island|Đảo bếp|bep|1.7|.85|.92|480|17|3|f|hien|table,store|
wallcab|Tủ bếp trên|bep|1|.36|.7|120|5|1|w|hien|store|u1.55
hood|Máy hút mùi|bep|.8|.45|.8|230|8|2|w|hien|store|u1.55
table2|Bàn ăn nhỏ|bep|.85|.85|.75|140|7|1|f|moc|table|
table4|Bàn ăn bốn người|bep|1.5|.85|.75|230|10|1|f|moc|table|
tableround|Bàn ăn tròn|bep|1.2|1.2|.75|290|12|2|f|moc|table|
tableroyal|Bàn tiệc dài|bep|2.4|1|.78|1200|33|7|f|sang|table|
chair|Ghế ăn|bep|.45|.48|.9|55|3|1|f|moc|seat|q.45
chairpad|Ghế ăn bọc nệm|bep|.5|.52|.92|95|5|2|f|hien|seat|q.47
chairroyal|Ghế tiệc lưng cao|bep|.52|.55|1.2|300|11|6|f|sang|seat|q.48
barstool|Ghế quầy bar|bep|.42|.42|.95|75|4|2|f|hien|seat|q.7
trolley|Xe đẩy đồ ăn|bep|.75|.45|.85|190|8|3|f|sang|store|
vending|Máy bán nước|bep|.95|.75|1.85|980|26|6|f|hien|food|l1.2
bathtub|Bồn tắm nằm|tam|1.7|.8|.6|420|16|1|f|hien|bath|
clawtub|Bồn tắm chân sư tử|tam|1.7|.85|.8|1100|31|6|f|sang|bath|
shower|Buồng tắm kính|tam|1|1|2.1|520|17|2|f|hien|bath|
toilet|Bồn cầu|tam|.45|.7|.8|160|6|1|f|hien|toilet|
basin|Tủ lavabo|tam|.85|.5|.85|210|9|1|f|hien|sink|
mirrorbath|Gương phòng tắm|tam|.75|.1|.8|110|5|1|w|hien|mirror|u1.15
towel|Giá treo khăn|tam|.6|.12|.6|60|3|1|w|hien|store|u.95
washer|Máy giặt|tam|.65|.62|.88|340|12|2|f|hien|store|a
laundry|Giỏ đồ giặt|tam|.48|.42|.6|55|3|1|f|moc|store|
bathshelf|Kệ phòng tắm|tam|.6|.32|1.4|120|5|2|f|moc|store|
duck|Vịt cao su|tam|.18|.2|.18|35|2|1|t|keo|play|
desk|Bàn học|lam|1.3|.62|.76|170|8|1|f|moc|table|
deskgame|Bàn máy tính|lam|1.6|.7|1.35|890|28|5|f|hien|table,screen|a
chairdesk|Ghế xoay|lam|.6|.6|1.05|150|7|2|f|hien|seat|q.48
computer|Máy tính để bàn|lam|.7|.45|.5|420|14|3|t|hien|screen|a
laptop|Máy tính xách tay|lam|.38|.3|.26|300|10|2|t|hien|screen|
piano|Đàn piano đứng|lam|1.5|.65|1.25|1400|38|6|f|sang|music|a
grand|Đàn piano cánh|lam|1.6|1.8|1.5|3200|70|9|f|sang|music|a
guitar|Đàn ghi-ta|lam|.45|.4|1.05|240|10|2|f|moc|music|a
drums|Bộ trống|lam|1.6|1.2|1.15|980|28|6|f|hien|music|a
recorder|Máy hát đĩa|lam|.5|.45|.72|460|16|4|t|sang|music|a
easel|Giá vẽ|lam|.7|.7|1.6|160|8|2|f|moc|art|
telescope|Kính thiên văn|lam|.8|.8|1.4|620|20|4|f|hien|play|
arcade|Máy chơi game thùng|lam|.7|.8|1.75|1250|33|6|f|hien|play,screen|a l1.3
pooltable|Bàn bida|lam|2.3|1.3|.85|1600|40|7|f|sang|play|
treadmill|Máy chạy bộ|lam|.75|1.6|1.3|700|20|5|f|hien|play|
globe|Quả địa cầu|lam|.4|.4|.5|130|6|2|t|moc|book|
rocket|Tên lửa đồ chơi|lam|.4|.4|.9|180|8|3|f|keo|play|
blocks|Khối gỗ xếp hình|lam|.45|.4|.35|50|3|1|t|keo|play|
lampfloor|Đèn cây|den|.45|.45|1.55|110|6|1|f|moc|light|l1.35
lamparc|Đèn vòm|den|1.1|.4|1.85|340|12|3|f|hien|light|l1.55
lamptable|Đèn bàn|den|.32|.32|.48|70|4|1|t|moc|light|l.35
lampmoon|Đèn mặt trăng|den|.3|.3|.36|220|9|3|t|keo|light|l.2
lampmush|Đèn nấm|den|.34|.34|.4|180|8|3|t|keo|light|l.28
pendant|Đèn thả|den|.45|.45|.8|120|6|1|c|hien|light|l.12
chandelier|Đèn chùm pha lê|den|1.1|1.1|1|1500|40|7|c|sang|light|l.35
paperlamp|Đèn giấy tròn|den|.6|.6|.75|140|7|2|c|hien|light|l.3
sconce|Đèn tường|den|.2|.24|.36|95|5|1|w|sang|light|u1.55 l.2
candles|Nến thơm|den|.3|.25|.24|60|4|1|t|sang|light,fire|l.18
neon|Đèn neon trái tim|den|.8|.08|.7|480|15|4|w|keo|light,art|u1.4 l.35
fairy|Dây đèn đom đóm|den|2|.1|.5|160|8|2|w|keo|light|u1.8 l.2
lava|Đèn dung nham|den|.18|.18|.45|190|8|3|t|hien|light|l.22
paint1|Tranh núi bình minh|tuong|.9|.05|.65|90|5|1|w|moc|art|u1.3
paint2|Tranh biển thuyền buồm|tuong|.9|.05|.65|90|5|1|w|xanh|art|u1.3
paint3|Tranh trừu tượng|tuong|.7|.05|.9|140|7|2|w|hien|art|u1.15
paint4|Bộ ba khung ảnh|tuong|1.2|.05|.6|120|6|1|w|keo|art|u1.3
portrait|Tranh khung vàng|tuong|.9|.08|1.1|700|22|6|w|sang|art|u1.1
clock|Đồng hồ treo tường|tuong|.42|.08|.42|65|4|1|w|hien|art|u1.6
mirrorwall|Gương tròn|tuong|.7|.06|.7|120|6|1|w|hien|mirror|u1.25
mirrorsun|Gương mặt trời|tuong|.95|.07|.95|520|17|5|w|sang|mirror|u1.2
shelf|Kệ treo tường|tuong|.9|.26|.3|70|4|1|w|moc|store|u1.35
shelfplant|Kệ cây treo|tuong|.9|.26|.55|130|7|2|w|xanh|plant,store|u1.3
curtain|Rèm cửa|tuong|1.5|.16|2.15|130|6|1|w|moc|art|u.3
flags|Dây cờ|tuong|2|.06|.4|60|4|1|w|keo|art|u1.9
tapestry|Thảm treo tường|tuong|.9|.05|1.3|210|9|3|w|xanh|art|u.95
aircon|Máy lạnh|tuong|.95|.24|.3|260|7|2|w|hien|store|u2.15
map|Bản đồ kho báu|tuong|1.1|.05|.75|170|8|2|w|moc|art,book|u1.2
swords|Khiên hiệp sĩ|tuong|.8|.12|.85|600|18|6|w|sang|art|u1.2
rugr|Thảm tròn|tham|2|2|.02|90|5|1|r|moc|rug|
rugs|Thảm chữ nhật|tham|2.4|1.6|.02|100|5|1|r|hien|rug|
rugstripe|Thảm sọc|tham|2.2|1.4|.02|110|6|1|r|keo|rug|
rugheart|Thảm trái tim|tham|1.6|1.5|.02|150|7|2|r|keo|rug|
rugcloud|Thảm mây|tham|2.1|1.4|.02|170|8|2|r|keo|rug|
rugflower|Thảm bông hoa|tham|1.8|1.8|.02|170|8|2|r|xanh|rug|
rugroyal|Thảm Ba Tư|tham|2.8|1.9|.02|760|22|6|r|sang|rug|
rugbear|Thảm gấu|tham|1.6|1.8|.05|420|14|4|r|keo|rug|
rugrun|Thảm hành lang|tham|3|.8|.02|130|6|2|r|sang|rug|
mat|Thảm chùi chân|tham|.8|.5|.02|30|2|1|r|moc|rug|
monstera|Cây trầu bà|cay|.8|.8|1.25|110|7|1|f|xanh|plant|
snake|Cây lưỡi hổ|cay|.4|.4|.95|75|5|1|f|xanh|plant|
ficus|Cây bàng Singapore|cay|.8|.8|1.8|210|10|2|f|xanh|plant|
cactus|Xương rồng lớn|cay|.5|.45|1.2|120|7|2|f|xanh|plant|
palmpot|Cau cảnh|cay|1|1|1.7|180|9|2|f|xanh|plant|
bonsai|Bonsai|cay|.55|.4|.5|460|16|4|t|viet|plant|
succulent|Chậu sen đá|cay|.2|.2|.18|35|3|1|t|xanh|plant|
flowerpot|Chậu hoa nhỏ|cay|.24|.24|.38|45|4|1|t|xanh|plant,flower|
tulips|Bình tulip|cay|.28|.28|.48|80|5|1|t|keo|flower|
roses|Bình hoa hồng|cay|.34|.34|.5|140|7|2|t|sang|flower|
sunflower|Bình hướng dương|cay|.36|.36|.62|130|7|2|t|xanh|flower|
hanging|Cây treo trần|cay|.55|.55|1|120|7|2|c|xanh|plant|
planter|Bồn hoa dài|cay|1.2|.4|.6|150|8|2|f|xanh|plant,flower|
books|Chồng sách|nho|.26|.2|.2|30|2|1|t|moc|book|
teaset|Bộ ấm trà|nho|.45|.32|.2|90|5|1|t|sang|food|
mug|Cốc cà phê|nho|.13|.12|.12|20|2|1|t|moc|food|
cake|Bánh kem dâu|nho|.34|.34|.3|110|6|2|t|keo|food|
fruit|Tô trái cây|nho|.36|.36|.22|50|3|1|t|moc|food|
bread|Giỏ bánh mì|nho|.4|.28|.22|55|3|1|t|moc|food|
pot|Nồi súp|nho|.36|.28|.26|70|4|1|t|hien|food|
coffeemaker|Máy pha cà phê|nho|.32|.34|.42|260|10|3|t|hien|food|
microwave|Lò vi sóng|nho|.5|.36|.3|180|7|2|t|hien|cook|
toaster|Máy nướng bánh|nho|.3|.2|.22|80|4|1|t|keo|cook|
bear|Gấu bông|nho|.36|.34|.48|85|5|1|t|keo|play|
bunny|Thỏ bông|nho|.3|.28|.52|95|5|2|t|keo|play|
frame|Khung ảnh để bàn|nho|.24|.1|.28|35|2|1|t|moc|art|
trophy|Cúp vàng|nho|.24|.2|.4|380|12|4|t|sang|art|
aquarium|Bể cá mini|nho|.6|.32|.44|520|18|3|t|xanh|water,pet|l.3
snowglobe|Quả cầu tuyết|nho|.22|.22|.27|160|7|3|t|le|art|
vase|Bình gốm|nho|.24|.24|.44|75|4|1|t|sang|art|
pumpkin|Bí ngô|nho|.36|.36|.3|45|3|1|t|moc|food|
radio|Radio cổ|nho|.36|.18|.28|130|6|2|t|moc|music|a
basket|Giỏ mây|nho|.42|.36|.3|45|3|1|t|moc|store|
tree|Cây táo|vuon|1.6|1.6|2.6|160|9|1|f|xanh|plant|
sakura|Cây hoa anh đào|vuon|1.8|1.8|2.9|520|20|4|f|xanh|plant,flower|
pine|Cây thông|vuon|1.4|1.4|2.8|190|9|2|f|xanh|plant|
palm|Cây dừa|vuon|1.8|1.8|3.2|260|12|2|f|xanh|plant|
bush|Bụi cây tròn|vuon|.9|.9|.7|45|3|1|f|xanh|plant|
topiary|Cây cắt tỉa|vuon|.7|.7|1.7|240|10|4|f|sang|plant|
hedge|Hàng rào cây|vuon|1|.4|.8|40|3|1|f|xanh|plant|
fence|Hàng rào gỗ trắng|vuon|1|.1|.75|25|2|1|f|moc|store|
fencestone|Tường rào đá|vuon|1|.26|.7|60|3|2|f|sang|store|
gate|Cổng vòm hoa|vuon|1.7|.5|2.3|680|22|4|f|xanh|flower|
flowerbed|Luống hoa|vuon|1.5|.7|.45|95|6|1|f|xanh|flower|
flowerround|Bồn hoa tròn|vuon|1.4|1.4|.6|180|9|2|f|xanh|flower|
bed_veg|Luống rau|vuon|1.6|.8|.4|80|5|1|f|moc|plant|
benchout|Ghế công viên|vuon|1.5|.6|.85|120|6|1|f|moc|seat|q.43
swing|Xích đu|vuon|1.9|1.1|1.9|560|20|3|f|moc|seat,play|q.46 a
picnic|Bàn dã ngoại|vuon|1.7|1.5|.75|240|10|2|f|moc|table,seat|
umbrella|Bàn dù|vuon|1.8|1.8|2.3|420|15|3|f|hien|table|
lounge|Ghế tắm nắng|vuon|.7|1.8|.75|170|8|2|f|hien|seat|b.38
hammock|Võng mắc cây|vuon|2.5|.9|1.3|380|15|3|f|xanh|seat|b.5
bbq|Bếp nướng ngoài trời|vuon|1|.6|1.1|330|12|3|f|hien|cook,fire|
campfire|Lửa trại|vuon|1|1|.6|210|10|2|f|xanh|fire,light|l.4 a
pool|Bể vầy sân vườn|vuon|4|2.6|.2|2600|60|2|f|hien|water|
pond|Ao sen|vuon|2.4|1.9|.35|640|22|4|f|viet|water,flower|
fountain|Đài phun nước|vuon|1.8|1.8|1.8|1800|46|7|f|sang|water|a
well|Giếng đá|vuon|1.2|1.2|2|520|18|4|f|moc|water|
bridge|Cầu gỗ nhỏ|vuon|1.1|2.2|.7|430|15|4|f|viet|store|
gazebo|Chòi nghỉ mát|vuon|3|3|3|2200|52|8|f|sang|seat|
greenhouse|Nhà kính nhỏ|vuon|1.8|1.4|2|1100|30|6|f|xanh|plant|
postlamp|Đèn sân vườn|vuon|.4|.4|2.3|190|9|2|f|sang|light|l2
gardenlamp|Đèn đá nấm|vuon|.4|.4|.6|90|5|1|f|xanh|light|l.4
stones|Lối đá|vuon|1|1|.04|25|2|1|r|xanh|rug|
rock|Hòn non bộ|vuon|1.1|.8|.8|150|7|2|f|viet|art|
mailbox|Thùng thư|vuon|.35|.4|1.15|60|4|1|f|keo|store|
bicycle|Xe đạp|xe|.55|1.6|1|230|10|2|f|hien|play|
car|Xe hơi mini|xe|1.4|2.5|1.35|3000|64|6|f|keo|play|
slide|Cầu trượt|vuon|.9|2.2|2.36|460|16|3|f|keo|play|
trampoline|Bạt nhún|vuon|2|2|.7|620|20|4|f|keo|play|
sandbox|Hố cát|vuon|1.6|1.6|.3|180|8|2|f|keo|play|
hoop|Cột bóng rổ|vuon|1.1|.9|2.6|350|12|3|f|hien|play|
gnome|Chú lùn giữ vườn|vuon|.32|.32|.6|120|6|2|f|keo|art|
chong|Chõng tre|viet|1.7|1|.42|160|9|1|f|viet|bed,seat|q.42
lu|Lu nước và gáo dừa|viet|.8|.8|.9|95|6|1|f|viet|water|
phich|Phích nước hoa|viet|.2|.2|.42|40|3|1|t|viet|food|
quatcoc|Quạt con cóc|viet|.32|.28|.42|70|4|1|t|viet|store|a
mamcom|Mâm cơm nhà|viet|.75|.75|.2|120|8|1|t|viet|food|
trada|Bộ bàn trà đá vỉa hè|viet|1.4|1.4|.75|110|8|1|f|viet|table,seat|
xemay|Xe máy cổ|xe|.6|1.7|1.05|1200|34|5|f|viet|play|
tuche|Tủ chè khảm trai|viet|1.7|.5|1.25|980|28|5|f|viet|store|
sap|Sập gụ|viet|2|1.4|.45|1100|30|6|f|viet|bed,seat|q.45
nonla|Nón lá treo tường|viet|.55|.2|.55|30|3|1|w|viet|art|u1.4
dongho|Tranh đàn gà|viet|.8|.05|.6|85|6|1|w|viet|art|u1.3
longden|Lồng đèn Hội An|viet|.5|.5|.8|110|7|1|c|viet|light|l.2
longdenday|Dây lồng đèn|viet|2|.3|.6|260|12|3|w|viet|light|u1.75 l.2
xichlo|Xích lô|xe|1|2.4|1.5|1500|40|7|f|viet|play|
chuoi|Bụi chuối|viet|1.5|1.5|2.4|150|8|2|f|viet|plant|
caumay|Hàng cau|viet|1.1|1.1|3.6|220|10|3|f|viet|plant|
sencup|Bình hoa sen|viet|.36|.36|.62|120|7|2|t|viet|flower|
gachbong|Ghế mây|viet|.8|.8|.85|150|7|2|f|viet|seat|q.4
mai|Chậu mai vàng|le|1.1|1.1|1.7|380|18|2|f|le|plant,flower,fest|
dao|Chậu đào hồng|le|1.1|1.1|1.7|380|18|2|f|le|plant,flower,fest|
banhchung|Bánh chưng bánh tét|le|.45|.35|.22|90|6|1|t|le|food,fest|
nguqua|Mâm ngũ quả|le|.5|.5|.45|140|8|2|t|le|food,fest|
caudoi|Câu đối đỏ|le|1.1|.05|1.4|130|8|1|w|le|art,fest|u.95
phao|Dây pháo đỏ|le|.25|.2|1.2|110|6|2|w|le|art,fest|u1.1
liena|Đầu lân|le|.6|.55|.6|420|16|4|t|le|play,fest|
xmastree|Cây thông Noel|le|1.4|1.4|2.4|580|24|2|f|le|plant,light,fest|l1.2
gifts|Đống quà|le|.9|.7|.6|120|7|1|f|le|play,fest|
snowman|Người tuyết|le|.85|.8|1.4|210|11|2|f|le|play,fest|
wreath|Vòng nguyệt quế|le|.6|.12|.6|95|6|1|w|le|art,fest|u1.4
stockings|Dãy tất Noel|le|1.2|.12|.5|90|6|1|w|le|art,fest|u1.3
reindeer|Tuần lộc phát sáng|le|.6|1.3|1.6|640|22|5|f|le|light,fest|l.9
sleigh|Xe trượt tuyết|le|1.1|2|1.2|1300|36|6|f|le|play,fest|
halloween|Bí ngô ma|le|.5|.5|.5|130|8|2|f|le|light,fest|l.25
petbed|Ổ nằm thú cưng|thu|.75|.65|.28|75|5|1|f|keo|pet|
pethouse|Nhà của Pet|thu|1|1.1|1.1|280|13|2|f|moc|pet|
cattree|Trụ cào mèo|thu|.7|.6|1.6|240|11|2|f|keo|pet,play|
petbowl|Bát ăn đôi|thu|.45|.25|.12|35|3|1|f|keo|pet,food|
fishtank|Bể cá lớn|thu|1.5|.55|1.4|1450|42|6|f|xanh|pet,water,light|l1.1
birdcage|Lồng chim|thu|.45|.45|1.6|260|11|3|f|sang|pet|
yarn|Cuộn len|thu|.22|.2|.18|25|2|1|t|keo|pet,play|
stairs|Cầu thang|khach|1|3|2.7|200|6|1|f|moc|store|
skateboard|Ván trượt|xe|.28|.85|.2|90|5|1|f|keo|play,ride|
kickscooter|Xe trượt đẩy|xe|.42|.95|1|120|6|1|f|keo|play,ride|
trike|Xe ba bánh|xe|.6|.95|.75|140|7|1|f|keo|play,ride|
ebike|Xe đạp điện|xe|.6|1.7|1.05|360|13|2|f|hien|ride|
tandem|Xe đạp đôi|xe|.55|2.4|1.1|480|16|3|f|keo|play,ride|
scooter|Xe tay ga|xe|.65|1.8|1.2|980|28|4|f|keo|ride|
pony|Ngựa con|xe|.75|2|1.7|1500|38|6|f|moc|play,ride|
buffalo|Trâu làng|xe|1|2.3|1.6|820|26|4|f|viet|play,ride|
foodcart|Xe bánh mì|xe|1|2.1|2.15|680|24|3|f|viet|food,ride|
tuktuk|Xe lam|xe|1.25|2.5|1.8|1700|42|5|f|viet|play,ride|
golfcart|Xe điện sân vườn|xe|1.25|2.3|1.85|1900|46|6|f|hien|ride|
sportbike|Mô tô thể thao|xe|.7|2|1.2|2300|52|7|f|hien|play,ride|
tractor|Máy cày|xe|1.5|2.4|1.7|2500|54|7|f|moc|play,ride|
jeep|Xe địa hình|xe|1.45|2.9|1.65|3400|66|8|f|xanh|play,ride|
icecream|Xe kem|xe|1.45|2.9|2.9|3700|70|8|f|keo|food,ride,music|a
pickup|Xe bán tải|xe|1.5|3.3|1.55|3900|72|7|f|moc|store,ride|
police|Xe cảnh sát|xe|1.45|2.95|1.5|4300|78|7|f|hien|play,ride|
digger|Máy xúc|xe|1.4|2.9|2.05|4600|82|8|f|hien|play,ride|
camper|Xe cắm trại|xe|1.6|3.4|1.8|5200|90|8|f|xanh|bed,ride|
firetruck|Xe cứu hỏa|xe|1.55|3.55|1.75|5800|96|9|f|keo|play,ride|
racecar|Xe đua|xe|1.6|3.2|1|6600|104|9|f|hien|play,ride|
hotrod|Xe độ lửa|xe|1.5|2.8|1.05|7000|108|10|f|keo|play,ride|
convertible|Xe mui trần|xe|1.5|3.2|1.1|7600|114|10|f|sang|ride|
bus|Xe buýt hai tầng|xe|1.6|3.6|2.35|8800|124|11|f|hien|play,ride|
airballoon|Khinh khí cầu|xe|2.05|2.05|4.35|9800|132|11|f|keo|play,ride|
carriage|Cỗ xe bí ngô|xe|1.75|2.7|2.25|11000|142|12|f|sang|seat,ride|q.86
helicopter|Trực thăng|xe|1.5|3.5|1.75|12800|154|13|f|hien|play,ride|
biplane|Máy bay cánh kép|xe|3.15|2.75|1.75|15000|170|13|f|sang|play,ride|
seesaw|Bập bênh|vuon|2.6|.55|.8|280|12|2|f|keo|play|
eggswing|Xích đu trứng|vuon|1.15|1.3|2|760|26|5|f|hien|seat,play|q.5
roundabout|Vòng xoay|vuon|1.8|1.8|.95|540|20|4|f|keo|play|
monkeybars|Thang leo|vuon|2.2|.95|1.95|420|16|3|f|keo|play|
goalpost|Khung thành|vuon|2.6|1|1.65|320|13|2|f|hien|play|
jacuzzi|Bồn sục ngoài trời|vuon|2.25|2.6|.95|2400|54|8|f|hien|water,bath|a
campset|Lều cắm trại|vuon|2.25|2.3|1.6|640|22|4|f|xanh|bed,light|b.2 l1.1
treehouse|Nhà trên cây|vuon|2.9|2.7|4.2|3400|68|9|f|xanh|plant,play,light|l2.2
garage|Nhà để xe|vuon|2.75|3.95|2.65|2900|60|8|f|moc|store,light|l1.8
gaspump|Trạm xăng nhỏ|vuon|1.65|.9|2.3|1300|36|6|f|hien|light|l1.4
trafficlight|Đèn giao thông|vuon|.4|.4|2.35|260|10|3|f|hien|light|l1.8
roadsign|Biển chỉ đường|vuon|.6|.4|1.95|80|4|1|f|moc|art|
windmill|Cối xay gió|vuon|1.7|1.7|4|2700|58|8|f|moc|play|a
basketboat|Thuyền thúng|vuon|1.45|1.45|.5|330|13|3|f|viet|seat,play|q.28
sprinkler|Vòi phun tưới|vuon|.4|.4|.45|95|5|1|f|xanh|water|a
stonechess|Bàn cờ đá|vuon|1.55|1.55|.75|380|15|3|f|viet|table,seat,play|
parking|Chỗ đậu xe|vuon|2|3.4|.03|120|6|2|r|hien|rug|
road|Đường nhựa|vuon|2|2|.03|60|3|1|r|hien|rug|
coralgt|San Hô GT|xe|1.86|3.58|1.38|7200|110|7|f|sang|play,ride|
tide|Thủy Triều S|xe|1.86|3.58|1.14|8400|124|9|f|sang|play,ride|
auroragt|Xe bay Cực Quang|xe|2.68|3.62|1.37|12500|152|10|f|hien|play,ride|
panthergt|Hắc Báo V12|xe|2|3.9|1.3|32000|210|11|f|hien|play,ride|
neptunegt|Hải Vương GT|xe|2|4|1.3|48000|235|12|f|hien|play,ride|
royallimo|Long Xa Hoàng Đế|xe|1.9|4|1.55|70000|270|14|f|sang|ride|
diamondgt|Kim Cương Hồng|xe|2.2|3.9|1.3|0|250|11|f|sang|play,ride,light|g650
dragongt|Hỏa Long Thần Tốc|xe|2.4|4.1|1.6|0|290|13|f|sang|play,ride|g880
novagt|Phi Thuyền Tinh Vân|xe|2.8|3.8|1.25|0|320|14|f|hien|play,ride,light|g1200
moonufo|Đĩa Bay Ánh Trăng|xe|3.2|3.2|1.95|16000|170|10|f|sao|play,ride,light|
starshuttle|Xe Du Hành Sao Băng|xe|3.55|4.6|1.55|30000|205|11|f|hien|play,ride,light|
mantaship|Phi Thuyền Cá Đuối|xe|4.2|5.2|1.25|55000|250|12|f|hien|play,ride,light|
starsail|Thuyền Buồm Ngân Hà|xe|3.7|5.65|3.75|0|290|12|f|sang|play,ride,light|g780
galaxyacht|Du Thuyền Thiên Hà|xe|3.5|6.4|2.5|0|350|15|f|sang|play,ride,light|g1500
traytea|Khay trà và điều khiển|khach|.5|.3|.24|110|5|1|t|hien|food,book|
cushions|Gối tựa và chăn gấp|ngu|.5|.46|.4|130|6|1|t|moc|art|
alarm|Đồng hồ báo thức đầu giường|ngu|.28|.2|.24|75|4|1|t|moc|book|
chopping|Thớt, dao và gia vị|bep|.48|.34|.3|95|5|1|t|moc|food,cook|
ricecook|Nồi cơm điện|bep|.38|.32|.32|140|6|2|t|hien|cook,food|
bathkit|Khăn gấp và dầu gội|tam|.42|.26|.24|85|4|1|t|hien|store|
slippers|Đôi dép bông|tam|.32|.32|.14|45|3|1|f|keo|store|
deskkit|Ống bút, vở và lịch bàn|lam|.5|.32|.2|90|5|1|t|hien|book|
backpack|Balô đi học|lam|.44|.4|.5|120|5|1|f|hien|store|
ceilfan|Quạt trần đèn vàng|den|1.3|1.3|.46|420|13|2|c|moc|light,store|l.1
`;
const num=s=>Number(s)||0;
// A piece of a collection opens in its own way, so its row has no level.
const rare=sets.flatMap(q=>q.rows.trim().split('\n').map(row=>{const [id,name,w,d,h,price,comfort,kind,tags,more]=row.split('|');return [id,name,q.id,w,d,h,price,comfort,0,kind,q.style,tags,more].join('|')}));
// Diamond prices, by id. Every other piece is paid for with gold.
const stones={},fancy=special.flatMap(q=>q.rows.trim().split('\n').map(row=>{const [id,name,w,d,h,price,gems,comfort,level,kind,tags,more]=row.split('|');if(gems)stones[id]=num(gems);return [id,name,q.id,w,d,h,price,comfort,level,kind,q.style,tags,more].join('|')}));
// What every home needs: as many as the player likes, for nothing.
const basics=new Set(['stool','bed1','table2','chair','lamptable','mat','bush','fence','stones']);
// Append new rows after existing price entries. The first staircase keeps its old shelf and id.
const flights=[
 'stairbamboo|Cầu thang Trúc Xanh|thang|1|3|2.8|260|9|3|f|viet|stair|',
 'stairbloom|Cầu thang Hoa Đào|thang|1|3|2.8|340|12|3|f|keo|stair|',
 'stairroyal|Cầu thang Hoàng Gia|thang|1|3|2.8|480|16|3|f|sang|stair|',
 'stairnight|Cầu thang Ngân Hà|thang|1|3|2.8|560|18|3|f|sao|stair|'
];
export const isStair=id=>id==='stairs'||items[id]?.cat==='thang';
export const items=Object.fromEntries([...rows.trim().split('\n'),...rare,...fancy,...flights].map(line=>{
 const [id,name,cat,w,d,h,price,comfort,level,kind,style,tags,more='']=line.split('|'),extra={};
 for(const part of more.split(/[ ,]/))if(part)extra[part[0]]=part.length>1?num(part.slice(1)):1;
 return [id,{id,name,cat,w:num(w),d:num(d),h:num(h),price:num(price),gems:stones[id]||extra.g||0,comfort:num(comfort),level:num(level),kind,style,tags:tags.split(','),
  free:basics.has(id)?1:0,top:heightOf(id),hang:hangs[id]||null,lamp:extra.l??0,seat:extra.q||0,lie:extra.b||0,up:extra.u||0,live:!!extra.a}]
}));
for(const q of Object.values(items)){const set=sets.find(k=>k.ids.includes(q.id));q.tier=gradeOf(q,set&&{grade:set.grade,prize:set.ids.at(-1)===q.id})}
const gold={unit:'vàng'},stars={unit:'điểm'},step={unit:'cấp',min:1,max:15};
const split=keep=>Object.fromEntries(Object.entries(items).filter(([,q])=>!q.level===keep&&!q.gems)),worth={price:['Giá',{...gold,min:1}],comfort:['Điểm ấm cúng',stars]};
table('nest.items',{area:'nest',title:'Đồ trang trí',note:'Món miễn phí đặt bao nhiêu cũng được. Giá của nó chỉ dùng để tính giá nâng sao.',name:i=>i.name},split(false),{...worth,level:['Mở ở cấp nhà',step],free:['Miễn phí',{max:1,choices:['Không','Có']}]});
table('nest.rare',{area:'nest',title:'Kho báu · Từng món',name:i=>i.name,note:'Món cuối mỗi bộ là quà. Giá của nó chỉ dùng để tính giá nâng sao.'},split(true),worth);
const precious=Object.fromEntries(Object.entries(items).filter(([,q])=>q.gems));
table('nest.gems',{area:'nest',title:'Đồ mua bằng kim cương',name:i=>i.name},precious,{gems:['Giá',{unit:'kim cương',min:1}],comfort:['Điểm ấm cúng',stars],level:['Mở ở cấp nhà',step]});
// What a diamond piece is worth in gold. Its stars are paid for with gold.
derive(()=>{for(const q of Object.values(precious))q.price=Math.round(q.gems*purse.tradeGold/purse.trade)});

// Paper, paint and floors are bought once and used without limit. Doors and windows
// are bought one by one, like furniture. The number is
// the id that a wall or a tile stores. 0 is always free.
// [name, pattern, colour, second colour, gold, home level]
const paper=(name,pattern,a,b,price=0,level=1)=>({name,pattern,a,b,price,level});
// `only` marks a finish that no shop sells: a hard guest of nest-vip.js gives it.
// Its price still counts as a paid finish for the cosy points.
const only=p=>({...p,only:true});
// `manor` marks a finish that comes with one of the grand homes in nest-manors.js.
const grand=(manor,p)=>({...p,manor});
export const walls=[
 paper('Vôi kem','plain','#fff3df','#fff3df'),paper('Vôi trắng','plain','#fbfaf6','#fbfaf6'),paper('Hồng phấn','plain','#fbd3d6','#fbd3d6'),paper('Xanh bạc hà','plain','#cfeadd','#cfeadd'),
 paper('Xanh trời','plain','#cfe6f7','#cfe6f7'),paper('Vàng bơ','plain','#ffe6a3','#ffe6a3'),paper('Tím khói','plain','#ddd0ef','#ddd0ef'),paper('Cam đất','plain','#e8a27c','#e8a27c',40),
 paper('Xanh rêu','plain','#8ea37f','#8ea37f',40),paper('Xanh đêm','plain','#3f5778','#3f5778',60,2),paper('Đỏ mận','plain','#a14b52','#a14b52',60,2),paper('Xám khói','plain','#c9cdd1','#c9cdd1',40),
 paper('Sọc kẹo','stripe','#ffe3e8','#fbb9c6',90),paper('Sọc biển','stripe','#f4fbff','#9fcbe8',90),paper('Sọc mảnh','pin','#fff7e8','#d9b98c',90),paper('Caro xanh','check','#eef7ef','#a9d3b4',110,2),
 paper('Chấm bi','dots','#fff0f3','#f48fa6',110,2),paper('Hoa nhí','floral','#fff6ea','#ef8fa0',150,2),paper('Lá nhiệt đới','leaves','#e9f4e4','#5f9e6e',180,3),paper('Mây trời','clouds','#bfe0f7','#ffffff',180,3),
 paper('Sao đêm','stars','#33426b','#ffe28a',220,4),paper('Gạch đỏ','brick','#c8694c','#e8c9b2',160,2),paper('Gạch trắng','brick','#f3efe8','#d8d0c4',160,2),paper('Ốp gỗ','planks','#d6a068','#b27c47',200,3),
 paper('Ốp gỗ trắng','planks','#f4efe6','#d9d0c2',200,3),paper('Gạch men','tile','#f7fcfc','#b9dcdc',140),paper('Gạch men hồng','tile','#fff3f4','#f4bcc6',140,2),paper('Phào chỉ','panel','#f3e9dc','#d9c5a8',360,5),
 paper('Hoa văn hoàng gia','damask','#7d2f45','#d9a95b',620,7),paper('Lục bảo hoàng gia','damask','#1f5a52','#d8b768',620,7),paper('Tường vàng Hội An','rough','#f2b84a','#e0a035',120),paper('Liếp tre','bamboo','#dcbf7a','#b39350',150,2),
 only(paper('Cành anh đào','sakura','#fdeef0','#f39ab2',900,4)),only(paper('Đáy đại dương','reef','#8fdcec','#1c5f94',1000,4)),only(paper('Thỏ ngọc ngắm trăng','moon','#2c3768','#ffe2a0',1500,6)),
 only(paper('Cổ ngữ phép thuật','runes','#35255a','#c6a0ff',1500,6)),only(paper('Mai đào ngày Tết','tet','#c4363a','#ffd45e',1500,6)),only(paper('Rạp xiếc','circus','#fff2d8','#d9443f',1900,7)),
 only(paper('Vân mây hoàng cung','palace','#8c1d2a','#eebb55',2600,8)),only(paper('Dải ngân hà','galaxy','#150f3a','#8a6bff',3400,9)),only(paper('Cổng trời','heaven','#cfe8fb','#e6b653',5000,9)),
 paper('Kẹo que','candy','#fff4f6','#ff86ac',900,5),paper('Rừng đom đóm','forest','#17363f','#ffe88a',1400,6),paper('Băng pha lê','ice','#bfe3f8','#ffffff',1900,7),
 paper('Sơn mài sen vàng','lacquer','#2b1210','#e2a842',2600,8),paper('Sóng vàng','scales','#12605f','#f0c869',3400,9),paper('Nhung nút ngọc','tufted','#5a2a78','#f4d9ff',5000,10),
 // `cap` is what the top and the foot of such a wall are made of.
 {glass:true,...grand('kinh',paper('Vách kính trong suốt','clearpane','#a9dcf0','#39424e',3000,5)),cap:[0x39424e,'metal']},{...grand('colau',paper('Đá lâu đài leo hồng','keep','#f8e6dc','#ee86a4',3000,7)),cap:[0xf6d9d6,'satin']},
 {...grand('hoanggia',paper('Cẩm thạch hoàng cung','court','#f7f0e2','#e0aa3e',4000,9)),cap:[0xf0bd4e,'metal']},{glass:true,...grand('phale',paper('Vách pha lê','facets','#a6d8f6','#dc7cea',5000,8)),cap:[0xe4ecf8,'metal']},
 {...grand('nganha',paper('Đá đêm sao vàng','firmament','#1f1d56','#ecbf5c',5000,10)),cap:[0xe8b850,'metal']},
 {...grand('longcung',paper('Khảm xà cừ long cung','nacre','#e4f7fb','#e2ad45',6000,11)),cap:[0xf0bd4e,'metal']},{...grand('thiencung',paper('Bạch ngọc phượng hoàng','phoenixcourt','#fff3df','#d9482f',6000,12)),cap:[0xf0bd4e,'metal']},
 // Append only: saved rooms refer to these by index.
 ...[
  ['Kính toàn cảnh','vista','#bfeaff','#435366',180,1],
  ['Kính homestay gỗ sồi','lodge','#ffe4ae','#98603d',260,1],
  ['Kính ô vuông gác mái','loft','#a0c3de','#252738',380,2],
  ['Kính mờ chân vách','frost','#b4e9e5','#f2f8ff',420,2],
  ['Kính sọc trà mật ong','reed','#f6b96a','#80472e',600,3],
  ['Kính vòm Đà Lạt','archpane','#c9efd8','#35705a',780,3],
  ['Kính khói viền đồng','smoke','#897cad','#d99c58',980,4],
  ['Kính bình minh','dawnpane','#ffb7be','#fbdea2',1200,4],
  ['Kính cabin chữ X','cabin','#bee5df','#77452d',320,1],
  ['Kính lam tre','bamboopane','#f4ebba','#bd8645',480,2],
  ['Kính vòm nan quạt','fanlight','#ffe4cb','#774735',720,3],
  ['Kính thoi biệt thự','diamondpane','#c5c4f3','#594975',900,3]
 ].map(([name,pattern,a,b,price,level])=>({...paper(name,pattern,a,b,price,level),glass:true,cap:[parseInt(b.slice(1),16),['lodge','reed','cabin','bamboopane','fanlight'].includes(pattern)?'wood':'metal']}))
];
// A pane occupies the thickness of a wall. Two matching faces use one piece.
export const glassWall=id=>!!walls[id]?.glass;
export const floors=[
 paper('Gỗ sồi','planks','#dcab74','#c08d56'),paper('Gỗ óc chó','planks','#9c6a45','#7f5233'),paper('Gỗ bạch dương','planks','#f0dcbc','#dcc49c'),paper('Gạch kem','tile','#f6ecdc','#ddccb2'),
 paper('Gỗ trắng','planks','#f3eee4','#d9d1c3',80),paper('Xương cá','herring','#c99760','#a87641',220,3),paper('Bàn cờ','checker','#ffffff','#4b5563',180,2),paper('Bàn cờ hồng','checker','#fff7f7','#f6b4c1',180,2),
 paper('Gạch bông hoa','moroc','#f7f1e3','#3f7f8f',260,2),paper('Gạch bông đỏ','moroc','#fbf0dc','#b5493c',260,2),paper('Gạch bát tràng','brick','#c56b45','#a5532f',140),paper('Cẩm thạch trắng','marble','#f7f5f1','#c9c6c4',480,5),
 paper('Cẩm thạch đen','marble','#3b3f49','#c9a35b',700,7),paper('Thảm hồng','carpet','#f5bccb','#eaa3b6',130,2),paper('Thảm xanh','carpet','#a9cde8','#90bbdc',130,2),paper('Thảm xám','carpet','#c4c8ce','#b0b5bd',130),
 paper('Chiếu tatami','tatami','#dcd59a','#8aa05e',240,3),paper('Gạch bạc hà','tile','#dff3ea','#a9d6c4',110),paper('Gạch xanh hồ','tile','#cfeaf2','#8cc7da',110),paper('Kính sao','stars','#2b3358','#9fd4ff',900,8),
 paper('Sân lát đá','stone','#c9c5bb','#a29d92',90),paper('Sân gỗ','deck','#c79a68','#a67b4c',110),paper('Sỏi trắng','gravel','#e8e3d8','#cfc8b8',80),paper('Cát biển','sand','#f3dcab','#e8cb90',90,2),
 only(paper('Kẹo dẻo cầu vồng','jelly','#ffd3e0','#fff7fa',900,4)),only(paper('Gạch bông xưa','antique','#f6ecd6','#2f6f78',900,4)),only(paper('Gỗ khảm hoa','parquet','#c98f57','#7a4a2c',1200,5)),
 only(paper('Mặt nước trong','water','#49b9d6','#e8fdff',1200,5)),only(paper('Sàn vũ hội','ballroom','#f4ecdf','#8f3a4a',1500,6)),only(paper('Dung nham','lava','#2b2024','#ff7a1f',2600,8)),
 only(paper('Vòng tròn phép','sigil','#2a2350','#9fe3ff',2600,8)),only(paper('Kính ép hoa','pressed','#eef8f1','#f08fb0',3400,9)),
 paper('Thảm cỏ hoa','meadow','#8ccf6c','#74b853',800,5),paper('Băng xanh','frost','#a8daf2','#f4fcff',1700,7),paper('Cẩm thạch ngọc','jade','#7cc4a0','#e6fff1',2400,8),
 paper('Gạch dát vàng','goldtile','#d2911f','#7c4a0c',3600,9),paper('Mây bồng','cloudbed','#dcecff','#ffffff',5200,10),
 paper('Gạch terrazzo','terrazzo','#f5eee6','#d4605f'),paper('Gạch khối lập phương','cubes','#f4eee4','#6f8aa3',560,4),paper('Lục giác viền vàng','hexgold','#f7f4f0','#d6a548',980,5),
 paper('Gạch men lam Bát Tràng','porcelain','#f6f9fd','#2756a6',1300,6),paper('Gạch vảy ngọc trai','pearlscale','#7fd8cf','#d8a94c',1800,7),paper('Gạch sao Địa Trung Hải','zellige','#f0dcb4','#0f7672',2200,8),paper('Gạch cực quang','aurora','#141c4a','#4dffb8',4400,10),
 grand('longcung',paper('Sàn sóng ngọc trai','tidepearl','#c6e3df','#f1c35a',6000,11)),grand('thiencung',paper('Sàn sen lửa','sunlotus','#fff1da','#e0523a',6000,12))
];
// How the roof rises from its edge. The outline follows the walls.
export const roofs=[
 {name:'Mái hiên đầu hồi',form:'gable',price:0,level:1},{name:'Mái bốn dốc',form:'hip',price:0,level:1},{name:'Sân thượng',form:'flat',price:0,level:1},{name:'Mái nấm',form:'dome',price:420,level:3},
 {name:'Mái đình cong',form:'curve',price:560,level:4},{name:'Mái tháp nhọn',form:'steep',price:700,level:5},{name:'Mái Paris',form:'mansard',price:900,level:6},
 // `look` changes the skin of a form and what stands on it.
 only({name:'Mái phủ tuyết',form:'gable',look:'snow',price:1900,level:7}),{name:'Mái nhà kính',form:'hip',look:'glass',price:2400,level:8},only({name:'Mái cung đình',form:'curve',look:'palace',price:2600,level:8}),
 only({name:'Mái vòm vàng',form:'onion',look:'gold',price:5000,level:9}),{name:'Mái bánh kem',form:'dome',look:'cream',price:1300,level:6},
 grand('kinh',{name:'Mái kính bay',form:'flat',look:'sky',price:3000,level:5}),grand('colau',{name:'Mái tháp cổ tích',form:'steep',look:'fairy',price:3000,level:7}),
 grand('hoanggia',{name:'Mái vòm hoàng cung',form:'mansard',look:'royal',price:4000,level:9}),grand('phale',{name:'Mái tháp pha lê',form:'steep',look:'crystal',price:5000,level:8}),
 grand('nganha',{name:'Mái thiên văn',form:'dome',look:'astral',price:5000,level:10}),
 grand('longcung',{name:'Mái vảy rồng biển',form:'dome',look:'sea',price:6000,level:11}),grand('thiencung',{name:'Mái ngói phượng hoàng',form:'curve',look:'phoenix',price:6000,level:12})
];
export const roofColors=[['Ngói đỏ','#d9634a'],['Ngói cam','#e98d4c'],['Hồng dâu','#ee8fa3'],['Xanh biển','#4f8fc4'],['Xanh ngọc','#3f9c93'],['Xanh rêu','#6a8f5a'],['Tím oải hương','#9a83cc'],['Nâu socola','#8a5a44'],['Xám đá','#6d7683'],['Rơm vàng','#dcb35c'],['Trắng tuyết','#f1f4f6']];
// What fills an opening. `door` lets people through.
export const openings=[null,
 {name:'Cửa gỗ',door:true,form:'door',color:0xa8683c,price:0,level:1},{name:'Cửa kính',door:true,form:'glassdoor',color:0xf4efe6,price:60,level:1},{name:'Cửa vòm',door:true,form:'archdoor',color:0x4f8f86,price:140,level:3},
 {name:'Lối đi',door:true,form:'arch',color:0xf4efe6,price:0,level:1},{name:'Cửa hồng',door:true,form:'door',color:0xcf5478,leaf:[0xf08ba0,'wood'],price:60,level:1},{name:'Cửa xanh',door:true,form:'door',color:0x3f7fb0,price:60,level:1},
 {name:'Cửa sổ',form:'window',color:0xfaf6ee,price:0,level:1},{name:'Cửa sổ gỗ',form:'window',color:0x9c6238,price:40,level:1},{name:'Cửa sổ lớn',form:'wide',color:0xfaf6ee,price:90,level:2},
 {name:'Cửa sổ tròn',form:'round',color:0xfaf6ee,price:120,level:2},{name:'Cửa sổ vòm',form:'archwin',color:0xe9dcc4,price:160,level:4},{name:'Cửa chớp xanh',form:'shutter',color:0x4f9d8d,price:110,level:2},
 only({name:'Cửa sổ kính màu',form:'stained',color:0x7a4a2c,price:1200,level:5}),only({name:'Cửa sổ tàu ngầm',form:'porthole',color:0xd99a3c,price:1900,level:7}),only({name:'Cửa nguyệt môn',door:true,form:'moongate',color:0x8a3b2c,price:1900,level:7}),
 {name:'Cửa sổ trái tim',form:'heartwin',color:0xf5a3b8,price:700,level:5},{name:'Cửa son đinh đồng',door:true,form:'redgate',color:0xb3262b,price:2200,level:8},
 // `look` is what the frame is made of, `leaf` the colour of the door in it.
 grand('kinh',{name:'Cửa kính khung đen',door:true,form:'glassdoor',color:0x39424e,look:'metal',price:900,level:5}),
 grand('colau',{name:'Cửa lâu đài',door:true,form:'archdoor',color:0xe58aa4,look:'satin',leaf:[0x9b5a3c,'wood'],price:900,level:7}),
 grand('hoanggia',{name:'Cửa vàng hoàng cung',door:true,form:'archdoor',color:0xf0bd4e,look:'metal',leaf:[0xfff6e4,'satin'],crest:'sun',price:1500,level:9}),grand('hoanggia',{name:'Cửa sổ vòm dát vàng',form:'archwin',color:0xf0bd4e,look:'metal',price:900,level:9}),
 grand('phale',{name:'Cửa pha lê',door:true,form:'archdoor',color:0xe4ecf8,look:'metal',leaf:[0x8f8cf4,'gem'],crest:'gem',price:1500,level:8}),
 grand('nganha',{name:'Cửa trăng sao',door:true,form:'archdoor',color:0xe8b850,look:'metal',leaf:[0x2b2a6b,'gloss'],crest:'moon',price:1500,level:10}),grand('nganha',{name:'Cửa sổ tinh tú',form:'archwin',color:0xe8b850,look:'metal',lit:0xbfb4ff,price:900,level:10}),
 grand('longcung',{name:'Cửa vỏ sò ngọc trai',door:true,form:'archdoor',color:0xf0bd4e,look:'metal',leaf:[0x37bfc9,'gloss'],crest:'shell',price:1800,level:11}),grand('longcung',{name:'Cửa sổ đáy biển',form:'archwin',color:0xf0bd4e,look:'metal',lit:0x7fe6f4,bright:true,price:1000,level:11}),
 grand('thiencung',{name:'Cửa phượng hoàng',door:true,form:'archdoor',color:0xf0bd4e,look:'metal',leaf:[0xc23224,'gloss'],crest:'flame',price:1800,level:12}),grand('thiencung',{name:'Cửa sổ nguyệt đăng',form:'round',color:0xf0bd4e,look:'metal',lit:0xffca7a,bright:true,price:1000,level:12}),
 {name:'Cửa kính gỗ sồi',door:true,form:'glassdoor',color:0x98603d,look:'wood',price:120,level:1},
 {name:'Cửa kính xanh thông',door:true,form:'glassdoor',color:0x35705a,look:'satin',price:240,level:2},
 {name:'Cửa kính viền đồng',door:true,form:'glassdoor',color:0xd99c58,look:'metal',price:420,level:3}
];
export const grounds=[{name:'Cỏ xanh',a:'#8fcf6a',b:'#79bd58',price:0,level:1},{name:'Cỏ mùa thu',a:'#d9b85e',b:'#c79f49',price:260,level:3},{name:'Tuyết trắng',a:'#f4f8fc',b:'#dfe9f3',price:320,level:2},{name:'Bãi cát',a:'#f3dcab',b:'#e6c98f',price:260,level:3},{name:'Đồng hoa',a:'#a6d977',b:'#8cc860',price:480,level:5},
 // `edge` is the colour of the soil and the tufts at the rim.
 only({name:'Vườn nấm tiên',pattern:'fairy',a:'#6cc48e',b:'#4da878',edge:0x5cb583,price:1200,level:5}),{name:'Biển mây',pattern:'cloudbed',a:'#cfe2fb',b:'#ffffff',edge:0xf1f6ff,price:5200,level:10},
 {name:'Rừng lá phong',pattern:'maple',a:'#c98a4a',b:'#a56a34',edge:0xd9713a,price:1300,level:6},
 // Place 8 was Cát trăng: who bought that has Đồng hoa sao now.
 {name:'Đồng hoa sao',pattern:'starmeadow',a:'#237a72',b:'#165a5f',edge:0x2f9488,price:3400,level:9},{name:'Thảm anh đào',pattern:'petalfall',a:'#6fb74c',b:'#ee6c9a',edge:0xf08bb0,price:1900,level:7},
 {name:'Đồng oải hương',pattern:'lavender',a:'#7038c8',b:'#3f7f3a',edge:0x8355d0,price:2600,level:8},{name:'Sân ngọc hoàng cung',pattern:'jadecourt',a:'#2a9a78',b:'#dc9a24',edge:0x2f9a78,price:4600,level:10}];
const skinRow={price:['Giá',gold],level:['Mở ở cấp nhà',step]};
const byPiece={note:'Giá ở đây là giá cho một phòng vừa. Người chơi trả theo ô, xem nhóm Tổ Ấm · Gạch và giấy dán tường tính theo ô.'};
table('nest.walls',{area:'nest',title:'Giấy dán tường và sơn',...byPiece,name:p=>p.name},walls,skinRow);
table('nest.floors',{area:'nest',title:'Sàn nhà',...byPiece,name:p=>p.name},floors,skinRow);
// Papers and floors are paid for square by square.
export const squares=numbers('nest.squares',{area:'nest',title:'Tổ Ấm · Gạch và giấy dán tường tính theo ô'},{
 room:[20,'Giá một mẫu đủ cho mấy ô gạch hoặc mảng tường',{unit:'ô',min:1}],fill:[4,'Dùng ít nhất mấy ô thì mẫu được tính điểm ấm cúng',{unit:'ô',min:1}]
});
table('nest.roofs',{area:'nest',title:'Kiểu mái',name:p=>p.name},roofs,skinRow);
table('nest.openings',{area:'nest',title:'Cửa và cửa sổ',name:p=>p.name},openings,skinRow);
table('nest.grounds',{area:'nest',title:'Mặt đất',name:p=>p.name},grounds,skinRow);
// The kinds of finishes a profile can own, by the letter in front of the id.
export const skins={w:walls,f:floors,r:roofs,o:openings,g:grounds};

// Every piece has one look of its own: 0. The others stay for pieces that were
// painted while Tổ Ấm still had a colour tool, and for homes that came with them.
export const tints=[null,0xfff0da,0xf7a8b8,0xee7a5f,0xf8cc62,0x9ad7bd,0x3fa39b,0x8cc4ef,0x38557f,0xb8a1e5,0x8a4f7d,0x9ba6b2,0x43474f,0xfbfaf6,0xcf4441,0x55835a];
export const woods=[null,0xdaa469,0x87583a,0xf0d8b2,0xb8643f,0xf6f1e8,0x3d3431];

// A bigger home: the land, its floors and how much it holds. w and d are the
// land each level began with; the one below makes it wider.
export const levels=[
 {name:'Nhà nhỏ',w:12,d:10,floors:1,room:70,cost:0,need:0},{name:'Nhà xinh',w:14,d:12,floors:1,room:100,cost:600,need:700},{name:'Nhà hai tầng',w:16,d:14,floors:2,room:130,cost:1200,need:950},
 {name:'Nhà vườn',w:18,d:14,floors:2,room:165,cost:2200,need:1250},{name:'Biệt thự nhỏ',w:18,d:16,floors:2,room:200,cost:3600,need:1600},{name:'Nhà ba tầng',w:20,d:16,floors:3,room:240,cost:5500,need:2050},
 {name:'Biệt thự',w:20,d:18,floors:3,room:280,cost:8000,need:2600},{name:'Dinh thự',w:22,d:18,floors:3,room:320,cost:11500,need:3200},{name:'Lâu đài',w:24,d:20,floors:3,room:370,cost:16000,need:3900},{name:'Cung điện mây',w:26,d:20,floors:3,room:430,cost:22000,need:4700},
 {name:'Trang viên',w:28,d:22,floors:3,room:470,cost:30000,need:5600},{name:'Đại trang viên',w:30,d:24,floors:3,room:510,cost:40000,need:6600},{name:'Làng cổ tích',w:32,d:26,floors:3,room:550,cost:52000,need:7700},
 {name:'Vương quốc nhỏ',w:34,d:28,floors:3,room:590,cost:66000,need:8900},{name:'Thiên cung',w:36,d:30,floors:3,room:640,cost:82000,need:10200}
];
// The largest home has no next level. Its cosy points go on counting: every so many
// of them give it one more star on its name plate, which guests see, too.
export const glory=numbers('nest.glory',{area:'nest',title:'Sao của ngôi nhà lớn nhất',note:'Sao chỉ để khoe trên bảng tên nhà, không có thưởng.'},{
 step:[2000,'Mỗi sao cần thêm',{unit:'điểm',min:100,max:1e6}],most:[20,'Nhiều sao nhất',{unit:'sao',min:1,max:99}]
});
export function gloryOf(level,score){
 if(levels[level])return null;
 const from=levels.at(-1).need,stars=Math.max(0,Math.min(glory.most,Math.floor((score-from)/glory.step)));
 return {stars,next:stars<glory.most?from+(stars+1)*glory.step:null}
}
// How much wider the land of every level is than it began, in percent of its
// area. Squares come in pairs around the middle, so a plot takes the nearest
// even sizes that hold at least that much, and always more than the level below.
export const land=numbers('nest.land',{area:'nest',title:'Đất của đảo nhà',note:'Giảm số này thì phần xây ở mép đất ngoài cỡ mới sẽ biến mất.'},{
 extra:[20,'Đất rộng thêm ở nhà cấp 1',{unit:'%',max:60}],step:[1,'Mỗi cấp nhà rộng thêm nữa',{unit:'%',max:4}]
});
const plots=levels.map(l=>[l.w,l.d]);
derive(()=>{
 let below=[0,0];
 for(const [i,[w0,d0]] of plots.entries()){
  const want=w0*d0*(1+(land.extra+land.step*i)/100);let best=null;
  for(let w=Math.max(w0,below[0]);w<=w0+30;w+=2)for(let d=Math.max(d0,below[1]);d<=w;d+=2){
   if(w*d<want-.01||w*d<=below[0]*below[1])continue;
   // The least land to spare, in about the shape it had.
   const cost=w*d/want+Math.abs(Math.log(w*d0/d/w0))*.35;if(!best||cost<best.cost-1e-9)best={w,d,cost}
  }
  below=[levels[i].w,levels[i].d]=[best.w,best.d]
 }
});
// `full` counts the storeys a home may close with walls. `floors` counts every level
// somebody can stand on: from some level on there is a terrace above the last storey.
export const tall=numbers('nest.tall',{area:'nest',title:'Tầng 4 và sân thượng',note:'Tăng số này thì phần đã xây ở nhà cấp thấp hơn sẽ biến mất.'},{
 four:[9,'Cấp nhà mở tầng 4',{unit:'cấp',min:6,max:15}],deck:[4,'Cấp nhà mở sân thượng',{unit:'cấp',min:3,max:15}]
});
const storeys=levels.map(l=>l.floors);
derive(()=>levels.forEach((l,i)=>{l.full=i+1>=tall.four?4:storeys[i];l.floors=l.full+(i+1>=tall.deck?1:0)}));
export const maxFloors=5,roomMost=640;
// What stands along the edge of a terrace. The number is what a plan stores.
export const rails=['Không lan can','Kính','Sắt đen','Gỗ trắng','Bồn hoa','Vàng hoàng gia','Neon','Pha lê','Đèn sao'];
// Floors use zero-based indices. Zero means that even the largest house has no such floor.
export const levelForStorey=f=>levels.findIndex(l=>l.full>f)+1;
export const levelForFloor=f=>levels.findIndex(l=>l.floors>f)+1;
table('nest.levels',{area:'nest',title:'Cấp nhà',name:l=>l.name},levels,{cost:['Giá nâng',gold],need:['Điểm ấm cúng cần có',stars],room:['Sức chứa đồ',{unit:'món',min:10,max:roomMost}]});
// How fast each vehicle goes, in metres a second.
export const rideSpeed=numbers('nest.rides',{area:'nest',title:'Tốc độ xe cộ'},Object.fromEntries(Object.entries({
 bicycle:3.2,ebike:3.8,tandem:3.2,trike:2.2,kickscooter:3,skateboard:3.6,scooter:4.4,xemay:4.2,sportbike:6,
 pony:4.2,buffalo:1.9,xichlo:2.6,foodcart:1.8,tuktuk:4,golfcart:3.4,car:4.6,jeep:5,icecream:3.6,
 pickup:4.6,police:5.6,digger:1.7,camper:4,firetruck:5,racecar:7,hotrod:6.2,convertible:5.2,bus:3.8,
 carriage:3,tractor:2.4,sleigh:4.4,hbumper:3,gcloud:3.2,airballoon:2.2,helicopter:5.4,biplane:6.4,coralgt:7.8,tide:8.4,auroragt:7.6,
 panthergt:9.2,neptunegt:9.8,royallimo:6.4,diamondgt:9.5,dragongt:9.6,novagt:10.4,
 moonufo:9,starshuttle:10.8,mantaship:10,starsail:8.6,galaxyacht:11
}).map(([id,v])=>[id,[v,items[id].name,{unit:'m/giây',min:.5,max:12,step:.1}]])));
// How far whatever flies may leave the last home in sight behind. The ships for the
// space around the islands (`far` in nest-play.js) go out to where the animals swim.
export const flight=numbers('nest.flight',{area:'nest',title:'Tổ Ấm · Bay xa'},{
 near:[16,'Xe bay đi xa khỏi nhà ngoài cùng',{unit:'m',min:4,max:60}],
 far:[95,'Xe và thuyền du hành đi xa khỏi nhà ngoài cùng',{unit:'m',min:20,max:160}],
 boost:[1.6,'Xe du hành nhanh hơn khi ra xa các đảo',{unit:'lần',min:1,max:3,step:.1}]
});
export const poolside=numbers('nest.pool',{area:'nest',title:'Bể bơi'},{speed:[1.7,'Tốc độ bơi',{unit:'m/giây',min:.3,max:6,step:.1}]});

// What it costs to move the whole house over its land.
export const moving=numbers('nest.moving',{area:'nest',title:'Tổ Ấm · Dời cả nhà'},{
 price:[100,'Giá dời nhà mỗi ô',{unit:'vàng',min:1}]
});
export const shine=numbers('nest.shine',{area:'nest',title:'Nâng sao đồ trang trí'},{
 cost:[[.4,.8],'Giá nâng, tính theo giá món đồ',{unit:'lần',step:.1,names:['2 sao','3 sao']}],bonus:[50,'Điểm ấm cúng thêm mỗi sao',{unit:'%'}]
});
export const cosy=numbers('nest.cosy',{area:'nest',title:'Cách tính điểm ấm cúng'},{
 repeat:[60,'Món trùng thứ hai trở đi được tính',{unit:'%',max:100}],set:[25,'Thưởng khi phòng có 5 món cùng phong cách',stars],room:[30,'Thưởng mỗi loại phòng đủ đồ',stars],skin:[4,'Mỗi loại giấy dán, sàn, cửa, mái có giá đang dùng',stars]
});

// A room counts as one of these when it holds each kind on its list.
export const rooms=[
 {name:'Phòng ngủ',needs:['bed','store','light']},{name:'Phòng khách',needs:['sofa','table','light']},{name:'Bếp',needs:['cook','sink','fridge']},{name:'Phòng ăn',needs:['table','seat','food']},
 {name:'Phòng tắm',needs:['bath','toilet','sink']},{name:'Phòng làm việc',needs:['table','seat','book']},{name:'Phòng nhạc',needs:['music','seat','rug']},{name:'Phòng chơi',needs:['play','screen','rug']}
];

// Guests who ask for a room. `who` is a pet of Đảo Pet, `like` the style they
// love, `size` the room they own and `gift` what they leave behind.
// `loved` pieces of that style earn the second star, `variety` different pieces the third.
// Only what stands in the room counts, unless the guest wants a `yard`.
const job=(who,name,size,needs,like,gift,say,o)=>({...o,who,name,size,needs,like,gift,say,loved:4+Math.floor(size[0]*size[1]/10),variety:7+Math.floor(size[0]*size[1]/7)});
export const jobs=[
 job(1,'Góc ngủ đầu tiên',[4,4],{bed:1,light:1,rug:1},'moc','bear','Em mới dọn tới. Cho em một chỗ ngủ ấm nhé!'),
 job(2,'Phòng khách đón bạn',[5,4],{sofa:1,table:1,plant:1},'moc','fruit','Chiều nay bạn em tới chơi. Có chỗ ngồi là vui rồi!'),
 job(3,'Bếp nhỏ thơm lừng',[4,4],{cook:1,sink:1,fridge:1,table:1},'hien','pot','Em muốn nấu canh cho cả nhà.'),
 job(4,'Phòng tắm bong bóng',[4,3],{bath:1,toilet:1,sink:1,mirror:1},'hien','duck','Tắm xong là thơm phức!'),
 job(5,'Tiệm kẹo hồng',[5,5],{table:2,seat:3,food:2,light:1},'keo','cake','Mở tiệm thôi! Càng ngọt ngào càng tốt.'),
 job(6,'Góc đọc sách',[4,4],{book:2,seat:1,light:2,rug:1},'moc','globe','Một cuốn sách, một cốc trà, thế là đủ.'),
 job(7,'Quán trà sân nhà',[6,5],{table:2,seat:4,plant:2,light:1},'viet','phich','Mời bà con vào uống chén trà!',{yard:true}),
 job(8,'Phòng của bé',[5,4],{bed:1,play:3,rug:1,art:1},'keo','bunny','Em bé nhà mình thích chơi lắm.'),
 job(9,'Vườn trong nhà',[5,5],{plant:6,seat:1,water:1},'xanh','succulent','Em muốn thức dậy giữa rừng cây.'),
 job(10,'Phòng game đêm',[5,5],{screen:2,seat:2,light:2,play:1},'hien','lava','Tối nay cả nhóm thi đấu!'),
 job(11,'Tiệm hoa sớm mai',[5,4],{flower:5,table:1,light:1},'xanh','sunflower','Mỗi ngày một bó hoa tươi.'),
 job(12,'Phòng nhạc nhỏ',[5,5],{music:2,seat:2,rug:1,light:1},'moc','radio','Tập đàn mà không sợ ồn hàng xóm!'),
 job(13,'Tết sum vầy',[6,5],{fest:4,food:2,table:1,seat:3},'le','banhchung','Năm mới rồi, trang hoàng thật đỏ nhé!'),
 job(14,'Quán cà phê gác xép',[6,5],{table:3,seat:6,light:3,food:2},'moc','coffeemaker','Mùi cà phê sáng là tuyệt nhất.'),
 job(15,'Đêm Giáng Sinh',[6,5],{fest:5,fire:1,seat:2,rug:1},'le','snowglobe','Mong là ông già Noel tìm thấy nhà em.'),
 job(16,'Phòng ngủ công chúa',[6,5],{bed:1,mirror:1,light:2,flower:2,store:2},'sang','vase','Lấp lánh một chút, à không, thật nhiều!'),
 job(17,'Nhà của những bé mèo',[5,5],{pet:4,rug:1,seat:1,play:2},'keo','yarn','Nhà em có bốn bé mèo, phá lắm ạ.'),
 job(18,'Gian nhà quê',[7,5],{bed:1,table:1,seat:2,store:1,food:1,art:2},'viet','sencup','Nhớ nhà bà ngoại quá.'),
 job(19,'Lớp học vui',[7,6],{table:4,seat:4,book:2,art:2},'hien','blocks','Các bé ơi, vào lớp nào!'),
 job(20,'Phòng triển lãm',[7,6],{art:7,light:3,seat:2},'hien','trophy','Mỗi bức tranh cần một khoảng riêng.'),
 job(21,'Nhà hàng gia đình',[8,6],{table:4,seat:8,food:4,light:3,plant:2},'moc','teaset','Cuối tuần khách đông kín chỗ.'),
 job(22,'Suối nước thư giãn',[7,6],{bath:2,water:1,plant:4,light:3},'xanh','bonsai','Yên tĩnh, hơi nước và cây xanh.'),
 job(23,'Sảnh tiệc hoàng gia',[8,7],{table:2,seat:8,light:4,music:1,rug:2,art:3},'sang','candles','Tối nay có vũ hội.'),
 job(24,'Ngôi nhà mơ ước',[8,7],{bed:1,sofa:1,cook:1,bath:1,plant:3,light:4,art:3},'sang','lampmoon','Tất cả trong một. Bạn làm được mà!'),
 // Orders 25 and up come from the hard guests of nest-vip.js.
 ...vipJobs
];
table('nest.jobs',{area:'nest',title:'Đơn khách · Yêu cầu',name:(j,i)=>(Number(i)+1)+'. '+j.name},jobs,{
 ...Object.fromEntries(Object.entries(kinds).map(([k,t])=>['needs.'+k,['Cần '+t,{unit:'món',min:1,max:40}]])),
 ...Object.fromEntries([0,1,2,3,4].map(i=>['rules.'+i+'.n',[j=>'Yêu cầu riêng · '+ruleNames[j.rules[i].is]]])),
 loved:['Món đúng phong cách cho thêm sao',{unit:'món',min:1,max:80}],variety:['Món khác nhau cho thêm sao',{unit:'món',min:1,max:120}],limit:['Sức chứa của phòng',{unit:'món',min:20,max:200}]
});
