import {gardenState,receiveGifts,petLevel,habitats,terraces,tiers,tierOf,potKey} from './farm.js?v=f100ec6d1b1a';
import {potStyle,sprout,produce} from './planters.js?v=f100ec6d1b1a';
import {habitatScene} from './pet-habitat.js?v=f100ec6d1b1a';

// Visiting uses a read-only snapshot. Only the recipient applies a delivered
// watering or gift, along with its receipt, when opening their friends list.
export function visits({visit,visitTanks=false,dialog,button,esc,user,popup,names,save}){
 let guestTank,viewer,scene,roster=[],friend,guest,sent,area=0,request=0;
 function reset(){
  request++;scene?.dispose();scene=null;viewer?.stop();viewer=null
 }
 popup.addEventListener('close',reset);
 function garden(){
  const rows=terraces.slice(0,tiers(guest)).map(([name],n)=>{
   const pots=guest.plots.map((p,i)=>{
    if(tierOf(guest,i)!==n)return '';
    return '<i style="'+potStyle(n,guest.pots[potKey(guest,i)])+'">'+
     (p?p.ready<=Date.now()? '<img alt="Chín" src="'+produce(p.crop)+'">' :sprout(p.crop,'leaves'):'')+'</i>'
   });
   return '<div class="visitRow"><b>'+name+'</b>'+pots.join('')+'</div>'
  });
  return rows.reverse().join('')
 }
 function show(){
  const pets=guest.layout[area];
  const slots=pets.map(id=>{
   const grade=guest.awakened.includes(id)?10:petLevel({farm:guest},id)-1;
   return '<button class="wanderer" aria-label="'+names[id]+'" data-index="'+id+'" data-grade="'+grade+'" data-mastery="'+guest.mastery[id]+'"><small>'+names[id]+'</small></button>'
  });
  const island='<div class="clearing guestIsland" data-land="'+area+'" data-rank="'+(guest.lodges[area]?.rank||1)+'">'+slots.join('')+'</div>';
  dialog('Vườn của '+esc(friend.name),'<div class="visitNav">'+habitats.map((h,i)=>button('visitLand',h.name,i,false,i===area?'gold':'')).join('')+'</div>'+
   (guestTank?.fish?.length?button('visitReef','Bể cá · '+guestTank.fish.length+' con ›'):'')+island+'<p>'+(pets.length?'Chạm Pet để chọn, chạm đất để gọi lại gần.':'Khu này chưa có Pet.')+'</p><div class="visitRows">'+garden()+'</div>'+
   '<p>'+(sent?'Đã giúp hôm nay. Mai quay lại nhé!':'Mỗi ngày chọn một lần tưới giúp hoặc tặng 2 phần ăn miễn phí.')+'</p>','',
   button('friends','‹ Bạn')+(sent?button('dismiss','Đóng'):button('visitWater','Tưới giúp')+button('visitGift','Tặng quà',0,false,'gold')));
  scene??=habitatScene();
  const host=popup.querySelector('.guestIsland');
  const focus=id=>{
   for(const el of host.querySelectorAll('.wanderer'))el.classList.toggle('chosen',+el.dataset.index===id);
   scene.show(host,id,false,guest.builds[area])
  };
  focus(pets[0]);
  host.onclick=e=>{
   const el=e.target.closest('.wanderer');
   if(el){const id=+el.dataset.index;focus(id);scene.react(id,'play')}
  }
 }
 async function open(op,n){
  if(op==='visitLand'){viewer?.stop();viewer=null;area=n;show();return}
  if(op==='visitReef'&&guestTank?.fish.length){
   reset();
   const turn=request;
   dialog('Bể cá của '+esc(friend.name),'<canvas class="visitReef" aria-label="Chạm để chọn cá"></canvas><p class="visitSpecies"></p>','',button('visitLand','‹ Về đảo',area));
   const [{reefScene},{aquarium,species}]=await Promise.all([import('./reef.js?v=f100ec6d1b1a'),import('./aquarium.js?v=f100ec6d1b1a')]);
   if(request!==turn||!popup.open||!popup.isConnected)return;
   const tank=aquarium({...guestTank,version:2,visits:[1,1,1,1]});
   let focus;
   const select=f=>{
    focus=f.key;
    popup.querySelector('.visitSpecies').textContent=species[f.id][0]+' · Chạm cá để xem, chụm hai ngón để thu nhỏ.'
   };
   select(tank.fish[0]);
   viewer=reefScene(popup.querySelector('canvas'),tank,{readOnly:true,selected:()=>focus,select,hud(){},paused:()=>false,placing:()=>false});
   return
  }
  reset();
  const turn=request;
  const visible=()=>request===turn&&popup.open&&popup.isConnected;
  dialog('Ghé thăm','<p>Đang mở vườn…</p>','',button('dismiss','Đóng'));
  try{
   if(op==='friends'){
    const data=await visit({garden:'list'});
    if(!visible())return;
    const gained=receiveGifts(user,data.gifts);
    if(gained.length)save();
    roster=data.friends;
    const gifts=gained.map(m=>esc(m.name)+(m.kind==='water'?' tưới giúp 1 chậu':' tặng 2 phần ăn'));
    dialog(visitTanks?'Ghé bể bạn':'Bạn trên đảo mây',(gifts.length?'<p>'+gifts.join(' · ')+'</p>':'')+
     '<p>Tưới giúp giảm 25% thời gian còn lại. Nếu vườn trống, nước sẽ dành cho lần gieo tới. Quà được nhận khi mở mục Bạn.</p>'+
     (roster.length?'<div class="visitList">'+roster.map((a,i)=>button('visit',esc(a.name)+' ›',i)).join('')+'</div>':'<p>Chưa có vườn nào để thăm.</p>'));
    return
   }
   if(op==='visit'){
    friend=roster[n];
    const data=await visit({garden:'visit',target:friend.id});
    if(!visible())return;
    guestTank=data.reef;guest=gardenState(data.farm);sent=data.sent;area=Math.max(0,guest.layout.findIndex(row=>row.length));
    if(visitTanks&&guestTank?.fish?.length){await open('visitReef');return}
   }else{
    await visit({garden:op==='visitGift'?'gift':'water',target:friend.id});
    if(!visible())return;
    sent=true
   }
   show()
  }catch(err){
   if(visible())dialog('Ghé thăm','<p>'+esc(err.status?err.message:'Chưa kết nối được. Hãy mở lại danh sách bạn.')+'</p>','',button('friends','Thử lại')+button('dismiss','Đóng'))
  }
 }
 return {open,reset}
}
