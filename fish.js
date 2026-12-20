import {illustrations,portrait,indexPage,speciesPage,progression} from './fish-guide.js?v=5cd25de53ac8';
import {changeSeason,fishAction} from './world.js?v=5cd25de53ac8';
import {reefMilestones,filtration,pollution,schoolMeal} from './aquarium.js?v=5cd25de53ac8';
import {hybrids,pairing,mealBonus,nature,temperaments,markings,surveys,biomes} from './aquarium.js?v=5cd25de53ac8';
import {forms,diveDuration,diveReward,decorCost,decorRefund,aquarium,level,species,wait,breedPlan,fishLimit,nextTank,condition,sellPrice,neededRank,needShells,furniture,dives} from './aquarium.js?v=5cd25de53ac8';
import {hintLandscape,glyph} from './scene-ui.js?v=5cd25de53ac8';
import {reefScene} from './reef.js?v=5cd25de53ac8';

const btn=(op,text,id=0,off=false)=>'<button data-reef="'+op+'" data-id="'+id+'"'+(off?' disabled':'')+'>'+text+'</button>';
const tool=(op,label)=>btn(op,glyph(op)+'<span>'+label+'</span>');
const row=(title,sub,action,icon='')=>'<article>'+icon+'<b>'+title+'<small>'+sub+'</small></b>'+action+'</article>';
const names=['Đàn cá','Chợ cá','Lai tạo','Lặn biển','Trang trí','Thư viện'];
const left=t=>Math.max(0,Math.ceil((t-Date.now())/1000));
const fishName=f=>(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1);
export function openTable({root,user,save,refresh=save,tone,onBack}){
 if(!user.islandSeason&&changeSeason(user))refresh();
 const tank=user.aquarium=aquarium(user.aquarium);
 root.innerHTML='<section class="lagoon"><canvas aria-label="Chạm nước thả thức ăn, chạm cá để chọn, chụm hai ngón để thu nhỏ"></canvas>'+
  '<header>'+btn('exit','‹ Sảnh')+'<div class="reefTitle"><strong>Rạn San Hô</strong><span class="water"></span></div><b></b><button data-reef="help" aria-label="Cách nuôi cá">?</button></header>'+
  '<div class="reefView" role="group" aria-label="Góc nhìn"><button data-reef="zoom" data-id="1" aria-label="Phóng to">＋</button>'+btn('zoom','1×')+'<button data-reef="zoom" data-id="-1" aria-label="Thu nhỏ">−</button><button data-reef="view" aria-pressed="false" aria-label="Ẩn giao diện">⛶</button></div>'+
  '<div class="reefShortcuts">'+tool('library','Thư viện')+btn('school','<span>Cho cả đàn ăn</span><small></small>')+'</div>'+
  '<footer><div class="reefDepth" hidden>'+['Hàng sau','Ở giữa','Phía trước'].map((name,i)=>btn('depth',name,i-1)).join('')+'</div><output aria-live="polite"></output><div class="bar">'+tool('feed','Cho ăn')+tool('clean','Dọn bể')+tool('book','Đàn cá')+tool('shop','Chợ cá')+tool('decor','Trang trí')+'</div></footer><dialog aria-label="Sổ cá"></dialog></section>';
 const $=q=>root.querySelector(q),book=$('dialog'),canvas=$('canvas'),feed=$('[data-reef=feed]');
 let earned=0;
 let active=tank.fish.find(f=>f.key===user.reefFocus&&f.key!==tank.dive?.key)||tank.fish.find(f=>f.key!==tank.dive?.key)||tank.fish[0],notice='',until=0,feeding=false,placing=null,tab=0,rich=false,syrup=true,closed=false;
 const images=illustrations(book);
 let filter=0,entry=-1,preview=false,target=-1;
 function remember(){
  if(user.reefFocus===active.key)return;
  user.reefFocus=active.key;save()
 }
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
  write('header b','✦ '+tank.pearls);
  write('.water','Sạch '+(Math.round(100-pollution(tank)*20))+'% · Bể '+(tank.rank+1));
  const depth=$('.reefDepth');
  if(depth.hidden!==!placing)depth.hidden=!placing;
  $('[data-reef=clean]').disabled=!tank.dirt||feeding;
  if(placing)for(const button of root.querySelectorAll('[data-reef=depth]'))button.setAttribute('aria-pressed',+button.dataset.id===placing.z);
  const count=tank.fish.length>1&&!feeding&&!placing?schoolMeal(tank,Date.now(),rich?user.farm?.food:Infinity).length:0;
  const batch=$('[data-reef=school]');
  if(batch.hidden!==(count<2))batch.hidden=count<2;
  write('[data-reef=school] span','Cho '+count+' cá ăn');
  write('[data-reef=school] small',rich?count+' phần'+(syrup&&user.farm?.nectar?' + '+Math.min(count,user.farm.nectar)+' mật':''):'');
  if(+batch.dataset.id!==count)batch.dataset.id=count;
  feed.disabled=!placing&&(feeding||busy(active)||t>0||tank.dirt>=filtration(tank));
  write('[data-reef=feed] span',placing?'Hủy đặt':feeding?'Đang ăn':busy(active)?'Đi lặn':t?'No '+t+'s':rich?'Ăn ngon':'Cho ăn');
  write('output',placing?'Chạm để đặt '+furniture[placing.type][0]:Date.now()<until?notice:
   tank.dirt>=filtration(tank)?'Dọn bể để cho ăn tiếp':tank.egg&&left(tank.egg.ready)===0?'Trứng đã nở · Đàn cá → Lai tạo':
   tank.dive&&left(tank.dive.ready)===0?'Đã về bến · Đàn cá → Lặn biển':tankHint());
  for(const b of book.querySelectorAll('[data-ready]')){
   const n=left(+b.dataset.ready);
   const label=n?Math.ceil(n/60)>1?Math.ceil(n/60)+' phút':n+'s':b.dataset.title;
   if(b.disabled!==(n>0))b.disabled=n>0;
   if(b.textContent!==label)b.textContent=label
  }
 }
 const display=$('.lagoon');
 const tools=[1,2,16,4,8,2];
 let access=-1;
 function unlock(){
  const next=reefMilestones(tank,user.reefTools);
  if(access===next)return;
  access=user.reefTools=next;
  for(const [op,mask] of [['book',1],['clean',1],['shop',2],['decor',8],['library',2]]){
   $('[data-reef='+op+']').hidden=!(mask&access)
  }
  $('.reefView').hidden=!(access&2);
  display.classList.toggle('firstMeal',!access);
  display.classList.toggle('smallSchool',!(access&4))
 }
 function tankHint(){
  if(!access)return 'Chạm mặt nước để cho cá ăn và nhận ngọc.';
  if(!(access&2))return 'Cho ăn thêm một bữa để mở Chợ cá và Thư viện.';
  if(!(access&4))return 'Mua thêm một cá ở Chợ để mở Lặn biển.';
  if(!(access&8))return 'Cho ăn đủ 4 bữa để mở Trang trí.';
  return fishName(active)+' · Cấp '+level(active)+' · '+forms[active.form]
 }
 unlock();
 const reef=reefScene(canvas,tank,{
  selected:()=>active.key,cinema:()=>display.classList.contains('reefCinema'),hud,paused:()=>book.open,placing:()=>placing,
  select(f){active=f;remember();tone('water');say(fishName(f)+' · Đói '+condition(tank,f).hunger+'%')},
  dropped(f){
   // The accepted interaction is the transaction. Animation is cosmetic and
   // can be interrupted by navigation, pause or a lost graphics context.
   const before=tank.pearls;
   if(feeding||!fishAction(user,'feed',f.key,{rich,syrup})){say('Chưa thể cho ăn.');return false}
   earned=tank.pearls-before;
   feeding=true;active=f;user.reefFocus=f.key;
   if(!user.farm?.food)rich=false;
   unlock();save();reef.select(f.key);tone('sow');say('Đang cho ăn');return true
  },
  blocked(){say(tank.dirt>=filtration(tank)?'Dọn bể trước khi cho ăn nhé.':'Đàn cá đã no hoặc đang lặn.')},
  eaten(f){
   feeding=false;
   reef.sync();tone('reward');say(fishName(f)+' · +'+earned+' ngọc')
  },
  place(x){
   const {type,move,z}=placing;placing=null;
   commit('place',type,{x,z,move});reef.zoom(0)
  }
 });
 function expedition(f){
  const mission=tank.dive;
  const intro=mission?row(dives[mission.area][0],fishName(tank.fish.find(busy)),timer('return',mission.ready,'Nhận quà')):
   '<p>'+fishName(f)+' · Cấp '+level(f)+(tank.fish.length===1?' · Cần 1 cá ở lại bể.':' · Lặn mở vùng mới.')+'</p>';
  return intro+dives.map(([name,l],j)=>{
   const {goal,pearls,drops,seeds}=surveys[j],visits=tank.visits[j],done=tank.mapped[j];
   const send=mission?'':btn('dive',level(f)<l?'Cấp '+l:diveDuration(f,j)+' giây',j,!free(f)||level(f)<l||tank.fish.length===1);
   const prize=done?'✓ Đã nhận quà khảo sát':pearls+' ngọc · '+drops+' lượt tưới'+(seeds?' · '+seeds+' hạt hiếm':'');
   return '<section class="seabed" data-zone="'+j+'">'+
    row(name+' · Cấp '+l,diveReward(f,j)+' ngọc · '+(j+1)+' vỏ ốc',send)+
    row('Khảo sát '+Math.min(visits,goal)+'/'+goal,prize,!done&&visits>=goal?btn('survey','Nhận quà',j):visits?btn('region',tank.region===j+1?'Đang ở':'Đến vùng',j+1,tank.region===j+1):'')+'</section>'
  }).join('')+'<p>Tưới tự động khi gieo · Nhanh hơn 25%.</p>'
 }
 function breeding(f,room){
  const egg=tank.egg;
  if(egg)return row(species[egg.id][0],room?'Ấp xong có thể đón cá':'Cần một chỗ trống',room?timer('hatch',egg.ready,'Đón cá'):btn('tab','Về đàn',0));
  const match=pairing(tank,target);
  if(match&&!match.every(Boolean)){
   const recipe=hybrids.find(r=>r[2]===target);
   return '<h3>'+species[target][0]+'</h3><p>Cần 2 cá cấp 2 trong bể.</p>'+match.map((fish,j)=>
    row(species[recipe[j]][0],fish?'Sẵn sàng · #'+(fish.key+1):'Thiếu cá đủ điều kiện',fish?'':btn('species','Tra loài',recipe[j]))).join('')+btn('tab','Chọn cá khác',0)
  }
  const intro=match?'<h3>'+species[target][0]+'</h3><p>'+fishName(f)+' × '+fishName(match[1])+'</p>':
   '<p>Ghép với '+fishName(f)+' · Cả hai từ cấp 2</p>';
  const mates=match?[match[1]]:tank.fish.filter(a=>a!==f);
  return intro+(!room?'<p>Bể đầy · Cần 1 chỗ cho trứng</p>'+btn('tab','Sang bể phụ',0)+(tank.rank<3?btn('tab','Nâng bể',1):''):'')+
   mates.map(a=>{
    const plan=breedPlan(f,a);
    return row(fishName(a),plan?species[plan.id][0]+' · Bể '+(neededRank(plan.id)+1)+'<br>'+plan.seconds+'s · '+plan.chance+'% ánh kim':'Chưa đủ cấp',
     btn('breed',plan?'Ấp · '+plan.cost:'Cấp 2',a.key,!plan||!room||!free(f)||!free(a)||tank.rank<neededRank(plan.id)||tank.pearls<plan.cost),portrait(a.id,a.form,a.rare,a.mark))
   }).join('')+(tank.fish.length===1?btn('tab','Đón thêm cá',1):'')+
   '<p>Hoa văn ngẫu nhiên 25%. Bố mẹ ánh kim hoặc thân thiết tăng tỉ lệ ánh kim.</p>'
 }
 // Rebuilding the book replaces both horizontal strips. Keep the active
 // choice in view without scrolling the dialog or jumping to the first fish.
 function revealChoice(button,offset){
  if(!button)return;
  const list=button.parentElement;
  list.scrollLeft=offset;
  const rect=button.getBoundingClientRect(),view=list.getBoundingClientRect();
  if(rect.left<view.left||rect.right>view.right)list.scrollLeft+=rect.left-view.left+(rect.width-view.width)/2
 }
 const realign=new ResizeObserver(()=>{
  const strip=book.querySelector('.schoolJump');
  if(book.open&&strip)revealChoice(strip.querySelector(':disabled'),strip.scrollLeft)
 });
 realign.observe(book);
 function panel(i=tab){
  const left=book.querySelector('.schoolJump')?.scrollLeft||0;
  const nav=book.querySelector('.reefTabs')?.scrollLeft||0;
  const oldScroll=book.open&&tab===i?book.scrollTop:0;
  if(i!==0)preview=false;
  tab=i;
  const f=active,room=tank.fish.length<fishLimit(tank);
  const fish=()=>tank.fish.map(a=>row(fishName(a),forms[a.form]+' · Cấp '+level(a)+(busy(a)?' · Đi lặn':' · '+a.meals+' bữa'),btn('select',a===f?'Đã chọn':'Chọn',a.key),portrait(a.id,a.form,a.rare,a.mark))).join('');
  const tabs=names.map((n,j)=>access&tools[j]?'<button data-reef="tab" data-id="'+j+'" aria-pressed="'+(j===i)+'">'+n+'</button>':'').filter(Boolean);
  const head='<div class="reefNav"><div class="reefHead">'+btn('close','‹ Về bể')+'<b>✦ '+tank.pearls+' · '+tank.shells+' vỏ ốc</b></div><div class="reefTabs" style="--tabs:'+tabs.length+'">'+tabs.join('')+'</div></div>';
  let body='';
  if(!i)body='<div class="schoolLayout">'+
   '<div class="schoolJump" aria-label="Chọn nhanh">'+tank.fish.map(a=>btn('jump','#'+(a.key+1)+(a===f?' ✓':''),a.key,a===f)).join('')+'</div>'+
   '<section class="fishFocus"><div class="indexHeading"><h3>'+fishName(f)+'</h3>'+(access&2?btn('species','Tra loài',f.id):'')+'</div>'+
   progression(tank,f,btn,preview,free(f))+'</section>'+
   '<section class="fishCare"><div class="vitals">'+['Đói','Vui','Sức khỏe','Thân thiết'].map((s,j)=>'<span>'+s+' <b data-vital="'+j+'"></b></span>').join('')+'</div><p class="careTip"></p>'+
   '<div class="traits">'+temperaments[nature(f)]+' · '+markings[f.mark]+
   (nature(f)===2?' · Thích bơi cùng loài':nature(f)===1?' · Thích vùng nước sâu':' · Bơi nhanh')+'</div>'+
   '<small>Thích '+biomes[neededRank(f.id)+1]+' · '+(tank.region===neededRank(f.id)+1?'+1 thân thiết/bữa':'Đến để nhận +1 thân thiết/bữa')+'</small>'+
   (access&4?'<details class="refuge"><summary>Bể phụ · '+tank.reserve.length+'/20</summary>'+
   row(fishName(f),'Tạm nghỉ · Giữ cấp và hoa văn',btn('shelter','Chuyển vào',f.key,!free(f)||tank.reserve.length>=20||tank.fish.length<=(tank.dive?2:1)))+
   tank.reserve.map(a=>row(fishName(a),'Cấp '+level(a),btn('release','Đưa về',a.key,tank.fish.length+Number(!!tank.egg)>=fishLimit(tank)),portrait(a.id,a.form,a.rare,a.mark))).join('')+'</details>':'')+'<details><summary>Cấp, ngoại hình và thưởng bữa ăn</summary><p>Mỗi 3 bữa tăng một cấp. Tiến hóa riêng để đổi vây, vảy và vương miện.</p><p>Đói từ 45%, sức khỏe từ 70% và vui từ 50% được thêm 2 ngọc. Cá hòa đồng có bạn cùng loài ở nhà được thêm 1 ngọc nữa. Thức ăn vườn cho 2 bữa và thêm 2 ngọc.</p></details>'+
   (user.farm?.harvests||user.farm?.food?row('Thức ăn từ vườn',(user.farm?.food||0)+' phần · '+(user.farm?.nectar||0)+' mật (+3 ngọc)',btn('rich',rich?'Đang dùng':'Dùng',0,!user.farm?.food)):'')+
   (user.farm?.nectar?row('Thêm mật','1 mật mỗi cá',btn('syrup',syrup?'Đang bật':'Đã tắt')):'')+
   (access&4?row('Đã gặp '+tank.seen.length+'/'+species.length+' loài','Đang nuôi '+tank.fish.length+'/'+fishLimit(tank),btn('sell','Bán · '+sellPrice(f),f.key,!free(f)||tank.fish.length<(tank.dive?3:2)))+fish():'<p>'+tankHint()+'</p>')+'</section></div>';
  if(i===5)body=entry===-1?indexPage(tank,btn,filter):speciesPage(tank,entry,btn);
  if(i===1)body=(tank.egg?'<p>Trứng đang ấp · 1 chỗ</p>':'')+row('Bể cấp '+(tank.rank+1),tank.fish.length+'/'+fishLimit(tank)+' chỗ'+(tank.rank<3?' · +4 mỗi cấp':''),btn('upgrade',tank.rank===3?'Tối đa':'Nâng · '+nextTank(tank),0,!(tank.pearls>=nextTank(tank))))+
   species.slice(0,access&4?species.length:3).map(([name,cost],id)=>{
    const rank=neededRank(id),shells=needShells(id);
    return row(name,(tank.seen.includes(id)?'✓':'Mới')+' · Bể '+(rank+1)+(shells?' · '+shells+' vỏ ốc':''),btn('buy',(cost||5)+' ngọc',id,tank.fish.length+Number(!!tank.egg)>=fishLimit(tank)||tank.rank<rank||tank.shells<shells||tank.pearls<(cost||5)),portrait(id))
   }).join('');
  if(i===2)body=breeding(f,room);
  if(i===3)body=expedition(f);
  if(i===4)body='<h3>Vùng biển</h3><div class="indexFilter">'+biomes.map((name,j)=>btn('region',name+(j&&!tank.visits[j-1]?' · Khóa':''),j,tank.region===j||j&&!tank.visits[j-1])).join('')+
   '</div><p>Lặn mở vùng mới · +1 thân thiết ở vùng ưa thích.</p>'+row('Ánh sáng',['Bình minh','Chiều hồng','Trăng ngọc'][tank.theme],btn('scene','Đổi'))+'<p>Thu hồi được hoàn nửa giá.</p>'+
   furniture.map(([n,cost],j)=>row(n,'',btn('place',cost+' ngọc',j,tank.pearls<cost||tank.decor.length>=12))).join('')+
   tank.decor.map((d,j)=>row(furniture[d.type][0]+' #'+(j+1),'Cấp '+d.rank+(d.rank===3?' · Tối đa':d.rank===1?' · Thêm lá':' · Thêm pha lê'),
    '<div class="ornamentTools">'+(d.rank<3?btn('polish','Nâng · '+decorCost(d),j,tank.pearls<decorCost(d)):'')+btn('move','Dời',j)+btn('remove','Thu +'+decorRefund(d),j)+'</div>')).join('');
  book.innerHTML=head+body;if(!book.open)book.showModal();images.draw();
  book.scrollTop=oldScroll;
  revealChoice(book.querySelector('.schoolJump :disabled'),left);
  revealChoice(book.querySelector('.reefTabs [aria-pressed=true]'),nav);
  for(const b of book.querySelectorAll('[data-reef=region]'))b.setAttribute('aria-pressed',String(+b.dataset.id===tank.region));
  hud()
 }
 function free(f){return !feeding&&!busy(f)}
 function commit(op,id,args){
  if(op==='survey'){
   if(!fishAction(user,op,id))return;
   unlock();save();tone('reward');panel();return
  }
  if(!fishAction(user,op,id,args)){say('Chưa đủ điều kiện.');return}
  if(op==='buy'||op==='hatch'||op==='release')active=tank.fish.at(-1);
  if(!tank.fish.includes(active)||busy(active))active=tank.fish.find(f=>!busy(f))||tank.fish[0];
  user.reefFocus=active.key;unlock();reef.sync();save();tone(op==='clean'?'water':op==='breed'?'breed':'reward');
  if(book.open){
   if(['shelter','release','evolve','sell','breed','dive','upgrade','polish','remove','return'].includes(op))panel();
   else book.close()
  }
  say(({buy:'Chào bạn mới!',place:'Đã trang trí bể',region:biomes[tank.region]+' · Đã đổi vùng biển',hatch:'Trứng nở rồi!',clean:'Nước trong veo!'})[op]||'Đã cập nhật bể')
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-reef]');if(!b||b.disabled)return;
  const op=b.dataset.reef,id=+b.dataset.id;
  if(op==='view'){
   const hide=$('.lagoon').classList.toggle('reefCinema');
   b.setAttribute('aria-pressed',String(hide));b.setAttribute('aria-label',hide?'Hiện giao diện':'Ẩn giao diện');return
  }
  if(op==='exit'){onBack();return}
  if(feeding&&['book','library','shop','decor','help'].includes(op)){say('Đợi cá ăn xong nhé!');return}
  if(op==='pair'){
   if(!(access&16)){
    book.innerHTML='<div class="reefHead"><h3>Lai tạo</h3>'+btn('close','Về bể')+'</div><p>Nuôi hai cá đến cấp 2 để mở Lai tạo. Mỗi cá cần 3 bữa.</p>'+btn('tab','Xem đàn cá');
    return
   }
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
   if(!(access&2)){book.close();say(tankHint());return}
   if(!(access&4)&&id>=3){book.close();say('Đón cá thứ hai để mở thêm loài.');return}
   panel(1);book.querySelector('[data-reef=buy][data-id="'+id+'"]')?.scrollIntoView({block:'center'});return
  }
  if(op==='preview'){preview=!preview;panel(0);return}
  if(op==='evolve'){preview=false;commit(op,active.key,{form:id});return}
  if(op==='help'){
   tone('guide');
   const goals=[[1,'Bữa đầu','Chạm nước hoặc bấm Cho ăn để nhận ngọc. Dọn bể khi bẩn.'],
    [2,'Chợ cá','Cho ăn 2 bữa hoặc tích 5 ngọc để mở chợ và Thư viện.'],
    [4,'Lặn biển','Mua cá thứ hai. Một cá ở nhà khi cá kia đi lặn.'],
    [8,'Trang trí','Cho ăn 4 bữa hoặc tích 12 ngọc.'],
    [16,'Lai tạo','Nuôi 2 cá lên cấp 2. Mỗi cấp cần 3 bữa.']];
   book.innerHTML='<div class="reefHead"><h3>Nuôi cá</h3>'+btn('close','Về bể')+'</div>'+
    goals.map(([mask,label,tip])=>'<p class="fishGoal"><b>'+(mask&access?'✓ ':'')+label+'</b>'+tip+'</p>').join('')+
    (user.islandArchive?'<p>Bản lưu cũ nằm trong Cài đặt ở sảnh.</p>':'');
   book.showModal();book.scrollTop=0;return
  }
  if(op==='depth'&&placing){placing.z=id;hud();return}
  if(op==='zoom'){reef.zoom(id*.19);return}
  if(op==='close'){preview=false;book.close();return}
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
   unlock();reef.sync();save();tone('reward');say(id+' cá đã ăn · +'+(tank.pearls-before)+' ngọc');return
  }
  if(op==='rich'){rich=!rich;panel();return}
  if(op==='select'||op==='jump'){preview=false;active=tank.fish.find(f=>f.key===id);remember();reef.select(id);panel(0);book.scrollTop=0;until=0;return}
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
 book.addEventListener('close',()=>{if(!closed&&!book.open){reef.select(active.key);hud()}});
 hud();if(access)hintLandscape(root,'fish');
 return {back(){if(book.open)book.close();else onBack()},stop(){if(closed)return;closed=true;realign.disconnect();images.dispose();reef.stop();root.onclick=null;root.replaceChildren()}}
}
