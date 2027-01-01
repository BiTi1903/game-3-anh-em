// The windows about the player: character, tasks, shop, profile, settings and help.
import {leftOut,site} from './site.js';
import {aquarium} from './aquarium.js';
import {knownFriends} from './known-friends.js';
import {missionPanel} from './mission-panel.js';
import {emblem} from './farm-art.js';
import {reachesEggs} from './mystery-egg.js';
import {preferences} from './preferences.js';
import {milestones,progress,rank,steps as growthSteps} from './growth.js';
import {genders} from './player.js';
import {purse} from './shop-numbers.js';
import {offline} from './profile.js';
import {places} from './places.js';
import {levelProgress} from './experience.js';
import {featureNames,isOpen,lockText} from './journey.js';
import {drawHero,face,ic} from './art.js';

export function lobbyPanels(app){
 const {user,$,modal,playerName,resetMissions,save,fmt,esc,act,toast,tone,mix,cloud,openMode,refresh,close,panel}=app;
 function characters(){
  panel('Nhân vật của bạn','<div class="myCharacter"><canvas width="360" height="370" id="myAvatar"></canvas>'+
   '<div><h3>'+esc(playerName())+' <small>· '+genders[user.hero]+'</small></h3>'+progress(user)+'</div></div>'+
   '<div class="characterActions">'+act('dress',ic('edit')+' Phối đồ','yellow primary')+act('profile','Sửa hồ sơ','light primary')+'</div>','characters');
  drawHero($('#myAvatar'),user.hero,user.look)
 }
 function openEditor(section='closet'){
  return openMode(()=>import('./doll.js'),({dressing})=>dressing({section,quests,user,refresh,panel,close,toast,tone}))
 }
 function quests(){
  resetMissions();panel('Nhiệm vụ hôm nay',missionPanel(user,act,ic),'quests')
 }
 function compareGrowth(){
  const current=rank(user),levels=current===4?[1,4]:[current,current+1];
  const figures=levels.map(n=>'<figure><canvas width="350" height="360"></canvas><figcaption>'+milestones[n-1]+(n===current?' · Hiện tại':'')+'</figcaption></figure>');
  panel('Chibi lớn lên', '<div class="growthCompare">'+figures.join('')+'</div>'+
   '<p class="note">Cùng trang phục và góc máy · '+(current===4?'Đã lớn tối đa':'Mốc tiếp theo cần '+growthSteps[current]+' nhiệm vụ')+'</p>'+
   act('quests','‹ Nhiệm vụ','yellow primary'),'growth');
  const canvas=document.createElement('canvas'),view=app.stage(canvas,true);
  const sample=user.look.slice();
  sample[32]=sample[38]=0;
  try{
   const outputs=modal.querySelectorAll('.growthCompare canvas');
   // Fit the taller outfit first, then keep the same lens and floor line.
   let frame=false;
   for(const i of [1,0]){
    sample[50]=levels[i]-1;
    view.dress(user.hero,sample,frame);
    frame=view.framing();
    outputs[i].getContext('2d').drawImage(canvas,0,0,outputs[i].width,outputs[i].height)
   }
  }finally{view.dispose()}
 }
 const canTopup=()=>!offline&&site.topup;
 function topup(){
  if(canTopup())openMode(()=>import('./topup-shop.js'),m=>m.openTopup({user,panel,modal,toast,tone,cloud,exchange:trade,close}))
 }
 // `n` times the rate of the shop, as many as the player asked for at once.
 // The window is drawn anew after each trade, so a finger that comes down twice would trade twice.
 let traded=-1e4;
 function trade(n){
  if(!Number.isSafeInteger(n)||n<1||user.gems<purse.trade*n||performance.now()-traded<400)return false;
  traded=performance.now();
  user.gems-=purse.trade*n;user.coins+=purse.tradeGold*n;refresh();tone('exchange');return true
 }
 function wallet(){panel('Tạp hóa Đảo Bí Ẩn','<div class="balance">'+ic('coin')+fmt(user.coins)+ic('gem')+fmt(user.gems)+'</div><p>'+(leftOut('map')?'Nhận vàng từ vườn, đảo và khách ghé nhà. Kim cương có trong nhiệm vụ hằng ngày.':'Nhận vàng sau mỗi trận và kiếm thêm kim cương từ nhiệm vụ hằng ngày.')+'</p>'+act('dress',emblem(0)+' Thời trang','yellow primary')+(isOpen(user,'pets')&&reachesEggs(user.farm)?act('hatchery','<img class="eggIcon" alt="" src="art/mystery-egg.webp"> Trứng bí ẩn','light primary'):'')+(canTopup()?act('topup',ic('gem')+' Nạp kim cương','yellow primary'):'')+act('exchange',ic('gem')+purse.trade+' đổi '+ic('coin')+fmt(purse.tradeGold),'light primary','',user.gems<purse.trade)+(user.gems>=purse.trade*10?act('exchange',ic('gem')+fmt(purse.trade*10)+' đổi '+ic('coin')+fmt(purse.tradeGold*10),'light primary',10):'')+act('quests','Xem nhiệm vụ','light primary'),'wallet')}
 // What this player has done, out of the parts that this app has.
 function deeds(){
  const row=list=>'<div class="summary">'+list.map(([k,n])=>'<span>'+k+'<b>'+fmt(n)+'</b></span>').join('')+'</div>',sold=user.sales;
  if(leftOut('map'))return row([['Cấp nhà',user.nest?.level||0],['Pet',user.farm?.hatched?.length||0]])+row([['Cá',user.aquarium?aquarium(user.aquarium).fish.length:0],['Bạn bè',knownFriends().length]]);
  return row([['Trận đấu',user.rounds],['Hạ gục',user.kills],['Thắng',user.wins]])+row([['Món đã bán',sold.pizza+sold.tea+(sold.cake||0)],['Thoát mê cung',user.exits||0]])
 }
 function profile(){
  const {level,have,need}=levelProgress(user.xp),looks=rank(user);
  panel('Hồ sơ người chơi','<div class="identity">'+face(user.hero)+'<div><h3>'+esc(playerName())+'</h3>Cấp '+level+' · '+have+'/'+need+' EXP<br>Diện mạo '+looks+'/'+growthSteps.length+' · '+(looks<growthSteps.length?'thêm '+(growthSteps[looks]-(user.tasksDone||0))+' nhiệm vụ':'đã lớn nhất')+'</div></div>'+act('journey','Cách nhận EXP và lên cấp','blue primary')+'<label>Tên hiển thị<input id="nickname" value="'+esc(playerName())+'" maxlength="14" autocomplete="off"></label>'+deeds()+act('rename','Lưu tên','yellow primary')+(offline?'':act('signout','Đăng xuất','light primary')),'profile')
 }
 function settings(){
  preferences({user,offline,act,panel,modal,save,refresh,tone,toast,mix})
 }
 function help(){panel('Cách chơi','<div class="guide"><p><b>Mẹo trên điện thoại</b> · Xoay ngang để nhìn rộng hơn. Trong vườn, đảo và bể cá, chạm dấu ? để xem hướng dẫn từng khu.</p><p><b>'+places.farm+'</b> · Gieo cà rốt, hái khi chín. '+(isOpen(user,'workshop')?'Vào Xưởng để làm':lockText('workshop')+', nơi làm')+' thức ăn cho cả cá và Pet. Kéo xuống để lên tầng cao.</p><p><b>'+places.fish+'</b> · Bấm Cho ăn, chạm nước để thả thức ăn, xong bấm Dừng. Chạm cá để chọn riêng. Mở Thư viện để xem loài, chọn Đàn cá để nâng bậc. Dùng ngọc mua cá và xây Đảo Pet.</p><p><b>'+places.pets+'</b> · Ấp trứng đầu miễn phí. Cho ăn để lên cấp rồi chọn Chăm vườn trong Hồ sơ.</p>'+(leftOut('bloom')?'':'<p><b>Bom Hoa</b> · Di chuyển bằng cần trái hoặc WASD. Chạm bom hoặc nhấn cách rồi chạy ra khỏi đường nổ.</p>')+(leftOut('map')?'<p><b>'+featureNames.nest+'</b> · Kéo để đi, chạm đồ để dùng. Bấm Trang trí để bày đồ, Xây nhà để vẽ phòng. Nhận Đơn khách để kiếm vàng.</p><p><b>Kiếm vàng</b> · Giao nông sản, chăm Pet và cá, làm Đơn khách ở nhà. Vào Nhiệm vụ để nhận thêm quà.</p>':'<p><b>Kiếm vàng</b> · Hoàn thành trận, phục vụ khách rồi nhặt tiền hoặc thoát mê cung. Vào Nhiệm vụ để nhận thêm quà.</p><p><b>Bắn súng</b> · Kéo bên '+(user.leftHand?'phải':'trái')+' để đi, vuốt bên '+(user.leftHand?'trái':'phải')+' để ngắm. Chạm nút đỏ để bắn. Trên PC, dùng WASD, rê chuột ngắm, nhấp trái hoặc nhấn phím cách để bắn. Giữ tối đa 2 giây rồi thả để bắn đạn nổ. Esc thả chuột. Vạch đỏ báo hướng bị bắn.</p>')+(leftOut('kitchen')?'':'<p><b>Bếp</b> · Chạm để lấy và đặt đồ.</p><p><b>Mê cung</b> · Tìm cổng xanh.</p><p><b>Caro</b> · Chạm 2 lần cùng ô để đánh.</p>')+'</div>'+act('revisit','Xem giới thiệu','yellow primary'),'help')}
 return {characters,openEditor,quests,compareGrowth,canTopup,topup,trade,wallet,profile,settings,help};
}
