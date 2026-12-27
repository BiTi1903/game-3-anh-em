// The barn, oven and press, and the orders and ships their goods leave on.
import {button,span,time,timer} from './farm-controls.js?v=a9c3e841e840';
import {serverNow} from './clock.js?v=a9c3e841e840';
import {amount as resource} from './resources.js?v=a9c3e841e840';
import {cropTag,unseen} from './legend.js?v=a9c3e841e840';
import {arrow,versusRows} from './versus.js?v=a9c3e841e840';
import {
 activePetSkill,capacity,cookSeconds,costOfBarn,costOfOven,crops,enough,fitsLarder,foodTrades,freight,gates,heldFood,larder,millRate,orderGold,orders,
 orderStars,oven,points,pointsText,press,pressCost,pressSeconds,recipes,seedFoodYield,shipments,store,stored,syrupFood,tend,trade,visitor
} from './farm.js?v=a9c3e841e840';
import {exp} from './experience.js?v=a9c3e841e840';
import {lockText} from './journey.js?v=a9c3e841e840';
import {pinned} from './garden-guide.js?v=a9c3e841e840';
import {glyph} from './scene-ui.js?v=a9c3e841e840';
import {art,farmIcon} from './farm-art.js?v=a9c3e841e840';
import {heroExp,progress,sortedSeeds,step} from './farm-shared.js?v=a9c3e841e840';
import {money} from './format.js?v=a9c3e841e840';

