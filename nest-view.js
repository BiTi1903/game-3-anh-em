import {ic} from './art.js?v=3c9b80d98ee7';
import {cats,styles,shopStyles,kinds,items,walls,floors,roofs,roofColors,openings,grounds,skins,tints,tintNames,woods,woodNames,levels,nestPay,shine,cosy,rooms,jobs} from './nest-data.js?v=3c9b80d98ee7';
import {comfortOf,hasSkin,freeSkin,shineCost,packs} from './nest-rules.js?v=3c9b80d98ee7';
import {lent,wishes,payOf,limitOf,isVip,hasDraft,openJobs,newJobs} from './nest-orders.js?v=3c9b80d98ee7';
import {everyday,vipJobs,ranks,rankOpen,orderOpen,ordersOf,starsOf} from './nest-vip.js?v=3c9b80d98ee7';
import {sets,goals} from './nest-treasure.js?v=3c9b80d98ee7';
import {placeOf,isPrize} from './nest-ladder.js?v=3c9b80d98ee7';
import {hasTint,hasWood} from './nest-models.js?v=3c9b80d98ee7';
import {petNames} from './pet-names.js?v=3c9b80d98ee7';
// The words and buttons of Tổ Ấm. Every function returns markup and changes nothing.
const paths={
 walk:'M8.2 3.4c1.6-.3 2.7 1 2.7 3.2 0 2-.9 3.5-2.4 3.7S6 9 5.900 7 6.700 3.700 8.200 3.400ZM6.300 12.400l3.700-.4c.3 1.800-.4 3-1.800 3.100s-1.900-1.300-1.900-2.700ZM15.900 8c1.500.3 2.300 1.700 2.100 3.700s-1.200 3.400-2.700 3.200-2.300-1.600-2.200-3.700S14.400 7.700 15.900 8ZM14 16.800l3.700.5c-.1 1.500-.7 2.800-2.100 2.700S13.600 18.600 14 16.800Z',
 sofa:'M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 11.500a2 2 0 0 1 4 0V14h10v-2.500a2 2 0 0 1 4 0V18H3zM6 18v2M18 18v2',
 hammer:'M13.500 6.500 4 16a2.100 2.100 0 0 0 3 3l9.500-9.500M11.500 4.500 15 3l6 6-1.500 3.500-3-1-5-5z',
 brush:'M4 4h13v6H4zM17 6h3v6h-8v3M10.500 15h3v6h-3z',
 mail:'M3 6h18v13H3zM3 7l9 7 9-7',
 up:'M12 20V5M5 12l7-7 7 7',heart:'M12 20.500C5 15.500 3 12 3 8.700A4.700 4.700 0 0 1 12 6.500a4.700 4.700 0 0 1 9 2.200c0 3.300-2 6.800-9 11.800Z',
 undo:'M4 9h10a6 6 0 0 1 0 12H9M8 5 4 9l4 4',redo:'M20 9H10a6 6 0 0 0 0 12h5M16 5l4 4-4 4',
 turn:'M20 12a8 8 0 1 1-2.500-5.800M20 3v5h-5',drop:'M12 3S5.500 10.500 5.500 15a6.500 6.500 0 0 0 13 0C18.500 10.500 12 3 12 3Z',
 tune:'M4 7h9M17 7h3M4 17h3M11 17h9M13 4.500h4v5h-4zM7 14.500h4v5H7z',copy:'M8 8h13v13H8zM4 16H3V3h13v1',
 box:'M3 8l9-5 9 5v9l-9 5-9-5zM3 8l9 5 9-5M12 13v9',check:'M5 12.600 10 17.500 19.500 7',close:'M5 5l14 14M19 5 5 19',back:'M15 4 7 12l8 8',more:'M5 12h.01M12 12h.01M19 12h.01',
 layers:'M12 3 2.500 8 12 13l9.500-5zM2.500 12.500l9.500 5 9.500-5M2.500 17l9.500 5 9.500-5',
 wallcut:'M3 20V9l6-4v15M3 20h18M21 20v-6h-8',wallfull:'M3 20V7l9-4 9 4v13zM12 3v17',walllow:'M3 20v-5h18v5zM3 15l4-3h10l4 3',
 gem:'M7 4h10l4 6-9 11L3 10zM3 10h18M12 4l-3 6 3 11 3-11z',
 roof:'M2 12 12 4l10 8M5 10v10h14V10M10 20v-5h4v5',top:'M4 4h16v16H4zM4 11h8V4M12 11v3M12 20v-3',
 swing:'M12 6v12M4 9c4-3 12-3 16 0M20 9l-4.500.5M20 9l-.5-4M20 16c-4 3-12 3-16 0M4 16l4.500-.500M4 16l.500 4',
 camera:'M3 8h4l2-3h6l2 3h4v12H3zM8.500 13.500a3.500 3.500 0 1 0 7 0 3.500 3.500 0 1 0-7 0',
 sang:'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.400 1.400M17.600 17.600 19 19M5 19l1.400-1.400M17.600 6.400 19 5',
 chieu:'M4 16a8 8 0 0 1 16 0M2 16h20M6 20h12M12 3v2M4.500 7.500 6 9M19.500 7.500 18 9',toi:'M20 14.500A8.500 8.500 0 1 1 9.500 4a7 7 0 0 0 10.500 10.500Z',
 mua:'M7 15a4 4 0 0 1-.500-8A6 6 0 0 1 18 8.500 3.300 3.300 0 0 1 17.500 15M8 18l-1 3M12.500 18l-1 3M17 18l-1 3',
 lock:'M5 10.500h14V21H5zM8 10.500V7a4 4 0 0 1 8 0v3.500',star:'M12 3l2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.800z',
 gift:'M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 6 7 4.500S9 2.500 12 7c3-4.500 5-4 5-2.500S15 7 12 7Z',
 friends:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21c0-4 3-7 7-7s7 3 7 7M16.500 4a3.500 3.500 0 0 1 0 6.600M18 14.500c2.500.800 4 3 4 6.500',
 help:'M8 8.600a4 4 0 1 1 6.200 3.300Q12 13.300 12 15.400M12 20v.1',save:'M4 4h13l3 3v13H4zM8 4v5h7V4M8 20v-7h8v7',
 room:'M4 4h16v16H4zM4 13h7M15 20v-4',wall:'M3 6h18v12H3zM3 12h18M9 6v6M15 12v6',door:'M6 21V3h12v18M3 21h18M14.500 12v.1',tile:'M4 4h16v16H4zM12 4v16M4 12h16',
 erase:'M9 20h11M4 14 14 4l6 6-9 9H8zM9 9l6 6',ground:'M3 14c4-3 14-3 18 0M3 19c4-3 14-3 18 0M8 11c0-3 1-5 4-7M12 11c0-3 2-4 5-5'
};
export const icon=k=>'<svg class="nsIcon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(k==='more'?3.4:2)+'"><path d="'+paths[k]+'"/></svg>';
export const money=n=>Math.round(n).toLocaleString('vi-VN');
export const gold=n=>'<span class="nsGold">'+ic('coin')+money(n)+'</span>';
const starRow=(n,of=3)=>'<span class="nsStars" role="img" aria-label="'+n+' trên '+of+' sao">'+Array.from({length:of},(_,i)=>'<i class="'+(i<n?'on':'')+'">'+icon('star')+'</i>').join('')+'</span>';
export {starRow};
export const petFace=id=>'<i class="nsPet" style="background-position:'+(id-1)%7/.06+'% '+Math.floor((id-1)/7)/.06+'%"></i>';

