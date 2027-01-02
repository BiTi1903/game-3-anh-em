// Đảo Pet: the map of the islands, one island with its residents, and building on it.
import {money} from './format.js?v=8775b02ae7a1';
import {brief,button,timer} from './farm-controls.js?v=8775b02ae7a1';
import {bondGoal,careCard,hungerTag,mealSheet} from './pet-care.js?v=8775b02ae7a1';
import {homeGoal} from './home-goal.js?v=8775b02ae7a1';
import {serverNow} from './clock.js?v=8775b02ae7a1';
import {amount as resource,withIcons} from './resources.js?v=8775b02ae7a1';
import {hatchEgg} from './hatch-egg.js?v=8775b02ae7a1';
import {eggName} from './discoveries.js?v=8775b02ae7a1';
import {
 away,canBreed,eggs,farmDay,friendship,gates,habitats,heldFood,homeFor,islandPerk,islandStatus,islandTiers,larder,larderRoom,mealPlan,petStage,petWork,
 routes,shiftFor,shiftPlan,tend,unlockedIsland
} from './farm.js?v=8775b02ae7a1';
import {flagResident,revealResident} from './resident-rail.js?v=8775b02ae7a1';
import {islandSheet} from './pet-glossary.js?v=8775b02ae7a1';
import {photoLink} from './photo-export.js?v=8775b02ae7a1';
import {afterPaint} from './after-paint.js?v=8775b02ae7a1';
import {characters,outings,personality} from './island-games.js?v=8775b02ae7a1';
import {glyph,rewardTap} from './scene-ui.js?v=8775b02ae7a1';
import {art,emblem,outingMark} from './farm-art.js?v=8775b02ae7a1';
import {evolution} from './player.js?v=8775b02ae7a1';
import {petGrade} from './pet-traits.js?v=8775b02ae7a1';
import {fetchIsland,previewIsland} from './island-picture.js?v=8775b02ae7a1';
import {habitatScene} from './pet-habitat.js?v=8775b02ae7a1';
import {skyRoute} from './cloud-map.js?v=8775b02ae7a1';
import {warmPreviews} from './preview-queue.js?v=8775b02ae7a1';
import {cloudEgg,icon,placeStyle} from './farm-shared.js?v=8775b02ae7a1';

