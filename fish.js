// The fish tank screen: opening it, joining its parts and closing it. `ui` is what the
// screen shows now, `app` holds what the parts offer each other, the same way as the
// farm screen in pet-farm.js.
import {bagIdle,dishes,stockOf} from './fish-food.js?v=2b4fac6ec8a1';
import {playGuide,reefHints} from './play-guide.js?v=2b4fac6ec8a1';
import {illustrations} from './fish-guide.js?v=2b4fac6ec8a1';
import {changeSeason,fishAction} from './world.js?v=2b4fac6ec8a1';
import {aquarium,schoolStatus} from './aquarium.js?v=2b4fac6ec8a1';
import {sceneSurface} from './scene-surface.js?v=2b4fac6ec8a1';
import {lagoon} from './fish-frame.js?v=2b4fac6ec8a1';
import {fishStatus} from './fish-status.js?v=2b4fac6ec8a1';
import {fishHud} from './fish-hud.js?v=2b4fac6ec8a1';
import {fishPantry} from './fish-pantry.js?v=2b4fac6ec8a1';
import {fishBreed} from './fish-breed.js?v=2b4fac6ec8a1';
import {fishShop} from './fish-shop.js?v=2b4fac6ec8a1';
import {fishSchool} from './fish-school.js?v=2b4fac6ec8a1';
import {fishBook} from './fish-book.js?v=2b4fac6ec8a1';
import {fishTaps} from './fish-taps.js?v=2b4fac6ec8a1';
import {fishTank} from './fish-tank.js?v=2b4fac6ec8a1';
export {warmSchool} from './school-cache.js?v=2b4fac6ec8a1';
import {stopFanfare} from './fanfare.js?v=2b4fac6ec8a1';

export function openTable({root,user,save,refresh=save,tone,onBack,spot:arrival=''}){
 if(!user.islandSeason&&changeSeason(user))refresh();
 const tank=user.aquarium=aquarium(user.aquarium);
 // The first visit starts the hunger clock on an older save, and winds up the
 // bag again after a food restart.
 const restarted=!!tank.rations.before&&bagIdle(tank)&&!tank.rations.stock.some(Boolean);
 if((!tank.tide||bagIdle(tank))&&fishAction(user,'watch',0))save();
 root.innerHTML=lagoon();
 const $=q=>root.querySelector(q),book=$('.reefBook'),help=$('.reefHelp'),surface=sceneSurface($('canvas')),canvas=surface.canvas,spot=$('.feedSpot');
 let closed=false;
 const ui={
  // The fish being looked after. It is never the one that is out diving, unless no other is left.
  active:schoolStatus(tank).danger||tank.fish.find(f=>f.key===user.reefFocus&&f.key!==tank.dive?.key)||tank.fish.find(f=>f.key!==tank.dive?.key)||tank.fish[0],
  // Over the water: feeding or only watching, the food in hand, and the ornament waiting for its place.
  watching:true,feeding:false,caught:0,dish:Math.max(0,dishes.findIndex((_,i)=>stockOf(tank,i)>0)),syrup:false,placing:null,
  notice:'',until:0,access:-1,
  // In the book: the page, the shelf, the filter, the species card, the evolved look and the wanted hybrid.
  tab:0,shelf:0,schoolFilter:0,entry:-1,preview:false,target:-1,placeTop:0,nextReady:Infinity,
  bookTimer:undefined,alignFrame:0
 };
 const images=illustrations(book),display=$('.lagoon'),coach=playGuide(display),view=$('.reefView'),zoomReset=$('[data-reef=zoom][data-id="0"]');
 const app={ui,root,user,save,tone,onBack,tank,$,book,help,surface,canvas,spot,images,display,coach,view,zoomReset};
 for(const part of [fishStatus,fishHud,fishPantry,fishBreed,fishShop,fishSchool,fishBook,fishTaps])Object.assign(app,part(app));
 app.unlock();
 Object.assign(app,fishTank(app));
 book.addEventListener('close',()=>{
  if(closed||book.open)return;
  clearInterval(ui.bookTimer);ui.schoolFilter=0;ui.preview=false;app.reef.resume();
  if(+canvas.dataset.focus!==ui.active.key)app.reef.select(ui.active.key);
  app.hud()
 });
 function revisit(){
  if(closed)return;
  if(document.hidden){app.disarm();return}
  app.hud();
  if(ui.feeding)app.reef.finishMeal()
 }
 document.addEventListener('visibilitychange',revisit);
 app.hud();
 // Say once why every bowl is empty after the restart.
 if(restarted)app.pantry(false,true);
 // A goal opens the page where it is done. A page that is still locked says why.
 else if(arrival){
  const i={shop:1,breed:2,dive:3,decor:4}[arrival];if(i===1)ui.shelf=0;
  app.panel(i);
  if(!book.open)app.say(reefHints[app.tools[i]]||'')
 }
 return {back:app.back,stop(){if(closed)return;closed=true;stopFanfare();app.lowSide.onchange=null;document.removeEventListener('visibilitychange',revisit);clearInterval(ui.bookTimer);coach.dispose();app.realign.disconnect();cancelAnimationFrame(ui.alignFrame);images.dispose();app.reef.stop();root.onclick=null;root.replaceChildren()}}
}
