// Every button of the tank. A tap that changes the save goes through commit.
import {dishes} from './fish-food.js?v=ee231cc7d56b';
import {reefHints} from './play-guide.js?v=ee231cc7d56b';
import {fishAction} from './world.js?v=ee231cc7d56b';
import {evolve} from './reef-numbers.js?v=ee231cc7d56b';
import {biomes,fishLimit,fishUpgrade,neededRank,species,tankLimits,pairing,schoolMatches} from './aquarium.js?v=ee231cc7d56b';
import {rewardTap} from './scene-ui.js?v=ee231cc7d56b';
import {homeGoal} from './home-goal.js?v=ee231cc7d56b';
import {btn,closeBook,fishName} from './fish-words.js?v=ee231cc7d56b';
import {cheer,fanfare} from './fanfare.js?v=ee231cc7d56b';

export function fishTaps(app){
 const {
  ui,user,root,save,tone,onBack,tank,book,help,disarm,trail,remember,busy,canServe,anyFood,paint,say,hud,pantry,display,view,levelLock,unlock,
  zoomReset,revealTab,pickWare,chooseFish,panel,free,showTip,showHelp,collectIncome,showOffer,askSale,askPolish,back
 }=app;
 // The next tank: the book makes way, the school dances, then the news in one line.
 function grown(){
  const later=species.filter((_,id)=>neededRank(id)===tank.rank).length;
  book.close();tone('nest:show');app.reef.fete(2.5);
  fanfare({theme:'reef',art:'<img src="art/isle-reef.webp" alt="" width="896" height="896">',title:'Bể cấp '+(tank.rank+1),line:'Nuôi được '+fishLimit(tank)+' cá'+(later?' · Cửa hàng có thêm '+later+' loài':''),rank:tank.rank+1,top:tankLimits.length,hold:3000,after:3600,onView:()=>tone('nest:works')})
   .then(()=>{if(root.contains(display))say('Bể cấp '+(tank.rank+1)+' nuôi được '+fishLimit(tank)+' cá.')})
 }
 function commit(op,id,args){
  if(op==='survey'){
   if(!fishAction(user,op,id))return;
   unlock();save();tone('reward');panel();return
  }
  const purse=tank.pearls;
  if(!fishAction(user,op,id,args)){
   if(book.open)panel();else say(op==='place'?'Chưa thể đặt món này. Ngọc vẫn được giữ.':'Chưa đủ điều kiện.');
   return
  }
  if(op==='buy'||op==='hatch'||op==='release')ui.active=tank.fish.at(-1);
  if(op==='buy')app.reef.arrive(ui.active.key);
  if(!tank.fish.includes(ui.active)||busy(ui.active))ui.active=tank.fish.find(f=>!busy(f))||tank.fish[0];
  user.reefFocus=ui.active.key;unlock();app.reef.sync();save();if(op==='upgrade'){grown();return}
  tone(op==='breed'?'breed':'reward');
  if(op==='evolve'||op==='polish')cheer('reef');
  if(book.open){
   if(['shelter','release','evolve','sell','breed','dive','upgrade','polish','remove','return'].includes(op))panel();
   else book.close()
  }
  say(({buy:'Chào bạn mới!',place:args?.move!==undefined?'Đã dời đồ · Miễn phí':'Đã trang trí bể',region:biomes[tank.region]+' · Đã đổi vùng biển',hatch:'Trứng nở rồi!',sell:'Đã bán · +'+(tank.pearls-purse)+' ngọc'})[op]||'Đã cập nhật bể')
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-reef]');if(!b||b.disabled)return;
  const op=b.dataset.reef,id=+b.dataset.id;
  if(b.dataset.lock){
   if(!book.open)say(b.dataset.lock);
   else{
    const bar=book.querySelector('.reefNav');
    if(!bar.querySelector('.reefLockReason'))bar.insertAdjacentHTML('beforeend','<div class="reefLockReason" role="status"></div>');
    bar.querySelector('.reefLockReason').textContent=b.dataset.lock
   }
   return
  }
  if(op==='tip'){showTip(id);return}
  if(op==='tipClose'){help.close();return}
  if(op==='coach'){user.hideFishGuide=!user.hideFishGuide;save();book.close();return}
  if(op==='watch'){
   if(ui.placing)return;
   if(ui.watching&&!anyFood()){pantry();return}
   if(ui.watching&&!canServe())ui.dish=dishes.findIndex((_,i)=>canServe(i));
   ui.watching=!ui.watching;ui.until=0;hud();return
  }
  if(op==='feedThis'){
   book.close();
   if(!anyFood()){pantry();return}
   if(!canServe())ui.dish=dishes.findIndex((_,i)=>canServe(i));
   ui.watching=false;ui.until=0;app.reef.focusOn(ui.active.key);hud();return
  }
  if(op==='goal'){
   const goal=homeGoal(user);
   if(goal?.ready){onBack('buildHome');return}
   if(goal)say('Còn thiếu '+goal.left+' ngọc · Cho cá ăn rồi chạm con sò');
   return
  }
  if(op==='dish'){
   if(!dishes[id])return;
   ui.dish=id;if(!ui.dish)ui.syrup=false;ui.until=0;tone('guide');
   hud();
   return
  }
  if(op==='view'){
   if(ui.placing){ui.placing=null;app.reef.zoom(0)}
   disarm();const hide=display.classList.toggle('reefCinema');
   b.setAttribute('aria-pressed',String(hide));b.setAttribute('aria-label',hide?'Hiện giao diện':'Ẩn giao diện');hud();return
  }
  if(op==='unfold'){
   const open=!book.querySelector('.reefNav').classList.toggle('folded');
   b.setAttribute('aria-expanded',String(open));tone('guide');
   if(open)revealTab(0);
   return
  }
  if(op==='exit'){back();return}
  if(['book','library','shop','decor','help','pantry','prizes'].includes(op)){
   disarm();if(ui.feeding)app.reef.finishMeal();hud()
  }
  if(op==='tab'||!book.open)trail.length=0;
  else if(['pantry','prizes','species','pair','offer','goDecor'].includes(op)){
   const prizes=!!book.querySelector('.feedSupply.prizes');
   // Food and quests link to each other. Avoid a back-and-forth loop.
   if(ui.tab<0&&trail.at(-1)?.tab<0)trail.pop();
   else{
    trail.push({tab:ui.tab,entry:ui.entry,target:ui.target,shelf:ui.shelf,schoolFilter:ui.schoolFilter,preview:ui.preview,prizes,key:ui.active.key,top:book.scrollTop});
    if(trail.length>24)trail.shift()
   }
  }
  if(op==='pantry'||op==='prizes'){ui.placing=null;pantry(op==='prizes');tone('guide');return}
  if(op==='income'){collectIncome();return}
  if(op==='pack'||op==='mix'||op==='fishTask'){
   const top=book.scrollTop;
   if(fishAction(user,op,id)){save();tone('reward');rewardTap()}
   pantry(op==='fishTask');book.scrollTop=top;hud();return
  }
  if(op==='pair'){
   if(levelLock(2)){book.close();say(levelLock(2));return}
   if(!(ui.access&16)){
    paint('<div class="reefHead"><h3>Lai tạo</h3>'+closeBook+'</div><p>Cần hai cá cấp 2 để mở Lai tạo. Mỗi cá cần '+evolve.level+' điểm lớn.</p><p>'+[...tank.fish,...tank.reserve].sort((a,b)=>b.meals-a.meals).slice(0,2).map(f=>fishName(f)+(f.meals<evolve.level?' còn thiếu '+(evolve.level-f.meals)+' điểm':' đã đạt cấp 2')).join('<br>')+'</p><p>Mỗi bữa thêm: '+dishes.map(d=>d.name+' +'+d.growth).join(', ')+'.</p>'+btn('tab','Xem đàn cá'));
    return
   }
   ui.target=id;
   const pair=pairing(tank,id);
   if(pair?.every(Boolean))ui.active=pair[0];
   panel(2);return
  }
  if(op==='breedPick'){
   ui.target=-1;
   const choice=tank.fish.find(f=>f.key===id);
   if(choice){ui.active=choice;remember();app.reef.select(id)}
   panel(2);return
  }
  if(op==='tab'||op==='close')ui.target=-1;
  if(op==='library'||op==='species'||op==='tab'&&id===5){
   ui.placing=null;ui.entry=op==='species'?id:-1;
   panel(5);tone('guide');return
  }
  if(op==='offer'){showOffer(id);return}
  if(op==='pick'&&ui.shelf<2){pickWare(id);return}
  if(op==='goDecor'){ui.shelf=1;panel(1);return}
  if(op==='shop')ui.shelf=0;
  if(op==='shelf'){
   if(id===ui.shelf||!(ui.access&2)&&id!==1)return;
   if(id===1&&!(ui.access&8)){say(reefHints[8]);return}
   ui.shelf=id;panel(1);book.scrollTop=0;return
  }
  if(op==='showFish'){ui.preview=false;ui.schoolFilter=id;panel(0);return}
  if(op==='preview'){ui.preview=!ui.preview;panel(0);return}
  if(op==='evolve'){
   const form=+b.dataset.form;
   if(!free(ui.active)||id!==ui.active.key||!schoolMatches(tank,ui.schoolFilter).includes(ui.active)||fishUpgrade(tank,ui.active)?.form!==form){panel(0);return}
   ui.preview=false;ui.schoolFilter=0;commit(op,id,{form});return
  }
  if(op==='help'){showHelp();return}
  if(op==='depth'&&ui.placing){ui.placing.z=id;hud();return}
  if(op==='zoom'){
   if(!id){
    const open=!view.classList.contains('changed')&&!view.classList.contains('expanded');
    view.classList.toggle('expanded',open);
    zoomReset.setAttribute('aria-expanded',String(open));
    if(open)return
   }
   app.reef.zoom(id*.19);return
  }
  if(op==='close'){back();return}
  if(op==='cancelPlace'){back();return}
  if(['book','shop','decor','tab'].includes(op)){ui.placing=null;panel(op==='tab'?id:op==='book'?0:op==='shop'?1:4);return}
  if(op==='scene'){if(![0,1,2].includes(id))return;tank.theme=id;save();panel();return}
  if(op==='syrup'){ui.syrup=!ui.syrup;panel();return}
  if(op==='select'||op==='jump'){
   const choice=tank.fish.find(f=>f.key===id);if(!choice)return;
   if(op==='select')ui.schoolFilter=0;
   ui.preview=false;ui.active=choice;remember();app.reef.select(id);
   if(op==='jump')chooseFish(choice);else panel(0);
   book.scrollTop=0;ui.until=0;return
  }
  if(op==='sell'){askSale(id);return}
  if(['polish','polishNow','remove','move'].includes(op)&&!tank.decor[id]){panel(4);return}
  if(op==='polish'){askPolish(id);return}
  if(op==='polishNow'){trail.pop();commit('polish',id,{rank:tank.decor[id].rank+1,from:{...tank.decor[id]}});return}
  if(op==='remove'){commit(op,id,{from:{...tank.decor[id]}});return}
  if(op==='move'||op==='place'){
   ui.placeTop=book.scrollTop;
   ui.placing=op==='move'?{type:tank.decor[id].type,move:id,from:{...tank.decor[id]}}:{type:id};
   ui.placing.z=op==='move'?Math.round(tank.decor[id].z):0;
   book.close();app.reef.zoom(0);hud();return
  }
  if(op==='dive'||op==='breed')commit(op,ui.active.key,{area:id,mate:id});
  else commit(op==='confirm'?'sell':op,id)
 };
 return {commit};
}
