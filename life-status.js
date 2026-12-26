import {serverNow} from './clock.js?v=eac5bb93b082';
import {schoolStatus,dividends} from './aquarium.js?v=eac5bb93b082';
import {crops,hungryPets} from './farm.js?v=eac5bb93b082';
import {homeGoal} from './home-goal.js?v=eac5bb93b082';
import {pinned} from './garden-guide.js?v=eac5bb93b082';
import {drawIsles,drawGateway} from './isles.js?v=eac5bb93b082';

// One word of news for each island. What the player has pinned comes first and
// carries the flag of the pin.
export function lifeStatus(user,now){
 const f=user.farm,t=user.aquarium;
 const ripe=f?.plots?.filter(p=>p&&p.ready<=now).length;
 const nest=f?.nest?.ready<=now,job=f?.homes?.some(shifts=>(Array.isArray(shifts)?shifts[0]:shifts)?.ready<=now)||f?.trip?.ready<=now;
 const {hungry,tired}=schoolStatus(t,now),starving=hungryPets(f,now).length;
 const fish=tired?tired+' cá đói lả':t?.egg?.ready<=now?'Nở rồi':hungry?hungry+' cá đói':'';
 const house=homeGoal(user),pin=f?.plots&&f.stock?pinned(f,user.farmPin,now):null;
 return {farm:pin?.ready>=0?'⚑ Hái '+crops[f.plots[pin.ready].crop].name:pin&&pin.grow==null?'⚑ Đủ món đã ghim':ripe?ripe+' cây chín':f?.queue?.[0]?.ready<=now?'Món đã xong':'',
  pets:house?.ready?'⚑ Đủ ngọc xây nhà':nest?'Nở rồi':job?'Có quà':starving?starving+' bé đói':'',
  fish:!tired&&house&&!house.ready&&dividends(t,now).amount?'⚑ Có ngọc để nhận':fish}
}

// One timer while the lobby or Đảo Kỳ Bí is visible, no layout reads or profile writes.
export function watchLife(lobby,user,modal,onIdle){
 let timer;
 function sync(){
  clearTimeout(timer);
  const isles=modal.open&&modal.classList.contains('islesView');
  if(document.hidden||lobby.hidden||modal.open&&!isles)return;
  const news=lifeStatus(user,serverNow());
  if(isles)drawIsles(modal,user,news);
  else{drawGateway(lobby.querySelector('#isles'),user,news);onIdle()}
  timer=setTimeout(sync,4000)
 }
 const observer=new MutationObserver(sync);
 observer.observe(lobby,{attributes:true,attributeFilter:['hidden']});
 observer.observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);
 sync()
}
