import {numbers} from './numbers.js?v=bed49a3d12c3';
import {colorReward} from './battle-rewards.js?v=bed49a3d12c3';
import {money,decimal,seconds} from './format.js?v=bed49a3d12c3';
import {ic,wayOut} from './art.js?v=bed49a3d12c3';
import {glyph} from './scene-ui.js?v=bed49a3d12c3';

const rule=numbers('games.color',{area:'games',title:'Tìm màu'},{
 first:[13,'Thời gian gốc của 9 màn đầu',{time:'s',min:1,step:.1,max:600}],step:[.8,'Mỗi màn đầu bớt',{time:'s',step:.01,max:60}],
 tenth:[5.6,'Thời gian ở màn 10',{time:'s',min:1,step:.1,max:600}],later:[.135,'Mỗi màn sau màn 10 bớt',{time:'s',step:.005,max:60}],least:[1.4,'Ít nhất vẫn còn',{time:'s',min:.5,step:.1,max:600}],
 lives:[2,'Thua khi sai',{unit:'lần',min:1,max:9}],miss:[600,'Sai ở 9 màn đầu mất',{time:'ms',max:60000}],missLate:[1200,'Sai từ màn 10 mất',{time:'ms',max:60000}]
});
// A late level has several boards sharing one clock and one reward.
// Keep targets touchable on small phones. Pressure comes from time and
// consecutive finds, without requiring imperceptibly small colour steps.
export function colorRound(level,assist=false){
 const grid=level===1?2:level<=3?3:level<=5?4:level<=8?5:level<=12?6:level<=16?7:8;
 const boards=level>=30?3:level>=15?2:1;
 const seconds=Math.max(rule.least,level<10?rule.first-level*rule.step:rule.tenth-(level-10)*rule.later)*boards;
 const delta=assist?Math.max(12,28-level*1.2):Math.max(2.3,level<10?29-level*2.25:6.5-(level-10)*.32);
 return {grid,boards,seconds,delta}
}

