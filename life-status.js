import {wait} from './aquarium.js?v=f100ec6d1b1a';

export function lifeStatus(user,now){
 const f=user.farm,t=user.aquarium;
 const ripe=f?.plots?.filter(p=>p&&p.ready<=now).length;
 const nest=f?.nest?.ready<=now,job=f?.homes?.some(p=>p&&p.ready<=now)||f?.trip?.ready<=now;
 const hungry=t?.fish?.filter(a=>a.key!==t.dive?.key&&!wait(a,now)).length;
 return {farm:ripe?ripe+' chín':f?.queue?.[0]?.ready<=now?'Xong':'',
  pets:nest?'Nở rồi':job?'Có quà':'',fish:t?.egg?.ready<=now?'Nở rồi':hungry?hungry+' đói':''}
}

// One timer while the lobby is visible, no layout reads or profile writes.
export function watchLife(lobby,user,modal){
 let timer;
 function sync(){
  clearTimeout(timer);
  if(document.hidden||lobby.hidden||modal.open)return;
  for(const [action,title] of Object.entries(lifeStatus(user,Date.now()))){
   const b=lobby.querySelector('#hobbies [data-act="'+action+'"]');
   const old=b.querySelector('.lifeFlag');
   if(!title){old?.remove();continue}
   if(old?.textContent===title)continue;
   const flag=old||document.createElement('span');
   flag.className='lifeFlag';flag.textContent=title;
   if(!old)b.append(flag)
  }
  timer=setTimeout(sync,4000)
 }
 const observer=new MutationObserver(sync);
 observer.observe(lobby,{attributes:true,attributeFilter:['hidden']});
 observer.observe(modal,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',sync);
 sync()
}
