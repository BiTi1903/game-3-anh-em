// The notice at the edge and the sheet over the farm, with the pet shown on it.
import {button} from './farm-controls.js?v=759429898ddc';
import {giftIcon,withIcons} from './resources.js?v=759429898ddc';
import {portraitPosition} from './discoveries.js?v=759429898ddc';
import {evolution} from './player.js?v=759429898ddc';
import {petFrame} from './pets.js?v=759429898ddc';
import {stage} from './doll.js?v=759429898ddc';

export function farmSheets(app){
 const {ui,user,$,popup,rewardsGallery,owned,coach}=app;
 function notice(message){
  const box=$('.farmNotice');clearTimeout(ui.noticeTimer);
  box.innerHTML=withIcons(message);box.hidden=false;
  ui.noticeTimer=setTimeout(()=>{box.hidden=true},2400)
 }
 function dialog(title,body,icon='',actions=button('dismiss','Đã hiểu',0,false,'gold')){
  ui.popupModel?.dispose();ui.popupModel=null;
  coach.clear();rewardsGallery.reset();popup.innerHTML=icon+withIcons('<h2 id="farmTitle">'+title+'</h2>'+body+'<footer>'+actions+'</footer>');
  if(!popup.open)popup.showModal();
  popup.scrollTop=0
 }
 function showRewardPet(k){
  const c=popup.querySelector('.petReward3d');
  if(!c||!owned(k))return;
  const g=evolution(user,k),demo=user.look.slice();
  demo[32]=k;demo[51]=g;
  c.classList.toggle('golden',ui.f.variants.includes(k));
  ui.popupModel=stage(c);
  ui.popupModel.front();
  ui.popupModel.dress(-1,demo,petFrame(k,g),false,ui.f.mastery[k],ui.f.kin[k]);
  ui.popupModel.interact('play')
 }
 function comparison(k,from,to){
  return '<span>'+portrait(k,from)+'<small>Trước</small></span><b>→</b><span>'+portrait(k,to)+'<small>Sau</small></span>'
 }
 function portrait(k,grade=evolution(user,k),rank=ui.f.mastery[k]||0){
  if(!owned(k))return '';
  const position=portraitPosition(k);
  // The atlas already contains exactly this model at its starting stage.
  if(!grade&&!rank&&!ui.f.kin[k])return '<canvas class="resident staticPet" style="background-position:'+position+'" aria-hidden="true" width="100" height="100"></canvas>';
  return '<canvas class="resident" style="background-position:'+position+'" aria-hidden="true" width="200" height="200" data-portrait="'+k+'-'+grade+'-'+rank+'-'+(ui.f.kin[k]||0)+'"></canvas>'
 }
 function reward(title,text,icon=giftIcon('big')){
  dialog(title,'<p>'+text+'</p>',icon,button('dismiss','Tuyệt quá!',0,false,'gold'))
 }
 return {notice,dialog,showRewardPet,comparison,portrait,reward};
}
