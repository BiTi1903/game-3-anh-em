// The map of everything the character level opens: Tổ Ấm first, then the islands,
// then the games and the rest level by level. A new player meets it on the first visit.
import {symbol} from './symbols.js?v=08808a20e911';
import {glyph} from './scene-ui.js?v=08808a20e911';
import {icon} from './game-menu.js?v=08808a20e911';
import {money} from './format.js?v=08808a20e911';
import {expFor,levelProgress} from './experience.js?v=08808a20e911';
import {doorNotes,featureNames,isOpen,openLevel,paced,steps} from './journey.js?v=08808a20e911';
import {levelForStorey,levels,tall} from './nest-data.js?v=08808a20e911';
import {site} from './site.js?v=08808a20e911';

const isles={farm:'app/windmill.webp',pets:'app/hatchling.webp',fish:'app/coral.webp',guard:'app/bastion.webp'};
const firstNotes={farm:'Trồng cây, hái quả và chế biến.',dress:'Thử đồ miễn phí, mua rồi mặc ngay.',bloom:'Đặt bom mở đường, né ô trong tầm nổ.'};
const noteOf=key=>doorNotes[key]||firstNotes[key];
const known={dress:'shirt',map:'aim',guns:'muzzle',ranks:'medal',kitchen:'cook'};
const drawn={
 workshop:'<path fill="#ffb37a" d="M5 12h18l-2 13H7z"/><path fill="#c9f7ff" d="M8 12q0-8 6-8t6 8z"/><path d="M3 12h22M14 4V2"/><circle cx="14" cy="18" r="2.6" fill="#ffd655"/>',
 orders:'<path fill="#f6b475" d="M3 9l11-6 11 6v11l-11 6-11-6z"/><path d="M3 9l11 6 11-6M14 15v11"/><path stroke="#fff6dc" stroke-width="2.6" d="m8.500 6.300 11 6v4"/>',
 farmQuests:'<rect x="5" y="4" width="18" height="22" rx="3" fill="#fff9dc"/><rect x="9" y="1.500" width="10" height="5.500" rx="2" fill="#73d596"/><path stroke="#2f9b66" stroke-width="2.6" d="m9 14 2 2 4-4M9 21l2 2 4-4"/>',
 camera:'<rect x="2" y="8" width="24" height="17" rx="4" fill="#70b7ff"/><path fill="#fff6dc" d="M9 8l2-4h6l2 4z"/><circle cx="14" cy="16.500" r="5.500" fill="#fff6dc"/><circle cx="14" cy="16.500" r="2.500" fill="#33246b"/>',
 visits:'<circle cx="9" cy="9" r="4.500" fill="#ffd4a3"/><circle cx="20" cy="10" r="3.800" fill="#ffb799"/><path fill="#ff8498" d="M1.500 24q0-9 7.500-9t7.500 9z"/><path fill="#8cc4ef" d="M18 24q0-5-2-7.500 2-1.500 4-1.500 6.500 0 6.500 9z"/>',
 trips:'<path fill="#fff9dc" d="M2 7l8-3 8 3 8-3v17l-8 3-8-3-8 3z"/><path d="M10 4v17M18 7v17"/><path stroke="#f0384f" stroke-width="2.4" stroke-dasharray="2 3.500" d="M5 18q5-9 8-4t9-5"/>',
 dive:'<path fill="#8ce0ff" d="M2 9q6-4 12 0t12 0v16H2z"/><path fill="#ffd655" d="M8 17q6-6 12 0-6 6-12 0z"/><path fill="#ffd655" d="m8 17-4-3v6z"/><circle cx="16.500" cy="16.300" r=".9"/><path d="M21 6V3m-3 2V2"/>',
 cargo:'<path fill="#f6b475" d="M3 16h22l-4 7H7z"/><path fill="#fff6dc" d="M13 3v11H5zM16 5v9h7z"/><path stroke="#8cc4ef" stroke-width="2.600" d="M2 26q3-2 6 0t6 0 6 0 6 0"/>',
 build:'<path fill="#b8643f" d="M12 11l4 4L7 25q-2 2-4 0t0-4z"/><path fill="#c5d4e6" d="M11 5l5-3 10 9-4 5-3-3-3 2-5-5z"/>',
 decor:'<path fill="#ff8fb4" d="M12 25V15L6 11V6m6 13 7-5V6m-7 9V4" stroke-width="7"/><path stroke="#ff8fb4" stroke-width="3.400" d="M12 25V15L6 11V6m6 13 7-5V6m-7 9V4"/><path d="M4 26h18"/>',
 breed:'<path fill="#ff7a98" d="M14 25Q1 16 3 8.500 6 2 14 8q8-6 11 .5Q27 16 14 25z"/><path stroke="#fff" stroke-width="2.200" d="M7 11q1-3 4-2.500"/>',
 press:'<rect x="6" y="11" width="16" height="13" rx="3" fill="#ff7a98"/><path fill="#c5d4e6" d="M8 7h12v4H8z"/><path d="M14 7V2M9 2h10M4 26h20"/><path fill="#73d596" d="M11 14q3-2 6 0-3 3-6 0z"/>'
};
const pictureOf=key=>drawn[key]?'<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="#142d56" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+drawn[key]+'</svg>':icon(known[key]||key);

