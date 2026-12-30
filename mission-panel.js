import {missionOrder,progress} from './growth.js?v=55fca94b1718';
import {isOpen,missionFeature,paced} from './journey.js?v=55fca94b1718';
import {mysteryRow} from './mystery-panel.js?v=55fca94b1718';
import {farmDay} from './farm.js?v=55fca94b1718';
import {serverNow} from './clock.js?v=55fca94b1718';
import {exp} from './experience.js?v=55fca94b1718';
import {isShut,comesLater,leftOut} from './site.js?v=55fca94b1718';

export function missionTarget(key,daily,user={}){
 if(key==='play'&&(!isOpen(user,'map')||isShut('map')))return 'bloom';
 if(key==='harvest')return 'farm';
 if(key==='mill')return 'workshop';
 if(key==='petMeal'||key==='islandJob')return 'pets';
 if(key==='fishMeal')return 'fish';
 if(key==='upgrade'&&!daily.master)return 'guns';
 if(['play','kills','upgrade'].includes(key))return 'map';
 return key==='garden'||key==='gardens'?'maze':'kitchen'
}
// What the kitchen should have ready for a mission: open for guests, or a pinned recipe.
export const kitchenWish=key=>({serve:{mode:'serve'},happy:{mode:'serve'},tea:{recipe:0},pizza:{recipe:1}})[key]||null;

export function missionPanel(user,act,ic){
 const {daily}=user;
 // A mission finished as a guest in a friend's room still has to pay out.
 const shown=key=>isOpen(user,missionFeature(key))||daily[key]>0;
 const here=key=>daily[key]>0||!leftOut(missionTarget(key,daily,user));
 const rows=missionOrder(daily,key=>here(key)&&shown(key)).map(([[k,title,count,coins,gems],i])=>{
  const claimed=daily.claimed.includes(k),ready=daily[k]>=count;
  const name=k==='upgrade'&&daily.master?'Hoàn thành '+count+' trận Đấu súng':title;
  const rewards=ic('coin')+coins+' '+ic('gem')+gems;
  const button=claimed?act('reward','Đã nhận','light',i,true):ready?act('reward','Nhận','yellow',i):isShut(missionTarget(k,daily,user))?act('questGo',comesLater(missionTarget(k,daily,user))?'Sắp có':'Tạm đóng','light',i,true):act('questGo',daily[k]+'/'+count+' ›','blue',i);
  return '<div class="row"><div>'+name+'<small>'+rewards+'</small></div>'+button+'</div>'
 }).join('');
 const prizes=user.lastRewards?.length?act('lastPrizes','Xem quà vừa mở','light'):'';
 const waiting=paced(user)?missionOrder(daily,key=>here(key)&&!shown(key)).length:0;
 const more=waiting?'<p class="note">Còn '+waiting+' nhiệm vụ mở cùng các tính năng mới.</p>':'';
 return '<div class="questPanel">'+progress(user)+
  '<div class="stack questList">'+(isOpen(user,'pets')?mysteryRow(user,act,farmDay(serverNow())):'')+rows+more+'</div>'+
  '<div class="questLinks">'+act('journey','Cấp nhân vật và EXP','light')+
  // The first level has one thing to do. These two pages join later.
  (isOpen(user,'pets')?act('discoveries','Sổ khám phá','light'):'')+(isOpen(user,'visits')?act('compareGrowth','So chiều cao','light'):'')+prizes+
  '<p class="note">Chạm tiến độ để đi tới nơi làm nhiệm vụ. Mỗi nhiệm vụ xong được thêm '+exp.mission+' EXP và giúp Chibi lớn lên.</p></div></div>'
}