export function farmIsles(app){
 const {ui,user,root,$,page,popup,refresh,tone,names,idle,simple,owned,levelOf,byGrade,open,newKeeper,notice,dialog,showRewardPet,reserved}=app;
 function upgradeIsland(){
  const status=islandStatus(ui.f,ui.zone),{rank,top,cost,canUpgrade,stars}=status;
  // The next look is ready by the time the button is pressed.
  if(canUpgrade)fetchIsland(ui.zone,rank+1,[],user.graphics);
  dialog(habitats[ui.zone].name+' · Cấp '+rank,islandSheet(ui.f,ui.zone,status,islandPerk(ui.zone)),'',
   button('dismiss','Đóng')+(stars?button('pickup','Thu '+resource('star',stars),ui.zone,false,'gold'):'')+
   (top?'':button('buildIsland','Nâng · '+resource('star',cost),ui.zone,!canUpgrade,'gold')))
 }
 const mountJob=afterPaint(),selectionJob=afterPaint();
 // Fetch the prepared ground and residents ahead of the tap that opens them.
 function fetchZone(area){
  if(!(area>=0)||!ui.f.layout[area])return;
  fetchIsland(area,islandStatus(ui.f,area).rank,ui.f.layout[area].filter(p=>p!==ui.f.trip?.id).map(p=>[p,evolution(user,p),ui.f.mastery[p]||0,ui.f.kin[p]||0]),user.graphics)
 }
 function mountIsland(el){
  selectionJob.cancel();mountJob.cancel();
  const show=()=>{
   if(ui.closed||!el?.isConnected)return;
   ui.mounted=el;
   ui.pasture.show(el,ui.selected,false,ui.f.builds[ui.zone],ui.caring);
   if(ui.cameraRestore){ui.pasture.restoreCamera(ui.cameraRestore);ui.cameraRestore=null}
   const plan=popup.querySelector('.siteMap canvas');
   if(plan)ui.pasture.blueprint(plan);
   if(ui.pendingOuting?.isConnected&&ui.caring&&ui.selected===+ui.pendingOuting.dataset.index)ui.pendingOuting.click();
   ui.pendingOuting=null
  };
  if(el&&ui.mounted===el){show();return}
  if(ui.mounted)ui.pasture.show(null);
  ui.mounted=null;
  if(!el)return;
  fetchZone(ui.zone);
  el.setAttribute('aria-busy','true');
  el.setAttribute('data-arriving','');
  previewIsland(el,!!ui.cameraRestore);
  if(!el.querySelector('.petWorld')){
   const stage=document.createElement('div');stage.className='petWorld';
   stage.append(...el.querySelectorAll('.wanderer'));el.prepend(stage)
  }
  mountJob.run(()=>{
   if(ui.closed||!el.isConnected)return;
   if(ui.pasture)show();
   else{ui.pasture=habitatScene(user);mountJob.run(show)}
  })
 }
 // A quick tap should never queue behind a speculative WebGL context.
 // Only warm a map the player has paused on. Keep shader compilation and
 // the first pet rig in separate idle callbacks.
 function cancelWarmup(){
  if(!ui.warmup)return;
  clearTimeout(ui.warmup.timer);
  if(ui.warmup.idle!=null)window.cancelIdleCallback?.(ui.warmup.idle);
  ui.warmup=null
 }
 function warmMap(){
  if(ui.warmup||document.hidden)return;
  const area=Math.max(0,ui.lastIsland),ids=ui.f.layout[area]||[],first=ui.f.homes[area]?.[0]?.id||(ids.includes(ui.id)?ui.id:ids[0]);
  const residents=[first,...ids.filter(id=>id!==first)].filter(id=>id&&id!==ui.f.trip?.id);
  const prime=id=>ui.pasture.prime(id,evolution(user,id),ui.f.mastery[id]||0,ui.f.kin[id]||0,id===first);
  const steps=[
   ...ui.pasture?[]:[()=>{warmPreviews();ui.pasture=habitatScene(user)},()=>ui.pasture.warm()],
   ...residents.slice(0,simple?3:6).map(id=>()=>prime(id))
  ];
  if(!steps.length)return;
  function schedule(){
   if(window.requestIdleCallback)ui.warmup.idle=requestIdleCallback(next);
   else ui.warmup.timer=setTimeout(next,80)
  }
  function next(deadline){
   if(!ui.warmup||ui.closed||document.hidden||!$('.mapWindow')){cancelWarmup();return}
   if(deadline&&deadline.timeRemaining()<3||popup.open||root.matches(':active')||navigator.scheduling?.isInputPending?.()){ui.warmup.timer=setTimeout(schedule,180);return}
   steps.shift()();
   if(steps.length)schedule();else ui.warmup=null
  }
  // Shaders link inside the driver, so phones also start them here in idle
  // time instead of on the tap. Without idle callbacks prepare the surface only.
  if(simple&&!window.requestIdleCallback)steps.length=1;
  ui.warmup={timer:setTimeout(schedule,simple?420:280)}
 }
 const position={x:.5,y:.5};
 // One label for each island of the map: prizes, then the stars that wait.
 function isleLabel(i,now=serverNow()){
  const jobs=ui.f.homes[i],{stars,most}=islandStatus(ui.f,i,now),ready=jobs.filter(j=>j.ready<=now).length;
  const income=!stars?'':resource('star',stars>=most?'đầy':stars);
  if(ready)return income?ready+' quà · '+income:'Nhận '+ready+' quà';
  if(!jobs.length)return income&&(stars>=most?'':'+')+income;
  const wait=brief(jobs[0].ready-now);
  return income?income+(stars>=most?'':' · '+wait):(jobs.length>1?jobs.length+' Pet · ':'')+wait
 }
 // The day's outing of an island is still open and a resident can go.
 const outingOpen=i=>ui.f.harvests>=gates.cook&&ui.f.discoveries[i]!==farmDay(serverNow())&&ui.f.layout[i].some(k=>owned(k)&&idle(k));
 // Which pets or stores ask for attention. Each one opens the place to act.
 function alerts(now=serverNow()){
  const hungry=app.petFilters[1][1],prizes=ui.f.homes.flat().filter(j=>j.ready<=now).length+Number(ui.f.trip?.ready<=now);
  const count=ui.f.hatched.filter(hungry).length,room=larderRoom(ui.f);
  return [count?button('petBook',count+' bé đói',1,false,'alert'):'',prizes?button('petBook',prizes+' quà',3,false,'alert gift'):'',
   heldFood(ui.f)||room<=larder(ui.f)*.1?button('larder',room?'Kho gần đầy':'Kho đầy',0,false,'alert store'):''].join('')
 }
 function habitatList(){
  const chart=habitats.map(({name,pets},i)=>{
   const seen=ui.f.layout[i],label=isleLabel(i);
   const income=islandStatus(ui.f,i),locked=!unlockedIsland(ui.f,i);
   return '<button class="isle'+(locked?' unopened':'')+'" data-farm="homes" data-index="'+i+'" data-rank="'+income.rank+'"'+(ui.lastIsland===i?' aria-current="location"':'')+placeStyle(i)+'>'+
    '<img class="islePreview" draggable="false" alt="" src="art/haven-'+i+'-'+income.rank+'.webp">'+
    (outingOpen(i)?'<i class="outingMark" role="img" aria-label="Còn lượt '+outings[i]+' hôm nay">'+outingMark(i)+'</i>':'')+
    '<span class="isleName">'+name+' <b>'+(locked?'Khóa':seen.length+'/'+pets.length)+'</b></span>'+
    (label?'<span class="postStatus" data-shifts="'+i+'">'+label+'</span>':'')+'</button>'
  }).join('');
  return '<div class="mapWindow" tabindex="0" aria-label="Bản đồ Đảo Pet"><div class="skyChart'+(ui.zoomed?' zoomed':'')+'">'+skyRoute()+chart+
   button('nursery',cloudEgg(ui.f.nest?.index)+'<b>'+(ui.f.nest?timer(ui.f.nest.ready,'Đón Pet',true):'Ấp trứng')+'</b>',0,false,'skyNest')+'</div></div>'+
   '<div class="mapHud"><b>'+ui.f.hatched.length+' / '+eggs.length+' loài</b><div class="alerts" role="group" aria-label="Việc cần làm">'+alerts()+'</div>'+button('zoom',ui.zoomed?'− <span>Thu nhỏ</span>':'＋ <span>Phóng to</span>')+'</div>'
 }
 function careContent(k){
  return careCard(ui.f,k,{name:names[k],level:levelOf(k),zone:ui.zone,helper:ui.id,activityPet:ui.activityPet,watching:ui.pasture?.watchingPet(),face:icon(k)})
 }
 function zonePage(){
  const {name}=habitats[ui.zone];
  const residents=ui.f.layout[ui.zone],k=ui.selected,l=levelOf(k);
  const rank=islandStatus(ui.f,ui.zone).rank,title='<strong>'+name+'<small>Cấp '+rank+'</small></strong><button class="careGuide" data-farm="careGuide" aria-label="Cách chăm Pet">'+glyph('help')+'</button>';
  const header='<div class="zoneHeading" data-zone="'+ui.zone+'">'+button('back',glyph('back')+'Về')+title+'</div>';
  const slots=residents.filter(p=>p!==ui.f.trip?.id),highlight=ui.caring;
  const resident=p=>'<button aria-pressed="'+(highlight&&p===k)+'" data-farm="resident"';
  const roaming=slots.map(p=>resident(p)+' type="button" aria-label="'+names[p]+'" data-index="'+p+'" data-grade="'+evolution(user,p)+'" data-mastery="'+(ui.f.mastery[p]||0)+'" data-kin="'+(ui.f.kin[p]||0)+'" '+(away(ui.f,p)?'data-busy ':petStage(ui.f,p)?'data-hunger="'+petStage(ui.f,p)+'" ':'')+'class="wanderer'+(highlight&&k===p?' chosen':'')+'"></button>').join('');
  const income=islandStatus(ui.f,ui.zone);
  // Short words for the eye, the whole sentence for a screen reader.
  const islandIcon=({stars,cost})=>stars?'collect':cost?'raise':'isle';
  const act=(op,picture,label,cls='',count=0,spoken='')=>'<button class="'+cls+'" data-farm="'+op+'" data-index="'+ui.zone+'"'+(spoken?' aria-label="'+spoken+'"':'')+'>'+glyph(picture)+'<span>'+label+'</span>'+(count?'<b>'+count+'</b>':'')+'</button>';
  const keep=reserved(),meals=mealPlan(ui.f,ui.zone,keep).length,hungry=mealPlan(ui.f,ui.zone,keep,serverNow(),true).length,shifts=shiftPlan(ui.f,ui.zone,keep).length;
  const goal=homeGoal(user);
  // Batch care starts at two pets. One pet is quicker from its own card.
  const actions='<div class="isleActions">'+(residents.length?act('island',islandIcon(income),income.stars?'Thu '+income.stars+' sao':income.cost?'Nâng đảo':'Xem đảo','income'+(income.stars?' gold':'')+(income.stars&&income.stars>=income.most?' full':'')):'')+
   (l&&(open('build')&&ui.f.harvests>=gates.deliver||ui.f.builds[ui.zone].length)?act('construct','build','Xây đảo','construct'):'')+
   (meals<2?'':hungry?act('feedAll','feed','Cho ăn',income.stars?'':'gold',hungry,'Cho '+hungry+' bé đang đói ăn'):act('feedAll','feed','Ăn thêm','',meals,'Cho '+meals+' bé ăn thêm để lên cấp, xem trước món sẽ dùng'))+
   (shifts>1?act('workAll','work','Giao việc','',shifts,'Giao việc cho '+shifts+' bé đang rảnh'):'')+'</div>'+
   (goal?.area===ui.zone?button('openHome',icon(goal.pet)+'<span>'+(goal.ready?'Đủ ngọc · Xây nhà cho '+names[goal.pet]:'Nhà của '+names[goal.pet])+'</span><b>'+money(goal.pearls)+'/'+money(goal.price)+' ngọc</b>',goal.pet,false,'goalChip'+(goal.ready?' ready':'')):'');
  const view='<div class="clearing" data-rank="'+income.rank+'"'+placeStyle(ui.zone)+'>'+'<div class="islandSky" aria-hidden="true"></div>'+roaming+actions+
    '<div class="orbit cameraTools"><button data-view="tools" aria-label="Góc nhìn 3D" aria-expanded="false">3D</button><button data-view="-.16" aria-label="Thu nhỏ">−</button><button data-view="front" aria-label="Đặt lại góc nhìn">1×</button><button data-view=".16" aria-label="Phóng to">＋</button><button data-view="tiltUp" aria-label="Nhìn cao hơn">▲</button><button data-view="tiltDown" aria-label="Nhìn thấp hơn">▼</button><button data-farm="islandPhoto" aria-label="Chụp ảnh đảo">'+emblem(6)+'</button></div></div>';
  const strip=residents.filter(owned).sort(byGrade).map(p=>{
   const abroad=ui.f.trip?.id===p,job=abroad?ui.f.trip:shiftFor(ui.f,p);
   const name=names[p]+(abroad?' · Thám hiểm tại '+routes[ui.f.trip.index].name:job?' · '+petWork[p]:'');
   const badge=job?'<strong class="tripClock">'+timer(job.ready,'Nhận',true)+'</strong>':hungerTag(ui.f,p);
   const cls=(abroad?'traveling ':job?'working ':'')+(highlight&&k===p?'chosen':'');
   return resident(p)+' aria-label="'+name+'" title="'+name+'" data-grade="'+petGrade(p)+'" data-index="'+p+'" class="'+cls+'">'+
    icon(p)+badge+'</button>'
  }).join('');
  return header+'<div class="zoneLayout">'+view+
   '<div class="zoneWork"><div class="carePanel">'+careContent(k)+'</div><div class="petDock"><div class="residentRail"><div class="residents" aria-label="Chọn Pet">'+strip+'</div></div></div>'+
   // Only a five-colour resident shows it, see .danceCall.
   '<button class="danceCall fiveHue" data-farm="dance">✦ Múa ngũ sắc</button></div></div>'
 }
 function focusResident(next,open){
  const changed=next!==ui.selected;
  if(changed||ui.activityPet){
   ui.activityPet=0;
   flagResident(page,ui.selected,false);ui.selected=next;
   $('.carePanel').innerHTML=withIcons(careContent(next))
  }
  if(open)$('.cameraTools.expanded [data-view=tools]')?.click();
  ui.caring=open;root.classList.toggle('caring',open);
  flagResident(page,next,open);
  // A new selection only needs the island controls, not every garden timer.
  if(!open||newKeeper()||levelOf(next)===10||ui.f.homes[ui.zone]?.length||!owned(ui.selected))app.tick();
  if(!ui.closed&&ui.mounted?.isConnected)ui.pasture?.select(ui.selected,ui.caring);
  selectionJob.run(()=>{
   if(ui.closed||!ui.mounted?.isConnected||ui.selected!==next)return;
   if(changed&&ui.caring){
    $('.carePanel').scrollTop=0;
    revealResident($('.residents .chosen'))
   }
  })
 }
 function toggleCare(){focusResident(ui.selected,!ui.caring)}
 // Buttons of this part. Returns true once a tap is dealt with.
 function isleTaps(op,n,b,e){
  if(op==='islandPhoto'){
   selectionJob.flush();
   const shot=ui.pasture?.photo();
   if(!shot){notice('Đợi đảo hiện đầy đủ rồi chụp nhé.');return true}
   tone('shutter');
   dialog(habitats[ui.zone].name,'<div class="islandPrint"></div>','',
    '<a class="gold" download="Dao-Bi-An-Dao-Pet.png">Lưu ảnh PNG</a>'+button('dismiss','Đóng'));
   popup.querySelector('.islandPrint').append(shot);
   photoLink(popup,shot,popup.querySelector('a[download]'));
   return true
  }
  if(op==='explore'&&owned(n)&&idle(n)&&ui.zone===homeFor(n)){
   const area=ui.zone,today=farmDay(serverNow()),won=ui.f.discoveries[area]===today;
   if(!ui.mounted||!ui.pasture){ui.pendingOuting=b;return true}
   focusResident(n,false);
   root.classList.add('exploring');
   function cancel(){
    ui.cancelOuting=null;root.classList.remove('exploring');
    ui.pasture.outing(null)
   }
   ui.cancelOuting=cancel;ui.pasture.outing({area,day:today,cancel,finished(_,answer){
    cancel();
    const rewardCanvas='<canvas class="petReward3d" width="320" height="320" aria-hidden="true"></canvas>';
    if(!won&&tend(user,n,'explore',area,answer)){
     ui.f=user.farm;refresh('farm');app.updateMoney();rewardTap();
     if($('.carePanel'))$('.carePanel').innerHTML=withIcons(careContent(n));
     app.voice('play',n);
     dialog(eggName(n,names[n])+' tìm được quà!','<p>+'+friendship.exploreStars+' sao · +'+friendship.explore+' thân thiết</p><p>'+(bondGoal(ui.f,n,friendship.explore)||characters[personality(n)][1])+'</p>',rewardCanvas);
     showRewardPet(n)
    }else{
     dialog('Hoàn thành!','<p>'+names[n]+' rất vui khi chơi cùng bạn. Quà mỗi đảo nhận một lần mỗi ngày.</p>',rewardCanvas);
     showRewardPet(n)
    }
   }});
   return true
  }
  if(op==='feedAll'){
   // Hungry pets eat at once. A meal that only feeds growth, or that takes the
   // last of a crop, shows what it uses first.
   const keep=reserved(),hungry=mealPlan(ui.f,n,keep,serverNow(),true);
   ui.feast=[hungry,mealPlan(ui.f,n,keep)];
   const spent=new Map();
   for(const [,crop] of hungry)spent.set(crop,(spent.get(crop)||0)+1);
   if(hungry.length&&![...spent].some(([crop,used])=>ui.f.stock[crop]-(keep.get(crop)||0)<=used)){app.runBatch('feedPlan',0);return true}
   const all=ui.feast[1],some=hungry.length&&hungry.length<all.length;
   tone('guide');
   dialog((hungry.length?'Bữa ăn cho ':'Bữa phụ cho ')+all.length+' bé',mealSheet(ui.f,n,{plan:all,keep,names,icon}),'<span class="mealSeal">'+art('food')+'</span><p class="eyebrow">'+habitats[n].name+'</p>',button('dismiss','Để sau')+
    (some?button('feedPlan','Chỉ '+hungry.length+' bé đói',0):'')+button('feedPlan','Cho '+all.length+' bé ăn'+(hungry.length?'':' thêm'),1,!all.length,'gold'));
   return true
  }
  if(op==='island'){upgradeIsland();return true}
  if(op==='zoom'){
   ui.zoomed=!ui.zoomed;
   $('.skyChart').classList.toggle('zoomed',ui.zoomed);
   b.textContent=ui.zoomed?'− Thu nhỏ':'＋ Phóng to';
   b.setAttribute('aria-pressed',String(ui.zoomed));
   ui.restoreMap?.();return true
  }
  if(op==='watchPet'){
   const watching=ui.pasture?.watchPet();
   if(watching!==undefined)b.textContent=watching?'1×':'Ngắm';
   return true
  }
  if(op==='hideCare'){focusResident(ui.selected,false);return true}
  if(op==='activities'&&n===ui.selected&&ui.caring){
   ui.activityPet=ui.activityPet===n?0:n;
   $('.carePanel').innerHTML=withIcons(careContent(n));
   return true
  }
  if(op==='resident'){
   if(ui.selected===n)toggleCare();
   else if(ui.f.layout[ui.zone].includes(n))focusResident(n,true);
   if(ui.caring&&owned(n))app.voice('greet',n)
   return true
  }
  if(op==='homes'){
   if(n>=0&&!unlockedIsland(ui.f,n)){
    const home=habitats[n],k=home.pets.find(k=>canBreed(ui.f,eggs[k-1]))||home.pets[0];
    dialog(home.name+' · '+islandTiers[n],'<div class="islandKey"><div><p>Ấp 1 bé trứng để mở đảo</p>'+eggName(k,'Bí ẩn')+'<p>'+petWork[k]+' · Từ '+home.stars+' sao mỗi ca</p></div></div>','<span class="mysteryEgg">'+hatchEgg(k)+'</span>',
     button('dismiss','Để sau')+button('islandEgg','Xem trứng',k,false,'gold'));
    return true
   }
   popup.close();
   if(n>=0)ui.lastIsland=n;else if(ui.zone>=0)ui.lastIsland=ui.zone;
   ui.caring=false;ui.activityPet=0;ui.section=3;ui.zone=n;
   if(ui.zone>=0){
    const pets=habitats[ui.zone].pets;
    const first=ui.f.homes[n][0];
    ui.selected=pets.includes(ui.detail)?ui.detail:first?.id||(pets.includes(ui.id)?ui.id:ui.f.layout[n][0]||pets[0]);
    if(first?.id===ui.selected&&first.ready<=serverNow())ui.caring=true
   }
   app.go(3);return true
  }
 }
 return {mountJob,selectionJob,fetchZone,mountIsland,cancelWarmup,warmMap,position,isleLabel,alerts,habitatList,careContent,zonePage,focusResident,isleTaps};
}