// ---- Pictures ---------------------------------------------------------------
// One sheet per group, six across, in the order of the table. A collection has
// larger pictures, four across, and a banner of its own. The script
// scripts/build-nest-art.mjs draws them from the same models.
export const across=6,rareAcross=4;
export const shelves=Object.fromEntries([...cats.map(([k])=>k),...sets.map(q=>q.id)].map(k=>[k,Object.keys(items).filter(id=>items[id].cat===k)]));
export const buildCells=[...openings.map((o,i)=>'o'+i).slice(1),...roofs.map((_,i)=>'r'+i)];
const cellAt=(n,total,wide=across)=>{const rows=Math.ceil(total/wide);return 'background-size:'+wide*100+'% '+rows*100+'%;background-position:'+(n%wide)/(wide-1)*100+'% '+(rows>1?Math.floor(n/wide)/(rows-1)*100:0)+'%'};
export const thumb=id=>{const {cat}=items[id];return '<i class="nsThumb" style="background-image:url(art/nest-'+cat+'.webp);'+cellAt(shelves[cat].indexOf(id),shelves[cat].length,placeOf(id)?rareAcross:across)+'"></i>'};
const part=key=>'<i class="nsThumb" style="background-image:url(art/nest-build.webp);'+cellAt(buildCells.indexOf(key),buildCells.length)+'"></i>';
// Papers, floors and grounds share one sheet. Drawing them in the browser takes
// a phone several seconds.
export const skinCells=[...walls.map((_,i)=>'w'+i),...floors.map((_,i)=>'f'+i),...grounds.map((_,i)=>'g'+i)],skinAcross=12;
export const skinArt=key=>skinCells.includes(key)?'<i class="nsSwatch" style="background-image:url(art/nest-skins.webp);'+cellAt(skinCells.indexOf(key),skinCells.length,skinAcross)+'"></i>':part(key);
const plan=i=>'<img alt="" width="420" height="300" src="art/nest-start'+i+'.webp">';

// ---- Drawer -----------------------------------------------------------------
export const tabsOf=(kind,job)=>[kind==='job'?['can','Khách cần']:['kho','Kho'],...(kind==='mine'?[['bau','Kho báu','gem']]:shopStyles.includes(job.like)?[]:[['@'+job.like,styles[job.like]]]),...cats,...shopStyles.map(k=>['@'+k,styles[k]])];
export const listOf=(tab,{state,placed,job})=>
 tab==='kho'?Object.keys(items).filter(id=>(state.own[id]||0)>(placed[id]||0)).sort((a,b)=>!!placeOf(b)-!!placeOf(a)):
 tab==='can'?Object.keys(items).filter(id=>lent(job,id)&&items[id].tags.some(t=>job.needs[t])).sort((a,b)=>(items[b].style===job.like)-(items[a].style===job.like)):
 tab[0]==='@'?Object.keys(items).filter(id=>items[id].style===tab.slice(1)&&(job?lent(job,id):!placeOf(id))):shelves[tab]||[];
