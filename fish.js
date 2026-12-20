import {illustrations,portrait,indexPage,speciesPage,progression} from './fish-guide.js?v=50e740bfe42e';
import {fishAction} from './world.js?v=50e740bfe42e';
import {filtration,pollution,schoolMeal} from './aquarium.js?v=50e740bfe42e';
import {hybrids,pairing,mealBonus,nature,temperaments,markings,surveys,biomes} from './aquarium.js?v=50e740bfe42e';
import {forms,diveDuration,diveReward,decorCost,decorRefund,aquarium,level,species,wait,breedPlan,fishLimit,nextTank,condition,sellPrice,neededRank,needShells,furniture,dives} from './aquarium.js?v=50e740bfe42e';
import {reefScene} from './reef.js?v=50e740bfe42e';

const btn=(op,text,id=0,off=false)=>'<button data-reef="'+op+'" data-id="'+id+'"'+(off?' disabled':'')+'>'+text+'</button>';
const row=(title,sub,action,icon='')=>'<article>'+icon+'<b>'+title+'<small>'+sub+'</small></b>'+action+'</article>';
const names=['Đàn cá','Chợ cá','Lai tạo','Lặn biển','Trang trí','Thư viện'];
const left=t=>Math.max(0,Math.ceil((t-Date.now())/1000));
const fishName=f=>(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1);
export function openTable({root,user,save,tone,onBack}){
 const tank=user.aquarium=aquarium(user.aquarium);
 root.innerHTML='<section class="lagoon"><canvas aria-label="Chạm nước thả thức ăn, chạm cá để chọn, chụm hai ngón để thu nhỏ"></canvas>'+
  '<header>'+btn('exit','‹ Sảnh')+'<strong>Rạn San Hô</strong><b></b></header><span class="water"></span>'+
  '<div class="reefView">'+btn('zoom','＋',1)+btn('zoom','−',-1)+btn('zoom','1×')+'<button data-reef="help" aria-label="Cách nuôi cá">?</button></div>'+btn('library','Thư viện')+btn('school','Cho cả đàn ăn')+
  '<footer><div class="reefDepth" hidden>'+['Hàng sau','Ở giữa','Phía trước'].map((name,i)=>btn('depth',name,i-1)).join('')+'</div><output aria-live="polite"></output><div class="bar">'+btn('feed','Cho ăn')+btn('clean','Dọn bể')+btn('book','Đàn cá')+btn('shop','Cửa hàng')+btn('decor','Trang trí')+'</div></footer><dialog aria-label="Sổ cá"></dialog></section>';
 const $=q=>root.querySelector(q),book=$('dialog'),canvas=$('canvas'),feed=$('[data-reef=feed]');
 let active=tank.fish.find(f=>f.key!==tank.dive?.key)||tank.fish[0],notice='',until=0,feeding=false,placing=null,tab=0,rich=false,syrup=true,closed=false;
 const images=illustrations(book);
 let filter=0,entry=-1,preview=false,target=-1;
 const busy=f=>f.key===tank.dive?.key;
 function write(q,text){const el=$(q);if(el.textContent!==text)el.textContent=text}
 function say(text){notice=text;until=Date.now()+3100;hud()}
 function timer(action,ready,title){
  return '<button data-reef="'+action+'" data-ready="'+ready+'" data-title="'+title+'" '+(left(ready)?'disabled':'')+'>'+title+'</button>'
 }
 function hud(){
  const t=wait(active);
  const lagoon=$('.lagoon');
  if(+lagoon.dataset.scene!==tank.theme)lagoon.dataset.scene=tank.theme;
  if(+lagoon.dataset.region!==tank.region){
   lagoon.dataset.region=tank.region;write('header strong',biomes[tank.region])
  }
  if(book.open&&tab===0&&book.querySelector('.vitals')){
   const c=condition(tank,active),bonus=mealBonus(tank,active);
   [c.hunger,c.joy,c.health,active.bond].forEach((n,i)=>write('[data-vital="'+i+'"]',n+'%'));
   write('.careTip',busy(active)?'Đang lặn · Đợi cá về để cho ăn.':tank.dirt>=filtration(tank)?'Dọn bể để cho ăn tiếp.':
    t?'Bữa kế tiếp sau '+t+' giây':bonus?'Đang đúng bữa · +'+bonus+' ngọc nếu cho ăn ngay':c.joy<50&&tank.dirt===0?'Cá đã đói · Cho ăn để vui hơn.':c.health<70||c.joy<50?'Dọn bể để cá khỏe và vui hơn.':'Có thể cho ăn · Đói từ 45% có thưởng.')
  }
  write('header b','✦ '+tank.pearls+' ngọc');
  write('.water','Nước sạch '+(Math.round(100-pollution(tank)*20))+'% · Bể '+(tank.rank+1));
  $('.reefDepth').hidden=!placing;
  if(placing)for(const button of root.querySelectorAll('[data-reef=depth]'))button.setAttribute('aria-pressed',+button.dataset.id===placing.z);
  const count=schoolMeal(tank,Date.now(),rich?user.farm?.food:Infinity).length;
  const batch=$('[data-reef=school]');
  batch.hidden=placing||tank.fish.length<2||feeding||!count;
  write('[data-reef=school]','Cho '+count+' cá ăn'+(rich?' · '+count+' phần'+(syrup&&user.farm?.nectar?' + '+Math.min(count,user.farm.nectar)+' mật':''):''));
  batch.dataset.id=count;
  feed.disabled=!placing&&(feeding||busy(active)||t>0||tank.dirt>=filtration(tank));
  feed.textContent=placing?'Hủy đặt':feeding?'Đang ăn…':busy(active)?'Đi lặn':t?'No · '+t+'s':rich?'Ăn ngon':'Cho ăn';
  write('output',placing?'Chọn hàng rồi chạm vào bể để đặt '+furniture[placing.type][0]:Date.now()<until?notice:
   tank.dirt>=filtration(tank)?'Dọn bể để cho ăn tiếp':tank.egg&&left(tank.egg.ready)===0?'Trứng đã nở · Đàn cá → Lai tạo':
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
  blocked(){say(tank.dirt>=filtration(tank)?'Dọn bể trước khi cho ăn nhé.':'Đàn cá đã no hoặc đang lặn.')},
  eaten(f){
   feeding=false;
   const before=tank.pearls;
   if(fishAction(user,'feed',f.key,{rich,syrup})){
    if(!user.farm?.food)rich=false;
    reef.sync();save();tone('reward');say(fishName(f)+' · +'+(tank.pearls-before)+' ngọc')
   }
  },
  place(x){
   const {type,move,z}=placing;placing=null;
   commit('place',type,{x,z,move});reef.zoom(0)
  }
 });
 function expedition(f){
  const mission=tank.dive;
  const intro=mission?row(dives[mission.area][0],fishName(tank.fish.find(busy)),timer('return',mission.ready,'Nhận quà')):
   '<p>'+fishName(f)+' · Cấp '+level(f)+(tank.fish.length===1?' · Đón thêm một cá để trông bể.':' · Lặn lần đầu sẽ mở cảnh biển mới.')+'</p>';
  return intro+dives.map(([name,l],j)=>{
   const {goal,pearls,drops,seeds}=surveys[j],visits=tank.visits[j],done=tank.mapped[j];
   const send=mission?'':btn('dive',level(f)<l?'Cấp '+l:diveDuration(f,j)+' giây',j,!free(f)||level(f)<l||tank.fish.length===1);
   const prize=done?'✓ Đã nhận quà khảo sát':pearls+' ngọc · '+drops+' lượt tưới'+(seeds?' · '+seeds+' hạt hiếm':'');
   return '<section class="seabed" data-zone="'+j+'">'+
    row(name+' · Cấp '+l,diveReward(f,j)+' ngọc · '+(j+1)+' vỏ ốc',send)+
    row('Khảo sát '+Math.min(visits,goal)+'/'+goal,prize,!done&&visits>=goal?btn('survey','Nhận quà',j):visits?btn('region',tank.region===j+1?'Đang ở':'Đến vùng',j+1,tank.region===j+1):'')+'</section>'
  }).join('')+'<p>Lượt tưới tự dùng khi gieo hạt, giúp cây lớn nhanh hơn 25%.</p>'
 }
 function breeding(f,room){
  const egg=tank.egg;
  if(egg)return row(species[egg.id][0],room?'Ấp xong có thể đón cá':'Cần một chỗ trống',room?timer('hatch',egg.ready,'Đón cá'):btn('tab','Về đàn',0));
  const match=pairing(tank,target);
  if(match&&!match.every(Boolean)){
   const recipe=hybrids.find(r=>r[2]===target);
   return '<h3>'+species[target][0]+'</h3><p>Cần hai cá từ cấp 2 đang ở trong bể.</p>'+match.map((fish,j)=>
    row(species[recipe[j]][0],fish?'Sẵn sàng · #'+(fish.key+1):'Thiếu cá đủ điều kiện',fish?'':btn('species','Tra loài',recipe[j]))).join('')+btn('tab','Chọn cá khác',0)
  }
  const intro=match?'<h3>'+species[target][0]+'</h3><p>'+fishName(f)+' × '+fishName(match[1])+'</p>':
   '<p>Chọn bạn ghép cho '+fishName(f)+'. Cả hai cần cấp 2 và ở trong bể.</p>';
  const mates=match?[match[1]]:tank.fish.filter(a=>a!==f);
  return intro+(!room?'<p>Bể đầy · Cần 1 chỗ cho trứng</p>'+btn('tab','Chuyển cá sang bể phụ',0)+(tank.rank<3?btn('tab','Nâng bể',1):''):'')+
   mates.map(a=>{
    const plan=breedPlan(f,a);
    return row(fishName(a),plan?species[plan.id][0]+' · Bể '+(neededRank(plan.id)+1)+' · '+plan.seconds+'s · '+plan.chance+'% ánh kim':'Chưa đủ cấp',
     btn('breed',plan?'Ấp · '+plan.cost:'Cấp 2',a.key,!plan||!room||!free(f)||!free(a)||tank.rank<neededRank(plan.id)||tank.pearls<plan.cost),portrait(a.id,a.form,a.rare,a.mark))
   }).join('')+(tank.fish.length===1?btn('tab','Đón thêm cá',1):'')+
   '<p>Cá con thừa hưởng hoa văn của bố hoặc mẹ, với 25% cơ hội tạo hoa văn ngẫu nhiên. Cá bố mẹ ánh kim và thân thiết cao tăng tỉ lệ con ánh kim.</p>'
 }
 function panel(i=tab){
  if(i!==0)preview=false;
  tab=i;
  const f=active,room=tank.fish.length<fishLimit(tank);
  const fish=()=>tank.fish.map(a=>row(fishName(a),forms[a.form]+' · Cấp '+level(a)+(busy(a)?' · Đi lặn':' · '+a.meals+' bữa'),btn('select',a===f?'Đã chọn':'Chọn',a.key),portrait(a.id,a.form,a.rare,a.mark))).join('');
  const head='<div class="reefHead">'+btn('close','‹ Về bể')+'<b>✦ '+tank.pearls+' · '+tank.shells+' vỏ ốc</b></div><div class="reefTabs">'+names.map((n,j)=>'<button data-reef="tab" data-id="'+j+'" aria-pressed="'+(j===i)+'">'+n+'</button>').join('')+'</div>';
  let body='';
  if(!i)body='<details class="refuge"><summary>Bể phụ · '+tank.reserve.length+'/20</summary>'+
   row(fishName(f),'Tạm nghỉ · Giữ cấp và hoa văn',btn('shelter','Chuyển vào',f.key,!free(f)||tank.reserve.length>=20||tank.fish.length<=(tank.dive?2:1)))+
   tank.reserve.map(a=>row(fishName(a),'Cấp '+level(a),btn('release','Đưa về',a.key,tank.fish.length+Number(!!tank.egg)>=fishLimit(tank)),portrait(a.id,a.form,a.rare,a.mark))).join('')+'</details><div class="indexHeading"><h3>'+fishName(f)+'</h3>'+btn('species','Tra loài',f.id)+'</div>'+progression(tank,f,btn,preview,free(f))+'<div class="traits">'+temperaments[nature(f)]+' · '+markings[f.mark]+
   (nature(f)===2?' · Thích bơi cùng loài':nature(f)===1?' · Thích vùng nước sâu':' · Bơi nhanh')+'</div>'+
   '<small>Vùng ưa thích · '+biomes[neededRank(f.id)+1]+' · '+(tank.region===neededRank(f.id)+1?'Đang hưởng +1 thân thiết mỗi bữa':'Đến vùng này để thêm 1 thân thiết mỗi bữa')+'</small>'+
   '<div class="vitals">'+['Đói','Vui','Sức khỏe','Thân thiết'].map((s,j)=>'<span>'+s+' <b data-vital="'+j+'"></b></span>').join('')+'</div><p class="careTip"></p>'+
   '<details><summary>Thưởng bữa ăn</summary><p>Đói từ 45%, sức khỏe từ 70% và vui từ 50% được thêm 2 ngọc. Cá hòa đồng có bạn cùng loài ở nhà được thêm 1 ngọc nữa. Thức ăn vườn cho 2 bữa và thêm 2 ngọc.</p></details>'+
   row('Thức ăn từ vườn',(user.farm?.food||0)+' phần · '+(user.farm?.nectar||0)+' mật (+3 ngọc)',btn('rich',rich?'Đang dùng':'Dùng',0,!user.farm?.food))+
   row('Dùng mật khi ăn ngon','1 mật mỗi cá',btn('syrup',syrup?'Đang bật':'Đã tắt'))+
   row('Đã gặp '+tank.seen.length+'/'+species.length+' loài','Đang nuôi '+tank.fish.length+'/'+fishLimit(tank),btn('sell','Bán · '+sellPrice(f),f.key,!free(f)||tank.fish.length<(tank.dive?3:2)))+fish();
  if(i===5)body=entry===-1?indexPage(tank,btn,filter):speciesPage(tank,entry,btn);
  if(i===1)body=(tank.egg?'<p>Đã dành 1 chỗ cho trứng đang ấp.</p>':'')+row('Bể cấp '+(tank.rank+1),tank.fish.length+'/'+fishLimit(tank)+' chỗ · Mỗi cấp thêm 4 chỗ',btn('upgrade',tank.rank===3?'Tối đa':'Nâng · '+nextTank(tank),0,!(tank.pearls>=nextTank(tank))))+
   species.map(([name,cost],id)=>{
    const rank=neededRank(id),shells=needShells(id);
    return row(name,(tank.seen.includes(id)?'✓ Đã gặp':'Mới')+' · Bể '+(rank+1)+(shells?' · '+shells+' vỏ ốc':''),btn('buy',(cost||5)+' ngọc',id,tank.fish.length+Number(!!tank.egg)>=fishLimit(tank)||tank.rank<rank||tank.shells<shells||tank.pearls<(cost||5)),portrait(id))
   }).join('');
  if(i===2)body=breeding(f,room);
  if(i===3)body=expedition(f);
  if(i===4)body='<h3>Vùng biển</h3><div class="indexFilter">'+biomes.map((name,j)=>btn('region',name+(j&&!tank.visits[j-1]?' · Khóa':''),j,tank.region===j||j&&!tank.visits[j-1])).join('')+
   '</div><p>Lặn để mở vùng mới. Cá ăn ở vùng ưa thích tăng thêm 1 thân thiết.</p>'+row('Ánh sáng',['Bình minh','Chiều hồng','Trăng ngọc'][tank.theme],btn('scene','Đổi'))+'<p>Chọn vật và hàng, rồi chạm vào bể để đặt. Thu hồi hoàn lại nửa giá.</p>'+
   furniture.map(([n,cost],j)=>row(n,'',btn('place',cost+' ngọc',j,tank.pearls<cost||tank.decor.length>=12))).join('')+
   tank.decor.map((d,j)=>row(furniture[d.type][0]+' #'+(j+1),'Cấp '+d.rank+(d.rank===3?' · Tối đa':d.rank===1?' · Thêm lá':' · Thêm pha lê'),
    '<div class="ornamentTools">'+(d.rank<3?btn('polish','Nâng · '+decorCost(d),j,tank.pearls<decorCost(d)):'')+btn('move','Dời',j)+btn('remove','Thu +'+decorRefund(d),j)+'</div>')).join('');
  book.innerHTML=head+body;book.scrollTop=0;if(!book.open)book.showModal();images.draw();
  for(const b of book.querySelectorAll('[data-reef=region]'))b.setAttribute('aria-pressed',String(+b.dataset.id===tank.region));
  hud()
 }
 function free(f){return !feeding&&!busy(f)}
 function commit(op,id,args){
  if(op==='survey'){
   if(!fishAction(user,op,id))return;
   save();tone('reward');panel();return
  }
  if(!fishAction(user,op,id,args)){say('Chưa đủ điều kiện.');return}
  if(op==='buy'||op==='hatch'||op==='release')active=tank.fish.at(-1);
  if(!tank.fish.includes(active)||busy(active))active=tank.fish.find(f=>!busy(f))||tank.fish[0];
  reef.sync();save();tone(op==='clean'?'water':op==='breed'?'breed':'reward');
  if(book.open){
   if(['shelter','release','evolve','sell','breed','dive','upgrade','polish','remove','return'].includes(op))panel();
   else book.close()
  }
  say(({buy:'Chào bạn mới!',place:'Đã trang trí bể',region:biomes[tank.region]+' · Đã đổi vùng biển',hatch:'Trứng nở rồi!',clean:'Nước trong veo!'})[op]||'Đã cập nhật bể')
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-reef]');if(!b||b.disabled)return;
  const op=b.dataset.reef,id=+b.dataset.id;
  if(op==='exit'){onBack();return}
  if(feeding&&['book','library','shop','decor','help'].includes(op)){say('Đợi cá ăn xong nhé!');return}
  if(op==='pair'){
   target=id;
   const pair=pairing(tank,id);
   if(pair?.every(Boolean))active=pair[0];
   panel(2);return
  }
  if(op==='tab'||op==='close')target=-1;
  if(op==='library'||op==='filter'||op==='species'||op==='tab'&&id===5){
   placing=null;entry=op==='species'?id:-1;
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
    '<p><b>1 · Bữa đầu tiên</b><br>Chạm nước để thả mồi. Cá đói gần nhất sẽ bơi đến ăn. Muốn cho một con cụ thể ăn, chạm cá rồi chọn Cho ăn. Cá có thể ăn sau 36 giây. Đợi đói 45% và giữ nước sạch để nhận thêm ngọc. Bộ lọc tăng thêm 5 bữa mỗi cấp bể.</p>'+
    '<p><b>2 · Khám phá bể</b><br>Chụm hoặc mở hai ngón tay để thu phóng. Nhấn 1× để về kích thước ban đầu. Xoay ngang điện thoại để ngắm cả đàn.</p>'+
    '<p><b>3 · Mở rộng đàn</b><br>Vào Cửa hàng để mua cá và nâng bể. Trong Đàn cá, cho một con đi lặn tìm vỏ ốc và mở vùng biển mới. Nhận quà khảo sát trong Lặn biển. Ghép hai con cấp 2 để ấp trứng. Nhớ chừa chỗ cho cá con.</p>'+
    '<p><b>4 · Từ vườn ra biển</b><br>Bật thức ăn từ vườn trong Đàn cá để tăng thân thiết nhanh hơn. Dùng ngọc trang trí bể hoặc xây nhà trên Đảo Pet.</p>'+'<p><b>5 · Nâng bậc</b><br>Trong Đàn cá, chọn đúng số cá rồi xem trước bậc sau. Thư viện có hình, độ hiếm và cách lai từng loài.</p>'+btn('library','Thư viện');
   book.showModal();book.scrollTop=0;return
  }
  if(op==='depth'&&placing){placing.z=id;hud();return}
  if(op==='zoom'){reef.zoom(id*.19);return}
  if(op==='close'){preview=false;book.close();reef.select(active.key);hud();return}
  if(op==='feed'){
   if(placing){placing=null;reef.zoom(0);hud()}else reef.feed(active.key);
   return
  }
  if(['book','shop','decor','tab'].includes(op)){placing=null;panel(op==='tab'?id:op==='book'?0:op==='shop'?1:4);return}
  if(op==='scene'){tank.theme=(tank.theme+1)%3;save();panel();return}
  if(op==='syrup'){syrup=!syrup;panel();return}
  if(op==='school'){
   const before=tank.pearls;
   if(feeding||!fishAction(user,op,id,{rich,syrup})){hud();return}
   if(!user.farm?.food)rich=false;
   reef.sync();save();tone('reward');say(id+' cá đã ăn · +'+(tank.pearls-before)+' ngọc');return
  }
  if(op==='rich'){rich=!rich;panel();return}
  if(op==='select'){preview=false;active=tank.fish.find(f=>f.key===id);reef.select(id);panel(0);until=0;return}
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
 return {back(){if(book.open)book.close();else onBack()},stop(){if(closed)return;closed=true;images.dispose();reef.stop();root.onclick=null;root.replaceChildren()}}
}
