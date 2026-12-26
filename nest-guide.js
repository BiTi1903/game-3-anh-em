import {nestPay} from './nest-data.js?v=4442ab9e092c';
// The lessons of Tổ Ấm. Everybody walks through them once: `home` when the game
// opens, `job` in the first room of a guest. Most steps end when the player has
// done the thing, the others with a button. Whoever leaves goes on where they
// stopped, and Cách chơi plays them again.
//
// id: what a stop is remembered by. Give a new step a new one, and leave the
//     others as they are
// back: whoever stopped here goes on from that step, because the hand is empty
// at: what the light falls on, and the only part that can be touched. A
//     selector, or a function that makes one
// also: other parts that may be touched, `free` adds the home itself
// place: where the step happens; nest.js opens it
// done(now,was): the player did it. Both are what look() in nest.js returns
// keep(now): without this the step makes no sense, and the one before comes back
// skip(now): nothing to show here
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),free=true,money=n=>Number(n).toLocaleString('vi-VN');
export const chapters={
 home:[
  {id:'hello',title:'Chào mừng tới Tổ Ấm',say:()=>'Đây là nhà riêng của bạn. Làm theo từng bước ngắn là biết đi lại, đặt đồ, xây nhà và làm đơn khách.',go:'Bắt đầu',place:'walk'},
  {id:'walk',title:'Đi lại',say:q=>q.mouse?'Bấm vào sàn hoặc sân để đi tới đó. Phím mũi tên cũng được.':'Chạm vào sàn hoặc sân để đi tới đó.',place:'walk',free,finger:'walk',done:(q,was)=>far(q,was)>.9},
  {id:'look',title:'Xoay và phóng to',say:q=>q.mouse?'Kéo chuột để xoay quanh nhà. Lăn chuột để phóng to, thu nhỏ.':'Kéo một ngón để xoay quanh nhà. Chụm hai ngón để phóng to, thu nhỏ.',place:'walk',free,finger:'drag',done:(q,was)=>Math.abs(q.yaw-was.yaw)>.3||Math.abs(q.pitch-was.pitch)>.25||Math.abs(q.dist/was.dist-1)>.15},
  {id:'cam',title:'Đổi góc nhìn',say:()=>'Bấm nút này để camera đi theo sau lưng, nhìn từ trên cao, hoặc để bạn tự xoay.',place:'walk',at:'.nsSide [data-do=cam]'},
  {id:'use',title:'Dùng đồ trong nhà',say:()=>'Chạm ghế để ngồi, giường để nằm, đèn để bật tắt. Chạm một món thử nhé.',place:'walk',free,finger:'use',rest:1300,done:(q,was)=>q.using||q.changes!==was.changes},
  {id:'deco',title:'Trang trí',say:()=>'Đồ đạc nằm ở đây. Bấm Trang trí để mở.',at:'.nsDock [data-mode=deco]',done:q=>q.mode==='deco'},
  {id:'pick',title:'Chọn một món',say:()=>'Chạm món này. Nó hiện ngay trong nhà để bạn xem thử, chưa mất vàng.',place:'shop',at:q=>q.card,done:q=>q.held},
  {id:'drag',back:'pick',title:'Kéo tới chỗ ưng ý',say:()=>'Kéo món đồ trong nhà sang chỗ khác. Hiện màu đỏ là chỗ đó không đặt được.',place:'deco',free,finger:'drag',keep:q=>q.held,done:(q,was)=>q.drags!==was.drags},
  {id:'buy',back:'pick',title:'Xoay, đổi màu, mua',say:q=>q.ghost?'Hàng nút này để xoay, đổi màu, chỉnh cỡ. Ưng thì bấm Mua. Chưa ưng thì Hủy xem thử.':'Hàng nút này để xoay, đổi màu, chỉnh cỡ. Vừa ý thì bấm Xong.',place:'deco',at:'.nsDrawer',free,done:(q,was)=>!q.held||was.ghost&&!q.ghost},
  {id:'move',title:'Dời đồ đã có',say:q=>(q.mouse?'Bấm':'Chạm')+' món trong nhà để cầm lên rồi kéo đi. Bấm Cất vào kho thì món đó vẫn là của bạn. Lỡ tay thì bấm mũi tên hoàn tác.',place:'shelf',free,also:'.nsDrawer,.nsBack'},
  {id:'build',title:'Xây nhà',say:()=>'Muốn thêm phòng thì bấm Xây nhà.',place:'shelf',at:'.nsDock [data-mode=build]',done:q=>q.mode==='build'},
  {id:'draw',title:'Vẽ phòng bằng tay',say:()=>'Chọn Phòng, Tường hay Nền rồi kéo trên đất để vẽ. Chọn Cửa rồi chạm vào tường. Mái và Đất ở hai nút cuối. Vẽ, sửa phòng không mất vàng.',place:'build',at:'.nsDrawer',free,also:'.nsBack'},
  {id:'paint',title:'Sơn sửa',say:()=>'Đổi giấy dán tường và sàn ở đây. Bấm Sơn sửa.',at:'.nsDock [data-mode=paint]',done:q=>q.mode==='paint'},
  {id:'colour',title:'Xem thử màu',say:()=>'Chọn đổi từng mảng, cả bức hay cả phòng, rồi chạm một mẫu để xem ngay. Mỗi mẫu mua một lần, dùng mãi.',place:'paint',at:'.nsDrawer',free},
  {id:'jobs',title:'Đơn khách là nhiệm vụ',say:()=>'Làm đơn để có vàng, EXP và quà. Bấm Đơn khách xem ai đang chờ.',place:'walk',at:'.nsDock [data-mode=jobs]',done:q=>q.sheet==='orders'},
  {id:'work',title:'Cách làm nhiệm vụ',say:()=>'Bấm Nhận, đặt đủ đồ khách cần vào phòng, rồi bấm Giao phòng. Đồ được mượn, không mất vàng. Mỗi đơn mới được '+money(nestPay.jobGold)+' vàng, '+nestPay.job+' EXP, mỗi sao thêm '+money(nestPay.starGold)+' vàng.',place:'orders',at:'.nsJobs li'},
  {id:'grow',title:'Lên cấp nhà',say:()=>'Trái tim là điểm ấm cúng, thêm đồ thì điểm tăng. Đủ điểm và vàng, bấm vào đây để có đất rộng hơn, thêm tầng và thêm xe.',place:'walk',at:'.nsHome'},
  {id:'sky',title:'Trời và mùa',say:()=>'Ngày đêm, mưa nắng, bốn mùa tự đổi. Bấm nút này khi muốn chọn trời theo ý mình.',place:'walk',at:'.nsSide [data-do=sky]'},
  {id:'yard',title:'Ra sân chơi',say:()=>'Mua xe, xích đu, hồ bơi trong Trang trí. Lại gần thì hiện nút để lái hoặc chơi. Có nhà bạn bè ở cạnh thì hai bên sân có cầu đi sang.',place:'walk'},
  {id:'talk',title:'Trò chuyện',say:()=>'Nhắn cho mọi người ngay trong Tổ Ấm bằng nút này.',place:'walk',at:'.nsTalk button',skip:q=>!q.talk},
  {id:'end',title:'Xong rồi!',say:()=>'Giờ nhà là của bạn. Muốn xem lại, bấm dấu ba chấm rồi chọn Cách chơi.',go:'Vào chơi',place:'walk'}
 ],
 job:[
  {id:'read',title:'Đọc lời khách',say:()=>'Trên cùng là đồ khách cần. Bên dưới là cách để được thêm sao. Đọc xong thì bấm nút này.',at:'.nsSheet footer .go',skip:q=>q.sheet!=='brief',done:q=>!q.sheet},
  {id:'need',title:'Đồ còn thiếu',say:()=>'Hàng này đếm những món khách cần. Món nào đủ sẽ có dấu tích.',place:'room',at:'.nsNeeds'},
  {id:'lack',title:'Tìm nhanh món thiếu',say:()=>'Bấm nút này, các món còn thiếu hiện ra ngay.',place:'room',at:'.nsLack',skip:q=>!q.lack,done:(q,was)=>q.asked!==was.asked||q.held},
  {id:'pick',title:'Chọn một món',say:()=>'Chạm món bất kỳ. Khách cho mượn hết, bạn không tốn vàng.',place:'room',at:'.nsDrawer',skip:q=>q.held||!q.lack,done:q=>q.held},
  {id:'place',back:'pick',title:'Đặt vào trong phòng',say:()=>'Kéo món đồ tới chỗ đẹp, bấm Xong. Phần lớn đơn chỉ tính đồ đặt trong phòng.',place:'room',at:'.nsDrawer',free,skip:q=>!q.held,done:q=>!q.held},
  {id:'hand',title:'Giao phòng',say:()=>'Làm tới khi đủ đồ, nút Giao phòng hiện ra ở trên. Bấm tên đơn để đọc lại lời khách. Đúng phong cách khách thích và nhiều món khác nhau thì được 3 sao.',place:'room',at:'.nsHome',go:'Tự làm tiếp'}
 ]
};
export const chapterNames=Object.keys(chapters);
// After this many milliseconds a step that waits for a hand can also be passed
// with a button, so that nobody is ever locked in.
const patience=14000,gap=12;
export const guideHTML='<div class="nsGuide" hidden><i class="nsRing"></i><i class="nsFinger"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="11" r="9"/><path d="M14 11a3.200 3.200 0 0 1 6.400 0v11l9.600 2.200a5 5 0 0 1 3.800 5.600l-1.300 8.400a5 5 0 0 1-5 4.300h-8.300a6 6 0 0 1-4.600-2.200l-7-8.600a2.900 2.900 0 0 1 4.300-3.900l2.100 2z"/></svg></i><section class="nsCoach" role="dialog" aria-label="Hướng dẫn"></section></div>';
// Where each player stopped on this device, by the id of the step: closing the
// game keeps the place, and so does a version with other steps in between.
const shelf='anh3.nest.lessons.v1';
let left;
function stops(){
 if(!left)try{left=JSON.parse(localStorage.getItem(shelf))}catch{}
 return left=left&&typeof left==='object'&&!Array.isArray(left)?left:{}
}
export function keepStop(who,chapter,id){
 const all=stops(),key=who+' '+chapter;if(all[key]===id)return;
 if(id)all[key]=id;else delete all[key];
 try{localStorage.setItem(shelf,JSON.stringify(all))}catch{/* Then it lasts until the page closes. */}
}
export function stopOf(who,chapter){
 const steps=chapters[chapter],find=id=>steps.findIndex(s=>s.id===id),i=find(stops()[who+' '+chapter]);
 return i<0?0:steps[i].back?find(steps[i].back):i
}

