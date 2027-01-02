// Help: the pointer of the first harvest, the page guides and the word list.
import {button,span} from './farm-controls.js?v=9d316f31fbff';
import {cropPicture} from './garden-plots.js?v=9d316f31fbff';
import {
 bondStep,capacity,cropRanks,crops,gates,habitats,homeFor,islandStatus,oven,petHunger,points,pointsText,press,pressSeconds,seedPots,tend,terraces,
 tierRows,tiers
} from './farm.js?v=9d316f31fbff';
import {glossary,placeLegend} from './pet-glossary.js?v=9d316f31fbff';
import {firstCrop} from './play-guide.js?v=9d316f31fbff';
import {lockText} from './journey.js?v=9d316f31fbff';
import {art,farmIcon} from './farm-art.js?v=9d316f31fbff';
import {petDiet,traits} from './pet-traits.js?v=9d316f31fbff';
import {sortedSeeds} from './farm-shared.js?v=9d316f31fbff';
import {money} from './format.js?v=9d316f31fbff';

const hints=[
 ['Bắt đầu ở Đồng Cỏ','Chạm chậu trống, chọn giống để gieo. Vuốt ngang để chăm cả hàng. Kéo xuống để lên tầng, kéo lên để xuống tầng. Chạm tên tầng để sửa chậu. Chạm cây để tưới. Mở từ 6 chậu để dùng Thu nhanh cho mọi chậu chín.',art(0)],
 ['Nấu thức ăn','Chạm nông sản để xay. Vào Công thức để nấu, Máy ép để làm mật. Chạm nguyên liệu thiếu để gieo.',farmIcon(1)],
 ['Gửi đơn hàng','Giao đơn trong 10 phút để nhận vàng và sao. Đủ điểm vườn thì mở Tàu mây để kiếm ngọc cá.',farmIcon(2)],
 ['Bản đồ Đảo Pet','Chạm đảo để thăm cư dân. Chọn đảo khóa để xem Pet cần ấp. Chạm tổ trứng để đón bạn mới.',farmIcon(3)],
 ['Nhận quà','Nhiệm vụ hoàn thành được đưa lên đầu. Bấm Nhận quà để lấy sao và thức ăn. Nhiệm vụ hằng ngày đổi lúc 0 giờ Việt Nam.',farmIcon(4)]
];
export function farmGuide(app){
 const {ui,user,$,popup,refresh,idle,owned,open,hasTrip,coach,unlocked,lockReason,newKeeper,beginner,notice,dialog}=app;
 function teach(now){
  if(user.hideFarmGuide||popup.open||ui.detail||!newKeeper()){coach.clear();return}
  const point=(q,label)=>coach.show($(q),label);
  const nav=(i,label)=>point('nav [data-index="'+i+'"]',label);
  if(ui.tab===0){
   if(ui.f.nest?.ready<=now)return nav(3,'Đón Pet');
   if(open('pets')&&petDiet(1).some(i=>ui.f.stock[i]))return nav(3,owned(1)?'Cho Pet ăn':'Đến đảo');
   if(ui.tray)return point('.seedTray [data-farm=seed]','Chọn '+crops[0].name.toLowerCase());
   const {index,label,phase}=firstCrop(ui.f.plots,now);
   if(phase===2){coach.clear();return}
   return point('[data-farm=plot][data-index="'+index+'"]',phase===0&&ui.f.harvests?'Gieo hạt':phase===3?'Thu hoạch':label)
  }
  if(ui.tab===1&&ui.bench===0){
   return petDiet(1).some(i=>ui.f.stock[i])?nav(3,'Đến đảo'):nav(0,'Trồng cây')
  }
  if(ui.tab===3&&beginner()){
   if(!ui.f.nest)return point('.firstHatch [data-farm=breed]','Ấp trứng');
   if(ui.f.nest.ready<=now)return point('.firstHatch [data-farm=hatch]','Đón Pet');
   coach.clear();return
  }
  if(ui.tab===3&&ui.section===3&&owned(1)){
   if(ui.zone<0)return point('.isle[data-index="'+homeFor(1)+'"]','Thăm Pet');
   if(ui.selected===1&&idle(1)){
    if(!ui.caring)return point('.residents [data-index="1"]','Chăm Pet');
    if($('.carePanel [data-farm=meal]'))return point('.carePanel [data-farm=meal]','Chọn món cho Pet');
    return point('.carePanel [data-farm=grow]','Trồng món Pet thích')
   }
  }
  coach.clear()
 }
 function guide(){
  if(newKeeper()&&!ui.detail&&(ui.tab===0||ui.tab===1||ui.tab===3)){
   const farming=ui.tab!==3;
   dialog(farming?'Vụ đầu tiên':'Bạn nhỏ đầu tiên',
    '<div class="lessonPath">'+(farming?art(0)+'<b>›</b>'+farmIcon(3):art('egg')+'<b>›</b>'+farmIcon(3)+'<b>›</b>'+art(0))+'</div>'+
    '<p>'+(farming?'Chạm chậu trống để chọn giống. Tưới rồi hái. Giữ cà rốt hoặc bí vàng cho Bé Mochi.':'Ấp trứng, chọn Pet và chạm món muốn cho ăn. Chạm đất để gọi bé tới.')+'</p>'+placeLegend(ui.f,ui.tab),'',
    button('coach','Tắt chỉ dẫn',0)+button('coach','Chỉ cho tôi',1,false,'gold'));return
  }
  const start=!ui.f.hatched.length&&!ui.f.nest;
  const [name,text,image]=
   ui.detail?[
    ['Chăm sóc','Mỗi lần ăn dùng một nông sản đúng món của bé. Chạm Gieo nếu hết món. Pet cấp 10 ăn để tăng thân thiết. Hết no thì bé đói và làm việc chậm hơn, cho ăn một bữa là khỏe lại.',art(traits[ui.detail].crop)],
    ['Gắn bó','Vuốt ve, tắm hoặc chơi cùng Pet để tăng thân thiết. Mỗi '+bondStep+' điểm giúp Pet kiếm thêm một phần ăn khi làm việc.',farmIcon(3)],
    ['Kỹ năng','Chạm cấp để xem trước kỹ năng. Mở Nâng bậc để xem điều kiện và chi phí. Pet cấp 10 có thể thức tỉnh.',art('star')]
   ][ui.profileTab]:
   ui.tab===1&&ui.bench===1?['Công thức','Chọn món đủ nguyên liệu để nấu. Chạm nguyên liệu thiếu để gieo hoặc ghim công thức để theo dõi.',farmIcon(1)]:
   ui.tab===1&&ui.bench===2?['Máy ép','Ép dâu lấy nước cốt, thêm cà rốt để nấu mật. Dùng mật trong bể cá để kiếm thêm ngọc.',farmIcon(1)]:
   ui.tab===2&&ui.shipping?['Tàu mây','Chuẩn bị đủ hàng rồi gửi tàu. Quay lại nhận sao, ngọc và hạt hiếm khi tàu về.',farmIcon(2)]:
   ui.tab===3&&ui.section===0?['Ấp trứng','Chạm trứng để xem điều kiện. Khi đủ sao và đạt yêu cầu, bấm Ấp. Mỗi lần chỉ ấp một trứng.',art('egg')]:
   ui.tab===3&&ui.section===1?['Sổ Pet','Chọn Pet đã nuôi để xem hồ sơ. Màu tên từ thấp đến cao là xanh lá, tím, vàng, đỏ và ngũ sắc.',farmIcon(3)]:
   ui.tab===3&&ui.section===2?['Thám hiểm','Chọn Pet rảnh từ cấp 2, chọn tuyến rồi lên đường. Khi hết giờ, quay lại đây nhận quà.',farmIcon(3)]:
   ui.tab===3&&ui.zone>=0?['Chăm Pet','Chọn Pet rồi chạm đất để gọi bé tới. Bấm Ăn để dùng một nông sản. Vào Hoạt động để giao việc cho từng bé. Nhiều Pet có thể cùng làm. Chạm đồng hồ của bé để nhận quà.</p>'+hungerGuide()+'<p>',farmIcon(3)]:hints[ui.tab];
  // The pictures of this place, each with its name, its use and its source.
  dialog(name,'<p>'+text+'</p>'+(ui.detail?'':placeLegend(ui.f,ui.tab)),ui.detail?image:'',
   button('dismiss','Đóng')+(!ui.detail&&ui.tab===0?button('score','Cách kiếm điểm vườn'):'')+(ui.tab===3||ui.detail?button('words','Sổ giải thích',0):'')+(start?button('lesson','Ấp miễn phí',0,false,'gold'):button('journey','Mốc mở khóa')))
 }
 const hungerGuide=()=>'<ul class="hungerSteps"><li data-stage="0"><b>No</b>Làm việc, thám hiểm bình thường</li><li data-stage="1"><b>Đói</b>Làm việc, thám hiểm lâu hơn '+petHunger.slow+'%</li>'+
  '<li data-stage="2"><b>Đói lả</b>Sau '+petHunger.weak+' giờ đói. Nằm nghỉ, không đi làm, không thám hiểm</li></ul><p>Cho ăn một bữa là khỏe lại. Pet không bao giờ mất, không tụt cấp, không giảm thân thiết. Trợ thủ vẫn giữ kỹ năng ở vườn.';
 function persistGuide(){
  if(!ui.f.tutorial&&tend(user,ui.id,'tutorial')){ui.f=user.farm;refresh('farm')}
 }
 function library(){
  const list=sortedSeeds.map(i=>{
   const c=crops[i],locked=c.need>ui.f.harvests;
   const hint=locked?pointsText(ui.f,c.need):cropRanks[ui.f.research[i]]+(c.seeds?' · Hạt đủ '+seedPots(ui.f,i)+' chậu':' · Hạt ∞');
   return button('cultivar',cropPicture(i)+'<b>'+c.name+'</b><small>'+hint+'</small>',i,false,locked?'wild':i>=12?'legendary':'')
  });
  dialog('Cây trồng','<p>Đã mở '+crops.filter(c=>c.need<=ui.f.harvests).length+' / '+crops.length+
   ' giống</p>'+app.seedBalance(1)+'<div class="seedBook speciesBook">'+list.join('')+'</div>','',button('dismiss','Đóng'))
 }
 function works(){
  const stations=[['Kho',ui.f.barn+1,money(capacity(ui.f))+' chỗ'],['Lò bánh',ui.f.oven+1,(oven.slots+ui.f.oven)+' món'],['Máy ép',ui.f.pressBuilt?ui.f.pressRank+1:0,ui.f.pressBuilt?span(pressSeconds(ui.f)*1000)+' mỗi mẻ':!open('press')?lockText('press'):ui.f.harvests>=gates.press?'Xây · '+press.build+' sao':'Mở ở '+points(gates.press)+' điểm vườn']];
  const tools=stations.map(([name,rank,info],i)=>button('station','<b>'+name+(rank?' · C'+rank:'')+'</b><small>'+info+'</small>',i,
   !unlocked(1)||i===1&&ui.f.harvests<gates.cook||i===2&&(ui.f.harvests<gates.press||!open('press'))&&!ui.f.pressBuilt)).join('');
  const rows=terraces.map(([name],i)=>button('floor',name+'<small>'+(tiers(ui.f)>i?(3*tierRows(ui.f,i)+' chậu'+(ui.f.improved.includes(i)?' · Đã nâng':'')):app.floorHint(i))+'</small>',i)).join('');
  const islands=habitats.map(({name},i)=>button('homes',name+'<small>'+ui.f.builds[i].length+' / '+islandStatus(ui.f,i).slots+' ô xây dựng</small>',i)).join('');
  dialog('Công trình','<b>Xưởng · '+(unlocked(1)?'Chọn để nâng cấp':lockReason(1))+'</b><div class="workIndex">'+tools+
   '</div><b>Tầng mây và chậu</b><div class="workIndex">'+rows+'</div><b>Đảo Pet · Dùng ngọc cá để xây</b><div class="workIndex">'+islands+'</div>','',button('dismiss','Đóng'))
 }
 // What the words of the pet islands mean and where to earn each thing.
 function words(open){
  dialog('Sổ giải thích','<div class="petWords">'+glossary(ui.f,open)+'</div>','',button('dismiss','Đóng',0,false,'gold'));
  const book=popup.querySelector('.petWords');
  book.querySelector('[open]')?.scrollIntoView({block:'nearest'});
  // The entry above closes as this one opens, which moves it out of view.
  book.addEventListener('toggle',e=>{if(e.target.open)e.target.scrollIntoView({block:'start'})},true)
 }
 function wordGo(place){
  popup.close();persistGuide();
  if(place==='orders'||place==='mill'||place==='quests'){
   const to={mill:1,orders:2,quests:4}[place];
   if(!unlocked(to)){notice(lockReason(to));return}
   ui.shipping=false;if(place==='mill')ui.bench=0;
   app.go(to);return
  }
  if(!unlocked(3)){notice(lockReason(3));return}
  ui.section=place==='eggs'?0:place==='trips'&&hasTrip()?2:3;ui.zone=-1;app.go(3)
 }
 return {teach,guide,persistGuide,library,works,words,wordGo};
}
