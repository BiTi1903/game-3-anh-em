// Which page is on screen: tabs, the way back and drawing the current page.
import {brief,money} from './format.js?v=0c5c727eaeac';
import {serverNow} from './clock.js?v=0c5c727eaeac';
import {withIcons} from './resources.js?v=0c5c727eaeac';
import {gates,homeFor,pointsText,tasks,unlockedIsland} from './farm.js?v=0c5c727eaeac';
import {alignResidents,updateCare} from './resident-rail.js?v=0c5c727eaeac';
import {site} from './site.js?v=0c5c727eaeac';
import {places} from './places.js?v=0c5c727eaeac';
import {lockTool} from './play-guide.js?v=0c5c727eaeac';
import {isNear,lockText} from './journey.js?v=0c5c727eaeac';
import {doorPoints} from './door-needs.js?v=0c5c727eaeac';
import {mountMap} from './cloud-map.js?v=0c5c727eaeac';
import {tabs} from './farm-shared.js?v=0c5c727eaeac';

export function farmPages(app){
 const {
  ui,user,root,$,page,popup,exit,spot,pictures,rowsShown,owned,open,hasTrip,tabFeatures,unlocked,lockReason,beginner,firstHome,firstRun,view,fly,
  mountGarden,notice,closeTray,syncTray,garden,drawGarden,workshop,market,tabJob,fetchZone,mountIsland,cancelWarmup,warmMap,position,construction,
  careContent,nursery,quests,showPet,tick,focusResident
 }=app;
 function updateTabs(){
  $('nav [data-farm=reef]').hidden=ui.f.harvests<gates.cook||!open('fish')||site.closed.includes('fish');
  for(const b of root.querySelectorAll('nav [data-farm=tab]')){
   const i=+b.dataset.index;
   lockTool(b,unlocked(i)?'':lockReason(i));
   b.hidden=!open(tabFeatures[i])&&!isNear(user,tabFeatures[i]);
   b.setAttribute('aria-pressed',String(i===ui.tab))
  }
 }
 function updateMoney(){
  const box=$('.farmMoney');
  const stars=brief(ui.f.stars),food=brief(ui.f.food);
  box.querySelector('b').textContent=stars;
  box.querySelector('b:last-child').textContent=food;
  box.setAttribute('aria-label',money(ui.f.stars)+' sao, '+money(ui.f.food)+' phần ăn. Xem cách kiếm');
  box.classList.toggle('wideAmount',(stars+food).length>8)
 }
 const kept=['tab','section','zone','petFilter','selected','caring','activityPet','detail','profileTab','daily','bench','shipping','zoomed','explorer','lastIsland'];
 // Only a trip to the aquarium needs a snapshot. Back follows the view hierarchy.
 function snapshot(){
  const rail=$('.residents'),focus=document.activeElement?.closest('[data-farm]');
  return {...Object.fromEntries(kept.map(key=>[key,ui[key]])),
   map:{...position},tier:view.altitude,rows:[...rowsShown],top:page.scrollTop,rail:rail?.scrollTop,x:rail?.scrollLeft,
   focus:focus&&[focus.dataset.farm,focus.dataset.index],camera:ui.mounted?.isConnected?ui.pasture?.cameraState():null}
 }
 function restore(v){
  for(const key of kept)ui[key]=v[key];
  if(ui.zone>=0&&!unlockedIsland(ui.f,ui.zone)){ui.zone=-1;ui.caring=false}
  if(ui.caring&&(ui.zone<0||!ui.f.layout[ui.zone].includes(ui.selected)))ui.caring=false;
  if(ui.detail&&!owned(ui.detail))ui.detail=0;
  Object.assign(position,v.map);rowsShown.splice(0,rowsShown.length,...v.rows);
  ui.cameraRestore=v.camera;
  render(true);
  if(ui.tab===0&&!ui.detail)fly(v.tier,false);
  page.scrollTop=v.top;
  const rail=$('.residents');
  if(rail){rail.scrollTop=v.rail||0;rail.scrollLeft=v.x||0}
  if(v.focus)Array.from(page.querySelectorAll('button[data-farm]')).find(b=>b.dataset.farm===v.focus[0]&&b.dataset.index===v.focus[1])?.focus({preventScroll:true})
 }
 function back(){
  if(popup.open){if(popup.requestClose)popup.requestClose();else popup.close();return}
  if(ui.switching){tabJob.cancel();ui.switching=false;updateTabs();return}
  if(ui.tray){closeTray();tick();return}
  if(ui.cancelOuting){ui.cancelOuting();return}
  if(ui.detail){ui.detail=0;ui.preview=-1;render(true);return}
  if(root.classList.contains('atHome')){
   const tools=$('.cameraTools.expanded [data-view=tools]');
   if(tools){tools.click();return}
   if(ui.caring&&ui.activityPet){ui.activityPet=0;$('.carePanel').innerHTML=withIcons(careContent(ui.selected));return}
   if(ui.caring){focusResident(ui.selected,false);return}
   if(root.classList.contains('focusMap')){app.screen.toggle();return}
   if(!firstHome()){ui.lastIsland=ui.zone;ui.zone=-1;ui.section=3;ui.caring=false;render(true);return}
  }
  if(root.classList.contains('focusMap')){app.screen.toggle();return}
  app.dispose();exit()
 }
 function render(reset=false){
  ui.restoreMap=null;
  const oldStrip=page.querySelector('.residents'),oldChosen=oldStrip?.querySelector('.chosen');
  const focus=page.contains(document.activeElement)?document.activeElement:null;
  const top=reset?0:page.scrollTop,field=ui.tab===0&&!ui.detail;
  view.remember();
  root.classList.toggle('petDetail',!!ui.detail);
  const atlas=!ui.detail&&ui.tab===3;
  if(!atlas||ui.section!==3||ui.zone>=0)cancelWarmup();
  if(atlas&&firstHome()){
   ui.selected=ui.f.hatched[0];ui.zone=homeFor(ui.selected);ui.section=3
  }
  root.classList.toggle('atlasMode',atlas);
  root.classList.toggle('mapView',atlas&&!beginner()&&ui.section===3&&ui.zone<0);
  root.classList.toggle('atHome',atlas&&ui.section===3&&ui.zone>=0);
  root.classList.toggle('gardening',field);
  root.classList.toggle('learning',field&&firstRun());
  root.classList.toggle('firstEgg',atlas&&beginner());
  app.screen.enable(field||atlas&&ui.section===3&&!beginner());
  const libraryButton=$('header [data-farm=library]');
  libraryButton.hidden=(!field&&ui.tab!==1&&!ui.detail&&(!atlas||ui.zone<0||ui.section!==3))||ui.f.harvests<gates.cook&&ui.f.hatched.length<2;
  const label=atlas||ui.detail?'Sổ Pet':ui.tab===1?'Công trình':'Cây trồng';
  libraryButton.querySelector('span').textContent=label;libraryButton.setAttribute('aria-label',label);
  $('header .farmMoney').hidden=firstRun()&&!ui.f.stars;
  if(atlas&&ui.section===3&&ui.zone>=0&&!ui.caring&&ui.selected===ui.f.trip?.id){
   ui.selected=ui.f.layout[ui.zone].find(p=>p!==ui.f.trip.id)||ui.selected;ui.caring=false
  }
  root.classList.toggle('caring',ui.caring);
  root.classList.toggle('profilePet',!!ui.detail);
  updateMoney();
  const desk=!ui.detail&&!atlas&&!field;
  root.classList.toggle('deskMode',desk);
  $('header strong').textContent=ui.detail?'Xem Pet':atlas?places.pets:desk?tabs[ui.tab]:places.farm;
  updateTabs();
  page.classList.toggle('field',field);
  if(!field)ui.tray=null;
  if(ui.detail)showPet();
  else{
   const content=[garden,workshop,market,nursery,quests][ui.tab]();
   if(atlas&&ui.zone>=0&&page.querySelector('.clearing')){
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
     updateCare($('.zoneWork'),draft.content);
     // The level of an island that has just grown stands in its heading.
     const name=page.querySelector('.zoneHeading strong'),now=draft.content.querySelector('.zoneHeading strong');
     if(name&&now&&name.innerHTML!==now.innerHTML)name.replaceChildren(...now.childNodes)
    }else page.replaceChildren(draft.content)
   }else if(field){drawGarden(content);mountGarden();if(ui.tray)syncTray()}
   else page.innerHTML=withIcons(content);
   if(ui.tab===1&&(ui.f.harvests<gates.press||!open('press'))&&!ui.f.pressBuilt){
    const press=page.querySelector('[data-farm=bench][data-index="2"]');
    if(press)lockTool(press,open('press')?pointsText(ui.f,gates.press)+' để mở Máy ép':lockText('press'))
   }
   if(ui.tab===3&&ui.zone<0&&!hasTrip()){
    const trip=page.querySelector('.nurseryTabs [data-index="2"]');
    if(trip)lockTool(trip,open('trips')?'Nuôi một Pet lên cấp 2 để thám hiểm':lockText('trips'))
   }
   if($('.mapWindow')){

    fetchZone(Math.max(0,ui.lastIsland));ui.restoreMap=mountMap($('.mapWindow'),position,on=>{
     if(on!==ui.zoomed)$('[data-farm=zoom]')?.click()
    });
    $('[data-farm=zoom]').setAttribute('aria-pressed',String(ui.zoomed));
    warmMap()
   }
  }
  const filters=page.querySelector('.petFilters'),filter=filters?.children[ui.petFilter];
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
 function changeTab(n){
  ui.caring=false;
  if(n===1)ui.bench=0;
  if(n===4){
   const ready=tasks(ui.f,serverNow(),user.aquarium).filter(m=>!m.claimed&&m.value===m.goal);
   ui.daily=!ready.length||ready.some(m=>m.today)
  }
  if(n===2)ui.shipping=!!ui.f.cargo;
  if(n===3){
   ui.zone=-1;
   ui.section=ui.f.nest?.ready<=serverNow()?0:ui.f.trip?.ready<=serverNow()?2:3
  }
  go(n)
 }
 function go(n){
  if(!unlocked(n)){notice(lockReason(n));return}
  if(n===2||n===3)ui.errand=null;
  if(n===3)ui.homeward=0;
  ui.tab=n;ui.detail=0;ui.preview=-1;render(true)
 }
 // A goal opens the place where it is done. A place that waits for garden points
 // says so over the garden, where they are earned.
 function arrive(){
  const [n,need=0]={mill:[1],orders:[2],cargo:[2,open('cargo')&&doorPoints(ui.f,'cargo')],quests:[4],oven:[1,gates.cook],press:[1,doorPoints(ui.f,'press')],trips:[3],build:[3]}[spot];
  if(!unlocked(n)||ui.f.harvests<need){render();notice(unlocked(n)?pointsText(ui.f,need)+' để mở '+(spot==='cargo'?'Tàu mây':spot==='press'?'Máy ép dâu':'lò nấu'):lockReason(n));return}
  ui.bench=spot==='oven'?1:spot==='press'?2:0;ui.shipping=spot==='cargo';
  ui.zone=-1;ui.section=spot==='trips'&&hasTrip()?2:3;
  if(spot==='build'&&ui.f.hatched.length){
   // An island with a pet at work cannot be built on until its shift is over.
   ui.selected=ui.f.hatched.find(k=>!ui.f.homes[homeFor(k)].length)||ui.f.hatched[0];ui.zone=homeFor(ui.selected)
  }
  go(n);
  if(spot==='build'&&ui.zone>=0)construction();
  if(spot==='trips'&&!hasTrip())notice('Cho một bé lên cấp 2 để đi thám hiểm');
  if(spot==='orders')page.querySelector('.orderCard.payable')?.scrollIntoView({block:'nearest',inline:'nearest'})
 }
 return {updateTabs,updateMoney,snapshot,restore,back,render,changeTab,go,arrive};
}
