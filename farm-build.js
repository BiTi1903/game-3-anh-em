// Houses and decorations on a pet island: the site map, moving and storing.
import {money} from './format.js?v=32f6b3b0cc66';
import {button} from './farm-controls.js?v=32f6b3b0cc66';
import {dropHome,freeSlot,homeGoal,pinHome} from './home-goal.js?v=32f6b3b0cc66';
import {amount as resource} from './resources.js?v=32f6b3b0cc66';
import {versusRows} from './versus.js?v=32f6b3b0cc66';
import {eggName} from './discoveries.js?v=32f6b3b0cc66';
import {buildBonus,builds,furnitureCost,gates,pointsLeft,pointsText,improveBuilding,islandStatus,locationOf,lodging,siteOpen,tend} from './farm.js?v=32f6b3b0cc66';
import {icon,progress} from './farm-shared.js?v=32f6b3b0cc66';

export function farmBuild(app){
 const {ui,user,popup,refresh,tone,names,owned,notice,dialog,showRewardPet}=app;
 let building=0,fromSlot=-1,plotPin=null;
 function siteMap(list,limit){
  const pin=point=>'left:'+(50+point.x*50)+'%;top:'+(50+point.z*50)+'%';
  const old=list.find(b=>b.slot===fromSlot);
  const selectedPoint=plotPin||(old&&locationOf(old));
  const available=plotPin&&siteOpen(list,plotPin,fromSlot);
  const points=list.map(b=>'<span class="'+(b===old?'origin':'')+'" style="'+pin(locationOf(b))+'">'+(b.slot+1)+'</span>').join('');
  const next=old?.slot??Array.from({length:limit},(_,i)=>i).find(slot=>!list.some(b=>b.slot===slot));
  if(next==null)return '<p>Đảo đã đầy. Chọn công trình để dời.</p>';
  return '<div class="siteEditor">'+
   button('pin','<canvas width="620" height="320"></canvas>'+points+(selectedPoint?'<b style="'+pin(selectedPoint)+'">'+(available?'✓':'×')+'</b>':''),0,false,'siteMap')+
   button('confirmSite',available?(old?'Dời đến đây':'Xây tại đây · '+resource('pearl',furnitureCost(building),true)):plotPin?'Quá gần bờ hoặc công trình khác':'Chạm sơ đồ để đặt vị trí',next,!available,'gold')+'</div>'
 }
 const structures=['Nhà riêng','Thác nước','Hang đá','Đèn sao'];
 function construction(){
  if(pointsLeft(ui.f,gates.deliver)&&!ui.f.builds[ui.zone].length){
   dialog('Xây đảo','<p>'+pointsText(ui.f,gates.deliver)+' để xây nhà và đồ trang trí trên đảo. Hái cây trong vườn để có thêm điểm.</p>','',button('dismiss','Để sau')+button('toGarden','Đến vườn',0,false,'gold'));return
  }
  const working=ui.f.homes[ui.zone].length>0;
  const list=ui.f.builds[ui.zone],limit=islandStatus(ui.f,ui.zone).slots,pearls=user.aquarium?.pearls||0;
  const hasHouse=[...list,...ui.f.vault[ui.zone]].some(b=>b.pet===ui.selected);
  const moving=fromSlot>=0;
  const price=furnitureCost(building);
  // A private house that the pearls do not cover yet becomes a goal.
  const wanted=!building&&!hasHouse&&!moving&&owned(ui.selected),saving=wanted&&pearls<price&&list.length<limit;
  const goal=wanted?homeGoal(user):null,pinnedHome=goal?.pet===ui.selected?goal:null;
  const target=list.find(b=>b.slot===fromSlot);
  const upgrade=target&&improveBuilding(target);
  const details=target?'<div class="nextRank"><b>'+structures[target.kind]+' · Cấp '+target.rank+'</b><p>'+buildBonus(target.kind,target.rank)+' mỗi lần làm việc</p>'+
   (upgrade?versusRows([['Cấp',target.rank,target.rank+1],['Mỗi lần làm việc',buildBonus(target.kind,target.rank),buildBonus(target.kind,target.rank+1)]])+button('upgradeBuild','Nâng · '+resource('pearl',upgrade,true),fromSlot,pearls<upgrade||working,'gold'):'Đã nâng tối đa')+'</div>':'';
  const message=working?'Nhận hết quà của các Pet trên đảo trước khi xây hoặc nâng cấp.':moving?'Chạm sơ đồ hoặc ô trống để dời miễn phí.':
   !building&&hasHouse?'Pet đã có nhà. Chọn công trình khác hoặc di chuyển nhà.':
   saving?(pinnedHome?'Chạm ô trống khác để đổi chỗ.':'Chạm ô trống để ghim nhà ở đó.'):
   pearls<price?'Cho cá ăn để kiếm thêm '+resource('pearl',price-pearls)+'.':'Chạm sơ đồ hoặc ô trống để xây '+structures[building]+' với '+money(price)+' ngọc.';
  const slots=Array.from({length:limit},(_,i)=>{
   const item=list.find(b=>b.slot===i);
   const label=item?item.kind?structures[item.kind]:names[item.pet]:'Trống';
   return button('lot','<small>Ô '+(i+1)+'</small>'+label+(item?' · C'+item.rank:''),i,!item&&(working&&!saving||!moving&&(pearls<price&&!saving||!building&&hasHouse)),i===fromSlot||!item&&pinnedHome?.slot===i?'gold':'')
  });
  const custom=!!target||pearls>=price&&(building||!hasHouse);
  const bonus='+'+builds.bonus[0]+' sao mỗi ca';
  const goalCard=!(saving||pinnedHome)?'':'<div class="houseGoal"><b>'+icon(ui.selected)+'Nhà của '+names[ui.selected]+'</b>'+progress(Math.min(pearls,price),price)+
   '<small>'+money(Math.min(pearls,price))+'/'+money(price)+' ngọc'+(pinnedHome?' · Ô '+(pinnedHome.slot+1):'')+' · '+bonus+'</small>'+
   (!pinnedHome?button('pinHome','⚑ Ghim mục tiêu này',ui.selected,false,'gold'):
    pearls<price?'<div class="acts">'+button('reefHome','Đến San Hô kiếm '+money(price-pearls)+' ngọc',0,false,'gold')+button('dropHome','Bỏ ghim')+'</div>':
    button('lot','Xây ở ô '+(pinnedHome.slot+1)+' · '+resource('pearl',price),pinnedHome.slot,working,'gold'))+'</div>';
  dialog('Xây đảo · '+resource('pearl',pearls,true),'<div class="buildPanel"><section><p>'+(goalCard?'':'Nhà riêng cho '+names[ui.selected]+' · '+bonus+'. ')+'Đảo cấp '+islandStatus(ui.f,ui.zone).rank+' có '+limit+' ô, nhiều nhất là '+Math.max(...lodging.slots)+' ô.</p>'+goalCard+
   '<div class="lots types">'+structures.map((name,i)=>button('structure',name+' '+resource('pearl',furnitureCost(i)),i,false,i===building&&!moving?'gold':'')).join('')+'</div>'+
   details+(target?button('storeBuild','Cất vào kho',fromSlot,working||ui.f.vault[ui.zone].length>=24):'')+
   (ui.f.vault[ui.zone].length?'<h3>Kho công trình</h3><div class="lots">'+ui.f.vault[ui.zone].map((b,i)=>button('restoreBuild','Đặt '+(b.kind?structures[b.kind]:names[b.pet])+' · C'+b.rank,i,list.length>=limit||working)).join('')+'</div>':'')+'<p>'+message+'</p></section><section>'+(custom&&!working?siteMap(list,limit):'')+'<div class="lots">'+slots.join('')+'</div><p>Chạm công trình để dời, nâng cấp hoặc cất.</p></section></div>','',button('dismiss','Về đảo'))
  const plan=popup.querySelector('.siteMap canvas');
  if(plan&&ui.mounted)ui.pasture.blueprint(plan)
 }
 // Buttons of this part. Returns true once a tap is dealt with.
 function buildTaps(op,n,b,e){
  if(op==='toGarden'){popup.close();app.go(0);return true}
  if(op==='openHome'||op==='pinHome'||op==='dropHome'){
   if(op==='pinHome')pinHome(user,n,Array.from({length:12},(_,i)=>i).find(i=>freeSlot(ui.f,ui.zone,i)));
   if(op==='dropHome')dropHome(user);
   if(op==='openHome')ui.selected=n;else{refresh('farm');tone('guide')}
   building=0;fromSlot=-1;plotPin=null;app.render();construction();return true
  }
  if(op==='storeBuild'||op==='restoreBuild'){
   if(!tend(user,ui.selected,op,n,{area:ui.zone})){notice('Dời công trình để trống một ô ven bờ.');return true}
   ui.f=user.farm;refresh('farm');plotPin=null;fromSlot=-1;app.render();construction();return true
  }
  if(op==='construct'||op==='structure'){building=n;fromSlot=-1;plotPin=null;construction();return true}
  if(op==='pin'){
   const r=b.getBoundingClientRect(),scroll=popup.scrollTop;
   plotPin=e.detail?{x:2*(e.clientX-r.left)/r.width-1,z:2*(e.clientY-r.top)/r.height-1}:{x:0,z:0};
   construction();popup.scrollTop=scroll;return true
  }
  if(op==='lot'||op==='confirmSite'){
   const item=ui.f.builds[ui.zone].find(b=>b.slot===n);
   if(item&&op==='lot'){plotPin=null;fromSlot=fromSlot===n?-1:n;construction();return true}
   if(op==='lot'&&fromSlot<0&&!building&&(user.aquarium?.pearls||0)<furnitureCost(0)){
    pinHome(user,ui.selected,n);refresh('farm');tone('guide');app.render();construction();return true
   }
   const point=op==='confirmSite'?plotPin:undefined;
   if(!tend(user,ui.selected,fromSlot<0?'build':'moveBuild',n,{area:ui.zone,kind:building,from:fromSlot,point})){
    const feedback=popup.querySelector('.siteEditor button:last-child');
    if(feedback)feedback.textContent=ui.f.homes[ui.zone].length?'Pet trên đảo đang làm việc':fromSlot<0&&(user.aquarium?.pearls||0)<furnitureCost(building)?'Chưa đủ ngọc':'Vị trí đã chật. Chọn điểm khác trên sơ đồ.';
    return true
   }
   ui.f=user.farm;
   const moved=fromSlot>=0,housed=!moved&&!building;
   if(housed&&user.homeGoal?.pet===ui.selected)dropHome(user);
   refresh('farm');popup.close();tone('reward');app.render();
   if(!housed){notice(moved?'Đã dời công trình':'Đã xây '+structures[building]);return true}
   const owner=ui.selected;
   dialog(eggName(owner,names[owner])+' có nhà riêng rồi!','<p>Từ ca sau, mỗi ca bé mang về thêm <b>'+builds.bonus[0]+' sao</b>.</p>','<canvas class="petReward3d" width="320" height="320" aria-hidden="true"></canvas>',button('dismiss','Xem nhà của bé',0,false,'gold'));
   showRewardPet(owner);
   popup.addEventListener('close',()=>{if(!ui.closed)ui.pasture?.react(owner,'play')},{once:true});return true
  }
 }
 return {construction,buildTaps};
}
