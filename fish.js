export {warmSchool} from './school-cache.js?v=088c3e386101';
import {serverNow} from './clock.js?v=088c3e386101';
import {places} from './places.js?v=088c3e386101';
import {amount} from './resources.js?v=088c3e386101';
import {reefGlass} from './reef-care.js?v=088c3e386101';
import {dishes,foodStock,foodProgress,fishTasks,packSize,packPrice} from './fish-food.js?v=088c3e386101';
import {companionPath} from './companion.js?v=088c3e386101';
import {away,masteryNames,tend,petLevel} from './farm.js?v=088c3e386101';
import {options} from './closet.js?v=088c3e386101';
import {petName} from './garden-guide.js?v=088c3e386101';
import {isOpen,lockText} from './journey.js?v=088c3e386101';
import {playGuide,reefNeeds,reefHints,lockTool,tankStep} from './play-guide.js?v=088c3e386101';
import {gradeName} from './grade-name.js?v=088c3e386101';
import {illustrations,portrait,byRarity,discovered,indexPage,speciesPage,progression} from './fish-guide.js?v=088c3e386101';
import {changeSeason,fishAction} from './world.js?v=088c3e386101';
import {
 glassPatches,schoolStatus,clearEnough,dividends,pearlRate,weak,lifeLeft,weakHours,fullHours,
 nextMeal,schoolMatches,canSell,fishUpgrade,reefMilestones,filtration,pollution,
 hybrids,pairing,mealBonus,nature,temperaments,markings,surveys,biomes,
 rarity,formName,diveShells,diveDuration,diveReward,decorCost,decorRefund,aquarium,level,species,wait,breedPlan,fishLimit,tankLimits,nextRoom,nextTank,condition,sellPrice,neededRank,fishGrade,needShells,furniture,dives
} from './aquarium.js?v=088c3e386101';
import {petSkill} from './pet-traits.js?v=088c3e386101';
import {glyph,dismissSheet,rewardTap} from './scene-ui.js?v=088c3e386101';
import {tankView} from './tank-view.js?v=088c3e386101';
import {sceneSurface} from './scene-surface.js?v=088c3e386101';

const btn=(op,text,id=0,off=false,form)=>'<button data-reef="'+op+'" data-id="'+id+'"'+(form?' data-form="'+form+'"':'')+(off?' disabled':'')+'>'+text+'</button>';
const sealedOffer='<svg class="sealedOffer" viewBox="0 0 70 52" role="img" aria-label="Chưa gặp">'+
 '<path d="M26 24V17a9 9 0 0 1 18 0v7" fill="none" stroke="#fff8dc" stroke-width="5"/>'+
 '<rect x="20" y="21" width="30" height="23" rx="7" fill="#ffd275" stroke="#fff4be" stroke-width="2"/>'+
 '<path d="M33 33a3.5 3.5 0 1 1 4 0l1 5h-6Z" fill="#80512e"/><path d="m12 13 1.6 5 4.4 2-4.4 2-1.6 5-1.6-5L6 20l4.4-2ZM57 26l1 4 4 1-4 1-1 4-1-4-4-1 4-1Z" fill="#fff8d5"/></svg>';
