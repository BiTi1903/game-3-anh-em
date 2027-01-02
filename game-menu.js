import {symbol} from './symbols.js?v=d605212ce3fa';
import {turnMs} from './turn-clock.js?v=d605212ce3fa';
import {places} from './places.js?v=d605212ce3fa';
import {featureOf,isOpen,openLevel} from './journey.js?v=d605212ce3fa';
import {arenaMaps,bloomMapIds} from './arena-config.js?v=d605212ce3fa';
import {boards} from './fame-rules.js?v=d605212ce3fa';
import {playBuild} from './site.js?v=d605212ce3fa';
const pictures={
 bloom:'<circle cx="13" cy="16" r="10" fill="#374475"/><path d="M15 6q3-8 8 0" stroke="#ffae30"/><path d="M7 15q0-4 4-5" stroke="white"/><path d="m21 6-3-3m5 0 1-2m0 6 3-1" stroke="#fa5a50"/>',
 guard:'<path d="M14 2.5 24 6v8q0 8-10 12Q4 22 4 14V6z" fill="#4fbf8b"/><path d="M14 21v-7" stroke="#fff6c9"/><path d="M14 15q-6.5 0-6.5-6 6.5 0 6.5 6m0-1q0-5.5 6.5-5.5 0 5.5-6.5 5.5" fill="#fff6c9" stroke-width="1.3"/>',
 house:'<path d="M5 13v11h18V13" fill="#fff3da"/><path d="M2 14 14 4l12 10" fill="#ee7a5f"/><path d="M11 24v-7h6v7" fill="#8a5a3c"/>',
 crown:'<path d="M3 9l6 5 5-9 5 9 6-5-2 12H5z" fill="#ffd257"/><path d="M5 24h18" stroke-width="3"/><circle cx="14" cy="17" r="1.6" fill="#ff5f95"/>',
 cards:'<rect x="4" y="3" width="14" height="20" rx="3" fill="#70b7ff" transform="rotate(-15 11 13)"/><g transform="rotate(12 17 15)"><rect x="10" y="4" width="15" height="21" rx="3" fill="white"/><path d="M17 20q-9-8-4-10 2-1 4 2 4-5 6 0 1 3-6 8" stroke="none" fill="#f74768"/></g>',
 pool:'<circle cx="14" cy="14" r="12" fill="#27395d"/><circle cx="13" cy="13" r="8" fill="white"/><circle cx="13" cy="11" r="2"/><circle cx="13" cy="15.5" r="2.5"/>',
 caro:'<rect x="2" y="2" width="24" height="24" rx="5" fill="#fff9da"/><path d="m6 6 7 7m0-7-7 7" stroke-width="3" stroke="#ff5462"/><circle cx="18" cy="18" r="4" stroke-width="3" stroke="#2589ff"/>',
 fish:'<path d="M8 14 2 7v14Z" fill="#ff7848"/><ellipse cx="16" cy="14" rx="10" ry="9" fill="#ffc441"/><path d="M14 7q-4 6 0 14" stroke="#fff" stroke-width="3"/><circle cx="21" cy="12" r="1.2"/>'
};
 const colorIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="10" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="43" y="10" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="10" y="43" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="43" y="43" width="27" height="27" rx="8" fill="#ffe156" stroke="#11214b" stroke-width="5"/></svg>';
