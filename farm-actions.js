// Every action that changes the save, and what the player sees and hears after it.
import {button,span} from './farm-controls.js?v=4ccb618202d2';
import {foodGain,shardReward} from './pet-care.js?v=4ccb618202d2';
import {houseShare} from './home-goal.js?v=4ccb618202d2';
import {serverNow} from './clock.js?v=4ccb618202d2';
import {withIcons} from './resources.js?v=4ccb618202d2';
import {eggName,portraitPosition} from './discoveries.js?v=4ccb618202d2';
import {
 abilities,capacity,claimAll,crops,eggs,feedPets,floorSeeds,gates,habitats,harvestPlan,homeFor,islandStatus,larder,levels,lodging,mastery,millAll,oven,
 perkMinutes,perks,petLevel,petMeal,petWork,points,pointsText,pressSeconds,quickHarvestMin,recipes,seedCost,stored,sweep,tend,terraces,tiers,visitor,
 workIsland
} from './farm.js?v=4ccb618202d2';
import {islandNews,spell} from './pet-glossary.js?v=4ccb618202d2';
import {exp} from './experience.js?v=4ccb618202d2';
import {paced} from './journey.js?v=4ccb618202d2';
import {rewardTap} from './scene-ui.js?v=4ccb618202d2';
import {art,farmIcon} from './farm-art.js?v=4ccb618202d2';
import {evolution} from './player.js?v=4ccb618202d2';
import {petGrade,petSkill,traits} from './pet-traits.js?v=4ccb618202d2';
import {heroExp,specialty} from './farm-shared.js?v=4ccb618202d2';
import {money} from './format.js?v=4ccb618202d2';
import {hatchEgg} from './hatch-egg.js?v=4ccb618202d2';
import {eggStage} from './mystery-panel.js?v=4ccb618202d2';
import {paperRain} from './paper-rain.js?v=4ccb618202d2';
import {cheer,fanfare} from './fanfare.js?v=4ccb618202d2';

