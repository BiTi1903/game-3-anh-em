import {terraces,improveCost,awakenCost,crops,levels,abilities,petLevel,gardenState,tend,eggs,canBreed,capacity,stored,costOfBarn,costOfOven,orders,recipes,enough,floors,routes,tasks,farmDay,habitats,homeFor,homeYield} from './farm.js?v=83454330927a';
import {art,emblem} from './farm-art.js?v=83454330927a';
import {options} from './closet.js?v=83454330927a';
import {evolution,petMilestones} from './player.js?v=83454330927a';
import {mantleName} from './pet-evolution.js?v=83454330927a';
import {petFrame,petLine} from './pets.js?v=83454330927a';
import {stage} from './doll.js?v=83454330927a';

const names=options.find(o=>o.slot===32).list;
const tabs=['Vườn','Xưởng','Giao hàng','Đảo pet','Nhiệm vụ'];
const icons=[5,8,9,4,2];
const time=ms=>{
 const t=Math.max(0,Math.ceil(ms/1000));
 return t<60?t+'s':Math.floor(t/60)+'p '+String(t%60).padStart(2,'0')+'s'
};
const button=(op,label,index=0,disabled=false,cls='')=>'<button class="'+cls+'" data-farm="'+op+'" data-index="'+index+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
const timer=(ready,label)=>'<span data-until="'+ready+'" data-done="'+label+'">'+time(ready-Date.now())+'</span>';
const progress=(n,max)=>'<progress value="'+n+'" max="'+max+'"></progress>';
const sortedSeeds=crops.map((_,i)=>i).sort((a,b)=>crops[a].need-crops[b].need);
const lessons=[
 ['Đón người bạn đầu tiên','Ấp trứng Mochi miễn phí trong 10 giây. Khi trứng nở, chạm “Đón pet”. Mọi loài đều bắt đầu từ trứng.',art('egg')],
 ['Từ hạt giống đến thức ăn','Chạm chậu để gieo cà rốt, hái sau 15 giây. Vào Xưởng để xay hoặc nấu thức ăn. Sau 3 lần hái, bạn có thể giao hàng kiếm sao.',art(0)],
 ['Mở rộng Đảo Mây','Hái 6 ô để lên Đồi Hoa Đào. Vuốt lên trong vườn hoặc chạm số tầng bên phải. Chạm tên tầng để xem đặc quyền. Cho pet ăn để mở kỹ năng.',emblem(10)]
];
export function openFarm({user,refresh,panel,exit,tone,toast,album=false}){
 panel('Đảo Mây','<section class="skyFarm"></section>','farm',true);
 const root=document.querySelector('.skyFarm'),modal=root.closest('dialog');
 modal.classList.add('farmView');
 root.innerHTML='<header>'+button('exit','‹ Về')+'<strong>Đảo Mây</strong><span class="farmMoney"></span>'+button('guide','?')+'</header>'+
  '<div class="farmLayout"><div class="petHome"><div class="petStage"><canvas tabindex="0" role="button" aria-label="Xem pet"></canvas><div class="eggHome"></div></div><div class="petInfo"></div></div>'+
  '<div class="gardenPage"></div></div><nav>'+tabs.map((label,i)=>button('tab',emblem(icons[i])+'<span>'+label+'</span><b hidden></b>',i)).join('')+'</nav>'+
  '<dialog class="farmPopup" aria-labelledby="farmTitle"></dialog><div class="farmNotice" role="status" hidden></div>';
 const $=q=>root.querySelector(q),canvas=$('canvas'),page=$('.gardenPage'),popup=$('.farmPopup');
 let f=gardenState(user.farm),id=f.helper,crop=0,tab=album?3:0,clock,closed=false,appearance='',model;
 let detail=album?(id||1):0,preview=-1,section=0,noticeTimer,lesson=0,scroll=0,day=farmDay(Date.now());
 const owned=k=>f.hatched.includes(k);
 const levelOf=k=>owned(k)?petLevel(user,k):0;
 const resize=new ResizeObserver(entries=>{
  model?.resize();
  if(entries.some(e=>e.target===root))fly(altitude,false)
 });
 resize.observe(canvas);resize.observe(root);
 const observer=new MutationObserver(()=>{if(!modal.open||!root.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function dispose(){
  if(closed)return;
  closed=true;clearTimeout(clock);clearTimeout(noticeTimer);observer.disconnect();resize.disconnect();model?.dispose()
 }
 function notice(message){
  const box=$('.farmNotice');clearTimeout(noticeTimer);
  box.textContent=message;box.hidden=false;
  noticeTimer=setTimeout(()=>{box.hidden=true},2400)
 }
 function dialog(title,body,icon='',actions=button('dismiss','Đã hiểu',0,false,'gold')){
  popup.innerHTML=icon+'<h2 id="farmTitle">'+title+'</h2>'+body+'<footer>'+actions+'</footer>';
  if(!popup.open)popup.showModal();
  popup.scrollTop=0
 }
 function guide(i=0){
  lesson=i;
  const [name,text,image]=lessons[i];
  dialog(name,'<p>'+text+'</p><small>Bước '+(i+1)+' / '+lessons.length+'</small>',image,
   button('dismiss','Bỏ qua')+button('lesson',i<2?'Tiếp tục':f.nest||f.hatched.length?'Vào vườn':'Ấp miễn phí',i,false,'gold'))
 }
 function persistGuide(){
  if(popup.querySelector('[data-farm=lesson]')&&!f.tutorial&&tend(user,id,'tutorial')){f=user.farm;refresh('farm')}
 }
 popup.addEventListener('cancel',persistGuide);
 function seedList(){
  const seeds=sortedSeeds.map(i=>{
   const {name,seconds,need}=crops[i];
   return button('seed',art(i)+'<b>'+name+'</b><small>'+(need>f.harvests?'Hái '+need+' ô':time(seconds*1000))+'</small>',i,need>f.harvests,i===crop?'gold':'')
  });
  dialog('Chọn hạt giống','<div class="seedBook">'+seeds.join('')+'</div>','',button('dismiss','Đóng'))
 }
 const needs=uses=>uses.map(([i,n])=>'<span>'+art(i)+crops[i].name+' '+f.stock[i]+'/'+n+'</span>').join('');
 function display(k,stageIndex){
  const key=k+'-'+stageIndex;
  if(key===appearance)return;
  appearance=key;canvas.hidden=!k;
  if(!k)return;
  model??=stage(canvas);
  const demo=user.look.slice();demo[32]=k;demo[51]=stageIndex;
  model.front();model.dress(-1,demo,petFrame(k,stageIndex))
 }
 function companion(){
  const level=levelOf(id),fed=f.fed[id]||0;
  display(id,evolution(user,id));
  $('.eggHome').innerHTML=id?'':'<button data-farm="tab" data-index="3" aria-label="Mở vườn ấp">'+art('egg')+'</button>';
  const ready=f.nest?button('hatch',timer(f.nest.ready,'Đón pet'),0,false,'gold'):'';
  $('.petInfo').innerHTML=(!id?
   '<b>'+(f.nest?'Đang ấp '+names[eggs[f.nest.index].pet]:'Trứng Mochi')+'</b><small>'+(f.nest?'Trứng vẫn ấp khi bạn rời game.':'Pet đầu tiên · Miễn phí')+'</small>'+
   (ready||button('breed','Ấp trứng · 10s',0,false,'gold')):
   '<div class="choosePet">'+button('inspect',names[id]+' · Cấp '+level+' ›',id)+'</div>'+
   progress(fed,levels[level]||65)+'<small>'+(level===10?'Đã mở đủ kỹ năng':fed+'/'+levels[level]+' · Cấp '+(level+1)+' '+abilities[level])+'</small>'+
   '<div class="farmTools">'+(level===10?button('replant','Tự gieo · '+(f.replant?'Bật':'Tắt')):button('feed','Cho ăn · '+f.food,id,false,'gold'))+(ready||button('inspect','Xem pet',id))+'</div>')
 }
 function garden(){
  const level=levelOf(id),count=f.plots.length/3;
  const rows=floors.slice(0,count+1).map((limit,n)=>{
   const locked=f.harvests<limit;
   const cells=Array.from({length:3},(_,j)=>'<button data-farm="plot" data-index="'+(n*3+j)+'"><i></i><b></b><span></span></button>').join('');
   const title=(n+1)+' · '+terraces[n][0]+(f.improved.includes(n)?' ✦':'');
   return '<section class="cloudRow'+(locked?' sleeping':'')+'" data-floor="'+n+'">'+
    button('floor',title+(locked?' · Hái '+f.harvests+'/'+limit:' ›'),n,false,'floorName')+(locked?'':cells)+'</section>'
  }).reverse();
  const stops=floors.map((limit,n)=>button('lift',n+1,n,limit>f.harvests,'stop')).reverse();
  return '<div class="flight"><div class="grove" tabindex="0" aria-label="Các tầng mây">'+rows.join('')+'</div>'+
   '<div class="lift" aria-label="Chọn tầng"><span>↑</span>'+stops.join('')+'</div></div>'+
   '<div class="gardenDock"><div class="farmTools">'+button('seeds',art(crop)+'<span>'+crops[crop].name+' ▾<small>Đổi giống</small></span>',0,false,'seedPick')+
   button('tab','Kho · '+stored(f)+'/'+capacity(f),1)+button('journey','<span>Hái '+f.harvests+' ô<small>Tầng '+count+'/5 ›</small></span>')+'</div>'+
   '<div class="farmTools skills">'+button('water',level<3?'Tưới · C3':'Tưới',0,level<3)+button('plantAll',level<4?'Gieo hết · C4':'Gieo hết',0,level<4||!f.plots.includes(null))+button('collect',level<5?'Thu hết · C5':'Thu hết',0,level<5,'gold')+'</div></div>'
 }
 let altitude=0,offset=0;
 function fly(n,smooth=true){
  const grove=$('.grove'),row=$('[data-floor="'+n+'"]');
  if(!row)return;
  const top=grove.scrollTop+row.getBoundingClientRect().top-grove.getBoundingClientRect().top-(grove.clientHeight-row.clientHeight)/2;
  grove.scrollTo({top,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
  highlight(Math.min(n,f.plots.length/3-1))
 }
 function highlight(n){
  altitude=n;root.dataset.sky=n;
  for(const b of root.querySelectorAll('.stop'))b.setAttribute('aria-current',String(+b.dataset.index===n))
 }
 function mountGarden(){
  const grove=$('.grove'),flight=$('.flight');
  const rows=[...grove.children];
  grove.scrollTop=grove.scrollHeight-grove.clientHeight-offset;
  highlight(altitude);
  grove.onscroll=()=>{
   offset=grove.scrollHeight-grove.clientHeight-grove.scrollTop;
   const y=grove.getBoundingClientRect().top+grove.clientHeight/2;
   let nearest=0,best=Infinity;
   for(const row of rows){
    const box=row.getBoundingClientRect(),d=Math.abs(box.top+box.height/2-y);
    if(d<best&&!row.classList.contains('sleeping')){nearest=+row.dataset.floor;best=d}
   }
   if(offset<3)nearest=0;
   if(grove.scrollTop<3&&offset>3)nearest=f.plots.length/3-1;
   if(altitude!==nearest)highlight(nearest)
  };
  // Gestures select a tier by direction. The summit sits above the meadow
  // for wheel, keyboard and pointer users alike. Capture only an actual drag
  // so taps still activate the pot, floor label or numbered stop.
  let swipe,dragged=false;
  flight.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   dragged=false;swipe={id:e.pointerId,y:e.clientY,from:altitude}
  };
  flight.onpointermove=e=>{
   if(!swipe||swipe.id!==e.pointerId||dragged||Math.abs(swipe.y-e.clientY)<9)return;
   dragged=true;flight.setPointerCapture(e.pointerId)
  };
  flight.onpointercancel=()=>{swipe=null};
  flight.onpointerup=e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   const dy=swipe.y-e.clientY,from=swipe.from;
   swipe=null;
   if(Math.abs(dy)<19){
    const stop=e.target.closest('.stop');
    if(stop&&!stop.disabled&&!dragged){const n=+stop.dataset.index;tone('lift',n);fly(n)}
    return
   }
   dragged=true;
   const top=f.plots.length/3-1,n=Math.min(top,Math.max(0,from+Math.sign(dy)));
   if(n!==from){tone('lift',n);fly(n)}
   else if(dy>0&&top<floors.length-1)fly(top+1);
   else fly(n)
  };
  flight.addEventListener('click',e=>{if(dragged&&e.detail)e.stopPropagation()},true)
 }
 function floorInfo(n){
  const cost=improveCost(n),open=f.harvests>=floors[n],improved=f.improved.includes(n);
  const title='Tầng '+(n+1)+' · '+terraces[n][0];
  const next=f.harvests<18?'Hái thêm '+(18-f.harvests)+' ô để mở nâng cấp tầng.':improved?'Đã nâng cấp · +1 phần ăn mỗi chậu.':'Nâng cấp vĩnh viễn để nhận thêm 1 phần ăn mỗi chậu.';
  const rained=f.log.day===day&&f.log.rain;
  const extra=n===4&&open?button('rain',rained?'Đã gọi mưa hôm nay':'Gọi mưa · Chín cả vườn',0,rained||!f.plots.some(p=>p&&p.ready>Date.now()),'gold'):'';
  dialog(title,'<div class="terraceArt" data-floor="'+n+'"></div><p>'+terraces[n][1]+'</p><p>'+(open?next:'Hái thêm '+(floors[n]-f.harvests)+' ô để mở tầng.')+'</p>'+extra,'',
   button('dismiss','Đóng')+(open&&!improved&&f.harvests>=18?button('improve','Nâng · '+cost+' ★',n,f.stars<cost,'gold'):''))
 }
 function journey(){
  const goals=[[1,'Xay nông sản'],[2,'Ấp Mèo cam'],[3,'Giao hàng'],[6,'Đồi Hoa Đào'],[18,'Rừng Lá Thu · Nâng tầng'],[25,'Hướng dương · Thức tỉnh pet cấp 10'],[40,'Suối Băng'],[75,'Vườn Trăng · Gọi mưa mỗi ngày']];
  dialog('Hành trình lên mây',goals.map(([goal,label])=>'<div class="unlockLine"><b>'+(goal<=f.harvests?'✓':goal+' ô')+'</b>'+label+'</div>').join(''),'',button('dismiss','Về vườn')+button('toQuests','Nhiệm vụ',0,false,'gold'))
 }
 function workshop(){
  const max=3+f.oven;
  return '<h3>Lò bánh · '+f.queue.length+'/'+max+'</h3>'+
   (f.queue.length?'<div class="jobLine">'+f.queue.map(q=>'<span>'+recipes[q.index].name+' '+timer(q.ready,'Xong')+'</span>').join('')+button('take','Nhận món',0,false,'gold')+'</div>':'')+
   '<h3>Kho · '+stored(f)+'/'+capacity(f)+' · '+f.food+' phần ăn</h3><p>Xay 1 nông sản để có thức ăn ngay.</p>'+
   '<div class="farmStock">'+sortedSeeds.filter(i=>crops[i].need<=f.harvests||f.stock[i]).map(i=>button('mill',art(i)+'<span>'+crops[i].name+' × '+f.stock[i]+'<small>Xay · +'+crops[i].food+' phần</small></span>',i,!f.stock[i])).join('')+'</div>'+
   '<h3>Công thức</h3>'+recipes.map(({name,uses,food,seconds,need},i)=>'<article><div><b>'+name+' · '+Math.ceil(seconds*(levelOf(id)>=8?.75:1))+'s</b><div class="uses">'+needs(uses)+'</div></div>'+button('cook',need>f.harvests?'Hái '+need+' ô':'Nấu +'+food+' phần',i,need>f.harvests||!enough(f,uses)||f.queue.length===max)+'</article>').join('')
 }
 function market(){
  if(f.harvests<3)return '<div class="lockedPort">'+emblem(9)+'<h3>Chuyến hàng đầu tiên</h3><p>Hái thêm '+(3-f.harvests)+' ô để mở bến giao hàng và nâng cấp kho, lò.</p>'+progress(f.harvests,3)+button('tab','Về gieo hạt',0,false,'gold')+'</div>';
  return '<h3>Bến khinh khí cầu</h3><p>Đã giao '+f.delivered+' đơn. Giao nông sản để kiếm sao, nâng công trình và ấp trứng.</p>'+
   orders(f).map(([name,uses,stars],i)=>'<article><div><b>'+name+'</b><div class="uses">'+needs(uses)+'</div></div>'+button('deliver','Giao +'+stars+' ★',i,!enough(f,uses))+'</article>').join('')+
   '<h3>Nâng công trình</h3>'+[['upgrade','Kho · '+capacity(f)+' chỗ','+12 chỗ',f.barn,6,costOfBarn(f)],['oven','Lò · '+(3+f.oven)+' món','+1 ô chờ',f.oven,3,costOfOven(f)]].map(([op,name,desc,value,max,cost])=>
    '<article><div><b>'+name+'</b><p>Cấp '+(value+1)+' · '+(value<max?desc:'Tối đa')+'</p></div>'+button(op,value===max?'Tối đa':'Nâng · '+cost+' ★',0,value>=max||f.stars<cost)+'</article>').join('')
 }
 function eggInfo(e){
  return (e.need?'Hái '+Math.min(e.need,f.harvests)+'/'+e.need+' ô':'Trứng đầu tiên')+(e.parents.length?' · '+e.parents.map(p=>names[p]+(owned(p)?' C'+levelOf(p)+'/'+e.level:' (cần cấp '+e.level+')')).join(' + '):'')+' · '+time(e.seconds*1000)
 }
 function habitatList(){
  return '<p>Chọn pet đã nở. Mỗi nhà dùng 1 nông sản cho một lượt. Pet cấp cao làm nhanh hơn và đem về nhiều quà hơn.</p>'+
   habitats.map(({name,work,pets,crop},i)=>{
    const busy=f.homes[i],seed=crops[crop],residents=pets.filter(owned);
    const place='<div class="homePicture" style="background-position:'+(i%2*100)+'% '+(i>1?100:0)+'%"></div>';
    const info=(k,l)=>{
     const amount=homeYield(i,l);
     return '<b>'+names[k]+' · Cấp '+l+'</b><small>+'+amount.stars+' ★ · +'+amount.food+' phần ăn</small>'
    };
    let rows;
    if(busy)rows='<article><div>'+info(busy.id,busy.level)+'</div>'+button('gather',timer(busy.ready,'Lấy quà'),i,false,'gold')+'</article>';
    else if(f.harvests<seed.need)rows='<p>Hái thêm '+(seed.need-f.harvests)+' ô để mở nhà.</p>';
    else if(!residents.length)rows=button('inspect','Xem '+names[pets[0]]+' ›',pets[0]);
    else rows=residents.map(k=>'<article><div>'+info(k,levelOf(k))+'</div>'+button('work',work+' · '+time(homeYield(i,levelOf(k)).seconds*1000),k,!f.stock[crop])+'</article>').join('');
    return '<section class="habitat">'+place+'<div><h3>'+name+'</h3><span>'+art(crop)+seed.name+' · '+f.stock[crop]+'/1</span></div>'+rows+'</section>'
   }).join('')
 }
 const incubate=(e,i)=>button('breed',f.nest?'Lò đang ấp':e.stars?'Ấp · '+e.stars+' ★':'Ấp miễn phí',i,!canBreed(f,e),'gold');
 function nursery(){
  const active=f.nest?eggs[f.nest.index]:null;
  const header='<h3>Đảo pet · '+f.hatched.length+'/'+eggs.length+' loài</h3>'+
   '<div class="farmTools nurseryTabs">'+['Vườn ấp','Đã nuôi','Thám hiểm','Nhà pet'].map((name,i)=>button('nursery',name,i,false,i===section?'gold':'')).join('')+'</div>';
  if(section===3)return header+habitatList();
  if(section===2)return header+'<p>Pet đi thám hiểm vẫn giúp bạn chăm vườn. Hãy trở lại khi chuyến đi kết thúc.</p>'+
   (f.trip?'<article><div><b>'+names[f.trip.id]+'</b><p>'+routes[f.trip.index].name+'</p></div>'+button('return',timer(f.trip.ready,'Nhận quà'))+'</article>':'')+
   routes.map((r,i)=>'<article><div><b>'+r.name+' · '+time(r.seconds*1000)+'</b><p>Cấp '+r.level+' · '+(r.stars+Math.floor(levelOf(id)/2))+' ★ và '+r.food+' phần ăn</p></div>'+button('travel','Lên đường',i,!!f.trip||levelOf(id)<r.level)+'</article>').join('');
  if(section===1)return header+(f.hatched.length?'<p>Chạm vào tên để xem 3D, cho ăn hoặc đổi pet chăm vườn.</p><div class="farmRoster">'+f.hatched.map(k=>button('inspect',names[k]+'<small>Cấp '+levelOf(k)+(id===k?' · Chăm vườn':'')+'</small>',k,false,k===id?'gold':'')).join('')+'</div>':'<p>Bạn chưa có pet. Hãy ấp trứng đầu tiên.</p>'+button('nursery','Mở vườn ấp',0));
  return header+(active?'<article class="nest">'+art('egg')+'<b>'+names[active.pet]+'</b>'+button('hatch',timer(f.nest.ready,'Đón pet'))+'</article>':'')+
   '<p>Chạm tên pet để xem mẫu và cách mở. Ghép đôi vẫn giữ cả hai pet bố mẹ. C là cấp pet.</p>'+
   eggs.filter(e=>!owned(e.pet)&&e!==active).sort((a,b)=>a.need-b.need).map(e=>'<article class="eggLine"><div>'+button('inspect',names[e.pet]+' ›',e.pet)+'<p>'+eggInfo(e)+'</p></div>'+incubate(e,e.pet-1)+'</article>').join('')+
   (f.hatched.length===eggs.length?'<p>Bạn đã sưu tập đủ các loài!</p>':'')
 }
 function quests(){
  const list=tasks(f);
  const priority=m=>m.claimed?2:m.value===m.goal?0:1;
  const group=today=>list.map((m,i)=>({m,i})).filter(({m})=>m.today===today).sort((a,b)=>priority(a.m)-priority(b.m)).map(({m,i})=>
   '<article class="'+(priority(m)===0?'payable':'')+'"><div><b>'+m.name+' · '+m.value+'/'+m.goal+'</b>'+progress(m.value,m.goal)+'<small>+'+m.stars+' ★ · +'+m.food+' phần ăn</small></div>'+button('claim',m.claimed?'Đã nhận':'Nhận quà',i,m.claimed||m.value<m.goal)+'</article>').join('');
  const next=sortedSeeds.find(i=>crops[i].need>f.harvests);
  return '<h3>Hành trình Đảo Mây</h3><p>'+(next==null?'Đã mở đủ 12 giống.':'Hái thêm '+(crops[next].need-f.harvests)+' ô để mở '+crops[next].name+'.')+' '+(f.plots.length<15?'Tầng tiếp theo ở mốc '+floors[f.plots.length/3]+' ô.':'Đã mở đủ 5 tầng.')+'</p>'+
   '<h3>Hôm nay</h3><p>Làm mới lúc 0 giờ Việt Nam.</p>'+group(true)+'<h3>Thành tựu</h3>'+group(false)
 }
 function ornament(k,grade){
  return ['Dáng sơ sinh','Ngọc trán','Chuỗi hạt',mantleName(k),'Khuyên ngọc',
   mantleName(k)+' tiến hóa','Giáp vai','Dải ngọc trai','Vương miện','Hào quang','Hào quang đôi'][grade]
 }
 function showPet(){
  const k=detail,level=levelOf(k),real=evolution(user,k),e=eggs[k-1],fed=f.fed[k]||0;
  const shown=preview<0?real:preview,awakened=real===10;
  const ascend='<div class="ascend"><b>✦ '+(awakened?'Đã thức tỉnh':'Thức tỉnh · Cấp 10')+'</b><small>Hào quang đôi · +2 phần ăn mỗi chậu khi chăm vườn.</small>'+
   (awakened?'':'<div class="uses">'+needs([[5,2],[8,1]])+'</div>'+button('confirmAwaken','Thức tỉnh · '+awakenCost+' ★',k,level!==10||f.stars<awakenCost||!enough(f,[[5,2],[8,1]]),'gold'))+'</div>';
  display(k,shown);
  $('.eggHome').innerHTML='';
  $('.petInfo').innerHTML='<div class="choosePet">'+button('prev','‹')+'<b>'+names[k]+' · '+(level?'Cấp '+level+(awakened?' ✦':''):'Chưa ấp')+'</b>'+button('next','›')+'</div>'+
   '<div class="farmTools stages"><span>Cấp</span>'+petMilestones.map(n=>button('preview',n,n-1,false,shown===n-1?'gold':'')).join('')+button('preview','✦',10,false,shown===10?'gold':'')+'</div>';
  page.innerHTML='<div class="farmTools">'+button('pet','Vuốt ve',0,!level)+button('play','Chơi đùa',0,!level)+button('back','‹ Trở về')+'</div>'+
   (level?'<h3>'+names[k]+' · '+(level===10?'Tối đa':fed+'/'+levels[level]+' phần ăn')+'</h3>'+progress(fed,levels[level]||65)+
    '<div class="farmTools">'+button('feed','Cho ăn · '+f.food,k,level===10,'gold')+button('helper',id===k?'Đang chăm':'Chăm vườn',k,id===k)+button('equip',user.look[32]===k?'Nghỉ ngơi':'Đi cùng',k)+'</div>':
    '<h3>Điều kiện ấp</h3><p>'+eggInfo(e)+'</p>'+(f.nest?.index===k-1?button('hatch',timer(f.nest.ready,'Đón pet'),0,false,'gold'):incubate(e,k-1)))+
   '<p class="evoCaption">'+(shown!==real||!level?'Xem thử · ':'')+(shown===10?'✦ Thức tỉnh':('Cấp '+(shown+1)))+' · '+ornament(k,shown)+'</p>'+
   (level?ascend:'')+'<div class="homeLink">'+button('homes','Nhà pet · '+habitats[homeFor(k)].name+' ›',homeFor(k))+'</div>'+
   '<h3>Kỹ năng từng cấp</h3>'+
   abilities.map((skill,i)=>'<div class="skillRow '+(i<level?'earned':'')+'"><b>'+(i<level?'✓ ':'')+'Cấp '+(i+1)+'</b><span>'+skill+'<small>'+ornament(k,i)+'</small></span></div>').join('')
 }
 function render(reset=false){
  const top=reset?0:page.scrollTop,field=tab===0&&!detail;
  const old=$('.grove');
  if(old)offset=Math.max(0,old.scrollHeight-old.clientHeight-old.scrollTop);
  root.classList.toggle('petDetail',!!detail);
  $('.farmMoney').innerHTML=art('star')+f.stars+art('food')+f.food;
  $('header strong').textContent=detail?'Xem pet':'Đảo Mây';
  for(const b of root.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(+b.dataset.index===tab));
  page.classList.toggle('field',field);
  if(detail)showPet();
  else{
   companion();
   const banner=field?'':'<div class="farmBanner">'+emblem(icons[tab])+'<strong>'+['','Xưởng bánh','Bến giao hàng','Đảo pet','Sổ nhiệm vụ'][tab]+'</strong></div>';
   page.innerHTML=banner+[garden,workshop,market,nursery,quests][tab]();
   if(field)mountGarden()
  }
  page.scrollTop=top;
  tick()
 }
 function tick(){
  clearTimeout(clock);
  if(closed)return;
  const now=Date.now();
  if(day!==farmDay(now)){
   day=farmDay(now);
   if(popup.open&&popup.querySelector('[data-farm=rain]'))floorInfo(4);
   if(!detail&&tab===4){render();return}
  }
  let water=false;
  const ripe=f.plots.filter(p=>p&&p.ready<=now).length;
  for(const el of root.querySelectorAll('[data-farm=plot]')){
   const i=+el.dataset.index,p=f.plots[i],ms=p?p.ready-now:0;
   const phase=!p?'empty':ms<=0?'ripe':'growing';
   if(p&&ms>0)el.style.setProperty('--sprout',Math.max(.45,1-ms/(crops[p.crop].seconds*1250)));
   if(el.dataset.phase!==phase){
    el.dataset.phase=phase;el.disabled=phase==='growing';
    el.querySelector('b').innerHTML=!p?'＋':art(p.crop);
    el.setAttribute('aria-label','Chậu '+(i+1)+(p?' · '+crops[p.crop].name:'')+' · '+(phase==='ripe'?'Thu hoạch':!p?'Gieo hạt':'Đang lớn'))
   }
   const label=!p?'Gieo hạt':ms<=0?'Thu hoạch':(p.watered?'✓ ':'')+time(ms);
   if(el.lastChild.textContent!==label)el.lastChild.textContent=label;
   if(ms>0&&!p.watered)water=true
  }
  if($('.grove')){
   $('[data-farm=water]').disabled=levelOf(id)<3||!water;
   $('[data-farm=collect]').disabled=levelOf(id)<5||!ripe
  }
  for(const el of root.querySelectorAll('[data-until]')){
   const ms=+el.dataset.until-now;
   el.textContent=ms>0?time(ms):el.dataset.done;
   if(el.parentElement.matches('button'))el.parentElement.disabled=ms>0
  }
  if($('[data-farm=take]'))$('[data-farm=take]').disabled=f.queue[0].ready>now;
  for(const b of root.querySelectorAll('.stop')){
   const i=+b.dataset.index;
   b.classList.toggle('hasRipe',f.plots.slice(i*3,i*3+3).some(p=>p&&p.ready<=now))
  }
  const prizes=tasks(f,now).filter(t=>!t.claimed&&t.value===t.goal).length;
  const counters=[ripe,f.queue.filter(j=>j.ready<=now).length,0,[f.trip,f.nest,...f.homes].filter(j=>j&&j.ready<=now).length,prizes];
  root.querySelectorAll('nav b').forEach((b,i)=>{b.hidden=!counters[i];b.textContent=counters[i]||''});
  const running=[f.trip,f.nest,...f.homes,...f.queue,...f.plots].some(p=>p&&p.ready>now);
  const midnight=(day+1)*86400000-7*3600000;
  clock=setTimeout(tick,Math.min(running?1000:60000,Math.max(20,midnight-now)))
 }
 function focus(k){
  if(!detail)scroll=page.scrollTop;
  preview=-1;detail=k;render(true)
 }
 function go(n){
  tab=n;detail=0;preview=-1;render(true)
 }
 function reward(title,text,icon=emblem(10)){
  dialog(title,'<p>'+text+'</p>',icon,button('dismiss','Tuyệt quá!',0,false,'gold'))
 }
 let start,x,drag=0,frame=0;
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);start=x=e.clientX};
 canvas.onpointermove=e=>{
  if(!detail||!canvas.hasPointerCapture(e.pointerId))return;
  drag+=(e.clientX-x)*.017;x=e.clientX;
  if(!frame)frame=requestAnimationFrame(()=>{if(!closed)model.turn(drag);drag=frame=0})
 };
 const voice=(op,k)=>tone('pet:'+op,k,levelOf(k));
 function interact(op){
  if(!owned(detail))return;
  model.interact(op);voice(op,detail);notice(petLine(detail))
 }
 canvas.onclick=e=>{
  if(!detail){voice('greet',id);focus(id)}
  else if(!e.detail||Math.abs(e.clientX-start)<6)interact('pet')
 };
 canvas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();canvas.click()}};
 root.onclick=e=>{
  const b=e.target.closest('[data-farm]');if(!b||b.disabled)return;
  $('.farmNotice').hidden=true;
  let op=b.dataset.farm,n=+b.dataset.index;
  if(['exit','guide','dismiss','tab','homes','nursery','seeds','seed','back','preview','next','prev','journey','floor','toQuests','confirmAwaken'].includes(op))tone(op,n);
  if(op==='lift'){if(!e.detail){tone('lift',n);fly(n)}return}
  if(op==='floor'){floorInfo(n);return}
  if(op==='journey'){journey();return}
  if(op==='toQuests'){popup.close();go(4);return}
  if(op==='confirmAwaken'){
   dialog('Thức tỉnh '+names[n],'Dùng '+awakenCost+' sao, 2 thanh long và 1 hướng dương để thức tỉnh vĩnh viễn.',emblem(4),button('dismiss','Để sau')+button('awaken','Thức tỉnh',n,false,'gold'));return
  }
  if(op==='exit'){dispose();exit();return}
  if(op==='guide'){guide();return}
  if(op==='dismiss'){popup.close();persistGuide();return}
  if(op==='lesson'){
   if(lesson<2){tone('lesson',lesson);guide(lesson+1);return}
   popup.close();persistGuide();go(0);
   if(f.nest||f.hatched.length)return;
   op='breed';n=0
  }
  if(op==='tab'){go(n);return}
  if(op==='homes'){
   section=3;go(3);
   page.querySelectorAll('.habitat')[n].scrollIntoView({block:'nearest'});return
  }
  if(op==='nursery'){section=n;render(true);return}
  if(op==='seeds'){seedList();return}
  if(op==='seed'){crop=n;popup.close();render();return}
  if(op==='inspect'){if(owned(n))voice('greet',n);else tone('inspect');focus(n);return}
  if(op==='back'){detail=0;render(true);page.scrollTop=scroll;return}
  if(op==='preview'){preview=n;render();return}
  if(op==='next'||op==='prev'){focus((detail-1+(op==='next'?1:-1)+eggs.length)%eggs.length+1);return}
  if(op==='pet'||op==='play'){interact(op);return}
  if(op==='equip'&&owned(n)){
   user.look[32]=user.look[32]===n?0:n;voice(user.look[32]?'join':'away',n);refresh();render();notice(user.look[32]?names[n]+' sẽ đi cùng bạn!':'Pet đã về vườn.');return
  }
  if(op==='feed'&&!f.food){tone('error');go(1);notice('Xay nông sản hoặc nấu món để có thức ăn.');return}
  const k=['helper','feed','work','awaken'].includes(op)?n:id,level=levelOf(k),before=f;
  if(op==='work')n=homeFor(k);
  if(!tend(user,k,op,n,crop)){
   tone('error');
   if(stored(f)>=capacity(f))notice('Kho đầy. Vào Xưởng để xay hoặc giao hàng nhé!');
   else notice('Chưa đủ điều kiện. Hãy xem lại yêu cầu.');
   return
  }
  f=user.farm;id=f.helper;refresh('farm');
  if(op==='hatch'){voice('hatch',id);section=1;focus(id);reward('Đã đón '+names[id],'Chọn “Đi cùng” để đưa pet ra sảnh. Cho pet ăn để lên cấp.',art('egg'));return}
  if(op==='feed'||op==='awaken')preview=-1;
  if(popup.open)popup.close();
  const higher=f.plots.length>before.plots.length;
  if(op==='feed')voice(levelOf(k)>level?'level':'feed',k);
  else if(op==='awaken'||op==='work'||op==='helper')voice(op,k);
  else if(op==='gather')voice('home',before.homes[n].id);
  else if(op==='travel'||op==='return')voice(op==='travel'?'trip':'home',op==='travel'?k:before.trip.id);
  else if(higher)tone('gardenUnlock');
  else if(op==='plot')tone(before.plots[n]?'harvest':'sow',before.plots[n]?.crop||0);
  else tone(op==='upgrade'?'barn':op,n);
  render();
  // The 3D viewer is paused while the prize dialog covers it.
  if(op==='awaken'||op==='feed'&&levelOf(k)>level){
   popup.addEventListener('close',()=>{if(!closed)model.interact('play')},{once:true})
  }
  if(op==='awaken'){reward(names[k]+' đã thức tỉnh','Hào quang đôi và thêm 2 phần ăn mỗi chậu khi chăm vườn.',emblem(4));return}
  if(op==='improve'){reward('Đã nâng '+terraces[n][0],'Mỗi chậu ở tầng này cho thêm 1 phần ăn.');return}
  if(op==='rain'){notice('Mưa sao đã làm chín cả vườn!');return}
  if(op==='feed'){
   if(levelOf(k)>level)reward(names[k]+' lên cấp '+levelOf(k),abilities[level]+' · '+ornament(k,level),emblem(4));
   else{model.interact('pet');notice('Đã ăn '+(before.food-f.food)+' phần.')}
  }else if(op==='claim'||op==='return'||op==='take'||op==='gather')reward(op==='return'?'Thám hiểm thành công':'Đã nhận thưởng',
   [f.stars>before.stars?'+'+(f.stars-before.stars)+' sao':'',f.food>before.food?'+'+(f.food-before.food)+' phần ăn':''].filter(Boolean).join(' · '));
  else if(op==='breed')notice('Đang ấp '+names[eggs[n].pet]);
  else if(op==='work')notice(names[k]+' đã đến '+habitats[n].name);
  else if(op==='helper')notice(names[n]+' đang chăm vườn.');
  else if(op==='deliver')notice('Đã giao hàng · +'+(f.stars-before.stars)+' sao');
  else if(op==='oven'||op==='upgrade')reward('Nâng cấp thành công',op==='oven'?'Lò chứa được '+(3+f.oven)+' món.':'Kho chứa được '+capacity(f)+' nông sản.');
  else if(op==='cook')notice('Đã thêm vào lò bánh.');
  else if(op==='mill')notice('+'+(f.food-before.food)+' phần ăn');
  else if(f.harvests>before.harvests){
   const opened=crops.filter(c=>c.need>before.harvests&&c.need<=f.harvests).map(c=>c.name);
   if(higher){
    const next=f.plots.length/3-1;
    opened.push('Tầng '+(next+1)+' · '+terraces[next][0]+' · thêm 3 chậu');
    popup.addEventListener('close',()=>{if(!closed)fly(next)},{once:true})
   }
   if(before.harvests<3&&f.harvests>=3)opened.push('Bến giao hàng');
   if(before.harvests<18&&f.harvests>=18)opened.push('Nâng cấp tầng');
   if(opened.length)reward('Vừa mở khóa',opened.join(' · '),emblem(5));
   else notice('Đã hái '+(f.harvests-before.harvests)+' ô · Kho '+stored(f)+'/'+capacity(f))
  }
 };
 render();
 if(!album&&!f.tutorial)guide()
}
