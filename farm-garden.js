// Đảo Mây: floors, pots and the dock under them.
import {button,time} from './farm-controls.js?v=163d41939a02';
import {paintPlots} from './garden-plots.js?v=163d41939a02';
import {serverNow} from './clock.js?v=163d41939a02';
import {amount as resource,withIcons} from './resources.js?v=163d41939a02';
import {versus,versusRows} from './versus.js?v=163d41939a02';
import {
 activePetSkill,boostLimit,boostsLeft,boostTargets,climate,crops,enough,expansionPlan,floors,gardenRank,gates,grow,harvestPlan,improveCost,oven,
 perkMinutes,perks,petWork,points,pointsText,potKey,quickHarvestMin,rare,recipes,rowOf,rowStart,seeding,speedups,tend,terraces,tierOf,tierRows,tiers
} from './farm.js?v=163d41939a02';
import {pinned} from './garden-guide.js?v=163d41939a02';
import {gardenGestures} from './garden-view.js?v=163d41939a02';
import {glyph} from './scene-ui.js?v=163d41939a02';
import {landmark} from './orchard.js?v=163d41939a02';
import {potStyle} from './planters.js?v=163d41939a02';
import {art,farmIcon} from './farm-art.js?v=163d41939a02';
import {comma,icon} from './farm-shared.js?v=163d41939a02';
import {money} from './format.js?v=163d41939a02';
import {unityPort} from './unity-view.js?v=163d41939a02';

