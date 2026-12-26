import {money} from './format.js?v=e7a23cc4ad7c';
import {time,timer,brief,button,updateTimers,span} from './farm-controls.js?v=e7a23cc4ad7c';
import {paintPlots,cropPicture} from './garden-plots.js?v=e7a23cc4ad7c';
import {careCard,careTab,dishes,updateClaim,shardReward,hungerTag,foodGain,holdNote,bondGoal,mealSheet} from './pet-care.js?v=e7a23cc4ad7c';
import {homeGoal,houseShare,freeSlot,pinHome,dropHome} from './home-goal.js?v=e7a23cc4ad7c';
import {serverNow} from './clock.js?v=e7a23cc4ad7c';
import {amount as resource,withIcons,writeLine,giftIcon} from './resources.js?v=e7a23cc4ad7c';
import {cropTag,unseen} from './legend.js?v=e7a23cc4ad7c';
import {versus,versusRows,arrow} from './versus.js?v=e7a23cc4ad7c';
import {hatchEgg} from './hatch-egg.js?v=e7a23cc4ad7c';
import {eggName,portraitPosition} from './discoveries.js?v=e7a23cc4ad7c';
import {
 islandTiers,islandPerk,lodging,gilding,unlockedIsland,shiftFor,petWork,
 boostTargets,boostsLeft,boostLimit,gates,gardenLevels,helping,helpsLeft,points,pointsLeft,pointsText,seedPots,seedSwaps,seeding,parentsNeeded,farmAccess,seedFoodYield,larder,fitsLarder,larderRoom,heldFood,millRate,syrupFood,bondStep,petMeal,petStage,petPace,petHunger,hungryPets,tabNeed,quickHarvestMin,harvestPlan,speedups,foodTrades,activePetSkill,cookSeconds,routeSeconds,orderStars,orderGold,routeStars,
 floorSeeds,seedTrades,seedPrice,shipments,canGild,pendingTasks,needsBoth,jobTarget,
 pressSeconds,pressCost,masteryNames,specialtyBonus,petUpgrade,cropUpgrade,cropRanks,harvestBonus,buildBonus,improveBuilding,
 siteOpen,locationOf,freight,growTime,seedCost,away,tiers,tierOf,potKey,rowStart,rowOf,tierRows,expansionPlan,gardenRank,climate,visitor,furnitureCost,
 terraces,improveCost,awakenCost,awakenCrops,store,oven,press,trade,grow,rare,perks,perkMinutes,friendship,work,mastery,builds,crops,levels,abilities,petLevel,gardenState,tend,sweep,dryPots,waterAll,millAll,claimAll,mealPlan,mealGain,feedPets,shiftPlan,workIsland,islandStatus,eggs,canBreed,capacity,stored,costOfBarn,costOfOven,orders,recipes,enough,floors,routes,tasks,farmDay,habitats,homeFor
} from './farm.js?v=e7a23cc4ad7c';
import {companionPath} from './companion.js?v=e7a23cc4ad7c';
import {species} from './aquarium.js?v=e7a23cc4ad7c';
import {lifeStatus} from './life-status.js?v=e7a23cc4ad7c';
import {trialProgress} from './pet-trials.js?v=e7a23cc4ad7c';
import {updateCare,flagResident,alignResidents,revealResident} from './resident-rail.js?v=e7a23cc4ad7c';
import {glossary,placeLegend,islandSheet,islandNews,wordPlaces,spell} from './pet-glossary.js?v=e7a23cc4ad7c';
import {photoLink} from './photo-export.js?v=e7a23cc4ad7c';
import {site} from './site.js?v=e7a23cc4ad7c';
import {places} from './places.js?v=e7a23cc4ad7c';
import {playGuide,firstCrop,lockTool} from './play-guide.js?v=e7a23cc4ad7c';
import {exp} from './experience.js?v=e7a23cc4ad7c';
import {isNear,isOpen,lockText,paced} from './journey.js?v=e7a23cc4ad7c';
import {afterPaint} from './after-paint.js?v=e7a23cc4ad7c';
import {changeSeason} from './world.js?v=e7a23cc4ad7c';
import {petName,pinned} from './garden-guide.js?v=e7a23cc4ad7c';
import {mapScreen} from './farm-screen.js?v=e7a23cc4ad7c';
import {gardenGestures} from './garden-view.js?v=e7a23cc4ad7c';
import {personality,characters,outings} from './island-games.js?v=e7a23cc4ad7c';
import {glyph,dismissSheet,rewardTap} from './scene-ui.js?v=e7a23cc4ad7c';
import {landmark} from './orchard.js?v=e7a23cc4ad7c';
import {visits} from './farm-visits.js?v=e7a23cc4ad7c';
import {potStyle} from './planters.js?v=e7a23cc4ad7c';
import {art,emblem,farmIcon,aura,outingMark} from './farm-art.js?v=e7a23cc4ad7c';
import {options} from './closet.js?v=e7a23cc4ad7c';
import {evolution} from './player.js?v=e7a23cc4ad7c';
import {traits,petDiet,talent,petSkill,petGrade,petGrades,skillRoles,inherited,accessories,bonds} from './pet-traits.js?v=e7a23cc4ad7c';
import {habitatScene,fetchIsland,previewIsland} from './pet-habitat.js?v=e7a23cc4ad7c';
import {mountMap,skyRoute} from './cloud-map.js?v=e7a23cc4ad7c';
import {lowPower} from './render.js?v=e7a23cc4ad7c';
import {gallery} from './pet-gallery.js?v=e7a23cc4ad7c';
import {warmPreviews} from './preview-queue.js?v=e7a23cc4ad7c';
import {petFrame,petLine} from './pets.js?v=e7a23cc4ad7c';
import {stage} from './doll.js?v=e7a23cc4ad7c';
import {mystery,giftReady,reachesEggs} from './mystery-egg.js?v=e7a23cc4ad7c';
import {mysteryCard,mysteryGuide,eggStage} from './mystery-panel.js?v=e7a23cc4ad7c';
import {confirmPurchase} from './purchase.js?v=e7a23cc4ad7c';