export const tabRow=(tabs,on,name,news)=>'<div class="nsTabs" role="group" aria-label="'+name+'">'+tabs.map(([k,t,ico])=>'<button data-tab="'+k+'" aria-pressed="'+(k===on)+'">'+(ico?icon(ico):'')+t+(k===news?'<em></em>':'')+'</button>').join('')+'</div>';
export function card(id,{state,placed,free,chosen}){
 const q=items[id],stock=(state.own[id]||0)-(placed[id]||0),shut=!free&&q.level>state.level&&stock<1;
 const foot=free?'<small>Mượn</small>':stock>0?'<small class="have">Có '+stock+'</small>':shut?'<small>'+icon('lock')+'Cấp '+q.level+'</small>':'<small>'+ic('coin')+money(q.price)+'</small>';
 return '<button class="nsCard'+(shut?' shut':'')+'" data-item="'+id+'" aria-pressed="'+(id===chosen)+'" aria-label="'+q.name+', '+(free?'cho mượn':stock>0?'có '+stock+' món trong kho':shut?'mở ở nhà cấp '+q.level:q.price+' vàng')+'">'+thumb(id)+'<b>'+q.name+'</b>'+foot+'</button>'
}
// ---- Kho báu ------------------------------------------------------------------
const banner=set=>'<img class="nsBanner" alt="" width="900" height="500" loading="lazy" src="art/nest-set-'+set.id+'.webp">';
export const goalText=q=>goals[q.goal].replace('{n}',money(q.need));
const soon=l=>l.closed?icon('lock')+'Mở ở nhà cấp '+l.set.level:!l.now?icon('check')+'Đã đủ bộ':l.now.state==='gift'?icon('gift')+'Nhận quà đủ bộ':l.now.state==='open'?'Mua được: '+items[l.now.id].name:goalText(l.now)+' · '+money(l.now.at)+'/'+money(l.now.need);
export const treasury=list=>'<div class="nsSets">'+list.map(l=>'<button class="nsSet'+(l.closed?' shut':'')+(l.now&&/open|gift/.test(l.now.state)?' news':'')+'" data-set="'+l.set.id+'" style="--ink:'+l.set.ink[1]+'">'+banner(l.set)+'<span><b>'+l.set.name+'</b><i>'+l.have+'/'+l.list.length+'</i></span><small>'+soon(l)+'</small></button>').join('')+'</div>';
// The ladder of one collection: what is owned, what can be bought now, what the
// next piece asks for, and the shapes of those that come later.
export function collection(l,{state,placed,coins}){
 const row=(q,i)=>{
  const it=items[q.id],stock=(state.own[q.id]||0)-(placed[q.id]||0),last=i===l.list.length-1;
  const text=q.state==='own'?'<small class="have">'+icon('check')+(stock>0?'Đang ở trong kho':'Đã đặt trong nhà')+'</small>':q.state==='gift'?'<small>Quà cho người có đủ bảy món</small>':q.state==='open'?'<small>'+icon('heart')+'+'+it.comfort+' điểm ấm cúng</small>':
   last?'<small>'+icon('gift')+'Quà khi đủ bảy món</small>':'<small>'+(q.state==='shut'?icon('lock'):'')+goalText(q)+'</small>'+(q.state==='next'?'<span class="nsStep"><span class="nsBar"><i style="width:'+Math.min(100,q.at/q.need*100)+'%"></i></span>'+money(q.at)+'/'+money(q.need)+'</span>':'');
  const act=q.state==='gift'?'<button class="go" data-take="'+q.id+'">Nhận</button>':q.state==='open'?coins<it.price?'<button disabled>Thiếu '+money(it.price-coins)+'</button>':'<button class="go" data-take="'+q.id+'">'+gold(it.price)+'</button>':q.state!=='own'?'':stock>0?'<button data-place="'+q.id+'">Đặt</button>':last?'':'<button data-take="'+q.id+'" aria-label="Mua thêm '+it.name+', '+it.price+' vàng"'+(coins<it.price?' disabled':'')+'>+ '+gold(it.price)+'</button>';
  return '<li class="'+q.state+(last?' prize':'')+'">'+thumb(q.id)+'<div><b>'+it.name+'</b>'+text+'</div>'+act+'</li>'
 };
 return sheet(l.set.name,banner(l.set)+'<p class="nsNote">'+l.set.say+' '+(l.closed?'Bộ này mở khi nhà lên <b>cấp '+l.set.level+'</b>.':'Có <b>'+l.have+'/'+l.list.length+'</b> món. Mỗi món mở sau món đứng trước.')+'</p><ol class="nsLadder">'+l.list.map(row).join('')+'</ol>')
}
export function found(id,l){
 const it=items[id],prize=isPrize(id),next=l.now;
 return sheet(prize?'Đủ bộ '+l.set.name+'!':'Món mới trong Kho báu','<div class="nsFound'+(prize?' prize':'')+'" style="--ink:'+l.set.ink[1]+';--pale:'+l.set.ink[0]+'"><i class="nsRays"></i>'+thumb(id)+'<b>'+it.name+'</b><p>'+icon('heart')+'+'+it.comfort+' điểm ấm cúng khi đặt trong nhà</p></div>'+
  (next?'<p class="nsNote">Món tiếp theo là <b>'+items[next.id].name+'</b>. '+(next.state==='gift'?'Bạn nhận được ngay!':next.state==='open'?'Bạn mua được ngay!':goalText(next)+', bạn đang có '+money(next.at)+'.')+'</p>':'<p class="nsNote">Bạn đã sưu tập trọn vẹn '+l.list.length+' món. Đặt năm món trong một phòng để nhận thêm điểm cùng phong cách.</p>'),
  '<button data-set="'+l.set.id+'">Xem bộ sưu tập</button><button class="go" data-place="'+id+'">Đặt vào nhà</button>')
}
export const skinOf=key=>skins[key[0]][key.slice(1)];
// Who gives a finish that no shop sells.
const giver=key=>vipJobs.findIndex(j=>j.skin===key);
const cost=(state,key,free)=>{const q=skinOf(key);return free||hasSkin(state,key)?'':q.only?'<small>'+icon('gift')+'Quà tặng</small>':q.level>state.level?'<small>'+icon('lock')+'Cấp '+q.level+'</small>':'<small>'+ic('coin')+money(q.price)+'</small>'};
const label=(state,key,free)=>{const q=skinOf(key);return q.name+(free||hasSkin(state,key)?'':q.only?', quà của khách quý':', '+q.price+' vàng')};
export const swatches=(kind,{state,free,chosen,owned})=>'<div class="nsSwatches">'+skinCells.filter(key=>key[0]===kind&&(!owned||free||hasSkin(state,key))).map(key=>
 '<button data-skin="'+key+'" aria-pressed="'+(key===chosen)+'" aria-label="'+label(state,key,free)+'">'+skinArt(key)+'<b>'+skinOf(key).name+'</b>'+cost(state,key,free)+'</button>').join('')+'</div>';
