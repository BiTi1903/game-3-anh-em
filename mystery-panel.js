import {button} from './farm-controls.js?v=83fb4e1e8034';
import {amount as resource} from './resources.js?v=83fb4e1e8034';
import {gradeName} from './grade-name.js?v=83fb4e1e8034';
import {glyph} from './scene-ui.js?v=83fb4e1e8034';
import {eggs,petGrades} from './pet-traits.js?v=83fb4e1e8034';
import {mystery,oddsOf,unmet,eggsLeft,giftTaken,giftReady,missionsDone,reachesEggs} from './mystery-egg.js?v=83fb4e1e8034';

const picture='<img alt="" src="art/mystery-egg.webp" width="448" height="558">';
const percent=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:1})+'%';
const gem=grade=>'<i class="eggGem" data-grade="'+grade+'" aria-hidden="true"></i>';
const inGrade=petGrades.map((_,i)=>eggs.filter(e=>e.grade===i).length);

// The card above the ordinary eggs. Both buttons keep one size.
export function mysteryCard(user,f,day){
 const have=f.mystery?.eggs||0,left=eggsLeft(f,day),full=!unmet(f).length;
 const rates=petGrades.map((name,i)=>'<li data-grade="'+i+'">'+gem(i)+'<b>'+percent(oddsOf(i))+'</b><span>'+name+'</span></li>').join('');
 const buy=!mystery.daily?'':full?button('buyEgg','<b>Đủ '+eggs.length+' Pet</b><small>Không cần mua thêm</small>',0,true):
  button('buyEgg','<b>Mua '+resource('coin',mystery.price)+'</b><small>'+(left?'Hôm nay còn '+left+'/'+mystery.daily:'Hết lượt, mai mua tiếp')+'</small>',0,!left,have?'':'gold');
 const open=button('openEgg','<b>Mở trứng</b><small>'+(have?'Đang có '+resource('egg',have):'Chưa có quả nào')+'</small>',0,!have,have?'gold':'');
 return '<section class="mysteryCard" aria-label="Trứng bí ẩn"><div class="mysteryArt">'+picture+'</div>'+
  '<div class="mysteryHead"><h3>Trứng bí ẩn</h3><button data-farm="eggGuide" data-index="0" aria-label="Giải thích trứng bí ẩn">'+glyph('help')+'</button><p>Nở ngẫu nhiên một Pet mới</p>'+resource('coin',user.coins||0)+'</div>'+
  '<ul class="mysteryOdds" aria-label="Tỉ lệ nở">'+rates+'</ul><div class="mysteryActions">'+buy+open+'</div>'+gift(user,f,day)+'</section>'
}
function gift(user,f,day){
 if(!mystery.gift)return '';
 const taken=giftTaken(f,day),done=Math.min(mystery.missions,taken?mystery.missions:missionsDone(user,day)),ready=giftReady(user,day);
 return '<div class="mysteryGift"><div><span>Nhiệm vụ hôm nay <b>'+done+'/'+mystery.missions+'</b></span>'+resource('egg','+'+mystery.gift)+
  '<progress value="'+done+'" max="'+mystery.missions+'" aria-label="Nhiệm vụ để được tặng trứng"></progress></div>'+
  (taken?button('questEgg','Đã nhận',0,true):ready?button('questEgg','Nhận',0,false,'gold'):button('heroQuests','Làm ›'))+'</div>'
}
export function mysteryGuide(f){
 const rows=petGrades.map((name,i)=>{
  const missing=unmet(f,i).length;
  return '<li data-grade="'+i+'">'+gem(i)+gradeName(i,name)+'<b>'+percent(oddsOf(i))+'</b><small>'+(missing?'Còn '+missing+'/'+inGrade[i]+' bé':'Đủ bé, nhận '+resource('star',mystery.again[i]))+'</small></li>'
 }).join('');
 const line=(icon,text)=>'<li>'+icon+'<span>'+text+'</span></li>';
 return '<div class="mysteryGuide"><section><b>Tác dụng</b><p>Mở ra là có ngay một Pet mới, không cần Pet bố mẹ, điểm vườn hay chờ ấp. Trứng không nở trùng bé bạn đã có.</p><ul class="mysteryRates">'+rows+'</ul></section>'+
  '<section><b>Cách kiếm</b><ul class="mysteryWays">'+
  (mystery.daily?line(resource('coin',mystery.price),'Mua một quả. Mỗi ngày mua được '+mystery.daily+' quả.'):'')+
  (mystery.gift?line(resource('egg','+'+mystery.gift),'Tặng khi xong '+mystery.missions+' nhiệm vụ hôm nay. Mỗi ngày nhận một lần.'):'')+
  '</ul><p>Lượt mua và quà làm mới lúc 0 giờ Việt Nam.</p></section></div>'
}
// The same gift in the list of daily missions, where the work is counted.
export function mysteryRow(user,act,day){
 const f=user.farm;
 if(!mystery.gift||!reachesEggs(f))return '';
 const taken=giftTaken(f,day),done=Math.min(mystery.missions,missionsDone(user,day));
 return '<div class="row eggRow"><div>Xong '+mystery.missions+' nhiệm vụ<small>'+resource('egg','+'+mystery.gift)+' Trứng bí ẩn</small></div>'+
  (taken?act('eggGift','Đã nhận','light','',true):giftReady(user,day)?act('eggGift','Nhận','yellow'):act('eggGift',done+'/'+mystery.missions,'blue','',true))+'</div>'
}
// The shell opens along its golden crown. The prize waits behind the lid. An
// egg from the nest brings its own shell.
export const eggStage=(phase,grade=0,prize='',shell=picture)=>'<div class="eggStage '+phase+'" data-grade="'+grade+'"><i class="eggRays"></i><i class="eggFlash"></i>'+
 (prize?'<div class="eggPrize">'+prize+'</div>':'')+'<div class="eggShell">'+shell+shell+'</div></div>';