const comma=n=>String(n).replace('.',',');
// Pets have XP of their own, so EXP for the character names who gets it.
const heroExp=n=>'Nhân vật +'+n+' EXP';
const speciesNames=options.find(o=>o.slot===32).list;
const tabs=['Vườn','Xưởng','Giao hàng',places.pets,'Nhiệm vụ'];
// Between two hatchings the nest shows the mystery egg, the same picture as on
// its card in the hatchery.
const cloudEgg=index=>index!=null?hatchEgg(index+1):'<span aria-hidden="true" class="cloudEgg"><img alt="" draggable="false" src="art/mystery-egg.webp" width="448" height="558"></span>';
const progress=(n,max)=>'<progress value="'+n+'" max="'+max+'"></progress>';
const sortedSeeds=crops.map((_,i)=>i).sort((a,b)=>crops[a].need-crops[b].need);
const hints=[
 ['Bắt đầu ở Đồng Cỏ','Chạm chậu trống, chọn giống để gieo. Vuốt ngang để chăm cả hàng. Kéo xuống để lên tầng, kéo lên để xuống tầng. Chạm tên tầng để sửa chậu. Chạm cây để tưới. Mở từ 6 chậu để dùng Thu nhanh cho mọi chậu chín.',art(0)],
 ['Nấu thức ăn','Chạm nông sản để xay. Vào Công thức để nấu, Máy ép để làm mật. Chạm nguyên liệu thiếu để gieo.',farmIcon(1)],
 ['Gửi đơn hàng','Giao đơn trong 10 phút để nhận vàng và sao. Đủ điểm vườn thì mở Tàu mây để kiếm ngọc cá.',farmIcon(2)],
 ['Bản đồ Đảo Pet','Chạm đảo để thăm cư dân. Chọn đảo khóa để xem Pet cần ấp. Chạm tổ trứng để đón bạn mới.',farmIcon(3)],
 ['Nhận quà','Nhiệm vụ hoàn thành được đưa lên đầu. Bấm Nhận quà để lấy sao và thức ăn. Nhiệm vụ hằng ngày đổi lúc 0 giờ Việt Nam.',farmIcon(4)]
];
// Open the garden of a friend from the lobby without starting the player's own.
export function openVisits({user,refresh,panel,exit,visit,esc,friend}){
 panel('Ghé thăm','<section class="skyFarm"><dialog class="farmPopup" aria-labelledby="visitTitle"></dialog></section>','visits');
 const modal=document.querySelector('#modal'),popup=modal.querySelector('.farmPopup');
 modal.classList.add('visiting');
 const dialog=(title,body,icon='',actions=button('dismiss','Đóng'))=>{
  popup.innerHTML='<h2 id="visitTitle">'+title+'</h2>'+body+'<footer>'+actions+'</footer>';
  if(!popup.open)popup.showModal();
  popup.scrollTop=0
 };
 const friends=visits({visit,dialog,button,esc,user,popup,names:speciesNames,save:()=>refresh('farm')});
 popup.onclick=e=>{
  const b=e.target.closest('[data-farm]');if(!b||b.disabled)return;
  if(b.dataset.farm==='dismiss')popup.close();
  else friends.open(b.dataset.farm,+b.dataset.index)
 };
 popup.addEventListener('close',()=>{if(popup.isConnected&&modal.open)exit()},{once:true});
 modal.addEventListener('close',()=>{if(popup.open)popup.close()},{once:true});
 friends.open('visit',friend)
}
export function openFarm({user,refresh,panel,exit,tone,toast,esc,openTank,resumeView,openMissions,album=false,hatchery=false,buildHome=false,spot='',workshop:showWorkshop=false}){
 if(!user.islandSeason&&changeSeason(user))refresh();
 const names=speciesNames.map((name,i)=>petName(user.petNames?.[i])||name);
 panel(places.farm,'<section class="skyFarm"></section>','farm',true);
 const root=document.querySelector('.skyFarm'),modal=root.closest('dialog');
 modal.classList.add('farmView');
 root.innerHTML='<header>'+button('exit',glyph('back')+'Về')+'<div class="placeTitle"><strong>'+places.farm+'</strong><button class="farmMoney" data-farm="words" data-index="0">'+art('star')+'<b></b>'+art('food')+'<b></b></button></div><button data-farm="library" data-index="0" aria-label="Thư viện">'+glyph('library')+'<span>Thư viện</span></button><button data-farm="fullscreen" aria-label="Toàn màn hình" aria-pressed="false">'+glyph('expand')+'</button><button data-farm="guide" aria-label="Cách chơi">'+glyph('help')+'</button>'+'</header>'+
  '<div class="farmLayout"><div class="petHome"><div class="petStage"><canvas tabindex="0" role="button" aria-label="Xem pet"></canvas><div class="eggHome"></div></div><div class="petInfo"></div></div>'+
  '<div class="gardenPage"></div></div><nav>'+tabs.map((label,i)=>button('tab',farmIcon(i)+'<span>'+label.replace('Đảo ','<span class="roomy">Đảo </span>')+'</span><b hidden></b>',i)).join('')+
   // The third island is one tap away. Its Back button returns to this tab.
   button('reef','<img class="illustration" alt="" src="art/isle-reef.webp"><span>San Hô</span><b hidden></b>',0)+'</nav>'+
  '<dialog class="farmPopup" aria-labelledby="farmTitle"></dialog><div class="farmNotice" role="status" hidden></div>';
 const $=q=>root.querySelector(q),canvas=$('canvas'),page=$('.gardenPage'),popup=$('.farmPopup');
 let f=gardenState(user.farm),id=f.helper,crop=0,tab=album||hatchery?3:showWorkshop&&f.harvests&&isOpen(user,'workshop')?1:0,clock,closed=false,appearance='',model,popupModel;
 const pictures=gallery(page),rewardsGallery=gallery(popup),rowsShown=floors.map(()=>0);
 let bench=0,explorer=0,stockAll=false;
 // Batches chosen for a crop in the mill. Left alone, one tap grinds all it can.
 const batchPick=new Map();
 // The filter of the pet book, the pet whose crop the player went to grow, and
 // the meals on the sheet that is open.
 let petFilter=0,homeward=0,feast=[];
 // The order whose goods the player went to grow: a way back to it stays in the garden.
 let errand=null;
 // Whether the profile asks before portions buy a level, and until when the
 // second tap of one press is ignored after something was eaten.
 let asking=false,calm=0;
 const currentRow=n=>rowStart(f,n,rowsShown[n]);
 const idle=k=>!away(f,k);
 function selectRow(i){
  const n=tierOf(f,i);
  rowsShown[n]=rowOf(f,i);
  return n
 }
 function jump(i){const n=selectRow(i);render();fly(n)}
 let switching=false,hungryCount=0;
 // The first visit under the hunger rules starts every pet from a full meal.
 if(tend(user,0,'petClock')){f=user.farm;refresh('farm')}
 // Food that waited for room moves in when the barn has grown or been emptied.
 if(heldFood(f)&&tend(user,0,'unpack')){f=user.farm;refresh('farm')}
 hungryCount=hungryPets(f).length;
 let profileTab=0,zone=-1,detail=0,preview=-1,section=hatchery?0:3,noticeTimer,day=farmDay(serverNow()),lastPrizes=null,nestDue=f.nest?.ready>serverNow();
 const simple=lowPower();
 root.classList.toggle('breeze',simple);
 const owned=k=>f.hatched.includes(k);
 const levelOf=k=>owned(k)?petLevel(user,k):0;
 // Species rarity follows the permanent hatch requirements. Mastery
 // and level break ties without changing IDs, layout, or save order.
 const byGrade=(a,b)=>petGrade(a)-petGrade(b)||(f.mastery[b]||0)-(f.mastery[a]||0)||levelOf(b)-levelOf(a)||a-b;
 const open=key=>isOpen(user,key);
 const hasTrip=()=>f.trip||open('trips')&&f.hatched.some(k=>levelOf(k)>=2);
 const coach=playGuide(root);
 const closedTab=i=>site.closed.includes(i===3?'pets':'farm');
 const tabFeatures=['farm','workshop','orders','pets','farmQuests'];
 const unlocked=i=>!closedTab(i)&&open(tabFeatures[i])&&farmAccess(f,'tab',i);
 const lockReason=i=>closedTab(i)?'Tạm đóng':!open(tabFeatures[i])?lockText(tabFeatures[i]):pointsText(f,tabNeed(i))+' để mở '+tabs[i];
 function updateTabs(){
  $('nav [data-farm=reef]').hidden=f.harvests<gates.cook||!open('fish')||site.closed.includes('fish');
  for(const b of root.querySelectorAll('nav [data-farm=tab]')){
   const i=+b.dataset.index;
   lockTool(b,unlocked(i)?'':lockReason(i));
   b.hidden=!open(tabFeatures[i])&&!isNear(user,tabFeatures[i]);
   b.setAttribute('aria-pressed',String(i===tab))
  }
 }
 const newKeeper=()=>f.harvests<floors[1]&&f.hatched.length<=1&&!f.fed[1]&&!f.trip;
 function teach(now){
  if(user.hideFarmGuide||popup.open||detail||!newKeeper()){coach.clear();return}
  const point=(q,label)=>coach.show($(q),label);
  const nav=(i,label)=>point('nav [data-index="'+i+'"]',label);
  if(tab===0){
   if(f.nest?.ready<=now)return nav(3,'Đón Pet');
   if(open('pets')&&petDiet(1).some(i=>f.stock[i]))return nav(3,owned(1)?'Cho Pet ăn':'Đến đảo');
   if(tray)return point('.seedTray [data-farm=seed]','Chọn '+crops[0].name.toLowerCase());
   const {index,label,phase}=firstCrop(f.plots,now);
   if(phase===2){coach.clear();return}
   return point('[data-farm=plot][data-index="'+index+'"]',phase===0&&f.harvests?'Gieo hạt':phase===3?'Thu hoạch':label)
  }
  if(tab===1&&bench===0){
   return petDiet(1).some(i=>f.stock[i])?nav(3,'Đến đảo'):nav(0,'Trồng cây')
  }
  if(tab===3&&beginner()){
   if(!f.nest)return point('.firstHatch [data-farm=breed]','Ấp trứng');
   if(f.nest.ready<=now)return point('.firstHatch [data-farm=hatch]','Đón Pet');
   coach.clear();return
  }
  if(tab===3&&section===3&&owned(1)){
   if(zone<0)return point('.isle[data-index="'+homeFor(1)+'"]','Thăm Pet');
   if(selected===1&&idle(1)){
    if(!caring)return point('.residents [data-index="1"]','Chăm Pet');
    if($('.carePanel [data-farm=meal]'))return point('.carePanel [data-farm=meal]','Chọn món cho Pet');
    return point('.carePanel [data-farm=grow]','Trồng món Pet thích')
   }
  }
  coach.clear()
 }
 const beginner=()=>!f.hatched.length&&(!f.nest||f.nest.index===0);
 const firstHome=()=>f.harvests<gates.cook&&f.hatched.length===1&&!f.nest&&!f.trip;
 const firstRun=()=>!f.harvests&&!f.food;
 // The pot that was tapped last, the one that shows its clock.
 let heldPot=-1;
 const updatePlots=(container,now=serverNow())=>paintPlots(f,container,now,heldPot);
 const view=gardenGestures(root,()=>f,execute,tone,simple,updatePlots);
 const {fly,mountGarden}=view;
 const resize=new ResizeObserver(entries=>{
  if(closed)return;
  if(model&&canvas.clientWidth&&canvas.clientHeight&&entries.some(e=>e.target===canvas))model.resize();
  if(entries.some(e=>e.target===root)){
   if(tab===0&&!detail)fly(view.altitude,false);
   else if(tab===3){
    restoreMap?.();
    page.querySelector('.residents')?.onscroll?.()
   }
  }
 });
 resize.observe(canvas);resize.observe(root);
 modal.addEventListener('cancel',onCancel,true);
 const screen=mapScreen(root,modal);
 const observer=new MutationObserver(()=>{if(!modal.open||!root.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function dispose(){
  if(closed)return;
  closed=true;screen.dispose();clearTimeout(reel);clearTimeout(unboxing?.timer);unboxing=null;tabJob.cancel();coach.dispose();mountJob.cancel();selectionJob.cancel();document.removeEventListener('visibilitychange',resume);cancelWarmup();clearTimeout(clock);clearTimeout(noticeTimer);observer.disconnect();resize.disconnect();view.dispose();pictures.dispose();rewardsGallery.dispose();modal.removeEventListener('cancel',onCancel,true);pasture?.dispose();model?.dispose();popupModel?.dispose();popupModel=null
 }
 popup.addEventListener('close',()=>{if(popup.open)return;if(unboxing)revealEgg(false);rewardsGallery.reset();popupModel?.dispose();popupModel=null});
 function notice(message){
  const box=$('.farmNotice');clearTimeout(noticeTimer);
  box.innerHTML=withIcons(message);box.hidden=false;
  noticeTimer=setTimeout(()=>{box.hidden=true},2400)
 }
 function dialog(title,body,icon='',actions=button('dismiss','Đã hiểu',0,false,'gold')){
  popupModel?.dispose();popupModel=null;
  coach.clear();rewardsGallery.reset();popup.innerHTML=icon+withIcons('<h2 id="farmTitle">'+title+'</h2>'+body+'<footer>'+actions+'</footer>');
  if(!popup.open)popup.showModal();
  popup.scrollTop=0
 }
 function showRewardPet(k){
  const c=popup.querySelector('.petReward3d');
  if(!c||!owned(k))return;
  const g=evolution(user,k),demo=user.look.slice();
  demo[32]=k;demo[51]=g;
  c.classList.toggle('golden',f.variants.includes(k));
  popupModel=stage(c);
  popupModel.front();
  popupModel.dress(-1,demo,petFrame(k,g),false,f.mastery[k],f.kin[k]);
  popupModel.interact('play')
 }
 // A mystery egg is settled and saved before it shakes, so closing the page in
 // the middle loses nothing.
 let unboxing=null;
 function openMystery(){
  const before=f;
  if(!tend(user,0,'openEgg')){tone('error');notice('Chưa có quả nào để mở.');return}
  f=user.farm;id=f.helper;refresh('farm');
  dialog('Trứng bí ẩn','<p>Bé nào sẽ ra đây?</p>',eggStage('shaking'),button('revealEgg','Mở nhanh'));
  tone('inspect');
  unboxing={pet:f.hatched.find(k=>!before.hatched.includes(k))||0,stars:f.stars-before.stars,
   timer:setTimeout(()=>revealEgg(),matchMedia('(prefers-reduced-motion: reduce)').matches?250:1900)}
 }
 function revealEgg(shown=true){
  const {pet,stars,timer:wait}=unboxing,{grade,eggs:left}=f.mystery;
  clearTimeout(wait);unboxing=null;render();
  if(pet)voice('hatch',pet);else tone('reward');
  if(!shown){notice(pet?'Đã đón '+eggName(pet,names[pet],true):'Đã nhận '+resource('star',stars));return}
  const again=left?button('openEgg','Mở tiếp '+resource('egg',left)):'',tag='<span class="petGradeTag" data-grade="'+grade+'">'+petGrades[grade]+'</span>';
  if(pet){
   dialog(eggName(pet,names[pet])+(f.variants.includes(pet)?' · Ánh kim':''),'<p class="eggFacts">'+tag+habitats[homeFor(pet)].name+'</p><p>'+petSkill(pet,1).summary+'</p>',
    eggStage('opened',grade,'<canvas class="petReward3d" width="320" height="320" aria-hidden="true"></canvas>'),again+button('petBack','Thăm bé',pet,false,'gold'));
   showRewardPet(pet)
  }else dialog('Nhận '+resource('star',stars),'<p class="eggFacts">'+tag+'Bạn đã có đủ bé phẩm này.</p>',
   eggStage('opened',grade,'<span class="eggStars">'+resource('star','+'+stars)+'</span>'),again+button('dismiss','Nhận',0,false,'gold'))
 }
 async function buyMystery(){
  const {price}=mystery,short=price-(user.coins||0);
  if(short>0){tone('error');notice('Thiếu '+resource('coin',short)+' · Làm nhiệm vụ để kiếm thêm');return}
  if(!await confirmPurchase('Trứng bí ẩn',price)||closed)return;
  if(!tend(user,0,'buyEgg')){tone('error');notice('Chưa mua được. Thử lại nhé.');return}
  f=user.farm;refresh('farm');render();tone('buy');notice('Đã mua '+resource('egg',1)+' · Bấm Mở trứng để đón bé')
 }
 function guide(){
  if(newKeeper()&&!detail&&(tab===0||tab===1||tab===3)){
   const farming=tab!==3;
   dialog(farming?'Vụ đầu tiên':'Bạn nhỏ đầu tiên',
    '<div class="lessonPath">'+(farming?art(0)+'<b>›</b>'+farmIcon(3):art('egg')+'<b>›</b>'+farmIcon(3)+'<b>›</b>'+art(0))+'</div>'+
    '<p>'+(farming?'Chạm chậu trống để chọn giống. Tưới rồi hái. Giữ cà rốt hoặc bí vàng cho Bé Mochi.':'Ấp trứng, chọn Pet và chạm món muốn cho ăn. Chạm đất để gọi bé tới.')+'</p>'+placeLegend(f,tab),'',
    button('coach','Tắt chỉ dẫn',0)+button('coach','Chỉ cho tôi',1,false,'gold'));return
  }
  const start=!f.hatched.length&&!f.nest;
  const [name,text,image]=
   detail?[
    ['Chăm sóc','Mỗi lần ăn dùng một nông sản đúng món của bé. Chạm Gieo nếu hết món. Pet cấp 10 ăn để tăng thân thiết. Hết no thì bé đói và làm việc chậm hơn, cho ăn một bữa là khỏe lại.',art(traits[detail].crop)],
    ['Gắn bó','Vuốt ve, tắm hoặc chơi cùng Pet để tăng thân thiết. Mỗi '+bondStep+' điểm giúp Pet kiếm thêm một phần ăn khi làm việc.',farmIcon(3)],
    ['Kỹ năng','Chạm cấp để xem trước kỹ năng. Mở Nâng bậc để xem điều kiện và chi phí. Pet cấp 10 có thể thức tỉnh.',art('star')]
   ][profileTab]:
   tab===1&&bench===1?['Công thức','Chọn món đủ nguyên liệu để nấu. Chạm nguyên liệu thiếu để gieo hoặc ghim công thức để theo dõi.',farmIcon(1)]:
   tab===1&&bench===2?['Máy ép','Ép dâu lấy nước cốt, thêm cà rốt để nấu mật. Dùng mật trong bể cá để kiếm thêm ngọc.',farmIcon(1)]:
   tab===2&&shipping?['Tàu mây','Chuẩn bị đủ hàng rồi gửi tàu. Quay lại nhận sao, ngọc và hạt hiếm khi tàu về.',farmIcon(2)]:
   tab===3&&section===0?['Ấp trứng','Chạm trứng để xem điều kiện. Khi đủ sao và đạt yêu cầu, bấm Ấp. Mỗi lần chỉ ấp một trứng.',art('egg')]:
   tab===3&&section===1?['Sổ Pet','Chọn Pet đã nuôi để xem hồ sơ. Màu tên từ thấp đến cao là xanh lá, tím, vàng, đỏ và ngũ sắc.',farmIcon(3)]:
   tab===3&&section===2?['Thám hiểm','Chọn Pet rảnh từ cấp 2, chọn tuyến rồi lên đường. Khi hết giờ, quay lại đây nhận quà.',farmIcon(3)]:
   tab===3&&zone>=0?['Chăm Pet','Chọn Pet rồi chạm đất để gọi bé tới. Bấm Ăn để dùng một nông sản. Vào Hoạt động để giao việc cho từng bé. Nhiều Pet có thể cùng làm. Chạm đồng hồ của bé để nhận quà.</p>'+hungerGuide()+'<p>',farmIcon(3)]:hints[tab];
  // The pictures of this place, each with its name, its use and its source.
  dialog(name,'<p>'+text+'</p>'+(detail?'':placeLegend(f,tab)),detail?image:'',
   button('dismiss','Đóng')+(!detail&&tab===0?button('score','Cách kiếm điểm vườn'):'')+(tab===3||detail?button('words','Sổ giải thích',0):'')+(start?button('lesson','Ấp miễn phí',0,false,'gold'):button('journey','Mốc mở khóa')))
 }
 const hungerGuide=()=>'<ul class="hungerSteps"><li data-stage="0"><b>No</b>Làm việc, thám hiểm bình thường</li><li data-stage="1"><b>Đói</b>Làm việc, thám hiểm lâu hơn '+petHunger.slow+'%</li>'+
  '<li data-stage="2"><b>Đói lả</b>Sau '+petHunger.weak+' giờ đói. Nằm nghỉ, không đi làm, không thám hiểm</li></ul><p>Cho ăn một bữa là khỏe lại. Pet không bao giờ mất, không tụt cấp, không giảm thân thiết. Trợ thủ vẫn giữ kỹ năng ở vườn.';
 function persistGuide(){
  if(!f.tutorial&&tend(user,id,'tutorial')){f=user.farm;refresh('farm')}
 }
 dismissSheet(popup,'#farmTitle',()=>{popup.close();persistGuide()});
 popup.addEventListener('cancel',persistGuide);
 popup.addEventListener('close',()=>{if(!closed)teach(serverNow())});
 function library(){
  const list=sortedSeeds.map(i=>{
   const c=crops[i],locked=c.need>f.harvests;
   const hint=locked?pointsText(f,c.need):cropRanks[f.research[i]]+(c.seeds?' · Hạt đủ '+seedPots(f,i)+' chậu':' · Hạt ∞');
   return button('cultivar',cropPicture(i)+'<b>'+c.name+'</b><small>'+hint+'</small>',i,false,locked?'wild':i>=12?'legendary':'')
  });
  dialog('Cây trồng','<p>Đã mở '+crops.filter(c=>c.need<=f.harvests).length+' / '+crops.length+
   ' giống</p>'+seedBalance(1)+'<div class="seedBook speciesBook">'+list.join('')+'</div>','',button('dismiss','Đóng'))
 }
 let boosting;
 function targetName({kind,id}){
  if(kind==='plot')return crops[f.plots[id].crop].name+' · '+plotLabel(id);
  if(kind==='shift')return names[id]+' · '+petWork[id];
  return {oven:'Lò nấu',nest:'Trứng đang ấp',trip:'Chuyến thám hiểm',cargo:'Tàu mây',press:'Máy ép'}[kind]
 }
 function works(){
  const stations=[['Kho',f.barn+1,capacity(f)+' chỗ'],['Lò bánh',f.oven+1,(oven.slots+f.oven)+' món'],['Máy ép',f.pressBuilt?f.pressRank+1:0,f.pressBuilt?span(pressSeconds(f)*1000)+' mỗi mẻ':!open('press')?lockText('press'):f.harvests>=gates.press?'Xây · '+press.build+' sao':'Mở ở '+points(gates.press)+' điểm vườn']];
  const tools=stations.map(([name,rank,info],i)=>button('station','<b>'+name+(rank?' · C'+rank:'')+'</b><small>'+info+'</small>',i,
   !unlocked(1)||i===1&&f.harvests<gates.cook||i===2&&(f.harvests<gates.press||!open('press'))&&!f.pressBuilt)).join('');
  const rows=terraces.map(([name],i)=>button('floor',name+'<small>'+(tiers(f)>i?(3*tierRows(f,i)+' chậu'+(f.improved.includes(i)?' · Đã nâng':'')):floorHint(i))+'</small>',i)).join('');
  const islands=habitats.map(({name},i)=>button('homes',name+'<small>'+f.builds[i].length+' / '+islandStatus(f,i).slots+' ô xây dựng</small>',i)).join('');
  dialog('Công trình','<b>Xưởng · '+(unlocked(1)?'Chọn để nâng cấp':lockReason(1))+'</b><div class="workIndex">'+tools+
   '</div><b>Tầng mây và chậu</b><div class="workIndex">'+rows+'</div><b>Đảo Pet · Dùng ngọc cá để xây</b><div class="workIndex">'+islands+'</div>','',button('dismiss','Đóng'))
 }
 function nextPlot(){
  const start=currentRow(Math.min(view.altitude,tiers(f)-1));
  for(let j=start;j<start+3;j++)if(f.plots[j]===null)return j;
  const free=f.plots.indexOf(null);
  return free<0?start:free
 }
 function plotLabel(plot){
  const n=tierOf(f,plot);
  return 'Tầng '+(n+1)+' · Chậu '+(plot%3+1+3*rowOf(f,plot))
 }
 function missing(i){return Math.max(0,seedCost(i)-f.seeds)}
 function cultivar(i){
  const {name,need}=crops[i],rank=f.research[i],plan=cropUpgrade(f,i);
  const uses=recipes.filter(r=>r.uses.some(([c])=>c===i)).map(r=>r.name);
  const locked=f.harvests<need,rare=seedCost(i);
  const gate=locked?pointsText(f,need)+' để mở.':rare?'Mỗi lần gieo tốn '+rare+' hạt hiếm. Đang có '+f.seeds+' hạt. Nhận thêm hạt khi thám hiểm, khảo sát biển hoặc đi tàu từ đơn Lễ hội đèn lồng.':'Gieo miễn phí trên mọi tầng.';
  const more=plan?versus({picture:cropPicture(i),name:cropRanks[rank]},{picture:cropPicture(i),name:cropRanks[plan.rank]},[
    ['Lợi ích',rank?harvestBonus(rank):'Chưa có',harvestBonus(plan.rank)]])+
   '<p class="priceLine">Cần '+cropTag(i,'×'+plan.quantity)+' và '+plan.cost+' sao. Đang có '+cropTag(i,'×'+f.stock[i])+' và '+f.stars+' sao.</p>':'<b>Đã nâng tối đa'+(rank?' · '+harvestBonus(rank):'')+'</b>';
  dialog(name+' · '+cropRanks[rank],'<p>'+(rare?'Giống quý':'Giống thường')+' · '+span(growTime(f,i,nextPlot()))+' · '+plotLabel(nextPlot())+' · Xay '+millRate(crops[i])+'.</p><p><b>Mỗi chậu +'+points(crops[i].points)+' điểm vườn</b> · '+(rare?'Còn đủ hạt cho '+seedPots(f,i)+' chậu':'Hạt không giới hạn')+'</p>'+
   '<p>'+gate+'</p><p>Chế biến thành '+uses.join(', ')+'.</p>'+more,cropPicture(i),
   button('library','Quay lại')+button('grow','Chọn gieo',i,locked||f.seeds<rare)+(plan?button('research','Nâng giống',i,!plan.available,'gold'):'')+button('dismiss','Đóng'))
 }
 function training(k){
  const rank=f.mastery[k],plan=petUpgrade(f,k);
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
  const cost=plan?'<p>Cấp '+levelOf(k)+'/'+plan.need+' · Thân thiết '+f.affection[k]+'/'+plan.bond+
   (challenge?' · '+challenge.label+' '+Math.min(challenge.goal,f[challenge.task])+'/'+challenge.goal:'')+
   (plan.rank>=3&&!f.awakened.includes(k)?' · Cần thức tỉnh':'')+'</p><p>'+money(f.stars)+'/'+money(plan.cost)+' sao · '+money(f.food)+'/'+plan.food+' phần ăn</p>'+
   (away(f,k)?'<b>Đợi Pet trở về để nâng bậc.</b>':''):'<b>Đã đạt bậc Thần thoại</b>';
  dialog(eggName(k,names[k])+' · '+traits[k].legend,'<p>Trợ thủ chung của vườn và bể cá. Từ bậc Đồng hành, mỗi bữa thêm 1 thân thiết và thưởng riêng cho loài cá hợp Pet.</p>'+change+cost+steps,'',button('dismiss','Quay lại')+(plan?button('mastery','Lên bậc '+masteryNames[plan.rank],k,!plan.available,'gold'):''))
 }
 function seedBalance(source){
  const gift=floors.some((_,i)=>floorSeeds(f,i));
  return button('seedGuide',resource('seed',f.seeds)+(gift?' · Nhận quà tầng ›':' · Cách nhận ›'),source,false,'seedBalance')
 }
 let seedSource=0;
 const seedGift=i=>floorSeeds(f,i)?button('floorSeeds','Tầng '+(i+1)+' · Nhận '+floorSeeds(f,i)+' hạt',i,false,'gold'):'';
 function seedGuide(source){
  seedSource=source;
  const swaps=seedTrades(f,serverNow()),limit=seedSwaps(f);
  const gifts=floors.map((_,i)=>{
   const count=floorSeeds(f,i);
   return count?button('floorSeeds','Tầng '+(i+1)+'<small>Nhận +'+count+'</small>',i):''
  }).join('');
  const trade=!limit?'<p>Mở tầng 3 để đổi nông sản lấy hạt mỗi ngày.</p>':
   '<div class="seedLabel">Đổi lấy 1 hạt<span>'+swaps+'/'+limit+' lượt hôm nay</span></div>'+
   '<div class="seedTrade">'+seedPrice.map(([crop,cost],i)=>{
    const stock=f.stock[crop],lack=cost-stock;
    const state=!swaps?'Hết lượt':lack>0?'Thiếu '+lack:'Đổi ngay';
    return button('tradeSeed',art(crop)+'<span>'+unseen(crops[crop].name+' ')+'× '+cost+'</span><small>Có '+stock+'</small><b>'+state+'</b>',i,!swaps||lack>0)
   }).join('')+'</div>';
  const costs=crops.map(({name},i)=>{
   const price=seedCost(i);
   return price?'<div class="seedCost">'+art(i)+'<span>'+name+' · '+price+' hạt</span><b>'+Math.floor(f.seeds/price)+' chậu</b></div>':''
  }).join('');
  const travel=hasTrip()&&unlocked(3),orders=freight.filter(o=>o.seeds);
  const sourceRow=(icon,title,quantity,info,link='')=>'<details name="seedOrigin"><summary>'+glyph(icon)+title+
   '<b>'+quantity+'</b></summary><p>'+info+'</p>'+link+'</details>';
  const sources=sourceRow('map','Thám hiểm',routes[0].seeds+'–'+routes.at(-1).seeds+' hạt',
   'Cho Pet ăn đến cấp 2, chọn chuyến rồi nhận quà khi Pet về.'+
   routes.map((r,i)=>'<span>'+r.name+' · Cấp '+r.level+'<b>+'+r.seeds+'</b></span>').join(''),
   travel?button('seedTrip','Đi thám hiểm ›'):button('seedHome','Mở Đảo Pet ›',0,!unlocked(3)))+
   sourceRow('collect','Đơn tàu','1–3 hạt','Hoàn thành hai bước của đơn rồi gửi tàu.'+
    orders.map(o=>'<span>'+o.name+' · '+points(o.need)+' điểm vườn<b>+'+o.seeds+'</b></span>').join(''),
    f.harvests>=orders[0].need&&unlocked(2)?button('seedShip','Đến bến tàu ›'):'')+
   sourceRow('plantAll','Cây đột biến','+'+rare.seeds+' hạt','Từ '+points(gates.terrace)+' điểm vườn, thu hoạch cây đột biến để nhận thêm '+rare.seeds+' hạt.')+
   sourceRow('build','Pet làm việc','+1 hạt','Chọn Pet cấp '+work.seedLevel+' trở lên làm việc trên đảo. Nhận thêm 1 hạt khi xong việc.',
    unlocked(3)?button('seedHome','Mở Đảo Pet ›'):'');
  const pages=[
   (gifts?'<div class="seedLabel">Quà tầng mây</div><div class="seedGifts">'+gifts+'</div>':'')+trade+
   (!limit?'<p>Tầng 3, 4, 5 tặng lần lượt '+seeding.gifts.join(', ')+' hạt khi mở lần đầu.</p>':''),
   sources,
   '<p>Giống thường miễn phí. Mỗi chậu giống hiếm dùng số hạt dưới đây.</p><div class="seedLabel">Hạt mỗi chậu<span>Đủ gieo</span></div>'+costs
  ];
  dialog('Hạt giống'+resource('seed',f.seeds,true),
   '<div class="seedGuide"><div class="seedTabs" role="group" aria-label="Hạt giống">'+
   ['Đổi &amp; nhận','Nơi kiếm','Cách dùng'].map((name,i)=>button('seedPage',name,i)).join('')+'</div>'+
   pages.map(page=>'<section hidden>'+page+'</section>').join('')+'</div>',
   '',button('seedBack',source?'Quay lại':'Chọn giống',source,false,'gold'));
  seedPage(limit?0:1)
 }
 function seedPage(index){
  for(const tab of popup.querySelectorAll('.seedTabs button'))tab.setAttribute('aria-pressed',String(+tab.dataset.index===index));
  popup.querySelectorAll('.seedGuide>section').forEach((page,i)=>{page.hidden=i!==index})
 }
 let sowing;
 const openSeeds=()=>sortedSeeds.filter(i=>crops[i].need<=Math.max(3,f.harvests*1.5+10));
 const emptyPots=(from,to)=>f.plots.slice(Math.min(from,to),Math.max(from,to)+1).filter(p=>!p).length;
 // Crops that the pinned plan, the open orders or the visitor still lack.
 function wantedCrops(){
  const now=serverNow(),guest=visitor(f,now),pin=pinned(f,user.farmPin,now);
  const uses=[...(pin?.uses||[]),...(f.harvests<gates.deliver?[]:orders(f).flatMap(o=>o[1])),...(f.harvests<gates.deliver||guest.done?[]:guest.uses)];
  return new Set(uses.filter(([k,n])=>f.stock[k]<n).map(([k])=>k))
 }
 // The tray lies over the dock, so opening it never moves the pots. The seed
 // picked last stays in hand: the next empty pots need one tap or one swipe.
 let tray=null;
 // Only a sort that can run out says how many pots its seeds still cover.
 const seedStock=i=>{
  const pots=seedPots(f,i);
  return pots===Infinity?'':'<em class="seedQty'+(pots?'':' none')+'">'+(pots?'Còn hạt cho '+pots+' chậu':'Hết hạt')+'</em>'
 };
 // Said on a seed while the player is growing it for one pet.
 function petNeed(i){
  if(!owned(homeward))return '';
  const why=traits[homeward].crop===i?'thích':petDiet(homeward).includes(i)?'ăn được':habitats[homeFor(homeward)].crop===i?'cho ca làm':'';
  return why&&'<i class="forPet" title="'+names[homeward]+': '+why+'">'+icon(homeward)+why+'</i>'
 }
 function seedTray(){
  const {from,to,seed}=tray,aimed=from>=0,plot=aimed?from:nextPlot(),wanted=wantedCrops();
  const empty=f.plots.filter(p=>!p).length;
  const place=aimed?from===to?plotLabel(from):'Tầng '+(tierOf(f,from)+1)+' · '+emptyPots(from,to)+' chậu':'Còn '+empty+' chậu trống';
  const hand=seed<0?crop:seed,held=crops[hand];
  const cards=openSeeds().map(i=>{
   const {name,need}=crops[i],cost=seedCost(i),locked=need>f.harvests;
   const hint=locked?pointsText(f,need):span(growTime(f,i,plot))+'<br>+'+points(crops[i].points)+' điểm';
   return '<button data-farm="seed" data-index="'+i+'" aria-pressed="'+(i===hand)+'"'+(locked||f.seeds<cost?' disabled':'')+'>'+
    cropPicture(i)+unseen(name+' ')+'<small>'+hint+'</small>'+(locked?'':seedStock(i))+(locked?'':wanted.has(i)?'<i>Đơn cần</i>':petNeed(i))+'</button>'
  }).join('');
  const about=seed>=0?'<b>Đang cầm '+cropTag(hand)+'</b> Chạm chậu trống để gieo tiếp.':cropTag(hand)+' +'+points(held.points)+' điểm vườn khi hái. '+withIcons(millRate(held).replace('→','xay được'))+'.';
  return '<section class="seedTray" aria-label="Chọn giống để gieo"><div class="trayHead"><b role="status">'+(seed<0?'Chọn hạt giống':'Gieo tiếp')+'<small>'+place+'</small></b>'+
   (f.harvests>=gates.cook?'<button data-farm="seedGuide" data-index="0" aria-label="Hạt hiếm · '+f.seeds+'">'+resource('seed',f.seeds)+'</button>':'')+
   button('dismiss',seed<0?'Hủy':'Xong')+'</div><div class="seedStrip">'+cards+'</div><p class="seedAbout">'+about+'</p></section>'
 }
 function closeTray(){
  if(!tray)return;
  tray=null;sowing=null;syncTray()
 }
 function syncTray(){
  const dock=$('.gardenDock');
  if(tray&&(!dock||!f.plots.includes(null)||tray.seed>=0&&newKeeper()))tray=sowing=null;
  if(tray&&f.plots[tray.from]!==null)tray.from=tray.to=-1;
  for(const el of page.querySelectorAll('[data-farm=plot]')){
   const i=+el.dataset.index;
   el.classList.toggle('aimed',!!tray&&(i-tray.from)*(i-tray.to)<=0&&!f.plots[i])
  }
  const old=dock?.querySelector('.seedTray'),left=old?.querySelector('.seedStrip').scrollLeft,top=old?.querySelector('.seedStrip').scrollTop;
  old?.remove();dock?.classList.toggle('sowing',!!tray);
  if(!tray)return;
  dock.insertAdjacentHTML('beforeend',seedTray());
  const strip=dock.querySelector('.seedStrip');
  if(old){strip.scrollLeft=left;strip.scrollTop=top}
  else strip.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})
 }
 function seedList(op,from,to){
  const all=op==='plantAll',single=!all&&from===to,plot=all?nextPlot():from;
  sowing={op,from,to};
  // The garden stays in view for single pots. Fullscreen has no dock to use.
  if(!all&&!root.classList.contains('focusMap')){tray={from,to,seed:-1};syncTray();tick();return}
  const amount=all?f.plots.filter(p=>!p).length:emptyPots(from,to);
  const label=single?plotLabel(plot):(all?'Mọi tầng':'Tầng '+(tierOf(f,from)+1))+' · '+amount+' chậu trống';
  const seeds=openSeeds().map(i=>{
   const {name,need}=crops[i];
   const cost=seedCost(i),qty=cost?Math.min(amount,Math.floor(f.seeds/cost)):amount;
   const price=cost?cost+' hạt/chậu · '+(qty?'Gieo '+qty+'/'+amount:'Thiếu '+(cost-f.seeds)):'Miễn phí';
   const hint=need>f.harvests?pointsText(f,need):span(growTime(f,i,plot))+' · +'+points(crops[i].points)+' điểm · Xay '+millRate(crops[i])+' · '+price;
   return button('seed',cropPicture(i)+unseen(name+' ')+'<small>'+hint+'</small>'+(need>f.harvests?'':petNeed(i)),i,need>f.harvests||!qty,i===crop?'gold':'')
  });
  dialog('Chọn giống để gieo','<p>'+label+'</p>'+seedBalance(0)+'<div class="seedBook seedOptions">'+seeds.join('')+'</div>','',button('dismiss','Hủy')+(f.harvests>=gates.cook?button('library','Nâng giống'):''))
 }
 function ingredient(i,n=1){
  const label=art(i)+'<b>'+unseen(crops[i].name+' ')+f.stock[i]+'/'+n+'</b>';
  if(f.stock[i]>=n)return '<span title="'+crops[i].name+'">'+label+'</span>';
  const left=crops[i].need-f.harvests;
  if(left<=0&&missing(i))return button('cultivar',label+'<small>Thiếu '+missing(i)+' hạt hiếm</small>',i,false,'shortage');
  return button('grow',label+'<small>'+(left>0?pointsText(f,crops[i].need):'Gieo ›')+'</small>',i,false,'shortage')
 }
 const needs=uses=>uses.map(([i,n])=>ingredient(i,n)).join('');
 function display(k,stageIndex){
  canvas.classList.toggle('golden',f.variants.includes(k));
  const key=[k,stageIndex,f.mastery[k]||0,f.kin[k]||0].join('-');
  if(key===appearance)return;
  model??=stage(canvas);
  const demo=user.look.slice();demo[32]=k;demo[51]=stageIndex;
  model.front();model.dress(-1,demo,petFrame(k,stageIndex),false,f.mastery[k],f.kin[k]);
  appearance=key
 }
 function gardenGoal(count){
  if(count===floors.length)return 'Hành trình\u00a0›';
  return f.harvests<floors[count]?pointsText(f,floors[count])+' ›':'Xem cách mở tầng '+(count+1)+' ›'
 }
 // Retain only one grid. Index, row, pot finish, level and unlock changes
 // are part of the markup. tick() refreshes crop and countdown data.
 let savedBeds;
 function garden(){
  const level=levelOf(id),count=tiers(f);
  // An empty locked island must not scroll the only usable plots out of view.
  const rows=floors.slice(0,count+(count>1?1:0)).map((limit,n)=>{
   const locked=n>=count;
   const cells=locked?'':Array.from({length:3},(_,j)=>{
    const i=currentRow(n)+j,pot=f.pots[potKey(f,i)];
    return '<button data-farm="plot" data-index="'+i+'"><i style="'+potStyle(n,pot)+'"></i><b></b><span></span></button>'
   }).join('');
   const total=tierRows(f,n),row=rowsShown[n];
   const more=total>1?'<button class="extraRow" data-farm="row" data-index="'+n+'" aria-label="Hàng '+(row+1)+' trên '+total+' · Chuyển hàng">'+(row+1)+'/'+total+' ›</button>':'';
   const title=(n+1)+' · '+terraces[n][0]+(f.improved.includes(n)?' ✦':'');
   const cold=typeof IntersectionObserver!=='undefined'&&Math.abs(n-view.altitude)>2;
   return '<section class="cloudRow'+(locked?' sleeping':'')+(cold?' outOfView':'')+'" data-floor="'+n+'">'+
    button('floor',title+(locked?' · '+(limit>f.harvests?pointsText(f,limit):'Xem nhiệm vụ'):' ›'),n,false,'floorName')+more+cells+'</section>'
  }).reverse();
  const arrow=(n,title)=>'<button class="stepTier" data-farm="stepTier" data-index="'+n+'" aria-label="'+title+'">'+glyph(n>0?'up':'down')+'</button>';
  const stops=count>1?'<div class="lift" aria-label="Chọn tầng">'+arrow(1,'Lên tầng')+
   floors.slice(0,count).map((_,n)=>button('lift',n+1,n,false,'stop')).reverse().join('')+arrow(-1,'Xuống tầng')+'</div>':'';
  const boostTotal=(f.boosts||[]).reduce((a,b)=>a+b,0),fast=f.plots.length>=quickHarvestMin;
  const tool=(op,icon,label,off=false,cls='',badge='')=>button(op,glyph(icon)+'<span>'+label+'</span><b'+(badge?'':' hidden')+'>'+badge+'</b>',0,off,cls);
  const skills=(level>=4?tool('plantAll','plantAll','Gieo hết',!f.plots.includes(null)):'')+
   (fast?tool('waterAll','water','Tưới hết',true)+tool('collect','collect','Thu nhanh',true,'gold'):'')+
   (level>=10?tool('replant','swap','Tự gieo',false,f.replant?'replantOn':'',f.replant?'Bật':'Tắt'):'')+
   tool('boostMenu','boost','Tăng tốc',false,'boostBtn',boostTotal||'');
  const goal=gardenGoal(count);
  const beds='<div class="weather" aria-hidden="true"></div><div class="flight'+(stops?'':' meadow')+'"><div class="grove" tabindex="0" aria-label="Các tầng mây">'+rows.join('')+'</div>'+stops+'</div>';
  if(firstRun())return [beds,'<div class="gardenDock firstPlant"><div class="cropSteps" aria-label="Vụ đầu">'+
   [glyph('plantAll'),glyph('water'),farmIcon(0)].map((icon,i)=>'<div>'+icon+'<span>'+['Gieo','Tưới','Hái'][i]+'</span></div>').join('')+
   '</div><progress max="100" value="0" aria-label="Cây đang lớn"></progress>'+'</div>'];
  const sk=activePetSkill(f);
  const helper=sk?'<button class="helperSkillBar" data-farm="inspect" data-index="'+id+'" aria-label="Trợ thủ '+names[id]+' · '+sk.name+' · '+sk.summary+'">'+icon(id)+'<span><b>'+names[id]+'</b><small>'+sk.summary+'</small></span></button>':'';
  return [beds,'<div class="gardenDock">'+'<div class="forecast">'+(owned(homeward)?button('petBack','‹ '+names[homeward],homeward,false,'petBack'):errand?button('orderBack','‹ '+errand.name,0,false,'petBack'):'')+button('season',climate(serverNow()).name)+'<button class="nextStep" data-farm="jump" role="status"></button></div>'+
   '<div class="farmTools skills">'+skills+'</div>'+
   '<div class="farmTools dockLinks">'+button('journey','<span>'+goal+'</span>')+helper+'</div></div>']
 }
 function drawGarden([markup,dock]){
  if(markup!==savedBeds?.markup){
   page.innerHTML=withIcons(markup+dock);
   savedBeds={markup,weather:$('.weather'),flight:$('.flight')};
   return
  }
  if(savedBeds.flight.parentNode===page)page.lastElementChild.remove();
  else page.replaceChildren(savedBeds.weather,savedBeds.flight);
  page.insertAdjacentHTML('beforeend',withIcons(dock))
 }
 function starterTip(plan,now){
  if(f.nest?.ready<=now)return 'Trứng đã nở · Đón Pet ›';
  if(plan){
   const {plots,missing}=plan;
   if(missing||!plots.length)return (missing?'Cần thêm '+missing+' chỗ':'Thiếu chỗ')+' · Xưởng ›';
   const i=plots[0].i;
   return 'Tầng '+(tierOf(f,i)+1)+' · Hái ngay ›'
  }
  if(f.harvests>=floors[1]){
   if(f.queue.some(j=>j.ready<=now))return 'Xưởng · Nhận món ›';
   const next=f.plots.filter(Boolean).sort((a,b)=>a.ready-b.ready)[0];
   if(next)return crops[next.crop].name+' · Còn '+time(next.ready-now);
   return 'Nâng chậu ›'
  }
  if(!f.plots.some(Boolean))return 'Chạm chậu để gieo';
  if(!f.harvests)return 'Hái lần đầu để mở Xưởng';
  if(!id&&!f.nest)return 'Ấp Bé Mochi miễn phí ›';
  if(f.harvests<gates.deliver)return pointsText(f,gates.deliver)+' mở Giao hàng';
  return pointsText(f,floors[1])+' lên tầng 2'
 }
 const taskLinks=[['Ấp một Pet','Vườn ấp',3],['Nấu một món','Xưởng',1],['Giao một chuyến tàu','Tàu mây',2],['Nhận quà Pet làm việc','Đảo Pet',3]];
 const taskText=n=>pendingTasks(f,n).map(i=>taskLinks[i][0]).join(needsBoth(n)?' và ':' hoặc ');
 function floorHint(n){
  if(n>tiers(f))return 'Mở tầng '+n+' trước';
  return f.harvests<floors[n]?pointsText(f,floors[n]):taskText(n)
 }
 function floorInfo(n){
  const cost=improveCost(n),open=n<tiers(f),improved=f.improved.includes(n);
  const title='Tầng '+(n+1)+' · '+terraces[n][0];
  const next=f.harvests<gates.terrace?pointsText(f,gates.terrace)+' để mở nâng cấp tầng.':improved?'Đã nâng cấp · +'+perks.improved+' phần ăn mỗi '+perkMinutes()+' phút cây lớn.':'';
  const change=improved||f.harvests<gates.terrace?'':versusRows([['Mỗi '+perkMinutes()+' phút cây lớn','Chưa có','+'+perks.improved+' phần ăn']]);
  const rained=f.log.day===day&&f.log.rain;
  const extra=n===4&&open?button('rain',rained?'Đã gọi mưa hôm nay':'Gọi mưa · Chín cả vườn',0,rained||!f.plots.some(p=>p&&p.ready>serverNow()),'gold'):'';
  const pots=open?'<div class="farmTools potTools">'+Array.from({length:3*tierRows(f,n)},(_,j)=>{
   const i=rowStart(f,n,Math.floor(j/3))+j%3;
   const pot=f.pots[potKey(f,i)];
   return button('potInfo','<i aria-hidden="true" style="'+potStyle(n,pot)+'"></i><span>Chậu '+(j+1)+'<small>Cấp '+(1+(pot?.rank||0))+'</small></span>',i)
  }).join('')+'</div>':'';
  const plan=expansionPlan(f,n);
  const extend=!open?'':'<div class="potExpansion"><b>Hạng vườn '+gardenRank(f)+' · '+3*tierRows(f,n)+'/12 chậu</b>'+
   (plan?versusRows([['Số chậu',3*tierRows(f,n),3*(plan.row+1)]])+button('expand',f.harvests<plan.need?pointsText(f,plan.need)+' để mở '+3*(plan.row+1)+' chậu':'+3 chậu · '+plan.cost+' sao',plan.id,!plan.available,'gold'):'')+'</div>';
  dialog(title,extend+seedGift(n)+(n>=2?'<p>'+(n+1)+' tầng · '+seeding.swaps[n-2]+' lượt đổi hạt mỗi ngày</p>':'')+'<div class="terraceArt" data-floor="'+n+'">'+landmark(n)+'</div><p>'+terraces[n][1]+'</p>'+(open?(next?'<p>'+next+'</p>':change):'<p>'+floorHint(n)+'</p>')+pots+extra,'',
   button('dismiss','Đóng')+(open&&!improved&&f.harvests>=gates.terrace?button('improve','Nâng · '+resource('star',cost),n,f.stars<cost,'gold'):''))
 }
 function journey(){
  // The character level opens the stations of a new player, not the garden.
  const stations=paced(user)?[]:[[gates.mill,'Xay nông sản'],[gates.cook,'Công thức, nhiệm vụ và bản đồ Pet'],[gates.deliver,'Giao hàng'],[gates.press,'Máy ép dâu']];
  const marks=[...stations,[floors[1],'Đồi Hoa Đào'],...(paced(user)?[]:[[gates.crate,'Tàu mây']]),[floors[2],'Rừng Lá Thu'],[floors[3],'Suối Băng'],[floors[4],'Vườn Trăng'],
   ...gardenLevels.slice(1).map((n,i)=>[n,'Hạng vườn '+(i+2)+' · Mở thêm hàng chậu']),[gates.widen[4],'Mở rộng Vườn Trăng'],
   ...crops.filter(c=>c.need>floors[1]).map(c=>[c.need,c.name])];
  // Everything that opens at the same score is one goal.
  const goals=[...new Set(marks.map(([n])=>n))].sort((a,b)=>a-b).map(n=>[n,marks.filter(([m])=>m===n).map(([,label])=>label).join(' · ')]);
  const done=[],later=[],count=tiers(f);
  let next='';
  for(const [goal,label] of goals){
   const floor=floors.indexOf(goal);
   const met=f.harvests>=goal&&floor<count&&(goal!==gates.widen[4]||count===floors.length);
   if(met||next){
    const task=taskText(floor),extra=task?' · '+task:'';
    (met?done:later).push('<li><b>'+(met?'✓':points(goal))+'</b><span>'+label+
     (met?'':'<small>'+points(goal)+' điểm vườn'+extra+'</small>')+'</span></li>');
    continue
   }
   const need=Math.max(0,goal-f.harvests),ways=[];
   const route=(i,action,name,icon)=>ways.push(button('journeyLink',farmIcon(icon)+'<span>'+name+
    '<small>'+action+'</small></span><b aria-hidden="true">›</b>',i));
   for(const i of pendingTasks(f,floor))route(i,...taskLinks[i]);
   const artIndex=floor>=0?floor:Math.max(0,count-1);
   const caption=(ways.length===1?'Làm nốt 1 việc':needsBoth(floor)?'Làm cả 2 việc':'Chọn 1 việc')+' để lên tầng '+(floor+1);
   next='<div class="journeyNow"><section class="nextGoal" data-floor="'+artIndex+'">'+
    '<div class="goalHero"><div><small>'+(floor>0?'Tầng '+(floor+1):'Mốc '+points(goal)+' điểm vườn')+'</small><h3>'+label+'</h3></div><div class="terraceArt"></div></div>'+
    '<div class="goalCount"><b>'+(need?pointsText(f,goal):'✓ Đủ điểm vườn')+'</b><span>'+points(Math.min(f.harvests,goal))+' / '+points(goal)+'</span></div>'+
    '<progress aria-label="Điểm vườn" value="'+(goal-pointsLeft(f,goal))+'" max="'+goal+'"></progress></section>'+
    (ways.length?'<div class="goalWays"><h3>'+caption+'</h3>'+ways.join('')+'</div>':'')+'</div>'
  }
  const list=(title,rows)=>rows.length?'<details><summary>'+title+'</summary><ul>'+rows.join('')+'</ul></details>':'';
  dialog('Hành trình lên mây','<div class="journeyBody">'+(next||'<div class="journeyNow"><h3>Đã mở tất cả các mốc!</h3></div>')+
   '<div class="journeyHistory"><div class="journeyStats"><b>Hạng vườn '+gardenRank(f)+'</b><span>'+points(f.harvests)+' điểm vườn</span></div>'+button('score','Cách kiếm điểm vườn ›',0,false,'scoreLink')+
   list('Mốc tiếp theo · '+later.length,later)+list('Đã mở '+done.length+'/'+goals.length,done)+'</div></div>','',
   button('dismiss','Quay lại')+(unlocked(4)?button('toQuests','Nhiệm vụ',0,false,'gold'):''))
 }
 // How garden points are earned. The numbers come from the same tables that
 // pay them, so this page cannot drift from the rule in farm.js.
 function scoreGuide(){
  const pay=i=>'<span'+(crops[i].need>f.harvests?' class="far"':'')+'>'+art(i)+'<b>'+crops[i].name+'</b><strong>+'+points(crops[i].points)+'</strong><small>'+
   (crops[i].need>f.harvests?'Mở ở '+points(crops[i].need):span(crops[i].seconds*1000))+'</small></span>';
  dialog('Cách kiếm điểm vườn','<div class="scoreGuide">'+
   '<div class="scoreNow"><b>'+points(f.harvests)+' điểm vườn</b></div>'+
   '<ol><li><b>Hái cây chín.</b> Mỗi giống có số điểm riêng. Có bao nhiêu điểm thì một chậu vẫn cho từng đó điểm.</li>'+
   '<li><b>Giúp bạn bè.</b> Tưới giúp hoặc tặng thức ăn khi ghé thăm: +'+points(helping.points)+' điểm mỗi bạn, tối đa '+helping.friends+' bạn mỗi ngày. Hôm nay còn '+helpsLeft(f,serverNow())+'.</li></ol>'+
   '<h3>Điểm cho mỗi chậu</h3><div class="scoreCrops">'+sortedSeeds.map(pay).join('')+'</div>'+
   '<p>Tưới nước và nâng chậu giúp cây chín sớm hơn, điểm giữ nguyên. Điểm mở tầng mây, giống cây, công thức, đơn tàu và trứng Pet, không bị trừ khi dùng.</p></div>','',
   button('journey','Mốc mở khóa')+button('dismiss','Đóng',0,false,'gold'))
 }
 function potInfo(i){
  const pot=f.pots[potKey(f,i)]||{},{rank=0}=pot,n=tierOf(f,i);
  const potLook=level=>({name:'Cấp '+(level+1),picture:'<i class="potPreview" aria-hidden="true" style="'+potStyle(n,{...pot,rank:level})+'"></i>'});
  dialog(terraces[n][0]+' · Chậu '+(i%3+1+3*rowOf(f,i)),
   (rank===3?'<div class="versus solo"><figure class="now">'+potLook(rank).picture+'<b>Cấp 4 · Cao nhất</b></figure></div><p>Cây chín nhanh hơn '+rank*grow.pot+'%</p>':
    versus(potLook(rank),potLook(rank+1),[['Cây chín nhanh hơn',rank*grow.pot+'%',(rank+1)*grow.pot+'%']]))+
   '<div class="farmTools">'+button('style','Đổi kiểu · Miễn phí',i)+button('pot',rank===3?'Đã tối đa':'Nâng cấp · '+resource('star',grow.potCost[rank]),i,rank>=3||f.stars<grow.potCost[rank],'gold')+'</div>','',button('dismiss','Xong'))
 }
 function stationUpgrade(i){
  const isOven=i===1,rank=isOven?f.oven:f.barn,max=isOven?3:6,cost=isOven?costOfOven(f):costOfBarn(f);
  const rows=isOven?[['Món nấu cùng lúc',oven.slots+rank,oven.slots+rank+1]]:[['Chỗ để nông sản',capacity(f),capacity(f)+store.perBarn],[resource('food','')+' chứa được',larder(f),larder(f)+store.larderBarn]];
  return '<article class="stationRank"><div><b>'+(isOven?'Lò':'Kho')+' cấp '+(rank+1)+(isOven?' · '+f.queue.length+'/'+(oven.slots+rank):'')+(rank===max?' · Cao nhất':' '+arrow+' cấp '+(rank+2))+'</b>'+(rank===max?'':versusRows(rows))+'</div>'+
   (rank===max?'':button(isOven?'oven':'upgrade',f.harvests<gates.deliver?pointsText(f,gates.deliver):'Nâng · '+resource('star',cost),0,f.harvests<gates.deliver||f.stars<cost))+'</article>'
 }
 function pantry(){
  const dishes=f.goods.map((v,i)=>v?button('serve',recipes[i].name+' × '+v+'<small>Đổi lấy '+recipes[i].food+' phần ăn</small>',i,!fitsLarder(f,recipes[i].food)):'').join('');
  return dishes?'<h3>Thành phẩm</h3><div class="farmStock">'+dishes+'</div>'+button('dispatch','Gửi tàu ›'):''
 }
 function pinButton(kind,i){
  const pin=pinned(f,user.farmPin);
  const marked=pin?.kind===kind&&pin.index===i;
  const label=(marked?'Bỏ ghim':'Ghim')+(kind==='recipe'?' '+recipes[i].name:' đơn');
  return '<button data-farm="'+(kind==='recipe'?'pinRecipe':'pinOrder')+'" data-index="'+i+'" class="farmPin" aria-pressed="'+marked+'" aria-label="'+label+'" title="'+label+'">'+glyph('flag')+'<span>'+(marked?'Bỏ ghim':'Ghim')+'</span></button>'
 }
 const step=(op,i,sign,label,off)=>'<button data-farm="'+op+'" data-index="'+i+'" aria-label="'+label+'"'+(off?' disabled':'')+'>'+sign+'</button>';
 const stepper=(i,n,most)=>step('millLess',i,'−','Bớt một mẻ',n<2)+
  button('millAll','Xay '+n+' mẻ<small>+'+n*crops[i].food+' phần ăn</small>',i)+
  step('millMore',i,'+','Thêm một mẻ',n>=most);
 function workshop(){
  if(f.harvests&&f.harvests<gates.cook&&newKeeper()&&stored(f)===f.stock[0]&&!f.queue.length&&!f.goods.some(Boolean)){
   const action=f.stock[0]?button('tab','Đến Đảo Pet',3,false,'gold')+(f.stock[0]<crops[0].mill?'':button('mill','Xay cám',0)):
    button('tab','Về trồng cây',0,false,'gold');
   return '<section class="firstMill"><h2>Xưởng cám</h2><div class="lessonPath">'+art(0)+'<b>›</b>'+farmIcon(1)+'<b>›</b>'+art('food')+'</div>'+action+
    '<p class="workHint">'+pointsText(f,gates.cook)+' để mở Công thức</p></section>'
  }
  const max=oven.slots+f.oven;
  const bar=f.harvests<gates.cook?'<p class="workHint">'+pointsText(f,gates.cook)+' để mở Công thức</p>':
   '<div class="farmTools bench segments">'+['Kho','Công thức','Máy ép'].map((name,i)=>button('bench',name,i,false,bench===i?'gold':'')).join('')+'</div>';
  const queue=f.queue.length?'<div class="jobLine">'+f.queue.map(q=>'<span>'+recipes[q.index].name+' '+timer(q.ready,'Xong')+'</span>').join('')+button('take','Nhận món',0,false,'gold')+'</div>':'';
  if(bench===2)return bar+'<h3>Xưởng mật dâu</h3><p class="recipeLine">'+cropTag(1)+' + '+cropTag(0)+' → '+syrupFood+' phần ăn và '+resource('honey',1)+'</p>'+
   (!f.pressBuilt?button('millBuild',f.harvests<gates.press?'Xây ở '+points(gates.press)+' điểm vườn':'Xây máy ép '+resource('star',press.build),0,f.harvests<gates.press||f.stars<press.build,'gold'):
   '<article class="stationRank"><div><b>Máy ép · Cấp '+(f.pressRank+1)+(pressCost(f)?' '+arrow+' cấp '+(f.pressRank+2):' · Cao nhất')+'</b>'+(pressCost(f)?versusRows([['Mỗi mẻ',span(pressSeconds(f)*1000),span(pressSeconds({...f,pressRank:f.pressRank+1})*1000)],['Nước cốt mỗi mẻ',press.juice[f.pressRank],press.juice[f.pressRank+1]]]):'<p>'+span(pressSeconds(f)*1000)+' · '+press.juice[f.pressRank]+' nước cốt mỗi mẻ</p>')+'</div>'+
    (pressCost(f)?button('pressUpgrade','Nâng · '+resource('star',pressCost(f)),f.pressRank+1,!!f.press||f.stars<pressCost(f)):'Tối đa')+'</article>'+
   '<article>'+ingredient(1,press.berries)+(f.press?button('bottle',timer(f.press,'Nhận nước cốt'),0,false,'gold'):button('press','Ép · '+span(pressSeconds(f)*1000),0,f.stock[1]<press.berries))+'</article>'+
   '<article><div>Nước cốt '+f.pulp+'/1 · '+ingredient(0,press.carrots)+'</div>'+button('syrup','Nấu mật',0,!f.pulp||f.stock[0]<press.carrots)+'</article><p>Còn '+resource('honey',f.nectar)+' · Cá ăn mật nhận thêm 3 ngọc.</p>');
  if(!bench){
   const pin=pinned(f,user.farmPin),reserved=new Map(pin?.uses);
   const stock=sortedSeeds.filter(i=>f.stock[i]).sort((a,b)=>Number(reserved.has(a))-Number(reserved.has(b)));
   const shown=stockAll?stock:stock.slice(0,6),room=larder(f)-f.food;
   const mills=shown.map(i=>{
    const keep=reserved.get(i)||0,{name,food,mill,unit}=crops[i],most=Math.floor((f.stock[i]-keep)/mill),loads=Math.min(most,Math.floor(room/food));
    return '<article class="stockItem'+(keep?' forOrder':'')+'" title="'+name+'">'+art(i)+'<div><b>'+unseen(name+' ')+'×\u00a0'+f.stock[i]+'</b><small>'+(keep?'Đơn cần '+keep+' · ':'')+(room<food?'Kho phần ăn hết chỗ':most&&loads<2?'Đủ xay '+most+' mẻ':(most?'':'Cần ')+mill+' '+unit+' một mẻ')+'</small></div>'+
     '<div class="stockActs">'+(loads>1?stepper(i,Math.min(loads,batchPick.get(i)??loads),loads):
      button(loads?'millAll':'mill','Xay '+millRate(crops[i]),i,room<food||f.stock[i]<mill))+'</div></article>'
   }).join('');
   const trades='<section class="foodExchange"><h3>Kho thức ăn '+f.food+'/'+larder(f)+(room?'':' · Đầy')+'</h3>'+(room?'':'<p class="heldFood">Phần ăn tặng thêm khi hái cây không vào được kho đầy. Các quà khác được giữ lại.</p>')+(heldFood(f)?'<p class="heldFood">'+heldFood(f)+' phần đang chờ. Kho có chỗ là tự vào.</p>':'')+'<div class="farmTools">'+
    foodTrades.map((d,i)=>button('tradeFood','<b>'+d.label+'</b><small>'+d.food+' phần</small>',i,f.food<d.food)).join('')+
    button('seedFood','<b>+'+seedFoodYield+' phần</b><small>1 hạt · Có '+f.seeds+'</small>',0,!f.seeds||room<seedFoodYield)+'</div></section>';
   return bar+queue+'<div class="stockHead"><h3>Kho '+stored(f)+'/'+capacity(f)+'</h3>'+progress(stored(f),capacity(f))+'</div>'+
    (pin?'<p class="workHint">'+pin.name+' · '+pin.hint+'</p>':'')+
    (stock.length?'<div class="farmStock">'+mills+'</div>':'<p class="workHint">Kho trống · Hái nông sản để xay thành phần ăn.</p>'+button('tab','Về trồng cây',0,false,'gold'))+
    (stock.length>6?button('stockAll',stockAll?'Thu gọn':'Xem thêm '+(stock.length-6)+' loại'):'')+
    pantry()+trades+(f.harvests>=gates.deliver?stationUpgrade(0):'')
  }
  const helperSkill=activePetSkill(f);
  return '<div class="ovenRail">'+bar+(f.harvests>=gates.deliver?stationUpgrade(1):'')+'</div>'+queue+'<div class="recipeGrid">'+recipes.map((recipe,i)=>({...recipe,i})).filter(r=>r.need<=f.harvests)
   .sort((a,b)=>Number(enough(f,b.uses))-Number(enough(f,a.uses)))
   .map((recipe)=>'<article><b>'+recipe.name+' · '+span(cookSeconds(recipe,levelOf(id),helperSkill)*1000)+'</b><div class="uses">'+needs(recipe.uses)+'</div>'+pinButton('recipe',recipe.i)+button('cook',recipe.i?'Làm · Cất kho':'Nấu +'+recipe.food+' phần',recipe.i,!enough(f,recipe.uses)||f.queue.length>=max)+'</article>').join('')+'</div>'
 }
 function dock(){
  if(!open('cargo')&&!f.cargo)return '<p>'+lockText('cargo')+'.</p>';
  if(f.harvests<gates.crate)return '<p>'+pointsText(f,gates.crate)+' để mở Tàu mây.</p>';
  const helperSkill=activePetSkill(f);
  const parcels=shipments.map((pair,i)=>pair.every(k=>recipes[k].need<=f.harvests)?
   '<article><div><b>'+pair.map(k=>recipes[k].name+' × '+f.goods[k]).join(' + ')+'</b><small>Gửi mỗi món 1 · +'+trade.pearls[i]+' ngọc · +'+orderStars(trade.crate[i],helperSkill)+' sao</small></div>'+
   button('crate','Gửi ngay',i,pair.some(k=>!f.goods[k]),'gold')+'</article>':'').join('');
  const current=f.cargo;
  const cards=freight.map((order,i)=>{
   if(current&&current.index!==i)return '';
   const locked=order.need>f.harvests;
   if(locked)return '<p>'+order.name+' · Mở ở '+points(order.need)+' điểm vườn</p>';
   const n=current?.step||0,stage=order.steps[n],waiting=current?.ready>serverNow();
   const active=waiting?n-1:n;
   const label=stage?stage.name+' · '+time(stage.seconds*1000):'Gửi hàng';
   const ready=!stage||enough(f,stage.uses);
   return '<section class="cargoCard"><b>'+order.name+'</b><div class="cargoRoute">'+
    [...order.steps.map(s=>s.name),'Gửi hàng'].map((name,j)=>'<span class="'+(j===active?'current':'')+'">'+(j<active?'✓ ':j+1+'. ')+name+'</span>').join('')+
    '</div>'+(stage?(waiting?'<small>Bước tiếp theo</small>':'')+'<div class="uses">'+needs(stage.uses)+'</div>':'')+
    '<p>'+resource('star',orderStars(order.stars,helperSkill))+' · '+resource('pearl',order.pearls)+(order.seeds?' · '+resource('seed',order.seeds):'')+' · '+resource('coin',trade.boat)+' · '+heroExp(exp.cargo)+'</p>'+
    button('cargo',waiting?timer(current.ready,label):label,i,waiting||!ready,'gold')+'</section>'
  });
  return '<h3>Tàu mây · '+f.cargoCount+' chuyến</h3><p class="cargoHelp">'+(current?'Hàng chờ tại bến khi bạn rời game.':'Chọn một đơn. Mỗi công đoạn chỉ dùng nguyên liệu khi bắt đầu.')+'</p>'+cards.join('')+(parcels?'<h3>Kiện hàng từ lò bánh</h3>'+parcels:'')
 }
 let shipping=false;
 function market(){
  const v=visitor(f,serverNow());
  if(f.harvests<gates.deliver)return '<div class="lockedPort">'+farmIcon(2)+'<h3>Chuyến hàng đầu tiên</h3><p>'+pointsText(f,gates.deliver)+' để mở bến giao hàng và nâng cấp kho, lò.</p>'+progress(f.harvests,gates.deliver)+button('tab','Về gieo hạt',0,false,'gold')+'</div>';
  const bar=f.harvests<gates.crate||!open('cargo')&&!f.cargo?'':'<div class="farmTools segments">'+button('port','Đơn vườn',0,false,!shipping?'gold':'')+
   button('port','Tàu mây'+(f.cargo?' · '+timer(f.cargo.ready,'Sẵn sàng',true):''),1,false,shipping?'gold':'')+'</div>';
  if(shipping&&(open('cargo')||f.cargo))return bar+dock();
  const helperSkill=activePetSkill(f);
  const guestBonus=orderStars(0,helperSkill);
  // Leads to the pot that already grows this crop, or to an empty one.
  const search=k=>'data-farm="'+(missing(k)?'cultivar':'grow')+'" data-find data-index="'+k+'"';
  let first=true;
  function card(name,uses,price,i,guest=false){
   const ok=enough(f,uses),done=guest&&v.done,main=ok&&!done&&first;
   if(main)first=false;
   const goods=uses.map(([k,n])=>{
    const have=f.stock[k],short=have<n,label=crops[k].name+' '+have+'/'+n;
    const content=art(k)+'<span>Có '+have+' · Cần '+n+'</span>';
    return short&&!done?'<button '+search(k)+' title="'+label+'" aria-label="'+label+' · Tìm">'+content+' ›</button>':'<span title="'+label+'">'+content+'</span>'
   }).join('');
   const lack=uses.find(([k,n])=>f.stock[k]<n);
   return '<article class="orderCard'+(ok&&!done?' payable':'')+'"'+(guest?' data-turn="'+i+'"':'')+' data-name="'+name+'"><b>'+name+(guest?'<small>Còn '+timer(v.ready,'Hết giờ')+'</small>':'')+'</b>'+
    (!guest?pinButton('order',i):'')+'<div class="orderGoods">'+goods+'</div><small>'+price+'</small>'+
    (lack&&!done?'<button class="findGoods" '+search(lack[0])+'>Tìm nguyên liệu</button>':button(guest?'customer':'deliver',done?'Đã giao':'Giao',i,done,main?'gold':''))+'</article>'
  }
  return bar+'<div class="orderList">'+card(v.name,v.uses,(guestBonus?resource('star',guestBonus)+' · ':'')+v.gold+' vàng · '+heroExp(exp.guest),v.turn,true)+
   orders(f).map(([name,uses,stars],i)=>card(name,uses,resource('star',orderStars(stars,helperSkill))+' · '+resource('coin',orderGold(stars))+' · '+heroExp(exp.order(stars)),i)).join('')+'</div>'+
   '<details class="pastGoals"><summary>Nâng kho và lò</summary>'+stationUpgrade(0)+stationUpgrade(1)+'</details>'
 }
 function eggInfo(e){
  if(f.nest?.index===e.pet-1)return 'Đã ấp · Chờ đón Pet';
  const goals=trialProgress(f,e.pet);
  const check=(name,n,goal)=>name+' '+points(Math.min(n,goal))+'/'+points(goal)+(n>=goal?' ✓':'');
  const parts=[e.need?check('Điểm vườn',f.harvests,e.need):'Trứng đầu tiên'];
  if(parentsNeeded(e).length)parts.push(e.parents.map(k=>check(names[k]+' cấp',levelOf(k),e.level)).join(' + '));
  for(const m of goals)parts.push(check(m.label,m.value,m.goal));
  if(e.stars)parts.push(check('Sao',f.stars,e.stars));
  parts.push(span(e.seconds*1000));
  return parts.join(' · ')
 }
 function comparison(k,from,to){
  return '<span>'+portrait(k,from)+'<small>Trước</small></span><b>→</b><span>'+portrait(k,to)+'<small>Sau</small></span>'
 }
 function portrait(k,grade=evolution(user,k),rank=f.mastery[k]||0){
  if(!owned(k))return '';
  const position=portraitPosition(k);
  // The atlas already contains exactly this model at its starting stage.
  if(!grade&&!rank&&!f.kin[k])return '<canvas class="resident staticPet" style="background-position:'+position+'" aria-hidden="true" width="100" height="100"></canvas>';
  return '<canvas class="resident" style="background-position:'+position+'" aria-hidden="true" width="200" height="200" data-portrait="'+k+'-'+grade+'-'+rank+'-'+(f.kin[k]||0)+'"></canvas>'
 }
 const placeStyle=i=>' style="--left:'+(i%2*100)+'%;--top:'+(i>1?100:0)+'%" data-land="'+i+'"';
 const petState=k=>owned(k)?(f.awakened.includes(k)?'✦ Thức tỉnh':'Cấp '+levelOf(k)):
  f.nest?.index===k-1?timer(f.nest.ready,'Đón pet'):canBreed(f,eggs[k-1])?'Có thể ấp':'Chưa nở';
 const incubate=(e,i,main=true)=>button('breed',f.nest?'Đang ấp':e.stars?'Ấp · '+resource('star',e.stars):'Ấp miễn phí',i,!canBreed(f,e),main?'gold':'');
 function upgradeIsland(){
  const status=islandStatus(f,zone),{rank,top,cost,canUpgrade,stars}=status;
  // The next look is ready by the time the button is pressed.
  if(canUpgrade)fetchIsland(zone,rank+1,[],user.graphics);
  dialog(habitats[zone].name+' · Cấp '+rank,islandSheet(f,zone,status,islandPerk(zone)),'',
   button('dismiss','Đóng')+(stars?button('pickup','Thu '+resource('star',stars),zone,false,'gold'):'')+
   (top?'':button('buildIsland','Nâng · '+resource('star',cost),zone,!canUpgrade,'gold')))
 }
 // What the words of the pet islands mean and where to earn each thing.
 function words(open){
  dialog('Sổ giải thích','<div class="petWords">'+glossary(f,open)+'</div>','',button('dismiss','Đóng',0,false,'gold'));
  const book=popup.querySelector('.petWords');
  book.querySelector('[open]')?.scrollIntoView({block:'nearest'});
  // The entry above closes as this one opens, which moves it out of view.
  book.addEventListener('toggle',e=>{if(e.target.open)e.target.scrollIntoView({block:'start'})},true)
 }
 function wordGo(place){
  popup.close();persistGuide();
  if(place==='orders'||place==='mill'||place==='quests'){
   const to={mill:1,orders:2,quests:4}[place];
   if(!unlocked(to)){notice(lockReason(to));return}
   shipping=false;if(place==='mill')bench=0;
   go(to);return
  }
  if(!unlocked(3)){notice(lockReason(3));return}
  section=place==='eggs'?0:place==='trips'&&hasTrip()?2:3;zone=-1;go(3)
 }
 const tabJob=afterPaint(),mountJob=afterPaint(),selectionJob=afterPaint();
 let cancelOuting,cameraRestore,pendingOuting,restoreMap,lastIsland=-1,zoomed=false,selected=0,activityPet=0,caring=false,pasture,warmup,mounted;
 // Fetch the prepared ground and residents ahead of the tap that opens them.
 function fetchZone(area){
  if(!(area>=0)||!f.layout[area])return;
  fetchIsland(area,islandStatus(f,area).rank,f.layout[area].filter(p=>p!==f.trip?.id).map(p=>[p,evolution(user,p),f.mastery[p]||0,f.kin[p]||0]),user.graphics)
 }
 function mountIsland(el){
  selectionJob.cancel();mountJob.cancel();
  const show=()=>{
   if(closed||!el?.isConnected)return;
   mounted=el;
   pasture.show(el,selected,false,f.builds[zone],caring);
   if(cameraRestore){pasture.restoreCamera(cameraRestore);cameraRestore=null}
   const plan=popup.querySelector('.siteMap canvas');
   if(plan)pasture.blueprint(plan);
   if(pendingOuting?.isConnected&&caring&&selected===+pendingOuting.dataset.index)pendingOuting.click();
   pendingOuting=null
  };
  if(el&&mounted===el){show();return}
  if(mounted)pasture.show(null);
  mounted=null;
  if(!el)return;
  fetchZone(zone);
  el.setAttribute('aria-busy','true');
  el.setAttribute('data-arriving','');
  previewIsland(el,!!cameraRestore);
  if(!el.querySelector('.petWorld')){
   const stage=document.createElement('div');stage.className='petWorld';
   stage.append(...el.querySelectorAll('.wanderer'));el.prepend(stage)
  }
  mountJob.run(()=>{
   if(closed||!el.isConnected)return;
   if(pasture)show();
   else{pasture=habitatScene(user);mountJob.run(show)}
  })
 }
 // A quick tap should never queue behind a speculative WebGL context.
 // Only warm a map the player has paused on. Keep shader compilation and
 // the first pet rig in separate idle callbacks.
 function cancelWarmup(){
  if(!warmup)return;
  clearTimeout(warmup.timer);
  if(warmup.idle!=null)window.cancelIdleCallback?.(warmup.idle);
  warmup=null
 }
 function warmMap(){
  if(pasture||warmup||document.hidden)return;
  const steps=[
   ()=>{warmPreviews();pasture=habitatScene(user)},
   ()=>pasture.warm(),
   ()=>{
    const area=lastIsland<0?0:lastIsland;
    const first=f.homes[area][0]?.id||(f.layout[area].includes(id)?id:f.layout[area][0]);
    if(first&&first!==f.trip?.id)pasture.prime(first,evolution(user,first),f.mastery[first]||0,f.kin[first]||0)
   }
  ];
  function schedule(){
   if(window.requestIdleCallback)warmup.idle=requestIdleCallback(next);
   else warmup.timer=setTimeout(next,80)
  }
  function next(){
   if(!warmup||closed||document.hidden||!$('.mapWindow')){cancelWarmup();return}
   if(popup.open||root.matches(':active')||navigator.scheduling?.isInputPending?.()){warmup.timer=setTimeout(schedule,180);return}
   steps.shift()();
   if(steps.length)schedule();else warmup=null
  }
  // Shaders link inside the driver, so phones also start them here in idle
  // time instead of on the tap. Without idle callbacks prepare the surface only.
  if(simple&&!window.requestIdleCallback)steps.length=1;
  warmup={timer:setTimeout(schedule,simple?750:360)}
 }
 const position={x:.5,y:.5};
 let building=0,fromSlot=-1,plotPin=null;
 function siteMap(list,limit){
  const pin=point=>'left:'+(50+point.x*50)+'%;top:'+(50+point.z*50)+'%';
  const old=list.find(b=>b.slot===fromSlot);
  const selectedPoint=plotPin||(old&&locationOf(old));
  const available=plotPin&&siteOpen(list,plotPin,fromSlot);
  const points=list.map(b=>'<span class="'+(b===old?'origin':'')+'" style="'+pin(locationOf(b))+'">'+(b.slot+1)+'</span>').join('');
  const next=old?.slot??Array.from({length:limit},(_,i)=>i).find(slot=>!list.some(b=>b.slot===slot));
  if(next==null)return '<p>Đảo đã đầy. Chọn công trình để dời.</p>';
  return '<div class="siteEditor">'+
   button('pin','<canvas width="620" height="320"></canvas>'+points+(selectedPoint?'<b style="'+pin(selectedPoint)+'">'+(available?'✓':'×')+'</b>':''),0,false,'siteMap')+
   button('confirmSite',available?(old?'Dời đến đây':'Xây tại đây · '+resource('pearl',furnitureCost(building),true)):plotPin?'Quá gần bờ hoặc công trình khác':'Chạm sơ đồ để đặt vị trí',next,!available,'gold')+'</div>'
 }
 const structures=['Nhà riêng','Thác nước','Hang đá','Đèn sao'];
 function construction(){
  const working=f.homes[zone].length>0;
  const list=f.builds[zone],limit=islandStatus(f,zone).slots,pearls=user.aquarium?.pearls||0;
  const hasHouse=[...list,...f.vault[zone]].some(b=>b.pet===selected);
  const moving=fromSlot>=0;
  const price=furnitureCost(building);
  // A private house that the pearls do not cover yet becomes a goal.
  const wanted=!building&&!hasHouse&&!moving&&owned(selected),saving=wanted&&pearls<price&&list.length<limit;
  const goal=wanted?homeGoal(user):null,pinnedHome=goal?.pet===selected?goal:null;
  const target=list.find(b=>b.slot===fromSlot);
  const upgrade=target&&improveBuilding(target);
  const details=target?'<div class="nextRank"><b>'+structures[target.kind]+' · Cấp '+target.rank+'</b><p>'+buildBonus(target.kind,target.rank)+' mỗi lần làm việc</p>'+
   (upgrade?versusRows([['Cấp',target.rank,target.rank+1],['Mỗi lần làm việc',buildBonus(target.kind,target.rank),buildBonus(target.kind,target.rank+1)]])+button('upgradeBuild','Nâng · '+resource('pearl',upgrade,true),fromSlot,pearls<upgrade||working,'gold'):'Đã nâng tối đa')+'</div>':'';
  const message=working?'Nhận hết quà của các Pet trên đảo trước khi xây hoặc nâng cấp.':moving?'Chạm sơ đồ hoặc ô trống để dời miễn phí.':
   !building&&hasHouse?'Pet đã có nhà. Chọn công trình khác hoặc di chuyển nhà.':
   saving?(pinnedHome?'Chạm ô trống khác để đổi chỗ.':'Chạm ô trống để ghim nhà ở đó.'):
   pearls<price?'Cho cá ăn để kiếm thêm '+resource('pearl',price-pearls)+'.':'Chạm sơ đồ hoặc ô trống để xây '+structures[building]+' với '+money(price)+' ngọc.';
  const slots=Array.from({length:limit},(_,i)=>{
   const item=list.find(b=>b.slot===i);
   const label=item?item.kind?structures[item.kind]:names[item.pet]:'Trống';
   return button('lot','<small>Ô '+(i+1)+'</small>'+label+(item?' · C'+item.rank:''),i,!item&&(working&&!saving||!moving&&(pearls<price&&!saving||!building&&hasHouse)),i===fromSlot||!item&&pinnedHome?.slot===i?'gold':'')
  });
  const custom=!!target||pearls>=price&&(building||!hasHouse);
  const bonus='+'+builds.bonus[0]+' sao mỗi ca';
  const goalCard=!(saving||pinnedHome)?'':'<div class="houseGoal"><b>'+icon(selected)+'Nhà của '+names[selected]+'</b>'+progress(Math.min(pearls,price),price)+
   '<small>'+money(Math.min(pearls,price))+'/'+money(price)+' ngọc'+(pinnedHome?' · Ô '+(pinnedHome.slot+1):'')+' · '+bonus+'</small>'+
   (!pinnedHome?button('pinHome','⚑ Ghim mục tiêu này',selected,false,'gold'):
    pearls<price?'<div class="acts">'+button('reefHome','Đến San Hô kiếm '+money(price-pearls)+' ngọc',0,false,'gold')+button('dropHome','Bỏ ghim')+'</div>':
    button('lot','Xây ở ô '+(pinnedHome.slot+1)+' · '+resource('pearl',price),pinnedHome.slot,working,'gold'))+'</div>';
  dialog('Xây đảo · '+resource('pearl',pearls,true),'<div class="buildPanel"><section><p>'+(goalCard?'':'Nhà riêng cho '+names[selected]+' · '+bonus+'. ')+'Đảo cấp '+islandStatus(f,zone).rank+' có '+limit+' ô, nhiều nhất là '+Math.max(...lodging.slots)+' ô.</p>'+goalCard+
   '<div class="lots types">'+structures.map((name,i)=>button('structure',name+' '+resource('pearl',furnitureCost(i)),i,false,i===building&&!moving?'gold':'')).join('')+'</div>'+
   details+(target?button('storeBuild','Cất vào kho',fromSlot,working||f.vault[zone].length>=24):'')+
   (f.vault[zone].length?'<h3>Kho công trình</h3><div class="lots">'+f.vault[zone].map((b,i)=>button('restoreBuild','Đặt '+(b.kind?structures[b.kind]:names[b.pet])+' · C'+b.rank,i,list.length>=limit||working)).join('')+'</div>':'')+'<p>'+message+'</p></section><section>'+(custom&&!working?siteMap(list,limit):'')+'<div class="lots">'+slots.join('')+'</div><p>Chạm công trình để dời, nâng cấp hoặc cất.</p></section></div>','',button('dismiss','Về đảo'))
  const plan=popup.querySelector('.siteMap canvas');
  if(plan&&mounted)pasture.blueprint(plan)
 }
 // One label for each island of the map: prizes, then the stars that wait.
 function isleLabel(i,now=serverNow()){
  const jobs=f.homes[i],{stars,most}=islandStatus(f,i,now),ready=jobs.filter(j=>j.ready<=now).length;
  const income=!stars?'':resource('star',stars>=most?'đầy':stars);
  if(ready)return income?ready+' quà · '+income:'Nhận '+ready+' quà';
  if(!jobs.length)return income&&(stars>=most?'':'+')+income;
  const wait=brief(jobs[0].ready-now);
  return income?income+(stars>=most?'':' · '+wait):(jobs.length>1?jobs.length+' Pet · ':'')+wait
 }
 // The day's outing of an island is still open and a resident can go.
 const outingOpen=i=>f.harvests>=gates.cook&&f.discoveries[i]!==farmDay(serverNow())&&f.layout[i].some(k=>owned(k)&&idle(k));
 // Which pets or stores ask for attention. Each one opens the place to act.
 function alerts(now=serverNow()){
  const hungry=petFilters[1][1],prizes=f.homes.flat().filter(j=>j.ready<=now).length+Number(f.trip?.ready<=now);
  const count=f.hatched.filter(hungry).length,room=larderRoom(f);
  return [count?button('petBook',count+' bé đói',1,false,'alert'):'',prizes?button('petBook',prizes+' quà',3,false,'alert gift'):'',
   heldFood(f)||room<=larder(f)*.1?button('larder',room?'Kho gần đầy':'Kho đầy',0,false,'alert store'):''].join('')
 }
 function habitatList(){
  const chart=habitats.map(({name,pets},i)=>{
   const seen=f.layout[i],label=isleLabel(i);
   const income=islandStatus(f,i),locked=!unlockedIsland(f,i);
   return '<button class="isle'+(locked?' unopened':'')+'" data-farm="homes" data-index="'+i+'" data-rank="'+income.rank+'"'+(lastIsland===i?' aria-current="location"':'')+placeStyle(i)+'>'+
    '<img class="islePreview" draggable="false" alt="" src="art/haven-'+i+'-'+income.rank+'.webp">'+
    (outingOpen(i)?'<i class="outingMark" role="img" aria-label="Còn lượt '+outings[i]+' hôm nay">'+outingMark(i)+'</i>':'')+
    '<span class="isleName">'+name+' <b>'+(locked?'Khóa':seen.length+'/'+pets.length)+'</b></span>'+
    (label?'<span class="postStatus" data-shifts="'+i+'">'+label+'</span>':'')+'</button>'
  }).join('');
  return '<div class="mapWindow" tabindex="0" aria-label="Bản đồ Đảo Pet"><div class="skyChart'+(zoomed?' zoomed':'')+'">'+skyRoute()+chart+
   button('nursery',cloudEgg(f.nest?.index)+'<b>'+(f.nest?timer(f.nest.ready,'Đón Pet',true):'Ấp trứng')+'</b>',0,false,'skyNest')+'</div></div>'+
   '<div class="mapHud"><b>'+f.hatched.length+' / '+eggs.length+' loài</b><div class="alerts" role="group" aria-label="Việc cần làm">'+alerts()+'</div>'+button('zoom',zoomed?'− <span>Thu nhỏ</span>':'＋ <span>Phóng to</span>')+'</div>'
 }
 function careContent(k){
  return careCard(f,k,{name:names[k],level:levelOf(k),zone,helper:id,activityPet,watching:pasture?.watchingPet(),face:icon(k)})
 }
 // Batch taps never spend the goods of the pinned order or recipe.
 const reserved=()=>new Map(pinned(f,user.farmPin)?.uses);
 function zonePage(){
  const {name}=habitats[zone];
  const residents=f.layout[zone],k=selected,l=levelOf(k);
  const rank=islandStatus(f,zone).rank,title='<strong>'+name+'<small>Cấp '+rank+'</small></strong><button class="careGuide" data-farm="careGuide" aria-label="Cách chăm Pet">'+glyph('help')+'</button>';
  const header='<div class="zoneHeading" data-zone="'+zone+'">'+button('back',glyph('back')+'Về')+title+'</div>';
  const slots=residents.filter(p=>p!==f.trip?.id),highlight=caring;
  const resident=p=>'<button aria-pressed="'+(highlight&&p===k)+'" data-farm="resident"';
  const roaming=slots.map(p=>resident(p)+' type="button" aria-label="'+names[p]+'" data-index="'+p+'" data-grade="'+evolution(user,p)+'" data-mastery="'+(f.mastery[p]||0)+'" data-kin="'+(f.kin[p]||0)+'" '+(away(f,p)?'data-busy ':petStage(f,p)?'data-hunger="'+petStage(f,p)+'" ':'')+'class="wanderer'+(highlight&&k===p?' chosen':'')+'"></button>').join('');
  const income=islandStatus(f,zone);
  // Short words for the eye, the whole sentence for a screen reader.
  const islandIcon=({stars,cost})=>stars?'collect':cost?'raise':'isle';
  const act=(op,picture,label,cls='',count=0,spoken='')=>'<button class="'+cls+'" data-farm="'+op+'" data-index="'+zone+'"'+(spoken?' aria-label="'+spoken+'"':'')+'>'+glyph(picture)+'<span>'+label+'</span>'+(count?'<b>'+count+'</b>':'')+'</button>';
  const keep=reserved(),meals=mealPlan(f,zone,keep).length,hungry=mealPlan(f,zone,keep,serverNow(),true).length,shifts=shiftPlan(f,zone,keep).length;
  const goal=homeGoal(user);
  // Batch care starts at two pets. One pet is quicker from its own card.
  const actions='<div class="isleActions">'+(residents.length?act('island',islandIcon(income),income.stars?'Thu '+income.stars+' sao':income.cost?'Nâng đảo':'Xem đảo','income'+(income.stars?' gold':'')+(income.stars&&income.stars>=income.most?' full':'')):'')+
   (l&&(open('build')&&f.harvests>=gates.deliver||f.builds[zone].length)?act('construct','build','Xây đảo','construct'):'')+
   (meals<2?'':hungry?act('feedAll','feed','Cho ăn',income.stars?'':'gold',hungry,'Cho '+hungry+' bé đang đói ăn'):act('feedAll','feed','Ăn thêm','',meals,'Cho '+meals+' bé ăn thêm để lên cấp, xem trước món sẽ dùng'))+
   (shifts>1?act('workAll','work','Giao việc','',shifts,'Giao việc cho '+shifts+' bé đang rảnh'):'')+'</div>'+
   (goal?.area===zone?button('openHome',icon(goal.pet)+'<span>'+(goal.ready?'Đủ ngọc · Xây nhà cho '+names[goal.pet]:'Nhà của '+names[goal.pet])+'</span><b>'+money(goal.pearls)+'/'+money(goal.price)+' ngọc</b>',goal.pet,false,'goalChip'+(goal.ready?' ready':'')):'');
  const view='<div class="clearing" data-rank="'+income.rank+'"'+placeStyle(zone)+'>'+'<div class="islandSky" aria-hidden="true"></div>'+roaming+actions+
    '<div class="orbit cameraTools"><button data-view="tools" aria-label="Góc nhìn 3D" aria-expanded="false">3D</button><button data-view="-.16" aria-label="Thu nhỏ">−</button><button data-view="front" aria-label="Đặt lại góc nhìn">1×</button><button data-view=".16" aria-label="Phóng to">＋</button><button data-view="tiltUp" aria-label="Nhìn cao hơn">▲</button><button data-view="tiltDown" aria-label="Nhìn thấp hơn">▼</button><button data-farm="islandPhoto" aria-label="Chụp ảnh đảo">'+emblem(6)+'</button></div></div>';
  const strip=residents.filter(owned).sort(byGrade).map(p=>{
   const abroad=f.trip?.id===p,job=abroad?f.trip:shiftFor(f,p);
   const name=names[p]+(abroad?' · Thám hiểm tại '+routes[f.trip.index].name:job?' · '+petWork[p]:'');
   const badge=job?'<strong class="tripClock">'+timer(job.ready,'Nhận',true)+'</strong>':hungerTag(f,p);
   const cls=(abroad?'traveling ':job?'working ':'')+(highlight&&k===p?'chosen':'');
   return resident(p)+' aria-label="'+name+'" title="'+name+'" data-grade="'+petGrade(p)+'" data-index="'+p+'" class="'+cls+'">'+
    icon(p)+badge+'</button>'
  }).join('');
  return header+'<div class="zoneLayout">'+view+
   '<div class="zoneWork"><div class="carePanel">'+careContent(k)+'</div><div class="petDock"><div class="residentRail"><div class="residents" aria-label="Chọn Pet">'+strip+'</div></div></div>'+
   // Only a five-colour resident shows it, see .danceCall.
   '<button class="danceCall fiveHue" data-farm="dance">✦ Múa ngũ sắc</button></div></div>'
 }
 const visibleSpecies=()=>[...f.hatched].sort(byGrade);
 const jobOf=k=>f.trip?.id===k?f.trip:shiftFor(f,k);
 const petFilters=[['Tất cả',()=>true],['Đói',k=>!away(f,k)&&petStage(f,k)>0],['Rảnh',k=>idle(k)&&petStage(f,k)<2],['Có quà',k=>jobOf(k)?.ready<=serverNow()],
  // One favourite dish is all that is missing.
  ['Sắp lên cấp',k=>levelOf(k)<levels.length&&mealGain(f,k,traits[k].crop)>=levels[levelOf(k)]-f.fed[k]]];
 function collection(){
  const card=k=>{
   const job=jobOf(k),stage=petStage(f,k),state=job?timer(job.ready,'Có quà'):stage&&!away(f,k)?hungerTag(f,k):k===id?'Trợ thủ':'';
   return '<button class="speciesCard" data-grade="'+petGrade(k)+'" data-farm="inspect" data-index="'+k+'">'+
    portrait(k)+eggName(k,names[k])+'<small>'+petState(k)+(state?' · '+state:'')+'</small></button>'
  };
  if(!f.hatched.length)return '<div class="atlasHeading"><strong>Đã nuôi · 0 loài</strong></div><p>Ấp quả trứng đầu tiên để đón Pet.</p>';
  const list=visibleSpecies().filter(petFilters[petFilter][1]);
  const bar='<div class="petFilters" role="group" aria-label="Lọc Pet">'+petFilters.map(([name,test],i)=>{
   const count=i?f.hatched.filter(test).length:f.hatched.length;
   return '<button data-farm="petFilter" data-index="'+i+'" aria-pressed="'+(petFilter===i)+'"'+(count||petFilter===i?'':' disabled')+'>'+name+' <b>'+count+'</b></button>'
  }).join('')+'</div>';
  // A filter names itself and its result under the bar, with the way out of it.
  const found=petFilter?'<p class="filterNote" role="status"><b>'+petFilters[petFilter][0]+' · '+list.length+' bé</b>'+button('petFilter','Bỏ lọc '+glyph('close'))+'</p>':'';
  const groups=habitats.map(({name,pets},i)=>[name,list.filter(k=>homeFor(k)===i),pets.filter(owned).length,pets.length])
   .filter(([,here])=>here.length).map(([name,here,got,all])=>'<h3 class="petLand">'+name+'<small>'+(petFilter?here.length+' kết quả':got+'/'+all+' bé')+'</small></h3><div class="speciesGrid">'+here.map(card).join('')+'</div>').join('');
  return '<div class="filterHead">'+bar+found+'</div>'+(groups||'<p>'+['','Không có bé nào đang đói.','Các bé đều đang bận.','Chưa có quà nào chờ nhận.','Chưa có bé nào sắp lên cấp.'][petFilter]+'</p>')
 }
 // The rail and trip picker use the existing atlas, never a 3D renderer.
 const icon=k=>'<span aria-hidden="true" class="petIcon" style="background-position:'+portraitPosition(k)+'"></span>';
 function expedition(){
  const trip=f.trip,list=trip?[trip.id]:visibleSpecies();
  const k=trip?.id||(list.includes(explorer)&&idle(explorer)?explorer:0)||
   list.find(i=>idle(i)&&levelOf(i)>=2)||list.find(idle)||list[0];
  if(!k)return '<p>Ấp trứng và cho Pet ăn đến cấp 2 để thám hiểm.</p>';
  explorer=k;
  const level=trip?.level||levelOf(k);
  const roster=trip?'':list.map(i=>{
   const state=away(f,i)||['','Đói · ','Đói lả · '][petStage(f,i)]+'Cấp '+levelOf(i);
   const desc='<span>'+eggName(i,names[i])+'<small>'+state+'</small></span>';
   return '<button data-farm="explorer" data-index="'+i+'" aria-pressed="'+(k===i)+'"'+
    (trip||!idle(i)?' disabled':'')+'>'+icon(i)+desc+'</button>'
  }).join('');
  const tripSkill=petSkill(k,level,f.awakened.includes(k));
  function rewards(i){
   const r=routes[i],seeds=r.seeds+(k===12?f.mastery[12]*mastery.cloud:0);
   const loot=[resource('star',routeStars(r,level,tripSkill),true),resource('food',r.food,true),resource('seed',seeds,true)];
   if(k===20&&f.mastery[20])loot.push(resource('pearl',mastery.sea*f.mastery[20],true));
   if(i===2)loot.push('1 trứng ánh kim '+button('words','?',2,false,'askWord'));
   return '<div class="trailLoot">'+loot.map(item=>'<span>'+item+'</span>').join('')+'</div>'
  }
  // What a route is good for, read from the numbers in force.
  const pace=r=>routeStars(r,level,tripSkill)/r.seconds,shortest=routes.every(r=>r.seconds>=routes[0].seconds),longest=routes.every(r=>r.seconds<=routes[2].seconds);
  const routeTag=i=>i===2?(longest?'Đi lâu · ':'')+'Có trứng ánh kim':!i&&shortest?'Đi nhanh'+(routes.every(r=>pace(r)<=pace(routes[0]))?' · Nhiều sao mỗi giờ':''):'';
  const heading='<div class="trailHeading">'+icon(k)+'<div><b>'+eggName(k,names[k],true)+' · Cấp '+level+'</b><small>'+
   (trip?'<span data-return-at="'+trip.ready+'">Đang thám hiểm</span>':!idle(k)?'Đang làm việc':level<2?'Cho ăn đến cấp 2 để lên đường':petStage(f,k)===2?'Đói lả. Cho ăn một bữa rồi mới lên đường':petStage(f,k)?'Đang đói nên đi lâu hơn '+petHunger.slow+'%':k===id?'Tạm nghỉ chăm vườn khi đi xa':'Sẵn sàng lên đường')+'</small></div></div>';
  const tasks=routes.map((r,i)=>{
   if(trip&&trip.index!==i)return '';
   const weary=!trip&&petStage(f,k)===2,locked=level<r.level||!idle(k)||weary;
   const action=trip?trip.pending?button('gather',timer(shiftFor(f,k).ready,'Nhận quà đảo trước'),k):button('return',timer(trip.ready,'Nhận quà'),0,false,'gold'):
    button('travel',level<r.level?'Cần cấp '+r.level:weary?'Đói lả':locked?'Đang bận':'Lên đường',i,locked);
   return '<article class="trailTask" data-route="'+i+'"><div class="trailArt" aria-hidden="true">'+landmark([0,2,4][i])+'</div>'+
    '<div><b>'+r.name+'</b> <small>'+span(routeSeconds(r.seconds,tripSkill)*1000*(trip?1:petPace(f,k)))+'</small>'+(routeTag(i)?'<em class="routeTag">'+routeTag(i)+'</em>':'')+rewards(i)+(trip&&holdNote(f,r.food)?'<small class="holdNote">'+holdNote(f,r.food)+'</small>':'')+'</div>'+action+'</article>'
  }).join('');
  return '<div class="expedition'+(trip?' onTrip':'')+'">'+(trip?'':'<div class="trailRoster" aria-label="Pet thám hiểm">'+roster+'</div>')+
   '<div class="trailMissions">'+heading+tasks+(trip?button('homes','Xem đảo của '+names[k],homeFor(k)):
    '<small>Mỗi lần một Pet đi thám hiểm. Nhận quà để đón Pet về đảo.</small>')+'</div></div>'
 }
 function nursery(){
  const active=f.nest?eggs[f.nest.index]:null;
  if(beginner()){
   // The words, the countdown and the hatching time all read the same number.
   const {seconds}=eggs[0],slow=active&&seconds>20&&f.nest.ready>serverNow();
   const hatch=(active?button('hatch',timer(f.nest.ready,'Đón pet'),0,false,'gold'):button('breed','Ấp trứng',0,false,'gold'))+
    (slow?button('tab','Về vườn trồng '+crops[0].name.toLowerCase(),0):'');
   return '<section class="firstHatch"><div class="eggCradle">'+cloudEgg(0)+'</div><div><h2>'+eggName(1,names[1])+'</h2>'+
    (active?'<progress max="100" aria-label="Đang ấp" data-incubation></progress>':'<small>Miễn phí · '+(seconds<60?seconds+' giây':span(seconds*1000))+'</small>')+hatch+'</div></section>'
  }
  const menu=[3,1,0,2].map(i=>{
   const label=['Ấp trứng','Sổ Pet','Thám hiểm','Bản đồ'][i];
   const job=i===0?f.nest:i===2?f.trip:null,waiting=i===0&&f.mystery?.eggs;
   return button('nursery',label+(job?'<small>'+timer(job.ready,i===0?'Đón pet':'Nhận quà',true)+'</small>':waiting?'<i class="eggDot">'+waiting+'</i>':''),i,false,i===section?'gold':'')
  });
  const header='<div class="farmTools nurseryTabs">'+menu.join('')+'</div>';
  if(section===3)return header+(zone<0?habitatList():zonePage());
  if(section===1)return header+collection();
  if(section===2)return header+expedition();
  return header+(reachesEggs(f)?mysteryCard(user,f,day):'')+(active?'<article class="nest">'+cloudEgg(f.nest.index)+eggName(active.pet,names[active.pet])+button('hatch',timer(f.nest.ready,'Đón pet'))+'</article>':'')+
   (f.hatched.length===eggs.length?'<h3>Đã đón đủ '+eggs.length+' loài!</h3>'+button('nursery','Mở Sổ Pet',1,false,'gold'):
   '<div class="eggCatalog">'+eggs.filter(e=>!owned(e.pet)&&e!==active)
    .sort((a,b)=>byGrade(a.pet,b.pet))
    .map(e=>{
     const k=e.pet,ready=canBreed(f,e),needs=parentsNeeded(e).find(p=>!owned(p)||levelOf(p)<e.level);
     const goal=trialProgress(f,k).find(m=>m.value<m.goal);
     const hint=f.harvests<e.need?pointsText(f,e.need):needs?names[needs]+' · Cấp '+e.level:
      goal?goal.label+' '+goal.value+'/'+goal.goal:e.stars>f.stars?'Thiếu '+resource('star',(e.stars-f.stars)):active?'Chờ ổ trống':'Sẵn sàng';
     const card='<span class="mysteryEgg">'+hatchEgg(k)+'</span><span class="hatchTime">'+span(e.seconds*1000)+'</span>'+eggName(k,'Bí ẩn')+'<span class="eggTags"><i>'+habitats[homeFor(k)].name+'</i><i>'+skillRoles[petSkill(k,1).kind]+'</i></span><small>'+hint+'</small>';
     const foot=ready?incubate(e,k-1,false):button('inspect','Điều kiện ›',k);
     return '<section class="hatchCard'+(ready?' canHatch':'')+'" data-grade="'+petGrade(k)+'">'+
      button('inspect',card,k,false,'hatchPet')+foot+'</section>'
    }).join('')+'</div>')
 }
 let daily=true;
 function quests(){
  const list=tasks(f,serverNow(),user.aquarium);
  const priority=m=>m.claimed?2:m.value===m.goal?0:1;
  const counts=[0,0];
  for(const m of list)if(!priority(m))counts[+m.today]++;
  const label=(today,text)=>button('questTab',text+(counts[+today]?' · '+counts[+today]:''),Number(today),false,daily===today?'gold':'');
  const targets={harvests:0,opened:0,cooked:1,delivered:2,jobs:3,best:3,reef:5,varieties:6,trips:7,pets:8,
   welcome:!f.harvests?0:!f.hatched.length?8:5,keeper:f.harvests<gates.crate?0:f.hatched.length<2?8:5,
   voyager:!f.cargoCount?9:!f.jobs?3:5};
  const routes=['Vườn','Xưởng','Giao hàng',places.pets,'',places.fish,'Giống cây','Thám hiểm','Ấp trứng','Tàu mây'];
  const cards=[],paid=[],total=counts[0]+counts[1];
  const ordered=list.map((m,i)=>({m,i})).filter(({m})=>m.today===daily)
   .sort((a,b)=>priority(a.m)-priority(b.m)||b.m.value/b.m.goal-a.m.value/a.m.goal);
  for(const {m,i} of ordered){
   if(m.claimed){paid.push('<div class="unlockLine"><b>✓</b><div>'+m.name+'</div></div>');continue}
   const ready=!priority(m),dest=targets[m.key];
   const action=ready?button('claim','Nhận',i,false,total>1?'':'gold'):
    dest===undefined?button('tab','Xưởng',1):button('taskGo',routes[dest],dest);
   cards.push('<article class="taskCard'+(ready?' payable':'')+'"><div><b>'+m.name+'</b>'+
    progress(m.value,m.goal)+'<small><strong>'+m.value+'/'+m.goal+'</strong> '+resource('star',m.stars)+' '+resource('food',m.food)+'</small></div>'+action+'</article>')
  }
  return '<div class="farmTools questTabs segments">'+label(true,'Hôm nay')+label(false,'Thành tựu')+'</div>'+
   (list.some(m=>!priority(m)&&holdNote(f,m.food))?'<p class="holdNote">Kho phần ăn '+f.food+'/'+larder(f)+'. Phần dư được giữ lại, có chỗ là tự vào kho.</p>':'')+
   (total>1?button('claimAll','Nhận tất cả · '+total+' quà',0,false,'gold claimAll'):'')+
   (cards.length?'<div class="orderList">'+cards.join('')+'</div>':'<h3>Đã nhận hết quà!</h3>')+
   (paid.length?'<details class="pastGoals"><summary>Đã nhận '+paid.length+'/'+ordered.length+'</summary>'+paid.join('')+'</details>':'')+
   (daily?'<p class="rollover">Làm mới lúc 0 giờ Việt Nam</p>':'')+button('journey','Mốc mở khóa ›')
 }
 const gift=(k,grade)=>talent(k,Math.min(grade+1,10),grade===10);
 function specialty(k,grade){
  const {stat,value,tier,name}=gift(k,grade);
  if(!tier)return 'Mở '+traits[k].bud+' ở cấp '+traits[k].start;
  return name+' · '+(stat==='speed'?'Giảm '+value+'% thời gian':'+'+value+(stat==='stars'?' sao':' phần ăn'))
 }
 function showPet(){
  const k=detail,level=levelOf(k),real=evolution(user,k),e=eggs[k-1],fed=f.fed[k]||0;
  const shown=preview<0?real:preview,awakened=real===10;
  const {start,peak}=traits[k];
  const land=homeFor(k);
  $('.petStage').style.setProperty('--left',land%2*100+'%');
  $('.petStage').style.setProperty('--top',land>1?'100%':'0%');
  const condRow=(text,done,action='')=>'<div class="condRow'+(done?' done':'')+'"><span>'+text+'</span>'+(done?'<b>'+glyph('check')+'Đạt</b>':action)+'</div>';
  const awakenReady=enough(f,awakenCrops);
  const awakenConds=awakened?'':'<div class="condList">'+
   condRow('Đạt Cấp 10 ('+level+'/10)',level===10,button('profileTab','Cho ăn ›',0))+
   condRow('Đủ '+awakenCost+' sao ('+Math.min(f.stars,awakenCost)+'/'+awakenCost+')',f.stars>=awakenCost,button('trialOrders','Kiếm '+resource('star','')+' ›'))+
   condRow('Đủ món Xưởng để thức tỉnh',awakenReady,button('tab','Tới Xưởng ›',1))+
  '</div>';
  const ascend='<div class="ascend"><b>✦ '+(awakened?'Đã thức tỉnh':'Thức tỉnh · Cấp 10')+'</b><small>'+specialty(k,10)+' khi làm việc. Thêm '+perks.awake+' phần ăn mỗi '+perkMinutes()+' phút cây lớn khi chăm vườn.</small>'+
   (awakened?'':'<div class="uses">'+needs(awakenCrops)+'</div>'+awakenConds+button('confirmAwaken','Thức tỉnh · '+resource('star',awakenCost),k,!idle(k)||level!==10||f.stars<awakenCost||!awakenReady,'gold'))+'</div>';
  display(k,shown);
  $('.eggHome').innerHTML=aura(k,shown);
  const sample=shown!==real||!level;
  const rank=shown===10?'✦ Thức tỉnh':'Cấp '+(shown+1);
  const skShown=petSkill(k,Math.min(shown+1,10),shown===10);
  const look=g=>'<button data-farm="preview" data-index="'+g+'" aria-pressed="'+(shown===g)+'" aria-label="Xem ngoại hình '+(g===10?'thức tỉnh':'cấp '+(g+1))+'">'+(g===10?'✦':g+1)+'</button>';
  // The stage only turns pages. The words live on the sheet below it.
  $('.petInfo').innerHTML='<button data-farm="prev" data-index="0" aria-label="Pet trước">'+glyph('back')+'</button><div class="evoCaption">'+(level&&shown!==real?'Xem thử · '+rank+' · '+gift(k,shown).name:'')+'</div>'+
   '<button data-farm="next" data-index="0" aria-label="Pet tiếp theo">'+glyph('next')+'</button>';
  const eggConds=!level?('<div class="condList">'+
   (e.need?condRow('Điểm vườn '+points(Math.min(f.harvests,e.need))+'/'+points(e.need),f.harvests>=e.need,button('tab','Vườn ›',0)):'')+
   (e.stars?condRow('Đủ '+money(Math.min(f.stars,e.stars))+'/'+money(e.stars)+' sao',f.stars>=e.stars,button('trialOrders','Giao hàng ›')):'')+
   trialProgress(f,k).map(({label,value,goal,key})=>{
    const dest=key==='jobs'?button('homes','Việc đảo ›',land):key==='trips'?button(hasTrip()?'seedTrip':'homes',hasTrip()?'Thám hiểm ›':'Đảo Pet ›',land):
     key==='delivered'?button('trialOrders','Giao hàng ›'):button('homes','Đảo Pet ›',-1);
    return condRow(label+' ('+value+'/'+goal+')',value>=goal,dest)
   }).join('')+
   parentsNeeded(e).map(p=>condRow(names[p]+' đạt Cấp '+e.level+' ('+levelOf(p)+'/'+e.level+')',owned(p)&&levelOf(p)>=e.level,button('openParent','Xem '+names[p]+' ›',p))).join('')+
  '</div>'):'';
  const roleNote=id===k?'Bé là Trợ thủ, kỹ năng đang giúp vườn và bể cá.':away(f,k)?away(f,k):'Bé đang rảnh. Chọn bé chăm vườn hoặc giao việc trên đảo.';
  const parts=list=>list.filter(Boolean).map(part=>'<section class="petPart">'+part+'</section>').join('');
  const access=level?parts([
   careTab(f,k,{level,name:names[k],asking}),
   level===10&&k===id&&'<div class="replantRow"><div><b>Tự gieo lại</b><small>Trồng lại đúng giống sau khi hái</small></div>'+button('replant',f.replant?'Đang bật':'Đang tắt',0,false,f.replant?'on':'')+'</div>',
   '<p class="petRoleHint">'+roleNote+'</p><div class="farmTools">'+button('helper',away(f,k)||(id===k?'Đang chăm vườn':'Chọn chăm vườn'),k,id===k||!idle(k))+'<button data-farm="equip" data-index="'+k+'" aria-pressed="'+(user.look[32]===k)+'">'+(user.look[32]===k?'Đang đi cùng':'Đi cùng ở sảnh')+'</button></div>'+
   '<div class="farmTools">'+button('rename','Đổi tên',k)+button('charms','Phụ kiện',k)+button('replayPet','Tiến hóa',k)+'</div>']):
   parts(['<h3>Điều kiện ấp</h3><p>'+eggInfo(e)+'</p>'+eggConds+(f.nest?.index===k-1?button('hatch',timer(f.nest.ready,'Đón pet'),0,false,'gold'):incubate(e,k-1))]);
  const nextMilestone=level<start?start:level<peak?peak:10;
  const childEgg=eggs.find(item=>!owned(item.pet)&&parentsNeeded(item).includes(k));
  const goalsCard=level?parts(['<h3>Mục tiêu của '+names[k]+'</h3><div class="condList">'+
   (level<10?condRow('Tiến hóa ở cấp '+nextMilestone+' ('+level+'/'+nextMilestone+')',false,button('tab','Trồng món ›',0)):
    !awakened?condRow('Thức tỉnh cần '+awakenCost+' sao và món Xưởng',false,button('profileTab','Xem điều kiện ›',2)):
    condRow('Đã thức tỉnh',true))+
   (f.mastery[k]<4?condRow('Từ bậc '+masteryNames[f.mastery[k]]+' lên '+masteryNames[f.mastery[k]+1],false,button('training','Nâng bậc ›',k)):
    condRow('Bậc tối đa, '+masteryNames[4],true))+
   condRow(specialty(k,real),false,button('homes','Tới đảo ›',land))+
   (canGild(f,k)?condRow('Ánh kim ('+f.shards[k]+'/'+gilding.shards+' mảnh)',f.shards[k]>=gilding.shards||!!f.relics,button('homes','Làm việc ›',land)):'')+
   (childEgg?condRow('Mở khóa '+eggName(childEgg.pet,names[childEgg.pet])+' ở cấp '+childEgg.level,level>=childEgg.level,button('openParent','Xem trứng ›',childEgg.pet)):'')+
  '</div>']):'';
  const locked=!!away(f,k),bond=f.affection[k],extra=Math.floor(bond/bondStep);
  const play=level?'<div class="bond">'+parts([
   '<h3>Thân thiết <span><b data-bond>'+bond+'</b>/100</span></h3>'+progress(bond,100)+
    '<p>'+(bond>=100?'Thân thiết đã đầy.':'Chơi cùng '+names[k]+' để thân hơn. '+bondGoal(f,k)+'.')+(extra?' Mỗi ca làm việc đang thêm '+extra+' phần ăn.':'')+'</p>'+
    button('feast','Tiệc Pet · '+friendship.feastFood+' phần ăn · +'+friendship.feast+' thân thiết',k,locked||f.food<friendship.feastFood||bond>=100,'gold')+
    '<div class="farmTools">'+button('pet','Vuốt ve',k,locked)+button('play','Chơi đùa',k,locked)+'</div>'+
    '<div class="farmTools">'+button('ball','Ném bóng',k,locked)+button('bath','Tắm',k,locked)+button('brush','Chải lông',k,locked)+'</div>'+
    (petGrade(k)===4?button('dance','✦ Múa ngũ sắc',k,locked,'fiveHue'):''),
   '<p><b>'+characters[personality(k)][0]+'</b> · '+characters[personality(k)][1]+'</p>'+
    (f.kin[k]?'<p>Thừa hưởng từ '+names[f.kin[k]]+' · '+inherited(f.kin[k]).bonus+'</p>':'')+
    (f.adopted[k]?'<p>Ngày về nhà · '+new Date(f.adopted[k]).toLocaleDateString('vi-VN')+'</p>':''),
   (canGild(f,k)||f.variants.includes(k))&&(f.variants.includes(k)?'<b>✦ Ánh kim · +'+work.gilded+' sao khi làm việc</b>':
    button('gild','✦ Ánh kim · '+(f.relics&&f.shards[k]<gilding.shards?'Dùng 1 trứng ánh kim':f.shards[k]+'/'+gilding.shards+' mảnh')+'<small>+1 mảnh mỗi lần làm việc</small>',k,locked||!f.relics&&f.shards[k]<gilding.shards)+
    '<div class="condList">'+condRow('Cần '+gilding.shards+' mảnh từ ca làm việc trên đảo',f.shards[k]>=gilding.shards||!!f.relics,button('homes','Tới đảo ›',land))+'</div>'+button('words','Ánh kim là gì?',4))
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
  const training=level?button('training',(f.mastery[k]<4?'Nâng bậc':'Đã tối đa')+' · '+masteryNames[f.mastery[k]]+'<small>'+specialtyBonus(k,f.mastery[k]||1)+(f.mastery[k]?'':' khi nâng')+'</small>',k,false,'training'):'<p>'+specialtyBonus(k,1)+' khi lên bậc Đồng hành</p>';
  const nav=['Chăm sóc','Gắn bó','Kỹ năng'].map((name,i)=>
   '<button data-farm="profileTab" data-index="'+i+'" aria-pressed="'+(profileTab===i)+'">'+name+'</button>').join('');
  const sections=[
   access+goalsCard,
   play,
   parts([looks,skillCard,training+talentLink,level>=8&&ascend,'<h3>Các cấp</h3>'+skills.join('')])
  ];
  const max=level===10,role=level?id===k?'Trợ thủ':away(f,k):'';
  const head='<div class="petHead"><h2>'+eggName(k,names[k])+'</h2><b>'+(level?'Cấp '+level+(awakened?' ✦':''):'Chưa ấp')+'</b>'+
   '<small>'+habitats[land].name+(role?' · '+role:'')+'</small>'+(level?'<small>'+(max?'Tối đa':fed+'/'+levels[level]+' XP')+'</small>'+progress(max?1:fed,max?1:levels[level]):'')+'</div>';
  page.innerHTML=head+'<div class="profileHeader"><div class="profileNav">'+nav+'</div></div><section class="profileBody">'+withIcons(sections[profileTab])+'</section>'
 }
 function refreshPlots(before){
  if(f.stars!==before.stars||f.food!==before.food){
   updateMoney();
  }
  if(before.harvests!==f.harvests){
   const count=tiers(f),goal=gardenGoal(count);
   $('[data-farm=journey] span').firstChild.nodeValue=goal;
   const locked=$('.sleeping .floorName');
   if(locked)locked.textContent=(count+1)+' · '+terraces[count][0]+' · '+(floors[count]>f.harvests?pointsText(f,floors[count]):'Xem nhiệm vụ');
   updateTabs();
   if(before.harvests<gates.cook&&f.harvests>=gates.cook){
    $('header [data-farm=library]').hidden=false
   }
  }
  const all=$('[data-farm=plantAll]');
  if(all)all.disabled=!f.plots.includes(null);
  if(tray)syncTray();
  tick()
 }
 function updateMoney(){
  const box=$('.farmMoney');
  box.querySelector('b').textContent=f.stars;
  box.querySelector('b:last-child').textContent=f.food;
  box.setAttribute('aria-label',money(f.stars)+' sao, '+money(f.food)+' phần ăn. Xem cách kiếm');
  box.classList.toggle('wideAmount',f.stars>99999||f.food>9999)
 }
 // Only a trip to the aquarium needs a snapshot. Back follows the view hierarchy.
 function snapshot(){
  const rail=$('.residents'),focus=document.activeElement?.closest('[data-farm]');
  return {tab,section,zone,petFilter,selected,caring,activityPet,detail,profileTab,daily,bench,shipping,zoomed,explorer,lastIsland,
   map:{...position},tier:view.altitude,rows:[...rowsShown],top:page.scrollTop,rail:rail?.scrollTop,x:rail?.scrollLeft,
   focus:focus&&[focus.dataset.farm,focus.dataset.index],camera:mounted?.isConnected?pasture?.cameraState():null}
 }
 function restore(v){
  ({tab,section,zone,petFilter=0,selected,caring,activityPet,detail,profileTab,daily,bench,shipping,zoomed,explorer,lastIsland}=v);
  if(zone>=0&&!unlockedIsland(f,zone)){zone=-1;caring=false}
  if(caring&&(zone<0||!f.layout[zone].includes(selected)))caring=false;
  if(detail&&!owned(detail))detail=0;
  Object.assign(position,v.map);rowsShown.splice(0,rowsShown.length,...v.rows);
  cameraRestore=v.camera;
  render(true);
  if(tab===0&&!detail)fly(v.tier,false);
  page.scrollTop=v.top;
  const rail=$('.residents');
  if(rail){rail.scrollTop=v.rail||0;rail.scrollLeft=v.x||0}
  if(v.focus)Array.from(page.querySelectorAll('button[data-farm]')).find(b=>b.dataset.farm===v.focus[0]&&b.dataset.index===v.focus[1])?.focus({preventScroll:true})
 }
 function onCancel(e){
  if(e.target!==modal||closed)return;
  e.preventDefault();e.stopImmediatePropagation();back()
 }
 function back(){
  if(popup.open){if(popup.requestClose)popup.requestClose();else popup.close();return}
  if(switching){tabJob.cancel();switching=false;updateTabs();return}
  if(tray){closeTray();tick();return}
  if(cancelOuting){cancelOuting();return}
  if(detail){detail=0;preview=-1;render(true);return}
  if(root.classList.contains('atHome')){
   const tools=$('.cameraTools.expanded [data-view=tools]');
   if(tools){tools.click();return}
   if(caring&&activityPet){activityPet=0;$('.carePanel').innerHTML=withIcons(careContent(selected));return}
   if(caring){focusResident(selected,false);return}
   if(root.classList.contains('focusMap')){screen.toggle();return}
   if(!firstHome()){lastIsland=zone;zone=-1;section=3;caring=false;render(true);return}
  }
  if(root.classList.contains('focusMap')){screen.toggle();return}
  dispose();exit()
 }
 function render(reset=false){
  restoreMap=null;
  const oldStrip=page.querySelector('.residents'),oldChosen=oldStrip?.querySelector('.chosen');
  const focus=page.contains(document.activeElement)?document.activeElement:null;
  const top=reset?0:page.scrollTop,field=tab===0&&!detail;
  view.remember();
  root.classList.toggle('petDetail',!!detail);
  const atlas=!detail&&tab===3;
  if(!atlas||section!==3||zone>=0)cancelWarmup();
  if(atlas&&firstHome()){
   selected=f.hatched[0];zone=homeFor(selected);section=3
  }
  root.classList.toggle('atlasMode',atlas);
  root.classList.toggle('mapView',atlas&&!beginner()&&section===3&&zone<0);
  root.classList.toggle('atHome',atlas&&section===3&&zone>=0);
  root.classList.toggle('gardening',field);
  root.classList.toggle('learning',field&&firstRun());
  root.classList.toggle('firstEgg',atlas&&beginner());
  screen.enable(field||atlas&&section===3&&!beginner());
  const libraryButton=$('header [data-farm=library]');
  libraryButton.hidden=(!field&&tab!==1&&!detail&&(!atlas||zone<0||section!==3))||f.harvests<gates.cook&&f.hatched.length<2;
  const label=atlas||detail?'Sổ Pet':tab===1?'Công trình':'Cây trồng';
  libraryButton.querySelector('span').textContent=label;libraryButton.setAttribute('aria-label',label);
  $('header .farmMoney').hidden=firstRun()&&!f.stars;
  if(atlas&&section===3&&zone>=0&&!caring&&selected===f.trip?.id){
   selected=f.layout[zone].find(p=>p!==f.trip.id)||selected;caring=false
  }
  root.classList.toggle('caring',caring);
  root.classList.toggle('profilePet',!!detail);
  updateMoney();
  const desk=!detail&&!atlas&&!field;
  root.classList.toggle('deskMode',desk);
  $('header strong').textContent=detail?'Xem Pet':atlas?places.pets:desk?tabs[tab]:places.farm;
  updateTabs();
  page.classList.toggle('field',field);
  if(!field)tray=null;
  if(detail)showPet();
  else{
   const content=[garden,workshop,market,nursery,quests][tab]();
   if(atlas&&zone>=0&&page.querySelector('.clearing')){
    const draft=document.createElement('template');draft.innerHTML=withIcons(content);
    const next=draft.content.querySelector('.clearing'),old=page.querySelector('.clearing');
    // Keep the canvas and orbit gesture handlers alive during care and feeding.
    if(next&&next.dataset.land===old.dataset.land){
     if(old.dataset.rank!==next.dataset.rank)old.dataset.rank=next.dataset.rank;
     // Keep GPU surfaces, touch targets and their captured pointers in place.
     const previous=new Map([...old.querySelectorAll('.wanderer')].map(b=>[b.dataset.index,b]));
     for(const child of [...old.children])if(!child.matches('.petWorld,.orbit'))child.remove();
     for(const child of [...next.children]){
      if(child.matches('.orbit'))continue;
      const prior=child.matches('.wanderer')&&previous.get(child.dataset.index);
      if(prior){
       previous.delete(child.dataset.index);
       for(const key of ['grade','mastery','kin','busy']){
        if(prior.dataset[key]===child.dataset[key])continue;
        if(key in child.dataset)prior.dataset[key]=child.dataset[key];else delete prior.dataset[key]
       }
       prior.classList.toggle('chosen',child.classList.contains('chosen'));
       if(prior.innerHTML!==child.innerHTML)prior.replaceChildren(...child.childNodes);
      }else old.append(child)
     }
     for(const node of previous.values())node.remove();
     updateCare($('.zoneWork'),draft.content)
    }else page.replaceChildren(draft.content)
   }else if(field){drawGarden(content);mountGarden();if(tray)syncTray()}
   else page.innerHTML=withIcons(content);
   if(tab===1&&(f.harvests<gates.press||!open('press'))&&!f.pressBuilt){
    const press=page.querySelector('[data-farm=bench][data-index="2"]');
    if(press)lockTool(press,open('press')?pointsText(f,gates.press)+' để mở Máy ép':lockText('press'))
   }
   if(tab===3&&zone<0&&!hasTrip()){
    const trip=page.querySelector('.nurseryTabs [data-index="2"]');
    if(trip)lockTool(trip,open('trips')?'Nuôi một Pet lên cấp 2 để thám hiểm':lockText('trips'))
   }
   if($('.mapWindow')){

    fetchZone(Math.max(0,lastIsland));restoreMap=mountMap($('.mapWindow'),position,on=>{
     if(on!==zoomed)$('[data-farm=zoom]')?.click()
    });
    $('[data-farm=zoom]').setAttribute('aria-pressed',String(zoomed));
    warmMap()
   }
  }
  const filters=page.querySelector('.petFilters'),filter=filters?.children[petFilter];
  // The chosen filter stays in sight after a tap and on the way back to the book.
  if(filter)filters.scrollLeft=filter.offsetLeft-filters.offsetLeft-(filters.clientWidth-filter.offsetWidth)/2;
  page.scrollTop=top;
  const clearing=page.querySelector('.clearing');

  mountIsland(clearing);
  if(!reset&&!focus?.isConnected&&focus?.dataset.farm){
   const replacement=[...page.querySelectorAll('button[data-farm]')].find(el=>el.dataset.farm===focus.dataset.farm&&el.dataset.index===focus.dataset.index&&el.classList.contains('wanderer')===focus.classList.contains('wanderer'));
   replacement?.focus({preventScroll:true})
  }
  if(clearing)alignResidents($('.residents'),oldStrip,oldChosen);
  pictures.update();
  tick()
 }
 function resume(){if(!closed)tick()}
 document.addEventListener('visibilitychange',resume);
 function tick(){
  clearTimeout(clock);
  if(closed||document.hidden)return;
  const now=serverNow();
  if(day!==farmDay(now)){
   day=farmDay(now);
   if(popup.open&&popup.querySelector('[data-farm=rain]'))floorInfo(4);
   if(popup.open&&popup.querySelector('.seedGuide'))seedGuide(seedSource);
   if(!detail&&(tab===4||tab===3&&section===0)){render();return}
  }
  const cargo=$('[data-farm=cargo]');
  if(cargo&&f.cargo?.ready<=now&&cargo.querySelector('[data-until]')){render();return}
  const guest=$('.orderCard[data-turn]');
  if(guest&&+guest.dataset.turn!==visitor(f,now).turn){render();return}
  // An egg that hatches while the player is somewhere else says so once.
  const brooding=f.nest?.ready>now;
  if(nestDue&&f.nest&&!brooding&&!popup.open&&!page.querySelector('[data-farm=hatch]')){tone('reward');notice('Trứng đã nở · Vào Đảo Pet đón bé')}
  nestDue=brooding;
  // A pet that has just got hungry shows it without a tap.
  const starving=hungryPets(f,now).length;
  if(starving!==hungryCount){
   hungryCount=starving;
   if((detail||tab===3&&section===3&&zone>=0)&&!popup.open){render();return}
  }
  const waiting=$('.mealWait');
  if(waiting&&+waiting.dataset.until<=now){if(detail){showPet();return}waiting.closest('.careJob').outerHTML=dishes(f,selected,levelOf(selected),names[selected])}
  const weather=climate(now);
  root.classList.toggle('nightfall',weather.night);root.classList.toggle('drizzle',weather.rain);
  const season=$('[data-farm=season]');
  if(season&&season.textContent!==weather.name)season.textContent=weather.name;
  const showNav=!root.classList.contains('atHome'),inGarden=tab===0&&!detail;
  const byTier=inGarden?Array(floors.length).fill(0):null;
  let ripe=0,growing=false;
  for(let i=0;i<f.plots.length;i++){
   const p=f.plots[i];
   if(!p)continue;
   if(p.ready>now)growing=true;
   else{
    ripe++;
    if(byTier)byTier[tierOf(f,i)]++
   }
  }
  if(inGarden)updatePlots(page,now);
  const intro=$('.firstPlant');
  if(intro){
   const {index,phase}=firstCrop(f.plots,now);
   const step=[0,1,1,2][phase],plot=f.plots[index];
   if(+intro.dataset.step!==phase){
    intro.dataset.step=phase;
    intro.querySelectorAll('.cropSteps div').forEach((el,i)=>{
     el.classList.toggle('done',i<step||phase===2&&i===1);
     el.classList.toggle('current',step===i&&phase!==2)
    });
    intro.querySelector('progress').hidden=phase!==2
   }
   if(phase===2)intro.querySelector('progress').value=100*(1-(plot.ready-now)/Math.max(1,plot.ready-(plot.start??plot.ready-15000)))
  }
  const incubation=$('[data-incubation]');
  if(incubation&&f.nest){
   const left=Math.max(0,f.nest.ready-now);
   incubation.value=100-left/(10*eggs[f.nest.index].seconds);
   const ready=left===0;
   const label=$('.firstHatch [data-until]');
   if(label)label.dataset.done='Đón Pet';
   root.classList.toggle('readyToHatch',ready)
  }
  if($('.grove')){
   const tip=$('.nextStep'),all=$('[data-farm=collect]'),water=$('[data-farm=waterAll]');
   if(water){
    const dry=dryPots(f,now),badge=water.querySelector('b'),text=String(dry||'');
    if(badge.textContent!==text){badge.textContent=text;badge.hidden=!dry;water.disabled=!dry}
   }
   const pin=pinned(f,user.farmPin,now),plan=ripe?harvestPlan(f,id,now):null;
   if(tip){
    const label=pin?'⚑ '+pin.name+' · '+pin.hint+' ›':starterTip(plan,now);
    if(tip.textContent!==label)tip.textContent=label
   }
   if(all){
    const count=plan?plan.plots.length:0;
    const partial=count>0&&count<ripe;
    const label=!ripe?'Chưa có chậu chín':!count?'Cần thêm '+plan.missing+' chỗ trong kho':partial?'Thu nhanh · '+count+'/'+ripe+' chậu (Kho sắp đầy)':'Thu nhanh · '+count+' chậu';
    const badge=all.querySelector('b');
    if(all.title!==label){all.title=label;all.setAttribute('aria-label',label)}
    const text=!ripe?'0':!count?'Đầy':partial?count+'/'+ripe:String(count);
    if(badge.textContent!==text)badge.textContent=text;
    badge.hidden=!ripe;
    if(all.disabled!==!count)all.disabled=!count
   }
  }
  const journeyStatus=$('[data-return-at]');
  if(journeyStatus&&+journeyStatus.dataset.returnAt<=now&&journeyStatus.textContent!=='Đã về đảo')journeyStatus.textContent='Đã về đảo';
  const countdown=updateTimers(root,now);
  const header=zone>=0&&page.querySelector('.zoneHeading[data-zone]');
  if(header)updateClaim(header,f.homes[zone],now);
  const take=$('[data-farm=take]');
  if(take&&take.disabled!==(f.queue[0].ready>now))take.disabled=f.queue[0].ready>now;
  if(byTier)for(const b of root.querySelectorAll('.stop')){
   const i=+b.dataset.index;
   const ready=byTier[i]||0;
   b.classList.toggle('hasRipe',ready>0);
   if(+b.dataset.ripe===ready)continue;
   b.dataset.ripe=ready;
   b.setAttribute('aria-label','Chọn tầng · '+terraces[i][0]+(ready?' · '+ready+' chậu chín':''))
  }
  const collect=$('.income');
  if(collect){
   const {stars,most}=islandStatus(f,zone,now),balance='Thu '+stars+' sao',label=collect.querySelector('span');
   if(stars){
    // The first star turns the upgrade button into the one that collects.
    if(!label.textContent.startsWith('Thu'))collect.querySelector('svg').outerHTML=glyph('collect');
    writeLine(label,balance)
   }
   collect.classList.toggle('full',stars>0&&stars>=most)
  }
  if(showNav){
   let income=0;
   const mapped=zone<0&&tab===3;
   for(let i=0;i<f.lodges.length;i++){
    if(islandStatus(f,i,now).stars)income++;
    const isle=mapped&&page.querySelector('.isle[data-land="'+i+'"]');
    if(!isle)continue;
    const status=isle.querySelector('.postStatus'),label=isleLabel(i,now);
    if(!status){if(label)isle.insertAdjacentHTML('beforeend','<span class="postStatus" data-shifts="'+i+'">'+label+'</span>')}
    else if(!label)status.remove();
    else if(status.dataset.line!==label){status.innerHTML=label;status.dataset.line=label}
   }
   const strip=mapped&&page.querySelector('.alerts');
   if(strip){
    const next=alerts(now);
    if(strip.dataset.shown!==next){strip.innerHTML=next;strip.dataset.shown=next}
   }
   const prizes=unlocked(4)?tasks(f,now,user.aquarium).filter(t=>!t.claimed&&t.value===t.goal).length:0;
   // The result of the last tap comes first. The badge on the tab says the rest.
   if(lastPrizes!==null&&prizes>lastPrizes&&tab!==4){
    tone('reward');
    if($('.farmNotice').hidden)notice(giftIcon()+'Hoàn thành nhiệm vụ! Mở Nhiệm vụ để nhận thưởng.')
   }
   lastPrizes=prizes;
   const counters=[ripe,f.queue.filter(j=>j.ready<=now).length+Number(f.press>0&&f.press<=now),Number(f.cargo?.ready<=now),income+[f.trip,f.nest,...f.homes.flat()].filter(j=>j&&j.ready<=now).length+(reachesEggs(f)?(f.mystery?.eggs||0)+Number(giftReady(user,day)):0),prizes,user.aquarium&&lifeStatus(user,now).fish?'!':0];
   root.querySelectorAll('nav b').forEach((b,i)=>{
    if(b.hidden!==!counters[i])b.hidden=!counters[i];
    const value=String(counters[i]||'');
    if(b.textContent!==value)b.textContent=value;
    if(i===4)b.parentElement.classList.toggle('hasReward',prizes>0)
   })
  }
  teach(now);
  const running=countdown||guest||growing||f.cargo?.ready>now||f.press>now||f.homes.some(list=>list.some(job=>job.ready>now))||
   f.trip?.ready>now||f.nest?.ready>now||f.queue.some(job=>job.ready>now);
  const midnight=(day+1)*86400000-7*3600000;
  clock=setTimeout(tick,Math.min(running?1000:60000,Math.max(20,midnight-now)))
 }
 function focus(k){
  if(!owned(k)){
   const egg=eggs[k-1],waiting=f.nest?.index===k-1;
   const action=waiting?button('hatch',timer(f.nest.ready,'Đón Pet'),0,false,'gold'):incubate(egg,k-1);
   const parents=parentsNeeded(egg).filter(p=>!owned(p)||levelOf(p)<egg.level).map(p=>
    button('openParent',names[p]+' · Cấp '+levelOf(p)+'/'+egg.level+' ›',p)).join('');
   const trials=trialProgress(f,k).map(({label,value,goal,key})=>{
    const destination=key==='jobs'?button('journeyLink','Việc đảo ›',3):key==='trips'?button(hasTrip()?'seedTrip':'seedHome',hasTrip()?'Thám hiểm ›':'Pet cấp 2 ›'):
     key==='delivered'?button('trialOrders','Giao hàng ›'):button('seedHome','Đảo Pet ›');
    return '<div><span>'+label+' · '+value+'/'+goal+progress(value,goal)+'</span>'+(value<goal?destination:'✓')+'</div>'
   }).join('');
   const needs=waiting?'Đang ấp':(egg.need?'Điểm vườn '+points(Math.min(f.harvests,egg.need))+'/'+points(egg.need)+' · ':'')+
    (egg.stars?money(Math.min(f.stars,egg.stars))+'/'+money(egg.stars)+' sao · ':'')+span(egg.seconds*1000);
   // Say before the stars are spent when the island's work opens later.
   const land=homeFor(k),goods=crops[habitats[land].crop];
   const about='<p class="eggAbout">'+habitats[land].name+' · '+skillRoles[petSkill(k,1).kind]+(goods.need>f.harvests?'<br>Ca làm mở ở '+points(goods.need)+' điểm vườn. Trước đó bé vẫn ăn và chơi '+outings[land]+' được.':'')+'</p>';
   dialog(eggName(k,'Bí ẩn'),'<b>'+needs+'</b>'+about+
    (waiting?'':'<div class="trialList">'+trials+'</div>'+(parents?'<p>Pet bố mẹ cần nâng</p><div class="farmTools">'+parents+'</div>':'')),'<span class="mysteryEgg">'+hatchEgg(k)+'</span>',button('dismiss','Đóng')+action);
   return
  }
  profileTab=0;preview=-1;asking=false;detail=k;render(true)
 }
 function focusResident(next,open){
  const changed=next!==selected;
  if(changed||activityPet){
   activityPet=0;
   flagResident(page,selected,false);selected=next;
   $('.carePanel').innerHTML=withIcons(careContent(next))
  }
  if(open)$('.cameraTools.expanded [data-view=tools]')?.click();
  caring=open;root.classList.toggle('caring',open);
  flagResident(page,next,open);
  // A new selection only needs the island controls, not every garden timer.
  if(!open||newKeeper()||levelOf(next)===10||f.homes[zone]?.length||!owned(selected))tick();
  if(!closed&&mounted?.isConnected)pasture?.select(selected,caring);
  selectionJob.run(()=>{
   if(closed||!mounted?.isConnected||selected!==next)return;
   if(changed&&caring){
    $('.carePanel').scrollTop=0;
    revealResident($('.residents .chosen'))
   }
  })
 }
 function toggleCare(){focusResident(selected,!caring)}
 function changeTab(n){
  caring=false;
  if(n===1)bench=0;
  if(n===4){
   const ready=tasks(f,serverNow(),user.aquarium).filter(m=>!m.claimed&&m.value===m.goal);
   daily=!ready.length||ready.some(m=>m.today)
  }
  if(n===2)shipping=!!f.cargo;
  if(n===3){
   zone=-1;
   section=f.nest?.ready<=serverNow()?0:f.trip?.ready<=serverNow()?2:3
  }
  go(n)
 }
 function go(n){
  if(!unlocked(n)){notice(lockReason(n));return}
  if(n===2||n===3)errand=null;
  if(n===3)homeward=0;
  tab=n;detail=0;preview=-1;render(true)
 }
 function reward(title,text,icon=giftIcon('big')){
  dialog(title,'<p>'+text+'</p>',icon,button('dismiss','Tuyệt quá!',0,false,'gold'))
 }
 let start,startY,x,drag=0,frame=0,stroking=false;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=x=e.clientX;startY=e.clientY;stroking=false};
 canvas.onpointermove=e=>{
  if(!detail||!canvas.hasPointerCapture(e.pointerId))return;
  if(stroking||Math.abs(e.clientY-startY)>14&&Math.abs(e.clientX-start)<12){stroking=true;return}
  drag+=(e.clientX-x)*.017;x=e.clientX;
  if(!frame)frame=requestAnimationFrame(()=>{if(!closed)model.turn(drag);drag=frame=0})
 };
 const voice=(op,k)=>tone('pet:'+op,k,levelOf(k));
 function interact(op,k=detail){
  if(!owned(k))return;
  if(!idle(k)){notice(eggName(k,names[k],true)+' đang bận. Nhận quà rồi quay lại nhé!');return}
  const action=op==='pet'?'stroke':op==='play'||op==='dance'?'ball':op;
  if(f.affection[k]<100&&tend(user,k,action)){
   f=user.farm;refresh('farm');
   const bond=$('[data-bond]');if(bond)bond.textContent=f.affection[k]
  }
  const kind=op==='dance'?op:action==='ball'?'play':'pet';
  if(detail)model.interact(kind);else pasture?.react(k,kind);
  voice(kind,k);notice(petLine(k)+' · ♥ '+f.affection[k]+' · '+(bondGoal(f,k)||'Thân thiết đã đầy'));
  if(!detail||op==='dance'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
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
 canvas.onpointerup=()=>{if(detail&&stroking)interact('pet')};
 canvas.onclick=e=>{
  if(detail&&(!e.detail||!stroking&&Math.abs(e.clientX-start)<6))interact('pet')
 };
 canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();canvas.click()}};
 let reel;
 function evolutionReel(k){
  const {start,peak}=traits[k],last=evolution(user,k);
  const grades=[...new Set([0,start-1,peak-1,9,10,last])].filter(n=>n<=last);
  const caption=$('.evoCaption');
  if(!last){notice('Cho Pet ăn để mở thêm mốc tiến hóa.');return}
  preview=-1;
  const next=()=>{
   if(closed||!caption.isConnected||k!==detail)return;
   const grade=grades.shift();
   display(k,grade);
   $('.eggHome').innerHTML=aura(k,grade);
   caption.textContent=(grade===10?'✦ Thức tỉnh':'Cấp '+(grade+1))+' · '+gift(k,grade).name;
   if(!simple&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    canvas.animate([{opacity:.55,scale:'.87'},{scale:'1.04'},{scale:'1',opacity:1}],{duration:430,easing:'ease-out'})
   }
   reel=grades.length?setTimeout(next,1200):0;
   if(!reel){showPet();tone('unlock')}
  };
  next()
 }
 // A second tap can arrive before the deferred 3D selection has painted.
 root.addEventListener('pointerdown',e=>{
  const isle=e.target.closest?.('[data-farm=homes]:not(.unopened)');
  if(isle)fetchZone(+isle.dataset.index);
  if(caring&&e.target.closest('.clearing'))selectionJob.flush()
 },{capture:true,passive:true});
 root.onclick=e=>{
  const b=e.target.closest('[data-farm]');if(!b||b.disabled)return;
  $('.farmNotice').hidden=true;
  pendingOuting=null;
  let op=b.dataset.farm,n=+b.dataset.index;
  if(e.timeStamp<calm&&['meal','feedAll','feedPlan','evolveFeed','askLevel'].includes(op))return;
  if(op==='exit'||op==='back'){back();return}
  if(op==='tab'&&(b.dataset.lock||!unlocked(n))){tone('error');notice(b.dataset.lock||lockReason(n));return}
  if(switching){tabJob.cancel();switching=false;if(op!=='tab')updateTabs()}
  if(reel){clearTimeout(reel);reel=0;if(detail)showPet()}
  if(op==='fullscreen'){screen.toggle();return}
  if(op==='replayPet'&&n===detail){evolutionReel(n);return}
  if(b.dataset.lock){tone('error');notice(b.dataset.lock);return}
  if(op==='islandPhoto'){
   selectionJob.flush();
   const shot=pasture?.photo();
   if(!shot){notice('Đợi đảo hiện đầy đủ rồi chụp nhé.');return}
   tone('shutter');
   dialog(habitats[zone].name,'<div class="islandPrint"></div>','',
    '<a class="gold" download="Dao-Bi-An-Dao-Pet.png">Lưu ảnh PNG</a>'+button('dismiss','Đóng'));
   popup.querySelector('.islandPrint').append(shot);
   photoLink(popup,shot,popup.querySelector('a[download]'));
   return
  }
  if(op==='explore'&&owned(n)&&idle(n)&&zone===homeFor(n)){
   const area=zone,today=farmDay(serverNow()),won=f.discoveries[area]===today;
   if(!mounted||!pasture){pendingOuting=b;return}
   focusResident(n,false);
   root.classList.add('exploring');
   function cancel(){
    cancelOuting=null;root.classList.remove('exploring');
    pasture.outing(null)
   }
   cancelOuting=cancel;pasture.outing({area,day:today,cancel,finished(_,answer){
    cancel();
    const rewardCanvas='<canvas class="petReward3d" width="320" height="320" aria-hidden="true"></canvas>';
    if(!won&&tend(user,n,'explore',area,answer)){
     f=user.farm;refresh('farm');updateMoney();rewardTap();
     if($('.carePanel'))$('.carePanel').innerHTML=withIcons(careContent(n));
     voice('play',n);
     dialog(eggName(n,names[n])+' tìm được quà!','<p>+'+friendship.exploreStars+' sao · +'+friendship.explore+' thân thiết</p><p>'+(bondGoal(f,n,friendship.explore)||characters[personality(n)][1])+'</p>',rewardCanvas);
     showRewardPet(n)
    }else{
     dialog('Hoàn thành!','<p>'+names[n]+' rất vui khi chơi cùng bạn. Quà mỗi đảo nhận một lần mỗi ngày.</p>',rewardCanvas);
     showRewardPet(n)
    }
   }});
   return
  }
  if(['floor','library','guide','fullscreen'].includes(op))closeTray();
  if(op==='coach'){
   user.hideFarmGuide=!n;refresh('farm');popup.close();return
  }
  if(['exit','guide','dismiss','tab','homes','nursery','seeds','seed','back','preview','profileTab','next','prev','journey','score','floor','toQuests','confirmAwaken'].includes(op))tone(op,n);
  if(op==='charms'&&owned(n)){
   const active=user.petCharms?.[n]||0;
   dialog('Phụ kiện · '+eggName(n,names[n]),'<p>Đeo khi dạo đảo · ♥ '+f.affection[n]+'</p><div class="farmTools">'+
    accessories.map((title,i)=>button('wearCharm',title+(active===i?' ✓':bonds[i]>f.affection[n]?' · ♥ '+bonds[i]:''),i,
     active===i||bonds[i]>f.affection[n],active===i?'gold':'')).join('')+'</div>');
   return
  }
  if(op==='wearCharm'&&owned(detail)&&bonds[n]<=f.affection[detail]){
   (user.petCharms??={})[detail]=n;refresh('farm');popup.close();
   selected=detail;zone=homeFor(detail);detail=0;section=3;go(3);
   notice(eggName(selected,names[selected],true)+' · '+accessories[n]);return
  }
  if(op==='rename'&&owned(n)){
   dialog('Đặt tên · '+speciesNames[n],'<label>Tên gọi trong vườn<input id="petAlias" maxlength="14" placeholder="'+speciesNames[n]+'" value="'+(petName(user.petNames?.[n])||'')+'"></label><p role="status">Tối đa 14 ký tự. Xóa tên để trở lại tên gốc.</p>','',button('dismiss','Hủy')+button('alias','Lưu tên',n,false,'gold'));
   return
  }
  if(op==='alias'&&owned(n)){
   const text=$('#petAlias').value.trim(),alias=petName(text);
   if(text&&!alias){popup.querySelector('p').textContent='Dùng chữ, số, khoảng trắng, dấu chấm hoặc gạch ngang.';return}
   user.petNames=Object.fromEntries(f.hatched.map(i=>[i,i===n?alias:petName(user.petNames?.[i])]).filter(([,value])=>value));
   names[n]=alias||speciesNames[n];popup.close();refresh('farm');render();return
  }
  if(op==='eggGuide'){dialog('Trứng bí ẩn',mysteryGuide(f),'',button('dismiss','Đã hiểu',0,false,'gold'));return}
  if(op==='buyEgg'){buyMystery();return}
  if(op==='openEgg'){openMystery();return}
  if(op==='revealEgg'){if(unboxing)revealEgg();return}
  if(op==='heroQuests'){openMissions?.();return}
  if(op==='questEgg'){
   if(!tend(user,0,op)){tone('error');notice('Xong đủ nhiệm vụ hôm nay để nhận trứng.');return}
   f=user.farm;refresh('farm');render();tone('reward');rewardTap();notice('Đã nhận '+resource('egg','+'+mystery.gift));return
  }
  if(op==='gild'){
   if(tend(user,n,op)){f=user.farm;refresh('farm');render();tone('reward');notice('✦ '+names[n]+' đã hóa Ánh kim')}
   return
  }
  if(op==='dispatch'){shipping=true;go(2);return}
  if(op==='petFilter'||op==='petBook'){
   if(op==='petBook'&&n===3){
    // One island with every prize is a shorter way than the book.
    const lands=f.homes.flatMap((jobs,i)=>jobs.some(j=>j.ready<=serverNow())?[i]:[]);
    if(lands.length===1&&!(f.trip?.ready<=serverNow())){root.querySelector('.isle[data-land="'+lands[0]+'"]')?.click();return}
   }
   petFilter=n;section=1;zone=-1;go(3);return
  }
  if(op==='larder'){bench=0;if(unlocked(1))go(1);else notice(lockReason(1));return}
  if(op==='petGarden'){errand=null;homeward=n;go(0);notice(pointsText(f,crops[habitats[homeFor(n)].crop].need)+' để mở '+crops[habitats[homeFor(n)].crop].name);return}
  if(op==='petBack'){
   homeward=0;
   if(popup.open)popup.close();
   if(!owned(n))return;
   selected=n;zone=homeFor(n);section=3;activityPet=0;caring=f.trip?.id!==n;go(3);return
  }
  if(op==='orderBack'){
   const {name,shipping:dock}=errand;
   shipping=dock;go(2);
   if(dock)return;
   const card=Array.from(page.querySelectorAll('.orderCard')).find(el=>el.dataset.name===name);
   if(card)card.scrollIntoView({block:'nearest',inline:'nearest'});
   else notice(name+' không còn chờ nữa. Hàng vẫn còn trong kho.');
   return
  }
  if(op==='feedAll'){
   // Hungry pets eat at once. A meal that only feeds growth, or that takes the
   // last of a crop, shows what it uses first.
   const keep=reserved(),hungry=mealPlan(f,n,keep,serverNow(),true);
   feast=[hungry,mealPlan(f,n,keep)];
   const spent=new Map();
   for(const [,crop] of hungry)spent.set(crop,(spent.get(crop)||0)+1);
   if(hungry.length&&![...spent].some(([crop,used])=>f.stock[crop]-(keep.get(crop)||0)<=used)){runBatch('feedPlan',0);return}
   const all=feast[1],some=hungry.length&&hungry.length<all.length;
   tone('guide');
   dialog((hungry.length?'Bữa ăn cho ':'Bữa phụ cho ')+all.length+' bé',mealSheet(f,n,{plan:all,keep,names,icon}),'<span class="mealSeal">'+art('food')+'</span><p class="eyebrow">'+habitats[n].name+'</p>',button('dismiss','Để sau')+
    (some?button('feedPlan','Chỉ '+hungry.length+' bé đói',0):'')+button('feedPlan','Cho '+all.length+' bé ăn'+(hungry.length?'':' thêm'),1,!all.length,'gold'));
   return
  }
  if(op==='openHome'||op==='pinHome'||op==='dropHome'){
   if(op==='pinHome')pinHome(user,n,Array.from({length:12},(_,i)=>i).find(i=>freeSlot(f,zone,i)));
   if(op==='dropHome')dropHome(user);
   if(op==='openHome')selected=n;else{refresh('farm');tone('guide')}
   building=0;fromSlot=-1;plotPin=null;render();construction();return
  }
  if(op==='reefHome'){popup.close();openTank({view:snapshot()});return}
  if(op==='tradeFood'){
   const deal=foodTrades[n];
   if(!tend(user,id,'tradeFood',n)){tone('error');notice('Cần '+deal.food+' phần ăn.');return}
   f=user.farm;refresh('farm');render();tone('reward');notice('Đã đổi '+deal.food+' phần ăn → '+deal.label);return
  }
  if(op==='feast'){
   if(!tend(user,n,'feast')){tone('error');notice(f.affection[n]>=100?'Đã đạt tối đa thân thiết!':'Cần '+friendship.feastFood+' phần ăn và Pet đang rảnh.');return}
   f=user.farm;refresh('farm');render();tone('reward');notice('🍲 '+names[n]+' +'+friendship.feast+' thân thiết ('+f.affection[n]+'/100)');return
  }
  if(['boostMenu','buyBoost','buyBoostFood','useBoost','boostTarget'].includes(op)){
   if(op==='buyBoost'||op==='buyBoostFood'){
    const byFood=op==='buyBoostFood';
    if(!tend(user,id,op,n)){tone('error');notice('Cần '+(byFood?speedups[n].food+' phần ăn':speedups[n].stars+' sao')+' để mua.');return}
    f=user.farm;refresh('farm');render();tone('buy');notice('Đã mua '+speedups[n].name)
   }else if(op==='boostTarget'){
    const {item,targets}=boosting,target=targets[n];
    if(!target)return;
    if(!tend(user,id,'useBoost',item,{kind:target.kind,id:target.id})){tone('error');notice('Việc này vừa xong hoặc đã hết lượt hôm nay.')}
    else{f=user.farm;refresh('farm');render();tone('reward');notice('⚡ '+targetName(target)+' · nhanh hơn '+speedups[item].short)}
   }else tone('inspect');
   const now=serverNow(),targets=boostTargets(f,now),left=boostsLeft(f,now);
   if(op==='useBoost'){
    if(!f.boosts[n]||!left||!targets.length)return;
    boosting={item:n,targets};
    dialog(speedups[n].name,'<p class="boostIntro">Chọn một việc để tăng tốc.</p><div class="boostList">'+targets.map((t,i)=>
     button('boostTarget','<b>'+targetName(t)+'</b><small>Còn '+time(t.ready-now)+'</small>',i)).join('')+'</div>','',button('boostMenu','Quay lại'));
    return
   }
   const statusLine=(targets.length?'Đang chờ '+targets.length+' việc.':'Chưa có việc nào đang chờ.')+' Còn '+left+'/'+boostLimit+' lượt hôm nay.';
   const rows=speedups.map((item,i)=>{
    const own=f.boosts[i];
    return '<div class="boostRow"><div><b>⚡ '+item.name+'</b><small>Đang có: '+own+' · Giảm '+item.short+' cho một việc</small></div>'+
     '<div class="boostActs">'+button('buyBoost',resource('star',item.stars),i,f.stars<item.stars,'')+
     button('buyBoostFood',resource('food',item.food),i,f.food<item.food,'')+
     button('useBoost','Dùng',i,!own||!targets.length||!left,'gold')+'</div></div>'
   }).join('');
   dialog('Đạo cụ tăng tốc','<p class="boostIntro">'+statusLine+' Mỗi đạo cụ dùng cho một chậu, lò nấu, trứng, ca làm Pet, tàu mây, máy ép hoặc chuyến thám hiểm.</p><div class="boostList">'+rows+'</div>','',button('dismiss','Đóng'));
   return
  }
  if(op==='serve'||op==='crate'){
   const stars=f.stars;
   if(tend(user,id,op,n)){f=user.farm;refresh('farm');render(true);tone('reward');notice(op==='crate'?'Đã giao hàng · +'+trade.pearls[n]+' ngọc · +'+(f.stars-stars)+' sao':'+'+recipes[n].food+' phần ăn')}
   return
  }
  if(op==='taskGo'){
   if(n===5){openTank({view:snapshot()});return}
   if(n===6){library();return}
   if(n===7){zone=-1;section=hasTrip()?2:1;go(3);return}
   if(n===8){zone=-1;section=0;go(3);return}
   if(n===9){shipping=true;go(2);return}
   if(n===1)bench=1;
   if(n===2)shipping=false;
   if(n===3){zone=-1;section=3}
   go(n);return
  }
  if(op==='questTab'){daily=!!n;render(true);return}
  if(op==='port'){shipping=!!n;render(true);return}
  if(op==='cargo'){
   const step=f.cargo?.step||0,stars=f.stars;
   if(!tend(user,id,'cargo',n,step)){notice('Kiểm tra nguyên liệu và thời gian chờ.');return}
   f=user.farm;refresh('farm');render(true);tone('reward');
   const order=freight[n];
   if(f.cargo)notice(order.steps[step].name+' · '+time(order.steps[step].seconds*1000));
   else reward('Tàu mây đã cập bến','+'+(f.stars-stars)+' sao · +'+order.pearls+' ngọc cá'+(order.seeds?' · +'+order.seeds+' hạt hiếm':'')+' · +'+trade.boat+' vàng · '+heroExp(exp.cargo),farmIcon(2));
   return
  }
  if(op==='station'){
   popup.close();bench=n===2&&!f.pressBuilt&&(f.harvests<gates.press||!open('press'))||n===1&&f.harvests<gates.cook?0:n;
   if(f.harvests)go(1);else go(0);return
  }
  if(op==='library'){
   tone('inspect');
   if(popup.open){library();return}
   if(tab===3||detail){petFilter=0;section=1;zone=-1;caring=false;go(3)}
   else if(tab===1)works();else library();return
  }
  if((op==='grow'||op==='cultivar')&&tab===2&&!popup.open){
   const card=b.closest('.orderCard');
   homeward=0;errand={name:card?.dataset.name||'Tàu mây',shipping}
  }
  if(op==='cultivar'){tone('inspect');cultivar(n);return}

  if(op==='training'){training(n);return}
  if(op==='research'||op==='mastery'||op==='upgradeBuild'){
   const ok=op==='mastery'?tend(user,n,op,f.mastery[n]+1):
    op==='research'?tend(user,id,op,n,f.research[n]+1):
    tend(user,selected,op,n,{area:zone,rank:f.builds[zone].find(b=>b.slot===n)?.rank+1});
   if(!ok){popup.close();notice('Chưa đủ điều kiện nâng cấp.');return}
   f=user.farm;id=f.helper;refresh(op==='mastery'&&user.look[32]===n?'avatar':'farm');preview=-1;render();tone('reward');
   if(op==='research')cultivar(n);
   else if(op==='mastery'){popup.close();voice('greet',n);notice(eggName(n,names[n],true)+' · '+masteryNames[f.mastery[n]])}
   else construction();
   return
  }
  if(op==='stepTier'){
   const to=view.altitude+n;
   if(to>=0&&to<tiers(f)){tone('lift',to);fly(to)}
   return
  }
  if(op==='lift'){
   dialog('Chọn tầng',terraces.slice(0,tiers(f)).map(([name],i)=>button('toTier',(i+1)+' · '+name,i,false,view.altitude===i?'gold':'')).reverse().join(''));
   return
  }
  if(op==='toTier'){popup.close();tone('lift',n);fly(n);return}
  if(op==='floor'&&n>=tiers(f)&&!popup.open){journey();return}
  if(op==='floor'){if(popup.open){popup.close();go(0);fly(Math.min(tiers(f)-1,n),false)}floorInfo(n);return}
  if(op==='stockAll'){stockAll=!stockAll;render();return}
  if(op==='millLess'||op==='millMore'){
   const {mill,food}=crops[n],most=Math.floor(Math.min((f.stock[n]-(reserved().get(n)||0))/mill,(larder(f)-f.food)/food));
   batchPick.set(n,Math.max(1,Math.min(most,Math.min(most,batchPick.get(n)??most)+(op==='millMore'?1:-1))));
   render();return
  }
  if(op==='bench'){
   if(n===1&&f.harvests<gates.cook||n===2&&f.harvests<gates.press&&!f.pressBuilt)return;
   bench=n;render(true);return
  }
  if(op==='explorer'&&!f.trip&&owned(n)&&idle(n)){
   explorer=n;
   const list=$('.trailRoster'),offset=list.scrollTop;
   render();
   $('.trailRoster').scrollTop=offset;
   $('.trailRoster [aria-pressed=true]')?.focus({preventScroll:true});return
  }
  if(op==='season'){
   const sky=climate(serverNow());
   dialog(sky.name,'<p>Từ '+points(gates.terrace)+' điểm vườn, hái '+crops[sky.favorite].name+' được thêm '+perks.season+' phần ăn mỗi '+perkMinutes()+' phút cây lớn. Cây đột biến cho '+rare.stars+' sao và '+rare.seeds+' hạt hiếm. Trời mưa đổi cơ hội đột biến từ '+comma(rare.chance)+'% thành '+comma(rare.rain)+'%.</p>',art(sky.favorite));return
  }
  if(op==='pinRecipe'||op==='pinOrder'){
   const kind=op==='pinOrder'?'order':'recipe';
   const old=pinned(f,user.farmPin);
   if(old?.index===n&&old.kind===kind){
    delete user.farmPin;refresh('farm');render();return
   }
   user.farmPin={kind,index:n,turn:f.delivered};refresh('farm');go(0);notice('Đã ghim · Chạm cờ để xem nguyên liệu.');return
  }
  if(op==='pinBack'){
   popup.close();const plan=pinned(f,user.farmPin);
   if(!plan)return;
   bench=1;shipping=false;go(plan.kind==='recipe'?1:2);
   page.querySelector('[data-farm="'+(plan.kind==='recipe'?'cook':'deliver')+'"][data-index="'+plan.index+'"]')?.scrollIntoView({block:'center'});
   return
  }
  if(op==='pinPick'){popup.close();jump(n);return}
  if(op==='jump'){
   const pin=pinned(f,user.farmPin);
   if(pin){
    dialog(pin.name,'<div class="uses">'+needs(pin.uses)+'</div><p>'+pin.hint+'</p>','',
     button('dismiss','Đóng')+button('pinBack',pin.kind==='recipe'?'Xưởng':'Giao hàng')+
     (pin.ready>=0?button('pinPick','Tới chậu',pin.ready,false,'gold'):pin.grow!=null?button('grow','Gieo',pin.grow,false,'gold'):''));
    return
   }
   if(f.nest?.ready<=serverNow()){execute('hatch',0);return}
   const {plots,missing}=harvestPlan(f,id,serverNow()),i=plots[0]?.i;
   if(missing||!plots.length&&f.plots.some(p=>p&&p.ready<=serverNow())){
    const recipesReady=recipes.map((recipe,index)=>({...recipe,index}))
     .filter(r=>r.need<=f.harvests&&enough(f,r.uses))
     .sort((a,b)=>b.uses.reduce((sum,[,q])=>sum+q,0)-a.uses.reduce((sum,[,q])=>sum+q,0));
    const best=recipesReady[0];
    bench=best&&f.harvests>=gates.cook&&f.queue.length<oven.slots+f.oven?1:0;
    go(1);
    if(bench===1){
     const suggestion=page.querySelector('[data-farm=cook][data-index="'+best.index+'"]');
     suggestion?.closest('article')?.classList.add('suggestedRecipe');
     suggestion?.scrollIntoView({block:'nearest'})
    }
   }
   else if(i>=0)jump(i);
   else if(f.queue.some(j=>j.ready<=serverNow())){bench=1;go(1)}
   else if(f.plots.some(Boolean))jump(f.plots.indexOf(f.plots.filter(Boolean).sort((a,b)=>a.ready-b.ready)[0]));
   else floorInfo(view.altitude);
   return
  }
  if(op==='row'){rowsShown[n]=(rowsShown[n]+1)%tierRows(f,n);render();fly(n,false);return}
  if(op==='potInfo'){potInfo(n);return}
  if(op==='plot'&&f.plots[n]?.ready>serverNow()){
   heldPot=n;
   if(!f.plots[n].watered)execute('sprinkle',n);
   else{updatePlots(page);notice('Đã tưới · Còn '+time(f.plots[n].ready-serverNow()))}
   return
  }
  if(op==='score'){if(popup.open)persistGuide();scoreGuide();return}
  if(op==='journey'){if(popup.open)persistGuide();journey();return}
  if(op==='journeyLink'){
   popup.close();
   if(n===2){shipping=true;go(2)}
   else if(n===1){bench=1;go(1)}
   else if(n===3){
    selected=jobTarget(f,serverNow());activityPet=selected;caring=!!selected;
    if(selected&&selected===f.trip?.id){caring=false;section=2;zone=-1;go(3);return}
    section=selected?3:0;zone=selected?homeFor(selected):-1;go(3);
    const job=$('.carePanel [data-farm=gather],.carePanel [data-farm=work]');
    if(job)job.scrollIntoView({block:'nearest'});
    if(job?.disabled&&job.dataset.farm==='work')notice('Cần '+crops[habitats[zone].crop].name+' để giao việc')
   }else{section=n;zone=-1;go(3)}
   return
  }
  if(op==='toQuests'){popup.close();go(unlocked(4)?4:0);return}
  if(op==='confirmAwaken'){
   dialog('Thức tỉnh '+eggName(n,names[n]),'Dùng '+awakenCost+' sao, '+awakenCrops.map(([i,n])=>n+' '+crops[i].name.toLowerCase()).join(' và ')+' để thức tỉnh vĩnh viễn.',farmIcon(3),button('dismiss','Để sau')+button('awaken','Thức tỉnh',n,false,'gold'));return
  }
  if(op==='guide'){guide();return}
  if(op==='dismiss'){if(tray&&!popup.open){closeTray();tick()}else popup.close();persistGuide();return}
  if(op==='reef'){openTank({view:snapshot()});return}
  if(op in batches){runBatch(op,n);return}
  if(op==='lesson'){
   popup.close();persistGuide();go(0);
   if(f.nest||f.hatched.length)return;
   op='breed';n=0
  }
  if(op==='tab'){
   if(!unlocked(n))return;
   if(b.closest('nav')){
    // Keep a repeated tap on the garden from dropping a live gesture.
    if(n===0&&tab===0&&!detail){updateTabs();return}
    // Rapid switches only mount the final page. Keep the buttons responsive
    // while the next page builds its planter grid or book of recipes.
    for(const el of root.querySelectorAll('nav [data-farm=tab]'))el.setAttribute('aria-pressed',String(el===b));
    cancelWarmup();switching=true;
    tabJob.run(()=>{switching=false;if(!closed&&root.isConnected)changeTab(n)});
    return
   }
   changeTab(n);return
  }
  if(op==='storeBuild'||op==='restoreBuild'){
   if(!tend(user,selected,op,n,{area:zone})){notice('Dời công trình để trống một ô ven bờ.');return}
   f=user.farm;refresh('farm');plotPin=null;fromSlot=-1;render();construction();return
  }
  if(op==='construct'||op==='structure'){building=n;fromSlot=-1;plotPin=null;construction();return}
  if(op==='pin'){
   const r=b.getBoundingClientRect(),scroll=popup.scrollTop;
   plotPin=e.detail?{x:2*(e.clientX-r.left)/r.width-1,z:2*(e.clientY-r.top)/r.height-1}:{x:0,z:0};
   construction();popup.scrollTop=scroll;return
  }
  if(op==='lot'||op==='confirmSite'){
   const item=f.builds[zone].find(b=>b.slot===n);
   if(item&&op==='lot'){plotPin=null;fromSlot=fromSlot===n?-1:n;construction();return}
   if(op==='lot'&&fromSlot<0&&!building&&(user.aquarium?.pearls||0)<furnitureCost(0)){
    pinHome(user,selected,n);refresh('farm');tone('guide');render();construction();return
   }
   const point=op==='confirmSite'?plotPin:undefined;
   if(!tend(user,selected,fromSlot<0?'build':'moveBuild',n,{area:zone,kind:building,from:fromSlot,point})){
    const feedback=popup.querySelector('.siteEditor button:last-child');
    if(feedback)feedback.textContent='Vị trí đã chật. Chọn điểm khác trên sơ đồ.';
    return
   }
   f=user.farm;
   const moved=fromSlot>=0,housed=!moved&&!building;
   if(housed&&user.homeGoal?.pet===selected)dropHome(user);
   refresh('farm');popup.close();tone('reward');render();
   if(!housed){notice(moved?'Đã dời công trình':'Đã xây '+structures[building]);return}
   const owner=selected;
   dialog(eggName(owner,names[owner])+' có nhà riêng rồi!','<p>Từ ca sau, mỗi ca bé mang về thêm <b>'+builds.bonus[0]+' sao</b>.</p>','<canvas class="petReward3d" width="320" height="320" aria-hidden="true"></canvas>',button('dismiss','Xem nhà của bé',0,false,'gold'));
   showRewardPet(owner);
   popup.addEventListener('close',()=>{if(!closed)pasture?.react(owner,'play')},{once:true});return
  }
  if(op==='island'){upgradeIsland();return}
  if(op==='words'){words(n);return}
  if(op==='wordGo'){wordGo(wordPlaces[n]);return}
  if(op==='planEggs'){popup.close();section=0;zone=-1;go(3);return}
  if(op==='zoom'){
   zoomed=!zoomed;
   $('.skyChart').classList.toggle('zoomed',zoomed);
   b.textContent=zoomed?'− Thu nhỏ':'＋ Phóng to';
   b.setAttribute('aria-pressed',String(zoomed));
   restoreMap?.();return
  }
  if(op==='careGuide'){guide();return}
  if(op==='watchPet'){
   const watching=pasture?.watchPet();
   if(watching!==undefined)b.textContent=watching?'1×':'Ngắm';
   return
  }
  if(op==='hideCare'){focusResident(selected,false);return}
  if(op==='activities'&&n===selected&&caring){
   activityPet=activityPet===n?0:n;
   $('.carePanel').innerHTML=withIcons(careContent(n));
   return
  }
  if(op==='resident'){
   if(selected===n)toggleCare();
   else if(f.layout[zone].includes(n))focusResident(n,true);
   if(caring&&owned(n))voice('greet',n)
   return
  }
  if(op==='grow'){
   if(tab===3&&!popup.open&&(caring||detail))homeward=detail||selected;
   popup.close();
   if(b.dataset.pet||'find' in b.dataset){
    const ripe=f.plots.findIndex(p=>p?.crop===n&&p.ready<=serverNow());
    const planted=ripe<0?f.plots.findIndex(p=>p?.crop===n):ripe;
    if(planted>=0){
     crop=n;go(0);jump(planted);
     notice((ripe<0?'Đang trồng ':'Chạm để hái ')+crops[n].name);return
    }
   }
   if(crops[n].need>f.harvests){
    notice(pointsText(f,crops[n].need)+' để mở '+crops[n].name+'.');return
   }
   if(missing(n)){cultivar(n);return}
   crop=n;
   const pot=f.plots.includes(null)?nextPlot():-1;
   const floor=pot>=0?selectRow(pot):-1;
   go(0);if(floor>=0)fly(floor);
   if(pot<0)notice('Hết chậu trống');
   else seedList('plot',pot,pot);
   return
  }
  if(op==='islandEgg'){popup.close();section=0;zone=-1;go(3);focus(n);return}
  if(op==='homes'){
   if(n>=0&&!unlockedIsland(f,n)){
    const home=habitats[n],k=home.pets.find(k=>canBreed(f,eggs[k-1]))||home.pets[0];
    dialog(home.name+' · '+islandTiers[n],'<div class="islandKey"><div><p>Ấp 1 bé trứng để mở đảo</p>'+eggName(k,'Bí ẩn')+'<p>'+petWork[k]+' · Từ '+home.stars+' sao mỗi ca</p></div></div>','<span class="mysteryEgg">'+hatchEgg(k)+'</span>',
     button('dismiss','Để sau')+button('islandEgg','Xem trứng',k,false,'gold'));
    return
   }
   popup.close();
   if(n>=0)lastIsland=n;else if(zone>=0)lastIsland=zone;
   caring=false;activityPet=0;section=3;zone=n;
   if(zone>=0){
    const pets=habitats[zone].pets;
    const first=f.homes[n][0];
    selected=pets.includes(detail)?detail:first?.id||(pets.includes(id)?id:f.layout[n][0]||pets[0]);
    if(first?.id===selected&&first.ready<=serverNow())caring=true
   }
   go(3);return
  }
  if(op==='nursery'){if(n===2&&!hasTrip())return;petFilter=0;section=n;zone=-1;go(3);return}
  if(op==='floorSeeds'||op==='tradeSeed'){
   const fromGuide=!!popup.querySelector('.seedGuide');
   if(!tend(user,id,op,n))return;
   f=user.farm;refresh('farm');tone('reward');rewardTap();
   render();
   if(fromGuide)seedGuide(seedSource);else floorInfo(n);
   return
  }
  if(op==='seedGuide'){seedGuide(n);return}
  if(op==='seedPage'){seedPage(n);return}
  if(op==='seedBack'){
   if(tray)popup.close();
   else if(n||!sowing)library();
   else seedList(sowing.op,sowing.from,sowing.to);
   return
  }
  if(op==='seedTrip'||op==='seedShip'||op==='seedHome'){
   popup.close();sowing=null;
   if(op==='seedShip'){shipping=true;go(2)}
   else{section=op==='seedTrip'?2:3;zone=-1;go(3)}
   return
  }
  if(op==='seed'&&tray&&!popup.open){
   crop=tray.seed=n;
   if(tray.from>=0)execute('plot',tray.from,tray.to,true);
   else{syncTray();tick()}
   return
  }
  if(op==='seed'&&sowing){
   const {op:action,from,to}=sowing;
   sowing=null;popup.close();
   if(action==='plot'&&f.plots[from])return;
   crop=n;execute(action,from,to,true);return
  }
  if(op==='trialOrders'){popup.close();shipping=false;go(2);return}
  if(op==='openParent'){if(owned(n))popup.close();focus(n);return}
  if(op==='inspect'){if(owned(n))voice('greet',n);else tone('inspect');focus(n);return}
  if(op==='profileTab'&&detail){profileTab=n;preview=-1;asking=false;showPet();page.scrollTop=0;tick();return}
  if(op==='askLevel'&&detail){asking=!!n;calm=performance.now()+400;showPet();tick();page.querySelector(asking?'.askLevel .gold':'[data-farm=askLevel]')?.focus({preventScroll:true});return}
  if(op==='preview'){preview=n;render();return}
  if(op==='next'||op==='prev'){
   const group=tab===3&&section===3&&zone>=0?habitats[zone].pets.filter(owned).sort(byGrade):
    visibleSpecies();
   const hatched=group.filter(owned);
   if(hatched.length>1)focus(hatched[(hatched.indexOf(detail)+(op==='next'?1:-1)+hatched.length)%hatched.length]);
   else notice('Ấp thêm trứng để xem Pet tiếp theo');
   return
  }
  if(['pet','play','dance','ball','brush','bath'].includes(op)){interact(op,detail||selected);return}
  if(op==='equip'&&owned(n)){
   user.look[32]=user.look[32]===n?0:n;voice(user.look[32]?'join':'away',n);refresh();render();notice(user.look[32]?eggName(n,names[n],true)+' sẽ đi cùng bạn!':'Pet đã về vườn.');return
  }
  if(op==='meal'){
   const pet=+b.dataset.pet;
   if(pet===(detail||selected))execute(op,pet,n);
   return
  }
  execute(op,n)
 };
 // One tap for every pot, crop, prize or resident in reach.
 const batches={
  waterAll:{run:()=>waterAll(user,id),sound:'sprinkle',done:n=>'Đã tưới '+n+' chậu',none:'Mọi chậu đã được tưới'},
  millAll:{run:i=>{const count=millAll(user,id,i,reserved().get(i),undefined,batchPick.get(i));batchPick.delete(i);return count},sound:'mill',done:(n,old)=>'Đã xay '+n+' mẻ · '+foodGain(old,f),none:'Nông sản này đang giữ cho đơn đã ghim'},
  claimAll:{run:()=>claimAll(user,id),sound:'reward',done:(n,old)=>['Đã nhận '+n+' quà','+'+(f.stars-old.stars)+' sao',foodGain(old,f)].filter(Boolean).join(' · '),none:'Chưa có quà để nhận'},
  feedPlan:{run:i=>feedPets(user,feast[i]),sound:'reward',none:'Hết món cho các bé trên đảo',done:(n,old)=>{
   const grown=f.layout[zone].filter(k=>petLevel({farm:f},k)>petLevel({farm:old},k));
   return n+' bé đã ăn'+(grown.length>1?' · '+grown.length+' bé lên cấp':grown.length?' · '+names[grown[0]]+' lên cấp '+levelOf(grown[0]):'')
  }},
  workAll:{run:i=>workIsland(user,i,reserved()),sound:'work',done:n=>'Đã giao việc cho '+n+' bé',none:'Chưa có Pet rảnh hoặc hết nông sản để làm việc'}
 };
 function runBatch(op,n){
  const {run,sound,done,none}=batches[op],before=f,count=run(n);
  if(!count){tone('error');notice(none);return}
  f=user.farm;refresh('farm');tone(sound,n);rewardTap();
  if(op==='feedPlan'){calm=performance.now()+400;if(popup.open)popup.close()}
  if(op==='waterAll')refreshPlots(before);
  else render();
  if(op==='feedPlan')for(const k of f.layout[zone])if(f.fed[k]>before.fed[k])pasture?.react(k);
  notice(done(count,before))
 }
 function execute(op,n,to=n,confirmed=false){
  if(!confirmed&&(op==='plantAll'||op==='plot'&&!f.plots[n])){
   if(op==='plot'&&tray?.seed>=0&&f.seeds>=seedCost(tray.seed)){crop=tray.seed;execute(op,n,to,true);return}
   if(op==='plantAll')closeTray();
   seedList(op,n,to);tone('guide');return
  }
  const picking=op==='plot'||op==='collect',origins=[];
  if(picking&&!simple&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const view=$('.grove')?.getBoundingClientRect();
   for(const el of page.querySelectorAll('[data-phase=ripe]')){
    const i=+el.dataset.index;
    if(op==='plot'&&(i-n)*(i-to)>0)continue;
    const rect=el.getBoundingClientRect();
    if(view&&rect.top<view.bottom&&rect.bottom>view.top)origins.push({i,rect})
   }
  }
  const feeding=op==='meal'||op==='evolveFeed';
  const k=['helper','meal','evolveFeed','work','gather','awaken'].includes(op)?n:op==='travel'?explorer:id;
  const level=levelOf(k),oldGrade=k?evolution(user,k):0,before=f,{coins=0,xp=0}=user;
  // Only a gesture across pots can span indices. Work targets a pet and its island.
  const sweeping=(op==='plot'||op==='sprinkle')&&to!==n;
  if(op==='work'||op==='gather')n=homeFor(k);
  if(feeding)n=to;
  if(!(sweeping?sweep(user,k,n,to,crop,serverNow(),op==='sprinkle'):tend(user,k,op,n,feeding?0:crop))){
   tone('error');
   const missing=picking&&harvestPlan(f,id,serverNow(),op==='plot'?n:undefined).missing;
   if(missing)notice('Cần thêm '+missing+' chỗ · Mở Xưởng');
   else if(op==='customer'&&visitor(f,serverNow()).turn!==n){render(true);notice('Khách vừa rời đi. Hàng vẫn còn trong kho.')}
   else if(stored(f)>=capacity(f))notice('Kho đầy · Xay hoặc giao hàng');
   else notice('Chưa đủ điều kiện');
   return
  }
  // Goals reached by this step pay on refresh, so note its own reward first.
  const paid={coins:(user.coins||0)-coins,xp:(user.xp||0)-xp};
  f=user.farm;id=f.helper;refresh('farm');updateTabs();
  if(feeding){calm=performance.now()+400;asking=false}
  if((op==='hatch'||op==='breed')&&popup.open)popup.close();
  if(op==='hatch'){
   const newborn=eggs[before.nest.index].pet;
   voice('hatch',newborn);section=3;zone=homeFor(newborn);selected=newborn;caring=false;go(3);
   if(newborn===1&&newKeeper()){
    notice('Đã đón '+eggName(1,names[1],true));return
   }
   popup.addEventListener('close',()=>{
    if(!closed&&zone===homeFor(newborn)){
     pasture?.react(newborn,'play');
     const egg=page.querySelector('.wanderer[data-index="'+newborn+'"]');
     if(egg&&!matchMedia('(prefers-reduced-motion: reduce)').matches)egg.animate([{opacity:0},{opacity:1}],{duration:540})
    }
   },{once:true});
   reward((before.layout[zone].length?'Đã đón ':'Mở '+habitats[zone].name+' · ')+eggName(newborn,names[newborn])+(f.variants.includes(newborn)?' · Ánh kim':''),'Chạm hình Pet trong danh sách để chăm sóc. Chạm lại để bỏ chọn.'+(firstHome()?' '+pointsText(f,gates.cook)+' để mở bản đồ.':''),art('egg'));return
  }
  if(feeding||op==='awaken')preview=-1;
  if(op==='work'||op==='gather')activityPet=0;
  if(popup.open&&!['style','pot'].includes(op))popup.close();
  const higher=tiers(f)>tiers(before);
  if(feeding)voice(levelOf(k)>level?'level':'feed',k);
  else if(op==='awaken'||op==='work'||op==='helper')voice(op,k);
  else if(op==='gather')voice('home',k);
  else if(op==='travel'||op==='return')voice(op==='travel'?'trip':'home',op==='travel'?k:before.trip.id);
  else if(higher)tone('gardenUnlock');
  else if(op==='plot')tone(before.plots[n]?'harvest':'sow',before.plots[n]?.crop||0);
  else tone(op==='upgrade'?'barn':op,n);
  if(op==='expand')n=selectRow(f.plots.length-1);
  // Keep the scroll container, touch capture and existing pots on routine changes.
  const patch=tab===0&&!detail&&!higher&&(before.harvests>0||!f.harvests)&&
   ['plot','collect','sprinkle','plantAll','rain'].includes(op);
  if(patch){
   if(before.harvests<f.harvests)rewardTap();
   refreshPlots(before);
  }
  else if(feeding&&!detail&&levelOf(k)===level&&selected===k&&caring&&mounted?.isConnected){
   const panel=$('.carePanel'),top=panel.scrollTop;
   const focus=panel.contains(document.activeElement)?document.activeElement.dataset.farm:null;
   panel.innerHTML=withIcons(careContent(k));panel.scrollTop=top;
   if(focus)panel.querySelector('[data-farm="'+focus+'"][data-index="'+n+'"]')?.focus({preventScroll:true});
   updateMoney();tick()
  }else render();
  // The 3D viewer is paused while the prize dialog covers it.
  if(op==='awaken'||feeding&&levelOf(k)>level){
   popup.addEventListener('close',()=>{if(!closed){if(page.querySelector('.clearing'))pasture?.react(k,'play');else model?.interact('play')}},{once:true})
  }
  if(op==='pot'||op==='style'){potInfo(n);return}
  if(op==='expand'){fly(n);notice(f.plots.length===quickHarvestMin?'Đã mở Thu nhanh. Dùng khi có cây chín.':'Đã mở chậu '+(3*rowsShown[n]+1)+'–'+(3*rowsShown[n]+3));return}
  if(op==='customer'){notice('Đã giao · '+(f.stars>before.stars?'+'+(f.stars-before.stars)+' sao · ':'')+'+'+visitor(before,serverNow()).gold+' vàng · '+heroExp(exp.guest));return}
  if(op==='pressUpgrade'){notice('Máy ép cấp '+(1+f.pressRank)+' · '+span(pressSeconds(f)*1000)+' mỗi mẻ');return}
  if(op==='syrup'){notice(foodGain(before,f)+' · +1 mật dâu');return}
  if(op==='awaken'){
   const newGrade=evolution(user,k);
   const pair='<span class="evoPair">'+comparison(k,oldGrade,newGrade)+'</span>';
   reward(eggName(k,names[k])+' đã thức tỉnh','Hào quang đôi và thêm '+perks.awake+' phần ăn mỗi '+perkMinutes()+' phút cây lớn khi chăm vườn.',pair);
   rewardsGallery.update();return
  }
  if(op==='buildIsland'){const rank=f.lodges[n].rank;reward(habitats[n].name+' lên cấp '+rank,'<b>Mới có trên đảo:</b> '+islandNews(n,rank)+'.<br>Đảo giờ sinh '+lodging.stars[rank-1]+' sao mỗi '+spell(lodging.minutes)+'.','<img class="islandAfter" alt="" src="art/haven-'+n+'-'+rank+'.webp">');return}
  if(op==='improve'){reward('Đã nâng '+terraces[n][0],'Chậu ở tầng này cho thêm '+perks.improved+' phần ăn mỗi '+perkMinutes()+' phút cây lớn.');return}
  if(op==='rain'){root.classList.add('shower');notice('Mưa sao đã làm chín cả vườn!');return}
  if(feeding){
   if(levelOf(k)>level){
    const grade=levelOf(k),newGrade=evolution(user,k),next=grade<levels.length?'Cấp '+(grade+1)+' · '+abilities[grade]:'Thức tỉnh · '+traits[k].legend;
    const icon=newGrade!==oldGrade?'<span class="evoPair">'+comparison(k,oldGrade,newGrade)+'</span>':'<span class="evoPair">'+portrait(k,newGrade)+'</span>';
    reward(eggName(k,names[k])+' lên cấp '+grade,abilities[grade-1]+' · '+specialty(k,grade-1)+
     '<span class="petNext"><i style="background-position:'+portraitPosition(k)+'"></i>'+next+'</span>',icon);
    rewardsGallery.update()
   }
   else{
    if(page.querySelector('.clearing'))pasture?.react(k);else model?.interact('pet');
    notice(eggName(k,names[k],true)+' ăn '+crops[n].name+(level<levels.length?' · +'+(f.fed[k]-before.fed[k])+' XP':f.affection[k]>before.affection[k]?' · No '+petMeal(n).hours+' giờ · +'+(f.affection[k]-before.affection[k])+' thân thiết':''))
   }
  }else if(op==='claim')notice(['Đã nhận '+(f.stars-before.stars)+' sao',foodGain(before,f)].filter(Boolean).join(' · '));
  else if(op==='pickup'||op==='return'||op==='take'||op==='gather'||op==='gatherAll')reward(op==='return'?'Thám hiểm thành công':op==='gather'?eggName(k,names[k])+' · '+petWork[k]:op==='gatherAll'?'Đã nhận tất cả ca xong':'Đã nhận thưởng',
   [...f.goods.map((v,i)=>v>before.goods[i]?'+'+(v-before.goods[i])+' '+recipes[i].name:''),op==='gather'||op==='gatherAll'?shardReward(before.shards,f.shards):'',f.stars>before.stars?'+'+(f.stars-before.stars)+' sao'+(op==='gather'&&houseShare(before,k)?' (nhà riêng góp '+houseShare(before,k)+')':''):'',foodGain(before,f),f.seeds>before.seeds?'+'+(f.seeds-before.seeds)+' hạt hiếm':'',f.relics>before.relics?'+1 trứng ánh kim':'',op==='return'&&before.trip.id===20&&f.mastery[20]?'+'+mastery.sea*f.mastery[20]+' ngọc cá':'',op==='pickup'?'Đầy lại sau '+spell(lodging.minutes*lodging.cycles)+', tối đa '+islandStatus(f,n).most+' sao':''].filter(Boolean).join(' · '));
  else if(op==='breed')notice('Đang ấp '+names[eggs[n].pet]);
  else if(op==='work')rewardTap();
  else if(op==='helper')notice(eggName(n,names[n],true)+' đang chăm vườn.');
  else if(op==='deliver')notice('Đã giao hàng · +'+(f.stars-before.stars)+' sao · +'+paid.coins+' vàng · '+heroExp(paid.xp));
  else if(op==='oven'||op==='upgrade')reward('Nâng cấp thành công',op==='oven'?'Lò chứa được '+(oven.slots+f.oven)+' món.':'Kho chứa được '+capacity(f)+' nông sản và '+larder(f)+' phần ăn.');
  else if(op==='cook')notice('Đã thêm vào lò bánh.');
  else if(op==='mill'||op==='seedFood')notice('+'+(f.food-before.food)+' phần ăn');
  else if(f.harvests>before.harvests||f.log.harvests!==before.log.harvests){
   if(origins.length){
    const target=$('nav [data-farm=tab][data-index="1"]')?.getBoundingClientRect();
    if(target)for(const [j,{i,rect}] of origins.filter(({i})=>{
     const index=i>=tiers(before)*3?i+3*(tiers(f)-tiers(before)):i;
     return !f.plots[index]||f.plots[index].ready!==before.plots[i].ready
    }).slice(0,6).entries()){
     const fruit=document.createElement('span');fruit.className='basketFly';
     fruit.innerHTML=art(before.plots[i].crop);root.append(fruit);
     const x=rect.left+rect.width/2,y=rect.top+rect.height*.42;
     fruit.style.left=x+'px';fruit.style.top=y+'px';
     const dx=target.left+target.width*.5-x,dy=target.top+target.height*.4-y;
     const flight=fruit.animate([{transform:'scale(.8)'},{transform:'translate('+dx*.38+'px,'+(dy*.34-45)+'px) scale(1.24)',offset:.4},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.3)'}],{duration:545,delay:j*52,easing:'ease-in',fill:'both'});
     flight.onfinish=flight.oncancel=()=>fruit.remove()
    }
   }
   const opened=crops.filter(c=>c.need>before.harvests&&c.need<=f.harvests).map(c=>c.name);
   if(higher){
    const next=tiers(f)-1;
    opened.push('Tầng '+(next+1)+' · '+terraces[next][0]+' · thêm 3 chậu'+(floorSeeds(f,next)?' · Nhận '+floorSeeds(f,next)+' hạt ở Chọn giống':''));
    popup.addEventListener('close',()=>{
     if(closed)return;
     fly(next);
     if(simple||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
     const terrace=$('.cloudRow[data-floor="'+next+'"]');
     terrace?.animate([{opacity:.46,scale:'.86'},{opacity:1,scale:'1.03'},{scale:'1'}],{duration:820,easing:'ease-out'})
    },{once:true})
   }
   if(before.plots.length<quickHarvestMin&&f.plots.length>=quickHarvestMin)opened.push('Đã mở Thu nhanh. Dùng khi có cây chín.');
   // A new player hears about each door from the level notice instead.
   if(!before.harvests&&!paced(user))opened.unshift('Xưởng');
   if(opened.length===1&&!before.harvests){notice('Đã mở '+opened[0]);return}
   if(before.harvests<gates.cook&&f.harvests>=gates.cook&&!paced(user))opened.push('Công thức · Nhiệm vụ · Trứng Mèo cam'+(f.hatched.length?' · Bản đồ Pet':''));
   if(before.harvests<gates.deliver&&f.harvests>=gates.deliver&&open('orders'))opened.push('Giao hàng · Nâng kho và lò');
   if(before.harvests<gates.crate&&f.harvests>=gates.crate&&open('cargo'))opened.push('Tàu mây · Gửi hàng lấy ngọc cá');
   if(before.harvests<gates.terrace&&f.harvests>=gates.terrace)opened.push('Nâng cấp tầng');
   if(opened.length)reward('Vừa mở khóa',opened.join(' · '),farmIcon(0));
   else notice('Đã hái '+(f.log.harvests-(before.log.day===f.log.day?before.log.harvests:0))+' ô · +'+points(f.harvests-before.harvests)+' điểm vườn')
  }
 };
 // A goal opens the place where it is done. A place that waits for garden points
 // says so over the garden, where they are earned.
 function arrive(){
  const [n,need]={orders:[2],cargo:[2,open('cargo')&&!f.cargo&&gates.crate],quests:[4],oven:[1,gates.cook],press:[1,!f.pressBuilt&&gates.press],trips:[3],build:[3]}[spot];
  if(!unlocked(n)||f.harvests<need){render();notice(unlocked(n)?pointsText(f,need)+' để mở '+(spot==='cargo'?'Tàu mây':spot==='press'?'Máy ép dâu':'lò nấu'):lockReason(n));return}
  bench=spot==='oven'?1:spot==='press'?2:0;shipping=spot==='cargo';
  zone=-1;section=spot==='trips'&&hasTrip()?2:3;
  if(spot==='build'&&f.hatched.length){
   // An island with a pet at work cannot be built on until its shift is over.
   selected=f.hatched.find(k=>!f.homes[homeFor(k)].length)||f.hatched[0];zone=homeFor(selected)
  }
  go(n);
  if(spot==='build'&&zone>=0)construction();
  if(spot==='trips'&&!hasTrip())notice('Cho một bé lên cấp 2 để đi thám hiểm');
  if(spot==='orders')page.querySelector('.orderCard.payable')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 const planned=(buildHome||spot==='build')&&homeGoal(user);
 if(planned){
  // Back from the reef with enough pearls: the same place, ready to build.
  tab=section=3;zone=planned.area;selected=planned.pet;render();construction()
 }else if(resumeView)restore(resumeView.view);
 else if(!spot)render();
 else arrive();

}
