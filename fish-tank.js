// The living tank under the page: wiping the glass, zooming, and what a tap on the water or on a fish does.
import {serverNow} from './clock.js?v=b2ba2709e64b';
import {reefGlass} from './reef-care.js?v=b2ba2709e64b';
import {gradeName} from './grade-name.js?v=b2ba2709e64b';
import {fishAction} from './world.js?v=b2ba2709e64b';
import {filtration,fishGrade,glassPatches,level,rarity,species,wait} from './aquarium.js?v=b2ba2709e64b';
import {rewardTap} from './scene-ui.js?v=b2ba2709e64b';
import {tankView} from './tank-view.js?v=b2ba2709e64b';
import {dishMark,fishTitle,soon} from './fish-words.js?v=b2ba2709e64b';

export function fishTank(app){
 const {ui,user,$,canvas,save,tone,tank,book,surface,spot,disarm,observing,remember,canServe,anyFood,say,hud,pantry,display,view,unlock,zoomReset,panel,commit}=app;
 let earned=0;
 function consume(f,now){
  const before=tank.pearls;
  if(!fishAction(user,'feed',f.key,{grade:ui.dish,...(ui.dish&&ui.syrup?{syrup:true}:{}),filtered:true,helper:user.farm?.helper},now))return false;
  earned+=tank.pearls-before;
  return true
 }
 const zoomIn=$('[data-reef=zoom][data-id="1"]');
 const zoomOut=$('[data-reef=zoom][data-id="-1"]');
 const glass=reefGlass(spot,()=>!ui.placing&&!ui.feeding&&!book.open,patches=>{
  let done=0;
  for(const patch of patches){
   if(!fishAction(user,'wipe',tank.dirt,{patch}))break;
   done++
  }
  if(!done)return;
  disarm();glass.sync(glassPatches(tank));save();tone('water');
  if(tank.dirt)hud();else say('Nước trong veo!')
 });
 const reef=tankView(surface,tank,{
  glass,
  zoom(value){
   // Even before the toolbar unlocks, a pinch must be reversible.
   if(!(ui.access&2)){
    view.classList.toggle('resetOnly',value!==1);
    if(view.hidden!==(value===1))view.hidden=value===1
   }
   const label=Math.round(value*10)/10+'×';
   if(zoomReset.textContent!==label)zoomReset.textContent=label;
   zoomReset.setAttribute('aria-label',value===1?'Thu phóng':'Đặt lại góc nhìn');
   view.classList.toggle('changed',value!==1);
   if(zoomIn.disabled!==(value>=1.95))zoomIn.disabled=value>=1.95;
   if(zoomOut.disabled!==(value<=.76))zoomOut.disabled=value<=.76
  },
  graphics:user.graphics,selected:()=>ui.active.key,watching:observing,cinema:()=>display.classList.contains('reefCinema'),hud,paused:()=>book.open,placing:()=>ui.placing,
  select(f){
   disarm();ui.active=f;remember();tone('water');
   say(gradeName(fishGrade(f.id),species[f.id][0]+' · '+rarity[fishGrade(f.id)],true)+' · Cấp '+level(f)+(f.rare?' · Ánh kim':''))
  },
  grade:()=>ui.dish,
  dropped(f,now){
   if(observing())return false;
   if(!canServe()){
    if(anyFood()){say('Hết '+dishMark(ui.dish)+' · Chọn loại khác');return false}
    disarm();reef.finishMeal();pantry();return false
   }
   if(!ui.feeding)earned=ui.caught=0;
   if(!consume(f,now)){say('Chưa thể cho ăn.');return false}
   ui.caught++;ui.syrup=false;ui.feeding=true;ui.active=f;user.reefFocus=f.key;
   unlock();save();if(+canvas.dataset.focus!==f.key)reef.focusOn(f.key);tone('sow');ui.until=0;hud();return true
  },
  blocked(selected){
   say(tank.dirt>=filtration(tank)?'Vuốt vùng đục để lau':selected&&wait(selected,serverNow(),ui.dish)?'Cá còn no · Ăn '+dishMark(ui.dish)+' được sau '+soon(wait(selected,serverNow(),ui.dish)):'Cả đàn còn no hoặc đang lặn'+(ui.dish<3?' · Cám no lâu hơn thì ăn được sớm hơn':''))
  },
  eaten(){
   ui.feeding=false;rewardTap();tone('reward');reef.sync();
   if(book.open&&book.querySelector('.fishFocus'))panel(0);
   say((ui.caught===1?fishTitle(ui.active,true):ui.caught+' cá đã ăn')+' · +'+earned+' ngọc')
  },
  place(x){
   if(!ui.placing||display.classList.contains('reefCinema'))return;
   const {type,move,z,from}=ui.placing;ui.placing=null;
   commit('place',type,{x,z,move,from});reef.zoom(0)
  }
 });
 return {glass,reef};
}
