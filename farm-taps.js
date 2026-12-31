// One listener for every button of the farm. What concerns the whole screen is dealt
// with here first, then each part gets its own buttons.
import {eggName} from './discoveries.js?v=32f6b3b0cc66';
import {masteryNames,tend} from './farm.js?v=32f6b3b0cc66';
import {wordPlaces} from './pet-glossary.js?v=32f6b3b0cc66';

export function farmTaps(app){
 const {
  ui,user,root,$,popup,refresh,tone,names,screen,tabJob,openTank,openMissions,back,batches,cancelWarmup,changeTab,closeTray,construction,cultivar,
  evolutionReel,execute,go,guide,library,lockReason,notice,persistGuide,render,runBatch,showPet,snapshot,tick,unlocked,updateTabs,voice,wordGo,words,
  works,seedTaps,goalTaps,gardenTaps,workshopTaps,isleTaps,buildTaps,nurseryTaps,petTaps
 }=app;
 const parts=[seedTaps,goalTaps,gardenTaps,workshopTaps,isleTaps,buildTaps,nurseryTaps,petTaps];
 function upgrade(op,n){
  const ok=op==='mastery'?tend(user,n,op,ui.f.mastery[n]+1):
   op==='research'?tend(user,ui.id,op,n,ui.f.research[n]+1):
   tend(user,ui.selected,op,n,{area:ui.zone,rank:ui.f.builds[ui.zone].find(b=>b.slot===n)?.rank+1});
  if(!ok){popup.close();notice('Chưa đủ điều kiện nâng cấp.');return}
  ui.f=user.farm;ui.id=ui.f.helper;refresh(op==='mastery'&&user.look[32]===n?'avatar':'farm');ui.preview=-1;render();tone('reward');
  if(op==='research')cultivar(n);
  else if(op==='mastery'){popup.close();voice('greet',n);notice(eggName(n,names[n],true)+' · '+masteryNames[ui.f.mastery[n]])}
  else construction();
 }
 const farmSpend=new Set(['pot','oven','upgrade','research','mastery','upgradeBuild','expand','unlock','build','awaken','confirmAwaken']);
 let farmSpentAt=0,farmSpentKey='';
 root.onclick=e=>{
  const b=e.target.closest('[data-farm]');if(!b||b.disabled||b.getAttribute('aria-busy')==='true')return;
  $('.farmNotice').hidden=true;
  ui.pendingOuting=null;
  let op=b.dataset.farm,n=+b.dataset.index;
  if(farmSpend.has(op)){
   const now=performance.now(),key=op+':'+n;
   if(farmSpentKey===key&&now-farmSpentAt<360)return;
   farmSpentKey=key;farmSpentAt=now;b.setAttribute('aria-busy','true');
   setTimeout(()=>{if(b.isConnected)b.removeAttribute('aria-busy')},340)
  }
  if(e.timeStamp<ui.calm&&['meal','feedAll','feedPlan','evolveFeed','askLevel'].includes(op))return;
  if(op==='exit'||op==='back'){back();return}
  if(op==='tab'&&(b.dataset.lock||!unlocked(n))){tone('error');notice(b.dataset.lock||lockReason(n));return}
  if(ui.switching){tabJob.cancel();ui.switching=false;if(op!=='tab')updateTabs()}
  if(ui.reel){clearTimeout(ui.reel);ui.reel=0;if(ui.detail)showPet()}
  if(op==='fullscreen'){screen.toggle();return}
  if(op==='replayPet'&&n===ui.detail){evolutionReel(n);return}
  if(b.dataset.lock){tone('error');notice(b.dataset.lock);return}
  if(['floor','library','guide','fullscreen'].includes(op))closeTray();
  if(op==='coach'){
   user.hideFarmGuide=!n;refresh('farm');popup.close();return
  }
  if(['exit','guide','dismiss','tab','homes','nursery','seeds','seed','back','preview','profileTab','next','prev','journey','score','floor','toQuests','confirmAwaken'].includes(op))tone(op,n);
  if(op==='heroQuests'){openMissions?.();return}
  if(op==='reefHome'){popup.close();openTank({view:snapshot()});return}
  if(op==='library'){
   tone('inspect');
   if(popup.open){library();return}
   if(ui.tab===3||ui.detail){ui.petFilter=0;ui.section=1;ui.zone=-1;ui.caring=false;go(3)}
   else if(ui.tab===1)works();else library();return
  }
  if(op==='research'||op==='mastery'||op==='upgradeBuild'){upgrade(op,n);return}
  if(op==='guide'){guide();return}
  if(op==='dismiss'){if(ui.tray&&!popup.open){closeTray();tick()}else popup.close();persistGuide();return}
  if(op==='reef'){openTank({view:snapshot()});return}
  if(op in batches){runBatch(op,n);return}
  if(op==='lesson'){
   popup.close();persistGuide();go(0);
   if(ui.f.nest||ui.f.hatched.length)return;
   execute('breed',0);return
  }
  if(op==='tab'){
   if(!unlocked(n))return;
   if(b.closest('nav')){
    // Keep a repeated tap on the garden from dropping a live gesture.
    if(n===0&&ui.tab===0&&!ui.detail){updateTabs();return}
    // Rapid switches only mount the final page. Keep the buttons responsive
    // while the next page builds its planter grid or book of recipes.
    for(const el of root.querySelectorAll('nav [data-farm=tab]'))el.setAttribute('aria-pressed',String(el===b));
    cancelWarmup();ui.switching=true;
    tabJob.run(()=>{ui.switching=false;if(!ui.closed&&root.isConnected)changeTab(n)});
    return
   }
   changeTab(n);return
  }
  if(op==='words'){words(n);return}
  if(op==='wordGo'){wordGo(wordPlaces[n]);return}
  if(op==='careGuide'){guide();return}
  if(op==='meal'){
   const pet=+b.dataset.pet;
   if(pet===(ui.detail||ui.selected))execute(op,pet,n);
   return
  }
  // A button that belongs to one part is dealt with there. The rest change the save.
  for(const tap of parts)if(tap(op,n,b,e))return;
  execute(op,n)
 };
 // A second tap can arrive before the deferred 3D selection has painted.
 root.addEventListener('pointerdown',e=>{
  const isle=e.target.closest?.('[data-farm=homes]:not(.unopened)');
  if(isle)app.fetchZone(+isle.dataset.index);
  if(ui.caring&&e.target.closest('.clearing'))app.selectionJob.flush()
 },{capture:true,passive:true});
}
