// Choosing what to sow: the tray over the dock, the seed book and rare seeds.
import {button,span} from './farm-controls.js?v=abd88f3bfc0c';
import {cropPicture} from './garden-plots.js?v=abd88f3bfc0c';
import {serverNow} from './clock.js?v=abd88f3bfc0c';
import {amount as resource,withIcons} from './resources.js?v=abd88f3bfc0c';
import {cropTag,unseen} from './legend.js?v=abd88f3bfc0c';
import {versus} from './versus.js?v=abd88f3bfc0c';
import {
 cropRanks,crops,cropUpgrade,floors,floorSeeds,freight,gates,growTime,habitats,harvestBonus,homeFor,millRate,orders,points,pointsText,rare,recipes,
 routes,seedCost,seeding,seedPots,seedPrice,seedSwaps,seedTrades,tend,tierOf,visitor,work
} from './farm.js?v=abd88f3bfc0c';
import {pinned} from './garden-guide.js?v=abd88f3bfc0c';
import {glyph,rewardTap} from './scene-ui.js?v=abd88f3bfc0c';
import {art} from './farm-art.js?v=abd88f3bfc0c';
import {petDiet,traits} from './pet-traits.js?v=abd88f3bfc0c';
import {icon,sortedSeeds} from './farm-shared.js?v=abd88f3bfc0c';

