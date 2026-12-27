// The special shelves of Tổ Ấm: small jewels for the rooms, a garden of wonders
// outside and instruments to play a song on. Some are paid for with gold, the others with diamonds. Never
// rename an id, and append only: a thumbnail is found by its place in the list.
//
// id | name | width | depth | height | gold | diamonds | comfort | home level |
// place | kinds | more. A row holds a price in gold or in diamonds, never both.
// The other columns are those of nest-data.js.
export const special=[
 {id:'ngoc',name:'Lấp lánh',style:'lanh',icon:'star',rows:`
zstars|Hũ sao ước nguyện|.32|.32|.46|360||16|1|t|light|l.2
zcake|Tháp macaron|.42|.42|.56|440||18|1|t|food|
zscent|Khay nước hoa pha lê|.58|.36|.36|480||20|1|t|art|
zring|Hộp nhẫn kim cương|.42|.56|.44||35|38|1|t|art|a
zslipper|Giày thủy tinh|.42|.42|.36||45|44|1|t|art|
zgeode|Động thạch anh tím|.6|.46|.62|680||26|2|t|art,light|l.3
zcandle|Chân nến pha lê|.62|.3|.62|760||28|2|t|light|l.55
ztea|Bộ trà dát vàng|.72|.46|.3|820||30|2|t|food|a
zlamp|Đèn kính màu chuồn chuồn|.46|.46|.64|900||32|3|t|light|l.45
zcrown|Vương miện công chúa|.42|.42|.34||60|54|2|t|art|a
zmusic|Hộp nhạc vũ công|.44|.4|.5||75|62|2|t|music,art|a
zrose|Hồng pha lê trong lồng kính|.34|.34|.58||90|70|3|t|flower,light|l.3
zbonsai|Cây châu báu|.6|.5|.62||100|74|3|t|plant,art|
zswans|Đôi thiên nga pha lê|.7|.4|.4||110|78|3|t|art|
zglobe|Quả cầu dải ngân hà|.42|.42|.56||120|82|4|t|light,art|l.3
zegg|Trứng ngọc hoàng gia|.36|.36|.62||140|90|4|t|art|a
zmerry|Vòng quay ngựa tí hon|.6|.6|.72||150|94|5|t|play,music|a
zrug|Thảm bụi sao|2.4|2.4|.02|1100||35|3|r|rug|
zbeads|Rèm hạt pha lê|1.2|.14|2.2|980||33|3|w|art|u.3
zmoon|Đèn trăng sao|1|.6|1.3|1200||38|4|c|light|l.8
zbear|Gấu hoa hồng|.85|.8|1.1|1500||44|4|f|flower,art|
zmirror|Gương cánh bướm|1.3|.1|1.05||130|86|4|w|mirror,art|u1.1
zvanity|Bàn phấn ngôi sao|1.35|.85|1.88||170|102|5|f|table,mirror,seat,light|q.53 l1.4
zspiral|Đèn chùm mưa pha lê|1.1|1.1|1.5||180|106|5|c|light|l.7
zcase|Tủ kính châu báu|1.1|.5|2.1||200|114|6|f|store,light|l1.4`},
 {id:'canh',name:'Cảnh ngoài trời',style:'mong',icon:'ground',rows:`
yrock|Đá tảng phủ rêu|1.1|.9|.7|110||7|1|f|plant|
ypampas|Bụi lau hồng|.9|.9|1.5|130||8|1|f|plant|
yrose|Hàng rào hoa hồng|1|.26|1.1|150||9|1|f|flower|
ylog|Khúc gỗ nấm tiên|1.3|.6|.6|180||10|1|f|plant,seat|q.36
yknoll|Gò cỏ hoa|2.6|2|.5|240||12|1|f|flower,plant|
yfence|Hàng rào ánh sao|1|.2|1|240||12|2|f|light|l.9
ypin|Chong chóng gió|1|.5|1.35|260||13|1|f|play|
ylav|Luống oải hương|1.8|.8|.75|300||14|1|f|flower|
ysun|Luống hướng dương|1.8|.7|1.6|340||15|1|f|flower|
ymoonway|Lối trăng phát sáng|1|2.4|.05|380||16|2|r|rug,light|l.1
ytulip|Đồi tulip cầu vồng|2|1.2|.65|420||18|2|f|flower|
yduck|Đàn vịt con|1.5|.7|.55|520||21|2|f|pet,play|a
ybells|Hoa chuông phát sáng|.9|.7|1.1|620||24|2|f|flower,light|l.7
ystreet|Đèn đường hoa chuông|.9|.5|2.6|720||26|3|f|light|l2
ystring|Dây đèn vàng|3.2|.3|2.4|780||28|3|f|light|l2
yshroom|Vòng nấm phát sáng|1.8|1.8|.85|950||32|3|f|light,plant|l.5
ywillow|Cây liễu rủ|2.6|2.6|3.3|1100||35|4|f|plant|
ybutter|Vườn bướm|1.7|1.3|1.3|1300||39|4|f|flower,pet|
yteatime|Bàn trà trong vườn|2.1|1.7|2.5|1600||46|5|f|table,seat,food|q.48
yrocket|Đài pháo hoa|.9|.9|.85|1800||49|5|f|play,fest|a
ywish|Cây ước nguyện|2.4|2.4|3|2400||60|6|f|plant,art,music|a
ywist|Giàn hoa tử đằng|2.8|1.7|2.7|2600||64|6|f|flower,seat|q.49
ylantern|Chùm đèn trời|1.6|1.6|3||80|64|2|f|light,fest|l1.8
ycrystal|Cụm pha lê khổng lồ|1.7|1.4|1.9||95|72|3|f|light,art|l.8
ylotus|Đài sen vàng|1.9|1.9|1.1||120|82|3|f|flower,seat,light|q.42,l.7
yrain|Cầu vồng mây|3.2|1|2.2||130|86|4|f|play,light|l1.2
ymoon|Xích đu trăng khuyết|2|1.2|2.5||150|94|4|f|seat,play,light|q.5,l1.6
yarch|Cổng ngàn sao|2.6|.7|2.9||160|98|5|f|light,flower|l1.8
ydeer|Nai ánh sao|1.2|1.7|2.1||180|106|5|f|pet,art,light|l1.2
yswan|Hồ thiên nga|3.6|2.8|1||200|114|5|f|water,pet,flower|a
yfall|Thác cá chép|3.4|2.6|2.7||220|122|6|f|water,pet,plant|a
yfount|Đài phun pha lê|2.6|2.6|2.7||240|130|7|f|water,light|l1.2 a
ytree|Cây đèn lồng cổ thụ|3|3|3.8||260|138|7|f|plant,light|l2
yisle|Đảo bay tí hon|2.4|2.4|3.6||300|155|8|f|art,plant,water,light|l1.8`},
 {id:'nhac',name:'Nhạc cụ',style:'dieu',icon:'music',rows:`
mxylo|Mộc cầm cầu vồng|1.6|.7|.85|480||20|1|f|music|
mtranh|Đàn tranh khảm trai|1.85|.5|.85|900||30|2|f|music,art|
mneon|Đàn phím neon|2.25|.75|1.45|1600||44|3|f|music,light|l.5
mrose|Dương cầm hoa hồng|1.65|1.95|1.85|4200||74|5|f|music,flower|
mroyal|Đại dương cầm hoàng gia|1.65|1.95|1.85|5600||86|6|f|music,light|l.5
mswan|Đàn hạc thiên nga|1.15|.65|2||150|88|4|f|music,art|
maqua|Dương cầm bể cá|1.65|1.95|1.85||190|98|5|f|music,pet|
mgalaxy|Dương cầm dải ngân hà|1.65|1.95|2||240|112|6|f|music,light|l.6`}
];
// Arches: how much of their width is open to walk through.
export const gates={yarch:.68,yrain:.5,ystring:.86};
