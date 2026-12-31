import {numbers} from './numbers.js?v=08808a20e911';
import {walls,floors,roofs,openings,skins} from './nest-data.js?v=08808a20e911';
import {bySquare,counted,draft,encode,lotOf,placed,usedIn} from './nest-plan.js?v=08808a20e911';
// The grand homes of Tổ Ấm. One purchase brings the whole house: its plan, its
// walls, doors and roof, and the furniture that stands in it. Ids are saved in
// player profiles: never rename one.
const gold={unit:'vàng',min:1},gem={unit:'kim cương',min:1},step={unit:'cấp',min:1,max:15};
const n=numbers('nest.manors',{area:'nest',title:'Mẫu nhà trọn bộ',note:'Giá đã gồm nhà và mọi món đồ bày sẵn. Mẫu nhà cần đủ đất và số tầng, nên không mở sớm hơn cấp nhà chứa vừa nó.'},{
 kinh:[45000,'Biệt thự trong suốt',gold],kinhLevel:[5,'Biệt thự trong suốt mở ở cấp nhà',step],
 colau:[68000,'Lâu đài cổ tích',gold],colauLevel:[7,'Lâu đài cổ tích mở ở cấp nhà',step],
 phale:[1800,'Lâu đài pha lê',gem],phaleLevel:[8,'Lâu đài pha lê mở ở cấp nhà',step],
 hoanggia:[120000,'Cung điện hoàng gia',gold],hoanggiaLevel:[9,'Cung điện hoàng gia mở ở cấp nhà',step],
 nganha:[2800,'Cung điện ngân hà',gem],nganhaLevel:[10,'Cung điện ngân hà mở ở cấp nhà',step],
 longcung:[3600,'Long Cung Đại Dương',gem],longcungLevel:[11,'Long Cung Đại Dương mở ở cấp nhà',step],
 thiencung:[260000,'Thiên Cung Phượng Hoàng',gold],thiencungLevel:[12,'Thiên Cung Phượng Hoàng mở ở cấp nhà',step]
});
const find=(list,name)=>{const i=list.findIndex(q=>q?.name===name);if(i<0)throw Error('No finish '+name);return i};
const w=name=>find(walls,name),f=name=>find(floors,name),r=name=>find(roofs,name),o=name=>find(openings,name);
// Chairs around a table: [x, z, turn].
const around=(put,id,list)=>{for(const [x,z,turn] of list)put(id,x,z,turn)};
// The same piece on the left and on the right.
const pair=(put,id,x,z,turn=0,more={})=>{put(id,-x,z,turn,more);put(id,x,z,(360-turn)%360,more)};
const up=more=>({f:1,...more});
// What came along later. It belongs to the plan, and those who had the home already
// get the same pieces for their store: see `renewals` below.
const later={
 kinh:put=>{
  put('traytea',-4.7,-1.2,0,{y:.45});put('chopping',-5.2,-5.66,0,{y:.88});put('hanging',-7.3,-.7,0,{y:1.75});put('bathkit',1.3,-2.5,90,{y:1.34});put('slippers',2.6,-4.9,20);
  put('alarm',-2.25,-5.6,0,up({y:.52}));put('cushions',-3.5,-4,0,up({y:.55}));put('curtain',-7.94,-4.7,90,up({y:.3}));put('curtain',-7.94,-2.8,90,up({y:.3}));put('monstera',-5.6,-5.4,0,up())
 },
 colau:put=>{
  put('traytea',1,-3.5,0,{y:.42});put('chopping',-6.45,-4.66,0,{y:.88});put('snake',2.6,-.9);put('ficus',-2.5,.2);put('hanging',5.8,-1,0,{y:1.75});
  put('cushions',1.1,-4,0,up({y:.59}));put('alarm',-.2,-5.65,0,up({y:.52}));put('slippers',2.4,-4.3,200,up());pair(put,'curtain',1,2.94,180,up({y:.3}))
 },
 phale:put=>{
  put('rugflower',0,-3.1,0,{s:130});put('bench',0,-3.1);put('snake',-3.5,-1.6);pair(put,'armchair',1.2,1.7,200);
  put('bathkit',5.3,-3.68,0,{y:.76});put('slippers',6.7,-2.1,60);put('traytea',-5.6,-1.1,20,{y:.45});put('bookcase',-7.7,-.2,90);
  put('cushions',1.1,-4,0,up({y:.59}));put('alarm',2.4,-5.65,0,up({y:.55}))
 },
 hoanggia:put=>{
  put('rugroyal',-7,-1.6);put('ceilfan',0,-3.6,0,{y:2.24});pair(put,'chairroyal',3.4,-.9,90);pair(put,'planter',2.6,3.6);pair(put,'swords',2.9,-5.94,0,{y:1.2});
  put('chopping',-8.45,-4.66,0,{y:.88});put('traytea',7.2,.4,0,{y:.84});put('deskkit',5.3,-2.2,180,{y:.755});
  put('cushions',0,-3.95,0,up({y:.59}));put('slippers',1.4,-4.6,200,up())
 },
 nganha:put=>{
  pair(put,'lampfloor',4.4,.9);put('cloudsofa',-2.6,1.7,60);put('rugcloud',-1.6,.9);pair(put,'snake',1.7,3.5);put('coffeer',2.5,1.4);put('traytea',2.5,1.4,0,{y:.42});put('armchair',3.5,1.7,270);put('beanbag',1.4,2.3,150);
  put('deskkit',-9.6,-3.85,90,{y:.755});put('ricecook',6,-4.66,0,{y:.88});put('backpack',-6.3,-4.6);put('cushions',1,-3.9,0,up({y:.55}))
 },
 longcung:put=>{
  pair(put,'palmpot',6.4,-3.6);pair(put,'planter',3.2,4.5);pair(put,'bench',2.6,3.3,180);pair(put,'ottoman',2.2,-4.7);
  put('traytea',-3.9,2.3,90,{y:.45});put('chopping',-10.9,-3.9,0,{y:.92});put('slippers',11.5,-.6,90);put('bathkit',8.2,-5.68,0,{y:.76});put('cushions',0,-3,0,{f:2,y:.59})
 },
 thiencung:put=>{
  pair(put,'palmpot',6.4,-4.3);pair(put,'planter',3.2,3.5);pair(put,'chairroyal',2.4,2.2,90);put('ottoman',4.4,-.7);put('slippers',13.4,-1.4,90);put('bathkit',11.4,-6.68,0,{y:.76});put('cushions',0,-3,0,{f:2,y:.59})
 }
};
const plans={
 kinh:({home,room,open,put,tile,line})=>{
  const glass=w('Vách kính trong suốt'),white=w('Vôi trắng'),bath=w('Gạch men'),oak=f('Gỗ bạch dương'),deck=f('Sân gỗ'),door=o('Cửa kính khung đen'),wide=o('Cửa sổ lớn');
  room(1,-6,6,-2,f('Gạch kem'),bath,white);room(-8,-6,1,1,oak,glass,glass);line(1,-6,1,-2,white,bath);
  tile(1,-2,8,5,deck);room(-8,-6,1,-1,oak,glass,glass,1);tile(-8,-1,1,1,deck,1);
  open(-2,1,0,door);open(-1,1,0,door);open(1,-1,1,door);open(1,-4,1,o('Cửa gỗ'));open(4,-6,0,wide);open(6,-5,1,wide);open(3,-2,0,wide);
  open(-4,-1,0,door,1);open(-3,-1,0,door,1);
  put('stairs',-7.5,-3.5);put('fridge',-6.1,-5.6);put('counter',-5.2,-5.64);put('stove',-4.3,-5.64);put('countersink',-3.4,-5.64);put('counter',-2.4,-5.64);put('coffeemaker',-2.4,-5.66,0,{y:.88});
  put('island',-4.1,-4.15);put('fruit',-4.1,-4.15,0,{y:.92});for(const x of [-4.6,-3.6])put('barstool',x,-3.45,180);
  put('rugs',-4.7,-1.1,0,{s:130});put('tvstand',-4.7,-2.55);put('tv',-4.7,-2.55,0,{y:.48});put('glasstable',-4.7,-1.2);put('sofal',-4.7,.05,180);put('lamparc',-6.6,-.6,30);
  put('table4',-.9,-2.7,90);around(put,'chairpad',[[-1.65,-3.05,90],[-1.65,-2.35,90],[-.15,-3.05,270],[-.15,-2.35,270]]);put('roses',-.9,-2.7,0,{y:.75});put('pendant',-.9,-2.7,0,{y:1.9});
  put('ficus',-7.4,.3);put('monstera',.3,-5.3);
  put('bathtub',5.45,-3.9,270);put('shower',5.4,-5.4);put('toilet',3.9,-5.5);put('basin',2.6,-5.7);put('mirrorbath',2.6,-5.94,0,{y:1.15});put('towel',1.06,-5.3,90,{y:.95});put('bathshelf',1.3,-2.5,90);put('duck',5.45,-3.6,40,{y:.5});put('mat',2,-4.4);
  put('bedcloud',-3.5,-4.8,0,up());put('night',-4.75,-5.65,0,up());put('night',-2.25,-5.65,0,up());put('lampmoon',-4.75,-5.65,0,up({y:.52}));put('lampmoon',-2.25,-5.65,0,up({y:.52}));put('rugcloud',-3.5,-2.9,0,up({s:120}));
  put('wardrobe3',.62,-4.6,270,up());put('vanity',.7,-2.2,270,up());put('stool',0,-2.2,0,up());put('armchair',-6,-2,60,up());put('telescope',-1.3,-1.8,200,up());put('bookcase',-.9,-5.75,0,up());
  for(const x of [-7.2,-5.8,-1.2,.2])put('planter',x,.7,0,up());put('lounge',-6.6,-.15,90,up());
  put('wsky',4.4,3.1);put('lounge',3,-.45);put('lounge',5.4,-.45);put('umbrella',4.2,-.5);
  put('stones',-1,2.1);put('stones',-1,3.4,90);put('stones',-1,4.7);put('stones',-1,6);put('postlamp',-2.2,3.2);put('postlamp',.3,5.4);put('palm',-7.6,5.4);put('palm',7.6,6.4);put('sakura',-5.2,4);put('flowerbed',-5,2.1);put('flowerbed',-7,2.1);put('hedge',2,6.6);put('hedge',3,6.6);put('hedge',4,6.6);put('bush',5.2,6.5);
  home.roof=[r('Mái kính bay'),10]
 },
 colau:({home,room,open,put})=>{
  const stone=w('Đá lâu đài leo hồng'),pink=w('Hoa nhí'),cream=w('Phào chỉ'),oak=f('Xương cá'),door=o('Cửa lâu đài'),vault=o('Cửa sổ vòm'),heart=o('Cửa sổ trái tim');
  room(-8,-5,-3,1,f('Bàn cờ hồng'),pink,stone);room(3,-5,8,1,f('Thảm hồng'),pink,stone);room(-3,-6,3,3,oak,cream,stone);room(-3,-6,3,3,oak,cream,stone,1);
  open(-1,3,0,door);open(0,3,0,door);for(const x of [-3,2])open(x,3,0,vault);for(const x of [-7,-5,4,6])open(x,1,0,vault);for(const z of [-4,-2])for(const x of [-8,8])open(x,z,1,vault);for(const x of [-6,5])open(x,-5,0,heart);
  open(-3,-1,1,o('Lối đi'));open(3,-1,1,o('Lối đi'));for(const x of [-2,-1,0,1])open(x,3,0,vault,1);for(const z of [-1,1])for(const x of [-3,3])open(x,z,1,heart,1);open(1,-6,0,heart,1);
  put('stairs',-2.5,-3.5);put('rugrun',0,.9,90);put('fireplace',.7,-5.7);put('portrait',.7,-5.93,0,{y:1.4});put('royalsofa',2.5,-3.4,270);put('rugflower',1,-3.5);put('coffeer',1,-3.5);put('teaset',1,-3.5,0,{y:.42});put('armchair',-.7,-3.6,90);put('clockbig',2.6,1.9,270);put('chandelier',0,.4,0,{y:1.7});put('roses',1,-5.7,0,{y:1.25,s:80});pair(put,'topiary',2.4,2.4,0,{s:80});
  put('stovewood',-7.47,-4.6);put('counter',-6.45,-4.64);put('countersink',-5.5,-4.64);put('counter',-4.5,-4.64);put('fridgeretro',-3.5,-4.6);put('bread',-4.5,-4.66,0,{y:.88});put('tableround',-5.6,-1.4);around(put,'chairpad',[[-6.5,-1.4,90],[-4.7,-1.4,270],[-5.6,-2.3,0],[-5.6,-.5,180]]);put('cake',-5.6,-1.4,0,{y:.75});put('pendant',-5.6,-1.4,0,{y:1.9});put('cabinet',-7.75,-1.2,90);
  put('piano',5.5,-4.6);put('stool',5.5,-3.85);put('bookcase',3.9,-4.75);put('bookcase',7.2,-4.75);put('tent',7,-.1,220);put('rugheart',5.6,-1.6,0,{s:120});put('bear',6.2,-2.2,330);put('bunny',5,-1.2,40);put('toybox',7.7,-2.3,270);put('beanbag',4.3,0,140);put('paperlamp',5.6,-1.8,0,{y:1.95});
  put('bedroyal',1.1,-4.8,0,up());put('night',-.2,-5.7,0,up());put('night',2.4,-5.7,0,up());put('lampmush',2.4,-5.7,0,up({y:.52}));put('vanityroyal',2.7,-1.4,270,up());put('stool',2,-1.4,0,up());put('wardrobe',2.65,1.5,270,up());put('rugcloud',.6,-1.2,0,up());put('chandelier',.3,.4,0,up({y:1.7}));put('cattree',-2.5,2.4,0,up());put('petbed',-1.4,2.4,0,up());put('beanbag',-2.4,.4,90,up());put('mirrorfloor',-2.6,-.7,90,up());
  put('fountain',0,6.2);pair(put,'topiary',1.9,4.1);pair(put,'flowerround',4.6,3.6);pair(put,'sakura',9.6,4.6);pair(put,'postlamp',2.4,7.6);pair(put,'postlamp',6,3.3);put('gate',0,8.7);put('swing',7.4,5.6,340);pair(put,'flowerbed',6.5,2);put('mailbox',1.3,8.6);put('benchout',-6.4,6,20);
  home.roof=[r('Mái tháp cổ tích'),3]
 },
 phale:({home,room,open,put})=>{
  const ice=w('Vách pha lê'),floor=f('Băng xanh'),marble=f('Cẩm thạch trắng'),door=o('Cửa pha lê'),vault=o('Cửa sổ vòm');
  room(-8,-4,-4,1,marble,ice,ice);room(4,-4,8,1,marble,ice,ice);room(-4,-6,4,3,floor,ice,ice);room(-3,-6,3,2,floor,ice,ice,1);
  open(-1,3,0,door);open(0,3,0,door);open(-4,-1,1,door);open(4,-1,1,door);for(const x of [-3,2])open(x,3,0,vault);for(const x of [-7,-6,5,6])open(x,1,0,vault);for(const x of [-8,8])for(const z of [-3,-1])open(x,z,1,vault);for(const x of [-2,1])open(x,2,0,vault,1);open(1,-6,0,vault,1);
  put('stairs',-2.5,-3.5);put('fountain',0,-.3,0,{s:85});put('grand',2.6,-4.6,200);put('stool',2.1,-3.1);put('mirrorsun',0,-5.93,0,{y:1.3});put('console',0,-5.75);put('candles',-.35,-5.75,0,{y:.8});put('candles',.35,-5.75,0,{y:.8});put('chandelier',0,1.9,0,{y:1.7});put('chandelier',.6,-3.6,0,{y:1.7});pair(put,'sofa2',3.4,1.6,90);put('snowman',-3.4,-5.3,30);
  put('fishtank',-6,-3.65);put('sofa3',-6,.4,180);put('rugs',-6,-1.2);put('glasstable',-6,-1.1);put('snowglobe',-6,-1.1,0,{y:.42});put('armchair',-7.4,-1.8,60);put('monstera',-4.6,-3.4);
  put('clawtub',7.4,-1.6,90);put('shower',7.3,-3.4);put('vanityroyal',5.3,-3.72);put('basin',4.3,-2.6,90);put('towel',7.94,.3,270,{y:.95});put('toilet',4.5,.4,180);put('rugr',5.8,-1.3,0,{s:80});put('candles',6.4,.6);
  put('bedroyal',1.1,-4.8,0,up({c:7}));put('night',-.2,-5.7,0,up());put('night',2.4,-5.7,0,up());put('lampmoon',-.2,-5.7,0,up({y:.52}));put('lampmoon',2.4,-5.7,0,up({y:.52}));put('wardrobe3',2.65,-.2,270,up());put('lamparc',-2.4,-1.3,60,up());put('mirrorfloor',-2.5,1.3,140,up());put('rugcloud',.7,-1.4,0,up({s:120}));put('armchair',-2.3,-.2,90,up());put('chandelier',.4,-.4,0,up({y:1.7}));put('recorder',2.5,1.4,270,up());
  put('pond',0,6.4,0,{s:120});pair(put,'ystreet',2.2,4.7);pair(put,'ybells',3.6,4.4);pair(put,'pine',10.4,4.6);pair(put,'pine',9.2,7.6);pair(put,'ybells',6.2,3.2);pair(put,'reindeer',5.4,6.4,20);pair(put,'topiary',7.6,4.8);
  home.roof=[r('Mái tháp pha lê'),6]
 },
 hoanggia:({home,room,open,put,line})=>{
  const court=w('Cẩm thạch hoàng cung'),red=w('Hoa văn hoàng gia'),green=w('Lục bảo hoàng gia'),marble=f('Cẩm thạch trắng'),dark=f('Cẩm thạch đen'),door=o('Cửa vàng hoàng cung'),win=o('Cửa sổ vòm dát vàng');
  room(-10,-5,-4,2,f('Bàn cờ'),green,court);room(4,-5,10,2,dark,red,court);room(-4,-6,4,4,marble,court,court);room(-4,-6,4,4,f('Xương cá'),red,court,1);line(-4,0,4,0,red,red,1);
  open(-1,4,0,door);open(0,4,0,door);open(-4,-1,1,door);open(4,-1,1,door);for(const x of [-3,2])open(x,4,0,win);for(const x of [-9,-7,-5,4,6,8])open(x,2,0,win);for(const x of [-10,10])for(const z of [-4,-2,0])open(x,z,1,win);for(const x of [-3,-1,0,2])open(x,4,0,win,1);for(const x of [-4,4])for(const z of [-2,1,2])open(x,z,1,win,1);open(-1,0,0,door,1);
  pair(put,'stairs',3.5,-3.5);put('rugroyal',0,-3.3);put('royalsofa',0,-5.45);put('portrait',0,-5.93,0,{y:1.35});pair(put,'chairroyal',1.55,-4.3,70);put('coffee',0,-3.6);put('trophy',0,-3.6,0,{y:.42});pair(put,'clockbig',1.75,-5.75);put('rugrun',0,1.6,90);put('rugrun',0,-.6,90);pair(put,'topiary',2.2,2.9);put('chandelier',0,1.7,0,{y:1.7});put('chandelier',0,-2,0,{y:1.7});pair(put,'swords',3.92,1.6,90,{y:1.2});pair(put,'console',3.75,.9,90);
  put('tableroyal',-7,-1.6);around(put,'chairroyal',[[-7.8,-2.45,0],[-7,-2.45,0],[-6.2,-2.45,0],[-7.8,-.75,180],[-7,-.75,180],[-6.2,-.75,180]]);put('candles',-7.5,-1.6,0,{y:.78});put('candles',-6.5,-1.6,0,{y:.78});put('roses',-7,-1.6,0,{y:.78});put('chandelier',-7,-1.6,0,{y:1.7});
  put('stovewood',-9.47,-4.6);put('counter',-8.45,-4.64);put('countersink',-7.5,-4.64);put('counter',-6.5,-4.64);put('fridge',-5.55,-4.6);put('coffeemaker',-6.5,-4.66,0,{y:.88});put('cabinet',-9.72,-.6,90);put('vase',-8.5,-4.64,0,{y:.88});
  put('grand',8.6,-3.6,300);put('stool',7.35,-2.9);put('recorder',9.6,-1,270);put('bookcase',5,-4.75);put('bookcase',6.2,-4.75);put('globe',5.6,-2.2,0,{y:.76});put('desk',5.6,-2.2,180);put('chairroyal',5.6,-3,0);put('pooltable',7.2,.4);put('chandelier',7.2,-1.4,0,{y:1.7});put('portrait',7.6,-4.93,0,{y:1.2});put('rugroyal',7.4,-1.6,90,{s:80});
  put('bedroyal',0,-4.7,0,up());pair(put,'night',1.35,-5.65,0,up());pair(put,'lamptable',1.35,-5.65,0,up({y:.52}));put('bench',0,-3.2,180,up());put('rugroyal',0,-2.9,0,up());put('chandelier',0,-2.6,0,up({y:1.7}));pair(put,'sconce',1.9,-5.94,0,up({y:1.55}));pair(put,'mirrorsun',2.6,-.06,180,up({y:1.2}));
  put('clawtub',3.3,2.2,90,up());put('vanityroyal',3.72,.75,270,up());put('basin',2.5,3.7,180,up());put('wardrobe3',-3.65,1.4,90,up());put('royalsofa',-2.6,3.5,180,up());put('rugr',-1.8,1.9,0,up());put('toilet',1.5,3.6,180,up());put('fireplace',2,.35,0,up());put('chandelier',0,2,0,up({y:1.7}));
  put('fountain',0,7.6,0,{s:120});pair(put,'topiary',2.2,5.2);pair(put,'topiary',2.2,9.6);pair(put,'flowerround',4.8,5.4);pair(put,'flowerround',4.8,8.6);pair(put,'postlamp',3.2,7);pair(put,'postlamp',7,4.3);pair(put,'benchout',7.4,7.4,20);for(let i=0;i<5;i++)pair(put,'hedge',6.2+i,10.2);for(let i=0;i<4;i++)pair(put,'flowerbed',5+i*1.6,3);pair(put,'sakura',11.6,6.2);
  home.roof=[r('Mái vòm hoàng cung'),3]
 },
 nganha:({home,room,open,put,line})=>{
  const sky=w('Đá đêm sao vàng'),glass=f('Kính sao'),dark=f('Cẩm thạch đen'),door=o('Cửa trăng sao'),win=o('Cửa sổ tinh tú');
  room(-10,-5,-5,1,dark,sky,sky);room(5,-5,10,1,dark,sky,sky);room(-5,-7,5,4,glass,sky,sky);room(-4,-6,4,2,glass,sky,sky,1);
  open(-1,4,0,door);open(0,4,0,door);open(-5,-2,1,door);open(5,-2,1,door);for(const x of [-4,-3,2,3])open(x,4,0,win);for(const x of [-9,-7,6,8])open(x,1,0,win);for(const x of [-10,10])for(const z of [-4,-2])open(x,z,1,win);for(const x of [-3,-1,0,2])open(x,2,0,win,1);for(const x of [-4,4])for(const z of [-2,0])open(x,z,1,win,1);
  put('stairs',-3.5,-3.5);put('zrug',0,-.4,0,{s:140});put('telescope',0,-.4,160,{s:130});put('zmoon',0,2.4,0,{y:1.4});put('zmoon',1.4,-4,0,{y:1.4});put('sofal',2.9,-5.6);put('glasstable',2.7,-3.9);put('lava',2.5,-3.9,0,{y:.42});put('lampmoon',3,-3.9,0,{y:.42});put('bookcase',-1.6,-6.75);put('bookcase',-.4,-6.75);pair(put,'planter',4.7,2.2,90);put('globe',-4.4,3.3,0,{s:180});put('rocket',4.4,3.3,0,{s:140});
  put('deskgame',-7.5,-4.6);put('chairdesk',-7.5,-3.8,180);put('computer',-9.5,-3.4,90,{y:.76});put('desk',-9.6,-3.4,90);put('chairdesk',-8.8,-3.4,270);put('arcade',-9.5,-.9,90);put('arcade',-9.5,.1,90);put('treadmill',-6.2,-.3,180);put('neon',-7.5,-4.94,0,{y:1.6});put('zmoon',-7.5,-1.6,0,{y:1.4});put('rugr',-7.8,-1.4);put('beanbag',-7.8,-.2,180);
  put('counter',6,-4.64);put('countersink',7,-4.64);put('stove',7.9,-4.64);put('fridge',8.68,-4.6);put('cabinet',9.72,-1.6,270);put('island',7.5,-3.1);put('barstool',7,-2.4,180);put('barstool',8,-2.4,180);put('table4',7.6,-.7);around(put,'chairpad',[[7.1,-1.35,0],[8.1,-1.35,0],[7.1,-.05,180],[8.1,-.05,180]]);put('zmoon',7.6,-.8,0,{y:1.4});put('coffeemaker',6,-4.66,0,{y:.88});
  put('bedcloud',1,-4.7,0,up({c:8}));put('night',-.3,-5.65,0,up());put('night',2.3,-5.65,0,up());put('lampmoon',-.3,-5.65,0,up({y:.52}));put('lampmoon',2.3,-5.65,0,up({y:.52}));put('zrug',.8,-2.4,0,up());put('wardrobe3',3.65,-3.6,270,up());put('vanity',3.7,-.4,270,up());put('stool',3,-.4,0,up());put('telescope',-.4,1.1,190,up());put('zmoon',.6,-1.4,0,up({y:1.4}));put('clawtub',-3.3,.4,90,up());put('basin',-1.9,1.7,180,up());put('toilet',2.4,1.5,180,up());put('candles',-3.6,1.6,0,up());
  for(let i=0;i<2;i++)put('ymoonway',0,5.7+i*2.4);pair(put,'ystreet',1.8,5.4);pair(put,'ystreet',1.8,9);pair(put,'ybells',3.4,5.4);pair(put,'yshroom',5.6,6.4);pair(put,'ybells',7.6,4.2);pair(put,'ystring',7.6,8.4);pair(put,'benchout',7.6,7.6,180);pair(put,'ywillow',11.6,5);pair(put,'ybells',10,8.6);put('fountain',-4.6,9);put('yshroom',4.6,9.2);
  home.roof=[r('Mái thiên văn'),3]
 },
 longcung:({home,room,open,put})=>{
  const shell=w('Khảm xà cừ long cung'),wave=f('Sàn sóng ngọc trai'),marble=f('Cẩm thạch trắng'),door=o('Cửa vỏ sò ngọc trai'),win=o('Cửa sổ đáy biển');
  room(-13,-6,-7,2,marble,shell,shell);room(7,-6,13,2,marble,shell,shell);room(-7,-9,7,5,wave,shell,shell);room(-5,-7,5,3,wave,shell,shell,1);room(-3,-5,3,1,wave,shell,shell,2);
  open(-1,5,0,door);open(0,5,0,door);open(-7,-2,1,door);open(7,-2,1,door);for(const x of [-6,-4,-3,2,3,5])open(x,5,0,win);for(const x of [-12,-10,-8,7,9,11])open(x,2,0,win);for(const x of [-13,13])for(const z of [-5,-3,-1])open(x,z,1,win);for(const x of [-5,-2,1,4])open(x,-9,0,win);
  for(const x of [-4,-2,-1,0,1,3])open(x,3,0,win,1);for(const x of [-5,5])for(const z of [-6,-1,1])open(x,z,1,win,1);for(const x of [-3,2])open(x,-7,0,win,1);for(const x of [-2,-1,0,1])open(x,1,0,win,2);for(const x of [-3,3])for(const z of [-4,-2])open(x,z,1,win,2);
  pair(put,'stairroyal',3.5,-3.5);put('fountain',0,1.3,0,{s:120});put('rugroyal',0,-5.6,0,{s:120});put('royalsofa',0,-8.4,0,{s:120});pair(put,'chairroyal',1.75,-7,60);put('coffee',0,-6.6);put('trophy',0,-6.6,0,{y:.42});pair(put,'fishtank',2.6,-8.68);pair(put,'fishtank',5.2,-8.68);pair(put,'ystreet',1.6,-3.2);pair(put,'ybells',1.9,4.2);
  put('sofal',-5.2,2.4,90);put('rugr',-4.4,1.9);put('glasstable',-3.9,1.9,90);put('aquarium',-3.9,1.9,90,{y:.42});put('armchair',-4.3,.2,20);put('lamparc',-6.3,.3,40);put('grand',5.2,2.2,300);put('stool',4,2.9);put('recorder',6.6,4.2,270);put('planter',6.7,.2,90);pair(put,'cabinet',6.7,-6,90);pair(put,'topiary',6.3,-7.8);
  for(const [x,z] of [[0,3.3],[0,-1.4],[-4.6,1.6],[4.6,1.6],[-4.8,-5.8],[4.8,-5.8]])put('chandelier',x,z,0,{y:1.7});pair(put,'sconce',6.94,-1,90,{y:1.55});
  put('fridge',-12.55,-5.6);put('counter',-11.6,-5.64);put('countersink',-10.6,-5.64);put('stovewood',-9.6,-5.6);put('counter',-8.6,-5.64);put('coffeemaker',-8.6,-5.66,0,{y:.88});put('bread',-11.6,-5.66,0,{y:.88});put('island',-10.4,-3.9);put('fruit',-10.4,-3.9,0,{y:.92});put('barstool',-10.9,-3.2,180);put('barstool',-9.9,-3.2,180);
  put('tableroyal',-10.4,-.5);around(put,'chairroyal',[[-11.2,-1.35,0],[-10.4,-1.35,0],[-9.6,-1.35,0],[-11.2,.35,180],[-10.4,.35,180],[-9.6,.35,180]]);put('candles',-10.9,-.5,0,{y:.78});put('candles',-9.9,-.5,0,{y:.78});put('roses',-10.4,-.5,0,{y:.78});put('chandelier',-10.4,-.5,0,{y:1.7});put('chandelier',-10.4,-3.8,0,{y:1.7});
  put('jacuzzi',10.2,-4.2);put('clawtub',12.4,-.8,90);put('shower',12.4,-5.4);put('vanityroyal',8.2,-5.72);put('basin',7.35,-4.4,90);put('toilet',7.8,1.5,180);put('palmpot',12.3,1.2);put('monstera',8.1,-3);put('rugr',10.3,-.6);put('lounge',10.2,.6,90);put('towel',7.06,-.6,90,{y:.95});put('duck',12.4,-.5,20,{y:.62});put('chandelier',10.2,-1.4,0,{y:1.7});put('candles',11.8,-4.9);
  put('stairroyal',2.5,-1.5,0,{f:1});for(const x of [-1.8,-.6,.6,1.8])put('bookcase',x,-6.75,0,up());pair(put,'fishtank',4.65,1.7,90,up());put('desk',0,-5,180,up());put('chairroyal',0,-5.8,0,up());put('globe',-.4,-5,0,up({y:.76}));put('lamptable',.45,-5,0,up({y:.76}));put('telescope',-4,-6,150,up());put('piano',-1.6,-2.2,90,up());put('stool',-.85,-2.2,0,up());
  put('cloudsofa',-2.6,1.1,90,up());put('rugcloud',-1.2,1.1,90,up());put('coffeer',-1.2,1.1,0,up());put('aquarium',-1.2,1.1,0,up({y:.42}));put('cloudsofa',.6,2.3,180,up());put('beanbag',3.6,2.2,200,up());pair(put,'snake',4.6,-6.6,0,up());put('chandelier',-1.2,.8,0,up({y:1.7}));put('chandelier',0,-4.6,0,up({y:1.7}));pair(put,'mirrorsun',4.94,-4.5,90,up({y:1.2}));
  put('bedroyal',0,-3.7,0,{f:2,c:6});pair(put,'night',1.4,-4.65,0,{f:2});pair(put,'lampmoon',1.4,-4.65,0,{f:2,y:.52});put('rugr',0,-1.4,0,{f:2});put('vanityroyal',-2.65,-.7,90,{f:2});put('stool',-1.9,-.7,0,{f:2});put('wardrobe3',-1.1,.65,180,{f:2});put('armchair',-2.3,.4,120,{f:2});put('chandelier',0,-1.3,0,{f:2,y:1.7});
  for(let i=0;i<3;i++)put('ymoonway',0,6.7+i*2.4);pair(put,'ystreet',1.9,6.6);pair(put,'ystreet',1.9,10.6);pair(put,'ybells',3.3,8.6);pair(put,'yshroom',5.2,10.6);pair(put,'pond',10.8,6.6,0,{s:130});pair(put,'ybells',9,4.2);pair(put,'ybells',12.4,4.4);pair(put,'palm',14.4,9.6);pair(put,'palm',14.6,3);pair(put,'benchout',8.4,10.8,160);pair(put,'flowerround',11.6,10.8);pair(put,'ystreet',12.4,8.8);pair(put,'topiary',3,12);
  home.roof=[r('Mái vảy rồng biển'),4]
 },
 thiencung:({home,room,open,put})=>{
  const jade=w('Bạch ngọc phượng hoàng'),lotus=f('Sàn sen lửa'),dark=f('Cẩm thạch đen'),door=o('Cửa phượng hoàng'),win=o('Cửa sổ nguyệt đăng'),way=o('Lối đi');
  for(const s of [-1,1]){const box=(x1,z1,x2,z2,...rest)=>room(s<0?-x2:x1,z1,s<0?-x1:x2,z2,...rest);box(9,-7,15,0,dark,jade,jade);box(7,-4,9,-1,lotus,jade,jade);box(10,-6,14,-1,lotus,jade,jade,1)}
  room(-7,-9,7,4,lotus,jade,jade);room(-5,-7,5,2,lotus,jade,jade,1);room(-3,-5,3,0,lotus,jade,jade,2);
  open(-1,4,0,door);open(0,4,0,door);for(const x of [-6,-4,-3,2,3,5])open(x,4,0,win);for(const x of [-7,7])for(const z of [-3,-2])open(x,z,1,way);for(const x of [-9,9])for(const z of [-3,-2])open(x,z,1,way);for(const x of [-8,7])open(x,-1,0,win);
  for(const x of [-14,-12,-10,9,11,13])open(x,0,0,win);for(const x of [-15,15])for(const z of [-6,-4,-2])open(x,z,1,win);for(const x of [-5,-2,1,4])open(x,-9,0,win);for(const x of [-13,-12,11,12])open(x,-1,0,win,1);for(const x of [-14,14])for(const z of [-5,-3])open(x,z,1,win,1);
  for(const x of [-4,-2,-1,0,1,3])open(x,2,0,win,1);for(const x of [-5,5])for(const z of [-6,-1,0])open(x,z,1,win,1);for(const x of [-2,-1,0,1])open(x,0,0,win,2);for(const x of [-3,3])for(const z of [-4,-2])open(x,z,1,win,2);
  pair(put,'stairroyal',3.5,-3.5);put('rugroyal',0,-6,0,{s:130});put('royalsofa',0,-8.4,0,{s:130});pair(put,'chairroyal',1.9,-7.1,60);put('coffee',0,-6.6);put('candles',-.25,-6.6,0,{y:.42});put('candles',.25,-6.6,0,{y:.42});pair(put,'clockbig',2,-8.75);pair(put,'fireplace',5,-8.7);pair(put,'rugbear',5,-7.1,0);put('rugrun',0,2.3,90);put('rugrun',0,-.7,90);pair(put,'mai',1.9,3.2);pair(put,'dao',6.2,3.2);
  put('sap',-4.9,.8);put('teaset',-4.9,.8,0,{y:.45});put('armchair',-4.9,2.4,180);put('tuche',-6.7,.6,90);put('screen',-4.9,-.7);put('grand',4.9,1.2,300);put('stool',3.7,1.9);put('recorder',6.6,-.4,270);pair(put,'console',6.75,-5.6,90);pair(put,'vase',6.75,-5.6,0,{y:.8});
  for(const [x,z] of [[0,2],[0,-1.8],[0,-6],[-4.9,.8],[4.9,.8],[-5,-6.6],[5,-6.6],[-8,-2.5],[8,-2.5]])put('chandelier',x,z,0,{y:1.7});pair(put,'swords',6.94,-7.4,90,{y:1.2});pair(put,'longden',1.9,.4,0,{y:1.8});
  put('stairroyal',-10.5,-3.5);put('stovewood',-14.47,-6.6);put('counter',-13.4,-6.64);put('countersink',-12.4,-6.64);put('counter',-11.4,-6.64);put('fridgeretro',-9.5,-6.6);put('bread',-11.4,-6.66,0,{y:.88});put('pot',-13.4,-6.66,0,{y:.88});put('tableroyal',-13,-3.2,90);around(put,'chairroyal',[[-13.85,-4,90],[-13.85,-3.2,90],[-13.85,-2.4,90],[-12.15,-4,270],[-12.15,-3.2,270],[-12.15,-2.4,270]]);put('roses',-13,-3.2,0,{y:.78});put('nguqua',-13,-4,0,{y:.78});put('chandelier',-13,-3.2,0,{y:1.7});put('ficus',-14.4,-.6);
  put('stairroyal',10.5,-3.5);put('jacuzzi',13.4,-5.4);put('clawtub',14.4,-1.6,90);put('vanityroyal',11.4,-6.72);put('basin',10.2,-6.7);put('toilet',9.5,-6.5);put('shower',12.3,-.6);put('palmpot',9.7,-.6);put('rugr',12.9,-2.6);put('towel',14.94,-2.5,270,{y:.95});put('candles',12.2,-6.6);put('chandelier',12.9,-2.6,0,{y:1.7});
  put('drums',-12.6,-5.2,20,up());put('guitar',-11.4,-5.5,0,up());put('piano',-13.6,-2.5,90,up());put('stool',-12.9,-2.5,0,up());put('chandelier',-12,-3.4,0,up({y:1.7}));put('telescope',12.6,-1.9,200,up({s:120}));put('bookcase',13,-5.75,0,up());put('bookcase',11.8,-5.75,0,up());put('beanbag',13.2,-3.6,300,up());put('rugr',12.6,-3.4,0,up());put('chandelier',12.4,-3.4,0,up({y:1.7}));
  put('stairroyal',2.5,-2.5,0,{f:1});for(const x of [-1.8,-.6,.6,1.8])put('bookcase',x,-6.75,0,up());put('desk',0,-5.2,180,up());put('chairroyal',0,-6,0,up());put('globe',-.4,-5.2,0,up({y:.76}));put('trophy',.4,-5.2,0,up({y:.76}));put('pooltable',-.6,-2.4,0,up());put('royalsofa',-3.2,1.5,180,up());put('royalsofa',3.2,1.5,180,up());put('rugroyal',0,.5,0,up());put('coffeer',0,.5,0,up());put('teaset',0,.5,0,up({y:.42}));pair(put,'cabinet',4.72,-5.4,90,up());pair(put,'lamparc',4.2,.3,60,up());for(const z of [.4,-2.6,-5.2])put('chandelier',0,z,0,up({y:1.7}));
  put('bedroyal',0,-3.7,0,{f:2,c:3});pair(put,'night',1.4,-4.65,0,{f:2});pair(put,'lamptable',1.4,-4.65,0,{f:2,y:.52});put('rugroyal',0,-1.5,0,{f:2,s:80});put('vanityroyal',-2.65,-1.2,90,{f:2});put('stool',-1.9,-1.2,0,{f:2});put('wardrobe3',-1,-.38,180,{f:2});put('chandelier',0,-1.6,0,{f:2,y:1.7});pair(put,'sconce',1,-4.94,0,{f:2,y:1.9});
  for(let i=0;i<3;i++)put('ymoonway',0,5.6+i*2.4,0);put('fountain',-6.2,8.6,0,{s:130});put('fountain',6.2,8.6,0,{s:130});pair(put,'ystreet',1.8,5.6);pair(put,'ystreet',1.8,9.6);pair(put,'topiary',1.9,7.6);pair(put,'mai',3.6,5.4,0,{s:120});pair(put,'dao',8.6,5.4,0,{s:120});pair(put,'flowerround',3.6,10.8);pair(put,'flowerround',8.8,10.8);pair(put,'ywish',12.6,8.6);pair(put,'postlamp',10.2,7.6);pair(put,'ybells',11,3);pair(put,'ybells',13.6,3);pair(put,'benchout',6.2,11.6,180);pair(put,'sakura',15,3.6);pair(put,'flowerbed',12,1.6);pair(put,'ystring',5.2,12.8);
  home.roof=[r('Mái ngói phượng hoàng'),0]
 }
};
// Homes that got a better piece after somebody bought them: the old piece, the new
// one, and what makes room for it, each as [id, x, z, turn]. nest-renewal.js gives
// it to the owners once. Never take a line away, or the server forgets who has it.
const givenBy=draw=>{const out={};draw(id=>{out[id]=(out[id]||0)+1});return out};
export const renewals={
 kinh:{home:'kinh',gives:{wsky:1},old:['pool',4,1],fresh:['wsky',4.4,3.1],moves:[[['lounge',7,.2,270],['lounge',3,-.45]],[['lounge',7,1.5,270],['lounge',5.4,-.45]],[['umbrella',7,3.1],['umbrella',4.2,-.5]]]},
 // The pieces of daily life that came in one go for all seven homes.
 ...Object.fromEntries(Object.entries(later).map(([home,draw])=>[home+'-song',{home,gives:givenBy(draw)}]))
};
export const laterFor=home=>Object.keys(renewals).filter(k=>renewals[k].home===home);
const said={
 kinh:['Biệt thự trong suốt','Hai tầng vách kính, mái kính bay, hồ vô cực bơi được và sân gỗ. Đứng đâu cũng thấy trời.'],
 colau:['Lâu đài cổ tích','Tháp mái nhọn cắm cờ, tường đá leo hoa hồng, phòng ngủ công chúa.'],
 phale:['Lâu đài pha lê','Tường, tháp và mái mài từ pha lê, ánh lên bảy sắc khi bạn xoay góc nhìn.'],
 hoanggia:['Cung điện hoàng gia','Vòm lớn dát vàng, cẩm thạch, cầu thang đôi, phòng tiệc và phòng nhạc.'],
 nganha:['Cung điện ngân hà','Tháp đêm mang các hành tinh, vòng thiên văn vàng, sàn kính đầy sao.'],
 longcung:['Long Cung Đại Dương','Ba tầng khảm xà cừ, rồng vàng canh viên ngọc trai trên đỉnh, cá heo bay quanh tháp, thác nước và sứa phát sáng.'],
 thiencung:['Thiên Cung Phượng Hoàng','Điện ngọc ba tầng mái lửa, hai lầu phụ, phượng hoàng vỗ cánh trước vầng mặt trời, đèn trời bay lên cả đêm.']
};
const made=new Map();
// Everything one house brings, worked out the first time somebody asks.
function build(id){
 if(made.has(id))return made.get(id);
 const home=draft(o=>{plans[id](o);later[id](o.put)}),plan=encode(home),worn=new Set(['r'+home.roof[0]]);let x=0,z=0,high=0;
 home.floors.forEach((q,i)=>{for(const t of q.tiles.values()){high=Math.max(high,i+1);x=Math.max(x,-t.x,t.x+1);z=Math.max(z,-t.z,t.z+1);worn.add('f'+t.id)}for(const v of q.walls.values()){worn.add('w'+v.a);worn.add('w'+v.b);if(v.o)worn.add('o'+v.o)}});
 for(const it of home.items){x=Math.max(x,Math.abs(it.x));z=Math.max(z,Math.abs(it.z))}
 const made1={plan,own:placed(home),skins:[...worn].filter(k=>skins[k[0]][k.slice(1)].price>0),counts:Object.fromEntries(Object.entries(usedIn(plan)).filter(([k])=>counted(k)&&!bySquare(k))),w:x,d:z,floors:high,count:home.items.length};
 made.set(id,made1);return made1
}
const fits=(b,lot)=>lot.w/2>=b.w&&lot.d/2>=b.d&&lot.full>=b.floors&&lot.room>=b.count;
const gemmed=new Set(['phale','nganha','longcung']);
export const manors=Object.fromEntries(Object.entries(said).map(([id,[name,say]])=>[id,{
 id,name,say,get [gemmed.has(id)?'gems':'price'](){return n[id]},
 get plan(){return build(id).plan},get own(){return build(id).own},get counts(){return build(id).counts},get skins(){return build(id).skins},get count(){return build(id).count},get floors(){return build(id).floors},
 // Never before the land can hold it, whatever the admin page says.
 get level(){for(let l=n[id+'Level'];l<=15;l++)if(fits(build(id),lotOf(l)))return l;return 15}
}]));
export const isManor=id=>typeof id==='string'&&Object.hasOwn(manors,id);
