import {discoveryLevel,discoveryPage,portraitPosition,eggName} from './discoveries.js';
import {icon as symbol} from './game-menu.js';
import {glyph} from './scene-ui.js';
import {places} from './places.js';
import {offline} from './profile.js';
import {lockText} from './journey.js';
import {leftOut} from './site.js';

// Each step names the feature that has to be open before it is shown.
const allSteps=[
 ['#goal','quest','Mục tiêu','Làm mục tiêu ở đây để nhận nhiều EXP. Lên cấp sẽ mở thêm '+(leftOut('map')?'đảo và tính năng mới.':'đảo và trò mới.')],
 ['#menu [data-act=dress]','shirt','Thời trang','Thử đồ miễn phí, mua ngay tại chỗ bằng vàng hoặc làm nhiệm vụ để mở. Chọn đồ rồi chạm <b>Mặc ngay</b>.'],
 ...leftOut('map')?[]:[['#map','pad','Chế độ chơi','Chọn trò để chơi ngay. '+(offline?'Chơi với máy hoặc hai người một máy.':'Chạm <b>Tạo phòng</b> để mời bạn.')]],
 ['#menu [data-act=quests]','quest','Nhiệm vụ','Mỗi nhiệm vụ xong cho vàng, kim cương và EXP.'],
 ['#isles','sprout',places.farm,'Mở Đảo Kỳ Bí rồi chọn '+places.farm+'. Gieo cà rốt, tưới rồi thu hoạch. Chế biến ở <b>Xưởng</b> để có thức ăn.','farm','workshop'],
 ['#isles','pet',places.pets,'Mở Đảo Kỳ Bí rồi chọn '+places.pets+'. Ấp trứng, rồi chạm hình Pet trong danh sách để cho ăn. Chạm lại để bỏ chọn.','pets'],
 ['#isles','fish',places.fish,'Mở Đảo Kỳ Bí rồi chọn '+places.fish+'. Bấm <b>Cho ăn</b>, rồi chạm nước để thả thức ăn. Bấm Dừng để ngắm cá.','fish'],
 ['#map','cook','Bếp','Mở Chọn trò rồi chọn Bếp. Ghim công thức nếu cần. Mở quán, giao món đúng bàn rồi chạm đồng vàng để thu tiền.','kitchen'],
 ['#map','maze','Mê cung','Mở Chọn trò rồi chọn Mê cung. Tìm cổng xanh trước đối thủ.','maze']
];
export function tour(tone,open=()=>true){
 const later=key=>key&&!open(key)?' '+lockText(key)+'.':'';
 const steps=allSteps.map(([at,icon,title,body,feature,next])=>[at,icon,title,body+later(next),feature]).filter(([target,,,,feature])=>(!feature||open(feature)&&!leftOut(feature))&&!document.querySelector(target)?.hidden);
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.id='islandTour';d.setAttribute('aria-labelledby','tourTitle');
  d.innerHTML='<div class="beacon"></div><section><div class="tourTop"><b></b><button data-tour="skip">Bỏ qua</button></div><div class="tourStory" aria-live="polite"></div><div class="tourKeys"><button data-tour="prev" class="light" aria-label="Quay lại">'+symbol('prev')+'</button><div></div><button class="yellow" data-tour="next"></button></div></section>';
  document.body.append(d);
  const $=s=>d.querySelector(s),card=$('section'),spot=$('.beacon'),next=$('[data-tour=next]');
  let n=0;
  function locate(){
   if(!d.open)return;
   const target=document.querySelector(steps[n][0]);
   if(!target?.offsetWidth){spot.hidden=true;return}
   spot.hidden=false;
   const r=target.getBoundingClientRect();
   Object.assign(spot.style,{left:r.left-5+'px',top:r.top-5+'px',width:r.width+10+'px',height:r.height+12+'px'});
   const h=d.clientHeight,half=(h-card.offsetHeight)/2;
   const left=(d.clientWidth-card.offsetWidth)/2;
   const middle=r.right<left-10||r.left>d.clientWidth-left+10;
   const top=middle?half:r.top+r.height/2<h/2?Math.max(r.bottom+22,half):Math.min(r.top-card.offsetHeight-21,half);
   card.style.top=Math.max(8,Math.min(h-card.offsetHeight-12,top))+'px'
  }
  function paint(){
   const [,icon,title,body]=steps[n];
   $('.tourTop b').textContent='ĐẢO BÍ ẨN  ·  '+(n+1)+' / '+steps.length;
   $('.tourStory').innerHTML='<div>'+symbol(icon)+'<h2 id="tourTitle">'+title+'</h2></div><p>'+body+'</p>';
   $('.tourKeys div').innerHTML=steps.map((_,i)=>'<i class="'+(i===n?'on':'')+'"></i>').join('');
   $('[data-tour=prev]').disabled=n===0;
   next.innerHTML=n===steps.length-1?'Vào chơi '+symbol('enter'):'Tiếp '+symbol('next');
   locate();next.focus({preventScroll:true})
  }
  d.onclick=e=>{
   const k=e.target.closest('button')?.dataset.tour;
   if(!k)return;tone(k==='next'?'tutorial':k,n);
   if(k==='skip'||k==='next'&&n===steps.length-1){d.close();return}
   n=Math.max(0,n+(k==='prev'?-1:1));paint()
  };
  const resize=new ResizeObserver(locate);
  d.onclose=()=>{resize.disconnect();d.remove();resolve()};
  d.showModal();paint();resize.observe(d);resize.observe(card);document.fonts?.ready.then(locate)
 })
}

