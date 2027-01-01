// What to do next: the way up the clouds, garden points and missions.
import {button,span} from './farm-controls.js?v=9c9bab9670b2';
import {holdNote} from './pet-care.js?v=9c9bab9670b2';
import {serverNow} from './clock.js?v=9c9bab9670b2';
import {amount as resource} from './resources.js?v=9c9bab9670b2';
import {
 crops,floors,gardenLevels,gardenRank,gates,habitats,helping,helpsLeft,homeFor,jobTarget,larder,needsBoth,pendingTasks,points,pointsLeft,pointsText,
 tasks,tiers
} from './farm.js?v=9c9bab9670b2';
import {places} from './places.js?v=9c9bab9670b2';
import {lockText,paced} from './journey.js?v=9c9bab9670b2';
import {art,farmIcon} from './farm-art.js?v=9c9bab9670b2';
import {progress,sortedSeeds} from './farm-shared.js?v=9c9bab9670b2';

export function farmGoals(app){
 const {ui,user,$,popup,openTank,open,hasTrip,unlocked,cargoLock,notice,dialog,persistGuide,library}=app;
 const taskLinks=[['Ấp một Pet','Vườn ấp',3],['Nấu một món','Xưởng',1],['Giao một chuyến tàu','Tàu mây',2],['Nhận quà Pet làm việc','Đảo Pet',3]];
 const taskText=n=>pendingTasks(ui.f,n).map(i=>taskLinks[i][0]).join(needsBoth(n)?' và ':' hoặc ');
 function floorHint(n){
  if(n>tiers(ui.f))return 'Mở tầng '+n+' trước';
  return ui.f.harvests<floors[n]?pointsText(ui.f,floors[n]):taskText(n)
 }
 function journey(){
  // The character level opens the stations of a new player, not the garden.
  const stations=paced(user)?[]:[[gates.mill,'Xay nông sản'],[gates.cook,'Công thức, nhiệm vụ và bản đồ Pet'],[gates.deliver,'Giao hàng'],[gates.press,'Máy ép dâu']];
  const marks=[...stations,[floors[1],'Đồi Hoa Đào'],...(paced(user)?[]:[[gates.crate,'Tàu mây']]),[floors[2],'Rừng Lá Thu'],[floors[3],'Suối Băng'],[floors[4],'Vườn Trăng'],
   ...gardenLevels.slice(1).map((n,i)=>[n,'Hạng vườn '+(i+2)+' · Mở thêm hàng chậu']),[gates.widen[4],'Mở rộng Vườn Trăng'],
   ...crops.filter(c=>c.need>floors[1]).map(c=>[c.need,c.name])];
  // Everything that opens at the same score is one goal.
  const goals=[...new Set(marks.map(([n])=>n))].sort((a,b)=>a-b).map(n=>[n,marks.filter(([m])=>m===n).map(([,label])=>label).join(' · ')]);
  const done=[],later=[],count=tiers(ui.f);
  let next='';
  for(const [goal,label] of goals){
   const floor=floors.indexOf(goal);
   const met=ui.f.harvests>=goal&&floor<count&&(goal!==gates.widen[4]||count===floors.length);
   if(met||next){
    const task=taskText(floor),extra=task?' · '+task:'';
    (met?done:later).push('<li><b>'+(met?'✓':points(goal))+'</b><span>'+label+
     (met?'':'<small>'+points(goal)+' điểm vườn'+extra+'</small>')+'</span></li>');
    continue
   }
   const need=Math.max(0,goal-ui.f.harvests),ways=[];
   const route=(i,action,name,icon)=>ways.push(button('journeyLink',farmIcon(icon)+'<span>'+name+
    '<small>'+action+'</small></span><b aria-hidden="true">›</b>',i));
   for(const i of pendingTasks(ui.f,floor))route(i,...taskLinks[i]);
   const artIndex=floor>=0?floor:Math.max(0,count-1);
   const caption=(ways.length===1?'Làm nốt 1 việc':needsBoth(floor)?'Làm cả 2 việc':'Chọn 1 việc')+' để lên tầng '+(floor+1);
   next='<div class="journeyNow"><section class="nextGoal" data-floor="'+artIndex+'">'+
    '<div class="goalHero"><div><small>'+(floor>0?'Tầng '+(floor+1):'Mốc '+points(goal)+' điểm vườn')+'</small><h3>'+label+'</h3></div><div class="terraceArt"></div></div>'+
    '<div class="goalCount"><b>'+(need?pointsText(ui.f,goal):'✓ Đủ điểm vườn')+'</b><span>'+points(Math.min(ui.f.harvests,goal))+' / '+points(goal)+'</span></div>'+
    '<progress aria-label="Điểm vườn" value="'+(goal-pointsLeft(ui.f,goal))+'" max="'+goal+'"></progress></section>'+
    (ways.length?'<div class="goalWays"><h3>'+caption+'</h3>'+ways.join('')+'</div>':'')+'</div>'
  }
  const list=(title,rows)=>rows.length?'<details><summary>'+title+'</summary><ul>'+rows.join('')+'</ul></details>':'';
  dialog('Hành trình lên mây','<div class="journeyBody">'+(next||'<div class="journeyNow"><h3>Đã mở tất cả các mốc!</h3></div>')+
   '<div class="journeyHistory"><div class="journeyStats"><b>Hạng vườn '+gardenRank(ui.f)+'</b><span>'+points(ui.f.harvests)+' điểm vườn</span></div>'+button('score','Cách kiếm điểm vườn ›',0,false,'scoreLink')+
   list('Mốc tiếp theo · '+later.length,later)+list('Đã mở '+done.length+'/'+goals.length,done)+'</div></div>','',
   button('dismiss','Quay lại')+(unlocked(4)?button('toQuests','Nhiệm vụ',0,false,'gold'):''))
 }
 // How garden points are earned. The numbers come from the same tables that
 // pay them, so this page cannot drift from the rule in farm.js.
 function scoreGuide(){
  const pay=i=>'<span'+(crops[i].need>ui.f.harvests?' class="far"':'')+'>'+art(i)+'<b>'+crops[i].name+'</b><strong>+'+points(crops[i].points)+'</strong><small>'+
   (crops[i].need>ui.f.harvests?'Mở ở '+points(crops[i].need):span(crops[i].seconds*1000))+'</small></span>';
  dialog('Cách kiếm điểm vườn','<div class="scoreGuide">'+
   '<div class="scoreNow"><b>'+points(ui.f.harvests)+' điểm vườn</b></div>'+
   '<ol><li><b>Hái cây chín.</b> Mỗi giống có số điểm riêng. Có bao nhiêu điểm thì một chậu vẫn cho từng đó điểm.</li>'+
   '<li><b>Giúp bạn bè.</b> Tưới giúp hoặc tặng thức ăn khi ghé thăm: +'+points(helping.points)+' điểm mỗi bạn, tối đa '+helping.friends+' bạn mỗi ngày. Hôm nay còn '+helpsLeft(ui.f,serverNow())+'.</li></ol>'+
   '<h3>Điểm cho mỗi chậu</h3><div class="scoreCrops">'+sortedSeeds.map(pay).join('')+'</div>'+
   '<p>Tưới nước và nâng chậu giúp cây chín sớm hơn, điểm giữ nguyên. Điểm mở tầng mây, giống cây, công thức, đơn tàu và trứng Pet, không bị trừ khi dùng.</p></div>','',
   button('journey','Mốc mở khóa')+button('dismiss','Đóng',0,false,'gold'))
 }
 function quests(){
  // A trip that the character cannot take yet is no task for today.
  const noTrips=!open('trips')&&!ui.f.trip;
  const list=tasks(ui.f,serverNow(),user.aquarium);
  const priority=m=>m.claimed?2:m.value===m.goal?0:1;
  const counts=[0,0];
  for(const m of list)if(!priority(m))counts[+m.today]++;
  const label=(today,text)=>button('questTab',text+(counts[+today]?' · '+counts[+today]:''),Number(today),false,ui.daily===today?'gold':'');
  const targets={harvests:0,opened:0,cooked:1,delivered:2,jobs:3,best:3,reef:5,varieties:6,trips:7,pets:8,
   welcome:!ui.f.harvests?0:!ui.f.hatched.length?8:5,keeper:ui.f.harvests<gates.crate?0:ui.f.hatched.length<2?8:5,
   voyager:!ui.f.cargoCount?9:!ui.f.jobs?3:5};
  const routes=['Vườn','Xưởng','Giao hàng',places.pets,'',places.fish,'Giống cây','Thám hiểm','Ấp trứng','Tàu mây'];
  const cards=[],paid=[],total=counts[0]+counts[1];
  const ordered=list.map((m,i)=>({m,i})).filter(({m})=>m.today===ui.daily&&!(noTrips&&m.today&&m.key==='trips'&&priority(m)))
   .sort((a,b)=>priority(a.m)-priority(b.m)||b.m.value/b.m.goal-a.m.value/a.m.goal);
  for(const {m,i} of ordered){
   if(m.claimed){paid.push('<div class="unlockLine"><b>✓</b><div>'+m.name+'</div></div>');continue}
   const ready=!priority(m),dest=targets[m.key];
   const action=ready?button('claim','Nhận',i,false,total>1?'':'gold'):
    dest===undefined?button('tab','Xưởng',1):dest===7&&noTrips?button('taskGo',lockText('trips'),7,true):dest===9&&cargoLock()?button('taskGo',cargoLock(),9,true):button('taskGo',routes[dest],dest);
   cards.push('<article class="taskCard'+(ready?' payable':'')+'"><div><b>'+m.name+'</b>'+
    progress(m.value,m.goal)+'<small><strong>'+m.value+'/'+m.goal+'</strong> '+resource('star',m.stars)+' '+resource('food',m.food)+'</small></div>'+action+'</article>')
  }
  return '<div class="farmTools questTabs segments">'+label(true,'Hôm nay')+label(false,'Thành tựu')+'</div>'+
   (list.some(m=>!priority(m)&&holdNote(ui.f,m.food))?'<p class="holdNote">Kho phần ăn '+ui.f.food+'/'+larder(ui.f)+'. Phần dư được giữ lại, có chỗ là tự vào kho.</p>':'')+
   (total>1?button('claimAll','Nhận tất cả · '+total+' quà',0,false,'gold claimAll'):'')+
   (cards.length?'<div class="orderList">'+cards.join('')+'</div>':'<h3>Đã nhận hết quà!</h3>')+
   (paid.length?'<details class="pastGoals"><summary>Đã nhận '+paid.length+'/'+ordered.length+'</summary>'+paid.join('')+'</details>':'')+
   (ui.daily?'<p class="rollover">Làm mới lúc 0 giờ Việt Nam</p>':'')+button('journey','Mốc mở khóa ›')
 }
 // Buttons of this part. Returns true once a tap is dealt with.
 function goalTaps(op,n,b,e){
  if(op==='taskGo'){
   if(n===5){openTank({view:app.snapshot()});return true}
   if(n===6){library();return true}
   if(n===7){ui.zone=-1;ui.section=hasTrip()?2:1;app.go(3);if(!hasTrip())notice(ui.f.hatched.length?'Cho một bé ăn tới cấp 2 để đi thám hiểm':'Đón Pet đầu tiên rồi nuôi lên cấp 2 để đi thám hiểm');return true}
   if(n===8){ui.zone=-1;ui.section=0;app.go(3);return true}
   if(n===9){ui.shipping=true;app.go(2);return true}
   if(n===1)ui.bench=1;
   if(n===2)ui.shipping=false;
   if(n===3){ui.zone=-1;ui.section=3}
   app.go(n);return true
  }
  if(op==='questTab'){ui.daily=!!n;app.render(true);return true}
  if(op==='station'){
   popup.close();ui.bench=n===2&&!ui.f.pressBuilt&&(ui.f.harvests<gates.press||!open('press'))||n===1&&ui.f.harvests<gates.cook?0:n;
   if(ui.f.harvests)app.go(1);else app.go(0);return true
  }
  if(op==='score'){if(popup.open)persistGuide();scoreGuide();return true}
  if(op==='journey'){if(popup.open)persistGuide();journey();return true}
  if(op==='journeyLink'){
   popup.close();
   if(n===2){if(cargoLock())notice(cargoLock());else{ui.shipping=true;app.go(2)}}
   else if(n===1){ui.bench=1;app.go(1)}
   else if(n===3){
    ui.selected=jobTarget(ui.f,serverNow());ui.activityPet=ui.selected;ui.caring=!!ui.selected;
    if(ui.selected&&ui.selected===ui.f.trip?.id){ui.caring=false;ui.section=2;ui.zone=-1;app.go(3);return true}
    ui.section=ui.selected?3:0;ui.zone=ui.selected?homeFor(ui.selected):-1;app.go(3);
    const job=$('.carePanel [data-farm=gather],.carePanel [data-farm=work]');
    if(job)job.scrollIntoView({block:'nearest'});
    if(job?.disabled&&job.dataset.farm==='work')notice('Cần '+crops[habitats[ui.zone].crop].name+' để giao việc')
   }else{ui.section=n;ui.zone=-1;app.go(3)}
   return true
  }
  if(op==='toQuests'){popup.close();app.go(unlocked(4)?4:0);return true}
  if(op==='trialOrders'){popup.close();ui.shipping=false;app.go(2);return true}
 }
 return {floorHint,journey,quests,goalTaps};
}
