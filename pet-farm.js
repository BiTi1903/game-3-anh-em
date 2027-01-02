// Đảo Mây and Đảo Pet share one screen. This file opens and closes it and joins its parts.
// `ui` is what is on screen now, `app` holds what the parts offer each other. A part takes
// from `app` what earlier parts gave, and calls later ones as app.name() when it runs.
import {stopFanfare} from './fanfare.js?v=ee231cc7d56b';
import {button} from './farm-controls.js?v=ee231cc7d56b';
import {homeGoal} from './home-goal.js?v=ee231cc7d56b';
import {serverNow} from './clock.js?v=ee231cc7d56b';
import {farmDay,floors,gardenState,heldFood,hungryPets,tend} from './farm.js?v=ee231cc7d56b';
import {visits} from './farm-visits.js?v=ee231cc7d56b';
import {places} from './places.js?v=ee231cc7d56b';
import {playGuide} from './play-guide.js?v=ee231cc7d56b';
import {isOpen} from './journey.js?v=ee231cc7d56b';
import {afterPaint} from './after-paint.js?v=ee231cc7d56b';
import {changeSeason} from './world.js?v=ee231cc7d56b';
import {petName} from './garden-guide.js?v=ee231cc7d56b';
import {mapScreen} from './farm-screen.js?v=ee231cc7d56b';
import {dismissSheet,glyph} from './scene-ui.js?v=ee231cc7d56b';
import {art,farmIcon} from './farm-art.js?v=ee231cc7d56b';
import {lowPower} from './render.js?v=ee231cc7d56b';
import {gallery} from './pet-gallery.js?v=ee231cc7d56b';
import {speciesNames,tabs} from './farm-shared.js?v=ee231cc7d56b';
import {farmStatus} from './farm-status.js?v=ee231cc7d56b';
import {farmSheets} from './farm-sheets.js?v=ee231cc7d56b';
import {farmGuide} from './farm-guide.js?v=ee231cc7d56b';
import {farmSeeds} from './farm-seeds.js?v=ee231cc7d56b';
import {farmGoals} from './farm-goals.js?v=ee231cc7d56b';
import {farmGarden} from './farm-garden.js?v=ee231cc7d56b';
import {farmWorkshop} from './farm-workshop.js?v=ee231cc7d56b';
import {farmIsles} from './farm-isles.js?v=ee231cc7d56b';
import {farmBuild} from './farm-build.js?v=ee231cc7d56b';
import {farmNursery} from './farm-nursery.js?v=ee231cc7d56b';
import {farmPet} from './farm-pet.js?v=ee231cc7d56b';
import {farmClock} from './farm-clock.js?v=ee231cc7d56b';
import {farmActions} from './farm-actions.js?v=ee231cc7d56b';
import {farmPages} from './farm-pages.js?v=ee231cc7d56b';
import {farmTaps} from './farm-taps.js?v=ee231cc7d56b';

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
  '<div class="farmLayout"><div class="petHome"><div class="petStage"><canvas tabindex="0" role="button" aria-label="Xem Pet"></canvas><div class="eggHome"></div></div><div class="petInfo"></div></div>'+
  '<div class="gardenPage"></div></div><nav>'+tabs.map((label,i)=>button('tab',farmIcon(i)+'<span>'+label.replace('Đảo ','<span class="roomy">Đảo </span>')+'</span><b hidden></b>',i)).join('')+
   // The third island is one tap away. Its Back button returns to this tab.
   button('reef','<img class="illustration" alt="" src="art/isle-reef.webp"><span>San Hô</span><b hidden></b>',0)+'</nav>'+
  '<dialog class="farmPopup" aria-labelledby="farmTitle"></dialog><div class="farmNotice" role="status" hidden></div>';
 const $=q=>root.querySelector(q),canvas=$('canvas'),page=$('.gardenPage'),popup=$('.farmPopup');
 const f=gardenState(user.farm);
 const ui={
  // The garden as saved, replaced after every action, and the pet that helps in it.
  f,id:f.helper,crop:0,
  // Tab, then the section of Đảo Pet, the island that is open and the pet page on top.
  tab:album||hatchery?3:showWorkshop&&f.harvests&&isOpen(user,'workshop')?1:0,
  section:hatchery?0:3,zone:-1,detail:0,profileTab:0,preview:-1,switching:false,closed:false,
  // Workshop bench, all of the barn, the ships instead of the orders, daily missions.
  bench:0,stockAll:false,shipping:false,daily:true,
  // The resident that is chosen, whether its care panel is up, and the map around it.
  selected:0,caring:false,activityPet:0,lastIsland:-1,zoomed:false,
  // The filter of the pet book, the pet on the trip page, the pet whose crop the player
  // went to grow, and the meals on the sheet that is open.
  petFilter:0,explorer:0,homeward:0,feast:[],
  // The order whose goods the player went to grow: a way back to it stays in the garden.
  errand:null,
  // The tray lies over the dock, so opening it never moves the pots. The seed picked
  // last stays in hand: the next empty pots need one tap or one swipe.
  tray:null,seedSource:0,
  // Whether the profile asks before portions buy a level, and until when the
  // second tap of one press is ignored after something was eaten.
  asking:false,calm:0,
  // A mystery egg is settled and saved before it shakes, so closing the page in
  // the middle loses nothing.
  unboxing:null,
  // What the clock last saw, to tell news from what was there before.
  day:farmDay(serverNow()),hungryCount:0,lastPrizes:null,nestDue:false,
  // Timers, and the 3D views with the pet they show.
  clock:0,noticeTimer:0,reel:0,appearance:'',model:null,popupModel:null,
  pasture:null,mounted:null,warmup:null,restoreMap:null,cameraRestore:null,cancelOuting:null,pendingOuting:null
 };
 // The first visit under the hunger rules starts every pet from a full meal.
 if(tend(user,0,'petClock')){ui.f=user.farm;refresh('farm')}
 // Food that waited for room moves in when the barn has grown or been emptied.
 if(heldFood(ui.f)&&tend(user,0,'unpack')){ui.f=user.farm;refresh('farm')}
 ui.hungryCount=hungryPets(ui.f).length;
 ui.nestDue=ui.f.nest?.ready>serverNow();
 const simple=lowPower();
 root.classList.toggle('breeze',simple);
 const coach=playGuide(root),pictures=gallery(page),rewardsGallery=gallery(popup);
 const app={ui,user,refresh,exit,tone,openTank,openMissions,spot,names,simple,root,$,canvas,page,popup,coach,pictures,rewardsGallery,
  rowsShown:floors.map(()=>0),tabJob:afterPaint(),dispose};
 for(const part of [farmStatus,farmSheets,farmGuide,farmSeeds,farmGoals,farmGarden,farmWorkshop,farmIsles,farmBuild,
  farmNursery,farmPet,farmClock,farmActions,farmPages])Object.assign(app,part(app));
 const resize=new ResizeObserver(entries=>{
  if(ui.closed)return;
  if(ui.model&&canvas.clientWidth&&canvas.clientHeight&&entries.some(e=>e.target===canvas))ui.model.resize();
  if(entries.some(e=>e.target===root)){
   if(ui.tab===0&&!ui.detail)app.fly(app.view.altitude,false);
   else if(ui.tab===3){
    ui.restoreMap?.();
    page.querySelector('.residents')?.onscroll?.()
   }
  }
 });
 resize.observe(canvas);resize.observe(root);
 modal.addEventListener('cancel',onCancel,true);
 const screen=app.screen=mapScreen(root,modal);
 const observer=new MutationObserver(()=>{if(!modal.open||!root.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function dispose(){
  if(ui.closed)return;
  ui.closed=true;stopFanfare();screen.dispose();
  for(const timer of [ui.reel,ui.unboxing?.timer,ui.clock,ui.noticeTimer])clearTimeout(timer);
  ui.unboxing=null;
  for(const job of [app.tabJob,app.mountJob,app.selectionJob])job.cancel();
  app.cancelWarmup();coach.dispose();app.view.dispose();
  observer.disconnect();resize.disconnect();
  document.removeEventListener('visibilitychange',app.resume);modal.removeEventListener('cancel',onCancel,true);
  pictures.dispose();rewardsGallery.dispose();
  ui.pasture?.dispose();ui.model?.dispose();ui.popupModel?.dispose();ui.popupModel=null
 }
 popup.addEventListener('close',()=>{if(popup.open)return;if(ui.unboxing)app.revealEgg(false);rewardsGallery.reset();ui.popupModel?.dispose();ui.popupModel=null});
 dismissSheet(popup,'#farmTitle',()=>{popup.close();app.persistGuide()});
 popup.addEventListener('cancel',app.persistGuide);
 popup.addEventListener('close',()=>{if(!ui.closed)app.teach(serverNow())});
 function onCancel(e){
  if(e.target!==modal||ui.closed)return;
  e.preventDefault();e.stopImmediatePropagation();app.back()
 }
 document.addEventListener('visibilitychange',app.resume);
 farmTaps(app);
 const planned=(buildHome||spot==='build')&&homeGoal(user);
 if(planned){
  // Back from the reef with enough pearls: the same place, ready to build.
  ui.tab=ui.section=3;ui.zone=planned.area;ui.selected=planned.pet;app.render();app.construction()
 }else if(resumeView)app.restore(resumeView.view);
 else if(!spot)app.render();
 else app.arrive();
}