// look: what the player is doing. open(place): bring the screen there.
// spot: the point of the picture where a hand should start, or null.
export function guide({box,face,icon,who,look,open,spot,finish,tone}){
 const root=box.querySelector('.nsGuide'),card=root.querySelector('.nsCoach'),ring=root.querySelector('.nsRing'),finger=root.querySelector('.nsFinger');
 let name='',steps=null,i=0,was=null,since=0,timer=0,passed=0,waiting=false,aimed=false,seen=false;
 const step=()=>steps?.[i],spotOf=()=>{const at=step()?.at;return typeof at==='function'?at(look()):at},target=()=>{const at=spotOf();return at?[...box.querySelectorAll(at)].find(e=>e.checkVisibility())||null:null};
 function stop(){
  clearInterval(timer);clearTimeout(passed);timer=passed=0;steps=null;root.hidden=true;box.classList.remove('guided')
 }
 function start(chapter,again=false){
  stop();name=chapter;steps=chapters[chapter];seen=again;i=again?0:stopOf(who,name);
  root.hidden=false;box.classList.add('guided');timer=setInterval(tick,150);show()
 }
 function show(){
  passed=0;
  // A step whose piece was put down starts again with choosing one.
  for(;;){
   const s=step();if(!s){const done=name;stop();if(!seen)keepStop(who,done);finish(done);return}
   open(s.place);const now=look();
   if(s.skip?.(now)){i++;continue}
   if(s.keep&&!s.keep(now)&&i){i--;continue}
   break
  }
  target()?.scrollIntoView({block:'nearest',inline:'nearest'});
  if(!seen)keepStop(who,name,step().id);was=look();since=performance.now();aimed=false;waiting=!!step().done;paint();place();
  if(!waiting)card.querySelector('button').focus({preventScroll:true})
 }
 function paint(){
  const s=step(),late=waiting&&performance.now()-since>patience,html='<header>'+face+'<span><b>'+s.title+'</b><small>'+(i+1)+'/'+steps.length+'</small></span></header><p>'+s.say(look())+'</p>'+
   (passed?'<footer class="did">'+icon('check')+'Tốt lắm!</footer>':waiting&&!late?'':'<footer><button class="'+(late?'':'go')+'" data-guide="next">'+(late?'Bỏ qua bước này':s.go||'Tiếp')+'</button></footer>')+
   '<i class="nsWay"><i style="width:'+(i+1)/steps.length*100+'%"></i></i>';
  if(card.said!==html){card.innerHTML=html;card.said=html}
 }
 function next(){if(!steps)return;i++;show()}
 function tick(){
  if(!box.isConnected){stop();return}
  if(document.hidden||passed)return;
  const s=step(),now=look();
  if(waiting&&s.done(now,was)){passed=setTimeout(next,s.rest||620);tone('apply');paint();place();return}
  if(s.keep&&!s.keep(now)){show();return}
  paint();place()
 }
 // The light goes to its target, the card to the side that hides the least.
 function place(){
  const s=step();if(!s)return;
  const r=box.getBoundingClientRect(),W=r.width,H=r.height,rect=e=>{const q=e.getBoundingClientRect();return {x:q.left-r.left,y:q.top-r.top,w:q.width,h:q.height}},seen=q=>{const e=box.querySelector(q);return e?.checkVisibility()?rect(e):null};
  const el=target(),t=el&&rect(el),wide=W>H,drawer=seen('.nsDrawer'),dock=seen('.nsDock'),head=seen('.nsHead'),w=card.offsetWidth,h=card.offsetHeight;
  root.dataset.dim=t?s.free?'soft':'spot':s.free?'':'all';
  if(t){
   // The light never leaves the screen, however tall the panel is.
   const m=5,x=Math.max(2,t.x-m),y=Math.max(2,t.y-m);
   Object.assign(ring.style,{left:x+'px',top:y+'px',width:Math.min(W-2,t.x+t.w+m)-x+'px',height:Math.min(H-2,t.y+t.h+m)-y+'px'})
  }
  // The open middle of the picture.
  const left=wide&&dock?dock.w:0,right=wide&&drawer?drawer.x:W,top=head?head.y+head.h:0,low=!wide&&drawer?drawer.y:!wide&&dock?dock.y:H;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fit=([x,y])=>[clamp(x,gap,W-w-gap),clamp(y,gap,H-h-gap)];
  let at;
  if(!t)at=fit([(left+right-w)/2,s.free?!wide&&drawer?top+8:low-h-gap:(H-h)/2]);
  else{
   const cx=t.x+t.w/2-w/2,cy=t.y+t.h/2-h/2,over=([x,y])=>Math.max(0,Math.min(x+w,t.x+t.w)-Math.max(x,t.x))*Math.max(0,Math.min(y+h,t.y+t.h)-Math.max(y,t.y));
   at=[[cx,t.y-h-gap-6],[cx,t.y+t.h+gap+6],[t.x+t.w+gap+6,cy],[t.x-w-gap-6,cy]].map(fit).reduce((a,b)=>over(b)<over(a)-1?b:a)
  }
  card.style.transform='translate('+Math.round(at[0])+'px,'+Math.round(at[1])+'px)';
  // The camera comes to rest first, then the hand picks its spot.
  const calm=performance.now()-since>700,p=s.finger&&calm&&!passed?spot(s.finger,!aimed):null,on=waiting&&!passed&&(s.finger?calm:el?.matches('button'));
  aimed=calm;finger.hidden=!on;finger.dataset.move=s.finger==='drag'?'drag':'tap';
  if(on){const x=s.finger?p?p.x-r.left:(left+right)/2+W*.08:t.x+t.w/2,y=s.finger?p?p.y-r.top:top+(Math.min(low,at[1]>top+80?at[1]:low)-top)*.55:t.y+t.h/2;finger.style.left=x+'px';finger.style.top=y+'px'}
 }
 // Only the part that the step is about can be touched. The way out always can.
 const may=e=>{
  const s=step(),el=e.target;if(!s||!el.closest)return true;
  if(el.closest('.nsGuide,[data-do=back]'))return true;
  if(passed)return false;
  if(el.closest('.nsView'))return !!s.free;
  const at=spotOf(),hit=at&&el.closest(at);
  // A button that is only being explained does nothing yet.
  if(hit?.matches('button,li'))return waiting;
  // Rare pieces, the search and other sheets would open over everything else.
  if(el.closest('[data-tab=bau],[data-do=shelves],[data-do=jobs],[data-do=grow],[data-set]'))return false;
  return !!(hit||s.also&&el.closest(s.also))
 };
 const guard=e=>{
  if(!steps||may(e))return;
  e.stopPropagation();e.preventDefault();
  if(e.type==='click'&&!waiting&&spotOf()&&e.target.closest(spotOf())?.matches('button')){tone('tab',1);next();return}
  if(e.type==='click'||e.target.closest('.nsView')&&e.type==='pointerdown'){card.classList.remove('nudge');void card.offsetWidth;card.classList.add('nudge')}
 };
 for(const type of ['pointerdown','click','wheel','change','input'])box.addEventListener(type,guard,{capture:true,passive:false});
 box.addEventListener('keydown',e=>{if(steps&&!e.target.closest('.nsGuide')&&!/^(Tab|Escape|Enter| )$/.test(e.key))guard(e)},true);
 root.addEventListener('click',e=>{if(e.target.closest('[data-guide]')&&!passed){tone('tab',1);next()}});
 return {start,stop,place,get on(){return steps?name:''}}
}
