import {serverNow} from './clock.js?v=1129b769aa87';
import {farmIcon} from './farm-art.js?v=1129b769aa87';
import {glyph} from './scene-ui.js?v=1129b769aa87';
import {legend} from './legend.js?v=1129b769aa87';
import {grow,gardenState,helpFriend,helping,helpsLeft,points,receiveGifts,petLevel,shiftFor,petWork,habitats,terraces,tiers,tierOf,potKey} from './farm.js?v=1129b769aa87';
import {potStyle,sprout,produce} from './planters.js?v=1129b769aa87';
import {afterPaint} from './after-paint.js?v=1129b769aa87';
import {places} from './places.js?v=1129b769aa87';
import {petGrade} from './pet-traits.js?v=1129b769aa87';
import {gradeName} from './grade-name.js?v=1129b769aa87';
import {habitatScene,previewIsland} from './pet-habitat.js?v=1129b769aa87';
import {knownFriends,rememberFriend} from './known-friends.js?v=1129b769aa87';

// Visiting uses a read-only snapshot. Only the recipient applies a delivered
// watering or gift, along with its receipt, when opening their friends list.
export function visits({visit,dialog,button,esc,user,popup,names,save}){
 const mount=afterPaint();
 let rosterScroll=0,search='',view='visitLand',guestTank,viewer,scene,roster=[],friend,guest,charms,sent,earned=0,area=0,request=0;
 function reset(){
  request++;mount.cancel();scene?.dispose();scene=null;viewer?.stop();viewer=null
 }
 popup.addEventListener('close',reset);
 popup.addEventListener('cancel',e=>{
  if(e.detail==='outside')return;
  if(popup.querySelector('.visitStage.full')){e.preventDefault();open('visitFull')}
  else if(popup.querySelector('.visitStage')){e.preventDefault();open('friends')}
 });
 popup.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.matches('.friendFind input')){e.preventDefault();open('friendFind')}
 });
 function garden(){
  const now=serverNow(),floors=terraces.slice(0,tiers(guest)).map(()=>[]);
  for(let i=0;i<guest.plots.length;i++)floors[tierOf(guest,i)].push(i);
  const rows=floors.map((floor,n)=>{
   const [name]=terraces[n],pots=[];
   let ripe=0,growing=0;
   for(const i of floor){
    const p=guest.plots[i],ready=p&&p.ready<=now;
    if(ready)ripe++;else if(p)growing++;
    const plant=!p?'':ready?'<img alt="Chín" src="'+produce(p.crop)+'">':sprout(p.crop,'leaves');
    pots.push('<i class="guestPot" style="'+potStyle(n,guest.pots[potKey(guest,i)])+'">'+plant+'</i>')
   }
   const groups=[];
   for(let j=0;j<pots.length;j+=3)groups.push('<div class="guestShelf">'+pots.slice(j,j+3).join('')+'</div>');
   const summary=ripe?ripe+' chậu chín':growing?growing+' đang lớn':'Chưa gieo';
   return '<section class="visitRow" data-floor="'+n+'"><h3><span>'+(n+1)+'</span>'+name+'<small>'+summary+'</small></h3>'+groups.join('')+'</section>'
  });
  return rows.reverse().join('')
 }
 // The three views share one snapshot. No network trip when changing tabs.
 function frame(body,caption=''){
  const tabs=[['visitLand',places.pets,farmIcon(3)],['visitGarden',places.farm,farmIcon(0)],['visitReef',places.fish,glyph('book')]];
  const nav=tabs.map(([op,label,icon])=>button(op,icon+label,area,op==='visitReef'&&!guestTank?.fish?.length,op===view?'gold':'')).join('');
  const tips={visitLand:'Chạm một Pet để xem tên và cấp. Dùng nút − và + để thu phóng.',visitGarden:'Xem các tầng từ trên xuống. Tưới giúp rút ngắn '+grow.friend+'% thời gian chờ của một chậu.',visitReef:'Chạm một cá để xem tên và cấp. Chạm nước để gọi cá lại gần.'};
  const help='<button data-farm="visitHelp" aria-label="Cách ghé thăm" aria-haspopup="dialog">'+glyph('help')+'</button>';
  const actions=sent?'<b>✓ Đã giúp hôm nay'+(earned?' · +'+points(earned)+' điểm vườn':'')+'</b>':button('visitWater',glyph('water')+'Tưới giúp')+button('visitGift',farmIcon(7)+'Tặng '+grow.gift+' phần',0,false,'gold');
  dialog(esc(friend.name),'<section class="visitStage">'+body+'</section>'+
   '<div id="visitTip" role="dialog" aria-label="Cách ghé thăm" hidden><div><h3>Cách ghé thăm</h3><p>'+tips[view]+'</p>'+
   legend([{icon:glyph('water'),name:'Tưới giúp',what:'Một chậu đang lớn của bạn bè chín sớm hơn '+grow.friend+'%.',how:'Bạn nhận +'+points(helping.points)+' điểm vườn.'},
    {icon:farmIcon(7),name:'Tặng thức ăn',what:'Bạn bè nhận '+grow.gift+' phần ăn.',how:'Bạn nhận +'+points(helping.points)+' điểm vườn. Mỗi bạn giúp được một lần mỗi ngày.'}]).replaceAll('Cách kiếm','Quà của bạn')+
   button('visitHelp','Đã hiểu',0,false,'gold')+'</div></div>'+
   '<div class="visitActions">'+actions+'</div>'+
   '<button data-farm="visitFull" aria-label="Ẩn điều khiển" aria-pressed="false">'+glyph('expand')+'</button>','',
   button('friends',glyph('back')+'Về')+'<div class="visitWho"><b class="visitSpecies">'+caption+'</b></div><div class="visitNav">'+nav+'</div>'+help+
   '<button data-farm="dismiss" aria-label="Đóng">'+glyph('close')+'</button>');
  popup.querySelector('.visitWho').prepend(popup.querySelector('#visitTitle'));
  for(const tab of popup.querySelectorAll('.visitNav button,.visitLands button'))tab.setAttribute('aria-pressed',String(tab.classList.contains('gold')))
 }
 function show(){
  const residents=guest.layout[area],trip=guest.trip;
  const pets=residents.filter(id=>trip?.id!==id);
  const status=id=>{
   const shift=shiftFor(guest,id);
   return shift?(shift.ready<=serverNow()?'Chờ nhận quà':petWork[id]):'Cấp '+petLevel({farm:guest},id)
  };
  const slots=pets.map(id=>{
   const grade=guest.awakened.includes(id)?10:petLevel({farm:guest},id)-1;
   return '<button class="wanderer" '+(shiftFor(guest,id)?'data-busy ':'')+'data-charm="'+(Number(charms?.[id])||0)+'" data-kin="'+(guest.kin[id]||0)+'" aria-label="'+names[id]+' · '+status(id)+'" data-index="'+id+'" data-grade="'+grade+'" data-mastery="'+guest.mastery[id]+'"><small data-name="'+names[id]+'">'+status(id)+'</small></button>'
  });
  const island='<div class="clearing guestIsland" data-arriving data-land="'+area+'" data-rank="'+(guest.lodges[area]?.rank||1)+'"><div class="petWorld">'+slots.join('')+'</div>'+
   '<div class="orbit"><button data-view="-.16" aria-label="Thu nhỏ">−</button><button data-view="front" aria-label="Đặt lại">1×</button><button data-view=".16" aria-label="Phóng to">＋</button></div></div>';
  const steps='<div class="visitLands">'+habitats.map((h,i)=>button('visitLand',h.name,i,false,i===area?'gold':'')).join('')+'</div>';
  const away=residents.includes(trip?.id)?names[trip.id]+(trip.ready>serverNow()?' đi xa':' chờ về'):'';
  frame(island+steps,[pets.length?pets.length+' Pet':away?'':'Chưa có Pet',away].filter(Boolean).join(' · '));
  previewIsland(popup.querySelector('.guestIsland'));
  const turn=request;
  mount.run(()=>{
   if(turn!==request||!popup.open||!popup.isConnected)return;
   scene??=habitatScene();
   const host=popup.querySelector('.guestIsland');
   const mark=id=>{
    for(const el of host.querySelectorAll('.wanderer'))el.classList.toggle('chosen',+el.dataset.index===id)
   };
   scene.show(host,pets[0],false,guest.builds[area],false);
   host.onclick=e=>{
    const el=e.target.closest('.wanderer');
    if(el){
     const id=+el.dataset.index;mark(id);scene.select(id,true);
     popup.querySelector('.visitSpecies').innerHTML=gradeName(petGrade(id),names[id],true)+' · '+status(id)
    }
   }
  })
 }
 async function open(op,n){
  if(op==='visitHelp'){
   const tip=popup.querySelector('#visitTip');
   tip.hidden=!tip.hidden;
   popup.querySelector(tip.hidden?'.visitNav~[data-farm=visitHelp],[data-farm=visitHelp]':'#visitTip button').focus();return
  }
  if(op==='visitFull'){
   const full=popup.querySelector('.visitStage').classList.toggle('full');
   const toggle=popup.querySelector('[data-farm=visitFull]');
   toggle.setAttribute('aria-pressed',String(full));toggle.setAttribute('aria-label',full?'Hiện điều khiển':'Ẩn điều khiển');toggle.innerHTML=glyph(full?'shrink':'expand');
   return
  }
  if(op==='visitGarden'){
   if(view===op)return;
   reset();view=op;
   frame('<div class="visitRows" tabindex="0" aria-label="Các tầng vườn">'+garden()+'</div>',tiers(guest)+' tầng');return
  }
  if(op==='visitLand'){
   if(!habitats[n]||view===op&&n===area)return;
   request++;viewer?.stop();viewer=null;view=op;area=n;show();return
  }
  if(op==='visitReef'&&guestTank?.fish.length){
   if(view===op)return;
   reset();view=op;
   const turn=request;
   frame('<canvas class="visitReef" aria-label="Chạm để chọn cá"></canvas>',guestTank.fish.length+' cá');
   const [{reefScene},{aquarium,species,level,fishGrade}]=await Promise.all([
    import('./reef.js?v=1129b769aa87'),import('./aquarium.js?v=1129b769aa87'),new Promise(done=>requestAnimationFrame(()=>setTimeout(done,0)))
   ]);
   if(request!==turn||!popup.open||!popup.isConnected)return;
   const tank=aquarium({...guestTank,version:2,visits:[1,1,1,1]});
   let focus;
   const select=f=>{
    focus=f.key;
    popup.querySelector('.visitSpecies').innerHTML=gradeName(fishGrade(f.id),species[f.id][0],true)+' · Cấp '+level(f)
   };
   select(tank.fish[0]);
   viewer=reefScene(popup.querySelector('canvas'),tank,{readOnly:true,selected:()=>focus,select,hud(){},paused:()=>false,placing:()=>false});
   return
  }
  if(op==='friendFind'){search=popup.querySelector('.friendFind input').value.trim();rosterScroll=0;op='friends'}
  if(op==='friendAll'){search='';op='friends'}
  if(!['friends','visit','visitGift','visitWater'].includes(op))return;
  if(op==='visit')rosterScroll=popup.scrollTop;
  const previous=view;reset();view='';
  const turn=request;
  const visible=()=>request===turn&&popup.open&&popup.isConnected;
  dialog('Ghé thăm','<p>Đang mở vườn…</p>','',button('dismiss','Đóng'));
  try{
   if(op==='friends'){
    const data=await visit({garden:'list',known:knownFriends(),q:search});
    if(!visible())return;
    const gained=receiveGifts(user,data.gifts);
    if(gained.length)save();
    roster=data.friends;
    const gifts=gained.map(m=>esc(m.name)+(m.kind==='water'?' tưới giúp 1 chậu':' tặng '+grow.gift+' phần ăn'));
    dialog('Ghé thăm',(gifts.length?'<p>'+gifts.join(' · ')+'</p>':'')+
     '<p>Mỗi ngày giúp mỗi bạn một lần. Tưới giúp giảm '+grow.friend+'% thời gian chờ.</p><p><b>+'+points(helping.points)+' điểm vườn mỗi bạn · Hôm nay còn '+helpsLeft(gardenState(user.farm),serverNow())+' bạn</b></p>'+
     '<div class="friendFind"><input type="search" maxlength="14" enterkeyhint="search" autocomplete="off" placeholder="Tìm bạn theo tên" aria-label="Tìm bạn theo tên" value="'+esc(search)+'">'+button('friendFind','Tìm')+(search?button('friendAll','Tất cả'):'')+'</div>'+
     (roster.length?'<div class="visitList">'+roster.map((a,i)=>button('visit','<span class="friendInitial">'+esc([...a.name][0]||'?')+'</span><b>'+esc(a.name)+'</b><span>›</span>',i)).join('')+'</div>':'<p>'+(search?'Không có ai tên “'+esc(search)+'”.':'Chưa có vườn nào để thăm.')+'</p>'));
    popup.scrollTop=rosterScroll;return
   }
   if(op==='visit'){
    friend=roster[n];
    const data=await visit({garden:'visit',target:friend.id});
    if(!visible())return;
    rememberFriend(friend.id);
    guestTank=data.reef;charms=data.charms;guest=gardenState(data.farm);sent=data.sent;earned=0;area=Math.max(0,guest.layout.findIndex(row=>row.length));
   }else{
    const {day}=await visit({garden:op==='visitGift'?'gift':'water',target:friend.id});
    // The help has arrived even if this window closed meanwhile.
    earned=helpFriend(user,friend.id,day);
    if(earned)save();
    if(!visible())return;
    sent=true;
    if(previous==='visitGarden'||previous==='visitReef'){await open(previous);return}
   }
   view='visitLand';show()
  }catch(err){
   if(visible())dialog('Ghé thăm','<p>'+esc(err.status?err.message:'Chưa kết nối được. Hãy mở lại danh sách bạn.')+'</p>','',button('friends','Thử lại')+button('dismiss','Đóng'))
  }
 }
 return {open,reset}
}