// Existing artwork only. Never construct a second WebGL scene over the lobby.
export function discover(user,tone,source){
 const max=discoveryLevel(user),intro=source==='intro';
 return new Promise(resolve=>{
  const d=document.createElement('dialog');
  d.id='discoveryBook';d.className='gameWindow';d.setAttribute('aria-labelledby','discoveryTitle');
  d.innerHTML='<div class="modal-head"><h2 id="discoveryTitle">'+(source==='level'?'Mở trang mới!':'Sổ khám phá')+'</h2>'+
   '<button class="exit" data-tour="skip" aria-label="'+(source==='quests'?'Đóng':'Vào sảnh')+'">'+glyph('close')+'</button></div>'+
   '<div class="body"><div class="bookSpread"></div><div class="bookDetails" aria-live="polite"></div>'+
   '<small id="bookNext"></small><div class="bookFoot"><div class="bookPages"><button data-turn="-1" aria-label="Trang trước">'+symbol('prev')+'</button>'+
   '<span></span><button data-turn="1" aria-label="Trang sau">'+symbol('next')+'</button></div>'+
   (intro?'<button class="light" data-tour="guide">Hướng dẫn</button>':'')+
   '<button class="yellow" data-tour="go"></button></div></div>';
  const $=s=>d.querySelector(s),spread=$('.bookSpread'),details=$('.bookDetails'),go=$('[data-tour=go]');
  let current,index;
  function select(i){
   index=i;
   const c=current.cards[i];
   for(const el of spread.children)el.setAttribute('aria-pressed',String(+el.dataset.card===i));
   details.innerHTML='<h3>'+(c.pet?eggName(c.pet,c.name):c.name)+'</h3><p>'+c.story+'</p><div>'+c.goal+'</div>';
   details.scrollTop=0;
   go.textContent=c.target==='pets'?'Đến Đảo Pet':'Đến vườn'
  }
  function show(page){
   current=discoveryPage(user,page);
   spread.innerHTML=current.cards.map((c,i)=>'<button data-card="'+i+'" aria-label="'+c.kind+' · '+c.name+'">'+
    (c.pet?'<i'+(user.farm?.hatched?.includes(c.pet)?'':' class="unmet"')+' style="background-position:'+portraitPosition(c.pet)+'"></i>':'<img alt="" draggable="false" src="art/'+c.src+'.webp">')+
    '<b>'+c.kind+'</b></button>').join('');
   $('.bookPages span').textContent=page+' / '+current.total;
   $('[data-turn="-1"]').disabled=page===1;
   $('[data-turn="1"]').disabled=page===max;
   $('.bookPages').hidden=max===1;
   $('#bookNext').textContent=page<max?'Đã mở trang '+(page+1)+' · Chạm › để xem':current.next;
   select(0)
  }
  d.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const {card,turn,tour}=b.dataset;
   if(card!=null)select(+card);
   else if(turn)show(current.page+Number(turn));
   else d.close(tour==='go'?current.cards[index].target:tour);
   tone('tutorial',index)
  };
  d.onclose=()=>{d.remove();resolve(d.returnValue)};
  show(max);document.body.append(d);d.showModal();
  spread.firstElementChild.focus({preventScroll:true})
 })
}
