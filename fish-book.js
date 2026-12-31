// The book over the tank: its tabs, the way back and the numbers that change while it is open.
import {tankPlan} from './reef-numbers.js?v=6556fcb638c4';
import {serverNow} from './clock.js?v=6556fcb638c4';
import {amount} from './resources.js?v=6556fcb638c4';
import {plain} from './format.js?v=6556fcb638c4';
import {foodProgress,foodStock,stockOf} from './fish-food.js?v=6556fcb638c4';
import {lockTool,reefHints} from './play-guide.js?v=6556fcb638c4';
import {indexPage,speciesPage} from './fish-guide.js?v=6556fcb638c4';
import {
 biomes,clearEnough,condition,decorRefund,dividends,filtration,fishLimit,furniture,hungerStage,lifeLeft,mealBonus,nextMeal,pearlRate,schoolMatches,
 wait
} from './aquarium.js?v=6556fcb638c4';
import {dismissSheet,glyph} from './scene-ui.js?v=6556fcb638c4';
import {btn,byFish,closeBook,duration,feedType,left,longTime,meterLevel,names,row,soon,tabIcons,tipButton} from './fish-words.js?v=6556fcb638c4';

export function fishBook(app){
 const {
  ui,$,onBack,tank,book,disarm,images,remember,busy,write,paint,hud,pantry,vitalNote,display,coach,tools,levelLock,expedition,breeding,fishStrip,
  shelves,lowSide,store,guideOffer,fishDetails
 }=app;
 // Store drill-downs only. Switching a main tab starts a fresh path.
 const trail=[];
 function tickBook(){
  if(document.hidden||!book.open)return;
  const supply=book.querySelector('.feedSupply');
  if(supply){
   const r=foodProgress(tank),prizes=supply.classList.contains('prizes');
   if(+supply.dataset.day!==r.day){pantry(prizes);return}
   if(prizes)return;
   const stock=foodStock(tank);
   const pile=book.querySelector('.feedCard .resource');
   if(pile.dataset.count!==String(stock.total)){pile.outerHTML=amount('feed',stock.total);book.querySelector('.feedCard .resource').dataset.count=stock.total}
   const income=dividends(tank),take=book.querySelector('[data-reef=income]');
   write('.pearlBank small',income.full?'Đầy · Hãy nhận ngọc':!clearEnough(tank)?'Cần nước sạch từ '+tankPlan.clear+'%':income.nearFull?'Sắp đầy · Nhận ngọc':income.speed?'+'+plain(income.speed)+' ngọc/giờ':'Cho cá ăn để tích ngọc');
   const incomeKey=['pearl',income.amount||0,false,income.amount?'Nhận ':''].join('/');
   if(take.dataset.amount!==incomeKey){take.innerHTML=(income.amount?'Nhận ':'')+amount('pearl',income.amount||0,false);take.dataset.amount=incomeKey}
   if(take.disabled===!!income.amount)take.disabled=!income.amount;
   const seconds=left(stock.next);
   write('.refill','Tự hồi '+stock.free+'/'+stock.cap+(seconds?' · +1 sau '+duration(seconds):' · Đã đầy')+' · ');
   return
  }
  const t=wait(ui.active,serverNow(),ui.dish);
  if(ui.tab===0&&serverNow()>=ui.nextReady&&book.querySelector('.schoolPicker')){panel(0);return}
  const vitals=ui.tab===0&&book.querySelector('.vitals');
  if(vitals){
   const c=condition(tank,ui.active),bonus=mealBonus(tank,ui.active);
   for(const bar of vitals.children){
    const label=bar.querySelector('b'),note=bar.querySelector('small'),key=label.dataset.vital;
    const amount=key==='bond'?ui.active.bond:key==='full'?100-c.hunger:c[key],value=amount+'%';
    const hint=vitalNote(key,amount);
    if(note.textContent!==hint)note.textContent=hint;
    if(label.textContent===value)continue;
    label.textContent=value;bar.style.setProperty('--fill',value);bar.dataset.meter=meterLevel(amount)
   }
   const stage=busy(ui.active)?0:hungerStage(ui.active);
   const stats=$('.fishCare');
   stats.classList.toggle('weakFish',stage>0);
   write('.pearlPace',busy(ui.active)?'Tạm nghỉ khi lặn':stage===2?'Ngừng tạo ngọc, không đi lặn, không ghép đôi':!clearEnough(tank)?'Cần nước sạch từ '+tankPlan.clear+'%':(!ui.active.fed||ui.active.fed<ui.active.life?'Sau khi ăn · +'+plain(pearlRate(ui.active)):'+'+plain(pearlRate(ui.active,stage)))+' ngọc/giờ'+(stage?' · No thì +'+plain(pearlRate(ui.active)):''));
   write('.careTip',busy(ui.active)?'Đang lặn':tank.dirt>=filtration(tank)?'Vuốt vùng đục để lau':stage===2?'Đói lả · Cho ăn một bữa là khỏe':stage?'Đang đói · Đói lả sau '+longTime(lifeLeft(ui.active)):
    t?'Ăn được sau '+soon(t):bonus?'Thả thức ăn · +'+bonus+' ngọc':c.health<70||c.joy<50&&tank.dirt?'Vuốt vùng đục để lau':'Sẵn sàng ăn')
  }
  for(const b of book.querySelectorAll('[data-ready]')){
   const n=left(+b.dataset.ready);
   const label=n?Math.ceil(n/60)>1?Math.ceil(n/60)+' phút':n+' giây':b.dataset.title;
   if(b.disabled!==(n>0))b.disabled=n>0;
   if(b.textContent!==label)b.textContent=label
  }
 }
 dismissSheet(book,'.reefHead',back);
 book.addEventListener('cancel',e=>{
  e.preventDefault();
  if(e.detail==='outside'){trail.length=0;ui.preview=false;book.close()}else back()
 });
 // Reveal the active choice without scrolling the dialog or resetting the strip.
 function revealChoice(button,offset){
  if(!button)return;
  const list=button.parentElement;
  list.scrollLeft=offset;
  const rect=button.getBoundingClientRect(),view=list.getBoundingClientRect();
  if(rect.left<view.left||rect.right>view.right)list.scrollLeft+=rect.left-view.left+(rect.width-view.width)/2
 }
 // Where the names of the pages do not all fit, the row fades on the side that
 // has more of them.
 function tabEdges(){
  const row=book.querySelector('.reefTabs');if(!row)return;
  row.classList.toggle('before',row.scrollLeft>1);
  row.classList.toggle('after',row.scrollLeft+row.clientWidth<row.scrollWidth-1);
  row.onscroll=tabEdges
 }
 function revealTab(offset){
  const row=book.querySelector('.reefTabs');
  if(row)revealChoice(row.querySelector('[aria-pressed=true]'),offset??row.scrollLeft);
  tabEdges()
 }
 const realign=new ResizeObserver(()=>{
  const strip=book.querySelector('.schoolJump');
  if(book.open&&strip)revealChoice(strip.querySelector(':disabled'),strip.scrollLeft);
  if(book.open)revealTab()
 });
 realign.observe(book);
 function showBook(){
  coach.clear();
  if(!book.open)book.showModal();
  clearInterval(ui.bookTimer);
  if(book.querySelector('.vitals,[data-ready],.schoolPicker,.feedSupply'))ui.bookTimer=setInterval(tickBook,500)
 }
 function panel(i=ui.tab){
  if(levelLock(i)||!(ui.access&tools[i])&&!(i===1&&ui.shelf===1&&ui.access&8))return;
  const left=book.querySelector('.schoolJump')?.scrollLeft||0;
  const nav=book.querySelector('.reefTabs')?.scrollLeft||0;
  const oldScroll=book.open&&ui.tab===i&&!book.querySelector('.speciesCard')?book.scrollTop:0;
  if(i!==0)ui.preview=false;
  ui.tab=i;
  if(tank.fish.length<2)ui.schoolFilter=0;
  // Only the school tab needs the sorted list. Refresh its meal filter
  // when a fish becomes eligible instead of sorting twice per second.
  const now=serverNow();
  const matches=i===0?(ui.schoolFilter?schoolMatches(tank,ui.schoolFilter,now):tank.fish.slice()).sort(byFish):null;
  ui.nextReady=Infinity;
  if(i===0&&ui.schoolFilter===1)for(const fish of tank.fish){
   const ready=nextMeal(fish);
   if(fish.key!==tank.dive?.key&&ready>now)ui.nextReady=Math.min(ui.nextReady,ready)
  }
  if(!i&&!matches.includes(ui.active)&&matches.length){
   ui.active=matches[0];ui.preview=false;remember();app.reef.select(ui.active.key)
  }
  const f=ui.active,room=tank.fish.length<fishLimit(tank);
  const tabs=names.map((n,j)=>'<button data-reef="tab" data-id="'+j+'" aria-pressed="'+(j===i)+'">'+glyph(tabIcons[j])+'<span>'+n+'</span></button>');
  const detail=i===5&&ui.entry>=0,fold=i===1&&lowSide.matches;
  const head='<div class="reefNav'+(fold?' folded':'')+'"><div class="reefHead">' +
   '<b class="reefWallet">'+amount('pearl',tank.pearls,false)+amount(feedType(ui.dish),stockOf(tank,ui.dish),false)+(tank.shells?amount('shell',tank.shells,false):'')+'</b>'+tipButton(i)+closeBook+'</div>'+
   (fold?'<div class="shopRow"><button data-reef="unfold" aria-expanded="false">'+names[1]+' ▾</button>'+shelves()+'</div>':'')+
   (detail?'':'<div class="reefTabs" style="--tabs:'+tabs.length+'">'+tabs.join('')+'</div>')+'</div>';
  let body='';
  if(!i&&!matches.length)body=fishStrip(matches)+btn('showFish','Xem tất cả',0);
  else if(!i)body='<div class="schoolLayout">'+fishStrip(matches)+fishDetails(f)+'</div>';
  if(i===5)body=ui.entry===-1?indexPage(tank):speciesPage(tank,ui.entry,btn);
  if(i===1)body=store();
  if(i===2)body=breeding(f,room);
  if(i===3)body=expedition(f);
  if(i===4)body='<h3 class="reefPart">Vùng biển</h3><div class="regionTiles">'+biomes.map((name,j)=>{
    const shut=j&&!tank.visits[j-1];
    return btn('region','<b>'+name+'</b><small>'+(shut?'Lặn để mở':tank.region===j?'Đang ở':'Chuyển đến')+'</small>',j,tank.region===j||shut)
   }).join('')+'</div><p class="reefNote">Cá ở đúng vùng ưa thích được thêm 1 thân thiết mỗi bữa.</p>'+
   '<h3 class="reefPart">Ánh sáng</h3><div class="reefShelves lights">'+['Bình minh','Chiều hồng','Trăng ngọc'].map((name,j)=>
    '<button data-reef="scene" data-id="'+j+'" aria-pressed="'+(tank.theme===j)+'">'+name+'</button>').join('')+'</div>'+
   '<div class="reefPart withAction"><h3>Đồ trang trí · '+tank.decor.length+'/12</h3>'+btn('goDecor','Mua thêm ›')+'</div>'+
   (tank.decor.length?'<p class="reefNote">Thu hồi được hoàn nửa giá.</p>':'<p class="reefNote">Bể chưa có đồ trang trí.</p>')+
   tank.decor.map((d,j)=>row(furniture[d.type][0]+' #'+(j+1),'Cấp '+d.rank+(d.rank===3?' · Tối đa':d.rank===1?' · Thêm lá':' · Thêm pha lê'),
    '<div class="ornamentTools">'+(d.rank<3?btn('polish','Nâng ›',j):'')+btn('move','Dời',j)+btn('remove','Thu +'+amount('pearl',decorRefund(d)),j)+'</div>')).join('');
  paint(head+body);
  if(i===1&&(levelLock(4)||!(ui.access&8)))lockTool(book.querySelector('[data-reef=shelf][data-id="1"]'),levelLock(4)||reefHints[8]);
  for(const button of book.querySelectorAll('.reefTabs button')){
   const mask=tools[+button.dataset.id];
   const held=levelLock(+button.dataset.id);
   if(held||!(mask&ui.access))lockTool(button,held||reefHints[mask])
  }
  if(i===1)guideOffer();
  showBook();images.draw();
  book.scrollTop=detail?0:oldScroll;
  revealChoice(book.querySelector('.schoolJump :disabled'),left);
  revealTab(nav);
  for(const b of book.querySelectorAll('[data-reef=region]'))b.setAttribute('aria-pressed',String(+b.dataset.id===tank.region));
  hud()
 }
 function back(){
  if(book.open){
   if(book.querySelector('[data-reef=confirm]')){panel();return}
   const last=trail.pop();
   if(last){
    ({entry:ui.entry,target:ui.target,shelf:ui.shelf,schoolFilter:ui.schoolFilter,preview:ui.preview}=last);
    const prior=tank.fish.find(f=>f.key===last.key&&!busy(f));
    if(prior&&prior!==ui.active){ui.active=prior;remember();app.reef.select(ui.active.key)}
    if(last.tab<0)pantry(last.prizes);else panel(last.tab);
    book.scrollTop=last.top;return
   }
   ui.preview=false;book.close();return
  }
  if(ui.placing){
   const source=ui.placing.move===undefined?1:4;
   ui.placing=null;app.reef.zoom(0);hud();panel(source);book.scrollTop=ui.placeTop;return
  }
  if(display.classList.contains('reefCinema')){$('[data-reef=view]').click();return}
  if(!ui.watching){disarm();if(ui.feeding)app.reef.finishMeal();hud();return}
  onBack()
 }
 return {trail,tickBook,revealChoice,revealTab,realign,showBook,panel,back};
}