const tag=(user,key)=>isOpen(user,key)?'<em class="doorTag open">✓ Đã mở</em>':'<em class="doorTag">'+symbol('lock')+'Cấp '+openLevel(key)+'</em>';
const card=(user,key,body,kind='')=>'<button type="button" class="doorCard '+kind+(isOpen(user,key)?'':' locked')+'" data-door="'+key+'">'+body+'</button>';
const missing=(user,key)=>money(Math.max(0,expFor(openLevel(key))-(user.xp||0)));

// What the house itself gains as it grows, from the numbers that admin can change.
export function houseSteps(){
 const rows=[[1,'Nhận nhà'],[levelForStorey(1),'Tầng 2'],[tall.deck,'Sân thượng'],[levelForStorey(2),'Tầng 3'],[tall.four,'Tầng 4'],[levels.length,levels.at(-1).name]];
 return rows.filter(([level])=>level>0).sort((a,b)=>a[0]-b[0])
}
function nestHero(user){
 const open=isOpen(user,'nest'),at=openLevel('nest'),aim=expFor(at),have=Math.min(user.xp||0,aim);
 return '<section class="nestPromise'+(open?'':' locked')+'"><div class="nestPicture"><img alt="" src="art/nest-house.webp" width="600" height="500">'+
  '<span class="nestLock">'+(open?'✓ Đã mở':symbol('lock')+'Mở ở cấp '+at)+'</span></div><div class="nestStory"><h3>'+(site.labels.nest||featureNames.nest)+'</h3>'+
  '<p>Ngôi nhà của riêng bạn trên mây. Tự xây phòng, sơn tường, đặt đồ, rồi rủ bạn sang chơi.</p>'+
  '<ul class="nestJoys"><li>Bơi, đánh đàn, lái xe</li><li>Mở tiệc cùng bạn</li><li>Đón khách, kiếm vàng</li></ul>'+
  (open?'':'<div class="nestBar"><progress aria-label="EXP tới khi mở Tổ Ấm" max="'+aim+'" value="'+have+'"></progress><span>Còn '+missing(user,'nest')+' EXP</span></div>')+
  '<button type="button" class="'+(open?'yellow':'light')+'" data-door="nest">'+(open?'Vào Tổ Ấm '+symbol('next'):'Cách mở Tổ Ấm')+'</button></div>'+
  '<ol class="houseSteps" aria-label="Nhà lớn dần theo cấp nhà">'+houseSteps().map(([level,name])=>'<li><b>'+name+'</b><small>Nhà cấp '+level+'</small></li>').join('')+'</ol></section>'
}
export function doorMapBody(user,offline=false){
 const list=steps().map(([n,keys])=>[n,keys.filter(k=>!(offline&&k==='visits'))]).filter(([,keys])=>keys.length),all=list.flatMap(([,keys])=>keys);
 const {level,have,need}=levelProgress(user.xp),next=paced(user)?list.find(([n])=>n>level)?.[0]:0;
 const places=all.filter(k=>isles[k]).map(k=>card(user,k,'<img alt="" src="'+isles[k]+'" width="560" height="560">'+tag(user,k)+'<b>'+(site.labels[k]||featureNames[k])+'</b>','isle')).join('');
 const rows=list.map(([n,keys])=>[n,keys.filter(k=>!isles[k]&&k!=='nest')]).filter(([,keys])=>keys.length).map(([n,keys])=>
  '<li class="'+(isOpen(user,keys[0])?'reached':n===next?'next':'')+'"><b class="doorLevel">Cấp '+n+'</b><div>'+keys.map(k=>
   card(user,k,'<i>'+pictureOf(k)+'</i><span>'+(site.labels[k]||featureNames[k])+'</span>'+(isOpen(user,k)?'<em class="doorTag open" aria-label="Đã mở">✓</em>':'<em class="doorTag" aria-label="Chưa mở">'+symbol('lock')+'</em>'))).join('')+'</div></li>').join('');
 return '<div class="doorNow"><b>Bạn đang ở cấp '+level+'</b><progress aria-label="EXP tới cấp tiếp theo" max="'+need+'" value="'+have+'"></progress><span>'+have+'/'+need+' EXP</span></div>'+
  (all.includes('nest')?nestHero(user):'')+(places?'<section><h3>Các đảo</h3><div class="doorIsles">'+places+'</div></section>':'')+
  (rows?'<section><h3>Trò chơi và tính năng</h3><ol class="doorPath">'+rows+'</ol></section>':'')
}
// Resolves with a feature to go to, 'goal' for the page of the character level, or ''.
export function doorMap(user,{intro,focus,offline,tone}){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');
  d.id='doorMap';d.className='gameWindow';d.setAttribute('aria-labelledby','doorMapTitle');
  d.innerHTML='<div class="modal-head"><h2 id="doorMapTitle">'+(intro?'Khám phá Đảo Bí Ẩn':'Lộ trình mở khóa')+'</h2><button type="button" class="exit" value="" aria-label="Đóng">'+glyph('close')+'</button></div>'+
   '<div class="body">'+doorMapBody(user,offline)+'</div><div class="doorFoot"><p aria-live="polite"></p><button type="button" class="yellow" value="'+(intro||!paced(user)?'':'goal')+'">'+(intro?'Vào chơi':paced(user)?'Kiếm EXP':'Đóng')+'</button></div>';
  const say=d.querySelector('.doorFoot p');
  function tell(key){
   for(const b of d.querySelectorAll('.doorCard'))b.classList.toggle('picked',b.dataset.door===key);
   say.innerHTML='<b>'+(site.labels[key]||featureNames[key])+' · Cấp '+openLevel(key)+'</b> Còn '+missing(user,key)+' EXP. '+noteOf(key)
  }
  if(focus&&!isOpen(user,focus))tell(focus);
  else say.textContent=paced(user)?'Làm mục tiêu và nhiệm vụ để nhận EXP. Chạm mục có khóa để xem.':'Bạn đã mở hết mọi mục.';
  d.onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   const key=b.dataset.door;
   if(!key)return d.close(b.value);
   if(isOpen(user,key))return d.close(key);
   tell(key);tone('guide')
  };
  d.onclose=()=>{d.remove();resolve(d.returnValue)};
  document.body.append(d);d.showModal();
  d.querySelector('.doorFoot button').focus({preventScroll:true})
 })
}
