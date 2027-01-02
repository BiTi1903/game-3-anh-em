import{R as k,M as v,Q,a8 as U}from"./pack-base.js?v=8acb9f0976c7";import"./pack-player.js?v=8acb9f0976c7";import"./pack-island.js?v=8acb9f0976c7";const Z={kinds:"S\u1EDF h\u1EEFu {n} lo\u1EA1i \u0111\u1ED3, k\u1EC3 c\u1EA3 \u0111\u1ED3 trong kho",stars:"\u0110\u01B0\u1EE3c {n} sao t\u1EEB \u0111\u01A1n kh\xE1ch",full:"L\xE0m {n} \u0111\u01A1n kh\xE1ch \u0111\u1EA1t 3 sao",gleam:"N\xE2ng {n} lo\u1EA1i \u0111\u1ED3 l\xEAn 3 sao",skins:"S\u1EDF h\u1EEFu {n} m\u1EABu gi\u1EA5y d\xE1n, s\xE0n, c\u1EEDa, m\xE1i",hero:"Nh\xE2n v\u1EADt l\xEAn c\u1EA5p {n}",pets:"\u0110\xF3n {n} lo\u1EA1i Pet v\u1EC1 \u0111\u1EA3o",fish:"Nu\xF4i {n} lo\xE0i c\xE1 kh\xE1c nhau",garden:"\u0110\u1EA1t {n} \u0111i\u1EC3m v\u01B0\u1EDDn",guard:"Th\u1EAFng {n} m\xE0n V\u01B0\u1EDDn H\u1ED9 V\u1EC7"},w=(n,e,t,o,i,r,h,s,g)=>({id:n,name:e,grade:g,style:t,level:o,ink:i,say:r,steps:h.map(([p,d])=>({goal:p,need:d})),rows:s,ids:s.trim().split(`
`).map(p=>p.split("|")[0])}),S=[w("ngot","X\u1EE9 s\u1EDF k\u1EB9o","keo",2,["#ffd9e6","#ff86ac"],"B\xE1nh k\u1EB9o to b\u1EB1ng c\xE1i nh\xE0, \u0111o\xE0n t\xE0u ch\u1EA1y v\xF2ng quanh.",[["kinds",52],["stars",8],["kinds",66],["gleam",2],["full",4],["stars",18],["kinds",82]],`
kstool|Gh\u1EBF \u0111\xF4n macaron|.5|.5|.42|600|30|f|seat|q.42
klolli|K\u1EB9o m\xFAt kh\u1ED5ng l\u1ED3|.8|.62|1.95|800|34|f|art,play,light|l1.5
kdonut|Sofa b\xE1nh v\xF2ng|1.6|1.1|1.25|1000|40|f|seat,sofa|q.42
kgum|M\xE1y k\u1EB9o vi\xEAn|.7|.7|1.7|1200|44|f|food,play|
kbed|Gi\u01B0\u1EDDng b\xE1nh kem|1.85|2.2|1.25|1500|50|f|bed|b.58
kfount|\u0110\xE0i phun s\xF4-c\xF4-la|1.2|1.2|1.6|1800|56|f|food,water|
khouse|Nh\xE0 b\xE1nh g\u1EEBng|2.2|2.2|2.65|2400|66|f|play,light|l.6
ktrain|\u0110o\xE0n t\xE0u k\u1EB9o|3.2|3.2|1.3|3000|90|f|play,music,light|l.8`),w("hoi","H\u1ED9i ch\u1EE3 m\xE2y","hoi",3,["#ffe6c2","#ff8a5c"],"\u0110\xE8n m\xE0u, thuy\u1EC1n h\u1EA3i t\u1EB7c v\xE0 v\xF2ng quay tr\xEAn cao.",[["full",3],["hero",10],["stars",16],["gleam",4],["full",7],["hero",16],["stars",30]],`
hpop|Xe b\u1EAFp rang|1.45|.9|2|900|34|f|food,light|l1.2
hclaw|M\xE1y g\u1EAFp th\xFA|1|1.1|2|1100|38|f|play,screen,light|l1.3
hballoon|Ch\xF9m b\xF3ng bay|1.1|.95|2.15|1200|40|f|play,art|
hbumper|Xe \u0111i\u1EC7n \u0111\u1EE5ng|1.1|1.6|1.3|1500|44|f|play,seat|q.5
hgate|C\u1ED5ng h\u1ED9i ch\u1EE3|2.85|.55|3.1|1800|50|f|light,art|l2.2
hship|Thuy\u1EC1n h\u1EA3i t\u1EB7c|3.4|1.4|3.05|2300|58|f|play,seat|
hcarousel|V\xF2ng quay ng\u1EF1a g\u1ED7|3.25|3.25|3.5|3200|72|f|play,music,light|l2
hwheel|\u0110u quay kh\u1ED5ng l\u1ED3|4.15|1.4|4.5|4200|110|f|play,light|l2.6`),w("bien","Th\u1EE7y cung san h\xF4","bien",4,["#c4f1f7","#3aa9d8"],"S\u1EE9a ph\xE1t s\xE1ng, gi\u01B0\u1EDDng v\u1ECF s\xF2 v\xE0 c\xE1 heo nh\u1EA3y m\xFAa.",[["fish",6],["stars",20],["fish",10],["skins",8],["fish",15],["gleam",8],["fish",22]],`
bjelly|\u0110\xE8n s\u1EE9a bi\u1EC3n|.62|.62|1.1|1200|38|c|light,pet|l.7
bcoral|San h\xF4 ph\xE1t s\xE1ng|.8|.65|.9|1400|42|f|plant,light,flower|l.5
bchest|R\u01B0\u01A1ng ng\u1ECDc trai|.95|.85|.95|1700|46|f|store|
bshell|Gh\u1EBF v\u1ECF s\xF2|1.1|1.1|1.2|2000|52|f|seat|q.44
bbed|Gi\u01B0\u1EDDng trai ng\u1ECDc|2.15|2.4|1.6|2500|60|f|bed,light|b.58,l.6
bseahorse|C\xE1 ng\u1EF1a \xF4m ng\u1ECDc|.7|.7|1.75|2900|66|f|art,light|l1.2
barch|H\u1ED3 c\xE1 v\xF2m c\u1ED5ng|3.2|1.2|2.65|3800|80|f|water,pet,light|l1.5
bdolphin|\u0110\xE0i phun c\xE1 heo|2.6|2.6|1.5|5000|125|f|water,light|l.8`),w("tien","R\u1EEBng ti\xEAn","tien",5,["#dff3c9","#5fae62"],"N\u1EA5m kh\u1ED5ng l\u1ED3, k\u1EF3 l\xE2n v\xE0 c\xE1i c\xE2y bi\u1EBFt ph\xE1t s\xE1ng.",[["garden",300],["kinds",100],["garden",900],["full",10],["garden",2e3],["skins",12],["garden",4e3]],`
tmush|Gh\u1EBF n\u1EA5m \u0111\u1ECF|.6|.6|.55|1500|40|f|seat|q.52
tjar|L\u1ECD \u0111om \u0111\xF3m|.24|.24|.38|1700|44|t|light|l.15
tbutter|\u0110\xE8n \u0111\xE0n b\u01B0\u1EDBm|1|1|1|2100|50|c|light,flower|l.5
tswing|X\xEDch \u0111u hoa|1.9|1.1|2.3|2500|56|f|seat,flower,plant|q.6
thouse|Nh\xE0 n\u1EA5m c\u1ED5 t\xEDch|2.2|2.25|3|3000|64|f|play,light|l.9
tgate|C\u1ED5ng hoa m\u1EB7t tr\u0103ng|2.6|.6|2.55|3500|72|f|flower,plant,light|l1.6
tuni|K\u1EF3 l\xE2n tr\u1EAFng|1.1|1.85|2.05|4500|88|f|art,pet|
ttree|C\xE2y th\u1EA7n \xE1nh s\xE1ng|2.75|2.75|4|6000|140|f|plant,flower,light|l2.4`),w("trang","Cung tr\u0103ng","trang",6,["#fff1c9","#5d74c9"],"Th\u1ECF ng\u1ECDc gi\xE3 b\xE1nh, ch\xFA Cu\u1ED9i v\xE0 ch\u1ECB H\u1EB1ng \u0111ang ch\u1EDD.",[["pets",8],["stars",36],["pets",13],["gleam",12],["pets",18],["full",14],["pets",25]],`
gcloud|\u0110\u1EC7m m\xE2y|.92|.88|.45|1800|44|f|seat|q.4
glan|\u0110\xE8n \xF4ng sao l\u1EDBn|.85|.32|1|2000|48|c|light,fest|l.5
grabbit|Th\u1ECF ng\u1ECDc gi\xE3 b\xE1nh|1.1|.95|1.2|2500|54|f|pet,art,fest|
gkeoquan|\u0110\xE8n k\xE9o qu\xE2n|.62|.62|.82|2900|60|t|light,fest|l.35
gtable|B\xE0n tr\u0103ng r\u1EB1m|1.15|1.1|.5|3300|66|f|table,light|l.7
gbed|Gi\u01B0\u1EDDng thuy\u1EC1n tr\u0103ng|1.7|2.3|1.65|4000|76|f|bed,light|b.62,l1
gtree|C\xE2y \u0111a ch\xFA Cu\u1ED9i|2.5|2.5|3.4|5000|92|f|plant,light|l1.9
gmoon|C\u1ED5ng cung tr\u0103ng|3.75|2|3.55|7000|155|f|art,light|l2`),w("phep","Th\xE1p ph\xE9p thu\u1EADt","phep",6,["#e5d8ff","#7a4fd0"],"S\xE1ch bay, v\u1EA1c th\u1EA7n v\xE0 m\u1ED9t ch\xFA r\u1ED3ng nh\u1ECF tr\xEAn n\xF3c th\xE1p.",[["gleam",10],["guard",15],["gleam",16],["stars",45],["guard",30],["gleam",22],["guard",45]],`
pbook|S\xE1ch ph\xE9p bay|.5|.42|.55|2000|46|t|book,light|l.3
pcrystal|C\u1EA7u pha l\xEA|.34|.34|.48|2300|50|t|light,play|l.25
pcauld|V\u1EA1c th\u1EA7n|1.05|1.05|1.2|2800|58|f|cook,fire,light|l.9
pbroom|Ch\u1ED5i bay|.45|.35|1.65|3200|62|w|art,play|u.5
pclock|\u0110\u1ED3ng h\u1ED3 b\xE1nh r\u0103ng|1.05|.6|2.5|3700|70|f|art|
pshelf|K\u1EC7 th\u1EA7n d\u01B0\u1EE3c|1.6|.45|2.3|4400|80|f|store,light|l1.1
pmirror|G\u01B0\u01A1ng th\u1EA7n|1.85|.6|2.3|5400|96|f|mirror,light|l1.1
pdragon|Th\xE1p r\u1ED3ng con|2.3|2.3|3.4|7800|165|f|pet,fire,light|l1.4`),w("bang","L\xE2u \u0111\xE0i b\u0103ng","bang",7,["#dff4ff","#4f9fe0"],"B\u0103ng pha l\xEA l\u1EA5p l\xE1nh, tuy\u1EBFt r\u01A1i kh\xF4ng bao gi\u1EDD tan.",[["guard",20],["hero",22],["skins",18],["guard",40],["kinds",130],["hero",28],["guard",56]],`
ilamp|\u0110\xE8n tinh th\u1EC3|.5|.5|1.7|2600|52|f|light|l1.1
ichair|Gh\u1EBF b\u0103ng|.65|.68|1.3|3000|56|f|seat|q.48
ibear|G\u1EA5u tr\u1EAFng t\u1EB7ng qu\xE0|.95|1.05|1.45|3600|64|f|pet,play|
iswan|Thi\xEAn nga b\u0103ng|.9|1.25|1.35|4300|72|f|art,light|l.6
ichand|\u0110\xE8n ch\xF9m b\u0103ng|1.25|1.25|1.2|5000|82|c|light|l.5
ipiano|D\u01B0\u01A1ng c\u1EA7m pha l\xEA|1.7|1.8|1.75|6000|96|f|music|
ithrone|Ngai b\u0103ng|1.7|1.3|2.35|7500|115|f|seat,light|q.52,l1.4
icastle|L\xE2u \u0111\xE0i tuy\u1EBFt|3|3|3.5|10000|185|f|art,light|l1.6`),w("rong","\u0110i\u1EC7n r\u1ED3ng v\xE0ng","rong",8,["#ffe9b8","#c22f36"],"Tr\u1ED1ng \u0111\u1ED3ng, ngai r\u1ED3ng v\xE0 r\u1ED3ng v\xE0ng Th\u0103ng Long.",[["stars",50],["pets",20],["skins",24],["full",18],["hero",30],["gleam",28],["stars",70]],`
rdrum|Tr\u1ED1ng \u0111\u1ED3ng|.95|.95|.76|3500|60|f|music,art,table|
rurn|L\u01B0 h\u01B0\u01A1ng|.46|.4|.62|3900|64|t|art,fire|
rvase|B\xECnh g\u1ED1m Chu \u0110\u1EADu|.58|.58|1.1|4600|74|f|art|
rscreen|B\xECnh phong r\u1ED3ng|2.4|.5|2.1|5400|84|f|art|
rlan|\u0110\xE8n l\u1ED3ng cung \u0111\xECnh|.95|.95|1.2|6300|96|c|light|l.6
rpillar|C\u1ED9t r\u1ED3ng cu\u1ED1n|.85|.95|2.7|7500|112|f|art|
rthrone|Ngai r\u1ED3ng|1.9|1.3|2|9500|135|f|seat,light|q.6,l1.6
rdragon|R\u1ED3ng v\xE0ng Th\u0103ng Long|3.3|2.1|3.2|13000|215|f|art,light|l1.8`),w("sao","Tr\u1EA1m v\u0169 tr\u1EE5","sao",9,["#cfd8ff","#27207a"],"T\xEAn l\u1EEDa, \u0111\u0129a bay v\xE0 c\xE1nh c\u1ED5ng sang thi\xEAn h\xE0 kh\xE1c.",[["hero",30],["kinds",160],["fish",26],["hero",35],["guard",60],["gleam",36],["hero",40]],`
splanet|\u0110\xE8n h\u1EC7 m\u1EB7t tr\u1EDDi|1.4|1.4|1|4500|68|c|light|l.5
srobot|Robot gi\xFAp vi\u1EC7c|.65|.45|1|5200|74|f|play,screen|
spod|Gh\u1EBF tr\u1EE9ng phi thuy\u1EC1n|1.05|1.05|1.5|6200|86|f|seat,light|q.55,l1
sbed|Gi\u01B0\u1EDDng phi thuy\u1EC1n|1.55|2.45|1.2|7400|98|f|bed,light|b.6,l.8
sdesk|B\xE0n \u0111i\u1EC1u khi\u1EC3n|2|.8|1.4|8800|114|f|table,screen,light|l1.1
sufo|\u0110\u0129a bay|2.35|2.35|2.1|10500|135|f|play,light|l1
srocket|T\xEAn l\u1EEDa|1.85|1.65|3.6|13000|160|f|play,light|l1.2
sgate|C\u1ED5ng thi\xEAn h\xE0|3.3|1.2|3.5|17000|255|f|art,light|l1.8`),w("thien","Thi\xEAn cung","thien",10,["#fff7e2","#f0b94a"],"Ph\u01B0\u1EE3ng ho\xE0ng, ng\u1EF1a bay v\xE0 m\u1ED9t t\xF2a l\xE2u \u0111\xE0i l\u01A1 l\u1EEDng.",[["full",24],["pets",32],["skins",32],["fish",30],["gleam",45],["guard",72],["stars",90]],`
hrug|Th\u1EA3m m\xE2y v\xE0ng|3.1|2.2|.04|6000|80|r|rug|
hharp|\u0110\xE0n h\u1EA1c v\xE0ng|1.4|.45|1.85|7000|90|f|music|
hbath|B\u1ED3n t\u1EAFm v\xE0ng|2.05|.95|1.2|8500|105|f|bath|
hchand|\u0110\xE8n ch\xF9m m\u1EB7t tr\u1EDDi|1.35|1.35|1.35|10000|125|c|light|l.7
hbed|Gi\u01B0\u1EDDng thi\xEAn th\u1EA7n|2.6|2.6|2.9|12500|150|f|bed,light|b.6,l1.4
hpeacock|Chim c\xF4ng ng\u1ECDc|2.55|1.1|2|15000|175|f|pet,art,light|l1
hphoenix|Ph\u01B0\u1EE3ng ho\xE0ng l\u1EEDa|3.4|1.6|2.3|20000|210|f|pet,fire,light|l1.5
hpalace|Cung \u0111i\u1EC7n l\u01A1 l\u1EEDng|4.1|3.8|3.95|26000|320|f|art,light|l1.8`),w("lien","Li\xEAn Hoa L\u01B0u Ly","lien",11,["#d6fff1","#169984"],"\u0110\xE0i sen h\u1ED3ng, chu\xF4ng ng\u1ECDc v\xE0 l\u1EA7u sen tr\xEAn m\u1EB7t h\u1ED3.",[["kinds",170],["skins",36],["full",26],["hero",41],["gleam",48],["guard",74],["stars",96]],`
jlotus|\u0110\xE8n sen ng\u1EADm ng\u1ECDc|1.1|1.1|.92|7500|105|f|art,light|l.62
jseat|Gh\u1EBF c\xE1nh sen|1.3|1.25|1.12|8800|120|f|seat|q.51
jbell|Chu\xF4ng gi\xF3 l\u01B0u ly|1.05|1.05|1.55|10500|138|c|art,light|l.75
jmirror|G\u01B0\u01A1ng h\u1ED3 ng\u1ECDc|1.55|.65|2.12|13000|160|f|art,light|l1.4
jspring|Su\u1ED1i sen \u0111\xF4i|2.25|2.25|1.85|15500|185|f|art,light|l1.2
jbridge|C\u1EA7u sen tr\u0103ng|2.9|1.6|1.55|19000|215|f|art,light|l1.15
jgate|C\u1ED5ng ng\u1ECDc nh\u01B0 \xFD|3.2|1.08|3.3|24000|255|f|art,light|l2.6
jpagoda|L\u1EA7u sen l\u01B0u ly|3.8|3.8|4.1|30000|380|f|art,light|l2.2`,"Huy\u1EC1n tho\u1EA1i"),w("tinhvan","\u0110\u1EC1n Tinh T\xFA","tinhvan",13,["#e5deff","#472289"],"Nh\u1EEFng h\xE0nh tinh xoay quanh m\u1ED9t ng\xF4i \u0111\u1EC1n l\u01A1 l\u1EEDng gi\u1EEFa c\xE1c v\xEC sao.",[["kinds",190],["full",30],["hero",44],["skins",42],["guard",78],["gleam",55],["stars",108]],`
zxgem|L\xF5i sao b\u0103ng|1|1|1.45|9000|125|f|art,light|l1
zxmoon|\u0110\xE8n tr\u0103ng khuy\u1EBFt|1.5|1.35|1.68|11000|145|c|light|l.77
zxdesk|B\xE0n ch\xF2m sao|1.8|1.8|.85|13500|165|f|table,light|l.62
zxscope|K\xEDnh ng\u1EAFm ng\xE2n h\xE0|1.6|1.7|2|16000|190|f|art,light|l1.6
zxsolar|Thi\xEAn c\u1EA7u v\u1EA1n s\u1EAFc|2|2|2.45|19500|220|f|art,light|l1.5
zxthrone|Ngai sao B\u1EAFc \u0110\u1EA9u|2|1.5|2.6|24000|255|f|seat,light|q.69,l1.9
zxportal|C\u1ED5ng xo\xE1y tinh v\xE2n|3.5|1.45|3.62|30000|300|f|art,light|l1.8
zxtemple|Th\u1EA7n \u0111i\u1EC7n tinh t\xFA|4.2|4.2|4.45|40000|460|f|art,light|l2.4`,"Th\u1EA7n tho\u1EA1i")];S.map(n=>n.id),k("nest.sets",{area:"nest",title:"Kho b\xE1u \xB7 B\u1ED9 s\u01B0u t\u1EADp",name:n=>n.name},S,{level:["M\u1EDF \u1EDF c\u1EA5p nh\xE0",{unit:"c\u1EA5p",min:1,max:15}],...Object.fromEntries(Array.from({length:7},(n,e)=>["steps."+e+".need",[t=>"M\xF3n "+(e+1)+" \xB7 "+Z[t.steps[e].goal].replace("{n}","\u2026"),{min:0}]]))});const X=[{id:"ngoc",name:"L\u1EA5p l\xE1nh",style:"lanh",icon:"star",rows:`
zstars|H\u0169 sao \u01B0\u1EDBc nguy\u1EC7n|.32|.32|.46|360||16|1|t|light|l.2
zcake|Th\xE1p macaron|.42|.42|.56|440||18|1|t|food|
zscent|Khay n\u01B0\u1EDBc hoa pha l\xEA|.58|.36|.36|480||20|1|t|art|
zring|H\u1ED9p nh\u1EABn kim c\u01B0\u01A1ng|.42|.56|.44||35|38|1|t|art|a
zslipper|Gi\xE0y th\u1EE7y tinh|.42|.42|.36||45|44|1|t|art|
zgeode|\u0110\u1ED9ng th\u1EA1ch anh t\xEDm|.6|.46|.62|680||26|2|t|art,light|l.3
zcandle|Ch\xE2n n\u1EBFn pha l\xEA|.62|.3|.62|760||28|2|t|light|l.55
ztea|B\u1ED9 tr\xE0 d\xE1t v\xE0ng|.72|.46|.3|820||30|2|t|food|a
zlamp|\u0110\xE8n k\xEDnh m\xE0u chu\u1ED3n chu\u1ED3n|.46|.46|.64|900||32|3|t|light|l.45
zcrown|V\u01B0\u01A1ng mi\u1EC7n c\xF4ng ch\xFAa|.42|.42|.34||60|54|2|t|art|a
zmusic|H\u1ED9p nh\u1EA1c v\u0169 c\xF4ng|.44|.4|.5||75|62|2|t|music,art|a
zrose|H\u1ED3ng pha l\xEA trong l\u1ED3ng k\xEDnh|.34|.34|.58||90|70|3|t|flower,light|l.3
zbonsai|C\xE2y ch\xE2u b\xE1u|.6|.5|.62||100|74|3|t|plant,art|
zswans|\u0110\xF4i thi\xEAn nga pha l\xEA|.7|.4|.4||110|78|3|t|art|
zglobe|Qu\u1EA3 c\u1EA7u d\u1EA3i ng\xE2n h\xE0|.42|.42|.56||120|82|4|t|light,art|l.3
zegg|Tr\u1EE9ng ng\u1ECDc ho\xE0ng gia|.36|.36|.62||140|90|4|t|art|a
zmerry|V\xF2ng quay ng\u1EF1a t\xED hon|.6|.6|.72||150|94|5|t|play,music|a
zrug|Th\u1EA3m b\u1EE5i sao|2.4|2.4|.02|1100||35|3|r|rug|
zbeads|R\xE8m h\u1EA1t pha l\xEA|1.2|.14|2.2|980||33|3|w|art|u.3
zmoon|\u0110\xE8n tr\u0103ng sao|1|.6|1.3|1200||38|4|c|light|l.8
zbear|G\u1EA5u hoa h\u1ED3ng|.85|.8|1.1|1500||44|4|f|flower,art|
zmirror|G\u01B0\u01A1ng c\xE1nh b\u01B0\u1EDBm|1.3|.1|1.05||130|86|4|w|mirror,art|u1.1
zvanity|B\xE0n ph\u1EA5n ng\xF4i sao|1.35|.85|1.88||170|102|5|f|table,mirror,seat,light|q.53 l1.4
zspiral|\u0110\xE8n ch\xF9m m\u01B0a pha l\xEA|1.1|1.1|1.5||180|106|5|c|light|l.7
zcase|T\u1EE7 k\xEDnh ch\xE2u b\xE1u|1.1|.5|2.1||200|114|6|f|store,light|l1.4
zfiber|\u0110\xE8n th\xE1c s\u1EE3i quang|.5|.5|.62|1400||44|3|t|light,art|l.4
zneon|\u0110\xE8n neon cung tr\u0103ng|1.2|.1|.95|1650||46|3|w|light,art|l.45,u1.2
zplume|\u0110\xE8n c\xE2y l\xF4ng v\u0169|.95|.95|1.9|1900||50|4|f|light,art|l1.5
zpeony|B\xECnh m\u1EABu \u0111\u01A1n d\xE1t v\xE0ng|.9|.9|1.2|2200||54|5|f|flower,art|
zlotusrug|Th\u1EA3m hoa sen v\xE0ng|3|3|.02|2600||57|5|r|rug|
zbubble|C\u1ED9t \u0111\xE8n bong b\xF3ng|.55|.55|2|2800||60|5|f|light|l1
zblossom|C\xE2y \u0111\xE8n anh \u0111\xE0o|1.5|1.5|2.15|3400||68|6|f|light,flower,plant|l1.5
zcourt|\u0110\xE8n ch\xF9m cung \u0111i\u1EC7n|1.6|1.6|1.5|4200||78|6|c|light|l.6
zhalo|V\xF2ng s\xE1ng v\xF4 c\u1EF1c|1.8|.5|1.9||115|80|4|f|light,art|l1
zastro|\u0110\u1ED3ng h\u1ED3 thi\xEAn v\u0103n|1.2|.16|1.2||135|88|5|w|art|u1
zwhale|\u0110\xE8n c\xE1 voi ng\xE2n h\xE0|1.7|1.2|1.05||165|98|5|c|light,pet|l.4
zhearth|L\xF2 s\u01B0\u1EDFi pha l\xEA|1.8|.65|1.6||210|118|6|f|fire,light|l.6
zreef|V\xE1ch b\u1EC3 c\xE1 san h\xF4|2.6|.6|2.2||280|146|7|f|pet,water,light,art|l1.2
zlive|Tranh bi\u1EC3n s\u1ED1ng \u0111\u1ED9ng|2|.12|1.4|7800||114|5|w|art,light|u.85,l.7
zcrane|\u0110\xE8n h\u1EA1c ng\u1EADm ng\u1ECDc|.9|1|2.1|8800||122|6|f|light,pet,art|l1.55
zveil|V\xE1ch th\xE1c \xE1nh s\xE1ng|2.2|.56|2.4|9800||128|6|f|water,light,art|l1.2
zpetal|Sofa c\xE1nh h\u1ED3ng|2.6|1.2|1.35|12500||150|6|f|seat,sofa,flower|q.46
zonyx|Qu\u1EA7y n\u01B0\u1EDBc \u0111\xE1 ng\u1ECDc|2.6|1.7|2.4|13500||157|11|f|food,table,light|l1.2
zbanquet|B\xE0n ti\u1EC7c pha l\xEA|2.4|2|1.2|17000||180|10|f|table,seat,light,food|q.48,l1.1
zlotustub|B\u1ED3n t\u1EAFm hoa sen pha l\xEA|2|2|1.2||300|155|7|f|bath,flower,light|l.6
zjelly|C\u1ED9t b\u1EC3 s\u1EE9a d\u1EA1 quang|1.1|1.1|2.6||330|163|12|f|pet,water,light|l1.3
ztome|Th\u01B0 vi\u1EC7n c\xE2y c\u1ED5 th\u1EE5|2.5|.9|2.9||360|172|14|f|store,book,plant,light|l1.7
zcosmos|\u0110\xE8n ch\xF9m thi\xEAn h\xE0|2|2|1.5||420|190|15|c|light,art|l.8
zswanbed|Gi\u01B0\u1EDDng thi\xEAn nga ho\xE0ng gia|2.3|2.7|2.2||460|200|9|f|bed,light|b.6,l1`},{id:"canh",name:"C\u1EA3nh ngo\xE0i tr\u1EDDi",style:"mong",icon:"ground",rows:`
yrock|\u0110\xE1 t\u1EA3ng ph\u1EE7 r\xEAu|1.1|.9|.7|110||7|1|f|plant|
ypampas|B\u1EE5i lau h\u1ED3ng|.9|.9|1.5|130||8|1|f|plant|
yrose|H\xE0ng r\xE0o hoa h\u1ED3ng|1|.26|1.1|150||9|1|f|flower|
ylog|Kh\xFAc g\u1ED7 n\u1EA5m ti\xEAn|1.3|.6|.6|180||10|1|f|plant,seat|q.36
yknoll|G\xF2 c\u1ECF hoa|2.6|2|.5|240||12|1|f|flower,plant|
yfence|H\xE0ng r\xE0o \xE1nh sao|1|.2|1|240||12|2|f|light|l.9
ypin|Chong ch\xF3ng gi\xF3|1|.5|1.35|260||13|1|f|play|
ylav|Lu\u1ED1ng o\u1EA3i h\u01B0\u01A1ng|1.8|.8|.75|300||14|1|f|flower|
ysun|Lu\u1ED1ng h\u01B0\u1EDBng d\u01B0\u01A1ng|1.8|.7|1.6|340||15|1|f|flower|
ymoonway|L\u1ED1i tr\u0103ng ph\xE1t s\xE1ng|1|2.4|.05|380||16|2|r|rug,light|l.1
ytulip|\u0110\u1ED3i tulip c\u1EA7u v\u1ED3ng|2|1.2|.65|420||18|2|f|flower|
yduck|\u0110\xE0n v\u1ECBt con|1.5|.7|.55|520||21|2|f|pet,play|a
ybells|Hoa chu\xF4ng ph\xE1t s\xE1ng|.9|.7|1.1|620||24|2|f|flower,light|l.7
ystreet|\u0110\xE8n \u0111\u01B0\u1EDDng hoa chu\xF4ng|.9|.5|2.6|720||26|3|f|light|l2
ystring|D\xE2y \u0111\xE8n v\xE0ng|3.2|.3|2.4|780||28|3|f|light|l2
yshroom|V\xF2ng n\u1EA5m ph\xE1t s\xE1ng|1.8|1.8|.85|950||32|3|f|light,plant|l.5
ywillow|C\xE2y li\u1EC5u r\u1EE7|2.6|2.6|3.3|1100||35|4|f|plant|
ybutter|V\u01B0\u1EDDn b\u01B0\u1EDBm|1.7|1.3|1.3|1300||39|4|f|flower,pet|
yteatime|B\xE0n tr\xE0 trong v\u01B0\u1EDDn|2.1|1.7|2.5|1600||46|5|f|table,seat,food|q.48
yrocket|\u0110\xE0i ph\xE1o hoa|.9|.9|.85|1800||49|5|f|play,fest|a
ywish|C\xE2y \u01B0\u1EDBc nguy\u1EC7n|2.4|2.4|3|2400||60|6|f|plant,art,music|a
ywist|Gi\xE0n hoa t\u1EED \u0111\u1EB1ng|2.8|1.7|2.7|2600||64|6|f|flower,seat|q.49
ylantern|Ch\xF9m \u0111\xE8n tr\u1EDDi|1.6|1.6|3||80|64|2|f|light,fest|l1.8
ycrystal|C\u1EE5m pha l\xEA kh\u1ED5ng l\u1ED3|1.7|1.4|1.9||95|72|3|f|light,art|l.8
ylotus|\u0110\xE0i sen v\xE0ng|1.9|1.9|1.1||120|82|3|f|flower,seat,light|q.42,l.7
yrain|C\u1EA7u v\u1ED3ng m\xE2y|3.2|1|2.2||130|86|4|f|play,light|l1.2
ymoon|X\xEDch \u0111u tr\u0103ng khuy\u1EBFt|2|1.2|2.5||150|94|4|f|seat,play,light|q.5,l1.6
yarch|C\u1ED5ng ng\xE0n sao|2.6|.7|2.9||160|98|5|f|light,flower|l1.8
ydeer|Nai \xE1nh sao|1.2|1.7|2.1||180|106|5|f|pet,art,light|l1.2
yswan|H\u1ED3 thi\xEAn nga|3.6|2.8|1||200|114|5|f|water,pet,flower|a
yfall|Th\xE1c c\xE1 ch\xE9p|3.4|2.6|2.7||220|122|6|f|water,pet,plant|a
yfount|\u0110\xE0i phun pha l\xEA|2.6|2.6|2.7||240|130|7|f|water,light|l1.2 a
ytree|C\xE2y \u0111\xE8n l\u1ED3ng c\u1ED5 th\u1EE5|3|3|3.8||260|138|15|f|plant,light|l2
yisle|\u0110\u1EA3o bay t\xED hon|2.4|2.4|3.6||300|155|11|f|art,plant,water,light|l1.8
yjewel|\u0110\xE8n l\u1ED1i \u0111i pha l\xEA|.5|.5|.95|320||15|2|f|light|l.7
ytorch|\u0110u\u1ED1c l\u1EEDa v\xE0ng|.56|.56|1.85|680||25|3|f|light,fire|l1.5
ymoons|\u0110\xE8n c\u1EA7u tr\u0103ng|1.5|1.2|.95|1200||37|4|f|light,art|l.5
yflam|\u0110\xF4i h\u1ED3ng h\u1EA1c|1.7|1.1|1.5|1700||48|4|f|pet,art|
yfirepit|B\u1EBFp l\u1EEDa s\xE2n v\u01B0\u1EDDn|3|3|.85|2900||67|5|f|fire,seat,light|q.42,l.5
ytunnel|\u0110\u01B0\u1EDDng h\u1EA7m hoa \u0111\xE8n|2.7|3.2|2.7|3600||76|6|f|flower,light|l1.8
ydandel|B\u1ED3 c\xF4ng anh kh\u1ED5ng l\u1ED3|2.1|2.1|3||115|80|4|f|plant,light|l2
yjets|\u0110\xE0i nh\u1EA1c n\u01B0\u1EDBc|3|3|2.3||250|134|7|f|water,light,music|l.6 a
ydome|V\xF2m k\xEDnh ng\u1EAFm sao|3|3|2.4||290|150|14|f|seat,light,art|q.46,l1.5
yloft|Ch\xF2i k\xEDnh \u0111\xE8n sao|3.2|2.6|2.5|4600||88|4|f|seat,light,flower|q.5,l1.6
yspark|Th\xE1p ly c\u1EA7u v\u1ED3ng|1.1|1.1|2|3800||78|4|f|food,light|l1.2
ycine|R\u1EA1p phim tr\xEAn m\xE1i|3.4|3|2.6|6200||104|5|f|seat,play,light|q.46,l1.2
yskyl|\u0110\xE8n r\u1ECDi tr\u1EDDi|1.6|1.6|3.2||180|106|5|f|light,art|l1.4
yscope|\u0110\xE0i ng\u1EAFm sao pha l\xEA|2.2|2.2|2.6||260|138|6|f|art,play,light|l1.4
yglow|H\xE0ng r\xE0o pha l\xEA c\u1EF1c quang|1|.2|1.15|900||30|4|f|light|l1
yorb|\u0110\xE8n \u0111\u01B0\u1EDDng ng\xE2n h\xE0|1.1|1.1|3|8200||118|5|f|light,art|l2.3
ywings|\u0110\xE8n c\xE1nh thi\xEAn th\u1EA7n|2|.8|2.7|9600||127|6|f|light,art|l1.5
ykois|\u0110\xE8n c\xE1 ch\xE9p h\xF3a r\u1ED3ng|2.7|2|2.4|11000||137|6|f|light,water,pet,fest|l1.6
yclock|Th\xE1p \u0111\u1ED3ng h\u1ED3 \xE1nh tr\u0103ng|1.9|1.9|4.5|14000||160|12|f|light,art|l2.8
yphgate|C\u1ED5ng song ph\u01B0\u1EE3ng|3.6|1.1|3.4|16000||172|9|f|light,flower,pet|l2.2
yboat|Thuy\u1EC1n hoa \u0111\u0103ng|3.4|2|2.55||340|166|13|f|water,seat,light|q.5,l1.3
yprism|C\xE2y pha l\xEA b\u1EA3y s\u1EAFc|2.7|2.7|3.6||380|178|9|f|plant,light,art|l2.4
yunicorn|\u0110\xE0i phun k\u1EF3 l\xE2n|2.7|2.7|3||420|190|13|f|water,pet,light|l1.4
yorangery|Nh\xE0 k\xEDnh pha l\xEA|3.4|2.8|3.2||450|198|9|f|plant,flower,light|l1.7`},{id:"nhac",name:"Nh\u1EA1c c\u1EE5",style:"dieu",icon:"music",rows:`
mxylo|M\u1ED9c c\u1EA7m c\u1EA7u v\u1ED3ng|1.6|.7|.85|480||20|1|f|music|
mtranh|\u0110\xE0n tranh kh\u1EA3m trai|1.85|.5|.85|900||30|2|f|music,art|
mneon|\u0110\xE0n ph\xEDm neon|2.25|.75|1.45|1600||44|3|f|music,light|l.5
mrose|D\u01B0\u01A1ng c\u1EA7m hoa h\u1ED3ng|1.65|1.95|1.85|4200||74|5|f|music,flower|
mroyal|\u0110\u1EA1i d\u01B0\u01A1ng c\u1EA7m ho\xE0ng gia|1.65|1.95|1.85|5600||86|6|f|music,light|l.5
mswan|\u0110\xE0n h\u1EA1c thi\xEAn nga|1.15|.65|2||150|88|4|f|music,art|
maqua|D\u01B0\u01A1ng c\u1EA7m b\u1EC3 c\xE1|1.65|1.95|1.85||190|98|5|f|music,pet|
mgalaxy|D\u01B0\u01A1ng c\u1EA7m d\u1EA3i ng\xE2n h\xE0|1.65|1.95|2||240|112|6|f|music,light|l.6`},{id:"ho",name:"H\u1ED3 b\u01A1i",style:"he",icon:"wave",rows:`
wpool|B\u1EC3 b\u01A1i gia \u0111\xECnh|6|5|1.6|3200||72|3|f|water,play|l.4
wslide|B\u1EC3 c\u1EA7u tr\u01B0\u1EE3t xo\u1EAFn|6.7|5.2|3.75|6800||114|6|f|water,play|l.4
wlagoon|H\u1ED3 th\xE1c nhi\u1EC7t \u0111\u1EDBi|6.4|5|2.7||320|162|5|f|water,flower,play|l.4
winfin|B\u1EC3 v\xF4 c\u1EF1c|6.6|4|1.5||420|190|7|f|water,play|l.6
wspa|B\u1ED3n s\u1EE5c pha l\xEA|2.5|2.5|1||180|106|5|f|water,bath|l.5
wdolphin|C\xE1 heo phun n\u01B0\u1EDBc|1.7|1.7|2.1||130|86|4|f|water,pet,art|
wflam|Phao h\u1ED3ng h\u1EA1c|1.1|1.25|1.1||45|44|2|t|play|
wball|B\xF3ng b\xE3i bi\u1EC3n|.44|.44|.44|130||8|1|t|play|
wring|Phao b\xE1nh v\xF2ng|1|1|.4|260||12|1|t|play|
wlotus|\u0110\xE8n sen n\u1ED5i|.56|.56|.3|340||16|1|t|light,flower|l.2
wduck|Phao v\u1ECBt v\xE0ng|1|1.15|1|520||22|2|t|play|
wtowel|Gh\u1EBF n\u1EB1m c\xF3 d\xF9|2.4|2.5|2.5|980||33|2|f|seat|b.4
wsplash|V\xF2m phun n\u01B0\u1EDBc|2|.6|2.1|1250||39|3|f|play|
wpalm|D\u1EEBa qu\u1EA5n \u0111\xE8n|2.1|2.1|3.4|1500||45|3|f|light|l1.6
wbar|Qu\u1EA7y n\u01B0\u1EDBc \xE9p|2.1|1.4|2.7|2300||59|4|f|food,table|
wcabana|Gi\u01B0\u1EDDng m\xE2y b\xEAn h\u1ED3|2.3|2.2|2.4|2700||64|5|f|seat|b.46
wsky|H\u1ED3 v\xF4 c\u1EF1c ch\xE2n tr\u1EDDi|5.8|4|1.3|9800||128|4|f|water,play|l.6
wmoon|H\u1ED3 tr\u0103ng v\xF4 c\u1EF1c|5.6|5.2|2.9||460|200|6|f|water,play,light|l.6
wroyal|H\u1ED3 r\u1ED3ng v\xE0ng v\xF4 c\u1EF1c|6.6|4.6|2.4|18000||186|10|f|water,play,art|l.6
wneon|H\u1ED3 neon v\xF4 c\u1EF1c|6|4|2.7||620|226|9|f|water,play,light|l.6`}],kn={yarch:.68,yrain:.5,ystring:.86,ytunnel:.62,wsplash:.6,yphgate:.6},vn=X.map(n=>n.id),E=24,q={unit:"EXP",min:1},nn={unit:"v\xE0ng"},L=[{name:"Kh\xE1ch ph\u01B0\u01A1ng xa",ink:["#ffe3ea","#e0607f"],level:4,stars:20,xp:60,gold:480,starXp:16,starGold:128},{name:"Kh\xE1ch s\xE0nh \u0111i\u1EC7u",ink:["#d9f1ea","#1f8a78"],level:5,stars:34,xp:80,gold:640,starXp:20,starGold:160},{name:"Kh\xE1ch k\u1EF3 l\u1EA1",ink:["#e6dcff","#7350c4"],level:6,stars:48,xp:100,gold:800,starXp:24,starGold:192},{name:"Kh\xE1ch quy\u1EC1n qu\xFD",ink:["#d8ecfb","#2b73ad"],level:7,stars:62,xp:125,gold:1e3,starXp:28,starGold:224},{name:"Kh\xE1ch ho\xE0ng gia",ink:["#ffe6c4","#b4491f"],level:8,stars:78,xp:155,gold:1240,starXp:34,starGold:272},{name:"Kh\xE1ch th\u1EA7n ti\xEAn",ink:["#fff0c2","#9a6a00"],level:9,stars:95,xp:200,gold:1600,starXp:42,starGold:336}];k("nest.ranks",{area:"nest",title:"Kh\xE1ch qu\xFD \xB7 B\u1EADc v\xE0 th\u01B0\u1EDFng",name:n=>n.name},L,{level:["M\u1EDF \u1EDF c\u1EA5p nh\xE0",{unit:"c\u1EA5p",min:1,max:15}],stars:["T\u1ED5ng sao \u0111\u01A1n kh\xE1ch c\u1EA7n c\xF3",{unit:"sao"}],xp:["EXP ho\xE0n th\xE0nh \u0111\u01A1n",q],gold:["V\xE0ng ho\xE0n th\xE0nh \u0111\u01A1n",nn],starXp:["EXP m\u1ED7i sao",q],starGold:["V\xE0ng m\u1ED7i sao",nn]});const R={unit:"m",step:.1,min:.5,max:8},wn=v("nest.reach",{area:"nest",title:"Kh\xE1ch qu\xFD \xB7 C\xE1ch \u0111o y\xEAu c\u1EA7u"},{light:[2.6,"\u0110\xE8n chi\u1EBFu s\xE1ng xa",R],near:[1.1,"\u0110\u1EB7t s\xE1t b\xEAn, c\xE1ch nhi\u1EC1u nh\u1EA5t",R],view:[1.5,"C\u1EA1nh c\u1EEDa s\u1ED5, c\xE1ch nhi\u1EC1u nh\u1EA5t",R]}),xn={cost:"T\u1ED5ng gi\xE1 \u0111\u1ED3 nhi\u1EC1u nh\u1EA5t",most:"S\u1ED1 m\xF3n nhi\u1EC1u nh\u1EA5t",same:"S\u1ED1 b\u1EA3n nhi\u1EC1u nh\u1EA5t c\u1EE7a m\u1ED9t m\xF3n",none:"S\u1ED1 m\xF3n b\u1ECB c\u1EA5m \u0111\u01B0\u1EE3c ph\xE9p",top:"S\u1ED1 m\xF3n b\xE0y tr\xEAn b\xE0n",wall:"S\u1ED1 m\xF3n treo t\u01B0\u1EDDng",near:"S\u1ED1 m\xF3n \u0111\u1EB7t g\u1EA7n",view:"S\u1ED1 m\xF3n c\u1EA1nh c\u1EEDa s\u1ED5",sides:"S\u1ED1 m\xF3n c\xF3 \u0111\xE8n hai b\xEAn",out:"S\u1ED1 m\xF3n ngo\xE0i s\xE2n",up:"S\u1ED1 m\xF3n tr\xEAn t\u1EA7ng",open:"Ph\u1EA7n tr\u0103m s\xE0n \u0111\u1EC3 tr\u1ED1ng",bright:"Ph\u1EA7n tr\u0103m s\xE0n c\xF3 \u0111\xE8n chi\u1EBFu",paper:"Ph\u1EA7n tr\u0103m t\u01B0\u1EDDng d\xE1n \u0111\xFAng m\u1EABu",floor:"Ph\u1EA7n tr\u0103m s\xE0n l\xE1t \u0111\xFAng m\u1EABu",rooms:"S\u1ED1 ph\xF2ng ri\xEAng",cosy:"\u0110i\u1EC3m \u1EA5m c\xFAng",mix:"S\u1ED1 phong c\xE1ch"},T=(n,e,t={})=>o=>{const i=-Math.floor(n/2),r=-Math.floor(e/2),{tile:h=2,inner:s=0,outer:g=0,glass:p=9,door:d=2}=t;o.room(i,r,i+n,r+e,h,s,g),o.open(i+Math.floor(n/2),r+e,0,d);for(let b=1;b<n-1;b+=2)o.open(i+b,r,0,p);for(let b=1;b<e-1;b+=2)o.open(i,r+b,1,p);n>6&&(o.open(i+1,r+e,0,p),o.open(i+n-2,r+e,0,p))},f=(n,e,t,o,i,r)=>({rank:n,who:e,name:t,like:o,say:i,level:1,hour:"sang",ground:0,roof:[0,0],...r}),P=[f(0,25,"Qu\xE1n tr\xE0 anh \u0111\xE0o","xanh","Hoa v\u1EEBa n\u1EDF r\u1ED9! B\xE0y s\u1EB5n tr\xE0 b\xE1nh l\xEAn b\xE0n gi\xFAp em nh\xE9.",{size:[7,5],ground:4,roof:[4,2],plan:T(7,5,{tile:2,outer:2}),needs:{table:3,seat:6,flower:4,food:4},rules:[{is:"top",kind:"food",n:4}],loved:8,variety:16,gift:"bonsai",skin:"w32"}),f(0,22,"G\xE1nh ph\u1EDF khuya","viet","V\u1ED1n em \xEDt l\u1EAFm. M\u1EDF qu\xE1n sao cho \u1EA5m m\xE0 v\u1EABn v\u1EEBa t\xFAi ti\u1EC1n nha!",{size:[7,5],hour:"toi",roof:[1,1],plan:T(7,5,{tile:10,inner:30,outer:30,glass:12,door:1}),needs:{cook:1,table:3,seat:6,food:3,light:4},rules:[{is:"cost",n:2400}],loved:8,variety:15,gift:"xemay",skin:"f25"}),f(0,24,"Ph\xF2ng ng\u1EE7 \u0111\xE1y bi\u1EC3n","bien","D\u01B0\u1EDBi bi\u1EC3n t\u1ED1i l\u1EAFm. Th\u1EAFp \u0111\xE8n cho s\xE1ng kh\u1EAFp ph\xF2ng gi\xFAp m\xECnh nh\xE9.",{size:[7,6],hour:"toi",ground:3,roof:[3,4],plan:T(7,6,{tile:18,inner:4,outer:4,glass:10}),needs:{bed:1,store:2,light:4,rug:1,art:2},rules:[{is:"bright",n:85}],loved:7,variety:16,gift:"aquarium",skin:"w33"}),f(0,23,"Ti\u1EC7m b\xE1nh b\u1EA3y m\xE0u","keo","Ti\u1EC7m c\u1EE7a em ph\u1EA3i r\u1EF1c r\u1EE1 nh\u01B0 c\u1EA7u v\u1ED3ng. Gom \u0111\u1ED3 \u0111\u1EE7 m\u1ECDi ki\u1EC3u v\u1EC1 nha!",{size:[7,6],roof:[3,2],plan:T(7,6,{tile:7,inner:2,outer:2,door:5}),needs:{table:3,seat:6,food:6,store:2,light:2},rules:[{is:"mix",each:1,n:7}],loved:10,variety:18,gift:"fridgeretro",skin:"f24"}),f(1,26,"Th\u01B0 vi\u1EC7n l\xF2 s\u01B0\u1EDFi","moc","M\xF9a thu l\xE0 \u0111\u1EC3 ng\u1ED3i b\xEAn l\u1EEDa, \u0111\u1ECDc s\xE1ch, v\xE0 c\xF3 ch\u1ED7 du\u1ED7i ch\xE2n.",{size:[8,8],hour:"chieu",ground:1,roof:[0,7],plan:n=>{n.tile(-4,-4,4,0,1),n.tile(-4,0,0,4,1),n.line(-4,-4,4,-4,23,0),n.line(-4,-4,-4,4,23,0),n.line(4,-4,4,0,0,23),n.line(0,0,4,0,0,23),n.line(0,0,0,4,0,23),n.line(-4,4,0,4,0,23),n.open(-2,4,0,1);for(const e of[-3,-1,1,2])n.open(e,-4,0,9);for(const e of[-2,0,2])n.open(-4,e,1,8);n.open(2,0,0,11)},needs:{book:6,seat:4,table:2,light:4,rug:2,fire:1},rules:[{is:"near",kind:"seat",to:"fire",n:3},{is:"open",n:55}],loved:12,variety:20,gift:"fireplace",skin:"f26"}),f(1,19,"Kh\xE1ch s\u1EA1n ban mai","hien","M\u1ED7i kh\xE1ch m\u1ED9t ph\xF2ng ng\u1EE7 ri\xEAng, th\xEAm ph\xF2ng t\u1EAFm chung. \u0110\xE8n \u0111\u1EA7u gi\u01B0\u1EDDng ph\u1EA3i \u0111\u1EE7 hai b\xEAn!",{size:[10,8],hour:"chieu",roof:[2,8],plan:n=>{n.room(-5,-4,0,1,2,0,1),n.room(0,-4,5,1,2,0,1),n.room(-5,1,-1,4,17,0,1),n.room(-1,1,5,4,3,0,1),n.open(-3,1,0,4),n.open(2,1,0,4),n.open(-1,2,1,4),n.open(1,4,0,2),n.open(3,4,0,9);for(const e of[-4,-2,1,3])n.open(e,-4,0,9);n.open(5,-2,1,9),n.open(-5,-2,1,9),n.open(-5,2,1,10)},needs:{bed:2,store:3,light:6,bath:1,toilet:1,sink:1,mirror:1},rules:[{is:"rooms",list:[0,0,4],n:3},{is:"sides",kind:"bed",to:"light",n:2}],loved:12,variety:20,gift:"lamparc",skin:"o13"}),f(1,30,"V\u01B0\u1EDDn c\u1EE7a k\u1EF3 l\xE2n","tien","Ta ng\u1EE7 trong nh\xE0, nh\u01B0ng tim ta \u1EDF ngo\xE0i v\u01B0\u1EDDn.",{size:[6,5],level:2,ground:0,roof:[3,5],plan:n=>{n.room(-6,-5,0,0,2,3,3),n.open(-3,0,0,3),n.open(-5,0,0,11),n.open(-5,-5,0,11),n.open(-2,-5,0,11),n.open(0,-3,1,11),n.open(-6,-3,1,11)},needs:{plant:10,flower:5,seat:4,water:1,light:4},rules:[{is:"out",kind:"plant",n:8},{is:"view",kind:"seat",n:2}],loved:10,variety:22,gift:"gate",skin:"g5"}),f(1,31,"Nh\xE0 h\xE0ng san h\xF4","bien","B\u1EBFp tr\u01B0\u1EDFng kh\xF3 t\xEDnh l\u1EAFm: m\xF3n \u0103n ph\u1EA3i l\xEAn b\xE0n, m\xE0 \u0111\u1ED3 \u0111\u1EA1c th\xEC g\u1ECDn th\xF4i.",{size:[9,7],ground:3,roof:[2,4],plan:T(9,7,{tile:17,inner:4,outer:1,glass:9}),needs:{table:4,seat:10,food:5,light:5,water:1,pet:1},rules:[{is:"top",kind:"food",n:5},{is:"most",n:34}],loved:8,variety:22,gift:"fishtank",skin:"f27"}),f(2,28,"\u0110\xE0i ng\u1EAFm tr\u0103ng","trang","D\xE1n b\u1EA7u tr\u1EDDi sao l\xEAn t\u01B0\u1EDDng, th\u1EAFp \u0111\xE8n th\u1EADt s\xE1ng, r\u1ED3i ng\u1ED3i b\xEAn c\u1EEDa s\u1ED5 \u0111\u1EE3i tr\u0103ng.",{size:[9,8],hour:"toi",roof:[3,6],plan:n=>{n.tile(-2,-4,2,4,1),n.tile(-4,-2,4,2,1);const e=9;n.line(-2,-4,2,-4,e,0),n.line(-2,4,2,4,0,e),n.line(-4,-2,-4,2,e,0),n.line(4,-2,4,2,0,e),n.line(-2,-4,-2,-2,e,0),n.line(-2,2,-2,4,e,0),n.line(2,-4,2,-2,0,e),n.line(2,2,2,4,0,e),n.line(-4,-2,-2,-2,e,0),n.line(2,-2,4,-2,e,0),n.line(-4,2,-2,2,0,e),n.line(2,2,4,2,0,e),n.open(-1,4,0,3);for(const t of[-1,0])n.open(t,-4,0,10);for(const t of[-1,0])n.open(-4,t,1,10),n.open(4,t,1,10)},needs:{table:2,seat:5,light:6,book:3,art:3,rug:1},rules:[{is:"paper",ids:[20],n:80},{is:"view",kind:"seat",n:3},{is:"bright",n:85}],loved:10,variety:24,gift:"telescope",skin:"w34"}),f(2,32,"Ti\u1EC7m thu\u1ED1c ph\xE9p","phep","Kh\xF4ng m\xE1y m\xF3c g\xEC h\u1EBFt! Ph\xE9p thu\u1EADt c\u1EA7n k\u1EC7, l\u1EEDa v\xE0 th\u1EADt nhi\u1EC1u th\u1EE9 treo tr\xEAn t\u01B0\u1EDDng.",{size:[9,7],hour:"mua",roof:[5,6],plan:n=>{n.room(-5,-4,1,1,1,0,23),n.room(1,-4,5,3,10,0,23),n.open(1,-2,1,4),n.open(-2,1,0,3),n.open(-4,1,0,11),n.open(-4,-4,0,10),n.open(-2,-4,0,10),n.open(3,-4,0,10),n.open(5,-1,1,10),n.open(3,3,0,11)},needs:{store:4,cook:1,fire:2,book:3,light:6,table:2,art:3},rules:[{is:"none",kinds:["screen","fridge"],n:0},{is:"wall",n:6},{is:"cosy",n:900}],loved:10,variety:26,gift:"recorder",skin:"w35"}),f(2,27,"V\u0169 h\u1ED9i m\xF9a xu\xE2n","sang","S\xE0n nh\u1EA3y ph\u1EA3i th\u1EADt r\u1ED9ng, v\xE0 gh\u1EBF ph\u1EA3i g\u1EA7n nh\u1EA1c c\xF4ng.",{size:[10,8],level:2,hour:"toi",ground:4,roof:[6,8],plan:T(10,8,{tile:11,inner:27,outer:1,glass:11,door:3}),needs:{music:2,seat:10,light:6,rug:2,art:5,flower:3},rules:[{is:"open",n:60},{is:"near",kind:"seat",to:"music",n:4},{is:"cosy",n:800}],loved:20,variety:24,gift:"piano",skin:"f28"}),f(2,41,"T\u1EBFt ba th\u1EBF h\u1EC7","le","\xD4ng b\xE0, b\u1ED1 m\u1EB9 v\xE0 t\u1EE5i nh\u1ECF c\xF9ng v\u1EC1 \u0103n T\u1EBFt. M\u1ED7i ph\xF2ng m\u1ED9t vi\u1EC7c, chi ti\xEAu v\u1EEBa th\xF4i nha!",{size:[12,9],level:2,roof:[1,0],plan:n=>{n.room(-6,-5,-1,-1,0,5,30),n.room(-1,-5,4,-1,0,5,30),n.room(-6,-1,0,4,10,5,30),n.room(0,-1,4,4,8,5,30),n.open(-4,-1,0,4),n.open(1,-1,0,4),n.open(0,1,1,4),n.open(-3,4,0,1),n.open(-5,4,0,12),n.open(2,4,0,12);for(const e of[-5,-3,0,2])n.open(e,-5,0,12);n.open(-6,1,1,12),n.open(4,1,1,12)},needs:{bed:3,fest:7,food:5,table:2,seat:8,cook:1,sink:1,fridge:1},rules:[{is:"rooms",list:[0,0,2,3],n:4},{is:"cost",n:5200},{is:"same",n:4}],loved:9,variety:30,gift:"mai",skin:"w36"}),f(3,38,"Nh\xE0 g\u1ED7 \u0111\u1EC9nh tuy\u1EBFt","bang","Nh\xE0 m\u1EDBi c\xF3 b\u1ED1n b\u1EE9c t\u01B0\u1EDDng th\xF4i. B\u1EA1n chia ph\xF2ng gi\xFAp ta, nh\u1EDB ch\u1ED7 s\u01B0\u1EDFi \u1EA5m.",{size:[10,8],level:2,hour:"chieu",ground:2,roof:[0,3],build:!0,plan:T(10,8,{tile:1,inner:23,outer:23,glass:8,door:1}),needs:{bed:2,fire:1,seat:5,light:8,bath:1,toilet:1,sink:1,store:3},rules:[{is:"rooms",list:[0,4],n:2},{is:"near",kind:"seat",to:"fire",n:3},{is:"bright",n:85}],loved:10,variety:30,gift:"stovewood",skin:"r7"}),f(3,20,"Th\u1EE7y cung mini","bien","Kh\xE1ch tham quan c\u1EA7n l\u1ED1i \u0111i r\u1ED9ng, s\xE0n xanh nh\u01B0 n\u01B0\u1EDBc v\xE0 t\u01B0\u1EDDng \u0111\u1EA7y tranh.",{size:[11,8],level:2,ground:3,roof:[2,3],build:!0,plan:T(11,8,{tile:4,inner:0,outer:4,glass:9}),needs:{water:4,pet:6,seat:6,light:7,plant:4,art:5},rules:[{is:"open",n:58},{is:"floor",ids:[18,27],n:70},{is:"wall",n:6},{is:"cosy",n:1100}],loved:12,variety:32,gift:"pool",skin:"o14"}),f(3,21,"R\u1EA1p xi\u1EBFc trong nh\xE0","hoi","C\xE0ng nhi\u1EC1u ki\u1EC3u c\xE0ng vui! Nh\u01B0ng \u0111\u1EEBng \u0111\u1EB7t ho\xE0i m\u1ED9t m\xF3n nha.",{size:[11,9],level:2,hour:"toi",ground:4,roof:[3,0],build:!0,plan:T(11,9,{tile:7,inner:12,outer:12,glass:10,door:3}),needs:{play:9,music:2,seat:12,light:7,food:4},rules:[{is:"mix",each:1,n:9},{is:"same",n:4},{is:"open",n:50}],loved:8,variety:36,gift:"arcade",skin:"w37"}),f(3,35,"Nh\xE0 v\u01B0\u1EDDn c\u1EE7a \xF4ng","viet","\xD4ng ch\u1EC9 c\u1EA7n nh\xE0 g\u1ECDn, v\u01B0\u1EDDn xanh, kh\xF4ng tivi kh\xF4ng m\xE1y t\xEDnh.",{size:[9,7],level:4,roof:[4,1],build:!0,plan:n=>{n.room(-7,-6,2,1,10,30,30),n.open(-3,1,0,1);for(const e of[-6,-5,-1,0])n.open(e,1,0,12);for(const e of[-6,-3,0])n.open(e,-6,0,12);n.open(-7,-3,1,12),n.open(2,-3,1,12),n.tile(-7,1,2,2,20)},needs:{bed:2,cook:1,sink:1,fridge:1,table:3,seat:8,food:4,plant:12,water:2},rules:[{is:"rooms",list:[0,2,3],n:3},{is:"out",kind:"plant",n:9},{is:"none",kinds:["screen"],n:0},{is:"cost",n:6500}],loved:16,variety:34,gift:"xichlo",skin:"o15"}),f(4,37,"L\xF2 r\xE8n dung nham","rong","Gh\u1EBF ph\u1EA3i k\u1EC1 b\xEAn l\u1EEDa! V\xE0 \u0111\u1EEBng \u0111\u1EC3 c\xE2y c\u1ECF g\u1EA7n ta, ch\xE1y h\u1EBFt \u0111\u1EA5y.",{size:[11,8],level:2,hour:"toi",ground:1,roof:[5,8],build:!0,plan:n=>{n.room(-6,-4,1,4,10,21,21),n.room(1,-4,5,4,10,21,21),n.open(1,0,1,4),n.open(-3,4,0,3);for(const e of[-5,-1])n.open(e,4,0,11);for(const e of[-5,-3,-1,3])n.open(e,-4,0,11);n.open(-6,0,1,11),n.open(5,0,1,11),n.open(2,4,0,11)},needs:{fire:5,store:4,table:3,seat:6,light:8,art:5,water:1},rules:[{is:"none",kinds:["plant","flower"],n:0},{is:"near",kind:"seat",to:"fire",n:4},{is:"wall",n:7},{is:"cosy",n:1500}],loved:9,variety:34,gift:"clockbig",skin:"f29"}),f(4,40,"Nh\xE0 c\u1ED5 hai t\u1EA7ng","viet","Nh\xE0 x\u01B0a th\xEC ph\xF2ng ng\u1EE7 \u1EDF tr\xEAn g\xE1c, d\u01B0\u1EDBi nh\xE0 \u0111\u1EC3 ti\u1EBFp kh\xE1ch v\xE0 n\u1EA5u n\u01B0\u1EDBng.",{size:[9,7],level:3,hour:"chieu",roof:[4,1],build:!0,plan:n=>{n.room(-5,-5,4,2,10,30,30),n.room(-5,-5,4,2,0,30,30,1),n.open(-1,2,0,1);for(const e of[-4,-3,1,2])n.open(e,2,0,12);for(const e of[-4,-1,2])n.open(e,-5,0,12),n.open(e,-5,0,12,1),n.open(e,2,0,12,1);for(const e of[0,1])n.open(-5,-2,1,12,e),n.open(4,-2,1,12,e)},needs:{bed:3,table:4,seat:10,store:5,light:8,art:6,food:4,cook:1,sink:1,fridge:1},rules:[{is:"rooms",list:[0,0,2,3],n:4},{is:"up",kind:"bed",n:2},{is:"none",kinds:["screen"],n:0},{is:"same",n:4}],loved:24,variety:38,gift:"tuche",skin:"r9"}),f(4,33,"\u0110i\u1EC7n ng\u0169 s\u1EAFc","rong","Ngai v\xE0ng \u1EDF gi\u1EEFa, \u0111\xE8n ch\u1EA7u hai b\xEAn, v\xE0 b\xE1u v\u1EADt c\u1EE7a \u0111\u1EE7 m\u01B0\u1EDDi ph\u01B0\u01A1ng.",{size:[12,9],level:2,hour:"toi",roof:[4,0],build:!0,plan:T(12,9,{tile:12,inner:28,outer:10,glass:11,door:3}),needs:{seat:12,art:8,light:10,music:2,rug:3,fire:2,table:3},rules:[{is:"mix",each:1,n:10},{is:"sides",kind:"seat",to:"light",n:2},{is:"open",n:52},{is:"cosy",n:1800}],loved:10,variety:38,gift:"chandelier",skin:"w38"}),f(4,39,"H\u1ECDc vi\u1EC7n ph\xE9p thu\u1EADt","phep","H\u1ECDc tr\xF2 h\u1ECDc d\u01B0\u1EDBi nh\xE0, ng\u1EE7 tr\xEAn g\xE1c. B\xE0n h\u1ECDc n\xE0o c\u0169ng ph\u1EA3i c\xF3 \xE1nh s\xE1ng.",{size:[10,8],level:3,hour:"mua",roof:[5,6],build:!0,plan:n=>{n.room(-5,-5,5,3,1,22,22),n.room(-5,-5,5,3,1,22,22,1),n.open(0,3,0,3);for(const e of[-4,-2,2,4])n.open(e,3,0,11),n.open(e,3,0,11,1),n.open(e,-5,0,11),n.open(e,-5,0,11,1);for(const e of[0,1])for(const t of[-3,0])n.open(-5,t,1,11,e),n.open(5,t,1,11,e)},needs:{book:8,table:8,seat:12,store:5,light:12,bed:4,music:1,rug:3},rules:[{is:"rooms",list:[5,5,0,6],n:4},{is:"up",kind:"bed",n:4},{is:"bright",n:80},{is:"view",kind:"seat",n:4}],loved:12,variety:42,gift:"cabinet",skin:"f30"}),f(5,29,"Tr\u1EA1m ngh\u1EC9 ng\xE2n h\xE0","sao","Phi h\xE0nh \u0111o\xE0n c\u1EA7n ng\u1EE7, t\u1EAFm, ch\u01A1i, v\xE0 nh\xECn \u0111\xE2u c\u0169ng th\u1EA5y sao.",{size:[12,9],level:3,hour:"toi",ground:2,roof:[2,8],build:!0,plan:n=>{n.room(-6,-5,6,4,15,11,11),n.room(-6,-5,2,4,15,11,11,1),n.open(-1,4,0,2);for(const e of[-5,-3,2,4])n.open(e,4,0,10),n.open(e,-5,0,10);for(const e of[-5,-3,-1])n.open(e,4,0,10,1),n.open(e,-5,0,10,1);for(const e of[-3,0])n.open(-6,e,1,10),n.open(6,e,1,10),n.open(-6,e,1,10,1)},needs:{bed:4,screen:5,table:5,seat:10,light:14,food:4,plant:6,play:4,rug:3,bath:1,toilet:1,sink:1},rules:[{is:"rooms",list:[0,0,4,7],n:4},{is:"up",kind:"bed",n:2},{is:"paper",ids:[20,39],n:65},{is:"bright",n:85}],loved:12,variety:50,limit:110,gift:"deskgame",skin:"w39"}),f(5,42,"Khu r\u1EEBng th\u1EE7y tinh","tien","Mang c\u1EA3 khu r\u1EEBng v\xE0o nh\xE0, nh\u01B0ng \u0111\u1EEBng \u0111\u1EC3 c\xE1i c\xE2y n\xE0o gi\u1ED1ng c\xE1i c\xE2y n\xE0o.",{size:[10,8],level:4,ground:4,roof:[3,4],build:!0,plan:n=>{n.room(-7,-6,3,2,17,3,3),n.open(-2,2,0,3);for(const e of[-6,-4,0,2])n.open(e,2,0,9);for(const e of[-6,-4,-2,0,2])n.open(e,-6,0,9);for(const e of[-5,-3,-1])n.open(-7,e,1,9),n.open(3,e,1,9)},needs:{plant:18,flower:10,water:3,seat:8,light:12,pet:4,table:3},rules:[{is:"out",kind:"plant",n:10},{is:"view",kind:"seat",n:6},{is:"same",n:3},{is:"mix",each:2,n:8},{is:"cosy",n:2100}],loved:16,variety:50,limit:110,gift:"fountain",skin:"f31"}),f(5,34,"B\u1EA3o t\xE0ng b\u1EA3y b\xE1u","trang","B\xE1u v\u1EADt b\u1EA3y ph\u01B0\u01A1ng v\u1EC1 chung m\u1ED9t nh\xE0. M\u1ED7i m\xF3n ch\u1EC9 \u0111\u01B0\u1EE3c c\xF3 \u0111\xF4i, treo k\xEDn t\u01B0\u1EDDng, m\xE0 l\u1ED1i \u0111i v\u1EABn r\u1ED9ng.",{size:[14,10],level:4,hour:"chieu",roof:[6,9],build:!0,plan:n=>{n.room(-7,-6,0,4,11,27,1),n.room(0,-6,7,4,11,27,1),n.open(0,-1,1,4),n.open(0,-2,1,4),n.open(-4,4,0,3);for(const e of[-6,-2,1,3,5])n.open(e,4,0,11);for(const e of[-5,-2,2,5])n.open(e,-6,0,11);n.open(-7,-3,1,11),n.open(-7,1,1,11),n.open(7,-3,1,11),n.open(7,1,1,11)},needs:{art:18,light:12,seat:6,store:5,music:3,water:2},rules:[{is:"mix",each:5,n:7},{is:"wall",n:14},{is:"same",n:2},{is:"open",n:58},{is:"cosy",n:2e3}],loved:10,variety:56,limit:110,gift:"grand",skin:"r10"}),f(5,36,"Nh\xE0 tr\xEAn ch\xEDn t\u1EA7ng m\xE2y","thien","Ta c\xF3 m\u1ED9t kho\u1EA3ng tr\u1EDDi tr\u1ED1ng. H\xE3y x\xE2y cho ta ng\xF4i nh\xE0 \u0111\u1EB9p nh\u1EA5t b\u1EA1n t\u1EEBng ngh\u0129 t\u1EDBi.",{size:[14,10],level:6,ground:0,roof:[4,9],build:!0,plan:n=>{n.tile(-1,6,1,8,20)},needs:{bed:3,sofa:2,cook:1,fridge:1,sink:2,bath:1,toilet:1,music:1,book:3,play:3,screen:1,plant:10,light:16,art:8},rules:[{is:"rooms",list:[0,0,1,2,3,4,5,6],n:8},{is:"up",kind:"bed",n:2},{is:"bright",n:80},{is:"same",n:5},{is:"cosy",n:3200}],loved:12,variety:75,limit:160,gift:"car",skin:"w40"})],en=n=>Object.values(n||{}).reduce((e,t)=>e+t,0),an=(n,e,t)=>e>=L[n].level&&en(t)>=L[n].stars,tn=n=>P.flatMap((e,t)=>e.rank===n?[t+E+1]:[]);function Tn(n,e,t){const o=P[n-E-1];if(!o)return!1;if(t?.[n])return!0;const i=tn(o.rank),r=i.indexOf(n);return an(o.rank,e,t)&&(!r||!!t?.[i[r-1]])}const l=(n,e,t,o)=>[[n,-e,e,t,o]],Cn={coffee:[[.42,-.54,.54,-.32,.32]],coffeer:[[.42,.44]],glasstable:[[.42,-.54,.54,-.34,.34]],side:[[.515,.24]],tvstand:[[.48,-.83,.83,-.22,.22]],booklow:[[.85,-.6,.6,-.17,.17]],shelfcube:[[1.2,-.6,.6,-.18,.18]],bookcase:[[2,-.55,.55,-.17,.17]],cabinet:[[1.86,-.49,.49,-.2,.18]],console:[[.755,-.6,.6,-.17,.17]],fireplace:[[1.18,-.75,.75,-.25,.25]],shoebox:[[.9,-.5,.5,-.17,.17]],night:[[.52,-.25,.25,-.21,.21]],dresser:[[.88,-.55,.55,-.24,.24]],vanity:[[.755,-.55,.55,-.05,.25]],vanityroyal:[[.77,-.58,.58,-.1,.25]],wardrobe:[[2.04,-.65,.65,-.29,.29]],wardrobe3:[[2.18,-.94,.94,-.29,.29]],counter:[[.88,-.5,.5,-.3,.3]],countersink:[[.88,-.49,-.3,-.28,.28]],island:[[.92,-.85,.85,-.42,.42]],stove:[[.89,-.36,.36,-.05,.3]],stovewood:[[.84,.05,.5,-.32,.32]],fridge:[[1.78,-.33,.33,-.31,.31]],fridgeretro:[[1.495,-.31,.31,-.27,.27]],vending:[[1.85,-.46,.46,-.34,.32]],table2:[[.75,-.42,.42,-.42,.42]],table4:[[.755,-.75,.75,-.42,.42]],tableround:[[.75,.59]],tableroyal:[[.78,-1.18,1.18,-.49,.49]],trolley:[[.79,-.34,.34,-.2,.2]],washer:[[.87,-.32,.32,-.29,.29]],basin:[[.79,.21,.41,-.24,.24]],bathshelf:[[1.34,-.28,.28,-.14,.14]],desk:[[.755,-.64,.64,-.3,.3]],deskgame:[[.75,-.52,.78,-.12,.34]],piano:[[1.24,-.74,.74,-.31,.08]],pooltable:[[.835,-1,1,-.48,.48]],picnic:[[.75,-.85,.85,-.37,.37]],umbrella:[[.71,.44]],stonechess:[[.74,-.37,.37,-.36,.36]],bbq:[[.73,.32,.54,-.19,.19]],fencestone:[[.67,-.31,.31,-.12,.12]],tuche:[[1.14,-.84,.84,-.24,.02]],trada:[[.45,.3]],fishtank:[[1.38,-.74,.74,-.27,.27]],gtable:[[.49,.5]],rdrum:[[.745,.42]],sdesk:[[.76,-.93,.93,-.21,-.04]],zxdesk:[[.84,.86]],zvanity:[[.76,-.6,.6,-.21,.18]],yteatime:[[.72,.4]],wbar:[[1.01,-.5,.6,-.02,.2]],zonyx:[[1.02,-.5,.5,.08,.36]],zbanquet:[[.755,-.2,.2,-.44,.44]],wpool:[[.5,-1.9,2.5,-1.4,1.4]],wslide:[[.52,-.1,2.7,-1.5,1.6]],wlagoon:[[.5,1.4,.1,.45]],winfin:[[.78,-2.9,1.65,-1,1.55]],wsky:[[.66,-2.45,2.45,-.8,1.6]],wmoon:[[.66,-1.4,1.4,-.9,1.5]],wroyal:[[.74,-2.3,2.3,-.95,1.6]],wneon:[[.68,-2.5,2.5,-.8,1.6]],shelf:[[.05,-.44,.44,.02,.25]],wallcab:[[.7,-.5,.5,.02,.35]],sofa2:l(.44,.62,-.1,.34),sofa3:l(.44,.92,-.1,.34),sofal:[[.42,-1,1.08,-.5,0],[.42,.34,1.08,0,.78]],armchair:l(.43,.27,-.12,.38),royalsofa:l(.48,.74,-.2,.38),cloudsofa:l(.44,.62,-.05,.42),beanbag:[[.49,.17,0,.17]],rocker:l(.48,.24,-.18,.22),stool:[[.42,.2]],ottoman:l(.39,.3,-.21,.21),bench:l(.47,.6,-.21,.21),chair:l(.46,.21,-.17,.2),chairpad:l(.49,.22,-.17,.23),chairroyal:l(.5,.23,-.13,.22),barstool:[[.72,.17]],chairdesk:l(.49,.24,-.15,.21),benchout:l(.43,.74,-.17,.2),chong:l(.41,.84,-.48,.48),sap:[[.62,-.33,.33,-.24,-.05],[.44,-.98,.98,.24,.68]],gachbong:l(.445,.26,-.14,.23),kstool:[[.41,.2]],kdonut:l(.54,.22,-.13,.22),bshell:l(.485,.36,-.1,.27),tmush:[[.515,.2]],ichair:l(.5,.23,-.18,.21),ithrone:l(.55,.39,-.17,.35),rthrone:l(.59,.59,-.23,.35),spod:l(.555,.25,-.05,.33),jseat:l(.51,.32,-.2,.23),zxthrone:l(.69,.56,-.38,.5),ylog:l(.375,.36,-.07,.1),ywist:l(.49,.63,-.21,.02),ylotus:[[.42,.24]],yfirepit:[[.42,-.25,.25,.98,1.24]],ydome:[[.5,-.5,.5,-.5,-.05]],yloft:[[.48,-.85,.85,-.7,-.3],[.435,-.26,.26,.4,.84]],ycine:[[.48,-.9,-.46,.3,.7],[.48,.46,.9,.3,.7]],wtowel:[[.37,-.58,-.14,.05,1]],wcabana:[[.47,-.85,-.3,-.15,.75],[.47,.3,.85,-.15,.75]],bed1:l(.5,.48,-.32,.86),bed2:l(.53,.78,-.26,.92),bedcloud:l(.55,.75,-.28,.9),bedroyal:l(.59,.8,-.3,.94),bedlow:l(.38,.7,-.5,.86),bunk:[[.47,-.45,.45,-.5,.88],[1.44,-.45,.45,-.5,.88]],crib:l(.51,.32,-.15,.46),lounge:l(.37,.29,-.27,.78),kbed:l(.55,.74,-.2,.88),bbed:l(.55,.69,-.03,.9),gbed:l(.65,.54,-.2,.78),sbed:l(.56,.54,-.43,.94),hbed:l(.59,.8,-.22,1),zswanbed:l(.655,.7,-.2,.8),zpetal:l(.47,.9,-.12,.36),yboat:l(.52,.42,-.2,.08)},V={};for(const[n,e]of Object.entries(Cn))V[n]=e.map(t=>t.length===5?{y:t[0],x:(t[1]+t[2])/2,z:(t[3]+t[4])/2,w:(t[2]-t[1])/2,d:(t[4]-t[3])/2}:{y:t[0],x:t[2]||0,z:t[3]||0,w:t[1],d:t[1],round:!0});const on=n=>V[n]||[],rn=n=>V[n]?.[0].y||0;function j(n,e,t){const o=n.r*Math.PI/180,i=Math.cos(o),r=Math.sin(o),h=e-n.x,s=t-n.z,g=n.s/100;return{u:(h*i-s*r)/g,v:(h*r+s*i)/g}}function ln(n,e,t){const o=n.r*Math.PI/180,i=Math.cos(o),r=Math.sin(o),h=n.s/100;return{x:n.x+(e*i+t*r)*h,z:n.z+(t*i-e*r)*h}}function hn(n,e,t){return n.round?Math.hypot(e-n.x,t-n.z)-n.w:Math.max(Math.abs(e-n.x)-n.w,Math.abs(t-n.z)-n.d)}const sn=(n,e)=>{const{u:t,v:o}=j(n,e.x,e.z);return on(n.id).find(i=>Math.abs(n.y+i.y*n.s/100-e.y)<.06&&hn(i,t,o)<.1)};function cn(n,e,t){const o=(e.r-n.r)*Math.PI/180,i=Math.abs(Math.cos(o)),r=Math.abs(Math.sin(o)),h=e.s/n.s/2;return{w:(t.w*i+t.d*r)*h,d:(t.w*r+t.d*i)*h}}function Mn(n,e,t,o){const i=cn(n,t,o);return i.w<e.w*1.5+.06&&i.d<e.d*1.5+.06}function zn(n,e,t,o){const i=cn(n,t,o),{u:r,v:h}=j(n,t.x,t.z);let s=r-e.x,g=h-e.z;if(e.round){const p=Math.hypot(s,g),d=Math.max(0,e.w-Math.min(i.w,i.d));p>d&&(s*=d/p,g*=d/p)}else{const p=Math.max(0,e.w-i.w),d=Math.max(0,e.d-i.d);s=Math.min(p,Math.max(-p,s)),g=Math.min(d,Math.max(-d,g))}return Object.assign(t,ln(n,e.x+s,e.z+g),{y:n.y+e.y*n.s/100})}function Gn(n,e,t,o,i){let r=0;if(!V[n.id])return r;for(const h of e)if(h!==n&&h.f===n.f&&!h.hung){const s=sn(n,h);if(!s)continue;const{u:g,v:p}=j(n,h.x,h.z);t.forEach(([d,b,B=0],N)=>{Math.abs(s.y-o-B)<.17&&Math.abs(g-d)<(i?.3:.24)&&(i||p>b-.24)&&(r|=1<<N)})}return r}const Bn={tv:[1,.1],frame:[1.45,.05],liena:[1.4,.5],guitar:[.95,.16],mirrorfloor:[.45,.1],shelfcube:[.85,.37],booklow:[1.15,.35],planter:[.28,.4]},Nn=new Set(["curtain","zbeads","flags","fairy","longdenday","wreath","stockings","phao"]),Sn=n=>Nn.has(n),Hn=["Th\u01B0\u1EDDng","\u0110\u1EB9p","Cao c\u1EA5p","Qu\xFD hi\u1EBFm","Si\xEAu ph\u1EA9m"],Kn=[`stool coffee side coatrack shoebox fan booklow tvstand beanbag bed1 night counter wallcab table2 chair toilet mirrorbath towel laundry duck blocks desk
 lampfloor lamptable candles pendant clock shelf flags curtain paint1 paint2 mat rugr rugs succulent flowerpot snake books mug fruit bread pot toaster frame pumpkin basket
 bush hedge fence bed_veg stones mailbox roadsign sprinkler road parking nonla phich quatcoc trada lu banhchung phao gifts stockings petbed petbowl yarn stairs
 skateboard kickscooter trike bicycle ypin wball wring alarm slippers`,`sofa2 armchair ottoman rocker coffeer bookcase shelfcube console retrotv bed2 wardrobe dresser mirrorfloor bench toybox crib countersink stove fridge hood table4 chairpad barstool trolley
 basin bathshelf washer chairdesk guitar easel globe rocket paperlamp sconce fairy paint3 paint4 mirrorwall shelfplant map aircon rugstripe rugrun rugheart
 monstera cactus palmpot tulips hanging planter teaset bear bunny vase microwave radio tree pine fencestone flowerbed benchout picnic gardenlamp rock gnome sandbox goalpost seesaw trafficlight hoop
 chong dongho mamcom chuoi gachbong wreath caudoi nguqua halloween pethouse cattree stairbamboo ebike tandem scooter xemay buffalo xichlo traytea cushions chopping ricecook bathkit deskkit backpack`,`sofa3 sofal glasstable tv screen bedlow bunk wardrobe3 vanity tent fridgeretro island tableround bathtub shower computer laptop treadmill telescope lamparc lampmoon lampmush lava
 tapestry rugcloud rugflower rugbear ficus roses sunflower cake coffeemaker snowglobe palm topiary flowerround umbrella lounge hammock bbq campfire postlamp slide swing roundabout monkeybars basketboat stonechess
 longden caumay sencup longdenday snowman mai dao birdcage stairbloom pony foodcart tuktuk golfcart car tractor sportbike pickup ceilfan`,`cloudsofa royalsofa cabinet fireplace clockbig bedcloud vanityroyal stovewood vending chairroyal clawtub deskgame drums recorder arcade piano pooltable neon mirrorsun swords portrait rugroyal bonsai trophy aquarium
 sakura gate pond well bridge greenhouse eggswing campset trampoline gaspump pool garage tuche sap liena xmastree reindeer stairroyal
 jeep icecream police digger camper firetruck hotrod convertible bus`,`bedroyal tableroyal grand chandelier fountain gazebo jacuzzi treehouse windmill sleigh fishtank stairnight
 racecar airballoon carriage helicopter biplane coralgt tide auroragt panthergt neptunegt royallimo diamondgt dragongt novagt moonufo starshuttle mantaship starsail galaxyacht yglow`],I=new Map(Kn.flatMap((n,e)=>n.trim().split(/\s+/).map(t=>[t,e])));[...I.keys()];function Xn({id:n,gems:e,price:t},o){return I.has(n)?I.get(n):o?o.grade||o.prize?4:3:e?e<200?3:4:t<300?1:t<1500?2:t<5500?3:4}const y=v("nest.tele",{area:"nest",title:"Hi\u1EC7u \u1EE9ng Tele"},{lotus:[1200,"Sen Ng\u1ECDc",{unit:"v\xE0ng",min:1}],solar:[3200,"Nh\u1EADt Th\u1EF1c",{unit:"v\xE0ng",min:1}],prism:[25,"C\xE1nh Pha L\xEA",{unit:"kim c\u01B0\u01A1ng",min:1}],nova:[60,"Thi\xEAn H\xE0",{unit:"kim c\u01B0\u01A1ng",min:1}],ray:[650,"Tr\u1EE5 \xC1nh S\xE1ng",{unit:"v\xE0ng",min:1}],sakura:[1900,"M\u01B0a Hoa \u0110\xE0o",{unit:"v\xE0ng",min:1}],frost:[2700,"B\u0103ng Tinh",{unit:"v\xE0ng",min:1}],rune:[35,"Th\xE1nh Tr\u1EADn",{unit:"kim c\u01B0\u01A1ng",min:1}],aurora:[48,"C\u1EF1c Quang",{unit:"kim c\u01B0\u01A1ng",min:1}],phoenix:[900,"Ph\u01B0\u1EE3ng Ho\xE0ng L\u1EEDa",{unit:"kim c\u01B0\u01A1ng",min:1}],dragons:[1400,"Song Long Ch\u1EA7u Nguy\u1EC7t",{unit:"kim c\u01B0\u01A1ng",min:1}],astral:[2200,"C\u1ED5ng Th\u1EA7n V\u0169 Tr\u1EE5",{unit:"kim c\u01B0\u01A1ng",min:1}],foxfire:[3200,"C\u1EEDu V\u0129 Thi\xEAn H\u1ED3",{unit:"kim c\u01B0\u01A1ng",min:1}],swords:[4500,"V\u1EA1n Ki\u1EBFm Quy T\xF4ng",{unit:"kim c\u01B0\u01A1ng",min:1}],chronos:[6800,"\u0110\u1ED3ng H\u1ED3 Th\u1EDDi Kh\xF4ng",{unit:"kim c\u01B0\u01A1ng",min:1}]}),Ln={wood:{name:"G\u1ED7 \u0111\xE8n l\u1ED3ng",half:1.15},jade:{name:"Ng\u1ECDc b\xEDch",half:1.34},cloud:{name:"\u0110\u01B0\u1EDDng m\xE2y",half:1.5},rainbow:{name:"C\u1EA7u v\u1ED3ng ngang",half:1.65},royal:{name:"Ho\xE0ng gia",half:1.78},city:{name:"\u0110\u1EA1i l\u1ED9 \xE1nh sao",half:1.95}},Pn={mist:{name:"M\xE2y tr\u1EAFng",rank:0,price:0},lotus:{name:"Sen Ng\u1ECDc",rank:0,get price(){return y.lotus}},solar:{name:"Nh\u1EADt Th\u1EF1c",rank:1,get price(){return y.solar}},prism:{name:"C\xE1nh Pha L\xEA",rank:2,get gems(){return y.prism}},nova:{name:"Thi\xEAn H\xE0",rank:2,get gems(){return y.nova}},ray:{name:"Tr\u1EE5 \xC1nh S\xE1ng",rank:0,get price(){return y.ray}},sakura:{name:"M\u01B0a Hoa \u0110\xE0o",rank:1,get price(){return y.sakura}},frost:{name:"B\u0103ng Tinh",rank:1,get price(){return y.frost}},rune:{name:"Th\xE1nh Tr\u1EADn",rank:2,get gems(){return y.rune}},aurora:{name:"C\u1EF1c Quang",rank:2,get gems(){return y.aurora}},phoenix:{name:"Ph\u01B0\u1EE3ng Ho\xE0ng L\u1EEDa",rank:3,grand:!0,get gems(){return y.phoenix}},dragons:{name:"Song Long Ch\u1EA7u Nguy\u1EC7t",rank:3,grand:!0,get gems(){return y.dragons}},astral:{name:"C\u1ED5ng Th\u1EA7n V\u0169 Tr\u1EE5",rank:3,grand:!0,get gems(){return y.astral}},foxfire:{name:"C\u1EEDu V\u0129 Thi\xEAn H\u1ED3",rank:4,grand:!0,myth:!0,get gems(){return y.foxfire}},swords:{name:"V\u1EA1n Ki\u1EBFm Quy T\xF4ng",rank:4,grand:!0,myth:!0,get gems(){return y.swords}},chronos:{name:"\u0110\u1ED3ng H\u1ED3 Th\u1EDDi Kh\xF4ng",rank:4,grand:!0,myth:!0,get gems(){return y.chronos}}},Vn=[...X.map(n=>[n.id,n.name,n.icon]),["khach","Ph\xF2ng kh\xE1ch"],["thang","C\u1EA7u thang","up"],["ngu","Ph\xF2ng ng\u1EE7"],["bep","B\u1EBFp & \u0103n"],["tam","Ph\xF2ng t\u1EAFm"],["lam","H\u1ECDc & ch\u01A1i"],["den","\u0110\xE8n"],["tuong","Treo t\u01B0\u1EDDng"],["tham","Th\u1EA3m"],["cay","C\xE2y & hoa"],["nho","\u0110\u1ED3 nh\u1ECF"],["vuon","S\xE2n v\u01B0\u1EDDn"],["xe","Xe c\u1ED9"],["viet","Qu\xEA Vi\u1EC7t"],["le","L\u1EC5 h\u1ED9i"],["thu","Th\xFA c\u01B0ng"]],jn={moc:"M\u1ED9c m\u1EA1c",keo:"K\u1EB9o ng\u1ECDt",hien:"Hi\u1EC7n \u0111\u1EA1i",sang:"Ho\xE0ng gia",viet:"Qu\xEA Vi\u1EC7t",le:"L\u1EC5 h\u1ED9i",xanh:"Thi\xEAn nhi\xEAn",hoi:"H\u1ED9i ch\u1EE3",bien:"\u0110\u1EA1i d\u01B0\u01A1ng",tien:"C\u1ED5 t\xEDch",trang:"Cung tr\u0103ng",phep:"Ph\xE9p thu\u1EADt",bang:"B\u0103ng tuy\u1EBFt",rong:"Cung \u0111\xECnh",sao:"V\u0169 tr\u1EE5",thien:"Thi\xEAn cung",lanh:"L\u1EA5p l\xE1nh",mong:"V\u01B0\u1EDDn m\u1ED9ng m\u01A1",dieu:"Nh\u1EA1c vi\u1EC7n",he:"M\xF9a h\xE8",lien:"L\u01B0u ly",tinhvan:"Tinh t\xFA"},On=["moc","keo","hien","sang","viet","le","xanh"],gn={seat:"gh\u1EBF",sofa:"sofa",bed:"gi\u01B0\u1EDDng",table:"b\xE0n",store:"t\u1EE7 ho\u1EB7c k\u1EC7",light:"\u0111\xE8n",plant:"c\xE2y xanh",art:"tranh ho\u1EB7c \u0111\u1ED3 treo",rug:"th\u1EA3m",cook:"b\u1EBFp n\u1EA5u",sink:"b\u1ED3n r\u1EEDa",fridge:"t\u1EE7 l\u1EA1nh",bath:"b\u1ED3n t\u1EAFm ho\u1EB7c v\xF2i sen",toilet:"b\u1ED3n c\u1EA7u",play:"\u0111\u1ED3 ch\u01A1i",music:"nh\u1EA1c c\u1EE5",screen:"m\xE0n h\xECnh",book:"s\xE1ch",pet:"\u0111\u1ED3 cho th\xFA c\u01B0ng",water:"h\u1ED3 n\u01B0\u1EDBc",fire:"l\u1EEDa \u1EA5m",fest:"\u0111\u1ED3 l\u1EC5 h\u1ED9i",mirror:"g\u01B0\u01A1ng",food:"m\xF3n \u0103n",flower:"hoa",ride:"xe",stair:"c\u1EA7u thang"},Dn=`
sofa2|Sofa \u0111\xF4i|khach|1.7|.85|.85|260|12|1|f|moc|seat,sofa|q.42
sofa3|Sofa d\xE0i ba ch\u1ED7|khach|2.3|.9|.85|420|17|2|f|hien|seat,sofa|q.42
sofal|Sofa g\xF3c ch\u1EEF L|khach|2.5|1.7|.8|780|26|4|f|hien|seat,sofa|q.42
armchair|Gh\u1EBF b\xE0nh|khach|.95|.9|.95|170|8|1|f|moc|seat|q.42
royalsofa|Tr\u01B0\u1EDDng k\u1EF7 nhung|khach|1.9|.85|1.1|1300|34|7|f|sang|seat,sofa|q.45
cloudsofa|Sofa m\xE2y|khach|2|1|.95|900|28|5|f|keo|seat,sofa|q.44
beanbag|Gh\u1EBF l\u01B0\u1EDDi|khach|.9|.9|.7|110|6|1|f|keo|seat|q.42
rocker|Gh\u1EBF b\u1EADp b\xEAnh|khach|.7|1|1.05|190|9|2|f|moc|seat|q.45
stool|Gh\u1EBF \u0111\xF4n tr\xF2n|khach|.45|.45|.42|45|3|1|f|moc|seat|q.42
ottoman|\u0110\xF4n n\u1EC7m|khach|.7|.5|.4|80|4|1|f|sang|seat|q.4
coffee|B\xE0n tr\xE0 g\u1ED7|khach|1.1|.65|.42|120|6|1|f|moc|table|
coffeer|B\xE0n tr\xE0 tr\xF2n|khach|.9|.9|.42|140|6|1|f|hien|table|
glasstable|B\xE0n tr\xE0 k\xEDnh|khach|1.1|.7|.42|320|12|4|f|hien|table|
side|B\xE0n nh\u1ECF c\u1EA1nh sofa|khach|.5|.5|.52|70|4|1|f|moc|table|
tvstand|K\u1EC7 tivi|khach|1.7|.45|.48|180|8|1|f|moc|store|
tv|Tivi m\xE0n h\xECnh r\u1ED9ng|khach|1.3|.25|.85|480|16|2|t|hien|screen|a
retrotv|Tivi c\u1ED5|khach|.6|.45|.6|210|9|2|t|moc|screen|a
bookcase|T\u1EE7 s\xE1ch cao|khach|1.1|.35|2|240|10|1|f|moc|store,book|
booklow|K\u1EC7 s\xE1ch th\u1EA5p|khach|1.2|.35|.85|150|7|1|f|moc|store,book|
shelfcube|K\u1EC7 \xF4 vu\xF4ng|khach|1.2|.38|1.2|190|8|2|f|hien|store|
cabinet|T\u1EE7 tr\u01B0ng b\xE0y k\xEDnh|khach|1|.42|1.9|620|20|5|f|sang|store|
console|B\xE0n console|khach|1.2|.35|.8|160|7|2|f|sang|table|
fireplace|L\xF2 s\u01B0\u1EDFi|khach|1.5|.55|1.25|850|28|4|f|sang|fire,light|l.4
clockbig|\u0110\u1ED3ng h\u1ED3 qu\u1EA3 l\u1EAFc|khach|.5|.35|1.95|560|18|5|f|sang|store|
coatrack|C\xE2y treo \xE1o|khach|.5|.5|1.7|90|4|1|f|moc|store|
shoebox|T\u1EE7 gi\xE0y|khach|1|.35|.9|130|6|1|f|hien|store|
screen|B\xECnh phong|khach|1.6|.3|1.7|280|11|3|f|viet|art|
fan|Qu\u1EA1t c\xE2y|khach|.45|.45|1.3|95|5|1|f|hien|store|a
bed1|Gi\u01B0\u1EDDng \u0111\u01A1n|ngu|1.05|2.05|.95|220|12|1|f|moc|bed|b.48
bed2|Gi\u01B0\u1EDDng \u0111\xF4i|ngu|1.75|2.1|1.05|380|18|1|f|moc|bed|b.5
bedcloud|Gi\u01B0\u1EDDng m\xE2y|ngu|1.8|2.15|1.2|980|32|5|f|keo|bed|b.5
bedroyal|Gi\u01B0\u1EDDng m\xE0n c\xF4ng ch\xFAa|ngu|1.9|2.2|2.3|1900|48|8|f|sang|bed|b.55
bedlow|Gi\u01B0\u1EDDng b\u1EC7t ki\u1EC3u Nh\u1EADt|ngu|1.7|2.1|.5|460|19|3|f|hien|bed|b.36
bunk|Gi\u01B0\u1EDDng t\u1EA7ng|ngu|1.1|2.1|1.85|540|22|3|f|keo|bed|b.45
crib|N\xF4i em b\xE9|ngu|.75|1.2|.95|260|11|2|f|keo|bed|
night|T\u1EE7 \u0111\u1EA7u gi\u01B0\u1EDDng|ngu|.5|.42|.52|85|5|1|f|moc|store|
wardrobe|T\u1EE7 qu\u1EA7n \xE1o|ngu|1.3|.6|2.05|320|13|1|f|moc|store|
wardrobe3|T\u1EE7 \xE1o c\u1EEDa l\xF9a|ngu|1.9|.62|2.2|720|22|5|f|hien|store|
dresser|T\u1EE7 ng\u0103n k\xE9o|ngu|1.1|.48|.88|180|8|1|f|moc|store|
vanity|B\xE0n trang \u0111i\u1EC3m|ngu|1.1|.5|1.5|360|15|2|f|keo|table,mirror|
vanityroyal|B\xE0n ph\u1EA5n ho\xE0ng gia|ngu|1.2|.5|1.65|1150|32|7|f|sang|table,mirror|
mirrorfloor|G\u01B0\u01A1ng \u0111\u1EE9ng|ngu|.65|.4|1.7|190|9|2|f|hien|mirror|
bench|Gh\u1EBF cu\u1ED1i gi\u01B0\u1EDDng|ngu|1.3|.45|.48|130|6|2|f|sang|seat|q.48
tent|L\u1EC1u ch\u01A1i|ngu|1.3|1.3|1.6|330|14|3|f|keo|play|
toybox|R\u01B0\u01A1ng \u0111\u1ED3 ch\u01A1i|ngu|.9|.5|.55|140|7|2|f|keo|play,store|
counter|T\u1EE7 b\u1EBFp d\u01B0\u1EDBi|bep|1|.6|.88|130|6|1|f|hien|store|
countersink|T\u1EE7 b\u1EBFp c\xF3 b\u1ED3n r\u1EEDa|bep|1|.6|.88|220|9|1|f|hien|sink|
stove|B\u1EBFp v\xE0 l\xF2 n\u01B0\u1EDBng|bep|.75|.6|.9|320|13|1|f|hien|cook|
stovewood|B\u1EBFp c\u1EE7i gang|bep|1|.7|1.6|690|22|5|f|moc|cook,fire|l.4
fridge|T\u1EE7 l\u1EA1nh|bep|.75|.68|1.8|360|14|1|f|hien|fridge|
fridgeretro|T\u1EE7 l\u1EA1nh bo tr\xF2n|bep|.7|.65|1.5|520|18|3|f|keo|fridge|
island|\u0110\u1EA3o b\u1EBFp|bep|1.7|.85|.92|480|17|3|f|hien|table,store|
wallcab|T\u1EE7 b\u1EBFp tr\xEAn|bep|1|.36|.7|120|5|1|w|hien|store|u1.55
hood|M\xE1y h\xFAt m\xF9i|bep|.8|.45|.8|230|8|2|w|hien|store|u1.55
table2|B\xE0n \u0103n nh\u1ECF|bep|.85|.85|.75|140|7|1|f|moc|table|
table4|B\xE0n \u0103n b\u1ED1n ng\u01B0\u1EDDi|bep|1.5|.85|.75|230|10|1|f|moc|table|
tableround|B\xE0n \u0103n tr\xF2n|bep|1.2|1.2|.75|290|12|2|f|moc|table|
tableroyal|B\xE0n ti\u1EC7c d\xE0i|bep|2.4|1|.78|1200|33|7|f|sang|table|
chair|Gh\u1EBF \u0103n|bep|.45|.48|.9|55|3|1|f|moc|seat|q.45
chairpad|Gh\u1EBF \u0103n b\u1ECDc n\u1EC7m|bep|.5|.52|.92|95|5|2|f|hien|seat|q.47
chairroyal|Gh\u1EBF ti\u1EC7c l\u01B0ng cao|bep|.52|.55|1.2|300|11|6|f|sang|seat|q.48
barstool|Gh\u1EBF qu\u1EA7y bar|bep|.42|.42|.95|75|4|2|f|hien|seat|q.7
trolley|Xe \u0111\u1EA9y \u0111\u1ED3 \u0103n|bep|.75|.45|.85|190|8|3|f|sang|store|
vending|M\xE1y b\xE1n n\u01B0\u1EDBc|bep|.95|.75|1.85|980|26|6|f|hien|food|l1.2
bathtub|B\u1ED3n t\u1EAFm n\u1EB1m|tam|1.7|.8|.6|420|16|1|f|hien|bath|
clawtub|B\u1ED3n t\u1EAFm ch\xE2n s\u01B0 t\u1EED|tam|1.7|.85|.8|1100|31|6|f|sang|bath|
shower|Bu\u1ED3ng t\u1EAFm k\xEDnh|tam|1|1|2.1|520|17|2|f|hien|bath|
toilet|B\u1ED3n c\u1EA7u|tam|.45|.7|.8|160|6|1|f|hien|toilet|
basin|T\u1EE7 lavabo|tam|.85|.5|.85|210|9|1|f|hien|sink|
mirrorbath|G\u01B0\u01A1ng ph\xF2ng t\u1EAFm|tam|.75|.1|.8|110|5|1|w|hien|mirror|u1.15
towel|Gi\xE1 treo kh\u0103n|tam|.6|.12|.6|60|3|1|w|hien|store|u.95
washer|M\xE1y gi\u1EB7t|tam|.65|.62|.88|340|12|2|f|hien|store|a
laundry|Gi\u1ECF \u0111\u1ED3 gi\u1EB7t|tam|.48|.42|.6|55|3|1|f|moc|store|
bathshelf|K\u1EC7 ph\xF2ng t\u1EAFm|tam|.6|.32|1.4|120|5|2|f|moc|store|
duck|V\u1ECBt cao su|tam|.18|.2|.18|35|2|1|t|keo|play|
desk|B\xE0n h\u1ECDc|lam|1.3|.62|.76|170|8|1|f|moc|table|
deskgame|B\xE0n m\xE1y t\xEDnh|lam|1.6|.7|1.35|890|28|5|f|hien|table,screen|a
chairdesk|Gh\u1EBF xoay|lam|.6|.6|1.05|150|7|2|f|hien|seat|q.48
computer|M\xE1y t\xEDnh \u0111\u1EC3 b\xE0n|lam|.7|.45|.5|420|14|3|t|hien|screen|a
laptop|M\xE1y t\xEDnh x\xE1ch tay|lam|.38|.3|.26|300|10|2|t|hien|screen|
piano|\u0110\xE0n piano \u0111\u1EE9ng|lam|1.5|.65|1.25|1400|38|6|f|sang|music|a
grand|\u0110\xE0n piano c\xE1nh|lam|1.6|1.8|1.5|3200|70|9|f|sang|music|a
guitar|\u0110\xE0n ghi-ta|lam|.45|.4|1.05|240|10|2|f|moc|music|a
drums|B\u1ED9 tr\u1ED1ng|lam|1.6|1.2|1.15|980|28|6|f|hien|music|a
recorder|M\xE1y h\xE1t \u0111\u0129a|lam|.5|.45|.72|460|16|4|t|sang|music|a
easel|Gi\xE1 v\u1EBD|lam|.7|.7|1.6|160|8|2|f|moc|art|
telescope|K\xEDnh thi\xEAn v\u0103n|lam|.8|.8|1.4|620|20|4|f|hien|play|
arcade|M\xE1y ch\u01A1i game th\xF9ng|lam|.7|.8|1.75|1250|33|6|f|hien|play,screen|a l1.3
pooltable|B\xE0n bida|lam|2.3|1.3|.85|1600|40|7|f|sang|play|
treadmill|M\xE1y ch\u1EA1y b\u1ED9|lam|.75|1.6|1.3|700|20|5|f|hien|play|
globe|Qu\u1EA3 \u0111\u1ECBa c\u1EA7u|lam|.4|.4|.5|130|6|2|t|moc|book|
rocket|T\xEAn l\u1EEDa \u0111\u1ED3 ch\u01A1i|lam|.4|.4|.9|180|8|3|f|keo|play|
blocks|Kh\u1ED1i g\u1ED7 x\u1EBFp h\xECnh|lam|.45|.4|.35|50|3|1|t|keo|play|
lampfloor|\u0110\xE8n c\xE2y|den|.45|.45|1.55|110|6|1|f|moc|light|l1.35
lamparc|\u0110\xE8n v\xF2m|den|1.1|.4|1.85|340|12|3|f|hien|light|l1.55
lamptable|\u0110\xE8n b\xE0n|den|.32|.32|.48|70|4|1|t|moc|light|l.35
lampmoon|\u0110\xE8n m\u1EB7t tr\u0103ng|den|.3|.3|.36|220|9|3|t|keo|light|l.2
lampmush|\u0110\xE8n n\u1EA5m|den|.34|.34|.4|180|8|3|t|keo|light|l.28
pendant|\u0110\xE8n th\u1EA3|den|.45|.45|.8|120|6|1|c|hien|light|l.12
chandelier|\u0110\xE8n ch\xF9m pha l\xEA|den|1.1|1.1|1|1500|40|7|c|sang|light|l.35
paperlamp|\u0110\xE8n gi\u1EA5y tr\xF2n|den|.6|.6|.75|140|7|2|c|hien|light|l.3
sconce|\u0110\xE8n t\u01B0\u1EDDng|den|.2|.24|.36|95|5|1|w|sang|light|u1.55 l.2
candles|N\u1EBFn th\u01A1m|den|.3|.25|.24|60|4|1|t|sang|light,fire|l.18
neon|\u0110\xE8n neon tr\xE1i tim|den|.8|.08|.7|480|15|4|w|keo|light,art|u1.4 l.35
fairy|D\xE2y \u0111\xE8n \u0111om \u0111\xF3m|den|2|.1|.5|160|8|2|w|keo|light|u1.8 l.2
lava|\u0110\xE8n dung nham|den|.18|.18|.45|190|8|3|t|hien|light|l.22
paint1|Tranh n\xFAi b\xECnh minh|tuong|.9|.05|.65|90|5|1|w|moc|art|u1.3
paint2|Tranh bi\u1EC3n thuy\u1EC1n bu\u1ED3m|tuong|.9|.05|.65|90|5|1|w|xanh|art|u1.3
paint3|Tranh tr\u1EEBu t\u01B0\u1EE3ng|tuong|.7|.05|.9|140|7|2|w|hien|art|u1.15
paint4|B\u1ED9 ba khung \u1EA3nh|tuong|1.2|.05|.6|120|6|1|w|keo|art|u1.3
portrait|Tranh khung v\xE0ng|tuong|.9|.08|1.1|700|22|6|w|sang|art|u1.1
clock|\u0110\u1ED3ng h\u1ED3 treo t\u01B0\u1EDDng|tuong|.42|.08|.42|65|4|1|w|hien|art|u1.6
mirrorwall|G\u01B0\u01A1ng tr\xF2n|tuong|.7|.06|.7|120|6|1|w|hien|mirror|u1.25
mirrorsun|G\u01B0\u01A1ng m\u1EB7t tr\u1EDDi|tuong|.95|.07|.95|520|17|5|w|sang|mirror|u1.2
shelf|K\u1EC7 treo t\u01B0\u1EDDng|tuong|.9|.26|.3|70|4|1|w|moc|store|u1.35
shelfplant|K\u1EC7 c\xE2y treo|tuong|.9|.26|.55|130|7|2|w|xanh|plant,store|u1.3
curtain|R\xE8m c\u1EEDa|tuong|1.5|.16|2.15|130|6|1|w|moc|art|u.3
flags|D\xE2y c\u1EDD|tuong|2|.06|.4|60|4|1|w|keo|art|u1.9
tapestry|Th\u1EA3m treo t\u01B0\u1EDDng|tuong|.9|.05|1.3|210|9|3|w|xanh|art|u.95
aircon|M\xE1y l\u1EA1nh|tuong|.95|.24|.3|260|7|2|w|hien|store|u2.15
map|B\u1EA3n \u0111\u1ED3 kho b\xE1u|tuong|1.1|.05|.75|170|8|2|w|moc|art,book|u1.2
swords|Khi\xEAn hi\u1EC7p s\u0129|tuong|.8|.12|.85|600|18|6|w|sang|art|u1.2
rugr|Th\u1EA3m tr\xF2n|tham|2|2|.02|90|5|1|r|moc|rug|
rugs|Th\u1EA3m ch\u1EEF nh\u1EADt|tham|2.4|1.6|.02|100|5|1|r|hien|rug|
rugstripe|Th\u1EA3m s\u1ECDc|tham|2.2|1.4|.02|110|6|1|r|keo|rug|
rugheart|Th\u1EA3m tr\xE1i tim|tham|1.6|1.5|.02|150|7|2|r|keo|rug|
rugcloud|Th\u1EA3m m\xE2y|tham|2.1|1.4|.02|170|8|2|r|keo|rug|
rugflower|Th\u1EA3m b\xF4ng hoa|tham|1.8|1.8|.02|170|8|2|r|xanh|rug|
rugroyal|Th\u1EA3m Ba T\u01B0|tham|2.8|1.9|.02|760|22|6|r|sang|rug|
rugbear|Th\u1EA3m g\u1EA5u|tham|1.6|1.8|.05|420|14|4|r|keo|rug|
rugrun|Th\u1EA3m h\xE0nh lang|tham|3|.8|.02|130|6|2|r|sang|rug|
mat|Th\u1EA3m ch\xF9i ch\xE2n|tham|.8|.5|.02|30|2|1|r|moc|rug|
monstera|C\xE2y tr\u1EA7u b\xE0|cay|.8|.8|1.25|110|7|1|f|xanh|plant|
snake|C\xE2y l\u01B0\u1EE1i h\u1ED5|cay|.4|.4|.95|75|5|1|f|xanh|plant|
ficus|C\xE2y b\xE0ng Singapore|cay|.8|.8|1.8|210|10|2|f|xanh|plant|
cactus|X\u01B0\u01A1ng r\u1ED3ng l\u1EDBn|cay|.5|.45|1.2|120|7|2|f|xanh|plant|
palmpot|Cau c\u1EA3nh|cay|1|1|1.7|180|9|2|f|xanh|plant|
bonsai|Bonsai|cay|.55|.4|.5|460|16|4|t|viet|plant|
succulent|Ch\u1EADu sen \u0111\xE1|cay|.2|.2|.18|35|3|1|t|xanh|plant|
flowerpot|Ch\u1EADu hoa nh\u1ECF|cay|.24|.24|.38|45|4|1|t|xanh|plant,flower|
tulips|B\xECnh tulip|cay|.28|.28|.48|80|5|1|t|keo|flower|
roses|B\xECnh hoa h\u1ED3ng|cay|.34|.34|.5|140|7|2|t|sang|flower|
sunflower|B\xECnh h\u01B0\u1EDBng d\u01B0\u01A1ng|cay|.36|.36|.62|130|7|2|t|xanh|flower|
hanging|C\xE2y treo tr\u1EA7n|cay|.55|.55|1|120|7|2|c|xanh|plant|
planter|B\u1ED3n hoa d\xE0i|cay|1.2|.4|.6|150|8|2|f|xanh|plant,flower|
books|Ch\u1ED3ng s\xE1ch|nho|.26|.2|.2|30|2|1|t|moc|book|
teaset|B\u1ED9 \u1EA5m tr\xE0|nho|.45|.32|.2|90|5|1|t|sang|food|
mug|C\u1ED1c c\xE0 ph\xEA|nho|.13|.12|.12|20|2|1|t|moc|food|
cake|B\xE1nh kem d\xE2u|nho|.34|.34|.3|110|6|2|t|keo|food|
fruit|T\xF4 tr\xE1i c\xE2y|nho|.36|.36|.22|50|3|1|t|moc|food|
bread|Gi\u1ECF b\xE1nh m\xEC|nho|.4|.28|.22|55|3|1|t|moc|food|
pot|N\u1ED3i s\xFAp|nho|.36|.28|.26|70|4|1|t|hien|food|
coffeemaker|M\xE1y pha c\xE0 ph\xEA|nho|.32|.34|.42|260|10|3|t|hien|food|
microwave|L\xF2 vi s\xF3ng|nho|.5|.36|.3|180|7|2|t|hien|cook|
toaster|M\xE1y n\u01B0\u1EDBng b\xE1nh|nho|.3|.2|.22|80|4|1|t|keo|cook|
bear|G\u1EA5u b\xF4ng|nho|.36|.34|.48|85|5|1|t|keo|play|
bunny|Th\u1ECF b\xF4ng|nho|.3|.28|.52|95|5|2|t|keo|play|
frame|Khung \u1EA3nh \u0111\u1EC3 b\xE0n|nho|.24|.1|.28|35|2|1|t|moc|art|
trophy|C\xFAp v\xE0ng|nho|.24|.2|.4|380|12|4|t|sang|art|
aquarium|B\u1EC3 c\xE1 mini|nho|.6|.32|.44|520|18|3|t|xanh|water,pet|l.3
snowglobe|Qu\u1EA3 c\u1EA7u tuy\u1EBFt|nho|.22|.22|.27|160|7|3|t|le|art|
vase|B\xECnh g\u1ED1m|nho|.24|.24|.44|75|4|1|t|sang|art|
pumpkin|B\xED ng\xF4|nho|.36|.36|.3|45|3|1|t|moc|food|
radio|Radio c\u1ED5|nho|.36|.18|.28|130|6|2|t|moc|music|a
basket|Gi\u1ECF m\xE2y|nho|.42|.36|.3|45|3|1|t|moc|store|
tree|C\xE2y t\xE1o|vuon|1.6|1.6|2.6|160|9|1|f|xanh|plant|
sakura|C\xE2y hoa anh \u0111\xE0o|vuon|1.8|1.8|2.9|520|20|4|f|xanh|plant,flower|
pine|C\xE2y th\xF4ng|vuon|1.4|1.4|2.8|190|9|2|f|xanh|plant|
palm|C\xE2y d\u1EEBa|vuon|1.8|1.8|3.2|260|12|2|f|xanh|plant|
bush|B\u1EE5i c\xE2y tr\xF2n|vuon|.9|.9|.7|45|3|1|f|xanh|plant|
topiary|C\xE2y c\u1EAFt t\u1EC9a|vuon|.7|.7|1.7|240|10|4|f|sang|plant|
hedge|H\xE0ng r\xE0o c\xE2y|vuon|1|.4|.8|40|3|1|f|xanh|plant|
fence|H\xE0ng r\xE0o g\u1ED7 tr\u1EAFng|vuon|1|.1|.75|25|2|1|f|moc|store|
fencestone|T\u01B0\u1EDDng r\xE0o \u0111\xE1|vuon|1|.26|.7|60|3|2|f|sang|store|
gate|C\u1ED5ng v\xF2m hoa|vuon|1.7|.5|2.3|680|22|4|f|xanh|flower|
flowerbed|Lu\u1ED1ng hoa|vuon|1.5|.7|.45|95|6|1|f|xanh|flower|
flowerround|B\u1ED3n hoa tr\xF2n|vuon|1.4|1.4|.6|180|9|2|f|xanh|flower|
bed_veg|Lu\u1ED1ng rau|vuon|1.6|.8|.4|80|5|1|f|moc|plant|
benchout|Gh\u1EBF c\xF4ng vi\xEAn|vuon|1.5|.6|.85|120|6|1|f|moc|seat|q.43
swing|X\xEDch \u0111u|vuon|1.9|1.1|1.9|560|20|3|f|moc|seat,play|q.46 a
picnic|B\xE0n d\xE3 ngo\u1EA1i|vuon|1.7|1.5|.75|240|10|2|f|moc|table,seat|
umbrella|B\xE0n d\xF9|vuon|1.8|1.8|2.3|420|15|3|f|hien|table|
lounge|Gh\u1EBF t\u1EAFm n\u1EAFng|vuon|.7|1.8|.75|170|8|2|f|hien|seat|b.38
hammock|V\xF5ng m\u1EAFc c\xE2y|vuon|2.5|.9|1.3|380|15|3|f|xanh|seat|b.5
bbq|B\u1EBFp n\u01B0\u1EDBng ngo\xE0i tr\u1EDDi|vuon|1|.6|1.1|330|12|3|f|hien|cook,fire|
campfire|L\u1EEDa tr\u1EA1i|vuon|1|1|.6|210|10|2|f|xanh|fire,light|l.4 a
pool|B\u1EC3 v\u1EA7y s\xE2n v\u01B0\u1EDDn|vuon|4|2.6|.2|2600|60|2|f|hien|water|
pond|Ao sen|vuon|2.4|1.9|.35|640|22|4|f|viet|water,flower|
fountain|\u0110\xE0i phun n\u01B0\u1EDBc|vuon|1.8|1.8|1.8|1800|46|7|f|sang|water|a
well|Gi\u1EBFng \u0111\xE1|vuon|1.2|1.2|2|520|18|4|f|moc|water|
bridge|C\u1EA7u g\u1ED7 nh\u1ECF|vuon|1.1|2.2|.7|430|15|4|f|viet|store|
gazebo|Ch\xF2i ngh\u1EC9 m\xE1t|vuon|3|3|3|2200|52|8|f|sang|seat|
greenhouse|Nh\xE0 k\xEDnh nh\u1ECF|vuon|1.8|1.4|2|1100|30|6|f|xanh|plant|
postlamp|\u0110\xE8n s\xE2n v\u01B0\u1EDDn|vuon|.4|.4|2.3|190|9|2|f|sang|light|l2
gardenlamp|\u0110\xE8n \u0111\xE1 n\u1EA5m|vuon|.4|.4|.6|90|5|1|f|xanh|light|l.4
stones|L\u1ED1i \u0111\xE1|vuon|1|1|.04|25|2|1|r|xanh|rug|
rock|H\xF2n non b\u1ED9|vuon|1.1|.8|.8|150|7|2|f|viet|art|
mailbox|Th\xF9ng th\u01B0|vuon|.35|.4|1.15|60|4|1|f|keo|store|
bicycle|Xe \u0111\u1EA1p|xe|.55|1.6|1|230|10|2|f|hien|play|
car|Xe h\u01A1i mini|xe|1.4|2.5|1.35|3000|64|6|f|keo|play|
slide|C\u1EA7u tr\u01B0\u1EE3t|vuon|.9|2.2|2.36|460|16|3|f|keo|play|
trampoline|B\u1EA1t nh\xFAn|vuon|2|2|.7|620|20|4|f|keo|play|
sandbox|H\u1ED1 c\xE1t|vuon|1.6|1.6|.3|180|8|2|f|keo|play|
hoop|C\u1ED9t b\xF3ng r\u1ED5|vuon|1.1|.9|2.6|350|12|3|f|hien|play|
gnome|Ch\xFA l\xF9n gi\u1EEF v\u01B0\u1EDDn|vuon|.32|.32|.6|120|6|2|f|keo|art|
chong|Ch\xF5ng tre|viet|1.7|1|.42|160|9|1|f|viet|bed,seat|q.42
lu|Lu n\u01B0\u1EDBc v\xE0 g\xE1o d\u1EEBa|viet|.8|.8|.9|95|6|1|f|viet|water|
phich|Ph\xEDch n\u01B0\u1EDBc hoa|viet|.2|.2|.42|40|3|1|t|viet|food|
quatcoc|Qu\u1EA1t con c\xF3c|viet|.32|.28|.42|70|4|1|t|viet|store|a
mamcom|M\xE2m c\u01A1m nh\xE0|viet|.75|.75|.2|120|8|1|t|viet|food|
trada|B\u1ED9 b\xE0n tr\xE0 \u0111\xE1 v\u1EC9a h\xE8|viet|1.4|1.4|.75|110|8|1|f|viet|table,seat|
xemay|Xe m\xE1y c\u1ED5|xe|.6|1.7|1.05|1200|34|5|f|viet|play|
tuche|T\u1EE7 ch\xE8 kh\u1EA3m trai|viet|1.7|.5|1.25|980|28|5|f|viet|store|
sap|S\u1EADp g\u1EE5|viet|2|1.4|.45|1100|30|6|f|viet|bed,seat|q.45
nonla|N\xF3n l\xE1 treo t\u01B0\u1EDDng|viet|.55|.2|.55|30|3|1|w|viet|art|u1.4
dongho|Tranh \u0111\xE0n g\xE0|viet|.8|.05|.6|85|6|1|w|viet|art|u1.3
longden|L\u1ED3ng \u0111\xE8n H\u1ED9i An|viet|.5|.5|.8|110|7|1|c|viet|light|l.2
longdenday|D\xE2y l\u1ED3ng \u0111\xE8n|viet|2|.3|.6|260|12|3|w|viet|light|u1.75 l.2
xichlo|X\xEDch l\xF4|xe|1|2.4|1.5|1500|40|7|f|viet|play|
chuoi|B\u1EE5i chu\u1ED1i|viet|1.5|1.5|2.4|150|8|2|f|viet|plant|
caumay|H\xE0ng cau|viet|1.1|1.1|3.6|220|10|3|f|viet|plant|
sencup|B\xECnh hoa sen|viet|.36|.36|.62|120|7|2|t|viet|flower|
gachbong|Gh\u1EBF m\xE2y|viet|.8|.8|.85|150|7|2|f|viet|seat|q.4
mai|Ch\u1EADu mai v\xE0ng|le|1.1|1.1|1.7|380|18|2|f|le|plant,flower,fest|
dao|Ch\u1EADu \u0111\xE0o h\u1ED3ng|le|1.1|1.1|1.7|380|18|2|f|le|plant,flower,fest|
banhchung|B\xE1nh ch\u01B0ng b\xE1nh t\xE9t|le|.45|.35|.22|90|6|1|t|le|food,fest|
nguqua|M\xE2m ng\u0169 qu\u1EA3|le|.5|.5|.45|140|8|2|t|le|food,fest|
caudoi|C\xE2u \u0111\u1ED1i \u0111\u1ECF|le|1.1|.05|1.4|130|8|1|w|le|art,fest|u.95
phao|D\xE2y ph\xE1o \u0111\u1ECF|le|.25|.2|1.2|110|6|2|w|le|art,fest|u1.1
liena|\u0110\u1EA7u l\xE2n|le|.6|.55|.6|420|16|4|t|le|play,fest|
xmastree|C\xE2y th\xF4ng Noel|le|1.4|1.4|2.4|580|24|2|f|le|plant,light,fest|l1.2
gifts|\u0110\u1ED1ng qu\xE0|le|.9|.7|.6|120|7|1|f|le|play,fest|
snowman|Ng\u01B0\u1EDDi tuy\u1EBFt|le|.85|.8|1.4|210|11|2|f|le|play,fest|
wreath|V\xF2ng nguy\u1EC7t qu\u1EBF|le|.6|.12|.6|95|6|1|w|le|art,fest|u1.4
stockings|D\xE3y t\u1EA5t Noel|le|1.2|.12|.5|90|6|1|w|le|art,fest|u1.3
reindeer|Tu\u1EA7n l\u1ED9c ph\xE1t s\xE1ng|le|.6|1.3|1.6|640|22|5|f|le|light,fest|l.9
sleigh|Xe tr\u01B0\u1EE3t tuy\u1EBFt|le|1.1|2|1.2|1300|36|6|f|le|play,fest|
halloween|B\xED ng\xF4 ma|le|.5|.5|.5|130|8|2|f|le|light,fest|l.25
petbed|\u1ED4 n\u1EB1m th\xFA c\u01B0ng|thu|.75|.65|.28|75|5|1|f|keo|pet|
pethouse|Nh\xE0 c\u1EE7a Pet|thu|1|1.1|1.1|280|13|2|f|moc|pet|
cattree|Tr\u1EE5 c\xE0o m\xE8o|thu|.7|.6|1.6|240|11|2|f|keo|pet,play|
petbowl|B\xE1t \u0103n \u0111\xF4i|thu|.45|.25|.12|35|3|1|f|keo|pet,food|
fishtank|B\u1EC3 c\xE1 l\u1EDBn|thu|1.5|.55|1.4|1450|42|6|f|xanh|pet,water,light|l1.1
birdcage|L\u1ED3ng chim|thu|.45|.45|1.6|260|11|3|f|sang|pet|
yarn|Cu\u1ED9n len|thu|.22|.2|.18|25|2|1|t|keo|pet,play|
stairs|C\u1EA7u thang|khach|1|3|2.7|200|6|1|f|moc|store|
skateboard|V\xE1n tr\u01B0\u1EE3t|xe|.28|.85|.2|90|5|1|f|keo|play,ride|
kickscooter|Xe tr\u01B0\u1EE3t \u0111\u1EA9y|xe|.42|.95|1|120|6|1|f|keo|play,ride|
trike|Xe ba b\xE1nh|xe|.6|.95|.75|140|7|1|f|keo|play,ride|
ebike|Xe \u0111\u1EA1p \u0111i\u1EC7n|xe|.6|1.7|1.05|360|13|2|f|hien|ride|
tandem|Xe \u0111\u1EA1p \u0111\xF4i|xe|.55|2.4|1.1|480|16|3|f|keo|play,ride|
scooter|Xe tay ga|xe|.65|1.8|1.2|980|28|4|f|keo|ride|
pony|Ng\u1EF1a con|xe|.75|2|1.7|1500|38|6|f|moc|play,ride|
buffalo|Tr\xE2u l\xE0ng|xe|1|2.3|1.6|820|26|4|f|viet|play,ride|
foodcart|Xe b\xE1nh m\xEC|xe|1|2.1|2.15|680|24|3|f|viet|food,ride|
tuktuk|Xe lam|xe|1.25|2.5|1.8|1700|42|5|f|viet|play,ride|
golfcart|Xe \u0111i\u1EC7n s\xE2n v\u01B0\u1EDDn|xe|1.25|2.3|1.85|1900|46|6|f|hien|ride|
sportbike|M\xF4 t\xF4 th\u1EC3 thao|xe|.7|2|1.2|2300|52|7|f|hien|play,ride|
tractor|M\xE1y c\xE0y|xe|1.5|2.4|1.7|2500|54|7|f|moc|play,ride|
jeep|Xe \u0111\u1ECBa h\xECnh|xe|1.45|2.9|1.65|3400|66|8|f|xanh|play,ride|
icecream|Xe kem|xe|1.45|2.9|2.9|3700|70|8|f|keo|food,ride,music|a
pickup|Xe b\xE1n t\u1EA3i|xe|1.5|3.3|1.55|3900|72|7|f|moc|store,ride|
police|Xe c\u1EA3nh s\xE1t|xe|1.45|2.95|1.5|4300|78|7|f|hien|play,ride|
digger|M\xE1y x\xFAc|xe|1.4|2.9|2.05|4600|82|8|f|hien|play,ride|
camper|Xe c\u1EAFm tr\u1EA1i|xe|1.6|3.4|1.8|5200|90|8|f|xanh|bed,ride|
firetruck|Xe c\u1EE9u h\u1ECFa|xe|1.55|3.55|1.75|5800|96|9|f|keo|play,ride|
racecar|Xe \u0111ua|xe|1.6|3.2|1|6600|104|9|f|hien|play,ride|
hotrod|Xe \u0111\u1ED9 l\u1EEDa|xe|1.5|2.8|1.05|7000|108|10|f|keo|play,ride|
convertible|Xe mui tr\u1EA7n|xe|1.5|3.2|1.1|7600|114|10|f|sang|ride|
bus|Xe bu\xFDt hai t\u1EA7ng|xe|1.6|3.6|2.35|8800|124|11|f|hien|play,ride|
airballoon|Khinh kh\xED c\u1EA7u|xe|2.05|2.05|4.35|9800|132|11|f|keo|play,ride|
carriage|C\u1ED7 xe b\xED ng\xF4|xe|1.75|2.7|2.25|11000|142|12|f|sang|seat,ride|q.86
helicopter|Tr\u1EF1c th\u0103ng|xe|1.5|3.5|1.75|12800|154|13|f|hien|play,ride|
biplane|M\xE1y bay c\xE1nh k\xE9p|xe|3.15|2.75|1.75|15000|170|13|f|sang|play,ride|
seesaw|B\u1EADp b\xEAnh|vuon|2.6|.55|.8|280|12|2|f|keo|play|
eggswing|X\xEDch \u0111u tr\u1EE9ng|vuon|1.15|1.3|2|760|26|5|f|hien|seat,play|q.5
roundabout|V\xF2ng xoay|vuon|1.8|1.8|.95|540|20|4|f|keo|play|
monkeybars|Thang leo|vuon|2.2|.95|1.95|420|16|3|f|keo|play|
goalpost|Khung th\xE0nh|vuon|2.6|1|1.65|320|13|2|f|hien|play|
jacuzzi|B\u1ED3n s\u1EE5c ngo\xE0i tr\u1EDDi|vuon|2.25|2.6|.95|2400|54|8|f|hien|water,bath|a
campset|L\u1EC1u c\u1EAFm tr\u1EA1i|vuon|2.25|2.3|1.6|640|22|4|f|xanh|bed,light|b.2 l1.1
treehouse|Nh\xE0 tr\xEAn c\xE2y|vuon|2.9|2.7|4.2|3400|68|9|f|xanh|plant,play,light|l2.2
garage|Nh\xE0 \u0111\u1EC3 xe|vuon|2.75|3.95|2.65|2900|60|8|f|moc|store,light|l1.8
gaspump|Tr\u1EA1m x\u0103ng nh\u1ECF|vuon|1.65|.9|2.3|1300|36|6|f|hien|light|l1.4
trafficlight|\u0110\xE8n giao th\xF4ng|vuon|.4|.4|2.35|260|10|3|f|hien|light|l1.8
roadsign|Bi\u1EC3n ch\u1EC9 \u0111\u01B0\u1EDDng|vuon|.6|.4|1.95|80|4|1|f|moc|art|
windmill|C\u1ED1i xay gi\xF3|vuon|1.7|1.7|4|2700|58|8|f|moc|play|a
basketboat|Thuy\u1EC1n th\xFAng|vuon|1.45|1.45|.5|330|13|3|f|viet|seat,play|q.28
sprinkler|V\xF2i phun t\u01B0\u1EDBi|vuon|.4|.4|.45|95|5|1|f|xanh|water|a
stonechess|B\xE0n c\u1EDD \u0111\xE1|vuon|1.55|1.55|.75|380|15|3|f|viet|table,seat,play|
parking|Ch\u1ED7 \u0111\u1EADu xe|vuon|2|3.4|.03|120|6|2|r|hien|rug|
road|\u0110\u01B0\u1EDDng nh\u1EF1a|vuon|2|2|.03|60|3|1|r|hien|rug|
coralgt|San H\xF4 GT|xe|1.86|3.58|1.38|7200|110|7|f|sang|play,ride|
tide|Th\u1EE7y Tri\u1EC1u S|xe|1.86|3.58|1.14|8400|124|9|f|sang|play,ride|
auroragt|Xe bay C\u1EF1c Quang|xe|2.68|3.62|1.37|12500|152|10|f|hien|play,ride|
panthergt|H\u1EAFc B\xE1o V12|xe|2|3.9|1.3|32000|210|11|f|hien|play,ride|
neptunegt|H\u1EA3i V\u01B0\u01A1ng GT|xe|2|4|1.3|48000|235|12|f|hien|play,ride|
royallimo|Long Xa Ho\xE0ng \u0110\u1EBF|xe|1.9|4|1.55|70000|270|14|f|sang|ride|
diamondgt|Kim C\u01B0\u01A1ng H\u1ED3ng|xe|2.2|3.9|1.3|0|250|11|f|sang|play,ride,light|g650
dragongt|H\u1ECFa Long Th\u1EA7n T\u1ED1c|xe|2.4|4.1|1.6|0|290|13|f|sang|play,ride|g880
novagt|Phi Thuy\u1EC1n Tinh V\xE2n|xe|2.8|3.8|1.25|0|320|14|f|hien|play,ride,light|g1200
moonufo|\u0110\u0129a Bay \xC1nh Tr\u0103ng|xe|3.2|3.2|1.95|16000|170|10|f|sao|play,ride,light|
starshuttle|Xe Du H\xE0nh Sao B\u0103ng|xe|3.55|4.6|1.55|30000|205|11|f|hien|play,ride,light|
mantaship|Phi Thuy\u1EC1n C\xE1 \u0110u\u1ED1i|xe|4.2|5.2|1.25|55000|250|12|f|hien|play,ride,light|
starsail|Thuy\u1EC1n Bu\u1ED3m Ng\xE2n H\xE0|xe|3.7|5.65|3.75|0|290|12|f|sang|play,ride,light|g780
galaxyacht|Du Thuy\u1EC1n Thi\xEAn H\xE0|xe|3.5|6.4|2.5|0|350|15|f|sang|play,ride,light|g1500
traytea|Khay tr\xE0 v\xE0 \u0111i\u1EC1u khi\u1EC3n|khach|.5|.3|.24|110|5|1|t|hien|food,book|
cushions|G\u1ED1i t\u1EF1a v\xE0 ch\u0103n g\u1EA5p|ngu|.5|.46|.4|130|6|1|t|moc|art|
alarm|\u0110\u1ED3ng h\u1ED3 b\xE1o th\u1EE9c \u0111\u1EA7u gi\u01B0\u1EDDng|ngu|.28|.2|.24|75|4|1|t|moc|book|
chopping|Th\u1EDBt, dao v\xE0 gia v\u1ECB|bep|.48|.34|.3|95|5|1|t|moc|food,cook|
ricecook|N\u1ED3i c\u01A1m \u0111i\u1EC7n|bep|.38|.32|.32|140|6|2|t|hien|cook,food|
bathkit|Kh\u0103n g\u1EA5p v\xE0 d\u1EA7u g\u1ED9i|tam|.42|.26|.24|85|4|1|t|hien|store|
slippers|\u0110\xF4i d\xE9p b\xF4ng|tam|.32|.32|.14|45|3|1|f|keo|store|
deskkit|\u1ED0ng b\xFAt, v\u1EDF v\xE0 l\u1ECBch b\xE0n|lam|.5|.32|.2|90|5|1|t|hien|book|
backpack|Bal\xF4 \u0111i h\u1ECDc|lam|.44|.4|.5|120|5|1|f|hien|store|
ceilfan|Qu\u1EA1t tr\u1EA7n \u0111\xE8n v\xE0ng|den|1.3|1.3|.46|420|13|2|c|moc|light,store|l.1
`,C=n=>Number(n)||0,Qn=S.flatMap(n=>n.rows.trim().split(`
`).map(e=>{const[t,o,i,r,h,s,g,p,d,b]=e.split("|");return[t,o,n.id,i,r,h,s,g,0,p,n.style,d,b].join("|")})),fn={},En=X.flatMap(n=>n.rows.trim().split(`
`).map(e=>{const[t,o,i,r,h,s,g,p,d,b,B,N]=e.split("|");return g&&(fn[t]=C(g)),[t,o,n.id,i,r,h,s,p,d,b,n.style,B,N].join("|")})),Rn=new Set(["stool","bed1","table2","chair","lamptable","mat","bush","fence","stones"]),In=["stairbamboo|C\u1EA7u thang Tr\xFAc Xanh|thang|1|3|2.8|260|9|3|f|viet|stair|","stairbloom|C\u1EA7u thang Hoa \u0110\xE0o|thang|1|3|2.8|340|12|3|f|keo|stair|","stairroyal|C\u1EA7u thang Ho\xE0ng Gia|thang|1|3|2.8|480|16|3|f|sang|stair|","stairnight|C\u1EA7u thang Ng\xE2n H\xE0|thang|1|3|2.8|560|18|3|f|sao|stair|"],An=n=>n==="stairs"||z[n]?.cat==="thang",z=Object.fromEntries([...Dn.trim().split(`
`),...Qn,...En,...In].map(n=>{const[e,t,o,i,r,h,s,g,p,d,b,B,N=""]=n.split("|"),M={};for(const K of N.split(/[ ,]/))K&&(M[K[0]]=K.length>1?C(K.slice(1)):1);return[e,{id:e,name:t,cat:o,w:C(i),d:C(r),h:C(h),price:C(s),gems:fn[e]||M.g||0,comfort:C(g),level:C(p),kind:d,style:b,tags:B.split(","),free:Rn.has(e)?1:0,top:rn(e),hang:Bn[e]||null,lamp:M.l??0,seat:M.q||0,lie:M.b||0,up:M.u||0,live:!!M.a}]}));for(const n of Object.values(z)){const e=S.find(t=>t.ids.includes(n.id));n.tier=Xn(n,e&&{grade:e.grade,prize:e.ids.at(-1)===n.id})}const A={unit:"v\xE0ng"},G={unit:"\u0111i\u1EC3m"},F={unit:"c\u1EA5p",min:1,max:15},mn=n=>Object.fromEntries(Object.entries(z).filter(([,e])=>!e.level===n&&!e.gems)),un={price:["Gi\xE1",{...A,min:1}],comfort:["\u0110i\u1EC3m \u1EA5m c\xFAng",G]};k("nest.items",{area:"nest",title:"\u0110\u1ED3 trang tr\xED",note:"M\xF3n mi\u1EC5n ph\xED \u0111\u1EB7t bao nhi\xEAu c\u0169ng \u0111\u01B0\u1EE3c. Gi\xE1 c\u1EE7a n\xF3 ch\u1EC9 d\xF9ng \u0111\u1EC3 t\xEDnh gi\xE1 n\xE2ng sao.",name:n=>n.name},mn(!1),{...un,level:["M\u1EDF \u1EDF c\u1EA5p nh\xE0",F],free:["Mi\u1EC5n ph\xED",{max:1,choices:["Kh\xF4ng","C\xF3"]}]}),k("nest.rare",{area:"nest",title:"Kho b\xE1u \xB7 T\u1EEBng m\xF3n",name:n=>n.name,note:"M\xF3n cu\u1ED1i m\u1ED7i b\u1ED9 l\xE0 qu\xE0. Gi\xE1 c\u1EE7a n\xF3 ch\u1EC9 d\xF9ng \u0111\u1EC3 t\xEDnh gi\xE1 n\xE2ng sao."},mn(!0),un);const pn=Object.fromEntries(Object.entries(z).filter(([,n])=>n.gems));k("nest.gems",{area:"nest",title:"\u0110\u1ED3 mua b\u1EB1ng kim c\u01B0\u01A1ng",name:n=>n.name},pn,{gems:["Gi\xE1",{unit:"kim c\u01B0\u01A1ng",min:1}],comfort:["\u0110i\u1EC3m \u1EA5m c\xFAng",G],level:["M\u1EDF \u1EDF c\u1EA5p nh\xE0",F]}),Q(()=>{for(const n of Object.values(pn))n.price=Math.round(n.gems*U.tradeGold/U.trade)});const a=(n,e,t,o,i=0,r=1)=>({name:n,pattern:e,a:t,b:o,price:i,level:r}),m=n=>({...n,only:!0}),c=(n,e)=>({...e,manor:n}),O=[a("V\xF4i kem","plain","#fff3df","#fff3df"),a("V\xF4i tr\u1EAFng","plain","#fbfaf6","#fbfaf6"),a("H\u1ED3ng ph\u1EA5n","plain","#fbd3d6","#fbd3d6"),a("Xanh b\u1EA1c h\xE0","plain","#cfeadd","#cfeadd"),a("Xanh tr\u1EDDi","plain","#cfe6f7","#cfe6f7"),a("V\xE0ng b\u01A1","plain","#ffe6a3","#ffe6a3"),a("T\xEDm kh\xF3i","plain","#ddd0ef","#ddd0ef"),a("Cam \u0111\u1EA5t","plain","#e8a27c","#e8a27c",40),a("Xanh r\xEAu","plain","#8ea37f","#8ea37f",40),a("Xanh \u0111\xEAm","plain","#3f5778","#3f5778",60,2),a("\u0110\u1ECF m\u1EADn","plain","#a14b52","#a14b52",60,2),a("X\xE1m kh\xF3i","plain","#c9cdd1","#c9cdd1",40),a("S\u1ECDc k\u1EB9o","stripe","#ffe3e8","#fbb9c6",90),a("S\u1ECDc bi\u1EC3n","stripe","#f4fbff","#9fcbe8",90),a("S\u1ECDc m\u1EA3nh","pin","#fff7e8","#d9b98c",90),a("Caro xanh","check","#eef7ef","#a9d3b4",110,2),a("Ch\u1EA5m bi","dots","#fff0f3","#f48fa6",110,2),a("Hoa nh\xED","floral","#fff6ea","#ef8fa0",150,2),a("L\xE1 nhi\u1EC7t \u0111\u1EDBi","leaves","#e9f4e4","#5f9e6e",180,3),a("M\xE2y tr\u1EDDi","clouds","#bfe0f7","#ffffff",180,3),a("Sao \u0111\xEAm","stars","#33426b","#ffe28a",220,4),a("G\u1EA1ch \u0111\u1ECF","brick","#c8694c","#e8c9b2",160,2),a("G\u1EA1ch tr\u1EAFng","brick","#f3efe8","#d8d0c4",160,2),a("\u1ED0p g\u1ED7","planks","#d6a068","#b27c47",200,3),a("\u1ED0p g\u1ED7 tr\u1EAFng","planks","#f4efe6","#d9d0c2",200,3),a("G\u1EA1ch men","tile","#f7fcfc","#b9dcdc",140),a("G\u1EA1ch men h\u1ED3ng","tile","#fff3f4","#f4bcc6",140,2),a("Ph\xE0o ch\u1EC9","panel","#f3e9dc","#d9c5a8",360,5),a("Hoa v\u0103n ho\xE0ng gia","damask","#7d2f45","#d9a95b",620,7),a("L\u1EE5c b\u1EA3o ho\xE0ng gia","damask","#1f5a52","#d8b768",620,7),a("T\u01B0\u1EDDng v\xE0ng H\u1ED9i An","rough","#f2b84a","#e0a035",120),a("Li\u1EBFp tre","bamboo","#dcbf7a","#b39350",150,2),m(a("C\xE0nh anh \u0111\xE0o","sakura","#fdeef0","#f39ab2",900,4)),m(a("\u0110\xE1y \u0111\u1EA1i d\u01B0\u01A1ng","reef","#8fdcec","#1c5f94",1e3,4)),m(a("Th\u1ECF ng\u1ECDc ng\u1EAFm tr\u0103ng","moon","#2c3768","#ffe2a0",1500,6)),m(a("C\u1ED5 ng\u1EEF ph\xE9p thu\u1EADt","runes","#35255a","#c6a0ff",1500,6)),m(a("Mai \u0111\xE0o ng\xE0y T\u1EBFt","tet","#c4363a","#ffd45e",1500,6)),m(a("R\u1EA1p xi\u1EBFc","circus","#fff2d8","#d9443f",1900,7)),m(a("V\xE2n m\xE2y ho\xE0ng cung","palace","#8c1d2a","#eebb55",2600,8)),m(a("D\u1EA3i ng\xE2n h\xE0","galaxy","#150f3a","#8a6bff",3400,9)),m(a("C\u1ED5ng tr\u1EDDi","heaven","#cfe8fb","#e6b653",5e3,9)),a("K\u1EB9o que","candy","#fff4f6","#ff86ac",900,5),a("R\u1EEBng \u0111om \u0111\xF3m","forest","#17363f","#ffe88a",1400,6),a("B\u0103ng pha l\xEA","ice","#bfe3f8","#ffffff",1900,7),a("S\u01A1n m\xE0i sen v\xE0ng","lacquer","#2b1210","#e2a842",2600,8),a("S\xF3ng v\xE0ng","scales","#12605f","#f0c869",3400,9),a("Nhung n\xFAt ng\u1ECDc","tufted","#5a2a78","#f4d9ff",5e3,10),{glass:!0,...c("kinh",a("V\xE1ch k\xEDnh trong su\u1ED1t","clearpane","#a9dcf0","#39424e",3e3,5)),cap:[3752526,"metal"]},{...c("colau",a("\u0110\xE1 l\xE2u \u0111\xE0i leo h\u1ED3ng","keep","#f8e6dc","#ee86a4",3e3,7)),cap:[16177622,"satin"]},{...c("hoanggia",a("C\u1EA9m th\u1EA1ch ho\xE0ng cung","court","#f7f0e2","#e0aa3e",4e3,9)),cap:[15777102,"metal"]},{glass:!0,...c("phale",a("V\xE1ch pha l\xEA","facets","#a6d8f6","#dc7cea",5e3,8)),cap:[15002872,"metal"]},{...c("nganha",a("\u0110\xE1 \u0111\xEAm sao v\xE0ng","firmament","#1f1d56","#ecbf5c",5e3,10)),cap:[15251536,"metal"]},{...c("longcung",a("Kh\u1EA3m x\xE0 c\u1EEB long cung","nacre","#e4f7fb","#e2ad45",6e3,11)),cap:[15777102,"metal"]},{...c("thiencung",a("B\u1EA1ch ng\u1ECDc ph\u01B0\u1EE3ng ho\xE0ng","phoenixcourt","#fff3df","#d9482f",6e3,12)),cap:[15777102,"metal"]},...[["K\xEDnh to\xE0n c\u1EA3nh","vista","#bfeaff","#435366",180,1],["K\xEDnh homestay g\u1ED7 s\u1ED3i","lodge","#ffe4ae","#98603d",260,1],["K\xEDnh \xF4 vu\xF4ng g\xE1c m\xE1i","loft","#a0c3de","#252738",380,2],["K\xEDnh m\u1EDD ch\xE2n v\xE1ch","frost","#b4e9e5","#f2f8ff",420,2],["K\xEDnh s\u1ECDc tr\xE0 m\u1EADt ong","reed","#f6b96a","#80472e",600,3],["K\xEDnh v\xF2m \u0110\xE0 L\u1EA1t","archpane","#c9efd8","#35705a",780,3],["K\xEDnh kh\xF3i vi\u1EC1n \u0111\u1ED3ng","smoke","#897cad","#d99c58",980,4],["K\xEDnh b\xECnh minh","dawnpane","#ffb7be","#fbdea2",1200,4],["K\xEDnh cabin ch\u1EEF X","cabin","#bee5df","#77452d",320,1],["K\xEDnh lam tre","bamboopane","#f4ebba","#bd8645",480,2],["K\xEDnh v\xF2m nan qu\u1EA1t","fanlight","#ffe4cb","#774735",720,3],["K\xEDnh thoi bi\u1EC7t th\u1EF1","diamondpane","#c5c4f3","#594975",900,3]].map(([n,e,t,o,i,r])=>({...a(n,e,t,o,i,r),glass:!0,cap:[parseInt(o.slice(1),16),["lodge","reed","cabin","bamboopane","fanlight"].includes(e)?"wood":"metal"]}))],Fn=n=>!!O[n]?.glass,Y=[a("G\u1ED7 s\u1ED3i","planks","#dcab74","#c08d56"),a("G\u1ED7 \xF3c ch\xF3","planks","#9c6a45","#7f5233"),a("G\u1ED7 b\u1EA1ch d\u01B0\u01A1ng","planks","#f0dcbc","#dcc49c"),a("G\u1EA1ch kem","tile","#f6ecdc","#ddccb2"),a("G\u1ED7 tr\u1EAFng","planks","#f3eee4","#d9d1c3",80),a("X\u01B0\u01A1ng c\xE1","herring","#c99760","#a87641",220,3),a("B\xE0n c\u1EDD","checker","#ffffff","#4b5563",180,2),a("B\xE0n c\u1EDD h\u1ED3ng","checker","#fff7f7","#f6b4c1",180,2),a("G\u1EA1ch b\xF4ng hoa","moroc","#f7f1e3","#3f7f8f",260,2),a("G\u1EA1ch b\xF4ng \u0111\u1ECF","moroc","#fbf0dc","#b5493c",260,2),a("G\u1EA1ch b\xE1t tr\xE0ng","brick","#c56b45","#a5532f",140),a("C\u1EA9m th\u1EA1ch tr\u1EAFng","marble","#f7f5f1","#c9c6c4",480,5),a("C\u1EA9m th\u1EA1ch \u0111en","marble","#3b3f49","#c9a35b",700,7),a("Th\u1EA3m h\u1ED3ng","carpet","#f5bccb","#eaa3b6",130,2),a("Th\u1EA3m xanh","carpet","#a9cde8","#90bbdc",130,2),a("Th\u1EA3m x\xE1m","carpet","#c4c8ce","#b0b5bd",130),a("Chi\u1EBFu tatami","tatami","#dcd59a","#8aa05e",240,3),a("G\u1EA1ch b\u1EA1c h\xE0","tile","#dff3ea","#a9d6c4",110),a("G\u1EA1ch xanh h\u1ED3","tile","#cfeaf2","#8cc7da",110),a("K\xEDnh sao","stars","#2b3358","#9fd4ff",900,8),a("S\xE2n l\xE1t \u0111\xE1","stone","#c9c5bb","#a29d92",90),a("S\xE2n g\u1ED7","deck","#c79a68","#a67b4c",110),a("S\u1ECFi tr\u1EAFng","gravel","#e8e3d8","#cfc8b8",80),a("C\xE1t bi\u1EC3n","sand","#f3dcab","#e8cb90",90,2),m(a("K\u1EB9o d\u1EBBo c\u1EA7u v\u1ED3ng","jelly","#ffd3e0","#fff7fa",900,4)),m(a("G\u1EA1ch b\xF4ng x\u01B0a","antique","#f6ecd6","#2f6f78",900,4)),m(a("G\u1ED7 kh\u1EA3m hoa","parquet","#c98f57","#7a4a2c",1200,5)),m(a("M\u1EB7t n\u01B0\u1EDBc trong","water","#49b9d6","#e8fdff",1200,5)),m(a("S\xE0n v\u0169 h\u1ED9i","ballroom","#f4ecdf","#8f3a4a",1500,6)),m(a("Dung nham","lava","#2b2024","#ff7a1f",2600,8)),m(a("V\xF2ng tr\xF2n ph\xE9p","sigil","#2a2350","#9fe3ff",2600,8)),m(a("K\xEDnh \xE9p hoa","pressed","#eef8f1","#f08fb0",3400,9)),a("Th\u1EA3m c\u1ECF hoa","meadow","#8ccf6c","#74b853",800,5),a("B\u0103ng xanh","frost","#a8daf2","#f4fcff",1700,7),a("C\u1EA9m th\u1EA1ch ng\u1ECDc","jade","#7cc4a0","#e6fff1",2400,8),a("G\u1EA1ch d\xE1t v\xE0ng","goldtile","#d2911f","#7c4a0c",3600,9),a("M\xE2y b\u1ED3ng","cloudbed","#dcecff","#ffffff",5200,10),a("G\u1EA1ch terrazzo","terrazzo","#f5eee6","#d4605f"),a("G\u1EA1ch kh\u1ED1i l\u1EADp ph\u01B0\u01A1ng","cubes","#f4eee4","#6f8aa3",560,4),a("L\u1EE5c gi\xE1c vi\u1EC1n v\xE0ng","hexgold","#f7f4f0","#d6a548",980,5),a("G\u1EA1ch men lam B\xE1t Tr\xE0ng","porcelain","#f6f9fd","#2756a6",1300,6),a("G\u1EA1ch v\u1EA3y ng\u1ECDc trai","pearlscale","#7fd8cf","#d8a94c",1800,7),a("G\u1EA1ch sao \u0110\u1ECBa Trung H\u1EA3i","zellige","#f0dcb4","#0f7672",2200,8),a("G\u1EA1ch c\u1EF1c quang","aurora","#141c4a","#4dffb8",4400,10),c("longcung",a("S\xE0n s\xF3ng ng\u1ECDc trai","tidepearl","#c6e3df","#f1c35a",6e3,11)),c("thiencung",a("S\xE0n sen l\u1EEDa","sunlotus","#fff1da","#e0523a",6e3,12))],_=[{name:"M\xE1i hi\xEAn \u0111\u1EA7u h\u1ED3i",form:"gable",price:0,level:1},{name:"M\xE1i b\u1ED1n d\u1ED1c",form:"hip",price:0,level:1},{name:"S\xE2n th\u01B0\u1EE3ng",form:"flat",price:0,level:1},{name:"M\xE1i n\u1EA5m",form:"dome",price:420,level:3},{name:"M\xE1i \u0111\xECnh cong",form:"curve",price:560,level:4},{name:"M\xE1i th\xE1p nh\u1ECDn",form:"steep",price:700,level:5},{name:"M\xE1i Paris",form:"mansard",price:900,level:6},m({name:"M\xE1i ph\u1EE7 tuy\u1EBFt",form:"gable",look:"snow",price:1900,level:7}),{name:"M\xE1i nh\xE0 k\xEDnh",form:"hip",look:"glass",price:2400,level:8},m({name:"M\xE1i cung \u0111\xECnh",form:"curve",look:"palace",price:2600,level:8}),m({name:"M\xE1i v\xF2m v\xE0ng",form:"onion",look:"gold",price:5e3,level:9}),{name:"M\xE1i b\xE1nh kem",form:"dome",look:"cream",price:1300,level:6},c("kinh",{name:"M\xE1i k\xEDnh bay",form:"flat",look:"sky",price:3e3,level:5}),c("colau",{name:"M\xE1i th\xE1p c\u1ED5 t\xEDch",form:"steep",look:"fairy",price:3e3,level:7}),c("hoanggia",{name:"M\xE1i v\xF2m ho\xE0ng cung",form:"mansard",look:"royal",price:4e3,level:9}),c("phale",{name:"M\xE1i th\xE1p pha l\xEA",form:"steep",look:"crystal",price:5e3,level:8}),c("nganha",{name:"M\xE1i thi\xEAn v\u0103n",form:"dome",look:"astral",price:5e3,level:10}),c("longcung",{name:"M\xE1i v\u1EA3y r\u1ED3ng bi\u1EC3n",form:"dome",look:"sea",price:6e3,level:11}),c("thiencung",{name:"M\xE1i ng\xF3i ph\u01B0\u1EE3ng ho\xE0ng",form:"curve",look:"phoenix",price:6e3,level:12})],Yn=[["Ng\xF3i \u0111\u1ECF","#d9634a"],["Ng\xF3i cam","#e98d4c"],["H\u1ED3ng d\xE2u","#ee8fa3"],["Xanh bi\u1EC3n","#4f8fc4"],["Xanh ng\u1ECDc","#3f9c93"],["Xanh r\xEAu","#6a8f5a"],["T\xEDm o\u1EA3i h\u01B0\u01A1ng","#9a83cc"],["N\xE2u socola","#8a5a44"],["X\xE1m \u0111\xE1","#6d7683"],["R\u01A1m v\xE0ng","#dcb35c"],["Tr\u1EAFng tuy\u1EBFt","#f1f4f6"]],$=[null,{name:"C\u1EEDa g\u1ED7",door:!0,form:"door",color:11036732,price:0,level:1},{name:"C\u1EEDa k\xEDnh",door:!0,form:"glassdoor",color:16052198,price:60,level:1},{name:"C\u1EEDa v\xF2m",door:!0,form:"archdoor",color:5214086,price:140,level:3},{name:"L\u1ED1i \u0111i",door:!0,form:"arch",color:16052198,price:0,level:1},{name:"C\u1EEDa h\u1ED3ng",door:!0,form:"door",color:13587576,leaf:[15764384,"wood"],price:60,level:1},{name:"C\u1EEDa xanh",door:!0,form:"door",color:4161456,price:60,level:1},{name:"C\u1EEDa s\u1ED5",form:"window",color:16447214,price:0,level:1},{name:"C\u1EEDa s\u1ED5 g\u1ED7",form:"window",color:10248760,price:40,level:1},{name:"C\u1EEDa s\u1ED5 l\u1EDBn",form:"wide",color:16447214,price:90,level:2},{name:"C\u1EEDa s\u1ED5 tr\xF2n",form:"round",color:16447214,price:120,level:2},{name:"C\u1EEDa s\u1ED5 v\xF2m",form:"archwin",color:15326404,price:160,level:4},{name:"C\u1EEDa ch\u1EDBp xanh",form:"shutter",color:5217677,price:110,level:2},m({name:"C\u1EEDa s\u1ED5 k\xEDnh m\xE0u",form:"stained",color:8014380,price:1200,level:5}),m({name:"C\u1EEDa s\u1ED5 t\xE0u ng\u1EA7m",form:"porthole",color:14260796,price:1900,level:7}),m({name:"C\u1EEDa nguy\u1EC7t m\xF4n",door:!0,form:"moongate",color:9059116,price:1900,level:7}),{name:"C\u1EEDa s\u1ED5 tr\xE1i tim",form:"heartwin",color:16098232,price:700,level:5},{name:"C\u1EEDa son \u0111inh \u0111\u1ED3ng",door:!0,form:"redgate",color:11740715,price:2200,level:8},c("kinh",{name:"C\u1EEDa k\xEDnh khung \u0111en",door:!0,form:"glassdoor",color:3752526,look:"metal",price:900,level:5}),c("colau",{name:"C\u1EEDa l\xE2u \u0111\xE0i",door:!0,form:"archdoor",color:15043236,look:"satin",leaf:[10181180,"wood"],price:900,level:7}),c("hoanggia",{name:"C\u1EEDa v\xE0ng ho\xE0ng cung",door:!0,form:"archdoor",color:15777102,look:"metal",leaf:[16774884,"satin"],crest:"sun",price:1500,level:9}),c("hoanggia",{name:"C\u1EEDa s\u1ED5 v\xF2m d\xE1t v\xE0ng",form:"archwin",color:15777102,look:"metal",price:900,level:9}),c("phale",{name:"C\u1EEDa pha l\xEA",door:!0,form:"archdoor",color:15002872,look:"metal",leaf:[9407732,"gem"],crest:"gem",price:1500,level:8}),c("nganha",{name:"C\u1EEDa tr\u0103ng sao",door:!0,form:"archdoor",color:15251536,look:"metal",leaf:[2828907,"gloss"],crest:"moon",price:1500,level:10}),c("nganha",{name:"C\u1EEDa s\u1ED5 tinh t\xFA",form:"archwin",color:15251536,look:"metal",lit:12563711,price:900,level:10}),c("longcung",{name:"C\u1EEDa v\u1ECF s\xF2 ng\u1ECDc trai",door:!0,form:"archdoor",color:15777102,look:"metal",leaf:[3653577,"gloss"],crest:"shell",price:1800,level:11}),c("longcung",{name:"C\u1EEDa s\u1ED5 \u0111\xE1y bi\u1EC3n",form:"archwin",color:15777102,look:"metal",lit:8382196,bright:!0,price:1e3,level:11}),c("thiencung",{name:"C\u1EEDa ph\u01B0\u1EE3ng ho\xE0ng",door:!0,form:"archdoor",color:15777102,look:"metal",leaf:[12726820,"gloss"],crest:"flame",price:1800,level:12}),c("thiencung",{name:"C\u1EEDa s\u1ED5 nguy\u1EC7t \u0111\u0103ng",form:"round",color:15777102,look:"metal",lit:16763514,bright:!0,price:1e3,level:12}),{name:"C\u1EEDa k\xEDnh g\u1ED7 s\u1ED3i",door:!0,form:"glassdoor",color:9986109,look:"wood",price:120,level:1},{name:"C\u1EEDa k\xEDnh xanh th\xF4ng",door:!0,form:"glassdoor",color:3502170,look:"satin",price:240,level:2},{name:"C\u1EEDa k\xEDnh vi\u1EC1n \u0111\u1ED3ng",door:!0,form:"glassdoor",color:14261336,look:"metal",price:420,level:3}],J=[{name:"C\u1ECF xanh",a:"#8fcf6a",b:"#79bd58",price:0,level:1},{name:"C\u1ECF m\xF9a thu",a:"#d9b85e",b:"#c79f49",price:260,level:3},{name:"Tuy\u1EBFt tr\u1EAFng",a:"#f4f8fc",b:"#dfe9f3",price:320,level:2},{name:"B\xE3i c\xE1t",a:"#f3dcab",b:"#e6c98f",price:260,level:3},{name:"\u0110\u1ED3ng hoa",a:"#a6d977",b:"#8cc860",price:480,level:5},m({name:"V\u01B0\u1EDDn n\u1EA5m ti\xEAn",pattern:"fairy",a:"#6cc48e",b:"#4da878",edge:6075779,price:1200,level:5}),{name:"Bi\u1EC3n m\xE2y",pattern:"cloudbed",a:"#cfe2fb",b:"#ffffff",edge:15857407,price:5200,level:10},{name:"R\u1EEBng l\xE1 phong",pattern:"maple",a:"#c98a4a",b:"#a56a34",edge:14250298,price:1300,level:6},{name:"\u0110\u1ED3ng hoa sao",pattern:"starmeadow",a:"#237a72",b:"#165a5f",edge:3118216,price:3400,level:9},{name:"Th\u1EA3m anh \u0111\xE0o",pattern:"petalfall",a:"#6fb74c",b:"#ee6c9a",edge:15764400,price:1900,level:7},{name:"\u0110\u1ED3ng o\u1EA3i h\u01B0\u01A1ng",pattern:"lavender",a:"#7038c8",b:"#3f7f3a",edge:8607184,price:2600,level:8},{name:"S\xE2n ng\u1ECDc ho\xE0ng cung",pattern:"jadecourt",a:"#2a9a78",b:"#dc9a24",edge:3119736,price:4600,level:10}],H={price:["Gi\xE1",A],level:["M\u1EDF \u1EDF c\u1EA5p nh\xE0",F]},dn={note:"Gi\xE1 \u1EDF \u0111\xE2y l\xE0 gi\xE1 cho m\u1ED9t ph\xF2ng v\u1EEBa. Ng\u01B0\u1EDDi ch\u01A1i tr\u1EA3 theo \xF4, xem nh\xF3m T\u1ED5 \u1EA4m \xB7 G\u1EA1ch v\xE0 gi\u1EA5y d\xE1n t\u01B0\u1EDDng t\xEDnh theo \xF4."};k("nest.walls",{area:"nest",title:"Gi\u1EA5y d\xE1n t\u01B0\u1EDDng v\xE0 s\u01A1n",...dn,name:n=>n.name},O,H),k("nest.floors",{area:"nest",title:"S\xE0n nh\xE0",...dn,name:n=>n.name},Y,H);const _n=v("nest.squares",{area:"nest",title:"T\u1ED5 \u1EA4m \xB7 G\u1EA1ch v\xE0 gi\u1EA5y d\xE1n t\u01B0\u1EDDng t\xEDnh theo \xF4"},{room:[20,"Gi\xE1 m\u1ED9t m\u1EABu \u0111\u1EE7 cho m\u1EA5y \xF4 g\u1EA1ch ho\u1EB7c m\u1EA3ng t\u01B0\u1EDDng",{unit:"\xF4",min:1}],fill:[4,"D\xF9ng \xEDt nh\u1EA5t m\u1EA5y \xF4 th\xEC m\u1EABu \u0111\u01B0\u1EE3c t\xEDnh \u0111i\u1EC3m \u1EA5m c\xFAng",{unit:"\xF4",min:1}]});k("nest.roofs",{area:"nest",title:"Ki\u1EC3u m\xE1i",name:n=>n.name},_,H),k("nest.openings",{area:"nest",title:"C\u1EEDa v\xE0 c\u1EEDa s\u1ED5",name:n=>n.name},$,H),k("nest.grounds",{area:"nest",title:"M\u1EB7t \u0111\u1EA5t",name:n=>n.name},J,H);const $n={w:O,f:Y,r:_,o:$,g:J},Jn=[null,16773338,16230584,15628895,16305250,10147773,4170651,9225455,3691903,12100069,9064317,10200754,4409167,16513782,13583425,5604186],Wn=[null,14328937,8869946,15784114,12084287,16183784,4011057],x=[{name:"Nh\xE0 nh\u1ECF",w:12,d:10,floors:1,room:70,cost:0,need:0},{name:"Nh\xE0 xinh",w:14,d:12,floors:1,room:100,cost:600,need:700},{name:"Nh\xE0 hai t\u1EA7ng",w:16,d:14,floors:2,room:130,cost:1200,need:950},{name:"Nh\xE0 v\u01B0\u1EDDn",w:18,d:14,floors:2,room:165,cost:2200,need:1250},{name:"Bi\u1EC7t th\u1EF1 nh\u1ECF",w:18,d:16,floors:2,room:200,cost:3600,need:1600},{name:"Nh\xE0 ba t\u1EA7ng",w:20,d:16,floors:3,room:240,cost:5500,need:2050},{name:"Bi\u1EC7t th\u1EF1",w:20,d:18,floors:3,room:280,cost:8e3,need:2600},{name:"Dinh th\u1EF1",w:22,d:18,floors:3,room:320,cost:11500,need:3200},{name:"L\xE2u \u0111\xE0i",w:24,d:20,floors:3,room:370,cost:16e3,need:3900},{name:"Cung \u0111i\u1EC7n m\xE2y",w:26,d:20,floors:3,room:430,cost:22e3,need:4700},{name:"Trang vi\xEAn",w:28,d:22,floors:3,room:470,cost:3e4,need:5600},{name:"\u0110\u1EA1i trang vi\xEAn",w:30,d:24,floors:3,room:510,cost:4e4,need:6600},{name:"L\xE0ng c\u1ED5 t\xEDch",w:32,d:26,floors:3,room:550,cost:52e3,need:7700},{name:"V\u01B0\u01A1ng qu\u1ED1c nh\u1ECF",w:34,d:28,floors:3,room:590,cost:66e3,need:8900},{name:"Thi\xEAn cung",w:36,d:30,floors:3,room:640,cost:82e3,need:10200}],D=v("nest.glory",{area:"nest",title:"Sao c\u1EE7a ng\xF4i nh\xE0 l\u1EDBn nh\u1EA5t",note:"Sao ch\u1EC9 \u0111\u1EC3 khoe tr\xEAn b\u1EA3ng t\xEAn nh\xE0, kh\xF4ng c\xF3 th\u01B0\u1EDFng."},{step:[2e3,"M\u1ED7i sao c\u1EA7n th\xEAm",{unit:"\u0111i\u1EC3m",min:100,max:1e6}],most:[20,"Nhi\u1EC1u sao nh\u1EA5t",{unit:"sao",min:1,max:99}]});function Un(n,e){if(x[n])return null;const t=x.at(-1).need,o=Math.max(0,Math.min(D.most,Math.floor((e-t)/D.step)));return{stars:o,next:o<D.most?t+(o+1)*D.step:null}}const bn=v("nest.land",{area:"nest",title:"\u0110\u1EA5t c\u1EE7a \u0111\u1EA3o nh\xE0",note:"Gi\u1EA3m s\u1ED1 n\xE0y th\xEC ph\u1EA7n x\xE2y \u1EDF m\xE9p \u0111\u1EA5t ngo\xE0i c\u1EE1 m\u1EDBi s\u1EBD bi\u1EBFn m\u1EA5t."},{extra:[20,"\u0110\u1EA5t r\u1ED9ng th\xEAm \u1EDF nh\xE0 c\u1EA5p 1",{unit:"%",max:60}],step:[1,"M\u1ED7i c\u1EA5p nh\xE0 r\u1ED9ng th\xEAm n\u1EEFa",{unit:"%",max:4}]}),Zn=x.map(n=>[n.w,n.d]);Q(()=>{let n=[0,0];for(const[e,[t,o]]of Zn.entries()){const i=t*o*(1+(bn.extra+bn.step*e)/100);let r=null;for(let h=Math.max(t,n[0]);h<=t+30;h+=2)for(let s=Math.max(o,n[1]);s<=h;s+=2){if(h*s<i-.01||h*s<=n[0]*n[1])continue;const g=h*s/i+Math.abs(Math.log(h*o/s/t))*.35;(!r||g<r.cost-1e-9)&&(r={w:h,d:s,cost:g})}n=[x[e].w,x[e].d]=[r.w,r.d]}});const W=v("nest.tall",{area:"nest",title:"T\u1EA7ng 4 v\xE0 s\xE2n th\u01B0\u1EE3ng",note:"T\u0103ng s\u1ED1 n\xE0y th\xEC ph\u1EA7n \u0111\xE3 x\xE2y \u1EDF nh\xE0 c\u1EA5p th\u1EA5p h\u01A1n s\u1EBD bi\u1EBFn m\u1EA5t."},{four:[9,"C\u1EA5p nh\xE0 m\u1EDF t\u1EA7ng 4",{unit:"c\u1EA5p",min:6,max:15}],deck:[4,"C\u1EA5p nh\xE0 m\u1EDF s\xE2n th\u01B0\u1EE3ng",{unit:"c\u1EA5p",min:3,max:15}]}),qn=x.map(n=>n.floors);Q(()=>x.forEach((n,e)=>{n.full=e+1>=W.four?4:qn[e],n.floors=n.full+(e+1>=W.deck?1:0)}));const ne=5,ee=640,ae=["Kh\xF4ng lan can","K\xEDnh","S\u1EAFt \u0111en","G\u1ED7 tr\u1EAFng","B\u1ED3n hoa","V\xE0ng ho\xE0ng gia","Neon","Pha l\xEA","\u0110\xE8n sao"],te=n=>x.findIndex(e=>e.full>n)+1,oe=n=>x.findIndex(e=>e.floors>n)+1;k("nest.levels",{area:"nest",title:"C\u1EA5p nh\xE0",name:n=>n.name},x,{cost:["Gi\xE1 n\xE2ng",A],need:["\u0110i\u1EC3m \u1EA5m c\xFAng c\u1EA7n c\xF3",G],room:["S\u1EE9c ch\u1EE9a \u0111\u1ED3",{unit:"m\xF3n",min:10,max:ee}]});const ie=v("nest.rides",{area:"nest",title:"T\u1ED1c \u0111\u1ED9 xe c\u1ED9"},Object.fromEntries(Object.entries({bicycle:3.2,ebike:3.8,tandem:3.2,trike:2.2,kickscooter:3,skateboard:3.6,scooter:4.4,xemay:4.2,sportbike:6,pony:4.2,buffalo:1.9,xichlo:2.6,foodcart:1.8,tuktuk:4,golfcart:3.4,car:4.6,jeep:5,icecream:3.6,pickup:4.6,police:5.6,digger:1.7,camper:4,firetruck:5,racecar:7,hotrod:6.2,convertible:5.2,bus:3.8,carriage:3,tractor:2.4,sleigh:4.4,hbumper:3,gcloud:3.2,airballoon:2.2,helicopter:5.4,biplane:6.4,coralgt:7.8,tide:8.4,auroragt:7.6,panthergt:9.2,neptunegt:9.8,royallimo:6.4,diamondgt:9.5,dragongt:9.6,novagt:10.4,moonufo:9,starshuttle:10.8,mantaship:10,starsail:8.6,galaxyacht:11}).map(([n,e])=>[n,[e,z[n].name,{unit:"m/gi\xE2y",min:.5,max:12,step:.1}]]))),re=v("nest.flight",{area:"nest",title:"T\u1ED5 \u1EA4m \xB7 Bay xa"},{near:[16,"Xe bay \u0111i xa kh\u1ECFi nh\xE0 ngo\xE0i c\xF9ng",{unit:"m",min:4,max:60}],far:[95,"Xe v\xE0 thuy\u1EC1n du h\xE0nh \u0111i xa kh\u1ECFi nh\xE0 ngo\xE0i c\xF9ng",{unit:"m",min:20,max:160}],boost:[1.6,"Xe du h\xE0nh nhanh h\u01A1n khi ra xa c\xE1c \u0111\u1EA3o",{unit:"l\u1EA7n",min:1,max:3,step:.1}]}),le=v("nest.pool",{area:"nest",title:"B\u1EC3 b\u01A1i"},{speed:[1.7,"T\u1ED1c \u0111\u1ED9 b\u01A1i",{unit:"m/gi\xE2y",min:.3,max:6,step:.1}]}),he=v("nest.moving",{area:"nest",title:"T\u1ED5 \u1EA4m \xB7 D\u1EDDi c\u1EA3 nh\xE0"},{price:[100,"Gi\xE1 d\u1EDDi nh\xE0 m\u1ED7i \xF4",{unit:"v\xE0ng",min:1}]}),se=v("nest.shine",{area:"nest",title:"N\xE2ng sao \u0111\u1ED3 trang tr\xED"},{cost:[[.4,.8],"Gi\xE1 n\xE2ng, t\xEDnh theo gi\xE1 m\xF3n \u0111\u1ED3",{unit:"l\u1EA7n",step:.1,names:["2 sao","3 sao"]}],bonus:[50,"\u0110i\u1EC3m \u1EA5m c\xFAng th\xEAm m\u1ED7i sao",{unit:"%"}]}),ce=v("nest.cosy",{area:"nest",title:"C\xE1ch t\xEDnh \u0111i\u1EC3m \u1EA5m c\xFAng"},{repeat:[60,"M\xF3n tr\xF9ng th\u1EE9 hai tr\u1EDF \u0111i \u0111\u01B0\u1EE3c t\xEDnh",{unit:"%",max:100}],set:[25,"Th\u01B0\u1EDFng khi ph\xF2ng c\xF3 5 m\xF3n c\xF9ng phong c\xE1ch",G],room:[30,"Th\u01B0\u1EDFng m\u1ED7i lo\u1EA1i ph\xF2ng \u0111\u1EE7 \u0111\u1ED3",G],skin:[4,"M\u1ED7i lo\u1EA1i gi\u1EA5y d\xE1n, s\xE0n, c\u1EEDa, m\xE1i c\xF3 gi\xE1 \u0111ang d\xF9ng",G]}),ge=[{name:"Ph\xF2ng ng\u1EE7",needs:["bed","store","light"]},{name:"Ph\xF2ng kh\xE1ch",needs:["sofa","table","light"]},{name:"B\u1EBFp",needs:["cook","sink","fridge"]},{name:"Ph\xF2ng \u0103n",needs:["table","seat","food"]},{name:"Ph\xF2ng t\u1EAFm",needs:["bath","toilet","sink"]},{name:"Ph\xF2ng l\xE0m vi\u1EC7c",needs:["table","seat","book"]},{name:"Ph\xF2ng nh\u1EA1c",needs:["music","seat","rug"]},{name:"Ph\xF2ng ch\u01A1i",needs:["play","screen","rug"]}],u=(n,e,t,o,i,r,h,s)=>({...s,who:n,name:e,size:t,needs:o,like:i,gift:r,say:h,loved:4+Math.floor(t[0]*t[1]/10),variety:7+Math.floor(t[0]*t[1]/7)}),yn=[u(1,"G\xF3c ng\u1EE7 \u0111\u1EA7u ti\xEAn",[4,4],{bed:1,light:1,rug:1},"moc","bear","Em m\u1EDBi d\u1ECDn t\u1EDBi. Cho em m\u1ED9t ch\u1ED7 ng\u1EE7 \u1EA5m nh\xE9!"),u(2,"Ph\xF2ng kh\xE1ch \u0111\xF3n b\u1EA1n",[5,4],{sofa:1,table:1,plant:1},"moc","fruit","Chi\u1EC1u nay b\u1EA1n em t\u1EDBi ch\u01A1i. C\xF3 ch\u1ED7 ng\u1ED3i l\xE0 vui r\u1ED3i!"),u(3,"B\u1EBFp nh\u1ECF th\u01A1m l\u1EEBng",[4,4],{cook:1,sink:1,fridge:1,table:1},"hien","pot","Em mu\u1ED1n n\u1EA5u canh cho c\u1EA3 nh\xE0."),u(4,"Ph\xF2ng t\u1EAFm bong b\xF3ng",[4,3],{bath:1,toilet:1,sink:1,mirror:1},"hien","duck","T\u1EAFm xong l\xE0 th\u01A1m ph\u1EE9c!"),u(5,"Ti\u1EC7m k\u1EB9o h\u1ED3ng",[5,5],{table:2,seat:3,food:2,light:1},"keo","cake","M\u1EDF ti\u1EC7m th\xF4i! C\xE0ng ng\u1ECDt ng\xE0o c\xE0ng t\u1ED1t."),u(6,"G\xF3c \u0111\u1ECDc s\xE1ch",[4,4],{book:2,seat:1,light:2,rug:1},"moc","globe","M\u1ED9t cu\u1ED1n s\xE1ch, m\u1ED9t c\u1ED1c tr\xE0, th\u1EBF l\xE0 \u0111\u1EE7."),u(7,"Qu\xE1n tr\xE0 s\xE2n nh\xE0",[6,5],{table:2,seat:4,plant:2,light:1},"viet","phich","M\u1EDDi b\xE0 con v\xE0o u\u1ED1ng ch\xE9n tr\xE0!",{yard:!0}),u(8,"Ph\xF2ng c\u1EE7a b\xE9",[5,4],{bed:1,play:3,rug:1,art:1},"keo","bunny","Em b\xE9 nh\xE0 m\xECnh th\xEDch ch\u01A1i l\u1EAFm."),u(9,"V\u01B0\u1EDDn trong nh\xE0",[5,5],{plant:6,seat:1,water:1},"xanh","succulent","Em mu\u1ED1n th\u1EE9c d\u1EADy gi\u1EEFa r\u1EEBng c\xE2y."),u(10,"Ph\xF2ng game \u0111\xEAm",[5,5],{screen:2,seat:2,light:2,play:1},"hien","lava","T\u1ED1i nay c\u1EA3 nh\xF3m thi \u0111\u1EA5u!"),u(11,"Ti\u1EC7m hoa s\u1EDBm mai",[5,4],{flower:5,table:1,light:1},"xanh","sunflower","M\u1ED7i ng\xE0y m\u1ED9t b\xF3 hoa t\u01B0\u01A1i."),u(12,"Ph\xF2ng nh\u1EA1c nh\u1ECF",[5,5],{music:2,seat:2,rug:1,light:1},"moc","radio","T\u1EADp \u0111\xE0n m\xE0 kh\xF4ng s\u1EE3 \u1ED3n h\xE0ng x\xF3m!"),u(13,"T\u1EBFt sum v\u1EA7y",[6,5],{fest:4,food:2,table:1,seat:3},"le","banhchung","N\u0103m m\u1EDBi r\u1ED3i, trang ho\xE0ng th\u1EADt \u0111\u1ECF nh\xE9!"),u(14,"Qu\xE1n c\xE0 ph\xEA g\xE1c x\xE9p",[6,5],{table:3,seat:6,light:3,food:2},"moc","coffeemaker","M\xF9i c\xE0 ph\xEA s\xE1ng l\xE0 tuy\u1EC7t nh\u1EA5t."),u(15,"\u0110\xEAm Gi\xE1ng Sinh",[6,5],{fest:5,fire:1,seat:2,rug:1},"le","snowglobe","Mong l\xE0 \xF4ng gi\xE0 Noel t\xECm th\u1EA5y nh\xE0 em."),u(16,"Ph\xF2ng ng\u1EE7 c\xF4ng ch\xFAa",[6,5],{bed:1,mirror:1,light:2,flower:2,store:2},"sang","vase","L\u1EA5p l\xE1nh m\u1ED9t ch\xFAt, \xE0 kh\xF4ng, th\u1EADt nhi\u1EC1u!"),u(17,"Nh\xE0 c\u1EE7a nh\u1EEFng b\xE9 m\xE8o",[5,5],{pet:4,rug:1,seat:1,play:2},"keo","yarn","Nh\xE0 em c\xF3 b\u1ED1n b\xE9 m\xE8o, ph\xE1 l\u1EAFm \u1EA1."),u(18,"Gian nh\xE0 qu\xEA",[7,5],{bed:1,table:1,seat:2,store:1,food:1,art:2},"viet","sencup","Nh\u1EDB nh\xE0 b\xE0 ngo\u1EA1i qu\xE1."),u(19,"L\u1EDBp h\u1ECDc vui",[7,6],{table:4,seat:4,book:2,art:2},"hien","blocks","C\xE1c b\xE9 \u01A1i, v\xE0o l\u1EDBp n\xE0o!"),u(20,"Ph\xF2ng tri\u1EC3n l\xE3m",[7,6],{art:7,light:3,seat:2},"hien","trophy","M\u1ED7i b\u1EE9c tranh c\u1EA7n m\u1ED9t kho\u1EA3ng ri\xEAng."),u(21,"Nh\xE0 h\xE0ng gia \u0111\xECnh",[8,6],{table:4,seat:8,food:4,light:3,plant:2},"moc","teaset","Cu\u1ED1i tu\u1EA7n kh\xE1ch \u0111\xF4ng k\xEDn ch\u1ED7."),u(22,"Su\u1ED1i n\u01B0\u1EDBc th\u01B0 gi\xE3n",[7,6],{bath:2,water:1,plant:4,light:3},"xanh","bonsai","Y\xEAn t\u0129nh, h\u01A1i n\u01B0\u1EDBc v\xE0 c\xE2y xanh."),u(23,"S\u1EA3nh ti\u1EC7c ho\xE0ng gia",[8,7],{table:2,seat:8,light:4,music:1,rug:2,art:3},"sang","candles","T\u1ED1i nay c\xF3 v\u0169 h\u1ED9i."),u(24,"Ng\xF4i nh\xE0 m\u01A1 \u01B0\u1EDBc",[8,7],{bed:1,sofa:1,cook:1,bath:1,plant:3,light:4,art:3},"sang","lampmoon","T\u1EA5t c\u1EA3 trong m\u1ED9t. B\u1EA1n l\xE0m \u0111\u01B0\u1EE3c m\xE0!"),...P];k("nest.jobs",{area:"nest",title:"\u0110\u01A1n kh\xE1ch \xB7 Y\xEAu c\u1EA7u",name:(n,e)=>Number(e)+1+". "+n.name},yn,{...Object.fromEntries(Object.entries(gn).map(([n,e])=>["needs."+n,["C\u1EA7n "+e,{unit:"m\xF3n",min:1,max:40}]])),...Object.fromEntries([0,1,2,3,4].map(n=>["rules."+n+".n",[e=>"Y\xEAu c\u1EA7u ri\xEAng \xB7 "+xn[e.rules[n].is]]])),loved:["M\xF3n \u0111\xFAng phong c\xE1ch cho th\xEAm sao",{unit:"m\xF3n",min:1,max:80}],variety:["M\xF3n kh\xE1c nhau cho th\xEAm sao",{unit:"m\xF3n",min:1,max:120}],limit:["S\u1EE9c ch\u1EE9a c\u1EE7a ph\xF2ng",{unit:"m\xF3n",min:20,max:200}]});export{Mn as $,S as A,$n as B,vn as C,Hn as D,oe as E,he as F,ae as G,Fn as H,Yn as I,P as J,Vn as K,On as L,an as M,Un as N,Ln as O,Pn as P,J as Q,_ as R,Z as S,en as T,tn as U,se as V,Jn as W,Wn as X,kn as Y,Sn as Z,on as _,te as a,zn as a0,hn as a1,ne as a2,_n as a3,An as b,ce as c,wn as d,E as e,Y as f,ge as g,$ as h,z as i,yn as j,gn as k,x as l,X as m,j as n,Tn as o,rn as p,ln as q,L as r,jn as s,W as t,sn as u,Gn as v,O as w,le as x,ie as y,re as z};
