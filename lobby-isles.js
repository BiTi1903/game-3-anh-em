// The way to the islands and the tables that take over the screen, and the way back.
import {warmWardrobe} from './wardrobe-thumbs.js?v=2b4fac6ec8a1';
import {lifeStatus} from './life-status.js?v=2b4fac6ec8a1';
import {drawIsles,islesPage} from './isles.js?v=2b4fac6ec8a1';
import {glyph} from './scene-ui.js?v=2b4fac6ec8a1';
import {updateMenu} from './site.js?v=2b4fac6ec8a1';
import {offline,profileKey,roomHeaders} from './profile.js?v=2b4fac6ec8a1';
import {serverNow} from './clock.js?v=2b4fac6ec8a1';
import {doorOf,featureOf,isOpen} from './journey.js?v=2b4fac6ec8a1';

export function lobbyIsles(app){
 const {ui,user,$,modal,closed,playerName,locked,save,esc,toast,tone,keys,audio,cloud,openMode,party,refresh,close,panel,quests,copy,modePicker}=app;
 function closeSideGame(){
  // Whatever goes wrong while a game clears up, one press still leaves it.
  const game=ui.sideGame;ui.sideGame=null;$('#tableGames').hidden=true;
  try{game?.stop()}catch(e){console.error(e)}
 }
 function tableChanged(){
  app.plaza.refresh();
  if(ui.connection&&!ui.busy&&!ui.inflight)app.schedule()
 }
 function enterTable(kind,code){
  if(closed(kind==='pool'?'pool':'cards'))return;
  return openSide(kind==='pool'?()=>import('./pool.js?v=2b4fac6ec8a1'):()=>import('./card-table.js?v=2b4fac6ec8a1'),code)
 }
 const loadFarm=()=>import('./pet-farm.js?v=2b4fac6ec8a1');
 const loadTank=()=>import('./fish.js?v=2b4fac6ec8a1');
 // Preload code for previously visited areas only, never a renderer.
 const connectionInfo=navigator.connection;
 const warmTank=()=>loadTank().then(lib=>lib.warmSchool(user.aquarium?.fish,
  ()=>document.hidden||modal.open||ui.running||ui.busy));
 // The largest of the three. Only for somebody who has a home and can enter it.
 const engaged=()=>document.hidden||modal.open||ui.running||ui.busy||!!ui.sideGame||$('#lobby').hidden;
 let touched=0;
 const warmNest=()=>import('./nest.js?v=2b4fac6ec8a1').then(lib=>lib.warmHome(engaged,user,()=>engaged()||performance.now()-touched<1500));
 const allowPreload=!connectionInfo?.saveData&&!/2g/.test(connectionInfo?.effectiveType);
 if(allowPreload)$('#lobby').addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return;
  const action=e.target.closest('[data-act]')?.dataset.act;
  if(action==='dress')warmWardrobe(user.hero,21);
  if(e.target.closest('#nest:not(.sealed)'))import('./nest.js?v=2b4fac6ec8a1').catch(()=>{})
 },{passive:true});
 for(const type of ['pointerdown','pointermove','keydown','wheel'])$('#lobby').addEventListener(type,e=>{if(e.type!=='pointermove'||e.buttons)touched=performance.now()},{passive:true});
 // Called once the lobby is on the screen: this code is only wanted for the next door.
 function warmNext(){
  if(!window.requestIdleCallback||!allowPreload)return;
  const homely=()=>user.nest&&!closed('nest')&&isOpen(user,'nest');
  const visits=[homely()&&warmNest,user.farm?.harvests&&loadFarm,user.aquarium?.fish?.length&&warmTank].filter(Boolean);
  const warmArea=()=>{
   if(document.hidden||modal.open||ui.running||ui.busy||!visits.length)return;
   visits.shift()().catch(()=>{}).finally(()=>{if(visits.length)requestIdleCallback(warmArea)})
  };
  if(visits.length)setTimeout(()=>requestIdleCallback(warmArea),2500);
  // The home stands ready whenever the player is back and rests. Nothing is done while it does.
  setInterval(()=>{if(homely()&&!engaged()&&performance.now()-touched>3000)requestIdleCallback(()=>warmNest().catch(()=>{}))},6000)
 }
 // Start fetching on touch, but don't allocate a scene or change modes
 // until click confirms it wasn't a cancelled gesture.
 modal.addEventListener('pointerdown',e=>{
  const action=e.target.closest('#hobbies button[data-act]:enabled')?.dataset.act;
  if(e.button!==0||!e.isPrimary)return;
  if(action==='farm'||action==='pets')loadFarm().catch(()=>{});
  if(action==='fish')(allowPreload?warmTank:loadTank)().catch(()=>{})
 },{passive:true});
 // Đảo Kỳ Bí. An island that was entered from here leads back to it.
 function isles(){
  panel('Đảo Kỳ Bí',islesPage(),'isles');
  modal.classList.add('islesView');
  modal.querySelector('.exit').innerHTML=glyph('back')+'Về';
  updateMenu(modal);drawIsles(modal,user,lifeStatus(user,serverNow()))
 }
 function visitFarm(extra={},fromIsles=ui.mode==='isles'){
  return openMode(loadFarm,lib=>lib.openFarm({
   ...extra,openMissions:quests,user,refresh,tone,panel,toast,esc,exit(){close();if(fromIsles)isles()},
   openTank:resumeView=>!closed('fish')&&!locked('fish')&&openSide(loadTank,null,true,resumeView,fromIsles)
  }))
 }
 // `door` is a loading screen that is already up. The game takes it over.
 function openSide(load,joinCode,direct=false,resumeView,fromIsles=ui.mode==='isles',door,spot){
  return openMode(load,lib=>{
   close();closeSideGame();
   const root=$('#tableGames');
   root.hidden=false;$('#lobby').hidden=true;
   const onBack=to=>{
    closeSideGame();$('#lobby').hidden=false;app.syncHeader();app.drawNest();party();tableChanged();
    if(to==='buildHome'){visitFarm({buildHome:true},fromIsles);return}
    // A goal of Tổ Ấm that is reached on another island.
    if(to?.door){const key=doorOf(to.door),feature=featureOf(key);if(!closed(key)&&!closed(feature)&&!(feature&&locked(feature)))app.handlers[key]();return}
    if(resumeView){visitFarm({resumeView},fromIsles);return}cloud.resume?.();if(fromIsles)isles();else if(!direct)modePicker()};
   try{ui.sideGame=lib.openTable({root,user,save,refresh,name:playerName(),profile:profileKey(),offline,esc,tone,keys,audio,toast,copy,onBack,joinCode,direct,tableChanged,door,spot,invite:()=>app.plaza.pickFriends(),visit:args=>app.call('plaza',args),session:()=>roomHeaders('plaza')['X-Game-Session']})}
   catch(e){onBack();throw e}
  })
 }
 return {closeSideGame,enterTable,loadFarm,loadTank,isles,visitFarm,openSide,warmNext};
}
