// The page of one pet: feeding, play, skills and looks.
import {money} from './format.js?v=bbbba097ffe5';
import {button,span,timer} from './farm-controls.js?v=bbbba097ffe5';
import {bondGoal,careTab} from './pet-care.js?v=bbbba097ffe5';
import {amount as resource,withIcons} from './resources.js?v=bbbba097ffe5';
import {cropTag} from './legend.js?v=bbbba097ffe5';
import {versus} from './versus.js?v=bbbba097ffe5';
import {hatchEgg} from './hatch-egg.js?v=bbbba097ffe5';
import {eggName} from './discoveries.js?v=bbbba097ffe5';
import {
 abilities,awakenCost,awakenCrops,away,bondStep,canGild,crops,eggs,enough,friendship,gilding,habitats,homeFor,levels,masteryNames,parentsNeeded,
 perkMinutes,perks,petUpgrade,points,specialtyBonus,tend,work
} from './farm.js?v=bbbba097ffe5';
import {companionPath} from './companion.js?v=bbbba097ffe5';
import {species} from './aquarium.js?v=bbbba097ffe5';
import {trialProgress} from './pet-trials.js?v=bbbba097ffe5';
import {petName} from './garden-guide.js?v=bbbba097ffe5';
import {characters,outings,personality} from './island-games.js?v=bbbba097ffe5';
import {glyph} from './scene-ui.js?v=bbbba097ffe5';
import {aura,farmIcon} from './farm-art.js?v=bbbba097ffe5';
import {evolution} from './player.js?v=bbbba097ffe5';
import {accessories,bonds,inherited,petGrade,petSkill,skillRoles,traits} from './pet-traits.js?v=bbbba097ffe5';
import {petFrame,petLine} from './pets.js?v=bbbba097ffe5';
import {stage} from './doll.js?v=bbbba097ffe5';
import {gift,progress,specialty,speciesNames} from './farm-shared.js?v=bbbba097ffe5';

