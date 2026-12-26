// The food store, how each grade is earned, the daily tasks and the help pages.
import {tankPlan} from './reef-numbers.js?v=6d7e96be0085';
import {amount,withIcons} from './resources.js?v=6d7e96be0085';
import {legend} from './legend.js?v=6d7e96be0085';
import {bag,dishes,fishTasks,foodProgress,stockOf,taskCount,taskGoal,taskReady,whyNot} from './fish-food.js?v=6d7e96be0085';
import {reefHints} from './play-guide.js?v=6d7e96be0085';
import {dives,hunger} from './aquarium.js?v=6d7e96be0085';
import {glyph} from './scene-ui.js?v=6d7e96be0085';
import {btn,closeBook,dishMark,dishName,feedType,feedWords,tipButton,tipName,tips,tipWords,words} from './fish-words.js?v=6d7e96be0085';

export function fishPantry(app){
 const {ui,user,tone,tank,book,help,gardenFood,paint,levelLock}=app;
 function dailyQuests(r){
  const dailyRows=fishTasks.map(({name,prize,grade},j)=>({
   name,prize,grade,j,goal:taskGoal(j),value:taskCount(r,j),done:!!(r.claimed&1<<j),ready:taskReady(r,j)
  })).sort((a,b)=>(b.ready-a.ready)||(a.done-b.done)||a.j-b.j);
  const complete=dailyRows.filter(t=>t.done||t.ready).length;
  const banner='<div class="questTide"><b>Hôm nay</b><span>'+complete+'/'+dailyRows.length+' hoàn thành</span>'+
   '<div aria-hidden="true">'+dailyRows.map((_,i)=>'<i'+(i<complete?' class="filled"':'')+'></i>').join('')+'</div></div>';
  return '<div class="feedQuests">'+banner+dailyRows.map(({name,goal,value,prize,grade,j,done,ready})=>{
   const short=tank.rations.stock[grade]+prize-999;
   const action=done?'<span class="claimed">✓ Đã nhận</span>':ready?
    (short>0?'<small class="noSpace">Thiếu '+short+' chỗ</small>':btn('fishTask','Nhận',j)):
    '<span class="questCount">'+value+'/'+goal+'</span>';
   const bar=done||ready?'':'<progress value="'+value+'" max="'+goal+'" aria-label="'+name+'"></progress>';
   return '<article data-task="'+j+'" class="'+(done?'collected':ready?'ready':'')+'">'+glyph(['book','clean','map','collect'][j])+
    '<div class="questInfo"><b>'+name+'</b><small>'+amount(feedType(grade),'+'+prize)+'</small>'+bar+'</div>'+action+'</article>'
  }).join('')+'</div>'
 }
 // How each grade is earned. Dives name the water that brings it home.
 function feedCard({hours,pack,price,garden,rank},i){
  const chores=fishTasks.filter(t=>t.grade===i&&t.prize).map(t=>t.name+' +'+t.prize);
  const dive=dives[i]&&bag.dive[i]?['Lặn '+dives[i][0]+' +'+bag.dive[i]]:[];
  const buy=(op,label)=>{
   const reason=whyNot(tank,op,i,user.farm),short=/^Thiếu/.test(reason);
   return btn(op,(reason&&!short?reason:label),i,!!reason)
  };
  const locked=tank.rank<rank;
  return '<article class="feedCard" data-grade="'+i+'"><div class="feedHead">'+amount(feedType(i),stockOf(tank,i))+'<b>'+dishName(i)+'<small>No '+hours+' giờ</small></b></div>'+
   '<p>'+(i?'':'<span class="refill"></span>')+[...chores,...dive].join(' · ')+'</p>'+
   '<div class="feedBuy">'+(locked?'<span class="feedLock">Bể cấp '+(rank+1)+' mới mua và đổi được</span>':buy('pack','Mua '+pack+' · '+amount('pearl',price))+(garden&&user.farm?buy('mix','Đổi 1 · '+amount('food',garden)):''))+'</div></article>'
 }
 function pantry(prizes=false,fresh=false){
  const r=foodProgress(tank);
  ui.tab=-1;ui.preview=false;
  paint('<div class="reefHead"><h3>'+(prizes?'Nhiệm vụ':'Kho cám')+'</h3>'+btn(prizes?'pantry':'prizes',prizes?'Kho cám':'Nhiệm vụ')+tipButton(prizes?7:6)+closeBook+'</div>'+
   '<section class="feedSupply'+(prizes?' prizes':'')+'" data-day="'+r.day+'">'+
   (prizes?dailyQuests(r):'<div class="feedBag">'+(fresh?'<p class="feedNews"><b>Cám mới có 4 phẩm</b>Mỗi phẩm no một thời gian riêng. Kho cám bắt đầu lại từ 0, bạn kiếm lại ở từng thẻ bên dưới.</p>':'')+
   '<div class="feedPurse">Đang có '+amount('pearl',tank.pearls,true)+(user.farm?' '+amount('food',gardenFood(),true):'')+'</div>'+
   '<div class="feedCards">'+dishes.map(feedCard).join('')+'</div>'+
   '<article class="pearlBank"><b>Con sò · Bể cấp '+(tank.rank+1)+'<small></small></b>'+btn('income','Nhận',0,true)+'</article></div>')+'</section>');
  app.showBook();book.scrollTop=0;app.tickBook()
 }
 function showTip(id){
  help.innerHTML='<div class="reefHead"><h3 id="reefTipTitle">'+tipName(id)+'</h3><button data-reef="tipClose" aria-label="Đóng">'+glyph('close')+'</button></div><p>'+tips[id]+'</p>'+withIcons(legend(tipWords[id]()));
  help.showModal();help.scrollTop=0;tone('guide')
 }
 function showHelp(){
  tone('guide');
  const locks=[[2,'Cửa hàng','shop'],[4,'Lặn biển','dive'],[8,'Trang trí','decor'],[16,'Lai tạo','breed']]
   .map(([mask,label,icon])=>[label,icon,levelLock({4:3,8:4,16:2}[mask])||(ui.access&mask?'':reefHints[mask])]).filter(l=>l[2]);
  const step=(icon,title,text,extra='')=>'<section class="reefStep">'+glyph(icon)+'<div><h4>'+title+'</h4><p>'+text+'</p>'+extra+'</div></section>';
  paint('<div class="reefHead"><h3>Cách nuôi cá</h3>'+closeBook+'</div><div class="reefSteps">'+
   step('feed','Cho ăn','Bấm Cho ăn, chọn loại cám rồi chạm nước. Mỗi lần chạm cho một cá ăn. Phẩm cao hơn thì no lâu hơn và khó kiếm hơn.',
    '<div class="dishHours">'+dishes.map((d,i)=>'<span>'+dishMark(i)+dishName(i)+'<b>'+d.hours+' giờ</b></span>').join('')+'</div>')+
   step('collect','Nhận ngọc','Cá còn no và bể sạch từ '+tankPlan.clear+'% sẽ tự tạo ngọc, cá đói tạo ít hơn. Chạm con sò dưới đáy bể để nhận.')+
   step('clean','Lau bể','Vuốt lên vệt đục trên kính cho tới khi nước trong.')+
   step('boost','Nâng bậc','Mỗi 3 bữa cá lên một cấp. Đủ cấp, thân thiết và ngọc thì nâng bậc trong Đàn cá để có thêm ngọc mỗi bữa. Từ bậc 3 cần cả vỏ ốc.')+
   step('book','Khi cá đói','Một bữa của phẩm nào cũng làm cá khỏe lại. Cá không bao giờ mất, không tụt cấp, không giảm thân thiết. Cá trong bể phụ và cá đang lặn không đói.',
    '<ul class="hungerSteps"><li data-stage="0"><b>No</b>Tạo đủ ngọc</li><li data-stage="1"><b>Đói</b>Ngọc còn '+hunger.pearls+'%</li><li data-stage="2"><b>Đói lả</b>Sau '+hunger.weak+' giờ đói. Ngừng ngọc, không đi lặn, không ghép đôi</li></ul>')+'</div>'+
   (!(ui.access&4)?btn('coach',user.hideFishGuide?'Chỉ cho tôi':'Tắt chỉ dẫn'):'')+
   (locks.length?'<h4 class="lockTitle">Sắp mở</h4>'+locks.map(([label,icon,reason])=>'<p class="fishGoal"><b>'+glyph(icon)+label+'</b>'+reason+'</p>').join(''):'')+
   legend([words.pearl,words.shell,...feedWords(),words.honey],'Các icon trong bể'));
  app.showBook();book.scrollTop=0
 }
 return {pantry,showTip,showHelp};
}
