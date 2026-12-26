import {nestPay} from './nest-data.js?v=6608d1d91440';
import {picture} from './nest-guide-art.js?v=6608d1d91440';
// The lessons of Tổ Ấm. Everybody walks through them once: `home` when the game
// opens, `job` in the first room of a guest. Most steps end when the player has
// done the thing, the others with a button. Whoever leaves goes on where they
// stopped, and Cách chơi plays them again, whole or one part at a time.
//
// id: what a stop is remembered by, and the name of its picture in
//     nest-guide-art.js. Give a new step a new one, and leave the others as they are
// part: the first step of a part names it. The steps after it belong to it too
// big: a card of its own in the middle, with the parts on it
// back: whoever stopped here goes on from that step, because the hand is empty
// at: what the light falls on, and the only part that can be touched. A
//     selector, or a function that makes one
// tap: what the hand shows inside `at`, when that is more than one button
// finger: the move the hand shows in the home, or a function that names it
// bright: the home stays bright behind the light, to see what changes in it
// also: other parts that may be touched, `free` adds the home itself
// place: where the step happens; nest.js opens it
// say(now,was): one or two short sentences. The picture shows the rest
// done(now,was): the player did it. Both are what look() in nest.js returns
// keep(now): without this the step makes no sense, and the one before comes back
// skip(now): nothing to show here
const far=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),free=true,money=n=>Number(n).toLocaleString('vi-VN');
// The parts, with a picture for the list in Cách chơi.
export const parts={
 stroll:{name:'Đi dạo',icon:'walk',cover:'walk'},decor:{name:'Trang trí',icon:'sofa',cover:'deco'},build:{name:'Xây và sơn',icon:'hammer',cover:'build'},work:{name:'Nhiệm vụ',icon:'mail',cover:'jobs'},yard:{name:'Ra sân',icon:'wheel',cover:'yard'},
 first:{name:'Đơn đầu tiên',icon:'mail',cover:'read'}
};
export const chapters={
 home:[
  {id:'hello',big:true,title:'Chào mừng tới Tổ Ấm',say:()=>'Đây là nhà riêng của bạn. Qua 5 chặng ngắn là chơi được hết.',go:'Bắt đầu',place:'walk'},
  {id:'walk',part:'stroll',title:'Đi lại',say:q=>q.mouse?'Bấm vào sàn để đi tới đó. Phím mũi tên cũng được.':'Chạm vào sàn hay sân để đi tới đó.',place:'walk',free,finger:'walk',done:(q,was)=>far(q,was)>.9},
  {id:'look',title:'Kéo và phóng to',say:q=>q.cam==='first'?'Kéo để nhìn quanh.':q.behind?(q.mouse?'Lăn chuột để lại gần hay ra xa.':'Chụm hoặc tách hai ngón để thu phóng.'):q.mouse?'Kéo chuột để dời góc nhìn, lăn để phóng to, kéo chuột phải để xoay.':'Kéo một ngón để dời góc nhìn. Hai ngón chụm để phóng to, vặn để xoay.',place:'walk',free,finger:'drag',done:(q,was)=>Math.abs(q.yaw-was.yaw)>.3||!q.behind&&Math.hypot(q.gx-was.gx,q.gz-was.gz)>.8||Math.abs(q.pitch-was.pitch)>.25||Math.abs(q.dist/was.dist-1)>.15},
  {id:'cam',title:'Đổi góc nhìn',say:(q,was=q)=>q.cams===was.cams?'Bấm nút này để thử cả ba góc nhìn.':q.cam==='back'?'Góc thứ ba tự theo sau lưng. Bấm lần nữa để nhìn từ mắt nhân vật.':q.cam==='first'?'Góc thứ nhất cho phép vuốt nhìn quanh. Bấm lần nữa để về góc tổng quát.':'Góc tổng quát nhìn bao quát ngôi nhà. Bấm lần nữa để theo sau lưng.',place:'walk',at:'.nsSide [data-do=cam]',bright:true,done:(q,was)=>q.cams-was.cams>=3},
  {id:'use',title:'Dùng đồ trong nhà',say:()=>'Chạm ghế để ngồi, giường để nằm, đèn để bật tắt. Chạm thử nhé.',place:'walk',free,finger:'use',rest:1300,done:(q,was)=>q.using||q.changes!==was.changes},
  {id:'deco',part:'decor',title:'Mở Trang trí',say:()=>'Đồ đạc nằm hết ở đây. Bấm Trang trí để mở.',at:'.nsDock [data-mode=deco]',done:q=>q.mode==='deco'},
  {id:'pick',title:'Chọn một món',say:()=>'Chạm món này. Nó hiện ngay trong nhà để xem thử, chưa mất vàng.',place:'shop',at:q=>q.card,done:q=>q.held},
  {id:'drag',back:'pick',title:'Kéo tới chỗ ưng ý',say:()=>'Kéo món đồ sang chỗ bạn thích. Màu đỏ là chỗ không đặt được.',place:'deco',free,finger:'drag',keep:q=>q.held,done:(q,was)=>q.drags!==was.drags},
  {id:'buy',back:'pick',title:'Xoay, đổi màu, mua',say:q=>q.ghost?'Thử xoay, đổi màu, chỉnh cỡ. Ưng thì bấm Mua, chưa ưng thì Hủy xem thử.':'Thử xoay, đổi màu, chỉnh cỡ. Vừa ý thì bấm Xong.',place:'deco',at:'.nsDrawer',tap:'[data-tool=turn]',free,done:(q,was)=>!q.held||was.ghost&&!q.ghost},
  {id:'move',title:'Dời đồ đã có',say:q=>(q.mouse?'Bấm':'Chạm')+' một món trong nhà để cầm lên, rồi kéo đi hoặc cất vào kho.',place:'shelf',free,finger:'lift',also:'.nsDrawer,.nsBack',rest:1100,skip:q=>!q.placed,done:q=>q.held&&!q.ghost},
  {id:'build',part:'build',title:'Mở Xây nhà',say:()=>'Thêm phòng, tường, cửa và mái ở đây. Bấm Xây nhà.',place:'shelf',at:'.nsDock [data-mode=build]',done:q=>q.mode==='build'},
  {id:'draw',title:'Vẽ phòng bằng tay',say:()=>'Chọn Phòng rồi kéo trên đất là có phòng mới. Vẽ và sửa không mất vàng.',place:'build',at:'.nsDrawer',free,also:'.nsBack'},
  {id:'paint',title:'Mở Sơn sửa',say:()=>'Đổi giấy dán tường và sàn nhà ở đây. Bấm Sơn sửa.',at:'.nsDock [data-mode=paint]',done:q=>q.mode==='paint'},
  {id:'colour',title:'Xem thử màu',say:()=>'Chạm một mẫu để xem ngay trên tường. Mỗi mẫu mua một lần, dùng mãi.',place:'paint',at:'.nsDrawer',tap:'.nsSwatches [aria-pressed=false]',free,rest:1500,done:(q,was)=>q.trial||q.changes!==was.changes},
  {id:'jobs',part:'work',title:'Mở Đơn khách',say:()=>'Khách nhờ bạn trang trí phòng rồi trả vàng, EXP và quà. Bấm Đơn khách.',place:'walk',at:'.nsDock [data-mode=jobs]',done:q=>q.sheet==='orders'},
  {id:'work',title:'Cách làm nhiệm vụ',say:()=>'Nhận đơn, đặt đủ đồ khách cần, bấm Giao phòng. Được '+money(nestPay.jobGold)+' vàng, '+nestPay.job+' EXP, mỗi sao thêm '+money(nestPay.starGold)+' vàng. Đồ mượn miễn phí.',place:'orders',at:'.nsJobs li'},
  {id:'grow',title:'Lên cấp nhà',say:()=>'Thêm đồ thì điểm trái tim tăng. Đủ điểm và vàng, bấm đây để có đất rộng, thêm tầng, thêm xe.',place:'walk',at:'.nsHome'},
  {id:'yard',part:'yard',title:'Góc bốn mùa',say:()=>'Mỗi ngày có vài món theo mùa trong sân. Nhặt về thì góc vườn của mùa đó lớn dần.',place:'walk'},
  {id:'ride',title:'Lái xe và chơi ngoài sân',say:()=>'Mua xe, xích đu, hồ bơi trong Trang trí. Lại gần là hiện nút để chơi. Hai bên sân có cầu sang nhà bạn.',place:'walk'},
  {id:'talk',title:'Trò chuyện',say:()=>'Nhắn cho mọi người ngay trong Tổ Ấm bằng nút này.',place:'walk',at:'.nsTalk button',skip:q=>!q.talk},
  {id:'end',big:true,title:'Xong rồi!',say:()=>'Nhà là của bạn đó. Muốn xem lại chặng nào, bấm dấu ba chấm rồi chọn Cách chơi.',go:'Vào chơi',place:'walk'}
 ],
 job:[
  {id:'read',part:'first',title:'Đọc lời khách',say:()=>'Ở trên là đồ khách cần, ở dưới là cách để thêm sao. Đọc xong thì bấm nút này.',at:'.nsSheet footer .go',skip:q=>q.sheet!=='brief',done:q=>!q.sheet},
  {id:'need',title:'Đồ còn thiếu',say:()=>'Hàng này đếm những món khách cần. Món nào đủ sẽ có dấu tích.',place:'room',at:'.nsNeeds'},
  {id:'lack',title:'Tìm nhanh món thiếu',say:()=>'Bấm nút này, các món còn thiếu hiện ra ngay.',place:'room',at:'.nsLack',skip:q=>!q.lack,done:(q,was)=>q.asked!==was.asked||q.held},
  {id:'pick',title:'Chọn một món',say:()=>'Chạm món bất kỳ. Khách cho mượn hết, bạn không tốn vàng.',place:'room',at:'.nsDrawer',tap:'.nsDrawer [data-item]',skip:q=>q.held||!q.lack,done:q=>q.held},
  {id:'place',back:'pick',title:'Đặt vào trong phòng',say:()=>'Kéo món đồ vào trong phòng, tới chỗ đẹp thì bấm Xong.',place:'room',at:'.nsDrawer',tap:'[data-tool=done]',free,finger:(q,was)=>q.drags===was.drags?'drag':'',skip:q=>!q.held,done:q=>!q.held},
  {id:'hand',title:'Giao phòng',say:()=>'Đủ đồ thì nút Giao phòng hiện ở trên. Đúng kiểu khách thích và nhiều món khác nhau thì được 3 sao.',place:'room',at:'.nsHome',go:'Tự làm tiếp'}
 ]
};
// The part of each step, and how far a player is in it.
for(const steps of Object.values(chapters)){let part='';for(const s of steps){part=s.big?'':s.part||part;s.of=part}}
export const partsOf=chapter=>[...new Set(chapters[chapter].map(s=>s.of).filter(Boolean))];
export const chapterNames=Object.keys(chapters);
// After this many milliseconds a step that waits for a hand can also be passed
// with a button, so that nobody is ever locked in.
const patience=14000,gap=12;
export const guideHTML='<div class="nsGuide" hidden><i class="nsRing"></i><i class="nsFinger"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="17" cy="11" r="9"/><path d="M14 11a3.200 3.200 0 0 1 6.400 0v11l9.600 2.200a5 5 0 0 1 3.800 5.600l-1.300 8.400a5 5 0 0 1-5 4.300h-8.300a6 6 0 0 1-4.600-2.200l-7-8.600a2.900 2.900 0 0 1 4.300-3.900l2.100 2z"/></svg></i><section class="nsCoach" role="dialog" aria-label="Hướng dẫn"></section><div class="nsConfetti" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="--n:'+(i*37+9)%100+';--d:'+(i*13%30)/10+'s"></i>').join('')+'</div></div>';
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
// refit: the card has covered another part of the home, see `cover`.
export function guide({box,face,icon,who,look,open,spot,finish,refit,tone}){
 const root=box.querySelector('.nsGuide'),card=root.querySelector('.nsCoach'),ring=root.querySelector('.nsRing'),finger=root.querySelector('.nsFinger');
 let name='',steps=null,i=0,last=0,cover=0,was=null,since=0,timer=0,passed=0,waiting=false,aimed=false,seen=false;
 const step=()=>steps?.[i],spotOf=()=>{const at=step()?.at;return typeof at==='function'?at(look()):at},shown=at=>at?[...box.querySelectorAll(at)].find(e=>e.checkVisibility())||null:null,target=()=>shown(spotOf());
 // What the card hides at the top of the home, so that the camera can look below it.
 function hide(size){if(size!==cover){cover=size;refit()}}
 function stop(){
  clearInterval(timer);clearTimeout(passed);timer=passed=0;steps=null;root.hidden=true;box.classList.remove('guided');hide(0)
 }
 // `part`: only the steps of this one.
 function start(chapter,again=false,part=''){
  stop();name=chapter;steps=chapters[chapter];seen=again;i=again?part?steps.findIndex(s=>s.of===part):0:stopOf(who,name);last=part?steps.findLastIndex(s=>s.of===part):steps.length-1;
  root.hidden=false;box.classList.add('guided');timer=setInterval(tick,150);show()
 }
 function show(){
  passed=0;
  // A step whose piece was put down starts again with choosing one.
  for(;;){
   const s=step();if(!s||i>last){const done=name;stop();if(!seen)keepStop(who,done);finish(done);return}
   open(s.place);const now=look();
   if(s.skip?.(now)){i++;continue}
   if(s.keep&&!s.keep(now)&&i){i--;continue}
   break
  }
  target()?.scrollIntoView({block:'nearest',inline:'nearest'});
  if(!seen)keepStop(who,name,step().id);was=look();since=performance.now();aimed=false;waiting=!!step().done;card.of='';paint();place();
  if(!waiting)card.querySelector('button').focus({preventScroll:true})
 }
 // One bar for each part, or for each step where there is only one part.
 function way(){
  const all=partsOf(name),at=step().of,bar=(share,on)=>'<i'+(on&&share<1?' class="on"':'')+'><i style="width:'+Math.round(share*100)+'%"></i></i>';
  if(all.length<2)return steps.map((s,k)=>bar(k<i||k===i&&passed?1:0,k===i)).join('');
  return all.map(p=>{const mine=steps.filter(s=>s.of===p),k=mine.indexOf(step());return bar(k<0?steps.indexOf(mine[0])<i?1:0:(k+(passed?1:.35))/mine.length,p===at)}).join('')
 }
 function paint(){
  const s=step(),late=waiting&&performance.now()-since>patience,ends=steps[i+1]?.of!==s.of,all=partsOf(name),button='<footer><button class="'+(late?'':'go')+'" data-guide="next">'+(late?'Bỏ qua bước này':s.go||'Tiếp')+'</button></footer>';
  const words=s.big?
   '<div class="nsHero">'+picture(s.id)+face+'</div><b>'+s.title+'</b><p>'+s.say(look(),was)+'</p><ol class="nsParts">'+all.map(p=>'<li>'+icon(i?'check':parts[p].icon)+parts[p].name+'</li>').join('')+'</ol>'+button:
   '<div class="nsTip">'+picture(s.id)+'<span><small>'+(all.length>1?'Chặng '+(all.indexOf(s.of)+1)+'/'+all.length+': ':'')+parts[s.of].name+'</small><b>'+s.title+'</b><p>'+s.say(look(),was)+'</p></span></div>'+
   (passed?'<footer class="did">'+icon('check')+(ends?'Xong chặng '+parts[s.of].name+'!':'Tốt lắm!')+'</footer>':waiting&&!late?'':button)+'<div class="nsWay" aria-hidden="true">'+way()+'</div>';
  if(card.said===words)return;
  // The picture goes on moving while only the words around it change.
  const old=card.of===s.id&&card.querySelector('.nsPic');card.innerHTML=words;if(old)card.querySelector('.nsPic').replaceWith(old);
  if(card.of!==s.id){card.classList.remove('in');void card.offsetWidth;card.classList.add('in')}
  card.said=words;card.of=s.id;card.classList.toggle('big',!!s.big);card.dataset.part=s.of||'all';root.classList.toggle('cheer',s.id==='end')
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
  const el=target(),t=el&&rect(el),tip=s.tap&&shown(s.tap),wide=W>H,drawer=seen('.nsDrawer'),dock=seen('.nsDock'),head=seen('.nsHead'),w=card.offsetWidth,h=card.offsetHeight;
  root.dataset.dim=t?s.free||s.bright?'soft':'spot':s.big?'all':'';
  if(t){
   // The light never leaves the screen, however tall the panel is.
   const m=5,x=Math.max(2,t.x-m),y=Math.max(2,t.y-m);
   Object.assign(ring.style,{left:x+'px',top:y+'px',width:Math.min(W-2,t.x+t.w+m)-x+'px',height:Math.min(H-2,t.y+t.h+m)-y+'px'})
  }
  // The open middle of the picture.
  const left=wide&&dock?dock.w:0,right=wide&&drawer?drawer.x:W,top=head?head.y+head.h:0,low=!wide&&drawer?drawer.y:!wide&&dock?dock.y:H;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),fit=([x,y])=>[clamp(x,gap,W-w-gap),clamp(y,gap,H-h-gap)];
  // The camera comes to rest first, then the hand picks its spot. The card stays off it.
  const calm=performance.now()-since>700,move=typeof s.finger==='function'?s.finger(look(),was):s.finger,p=move&&calm&&!passed?spot(move,!aimed):null,hides=([x,y])=>p&&p.x-r.left>x-30&&p.x-r.left<x+w+30&&p.y-r.top>y-26&&p.y-r.top<y+h+26;
  // On a phone held upright the card keeps to the top, so that the home shows
  // between it and the panel.
  const above=!wide&&drawer&&s.free;let at;
  if(!t||above){
   const mid=(left+right-w)/2,up=[mid,top+8],down=[mid,low-h-gap],all=(s.big?[[mid,(H-h)/2]]:above?[up,down]:[down,up]).map(fit);
   at=all.find(q=>!hides(q))||all[0]
  }
  else{
   const cx=t.x+t.w/2-w/2,cy=t.y+t.h/2-h/2,over=([x,y])=>Math.max(0,Math.min(x+w,t.x+t.w)-Math.max(x,t.x))*Math.max(0,Math.min(y+h,t.y+t.h)-Math.max(y,t.y));
   at=[[cx,t.y-h-gap-6],[cx,t.y+t.h+gap+6],[t.x+t.w+gap+6,cy],[t.x-w-gap-6,cy]].map(fit).reduce((a,b)=>over(b)<over(a)-1?b:a)
  }
  if(!calm)hide(above?h+8:0);
  card.style.transform='translate('+Math.round(at[0])+'px,'+Math.round(at[1])+'px)';
  const on=waiting&&!passed&&(move?calm:tip||el?.matches('button'));
  aimed=calm;finger.hidden=!on;finger.dataset.move=move==='drag'?'drag':'tap';
  if(on){const t=tip?rect(tip):el&&rect(el),x=move?p?p.x-r.left:(left+right)/2+W*.08:t.x+t.w/2,y=move?p?p.y-r.top:top+(Math.min(low,at[1]>top+80?at[1]:low)-top)*.55:t.y+t.h/2;finger.style.left=x+'px';finger.style.top=y+'px'}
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
  if(e.type==='click'||e.target.closest('.nsView')&&e.type==='pointerdown'){card.classList.remove('nudge','in');void card.offsetWidth;card.classList.add('nudge')}
 };
 for(const type of ['pointerdown','click','wheel','change','input'])box.addEventListener(type,guard,{capture:true,passive:false});
 box.addEventListener('keydown',e=>{if(steps&&!e.target.closest('.nsGuide')&&!/^(Tab|Escape|Enter| )$/.test(e.key))guard(e)},true);
 root.addEventListener('click',e=>{if(e.target.closest('[data-guide]')&&!passed){tone('tab',1);next()}});
 return {start,stop,place,get cover(){return cover},get on(){return steps?name:''}}
}
