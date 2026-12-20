import {landscapeTip} from './play-tips.js?v=5379cd2130ac';
import {aquarium,care,level,species,wait,breedPlan,fishLimit,nextTank,condition,sellPrice,neededRank,needShells,furniture,dives} from './aquarium.js?v=5379cd2130ac';
import {reefScene} from './reef.js?v=5379cd2130ac';

const btn=(op,text,id=0,off=false)=>'<button data-reef="'+op+'" data-id="'+id+'"'+(off?' disabled':'')+'>'+text+'</button>';
const row=(title,sub,action,icon='')=>'<article>'+icon+'<b>'+title+'<small>'+sub+'</small></b>'+action+'</article>';
const names=['Đàn cá','Chợ cá','Lai tạo','Lặn biển','Trang trí'];
const left=t=>Math.max(0,Math.ceil((t-Date.now())/1000));
const fishName=f=>(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1);
const swatch=id=>'<i style="background:linear-gradient(130deg,'+species[id][2]+' 44%,'+species[id][3]+' 45% 64%,'+species[id][4]+' 65%)"></i>';
export function openTable({root,user,save,tone,onBack}){
 const tank=user.aquarium=aquarium(user.aquarium);
 root.innerHTML='<section class="lagoon"><canvas aria-label="Chạm nước thả thức ăn, chạm cá để chọn, kéo xoay, chụm để thu nhỏ"></canvas>'+
  '<header>'+btn('exit','‹ Trò chơi')+'<strong>Rạn San Hô</strong><b></b></header><span class="water"></span>'+
  '<div class="reefView">'+btn('zoom','＋',1)+btn('zoom','−',-1)+btn('zoom','⟳')+'<button data-reef="help" aria-label="Cách nuôi cá">?</button>'+'</div>'+
  '<footer><output aria-live="polite"></output><div class="bar">'+btn('feed','Cho ăn')+btn('clean','Dọn bể')+btn('book','Đàn cá')+btn('shop','Cửa hàng')+btn('decor','Trang trí')+'</div></footer><dialog aria-label="Sổ cá"></dialog></section>';
 const $=q=>root.querySelector(q),book=$('dialog'),canvas=$('canvas'),feed=$('[data-reef=feed]');
 const stopTip=landscapeTip($('.lagoon'));
 let active=tank.fish.find(f=>f.key!==tank.dive?.key)||tank.fish[0],notice='',until=0,feeding=false,placing=null,tab=0,rich=false,closed=false;
 const busy=f=>f.key===tank.dive?.key;
 function write(q,text){const el=$(q);if(el.textContent!==text)el.textContent=text}
 function say(text){notice=text;until=Date.now()+3100;hud()}
 function timer(action,ready,title){
  return '<button data-reef="'+action+'" data-ready="'+ready+'" data-title="'+title+'" '+(left(ready)?'disabled':'')+'>'+title+'</button>'
 }
 function hud(){
  const t=wait(active);
  $('.lagoon').dataset.scene=tank.theme;
  write('header b','✦ '+tank.pearls+' ngọc');
  write('.water','Nước sạch '+(100-tank.dirt*20)+'% · Bể '+(tank.rank+1));
  feed.disabled=feeding||!placing&&(busy(active)||t>0);
  feed.textContent=placing?'Hủy đặt':feeding?'Đang ăn…':busy(active)?'Đi lặn':t?'No · '+t+'s':rich?'Ăn ngon':'Cho ăn';
  write('output',placing?'Chạm đáy cát để đặt '+furniture[placing.type][0]:Date.now()<until?notice:
   tank.dirt>=5?'Dọn bể để cho ăn tiếp':tank.egg&&left(tank.egg.ready)===0?'Trứng đã nở · Đàn cá → Lai tạo':
   tank.dive&&left(tank.dive.ready)===0?'Đã về bến · Đàn cá → Lặn biển':fishName(active)+' · Cấp '+level(active)+' · Thân '+active.bond);
  for(const b of book.querySelectorAll('[data-ready]')){
   const n=left(+b.dataset.ready);
   b.disabled=n>0;b.textContent=n?Math.ceil(n/60)>1?Math.ceil(n/60)+' phút':n+'s':b.dataset.title
  }
 }
 const reef=reefScene(canvas,tank,{
  hud,paused:()=>book.open,placing:()=>placing,hint:say,
  select(f){active=f;tone('water');say(fishName(f)+' · Đói '+condition(tank,f).hunger+'% · Chạm nước để cho ăn')},
  dropped(f){feeding=true;active=f;tone('sow');say('Đang bơi tới thức ăn…')},
  blocked(){say(tank.dirt>=5?'Dọn bể trước khi cho ăn nhé.':'Đàn cá đã no hoặc đang lặn.')},
  eaten(f){
   feeding=false;
   const before=tank.pearls;
   if(care(tank,'feed',f.key,Date.now(),{farm:rich?user.farm:null})){
    if(!user.farm?.food)rich=false;
    reef.sync();save();tone('reward');say(fishName(f)+' · +'+(tank.pearls-before)+' ngọc')
   }
  },
  place(x,z){
   const {type,move}=placing;placing=null;
   commit('place',type,{x,z,move});reef.zoom(0)
  }
 });
 function panel(i=tab){
  tab=i;
  const f=active,c=condition(tank,f),room=tank.fish.length<fishLimit(tank);
  const fish=()=>tank.fish.map(a=>row(fishName(a),'Cấp '+level(a)+(busy(a)?' · Đi lặn':' · '+a.meals+' bữa'),btn('select',a===f?'Đã chọn':'Chọn',a.key),swatch(a.id))).join('');
  const head='<div class="reefHead">'+btn('close','‹ Về bể')+'<b>✦ '+tank.pearls+' · '+tank.shells+' vỏ ốc</b></div><div class="reefTabs">'+names.map((n,j)=>'<button data-reef="tab" data-id="'+j+'" aria-pressed="'+(j===i)+'">'+n+'</button>').join('')+'</div>';
  let body='';
  if(!i)body='<h3>'+fishName(f)+'</h3><div class="vitals">'+['Đói','Vui','Sức khỏe','Thân thiết'].map((s,j)=>'<span>'+s+' '+[c.hunger,c.joy,c.health,f.bond][j]+'%</span>').join('')+'</div>'+
   '<p>Chạm nước để thả mồi. Thức ăn từ vườn cho 2 bữa và thêm 2 ngọc. Mỗi 5 lần cho ăn cần dọn bể.</p>'+
   row('Thức ăn từ vườn',(user.farm?.food||0)+' phần · '+(user.farm?.nectar||0)+' mật (+3 ngọc)',btn('rich',rich?'Đang dùng':'Dùng',0,!user.farm?.food))+
   row('Đã gặp '+tank.seen.length+'/'+species.length+' loài','Đang nuôi '+tank.fish.length+'/'+fishLimit(tank),btn('sell','Bán · '+sellPrice(f),f.key,!free(f)||tank.fish.length<(tank.dive?3:2)))+fish();
  if(i===1)body=row('Bể cấp '+(tank.rank+1),tank.fish.length+'/'+fishLimit(tank)+' chỗ · Mỗi cấp thêm 4 chỗ',btn('upgrade',tank.rank===3?'Tối đa':'Nâng · '+nextTank(tank),0,!(tank.pearls>=nextTank(tank))))+
   species.map(([name,cost],id)=>{
    const rank=neededRank(id),shells=needShells(id);
    return row(name,(tank.seen.includes(id)?'✓ Đã gặp':'Mới')+' · Bể '+(rank+1)+(shells?' · '+shells+' vỏ ốc':''),btn('buy',(cost||5)+' ngọc',id,!room||tank.rank<rank||tank.shells<shells||tank.pearls<(cost||5)),swatch(id))
   }).join('');
  if(i===2){
   const egg=tank.egg;
   body=egg?row(species[egg.id][0],room?'Ấp xong có thể đón cá':'Cần một chỗ trống',room?timer('hatch',egg.ready,'Đón cá'):btn('tab','Về đàn',0)):
    '<p>Chọn bạn ghép cho '+fishName(f)+'. Cả hai cần cấp 2 và ở trong bể. Thân thiết tăng cơ hội có cá ánh kim.</p>'+
    tank.fish.filter(a=>a!==f).map(a=>{
     const plan=breedPlan(f,a);
     return row(fishName(a),plan?species[plan.id][0]+' · Bể '+(neededRank(plan.id)+1)+' · '+plan.seconds+'s · '+plan.chance+'% ánh kim':'Chưa đủ cấp',
      btn('breed',plan?'Ấp · '+plan.cost:'Cấp 2',a.key,!plan||!room||!free(f)||!free(a)||tank.rank<neededRank(plan.id)||tank.pearls<plan.cost),swatch(a.id))
    }).join('')+(tank.fish.length===1?btn('tab','Đón thêm cá',1):'')
  }
  if(i===3)body=tank.dive?row(dives[tank.dive.area][0],fishName(tank.fish.find(a=>busy(a))),timer('return',tank.dive.ready,'Nhận quà')):
   '<p>'+fishName(f)+' · Cấp '+level(f)+'. Cá đi lặn tìm vỏ ốc để mở loài hiếm.</p>'+dives.map(([n,l,t,p],j)=>row(n,'Cấp '+l+' · '+p+' ngọc · '+(j+1)+' vỏ ốc',btn('dive',t/60+' phút',j,!free(f)||level(f)<l||tank.fish.length===1))).join('')+(tank.fish.length===1?'<p>Giữ ít nhất một cá ở nhà. Hãy đón thêm cá.</p>':'');
  if(i===4)body=row('Ánh sáng',['Bình minh','Chiều hồng','Trăng ngọc'][tank.theme],btn('scene','Đổi'))+'<p>Chọn vật rồi chạm đáy bể. Thu hồi hoàn lại nửa giá.</p>'+
   furniture.map(([n,cost],j)=>row(n,'',btn('place',cost+' ngọc',j,tank.pearls<cost||tank.decor.length>=12))).join('')+
   tank.decor.map((d,j)=>row(furniture[d.type][0],'#'+(j+1),btn('move','Di chuyển',j)+btn('remove','Thu hồi',j))).join('');
  book.innerHTML=head+body;book.scrollTop=0;if(!book.open)book.showModal();hud()
 }
 function free(f){return !feeding&&!busy(f)}
 function commit(op,id,args){
  if(!care(tank,op,id,Date.now(),args)){say('Chưa đủ điều kiện.');return}
  if(op==='buy'||op==='hatch')active=tank.fish.at(-1);
  if(!tank.fish.includes(active)||busy(active))active=tank.fish.find(f=>!busy(f))||tank.fish[0];
  reef.sync();save();tone(op==='clean'?'water':op==='breed'?'breed':'reward');
  if(book.open){
   if(['sell','breed','dive','upgrade','remove','return'].includes(op))panel();
   else book.close()
  }
  say(({buy:'Chào bạn mới!',place:'Đã trang trí bể',hatch:'Trứng nở rồi!',clean:'Nước trong veo!'})[op]||'Đã cập nhật bể')
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-reef]');if(!b||b.disabled)return;
  const op=b.dataset.reef,id=+b.dataset.id;
  if(op==='exit'){onBack();return}
  if(op==='help'){
   tone('guide');
   book.innerHTML='<div class="reefHead"><h3>Cách nuôi cá</h3>'+btn('close','Về bể')+'</div>'+
    '<p><b>1 · Bữa đầu tiên</b><br>Chạm nước để thả mồi. Cá đói gần nhất sẽ bơi đến ăn. Muốn cho một con cụ thể ăn, chạm cá rồi chọn Cho ăn. Dọn bể sau 5 lượt.</p>'+
    '<p><b>2 · Khám phá bể</b><br>Kéo để xoay, chụm hoặc mở hai ngón tay để thu phóng. Nhấn ⟳ để về góc ban đầu. Xoay ngang điện thoại để ngắm cả đàn.</p>'+
    '<p><b>3 · Mở rộng đàn</b><br>Vào Cửa hàng để mua cá và nâng bể. Trong Đàn cá, cho một con đi lặn tìm vỏ ốc hoặc ghép hai con cấp 2 để ấp trứng. Nhớ chừa chỗ cho cá con.</p>'+
    '<p><b>4 · Từ vườn ra biển</b><br>Bật thức ăn từ vườn trong Đàn cá để tăng thân thiết nhanh hơn. Dùng ngọc trang trí bể hoặc xây nhà trên Đảo Pet.</p>'+btn('tab','Xem đàn cá');
   book.showModal();book.scrollTop=0;return
  }
  if(op==='zoom'){reef.zoom(id*.19);return}
  if(op==='close'){book.close();return}
  if(op==='feed'){
   if(placing){placing=null;reef.zoom(0);hud()}else reef.feed(active.key);
   return
  }
  if(['book','shop','decor','tab'].includes(op)){placing=null;panel(op==='tab'?id:op==='book'?0:op==='shop'?1:4);return}
  if(op==='scene'){tank.theme=(tank.theme+1)%3;save();panel();return}
  if(op==='rich'){rich=!rich;panel();return}
  if(op==='select'){active=tank.fish.find(f=>f.key===id);panel(0);until=0;return}
  if(op==='sell'){book.innerHTML='<h3>Bán '+fishName(active)+'?</h3><p>Tiến độ nuôi con cá này sẽ mất.</p>'+btn('tab','Giữ lại')+btn('confirm','Bán · '+sellPrice(active)+' ngọc',id);return}
  if(op==='move'||op==='place'){
   placing=op==='move'?{type:tank.decor[id].type,move:id}:{type:id};
   book.close();reef.arrange();hud();return
  }
  if(op==='dive'||op==='breed')commit(op,active.key,{area:id,mate:id});
  else commit(op==='confirm'?'sell':op,id)
 };
 hud();if(!active.meals)say('Chạm nước thả mồi · Kéo xoay · Chụm để thu nhỏ');
 return {back(){if(book.open)book.close();else onBack()},stop(){if(closed)return;closed=true;stopTip();reef.stop();root.onclick=null;root.replaceChildren()}}
}
