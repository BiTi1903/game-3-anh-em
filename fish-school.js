// The school page: the strip of fish, the chosen one and the spare tank.
import {serverNow} from './clock.js?v=b7cc013537e9';
import {amount,withIcons} from './resources.js?v=b7cc013537e9';
import {portrait,progression} from './fish-guide.js?v=b7cc013537e9';
import {canSell,fishLimit,fishUpgrade,fullLeft,hungerStage,level,schoolMatches,sellPrice} from './aquarium.js?v=b7cc013537e9';
import {btn,byFish,dishMark,fishName,fishTitle,longTime,row} from './fish-words.js?v=b7cc013537e9';

export function fishSchool(app){
 const {ui,user,tank,book,images,busy,anyFood,levelLock,free}=app;
 // One short line under each bar says what the number means right now.
 function vitalNote(key,value){
  if(key==='health')return value>=70?'Khỏe mạnh':value>=35?'Hơi yếu':'Cần chăm ngay';
  if(key==='full'){
   const stage=hungerStage(ui.active);
   return stage===2?'Đói lả':stage?'Đang đói':'Còn no '+longTime(fullLeft(ui.active))
  }
  const plan=fishUpgrade(tank,ui.active);
  return !plan?'Đã đạt bậc cao nhất':ui.active.bond>=plan.bond?'Đủ để nâng bậc':'Nâng bậc cần '+plan.bond+'%'
 }
 function fishStrip(matches){
  const evoCount=schoolMatches(tank,3).length;
  const filters=tank.fish.length>1?'<div class="schoolFilters" aria-label="Lọc đàn cá">'+
   [[0,'Tất cả ('+tank.fish.length+')'],[3,'Nâng bậc'+(evoCount?' ('+evoCount+')':'')]].map(([n,label])=>
    '<button data-reef="showFish" data-id="'+n+'" aria-pressed="'+(ui.schoolFilter===n)+'">'+label+'</button>').join('')+'</div>':'';
  // Species chips use the static atlas even for evolved fish. Only the selected
  // portrait needs a detailed model, and its individual pattern remains visible.
  const chips=matches.map(a=>'<button data-reef="jump" data-id="'+a.key+'" aria-label="'+fishName(a)+'"'+(a===ui.active?' disabled':'')+'>'+
   portrait(a.id)+'<small>'+(a.rare?'✦ ':'')+'#'+(a.key+1)+'</small>'+(!busy(a)&&hungerStage(a)?'<i class="hungerTag" data-stage="'+hungerStage(a)+'">'+(hungerStage(a)===2?'Đói lả':'Đói')+'</i>':'')+'</button>').join('');
  return '<div class="schoolPicker">'+filters+'<div class="schoolJump" aria-label="Chọn nhanh">'+
   (chips||'<small role="status">Chưa có cá đủ điều kiện nâng bậc</small>')+'</div></div>'
 }
 // Up to 20 stored fish. Their rows are built when the list opens.
 book.addEventListener('toggle',({target:list})=>{
  if(!list.open||!list.dataset.list||!book.contains(list))return;
  const full=tank.fish.length+Number(!!tank.egg)>=fishLimit(tank);
  const rows=[...tank.reserve].sort(byFish).map(a=>row(fishTitle(a),'Cấp '+level(a),btn('release','Đưa về',a.key,full),portrait(a.id,a.form,a.rare,a.mark))).join('');
  list.removeAttribute('data-list');
  list.insertAdjacentHTML('beforeend',rows);
  images.draw()
 },true);
 // The spare tank only matters once the main one is full or it holds a fish.
 function spareTank(f){
  const count=tank.reserve.length,full=tank.fish.length+Number(!!tank.egg)>=fishLimit(tank);
  if(!(ui.access&4)||!full&&!count)return '';
  return (full?row('Bể đầy · Cất cá này','Vào bể phụ, cá không đói và không tạo ngọc',btn('shelter','Cất cá',f.key,!free(f)||count>=20||tank.fish.length<=(tank.dive?2:1))):'')+
   (count?'<details class="refuge" data-list="reserve"><summary>Cá trong bể phụ · '+count+'/20</summary></details>':'')
 }
 function fishDetails(f){
  const starving=!busy(f)&&hungerStage(f)>0;
  return '<section class="fishFocus">'+progression(tank,f,btn,ui.preview,free(f),!!(ui.access&2),!!(ui.access&4)&&!levelLock(3),starving&&!ui.preview)+'</section>'+
   '<section class="fishCare'+(starving?' first':'')+'"><div class="vitals">'+[['full','No'],['health','Sức khỏe'],['bond','Thân thiết']].map(([j,s])=>'<div><span>'+s+'</span><b data-vital="'+j+'"></b><small></small></div>').join('')+'</div>'+
   '<div class="fishNow"><b class="careTip"></b><span class="pearlPace"></span></div>'+
   (starving?btn('feedThis',anyFood()?'Cho cá này ăn ›':'Hết '+dishMark(0)+' · Xem cách kiếm ›',f.key):'')+
   (ui.access&4?row('Bán cá này',canSell(tank,f)?'Nuôi lớn hơn thì giá cao hơn':busy(f)?'Đang đi lặn':'Bể cần còn ít nhất một cá',btn('sell','Bán '+amount('pearl',sellPrice(f)),f.key,!free(f)||!canSell(tank,f))):'')+
   (ui.dish&&user.farm?.nectar?row('Mật','+3 ngọc mỗi bữa từ Cám rau trở lên',btn('syrup',ui.syrup?'Đang bật':'Đang tắt')):'')+
   spareTank(f)+'</section>';
 }
 function chooseFish(f){
  const layout=book.querySelector('.schoolLayout'),strip=layout?.querySelector('.schoolJump');
  const chip=strip?.querySelector('[data-id="'+f.key+'"]');
  if(!chip||serverNow()>=ui.nextReady){app.panel(0);return}
  const offset=strip.scrollLeft;
  strip.querySelector(':disabled').disabled=false;
  chip.disabled=true;
  layout.querySelector('.fishFocus').remove();
  layout.querySelector('.fishCare').remove();
  layout.insertAdjacentHTML('beforeend',withIcons(fishDetails(f)));
  images.draw();app.tickBook();
  cancelAnimationFrame(ui.alignFrame);
  ui.alignFrame=requestAnimationFrame(()=>{
   if(book.open&&chip.isConnected&&chip.disabled)app.revealChoice(chip,offset)
  })
 }
 return {vitalNote,fishStrip,fishDetails,chooseFish};
}