export function farmPet(app){
 const {ui,user,$,page,popup,canvas,refresh,tone,names,idle,simple,owned,levelOf,byGrade,hasTrip,notice,dialog,needs,eggInfo,portrait,incubate,visibleSpecies}=app;
 function training(k){
  const rank=ui.f.mastery[k],plan=petUpgrade(ui.f,k);
  const friend=step=>{
   if(!step)return 'Chưa có';
   const path=companionPath(k,step);
   return species[path.fish][0]+' '+path.reward+(step===4?' · Hái '+cropTag(traits[k].crop)+' '+path.harvest:'')
  };
  const steps='<details class="pastGoals"><summary>Xem cả bốn bậc</summary>'+masteryNames.slice(1).map((name,i)=>
   '<div class="nextRank'+(plan?.rank===i+1?' current':'')+'"><b>'+(rank>i?'✓ ':'')+name+'</b><p>'+specialtyBonus(k,i+1)+' · '+friend(i+1)+'</p></div>').join('')+'</details>';
  const change=!plan?'':versus({picture:portrait(k),name:masteryNames[rank]},{picture:portrait(k,evolution(user,k),plan.rank),name:masteryNames[plan.rank]},[
   ['Pet làm việc',rank?specialtyBonus(k,rank):'Chưa có',specialtyBonus(k,plan.rank)],['Cá hợp Pet',friend(rank),friend(plan.rank)]]);
  const challenge=plan?.challenge;
  const cost=plan?'<p>Cấp '+levelOf(k)+'/'+plan.need+' · Thân thiết '+ui.f.affection[k]+'/'+plan.bond+
   (challenge?' · '+challenge.label+' '+Math.min(challenge.goal,ui.f[challenge.task])+'/'+challenge.goal:'')+
   (plan.rank>=3&&!ui.f.awakened.includes(k)?' · Cần thức tỉnh':'')+'</p><p>'+money(ui.f.stars)+'/'+money(plan.cost)+' sao · '+money(ui.f.food)+'/'+plan.food+' phần ăn</p>'+
   (away(ui.f,k)?'<b>Đợi Pet trở về để nâng bậc.</b>':''):'<b>Đã đạt bậc Thần thoại</b>';
  dialog(eggName(k,names[k])+' · '+traits[k].legend,'<p>Trợ thủ chung của vườn và bể cá. Từ bậc Đồng hành, mỗi bữa thêm 1 thân thiết và thưởng riêng cho loài cá hợp Pet.</p>'+change+cost+steps,'',button('dismiss','Quay lại')+(plan?button('mastery','Lên bậc '+masteryNames[plan.rank],k,!plan.available,'gold'):''))
 }
 function display(k,stageIndex){
  canvas.classList.toggle('golden',ui.f.variants.includes(k));
  const key=[k,stageIndex,ui.f.mastery[k]||0,ui.f.kin[k]||0].join('-');
  if(key===ui.appearance)return;
  ui.model??=stage(canvas);
  const demo=user.look.slice();demo[32]=k;demo[51]=stageIndex;
  ui.model.front();ui.model.dress(-1,demo,petFrame(k,stageIndex),false,ui.f.mastery[k],ui.f.kin[k]);
  ui.appearance=key
 }
 function showPet(){
  const k=ui.detail,level=levelOf(k),real=evolution(user,k),e=eggs[k-1],fed=ui.f.fed[k]||0;
  const shown=ui.preview<0?real:ui.preview,awakened=real===10;
  const {start,peak}=traits[k];
  const land=homeFor(k);
  $('.petStage').style.setProperty('--left',land%2*100+'%');
  $('.petStage').style.setProperty('--top',land>1?'100%':'0%');
  const condRow=(text,done,action='')=>'<div class="condRow'+(done?' done':'')+'"><span>'+text+'</span>'+(done?'<b>'+glyph('check')+'Đạt</b>':action)+'</div>';
  const awakenReady=enough(ui.f,awakenCrops);
  const awakenConds=awakened?'':'<div class="condList">'+
   condRow('Đạt Cấp 10 ('+level+'/10)',level===10,button('profileTab','Cho ăn ›',0))+
   condRow('Đủ '+awakenCost+' sao ('+Math.min(ui.f.stars,awakenCost)+'/'+awakenCost+')',ui.f.stars>=awakenCost,button('trialOrders','Kiếm '+resource('star','')+' ›'))+
   condRow('Đủ món Xưởng để thức tỉnh',awakenReady,button('tab','Tới Xưởng ›',1))+
  '</div>';
  const ascend='<div class="ascend"><b>✦ '+(awakened?'Đã thức tỉnh':'Thức tỉnh · Cấp 10')+'</b><small>'+specialty(k,10)+' khi làm việc. Thêm '+perks.awake+' phần ăn mỗi '+perkMinutes()+' phút cây lớn khi chăm vườn.</small>'+
   (awakened?'':'<div class="uses">'+needs(awakenCrops)+'</div>'+awakenConds+button('confirmAwaken','Thức tỉnh · '+resource('star',awakenCost),k,!idle(k)||level!==10||ui.f.stars<awakenCost||!awakenReady,'gold'))+'</div>';
  display(k,shown);
  $('.eggHome').innerHTML=aura(k,shown);
  const sample=shown!==real||!level;
  const rank=shown===10?'✦ Thức tỉnh':'Cấp '+(shown+1);
  const skShown=petSkill(k,Math.min(shown+1,10),shown===10);
  const look=g=>'<button data-farm="preview" data-index="'+g+'" aria-pressed="'+(shown===g)+'" aria-label="Xem ngoại hình '+(g===10?'thức tỉnh':'cấp '+(g+1))+'">'+(g===10?'✦':g+1)+'</button>';
  const roles=!level?'':button('helper',away(ui.f,k)||(ui.id===k?'Đang chăm vườn':'Chọn chăm vườn'),k,ui.id===k||!idle(k))+'<button data-farm="equip" data-index="'+k+'" aria-pressed="'+(user.look[32]===k)+'">'+(user.look[32]===k?'Đang đi cùng':'Đi cùng ở sảnh')+'</button>';
  // The stage only turns pages. The words live on the sheet below it. A phone held
  // sideways keeps the two choices here, where no scrolling hides them.
  $('.petInfo').innerHTML='<button data-farm="prev" data-index="0" aria-label="Pet trước">'+glyph('back')+'</button><div class="evoCaption">'+(level&&shown!==real?'Xem thử · '+rank+' · '+gift(k,shown).name:'')+'</div>'+(level&&shown===real?'<div class="petQuick">'+roles+'</div>':'')+
   '<button data-farm="next" data-index="0" aria-label="Pet tiếp theo">'+glyph('next')+'</button>';
  const eggConds=!level?('<div class="condList">'+
   (e.need?condRow('Điểm vườn '+points(Math.min(ui.f.harvests,e.need))+'/'+points(e.need),ui.f.harvests>=e.need,button('tab','Vườn ›',0)):'')+
   (e.stars?condRow('Đủ '+money(Math.min(ui.f.stars,e.stars))+'/'+money(e.stars)+' sao',ui.f.stars>=e.stars,button('trialOrders','Giao hàng ›')):'')+
   trialProgress(ui.f,k).map(({label,value,goal,key})=>{
    const dest=key==='jobs'?button('homes','Việc đảo ›',land):key==='trips'?button(hasTrip()?'seedTrip':'homes',hasTrip()?'Thám hiểm ›':'Đảo Pet ›',land):
     key==='delivered'?button('trialOrders','Giao hàng ›'):button('homes','Đảo Pet ›',-1);
    return condRow(label+' ('+value+'/'+goal+')',value>=goal,dest)
   }).join('')+
   parentsNeeded(e).map(p=>condRow(names[p]+' đạt Cấp '+e.level+' ('+levelOf(p)+'/'+e.level+')',owned(p)&&levelOf(p)>=e.level,button('openParent','Xem '+names[p]+' ›',p))).join('')+
  '</div>'):'';
  const roleNote=ui.id===k?'Bé là Trợ thủ, kỹ năng đang giúp vườn và bể cá.':away(ui.f,k)?away(ui.f,k):'Bé đang rảnh. Chọn bé chăm vườn hoặc giao việc trên đảo.';
  const parts=list=>list.filter(Boolean).map(part=>'<section class="petPart">'+part+'</section>').join('');
  const access=level?parts([
   careTab(ui.f,k,{level,name:names[k],asking:ui.asking}),
   level===10&&k===ui.id&&'<div class="replantRow"><div><b>Tự gieo lại</b><small>Trồng lại đúng giống sau khi hái</small></div>'+button('replant',ui.f.replant?'Đang bật':'Đang tắt',0,false,ui.f.replant?'on':'').replace('<button','<button aria-pressed="'+!!ui.f.replant+'"')+'</div>',
   '<p class="petRoleHint">'+roleNote+'</p><div class="farmTools petRole">'+roles+'</div>'+
   '<div class="farmTools">'+button('rename','Đổi tên',k)+button('charms','Phụ kiện',k)+button('replayPet','Tiến hóa',k)+'</div>']):
   parts(['<h3>Điều kiện ấp</h3><p>'+eggInfo(e)+'</p>'+eggConds+(ui.f.nest?.index===k-1?button('hatch',timer(ui.f.nest.ready,'Đón Pet'),0,false,'gold'):incubate(e,k-1))]);
  const nextMilestone=level<start?start:level<peak?peak:10;
  const childEgg=eggs.find(item=>!owned(item.pet)&&parentsNeeded(item).includes(k));
  const goalsCard=level?parts(['<h3>Mục tiêu của '+names[k]+'</h3><div class="condList">'+
   (level<10?condRow('Tiến hóa ở cấp '+nextMilestone+' ('+level+'/'+nextMilestone+')',false,button('tab','Trồng món ›',0)):
    !awakened?condRow('Thức tỉnh cần '+awakenCost+' sao và món Xưởng',false,button('profileTab','Xem điều kiện ›',2)):
    condRow('Đã thức tỉnh',true))+
   (ui.f.mastery[k]<4?condRow('Từ bậc '+masteryNames[ui.f.mastery[k]]+' lên '+masteryNames[ui.f.mastery[k]+1],false,button('training','Nâng bậc ›',k)):
    condRow('Bậc tối đa, '+masteryNames[4],true))+
   condRow(specialty(k,real),false,button('homes','Tới đảo ›',land))+
   (canGild(ui.f,k)?condRow('Ánh kim ('+ui.f.shards[k]+'/'+gilding.shards+' mảnh)',ui.f.shards[k]>=gilding.shards||!!ui.f.relics,button('homes','Làm việc ›',land)):'')+
   (childEgg?condRow('Mở khóa '+eggName(childEgg.pet,names[childEgg.pet])+' ở cấp '+childEgg.level,level>=childEgg.level,button('openParent','Xem trứng ›',childEgg.pet)):'')+
  '</div>']):'';
  const locked=!!away(ui.f,k),bond=ui.f.affection[k],extra=Math.floor(bond/bondStep);
  const play=level?'<div class="bond">'+parts([
   '<h3>Thân thiết <span><b data-bond>'+bond+'</b>/100</span></h3>'+progress(bond,100)+
    '<p>'+(bond>=100?'Thân thiết đã đầy.':'Chơi cùng '+names[k]+' để thân hơn. '+bondGoal(ui.f,k)+'.')+(extra?' Mỗi ca làm việc đang thêm '+extra+' phần ăn.':'')+'</p>'+
    button('feast','Tiệc Pet · '+friendship.feastFood+' phần ăn · +'+friendship.feast+' thân thiết',k,locked||ui.f.food<friendship.feastFood||bond>=100,'gold')+
    '<div class="farmTools">'+button('pet','Vuốt ve',k,locked)+button('play','Chơi đùa',k,locked)+'</div>'+
    '<div class="farmTools">'+button('ball','Ném bóng',k,locked)+button('bath','Tắm',k,locked)+button('brush','Chải lông',k,locked)+'</div>'+
    (petGrade(k)===4?button('dance','✦ Múa ngũ sắc',k,locked,'fiveHue'):''),
   '<p><b>'+characters[personality(k)][0]+'</b> · '+characters[personality(k)][1]+'</p>'+
    (ui.f.kin[k]?'<p>Thừa hưởng từ '+names[ui.f.kin[k]]+' · '+inherited(ui.f.kin[k]).bonus+'</p>':'')+
    (ui.f.adopted[k]?'<p>Ngày về nhà · '+new Date(ui.f.adopted[k]).toLocaleDateString('vi-VN')+'</p>':''),
   (canGild(ui.f,k)||ui.f.variants.includes(k))&&(ui.f.variants.includes(k)?'<b>✦ Ánh kim · +'+work.gilded+' sao khi làm việc</b>':
    button('gild','✦ Ánh kim · '+(ui.f.relics&&ui.f.shards[k]<gilding.shards?'Dùng 1 trứng ánh kim':ui.f.shards[k]+'/'+gilding.shards+' mảnh')+'<small>+1 mảnh mỗi lần làm việc</small>',k,locked||!ui.f.relics&&ui.f.shards[k]<gilding.shards)+
    '<div class="condList">'+condRow('Cần '+gilding.shards+' mảnh từ ca làm việc trên đảo',ui.f.shards[k]>=gilding.shards||!!ui.f.relics,button('homes','Tới đảo ›',land))+'</div>'+button('words','Ánh kim là gì?',4))
  ])+'</div>':'';
  const skillTiers=[[1,false,'Gốc'],[start,false,'Cấp '+start],[peak,false,'Cấp '+peak],[10,true,'Thức tỉnh']].map(([lv,aw,lbl],ti)=>{
   const s=petSkill(k,lv,aw);
   const unit=s.kind==='order'?'+'+s.value+' sao':s.kind==='bounty'?'+'+s.value+' ăn':(s.kind==='pearl'||s.kind==='lucky'?'+':'-')+s.value+'%';
   return '<span class="'+(skShown.tier===ti?'active':'')+'"><b>'+lbl+'</b><small>'+unit+'</small></span>'
  }).join('');
  const skillWhere=skShown.kind==='expedition'?'Có tác dụng khi bé đi thám hiểm.':'Có tác dụng khi bé làm Trợ thủ.';
  const skillCard='<div class="petSkillCard"><h3>'+skShown.name+'<span class="petGradeTag" data-grade="'+skShown.grade+'">'+skShown.gradeName+'</span></h3>'+
   '<p>'+skShown.summary+'. '+skillWhere+(sample?' Đang xem thử '+rank.toLowerCase()+'.':'')+'</p><div class="skillTiers">'+skillTiers+'</div></div>';
  const looks='<h3 id="petLooks">Xem ngoại hình cấp</h3><div class="farmTools stages" role="group" aria-labelledby="petLooks">'+[...new Set([0,start-1,peak-1,9,10])].map(look).join('')+'</div>';
  const talentLink='<div class="homeLink">'+button('homes',habitats[homeFor(k)].name+' ›<small>'+specialty(k,shown)+'</small>',homeFor(k))+'</div>';
  const skills=abilities.map((skill,i)=>{
   const milestone=[start,peak].includes(i+1);
   return button('preview','<b>'+(i<level?'✓ ':'')+'Cấp '+(i+1)+'</b><span>'+skill+(milestone?'<small>'+specialty(k,i)+'</small>':'')+'</span>',i,false,'skillRow'+(i<level?' earned':'')+(shown===i?' current':''))
  });
  const training=level?button('training',(ui.f.mastery[k]<4?'Nâng bậc':'Đã tối đa')+' · '+masteryNames[ui.f.mastery[k]]+'<small>'+specialtyBonus(k,ui.f.mastery[k]||1)+(ui.f.mastery[k]?'':' khi nâng')+'</small>',k,false,'training'):'<p>'+specialtyBonus(k,1)+' khi lên bậc Đồng hành</p>';
  const nav=['Chăm sóc','Gắn bó','Kỹ năng'].map((name,i)=>
   '<button data-farm="profileTab" data-index="'+i+'" aria-pressed="'+(ui.profileTab===i)+'">'+name+'</button>').join('');
  const sections=[
   access+goalsCard,
   play,
   parts([looks,skillCard,training+talentLink,level>=8&&ascend,'<h3>Các cấp</h3>'+skills.join('')])
  ];
  const max=level===10,role=level?ui.id===k?'Trợ thủ':away(ui.f,k):'';
  const head='<div class="petHead"><h2>'+eggName(k,names[k])+'</h2><b>'+(level?'Cấp '+level+(awakened?' ✦':''):'Chưa ấp')+'</b>'+
   '<small>'+habitats[land].name+(role?' · '+role:'')+'</small>'+(level?'<small>'+(max?'Tối đa':fed+'/'+levels[level]+' XP')+'</small>'+progress(max?1:fed,max?1:levels[level]):'')+'</div>';
  page.innerHTML=head+'<div class="profileHeader"><div class="profileNav">'+nav+'</div></div><section class="profileBody">'+withIcons(sections[ui.profileTab])+'</section>'
 }
 function focus(k){
  if(!owned(k)){
   const egg=eggs[k-1],waiting=ui.f.nest?.index===k-1;
   const action=waiting?button('hatch',timer(ui.f.nest.ready,'Đón Pet'),0,false,'gold'):incubate(egg,k-1);
   const parents=parentsNeeded(egg).filter(p=>!owned(p)||levelOf(p)<egg.level).map(p=>
    button('openParent',names[p]+' · Cấp '+levelOf(p)+'/'+egg.level+' ›',p)).join('');
   const trials=trialProgress(ui.f,k).map(({label,value,goal,key})=>{
    const destination=key==='jobs'?button('journeyLink','Việc đảo ›',3):key==='trips'?button(hasTrip()?'seedTrip':'seedHome',hasTrip()?'Thám hiểm ›':'Pet cấp 2 ›'):
     key==='delivered'?button('trialOrders','Giao hàng ›'):button('seedHome','Đảo Pet ›');
    return '<div><span>'+label+' · '+value+'/'+goal+progress(value,goal)+'</span>'+(value<goal?destination:'✓')+'</div>'
   }).join('');
   const needs=waiting?'Đang ấp':(egg.need?'Điểm vườn '+points(Math.min(ui.f.harvests,egg.need))+'/'+points(egg.need)+' · ':'')+
    (egg.stars?money(Math.min(ui.f.stars,egg.stars))+'/'+money(egg.stars)+' sao · ':'')+span(egg.seconds*1000);
   // Say before the stars are spent when the island's work opens later.
   const land=homeFor(k),goods=crops[habitats[land].crop];
   const about='<p class="eggAbout">'+habitats[land].name+' · '+skillRoles[petSkill(k,1).kind]+(goods.need>ui.f.harvests?'<br>Ca làm mở ở '+points(goods.need)+' điểm vườn. Trước đó bé vẫn ăn và chơi '+outings[land]+' được.':'')+'</p>';
   dialog(eggName(k,'Bí ẩn'),'<b>'+needs+'</b>'+about+
    (waiting?'':'<div class="trialList">'+trials+'</div>'+(parents?'<p>Pet bố mẹ cần nâng</p><div class="farmTools">'+parents+'</div>':'')),'<span class="mysteryEgg">'+hatchEgg(k)+'</span>',button('dismiss','Đóng')+action);
   return
  }
  ui.profileTab=0;ui.preview=-1;ui.asking=false;ui.detail=k;app.render(true)
 }
 let start,startY,x,drag=0,frame=0,stroking=false;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=x=e.clientX;startY=e.clientY;stroking=false};
 canvas.onpointermove=e=>{
  if(!ui.detail||!canvas.hasPointerCapture(e.pointerId))return;
  if(stroking||Math.abs(e.clientY-startY)>14&&Math.abs(e.clientX-start)<12){stroking=true;return}
  drag+=(e.clientX-x)*.017;x=e.clientX;
  if(!frame)frame=requestAnimationFrame(()=>{if(!ui.closed)ui.model.turn(drag);drag=frame=0})
 };
 const voice=(op,k)=>tone('pet:'+op,k,levelOf(k));
 function interact(op,k=ui.detail){
  if(!owned(k))return;
  if(!idle(k)){notice(eggName(k,names[k],true)+' đang bận. Nhận quà rồi quay lại nhé!');return}
  const action=op==='pet'?'stroke':op==='play'||op==='dance'?'ball':op;
  if(ui.f.affection[k]<100&&tend(user,k,action)){
   ui.f=user.farm;refresh('farm');
   const bond=$('[data-bond]');if(bond)bond.textContent=ui.f.affection[k]
  }
  const kind=op==='dance'?op:action==='ball'?'play':'pet';
  if(ui.detail)ui.model.interact(kind);else ui.pasture?.react(k,kind);
  voice(kind,k);notice(petLine(k)+' · ♥ '+ui.f.affection[k]+' · '+(bondGoal(ui.f,k)||'Thân thiết đã đầy'));
  if(!ui.detail||op==='dance'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const stage=$('.petStage');
  for(let i=0;i<(op==='bath'?9:1);i++){
   const toy=document.createElement('i');
   toy.className='petToy '+action;stage.append(toy);
   const path=action==='ball'?[[4,84],[43,34],[63,86],[88,59]]:
    action==='brush'?[[35,18],[57,36],[41,23],[60,41]]:
    action==='bath'?[[22+i*6,74],[24+i*6,40-i*4],[17+i*7,4]]:[[47,37],[59,12]];
   const frames=path.map(([x,y],j)=>({left:x+'%',top:y+'%',opacity:j===path.length-1?0:1}));
   const anim=toy.animate(frames,{duration:1050,delay:i*36,easing:'ease-out',fill:'both'});
   anim.onfinish=anim.oncancel=()=>toy.remove()
  }
 }
 canvas.onpointerup=()=>{if(ui.detail&&stroking)interact('pet')};
 canvas.onclick=e=>{
  if(ui.detail&&(!e.detail||!stroking&&Math.abs(e.clientX-start)<6))interact('pet')
 };
 canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();canvas.click()}};
 function evolutionReel(k){
  const {start,peak}=traits[k],last=evolution(user,k);
  const grades=[...new Set([0,start-1,peak-1,9,10,last])].filter(n=>n<=last);
  const caption=$('.evoCaption');
  if(!last){notice('Cho Pet ăn để mở thêm mốc tiến hóa.');return}
  ui.preview=-1;
  const next=()=>{
   if(ui.closed||!caption.isConnected||k!==ui.detail)return;
   const grade=grades.shift();
   display(k,grade);
   $('.eggHome').innerHTML=aura(k,grade);
   caption.textContent=(grade===10?'✦ Thức tỉnh':'Cấp '+(grade+1))+' · '+gift(k,grade).name;
   if(!simple&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    canvas.animate([{opacity:.55,scale:'.87'},{scale:'1.04'},{scale:'1',opacity:1}],{duration:430,easing:'ease-out'})
   }
   ui.reel=grades.length?setTimeout(next,1200):0;
   if(!ui.reel){showPet();tone('unlock')}
  };
  next()
 }
 // Buttons of this part. Returns true once a tap is dealt with.
 function petTaps(op,n,b,e){
  if(op==='charms'&&owned(n)){
   const active=user.petCharms?.[n]||0;
   dialog('Phụ kiện · '+eggName(n,names[n]),'<p>Đeo khi dạo đảo · ♥ '+ui.f.affection[n]+'</p><div class="farmTools">'+
    accessories.map((title,i)=>button('wearCharm',title+(active===i?' ✓':bonds[i]>ui.f.affection[n]?' · ♥ '+bonds[i]:''),i,
     active===i||bonds[i]>ui.f.affection[n],active===i?'gold':'')).join('')+'</div>');
   return true
  }
  if(op==='wearCharm'&&owned(ui.detail)&&bonds[n]<=ui.f.affection[ui.detail]){
   (user.petCharms??={})[ui.detail]=n;refresh('farm');popup.close();
   ui.selected=ui.detail;ui.zone=homeFor(ui.detail);ui.detail=0;ui.section=3;app.go(3);
   notice(eggName(ui.selected,names[ui.selected],true)+' · '+accessories[n]);return true
  }
  if(op==='rename'&&owned(n)){
   dialog('Đặt tên · '+speciesNames[n],'<label>Tên gọi trong vườn<input id="petAlias" maxlength="14" placeholder="'+speciesNames[n]+'" value="'+(petName(user.petNames?.[n])||'')+'"></label><p role="status">Tối đa 14 ký tự. Xóa tên để trở lại tên gốc.</p>','',button('dismiss','Hủy')+button('alias','Lưu tên',n,false,'gold'));
   return true
  }
  if(op==='alias'&&owned(n)){
   const text=$('#petAlias').value.trim(),alias=petName(text);
   if(text&&!alias){popup.querySelector('p').textContent='Dùng chữ, số, khoảng trắng, dấu chấm hoặc gạch ngang.';return true}
   user.petNames=Object.fromEntries(ui.f.hatched.map(i=>[i,i===n?alias:petName(user.petNames?.[i])]).filter(([,value])=>value));
   names[n]=alias||speciesNames[n];popup.close();refresh('farm');app.render();return true
  }
  if(op==='gild'){
   if(tend(user,n,op)){ui.f=user.farm;refresh('farm');app.render();tone('reward');notice('✦ '+names[n]+' đã hóa Ánh kim')}
   return true
  }
  if(op==='feast'){
   if(!tend(user,n,'feast')){tone('error');notice(ui.f.affection[n]>=100?'Đã đạt tối đa thân thiết!':'Cần '+friendship.feastFood+' phần ăn và Pet đang rảnh.');return true}
   ui.f=user.farm;refresh('farm');app.render();tone('reward');notice('🍲 '+names[n]+' +'+friendship.feast+' thân thiết ('+ui.f.affection[n]+'/100)');return true
  }
  if(op==='training'){training(n);return true}
  if(op==='confirmAwaken'){
   dialog('Thức tỉnh '+eggName(n,names[n]),'Dùng '+awakenCost+' sao, '+awakenCrops.map(([i,n])=>n+' '+crops[i].name.toLowerCase()).join(' và ')+' để thức tỉnh vĩnh viễn.',farmIcon(3),button('dismiss','Để sau')+button('awaken','Thức tỉnh',n,false,'gold'));return true
  }
  if(op==='openParent'){if(owned(n))popup.close();focus(n);return true}
  if(op==='inspect'){if(owned(n))voice('greet',n);else tone('inspect');focus(n);return true}
  if(op==='profileTab'&&ui.detail){ui.profileTab=n;ui.preview=-1;ui.asking=false;showPet();page.scrollTop=0;app.tick();return true}
  if(op==='askLevel'&&ui.detail){ui.asking=!!n;ui.calm=performance.now()+400;showPet();app.tick();page.querySelector(ui.asking?'.askLevel .gold':'[data-farm=askLevel]')?.focus({preventScroll:true});return true}
  if(op==='preview'){ui.preview=n;app.render();return true}
  if(op==='next'||op==='prev'){
   const group=ui.tab===3&&ui.section===3&&ui.zone>=0?habitats[ui.zone].pets.filter(owned).sort(byGrade):
    visibleSpecies();
   const hatched=group.filter(owned);
   if(hatched.length>1)focus(hatched[(hatched.indexOf(ui.detail)+(op==='next'?1:-1)+hatched.length)%hatched.length]);
   else notice('Ấp thêm trứng để xem Pet tiếp theo');
   return true
  }
  if(['pet','play','dance','ball','brush','bath'].includes(op)){interact(op,ui.detail||ui.selected);return true}
  if(op==='equip'&&owned(n)){
   user.look[32]=user.look[32]===n?0:n;voice(user.look[32]?'join':'away',n);refresh();app.render();notice(user.look[32]?eggName(n,names[n],true)+' sẽ đi cùng bạn!':'Pet đã về vườn.');return true
  }
 }
 return {showPet,focus,voice,evolutionReel,petTaps};
}
