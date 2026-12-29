// What lies over the water: purity, the clam, the food buttons, the hint line and what is unlocked.
import {tankPlan} from './reef-numbers.js?v=292fd5531269';
import {serverNow} from './clock.js?v=292fd5531269';
import {amount,giftIcon,withIcons} from './resources.js?v=292fd5531269';
import {money} from './format.js?v=292fd5531269';
import {dishes,fishTasks,foodProgress,foodStock,stockOf,taskReady} from './fish-food.js?v=292fd5531269';
import {lockTool,reefHints,reefNeeds,tankStep} from './play-guide.js?v=292fd5531269';
import {fishAction} from './world.js?v=292fd5531269';
import {biomes,clearEnough,dividends,filtration,furniture,glassPatches,hunger,pollution,reefMilestones,schoolStatus,wait} from './aquarium.js?v=292fd5531269';
import {rewardTap} from './scene-ui.js?v=292fd5531269';
import {homeGoal} from './home-goal.js?v=292fd5531269';
import {petName} from './garden-guide.js?v=292fd5531269';
import {petNames} from './pet-names.js?v=292fd5531269';
import {dishMark,feedType,left,longTime,meterLevel} from './fish-words.js?v=292fd5531269';

export function fishHud(app){
 const {ui,user,$,canvas,save,tone,tank,book,spot,canServe,anyFood,writeAmount,write,display,coach,view,levelLock}=app;
 function disarm(){ui.watching=true}
 const observing=()=>ui.watching||display.classList.contains('reefCinema');
 const feedLabel=canvas.getAttribute('aria-label');
 let lastPendingTasks=null;
 // The same four buttons appear above the bar while feeding.
 const dishMenu=()=>dishes.map(({hours,name},i)=>'<button data-reef="dish" title="'+name+'" data-id="'+i+'" data-grade="'+i+'" aria-pressed="'+(i===ui.dish)+'" class="'+(canServe(i)?'':'short')+'">'+
  amount(feedType(i),canServe(i)?'×'+stockOf(tank,i):'Hết')+'<small>No '+hours+' giờ</small></button>').join('');
 let shown='';
 function say(text){ui.notice=text;ui.until=Date.now()+3100;hud()}
 function hud(){
  if(book.open){app.tickBook();return}
  const t=wait(ui.active,serverNow(),ui.dish);
  if(+display.dataset.scene!==tank.theme)display.dataset.scene=tank.theme;
  if(+display.dataset.region!==tank.region)display.dataset.region=tank.region;
  const r=foodProgress(tank);
  const income=dividends(tank);
  writeAmount('header .pearls','pearl',money(tank.pearls)+(income.amount?' ＋':''));
  const clam=$('.pearlClam'),showClam=!!tank.tide&&!ui.placing&&!display.classList.contains('reefCinema');
  if(clam.hidden===showClam)clam.hidden=!showClam;
  if(showClam){
   if(+clam.dataset.stage!==income.stage)clam.dataset.stage=income.stage;
   const capped=tank.pearls>=999999;
   const state=income.full?'full':income.nearFull?'near':'';
   if(clam.dataset.light!==state)clam.dataset.light=state;
   const label=capped?'Ví đầy':income.amount?'+'+income.amount:'';
   write('.pearlClam b',label);
   const hint=capped?'Ví đầy':income.amount?'Nhận '+income.amount+' ngọc tích lũy':'Cách tích ngọc';
   if(clam.getAttribute('aria-label')!==hint)clam.setAttribute('aria-label',hint)
  }
  const {hungry,tired}=schoolStatus(tank);
  // Why pearls come slower, right under the clam that collects them.
  const slow=!showClam?'':!clearEnough(tank)?'Nước đục · Ngừng ngọc':tired?tired+' cá đói lả, ngừng nhả':hungry?'Đang chậm':'',why=clam.querySelector('small');
  if(why.hidden===!!slow)why.hidden=!slow;
  if(slow)write('.pearlClam small',slow);
  // The house being saved for, with the way back once the pearls are there.
  const goal=ui.placing||display.classList.contains('reefCinema')?null:homeGoal(user),chip=$('.reefGoal');
  if(chip.hidden===!!goal)chip.hidden=!goal;
  if(goal){
   const owner=petName(user.petNames?.[goal.pet])||petNames[goal.pet];
   write('.reefGoal',goal.ready?'Đủ ngọc · Về xây nhà ›':'Nhà của '+owner+' · '+money(goal.pearls)+'/'+money(goal.price)+' ngọc');
   chip.classList.toggle('ready',goal.ready)
  }
  const menu=$('.dishPick'),hideMenu=observing()||!!ui.placing;
  if(menu.hidden!==hideMenu){menu.hidden=hideMenu;display.classList.toggle('reefFeeding',!hideMenu)}
  if(!hideMenu){
   const key=[ui.dish,...dishes.map((_,i)=>stockOf(tank,i))].join();
   if(menu.dataset.key!==key){menu.innerHTML=dishMenu();menu.dataset.key=key}
  }
  display.classList.toggle('weakSchool',!!tired);
  const pendingTasks=fishTasks.filter((_,j)=>taskReady(r,j)).length;
  if(lastPendingTasks!==null&&pendingTasks>lastPendingTasks){
   tone('reward');ui.notice=giftIcon()+'Hoàn thành nhiệm vụ cá! Bấm Quà để nhận thưởng.';ui.until=Date.now()+3600
  }
  lastPendingTasks=pendingTasks;
  const portions=stockOf(tank,ui.dish),supply=$('header [data-reef=pantry]');
  writeAmount('header .feed',feedType(ui.dish),portions);
  const inStore='Kho cám và ngọc. '+money(tank.pearls)+' ngọc, '+(portions?portions+' phần ':'hết ')+dishes[ui.dish].name;
  if(supply.getAttribute('aria-label')!==inStore)supply.setAttribute('aria-label',inStore);
  const rewards=$('.reefPrizes'),hideRewards=!pendingTasks||ui.placing!=null||display.classList.contains('reefCinema');
  if(rewards.hidden!==hideRewards)rewards.hidden=hideRewards;
  if(pendingTasks&&+rewards.dataset.count!==pendingTasks){rewards.dataset.count=pendingTasks;rewards.innerHTML=giftIcon()+'Quà · '+pendingTasks}
  supply.classList.toggle('empty',!portions);
  const purity=Math.max(0,Math.round(100-pollution(tank)*20));
  write('.water b','Sạch '+purity+'%');write('.water i',biomes[tank.region]);
  if(display.dataset.water!==String(purity)){
   display.dataset.water=purity;
   display.style.setProperty('--clean',purity+'%');
   $('.water').dataset.meter=meterLevel(purity);
  }
  display.classList.toggle('needsCleaning',tank.dirt>=filtration(tank));
  const depth=$('.reefDepth');
  if(depth.hidden!==!ui.placing)depth.hidden=!ui.placing;
  app.glass.sync(glassPatches(tank));
  if(ui.placing)for(const button of depth.querySelectorAll('[data-reef=depth]')){
   const selected=String(+button.dataset.id===ui.placing.z);
   if(button.getAttribute('aria-pressed')!==selected)button.setAttribute('aria-pressed',selected)
  }
  const watch=$('[data-reef=watch]');
  if(watch.disabled!==!!ui.placing)watch.disabled=!!ui.placing;
  if(watch.getAttribute('aria-pressed')!==String(!ui.watching)){
   watch.setAttribute('aria-pressed',String(!ui.watching));
   const labelEl=watch.querySelector('span');
   if(labelEl)labelEl.textContent=ui.watching?'Cho ăn':'Dừng';
   else watch.textContent=ui.watching?'Cho ăn':'Dừng'
  }
  const label=observing()?'Chạm cá để chọn, chạm kính để gọi cá lại gần.':feedLabel;
  if(canvas.getAttribute('aria-label')!==label)canvas.setAttribute('aria-label',label);
  const honey=ui.dish&&ui.syrup&&user.farm?.nectar?' · Kèm '+amount('honey',1):'';
  const step=!user.hideFishGuide&&!ui.feeding&&!ui.placing&&!display.classList.contains('reefCinema')&&tankStep(tank,ui.access,t);
  // The hand and the line under the tank name the same step. The dish says how
  // long it lasts, so the line has room for the mouths that are left.
  const hint=tank.dirt>=filtration(tank)?'Vuốt vùng đục để cho ăn tiếp':
   !observing()?!canServe()?'Hết '+dishMark(ui.dish)+(ui.dish?'':' · Thêm sau '+longTime(foodStock(tank).next-serverNow()))+' · Chạm kho cám để xem cách kiếm':(hungry?'Còn '+hungry+' cá đói · Chạm nước':'Chạm nước để thả '+dishMark(ui.dish))+honey:
   step?{wipe:'Vuốt vùng đục để lau',shop:'Mở cửa hàng để đón cá thứ hai',feed:'Bấm Cho ăn để bắt đầu'}[step[0]]:
   tired?tired+' cá đói lả · '+(anyFood()?'Cho ăn ngay':'Hết '+dishMark(0)):
   !anyFood()?'Hết '+dishMark(0)+' · Chạm kho cám để xem cách kiếm':
   hungry?hungry+' cá đói · '+amount('pearl','còn '+hunger.pearls+'%'):
   tank.egg&&left(tank.egg.ready)===0?'Trứng đã nở · Đàn cá → Lai tạo':
   tank.dive&&left(tank.dive.ready)===0?'Đã về bến · Lặn biển':
   income.nearFull?'Kho ngọc '+(income.full?'đầy':'sắp đầy'):
   !clearEnough(tank)?'Lau bể đến '+tankPlan.clear+'% để tích ngọc':
   income.amount?'Chạm con sò · Nhận '+income.amount+' ngọc':'Chạm kính để gọi cá';
  // These lines are all written here, and a fish keeps the colour of its rank.
  const line=ui.placing?'Chạm để đặt '+furniture[ui.placing.type][0]:
   ui.feeding?'Đã cho '+ui.caught+' cá ăn'+(hungry?' · Còn '+hungry+' cá đói':''):Date.now()<ui.until?ui.notice:hint;
  if(line!==shown){shown=line;$('output').innerHTML=withIcons(line)}
  if(step?.[0]==='feed'&&ui.watching)coach.show(watch,'Bấm Cho ăn để bắt đầu');
  else if(step)coach.show(step[0]==='wipe'?app.glass.first():step[0]==='feed'?spot:$('.bar [data-reef='+step[0]+']'),step[1]);
  else coach.clear();
 }
 let held='';
 function unlock(){
  const next=reefMilestones(tank,user.reefTools);
  if(ui.access===next&&held===levelLock(4))return;
  ui.access=user.reefTools=next;held=levelLock(4);
  for(const [op,mask] of Object.entries(reefNeeds)){
   lockTool($('[data-reef='+op+']'),op==='decor'&&held||(ui.access&mask?'':reefHints[mask]))
  }
  $('[data-reef=library]').hidden=!(ui.access&2);
  if(ui.access&2)view.classList.remove('resetOnly');
  view.hidden=!(ui.access&2)&&!view.classList.contains('resetOnly');
  display.classList.toggle('smallSchool',!(ui.access&4))
 }
 function collectIncome(){
  if(ui.placing||display.classList.contains('reefCinema'))return;
  if(!dividends(tank).amount){
   say(tank.pearls>=999999?'Ví ngọc đã đầy':!clearEnough(tank)?'Lau bể đến '+tankPlan.clear+'% để tích ngọc':'Cho cá ăn để tích ngọc');return
  }
  const before=tank.pearls;
  const helper=user.farm?.helper;
  if(fishAction(user,'income',0,helper?{helper}:{})){
   save();tone('reward');rewardTap();if(book.open)book.close();say('+'+money(tank.pearls-before)+' ngọc từ đàn cá')
  }else app.tickBook();
 }
 return {disarm,observing,say,hud,unlock,collectIncome};
}