export const parts=(kind,{state,free,chosen})=>'<div class="nsCards">'+buildCells.filter(key=>key[0]===kind).map(key=>'<button class="nsCard" data-skin="'+key+'" aria-pressed="'+(key===chosen)+'" aria-label="'+label(state,key,free)+'">'+part(key)+'<b>'+skinOf(key).name+'</b>'+(cost(state,key,free)||'<small class="have">'+(freeSkin(key)?'Miễn phí':'Đã có')+'</small>')+'</button>').join('')+'</div>';
export const roofRow=on=>'<div class="nsDots" role="group" aria-label="Màu mái">'+roofColors.map(([n,c],i)=>'<button data-roof="'+i+'" aria-pressed="'+(i===on)+'" aria-label="'+n+'"><i style="background:'+c+'"></i></button>').join('')+'</div>';
export const buyBar=(state,key,coins,free)=>{
 if(free||hasSkin(state,key))return '';
 const p=skinOf(key),i=giver(key);
 if(p.only)return '<div class="nsBuy"><p><b>'+p.name+'</b> Quà của '+ranks[vipJobs[i].rank].name.toLowerCase()+', khi bạn làm xong đơn “'+vipJobs[i].name+'”.</p><button data-do="vip">'+icon('mail')+'Xem đơn</button></div>';
 return '<div class="nsBuy"><p><b>'+p.name+'</b> Mua một lần, dùng bao nhiêu cũng được.</p>'+(p.level>state.level?'<button disabled>'+icon('lock')+'Mở ở nhà cấp '+p.level+'</button>':coins<p.price?'<button disabled>Thiếu '+money(p.price-coins)+' vàng</button>':'<button class="go" data-do="buySkin">Mua '+gold(p.price)+'</button>')+'</div>'
};

// ---- The piece in hand --------------------------------------------------------
export function inspector(it,{state,free,ghost,coins,part:open,room}){
 const q=items[it.id],star=(state.shine[it.id]||0)+1,cost=q.price;
 const tool=(k,ico,text,off)=>'<button data-tool="'+k+'"'+(off?' disabled':'')+(['color','size','star'].includes(k)?' aria-pressed="'+(open===k)+'"':'')+'>'+icon(ico)+'<span>'+text+'</span></button>';
 const paint=hasTint(it.id)||hasWood(it.id);
 const head='<header><b>'+q.name+'</b><small>'+(free?'Cho mượn':styles[q.style]+' · '+icon('heart')+Math.round(comfortOf(state,it.id))+(star>1?' · '+star+' sao':''))+'</small></header>';
 const row='<div class="nsTools">'+(q.kind==='w'?'':tool('turn','turn','Xoay'))+tool('color','drop','Màu',!paint)+(it.id==='stairs'?'':tool('size','tune','Chỉnh'))+
  (ghost?'':tool('copy','copy','Thêm',!free&&isPrize(it.id))+(free?'':tool('star','star','Sao'))+tool('store','box',free?'Trả lại':'Cất'))+(ghost?tool('drop','close','Thôi'):tool('done','check','Xong'))+'</div>';
 let more='';
 if(open==='color'&&paint)more=(hasTint(it.id)?'<div class="nsDots" role="group" aria-label="Màu chính">'+tints.map((c,i)=>'<button data-tint="'+i+'" aria-pressed="'+(it.c%16===i)+'" aria-label="'+tintNames[i]+'"><i'+(c===null?' class="plain"':' style="background:#'+c.toString(16).padStart(6,'0')+'"')+'></i></button>').join('')+'</div>':'')+
  (hasWood(it.id)?'<div class="nsDots" role="group" aria-label="Màu gỗ">'+woods.map((c,i)=>'<button data-wood="'+i+'" aria-pressed="'+((it.c>>4)===i)+'" aria-label="'+woodNames[i]+'"><i class="wood'+(c===null?' plain':'')+'"'+(c===null?'':' style="background-color:#'+c.toString(16).padStart(6,'0')+'"')+'></i></button>').join('')+'</div>':'');
 if(open==='size'&&it.id!=='stairs')more='<div class="nsSliders"><label>Cỡ<input type="range" data-slide="s" min="50" max="180" step="5" value="'+it.s+'"><output>'+it.s+'%</output></label>'+
  (q.kind==='w'?'':'<label>Hướng<input type="range" data-slide="r" min="0" max="355" step="5" value="'+it.r+'"><output>'+it.r+'°</output></label>')+
  (q.kind==='r'?'':'<label>Cao<input type="range" data-slide="y" min="0" max="'+Math.max(0,270-Math.round(q.h*it.s))+'" step="5" value="'+Math.round(it.y*100)+'"><output>'+(it.y).toFixed(2).replace('.',',')+' m</output></label>')+'</div>';
 if(open==='star'&&!free)more=star>2?'<div class="nsBuy"><p><b>'+q.name+'</b> đã đạt 3 sao, cao nhất rồi.</p></div>':'<div class="nsBuy"><p>Mọi '+q.name.toLowerCase()+' trong nhà lên <b>'+(star+1)+' sao</b>, thêm '+Math.round(q.comfort*shine.bonus/100)+' điểm ấm cúng mỗi món.</p>'+(coins<shineCost(it.id,star)?'<button disabled>Thiếu '+money(shineCost(it.id,star)-coins)+' vàng</button>':'<button class="go" data-do="shine">Nâng '+gold(shineCost(it.id,star))+'</button>')+'</div>';
 const buy=ghost?'<div class="nsBuy"><p>'+(room<1?'Nhà đã đầy chỗ. Nâng cấp nhà hoặc cất bớt đồ.':coins<cost?'Làm đơn của khách để kiếm thêm vàng.':'Kéo món đồ tới chỗ ưng ý rồi mua.')+'</p>'+(room<1?'<button data-do="grow">Xem nâng cấp</button>':coins<cost?'<button data-do="jobs">Thiếu '+money(cost-coins)+' vàng</button>':'<button class="go" data-do="buy">Mua '+gold(cost)+'</button>')+'</div>':'';
 return '<section class="nsHeld" aria-label="'+q.name+'">'+head+more+buy+row+'</section>'
}

