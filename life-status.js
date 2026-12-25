import {serverNow} from './clock.js?v=3a567017b215';
import {schoolStatus,dividends} from './aquarium.js?v=3a567017b215';
import {crops,hungryPets} from './farm.js?v=3a567017b215';
import {homeGoal} from './home-goal.js?v=3a567017b215';
import {pinned} from './garden-guide.js?v=3a567017b215';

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

// One timer while the lobby is visible, no layout reads or profile writes.
export function watchLife(lobby,user,modal,onIdle){
 let timer;
 function sync(){
  clearTimeout(timer);
  if(document.hidden||lobby.hidden||modal.open)return;
  for(const [action,title] of Object.entries(lifeStatus(user,serverNow()))){
   const b=lobby.querySelector('#hobbies [data-act="'+action+'"]');
   const old=b.querySelector('.lifeFlag');
   if(!title){old?.remove();continue}
   if(old?.textContent===title)continue;
   const flag=old||document.createElement('span');
   flag.className='lifeFlag';flag.textContent=title;
   flag.classList.toggle('mealReady',title.includes('đói'));
   flag.classList.toggle('aimed',title.startsWith('⚑'));
   if(!old)b.append(flag)
  }
  onIdle();
  timer=setTimeout(sync,4000)
 }
 const observer=new MutationObserver(sync);
 observer.observe(lobby,{attributes:true,attributeFilter:['hidden']});
 observer.observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);
 sync()
}