export function bootColor({user,save,toast,tone,onBack}){
 const root=document.querySelector('#colorGame');
 let level=1,timeLeft=60,timer=0,ended=false,active=false;
 let colorMistakes=0,colorRunStart=0,colorCleared=0,colorTotalSec=0,colorGold=0;
 let manualPause=false,pausedAt=document.hidden?performance.now():null,pausedMs=0,deadline=0;
 const clock=()=>(pausedAt??performance.now())-pausedMs;
 function syncPause(){
  if(document.hidden||manualPause)pausedAt??=performance.now();
  else if(pausedAt!==null){pausedMs+=performance.now()-pausedAt;pausedAt=null}
 }
 document.addEventListener('visibilitychange',syncPause);
 const timeLabel=()=>'⏱ '+(timeLeft<3?decimal(timeLeft):Math.ceil(timeLeft))+' giây';
 // The clock stands still while a card lies over the tiles.
 function card(title,body){
  const ov=root.querySelector('.hueOverlay');
  ov.innerHTML='<div class="gameWindow" role="dialog" aria-labelledby="hueCardTitle"><div class="modal-head"><h2 id="hueCardTitle">'+title+'</h2><button type="button" class="exit" data-hue="exit" aria-label="Về sảnh">'+glyph('close')+'</button></div><div class="body cardForm">'+body+'</div></div>';
  ov.hidden=false;root.querySelector('.colorGrid').inert=true
 }
 const key=(k,label,look)=>'<button type="button" class="'+look+'" data-hue="'+k+'">'+label+'</button>';
 const record=()=>user.colorBest?'Kỷ lục của bạn: <b>'+user.colorBest+' màn</b>'+(user.colorBestTime?', '+seconds(user.colorBestTime):'')+'.':'';
 function updateTime(){
  timeLeft=Math.max(0,(deadline-clock())/1000);
  const label=timeLabel(),el=root.querySelector('.hueTime');
  if(el&&el.textContent!==label)el.textContent=label;
  return timeLeft>0
 }

 function stop(){
  manualPause=false;syncPause();active=false;clearInterval(timer);timer=0;
  if(root){root.hidden=true;root.replaceChildren()}
 }

 function startColor(lv=1,board=1,found=false){
  level=lv;ended=false;active=true;
  if(lv===1){colorMistakes=0;colorRunStart=clock();colorCleared=0;colorTotalSec=0;colorGold=0}
  document.querySelector('#lobby').hidden=true;
  root.hidden=false;
  const {grid,delta,boards,seconds}=colorRound(level,user.colorAssist);
  const hue=Math.floor(Math.random()*360);
  const sat=user.colorAssist?36:58+Math.floor(Math.random()*28);
  const light=user.colorAssist?42:42+Math.floor(Math.random()*20);
  const odd=Math.floor(Math.random()*grid*grid);
  const baseCol=`hsl(${hue} ${sat}% ${light}%)`;
  const oddLight=light>54?light-delta:light+delta;
  const oddHue=user.colorAssist?hue:(hue+(level>=7?Math.round(delta*.4):0))%360;
  const oddCol=`hsl(${oddHue} ${sat}% ${oddLight}%)`;
  if(board===1)deadline=clock()+seconds*1000;
  timeLeft=Math.max(0,(deadline-clock())/1000);
  const livesLabel=()=>'❤️'.repeat(Math.max(0,rule.lives-colorMistakes))+'🖤'.repeat(Math.min(rule.lives,colorMistakes));
  root.innerHTML='<header class="hueBar"><button type="button" class="light" data-hue="exit">'+wayOut('Về sảnh')+'</button><div class="hueTitle"><b>'+(found?'<i class="hueRight" role="status" aria-label="Đúng">✓</i> ':'')+'Màu · '+level+(boards>1?' · '+board+'/'+boards:'')+'</b></div><span class="hueProg">'+livesLabel()+'</span><span class="hueTime">'+timeLabel()+'</span><button type="button" class="light" data-hue="pause" aria-label="Tạm dừng">'+ic('pause')+'</button></header>'+
   '<div class="colorStage"><div class="colorGrid'+(user.colorAssist?' contrastGrid':'')+'" style="--n:'+grid+'">'+
   Array.from({length:grid*grid},(_,i)=>'<button type="button" class="colorTile" data-tile="'+i+'" style="background:'+(i===odd?oddCol:baseCol)+'" aria-label="Ô màu '+(i+1)+'"></button>').join('')+
   '</div></div><div class="hueOverlay" hidden></div>';
  root.onclick=e=>{
   const b=e.target.closest('[data-hue]');
   if(b){
    const k=b.dataset.hue;tone(k==='pause'&&manualPause?'resume':k);
    if(k==='exit'){stop();onBack()}
    else if(k==='pause'&&!ended){
     manualPause=!manualPause;syncPause();
     if(manualPause)card('Tạm dừng',key('pause','Tiếp tục','yellow')+key('exit','Về sảnh','light'));
     else{root.querySelector('.hueOverlay').hidden=true;root.querySelector('.colorGrid').inert=false}
    }
    else if(k==='retryColor')startColor(1);
    return
   }
   const tile=e.target.closest('[data-tile]');
   if(!tile||ended||manualPause)return;
   if(!updateTime())return loseColor(odd,'time');
   const idx=+tile.dataset.tile;
   if(idx===odd){
    clearInterval(timer);
    if(board<boards){tone('fx:right');startColor(level,board+1,true);return}
    colorCleared=level;
    colorTotalSec=Math.max(0.1,Math.round(((clock()-colorRunStart)/1000)*10)/10);
    const {xp,coins}=colorReward(level,user.colorBest);
    user.coins=(user.coins||0)+coins;colorGold+=coins;
    user.xp=(user.xp||0)+xp;
    if(level>(user.colorBest||0)||(level===user.colorBest&&(!user.colorBestTime||colorTotalSec<user.colorBestTime))){
     user.colorBest=level;
     user.colorBestTime=colorTotalSec;
    }
    save();
    tone('hue:right',level%11);
    startColor(level+1,1,true)
   }else{
    colorMistakes++;
    const lost=level>=10?rule.missLate:rule.miss;deadline-=lost;
    tone('fx:wrong');
    tile.classList.remove('missShake');void tile.offsetWidth;tile.classList.add('missShake','missed');
    const prog=root.querySelector('.hueProg');
    if(prog)prog.textContent=livesLabel();
    if(colorMistakes>=rule.lives){loseColor(odd,'mistakes');return}
    if(!updateTime())return loseColor(odd,'time');
    toast('Sai · −'+String(lost/1000).replace('.',',')+' giây · Còn '+(rule.lives-colorMistakes)+' tim')
   }
  };
  clearInterval(timer);
  timer=setInterval(()=>{
   if(!active||ended||manualPause||document.hidden)return;
   if(!updateTime())loseColor(odd,'time')
  },100)
 }

 function loseColor(odd,reason='time'){
  ended=true;clearInterval(timer);tone('fx:timeup');
  root.querySelector('[data-tile="'+odd+'"]')?.classList.add('revealOdd');
  // The tile that was the odd one shows for a moment before the card covers it.
  setTimeout(()=>{if(ended&&active)result(reason)},900)
 }
 function result(reason){
  root.querySelector('.hueOverlay').classList.add('ended');
  card(reason==='mistakes'?'Sai '+rule.lives+' lần ở màn '+level:'Hết giờ ở màn '+level,
   (colorCleared?'<p>Bạn qua <b>'+colorCleared+' màn</b> trong '+seconds(colorTotalSec)+'.</p>'+(colorGold?'<b class="winPay">'+ic('coin')+' +'+money(colorGold)+' vàng</b>':''):'<p>Lần này chưa qua màn nào.</p>')+
   (record()?'<p>'+record()+'</p>':'')+key('retryColor','Chơi lại','yellow')+key('exit','Về sảnh','light'))
 }
 // The first round waits under a short guide, so its clock starts on a tap.
 function openColor(){
  manualPause=true;syncPause();startColor(1);
  card('Tìm màu','<p>Trong các ô có một ô khác màu. Chạm vào ô đó trước khi hết giờ để qua màn. Sai '+rule.lives+' lần là hết lượt chơi.</p>'+(record()?'<p>'+record()+'</p>':'')+key('pause','Bắt đầu','yellow')+key('exit','Về sảnh','light'))
 }

 return {
  openColor,
  active:()=>active,
  back(){stop();onBack()},
  stop
 }
}
