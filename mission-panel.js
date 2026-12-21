import {missionOrder,progress} from './growth.js?v=8bf4472b77a7';

export function missionTarget(key,daily){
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
 const rows=missionOrder(daily).map(([[k,title,count,coins,gems],i])=>{
  const claimed=daily.claimed.includes(k),ready=daily[k]>=count;
  const name=k==='upgrade'&&daily.master?'Đấu với súng tối đa':title;
  const rewards=ic('coin')+coins+' '+ic('gem')+gems;
  const button=claimed?act('reward','Đã nhận','light',i,true):ready?act('reward','Nhận','yellow',i):act('questGo',daily[k]+'/'+count+' ›','blue',i);
  return '<div class="row"><div>'+name+'<small>'+rewards+'</small></div>'+button+'</div>'
 }).join('');
 const prizes=user.lastRewards?.length?act('lastPrizes',ic('star')+' Xem quà vừa mở','blue primary'):'';
 return '<div class="questPanel"><section>'+progress(user)+act('discoveries','Sổ khám phá','blue primary')+act('compareGrowth','So chiều cao','light primary')+prizes+
  '<p class="note">Chạm tiến độ để đi tới nơi làm nhiệm vụ. Làm vườn, chăm Pet và cho cá ăn đều giúp Chibi lớn lên.</p></section>'+
  '<div class="stack questList">'+rows+'</div></div>'
}