export function farmWorkshop(app){
 const {ui,user,page,popup,refresh,tone,levelOf,open,unlocked,lockReason,newKeeper,notice,missing,reserved,reward}=app;
 // Batches chosen for a crop in the mill. Left alone, one tap grinds all it can.
 const batchPick=new Map();
 function ingredient(i,n=1){
  const label=art(i)+'<b>'+unseen(crops[i].name+' ')+ui.f.stock[i]+'/'+n+'</b>';
  if(ui.f.stock[i]>=n)return '<span title="'+crops[i].name+'">'+label+'</span>';
  const left=crops[i].need-ui.f.harvests;
  if(left<=0&&missing(i))return button('cultivar',label+'<small>Thiếu '+missing(i)+' hạt hiếm</small>',i,false,'shortage');
  return button('grow',label+'<small>'+(left>0?pointsText(ui.f,crops[i].need):'Gieo ›')+'</small>',i,false,'shortage')
 }
 const needs=uses=>uses.map(([i,n])=>ingredient(i,n)).join('');
 function stationUpgrade(i){
  const isOven=i===1,rank=isOven?ui.f.oven:ui.f.barn,max=isOven?3:6,cost=isOven?costOfOven(ui.f):costOfBarn(ui.f);
  const rows=isOven?[['Món nấu cùng lúc',oven.slots+rank,oven.slots+rank+1]]:[['Chỗ để nông sản',capacity(ui.f),capacity(ui.f)+store.perBarn],[resource('food','')+' chứa được',larder(ui.f),larder(ui.f)+store.larderBarn]];
  return '<article class="stationRank"><div><b>'+(isOven?'Lò':'Kho')+' cấp '+(rank+1)+(isOven?' · '+ui.f.queue.length+'/'+(oven.slots+rank):'')+(rank===max?' · Cao nhất':' '+arrow+' cấp '+(rank+2))+'</b>'+(rank===max?'':versusRows(rows))+'</div>'+
   (rank===max?'':button(isOven?'oven':'upgrade',ui.f.harvests<gates.deliver?pointsText(ui.f,gates.deliver):'Nâng · '+resource('star',cost),0,ui.f.harvests<gates.deliver||ui.f.stars<cost))+'</article>'
 }
 function pantry(){
  const dishes=ui.f.goods.map((v,i)=>v?button('serve',recipes[i].name+' × '+v+'<small>Đổi lấy '+recipes[i].food+' phần ăn</small>',i,!fitsLarder(ui.f,recipes[i].food)):'').join('');
  return dishes?'<h3>Thành phẩm</h3><div class="farmStock">'+dishes+'</div>'+button('dispatch','Gửi tàu ›'):''
 }
 function pinButton(kind,i){
  const pin=pinned(ui.f,user.farmPin);
  const marked=pin?.kind===kind&&pin.index===i;
  const label=(marked?'Bỏ ghim':'Ghim')+(kind==='recipe'?' '+recipes[i].name:' đơn');
  return '<button data-farm="'+(kind==='recipe'?'pinRecipe':'pinOrder')+'" data-index="'+i+'" class="farmPin" aria-pressed="'+marked+'" aria-label="'+label+'" title="'+label+'">'+glyph('flag')+'<span>'+(marked?'Bỏ ghim':'Ghim')+'</span></button>'
 }
 const stepper=(i,n,most)=>step('millLess',i,'−','Bớt một mẻ',n<2)+
  button('millAll','Xay '+n+' mẻ<small>+'+n*crops[i].food+' phần ăn</small>',i)+
  step('millMore',i,'+','Thêm một mẻ',n>=most);
 function workshop(){
  if(ui.f.harvests&&ui.f.harvests<gates.cook&&newKeeper()&&stored(ui.f)===ui.f.stock[0]&&!ui.f.queue.length&&!ui.f.goods.some(Boolean)){
   const action=ui.f.stock[0]?button('tab','Đến Đảo Pet',3,false,'gold')+(ui.f.stock[0]<crops[0].mill?'':button('mill','Xay cám',0)):
    button('tab','Về trồng cây',0,false,'gold');
   return '<section class="firstMill"><h2>Xưởng cám</h2><div class="lessonPath">'+art(0)+'<b>›</b>'+farmIcon(1)+'<b>›</b>'+art('food')+'</div>'+action+
    '<p class="workHint">'+pointsText(ui.f,gates.cook)+' để mở Công thức</p></section>'
  }
  const max=oven.slots+ui.f.oven;
  const bar=ui.f.harvests<gates.cook?'<p class="workHint">'+pointsText(ui.f,gates.cook)+' để mở Công thức</p>':
   '<div class="farmTools bench segments">'+['Kho','Công thức','Máy ép'].map((name,i)=>button('bench',name,i,false,ui.bench===i?'gold':'')).join('')+'</div>';
  const queue=ui.f.queue.length?'<div class="jobLine">'+ui.f.queue.map(q=>'<span>'+recipes[q.index].name+' '+timer(q.ready,'Xong')+'</span>').join('')+button('take','Nhận món',0,false,'gold')+'</div>':'';
  if(ui.bench===2)return bar+'<h3>Xưởng mật dâu</h3><p class="recipeLine">'+cropTag(1)+' + '+cropTag(0)+' → '+syrupFood+' phần ăn và '+resource('honey',1)+'</p>'+
   (!ui.f.pressBuilt?button('millBuild',ui.f.harvests<gates.press?'Xây ở '+points(gates.press)+' điểm vườn':'Xây máy ép '+resource('star',press.build),0,ui.f.harvests<gates.press||ui.f.stars<press.build,'gold'):
   '<article class="stationRank"><div><b>Máy ép · Cấp '+(ui.f.pressRank+1)+(pressCost(ui.f)?' '+arrow+' cấp '+(ui.f.pressRank+2):' · Cao nhất')+'</b>'+(pressCost(ui.f)?versusRows([['Mỗi mẻ',span(pressSeconds(ui.f)*1000),span(pressSeconds({...ui.f,pressRank:ui.f.pressRank+1})*1000)],['Nước cốt mỗi mẻ',press.juice[ui.f.pressRank],press.juice[ui.f.pressRank+1]]]):'<p>'+span(pressSeconds(ui.f)*1000)+' · '+press.juice[ui.f.pressRank]+' nước cốt mỗi mẻ</p>')+'</div>'+
    (pressCost(ui.f)?button('pressUpgrade','Nâng · '+resource('star',pressCost(ui.f)),ui.f.pressRank+1,!!ui.f.press||ui.f.stars<pressCost(ui.f)):'Tối đa')+'</article>'+
   '<article>'+ingredient(1,press.berries)+(ui.f.press?button('bottle',timer(ui.f.press,'Nhận nước cốt'),0,false,'gold'):button('press','Ép · '+span(pressSeconds(ui.f)*1000),0,ui.f.stock[1]<press.berries))+'</article>'+
   '<article><div>Nước cốt '+ui.f.pulp+'/1 · '+ingredient(0,press.carrots)+'</div>'+button('syrup','Nấu mật',0,!ui.f.pulp||ui.f.stock[0]<press.carrots)+'</article><p>Còn '+resource('honey',ui.f.nectar)+' · Cá ăn mật nhận thêm 3 ngọc.</p>');
  if(!ui.bench){
   const pin=pinned(ui.f,user.farmPin),reserved=new Map(pin?.uses);
   const stock=sortedSeeds.filter(i=>ui.f.stock[i]).sort((a,b)=>Number(reserved.has(a))-Number(reserved.has(b)));
   const shown=ui.stockAll?stock:stock.slice(0,6),room=larder(ui.f)-ui.f.food;
   const mills=shown.map(i=>{
    const keep=reserved.get(i)||0,{name,food,mill,unit}=crops[i],most=Math.floor((ui.f.stock[i]-keep)/mill),loads=Math.min(most,Math.floor(room/food));
    return '<article class="stockItem'+(keep?' forOrder':'')+'" title="'+name+'">'+art(i)+'<div><b>'+unseen(name+' ')+'×\u00a0'+ui.f.stock[i]+'</b><small>'+(keep?'Đơn cần '+keep+' · ':'')+(room<food?'Kho phần ăn hết chỗ':most&&loads<2?'Đủ xay '+most+' mẻ':(most?'':'Cần ')+mill+' '+unit+' một mẻ')+'</small></div>'+
     '<div class="stockActs">'+(loads>1?stepper(i,Math.min(loads,batchPick.get(i)??loads),loads):
      button(loads?'millAll':'mill','Xay '+millRate(crops[i]),i,room<food||ui.f.stock[i]<mill))+'</div></article>'
   }).join('');
   const trades='<section class="foodExchange"><h3>Kho phần ăn '+money(ui.f.food)+'/'+money(larder(ui.f))+(room?'':' · Đầy')+'</h3>'+(room?'':'<p class="heldFood">Phần ăn tặng thêm khi hái cây không vào được kho đầy. Các quà khác được giữ lại.</p>')+(heldFood(ui.f)?'<p class="heldFood">'+heldFood(ui.f)+' phần đang chờ. Kho có chỗ là tự vào.</p>':'')+'<div class="farmTools">'+
    foodTrades.map((d,i)=>button('tradeFood','<b>'+d.label+'</b><small>'+d.food+' phần</small>',i,ui.f.food<d.food)).join('')+
    button('seedFood','<b>+'+seedFoodYield+' phần</b><small>1 hạt · Có '+ui.f.seeds+'</small>',0,!ui.f.seeds||room<seedFoodYield)+'</div></section>';
   return bar+queue+'<div class="stockHead"><h3>Kho '+money(stored(ui.f))+'/'+money(capacity(ui.f))+'</h3>'+progress(stored(ui.f),capacity(ui.f))+'</div>'+
    (pin?'<p class="workHint">'+pin.name+' · '+pin.hint+'</p>':'')+
    (stock.length?'<div class="farmStock">'+mills+'</div>':'<p class="workHint">Kho trống · Hái nông sản để xay thành phần ăn.</p>'+button('tab','Về trồng cây',0,false,'gold'))+
    (stock.length>6?button('stockAll',ui.stockAll?'Thu gọn':'Xem thêm '+(stock.length-6)+' loại'):'')+
    pantry()+trades+(ui.f.harvests>=gates.deliver?stationUpgrade(0):'')
  }
  const helperSkill=activePetSkill(ui.f);
  return '<div class="ovenRail">'+bar+(ui.f.harvests>=gates.deliver?stationUpgrade(1):'')+'</div>'+queue+'<div class="recipeGrid">'+recipes.map((recipe,i)=>({...recipe,i})).filter(r=>r.need<=ui.f.harvests)
   .sort((a,b)=>Number(enough(ui.f,b.uses))-Number(enough(ui.f,a.uses)))
   .map((recipe)=>'<article><b>'+recipe.name+' · '+span(cookSeconds(recipe,levelOf(ui.id),helperSkill)*1000)+'</b><div class="uses">'+needs(recipe.uses)+'</div>'+pinButton('recipe',recipe.i)+button('cook',recipe.i?'Làm · Cất kho':'Nấu +'+recipe.food+' phần',recipe.i,!enough(ui.f,recipe.uses)||ui.f.queue.length>=max)+'</article>').join('')+'</div>'
 }
 function dock(){
  if(!open('cargo')&&!ui.f.cargo)return '<p>'+lockText('cargo')+'.</p>';
  if(ui.f.harvests<gates.crate)return '<p>'+pointsText(ui.f,gates.crate)+' để mở Tàu mây.</p>';
  const helperSkill=activePetSkill(ui.f);
  const parcels=shipments.map((pair,i)=>pair.every(k=>recipes[k].need<=ui.f.harvests)?
   '<article><div><b>'+pair.map(k=>recipes[k].name+' × '+ui.f.goods[k]).join(' + ')+'</b><small>Gửi mỗi món 1 · +'+trade.pearls[i]+' ngọc · +'+orderStars(trade.crate[i],helperSkill)+' sao</small></div>'+
   button('crate','Gửi ngay',i,pair.some(k=>!ui.f.goods[k]),'gold')+'</article>':'').join('');
  const current=ui.f.cargo;
  const cards=freight.map((order,i)=>{
   if(current&&current.index!==i)return '';
   const locked=order.need>ui.f.harvests;
   if(locked)return '<p>'+order.name+' · Mở ở '+points(order.need)+' điểm vườn</p>';
   const n=current?.step||0,stage=order.steps[n],waiting=current?.ready>serverNow();
   const active=waiting?n-1:n;
   const label=stage?stage.name+' · '+time(stage.seconds*1000):'Gửi hàng';
   const ready=!stage||enough(ui.f,stage.uses);
   return '<section class="cargoCard"><b>'+order.name+'</b><div class="cargoRoute">'+
    [...order.steps.map(s=>s.name),'Gửi hàng'].map((name,j)=>'<span class="'+(j===active?'current':'')+'">'+(j<active?'✓ ':j+1+'. ')+name+'</span>').join('')+
    '</div>'+(stage?(waiting?'<small>Bước tiếp theo</small>':'')+'<div class="uses">'+needs(stage.uses)+'</div>':'')+
    '<p>'+resource('star',orderStars(order.stars,helperSkill))+' · '+resource('pearl',order.pearls)+(order.seeds?' · '+resource('seed',order.seeds):'')+' · '+resource('coin',trade.boat)+' · '+heroExp(exp.cargo)+'</p>'+
    button('cargo',waiting?timer(current.ready,label):label,i,waiting||!ready,'gold')+'</section>'
  });
  return '<h3>Tàu mây · '+ui.f.cargoCount+' chuyến</h3><p class="cargoHelp">'+(current?'Hàng chờ tại bến khi bạn rời game.':'Chọn một đơn. Mỗi công đoạn chỉ dùng nguyên liệu khi bắt đầu.')+'</p>'+cards.join('')+(parcels?'<h3>Kiện hàng từ lò bánh</h3>'+parcels:'')
 }
 function market(){
  const v=visitor(ui.f,serverNow());
  if(ui.f.harvests<gates.deliver)return '<div class="lockedPort">'+farmIcon(2)+'<h3>Chuyến hàng đầu tiên</h3><p>'+pointsText(ui.f,gates.deliver)+' để mở bến giao hàng và nâng cấp kho, lò.</p>'+progress(ui.f.harvests,gates.deliver)+button('tab','Về gieo hạt',0,false,'gold')+'</div>';
  const bar=ui.f.harvests<gates.crate||!open('cargo')&&!ui.f.cargo?'':'<div class="farmTools segments">'+button('port','Đơn vườn',0,false,!ui.shipping?'gold':'')+
   button('port','Tàu mây'+(ui.f.cargo?' · '+timer(ui.f.cargo.ready,'Sẵn sàng',true):''),1,false,ui.shipping?'gold':'')+'</div>';
  if(ui.shipping&&(open('cargo')||ui.f.cargo))return bar+dock();
  const helperSkill=activePetSkill(ui.f);
  const guestBonus=orderStars(0,helperSkill);
  // Leads to the pot that already grows this crop, or to an empty one.
  const search=k=>'data-farm="'+(missing(k)?'cultivar':'grow')+'" data-find data-index="'+k+'"';
  let first=true;
  function card(name,uses,price,i,guest=false){
   const ok=enough(ui.f,uses),done=guest&&v.done,main=ok&&!done&&first;
   if(main)first=false;
   const goods=uses.map(([k,n])=>{
    const have=ui.f.stock[k],short=have<n,label=crops[k].name+' '+have+'/'+n;
    const content=art(k)+'<span>Có '+have+' · Cần '+n+'</span>';
    return short&&!done?'<button '+search(k)+' title="'+label+'" aria-label="'+label+' · Tìm">'+content+' ›</button>':'<span title="'+label+'">'+content+'</span>'
   }).join('');
   const lack=uses.find(([k,n])=>ui.f.stock[k]<n);
   return '<article class="orderCard'+(ok&&!done?' payable':'')+'"'+(guest?' data-turn="'+i+'"':'')+' data-name="'+name+'"><b>'+name+(guest?'<small>Còn '+timer(v.ready,'Hết giờ')+'</small>':'')+'</b>'+
    (!guest?pinButton('order',i):'')+'<div class="orderGoods">'+goods+'</div><small>'+price+'</small>'+
    (lack&&!done?'<button class="findGoods" '+search(lack[0])+'>Tìm nguyên liệu</button>':button(guest?'customer':'deliver',done?'Đã giao':'Giao',i,done,main?'gold':''))+'</article>'
  }
  return bar+'<div class="orderList">'+card(v.name,v.uses,(guestBonus?resource('star',guestBonus)+' · ':'')+v.gold+' vàng · '+heroExp(exp.guest),v.turn,true)+
   orders(ui.f).map(([name,uses,stars],i)=>card(name,uses,resource('star',orderStars(stars,helperSkill))+' · '+resource('coin',orderGold(stars))+' · '+heroExp(exp.order(stars)),i)).join('')+'</div>'+
   '<details class="pastGoals"><summary>Nâng kho và lò</summary>'+stationUpgrade(0)+stationUpgrade(1)+'</details>'
 }
 // Buttons of this part. Returns true once a tap is dealt with.
 function workshopTaps(op,n,b,e){
  if(op==='dispatch'){ui.shipping=true;app.go(2);return true}
  if(op==='larder'){ui.bench=0;if(unlocked(1))app.go(1);else notice(lockReason(1));return true}
  if(op==='orderBack'){
   const {name,shipping:dock}=ui.errand;
   ui.shipping=dock;app.go(2);
   if(dock)return true;
   const card=Array.from(page.querySelectorAll('.orderCard')).find(el=>el.dataset.name===name);
   if(card)card.scrollIntoView({block:'nearest',inline:'nearest'});
   else notice(name+' không còn chờ nữa. Hàng vẫn còn trong kho.');
   return true
  }
  if(op==='tradeFood'){
   const deal=foodTrades[n];
   if(!tend(user,ui.id,'tradeFood',n)){tone('error');notice('Cần '+deal.food+' phần ăn.');return true}
   ui.f=user.farm;refresh('farm');app.render();tone('reward');notice('Đã đổi '+deal.food+' phần ăn → '+deal.label);return true
  }
  if(op==='serve'||op==='crate'){
   const stars=ui.f.stars;
   if(tend(user,ui.id,op,n)){ui.f=user.farm;refresh('farm');app.render(true);tone('reward');notice(op==='crate'?'Đã giao hàng · +'+trade.pearls[n]+' ngọc · +'+(ui.f.stars-stars)+' sao':'+'+recipes[n].food+' phần ăn')}
   return true
  }
  if(op==='port'){ui.shipping=!!n;app.render(true);return true}
  if(op==='cargo'){
   const step=ui.f.cargo?.step||0,stars=ui.f.stars;
   if(!tend(user,ui.id,'cargo',n,step)){notice('Kiểm tra nguyên liệu và thời gian chờ.');return true}
   ui.f=user.farm;refresh('farm');app.render(true);tone('reward');
   const order=freight[n];
   if(ui.f.cargo)notice(order.steps[step].name+' · '+time(order.steps[step].seconds*1000));
   else reward('Tàu mây đã cập bến','+'+(ui.f.stars-stars)+' sao · +'+order.pearls+' ngọc cá'+(order.seeds?' · +'+order.seeds+' hạt hiếm':'')+' · +'+trade.boat+' vàng · '+heroExp(exp.cargo),farmIcon(2));
   return true
  }
  if(op==='stockAll'){ui.stockAll=!ui.stockAll;app.render();return true}
  if(op==='millLess'||op==='millMore'){
   const {mill,food}=crops[n],most=Math.floor(Math.min((ui.f.stock[n]-(reserved().get(n)||0))/mill,(larder(ui.f)-ui.f.food)/food));
   batchPick.set(n,Math.max(1,Math.min(most,Math.min(most,batchPick.get(n)??most)+(op==='millMore'?1:-1))));
   app.render();return true
  }
  if(op==='bench'){
   if(n===1&&ui.f.harvests<gates.cook||n===2&&ui.f.harvests<gates.press&&!ui.f.pressBuilt)return true;
   ui.bench=n;app.render(true);return true
  }
  if(op==='pinRecipe'||op==='pinOrder'){
   const kind=op==='pinOrder'?'order':'recipe';
   const old=pinned(ui.f,user.farmPin);
   if(old?.index===n&&old.kind===kind){
    delete user.farmPin;refresh('farm');app.render();return true
   }
   user.farmPin={kind,index:n,turn:ui.f.delivered};refresh('farm');app.go(0);notice('Đã ghim · Chạm cờ để xem nguyên liệu.');return true
  }
  if(op==='pinBack'){
   popup.close();const plan=pinned(ui.f,user.farmPin);
   if(!plan)return true;
   ui.bench=1;ui.shipping=false;app.go(plan.kind==='recipe'?1:2);
   page.querySelector('[data-farm="'+(plan.kind==='recipe'?'cook':'deliver')+'"][data-index="'+plan.index+'"]')?.scrollIntoView({block:'center'});
   return true
  }
 }
 return {batchPick,needs,workshop,market,workshopTaps};
}