// ---- Sheets -------------------------------------------------------------------
const sheet=(title,body,foot='')=>'<header><h2>'+title+'</h2><button data-do="shut" aria-label="Đóng">'+icon('close')+'</button></header><div class="nsBody">'+body+'</div>'+(foot?'<footer>'+foot+'</footer>':'');
const bar=(now,of)=>'<span class="nsBar"><i style="width:'+Math.min(100,now/of*100)+'%"></i></span>';
export function start(){
 return '<div class="nsStart"><h2>Chọn ngôi nhà đầu tiên</h2><p>Sau này bạn đập tường, xây thêm phòng và đổi mọi thứ tùy ý.</p><div class="nsPlans">'+packs.map((p,i)=>'<button data-pack="'+i+'">'+plan(i)+'<b>'+p.name+'</b><span>'+p.say+'</span></button>').join('')+'</div></div>'
}
export function growth(state,score,coins,count){
 const now=levels[state.level-1],next=levels[state.level],row=(a,b,c)=>'<li><span>'+a+'</span><b>'+b+'</b>'+(c?'<em>'+c+'</em>':'')+'</li>',missing=rooms.map((r,i)=>i).filter(i=>!score.rooms.includes(i));
 const fresh=next?Object.values(items).filter(q=>q.level===state.level+1).length+[walls,floors,roofs,grounds,openings].flat().filter(q=>q?.level===state.level+1&&!q.only).length:0;
 const parts='<h3>Điểm ấm cúng '+money(score.total)+'</h3><ul class="nsFacts">'+row('Đồ trang trí',money(score.goods))+row('Phòng đủ đồ',score.rooms.length+' phòng','+'+score.rooms.length*cosy.room)+row('Phòng cùng phong cách',score.sets.length+' phòng','+'+score.sets.length*cosy.set)+row('Giấy dán, sàn, cửa, mái',Math.round(score.skins/Math.max(1,cosy.skin))+' loại','+'+score.skins)+'</ul>'+
  (missing.length?'<p class="nsNote">Làm thêm <b>'+rooms[missing[0]].name.toLowerCase()+'</b> để nhận '+cosy.room+' điểm: cần '+rooms[missing[0]].needs.map(k=>kinds[k]).join(', ')+' trong cùng một phòng kín.</p>':'<p class="nsNote">Đủ cả '+rooms.length+' loại phòng. Đặt 5 món cùng phong cách trong một phòng để thêm '+cosy.set+' điểm.</p>');
 if(!next)return sheet('Nhà của bạn','<p class="nsBig">'+now.name+'</p><p class="nsNote">Đây là ngôi nhà lớn nhất: '+now.w+' × '+now.d+' m, '+now.floors+' tầng, '+now.room+' món đồ.</p>'+parts);
 const cosyOk=score.total>=next.need,goldOk=coins>=next.cost;
 return sheet('Nâng cấp nhà','<div class="nsGrow"><p><small>Cấp '+state.level+'</small><b>'+now.name+'</b></p>'+icon('up')+'<p><small>Cấp '+(state.level+1)+'</small><b>'+next.name+'</b></p></div>'+
  '<ul class="nsFacts">'+row('Khu đất',now.w+' × '+now.d+' m',next.w*next.d>now.w*now.d?next.w+' × '+next.d+' m':'')+row('Số tầng',now.floors,next.floors>now.floors?next.floors:'')+row('Sức chứa',count+'/'+now.room+' món',next.room+' món')+(fresh?row('Đồ mới trong cửa hàng','',fresh+' món'):'')+sets.filter(q=>q.level===state.level+1).map(q=>row('Kho báu mới','',q.name)).join('')+ranks.filter(q=>q.level===state.level+1).map(q=>row('Khách quý mới','',q.name)).join('')+'</ul>'+
  '<div class="nsNeed'+(cosyOk?' ok':'')+'">'+icon('heart')+'<span>Ấm cúng '+money(score.total)+'/'+money(next.need)+bar(score.total,next.need)+'</span></div>'+parts,
  cosyOk?goldOk?'<button class="go" data-do="levelUp">Nâng cấp '+gold(next.cost)+'</button>':'<button disabled>Thiếu '+money(next.cost-coins)+' vàng</button>':'<button data-do="more" data-to="deco">Trang trí thêm '+money(next.need-score.total)+' điểm</button>')
}
// Two lists: the everyday guests, and the hard ones that open rank by rank.
export function orders(state,{tab,daily,done,who}){
 const vip=tab==='vip',fresh=newJobs(state),dot=k=>fresh.some(i=>isVip(i)===(k==='vip'));
 const tabs='<div class="nsTabs nsWho" role="group" aria-label="Loại khách">'+[['','Khách quen','mail'],['vip','Khách quý','gem']].map(([k,t,i])=>'<button data-guests="'+k+'" aria-pressed="'+(k===tab)+'">'+icon(i)+t+(dot(k)&&k!==tab?'<em></em>':'')+'</button>').join('')+'</div>';
 return sheet('Đơn của khách',tabs+(vip?nobles(state,who):regulars(state,daily,done)))
}
function regulars(state,daily,done){
 const open=openJobs(state),list=[...Array(open).keys()],row=i=>{
  const j=jobs[i],stars=state.jobs[i+1]||0,again=i===daily&&!done;
  return '<li class="'+(stars?'did':'')+'">'+petFace(j.who)+'<div><b>'+j.name+'</b><p>'+j.say+'</p><small>'+(again?'Khách quen hôm nay · ':'')+(stars?starRow(stars):'Thích '+styles[j.like]+' · tặng '+items[j.gift].name.toLowerCase())+'</small></div><button data-job="'+i+'"'+(stars&&!again?'':' class="go"')+'>'+(stars&&!again?'Làm lại':'Nhận')+'</button></li>'
 };
 const today=daily>=0&&!done?[daily]:[],fresh=list.filter(i=>!state.jobs[i+1]),old=list.filter(i=>state.jobs[i+1]&&!today.includes(i));
 return '<p class="nsNote">Khách cho mượn đủ loại đồ, kể cả món bạn chưa mở. Mỗi đơn mới được '+nestPay.jobGold+' vàng, '+nestPay.job+' EXP, thêm '+nestPay.starGold+' vàng mỗi sao và một món quà.</p><ul class="nsJobs">'+[...today,...fresh,...old].map(row).join('')+'</ul>'+(open<everyday&&fresh.length?'<p class="nsNote">Xong một đơn, khách tiếp theo sẽ gõ cửa.</p>':'')
}
const skinWord={w:'Giấy dán',f:'Sàn',r:'',o:'',g:'Mặt đất'};
const skinName=key=>(skinWord[key[0]]?skinWord[key[0]]+' ':'')+skinOf(key).name.replace(/^./,c=>skinWord[key[0]]?c.toLowerCase():c);
function nobles(state,who){
 const stars=starsOf(state.jobs);
 return '<p class="nsNote">Khách quý khó tính và có yêu cầu riêng. Bù lại, mỗi đơn tặng một mẫu đẹp <b>không cửa hàng nào bán</b>. Bạn đang có <b>'+stars+' sao</b> từ mọi đơn.</p>'+ranks.map((r,n)=>{
  const list=ordersOf(n),done=list.filter(k=>state.jobs[k]).length,open=rankOpen(n,state.level,state.jobs),pay=payOf(vipJobs[list[0]-everyday-1]);
  const head='<header><span><b>'+r.name+'</b><small>'+(open?money(pay.gold)+' vàng, '+pay.xp+' EXP mỗi đơn, thêm '+money(pay.starGold)+' vàng mỗi sao':list.length+' đơn khó')+'</small></span><i>'+(open?done+'/'+list.length:icon('lock'))+'</i></header>';
  if(!open&&!done)return '<section class="nsRank shut" style="--ink:'+r.ink[1]+';--pale:'+r.ink[0]+'">'+head+'<div class="nsAsk">'+
   '<span class="'+(state.level>=r.level?'ok':'')+'">'+icon(state.level>=r.level?'check':'up')+'Nhà cấp '+r.level+'</span><span class="'+(stars>=r.stars?'ok':'')+'">'+icon(stars>=r.stars?'check':'star')+Math.min(stars,r.stars)+'/'+r.stars+' sao</span></div>'+
   '<div class="nsPeek">'+list.map(k=>{const key=jobs[k-1].skin;return '<span>'+skinArt(key)+'<small>'+skinOf(key).name+'</small></span>'}).join('')+'</div></section>';
  return '<section class="nsRank" style="--ink:'+r.ink[1]+';--pale:'+r.ink[0]+'">'+head+'<ul class="nsJobs">'+list.map((k,at)=>{
   const j=jobs[k-1],got=state.jobs[k]||0,ready=orderOpen(k,state.level,state.jobs),half=ready&&hasDraft(who,k-1);
   return '<li class="'+(got?'did':ready?'now':'wait')+'">'+petFace(j.who)+'<div><b>'+j.name+'</b>'+(ready&&!got?'<p>'+j.say+'</p>':'')+'<small>'+(got?starRow(got):ready?icon('gift')+skinName(j.skin):icon('lock')+(open?'Sau đơn “'+jobs[list[at-1]-1].name+'”':'Chưa đủ điều kiện'))+'</small></div>'+skinArt(j.skin)+
    (ready?'<button data-job="'+(k-1)+'"'+(got?'':' class="go"')+'>'+(half?'Làm tiếp':got>2?'Làm lại':got?'Thêm sao':'Nhận')+'</button>':'')+'</li>'}).join('')+'</ul></section>'
 }).join('')
}
const amount=(n,unit)=>money(n)+(unit==='%'?'%':'');
const progress=q=>money(q.have)+'/'+amount(q.want,wishes[q.rule.is].unit);
// The row above the room: what is still missing comes first.
export const needRow=(job,mark)=>{
 const chip=(cls,text,ico)=>'<li class="'+cls+'">'+(ico?icon(ico):'')+text[0].toUpperCase()+text.slice(1)+'</li>',ok=n=>n.have>=n.want;
 const rules=mark.rules.map(q=>({q,done:q.ok,html:chip(q.under?q.ok?'cap':'bad':q.ok?'ok':'wish',wishes[q.rule.is].chip(q.rule)+(q.under&&!q.want?q.ok?'':' <b>'+q.have+'</b>':' <b>'+progress(q)+'</b>'),q.under?q.ok?'':'close':q.ok?'check':'')}));
 const needs=mark.needs.map(n=>({done:ok(n),html:chip(ok(n)?'ok':'',n.want+' '+kinds[n.kind]+(n.want>1&&!ok(n)?' <b>'+n.have+'/'+n.want+'</b>':''),ok(n)?'check':'')}));
 const extra=[['like',styles[job.like]],['many','Khác nhau']].map(([k,t])=>chip('bonus'+(ok(mark[k])?' ok':''),t+' <b>'+Math.min(mark[k].have,mark[k].want)+'/'+mark[k].want+'</b>','star'));
 const all=mark.rules.length?[...rules,...needs]:needs,html=l=>l.map(q=>q.html).join('');
 return '<ul class="nsNeeds">'+(mark.rules.length?html(all.filter(q=>!q.done))+extra.join('')+html(all.filter(q=>q.done)):html(all)+extra.join(''))+'</ul>'
};
// The guest's letter: with a hard order it lists every wish and how far it is.
export function brief(job,mark,{vip,half}){
 const say='<div class="nsSay">'+petFace(job.who)+'<p><b>'+petNames[job.who]+'</b>'+job.say+'</p></div>',go='<button class="go" data-do="shut">'+(half?'Làm tiếp':'Bắt đầu trang trí')+'</button>';
 if(!vip)return sheet(job.name,say+'<p class="nsNote">Đủ đồ khách cần là giao được phòng. Muốn thêm sao, dùng đồ phong cách <b>'+styles[job.like]+'</b> và chọn nhiều món khác nhau.</p>',go);
 const row=(ok,text,now,cls='')=>'<li class="'+(ok?'ok':'')+cls+'">'+icon(ok?'check':'star')+'<span>'+text+'</span><b>'+now+'</b></li>';
 const wish=q=>'<li class="'+(q.ok?'ok':q.under?'bad':'')+'">'+icon(q.ok?'check':q.under?'close':'more')+'<span>'+wishes[q.rule.is].say(q.rule)+'</span><b>'+(q.under&&!q.want?q.have||'':progress(q))+'</b></li>';
 return sheet(job.name,say+
  '<h3>Yêu cầu riêng</h3><ul class="nsWishes">'+mark.rules.map(wish).join('')+'</ul>'+
  '<h3>Đồ khách cần</h3><ul class="nsNeeds full">'+mark.needs.map(n=>'<li class="'+(n.have>=n.want?'ok':'')+'">'+(n.have>=n.want?icon('check'):'')+n.want+' '+kinds[n.kind]+(n.want>1&&n.have<n.want?' <b>'+n.have+'/'+n.want+'</b>':'')+'</li>').join('')+'</ul>'+
  '<h3>Thêm sao</h3><ul class="nsWishes">'+row(mark.like.have>=mark.like.want,mark.like.want+' món phong cách '+styles[job.like],mark.like.have+'/'+mark.like.want,' bonus')+row(mark.many.have>=mark.many.want,mark.many.want+' món khác nhau',mark.many.have+'/'+mark.many.want,' bonus')+'</ul>'+
  '<p class="nsNote">'+(job.build?'Bạn được đập tường, chia phòng và xây thêm trên khu đất này. ':'Bạn được sơn sửa tường và sàn. ')+'Đồ mượn miễn phí, đặt tối đa '+limitOf(job)+' món. Phòng đang làm dở được giữ trên máy này.</p>'+
  '<div class="nsGiftRow">'+skinArt(job.skin)+'<span>Quà tặng <b>'+skinName(job.skin)+'</b></span></div>',
  (half?'<button data-do="restart">Làm lại từ đầu</button>':'')+go)
}
export function thanks(job,stars,pay,gift,{skin,opened,next,kept}={}){
 const gifts=gift?(skin?'<p class="nsGiftRow big">'+skinArt(skin)+'<span>Mẫu mới, dùng mãi <b>'+skinName(skin)+'</b></span></p>':'')+'<p class="nsGiftRow">'+thumb(gift)+'<span>Quà tặng <b>'+items[gift].name+'</b></span></p>':'';
 const news=opened?.length?'<p class="nsNote"><b>'+opened.map(n=>ranks[n].name).join(', ')+'</b> vừa tới. Xem ở mục Khách quý nhé!</p>':next!==undefined?'<p class="nsNote">Khách kế tiếp đang chờ: <b>'+jobs[next].name+'</b>.</p>':stars<3?'<p class="nsNote">Muốn thêm sao, quay lại đơn này lúc nào cũng được'+(kept?', căn phòng vẫn còn đó':'')+'.</p>':'';
 return sheet(job.name,'<div class="nsThanks">'+petFace(job.who)+starRow(stars)+'<p>'+(stars>2?'Đẹp hơn cả trong mơ! Cảm ơn bạn nhiều lắm!':stars>1?'Em thích lắm! Cảm ơn bạn nhé!':'Có phòng mới rồi! Cảm ơn bạn!')+'</p><p class="nsPay">'+(pay.gold?gold(pay.gold)+' <b>+'+pay.xp+' EXP</b>':'Lần này không có thêm sao mới nên chưa có thưởng.')+'</p>'+gifts+news+'</div>','<button data-do="snap">'+icon('camera')+'Chụp ảnh</button><button class="go" data-do="leaveJob">Về nhà</button>')
}
export const extras=(state,look,hour,guest)=>sheet('Thêm',
 '<h3>Thời điểm</h3><div class="nsPick">'+[['sang','Ban ngày'],['chieu','Hoàng hôn'],['toi','Buổi tối'],['mua','Trời mưa']].map(([k,t])=>'<button data-hour="'+k+'" aria-pressed="'+(k===hour)+'">'+icon(k)+t+'</button>').join('')+'</div>'+
 (guest?'':'<h3>Bản thiết kế</h3><ul class="nsSaves">'+state.saves.map((s,i)=>'<li><b>'+(i+1)+'</b><span>'+(s?s.name:'Trống')+'</span>'+(s?'<button data-load="'+i+'">Dùng</button>':'')+'<button data-keep="'+i+'">'+(s?'Lưu đè':'Lưu nhà này')+'</button></li>').join('')+'</ul>')+
 '<div class="nsLinks"><button data-do="snap">'+icon('camera')+'Chụp ảnh</button>'+(guest?'':'<button data-do="visit">'+icon('friends')+'Thăm nhà bạn</button>')+'<button data-do="help">'+icon('help')+'Cách chơi</button></div>');
