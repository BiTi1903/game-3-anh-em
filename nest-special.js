// The special shelves of Tổ Ấm: small jewels for the rooms, a garden of wonders
// outside, instruments to play a song on, and pools with everything around them.
// Some are paid for with gold, the others with diamonds. Never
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
zcase|Tủ kính châu báu|1.1|.5|2.1||200|114|6|f|store,light|l1.4
zfiber|Đèn thác sợi quang|.5|.5|.62|1400||44|3|t|light,art|l.4
zneon|Đèn neon cung trăng|1.2|.1|.95|1650||46|3|w|light,art|l.45,u1.2
zplume|Đèn cây lông vũ|.95|.95|1.9|1900||50|4|f|light,art|l1.5
zpeony|Bình mẫu đơn dát vàng|.9|.9|1.2|2200||54|5|f|flower,art|
zlotusrug|Thảm hoa sen vàng|3|3|.02|2600||57|5|r|rug|
zbubble|Cột đèn bong bóng|.55|.55|2|2800||60|5|f|light|l1
zblossom|Cây đèn anh đào|1.5|1.5|2.15|3400||68|6|f|light,flower,plant|l1.5
zcourt|Đèn chùm cung điện|1.6|1.6|1.5|4200||78|6|c|light|l.6
zhalo|Vòng sáng vô cực|1.8|.5|1.9||115|80|4|f|light,art|l1
zastro|Đồng hồ thiên văn|1.2|.16|1.2||135|88|5|w|art|u1
zwhale|Đèn cá voi ngân hà|1.7|1.2|1.05||165|98|5|c|light,pet|l.4
zhearth|Lò sưởi pha lê|1.8|.65|1.6||210|118|6|f|fire,light|l.6
zreef|Vách bể cá san hô|2.6|.6|2.2||280|146|7|f|pet,water,light,art|l1.2
zlive|Tranh biển sống động|2|.12|1.4|7800||114|5|w|art,light|u.85,l.7
zcrane|Đèn hạc ngậm ngọc|.9|1|2.1|8800||122|6|f|light,pet,art|l1.55
zveil|Vách thác ánh sáng|2.2|.56|2.4|9800||128|6|f|water,light,art|l1.2
zpetal|Sofa cánh hồng|2.6|1.2|1.35|12500||150|6|f|seat,sofa,flower|q.46
zonyx|Quầy nước đá ngọc|2.6|1.7|2.4|13500||157|11|f|food,table,light|l1.2
zbanquet|Bàn tiệc pha lê|2.4|2|1.2|17000||180|10|f|table,seat,light,food|q.48,l1.1
zlotustub|Bồn tắm hoa sen pha lê|2|2|1.2||300|155|7|f|bath,flower,light|l.6
zjelly|Cột bể sứa dạ quang|1.1|1.1|2.6||330|163|12|f|pet,water,light|l1.3
ztome|Thư viện cây cổ thụ|2.5|.9|2.9||360|172|14|f|store,book,plant,light|l1.7
zcosmos|Đèn chùm thiên hà|2|2|1.5||420|190|15|c|light,art|l.8
zswanbed|Giường thiên nga hoàng gia|2.3|2.7|2.2||460|200|9|f|bed,light|b.6,l1`},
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
ytree|Cây đèn lồng cổ thụ|3|3|3.8||260|138|15|f|plant,light|l2
yisle|Đảo bay tí hon|2.4|2.4|3.6||300|155|11|f|art,plant,water,light|l1.8
yjewel|Đèn lối đi pha lê|.5|.5|.95|320||15|2|f|light|l.7
ytorch|Đuốc lửa vàng|.56|.56|1.85|680||25|3|f|light,fire|l1.5
ymoons|Đèn cầu trăng|1.5|1.2|.95|1200||37|4|f|light,art|l.5
yflam|Đôi hồng hạc|1.7|1.1|1.5|1700||48|4|f|pet,art|
yfirepit|Bếp lửa sân vườn|3|3|.85|2900||67|5|f|fire,seat,light|q.42,l.5
ytunnel|Đường hầm hoa đèn|2.7|3.2|2.7|3600||76|6|f|flower,light|l1.8
ydandel|Bồ công anh khổng lồ|2.1|2.1|3||115|80|4|f|plant,light|l2
yjets|Đài nhạc nước|3|3|2.3||250|134|7|f|water,light,music|l.6 a
ydome|Vòm kính ngắm sao|3|3|2.4||290|150|14|f|seat,light,art|q.46,l1.5
yloft|Chòi kính đèn sao|3.2|2.6|2.5|4600||88|4|f|seat,light,flower|q.5,l1.6
yspark|Tháp ly cầu vồng|1.1|1.1|2|3800||78|4|f|food,light|l1.2
ycine|Rạp phim trên mái|3.4|3|2.6|6200||104|5|f|seat,play,light|q.46,l1.2
yskyl|Đèn rọi trời|1.6|1.6|3.2||180|106|5|f|light,art|l1.4
yscope|Đài ngắm sao pha lê|2.2|2.2|2.6||260|138|6|f|art,play,light|l1.4
yglow|Hàng rào pha lê cực quang|1|.2|1.15|900||30|4|f|light|l1
yorb|Đèn đường ngân hà|1.1|1.1|3|8200||118|5|f|light,art|l2.3
ywings|Đèn cánh thiên thần|2|.8|2.7|9600||127|6|f|light,art|l1.5
ykois|Đèn cá chép hóa rồng|2.7|2|2.4|11000||137|6|f|light,water,pet,fest|l1.6
yclock|Tháp đồng hồ ánh trăng|1.9|1.9|4.5|14000||160|12|f|light,art|l2.8
yphgate|Cổng song phượng|3.6|1.1|3.4|16000||172|9|f|light,flower,pet|l2.2
yboat|Thuyền hoa đăng|3.4|2|2.55||340|166|13|f|water,seat,light|q.5,l1.3
yprism|Cây pha lê bảy sắc|2.7|2.7|3.6||380|178|9|f|plant,light,art|l2.4
yunicorn|Đài phun kỳ lân|2.7|2.7|3||420|190|13|f|water,pet,light|l1.4
yorangery|Nhà kính pha lê|3.4|2.8|3.2||450|198|9|f|plant,flower,light|l1.7`},
 {id:'nhac',name:'Nhạc cụ',style:'dieu',icon:'music',rows:`
mxylo|Mộc cầm cầu vồng|1.6|.7|.85|480||20|1|f|music|
mtranh|Đàn tranh khảm trai|1.85|.5|.85|900||30|2|f|music,art|
mneon|Đàn phím neon|2.25|.75|1.45|1600||44|3|f|music,light|l.5
mrose|Dương cầm hoa hồng|1.65|1.95|1.85|4200||74|5|f|music,flower|
mroyal|Đại dương cầm hoàng gia|1.65|1.95|1.85|5600||86|6|f|music,light|l.5
mswan|Đàn hạc thiên nga|1.15|.65|2||150|88|4|f|music,art|
maqua|Dương cầm bể cá|1.65|1.95|1.85||190|98|5|f|music,pet|
mgalaxy|Dương cầm dải ngân hà|1.65|1.95|2||240|112|6|f|music,light|l.6`},
 {id:'ho',name:'Hồ bơi',style:'he',icon:'wave',rows:`
wpool|Bể bơi gia đình|6|5|1.6|3200||72|3|f|water,play|l.4
wslide|Bể cầu trượt xoắn|6.7|5.2|3.75|6800||114|6|f|water,play|l.4
wlagoon|Hồ thác nhiệt đới|6.4|5|2.7||320|162|5|f|water,flower,play|l.4
winfin|Bể vô cực|6.6|4|1.5||420|190|7|f|water,play|l.6
wspa|Bồn sục pha lê|2.5|2.5|1||180|106|5|f|water,bath|l.5
wdolphin|Cá heo phun nước|1.7|1.7|2.1||130|86|4|f|water,pet,art|
wflam|Phao hồng hạc|1.1|1.25|1.1||45|44|2|t|play|
wball|Bóng bãi biển|.44|.44|.44|130||8|1|t|play|
wring|Phao bánh vòng|1|1|.4|260||12|1|t|play|
wlotus|Đèn sen nổi|.56|.56|.3|340||16|1|t|light,flower|l.2
wduck|Phao vịt vàng|1|1.15|1|520||22|2|t|play|
wtowel|Ghế nằm có dù|2.4|2.5|2.5|980||33|2|f|seat|b.4
wsplash|Vòm phun nước|2|.6|2.1|1250||39|3|f|play|
wpalm|Dừa quấn đèn|2.1|2.1|3.4|1500||45|3|f|light|l1.6
wbar|Quầy nước ép|2.1|1.4|2.7|2300||59|4|f|food,table|
wcabana|Giường mây bên hồ|2.3|2.2|2.4|2700||64|5|f|seat|b.46
wsky|Hồ vô cực chân trời|5.8|4|1.3|9800||128|4|f|water,play|l.6
wmoon|Hồ trăng vô cực|5.6|5.2|2.9||460|200|6|f|water,play,light|l.6
wroyal|Hồ rồng vàng vô cực|6.6|4.6|2.4|18000||186|10|f|water,play,art|l.6
wneon|Hồ neon vô cực|6|4|2.7||620|226|9|f|water,play,light|l.6`}
];
// Arches: how much of their width is open to walk through.
export const gates={yarch:.68,yrain:.5,ystring:.86,ytunnel:.62,wsplash:.6,yphgate:.6};
export const shelfIds=special.map(q=>q.id);