export function farmSeeds(app){
 const {ui,user,root,$,page,popup,refresh,tone,names,selectRow,owned,hasTrip,unlocked,newKeeper,notice,dialog,library,nextPlot,plotLabel,missing}=app;
 function cultivar(i){
  const {name,need}=crops[i],rank=ui.f.research[i],plan=cropUpgrade(ui.f,i);
  const uses=recipes.filter(r=>r.uses.some(([c])=>c===i)).map(r=>r.name);
  const locked=ui.f.harvests<need,rare=seedCost(i);
  const gate=locked?pointsText(ui.f,need)+' để mở.':rare?'Mỗi lần gieo tốn '+rare+' hạt hiếm. Đang có '+ui.f.seeds+' hạt. Nhận thêm hạt khi thám hiểm, khảo sát biển hoặc đi tàu từ đơn Lễ hội đèn lồng.':'Gieo miễn phí trên mọi tầng.';
  const more=plan?versus({picture:cropPicture(i),name:cropRanks[rank]},{picture:cropPicture(i),name:cropRanks[plan.rank]},[
    ['Lợi ích',rank?harvestBonus(rank):'Chưa có',harvestBonus(plan.rank)]])+
   '<p class="priceLine">Cần '+cropTag(i,'×'+plan.quantity)+' và '+plan.cost+' sao. Đang có '+cropTag(i,'×'+ui.f.stock[i])+' và '+ui.f.stars+' sao.</p>':'<b>Đã nâng tối đa'+(rank?' · '+harvestBonus(rank):'')+'</b>';
  dialog(name+' · '+cropRanks[rank],'<p>'+(rare?'Giống quý':'Giống thường')+' · '+span(growTime(ui.f,i,nextPlot()))+' · '+plotLabel(nextPlot())+' · Xay '+millRate(crops[i])+'.</p><p><b>Mỗi chậu +'+points(crops[i].points)+' điểm vườn</b> · '+(rare?'Còn đủ hạt cho '+seedPots(ui.f,i)+' chậu':'Hạt không giới hạn')+'</p>'+
   '<p>'+gate+'</p><p>Chế biến thành '+uses.join(', ')+'.</p>'+more,cropPicture(i),
   button('library','Quay lại')+button('grow','Chọn gieo',i,locked||ui.f.seeds<rare)+(plan?button('research','Nâng giống',i,!plan.available,'gold'):'')+button('dismiss','Đóng'))
 }
 function seedBalance(source){
  const gift=floors.some((_,i)=>floorSeeds(ui.f,i));
  return button('seedGuide',resource('seed',ui.f.seeds)+(gift?' · Nhận quà tầng ›':' · Cách nhận ›'),source,false,'seedBalance')
 }
 const seedGift=i=>floorSeeds(ui.f,i)?button('floorSeeds','Tầng '+(i+1)+' · Nhận '+floorSeeds(ui.f,i)+' hạt',i,false,'gold'):'';
 function seedGuide(source){
  ui.seedSource=source;
  const swaps=seedTrades(ui.f,serverNow()),limit=seedSwaps(ui.f);
  const gifts=floors.map((_,i)=>{
   const count=floorSeeds(ui.f,i);
   return count?button('floorSeeds','Tầng '+(i+1)+'<small>Nhận +'+count+'</small>',i):''
  }).join('');
  const trade=!limit?'<p>Mở tầng 3 để đổi nông sản lấy hạt mỗi ngày.</p>':
   '<div class="seedLabel">Đổi lấy 1 hạt<span>'+swaps+'/'+limit+' lượt hôm nay</span></div>'+
   '<div class="seedTrade">'+seedPrice.map(([crop,cost],i)=>{
    const stock=ui.f.stock[crop],lack=cost-stock;
    const state=!swaps?'Hết lượt':lack>0?'Thiếu '+lack:'Đổi ngay';
    return button('tradeSeed',art(crop)+'<span>'+unseen(crops[crop].name+' ')+'× '+cost+'</span><small>Có '+stock+'</small><b>'+state+'</b>',i,!swaps||lack>0)
   }).join('')+'</div>';
  const costs=crops.map(({name},i)=>{
   const price=seedCost(i);
   return price?'<div class="seedCost">'+art(i)+'<span>'+name+' · '+price+' hạt</span><b>'+Math.floor(ui.f.seeds/price)+' chậu</b></div>':''
  }).join('');
  const travel=hasTrip()&&unlocked(3),orders=freight.filter(o=>o.seeds);
  const sourceRow=(icon,title,quantity,info,link='')=>'<details name="seedOrigin"><summary>'+glyph(icon)+title+
   '<b>'+quantity+'</b></summary><p>'+info+'</p>'+link+'</details>';
  const sources=sourceRow('map','Thám hiểm',routes[0].seeds+'–'+routes.at(-1).seeds+' hạt',
   'Cho Pet ăn đến cấp 2, chọn chuyến rồi nhận quà khi Pet về.'+
   routes.map((r,i)=>'<span>'+r.name+' · Cấp '+r.level+'<b>+'+r.seeds+'</b></span>').join(''),
   travel?button('seedTrip','Đi thám hiểm ›'):button('seedHome','Mở Đảo Pet ›',0,!unlocked(3)))+
   sourceRow('collect','Đơn tàu','1–3 hạt','Hoàn thành hai bước của đơn rồi gửi tàu.'+
    orders.map(o=>'<span>'+o.name+' · '+points(o.need)+' điểm vườn<b>+'+o.seeds+'</b></span>').join(''),
    ui.f.harvests>=orders[0].need&&unlocked(2)?button('seedShip','Đến bến tàu ›'):'')+
   sourceRow('plantAll','Cây đột biến','+'+rare.seeds+' hạt','Từ '+points(gates.terrace)+' điểm vườn, thu hoạch cây đột biến để nhận thêm '+rare.seeds+' hạt.')+
   sourceRow('build','Pet làm việc','+1 hạt','Chọn Pet cấp '+work.seedLevel+' trở lên làm việc trên đảo. Nhận thêm 1 hạt khi xong việc.',
    unlocked(3)?button('seedHome','Mở Đảo Pet ›'):'');
  const pages=[
   (gifts?'<div class="seedLabel">Quà tầng mây</div><div class="seedGifts">'+gifts+'</div>':'')+trade+
   (!limit?'<p>Tầng 3, 4, 5 tặng lần lượt '+seeding.gifts.join(', ')+' hạt khi mở lần đầu.</p>':''),
   sources,
   '<p>Giống thường miễn phí. Mỗi chậu giống hiếm dùng số hạt dưới đây.</p><div class="seedLabel">Hạt mỗi chậu<span>Đủ gieo</span></div>'+costs
  ];
  dialog('Hạt giống'+resource('seed',ui.f.seeds,true),
   '<div class="seedGuide"><div class="seedTabs" role="group" aria-label="Hạt giống">'+
   ['Đổi &amp; nhận','Nơi kiếm','Cách dùng'].map((name,i)=>button('seedPage',name,i)).join('')+'</div>'+
   pages.map(page=>'<section hidden>'+page+'</section>').join('')+'</div>',
   '',button('seedBack',source?'Quay lại':'Chọn giống',source,false,'gold'));
  seedPage(limit?0:1)
 }
 function seedPage(index){
  for(const tab of popup.querySelectorAll('.seedTabs button'))tab.setAttribute('aria-pressed',String(+tab.dataset.index===index));
  popup.querySelectorAll('.seedGuide>section').forEach((page,i)=>{page.hidden=i!==index})
 }
 let sowing;
 const openSeeds=()=>sortedSeeds.filter(i=>crops[i].need<=Math.max(3,ui.f.harvests*1.5+10));
 const emptyPots=(from,to)=>ui.f.plots.slice(Math.min(from,to),Math.max(from,to)+1).filter(p=>!p).length;
 // Crops that the pinned plan, the open orders or the visitor still lack.
 function wantedCrops(){
  const now=serverNow(),guest=visitor(ui.f,now),pin=pinned(ui.f,user.farmPin,now);
  const uses=[...(pin?.uses||[]),...(ui.f.harvests<gates.deliver?[]:orders(ui.f).flatMap(o=>o[1])),...(ui.f.harvests<gates.deliver||guest.done?[]:guest.uses)];
  return new Set(uses.filter(([k,n])=>ui.f.stock[k]<n).map(([k])=>k))
 }
 // Only a sort that can run out says how many pots its seeds still cover.
 const seedStock=i=>{
  const pots=seedPots(ui.f,i);
  return pots===Infinity?'':'<em class="seedQty'+(pots?'':' none')+'">'+(pots?'Còn hạt cho '+pots+' chậu':'Hết hạt')+'</em>'
 };
 // Said on a seed while the player is growing it for one pet.
 function petNeed(i){
  if(!owned(ui.homeward))return '';
  const why=traits[ui.homeward].crop===i?'thích':petDiet(ui.homeward).includes(i)?'ăn được':habitats[homeFor(ui.homeward)].crop===i?'cho ca làm':'';
  return why&&'<i class="forPet" title="'+names[ui.homeward]+': '+why+'">'+icon(ui.homeward)+why+'</i>'
 }
 // Past ten minutes a card needs no seconds.
 const growLabel=ms=>span(ms<6e5||ms>=36e5?ms:Math.round(ms/6e4)*6e4);
 function seedTray(){
  const {from,to,seed}=ui.tray,aimed=from>=0,plot=aimed?from:nextPlot(),wanted=wantedCrops();
  const empty=ui.f.plots.filter(p=>!p).length;
  const place=aimed?from===to?plotLabel(from):'Tầng '+(tierOf(ui.f,from)+1)+' · '+emptyPots(from,to)+' chậu':'Còn '+empty+' chậu trống';
  const hand=seed<0?ui.crop:seed,held=crops[hand];
  const cards=openSeeds().map(i=>{
   const {name,need}=crops[i],cost=seedCost(i),locked=need>ui.f.harvests;
   const hint=locked?pointsText(ui.f,need):growLabel(growTime(ui.f,i,plot))+'<br>+'+points(crops[i].points)+' điểm';
   return '<button data-farm="seed" data-index="'+i+'" aria-pressed="'+(i===hand)+'"'+(locked||ui.f.seeds<cost?' disabled':'')+'>'+
    cropPicture(i)+'<b>'+name+'</b> <small>'+hint+'</small>'+(locked?'':seedStock(i))+(locked?'':wanted.has(i)?'<i>Đơn cần</i>':petNeed(i))+'</button>'
  }).join('');
  const about=seed>=0?'<b>Đang cầm '+cropTag(hand)+'</b> Chạm chậu trống để gieo tiếp.':cropTag(hand)+' +'+points(held.points)+' điểm vườn khi hái. '+withIcons(millRate(held).replace('→','xay được'))+'.';
  return '<section class="seedTray" aria-label="Chọn giống để gieo"><div class="trayHead"><b role="status">'+(seed<0?'Chọn hạt giống':'Gieo tiếp')+'<small>'+place+'</small></b>'+
   (ui.f.harvests>=gates.cook?'<button data-farm="seedGuide" data-index="0" aria-label="Hạt hiếm · '+ui.f.seeds+'">'+resource('seed',ui.f.seeds)+'</button>':'')+
   button('dismiss',seed<0?'Hủy':'Xong')+'</div><div class="seedStrip">'+cards+'</div><p class="seedAbout">'+about+'</p></section>'
 }
 function closeTray(){
  if(!ui.tray)return;
  ui.tray=null;sowing=null;syncTray()
 }
 function syncTray(){
  const dock=$('.gardenDock');
  if(ui.tray&&(!dock||!ui.f.plots.includes(null)||ui.tray.seed>=0&&newKeeper()))ui.tray=sowing=null;
  if(ui.tray&&ui.f.plots[ui.tray.from]!==null)ui.tray.from=ui.tray.to=-1;
  for(const el of page.querySelectorAll('[data-farm=plot]')){
   const i=+el.dataset.index;
   el.classList.toggle('aimed',!!ui.tray&&(i-ui.tray.from)*(i-ui.tray.to)<=0&&!ui.f.plots[i])
  }
  const old=dock?.querySelector('.seedTray'),left=old?.querySelector('.seedStrip').scrollLeft,top=old?.querySelector('.seedStrip').scrollTop;
  old?.remove();dock?.classList.toggle('sowing',!!ui.tray);
  if(!ui.tray)return;
  dock.insertAdjacentHTML('beforeend',seedTray());
  const strip=dock.querySelector('.seedStrip');
  if(old){strip.scrollLeft=left;strip.scrollTop=top}
  else strip.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'center'})
 }
 function seedList(op,from,to){
  const all=op==='plantAll',single=!all&&from===to,plot=all?nextPlot():from;
  sowing={op,from,to};
  // The garden stays in view for single pots. Fullscreen has no dock to use.
  if(!all&&!root.classList.contains('focusMap')){ui.tray={from,to,seed:-1};syncTray();app.tick();return}
  const amount=all?ui.f.plots.filter(p=>!p).length:emptyPots(from,to);
  const label=single?plotLabel(plot):(all?'Mọi tầng':'Tầng '+(tierOf(ui.f,from)+1))+' · '+amount+' chậu trống';
  const seeds=openSeeds().map(i=>{
   const {name,need}=crops[i];
   const cost=seedCost(i),qty=cost?Math.min(amount,Math.floor(ui.f.seeds/cost)):amount;
   const price=cost?cost+' hạt/chậu · '+(qty?'Gieo '+qty+'/'+amount:'Thiếu '+(cost-ui.f.seeds)):'Miễn phí';
   const hint=need>ui.f.harvests?pointsText(ui.f,need):span(growTime(ui.f,i,plot))+' · +'+points(crops[i].points)+' điểm · Xay '+millRate(crops[i])+' · '+price;
   return button('seed',cropPicture(i)+'<b>'+name+'</b> <small>'+hint+'</small>'+(need>ui.f.harvests?'':petNeed(i)),i,need>ui.f.harvests||!qty,i===ui.crop?'gold':'')
  });
  dialog('Chọn giống để gieo','<p>'+label+'</p>'+seedBalance(0)+'<div class="seedBook seedOptions">'+seeds.join('')+'</div>','',button('dismiss','Hủy')+(ui.f.harvests>=gates.cook?button('library','Nâng giống'):''))
 }
 // Buttons of this part. Returns true once a tap is dealt with.
 function seedTaps(op,n,b,e){
  if((op==='grow'||op==='cultivar')&&ui.tab===2&&!popup.open){
   const card=b.closest('.orderCard');
   ui.homeward=0;ui.errand={name:card?.dataset.name||'Tàu mây',shipping:ui.shipping}
  }
  if(op==='cultivar'){tone('inspect');cultivar(n);return true}
  if(op==='grow'){
   if(ui.tab===3&&!popup.open&&(ui.caring||ui.detail))ui.homeward=ui.detail||ui.selected;
   popup.close();
   if(b.dataset.pet||'find' in b.dataset){
    const ripe=ui.f.plots.findIndex(p=>p?.crop===n&&p.ready<=serverNow());
    const planted=ripe<0?ui.f.plots.findIndex(p=>p?.crop===n):ripe;
    if(planted>=0){
     ui.crop=n;app.go(0);app.jump(planted);
     notice((ripe<0?'Đang trồng ':'Chạm để hái ')+crops[n].name);return true
    }
   }
   if(crops[n].need>ui.f.harvests){
    notice(pointsText(ui.f,crops[n].need)+' để mở '+crops[n].name+'.');return true
   }
   if(missing(n)){cultivar(n);return true}
   ui.crop=n;
   const pot=ui.f.plots.includes(null)?nextPlot():-1;
   const floor=pot>=0?selectRow(pot):-1;
   app.go(0);if(floor>=0)app.fly(floor);
   if(pot<0)notice('Hết chậu trống');
   else seedList('plot',pot,pot);
   return true
  }
  if(op==='floorSeeds'||op==='tradeSeed'){
   const fromGuide=!!popup.querySelector('.seedGuide');
   if(!tend(user,ui.id,op,n))return true;
   ui.f=user.farm;refresh('farm');tone('reward');rewardTap();
   app.render();
   if(fromGuide)seedGuide(ui.seedSource);else app.floorInfo(n);
   return true
  }
  if(op==='seedGuide'){seedGuide(n);return true}
  if(op==='seedPage'){seedPage(n);return true}
  if(op==='seedBack'){
   if(ui.tray)popup.close();
   else if(n||!sowing)library();
   else seedList(sowing.op,sowing.from,sowing.to);
   return true
  }
  if(op==='seedTrip'||op==='seedShip'||op==='seedHome'){
   popup.close();sowing=null;
   if(op==='seedShip'){ui.shipping=true;app.go(2)}
   else{ui.section=op==='seedTrip'?2:3;ui.zone=-1;app.go(3)}
   return true
  }
  if(op==='seed'&&ui.tray&&!popup.open){
   ui.crop=ui.tray.seed=n;
   if(ui.tray.from>=0)app.execute('plot',ui.tray.from,ui.tray.to,true);
   else{syncTray();app.tick()}
   return true
  }
  if(op==='seed'&&sowing){
   const {op:action,from,to}=sowing;
   sowing=null;popup.close();
   if(action==='plot'&&ui.f.plots[from])return true;
   ui.crop=n;app.execute(action,from,to,true);return true
  }
 }
 return {cultivar,seedBalance,seedGift,seedGuide,closeTray,syncTray,seedList,seedTaps};
}
