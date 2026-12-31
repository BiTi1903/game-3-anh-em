import {items} from './nest-data.js?v=e083a369bc3f';
import {special} from './nest-special.js?v=e083a369bc3f';
import {placeOf} from './nest-ladder.js?v=e083a369bc3f';
// What the special pieces of Tổ Ấm do when somebody touches them. The words, the
// sounds and the kind of light are here; nest-magic.js draws them.
//
// say: what the button beside the piece says · show: what flies up, see `flights`
// in nest-magic.js · sound: a cue · arms: what the player does with their arms ·
// open: the piece opens, 0 until the next touch or for that many seconds · turn:
// how fast its engine turns while it is open · every: least seconds between two shows, twice that at most
// while it is open · sit: the player sits down in it afterwards.
const spell=(say,show,sound='nest:spark',o={})=>({say,show,sound,arms:'reach',...o});
const gold=[0xffd34d,0xffa726,0xfff3b0],pinks=[0xff5f97,0xffa9cf,0xffe0ee],lilac=[0x9a62f0,0xc9a6ff,0xf0e4ff],rainbow=[0xff5f7d,0xffa22f,0xffd34d,0x3fcf7a,0x35b6f0,0xa35cf0],ice=[0x8fdcff,0xffffff,0xc7b8ff],greens=[0x7cc35c,0xa8d86a,0x4fa060];
const fly=(kind,colors,o={})=>({kind,colors,...o});
export const spells={
 zstars:spell('Lắc hũ sao',[fly('pop',rainbow,{shape:'star5',n:18}),fly('swirl',gold,{n:10})],'nest:harp',{arms:'shake'}),
 zcake:spell('Nếm bánh',[fly('rise',pinks,{shape:'heart',n:9})],'fx:eat',{arms:'taste'}),
 zscent:spell('Xịt nước hoa',[fly('mist',lilac,{n:10}),fly('rise',pinks,{shape:'petal',n:10})],'fx:spray'),
 zring:spell('Mở hộp nhẫn',[fly('pop',ice,{n:14}),fly('swirl',gold,{n:12})],'nest:open',{open:0}),
 zslipper:spell('Ngắm giày thủy tinh',[fly('swirl',ice,{n:18}),fly('pop',ice,{n:8})],'nest:harp'),
 zgeode:spell('Chạm hang pha lê',[fly('pop',lilac,{n:20})],'nest:harp'),
 ztea:spell('Rót trà',[fly('mist',[0xffffff],{n:7})],'fx:pour',{open:6,arms:'pour'}),
 zcrown:spell('Ngắm vương miện',[fly('swirl',gold,{n:20}),fly('pop',pinks,{n:8})],'nest:open',{open:9,turn:2.2}),
 zmusic:spell('Mở hộp nhạc',[fly('rise',pinks,{shape:'note',n:6}),fly('swirl',gold,{n:6})],'nest:box',{open:0,turn:3.4,every:7.6}),
 zrose:spell('Mở lồng kính',[fly('fall',pinks,{shape:'petal',n:18}),fly('swirl',pinks,{n:10})],'nest:open',{open:10}),
 zbonsai:spell('Rung cây châu báu',[fly('pop',rainbow,{n:20}),fly('fall',pinks,{shape:'petal',n:8})],'nest:harp',{arms:'shake'}),
 zswans:spell('Ngắm đôi thiên nga',[fly('rise',pinks,{shape:'heart',n:10})],'nest:harp'),
 zglobe:spell('Xoay quả cầu',[fly('swirl',lilac,{n:24}),fly('pop',ice,{n:10})],'nest:harp'),
 zegg:spell('Mở trứng ngọc',[fly('pop',gold,{shape:'coin',n:12}),fly('swirl',ice,{n:16})],'nest:open',{open:0,turn:1.6}),
 zmerry:spell('Quay vòng ngựa',[fly('rise',rainbow,{shape:'note',n:6})],'nest:box',{open:20,turn:3.2,every:7.6}),
 zbeads:spell('Khua rèm hạt',[fly('fall',ice,{shape:'drop',n:16})],'nest:harp',{arms:'wave'}),
 zbear:spell('Ôm gấu hoa hồng',[fly('rise',pinks,{shape:'heart',n:12}),fly('fall',pinks,{shape:'petal',n:10})],'fx:pop',{arms:'hug'}),
 zmirror:spell('Soi gương',[fly('pop',ice,{n:16}),fly('rise',lilac,{shape:'wing',n:5})],'nest:harp'),
 ypampas:spell('Chạm bông lau',[fly('rise',pinks,{shape:'petal',n:16})],'fx:gather'),
 yrose:spell('Ngửi hoa hồng',[fly('fall',pinks,{shape:'petal',n:18})],'fx:gather'),
 yknoll:spell('Dạo quanh gò hoa',[fly('rise',rainbow,{shape:'petal',n:20})],'fx:gather'),
 ypin:spell('Thổi chong chóng',[fly('rise',rainbow,{shape:'petal',n:12}),fly('swirl',ice,{n:8})],'fx:swish'),
 ylav:spell('Hái oải hương',[fly('rise',lilac,{shape:'petal',n:20})],'fx:gather'),
 ysun:spell('Chào hoa hướng dương',[fly('rise',gold,{shape:'petal',n:20})],'fx:gather'),
 ytulip:spell('Ngắm đồi tulip',[fly('rise',rainbow,{shape:'petal',n:24})],'fx:gather'),
 yduck:spell('Gọi đàn vịt',[fly('rise',pinks,{shape:'heart',n:8}),fly('rise',gold,{shape:'note',n:4})],'fx:pop',{arms:'wave'}),
 ybutter:spell('Gọi bướm',[fly('rise',rainbow,{shape:'wing',n:14})],'nest:harp',{arms:'wave'}),
 ywillow:spell('Rung cây liễu',[fly('fall',greens,{shape:'petal',n:26})],'fx:gather',{arms:'shake'}),
 yrocket:spell('Bắn pháo hoa',[fly('works',rainbow)],'nest:works',{arms:'wave'}),
 ylantern:spell('Thả đèn trời',[fly('rise',gold,{n:20}),fly('swirl',gold,{n:14})],'nest:harp',{open:14,arms:'toss'}),
 ylotus:spell('Ngồi đài sen',[fly('swirl',gold,{n:22}),fly('rise',pinks,{shape:'petal',n:16})],'nest:open',{open:0,sit:true}),
 ydeer:spell('Vuốt ve nai',[fly('rise',pinks,{shape:'heart',n:8}),fly('swirl',gold,{n:18})],'nest:harp'),
 yarch:spell('Bước qua cổng sao',[fly('fall',gold,{shape:'star5',n:26}),fly('swirl',gold,{n:16})],'nest:harp',{arms:'wave'}),
 yrain:spell('Chạm cầu vồng',[fly('fall',rainbow,{shape:'drop',n:26}),fly('pop',ice,{n:14})],'nest:harp',{arms:'wave'}),
 ytree:spell('Treo đèn lồng',[fly('rise',gold,{shape:'lamp',n:9}),fly('rise',gold,{n:22})],'nest:harp',{arms:'toss'}),
 yisle:spell('Gọi đảo bay',[fly('swirl',ice,{n:26}),fly('pop',lilac,{n:14})],'nest:harp',{arms:'wave'}),
 ycrystal:spell('Chạm pha lê',[fly('pop',lilac,{n:26}),fly('swirl',ice,{n:18})],'nest:harp'),
 zfiber:spell('Vuốt sợi quang',[fly('pop',rainbow,{n:22}),fly('rise',ice,{n:8})],'nest:harp'),
 zneon:spell('Chạm đèn neon',[fly('pop',pinks,{shape:'star5',n:12}),fly('swirl',lilac,{n:12})],'nest:spark'),
 zpeony:spell('Ngửi mẫu đơn',[fly('fall',pinks,{shape:'petal',n:20})],'fx:gather'),
 zblossom:spell('Rung cây anh đào',[fly('fall',pinks,{shape:'petal',n:30}),fly('swirl',gold,{n:10})],'nest:harp',{arms:'shake'}),
 zhalo:spell('Bước vào vòng sáng',[fly('swirl',gold,{n:28}),fly('pop',ice,{n:12})],'nest:harp',{arms:'up'}),
 zastro:spell('Lên dây đồng hồ',[fly('swirl',gold,{n:18}),fly('pop',gold,{shape:'star5',n:10})],'nest:box',{arms:'reach'}),
 zwhale:spell('Gọi cá voi',[fly('rise',ice,{shape:'puff',n:10}),fly('swirl',lilac,{n:16})],'nest:harp',{arms:'wave'}),
 zhearth:spell('Sưởi ấm',[fly('rise',gold,{n:18}),fly('rise',pinks,{shape:'heart',n:6})],'nest:spark',{arms:'warm'}),
 zreef:spell('Cho cá ăn',[fly('rise',ice,{shape:'puff',n:14}),fly('pop',rainbow,{n:12})],'fx:bubble',{arms:'toss'}),
 ymoons:spell('Chạm cầu trăng',[fly('swirl',gold,{n:22}),fly('rise',ice,{n:10})],'nest:harp'),
 yflam:spell('Chào hồng hạc',[fly('rise',pinks,{shape:'heart',n:10}),fly('fall',pinks,{shape:'petal',n:10})],'fx:pop',{arms:'wave'}),
 ytunnel:spell('Dạo đường hầm hoa',[fly('fall',pinks,{shape:'petal',n:28}),fly('swirl',gold,{n:14})],'nest:harp',{arms:'up'}),
 ydandel:spell('Thổi bồ công anh',[fly('rise',[0xffffff,0xfff3c4,0xe6ecff],{n:34}),fly('swirl',ice,{n:12})],'fx:swish'),
 yjets:spell('Bật nhạc nước',[fly('splash',ice,{shape:'drop',n:30}),fly('rise',rainbow,{shape:'note',n:7}),fly('fall',rainbow,{shape:'drop',n:20})],'nest:box',{arms:'wave'}),
 yspark:spell('Nâng ly',[fly('pop',rainbow,{n:22}),fly('rise',gold,{shape:'star5',n:10})],'nest:harp',{arms:'up'}),
 yskyl:spell('Rọi sáng trời',[fly('works',rainbow),fly('swirl',ice,{n:14})],'nest:works',{arms:'up'}),
 yscope:spell('Ngắm sao',[fly('fall',gold,{shape:'star5',n:24}),fly('swirl',lilac,{n:18})],'nest:harp',{arms:'reach'}),
 wdolphin:spell('Đập tay cá heo',[fly('splash',ice,{shape:'drop',n:22}),fly('rise',pinks,{shape:'heart',n:6})],'fx:splash',{arms:'up'}),
 wflam:spell('Nhún phao hồng hạc',[fly('splash',ice,{shape:'drop',n:14}),fly('rise',pinks,{shape:'heart',n:6})],'fx:pop'),
 wball:spell('Tung bóng',[fly('pop',rainbow,{shape:'paper',n:12})],'fx:pop',{arms:'toss'}),
 wring:spell('Vỗ phao',[fly('splash',ice,{shape:'drop',n:14})],'fx:pop'),
 wduck:spell('Bóp mỏ vịt',[fly('rise',gold,{shape:'note',n:5}),fly('splash',ice,{shape:'drop',n:10})],'fx:pop'),
 wsplash:spell('Chạy qua vòm nước',[fly('fall',ice,{shape:'drop',n:30}),fly('splash',ice,{shape:'drop',n:16,low:true})],'fx:splash',{arms:'up'}),
 wpalm:spell('Rung cây dừa',[fly('fall',greens,{shape:'petal',n:18}),fly('swirl',gold,{n:14})],'fx:gather',{arms:'shake'}),
 wbar:spell('Uống nước ép',[fly('rise',rainbow,{n:12}),fly('rise',pinks,{shape:'heart',n:6})],'fx:pour',{arms:'sip'}),
 yorb:spell('Xoay thiên hà',[fly('swirl',lilac,{n:28}),fly('pop',gold,{shape:'star5',n:14})],'nest:harp'),
 ywings:spell('Xin đôi cánh',[fly('rise',[0xffffff,0xfff3d0,0xffe3ee],{shape:'wing',n:18}),fly('swirl',gold,{n:18})],'nest:harp',{arms:'up'}),
 ykois:spell('Gọi cá hóa rồng',[fly('splash',ice,{shape:'drop',n:26}),fly('swirl',gold,{n:20}),fly('pop',gold,{shape:'coin',n:10})],'fx:splash',{arms:'up'}),
 yclock:spell('Gõ chuông trăng',[fly('fall',gold,{shape:'star5',n:26}),fly('swirl',lilac,{n:14})],'nest:box',{arms:'up'}),
 yphgate:spell('Gọi phượng múa',[fly('rise',[0xff7a3c,0xffb04d,0xffe08a],{shape:'wing',n:18}),fly('swirl',gold,{n:22})],'nest:harp',{arms:'wave'}),
 yprism:spell('Rung cây bảy sắc',[fly('fall',rainbow,{shape:'drop',n:34}),fly('swirl',rainbow,{n:18})],'nest:harp',{arms:'shake'}),
 yunicorn:spell('Ước cùng kỳ lân',[fly('rise',pinks,{shape:'heart',n:10}),fly('swirl',lilac,{n:20}),fly('splash',ice,{shape:'drop',n:16})],'nest:harp',{arms:'toss'}),
 yorangery:spell('Tưới vườn kính',[fly('rise',rainbow,{shape:'petal',n:26}),fly('fall',ice,{shape:'drop',n:16})],'fx:pour',{arms:'pour'}),
 zlive:spell('Lắng nghe biển',[fly('splash',ice,{shape:'drop',n:16}),fly('rise',ice,{shape:'puff',n:8})],'fx:splash',{arms:'wave'}),
 zcrane:spell('Xin lộc hạc',[fly('rise',[0xffffff,0xffe9c4],{shape:'wing',n:12}),fly('swirl',gold,{n:18})],'nest:harp'),
 zveil:spell('Vén màn nước',[fly('fall',rainbow,{shape:'drop',n:30}),fly('mist',ice,{n:8})],'fx:pour',{arms:'wave'}),
 zonyx:spell('Pha nước ép',[fly('rise',rainbow,{n:16}),fly('pop',pinks,{shape:'heart',n:8})],'fx:pour',{arms:'sip'}),
 zjelly:spell('Gọi sứa múa',[fly('rise',ice,{shape:'puff',n:16}),fly('swirl',lilac,{n:22})],'fx:bubble',{arms:'wave'}),
 ztome:spell('Mở sách phép',[fly('rise',gold,{shape:'paper',n:14}),fly('swirl',greens,{n:18}),fly('pop',gold,{shape:'star5',n:8})],'fx:paper'),
 zcosmos:spell('Thắp sáng thiên hà',[fly('fall',gold,{shape:'star5',n:22}),fly('swirl',lilac,{n:26})],'nest:harp',{arms:'up'})
};
// What a turn of a longer game lets fly: feeding fish, wishing at a fountain.
export const plays={
 yfount:{show:[fly('splash',[0x8fdcff,0xffffff],{shape:'drop',n:18}),fly('pop',gold,{shape:'coin',n:3})],sound:'fx:splash',open:1.7},
 yfall:{show:[fly('splash',[0xb8ecff,0xffffff],{shape:'drop',n:14,low:true})],sound:'fx:splash'},
 yswan:{show:[fly('rise',pinks,{shape:'heart',n:5}),fly('splash',[0xb8ecff,0xffffff],{shape:'drop',n:8,low:true})],sound:'fx:splash'},
 ywish:{show:[fly('fall',pinks,{shape:'petal',n:14}),fly('swirl',gold,{n:8})],sound:'nest:harp'}
};
// What a swimmer throws up: a stroke, and a leap from the board.
export const splashes=[[fly('splash',[0xc8f3ff,0xffffff],{shape:'drop',n:9,low:true})],[fly('splash',[0x9fe8ff,0xffffff,0xd8f7ff],{shape:'drop',n:26}),fly('splash',[0xffffff],{shape:'drop',n:12,low:true})]];
// Buying a piece, and giving it another star.
export const cheers={
 buy:[fly('pop',rainbow,{shape:'paper',n:26}),fly('swirl',gold,{n:16})],
 star:[fly('swirl',gold,{n:26}),fly('pop',gold,{shape:'star5',n:16})],
 rise:[fly('rise',gold,{shape:'star5',n:30}),fly('rise',pinks,{shape:'heart',n:10})],
 grown:[fly('works',rainbow,{n:5}),fly('rise',gold,{shape:'star5',n:24})],
 light:[fly('swirl',gold,{n:14}),fly('pop',ice,{n:8})],
 // What the guests of a party throw, by the number of `cheers` in nest-galas.js.
 cheer0:[fly('rise',pinks,{shape:'heart',n:9})],cheer1:[fly('pop',gold,{n:10})],cheer2:[fly('swirl',[0x5cf0e0,0xff5fb8,0xffe14d],{n:16})],cheer3:[fly('rise',gold,{n:9}),fly('pop',ice,{n:7})],cheer4:[fly('pop',rainbow,{shape:'paper',n:24})],
 jets:[fly('jet',[0xffe9a8,0xffb03a,0xff7a2c],{n:34})],rain:[fly('fall',rainbow,{shape:'paper',n:60}),fly('fall',gold,{shape:'star5',n:18})],petals:[fly('fall',pinks,{shape:'petal',n:46})],lamps:[fly('rise',gold,{shape:'lamp',n:14})],
 party:[[fly('works',rainbow,{n:4})],[fly('works',pinks,{n:3}),fly('rise',gold,{shape:'lamp',n:8})],[fly('works',gold,{n:3}),fly('pop',rainbow,{shape:'paper',n:30})],[fly('works',[...ice,...lilac],{n:4}),fly('rise',pinks,{shape:'heart',n:10})]]
};
// Rockets of one shape. The colours change with the number of the shot.
const palettes=[rainbow,pinks,gold,[...ice,...lilac],greens,[0xff3d5e,0xff7a2c,0xffc93f,0xfff0b8]];
export const shell=(form,seed,n=2)=>[fly('works',form===1?palettes[1]:form===7?palettes[5]:palettes[seed%palettes.length],{form,n})];
const shelf=new Set(special.map(q=>q.id));
export const canCast=id=>Object.hasOwn(spells,id);
export const isSpecial=id=>shelf.has(items[id].cat);
// Pieces of Kho báu and the lamps of the special shelves sparkle, too.
export const gleams=id=>isSpecial(id)||!!placeOf(id);
