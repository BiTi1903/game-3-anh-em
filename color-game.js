import {numbers} from './numbers.js?v=a3682af61f0d';
import {colorReward} from './battle-rewards.js?v=a3682af61f0d';
import {money,decimal} from './format.js?v=a3682af61f0d';
function fmtSec(sec){
 const s=Math.max(0,Number(sec)||0);
 if(s>=60){const m=Math.floor(s/60),r=decimal(s-m*60).padStart(4,'0');return m+'p '+r+'s'}
 return decimal(s)+'s'
}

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
 function updateTime(){
  timeLeft=Math.max(0,(deadline-clock())/1000);
  const label='⏱ '+(timeLeft<3?decimal(timeLeft):Math.ceil(timeLeft))+'s',el=root.querySelector('.hueTime');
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
  root.innerHTML='<header class="hueBar"><button type="button" class="light" data-hue="exit">‹ Sảnh</button><div class="hueTitle"><b>'+(found?'<i class="hueRight" role="status" aria-label="Đúng">✓</i> ':'')+'Màu · '+level+(boards>1?' · '+board+'/'+boards:'')+'</b></div><span class="hueProg">'+livesLabel()+'</span><span class="hueTime">⏱ '+Math.ceil(timeLeft)+'s</span><button type="button" class="light" data-hue="pause" aria-label="Tạm dừng"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 2v12M11 2v12" stroke="currentColor" stroke-width="4"/></svg></button></header>'+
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
     const overlay=root.querySelector('.hueOverlay');
     overlay.hidden=!manualPause;
     overlay.innerHTML=manualPause?'<div class="hueCard"><h3>Tạm dừng</h3><div class="hueBtns"><button class="yellow" data-hue="pause">Tiếp tục</button><button class="light" data-hue="exit">Về sảnh</button></div></div>':'';
     root.querySelector('.colorGrid').inert=manualPause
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
  const ov=root.querySelector('.hueOverlay');
  ov.hidden=false;
  const heading=reason==='mistakes'?'❌ Sai '+rule.lives+' lần ở Màn '+level+'!':'⏰ Hết giờ ở Màn '+level+'!';
  const runSummary=colorCleared>0?'Vượt <b>'+colorCleared+' ải</b> trong <b>'+fmtSec(colorTotalSec)+'</b> · +'+money(colorGold)+' vàng':'Chưa vượt qua ải nào';
  const bestSummary=(user.colorBest||0)+' ải'+(user.colorBestTime?' · '+fmtSec(user.colorBestTime):'');
  ov.innerHTML='<div class="hueCard"><h3>'+heading+'</h3><p>'+runSummary+'<br>Kỷ lục Tìm màu: <b>'+bestSummary+'</b></p><div class="hueBtns"><button type="button" class="yellow" data-hue="retryColor">Chơi lại từ Màn 1</button><button type="button" class="light" data-hue="exit">Về sảnh</button></div></div>'
 }

 return {
  openColor(){startColor(1)},
  active:()=>active,
  back(){stop();onBack()},
  stop
 }
}
