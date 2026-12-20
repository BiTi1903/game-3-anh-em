import {illustrations,portrait,indexPage,speciesPage,progression} from './fish-guide.js?v=bd68ab824a1c';
import {landscapeTip} from './play-tips.js?v=bd68ab824a1c';
import {forms,diveDuration,diveReward,decorCost,decorRefund,aquarium,care,level,species,wait,breedPlan,fishLimit,nextTank,condition,sellPrice,neededRank,needShells,furniture,dives} from './aquarium.js?v=bd68ab824a1c';
import {reefScene} from './reef.js?v=bd68ab824a1c';

const btn=(op,text,id=0,off=false)=>'<button data-reef="'+op+'" data-id="'+id+'"'+(off?' disabled':'')+'>'+text+'</button>';
const row=(title,sub,action,icon='')=>'<article>'+icon+'<b>'+title+'<small>'+sub+'</small></b>'+action+'</article>';
const names=['Đàn cá','Chợ cá','Lai tạo','Lặn biển','Trang trí','Thư viện'];
const left=t=>Math.max(0,Math.ceil((t-Date.now())/1000));
const fishName=f=>(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1);
export function openTable({root,user,save,tone,onBack}){
 const tank=user.aquarium=aquarium(user.aquarium);
 root.innerHTML='<section class="lagoon"><canvas aria-label="Chạm nước thả thức ăn, chạm cá để chọn, chụm hai ngón để thu nhỏ"></canvas>'+
  '<header>'+btn('exit','‹ Trò chơi')+'<strong>Rạn San Hô</strong><b></b></header><span class="water"></span>'+
  '<div class="reefView">'+btn('zoom','＋',1)+btn('zoom','−',-1)+btn('zoom','1×')+'<button data-reef="help" aria-label="Cách nuôi cá">?</button></div>'+btn('library','Thư viện')+
  '<footer><div class="reefDepth" hidden>'+['Hàng sau','Ở giữa','Phía trước'].map((name,i)=>btn('depth',name,i-1)).join('')+'</div><output aria-live="polite"></output><div class="bar">'+btn('feed','Cho ăn')+btn('clean','Dọn bể')+btn('book','Đàn cá')+btn('shop','Cửa hàng')+btn('decor','Trang trí')+'</div></footer><dialog aria-label="Sổ cá"></dialog></section>';
 const $=q=>root.querySelector(q),book=$('dialog'),canvas=$('canvas'),feed=$('[data-reef=feed]');
 const stopTip=landscapeTip($('.lagoon'));
 let active=tank.fish.find(f=>f.key!==tank.dive?.key)||tank.fish[0],notice='',until=0,feeding=false,placing=null,tab=0,rich=false,closed=false;
 const images=illustrations(book);
 let filter=0,entry=-1,preview=false;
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
  $('.reefDepth').hidden=!placing;
  if(placing)for(const button of root.querySelectorAll('[data-reef=depth]'))button.setAttribute('aria-pressed',+button.dataset.id===placing.z);
  feed.disabled=!placing&&(feeding||busy(active)||t>0);
  feed.textContent=placing?'Hủy đặt':feeding?'Đang ăn…':busy(active)?'Đi lặn':t?'No · '+t+'s':rich?'Ăn ngon':'Cho ăn';
  write('output',placing?'Chọn hàng rồi chạm vào bể để đặt '+furniture[placing.type][0]:Date.now()<until?notice:
   tank.dirt>=5?'Dọn bể để cho ăn tiếp':tank.egg&&left(tank.egg.ready)===0?'Trứng đã nở · Đàn cá → Lai tạo':
   tank.dive&&left(tank.dive.ready)===0?'Đã về bến · Đàn cá → Lặn biển':fishName(active)+' · Cấp '+level(active)+' · '+forms[active.form]);
  for(const b of book.querySelectorAll('[data-ready]')){
   const n=left(+b.dataset.ready);
   b.disabled=n>0;b.textContent=n?Math.ceil(n/60)>1?Math.ceil(n/60)+' phút':n+'s':b.dataset.title
  }
 }
 const reef=reefScene(canvas,tank,{
  hud,paused:()=>book.open,placing:()=>placing,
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
  place(x){
   const {type,move,z}=placing;placing=null;
   commit('place',type,{x,z,move});reef.zoom(0)
  }
 });
 function panel(i=tab){
  if(i!==0)preview=false;
  tab=i;
  const f=active,c=condition(tank,f),room=tank.fish.length<fishLimit(tank);
  const fish=()=>tank.fish.map(a=>row(fishName(a),forms[a.form]+' · Cấp '+level(a)+(busy(a)?' · Đi lặn':' · '+a.meals+' bữa'),btn('select',a===f?'Đã chọn':'Chọn',a.key),portrait(a.id,a.form,a.rare))).join('');
  const head='<div class="reefHead">'+btn('close','‹ Về bể')+'<b>✦ '+tank.pearls+' · '+tank.shells+' vỏ ốc</b></div><div class="reefTabs">'+names.map((n,j)=>'<button data-reef="tab" data-id="'+j+'" aria-pressed="'+(j===i)+'">'+n+'</button>').join('')+'</div>';
  let body='';
  if(!i)body='<div class="indexHeading"><h3>'+fishName(f)+'</h3>'+btn('species','Tra loài',f.id)+'</div>'+progression(tank,f,btn,preview,free(f))+'<div class="vitals">'+['Đói','Vui','Sức khỏe','Thân thiết'].map((s,j)=>'<span>'+s+' '+[c.hunger,c.joy,c.health,f.bond][j]+'%</span>').join('')+'</div>'+
   '<p>Chạm nước để thả mồi. Thức ăn từ vườn cho 2 bữa và thêm 2 ngọc. Mỗi 5 lần cho ăn cần dọn bể.</p>'+
   row('Thức ăn từ vườn',(user.farm?.food||0)+' phần · '+(user.farm?.nectar||0)+' mật (+3 ngọc)',btn('rich',rich?'Đang dùng':'Dùng',0,!user.farm?.food))+
   row('Đã gặp '+tank.seen.length+'/'+species.length+' loài','Đang nuôi '+tank.fish.length+'/'+fishLimit(tank),btn('sell','Bán · '+sellPrice(f),f.key,!free(f)||tank.fish.length<(tank.dive?3:2)))+fish();
  if(i===5)body=entry===-1?indexPage(tank,btn,filter):speciesPage(tank,entry,btn);
  if(i===1)body=(tank.egg?'<p>Đã dành 1 chỗ cho trứng đang ấp.</p>':'')+row('Bể cấp '+(tank.rank+1),tank.fish.length+'/'+fishLimit(tank)+' chỗ · Mỗi cấp thêm 4 chỗ',btn('upgrade',tank.rank===3?'Tối đa':'Nâng · '+nextTank(tank),0,!(tank.pearls>=nextTank(tank))))+
   species.map(([name,cost],id)=>{
    const rank=neededRank(id),shells=needShells(id);
    return row(name,(tank.seen.includes(id)?'✓ Đã gặp':'Mới')+' · Bể '+(rank+1)+(shells?' · '+shells+' vỏ ốc':''),btn('buy',(cost||5)+' ngọc',id,tank.fish.length+Number(!!tank.egg)>=fishLimit(tank)||tank.rank<rank||tank.shells<shells||tank.pearls<(cost||5)),portrait(id))
   }).join('');
  if(i===2){
   const egg=tank.egg;
   body=egg?row(species[egg.id][0],room?'Ấp xong có thể đón cá':'Cần một chỗ trống',room?timer('hatch',egg.ready,'Đón cá'):btn('tab','Về đàn',0)):
    '<p>Chọn bạn ghép cho '+fishName(f)+'. Cả hai cần cấp 2 và ở trong bể. Thân thiết tăng cơ hội có cá ánh kim.</p>'+
    tank.fish.filter(a=>a!==f).map(a=>{
     const plan=breedPlan(f,a);
     return row(fishName(a),plan?species[plan.id][0]+' · Bể '+(neededRank(plan.id)+1)+' · '+plan.seconds+'s · '+plan.chance+'% ánh kim':'Chưa đủ cấp',
      btn('breed',plan?'Ấp · '+plan.cost:'Cấp 2',a.key,!plan||!room||!free(f)||!free(a)||tank.rank<neededRank(plan.id)||tank.pearls<plan.cost),portrait(a.id,a.form,a.rare))
    }).join('')+(tank.fish.length===1?btn('tab','Đón thêm cá',1):'')
  }
  if(i===3)body=tank.dive?row(dives[tank.dive.area][0],fishName(tank.fish.find(a=>busy(a))),timer('return',tank.dive.ready,'Nhận quà')):
   '<p>'+fishName(f)+' · Cấp '+level(f)+'. Cá đi lặn tìm vỏ ốc để mở loài hiếm.</p>'+dives.map(([n,l],j)=>row(n,'Cấp '+l+' · '+diveReward(f,j)+' ngọc · '+(j+1)+' vỏ ốc',btn('dive',diveDuration(f,j)+' giây',j,!free(f)||level(f)<l||tank.fish.length===1))).join('')+(tank.fish.length===1?'<p>Giữ ít nhất một cá ở nhà. Hãy đón thêm cá.</p>':'');
  if(i===4)body=row('Ánh sáng',['Bình minh','Chiều hồng','Trăng ngọc'][tank.theme],btn('scene','Đổi'))+'<p>Chọn vật và hàng, rồi chạm vào bể để đặt. Thu hồi hoàn lại nửa giá.</p>'+
   furniture.map(([n,cost],j)=>row(n,'',btn('place',cost+' ngọc',j,tank.pearls<cost||tank.decor.length>=12))).join('')+
   tank.decor.map((d,j)=>row(furniture[d.type][0]+' #'+(j+1),'Cấp '+d.rank+(d.rank===3?' · Tối đa':d.rank===1?' · Thêm lá':' · Thêm pha lê'),
    '<div class="ornamentTools">'+(d.rank<3?btn('polish','Nâng · '+decorCost(d),j,tank.pearls<decorCost(d)):'')+btn('move','Dời',j)+btn('remove','Thu +'+decorRefund(d),j)+'</div>')).join('');
  book.innerHTML=head+body;book.scrollTop=0;if(!book.open)book.showModal();images.draw();hud()
 }
 function free(f){return !feeding&&!busy(f)}
 function commit(op,id,args){
  if(!care(tank,op,id,Date.now(),args)){say('Chưa đủ điều kiện.');return}
  if(op==='buy'||op==='hatch')active=tank.fish.at(-1);
  if(!tank.fish.includes(active)||busy(active))active=tank.fish.find(f=>!busy(f))||tank.fish[0];
  reef.sync();save();tone(op==='clean'?'water':op==='breed'?'breed':'reward');
  if(book.open){
   if(['evolve','sell','breed','dive','upgrade','polish','remove','return'].includes(op))panel();
   else book.close()
  }
  say(({buy:'Chào bạn mới!',place:'Đã trang trí bể',hatch:'Trứng nở rồi!',clean:'Nước trong veo!'})[op]||'Đã cập nhật bể')
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-reef]');if(!b||b.disabled)return;
  const op=b.dataset.reef,id=+b.dataset.id;
  if(op==='exit'){onBack();return}
  if(op==='library'||op==='filter'||op==='species'||op==='tab'&&id===5){
   stopTip();placing=null;entry=op==='species'?id:-1;
   if(op==='filter')filter=id;
   panel(5);tone('guide');return
  }
  if(op==='offer'){
   panel(1);book.querySelector('[data-reef=buy][data-id="'+id+'"]')?.scrollIntoView({block:'center'});return
  }
  if(op==='preview'){preview=!preview;panel(0);return}
  if(op==='evolve'){preview=false;commit(op,active.key,{form:id});return}
  if(op==='help'){
   tone('guide');
   book.innerHTML='<div class="reefHead"><h3>Cách nuôi cá</h3>'+btn('close','Về bể')+'</div>'+
    '<p><b>1 · Bữa đầu tiên</b><br>Chạm nước để thả mồi. Cá đói gần nhất sẽ bơi đến ăn. Muốn cho một con cụ thể ăn, chạm cá rồi chọn Cho ăn. Dọn bể sau 5 lượt.</p>'+
    '<p><b>2 · Khám phá bể</b><br>Chụm hoặc mở hai ngón tay để thu phóng. Nhấn 1× để về kích thước ban đầu. Xoay ngang điện thoại để ngắm cả đàn.</p>'+
    '<p><b>3 · Mở rộng đàn</b><br>Vào Cửa hàng để mua cá và nâng bể. Trong Đàn cá, cho một con đi lặn tìm vỏ ốc hoặc ghép hai con cấp 2 để ấp trứng. Nhớ chừa chỗ cho cá con.</p>'+
    '<p><b>4 · Từ vườn ra biển</b><br>Bật thức ăn từ vườn trong Đàn cá để tăng thân thiết nhanh hơn. Dùng ngọc trang trí bể hoặc xây nhà trên Đảo Pet.</p>'+'<p><b>5 · Nâng bậc</b><br>Trong Đàn cá, chọn đúng số cá rồi xem trước bậc sau. Thư viện có hình, độ hiếm và cách lai từng loài.</p>'+btn('library','Thư viện');
   book.showModal();book.scrollTop=0;return
  }
  if(op==='depth'&&placing){placing.z=id;hud();return}
  if(op==='zoom'){reef.zoom(id*.19);return}
  if(op==='close'){preview=false;book.close();hud();return}
  if(op==='feed'){
   if(placing){placing=null;reef.zoom(0);hud()}else reef.feed(active.key);
   return
  }
  if(['book','shop','decor','tab'].includes(op)){placing=null;panel(op==='tab'?id:op==='book'?0:op==='shop'?1:4);return}
  if(op==='scene'){tank.theme=(tank.theme+1)%3;save();panel();return}
  if(op==='rich'){rich=!rich;panel();return}
  if(op==='select'){preview=false;active=tank.fish.find(f=>f.key===id);panel(0);until=0;return}
  if(op==='sell'){book.innerHTML='<h3>Bán '+fishName(active)+'?</h3><p>Tiến độ nuôi con cá này sẽ mất.</p>'+btn('tab','Giữ lại')+btn('confirm','Bán · '+sellPrice(active)+' ngọc',id);return}
  if(op==='polish'){commit(op,id,{rank:tank.decor[id].rank+1});return}
  if(op==='move'||op==='place'){
   placing=op==='move'?{type:tank.decor[id].type,move:id}:{type:id};
   placing.z=op==='move'?Math.round(tank.decor[id].z):0;
   book.close();reef.zoom(0);hud();return
  }
  if(op==='dive'||op==='breed')commit(op,active.key,{area:id,mate:id});
  else commit(op==='confirm'?'sell':op,id)
 };
 hud();if(!active.meals)say('Chạm nước thả mồi · Chụm để thu nhỏ');
 return {back(){if(book.open)book.close();else onBack()},stop(){if(closed)return;closed=true;stopTip();images.dispose();reef.stop();root.onclick=null;root.replaceChildren()}}
}