const closeBook='<button data-reef="close" aria-label="Về">‹ Về</button>';
const tool=(op,label)=>btn(op,glyph(op)+'<span>'+label+'</span>');
const row=(title,sub,action,icon='')=>'<article>'+icon+'<b>'+title+'<small>'+sub+'</small></b>'+action+'</article>';
const names=['Đàn cá','Cửa hàng','Lai tạo','Lặn biển','Bố trí','Thư viện'];
const tabIcons=['book','shop','breed','dive','decor','library'];
const duration=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const left=t=>Math.max(0,Math.ceil((t-serverNow())/1000));
const byFish=(a,b)=>byRarity(a.id,b.id)||a.key-b.key;
const travelTime=s=>[s>=60?Math.floor(s/60)+' phút':'',s%60?s%60+' giây':''].filter(Boolean).join(' ');
const tips=[
 'Chạm ảnh để chọn cá. Số sau dấu # là mã riêng của mỗi con. Cho ăn để lên cấp, cứ 3 điểm lớn được một cấp. Cá còn no và nước sạch từ 70% thì tự tích ngọc.',
 'Dùng ngọc để mua cá và đồ trang trí. Một số loài cần thêm vỏ ốc từ chuyến lặn. Nâng bể để tăng chỗ và mở loài mới. Cá nuôi lớn bán được giá hơn, tối đa nửa giá mua.',
 'Chọn cá bố/mẹ ngay phía trên rồi chọn bạn ghép. Cả hai cần cấp 2 và đang ở bể. Công thức lai loài mới luôn hiện trên cùng. Cá bố mẹ vẫn ở lại bể.',
 'Mỗi chuyến lặn nhận ngọc và vỏ ốc. Khi cá trở về, nhận quà để tính một lượt khảo sát. Đủ lượt sẽ có quà thêm.',
 'Lặn lần đầu để mở vùng biển. Chọn Dời, chọn hàng rồi chạm trong bể để đặt đồ. Thu hồi được hoàn nửa giá.',
 'Chạm bóng cá để xem cách mở. Đón cá về bể để thấy tên và hình. Chưa gặp gồm cả cá Thần thoại và cá Ngũ sắc.',
 'Món càng ngon thì cá no càng lâu và lớn càng nhanh. Cám tự hồi, ba món còn lại dùng phần ăn từ Đảo Mây. Chạm Nhận để lấy ngọc tích lũy.',
 'Hoàn thành từng việc rồi bấm Nhận để cất cám vào kho. Lượt lặn được tính khi nhận quà ở Lặn biển. Nhiệm vụ làm mới lúc 0 giờ Việt Nam.'
];
const tipButton=i=>'<button data-reef="tip" aria-label="Cách chơi '+(names[i]||(i===7?'Nhiệm vụ':'Kho cám'))+'" aria-expanded="false" aria-controls="reefTip">?</button>';
const tipText=i=>'<div id="reefTip" hidden>'+tips[i]+'</div>';
const fishName=f=>(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1);
// The same name in the colour of its rank. `lit` is for the dark status line.
const fishTitle=(f,lit)=>gradeName(fishGrade(f.id),(f.rare?'✦ ':'')+species[f.id][0],lit)+' · #'+(f.key+1);
export function openTable({root,user,save,refresh=save,tone,onBack}){
 if(!user.islandSeason&&changeSeason(user))refresh();
 const tank=user.aquarium=aquarium(user.aquarium);
 // The first visit starts the hunger clock on an older save.
 if(!tank.tide&&fishAction(user,'watch',0))save();
 root.innerHTML='<section class="lagoon"><canvas role="button" tabindex="0" aria-label="Chạm nước hoặc nhấn Enter để cho một cá đói ăn. Bấm Dừng để thôi cho ăn. Vuốt vệt đục hoặc nhấn phím mũi tên để lau."></canvas><span class="feedSpot" aria-hidden="true"></span>'+
  '<header>'+btn('exit','‹ Về')+'<div class="reefTitle"><strong>'+places.fish+'</strong><span class="water"></span></div><button data-reef="pantry" aria-label="Thức ăn và ngọc"><span></span><small></small></button><button data-reef="help" aria-label="Cách nuôi cá">?</button></header>'+
  '<div class="reefView" role="group" aria-label="Góc nhìn"><button data-reef="zoom" data-id="1" aria-label="Phóng to">＋</button><button data-reef="zoom" data-id="0" aria-label="Thu phóng" aria-expanded="false">1×</button><button data-reef="zoom" data-id="-1" aria-label="Thu nhỏ">−</button><button data-reef="view" aria-pressed="false" aria-label="Ẩn giao diện">⛶</button></div>'+
  '<button class="reefPrizes" data-reef="prizes" hidden></button>'+
  '<button class="pearlClam" data-reef="income" data-stage="0" hidden aria-label="Nhận ngọc tích lũy">'+
   '<svg viewBox="0 0 72 60" aria-hidden="true"><defs><linearGradient id="coralShell" x2="0" y2="1"><stop stop-color="#fff1c9"/><stop offset="1" stop-color="#ed7392"/></linearGradient><radialGradient id="moonPearl" cx=".33" cy=".24" r=".76"><stop stop-color="white"/><stop offset=".5" stop-color="#b7faff"/><stop offset="1" stop-color="#a597fd"/></radialGradient></defs>'+
   '<g class="clamLid"><path d="M35 51Q-2 25 9 19Q9 10 20 11Q26 1 36 7Q46 1 52 11Q63 10 63 19Q74 25 37 51Z" stroke="#fff2df" stroke-width="2" fill="url(#coralShell)"/><path d="M12 20L33 46 22 13M36 9V43M50 13L39 46 60 20" fill="none" stroke="#db788a" stroke-width="2"/></g>'+
   '<ellipse cx="36" cy="43" rx="28" ry="11" fill="#95457b" stroke="#ffe2c3" stroke-width="3"/><circle cx="36" cy="32" r="16" fill="url(#moonPearl)"/><path d="M7 42Q36 57 65 42Q54 70 7 42" fill="url(#coralShell)" stroke="#ffe7c6" stroke-width="2"/></svg><b></b></button>'+
  '<footer><div class="reefDepth" hidden>'+['Hàng sau','Ở giữa','Phía trước'].map((name,i)=>btn('depth',name,i-1)).join('')+btn('cancelPlace','Hủy')+'</div><output aria-live="polite"></output><div class="dishPick" role="group" aria-label="Chọn thức ăn" hidden></div><div class="bar"><button data-reef="watch" aria-pressed="false">'+glyph('feed')+'<span>Cho ăn</span></button>'+tool('book','Đàn cá')+tool('shop','Cửa hàng')+tool('decor','Bố trí')+tool('library','Thư viện')+'</div></footer><dialog aria-label="Sổ cá"></dialog></section>';
 const $=q=>root.querySelector(q),book=$('dialog'),surface=sceneSurface($('canvas')),canvas=surface.canvas,spot=$('.feedSpot');
 let watching=true;
 function disarm(){watching=true}
 const observing=()=>watching||display.classList.contains('reefCinema');
 const feedLabel=canvas.getAttribute('aria-label');
 let earned=0,caught=0;
 let active=schoolStatus(tank).danger||tank.fish.find(f=>f.key===user.reefFocus&&f.key!==tank.dive?.key)||tank.fish.find(f=>f.key!==tank.dive?.key)||tank.fish[0],notice='',until=0,feeding=false,placing=null,tab=0,dish=0,syrup=false,closed=false;
 const images=illustrations(book);
 let shelf=0,schoolFilter=0,entry=-1,preview=false,target=-1,lastPendingTasks=null;
 // Store drill-downs only. Switching a main tab starts a fresh path.
 const trail=[];
 function remember(){
  if(user.reefFocus===active.key)return;
  user.reefFocus=active.key;save()
 }
 const busy=f=>f.key===tank.dive?.key;
 const gardenFood=()=>user.farm?.food||0;
 const canServe=(i=dish)=>i?gardenFood()>=dishes[i].cost:foodStock(tank).total>0;
 const dishPrice=i=>i?amount('food',dishes[i].cost):amount('feed',1);
 // The same four buttons appear above the bar while feeding and in the pantry.
 const dishMenu=()=>dishes.map(({name,hours},i)=>'<button data-reef="dish" data-id="'+i+'" aria-pressed="'+(i===dish)+'"'+(i&&!user.farm?' disabled':'')+' class="'+(canServe(i)?'':'short')+'">'+
  '<b>'+name+'</b><small>No '+hours+' giờ</small><span>'+dishPrice(i)+'</span></button>').join('');
 function writeAmount(q,type,value,label=false,prefix=''){
  const el=$(q),key=[type,value,label,prefix].join('/');
  if(el.dataset.amount!==key){el.innerHTML=prefix+amount(type,value,label);el.dataset.amount=key}
 }
 function write(q,text){const el=$(q);if(el.textContent!==text)el.textContent=text}
 let shown='';
 function say(text){notice=text;until=Date.now()+3100;hud()}
 function timer(action,ready,title){
  return '<button data-reef="'+action+'" data-ready="'+ready+'" data-title="'+title+'" '+(left(ready)?'disabled':'')+'>'+title+'</button>'
 }
 function consume(f,now){
  const before=tank.pearls;
  if(!fishAction(user,'feed',f.key,{...(dish?{rich:true,dish,syrup}:{syrup:false}),filtered:true,helper:user.farm?.helper},now))return false;
  earned+=tank.pearls-before;
  return true
 }
 function hud(){
  if(book.open){tickBook();return}
  const t=wait(active);
  if(+display.dataset.scene!==tank.theme)display.dataset.scene=tank.theme;
  if(+display.dataset.region!==tank.region)display.dataset.region=tank.region;
  const stock=foodStock(tank),r=foodProgress(tank);
  const income=dividends(tank);
  writeAmount('header [data-reef=pantry]>span','pearl',tank.pearls+(income.amount?' ＋':''));
  const clam=$('.pearlClam'),showClam=!!tank.tide&&!placing&&!display.classList.contains('reefCinema');
  if(clam.hidden===showClam)clam.hidden=!showClam;
  if(showClam){
   if(+clam.dataset.stage!==income.stage)clam.dataset.stage=income.stage;
   const capped=tank.pearls>=999999;
   const state=income.full?'full':income.nearFull?'near':'';
   if(clam.dataset.light!==state)clam.dataset.light=state;
   const label=capped?'Ví đầy':income.amount?'+'+income.amount:'';
   write('.pearlClam b',label);
   const hint=capped?'Ví đầy':income.amount?'Nhận '+income.amount+' ngọc tích lũy':'Cách tích ngọc';
   if(clam.getAttribute('aria-label')!==hint)clam.setAttribute('aria-label',hint)
  }
  const {danger,remaining,expired}=schoolStatus(tank);
  const menu=$('.dishPick'),hideMenu=observing()||!!placing;
  if(menu.hidden!==hideMenu){menu.hidden=hideMenu;display.classList.toggle('reefFeeding',!hideMenu)}
  if(!hideMenu){
   const key=[dish,...dishes.map((_,i)=>canServe(i))].join();
   if(menu.dataset.key!==key){menu.innerHTML=dishMenu();menu.dataset.key=key}
  }
  display.classList.toggle('weakSchool',!!danger);
  const pendingTasks=fishTasks.filter(([,goal],j)=>!(r.claimed&(1<<j))&&r.done[j]>=goal).length;
  if(lastPendingTasks!==null&&pendingTasks>lastPendingTasks){
   tone('reward');notice='🎁 Hoàn thành nhiệm vụ cá! Bấm Quà để nhận thưởng.';until=Date.now()+3600
  }
  lastPendingTasks=pendingTasks;
  writeAmount('header [data-reef=pantry] small',dish?'food':'feed',dish?gardenFood():stock.total,false);
  const rewards=$('.reefPrizes'),hideRewards=!pendingTasks||placing!=null||display.classList.contains('reefCinema');
  if(rewards.hidden!==hideRewards)rewards.hidden=hideRewards;
  if(pendingTasks)write('.reefPrizes','🎁 Quà · '+pendingTasks);
  $('[data-reef=pantry]').classList.toggle('empty',!canServe());
  const purity=Math.max(0,Math.round(100-pollution(tank)*20));
  write('.water','Sạch '+purity+'% · '+biomes[tank.region]);
  if(display.dataset.water!==String(purity)){
   display.dataset.water=purity;
   display.style.setProperty('--clean',purity+'%');
  }
  display.classList.toggle('needsCleaning',tank.dirt>=filtration(tank));
  const depth=$('.reefDepth');
  if(depth.hidden!==!placing)depth.hidden=!placing;
  glass.sync(glassPatches(tank));
  if(placing)for(const button of depth.querySelectorAll('[data-reef=depth]')){
   const selected=String(+button.dataset.id===placing.z);
   if(button.getAttribute('aria-pressed')!==selected)button.setAttribute('aria-pressed',selected)
  }
  const watch=$('[data-reef=watch]');
  if(watch.disabled!==!!placing)watch.disabled=!!placing;
  if(watch.getAttribute('aria-pressed')!==String(!watching)){
   watch.setAttribute('aria-pressed',String(!watching));
   const labelEl=watch.querySelector('span');
   if(labelEl)labelEl.textContent=watching?'Cho ăn':'Dừng';
   else watch.textContent=watching?'Cho ăn':'Dừng'
  }
  const label=observing()?'Chạm cá để chọn, chạm kính để gọi cá lại gần.':feedLabel;
  if(canvas.getAttribute('aria-label')!==label)canvas.setAttribute('aria-label',label);
  const meal=dishes[dish],cost=meal.name+' · No '+meal.hours+' giờ'+(dish&&syrup&&user.farm?.nectar?' + 1 mật':'');
  const hint=tank.dirt>=filtration(tank)?'Vuốt vùng đục để cho ăn tiếp':
   !observing()?'Chạm nước · '+cost:
   danger?'Cá #'+(danger.key+1)+(expired?' đói lả · Cho ăn ngay':' đang yếu · Đói lả sau '+remaining)+(canServe()?'':' · Hết thức ăn'):
   !canServe()?dish?'Không đủ phần ăn · Chọn món khác':'Hết cám · Chạm Cám để bổ sung':
   tank.egg&&left(tank.egg.ready)===0?'Trứng đã nở · Đàn cá → Lai tạo':
   tank.dive&&left(tank.dive.ready)===0?'Đã về bến · Lặn biển':
   income.nearFull?'Cám · Kho ngọc '+(income.full?'đầy':'sắp đầy'):
   !clearEnough(tank)?'Lau bể đến 70% để tích ngọc':
   income.amount?'Cám · Nhận '+income.amount+' ngọc':'Chạm kính để gọi cá';
  // These lines are all written here, and a fish keeps the colour of its rank.
  const line=placing?'Chạm để đặt '+furniture[placing.type][0]:
   feeding?'Đã cho '+caught+' cá ăn':Date.now()<until?notice:hint;
  if(line!==shown){shown=line;$('output').innerHTML=line}
  const step=!user.hideFishGuide&&!feeding&&!placing&&!display.classList.contains('reefCinema')&&tankStep(tank,access,t);
  if(step?.[0]==='feed'&&watching)coach.show(watch,'Bấm Cho ăn để bắt đầu');
  else if(step)coach.show(step[0]==='wipe'?glass.first():step[0]==='feed'?spot:$('.bar [data-reef='+step[0]+']'),step[1]);
  else coach.clear();
 }
 function dailyQuests(r){
  const dailyRows=fishTasks.map(([name,goal,qty],j)=>({
   name,goal,qty,j,done:!!(r.claimed&(1<<j)),ready:!(r.claimed&(1<<j))&&r.done[j]>=goal
  })).sort((a,b)=>(b.ready-a.ready)||(a.done-b.done)||a.j-b.j);
  const complete=dailyRows.filter(t=>t.done||t.ready).length;
  const banner='<div class="questTide"><b>Hôm nay</b><span>'+complete+'/'+dailyRows.length+' hoàn thành</span>'+
   '<div aria-hidden="true">'+dailyRows.map((_,i)=>'<i'+(i<complete?' class="filled"':'')+'></i>').join('')+'</div></div>';
  return '<div class="feedQuests">'+banner+dailyRows.map(({name,goal,qty,j,done,ready})=>{
   const value=r.done[j],short=r.extra+qty-999;
   const action=done?'<span class="claimed">✓ Đã nhận</span>':ready?
    (short>0?'<small class="noSpace">Thiếu '+short+' chỗ</small>':btn('fishTask','Nhận',j)):
    '<span class="questCount">'+value+'/'+goal+'</span>';
   const bar=done||ready?'':'<progress value="'+value+'" max="'+goal+'" aria-label="'+name+'"></progress>';
   return '<article data-task="'+j+'" class="'+(done?'collected':ready?'ready':'')+'">'+glyph(['book','clean','map'][j])+
    '<div class="questInfo"><b>'+name+'</b><small>'+amount('feed','+'+qty,true)+'</small>'+bar+'</div>'+action+'</article>'
  }).join('')+'</div>'
 }
 function pantry(prizes=false){
  const r=foodProgress(tank);
  tab=-1;preview=false;
  book.innerHTML='<div class="reefHead"><h3>'+(prizes?'Nhiệm vụ':'Thức ăn')+'</h3>'+btn(prizes?'pantry':'prizes',prizes?'Thức ăn':'Nhiệm vụ')+tipButton(prizes?7:6)+closeBook+'</div>'+tipText(prizes?7:6)+
   '<section class="feedSupply'+(prizes?' prizes':'')+'" data-day="'+r.day+'">'+
   (prizes?dailyQuests(r):'<div class="feedBag">'+
   '<div class="feedBalance">'+portrait(26)+'<strong></strong><b>'+amount('pearl',tank.pearls,true)+'</b><span class="refill"></span></div>'+
   '<article class="pearlBank"><b>Bể '+(tank.rank+1)+' · Ngọc tích lũy<small></small></b>'+btn('income','Nhận',0,true)+'</article>'+
   row('Thêm '+packSize+' viên','Dự trữ '+tank.rations.extra,btn('pack','Mua · '+amount('pearl',packPrice),0,tank.pearls<packPrice||tank.rations.extra+packSize>999),glyph('feed'))+
   '<div class="dishList">'+dishMenu()+'</div><p class="fishRuleHint">Rau, bánh và tiệc dùng phần ăn từ Đảo Mây · Đang có '+gardenFood()+'</p></div>')+'</section>';
  showBook();book.scrollTop=0;tickBook()
 }
 function tickBook(){
  if(document.hidden||!book.open)return;
  const supply=book.querySelector('.feedSupply');
  if(supply){
   const r=foodProgress(tank),prizes=supply.classList.contains('prizes');
   if(+supply.dataset.day!==r.day){pantry(prizes);return}
   if(prizes)return;
   const stock=foodStock(tank);
   writeAmount('.feedSupply strong','feed',stock.total,true);
   const income=dividends(tank),take=book.querySelector('[data-reef=income]');
   write('.pearlBank small',income.full?'Đầy · Hãy nhận ngọc':!clearEnough(tank)?'Cần nước sạch từ 70%':income.nearFull?'Sắp đầy · Nhận ngọc':income.speed?'+'+income.speed+' ngọc/giờ':'Cho cá ăn để tích ngọc');
   const incomeKey=['pearl',income.amount||0,false,income.amount?'Nhận ':''].join('/');
   if(take.dataset.amount!==incomeKey){take.innerHTML=(income.amount?'Nhận ':'')+amount('pearl',income.amount||0,false);take.dataset.amount=incomeKey}
   if(take.disabled===!!income.amount)take.disabled=!income.amount;
   const seconds=left(stock.next);
   write('.refill','Tự hồi '+stock.free+'/'+stock.cap+(seconds?' · +1 sau '+Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):' · Đã đầy'));
   return
  }
  const t=wait(active);
  if(tab===0&&serverNow()>=nextReady&&book.querySelector('.schoolPicker')){panel(0);return}
  const vitals=tab===0&&book.querySelector('.vitals');
  if(vitals){
   const c=condition(tank,active),bonus=mealBonus(tank,active);
   for(const bar of vitals.children){
    const label=bar.lastElementChild,key=label.dataset.vital;
    const value=(key==='bond'?active.bond:key==='full'?100-c.hunger:c[key])+'%';
    if(label.textContent===value)continue;
    label.textContent=value;bar.style.setProperty('--fill',value)
   }
   const leftMin=Math.ceil(lifeLeft(active)/60000),risk=weak(active)&&!busy(active);
   const stats=$('.fishCare');
   stats.classList.toggle('weakFish',risk);
   write('.pearlPace',busy(active)?'Tạm nghỉ khi lặn':risk?leftMin?'Đói lả sau '+Math.floor(leftMin/60)+' giờ '+leftMin%60+' phút':'Đang đói lả · Chưa tạo ngọc':!clearEnough(tank)?'Cần nước sạch từ 70%':(!active.fed||active.fed<active.life?'Sau khi ăn · ':'')+'+'+pearlRate(active)+' ngọc/giờ');
   write('.careTip',busy(active)?'Đang lặn':tank.dirt>=filtration(tank)?'Vuốt vùng đục để lau':risk?'Cá đang yếu · Cho ăn ngay':
    t?'Bữa sau · '+duration(t):bonus?'Thả thức ăn · +'+bonus+' ngọc':c.health<70||c.joy<50&&tank.dirt?'Vuốt vùng đục để lau':'Sẵn sàng ăn')
  }
  for(const b of book.querySelectorAll('[data-ready]')){
   const n=left(+b.dataset.ready);
   const label=n?Math.ceil(n/60)>1?Math.ceil(n/60)+' phút':n+'s':b.dataset.title;
   if(b.disabled!==(n>0))b.disabled=n>0;
   if(b.textContent!==label)b.textContent=label
  }
 }
 dismissSheet(book,'.reefHead',back);
 book.addEventListener('cancel',e=>{
  e.preventDefault();
  if(e.detail==='outside'){trail.length=0;preview=false;book.close()}else back()
 });
 const display=$('.lagoon'),coach=playGuide(display),view=$('.reefView');
 const tools=[1,2,16,4,8,2];
 let access=-1,held='';
 // The character level opens three of the tools for a new player. The tank's own
 // steps still come first in the list of reasons once that level is reached.
 const levelLock=tab=>{
  const key=[,,'breed','dive','decor'][tab];
  return key&&!isOpen(user,key)?lockText(key):''
 };
 function unlock(){
  const next=reefMilestones(tank,user.reefTools);
  if(access===next&&held===levelLock(4))return;
  access=user.reefTools=next;held=levelLock(4);
  for(const [op,mask] of Object.entries(reefNeeds)){
   lockTool($('[data-reef='+op+']'),op==='decor'&&held||(access&mask?'':reefHints[mask]))
  }
  $('[data-reef=library]').hidden=!(access&2);
  if(access&2)view.classList.remove('resetOnly');
  view.hidden=!(access&2)&&!view.classList.contains('resetOnly');
  display.classList.toggle('smallSchool',!(access&4))
 }
 unlock();
 const [zoomIn,zoomReset,zoomOut]=display.querySelectorAll('[data-reef=zoom]');
 const glass=reefGlass(spot,()=>!placing&&!feeding&&!book.open,patches=>{
  let done=0;
  for(const patch of patches){
   if(!fishAction(user,'wipe',tank.dirt,{patch}))break;
   done++
  }
  if(!done)return;
  disarm();glass.sync(glassPatches(tank));save();tone('water');
  if(tank.dirt)hud();else say('Nước trong veo!')
 });
 const reef=tankView(surface,tank,{
  glass,
  zoom(value){
   // Even before the toolbar unlocks, a pinch must be reversible.
   if(!(access&2)){
    view.classList.toggle('resetOnly',value!==1);
    if(view.hidden!==(value===1))view.hidden=value===1
   }
   const label=Math.round(value*10)/10+'×';
   if(zoomReset.textContent!==label)zoomReset.textContent=label;
   zoomReset.setAttribute('aria-label',value===1?'Thu phóng':'Đặt lại góc nhìn');
   view.classList.toggle('changed',value!==1);
   if(zoomIn.disabled!==(value>=1.95))zoomIn.disabled=value>=1.95;
   if(zoomOut.disabled!==(value<=.76))zoomOut.disabled=value<=.76
  },
  graphics:user.graphics,selected:()=>active.key,watching:observing,cinema:()=>display.classList.contains('reefCinema'),hud,paused:()=>book.open,placing:()=>placing,
  select(f){
   disarm();active=f;remember();tone('water');
   say(gradeName(fishGrade(f.id),species[f.id][0]+' · '+rarity[fishGrade(f.id)],true)+' · Cấp '+level(f)+(f.rare?' · Ánh kim':''))
  },
  dropped(f,now){
   if(observing())return false;
   if(!canServe()){
    disarm();reef.finishMeal();pantry();return false
   }
   if(!feeding)earned=caught=0;
   if(!consume(f,now)){say('Chưa thể cho ăn.');return false}
   caught++;syrup=false;feeding=true;active=f;user.reefFocus=f.key;
   unlock();save();if(+canvas.dataset.focus!==f.key)reef.focusOn(f.key);tone('sow');until=0;hud();return true
  },
  blocked(selected){
   say(tank.dirt>=filtration(tank)?'Vuốt vùng đục để lau':selected&&wait(selected)?'Cá đã no · '+duration(wait(selected)):'Đàn cá đã no hoặc đang lặn.')
  },
  eaten(){
   feeding=false;rewardTap();tone('reward');reef.sync();
   if(book.open&&book.querySelector('.fishFocus'))panel(0);
   say((caught===1?fishTitle(active,true):caught+' cá đã ăn')+' · +'+earned+' ngọc')
  },
  place(x){
   if(!placing||display.classList.contains('reefCinema'))return;
   const {type,move,z,from}=placing;placing=null;
   commit('place',type,{x,z,move,from});reef.zoom(0)
  }
 });
 function currentFish(f,role){
  return '<div class="chosenFish">'+portrait(f.id,f.form,f.rare,f.mark)+'<div><small>'+role+'</small><b>'+fishTitle(f)+' · Cấp '+level(f)+'</b></div>'+btn('tab','Đổi cá',0)+'</div>'
 }
 function expedition(f){
  const mission=tank.dive,diver=mission?tank.fish.find(busy):f;
  const intro=mission?row('Đang lặn · '+dives[mission.area][0],fishTitle(diver),timer('return',mission.ready,'Nhận quà'),portrait(diver.id)):
   currentFish(f,'Cá đi lặn')+(tank.fish.length===1?'<p>Cần thêm một cá ở lại bể.</p>':'');
  return intro+'<div class="diveRoutes">'+dives.map(([name,l],j)=>{
   const {goal,pearls,drops,seeds}=surveys[j],visits=tank.visits[j],done=tank.mapped[j];
   const reason=level(diver)<l?'Cần cấp '+l:tank.fish.length<2?'Cần 2 cá':'';
   const send=mission?'':btn('dive',reason||'Lặn · '+travelTime(diveDuration(diver,j)),j,!!reason||!free(diver));
   const prize=done?'Đã nhận quà':amount('pearl',pearls,true)+' '+amount('water',drops,true)+(seeds?' '+amount('seed',seeds,true):'');
   const action=!done&&visits>=goal?btn('survey','Nhận quà',j):visits?btn('region',tank.region===j+1?'Đang ở':'Đến vùng',j+1,tank.region===j+1):'';
   return '<section class="seabed" data-zone="'+j+'"><div class="diveTitle"><b>'+name+'</b><small>Cấp '+l+'</small></div>'+
    '<div class="diveLoot">'+amount('pearl',diveReward(diver,j),true)+' '+amount('shell',diveShells(diver,j),true)+'</div>'+send+
    '<div class="survey"><b>Khảo sát '+Math.min(visits,goal)+'/'+goal+'</b>'+action+'<progress aria-label="Khảo sát '+name+'" value="'+Math.min(visits,goal)+'" max="'+goal+'"></progress><small>'+prize+'</small></div></section>'
  }).join('')+'</div>'
 }
 function breeding(f,room){
  const egg=tank.egg;
  if(egg)return '<div class="breedEgg">'+row(species[egg.id][0],room?'Đang ấp · Chờ nở để đón cá mới':'Cần 1 chỗ trống trong bể để đón cá',room?timer('hatch',egg.ready,'Đón cá'):btn('tab','Về đàn',0),portrait(egg.id))+'</div>';
  const match=pairing(tank,target);
  if(match&&!match.every(Boolean)){
   const recipe=hybrids.find(r=>r[2]===target);
   return '<div class="breedTarget"><h3>Ghép đôi để đón '+species[target][0]+'</h3><p>Cần đủ 2 cá cấp 2 đang ở bể.</p>'+match.map((fish,j)=>
    row(species[recipe[j]][0],fish?'Sẵn sàng · #'+(fish.key+1):'Cần cá cấp 2 đang ở bể',fish?'':btn('species','Tra loài',recipe[j]),portrait(recipe[j]))).join('')+btn('breedPick','Chọn cặp khác',-1)+'</div>'
  }
  const eligible=a=>level(a)>=2&&!busy(a);
  const readyFish=tank.fish.filter(eligible).sort(byFish);
  if(!match&&!eligible(f)&&readyFish.length){f=active=readyFish[0];remember()}
  const sortedAll=tank.fish.slice().sort((a,b)=>(Number(eligible(b))-Number(eligible(a)))||byFish(a,b));
  const picker=!match?'<div class="breedStep"><b>1. Chọn cá bố/mẹ</b><small>'+readyFish.length+'/'+tank.fish.length+' cá sẵn sàng (từ Cấp 2)</small></div>'+
   '<div class="breedPicker" aria-label="Chọn cá bố mẹ">'+sortedAll.map(a=>{
    const ok=eligible(a),picked=a===f;
    const tag=busy(a)?'Đang lặn':level(a)<2?'Cấp '+level(a):'Cấp '+level(a);
    return '<button data-reef="breedPick" data-id="'+a.key+'" aria-pressed="'+picked+'" class="'+(ok?'ready':'wait')+'">'+
     portrait(a.id,a.form,a.rare,a.mark)+'<b>'+(a.rare?'✦ ':'')+'#'+(a.key+1)+'</b><small>'+tag+'</small></button>'
   }).join('')+'</div>':'';
  const needMore=!match&&readyFish.length<2?'<div class="breedNotice"><b>Cần ít nhất 2 cá từ Cấp 2 đang ở bể</b><small>Hiện có '+readyFish.length+'/2 cá đủ điều kiện. Cho cá ăn 3 bữa để lên Cấp 2.</small>'+btn('tab','Về Đàn cá',0)+'</div>':'';
  const fullNotice=!room?'<div class="breedNotice warn"><b>Bể đã đầy · Cần 1 chỗ trống cho trứng</b><small>Chuyển 1 cá sang bể phụ hoặc nâng bể để tiếp tục ấp.</small><div class="breedNoticeActs">'+btn('tab','Sang bể phụ',0)+(tank.rank<4?btn('tab','Nâng bể',1):'')+'</div></div>':'';
  const rawMates=match?[match[1]]:tank.fish.filter(a=>a!==f);
  const cards=rawMates.map(a=>{
   const plan=breedPlan(f,a),rank=plan?neededRank(plan.id):0;
   const isHybrid=!!plan&&hybrids.some(([i,j,out])=>out===plan.id&&(i===f.id&&j===a.id||i===a.id&&j===f.id));
   const isNew=!!plan&&!discovered(tank,plan.id);
   const reason=!room?'Bể đầy':busy(f)||busy(a)?'Đang đi lặn':!plan?(level(f)<2?'Cá chọn chưa cấp 2':'Bạn ghép chưa cấp 2'):tank.rank<rank?'Cần bể cấp '+(rank+1):tank.pearls<plan.cost?'Thiếu '+amount('pearl',plan.cost-tank.pearls,true):'';
   return {a,plan,isHybrid,isNew,reason}
  }).sort((x,y)=>(Number(!x.reason)-Number(!y.reason))||(Number(x.isNew&&x.isHybrid)-Number(y.isNew&&y.isHybrid))||(Number(x.isHybrid)-Number(y.isHybrid))||(Number(!!x.plan)-Number(!!y.plan))||byFish(x.a,y.a));
  const step2=cards.length?'<div class="breedStep"><b>2. Chọn bạn ghép cho '+fishTitle(f)+'</b><small>'+(match?'Công thức loài đang tra':'Ưu tiên công thức lai và loài mới')+'</small></div>':'';
  return picker+fullNotice+needMore+step2+
   (cards.length?'<div class="reefPairs">'+cards.map(({a,plan,isHybrid,isNew,reason})=>{
    const badge=isHybrid?'<span class="hybridTag'+(isNew?' fresh':'')+'">'+(isNew?'✦ Lai loài mới':'✦ Công thức lai')+'</span>':'';
    const result=plan?portrait(plan.id)+'<div><small>Cá con dự kiến</small><b>'+species[plan.id][0]+'</b><small>'+travelTime(plan.seconds)+' · '+plan.chance+'% ánh kim</small></div>':'<div><small>Chưa đủ điều kiện</small><b>Cần cả 2 cá cấp 2</b><small>Cho cá ăn đủ 3 bữa</small></div>';
    return '<div class="pairCard'+(isHybrid?' hybrid':'')+(reason?' locked':'')+'">'+badge+
     '<div class="pairBody"><div class="pairParent">'+portrait(a.id,a.form,a.rare,a.mark)+'<div><small>Bạn ghép</small><b>'+fishTitle(a)+'</b><small>Cấp '+level(a)+' · Thân '+a.bond+'%</small></div></div>'+
     '<span class="pairArrow" aria-hidden="true">→</span>'+
     '<div class="pairChild">'+result+'</div></div>'+
     btn('breed',reason||'Ấp trứng · '+amount('pearl',plan.cost,true),a.key,!!reason)+'</div>'
   }).join('')+'</div>':btn('tab','Đón thêm cá',1))
 }
 // Reveal the active choice without scrolling the dialog or resetting the strip.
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
 let bookTimer;
 function showBook(){
  coach.clear();
  if(!book.open)book.showModal();
  clearInterval(bookTimer);
  if(book.querySelector('.vitals,[data-ready],.schoolPicker,.feedSupply'))bookTimer=setInterval(tickBook,500)
 }
 let nextReady=Infinity;
 function fishStrip(matches){
  const evoCount=schoolMatches(tank,3).length;
  const filters=tank.fish.length>1?'<div class="schoolFilters" aria-label="Lọc đàn cá">'+
   [[0,'Tất cả ('+tank.fish.length+')'],[3,'Nâng bậc'+(evoCount?' ('+evoCount+')':'')]].map(([n,label])=>
    '<button data-reef="showFish" data-id="'+n+'" aria-pressed="'+(schoolFilter===n)+'">'+label+'</button>').join('')+'</div>':'';
  // Species chips use the static atlas even for evolved fish. Only the selected
  // portrait needs a detailed model, and its individual pattern remains visible.
  const chips=matches.map(a=>'<button data-reef="jump" data-id="'+a.key+'" aria-label="'+fishName(a)+'"'+(a===active?' disabled':'')+'>'+
   portrait(a.id)+'<small>'+(a.rare?'✦ ':'')+'#'+(a.key+1)+'</small></button>').join('');
  return '<div class="schoolPicker">'+filters+'<div class="schoolJump" aria-label="Chọn nhanh">'+
   (chips||'<small role="status">Chưa có cá đủ điều kiện nâng bậc</small>')+'</div></div>'
 }
 function store(){
  const categories=['Cá cảnh','Trang trí','Nâng bể','Bán cá'].map((label,j)=>
   '<button data-reef="shelf" data-id="'+j+'" aria-pressed="'+(shelf===j)+'">'+label+'</button>').join('');
  const limit=fishLimit(tank),full=tank.fish.length+Number(!!tank.egg)>=limit;
  const upgrade=tank.rank===4?'Tối đa':'Nâng '+amount('pearl',nextTank(tank),true);
  const status='<div class="fishStock">Bể '+(tank.rank+1)+' · '+tank.fish.length+'/'+limit+(tank.egg?' · 1 trứng':'')+'</div>';
  const item=(picture,name,reason,action)=>'<div class="reefItem">'+picture+'<b>'+name+'</b><small>'+reason+'</small>'+action+'</div>';
  let items;
  if(!shelf)items=species.slice(0,access&4?species.length:3).map((_,id)=>id).sort(byRarity).map(id=>{
   const [name,price]=species[id];
   const rank=neededRank(id),grade=fishGrade(id),shells=needShells(id),cost=price||5;
   const buy=btn('buy',amount('pearl',cost,true),id,full||tank.rank<rank||tank.shells<shells||tank.pearls<cost);
   if(!discovered(tank,id)){
    const requirements=tank.rank<rank?['Cần bể '+(rank+1)]:[];
    if(shells)requirements.push(shells+' vỏ ốc');
    if(full)requirements.push('Bể đầy');
    if(!requirements.length)requirements.push('Chưa gặp');
    return '<div class="reefItem unseen" data-tier="'+grade+'">'+sealedOffer+'<b>'+gradeName(grade,rarity[grade])+'</b><small>'+requirements.join(' · ')+'</small>'+buy+'</div>'
   }
   const reason=full?'Bể đầy':tank.rank<rank?'Cần bể '+(rank+1):shells?shells+' vỏ ốc':'Đã gặp';
   return item(portrait(id),gradeName(grade,name),reason,buy)
  }).join('');
  else if(shelf===1)items=furniture.map(([name,cost],id)=>{
   const count=tank.decor.filter(d=>d.type===id).length;
   return item('<span class="reefOrnament" style="background-position:'+id%4*100/3+'% '+Math.floor(id/4)*100+'%"></span>',name,tank.decor.length>=12?'Đã đủ 12 món':count?'Trong bể · '+count:'Chọn vị trí',btn('place',amount('pearl',cost,true),id,tank.pearls<cost||tank.decor.length>=12))
  }).join('');
  else if(shelf===3)items=[...tank.fish,...tank.reserve].sort((a,b)=>sellPrice(b)-sellPrice(a)||a.key-b.key).map(f=>{
   const stored=tank.reserve.includes(f),ok=canSell(tank,f)&&(stored||free(f));
   return item(portrait(f.id,f.form,f.rare,f.mark),fishTitle(f),busy(f)?'Đang đi lặn':!ok?'Cần giữ lại một cá':'Cấp '+level(f)+(stored?' · Bể phụ':''),btn('sell','Bán '+amount('pearl',sellPrice(f)),f.key,!ok))
  }).join('');
  else{
   const gain=nextRoom(tank);
   const steps=tankLimits.map((cap,idx)=>'<span class="'+(idx===tank.rank?'now':idx<tank.rank?'done':'')+'">Cấp '+(idx+1)+'<b>'+cap+' cá</b></span>').join('');
   items='<div class="reefUpgrade">'+glyph('water')+'<b>Bể cấp '+(tank.rank+1)+' · Tối đa '+limit+' cá</b><p>Lọc '+filtration(tank)*3+' phần · '+(tank.rank<4?'Cấp sau thêm '+(gain?gain+' chỗ, ':'')+'5 lượt lọc và 5 cám':'Đã đạt cấp tối đa')+'</p>'+
    '<div class="tankSteps" aria-label="Sức chứa các cấp bể">'+steps+'</div>'+
    btn('upgrade',upgrade,0,tank.rank===4||tank.pearls<nextTank(tank))+'</div>'
  }
  return '<div class="reefShelves">'+categories+'</div>'+status+'<div class="reefShop">'+items+'</div>'
 }
 function helperCard(){
  const farm=user.farm,k=farm?.helper;
  if(!k)return '';
  const titles=options.find(o=>o.slot===32).list;
  const name=i=>petName(user.petNames?.[i])||titles[i];
  const rank=farm.mastery[k],path=companionPath(k,rank||1);
  const sk=petSkill(k,petLevel(user,k),!!farm.awakened?.includes(k));
  const choices=farm.hatched.filter(i=>!away(farm,i));
  const icon='<i class="reefHelper" style="background-position:'+(k-1)%7/.06+'% '+Math.floor((k-1)/7)/.06+'%"></i>';
  return '<details class="reefPartner"><summary>'+icon+'Trợ thủ: '+name(k)+' · Cấp '+petLevel(user,k)+(sk?.kind==='pearl'?' (+'+sk.value+'% ngọc)':'')+'</summary>'+
   (sk?.kind==='pearl'?'<p><b>✨ '+sk.name+':</b> '+sk.summary+'.</p>':'')+
   '<p>Bậc '+masteryNames[rank]+' · '+(rank?'Mỗi bữa cho cá +1 thân thiết. ':'Nâng bậc Đồng hành trong Đảo Pet để mở thưởng. ')+species[path.fish][0]+' '+path.reward+'.</p>'+
   (choices.length<2?'':'<label>Đổi trợ thủ <select aria-label="Đổi trợ thủ">'+choices.map(i=>'<option value="'+i+'"'+(i===k?' selected':'')+'>'+name(i)+'</option>').join('')+'</select></label>')+
   '</details>'
 }
 // Keep the two long lists out of the quick picker. A full tank and
 // reserve can otherwise create 40 hidden rows on every selection.
 book.addEventListener('toggle',({target:list})=>{
  if(!list.open||!list.dataset.list||!book.contains(list))return;
  const rows=list.dataset.list==='reserve'?
   [...tank.reserve].sort(byFish).map(a=>row(fishTitle(a),'Cấp '+level(a),btn('release','Đưa về',a.key,tank.fish.length+Number(!!tank.egg)>=fishLimit(tank)),portrait(a.id,a.form,a.rare,a.mark))).join(''):
   [...tank.fish].sort(byFish).map(a=>row(fishTitle(a),formName(a.id,a.form)+' · Cấp '+level(a)+(busy(a)?' · Đi lặn':weak(a)?' · Đang yếu':' · '+a.meals+' bữa'),btn('select',a===active?'Đã chọn':'Chọn',a.key),portrait(a.id,a.form,a.rare,a.mark))).join('');
  list.removeAttribute('data-list');
  list.insertAdjacentHTML('beforeend',rows);
  images.draw()
 },true);
 function fishDetails(f){
  return '<section class="fishFocus">'+progression(tank,f,btn,preview,free(f),!!(access&2))+'</section>'+
   '<section class="fishCare"><div class="vitals">'+[['full','No'],['health','Sức khỏe'],['bond','Thân thiết']].map(([j,s])=>'<span>'+s+' <b data-vital="'+j+'"></b></span>').join('')+'</div>'+
   '<div class="fishNow"><b class="careTip"></b><span class="pearlPace"></span></div>'+
   (access&4?row('Bán cá này',canSell(tank,f)?'Nuôi lớn hơn thì giá cao hơn':busy(f)?'Đang đi lặn':'Bể cần còn ít nhất một cá',btn('sell','Bán '+amount('pearl',sellPrice(f)),f.key,!free(f)||!canSell(tank,f))):'')+
   helperCard()+
   (dish&&user.farm?.nectar?row('Mật','+3 ngọc/bữa',btn('syrup',syrup?'Đang bật':'Đang tắt')):'')+
   '<details><summary>Đặc tính &amp; thưởng</summary><p>'+temperaments[nature(f)]+' · '+markings[f.mark]+' · Hợp '+biomes[neededRank(f.id)+1]+' (+1 thân/bữa)</p>'+
   '<p>Bữa gần nhất: '+dishes[f.diet||0].name+', no '+fullHours(f)+' giờ. Ăn tiếp được sau một phần tư thời gian đó, riêng cá cấp 1 sau 5 phút.</p>'+
   '<p>Bữa sau được thêm 2 ngọc khi cá khỏe từ 70%, vui từ 50%.</p>'+
   (nature(f)===2?'<p>Có bạn cùng loài trong bể thưởng thêm 1 ngọc.</p>':'')+'</details>'+
   (access&4?'<details class="refuge" data-list="reserve"><summary>Bể phụ · '+tank.reserve.length+'/20</summary>'+
   row(fishTitle(f),'An toàn · Không tích ngọc',btn('shelter','Chuyển vào',f.key,!free(f)||tank.reserve.length>=20||tank.fish.length<=(tank.dive?2:1)))+'</details>'+
   '<details data-list="fish"><summary>Quản lý · '+tank.fish.length+'/'+fishLimit(tank)+'</summary></details>':'')+'</section>';
 }
 let alignFrame=0;
 function chooseFish(f){
  const layout=book.querySelector('.schoolLayout'),strip=layout?.querySelector('.schoolJump');
  const chip=strip?.querySelector('[data-id="'+f.key+'"]');
  if(!chip||serverNow()>=nextReady){panel(0);return}
  const offset=strip.scrollLeft;
  strip.querySelector(':disabled').disabled=false;
  chip.disabled=true;
  layout.querySelector('.fishFocus').remove();
  layout.querySelector('.fishCare').remove();
  layout.insertAdjacentHTML('beforeend',fishDetails(f));
  images.draw();tickBook();
  cancelAnimationFrame(alignFrame);
  alignFrame=requestAnimationFrame(()=>{
   if(book.open&&chip.isConnected&&chip.disabled)revealChoice(chip,offset)
  })
 }
 function panel(i=tab){
  if(levelLock(i)||!(access&tools[i])&&!(i===1&&shelf===1&&access&8))return;
  const left=book.querySelector('.schoolJump')?.scrollLeft||0;
  const nav=book.querySelector('.reefTabs')?.scrollLeft||0;
  const oldScroll=book.open&&tab===i&&!book.querySelector('.speciesCard')?book.scrollTop:0;
  if(i!==0)preview=false;
  tab=i;
  if(tank.fish.length<2)schoolFilter=0;
  // Only the school tab needs the sorted list. Refresh its meal filter
  // when a fish becomes eligible instead of sorting twice per second.
  const now=serverNow();
  const matches=i===0?(schoolFilter?schoolMatches(tank,schoolFilter,now):tank.fish.slice()).sort(byFish):null;
  nextReady=Infinity;
  if(i===0&&schoolFilter===1)for(const fish of tank.fish){
   const ready=nextMeal(fish);
   if(fish.key!==tank.dive?.key&&ready>now)nextReady=Math.min(nextReady,ready)
  }
  if(!i&&!matches.includes(active)&&matches.length){
   active=matches[0];preview=false;remember();reef.select(active.key)
  }
  const f=active,room=tank.fish.length<fishLimit(tank);
  const tabs=names.map((n,j)=>'<button data-reef="tab" data-id="'+j+'" aria-pressed="'+(j===i)+'">'+glyph(tabIcons[j])+'<span>'+n+'</span></button>');
  const detail=i===5&&entry>=0;
  const head='<div class="reefNav"><div class="reefHead">' +
   '<b class="reefWallet">'+amount('pearl',tank.pearls,false)+amount(dish?'food':'feed',dish?gardenFood():foodStock(tank).total,false)+(tank.shells?amount('shell',tank.shells,false):'')+'</b>'+tipButton(i)+closeBook+'</div>'+
   (detail?'':'<div class="reefTabs" style="--tabs:'+tabs.length+'">'+tabs.join('')+'</div>')+'</div>';
  let body='';
  if(!i&&!matches.length)body=fishStrip(matches)+btn('showFish','Xem tất cả',0);
  else if(!i)body='<div class="schoolLayout">'+fishStrip(matches)+fishDetails(f)+'</div>';
  if(i===5)body=entry===-1?indexPage(tank):speciesPage(tank,entry,btn);
  if(i===1)body=store();
  if(i===2)body=breeding(f,room);
  if(i===3)body=expedition(f);
  if(i===4)body='<h3>Vùng biển</h3><div class="indexFilter">'+biomes.map((name,j)=>btn('region',name+(j&&!tank.visits[j-1]?' · Khóa':''),j,tank.region===j||j&&!tank.visits[j-1])).join('')+
   '</div><p>Lặn mở vùng mới · +1 thân thiết ở vùng ưa thích.</p>'+row('Ánh sáng',['Bình minh','Chiều hồng','Trăng ngọc'][tank.theme],btn('scene','Đổi'))+'<p>Thu hồi được hoàn nửa giá.</p>'+
   btn('goDecor','Mua trang trí ›')+
   tank.decor.map((d,j)=>row(furniture[d.type][0]+' #'+(j+1),'Cấp '+d.rank+(d.rank===3?' · Tối đa':d.rank===1?' · Thêm lá':' · Thêm pha lê'),
    '<div class="ornamentTools">'+(d.rank<3?btn('polish','Nâng '+amount('pearl',decorCost(d)),j,tank.pearls<decorCost(d)):'')+btn('move','Dời',j)+btn('remove','Thu +'+amount('pearl',decorRefund(d)),j)+'</div>')).join('');
  book.innerHTML=head+tipText(i)+body;
  const select=book.querySelector('.reefPartner select');
  if(select)select.onchange=()=>{
   if(tend(user,+select.value,'helper')){save();tone('reward')}
   panel(0);book.querySelector('.reefPartner').open=true
  };
  if(i===1&&(levelLock(4)||!(access&8)))lockTool(book.querySelector('[data-reef=shelf][data-id="1"]'),levelLock(4)||reefHints[8]);
  for(const button of book.querySelectorAll('.reefTabs button')){
   const mask=tools[+button.dataset.id];
   const held=levelLock(+button.dataset.id);
   if(held||!(mask&access))lockTool(button,held||reefHints[mask])
  }
  if(i===1&&!(access&4)&&!user.hideFishGuide){
   const offer=book.querySelector('[data-reef=buy][data-id="1"]:enabled')||book.querySelector('[data-reef=buy]:enabled');
   if(offer)offer.dataset.guided=''
  }
  showBook();images.draw();
  book.scrollTop=detail?0:oldScroll;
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
  const purse=tank.pearls;
  if(!fishAction(user,op,id,args)){
   if(book.open)panel();else say(op==='place'?'Chưa thể đặt món này. Ngọc vẫn được giữ.':'Chưa đủ điều kiện.');
   return
  }
  if(op==='buy'||op==='hatch'||op==='release')active=tank.fish.at(-1);
  if(op==='buy')reef.arrive(active.key);
  if(!tank.fish.includes(active)||busy(active))active=tank.fish.find(f=>!busy(f))||tank.fish[0];
  user.reefFocus=active.key;unlock();reef.sync();save();tone(op==='breed'?'breed':'reward');
  if(book.open){
   if(['shelter','release','evolve','sell','breed','dive','upgrade','polish','remove','return'].includes(op))panel();
   else book.close()
  }
  say(({buy:'Chào bạn mới!',place:args?.move!==undefined?'Đã dời đồ · Miễn phí':'Đã trang trí bể',region:biomes[tank.region]+' · Đã đổi vùng biển',hatch:'Trứng nở rồi!',sell:'Đã bán · +'+(tank.pearls-purse)+' ngọc'})[op]||'Đã cập nhật bể')
 }
 root.onclick=e=>{
  const b=e.target.closest('[data-reef]');if(!b||b.disabled)return;
  const op=b.dataset.reef,id=+b.dataset.id;
  if(b.dataset.lock){
   if(!book.open)say(b.dataset.lock);
   else{
    const bar=book.querySelector('.reefNav');
    if(!bar.querySelector('.reefLockReason'))bar.insertAdjacentHTML('beforeend','<div class="reefLockReason" role="status"></div>');
    bar.querySelector('.reefLockReason').textContent=b.dataset.lock
   }
   return
  }
  if(op==='tip'){
   const note=book.querySelector('#reefTip');
   note.hidden=!note.hidden;b.setAttribute('aria-expanded',String(!note.hidden));
   if(!note.hidden)book.scrollTop=0;
   return
  }
  if(op==='coach'){user.hideFishGuide=!user.hideFishGuide;save();book.close();return}
  if(op==='watch'){
   if(placing)return;
   if(watching&&!canServe()){pantry();return}
   watching=!watching;until=0;hud();return
  }
  if(op==='dish'){
   if(!dishes[id]||id&&!user.farm)return;
   dish=id;if(!dish)syrup=false;until=0;tone('guide');
   if(book.open){const top=book.scrollTop;if(tab<0)pantry();else panel();book.scrollTop=top}else hud();
   return
  }
  if(op==='view'){
   if(placing){placing=null;reef.zoom(0)}
   disarm();const hide=display.classList.toggle('reefCinema');
   b.setAttribute('aria-pressed',String(hide));b.setAttribute('aria-label',hide?'Hiện giao diện':'Ẩn giao diện');hud();return
  }
  if(op==='exit'){back();return}
  if(['book','library','shop','decor','help','pantry','prizes'].includes(op)){
   disarm();if(feeding)reef.finishMeal();hud()
  }
  if(op==='tab'||!book.open)trail.length=0;
  else if(['pantry','prizes','species','pair','offer','goDecor'].includes(op)){
   const prizes=!!book.querySelector('.feedSupply.prizes');
   // Food and quests link to each other. Avoid a back-and-forth loop.
   if(tab<0&&trail.at(-1)?.tab<0)trail.pop();
   else{
    trail.push({tab,entry,target,shelf,schoolFilter,preview,prizes,key:active.key,top:book.scrollTop});
    if(trail.length>24)trail.shift()
   }
  }
  if(op==='pantry'||op==='prizes'){placing=null;pantry(op==='prizes');tone('guide');return}
  if(op==='income'){
   if(placing||display.classList.contains('reefCinema'))return;
   if(!dividends(tank).amount){
    say(tank.pearls>=999999?'Ví ngọc đã đầy':!clearEnough(tank)?'Lau bể đến 70% để tích ngọc':'Cho cá ăn để tích ngọc');return
   }
   const before=tank.pearls;
   const helper=user.farm?.helper;
   if(fishAction(user,'income',0,helper?{helper}:{})){
    save();tone('reward');rewardTap();if(book.open)book.close();say('+'+(tank.pearls-before)+' ngọc từ đàn cá')
   }else tickBook();
   return
  }
  if(op==='pack'||op==='fishTask'){
   if(fishAction(user,op,id)){save();tone('reward');rewardTap()}
   pantry(op==='fishTask');hud();return
  }
  if(op==='pair'){
   if(levelLock(2)){book.close();say(levelLock(2));return}
   if(!(access&16)){
    book.innerHTML='<div class="reefHead"><h3>Lai tạo</h3>'+closeBook+'</div><p>Nuôi hai cá đến cấp 2 để mở Lai tạo. Mỗi cá cần 3 bữa.</p>'+btn('tab','Xem đàn cá');
    return
   }
   target=id;
   const pair=pairing(tank,id);
   if(pair?.every(Boolean))active=pair[0];
   panel(2);return
  }
  if(op==='breedPick'){
   target=-1;
   const choice=tank.fish.find(f=>f.key===id);
   if(choice){active=choice;remember();reef.select(id)}
   panel(2);return
  }
  if(op==='tab'||op==='close')target=-1;
  if(op==='library'||op==='species'||op==='tab'&&id===5){
   placing=null;entry=op==='species'?id:-1;
   panel(5);tone('guide');return
  }
  if(op==='offer'){
   if(!(access&2)){book.close();say(reefHints[2]);return}
   if(!(access&4)&&id>=3){book.close();say('Đón cá thứ hai để mở thêm loài.');return}
   shelf=0;panel(1);
   const offer=book.querySelector('[data-reef=buy][data-id="'+id+'"]')?.closest('.reefItem');
   if(offer){
    offer.classList.add('fromLibrary');
    offer.style.scrollMarginTop=book.querySelector('.reefNav').offsetHeight+'px';
    offer.scrollIntoView({block:'center'})
   }
   return
  }
  if(op==='goDecor'){shelf=1;panel(1);return}
  if(op==='shop')shelf=0;
  if(op==='shelf'){
   if(id===shelf||!(access&2)&&id!==1)return;
   if(id===1&&!(access&8)){say(reefHints[8]);return}
   shelf=id;panel(1);book.scrollTop=0;return
  }
  if(op==='showFish'){preview=false;schoolFilter=id;panel(0);return}
  if(op==='preview'){preview=!preview;panel(0);return}
  if(op==='evolve'){
   const form=+b.dataset.form;
   if(!free(active)||id!==active.key||!schoolMatches(tank,schoolFilter).includes(active)||fishUpgrade(tank,active)?.form!==form){panel(0);return}
   preview=false;schoolFilter=0;commit(op,id,{form});return
  }
  if(op==='help'){
   tone('guide');
   const goals=[[1,'Bữa đầu','feed'],[2,'Cửa hàng','shop'],[4,'Lặn biển','book'],[8,'Trang trí','decor'],[16,'Lai tạo','library']];
   book.innerHTML='<div class="reefHead"><h3>'+places.fish+'</h3>'+closeBook+'</div><p>Bấm Cho ăn rồi chọn món. Mỗi lần chạm nước thả một phần cho một cá đói. Bấm Dừng khi xong. Chạm cá khi đang ngắm để chọn riêng. Vuốt trực tiếp lên vệt đục để lau.</p>'+
    '<p>'+dishes.map(d=>d.name+' no '+d.hours+' giờ').join(', ')+'. Cá tạo ngọc suốt thời gian còn no nếu bể sạch từ 70%. Chạm sò dưới đáy bể để nhận. Cấp, phẩm, tiến hóa và ánh kim tăng thu nhập.</p>'+
    '<p>Hết no thì cá yếu dần. Sau thêm '+weakHours+' giờ cá đói lả. Cá không mất, cho ăn một bữa là khỏe lại. Bể phụ và lặn tạm dừng cả hai đồng hồ.</p>'+
    (!(access&4)?btn('coach',user.hideFishGuide?'Chỉ cho tôi':'Tắt chỉ dẫn'):'')+
    goals.map(([mask,label,icon])=>'<p class="fishGoal"><b>'+glyph(icon)+label+'</b>'+(levelLock({4:3,8:4,16:2}[mask])||(access&mask?'✓ Đã mở':reefHints[mask]))+'</p>').join('')+
    (user.islandArchive?'<p>Bản lưu cũ nằm trong Cài đặt ở sảnh.</p>':'');
   showBook();book.scrollTop=0;return
  }
  if(op==='depth'&&placing){placing.z=id;hud();return}
  if(op==='zoom'){
   if(!id){
    const open=!view.classList.contains('changed')&&!view.classList.contains('expanded');
    view.classList.toggle('expanded',open);
    zoomReset.setAttribute('aria-expanded',String(open));
    if(open)return
   }
   reef.zoom(id*.19);return
  }
  if(op==='close'){back();return}
  if(op==='cancelPlace'){back();return}
  if(['book','shop','decor','tab'].includes(op)){placing=null;panel(op==='tab'?id:op==='book'?0:op==='shop'?1:4);return}
  if(op==='scene'){tank.theme=(tank.theme+1)%3;save();panel();return}
  if(op==='syrup'){syrup=!syrup;panel();return}
  if(op==='select'||op==='jump'){
   const choice=tank.fish.find(f=>f.key===id);if(!choice)return;
   if(op==='select')schoolFilter=0;
   preview=false;active=choice;remember();reef.select(id);
   if(op==='jump')chooseFish(choice);else panel(0);
   book.scrollTop=0;until=0;return
  }
  if(op==='sell'){
   const f=[...tank.fish,...tank.reserve].find(f=>f.key===id);
   if(!f||!canSell(tank,f)){panel();return}
   book.innerHTML='<div class="sellFish"><h3>Bán '+fishTitle(f)+'?</h3>'+portrait(f.id,f.form,f.rare,f.mark)+'<p>Cấp '+level(f)+' · '+formName(f.id,f.form)+'. Bán rồi không lấy lại được.</p>'+
    btn('close','Giữ lại')+btn('confirm','Bán '+amount('pearl',sellPrice(f),true),id)+'</div>';
   images.draw();return
  }
  if(['polish','remove','move'].includes(op)&&!tank.decor[id]){panel(4);return}
  if(op==='polish'){commit(op,id,{rank:tank.decor[id].rank+1,from:{...tank.decor[id]}});return}
  if(op==='remove'){commit(op,id,{from:{...tank.decor[id]}});return}
  if(op==='move'||op==='place'){
   placeTop=book.scrollTop;
   placing=op==='move'?{type:tank.decor[id].type,move:id,from:{...tank.decor[id]}}:{type:id};
   placing.z=op==='move'?Math.round(tank.decor[id].z):0;
   book.close();reef.zoom(0);hud();return
  }
  if(op==='dive'||op==='breed')commit(op,active.key,{area:id,mate:id});
  else commit(op==='confirm'?'sell':op,id)
 };
 book.addEventListener('close',()=>{
  if(closed||book.open)return;
  clearInterval(bookTimer);schoolFilter=0;preview=false;reef.resume();
  if(+canvas.dataset.focus!==active.key)reef.select(active.key);
  hud()
 });
 function revisit(){
  if(closed)return;
  if(document.hidden){disarm();return}
  hud();
  if(feeding)reef.finishMeal()
 }
 document.addEventListener('visibilitychange',revisit);
 hud();
 let placeTop=0;
 function back(){
  if(book.open){
   if(book.querySelector('[data-reef=confirm]')){panel();return}
   const last=trail.pop();
   if(last){
    ({entry,target,shelf,schoolFilter,preview}=last);
    const prior=tank.fish.find(f=>f.key===last.key&&!busy(f));
    if(prior&&prior!==active){active=prior;remember();reef.select(active.key)}
    if(last.tab<0)pantry(last.prizes);else panel(last.tab);
    book.scrollTop=last.top;return
   }
   preview=false;book.close();return
  }
  if(placing){
   const source=placing.move===undefined?1:4;
   placing=null;reef.zoom(0);hud();panel(source);book.scrollTop=placeTop;return
  }
  if(display.classList.contains('reefCinema')){$('[data-reef=view]').click();return}
  if(!watching){disarm();if(feeding)reef.finishMeal();hud();return}
  onBack()
 }
 return {back,stop(){if(closed)return;closed=true;document.removeEventListener('visibilitychange',revisit);clearInterval(bookTimer);coach.dispose();realign.disconnect();cancelAnimationFrame(alignFrame);images.dispose();reef.stop();root.onclick=null;root.replaceChildren()}}
}
