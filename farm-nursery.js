// Eggs, the pet book and expeditions.
import {button,span,timer} from './farm-controls.js?v=210f3a7f1ae0';
import {holdNote,hungerTag} from './pet-care.js?v=210f3a7f1ae0';
import {serverNow} from './clock.js?v=210f3a7f1ae0';
import {amount as resource} from './resources.js?v=210f3a7f1ae0';
import {hatchEgg} from './hatch-egg.js?v=210f3a7f1ae0';
import {eggName} from './discoveries.js?v=210f3a7f1ae0';
import {
 away,canBreed,crops,eggs,habitats,homeFor,levels,mastery,mealGain,parentsNeeded,petHunger,petPace,petStage,points,pointsText,routes,routeSeconds,
 routeStars,shiftFor,tend
} from './farm.js?v=210f3a7f1ae0';
import {trialProgress} from './pet-trials.js?v=210f3a7f1ae0';
import {glyph,rewardTap} from './scene-ui.js?v=210f3a7f1ae0';
import {landmark} from './orchard.js?v=210f3a7f1ae0';
import {petGrade,petGrades,petSkill,skillRoles,traits} from './pet-traits.js?v=210f3a7f1ae0';
import {mystery,reachesEggs} from './mystery-egg.js?v=210f3a7f1ae0';
import {eggStage,mysteryCard,mysteryGuide} from './mystery-panel.js?v=210f3a7f1ae0';
import {confirmPurchase} from './purchase.js?v=210f3a7f1ae0';
import {cloudEgg,icon} from './farm-shared.js?v=210f3a7f1ae0';

