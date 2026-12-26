import {missionOrder,progress} from './growth.js?v=b787d2811cca';
import {isOpen,missionFeature,paced} from './journey.js?v=b787d2811cca';
import {mysteryRow} from './mystery-panel.js?v=b787d2811cca';
import {farmDay} from './farm.js?v=b787d2811cca';
import {serverNow} from './clock.js?v=b787d2811cca';
import {exp} from './experience.js?v=b787d2811cca';

export function missionTarget(key,daily,user={}){
 if(key==='play'&&!isOpen(user,'map'))return 'bloom';
 if(key==='harvest')return 'farm';
 if(key==='mill')return 'workshop';
 if(key==='petMeal'||key==='islandJob')return 'pets';
 if(key==='fishMeal')return 'fish';
 if(key==='upgrade'&&!daily.master)return 'guns';
 if(['play','kills','upgrade'].includes(key))return 'map';
 return key==='garden'||key==='gardens'?'maze':'kitchen'
}

export function missionPanel(user,act,ic){
 const {daily}=user;
 // A mission finished as a guest in a friend's room still has to pay out.
 const shown=key=>isOpen(user,missionFeature(key))||daily[key]>0;
 const rows=missionOrder(daily,shown).map(([[k,title,count,coins,gems],i])=>{
  const claimed=daily.claimed.includes(k),ready=daily[k]>=count;
  const name=k==='upgrade'&&daily.master?'Đấu với súng tối đa':title;
  const rewards=ic('coin')+coins+' '+ic('gem')+gems;
  const button=claimed?act('reward','Đã nhận','light',i,true):ready?act('reward','Nhận','yellow',i):act('questGo',daily[k]+'/'+count+' ›','blue',i);
  return '<div class="row"><div>'+name+'<small>'+rewards+'</small></div>'+button+'</div>'
 }).join('');
 const prizes=user.lastRewards?.length?act('lastPrizes',ic('star')+' Xem quà vừa mở','blue primary'):'';
 const waiting=paced(user)?missionOrder(daily,key=>!shown(key)).length:0;
 const more=waiting?'<p class="note">Còn '+waiting+' nhiệm vụ mở cùng các tính năng mới.</p>':'';
 return '<div class="questPanel"><section>'+progress(user)+act('journey','Cấp nhân vật và EXP','blue primary')+
  // The first level has one thing to do. These two pages join later.
  (isOpen(user,'pets')?act('discoveries','Sổ khám phá','blue primary'):'')+(isOpen(user,'visits')?act('compareGrowth','So chiều cao','light primary'):'')+prizes+
  '<p class="note">Chạm tiến độ để đi tới nơi làm nhiệm vụ. Mỗi nhiệm vụ xong được thêm '+exp.mission+' EXP và giúp Chibi lớn lên.</p></section>'+
  '<div class="stack questList">'+(isOpen(user,'pets')?mysteryRow(user,act,farmDay(serverNow())):'')+rows+more+'</div></div>'
}
