import {serverNow} from './clock.js?v=d24e2abe64f2';
import {schoolStatus} from './aquarium.js?v=d24e2abe64f2';
import {hungryPets} from './farm.js?v=d24e2abe64f2';

export function lifeStatus(user,now){
 const f=user.farm,t=user.aquarium;
 const ripe=f?.plots?.filter(p=>p&&p.ready<=now).length;
 const nest=f?.nest?.ready<=now,job=f?.homes?.some(shifts=>(Array.isArray(shifts)?shifts[0]:shifts)?.ready<=now)||f?.trip?.ready<=now;
 const {hungry,tired}=schoolStatus(t,now),starving=hungryPets(f,now).length;
 const fish=tired?'Đói lả · '+tired:t?.egg?.ready<=now?'Nở rồi':hungry?'Đói · '+hungry:'';
 return {farm:ripe?ripe+' chín':f?.queue?.[0]?.ready<=now?'Xong':'',
  pets:nest?'Nở rồi':job?'Có quà':starving?'Đói · '+starving:'',fish}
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
   flag.classList.toggle('mealReady',title.startsWith('Đói'));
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