export function farmGarden(app){
 const {
  ui,user,root,$,page,popup,refresh,tone,names,rowsShown,currentRow,selectRow,simple,owned,levelOf,firstRun,notice,dialog,plotLabel,seedGift,syncTray,
  floorHint,journey
 }=app;
 function jump(i){const n=selectRow(i);app.render();fly(n)}
 // The pot that was tapped last, the one that shows its clock.
 let heldPot=-1;
 const updatePlots=(container,now=serverNow())=>{paintPlots(ui.f,container,now,heldPot);world?.sync()};
 const view=gardenGestures(root,()=>ui.f,(...a)=>app.execute(...a),tone,simple,updatePlots);
 const fly=view.fly;
 // In the Unity app the garden stands behind the buttons in 3D. The painted one stays on
 // screen until that is ready, and comes back if it cannot be opened.
 let world,asked=!unityPort();
 function mountGarden(){
  view.mountGarden();world?.mount();
  if(asked)return;
  asked=true;
  import('./garden-world.js?v=163d41939a02').then(({gardenWorld})=>{
   if(ui.closed)return;
   world=gardenWorld(root,()=>ui.f,()=>{world=null});
   if(ui.tab===0&&!ui.detail){world.mount();fly(view.altitude,false)}else world.rest()
  }).catch(e=>{console.error(e);root.classList.remove('world3d')})
 }
 const restGarden=()=>world?.rest(),closeGarden=()=>{world?.dispose();world=null};
 let boosting;
 function targetName({kind,id}){
  if(kind==='plot')return crops[ui.f.plots[id].crop].name+' · '+plotLabel(id);
  if(kind==='shift')return names[id]+' · '+petWork[id];
  return {oven:'Lò nấu',nest:'Trứng đang ấp',trip:'Chuyến thám hiểm',cargo:'Tàu mây',press:'Máy ép'}[kind]
 }
 function gardenGoal(count){
  if(count===floors.length)return 'Hành trình\u00a0›';
  return ui.f.harvests<floors[count]?pointsText(ui.f,floors[count])+' ›':'Xem cách mở tầng '+(count+1)+' ›'
 }
 // Retain only one grid. Index, row, pot finish, level and unlock changes
 // are part of the markup. tick() refreshes crop and countdown data.
 let savedBeds;
 function garden(){
  const level=levelOf(ui.id),count=tiers(ui.f);
  // An empty locked island must not scroll the only usable plots out of view.
  const rows=floors.slice(0,count+(count>1?1:0)).map((limit,n)=>{
   const locked=n>=count;
   const cells=locked?'':Array.from({length:3},(_,j)=>{
    const i=currentRow(n)+j,pot=ui.f.pots[potKey(ui.f,i)];
    return '<button data-farm="plot" data-index="'+i+'"><i style="'+potStyle(n,pot)+'"></i><b></b><span></span></button>'
   }).join('');
   const total=tierRows(ui.f,n),row=rowsShown[n];
   const more=total>1?'<button class="extraRow" data-farm="row" data-index="'+n+'" aria-label="Hàng '+(row+1)+' trên '+total+' · Chuyển hàng">'+(row+1)+'/'+total+' ›</button>':'';
   const title=(n+1)+' · '+terraces[n][0]+(ui.f.improved.includes(n)?' ✦':'');
   const cold=typeof IntersectionObserver!=='undefined'&&Math.abs(n-view.altitude)>2;
   return '<section class="cloudRow'+(locked?' sleeping':'')+(cold?' outOfView':'')+'" data-floor="'+n+'">'+
    button('floor',title+(locked?' · '+(limit>ui.f.harvests?pointsText(ui.f,limit):'Xem nhiệm vụ'):' ›'),n,false,'floorName')+more+cells+'</section>'
  }).reverse();
  const arrow=(n,title)=>'<button class="stepTier" data-farm="stepTier" data-index="'+n+'" aria-label="'+title+'">'+glyph(n>0?'up':'down')+'</button>';
  const stops=count>1?'<div class="lift" aria-label="Chọn tầng">'+arrow(1,'Lên tầng')+
   floors.slice(0,count).map((_,n)=>button('lift',n+1,n,false,'stop')).reverse().join('')+arrow(-1,'Xuống tầng')+'</div>':'';
  const boostTotal=(ui.f.boosts||[]).reduce((a,b)=>a+b,0),fast=ui.f.plots.length>=quickHarvestMin;
  const tool=(op,icon,label,off='',cls='',badge='')=>{
   const b=button(op,glyph(icon)+'<span>'+label+'</span><b'+(badge?'':' hidden')+'>'+badge+'</b>',0,false,cls);
   return off?b.replace('<button','<button data-lock="'+off+'" aria-disabled="true"'):b
  };
  const skills=(level>=4?tool('plantAll','plantAll','Gieo hết',ui.f.plots.includes(null)?'':'Chậu nào cũng có cây rồi'):'')+
   (fast?tool('collect','collect','Thu nhanh','Chưa có chậu chín','gold'):'')+
   (level>=10?tool('replant','swap','Tự gieo','',ui.f.replant?'replantOn':'',ui.f.replant?'Bật':'Tắt').replace('<button','<button aria-pressed="'+!!ui.f.replant+'"'):'')+
   tool('boostMenu','boost','Tăng tốc','','boostBtn',boostTotal||'');
  const goal=gardenGoal(count);
  const beds='<div class="weather" aria-hidden="true"></div><div class="flight'+(stops?'':' meadow')+'"><div class="grove" tabindex="0" aria-label="Các tầng mây">'+rows.join('')+'</div>'+stops+'</div>';
  if(firstRun())return [beds,'<div class="gardenDock firstPlant"><div class="cropSteps" aria-label="Vụ đầu">'+
   [glyph('plantAll'),glyph('water'),farmIcon(0)].map((icon,i)=>'<div>'+icon+'<span>'+['Gieo','Tưới','Hái'][i]+'</span></div>').join('')+
   '</div><progress max="100" value="0" aria-label="Cây đang lớn"></progress>'+'</div>'];
  const sk=activePetSkill(ui.f);
  const helper=sk?'<button class="helperSkillBar" data-farm="inspect" data-index="'+ui.id+'" aria-label="Trợ thủ '+names[ui.id]+' · '+sk.name+' · '+sk.summary+'">'+icon(ui.id)+'<span><b>'+names[ui.id]+'</b><small>'+sk.summary+'</small></span></button>':'';
  return [beds,'<div class="gardenDock">'+'<div class="forecast">'+(owned(ui.homeward)?button('petBack','‹ '+names[ui.homeward],ui.homeward,false,'petBack'):ui.errand?button('orderBack','‹ '+ui.errand.name,0,false,'petBack'):'')+button('season',climate(serverNow()).name)+'<button class="nextStep" data-farm="jump" role="status"></button></div>'+
   '<div class="farmTools skills">'+skills+'</div>'+
   '<div class="farmTools dockLinks">'+button('journey','<span>'+goal+'</span>')+helper+'</div></div>']
 }
 function drawGarden([markup,dock]){
  if(markup!==savedBeds?.markup){
   page.innerHTML=withIcons(markup+dock);
   savedBeds={markup,weather:$('.weather'),flight:$('.flight')};
   return
  }
  if(savedBeds.flight.parentNode===page)page.lastElementChild.remove();
  else page.replaceChildren(savedBeds.weather,savedBeds.flight);
  page.insertAdjacentHTML('beforeend',withIcons(dock))
 }
 function starterTip(plan,now){
  if(ui.f.nest?.ready<=now)return 'Trứng đã nở · Đón Pet ›';
  if(plan){
   const {plots,missing}=plan;
   if(missing||!plots.length)return 'Thiếu '+(missing?money(missing)+' ':'')+'chỗ'+' · Xưởng ›';
   const i=plots[0].i;
   return 'Tầng '+(tierOf(ui.f,i)+1)+' · Hái ngay ›'
  }
  if(ui.f.harvests>=floors[1]){
   if(ui.f.queue.some(j=>j.ready<=now))return 'Xưởng · Nhận món ›';
   const next=ui.f.plots.filter(Boolean).sort((a,b)=>a.ready-b.ready)[0];
   if(next)return crops[next.crop].name+' · Còn '+time(next.ready-now);
   return 'Nâng chậu ›'
  }
  if(!ui.f.plots.some(Boolean))return 'Chạm chậu để gieo';
  if(!ui.f.harvests)return 'Hái lần đầu để mở Xưởng';
  if(!ui.id&&!ui.f.nest)return 'Ấp Bé Mochi miễn phí ›';
  if(ui.f.harvests<gates.deliver)return pointsText(ui.f,gates.deliver)+' mở Giao hàng';
  return pointsText(ui.f,floors[1])+' lên tầng 2'
 }
 function floorInfo(n){
  const cost=improveCost(n),open=n<tiers(ui.f),improved=ui.f.improved.includes(n);
  const title='Tầng '+(n+1)+' · '+terraces[n][0];
  const next=ui.f.harvests<gates.terrace?pointsText(ui.f,gates.terrace)+' để mở nâng cấp tầng.':improved?'Đã nâng cấp · +'+perks.improved+' phần ăn mỗi '+perkMinutes()+' phút cây lớn.':'';
  const change=improved||ui.f.harvests<gates.terrace?'':versusRows([['Mỗi '+perkMinutes()+' phút cây lớn','Chưa có','+'+perks.improved+' phần ăn']]);
  const rained=ui.f.log.day===ui.day&&ui.f.log.rain;
  const extra=n===4&&open?button('rain',rained?'Đã gọi mưa hôm nay':'Gọi mưa · Chín cả vườn',0,rained||!ui.f.plots.some(p=>p&&p.ready>serverNow()),'gold'):'';
  const pots=open?'<div class="farmTools potTools">'+Array.from({length:3*tierRows(ui.f,n)},(_,j)=>{
   const i=rowStart(ui.f,n,Math.floor(j/3))+j%3;
   const pot=ui.f.pots[potKey(ui.f,i)];
   return button('potInfo','<i aria-hidden="true" style="'+potStyle(n,pot)+'"></i><span>Chậu '+(j+1)+'<small>Cấp '+(1+(pot?.rank||0))+'</small></span>',i)
  }).join('')+'</div>':'';
  const plan=expansionPlan(ui.f,n);
  const extend=!open?'':'<div class="potExpansion"><b>Hạng vườn '+gardenRank(ui.f)+' · '+3*tierRows(ui.f,n)+'/12 chậu</b>'+
   (plan?versusRows([['Số chậu',3*tierRows(ui.f,n),3*(plan.row+1)]])+button('expand',ui.f.harvests<plan.need?pointsText(ui.f,plan.need)+' để mở '+3*(plan.row+1)+' chậu':'+3 chậu · '+plan.cost+' sao',plan.id,!plan.available,'gold'):'')+'</div>';
  dialog(title,extend+seedGift(n)+(n>=2?'<p>'+(n+1)+' tầng · '+seeding.swaps[n-2]+' lượt đổi hạt mỗi ngày</p>':'')+'<div class="terraceArt" data-floor="'+n+'">'+landmark(n)+'</div><p>'+terraces[n][1]+'</p>'+(open?(next?'<p>'+next+'</p>':change):'<p>'+floorHint(n)+'</p>')+pots+extra,'',
   button('dismiss','Đóng')+(open&&!improved&&ui.f.harvests>=gates.terrace?button('improve','Nâng · '+resource('star',cost),n,ui.f.stars<cost,'gold'):''))
 }
 function potInfo(i){
  const pot=ui.f.pots[potKey(ui.f,i)]||{},{rank=0}=pot,n=tierOf(ui.f,i);
  const potLook=level=>({name:'Cấp '+(level+1),picture:'<i class="potPreview" aria-hidden="true" style="'+potStyle(n,{...pot,rank:level})+'"></i>'});
  dialog(terraces[n][0]+' · Chậu '+(i%3+1+3*rowOf(ui.f,i)),
   (rank===3?'<div class="versus solo"><figure class="now">'+potLook(rank).picture+'<b>Cấp 4 · Cao nhất</b></figure></div><p>Cây chín nhanh hơn '+rank*grow.pot+'%</p>':
    versus(potLook(rank),potLook(rank+1),[['Cây chín nhanh hơn',rank*grow.pot+'%',(rank+1)*grow.pot+'%']]))+
   '<div class="farmTools">'+button('style','Đổi kiểu · Miễn phí',i)+button('pot',rank===3?'Đã tối đa':'Nâng cấp · '+resource('star',grow.potCost[rank]),i,rank>=3||ui.f.stars<grow.potCost[rank],'gold')+'</div>','',button('dismiss','Xong'))
 }
 function refreshPlots(before){
  if(ui.f.stars!==before.stars||ui.f.food!==before.food){
   app.updateMoney();
  }
  if(before.harvests!==ui.f.harvests){
   const count=tiers(ui.f),goal=gardenGoal(count);
   $('[data-farm=journey] span').firstChild.nodeValue=goal;
   const locked=$('.sleeping .floorName');
   if(locked)locked.textContent=(count+1)+' · '+terraces[count][0]+' · '+(floors[count]>ui.f.harvests?pointsText(ui.f,floors[count]):'Xem nhiệm vụ');
   app.updateTabs();
   if(before.harvests<gates.cook&&ui.f.harvests>=gates.cook){
    $('header [data-farm=library]').hidden=false
   }
  }
  const all=$('[data-farm=plantAll]');
  if(all)all.disabled=!ui.f.plots.includes(null);
  if(ui.tray)syncTray();
  app.tick()
 }
 // Buttons of this part. Returns true once a tap is dealt with.
 function gardenTaps(op,n,b,e){
  if(['boostMenu','buyBoost','buyBoostFood','useBoost','boostTarget'].includes(op)){
   if(op==='buyBoost'||op==='buyBoostFood'){
    const byFood=op==='buyBoostFood';
    if(!tend(user,ui.id,op,n)){tone('error');notice('Cần '+(byFood?speedups[n].food+' phần ăn':speedups[n].stars+' sao')+' để mua.');return true}
    ui.f=user.farm;refresh('farm');app.render();tone('buy');notice('Đã mua '+speedups[n].name)
   }else if(op==='boostTarget'){
    const {item,targets}=boosting,target=targets[n];
    if(!target)return true;
    if(!tend(user,ui.id,'useBoost',item,{kind:target.kind,id:target.id})){tone('error');notice('Việc này vừa xong hoặc đã hết lượt hôm nay.')}
    else{ui.f=user.farm;refresh('farm');app.render();tone('reward');notice('⚡ '+targetName(target)+' · nhanh hơn '+speedups[item].short)}
   }else tone('inspect');
   const now=serverNow(),targets=boostTargets(ui.f,now),left=boostsLeft(ui.f,now);
   if(op==='useBoost'){
    if(!ui.f.boosts[n]||!left||!targets.length)return true;
    boosting={item:n,targets};
    dialog(speedups[n].name,'<p class="boostIntro">Chọn một việc để tăng tốc.</p><div class="boostList">'+targets.map((t,i)=>
     button('boostTarget','<b>'+targetName(t)+'</b><small>Còn '+time(t.ready-now)+'</small>',i)).join('')+'</div>','',button('boostMenu','Quay lại'));
    return true
   }
   const statusLine=(targets.length?'Đang chờ '+targets.length+' việc.':'Chưa có việc nào đang chờ.')+' Còn '+left+'/'+boostLimit+' lượt hôm nay.';
   const rows=speedups.map((item,i)=>{
    const own=ui.f.boosts[i];
    return '<div class="boostRow"><div><b>⚡ '+item.name+'</b><small>Đang có: '+own+' · Giảm '+item.short+' cho một việc</small></div>'+
     '<div class="boostActs">'+button('buyBoost',resource('star',item.stars),i,ui.f.stars<item.stars,'')+
     button('buyBoostFood',resource('food',item.food),i,ui.f.food<item.food,'')+
     button('useBoost','Dùng',i,!own||!targets.length||!left,'gold')+'</div></div>'
   }).join('');
   dialog('Đạo cụ tăng tốc','<p class="boostIntro">'+statusLine+' Mỗi đạo cụ dùng cho một chậu, lò nấu, trứng, ca làm Pet, tàu mây, máy ép hoặc chuyến thám hiểm.</p><div class="boostList">'+rows+'</div>','',button('dismiss','Đóng'));
   return true
  }
  if(op==='stepTier'){
   const to=view.altitude+n;
   if(to>=0&&to<tiers(ui.f)){tone('lift',to);fly(to)}
   return true
  }
  if(op==='lift'){
   dialog('Chọn tầng',terraces.slice(0,tiers(ui.f)).map(([name],i)=>button('toTier',(i+1)+' · '+name,i,false,view.altitude===i?'gold':'')).reverse().join(''));
   return true
  }
  if(op==='toTier'){popup.close();tone('lift',n);fly(n);return true}
  if(op==='floor'&&n>=tiers(ui.f)&&!popup.open){journey();return true}
  if(op==='floor'){if(popup.open){popup.close();app.go(0);fly(Math.min(tiers(ui.f)-1,n),false)}floorInfo(n);return true}
  if(op==='season'){
   const sky=climate(serverNow());
   dialog(sky.name,'<p>Từ '+points(gates.terrace)+' điểm vườn, hái '+crops[sky.favorite].name+' được thêm '+perks.season+' phần ăn mỗi '+perkMinutes()+' phút cây lớn. Cây đột biến cho '+rare.stars+' sao và '+rare.seeds+' hạt hiếm. Trời mưa đổi cơ hội đột biến từ '+comma(rare.chance)+'% thành '+comma(rare.rain)+'%.</p><p>Mùa đổi cùng lúc với Tổ Ấm.</p>',art(sky.favorite));return true
  }
  if(op==='pinPick'){popup.close();jump(n);return true}
  if(op==='jump'){
   const pin=pinned(ui.f,user.farmPin);
   if(pin){
    dialog(pin.name,'<div class="uses">'+app.needs(pin.uses)+'</div><p>'+pin.hint+'</p>','',
     button('dismiss','Đóng')+button('pinBack',pin.kind==='recipe'?'Xưởng':'Giao hàng')+
     (pin.ready>=0?button('pinPick','Tới chậu',pin.ready,false,'gold'):pin.grow!=null?button('grow','Gieo',pin.grow,false,'gold'):''));
    return true
   }
   if(ui.f.nest?.ready<=serverNow()){app.execute('hatch',0);return true}
   const {plots,missing}=harvestPlan(ui.f,ui.id,serverNow()),i=plots[0]?.i;
   if(missing||!plots.length&&ui.f.plots.some(p=>p&&p.ready<=serverNow())){
    const recipesReady=recipes.map((recipe,index)=>({...recipe,index}))
     .filter(r=>r.need<=ui.f.harvests&&enough(ui.f,r.uses))
     .sort((a,b)=>b.uses.reduce((sum,[,q])=>sum+q,0)-a.uses.reduce((sum,[,q])=>sum+q,0));
    const best=recipesReady[0];
    ui.bench=best&&ui.f.harvests>=gates.cook&&ui.f.queue.length<oven.slots+ui.f.oven?1:0;
    app.go(1);
    if(ui.bench===1){
     const suggestion=page.querySelector('[data-farm=cook][data-index="'+best.index+'"]');
     suggestion?.closest('article')?.classList.add('suggestedRecipe');
     suggestion?.scrollIntoView({block:'nearest'})
    }
   }
   else if(i>=0)jump(i);
   else if(ui.f.queue.some(j=>j.ready<=serverNow())){ui.bench=1;app.go(1)}
   else if(ui.f.plots.some(Boolean))jump(ui.f.plots.indexOf(ui.f.plots.filter(Boolean).sort((a,b)=>a.ready-b.ready)[0]));
   else floorInfo(view.altitude);
   return true
  }
  if(op==='row'){rowsShown[n]=(rowsShown[n]+1)%tierRows(ui.f,n);app.render();fly(n,false);return true}
  if(op==='potInfo'){potInfo(n);return true}
  if(op==='plot'&&ui.f.plots[n]?.ready>serverNow()){
   heldPot=n;
   if(!ui.f.plots[n].watered)app.execute('sprinkle',n);
   else{updatePlots(page);notice('Đã tưới · Còn '+time(ui.f.plots[n].ready-serverNow()))}
   return true
  }
 }
 return {jump,updatePlots,view,fly,mountGarden,restGarden,closeGarden,garden,drawGarden,starterTip,floorInfo,potInfo,refreshPlots,gardenTaps};
}