export const help=()=>sheet('Cách chơi','<ul class="nsHelp">'+[
 ['walk','Dạo chơi','Chạm sàn để đi, chạm ghế hay giường để ngồi và nằm, chạm đèn để bật tắt.'],
 ['sofa','Trang trí','Chọn một món rồi kéo trong nhà. Xoay, đổi màu, phóng to thu nhỏ, đặt đồ nhỏ lên bàn, treo tranh lên tường.'],
 ['gem','Kho báu','Mười bộ sưu tập hiếm. Mỗi món mở ra khi bạn đạt mốc của nó và đã có món đứng trước. Đủ bảy món thì được tặng món thứ tám.'],
 ['hammer','Xây nhà','Kéo để vẽ phòng, tường, nền. Gắn cửa, đổi kiểu mái. Sửa bao nhiêu cũng miễn phí.'],
 ['brush','Sơn sửa','Chọn giấy dán hoặc sàn rồi chạm vào tường, sàn. Mỗi mẫu chỉ mua một lần.'],
 ['mail','Đơn khách','Trang trí phòng cho khách để nhận vàng, EXP và quà. Đồ được cho mượn hết. Khách quý khó tính hơn và tặng mẫu giấy dán, sàn, mái, cửa hiếm.'],
 ['up','Nâng cấp','Điểm ấm cúng đủ cao thì mở rộng đất, xây thêm tầng, đặt nhiều đồ hơn.'],
 ['turn','Góc nhìn','Một ngón để xoay, hai ngón để dời và thu phóng. Lúc vẽ phòng, dùng hai ngón để xoay.']
].map(([k,t,s])=>'<li>'+icon(k)+'<p><b>'+t+'</b>'+s+'</p></li>').join('')+'</ul>');
export const neighbours=list=>sheet('Thăm nhà bạn',!list?'<p class="nsNote">Đang tìm hàng xóm…</p>':list.length?'<ul class="nsFriends">'+list.map(f=>'<li><b>'+f.name+'</b><button data-friend="'+f.id+'">Ghé chơi</button></li>').join('')+'</ul>':'<p class="nsNote">Chưa có ai xây nhà. Rủ bạn cùng chơi nhé!</p>');
export const photo=url=>sheet('Ảnh nhà bạn','<img class="nsShot" alt="Ảnh ngôi nhà vừa chụp" src="'+url+'">','<button data-do="shut">Đóng</button><a class="go" download="to-am.png" href="'+url+'">Lưu ảnh</a>');