export function icon(key){
 if(key==='colorFind')return colorIcon;
 return pictures[key]?'<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="#142d56" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+pictures[key]+'</svg>':symbol(key)
}
const guides={
 fame:'Vuốt để qua từng sảnh. Chạm một người đứng đầu để ngắm trang phục và thả tim.',
 nest:'Chọn một ngôi nhà rồi tự xây phòng, sơn tường, đặt đồ. Trang trí phòng cho khách để kiếm vàng.',
 guard:'Trồng cây để chặn quái đi từ bên phải. Trồng cùng loại lên nhau để cây lên sao. Gọi Pet khi nguy cấp.',
 bloom:'Đặt bom để mở đường, rồi tránh các ô trong tầm nổ.',
 maze:'Tìm cổng xanh. Chọn khám phá để tự tìm đường hoặc đua cùng bạn.',
 cards:'Lá viền sáng là gợi ý. Chơi đến khi xếp đủ hạng.',
 pool:'Kéo lùi để ngắm, thả để đánh. Được đặt bi trắng sau lỗi.',
 caro:'Chạm hai lần để đặt quân. Xếp năm quân liên tiếp để thắng.',
 kitchen:'Xem ảnh món khách gọi, chọn nguyên liệu và làm theo mẫu rồi giao món.',
 colorFind:'Chạm ô có màu khác trước khi hết giờ.',
 farm:'Gieo, tưới rồi hái. Vào Xưởng để xay thức ăn hoặc nấu món giao hàng.',
 pets:'Chọn Pet để xem món bé ăn. Chạm đất trên đảo để gọi bé tới.',
 fish:'Bật Cho ăn rồi chạm nước, mỗi lần một viên. Vuốt vùng đục để lau bể.'
};
// The two ways to play Đấu súng, told apart the same way as its own buttons are.
const fingers='(pointer:coarse),(max-width:820px)';
function aimGuide(user){
 if(!(globalThis.matchMedia?.(fingers).matches??true))return 'Đi bằng WASD, rê chuột để ngắm, nhấp trái để bắn. Nhấn Shift để tăng tốc né đạn.';
 const [move,aim]=user.leftHand?['phải','trái']:['trái','phải'];
 return 'Kéo bên '+move+' để di chuyển, kéo bên '+aim+' để ngắm, chạm nút đỏ để bắn. Nấp sau vật cản để né đạn.'
}
// On a low screen the groups stand beside the games. A tap goes to a group, and
// the group in view stays marked while the games scroll. A soft edge says that
// there is more below.
export function shelfNav(modal){
 const shelf=modal.querySelector('.gameShelf'),nav=modal.querySelector('.shelfNav'),rows=[...shelf.querySelectorAll(':scope>section')];
 const mark=n=>[...nav?.children||[]].forEach((b,i)=>i===n?b.setAttribute('aria-current','true'):b.removeAttribute('aria-current'));
 const left=()=>modal.scrollHeight-modal.clientHeight-modal.scrollTop;
 let held=0;
 function follow(){
  // The window is shared: the next page in it scrolls on its own.
  if(!shelf.isConnected){modal.onscroll=null;watch.disconnect();return}
  shelf.classList.toggle('moreBelow',left()>8);
  if(performance.now()<held)return;
  const top=modal.querySelector('.modal-head').getBoundingClientRect().bottom+40;
  mark(left()<2&&modal.scrollTop?rows.length-1:Math.max(0,rows.findLastIndex(r=>r.getBoundingClientRect().top<=top)))
 }
 const watch=new ResizeObserver(follow);watch.observe(shelf);
 modal.onscroll=follow;
 if(nav)nav.onclick=e=>{
  const b=e.target.closest('[data-shelf]');if(!b)return;
  held=performance.now()+700;mark(+b.dataset.shelf);
  rows[+b.dataset.shelf].scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'})
 }
}
export function gameMenu(act,others,offline,user={}){
 let tips='',hidden=0;
 const groups=[];
 const card=(action,label,note,key=action)=>{
  const door=featureOf(action);
  if(!isOpen(user,door)){
   hidden++;
   return act(action,'<i>'+icon('lock')+'</i><span>'+label+'<small>Mở ở cấp '+openLevel(door)+'</small></span>','light lockedGame')
  }
  tips+='<p><b>'+label+'</b> '+(['cards','pool','caro'].includes(action)?turnMs/1000+' giây mỗi lượt. ':'')+(action==='map'?aimGuide(user):guides[action])+'</p>';
  return act(action,'<i>'+icon(key)+'</i><span>'+label+'<small>'+note+'</small></span>','light')
 };
 const row=(title,html)=>{
  if(!html){tips='';return ''}
  const guide=!tips?'<h3>'+title+'</h3>':'<details class="modeTips" name="modeTip"><summary>'+title+'<span aria-label="Cách chơi">?</span></summary>'+tips+'</details>';
  tips='';
  groups.push(title);
  return '<section>'+guide+'<div>'+html+'</div></section>'
 };
 const cooks=others.filter(p=>p.cafe).length,garden=others.filter(p=>p.maze).length;
 const action=row('Hành động',card('map','Đấu súng','Pixel · '+arenaMaps.length+' bản đồ','aim')+card('bloom','Bom Hoa',bloomMapIds.length+' bản đồ')+card('maze','Mê cung',garden?garden+' bạn đang chơi':'Khám phá · Đua'));
 const friends=row('Chơi cùng bạn',(playBuild?'':card('cards','Tiến lên',offline?'Chơi với máy':'2–4 người'))+card('pool','Bida',offline?'2 người · 1 máy':'2 người')+card('caro','Cờ caro','1 đấu 1'));
 const shelf=(others.length===1?friends+action:action+friends)+
  row('Thư giãn',card('kitchen','Bếp',cooks?cooks+' bạn trong bếp':'Mở quán','cook')+
  card('guard','Vườn Hộ Vệ','80 màn · Vô tận')+card('colorFind','Tìm màu','Chơi một mình'))+
  row('Nhà và danh vọng',card('nest','Tổ Ấm','Xây và trang trí nhà','house')+(offline?'':card('fame','Sảnh Danh Vọng',boards.length+' sảnh 3D','crown')))+
  row('Đảo Kỳ Bí',card('farm',places.farm,'Trồng và chế biến','sprout')+card('pets',places.pets,'Chăm và khám phá','pet')+card('fish',places.fish,'Nuôi cá và lặn biển'));
 // One or two groups need no list of their own.
 const nav=groups.length<3?'':'<nav class="shelfNav" aria-label="Nhóm trò">'+groups.map((name,i)=>'<button type="button" data-shelf="'+i+'"'+(i?'':' aria-current="true"')+'>'+name+'</button>').join('')+'</nav>';
 return nav+'<div class="gameShelf">'+shelf+
  (hidden?'<p class="note moreGames">'+hidden+' trò mở dần khi lên cấp. '+act('doorMap','Xem lộ trình','light')+'</p>':'')+'</div>'
}