export function farmActions(app){
 const {
  ui,user,root,$,page,popup,refresh,tone,names,rewardsGallery,rowsShown,batchPick,selectRow,simple,levelOf,open,firstHome,fly,notice,dialog,
  closeTray,seedList,potInfo,comparison,portrait,careContent,reserved,refreshPlots,tick,reward,voice
 }=app;
 // One tap for every pot, crop, prize or resident in reach.
 // A floor of the garden in bloom, for the card of fanfare.js.
 const floorArt=n=>'<span class="ffFloor" data-floor="'+n+'"><img src="art/grove-'+n+'.webp" alt="" width="768" height="316">'+[n,n+1,n+2].map(i=>art(i)).join('')+'</span>';
 // The card first, then the place itself, and the words when all is over.
 function festive(card,sound,then){
  tone('nest:show');fanfare({hold:3000,...card,onView(){tone(sound);card.onView?.()}}).then(()=>{if(!ui.closed)then()})
 }
 const batches={
  millAll:{run:i=>{const count=millAll(user,ui.id,i,reserved().get(i),undefined,batchPick.get(i));batchPick.delete(i);return count},sound:'mill',done:(n,old)=>'Đã xay '+n+' mẻ · '+foodGain(old,ui.f),none:'Nông sản này đang giữ cho đơn đã ghim'},
  claimAll:{run:()=>claimAll(user,ui.id),sound:'reward',done:(n,old)=>['Đã nhận '+n+' quà','+'+(ui.f.stars-old.stars)+' sao',foodGain(old,ui.f)].filter(Boolean).join(' · '),none:'Chưa có quà để nhận'},
  feedPlan:{run:i=>feedPets(user,ui.feast[i]),sound:'reward',none:'Hết món cho các bé trên đảo',done:(n,old)=>{
   const grown=ui.f.layout[ui.zone].filter(k=>petLevel({farm:ui.f},k)>petLevel({farm:old},k));
   return n+' bé đã ăn'+(grown.length>1?' · '+grown.length+' bé lên cấp':grown.length?' · '+names[grown[0]]+' lên cấp '+levelOf(grown[0]):'')
  }},
  workAll:{run:i=>workIsland(user,i,reserved()),sound:'work',done:n=>'Đã giao việc cho '+n+' bé',none:'Chưa có Pet rảnh hoặc hết nông sản để làm việc'}
 };
 function runBatch(op,n){
  const {run,sound,done,none}=batches[op],before=ui.f,count=run(n);
  if(!count){tone('error');notice(none);return}
  ui.f=user.farm;refresh('farm');tone(sound,n);rewardTap();
  if(op==='feedPlan'){ui.calm=performance.now()+400;if(popup.open)popup.close()}
  app.render();
  if(op==='feedPlan')for(const k of ui.f.layout[ui.zone])if(ui.f.fed[k]>before.fed[k])ui.pasture?.react(k);
  notice(done(count,before))
 }
 function execute(op,n,to=n,confirmed=false){
  if(!confirmed&&(op==='plantAll'||op==='plot'&&!ui.f.plots[n])){
   if(op==='plot'&&ui.tray?.seed>=0&&ui.f.seeds>=seedCost(ui.tray.seed)){ui.crop=ui.tray.seed;execute(op,n,to,true);return}
   if(op==='plantAll')closeTray();
   seedList(op,n,to);tone('guide');return
  }
  const picking=op==='plot'||op==='collect',origins=[];
  if(picking&&!simple&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   const view=$('.grove')?.getBoundingClientRect();
   for(const el of page.querySelectorAll('[data-phase=ripe]')){
    const i=+el.dataset.index;
    if(op==='plot'&&(i-n)*(i-to)>0)continue;
    const rect=el.getBoundingClientRect();
    if(view&&rect.top<view.bottom&&rect.bottom>view.top)origins.push({i,rect})
   }
  }
  const feeding=op==='meal'||op==='evolveFeed';
  const k=['helper','meal','evolveFeed','work','gather','awaken'].includes(op)?n:op==='travel'?ui.explorer:ui.id;
  const level=levelOf(k),oldGrade=k?evolution(user,k):0,before=ui.f,{coins=0,xp=0}=user;
  // Only a gesture across pots can span indices. Work targets a pet and its island.
  const sweeping=(op==='plot'||op==='sprinkle')&&to!==n;
  if(op==='work'||op==='gather')n=homeFor(k);
  if(feeding)n=to;
  if(!(sweeping?sweep(user,k,n,to,ui.crop,serverNow(),op==='sprinkle'):tend(user,k,op,n,feeding?0:ui.crop))){
   tone('error');
   const missing=picking&&harvestPlan(ui.f,ui.id,serverNow(),op==='plot'?n:undefined).missing;
   if(missing)notice('Cần thêm '+money(missing)+' chỗ · Mở Xưởng');
   else if(op==='customer'&&visitor(ui.f,serverNow()).turn!==n){app.render(true);notice('Khách vừa rời đi. Hàng vẫn còn trong kho.')}
   else if(stored(ui.f)>=capacity(ui.f))notice('Kho đầy · Xay hoặc giao hàng');
   else notice('Chưa đủ điều kiện');
   return
  }
  // Goals reached by this step pay on refresh, so note its own reward first.
  const paid={coins:(user.coins||0)-coins,xp:(user.xp||0)-xp};
  ui.f=user.farm;ui.id=ui.f.helper;refresh('farm');app.updateTabs();
  if(feeding){ui.calm=performance.now()+400;ui.asking=false}
  if((op==='hatch'||op==='breed')&&popup.open)popup.close();
  if(op==='hatch'){
   const newborn=eggs[before.nest.index].pet,first=!before.hatched.length;
   voice('hatch',newborn);ui.section=3;ui.zone=homeFor(newborn);ui.selected=newborn;ui.caring=false;app.go(3);
   popup.addEventListener('close',()=>{
    if(!ui.closed&&ui.zone===homeFor(newborn)){
     ui.pasture?.react(newborn,'play');
     const egg=page.querySelector('.wanderer[data-index="'+newborn+'"]');
     if(egg&&!matchMedia('(prefers-reduced-motion: reduce)').matches)egg.animate([{opacity:0},{opacity:1}],{duration:540})
    }
   },{once:true});
   const name=eggName(newborn,names[newborn])+(ui.f.variants.includes(newborn)?' · Ánh kim':'');
   dialog(first?'Pet đầu tiên của bạn!':(before.layout[ui.zone].length?'Đã đón ':'Mở '+habitats[ui.zone].name+' · ')+name,
    '<p>'+(first?name:'')+petSkill(newborn,1).summary+'</p><p>Chạm hình Pet trong danh sách để chăm sóc.'+(firstHome()?' '+pointsText(ui.f,gates.cook)+' để mở bản đồ.':'')+'</p>',
    eggStage('opened',petGrade(newborn),'<canvas class="petReward3d" width="320" height="320" aria-hidden="true"></canvas>',hatchEgg(newborn)),button('dismiss','Tuyệt quá!',0,false,'gold'));
   app.showRewardPet(newborn);if(first)paperRain();return
  }
  if(feeding||op==='awaken')ui.preview=-1;
  if(op==='work'||op==='gather')ui.activityPet=0;
  if(popup.open&&!['style','pot'].includes(op))popup.close();
  const higher=tiers(ui.f)>tiers(before);
  if(feeding)voice(levelOf(k)>level?'level':'feed',k);
  else if(op==='awaken'||op==='work'||op==='helper')voice(op,k);
  else if(op==='gather')voice('home',k);
  else if(op==='travel'||op==='return')voice(op==='travel'?'trip':'home',op==='travel'?k:before.trip.id);
  else if(higher)tone('gardenUnlock');
  else if(op==='plot')tone(before.plots[n]?'harvest':'sow',before.plots[n]?.crop||0);
  else tone(op==='upgrade'?'barn':op,n);
  if(op==='expand')n=selectRow(ui.f.plots.length-1);
  // Keep the scroll container, touch capture and existing pots on routine changes.
  const patch=ui.tab===0&&!ui.detail&&!higher&&(before.harvests>0||!ui.f.harvests)&&
   ['plot','collect','sprinkle','plantAll','rain'].includes(op);
  if(patch){
   if(before.harvests<ui.f.harvests)rewardTap();
   refreshPlots(before);
  }
  else if(feeding&&!ui.detail&&levelOf(k)===level&&ui.selected===k&&ui.caring&&ui.mounted?.isConnected){
   const panel=$('.carePanel'),top=panel.scrollTop;
   const focus=panel.contains(document.activeElement)?document.activeElement.dataset.farm:null;
   panel.innerHTML=withIcons(careContent(k));panel.scrollTop=top;
   if(focus)panel.querySelector('[data-farm="'+focus+'"][data-index="'+n+'"]')?.focus({preventScroll:true});
   app.updateMoney();tick()
  }else app.render();
  // The 3D viewer is paused while the prize dialog covers it.
  if(op==='awaken'||feeding&&levelOf(k)>level){
   popup.addEventListener('close',()=>{if(!ui.closed){if(page.querySelector('.clearing'))ui.pasture?.react(k,'play');else ui.model?.interact('play')}},{once:true})
  }
  if(['pot','expand','pressUpgrade','upgradeBuild','oven','upgrade','research'].includes(op))cheer(op==='upgradeBuild'?'pet':'sky');
  if(op==='pot'||op==='style'){potInfo(n);return}
  if(op==='expand'){fly(n);notice(ui.f.plots.length===quickHarvestMin?'Đã mở Thu nhanh. Dùng khi có cây chín.':'Đã mở chậu '+(3*rowsShown[n]+1)+'–'+(3*rowsShown[n]+3));return}
  if(op==='customer'){notice('Đã giao · '+(ui.f.stars>before.stars?'+'+(ui.f.stars-before.stars)+' sao · ':'')+'+'+visitor(before,serverNow()).gold+' vàng · '+heroExp(exp.guest));return}
  if(op==='pressUpgrade'){notice('Máy ép cấp '+(1+ui.f.pressRank)+' · '+span(pressSeconds(ui.f)*1000)+' mỗi mẻ');return}
  if(op==='syrup'){notice(foodGain(before,ui.f)+' · +1 mật dâu');return}
  if(op==='awaken'){
   const newGrade=evolution(user,k);
   const pair='<span class="evoPair">'+comparison(k,oldGrade,newGrade)+'</span>';
   reward(eggName(k,names[k])+' đã thức tỉnh','Hào quang đôi và thêm '+perks.awake+' phần ăn mỗi '+perkMinutes()+' phút cây lớn khi chăm vườn.',pair);
   rewardsGallery.update();return
  }
  if(op==='buildIsland'){
   const rank=ui.f.lodges[n].rank;ui.pasture?.fete(2.6);
   festive({theme:'pet',art:'<img src="art/haven-'+n+'-'+rank+'.webp" alt="" width="480" height="480">',title:habitats[n].name,line:'Đảo lên cấp '+rank,rank,top:5,after:3600},'nest:works',()=>reward(habitats[n].name+' lên cấp '+rank,'<b>Mới có trên đảo:</b> '+islandNews(n,rank)+'.<br>Đảo giờ sinh '+lodging.stars[rank-1]+' sao mỗi '+spell(lodging.minutes)+'.','<img class="islandAfter" alt="" src="art/haven-'+n+'-'+rank+'.webp">'));return
  }
  if(op==='improve'){fly(n);festive({theme:'sky',art:floorArt(n),title:terraces[n][0],line:'Đã nâng cấp tầng '+(n+1),after:1400},'nest:spark',()=>reward('Đã nâng '+terraces[n][0],'Chậu ở tầng này cho thêm '+perks.improved+' phần ăn mỗi '+perkMinutes()+' phút cây lớn.'));return}
  if(op==='rain'){root.classList.add('shower');notice('Mưa sao đã làm chín cả vườn!');return}
  if(feeding){
   if(levelOf(k)>level){
    const grade=levelOf(k),newGrade=evolution(user,k),next=grade<levels.length?'Cấp '+(grade+1)+' · '+abilities[grade]:'Thức tỉnh · '+traits[k].legend;
    const icon=newGrade!==oldGrade?'<span class="evoPair">'+comparison(k,oldGrade,newGrade)+'</span>':'<span class="evoPair">'+portrait(k,newGrade)+'</span>';
    reward(eggName(k,names[k])+' lên cấp '+grade,abilities[grade-1]+' · '+specialty(k,grade-1)+
     '<span class="petNext"><i style="background-position:'+portraitPosition(k)+'"></i>'+next+'</span>',icon);
    rewardsGallery.update()
   }
   else{
    if(page.querySelector('.clearing'))ui.pasture?.react(k);else ui.model?.interact('pet');
    notice(eggName(k,names[k],true)+' ăn '+crops[n].name+(level<levels.length?' · +'+(ui.f.fed[k]-before.fed[k])+' XP':ui.f.affection[k]>before.affection[k]?' · No '+petMeal(n).hours+' giờ · +'+(ui.f.affection[k]-before.affection[k])+' thân thiết':''))
   }
  }else if(op==='claim')notice(['Đã nhận '+(ui.f.stars-before.stars)+' sao',foodGain(before,ui.f)].filter(Boolean).join(' · '));
  else if(op==='pickup'||op==='return'||op==='take'||op==='gather'||op==='gatherAll')reward(op==='return'?'Thám hiểm thành công':op==='gather'?eggName(k,names[k])+' · '+petWork[k]:op==='gatherAll'?'Đã nhận tất cả ca xong':'Đã nhận thưởng',
   [...ui.f.goods.map((v,i)=>v>before.goods[i]?'+'+(v-before.goods[i])+' '+recipes[i].name:''),op==='gather'||op==='gatherAll'?shardReward(before.shards,ui.f.shards):'',ui.f.stars>before.stars?'+'+(ui.f.stars-before.stars)+' sao'+(op==='gather'&&houseShare(before,k)?' (nhà riêng góp '+houseShare(before,k)+')':''):'',foodGain(before,ui.f),ui.f.seeds>before.seeds?'+'+(ui.f.seeds-before.seeds)+' hạt hiếm':'',ui.f.relics>before.relics?'+1 trứng ánh kim':'',op==='return'&&before.trip.id===20&&ui.f.mastery[20]?'+'+mastery.sea*ui.f.mastery[20]+' ngọc cá':'',op==='pickup'?'Đầy lại sau '+spell(lodging.minutes*lodging.cycles)+', tối đa '+islandStatus(ui.f,n).most+' sao':''].filter(Boolean).join(' · '));
  else if(op==='breed')notice('Đang ấp '+names[eggs[n].pet]);
  else if(op==='work')rewardTap();
  else if(op==='helper')notice(eggName(n,names[n],true)+' đang chăm vườn.');
  else if(op==='deliver')notice('Đã giao hàng · +'+(ui.f.stars-before.stars)+' sao · +'+paid.coins+' vàng · '+heroExp(paid.xp));
  else if(op==='oven'||op==='upgrade')reward('Nâng cấp thành công',op==='oven'?'Lò chứa được '+(oven.slots+ui.f.oven)+' món.':'Kho chứa được '+capacity(ui.f)+' nông sản và '+larder(ui.f)+' phần ăn.');
  else if(op==='cook')notice('Đã thêm vào lò bánh.');
  else if(op==='mill'||op==='seedFood')notice('+'+(ui.f.food-before.food)+' phần ăn');
  else if(ui.f.harvests>before.harvests||ui.f.log.harvests!==before.log.harvests){
   if(origins.length){
    const target=$('nav [data-farm=tab][data-index="1"]')?.getBoundingClientRect();
    if(target)for(const [j,{i,rect}] of origins.filter(({i})=>{
     const index=i>=tiers(before)*3?i+3*(tiers(ui.f)-tiers(before)):i;
     return !ui.f.plots[index]||ui.f.plots[index].ready!==before.plots[i].ready
    }).slice(0,6).entries()){
     const fruit=document.createElement('span');fruit.className='basketFly';
     fruit.innerHTML=art(before.plots[i].crop);root.append(fruit);
     const x=rect.left+rect.width/2,y=rect.top+rect.height*.42;
     fruit.style.left=x+'px';fruit.style.top=y+'px';
     const dx=target.left+target.width*.5-x,dy=target.top+target.height*.4-y;
     const flight=fruit.animate([{transform:'scale(.8)'},{transform:'translate('+dx*.38+'px,'+(dy*.34-45)+'px) scale(1.24)',offset:.4},
      {transform:'translate('+dx+'px,'+dy+'px) scale(.3)'}],{duration:545,delay:j*52,easing:'ease-in',fill:'both'});
     flight.onfinish=flight.oncancel=()=>fruit.remove()
    }
   }
   const opened=crops.filter(c=>c.need>before.harvests&&c.need<=ui.f.harvests).map(c=>c.name);
   if(higher){
    const next=tiers(ui.f)-1;
    opened.push('Tầng '+(next+1)+' · '+terraces[next][0]+' · thêm 3 chậu'+(floorSeeds(ui.f,next)?' · Nhận '+floorSeeds(ui.f,next)+' hạt ở Chọn giống':''));
    popup.addEventListener('close',()=>{
     if(ui.closed)return;
     fly(next);
     if(simple||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
     const terrace=$('.cloudRow[data-floor="'+next+'"]');
     terrace?.animate([{opacity:.46,scale:'.86'},{opacity:1,scale:'1.03'},{scale:'1'}],{duration:820,easing:'ease-out'})
    },{once:true})
   }
   if(before.plots.length<quickHarvestMin&&ui.f.plots.length>=quickHarvestMin)opened.push('Đã mở Thu nhanh. Dùng khi có cây chín.');
   // A new player hears about each door from the level notice instead.
   if(!before.harvests&&!paced(user))opened.unshift('Xưởng');
   if(opened.length===1&&!before.harvests){notice('Đã mở '+opened[0]);return}
   if(before.harvests<gates.cook&&ui.f.harvests>=gates.cook&&!paced(user))opened.push('Công thức · Nhiệm vụ · Trứng Mèo cam'+(ui.f.hatched.length?' · Bản đồ Pet':''));
   if(before.harvests<gates.deliver&&ui.f.harvests>=gates.deliver&&open('orders'))opened.push('Giao hàng · Nâng kho và lò');
   if(before.harvests<gates.crate&&ui.f.harvests>=gates.crate&&open('cargo'))opened.push('Tàu mây · Gửi hàng lấy ngọc cá');
   if(before.harvests<gates.terrace&&ui.f.harvests>=gates.terrace)opened.push('Nâng cấp tầng');
   if(higher){
    const next=tiers(ui.f)-1;
    festive({theme:'sky',art:floorArt(next),title:terraces[next][0],line:'Mở tầng '+(next+1)+', thêm 3 chậu',rank:next+1,top:terraces.length},'gardenUnlock',()=>reward('Vừa mở khóa',opened.join(' · '),farmIcon(0)))
   }else if(opened.length)reward('Vừa mở khóa',opened.join(' · '),farmIcon(0));
   // The news of a new level already stands on top, and one line at a time is enough.
   else if(!document.querySelector('#toast')?.matches('.compact.show'))notice('Đã hái '+(ui.f.log.harvests-(before.log.day===ui.f.log.day?before.log.harvests:0))+' ô · +'+points(ui.f.harvests-before.harvests)+' điểm vườn')
  }
 }
 return {batches,runBatch,execute};
}
