import {terraces,improveCost,awakenCost,crops,levels,abilities,petLevel,gardenState,tend,sweep,islandStatus,eggs,canBreed,capacity,stored,costOfBarn,costOfOven,orders,recipes,enough,floors,routes,tasks,farmDay,habitats,homeFor,homeYield} from './farm.js?v=87545f0df998';
import {art,emblem,farmIcon,aura} from './farm-art.js?v=87545f0df998';
import {options} from './closet.js?v=87545f0df998';
import {evolution} from './player.js?v=87545f0df998';
import {traits,talent} from './pet-traits.js?v=87545f0df998';
import {habitatScene} from './pet-habitat.js?v=87545f0df998';
import {mountMap,skyRoute} from './cloud-map.js?v=87545f0df998';
import {lowPower} from './render.js?v=87545f0df998';
import {gallery} from './pet-gallery.js?v=87545f0df998';
import {petFrame,petLine} from './pets.js?v=87545f0df998';
import {stage} from './doll.js?v=87545f0df998';

const names=options.find(o=>o.slot===32).list;
const tabs=['Vườn','Xưởng','Giao hàng','Đảo Pet','Nhiệm vụ'];
const time=ms=>{
 const t=Math.max(0,Math.ceil(ms/1000));
 return t<60?t+'s':Math.floor(t/60)+'p '+String(t%60).padStart(2,'0')+'s'
};
const button=(op,label,index=0,disabled=false,cls='')=>'<button class="'+cls+'" data-farm="'+op+'" data-index="'+index+'"'+(disabled?' disabled':'')+'>'+label+'</button>';
const timer=(ready,label)=>'<span data-until="'+ready+'" data-done="'+label+'">'+time(ready-Date.now())+'</span>';
const progress=(n,max)=>'<progress value="'+n+'" max="'+max+'"></progress>';
const sortedSeeds=crops.map((_,i)=>i).sort((a,b)=>crops[a].need-crops[b].need);
const hints=[
 ['Bắt đầu ở Đồng Cỏ','Chạm chậu trống để gieo. Kéo ngang qua các chậu để gieo hoặc hái cả hàng. Vuốt dọc để đổi tầng. Hái 6 ô để lên Đồi Hoa Đào.',art(0)],
 ['Nấu thức ăn','Chọn nông sản để xay ngay hoặc nấu theo công thức. Khi lò xong, chạm Nhận món. Chạm nguyên liệu còn thiếu để về gieo.',farmIcon(1)],
 ['Gửi đơn hàng','Chạm nông sản còn thiếu để chọn giống. Khi đủ hàng, giao đơn lấy sao để ấp trứng hoặc nâng cấp.',farmIcon(2)],
 ['Thăm Đảo Pet','Chạm đảo để vào khu nuôi. Chạm Pet để chọn, chạm lại để chơi đùa. Chạm đất để gọi Pet đến. Kéo để xoay đảo, dùng + / − để thu phóng.',farmIcon(3)],
 ['Nhận quà','Nhiệm vụ hoàn thành được đưa lên đầu. Bấm Nhận quà để lấy sao và thức ăn. Nhiệm vụ hằng ngày đổi lúc 0 giờ Việt Nam.',farmIcon(4)]
];
export function openFarm({user,refresh,panel,exit,tone,toast,album=false}){
 panel('Đảo Mây','<section class="skyFarm"></section>','farm',true);
 const root=document.querySelector('.skyFarm'),modal=root.closest('dialog');
 modal.classList.add('farmView');
 root.innerHTML='<header>'+button('exit','‹ Về')+'<strong>Đảo Mây</strong><span class="farmMoney"></span>'+button('guide','?')+'</header>'+
  '<div class="farmLayout"><div class="petHome"><div class="petStage"><canvas tabindex="0" role="button" aria-label="Xem pet"></canvas><div class="eggHome"></div></div><div class="petInfo"></div></div>'+
  '<div class="gardenPage"></div></div><nav>'+tabs.map((label,i)=>button('tab',farmIcon(i)+'<span>'+label+'</span><b hidden></b>',i)).join('')+'</nav>'+
  '<dialog class="farmPopup" aria-labelledby="farmTitle"></dialog><div class="farmNotice" role="status" hidden></div>';
 const $=q=>root.querySelector(q),canvas=$('canvas'),page=$('.gardenPage'),popup=$('.farmPopup');
 let f=gardenState(user.farm),id=f.helper,crop=0,tab=album?3:0,clock,closed=false,appearance='',model;
 const pictures=gallery(page);
 let zone=-1,onlyOwned=false,detail=0,preview=-1,section=3,noticeTimer,scroll=0,day=farmDay(Date.now());
 const simple=lowPower();
 root.classList.toggle('breeze',simple);
 const owned=k=>f.hatched.includes(k);
 const levelOf=k=>owned(k)?petLevel(user,k):0;
 const hasTrip=()=>f.trip||f.hatched.some(k=>levelOf(k)>=2);
 const unlocked=i=>[true,f.harvests>0,f.harvests>=3,true,f.harvests>0||f.hatched.length][i];
 const resize=new ResizeObserver(entries=>{
  model?.resize();
  if(entries.some(e=>e.target===root))fly(altitude,false)
 });
 resize.observe(canvas);resize.observe(root);
 const observer=new MutationObserver(()=>{if(!modal.open||!root.isConnected)dispose()});
 observer.observe(modal,{childList:true,attributes:true,attributeFilter:['open']});
 function dispose(){
  if(closed)return;
  closed=true;clearTimeout(clock);clearTimeout(noticeTimer);observer.disconnect();resize.disconnect();pictures.dispose();pasture?.dispose();model?.dispose()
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
 function guide(first=false){
  const start=!f.hatched.length&&!f.nest;
  const [name,text,image]=first&&start?['Đón Bé Mochi','Ấp trứng miễn phí trong 10 giây. Trong lúc chờ, chạm chậu để gieo cà rốt cho Bé Mochi.',art('egg')]:
   detail?['Nuôi Pet','Chọn cấp để xem trước ngoại hình. Dùng món khoái khẩu để nhận thêm 1 phần so với xay. Phần ăn còn dư sẽ vào kho. Chọn Chăm vườn để dùng kỹ năng của Pet.',art('food')]:
   tab===3&&section===0?['Vườn ấp','Chạm tên Pet để xem điều kiện. Ghép đôi giữ lại cả bố lẫn mẹ. Đón Pet khi đồng hồ đếm xong.',art('egg')]:hints[tab];
  dialog(name,'<p>'+text+'</p>',image,
   button('dismiss',first?'Để sau':'Đóng')+(start?button('lesson','Ấp miễn phí',0,false,'gold'):button('journey','Mốc mở khóa')))
 }
 function persistGuide(){
  if(!f.tutorial&&tend(user,id,'tutorial')){f=user.farm;refresh('farm')}
 }
 popup.addEventListener('cancel',persistGuide);
 function seedList(){
  const seeds=sortedSeeds.filter(i=>crops[i].need<=Math.max(3,f.harvests+4)).map(i=>{
   const {name,seconds,need}=crops[i];
   return button('seed',art(i)+'<b>'+name+'</b><small>'+(need>f.harvests?'Hái '+need+' ô':time(seconds*1000))+'</small>',i,need>f.harvests,i===crop?'gold':'')
  });
  dialog('Chọn hạt giống','<div class="seedBook">'+seeds.join('')+'</div>','',button('dismiss','Đóng'))
 }
 function ingredient(i,n=1){
  const label=art(i)+crops[i].name+' '+f.stock[i]+'/'+n;
  if(f.stock[i]>=n)return '<span>'+label+'</span>';
  const left=crops[i].need-f.harvests;
  return button('grow',label+(left>0?' · Hái thêm '+left+' ô':' · Gieo ›'),i,false,'shortage')
 }
 const needs=uses=>uses.map(([i,n])=>ingredient(i,n)).join('');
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
  $('.eggHome').innerHTML=id?aura(id,evolution(user,id)):'<button data-farm="nursery" data-index="0" aria-label="Mở vườn ấp">'+art('egg')+'</button>';
  const ready=f.nest?button('hatch',timer(f.nest.ready,'Đón pet'),0,false,'gold'):'';
  $('.petInfo').innerHTML=(!id?
   '<b>'+(f.nest?'Đang ấp '+names[eggs[f.nest.index].pet]:'Trứng Mochi')+'</b><small>'+(f.nest?'Trứng vẫn ấp khi bạn rời game.':'Pet đầu tiên · Miễn phí')+'</small>'+
   (ready||button('breed','Ấp trứng · 10s',0,false,'gold')):
   '<div class="choosePet">'+button('inspect',names[id]+' <span>· Cấp '+level+' ›</span>',id)+'</div>'+
   progress(fed,levels[level]||65)+'<small>'+(level===10?'Đã mở đủ kỹ năng':fed+'/'+levels[level]+' · Cấp '+(level+1)+' '+abilities[level])+'</small>'+
   '<div class="farmTools">'+(level===10?button('replant','Tự gieo · '+(f.replant?'Bật':'Tắt')):button('feed',f.food?'Cho ăn · '+Math.min(f.food,levels[level]-fed):f.harvests?'Làm thức ăn':'Về gieo hạt',id,false,'gold'))+(ready||button('homes','Khu Pet ›',homeFor(id)))+'</div>')
 }
 function garden(){
  const level=levelOf(id),count=f.plots.length/3;
  const rows=floors.slice(0,count+(f.harvests?1:0)).map((limit,n)=>{
   const locked=f.harvests<limit;
   const cells=Array.from({length:3},(_,j)=>'<button data-farm="plot" data-index="'+(n*3+j)+'"><i></i><b></b><span></span></button>').join('');
   const title=(n+1)+' · '+terraces[n][0]+(f.improved.includes(n)?' ✦':'');
   return '<section class="cloudRow'+(locked?' sleeping':'')+'" data-floor="'+n+'">'+
    button('floor',title+(locked?' · Hái '+f.harvests+'/'+limit:' ›'),n,false,'floorName')+(locked?'':cells)+'</section>'
  }).reverse();
  const stops=count>1?'<div class="lift" aria-label="Chọn tầng"><span>↑</span>'+
   floors.slice(0,count+1).map((limit,n)=>button('lift',n+1,n,limit>f.harvests,'stop')).reverse().join('')+'</div>':'';
  const skills=(level>=3?button('water','Tưới'):'')+(level>=4?button('plantAll','Gieo hết',0,!f.plots.includes(null)):'')+
   (level>=5?button('collect','Thu hết',0,false,'gold'):'');
  const stock=f.harvests?button('tab',farmIcon(8)+'Kho '+stored(f)+'/'+capacity(f),1):'';
  const goal=f.harvests<6?'Mở tầng 2 · '+f.harvests+'/6':'Hái '+f.harvests+' ô';
  return '<div class="weather" aria-hidden="true"></div><div class="flight'+(stops?'':' meadow')+'"><div class="grove" tabindex="0" aria-label="Các tầng mây">'+rows.join('')+'</div>'+stops+'</div>'+
   '<div class="gardenDock">'+'<div class="nextStep" role="status"></div>'+
   '<div class="farmTools">'+button('seeds',art(crop)+'<span>'+crops[crop].name+' ▾<small>Đổi giống</small></span>',0,false,'seedPick')+stock+
   button('journey','<span>'+goal+'<small>Hành trình ›</small></span>')+'</div>'+
   (skills?'<div class="farmTools skills">'+skills+'</div>':'')+'</div>'
 }
 function starterTip(ripe,now){
  if(f.nest?.ready<=now)return 'Trứng nở rồi! Chạm Đón Pet để về đảo.';
  if(ripe)return stored(f)>=capacity(f)?'Kho đầy · Mở Kho để chế biến hoặc giao hàng.':ripe+' chậu chín · Chạm hoặc kéo ngang để hái.';
  if(f.harvests>=6){
   if(f.queue.some(j=>j.ready<=now))return 'Xưởng đã làm xong · Mở Xưởng để lấy món.';
   const next=f.plots.filter(Boolean).sort((a,b)=>a.ready-b.ready)[0];
   if(next)return crops[next.crop].name+' sắp chín · '+time(next.ready-now);
   return 'Chọn giống rồi chạm vào chậu trống để gieo.'
  }
  if(!f.plots.some(Boolean))return 'Chạm chậu hoặc kéo ngang để gieo '+crops[crop].name.toLowerCase()+'.';
  if(!f.harvests)return 'Cây đang lớn. Hái lần đầu để mở Xưởng.';
  if(!id&&!f.nest)return 'Ấp trứng miễn phí để đón Bé Mochi.';
  if(f.harvests<3)return 'Hái thêm '+(3-f.harvests)+' ô để mở Giao hàng.';
  return 'Hái thêm '+(6-f.harvests)+' ô để lên Đồi Hoa Đào.'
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
  const sky=$('.weather');
  if(sky&&sky.dataset.level!==String(n)){
   sky.dataset.level=n;
   const count=(simple?3:6)*(n+1);
   sky.innerHTML='<div class="aurora"></div><div class="moon"></div>'+Array.from({length:count},(_,i)=>
    '<i style="--x:'+((i*47+5)%99)+'%;--y:'+((i*23+7)%96)+'%;--wait:-'+((i*71)%130)/10+'s;--rate:'+(7+(i%7))+'s;--size:'+(5+i%6)+'px"></i>'
   ).join('')+(n===4?'<b></b><b></b><b></b>':'')
  }
  for(const b of root.querySelectorAll('.stop'))b.setAttribute('aria-current',String(+b.dataset.index===n))
 }
 function mountGarden(){
  root.classList.remove('shower');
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
   const plot=e.target.closest('[data-farm=plot]');
   dragged=false;
   swipe={id:e.pointerId,x:e.clientX,y:e.clientY,from:altitude,plot}
  };
  const unmark=()=>flight.querySelectorAll('.swept').forEach(el=>el.classList.remove('swept'));
  function sweepTo(x){
   const cells=[...swipe.plot.parentNode.querySelectorAll('[data-farm=plot]')];
   const a=cells.indexOf(swipe.plot);
   const b=cells.reduce((best,el,i)=>{
    const box=el.getBoundingClientRect();
    return x>=box.left-.03*box.width?i:best
   },0);
   cells.forEach((el,i)=>el.classList.toggle('swept',(i-a)*(i-b)<=0&&el.dataset.phase===swipe.plot.dataset.phase));
   return +cells[b].dataset.index
  }
  flight.onpointermove=e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   const dx=Math.abs(swipe.x-e.clientX),dy=Math.abs(swipe.y-e.clientY);
   if(!dragged){
    if(Math.max(dx,dy)<10)return;
    swipe.horizontal=swipe.plot&&dx>dy;
    dragged=true;flight.setPointerCapture(e.pointerId)
   }
   if(swipe.horizontal)sweepTo(e.clientX)
  };
  flight.onpointercancel=()=>{unmark();swipe=null};
  flight.onpointerup=e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   if(swipe.horizontal){
    const from=+swipe.plot.dataset.index,to=sweepTo(e.clientX);
    unmark();swipe=null;execute('plot',from,to);return
   }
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
  dialog('Hành trình lên mây',goals.map(([goal,label])=>'<div class="unlockLine"><b>'+(goal<=f.harvests?'✓':goal+' ô')+'</b>'+label+'</div>').join(''),'',button('dismiss','Về vườn')+(unlocked(4)?button('toQuests','Nhiệm vụ',0,false,'gold'):''))
 }
 function workshop(){
  const max=3+f.oven;
  return '<h3>Lò bánh · '+f.queue.length+'/'+max+'</h3>'+
   (f.queue.length?'<div class="jobLine">'+f.queue.map(q=>'<span>'+recipes[q.index].name+' '+timer(q.ready,'Xong')+'</span>').join('')+button('take','Nhận món',0,false,'gold')+'</div>':'')+
   '<h3>Kho · '+stored(f)+'/'+capacity(f)+' · '+f.food+' phần ăn</h3><p>Xay 1 nông sản để có thức ăn ngay.</p>'+
   '<div class="farmStock">'+sortedSeeds.filter(i=>crops[i].need<=f.harvests||f.stock[i]).map(i=>button('mill',art(i)+'<span>'+crops[i].name+' × '+f.stock[i]+'<small>Xay · +'+crops[i].food+' phần</small></span>',i,!f.stock[i])).join('')+'</div>'+
   '<h3>Công thức</h3>'+recipes.map(({name,uses,food,seconds,need},i)=>need>f.harvests?'':'<article><div><b>'+name+' · '+Math.ceil(seconds*(levelOf(id)>=8?.75:1))+'s</b><div class="uses">'+needs(uses)+'</div></div>'+button('cook',need>f.harvests?'Hái '+need+' ô':'Nấu +'+food+' phần',i,need>f.harvests||!enough(f,uses)||f.queue.length===max)+'</article>').join('')
 }
 function market(){
  if(f.harvests<3)return '<div class="lockedPort">'+farmIcon(2)+'<h3>Chuyến hàng đầu tiên</h3><p>Hái thêm '+(3-f.harvests)+' ô để mở bến giao hàng và nâng cấp kho, lò.</p>'+progress(f.harvests,3)+button('tab','Về gieo hạt',0,false,'gold')+'</div>';
  return '<h3>Bến khinh khí cầu</h3><p>Đã giao '+f.delivered+' đơn. Giao nông sản để kiếm sao, nâng công trình và ấp trứng.</p>'+
   orders(f).map(([name,uses,stars],i)=>'<article><div><b>'+name+'</b><div class="uses">'+needs(uses)+'</div></div>'+button('deliver','Giao +'+stars+' ★',i,!enough(f,uses))+'</article>').join('')+
   '<h3>Nâng công trình</h3>'+[['upgrade','Kho · '+capacity(f)+' chỗ','+12 chỗ',f.barn,6,costOfBarn(f)],['oven','Lò · '+(3+f.oven)+' món','+1 ô chờ',f.oven,3,costOfOven(f)]].map(([op,name,desc,value,max,cost])=>
    '<article><div><b>'+name+'</b><p>Cấp '+(value+1)+' · '+(value<max?desc:'Tối đa')+'</p></div>'+button(op,value===max?'Tối đa':'Nâng · '+cost+' ★',0,value>=max||f.stars<cost)+'</article>').join('')
 }
 function eggInfo(e){
  return (e.need?'Hái '+Math.min(e.need,f.harvests)+'/'+e.need+' ô':'Trứng đầu tiên')+(e.parents.length?' · '+e.parents.map(p=>names[p]+(owned(p)?' C'+levelOf(p)+'/'+e.level:' (cần cấp '+e.level+')')).join(' + '):'')+' · '+time(e.seconds*1000)
 }
 function portrait(k){
  const grade=owned(k)?evolution(user,k):0;
  return '<canvas class="resident" aria-hidden="true" width="100" height="100" data-portrait="'+k+'-'+grade+'"></canvas>'
 }
 const placeStyle=i=>' style="--left:'+(i%2*100)+'%;--top:'+(i>1?100:0)+'%" data-land="'+i+'"';
 const petState=k=>owned(k)?(f.awakened.includes(k)?'✦ Thức tỉnh':'Cấp '+levelOf(k)):
  f.nest?.index===k-1?timer(f.nest.ready,'Đón pet'):canBreed(f,eggs[k-1])?'Có thể ấp':'Chưa nở';
 const incubate=(e,i)=>button('breed',f.nest?'Đang ấp':e.stars?'Ấp · '+e.stars+' ★':'Ấp miễn phí',i,!canBreed(f,e),'gold');
 function upgradeIsland(){
  const {rank,cost,canUpgrade,stars}=islandStatus(f,zone);
  const bonus=rank===1?'Mở đèn dẫn đường.':('Đang tích '+(rank-1)+' sao mỗi 30 phút, tối đa '+12*(rank-1)+' sao.');
  dialog(habitats[zone].name+' · Cấp '+rank,'<p>'+bonus+'</p>'+
   (cost?'<p>Cần '+(rank+1)+' Pet đã nở trong khu và '+cost+' sao. Lên cấp '+(rank+1)+' nhận '+rank+' sao mỗi 30 phút, kể cả khi rời game. Sao đang có sẽ tự thu khi nâng cấp.</p>':'<p>Đảo đã đạt cấp cao nhất.</p>'),
   farmIcon(3),button('dismiss','Đóng')+(stars?button('pickup','Thu '+stars+' ★',zone,false,'gold'):'')+
   (cost?button('buildIsland','Nâng · '+cost+' ★',zone,!canUpgrade,'gold'):''))
 }
 let zoomed=false,selected=0,moving=false,caring=false,pasture;
 const position={x:.5,y:.5};
 function habitatList(){
  const chart=habitats.map(({name,pets},i)=>{
   const busy=f.homes[i],seen=f.layout[i];
   const income=islandStatus(f,i);
   const star=busy?.id||(pets.includes(id)?id:seen[0])||[3,8,11,12][i];
   return '<button class="isle" data-farm="homes" data-index="'+i+'" data-rank="'+income.rank+'" data-star="'+star+'" data-grade="'+evolution(user,star)+'"'+placeStyle(i)+'>'+
    '<span class="isleName">'+name+' <b>'+seen.length+'/'+pets.length+'</b></span>'+
    (busy?'<span class="postStatus">'+timer(busy.ready,'Nhận quà')+'</span>':income.stars?'<span class="postStatus">+'+income.stars+' ★</span>':'')+'</button>'
  }).join('');
  return '<div class="mapWindow" tabindex="0" aria-label="Bản đồ Đảo Pet"><div class="skyChart'+(zoomed?' zoomed':'')+'">'+skyRoute()+chart+
   button('nursery',farmIcon(5)+'<b>'+(f.nest?timer(f.nest.ready,'Đón Pet'):'Ấp trứng')+'</b>',0,false,'skyNest')+'</div></div>'+
   '<div class="mapHud"><b>'+f.hatched.length+' / '+eggs.length+' loài</b>'+button('zoom',zoomed?'− Thu nhỏ':'＋ Phóng to')+'</div>'
 }
 function feedTools(k){
  const l=levelOf(k),favorite=traits[k].crop;
  if(!l||l===10)return '';
  if(!f.harvests&&!f.food)return button('grow','Gieo cà rốt cho Pet',0,false,'gold');
  const remaining=levels[l]-f.fed[k];
  return '<div class="farmTools">'+button('feed',f.food?'Cho ăn · '+Math.min(f.food,remaining):'Làm thức ăn',k,false,'gold')+
   (f.stock[favorite]?button('treat',art(favorite)+crops[favorite].name+' +'+(crops[favorite].food+1),k):ingredient(favorite))+'</div>'
 }
 function zonePage(){
  const {name,work,pets,crop:seed}=habitats[zone],busy=f.homes[zone];
  const residents=f.layout[zone],k=selected,l=levelOf(k);
  const header='<div class="zoneHeading">'+button('homes','‹ Bản đồ',-1)+'<strong>'+name+'</strong>'+button('homes','Đảo tiếp ›',(zone+1)%habitats.length)+'</div>';
  const slots=residents.length?residents:[k];
  const roaming=slots.map(p=>'<button data-farm="resident" data-index="'+p+'" data-grade="'+evolution(user,p)+'" aria-label="'+names[p]+'" class="wanderer'+(k===p?' chosen':moving?' swapTarget':'')+'">'+
   (k===p?aura(p,evolution(user,p)):'')+'<small>'+(moving?(p===k?'Đã chọn':'Đổi chỗ'):busy?.id===p?work:owned(p)?'Cấp '+levelOf(p):'Xem thử')+'</small></button>').join('');
  const income=islandStatus(f,zone);
  const rewards=residents.length>1?button('island',income.stars?'Thu '+income.stars+' ★':'Đảo cấp '+income.rank+(income.cost?' ↑':''),0,false,'income'):'';
  const view='<div class="clearing" data-rank="'+income.rank+'"'+placeStyle(zone)+'>'+roaming+rewards+
    '<div class="orbit"><button data-view="-.16" aria-label="Thu nhỏ">−</button><button data-view="front">Đặt lại</button><button data-view=".16" aria-label="Phóng to">＋</button></div>'+
    (slots.length>1&&owned(k)?button('arrange',moving?'Hủy đổi':'Đổi chỗ',0,false,'arrange'):'')+'</div>';
  const strip=pets.map(p=>'<button data-farm="resident" aria-label="'+names[p]+'" title="'+names[p]+'" data-index="'+p+'" class="'+(k===p?'chosen ':'')+(owned(p)?'':'wild')+'">'+portrait(p)+(owned(p)?'':'<i>+</i>')+'</button>').join('');
  const prize=({food,stars})=>'+'+stars+' ★ · +'+food+' phần ăn';
  const amount=busy?homeYield(zone,busy.level,busy.id,busy.awakened):homeYield(zone,l,k,f.awakened.includes(k));
  let job='';
  if(busy)job='<article><div><b>'+names[busy.id]+' · '+work+'</b><small>'+prize(amount)+'</small></div>'+button('gather',timer(busy.ready,'Nhận quà'),zone,false,'gold')+'</article>';
  else if(l&&f.harvests)job='<article><div><div class="uses">'+ingredient(seed)+'</div><small>'+prize(amount)+'</small></div>'+button('work',work+'<small>'+time(amount.seconds*1000)+'</small>',k,!f.stock[seed]||crops[seed].need>f.harvests,'gold')+'</article>';
  const egg=eggs[k-1];
  const care=l?progress(f.fed[k],levels[l]||65)+feedTools(k):
   '<p>'+eggInfo(egg)+'</p>'+(f.nest?.index===k-1?button('hatch',timer(f.nest.ready,'Đón Pet'),0,false,'gold'):incubate(egg,k-1));
  const info='<div class="zoneHeading"><div><b>'+names[k]+'</b><small>'+petState(k)+(l&&l<10?' · '+f.fed[k]+'/'+levels[l]+' phần ăn':'')+'</small></div>'+button('inspect','Hồ sơ ›',k)+'</div>';
  const caption=busy?.ready<=Date.now()?'Nhận quà':l?'Chăm sóc':'Xem trứng';
  return header+'<div class="zoneLayout">'+view+
   '<div class="zoneWork"><div class="carePanel">'+info+care+job+'</div><div class="petDock"><div class="residents">'+strip+'</div>'+
   button('care',caring?'Thu gọn':caption,0,false,'gold')+'</div></div></div>'
 }
 function collection(){
  const list=eggs.map(e=>e.pet).filter(k=>!onlyOwned||owned(k));
  const cards=list.map(k=>'<button class="speciesCard" data-farm="inspect" data-index="'+k+'"'+placeStyle(homeFor(k))+'>'+
   portrait(k)+'<b>'+names[k]+'</b><small>'+petState(k)+(k===id?' · Trợ thủ':'')+'</small></button>').join('');
  return '<div class="atlasHeading"><strong>'+f.hatched.length+' / '+eggs.length+' loài</strong>'+button('filter',onlyOwned?'Xem tất cả':'Chỉ xem đã nuôi')+'</div>'+
   (cards?'<div class="speciesGrid">'+cards+'</div>':'<p>Vẫn chưa có Pet nào.</p>'+button('nursery','Ấp trứng đầu tiên',0,false,'gold'))
 }
 function nursery(){
  const active=f.nest?eggs[f.nest.index]:null;
  const menu=[3,1,0,2].filter(i=>i!==2||hasTrip()).map(i=>{
   const label=['Ấp trứng','Sổ Pet','Thám hiểm','Bản đồ'][i];
   const job=i===0?f.nest:i===2?f.trip:null;
   return button('nursery',label+(job?'<small>'+timer(job.ready,i===0?'Đón pet':'Nhận quà')+'</small>':''),i,false,i===section?'gold':'')
  });
  const header='<div class="farmTools nurseryTabs">'+menu.join('')+'</div>';
  if(section===3)return header+(zone<0?habitatList():zonePage());
  if(section===1)return header+collection();
  if(section===2)return header+
   '<div class="atlasHeading"><strong>Thám hiểm</strong>'+button('nursery','Đổi trợ thủ ›',1)+'</div>'+
   (f.trip?'<article><div><b>'+names[f.trip.id]+'</b><p>'+routes[f.trip.index].name+'</p></div>'+button('return',timer(f.trip.ready,'Nhận quà'))+'</article>':
    id?'<div class="localPet">'+button('inspect',portrait(id)+'<span>'+names[id]+' · Cấp '+levelOf(id)+'<small>Đi xa vẫn giúp bạn chăm vườn.</small></span>',id)+'</div>':'<p>Ấp một Pet và nuôi đến cấp 2 để đi thám hiểm.</p>')+
   routes.map((r,i)=>'<article><div><b>'+r.name+' · '+time(r.seconds*1000)+'</b><p>Cấp '+r.level+' · '+(r.stars+Math.floor(levelOf(id)/2))+' ★ và '+r.food+' phần ăn</p></div>'+button('travel','Lên đường',i,!!f.trip||levelOf(id)<r.level)+'</article>').join('');
  return header+(active?'<article class="nest">'+art('egg')+'<b>'+names[active.pet]+'</b>'+button('hatch',timer(f.nest.ready,'Đón pet'))+'</article>':'')+
   (f.hatched.length===eggs.length?'<h3>Đã đón đủ '+eggs.length+' loài!</h3>'+button('nursery','Mở Sổ Pet',1,false,'gold'):
   '<p>Hái thêm cây để mở trứng mới. Xem tất cả trong Sổ Pet.</p><div class="eggCatalog">'+
   eggs.filter(e=>!owned(e.pet)&&e!==active&&e.need<=Math.max(2,f.harvests+3)).sort((a,b)=>Number(canBreed(f,b))-Number(canBreed(f,a))||a.need-b.need).map(e=>'<div class="localPet">'+button('inspect',portrait(e.pet)+'<span>'+names[e.pet]+' ›<small>'+eggInfo(e)+'</small></span>',e.pet)+incubate(e,e.pet-1)+'</div>').join('')+'</div>')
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
 const gift=(k,grade)=>talent(k,Math.min(grade+1,10),grade===10);
 function specialty(k,grade){
  const {stat,value,tier,name}=gift(k,grade);
  if(!tier)return 'Mở '+traits[k].bud+' ở cấp '+traits[k].start;
  return name+' · '+(stat==='speed'?'Giảm '+value+'% thời gian':'+'+value+(stat==='stars'?' sao':' phần ăn'))
 }
 function showPet(){
  const k=detail,level=levelOf(k),real=evolution(user,k),e=eggs[k-1],fed=f.fed[k]||0;
  const shown=preview<0?real:preview,awakened=real===10;
  const {start,peak,crop:favorite}=traits[k];
  const land=homeFor(k);
  $('.petStage').style.setProperty('--left',land%2*100+'%');
  $('.petStage').style.setProperty('--top',land>1?'100%':'0%');
  const ascend='<div class="ascend"><b>✦ '+(awakened?'Đã thức tỉnh':'Thức tỉnh · Cấp 10')+'</b><small>'+specialty(k,10)+' khi làm việc. Thêm 2 phần ăn mỗi chậu khi chăm vườn.</small>'+
   (awakened?'':'<div class="uses">'+needs([[5,2],[8,1]])+'</div>'+button('confirmAwaken','Thức tỉnh · '+awakenCost+' ★',k,level!==10||f.stars<awakenCost||!enough(f,[[5,2],[8,1]]),'gold'))+'</div>';
  display(k,shown);
  $('.eggHome').innerHTML=aura(k,shown);
  const sample=shown!==real||!level;
  const rank=shown===10?'✦ Thức tỉnh':'Cấp '+(shown+1);
  $('.petInfo').innerHTML='<div class="choosePet">'+button('prev','‹')+'<b>'+names[k]+'</b>'+button('next','›')+'</div>'+
   '<div class="farmTools stages">'+[0,start-1,peak-1,9,10].map(g=>button('preview',g===10?'✦':'Cấp '+(g+1),g,false,shown===g?'gold':'')).join('')+'</div>'+
   '<div class="evoCaption">'+(sample?'Xem thử · ':'')+rank+' · '+gift(k,shown).name+'</div>';
  const access=level?'<div class="atlasHeading"><b>Cấp '+level+(awakened?' ✦':'')+'</b><span>'+(level===10?'Tối đa':fed+' / '+levels[level]+' phần ăn')+'</span></div>'+progress(fed,levels[level]||65)+feedTools(k)+
   '<div class="farmTools">'+button('helper',id===k?'Đang chăm vườn':'Chăm vườn',k,id===k)+button('equip',user.look[32]===k?'Nghỉ ngơi':'Đi cùng',k)+'</div>':
   '<h3>Điều kiện ấp</h3><p>'+eggInfo(e)+'</p>'+(f.nest?.index===k-1?button('hatch',timer(f.nest.ready,'Đón pet'),0,false,'gold'):incubate(e,k-1));
  const talentLink='<div class="homeLink">'+button('homes',habitats[homeFor(k)].name+' ›<small>'+specialty(k,shown)+(sample?' (xem thử)':'')+'</small>',homeFor(k))+'</div>';
  const skills=abilities.map((skill,i)=>{
   const milestone=[start,peak].includes(i+1);
   return button('preview','<b>'+(i<level?'✓ ':'')+'Cấp '+(i+1)+'</b><span>'+skill+(milestone?'<small>'+specialty(k,i)+'</small>':'')+'</span>',i,false,'skillRow'+(i<level?' earned':'')+(shown===i?' current':''))
  });
  page.innerHTML='<div class="farmTools">'+button('back','‹ Trở về')+(level?button('pet','Vuốt ve')+button('play','Chơi đùa'):'<span>Kéo để xoay Pet</span>')+'</div>'+
   access+talentLink+'<p class="favorite">'+art(favorite)+' Khoái khẩu · '+crops[favorite].name+' × '+f.stock[favorite]+' trong kho</p>'+
   (level>=8?ascend:'')+'<h3>Chạm cấp để xem thử</h3>'+skills.join('')
 }
 function render(reset=false){
  const focus=page.contains(document.activeElement)?document.activeElement:null;
  const top=reset?0:page.scrollTop,field=tab===0&&!detail;
  const old=$('.grove');
  if(old)offset=Math.max(0,old.scrollHeight-old.clientHeight-old.scrollTop);
  root.classList.toggle('petDetail',!!detail);
  const atlas=!detail&&tab===3;
  root.classList.toggle('atlasMode',atlas);
  root.classList.toggle('mapView',atlas&&section===3&&zone<0);
  root.classList.toggle('atHome',atlas&&section===3&&zone>=0);
  root.classList.toggle('gardening',field);
  root.classList.toggle('caring',caring);
  $('.farmMoney').innerHTML=art('star')+f.stars+art('food')+f.food;
  $('header strong').textContent=detail?'Xem Pet':atlas?'Đảo Pet':'Đảo Mây';
  for(const b of root.querySelectorAll('nav button')){
   const i=+b.dataset.index;
   b.hidden=!unlocked(i);b.setAttribute('aria-pressed',String(i===tab))
  }
  page.classList.toggle('field',field);
  if(detail)showPet();
  else{
   if(!atlas)companion();
   const banner=field||atlas?'':'<div class="farmBanner">'+farmIcon(tab)+'<strong>'+['','Xưởng bánh','Bến giao hàng','Đảo pet','Sổ nhiệm vụ'][tab]+'</strong></div>';
   const content=banner+[garden,workshop,market,nursery,quests][tab]();
   if(atlas&&zone>=0&&page.querySelector('.clearing')){
    const draft=document.createElement('template');draft.innerHTML=content;
    const next=draft.content.querySelector('.clearing'),old=page.querySelector('.clearing');
    // Keep the canvas and orbit gesture handlers alive during care and feeding.
    if(next&&next.dataset.land===old.dataset.land){
     const canvas=old.querySelector('.livePets');
     old.dataset.rank=next.dataset.rank;
     old.replaceChildren(...(canvas?[canvas]:[]),...next.childNodes);
     page.querySelector('.zoneWork').replaceWith(draft.content.querySelector('.zoneWork'))
    }else page.replaceChildren(draft.content)
   }else page.innerHTML=content;
   if(field)mountGarden();
   if($('.mapWindow'))mountMap($('.mapWindow'),position)
  }
  page.scrollTop=top;
  const clearing=$('.clearing');
  const map=$('.skyChart');
  if(clearing||map)pasture??=habitatScene();
  pasture?.show(clearing,selected,moving,map);
  if(!reset&&focus?.dataset.farm){
   const replacement=[...page.querySelectorAll('button[data-farm]')].find(el=>el.dataset.farm===focus.dataset.farm&&el.dataset.index===focus.dataset.index&&el.classList.contains('wanderer')===focus.classList.contains('wanderer'));
   replacement?.focus({preventScroll:true})
  }
  if(clearing){
   const strip=$('.residents'),chosen=strip.querySelector('.chosen');
   if(chosen)strip.scrollLeft=chosen.offsetLeft-strip.offsetLeft-(strip.clientWidth-chosen.offsetWidth)/2
  }
  pictures.update();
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
   if(p&&ms>0){
    const age=1-ms/(crops[p.crop].seconds*(Math.floor(i/3)===1?800:1000));
    el.dataset.growth=age<.28?'shoot':age<.68?'leaves':'fruit';
    el.style.setProperty('--sprout',Math.max(.47,age))
   }
   if(el.dataset.phase!==phase){
    el.dataset.phase=phase;el.disabled=phase==='growing';
    el.querySelector('b').innerHTML=!p?'＋':(ms>0?'<i class="shoot"></i>':'')+art(p.crop);
    el.setAttribute('aria-label','Chậu '+(i+1)+(p?' · '+crops[p.crop].name:'')+' · '+(phase==='ripe'?'Thu hoạch':!p?'Gieo hạt':'Đang lớn'))
   }
   const label=!p?'Gieo hạt':ms<=0?'Thu hoạch':(p.watered?'✓ ':'')+time(ms);
   if(el.lastChild.textContent!==label)el.lastChild.textContent=label;
   if(ms>0&&!p.watered)water=true
  }
  if($('.grove')){
   const tip=$('.nextStep'),sprinkler=$('[data-farm=water]'),all=$('[data-farm=collect]');
   if(tip)tip.textContent=starterTip(ripe,now);
   if(sprinkler)sprinkler.disabled=!water;
   if(all)all.disabled=!ripe
  }
  for(const el of root.querySelectorAll('[data-until]')){
   const ms=+el.dataset.until-now;
   el.textContent=ms>0?time(ms):el.dataset.done;
   if(el.parentElement.matches('button'))el.parentElement.disabled=ms>0
  }
  if($('[data-farm=take]'))$('[data-farm=take]').disabled=f.queue[0].ready>now;
  for(const b of root.querySelectorAll('.stop')){
   const i=+b.dataset.index;
   const ready=f.plots.slice(i*3,i*3+3).filter(p=>p&&p.ready<=now).length;
   b.classList.toggle('hasRipe',ready>0);
   b.dataset.ripe=ready;
   b.setAttribute('aria-label',terraces[i][0]+(ready?' · '+ready+' chậu chín':''))
  }
  const prizes=tasks(f,now).filter(t=>!t.claimed&&t.value===t.goal).length;
  const income=f.lodges.reduce((sum,_,i)=>sum+Number(islandStatus(f,i,now).stars>0),0);
  const collect=$('.income');
  if(collect&&islandStatus(f,zone,now).stars)collect.textContent='Thu '+islandStatus(f,zone,now).stars+' ★';
  const counters=[ripe,f.queue.filter(j=>j.ready<=now).length,0,income+[f.trip,f.nest,...f.homes].filter(j=>j&&j.ready<=now).length,prizes];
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
  if(op==='journey'){if(popup.open)persistGuide();journey();return}
  if(op==='toQuests'){popup.close();go(4);return}
  if(op==='confirmAwaken'){
   dialog('Thức tỉnh '+names[n],'Dùng '+awakenCost+' sao, 2 thanh long và 1 hướng dương để thức tỉnh vĩnh viễn.',farmIcon(3),button('dismiss','Để sau')+button('awaken','Thức tỉnh',n,false,'gold'));return
  }
  if(op==='exit'){dispose();exit();return}
  if(op==='guide'){guide();return}
  if(op==='dismiss'){popup.close();persistGuide();return}
  if(op==='lesson'){
   popup.close();persistGuide();go(0);
   if(f.nest||f.hatched.length)return;
   op='breed';n=0
  }
  if(op==='tab'){
   if(n===3){
    zone=-1;
    section=f.nest?.ready<=Date.now()?0:f.trip?.ready<=Date.now()?2:3
   }
   go(n);return
  }
  if(op==='care'){caring=!caring;moving=false;render();return}
  if(op==='island'){upgradeIsland();return}
  if(op==='zoom'){zoomed=!zoomed;render();return}
  if(op==='arrange'){
   if(!owned(selected)){notice('Chỉ đổi chỗ được Pet đã nở.');return}
   caring=false;moving=!moving;render();
   if(moving)notice('Chọn một Pet khác để đổi chỗ với '+names[selected]+'.');
   return
  }
  if(op==='resident'){
   if(moving){
    if(n===selected||!owned(n)){notice('Chọn một Pet khác đã nở trong khu.');return}
    if(!tend(user,selected,'swap',n)){notice('Chưa thể đổi chỗ, hãy chọn Pet đã nở trong đảo.');return}
    f=user.farm;refresh('farm')
    moving=false;render();return
   }
   if(selected===n&&caring){
    if(!owned(n)){focus(n);return}
    pasture.react(n,'play');voice('play',n);notice(petLine(n));return
   }
   caring=true;selected=n;
   if(owned(n))voice('greet',n);
   render();pasture.react(n);return
  }
  if(op==='filter'){onlyOwned=!onlyOwned;render(true);return}
  if(op==='grow'){
   if(crops[n].need>f.harvests){
    notice('Hái thêm '+(crops[n].need-f.harvests)+' ô để mở '+crops[n].name+'.');return
   }
   crop=n;go(0);
   const pot=f.plots.indexOf(null);
   if(pot>=0)fly(Math.floor(pot/3));
   notice('Đã chọn '+crops[n].name+(pot>=0?'. Chạm chậu trống để gieo.':'. Hãy thu hoạch để có chậu trống.'));
   return
  }
  if(op==='homes'){
   caring=false;moving=false;section=3;zone=n;
   if(zone>=0){
    const pets=habitats[zone].pets;
    selected=pets.includes(detail)?detail:f.homes[n]?.id||(pets.includes(id)?id:f.layout[n][0]||pets[0])
   }
   go(3);return
  }
  if(op==='nursery'){section=n;zone=-1;go(3);return}
  if(op==='seeds'){seedList();return}
  if(op==='seed'){crop=n;popup.close();render();return}
  if(op==='inspect'){if(owned(n))voice('greet',n);else tone('inspect');focus(n);return}
  if(op==='back'){if(tab===3&&section===3&&zone>=0)selected=detail;detail=0;render(true);page.scrollTop=scroll;return}
  if(op==='preview'){preview=n;render();return}
  if(op==='next'||op==='prev'){
   const group=tab===3&&section===3&&zone>=0?habitats[zone].pets:
    tab===3&&section===1&&onlyOwned?eggs.map(egg=>egg.pet).filter(owned):eggs.map(egg=>egg.pet);
   focus(group[(group.indexOf(detail)+(op==='next'?1:-1)+group.length)%group.length]);return
  }
  if(op==='pet'||op==='play'){interact(op);return}
  if(op==='equip'&&owned(n)){
   user.look[32]=user.look[32]===n?0:n;voice(user.look[32]?'join':'away',n);refresh();render();notice(user.look[32]?names[n]+' sẽ đi cùng bạn!':'Pet đã về vườn.');return
  }
  if(op==='feed'&&!f.food){
   go(f.harvests?1:0);notice(f.harvests?'Xay nông sản hoặc nấu món để có thức ăn.':'Gieo cà rốt rồi hái sau 15 giây.');return
  }
  execute(op,n)
 };
 function execute(op,n,to=n){
  const feeding=op==='feed'||op==='treat';
  const k=['helper','feed','treat','work','awaken'].includes(op)?n:id,level=levelOf(k),before=f;
  if(op==='work')n=homeFor(k);
  if(!(op==='plot'&&to!==n?sweep(user,k,n,to,crop):tend(user,k,op,n,crop))){
   tone('error');
   if(stored(f)>=capacity(f))notice('Kho đầy. Vào Xưởng để xay hoặc giao hàng nhé!');
   else notice('Chưa đủ điều kiện. Hãy xem lại yêu cầu.');
   return
  }
  f=user.farm;id=f.helper;refresh('farm');
  if(op==='hatch'){
   voice('hatch',id);section=3;zone=homeFor(id);selected=id;moving=false;caring=false;go(3);
   reward('Đã đón '+names[id],'Chạm Pet để cho ăn, chạm lần nữa để chơi đùa. Chạm đất để gọi Pet đến. Kéo để xoay đảo.',art('egg'));return
  }
  if(feeding||op==='awaken')preview=-1;
  if(popup.open)popup.close();
  const higher=f.plots.length>before.plots.length;
  if(feeding)voice(levelOf(k)>level?'level':'feed',k);
  else if(op==='awaken'||op==='work'||op==='helper')voice(op,k);
  else if(op==='gather')voice('home',before.homes[n].id);
  else if(op==='travel'||op==='return')voice(op==='travel'?'trip':'home',op==='travel'?k:before.trip.id);
  else if(higher)tone('gardenUnlock');
  else if(op==='plot')tone(before.plots[n]?'harvest':'sow',before.plots[n]?.crop||0);
  else tone(op==='upgrade'?'barn':op,n);
  render();
  // The 3D viewer is paused while the prize dialog covers it.
  if(op==='awaken'||feeding&&levelOf(k)>level){
   popup.addEventListener('close',()=>{if(!closed){if($('.clearing'))pasture.react(k,'play');else model?.interact('play')}},{once:true})
  }
  if(op==='awaken'){reward(names[k]+' đã thức tỉnh','Hào quang đôi và thêm 2 phần ăn mỗi chậu khi chăm vườn.',farmIcon(3));return}
  if(op==='buildIsland'){reward('Đảo đã lên cấp '+f.lodges[n].rank,'Đèn dẫn đường đã sáng. Quay lại sau 30 phút để thu sao.');return}
  if(op==='improve'){reward('Đã nâng '+terraces[n][0],'Mỗi chậu ở tầng này cho thêm 1 phần ăn.');return}
  if(op==='rain'){root.classList.add('shower');notice('Mưa sao đã làm chín cả vườn!');return}
  if(feeding){
   if(levelOf(k)>level)reward(names[k]+' lên cấp '+levelOf(k),abilities[level]+' · '+specialty(k,level),farmIcon(3));
   else{
    if($('.clearing'))pasture.react(k);else model?.interact('pet');
    notice('Đã ăn '+(f.fed[k]-before.fed[k])+' phần.')
   }
  }else if(op==='pickup'||op==='claim'||op==='return'||op==='take'||op==='gather')reward(op==='return'?'Thám hiểm thành công':'Đã nhận thưởng',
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
   if(!before.harvests)opened.push('Vào Xưởng xay nông sản cho Pet. Mở Nhiệm vụ để nhận sao và thức ăn.');
   if(before.harvests<2&&f.harvests>=2)opened.push('Có thể ấp Mèo cam trong Đảo Pet.');
   if(before.harvests<3&&f.harvests>=3)opened.push('Giao hàng để kiếm sao, nâng kho và lò.');
   if(before.harvests<18&&f.harvests>=18)opened.push('Nâng cấp tầng');
   if(opened.length)reward('Vừa mở khóa',opened.join(' · '),farmIcon(0));
   else notice('Đã hái '+(f.harvests-before.harvests)+' ô · Kho '+stored(f)+'/'+capacity(f))
  }
 };
 render();
 if(!album&&!f.tutorial)guide(true)
}
