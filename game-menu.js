import {symbol} from './symbols.js?v=cf57867c30e8';
const pictures={
 bloom:'<circle cx="13" cy="16" r="10" fill="#374475"/><path d="M15 6q3-8 8 0" stroke="#ffae30"/><path d="M7 15q0-4 4-5" stroke="white"/><path d="m21 6-3-3m5 0 1-2m0 6 3-1" stroke="#fa5a50"/>',
 cards:'<rect x="4" y="3" width="14" height="20" rx="3" fill="#70b7ff" transform="rotate(-15 11 13)"/><g transform="rotate(12 17 15)"><rect x="10" y="4" width="15" height="21" rx="3" fill="white"/><path d="M17 20q-9-8-4-10 2-1 4 2 4-5 6 0 1 3-6 8" stroke="none" fill="#f74768"/></g>',
 pool:'<circle cx="14" cy="14" r="12" fill="#27395d"/><circle cx="13" cy="13" r="8" fill="white"/><circle cx="13" cy="11" r="2"/><circle cx="13" cy="15.5" r="2.5"/>',
 caro:'<rect x="2" y="2" width="24" height="24" rx="5" fill="#fff9da"/><path d="m6 6 7 7m0-7-7 7" stroke-width="3" stroke="#ff5462"/><circle cx="18" cy="18" r="4" stroke-width="3" stroke="#2589ff"/>',
 fish:'<path d="M8 14 2 7v14Z" fill="#ff7848"/><ellipse cx="16" cy="14" rx="10" ry="9" fill="#ffc441"/><path d="M14 7q-4 6 0 14" stroke="#fff" stroke-width="3"/><circle cx="21" cy="12" r="1.2"/>'
};
 const diffIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="14" width="32" height="44" rx="9" fill="#4cc9ff" stroke="#11214b" stroke-width="5"/><rect x="41" y="22" width="32" height="44" rx="9" fill="#ffd84d" stroke="#11214b" stroke-width="5"/><circle cx="23" cy="36" r="8" fill="#fff"/><circle cx="57" cy="44" r="8" fill="#ff5484"/></svg>';
 const colorIcon='<svg viewBox="0 0 80 80" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="10" y="10" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="43" y="10" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="10" y="43" width="27" height="27" rx="8" fill="#ff6b8b" stroke="#11214b" stroke-width="5"/><rect x="43" y="43" width="27" height="27" rx="8" fill="#ffe156" stroke="#11214b" stroke-width="5"/></svg>';
function icon(key){
 if(key==='colorFind')return colorIcon;
 if(key==='diff')return diffIcon;
 return pictures[key]?'<svg aria-hidden="true" viewBox="0 0 28 28" fill="none" stroke="#142d56" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+pictures[key]+'</svg>':symbol(key)
}
export function gameMenu(act,others,offline,maps){
 const card=(action,label,note,key=action)=>act(action,'<i>'+icon(key)+'</i><span>'+label+'<small>'+note+'</small></span>','light');
 const row=(title,html)=>'<section><h3>'+title+'</h3><div>'+html+'</div></section>';
 const cooks=others.filter(p=>p.cafe).length,garden=others.filter(p=>p.maze).length;
 const action=row('Hành động',card('map','Đấu súng','Pixel · 8 bản đồ','aim')+card('bloom','Bom Hoa',maps+' bản đồ')+card('maze','Mê cung',garden?garden+' bạn đang chơi':'Khám phá · Đua'));
 const friends=row('Chơi cùng bạn',card('cards','Tiến lên',offline?'Đấu với máy':'2–4 người')+card('pool','Bida',offline?'Cùng máy':'2 người')+card('caro','Cờ caro','1 đấu 1'));
 return '<div class="gameShelf">'+(others.length===1?friends+action:action+friends)+
  row('Thư giãn',card('kitchen','Bếp',cooks?cooks+' bạn trong bếp':'Mở quán','cook')+
  card('fish','Cá lớn nuốt cá bé','Chơi đơn')+card('diff','Tìm điểm khác','Chơi đơn')+card('colorFind','Tìm màu','Chơi đơn'))+'</div>'
}
