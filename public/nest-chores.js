// The quiet things to do at home: read at the bookcase, wash up, water a plant,
// play the piano. nest-play.js bends the player, nest-props.js puts something in
// their hand, nest-work.js finds the place to stand and nest-magic.js lets water, notes or hearts fly.
//
// say: what the button beside the piece says · arms: the gesture · sound: heard
// once a round · every: least seconds of one round, twice that at most · prop: what the hand holds · show:
// what flies up · top: how high the hands work, when that is not its top · hold: the piece itself is picked up · end: the way out · at: a place inside the piece, else the player
// stands in front of it.
const blue=[0x7fd0ff,0xdff4ff],rose=[0xff5f97,0xffa9cf,0xffe0ee],sun=[0xffd34d,0xffa726,0xfff3b0],bright=[0xff5f7d,0xffa22f,0xffd34d,0x3fcf7a,0x35b6f0,0xa35cf0];
const fly=(kind,colors,shape,n)=>({kind,colors,shape,n});
const drops=[fly('fall',blue,'drop',9)],hearts=[fly('rise',rose,'heart',6)],notes=[fly('rise',bright,'note',5)],steam=[fly('mist',[0xffffff],undefined,4)],petals=[fly('fall',rose,'petal',16)],paper=[fly('pop',bright,'paper',14)],glint=[fly('pop',sun,undefined,7)];
const chore=(say,arms,sound,o={})=>({do:'use',say,arms,sound,end:'Xong',...o});
const read=()=>chore('Đọc sách','read','fx:paper',{prop:'book',end:'Cất sách',every:4.5}),tidy=(say='Sắp xếp đồ')=>chore(say,'pull','fx:cloth',{every:3.4});
const water=()=>chore('Tưới cây','pour','water',{prop:'can',show:drops,end:'Cất bình tưới'}),mirror=()=>chore('Soi gương','groom','fx:hair',{prop:'comb',show:glint,every:4});
const drink=(say,o={})=>chore(say,'sip','fx:gulp',{prop:'cup',show:steam,every:4,...o}),eat=(say,o={})=>chore(say,'sip','fx:eat',{prop:'spoon',every:3,...o});
const keys=(sound,o={})=>chore('Đánh đàn','keys',sound,{show:notes,end:'Thôi đàn',...o});
// On a stool in front of the keys, or at the side of a harp.
const seated=(z,o)=>({at:[0,.42,z],face:Math.PI,sits:1,prop:'stool',...o}),beside=(x,o)=>({at:[x,.42,0],face:-Math.PI/2,sits:1,prop:'stool',arms:'strum',...o});
const stroke=(say,o={})=>chore(say,'pet','fx:pop',{show:hearts,every:3.2,...o}),type=(o={})=>chore('Dùng máy tính','type','fx:tick',{end:'Tắt máy',...o});
export const chores={
 bookcase:read(),booklow:read(),books:read(),shelfcube:tidy(),cabinet:chore('Ngắm đồ trưng bày','admire','',{show:glint}),night:tidy('Lấy đồ'),dresser:tidy('Gấp quần áo'),shoebox:tidy('Chọn giày'),tuche:tidy(),
 coatrack:chore('Treo áo','up','fx:cloth',{every:3.4}),wardrobe:chore('Chọn quần áo','up','fx:cloth',{end:'Đóng tủ',every:3.4}),wardrobe3:chore('Chọn quần áo','up','fx:cloth',{end:'Đóng tủ',every:3.4}),
 clockbig:chore('Xem giờ','admire','fx:tick'),pclock:chore('Xem giờ','admire','fx:tick'),crib:chore('Ru em bé','rock','nest:tune',{top:.95,every:13,show:hearts}),
 vanity:chore('Trang điểm','groom','fx:hair',{prop:'comb',show:glint,every:4}),vanityroyal:chore('Trang điểm','groom','fx:hair',{prop:'comb',show:glint,every:4}),mirrorfloor:mirror(),mirrorwall:mirror(),mirrorsun:mirror(),
 toybox:chore('Chơi đồ chơi','dig','fx:pop',{show:paper,every:4}),blocks:chore('Xếp hình','type','fx:place'),
 countersink:chore('Rửa bát','scrub','water',{show:drops}),counter:chore('Thái rau','chop','fx:cut',{prop:'knife'}),island:chore('Thái rau','chop','fx:cut',{prop:'knife'}),
 fridge:drink('Lấy đồ uống',{show:undefined,end:'Đóng tủ'}),fridgeretro:drink('Lấy đồ uống',{show:undefined,end:'Đóng tủ'}),
 coffeemaker:drink('Pha cà phê'),mug:drink('Uống cà phê',{hold:1}),teaset:drink('Uống trà'),phich:drink('Pha trà'),trada:drink('Uống trà đá',{show:undefined,at:[.05,.26,.54],face:Math.PI,sits:1,end:'Đứng dậy'}),
 microwave:chore('Hâm nóng đồ ăn','reach','fx:ding',{show:steam,every:4}),toaster:chore('Nướng bánh mì','reach','fx:ding',{show:steam,every:4}),
 cake:eat('Ăn bánh kem'),fruit:eat('Ăn trái cây'),bread:eat('Ăn bánh mì'),pot:eat('Nếm súp',{show:steam}),mamcom:eat('Ăn cơm'),banhchung:eat('Ăn bánh chưng'),picnic:eat('Ăn dã ngoại',{at:[-.35,.445,.62],face:Math.PI,sits:1,end:'Đứng dậy'}),kfount:eat('Nhúng sô-cô-la'),
 desk:chore('Ngồi học','type','fx:paper',{every:4,end:'Nghỉ học'}),laptop:type(),computer:type(),deskgame:type({say:'Chơi game',sound:'t.arcade',every:4}),
 easel:chore('Vẽ tranh','paint','fx:hair',{top:.82,prop:'brush',every:3.4}),globe:chore('Xoay quả địa cầu','reach','fx:swish'),snowglobe:chore('Lắc quả cầu tuyết','shake','nest:harp',{hold:1,show:[fly('fall',[0xffffff,0xdff4ff],undefined,12)],every:4}),
 monstera:water(),snake:water(),ficus:water(),cactus:water(),palmpot:water(),bonsai:water(),succulent:water(),flowerpot:water(),planter:water(),bush:water(),topiary:water(),pine:water(),palm:water(),mai:water(),dao:water(),
 tree:chore('Hái táo','up','fx:gather',{every:3}),sakura:chore('Rung cây','shake','fx:gather',{show:petals,every:3.4}),lu:chore('Múc nước','scrub','water',{show:drops}),
 bear:stroke('Ôm gấu bông',{arms:'hold',hold:1}),bunny:stroke('Ôm thỏ bông',{arms:'hold',hold:1}),ibear:stroke('Ôm gấu trắng',{arms:'hug'}),tuni:stroke('Vuốt ve kỳ lân'),grabbit:stroke('Vuốt ve thỏ ngọc'),duck:chore('Bóp vịt','shake','fx:pop',{hold:1}),srobot:chore('Chào robot','wave','fx:ready',{every:4}),
 petbed:chore('Dọn ổ cho Pet','dig','fx:cloth',{show:hearts,every:3.4}),petbowl:chore('Đổ thức ăn','pour','fx:sprinkle',{prop:'cup',show:hearts}),cattree:chore('Chơi với Pet','wave','fx:pop',{show:hearts,every:3.4}),birdcage:chore('Cho chim ăn','toss','fx:sprinkle',{show:notes}),
 gifts:chore('Mở quà','pull','fx:unlock',{show:paper,every:4}),bchest:chore('Mở rương','pull','nest:open',{show:glint,every:4}),kgum:chore('Lấy kẹo','pull','fx:pop',{show:[fly('pop',bright,'coin',8)],every:3.4}),stonechess:chore('Đánh cờ','reach','fx:stone',{every:3,at:[0,.42,.6],face:Math.PI,sits:1,end:'Đứng dậy'}),
 piano:keys('t.piano',seated(.64,{every:4})),grand:keys('t.grand',seated(1.2,{every:4})),ipiano:keys('nest:tune',seated(1.16,{every:13})),
 hharp:keys('nest:harp',beside(.76,{say:'Gảy đàn hạc',every:3.4})),guitar:keys('t.guitar',{say:'Gảy đàn',arms:'strum',prop:'guitar',at:[0,0,.62],face:0}),
 mroyal:keys('t.grand',seated(1.2,{every:4})),mrose:keys('t.grand',seated(1.2,{every:4})),mgalaxy:keys('nest:tune',seated(1.2,{every:13})),maqua:keys('nest:tune',seated(1.2,{every:13})),
 mneon:keys('t.piano',seated(.56,{every:4})),mtranh:keys('t.guitar',seated(.5,{say:'Gảy đàn tranh',every:3.4})),mswan:keys('nest:harp',beside(.84,{say:'Gảy đàn hạc',every:3.4})),mxylo:keys('nest:harp',{say:'Gõ mộc cầm',arms:'mallets',prop:'mallet',every:3.4}),
 rdrum:keys('o.tom',{say:'Đánh trống',arms:'drum',every:1.3,end:'Thôi đánh'}),
 hbath:{do:'soak',say:'Ngâm bồn',at:[-.3,.2,0],face:Math.PI/2},
 zlotustub:{do:'soak',say:'Ngâm bồn hoa sen',at:[0,.2,-.18],face:0}
};