export function farmNursery(app){
 const {
  ui,user,root,$,popup,refresh,tone,names,idle,owned,levelOf,byGrade,hasTrip,beginner,notice,dialog,showRewardPet,portrait,habitatList,zonePage,
  visibleSpecies,jobOf
 }=app;
 function openMystery(){
  const before=ui.f;
  if(!tend(user,0,'openEgg')){tone('error');notice('Chưa có quả nào để mở.');return}
  ui.f=user.farm;ui.id=ui.f.helper;refresh('farm');
  dialog('Trứng bí ẩn','<p>Bé nào sẽ ra đây?</p>',eggStage('shaking'),button('revealEgg','Mở nhanh'));
  tone('inspect');
  ui.unboxing={pet:ui.f.hatched.find(k=>!before.hatched.includes(k))||0,stars:ui.f.stars-before.stars,
   timer:setTimeout(()=>revealEgg(),matchMedia('(prefers-reduced-motion: reduce)').matches?250:1900)}
 }
 function revealEgg(shown=true){
  const {pet,stars,timer:wait}=ui.unboxing,{grade,eggs:left}=ui.f.mystery;
  clearTimeout(wait);ui.unboxing=null;app.render();
  if(pet)app.voice('hatch',pet);else tone('reward');
  if(!shown){notice(pet?'Đã đón '+eggName(pet,names[pet],true):'Đã nhận '+resource('star',stars));return}
  const again=left?button('openEgg','Mở tiếp '+resource('egg',left)):'',tag='<span class="petGradeTag" data-grade="'+grade+'">'+petGrades[grade]+'</span>';
  if(pet){
   dialog(eggName(pet,names[pet])+(ui.f.variants.includes(pet)?' · Ánh kim':''),'<p class="eggFacts">'+tag+habitats[homeFor(pet)].name+'</p><p>'+petSkill(pet,1).summary+'</p>',
    eggStage('opened',grade,'<canvas class="petReward3d" width="320" height="320" aria-hidden="true"></canvas>'),again+button('petBack','Thăm bé',pet,false,'gold'));
   showRewardPet(pet)
  }else dialog('Nhận '+resource('star',stars),'<p class="eggFacts">'+tag+'Bạn đã có đủ bé phẩm này.</p>',
   eggStage('opened',grade,'<span class="eggStars">'+resource('star','+'+stars)+'</span>'),again+button('dismiss','Nhận',0,false,'gold'))
 }
 async function buyMystery(){
  const {price}=mystery,short=price-(user.coins||0);
  if(short>0){tone('error');notice('Thiếu '+resource('coin',short)+' · Làm nhiệm vụ để kiếm thêm');return}
  if(!await confirmPurchase('Trứng bí ẩn',price)||ui.closed)return;
  if(!tend(user,0,'buyEgg')){tone('error');notice('Chưa mua được. Thử lại nhé.');return}
  ui.f=user.farm;refresh('farm');app.render();tone('buy');notice('Đã mua '+resource('egg',1)+' · Bấm Mở trứng để đón bé')
 }
 function eggInfo(e){
  if(ui.f.nest?.index===e.pet-1)return 'Đã ấp · Chờ đón Pet';
  const goals=trialProgress(ui.f,e.pet);
  const check=(name,n,goal)=>name+' '+points(Math.min(n,goal))+'/'+points(goal)+(n>=goal?' ✓':'');
  const parts=[e.need?check('Điểm vườn',ui.f.harvests,e.need):'Trứng đầu tiên'];
  if(parentsNeeded(e).length)parts.push(e.parents.map(k=>check(names[k]+' cấp',levelOf(k),e.level)).join(' + '));
  for(const m of goals)parts.push(check(m.label,m.value,m.goal));
  if(e.stars)parts.push(check('Sao',ui.f.stars,e.stars));
  parts.push(span(e.seconds*1000));
  return parts.join(' · ')
 }
 const petState=k=>owned(k)?(ui.f.awakened.includes(k)?'✦ Thức tỉnh':'Cấp '+levelOf(k)):
  ui.f.nest?.index===k-1?timer(ui.f.nest.ready,'Đón Pet'):canBreed(ui.f,eggs[k-1])?'Có thể ấp':'Chưa nở';
 const incubate=(e,i,main=true)=>button('breed',ui.f.nest?'Đang ấp':e.stars?'Ấp · '+resource('star',e.stars):'Ấp miễn phí',i,!canBreed(ui.f,e),main?'gold':'');
 const petFilters=[['Tất cả',()=>true],['Đói',k=>!away(ui.f,k)&&petStage(ui.f,k)>0],['Rảnh',k=>idle(k)&&petStage(ui.f,k)<2],['Có quà',k=>jobOf(k)?.ready<=serverNow()],
  // One favourite dish is all that is missing.
  ['Sắp lên cấp',k=>levelOf(k)<levels.length&&mealGain(ui.f,k,traits[k].crop)>=levels[levelOf(k)]-ui.f.fed[k]]];
 function collection(){
  const card=k=>{
   const job=jobOf(k),stage=petStage(ui.f,k),state=job?timer(job.ready,'Có quà'):stage&&!away(ui.f,k)?hungerTag(ui.f,k):k===ui.id?'Trợ thủ':'';
   return '<button class="speciesCard" data-grade="'+petGrade(k)+'" data-farm="inspect" data-index="'+k+'">'+
    portrait(k)+eggName(k,names[k])+'<small>'+petState(k)+(state?' · '+state:'')+'</small></button>'
  };
  if(!ui.f.hatched.length)return '<div class="atlasHeading"><strong>Đã nuôi · 0 loài</strong></div><p>Ấp quả trứng đầu tiên để đón Pet.</p>';
  const list=visibleSpecies().filter(petFilters[ui.petFilter][1]);
  const bar='<div class="petFilters" role="group" aria-label="Lọc Pet">'+petFilters.map(([name,test],i)=>{
   const count=i?ui.f.hatched.filter(test).length:ui.f.hatched.length;
   return '<button data-farm="petFilter" data-index="'+i+'" aria-pressed="'+(ui.petFilter===i)+'"'+(count||ui.petFilter===i?'':' disabled')+'>'+name+' <b>'+count+'</b></button>'
  }).join('')+'</div>';
  // A filter names itself and its result under the bar, with the way out of it.
  const found=ui.petFilter?'<p class="filterNote" role="status"><b>'+petFilters[ui.petFilter][0]+' · '+list.length+' bé</b>'+button('petFilter','Bỏ lọc '+glyph('close'))+'</p>':'';
  const groups=habitats.map(({name,pets},i)=>[name,list.filter(k=>homeFor(k)===i),pets.filter(owned).length,pets.length])
   .filter(([,here])=>here.length).map(([name,here,got,all])=>'<h3 class="petLand">'+name+'<small>'+(ui.petFilter?here.length+' kết quả':got+'/'+all+' bé')+'</small></h3><div class="speciesGrid">'+here.map(card).join('')+'</div>').join('');
  return '<div class="petBook"><div class="filterHead">'+bar+found+'</div><div class="petLands">'+(groups||'<p>'+['','Không có bé nào đang đói.','Các bé đều đang bận.','Chưa có quà nào chờ nhận.','Chưa có bé nào sắp lên cấp.'][ui.petFilter]+'</p>')+'</div></div>'
 }
 function expedition(){
  const trip=ui.f.trip,list=trip?[trip.id]:visibleSpecies();
  const k=trip?.id||(list.includes(ui.explorer)&&idle(ui.explorer)?ui.explorer:0)||
   list.find(i=>idle(i)&&levelOf(i)>=2)||list.find(idle)||list[0];
  if(!k)return '<p>Ấp trứng và cho Pet ăn đến cấp 2 để thám hiểm.</p>';
  ui.explorer=k;
  const level=trip?.level||levelOf(k);
  const roster=trip?'':list.map(i=>{
   const state=away(ui.f,i)||['','Đói · ','Đói lả · '][petStage(ui.f,i)]+'Cấp '+levelOf(i);
   const desc='<span>'+eggName(i,names[i])+'<small>'+state+'</small></span>';
   return '<button data-farm="explorer" data-index="'+i+'" aria-pressed="'+(k===i)+'"'+
    (trip||!idle(i)?' disabled':'')+'>'+icon(i)+desc+'</button>'
  }).join('');
  const tripSkill=petSkill(k,level,ui.f.awakened.includes(k));
  function rewards(i){
   const r=routes[i],seeds=r.seeds+(k===12?ui.f.mastery[12]*mastery.cloud:0);
   const loot=[resource('star',routeStars(r,level,tripSkill),true),resource('food',r.food,true),resource('seed',seeds,true)];
   if(k===20&&ui.f.mastery[20])loot.push(resource('pearl',mastery.sea*ui.f.mastery[20],true));
   if(i===2)loot.push('1 trứng ánh kim '+button('words','?',2,false,'askWord'));
   return '<div class="trailLoot">'+loot.map(item=>'<span>'+item+'</span>').join('')+'</div>'
  }
  // What a route is good for, read from the numbers in force.
  const pace=r=>routeStars(r,level,tripSkill)/r.seconds,shortest=routes.every(r=>r.seconds>=routes[0].seconds),longest=routes.every(r=>r.seconds<=routes[2].seconds);
  const routeTag=i=>i===2?(longest?'Đi lâu · ':'')+'Có trứng ánh kim':!i&&shortest?'Đi nhanh'+(routes.every(r=>pace(r)<=pace(routes[0]))?' · Nhiều sao mỗi giờ':''):'';
  const heading='<div class="trailHeading">'+icon(k)+'<div><b>'+eggName(k,names[k],true)+' · Cấp '+level+'</b><small>'+
   (trip?'<span data-return-at="'+trip.ready+'">Đang thám hiểm</span>':!idle(k)?'Đang làm việc':level<2?'Cho ăn đến cấp 2 để lên đường':petStage(ui.f,k)===2?'Đói lả. Cho ăn một bữa rồi mới lên đường':petStage(ui.f,k)?'Đang đói nên đi lâu hơn '+petHunger.slow+'%':k===ui.id?'Tạm nghỉ chăm vườn khi đi xa':'Sẵn sàng lên đường')+'</small></div></div>';
  const tasks=routes.map((r,i)=>{
   if(trip&&trip.index!==i)return '';
   const weary=!trip&&petStage(ui.f,k)===2,locked=level<r.level||!idle(k)||weary;
   const action=trip?trip.pending?button('gather',timer(shiftFor(ui.f,k).ready,'Nhận quà đảo trước'),k):button('return',timer(trip.ready,'Nhận quà'),0,false,'gold'):
    button('travel',level<r.level?'Cần cấp '+r.level:weary?'Đói lả':locked?'Đang bận':'Lên đường',i,locked);
   return '<article class="trailTask" data-route="'+i+'"><div class="trailArt" aria-hidden="true">'+landmark([0,5,4][i])+'</div>'+
    '<div><b>'+r.name+'</b> <small>'+span(routeSeconds(r.seconds,tripSkill)*1000*(trip?1:petPace(ui.f,k)))+'</small>'+(routeTag(i)?'<em class="routeTag">'+routeTag(i)+'</em>':'')+rewards(i)+(trip&&holdNote(ui.f,r.food)?'<small class="holdNote">'+holdNote(ui.f,r.food)+'</small>':'')+'</div>'+action+'</article>'
  }).join('');
  return '<div class="expedition'+(trip?' onTrip':'')+'">'+(trip?'':'<div class="trailRoster" aria-label="Pet thám hiểm">'+roster+'</div>')+
   '<div class="trailMissions">'+heading+tasks+(trip?button('homes','Xem đảo của '+names[k],homeFor(k)):
    '<small>Mỗi lần một Pet đi thám hiểm. Nhận quà để đón Pet về đảo.</small>')+'</div></div>'
 }
 function nursery(){
  const active=ui.f.nest?eggs[ui.f.nest.index]:null;
  if(beginner()){
   // The words, the countdown and the hatching time all read the same number.
   const {seconds}=eggs[0],slow=active&&seconds>20&&ui.f.nest.ready>serverNow();
   const hatch=(active?button('hatch',timer(ui.f.nest.ready,'Đón Pet'),0,false,'gold'):button('breed','Ấp trứng',0,false,'gold'))+
    (slow?button('tab','Về vườn trồng '+crops[0].name.toLowerCase(),0):'');
   return '<section class="firstHatch"><div class="eggCradle">'+cloudEgg(0)+'</div><div><h2>'+eggName(1,names[1])+'</h2>'+
    (active?'<progress max="100" aria-label="Đang ấp" data-incubation></progress>':'<small>Miễn phí · '+(seconds<60?seconds+' giây':span(seconds*1000))+'</small>')+hatch+'</div></section>'
  }
  const menu=[3,1,0,2].map(i=>{
   const label=['Ấp trứng','Sổ Pet','Thám hiểm','Bản đồ'][i];
   const job=i===0?ui.f.nest:i===2?ui.f.trip:null,waiting=i===0&&ui.f.mystery?.eggs;
   return button('nursery',label+(job?'<small>'+timer(job.ready,i===0?'Đón Pet':'Nhận quà',true)+'</small>':waiting?'<i class="eggDot">'+waiting+'</i>':''),i,false,i===ui.section?'gold':'')
  });
  const header='<div class="farmTools nurseryTabs">'+menu.join('')+'</div>';
  if(ui.section===3)return header+(ui.zone<0?habitatList():zonePage());
  if(ui.section===1)return header+collection();
  if(ui.section===2)return header+expedition();
  return header+(reachesEggs(ui.f)?mysteryCard(user,ui.f,ui.day):'')+(active?'<article class="nest">'+cloudEgg(ui.f.nest.index)+eggName(active.pet,names[active.pet])+button('hatch',timer(ui.f.nest.ready,'Đón Pet'))+'</article>':'')+
   (ui.f.hatched.length===eggs.length?'<section class="allMet"><h3>Đã đón đủ '+eggs.length+' loài!</h3>'+button('nursery','Mở Sổ Pet',1,false,'gold')+'<div class="petWall" aria-hidden="true">'+eggs.map(e=>icon(e.pet)).join('')+'</div></section>':
   '<div class="eggCatalog">'+eggs.filter(e=>!owned(e.pet)&&e!==active)
    .sort((a,b)=>byGrade(a.pet,b.pet))
    .map(e=>{
     const k=e.pet,ready=canBreed(ui.f,e),needs=parentsNeeded(e).find(p=>!owned(p)||levelOf(p)<e.level);
     const goal=trialProgress(ui.f,k).find(m=>m.value<m.goal);
     const hint=ui.f.harvests<e.need?pointsText(ui.f,e.need):needs?names[needs]+' · Cấp '+e.level:
      goal?goal.label+' '+goal.value+'/'+goal.goal:e.stars>ui.f.stars?'Thiếu '+resource('star',(e.stars-ui.f.stars)):active?'Chờ ổ trống':'Sẵn sàng';
     const card='<span class="mysteryEgg">'+hatchEgg(k)+'</span><span class="hatchTime">'+span(e.seconds*1000)+'</span>'+eggName(k,'Bí ẩn')+'<span class="eggTags"><i>'+habitats[homeFor(k)].name+'</i><i>'+skillRoles[petSkill(k,1).kind]+'</i></span><small>'+hint+'</small>';
     const foot=ready?incubate(e,k-1,false):button('inspect','Điều kiện ›',k);
     return '<section class="hatchCard'+(ready?' canHatch':'')+'" data-grade="'+petGrade(k)+'">'+
      button('inspect',card,k,false,'hatchPet')+foot+'</section>'
    }).join('')+'</div>')
 }
 // Buttons of this part. Returns true once a tap is dealt with.
 function nurseryTaps(op,n,b,e){
  if(op==='eggGuide'){dialog('Trứng bí ẩn',mysteryGuide(ui.f),'',button('dismiss','Đã hiểu',0,false,'gold'));return true}
  if(op==='buyEgg'){buyMystery();return true}
  if(op==='openEgg'){openMystery();return true}
  if(op==='revealEgg'){if(ui.unboxing)revealEgg();return true}
  if(op==='questEgg'){
   if(!tend(user,0,op)){tone('error');notice('Xong đủ nhiệm vụ hôm nay để nhận trứng.');return true}
   ui.f=user.farm;refresh('farm');app.render();tone('reward');rewardTap();notice('Đã nhận '+resource('egg','+'+mystery.gift));return true
  }
  if(op==='petFilter'||op==='petBook'){
   if(op==='petBook'&&n===3){
    // One island with every prize is a shorter way than the book.
    const lands=ui.f.homes.flatMap((jobs,i)=>jobs.some(j=>j.ready<=serverNow())?[i]:[]);
    if(lands.length===1&&!(ui.f.trip?.ready<=serverNow())){root.querySelector('.isle[data-land="'+lands[0]+'"]')?.click();return true}
   }
   ui.petFilter=n;ui.section=1;ui.zone=-1;app.go(3);return true
  }
  if(op==='petGarden'){ui.errand=null;ui.homeward=n;app.go(0);notice(pointsText(ui.f,crops[habitats[homeFor(n)].crop].need)+' để mở '+crops[habitats[homeFor(n)].crop].name);return true}
  if(op==='petBack'){
   ui.homeward=0;
   if(popup.open)popup.close();
   if(!owned(n))return true;
   ui.selected=n;ui.zone=homeFor(n);ui.section=3;ui.activityPet=0;ui.caring=ui.f.trip?.id!==n;app.go(3);return true
  }
  if(op==='explorer'&&!ui.f.trip&&owned(n)&&idle(n)){
   ui.explorer=n;
   const list=$('.trailRoster'),offset=list.scrollTop;
   app.render();
   $('.trailRoster').scrollTop=offset;
   $('.trailRoster [aria-pressed=true]')?.focus({preventScroll:true});return true
  }
  if(op==='planEggs'){popup.close();ui.section=0;ui.zone=-1;app.go(3);return true}
  if(op==='islandEgg'){popup.close();ui.section=0;ui.zone=-1;app.go(3);app.focus(n);return true}
  if(op==='nursery'){if(n===2&&!hasTrip())return true;ui.petFilter=0;ui.section=n;ui.zone=-1;app.go(3);return true}
 }
 return {revealEgg,eggInfo,incubate,petFilters,nursery,nurseryTaps};
}
