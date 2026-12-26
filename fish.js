export {warmSchool} from './school-cache.js?v=aa91a47e1e9f';
import {tankPlan} from './reef-numbers.js?v=aa91a47e1e9f';
import {serverNow} from './clock.js?v=aa91a47e1e9f';
import {places} from './places.js?v=aa91a47e1e9f';
import {amount,withIcons,writeLine,giftIcon} from './resources.js?v=aa91a47e1e9f';
import {legend} from './legend.js?v=aa91a47e1e9f';
import {versus} from './versus.js?v=aa91a47e1e9f';
import {money} from './format.js?v=aa91a47e1e9f';
import {reefGlass} from './reef-care.js?v=aa91a47e1e9f';
import {dishes,bag,rationCapacity,foodStock,stockOf,foodProgress,fishTasks,taskCount,taskGoal,taskReady,whyNot,bagIdle} from './fish-food.js?v=aa91a47e1e9f';
import {isOpen,lockText} from './journey.js?v=aa91a47e1e9f';
import {playGuide,reefNeeds,reefHints,lockTool,tankStep} from './play-guide.js?v=aa91a47e1e9f';
import {gradeName} from './grade-name.js?v=aa91a47e1e9f';
import {illustrations,portrait,mystery,byRarity,discovered,indexPage,speciesPage,progression} from './fish-guide.js?v=aa91a47e1e9f';
import {changeSeason,fishAction} from './world.js?v=aa91a47e1e9f';
import {
 glassPatches,schoolStatus,clearEnough,dividends,pearlRate,hunger,hungerStage,fullLeft,lifeLeft,
 nextMeal,schoolMatches,canSell,fishUpgrade,reefMilestones,filtration,pollution,
 hybrids,pairing,mealBonus,surveys,biomes,
 rarity,formName,diveShells,diveDuration,diveReward,decorCost,decorRefund,aquarium,level,species,wait,breedPlan,fishLimit,tankLimits,nextTank,condition,sellPrice,neededRank,fishGrade,needShells,furniture,dives
} from './aquarium.js?v=aa91a47e1e9f';
import {glyph,dismissSheet,rewardTap} from './scene-ui.js?v=aa91a47e1e9f';
import {tankView} from './tank-view.js?v=aa91a47e1e9f';
import {homeGoal} from './home-goal.js?v=aa91a47e1e9f';
import {petName} from './garden-guide.js?v=aa91a47e1e9f';
import {petNames} from './pet-names.js?v=aa91a47e1e9f';
import {sceneSurface} from './scene-surface.js?v=aa91a47e1e9f';

const btn=(op,text,id=0,off=false,form)=>'<button data-reef="'+op+'" data-id="'+id+'"'+(form?' data-form="'+form+'"':'')+(off?' disabled':'')+'>'+text+'</button>';
const closeBook='<button data-reef="close" aria-label="Về">'+glyph('back')+'Về</button>';
const tool=(op,label)=>btn(op,glyph(op)+'<span>'+label+'</span>');
const row=(title,sub,action,icon='')=>'<article>'+icon+'<b>'+title+'<small>'+sub+'</small></b>'+action+'</article>';
const names=['Đàn cá','Cửa hàng','Lai tạo','Lặn biển','Bố trí','Thư viện'];
const tabIcons=['book','shop','breed','dive','decor','library'];
const duration=s=>Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
const left=t=>Math.max(0,Math.ceil((t-serverNow())/1000));
const byFish=(a,b)=>byRarity(a.id,b.id)||a.key-b.key;
// Minutes and seconds up to an hour, then hours and minutes.
const soon=s=>s<3600?duration(s):Math.floor(s/3600)+' giờ'+(s%3600>=60?' '+Math.floor(s%3600/60)+' phút':'');
const longTime=ms=>{const m=Math.ceil(ms/60000);return m<60?m+' phút':Math.floor(m/60)+' giờ'+(m%60?' '+m%60+' phút':'')};
// One bowl per grade, in the colour of the grade.
const feedType=grade=>'feed'+(grade||'');
const dishName=(grade,lit)=>gradeName(grade,dishes[grade].name,lit);
const dishMark=grade=>amount(feedType(grade),'');
const travelTime=s=>[s>=60?Math.floor(s/60)+' phút':'',s%60?s%60+' giây':''].filter(Boolean).join(' ');
const tips=[
 'Chạm ảnh để chọn cá, số sau dấu # là mã riêng của mỗi con. Thanh xanh là tốt, vàng là cần để ý, đỏ là thấp. Cho ăn đều để cá lên cấp và thân thiết hơn, đủ điều kiện thì nâng bậc để có thêm ngọc mỗi bữa. Bể phụ hiện ra khi bể đầy.',
 'Ở đây chỉ có những loài bể của bạn nuôi được. Bóng đen là loài chưa gặp. Một số loài cần thêm vỏ ốc từ chuyến lặn. Nâng bể để tăng chỗ và bán thêm loài mới. Cá nuôi lớn bán được giá hơn, tối đa nửa giá mua.',
 'Chọn cá bố/mẹ ngay phía trên rồi chọn bạn ghép. Cả hai cần cấp 2 và đang ở bể. Công thức lai loài mới luôn hiện trên cùng. Cá bố mẹ vẫn ở lại bể.',
 'Mỗi chuyến lặn nhận ngọc và vỏ ốc. Khi cá trở về, nhận quà để tính một lượt khảo sát. Đủ lượt sẽ có quà thêm.',
 'Lặn lần đầu để mở vùng biển. Chọn Dời, chọn hàng rồi chạm trong bể để đặt đồ. Thu hồi được hoàn nửa giá.',
 'Bộ sưu tập mọi loài cá, xếp theo phẩm. Chạm bóng đen để xem cách tìm được loài đó. Đón cá về bể để thấy tên và hình.',
 'Phẩm càng cao thì cá no càng lâu, lớn càng nhanh, và cũng khó kiếm hơn. Cám viên tự hồi. Ba phẩm còn lại có từ nhiệm vụ, lặn biển, đổi phần ăn của Đảo Mây hoặc mua bằng ngọc.',
 'Hoàn thành từng việc rồi bấm Nhận để cất cám vào kho. Việc khó hơn thưởng cám phẩm cao hơn, xong cả ba việc có thêm Cám rồng. Lượt lặn được tính khi nhận quà ở Lặn biển. Nhiệm vụ làm mới lúc 0 giờ Việt Nam.'
];
const tipName=i=>names[i]||(i===7?'Nhiệm vụ':'Kho cám');
const tipButton=i=>'<button data-reef="tip" data-id="'+i+'" aria-label="Cách chơi '+tipName(i)+'" aria-haspopup="dialog">'+glyph('help')+'</button>';
// Every way to earn one grade of feed, read from the tables that pay it.
const feedWays=i=>[...(i?[]:['Tự hồi 1 viên mỗi '+bag.refill+' phút']),...fishTasks.filter(t=>t.grade===i&&t.prize).map(t=>t.name+' được '+t.prize+' viên'),
 ...(dives[i]&&bag.dive[i]?['Lặn '+dives[i][0]+' được '+bag.dive[i]+' viên']:[]),'mua bằng ngọc',...(dishes[i].garden?['đổi '+dishes[i].garden+' phần ăn lấy 1 viên']:[])].join(', ')+'.';
// The pictures of the tank, with a name, a use and a source for each.
const words={
 pearl:{icon:amount('pearl',''),name:'Ngọc cá',what:'Mua cá, cám và đồ trang trí, nâng bể, nâng bậc cá, xây nhà cho Pet.',how:'Cá no trong bể sạch tự tạo ngọc, chạm con sò để nhận. Mỗi bữa ăn và mỗi chuyến lặn cũng có ngọc.'},
 shell:{icon:amount('shell',''),name:'Vỏ ốc',what:'Mua các loài cá quý và nâng cá lên bậc cao.',how:'Cho cá đi Lặn biển rồi nhận quà khi cá về.'},
 food:{icon:amount('food',''),name:'Phần ăn',what:'Đổi lấy cám ở Kho cám.',how:'Xay nông sản ở '+places.farm+', cho Pet làm việc.'},
 honey:{icon:amount('honey',''),name:'Mật dâu',what:'Trộn vào bữa ăn từ Cám rau trở lên, cá nhả thêm 3 ngọc.',how:'Nấu ở Máy ép trong Xưởng.'},
 seed:{icon:amount('seed',''),name:'Hạt hiếm',what:'Gieo các giống cây quý ở '+places.farm+'.',how:'Khảo sát đủ lượt một vùng biển.'},
 water:{icon:amount('water',''),name:'Lượt tưới',what:'Tưới cây ở '+places.farm+' cho chín nhanh hơn.',how:'Khảo sát đủ lượt một vùng biển.'}
};
const feedWord=i=>({icon:dishMark(i),name:dishes[i].name,what:'Cá no '+dishes[i].hours+' giờ, lớn thêm '+dishes[i].growth+', thân thiết +'+dishes[i].bond+', ngọc mỗi bữa '+dishes[i].tip+'%.',how:feedWays(i)});
const feedWords=()=>dishes.map((_,i)=>feedWord(i));
const tipWords=[()=>[words.pearl,words.shell,...feedWords()],()=>[words.pearl,words.shell],()=>[words.pearl],()=>[words.pearl,words.shell,...feedWords(),words.water,words.seed],
 ()=>[words.pearl],()=>[words.pearl,words.shell],()=>[...feedWords(),words.pearl,words.food,words.honey],feedWords];
// Every percentage on this island uses the same three colours.
const meterLevel=value=>value>=70?'good':value>=35?'fair':'low';
const fishName=f=>(f.rare?'✦ ':'')+species[f.id][0]+' · #'+(f.key+1);
// The same name in the colour of its rank. `lit` is for the dark status line.
const fishTitle=(f,lit)=>gradeName(fishGrade(f.id),(f.rare?'✦ ':'')+species[f.id][0],lit)+' · #'+(f.key+1);
export function openTable({root,user,save,refresh=save,tone,onBack,spot:arrival=''}){
 if(!user.islandSeason&&changeSeason(user))refresh();
 const tank=user.aquarium=aquarium(user.aquarium);
 // The first visit starts the hunger clock on an older save, and winds up the
 // bag again after a food restart.
 const restarted=!!tank.rations.before&&bagIdle(tank)&&!tank.rations.stock.some(Boolean);
 if((!tank.tide||bagIdle(tank))&&fishAction(user,'watch',0))save();
 root.innerHTML='<section class="lagoon"><canvas role="button" tabindex="0" aria-label="Chạm nước hoặc nhấn Enter để cho một cá đói ăn. Bấm Dừng để thôi cho ăn. Vuốt vệt đục hoặc nhấn phím mũi tên để lau."></canvas><span class="feedSpot" aria-hidden="true"></span>'+
  '<header>'+btn('exit',glyph('back')+'Về')+'<div class="reefTitle"><strong>'+places.fish+'</strong><span class="water"><b></b><i></i></span></div><button data-reef="pantry" aria-label="Thức ăn và ngọc"><span></span><small></small></button><button data-reef="help" aria-label="Cách nuôi cá">'+glyph('help')+'</button></header>'+
  '<div class="reefView" role="group" aria-label="Góc nhìn"><button data-reef="zoom" data-id="1" aria-label="Phóng to">＋</button><button data-reef="zoom" data-id="0" aria-label="Thu phóng" aria-expanded="false">1×</button><button data-reef="zoom" data-id="-1" aria-label="Thu nhỏ">−</button><button data-reef="view" aria-pressed="false" aria-label="Ẩn giao diện">'+glyph('expand')+'</button></div>'+
  '<button class="reefPrizes" data-reef="prizes" hidden></button><button class="reefGoal" data-reef="goal" hidden></button>'+
  '<button class="pearlClam" data-reef="income" data-stage="0" hidden aria-label="Nhận ngọc tích lũy">'+
   '<svg viewBox="0 0 72 60" aria-hidden="true"><defs><linearGradient id="coralShell" x2="0" y2="1"><stop stop-color="#fff1c9"/><stop offset="1" stop-color="#ed7392"/></linearGradient><radialGradient id="moonPearl" cx=".33" cy=".24" r=".76"><stop stop-color="white"/><stop offset=".5" stop-color="#b7faff"/><stop offset="1" stop-color="#a597fd"/></radialGradient></defs>'+
   '<g class="clamLid"><path d="M35 51Q-2 25 9 19Q9 10 20 11Q26 1 36 7Q46 1 52 11Q63 10 63 19Q74 25 37 51Z" stroke="#fff2df" stroke-width="2" fill="url(#coralShell)"/><path d="M12 20L33 46 22 13M36 9V43M50 13L39 46 60 20" fill="none" stroke="#db788a" stroke-width="2"/></g>'+
   '<ellipse cx="36" cy="43" rx="28" ry="11" fill="#95457b" stroke="#ffe2c3" stroke-width="3"/><circle cx="36" cy="32" r="16" fill="url(#moonPearl)"/><path d="M7 42Q36 57 65 42Q54 70 7 42" fill="url(#coralShell)" stroke="#ffe7c6" stroke-width="2"/></svg><b></b><small hidden></small></button>'+
  '<footer><div class="reefDepth" hidden>'+['Hàng sau','Ở giữa','Phía trước'].map((name,i)=>btn('depth',name,i-1)).join('')+btn('cancelPlace','Hủy')+'</div><output aria-live="polite"></output><div class="dishPick" role="group" aria-label="Chọn thức ăn" hidden></div><div class="bar"><button data-reef="watch" aria-pressed="false">'+glyph('feed')+'<span>Cho ăn</span></button>'+tool('book','Đàn cá')+tool('shop','Cửa hàng')+tool('decor','Bố trí')+tool('library','Thư viện')+'</div></footer><dialog class="reefBook" aria-label="Sổ cá"></dialog><dialog class="reefHelp" id="reefTip" aria-labelledby="reefTipTitle"></dialog></section>';
 const $=q=>root.querySelector(q),book=$('.reefBook'),help=$('.reefHelp'),surface=sceneSurface($('canvas')),canvas=surface.canvas,spot=$('.feedSpot');
 let watching=true;
 function disarm(){watching=true}
 const observing=()=>watching||display.classList.contains('reefCinema');
 const feedLabel=canvas.getAttribute('aria-label');
 let earned=0,caught=0;
 let active=schoolStatus(tank).danger||tank.fish.find(f=>f.key===user.reefFocus&&f.key!==tank.dive?.key)||tank.fish.find(f=>f.key!==tank.dive?.key)||tank.fish[0],notice='',until=0,feeding=false,placing=null,tab=0,dish=Math.max(0,dishes.findIndex((_,i)=>stockOf(tank,i)>0)),syrup=false,closed=false;
 const images=illustrations(book);
 let shelf=0,schoolFilter=0,entry=-1,preview=false,target=-1,lastPendingTasks=null;
 // Store drill-downs only. Switching a main tab starts a fresh path.
 const trail=[];
 function remember(){
  if(user.reefFocus===active.key)return;
  user.reefFocus=active.key;save()
 }
 const busy=f=>f.key===tank.dive?.key;
 const tired=f=>!busy(f)&&hungerStage(f)===2;
 const gardenFood=()=>user.farm?.food||0;
 const canServe=(i=dish)=>stockOf(tank,i)>0;
 const anyFood=()=>dishes.some((_,i)=>canServe(i));
 // The same four buttons appear above the bar while feeding.
 const dishMenu=()=>dishes.map(({hours,name},i)=>'<button data-reef="dish" title="'+name+'" data-id="'+i+'" data-grade="'+i+'" aria-pressed="'+(i===dish)+'" class="'+(canServe(i)?'':'short')+'">'+
  amount(feedType(i),canServe(i)?'×'+stockOf(tank,i):'Hết')+'<small>No '+hours+' giờ</small></button>').join('');
 function writeAmount(q,type,value,label=false,prefix=''){
  const el=$(q),key=[type,value,label,prefix].join('/');
  if(el.dataset.amount!==key){el.innerHTML=prefix+amount(type,value,label);el.dataset.amount=key}
 }
 const write=(q,text)=>writeLine($(q),text);
 const paint=html=>{book.innerHTML=withIcons(html)};
 let shown='';
 function say(text){notice=text;until=Date.now()+3100;hud()}
 function timer(action,ready,title){
  return '<button data-reef="'+action+'" data-ready="'+ready+'" data-title="'+title+'" '+(left(ready)?'disabled':'')+'>'+title+'</button>'
 }
 function consume(f,now){
  const before=tank.pearls;
  if(!fishAction(user,'feed',f.key,{grade:dish,...(dish&&syrup?{syrup:true}:{}),filtered:true,helper:user.farm?.helper},now))return false;
  earned+=tank.pearls-before;
  return true
 }
 function hud(){
  if(book.open){tickBook();return}
  const t=wait(active,serverNow(),dish);
  if(+display.dataset.scene!==tank.theme)display.dataset.scene=tank.theme;
  if(+display.dataset.region!==tank.region)display.dataset.region=tank.region;
  const r=foodProgress(tank);
  const income=dividends(tank);
  writeAmount('header [data-reef=pantry]>span','pearl',money(tank.pearls)+(income.amount?' ＋':''));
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
  const {hungry,tired}=schoolStatus(tank);
  // Why pearls come slower, right under the clam that collects them.
  const slow=!showClam?'':!clearEnough(tank)?'Nước đục · Ngừng ngọc':tired?tired+' cá đói lả, ngừng nhả':hungry?'Đang chậm':'',why=clam.querySelector('small');
  if(why.hidden===!!slow)why.hidden=!slow;
  if(slow)write('.pearlClam small',slow);
  // The house being saved for, with the way back once the pearls are there.
  const goal=placing||display.classList.contains('reefCinema')?null:homeGoal(user),chip=$('.reefGoal');
  if(chip.hidden===!!goal)chip.hidden=!goal;
  if(goal){
   const owner=petName(user.petNames?.[goal.pet])||petNames[goal.pet];
   write('.reefGoal',goal.ready?'Đủ ngọc · Về xây nhà ›':'Nhà của '+owner+' · '+money(goal.pearls)+'/'+money(goal.price)+' ngọc');
   chip.classList.toggle('ready',goal.ready)
  }
  const menu=$('.dishPick'),hideMenu=observing()||!!placing;
  if(menu.hidden!==hideMenu){menu.hidden=hideMenu;display.classList.toggle('reefFeeding',!hideMenu)}
  if(!hideMenu){
   const key=[dish,...dishes.map((_,i)=>stockOf(tank,i))].join();
   if(menu.dataset.key!==key){menu.innerHTML=dishMenu();menu.dataset.key=key}
  }
  display.classList.toggle('weakSchool',!!tired);
  const pendingTasks=fishTasks.filter((_,j)=>taskReady(r,j)).length;
  if(lastPendingTasks!==null&&pendingTasks>lastPendingTasks){
   tone('reward');notice=giftIcon()+'Hoàn thành nhiệm vụ cá! Bấm Quà để nhận thưởng.';until=Date.now()+3600
  }
  lastPendingTasks=pendingTasks;
  writeAmount('header [data-reef=pantry] small',feedType(dish),stockOf(tank,dish),false);
  const rewards=$('.reefPrizes'),hideRewards=!pendingTasks||placing!=null||display.classList.contains('reefCinema');
  if(rewards.hidden!==hideRewards)rewards.hidden=hideRewards;
  if(pendingTasks&&+rewards.dataset.count!==pendingTasks){rewards.dataset.count=pendingTasks;rewards.innerHTML=giftIcon()+'Quà · '+pendingTasks}
  $('[data-reef=pantry]').classList.toggle('empty',!anyFood());
  const purity=Math.max(0,Math.round(100-pollution(tank)*20));
  write('.water b','Sạch '+purity+'%');write('.water i',biomes[tank.region]);
  if(display.dataset.water!==String(purity)){
   display.dataset.water=purity;
   display.style.setProperty('--clean',purity+'%');
   $('.water').dataset.meter=meterLevel(purity);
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
  const honey=dish&&syrup&&user.farm?.nectar?' · Kèm '+amount('honey',1):'';
  const step=!user.hideFishGuide&&!feeding&&!placing&&!display.classList.contains('reefCinema')&&tankStep(tank,access,t);
  // The hand and the line under the tank name the same step. The dish says how
  // long it lasts, so the line has room for the mouths that are left.
  const hint=tank.dirt>=filtration(tank)?'Vuốt vùng đục để cho ăn tiếp':
   !observing()?!canServe()?'Hết '+dishMark(dish)+' · Chạm kho cám để xem cách kiếm':(hungry?'Còn '+hungry+' cá đói · Chạm nước':'Chạm nước để thả '+dishMark(dish))+honey:
   step?{wipe:'Vuốt vùng đục để lau',shop:'Mở cửa hàng để đón cá thứ hai',feed:'Bấm Cho ăn để bắt đầu'}[step[0]]:
   tired?tired+' cá đói lả · '+(anyFood()?'Cho ăn ngay':'Hết '+dishMark(0)):
   !anyFood()?'Hết '+dishMark(0)+' · Chạm kho cám để xem cách kiếm':
   hungry?hungry+' cá đói · '+amount('pearl','còn '+hunger.pearls+'%'):
   tank.egg&&left(tank.egg.ready)===0?'Trứng đã nở · Đàn cá → Lai tạo':
   tank.dive&&left(tank.dive.ready)===0?'Đã về bến · Lặn biển':
   income.nearFull?'Kho ngọc '+(income.full?'đầy':'sắp đầy'):
   !clearEnough(tank)?'Lau bể đến '+tankPlan.clear+'% để tích ngọc':
   income.amount?'Chạm con sò · Nhận '+income.amount+' ngọc':'Chạm kính để gọi cá';
  // These lines are all written here, and a fish keeps the colour of its rank.
  const line=placing?'Chạm để đặt '+furniture[placing.type][0]:
   feeding?'Đã cho '+caught+' cá ăn'+(hungry?' · Còn '+hungry+' cá đói':''):Date.now()<until?notice:hint;
  if(line!==shown){shown=line;$('output').innerHTML=withIcons(line)}
  if(step?.[0]==='feed'&&watching)coach.show(watch,'Bấm Cho ăn để bắt đầu');
  else if(step)coach.show(step[0]==='wipe'?glass.first():step[0]==='feed'?spot:$('.bar [data-reef='+step[0]+']'),step[1]);
  else coach.clear();
 }
 function dailyQuests(r){
  const dailyRows=fishTasks.map(({name,prize,grade},j)=>({
   name,prize,grade,j,goal:taskGoal(j),value:taskCount(r,j),done:!!(r.claimed&1<<j),ready:taskReady(r,j)
  })).sort((a,b)=>(b.ready-a.ready)||(a.done-b.done)||a.j-b.j);
  const complete=dailyRows.filter(t=>t.done||t.ready).length;
  const banner='<div class="questTide"><b>Hôm nay</b><span>'+complete+'/'+dailyRows.length+' hoàn thành</span>'+
   '<div aria-hidden="true">'+dailyRows.map((_,i)=>'<i'+(i<complete?' class="filled"':'')+'></i>').join('')+'</div></div>';
  return '<div class="feedQuests">'+banner+dailyRows.map(({name,goal,value,prize,grade,j,done,ready})=>{
   const short=tank.rations.stock[grade]+prize-999;
   const action=done?'<span class="claimed">✓ Đã nhận</span>':ready?
    (short>0?'<small class="noSpace">Thiếu '+short+' chỗ</small>':btn('fishTask','Nhận',j)):
    '<span class="questCount">'+value+'/'+goal+'</span>';
   const bar=done||ready?'':'<progress value="'+value+'" max="'+goal+'" aria-label="'+name+'"></progress>';
   return '<article data-task="'+j+'" class="'+(done?'collected':ready?'ready':'')+'">'+glyph(['book','clean','map','collect'][j])+
    '<div class="questInfo"><b>'+name+'</b><small>'+amount(feedType(grade),'+'+prize)+'</small>'+bar+'</div>'+action+'</article>'
  }).join('')+'</div>'
 }
 // How each grade is earned. Dives name the water that brings it home.
 function feedCard({hours,pack,price,garden,rank},i){
  const chores=fishTasks.filter(t=>t.grade===i&&t.prize).map(t=>t.name+' +'+t.prize);
  const dive=dives[i]&&bag.dive[i]?['Lặn '+dives[i][0]+' +'+bag.dive[i]]:[];
  const buy=(op,label)=>{
   const reason=whyNot(tank,op,i,user.farm),short=/^Thiếu/.test(reason);
   return btn(op,(reason&&!short?reason:label),i,!!reason)
  };
  const locked=tank.rank<rank;
  return '<article class="feedCard" data-grade="'+i+'"><div class="feedHead">'+amount(feedType(i),stockOf(tank,i))+'<b>'+dishName(i)+'<small>No '+hours+' giờ</small></b></div>'+
   '<p>'+(i?'':'<span class="refill"></span>')+[...chores,...dive].join(' · ')+'</p>'+
   '<div class="feedBuy">'+(locked?'<span class="feedLock">Bể cấp '+(rank+1)+' mới mua và đổi được</span>':buy('pack','Mua '+pack+' · '+amount('pearl',price))+(garden&&user.farm?buy('mix','Đổi 1 · '+amount('food',garden)):''))+'</div></article>'
 }
 function pantry(prizes=false,fresh=false){
  const r=foodProgress(tank);
  tab=-1;preview=false;
  paint('<div class="reefHead"><h3>'+(prizes?'Nhiệm vụ':'Kho cám')+'</h3>'+btn(prizes?'pantry':'prizes',prizes?'Kho cám':'Nhiệm vụ')+tipButton(prizes?7:6)+closeBook+'</div>'+
   '<section class="feedSupply'+(prizes?' prizes':'')+'" data-day="'+r.day+'">'+
   (prizes?dailyQuests(r):'<div class="feedBag">'+(fresh?'<p class="feedNews"><b>Cám mới có 4 phẩm</b>Mỗi phẩm no một thời gian riêng. Kho cám bắt đầu lại từ 0, bạn kiếm lại ở từng thẻ bên dưới.</p>':'')+
   '<div class="feedPurse">Đang có '+amount('pearl',tank.pearls,true)+(user.farm?' '+amount('food',gardenFood(),true):'')+'</div>'+
   '<div class="feedCards">'+dishes.map(feedCard).join('')+'</div>'+
   '<article class="pearlBank"><b>Con sò · Bể cấp '+(tank.rank+1)+'<small></small></b>'+btn('income','Nhận',0,true)+'</article></div>')+'</section>');
  showBook();book.scrollTop=0;tickBook()
 }
 // One short line under each bar says what the number means right now.
 function vitalNote(key,value){
  if(key==='health')return value>=70?'Khỏe mạnh':value>=35?'Hơi yếu':'Cần chăm ngay';
  if(key==='full'){
   const stage=hungerStage(active);
   return stage===2?'Đói lả':stage?'Đang đói':'Còn no '+longTime(fullLeft(active))
  }
  const plan=fishUpgrade(tank,active);
  return !plan?'Đã đạt bậc cao nhất':active.bond>=plan.bond?'Đủ để nâng bậc':'Nâng bậc cần '+plan.bond+'%'
 }
 function tickBook(){
  if(document.hidden||!book.open)return;
  const supply=book.querySelector('.feedSupply');
  if(supply){
   const r=foodProgress(tank),prizes=supply.classList.contains('prizes');
   if(+supply.dataset.day!==r.day){pantry(prizes);return}
   if(prizes)return;
   const stock=foodStock(tank);
   const pile=book.querySelector('.feedCard .resource');
   if(pile.dataset.count!==String(stock.total)){pile.outerHTML=amount('feed',stock.total);book.querySelector('.feedCard .resource').dataset.count=stock.total}
   const income=dividends(tank),take=book.querySelector('[data-reef=income]');
   write('.pearlBank small',income.full?'Đầy · Hãy nhận ngọc':!clearEnough(tank)?'Cần nước sạch từ '+tankPlan.clear+'%':income.nearFull?'Sắp đầy · Nhận ngọc':income.speed?'+'+income.speed+' ngọc/giờ':'Cho cá ăn để tích ngọc');
   const incomeKey=['pearl',income.amount||0,false,income.amount?'Nhận ':''].join('/');
   if(take.dataset.amount!==incomeKey){take.innerHTML=(income.amount?'Nhận ':'')+amount('pearl',income.amount||0,false);take.dataset.amount=incomeKey}
   if(take.disabled===!!income.amount)take.disabled=!income.amount;
   const seconds=left(stock.next);
   write('.refill','Tự hồi '+stock.free+'/'+stock.cap+(seconds?' · +1 sau '+duration(seconds):' · Đã đầy')+' · ');
   return
  }
  const t=wait(active,serverNow(),dish);
  if(tab===0&&serverNow()>=nextReady&&book.querySelector('.schoolPicker')){panel(0);return}
  const vitals=tab===0&&book.querySelector('.vitals');
  if(vitals){
   const c=condition(tank,active),bonus=mealBonus(tank,active);
   for(const bar of vitals.children){
    const label=bar.querySelector('b'),note=bar.querySelector('small'),key=label.dataset.vital;
    const amount=key==='bond'?active.bond:key==='full'?100-c.hunger:c[key],value=amount+'%';
    const hint=vitalNote(key,amount);
    if(note.textContent!==hint)note.textContent=hint;
    if(label.textContent===value)continue;
    label.textContent=value;bar.style.setProperty('--fill',value);bar.dataset.meter=meterLevel(amount)
   }
   const stage=busy(active)?0:hungerStage(active);
   const stats=$('.fishCare');
   stats.classList.toggle('weakFish',stage>0);
   write('.pearlPace',busy(active)?'Tạm nghỉ khi lặn':stage===2?'Ngừng tạo ngọc, không đi lặn, không ghép đôi':!clearEnough(tank)?'Cần nước sạch từ '+tankPlan.clear+'%':(!active.fed||active.fed<active.life?'Sau khi ăn · +'+pearlRate(active):'+'+pearlRate(active,stage))+' ngọc/giờ'+(stage?' · No thì +'+pearlRate(active):''));
   write('.careTip',busy(active)?'Đang lặn':tank.dirt>=filtration(tank)?'Vuốt vùng đục để lau':stage===2?'Đói lả · Cho ăn một bữa là khỏe':stage?'Đang đói · Đói lả sau '+longTime(lifeLeft(active)):
    t?'Ăn được sau '+soon(t):bonus?'Thả thức ăn · +'+bonus+' ngọc':c.health<70||c.joy<50&&tank.dirt?'Vuốt vùng đục để lau':'Sẵn sàng ăn')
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
  grade:()=>dish,
  dropped(f,now){
   if(observing())return false;
   if(!canServe()){
    if(anyFood()){say('Hết '+dishMark(dish)+' · Chọn loại khác');return false}
    disarm();reef.finishMeal();pantry();return false
   }
   if(!feeding)earned=caught=0;
   if(!consume(f,now)){say('Chưa thể cho ăn.');return false}
   caught++;syrup=false;feeding=true;active=f;user.reefFocus=f.key;
   unlock();save();if(+canvas.dataset.focus!==f.key)reef.focusOn(f.key);tone('sow');until=0;hud();return true
  },
  blocked(selected){
   say(tank.dirt>=filtration(tank)?'Vuốt vùng đục để lau':selected&&wait(selected,serverNow(),dish)?'Cá còn no · Ăn '+dishMark(dish)+' được sau '+soon(wait(selected,serverNow(),dish)):'Cả đàn còn no hoặc đang lặn'+(dish<3?' · Cám no lâu hơn thì ăn được sớm hơn':''))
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
   const reason=level(diver)<l?'Cần cấp '+l:tank.fish.length<2?'Cần 2 cá':!mission&&tired(diver)?'Đói lả, cho ăn trước':'';
   const send=mission?'':btn('dive',reason||'Lặn · '+travelTime(diveDuration(diver,j)),j,!!reason||!free(diver));
   const prize=done?'Đã nhận quà':amount('pearl',pearls,true)+' '+amount('water',drops,true)+(seeds?' '+amount('seed',seeds,true):'');
   const action=!done&&visits>=goal?btn('survey','Nhận quà',j):visits?btn('region',tank.region===j+1?'Đang ở':'Đến vùng',j+1,tank.region===j+1):'';
   return '<section class="seabed" data-zone="'+j+'"><div class="diveTitle"><b>'+name+'</b><small>Cấp '+l+'</small></div>'+
    '<div class="diveLoot">'+amount('pearl',diveReward(diver,j),true)+' '+amount('shell',diveShells(diver,j),true)+(bag.dive[j]?' '+amount(feedType(j),bag.dive[j],true):'')+'</div>'+send+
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
  const picker=!match?'<div class="breedStep"><b>1. Chọn cá bố hoặc mẹ</b><small>'+readyFish.length+'/'+tank.fish.length+' cá đủ cấp 2</small></div>'+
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
   const reason=!room?'Bể đầy':busy(f)||busy(a)?'Đang đi lặn':tired(f)||tired(a)?'Có cá đói lả':!plan?(level(f)<2?'Cá chọn chưa cấp 2':'Bạn ghép chưa cấp 2'):tank.rank<rank?'Cần bể cấp '+(rank+1):tank.pearls<plan.cost?'Thiếu '+amount('pearl',plan.cost-tank.pearls,true):'';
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
 // Where the names of the pages do not all fit, the row fades on the side that
 // has more of them.
 function tabEdges(){
  const row=book.querySelector('.reefTabs');if(!row)return;
  row.classList.toggle('before',row.scrollLeft>1);
  row.classList.toggle('after',row.scrollLeft+row.clientWidth<row.scrollWidth-1);
  row.onscroll=tabEdges
 }
 function revealTab(offset){
  const row=book.querySelector('.reefTabs');
  if(row)revealChoice(row.querySelector('[aria-pressed=true]'),offset??row.scrollLeft);
  tabEdges()
 }
 const realign=new ResizeObserver(()=>{
  const strip=book.querySelector('.schoolJump');
  if(book.open&&strip)revealChoice(strip.querySelector(':disabled'),strip.scrollLeft);
  if(book.open)revealTab()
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
   portrait(a.id)+'<small>'+(a.rare?'✦ ':'')+'#'+(a.key+1)+'</small>'+(!busy(a)&&hungerStage(a)?'<i class="hungerTag" data-stage="'+hungerStage(a)+'">'+(hungerStage(a)===2?'Đói lả':'Đói')+'</i>':'')+'</button>').join('');
  return '<div class="schoolPicker">'+filters+'<div class="schoolJump" aria-label="Chọn nhanh">'+
   (chips||'<small role="status">Chưa có cá đủ điều kiện nâng bậc</small>')+'</div></div>'
 }
 // One small fish for every place the biggest tank has: taken, free, then the
 // places that the next rank adds.
 function tankUpgrade(limit,later){
  const top=tank.rank===4,next={rank:tank.rank+1,cap:tank.cap},room=top?limit:fishLimit(next),cost=nextTank(tank);
  const places=Array.from({length:Math.max(room,tankLimits.at(-1))},(_,i)=>
   '<i class="'+(i<tank.fish.length?'taken':i<limit?'free':i<room?'added':'')+'">'+glyph('book')+'</i>').join('');
  const change=(icon,label,now,then)=>'<li>'+glyph(icon)+'<span>'+label+'</span><b>'+now+(top?'':'<em>'+then+'</em>')+'</b></li>';
  return '<section class="tankUp"><div class="tankHead"><h4>Bể cấp '+(tank.rank+1)+' · '+biomes[tank.region]+'</h4><span>'+(top?'Cấp cao nhất':'Cấp sau là cấp '+(tank.rank+2)+' trên 5')+'</span></div>'+
   '<div class="tankPlaces" role="img" aria-label="Đang nuôi '+tank.fish.length+' trên '+limit+' cá">'+places+'</div>'+
   '<ul>'+change('book','Số cá nuôi được',limit,room)+change('clean','Số bữa trước khi bể đục',filtration(tank),filtration(next))+
   change('feed','Cám tự hồi tối đa',rationCapacity(tank.rank),rationCapacity(tank.rank+1))+
   (later?change('shop','Loài mới ở cửa hàng',0,later):'')+'</ul>'+
   (top?'':'<div class="tankPay"><span>'+(tank.pearls<cost?'Có '+money(tank.pearls)+', còn thiếu '+money(cost-tank.pearls)+' ngọc':'Đã đủ ngọc')+
    '<progress value="'+Math.min(tank.pearls,cost)+'" max="'+cost+'" aria-label="Ngọc để nâng bể"></progress></span>'+
    btn('upgrade','Nâng bể '+amount('pearl',cost),0,tank.pearls<cost)+'</div>')+'</section>'
 }
 const shelves=()=>'<div class="reefShelves">'+['Cá cảnh','Trang trí','Nâng bể','Bán cá'].map((label,j)=>
  '<button data-reef="shelf" data-id="'+j+'" aria-pressed="'+(shelf===j)+'">'+label+'</button>').join('')+'</div>';
 // A phone held sideways folds the main tabs away while the shop is open, so
 // the shelves take that row and the fish start one row higher.
 const lowSide=matchMedia('(orientation:landscape) and (max-height:430px)');
 lowSide.onchange=()=>{if(book.open&&tab===1&&book.querySelector('.reefShelves'))panel(1)};
 function store(){
  const limit=fishLimit(tank),full=tank.fish.length+Number(!!tank.egg)>=limit;
  const status=shelf===2?'':'<div class="fishStock">Bể cấp '+(tank.rank+1)+' đang nuôi '+tank.fish.length+'/'+limit+' cá'+(tank.egg?' và 1 trứng':'')+'</div>';
  let items;
  // The shop only lists what this tank can hold. The library keeps every species.
  const forSale=species.slice(0,access&4?species.length:3).map((_,id)=>id).filter(id=>neededRank(id)<=tank.rank).sort(byRarity);
  // Choosing the second fish: what the pearls buy now, and how to earn the rest.
  const first=!(access&4)&&!full,priceOf=id=>species[id][1]||5;
  const next=first?Math.min(...forSale.map(id=>priceOf(id)-tank.pearls).filter(n=>n>0)):Infinity;
  const later=access&4?species.filter((_,id)=>neededRank(id)===tank.rank+1).length:0;
  if(shelf<2){
   const ids=shelf?furniture.map((_,id)=>id):forSale;
   if(!ids.includes(picked[shelf]))picked[shelf]=first&&!shelf&&ids.includes(1)&&!wares(1).block?1:ids.find(id=>!wares(id).block)??ids[0];
   items=ids.map(id=>{
    const {name,seen,price,picture,block}=wares(id);
    return '<button class="reefItem'+(seen?'':' unseen')+'" data-reef="pick" data-id="'+id+'" aria-pressed="'+(id===picked[shelf])+'">'+picture+'<b>'+(shelf?name:gradeName(fishGrade(id),name))+'</b>'+
     '<small>'+price+'</small>'+(first&&!shelf&&!block?'<em class="canBuy">Đủ mua</em>':'')+'</button>'
   }).join('')+(!shelf&&next<Infinity?'<p class="shopTip">Thiếu '+next+' ngọc? Cho cá ăn, rồi chạm con sò trong bể để nhận.</p>':'')+
    (!shelf&&later?'<div class="shopLater"><b>Bể cấp '+(tank.rank+2)+' bán thêm '+later+' loài</b>'+btn('shelf','Nâng bể ›',2)+'</div>':'')
  }else if(shelf===3)items=[...tank.fish,...tank.reserve].sort((a,b)=>sellPrice(b)-sellPrice(a)||a.key-b.key).map(f=>{
   const stored=tank.reserve.includes(f),ok=canSell(tank,f)&&(stored||free(f));
   return '<div class="reefItem">'+portrait(f.id,f.form,f.rare,f.mark)+'<b>'+fishTitle(f)+'</b><small>'+(busy(f)?'Đang đi lặn':!ok?'Cần giữ lại một cá':'Cấp '+level(f)+(stored?' · Bể phụ':''))+'</small>'+btn('sell','Bán '+amount('pearl',sellPrice(f)),f.key,!ok)+'</div>'
  }).join('');
  else items=tankUpgrade(limit,later);
  return '<div class="shopTop">'+(lowSide.matches?'':shelves())+status+'</div>'+(shelf<2?'<div class="shopWrap">'+shopFront()+'<div class="reefShop" role="group" aria-label="'+(shelf?'Chọn đồ trang trí':'Chọn cá')+'">'+items+'</div></div>':'<div class="reefShop">'+items+'</div>')
 }
 // What one species or ornament costs and why it cannot be bought yet.
 function wares(id){
  const full=tank.fish.length+Number(!!tank.egg)>=fishLimit(tank),shells=shelf?0:needShells(id);
  const cost=shelf?furniture[id][1]:species[id][1]||5,seen=!!shelf||discovered(tank,id);
  const price=amount('pearl',cost)+(shells?' '+amount('shell',shells):'');
  const block=shelf?tank.decor.length>=12?'Bể đã đủ 12 món':'':full?'Bể đã đầy':tank.shells<shells?'Còn thiếu '+(shells-tank.shells)+' vỏ ốc':'';
  return {seen,price,name:shelf?furniture[id][0]:seen?species[id][0]:'Bí ẩn',
   picture:shelf?'<span class="reefOrnament" style="background-position:'+id%4*100/3+'% '+Math.floor(id/4)*100+'%"></span>':seen?portrait(id):mystery(id),
   block:block||(tank.pearls<cost?'Còn thiếu '+money(cost-tank.pearls)+' ngọc':'')}
 }
 // The choice is looked at first, large. Pearls leave the purse only through
 // the one button under the list, which names the fish and its price.
 const picked=[-1,-1];
 function shopFront(){
  const id=picked[shelf],{name,seen,price,picture,block}=wares(id);
  return '<div class="shopPick"><div class="shopStage'+(seen?'':' unseen')+'">'+picture+'</div><div class="shopBuy"><p role="status"><b>'+(shelf||seen?name:'Loài mới')+'</b>'+(block?'<span class="lack">'+block+'</span>':'')+'</p>'+
   btn(shelf?'place':'buy',(shelf?'Chọn chỗ đặt':'Mua '+(seen?name.toLowerCase():'loài bí ẩn'))+' · '+price,id,!!block)+'</div></div>'
 }
 function pickWare(id){
  picked[shelf]=id;
  for(const b of book.querySelectorAll('[data-reef=pick]'))b.setAttribute('aria-pressed',String(+b.dataset.id===id));
  book.querySelector('.shopPick').outerHTML=withIcons(shopFront());
  guideOffer();images.draw();tone('guide')
 }
 // A new keeper is shown the button that brings the second fish home.
 function guideOffer(){
  const offer=!shelf&&!(access&4)&&!user.hideFishGuide&&book.querySelector('[data-reef=buy]:enabled');
  if(offer)offer.dataset.guided=''
 }
 // Up to 20 stored fish. Their rows are built when the list opens.
 book.addEventListener('toggle',({target:list})=>{
  if(!list.open||!list.dataset.list||!book.contains(list))return;
  const full=tank.fish.length+Number(!!tank.egg)>=fishLimit(tank);
  const rows=[...tank.reserve].sort(byFish).map(a=>row(fishTitle(a),'Cấp '+level(a),btn('release','Đưa về',a.key,full),portrait(a.id,a.form,a.rare,a.mark))).join('');
  list.removeAttribute('data-list');
  list.insertAdjacentHTML('beforeend',rows);
  images.draw()
 },true);
 // The spare tank only matters once the main one is full or it holds a fish.
 function spareTank(f){
  const count=tank.reserve.length,full=tank.fish.length+Number(!!tank.egg)>=fishLimit(tank);
  if(!(access&4)||!full&&!count)return '';
  return (full?row('Bể đầy · Cất cá này','Vào bể phụ, cá không đói và không tạo ngọc',btn('shelter','Cất cá',f.key,!free(f)||count>=20||tank.fish.length<=(tank.dive?2:1))):'')+
   (count?'<details class="refuge" data-list="reserve"><summary>Cá trong bể phụ · '+count+'/20</summary></details>':'')
 }
 function fishDetails(f){
  const starving=!busy(f)&&hungerStage(f)>0;
  return '<section class="fishFocus">'+progression(tank,f,btn,preview,free(f),!!(access&2),!!(access&4)&&!levelLock(3),starving&&!preview)+'</section>'+
   '<section class="fishCare'+(starving?' first':'')+'"><div class="vitals">'+[['full','No'],['health','Sức khỏe'],['bond','Thân thiết']].map(([j,s])=>'<div><span>'+s+'</span><b data-vital="'+j+'"></b><small></small></div>').join('')+'</div>'+
   '<div class="fishNow"><b class="careTip"></b><span class="pearlPace"></span></div>'+
   (starving?btn('feedThis',anyFood()?'Cho cá này ăn ›':'Hết '+dishMark(0)+' · Xem cách kiếm ›',f.key):'')+
   (access&4?row('Bán cá này',canSell(tank,f)?'Nuôi lớn hơn thì giá cao hơn':busy(f)?'Đang đi lặn':'Bể cần còn ít nhất một cá',btn('sell','Bán '+amount('pearl',sellPrice(f)),f.key,!free(f)||!canSell(tank,f))):'')+
   (dish&&user.farm?.nectar?row('Mật','+3 ngọc mỗi bữa từ Cám rau trở lên',btn('syrup',syrup?'Đang bật':'Đang tắt')):'')+
   spareTank(f)+'</section>';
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
  layout.insertAdjacentHTML('beforeend',withIcons(fishDetails(f)));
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
  const detail=i===5&&entry>=0,fold=i===1&&lowSide.matches;
  const head='<div class="reefNav'+(fold?' folded':'')+'"><div class="reefHead">' +
   '<b class="reefWallet">'+amount('pearl',tank.pearls,false)+amount(feedType(dish),stockOf(tank,dish),false)+(tank.shells?amount('shell',tank.shells,false):'')+'</b>'+tipButton(i)+closeBook+'</div>'+
   (fold?'<div class="shopRow"><button data-reef="unfold" aria-expanded="false">'+names[1]+' ▾</button>'+shelves()+'</div>':'')+
   (detail?'':'<div class="reefTabs" style="--tabs:'+tabs.length+'">'+tabs.join('')+'</div>')+'</div>';
  let body='';
  if(!i&&!matches.length)body=fishStrip(matches)+btn('showFish','Xem tất cả',0);
  else if(!i)body='<div class="schoolLayout">'+fishStrip(matches)+fishDetails(f)+'</div>';
  if(i===5)body=entry===-1?indexPage(tank):speciesPage(tank,entry,btn);
  if(i===1)body=store();
  if(i===2)body=breeding(f,room);
  if(i===3)body=expedition(f);
  if(i===4)body='<h3 class="reefPart">Vùng biển</h3><div class="regionTiles">'+biomes.map((name,j)=>{
    const shut=j&&!tank.visits[j-1];
    return btn('region','<b>'+name+'</b><small>'+(shut?'Lặn để mở':tank.region===j?'Đang ở':'Chuyển đến')+'</small>',j,tank.region===j||shut)
   }).join('')+'</div><p class="reefNote">Cá ở đúng vùng ưa thích được thêm 1 thân thiết mỗi bữa.</p>'+
   '<h3 class="reefPart">Ánh sáng</h3><div class="reefShelves lights">'+['Bình minh','Chiều hồng','Trăng ngọc'].map((name,j)=>
    '<button data-reef="scene" data-id="'+j+'" aria-pressed="'+(tank.theme===j)+'">'+name+'</button>').join('')+'</div>'+
   '<div class="reefPart withAction"><h3>Đồ trang trí · '+tank.decor.length+'/12</h3>'+btn('goDecor','Mua thêm ›')+'</div>'+
   (tank.decor.length?'<p class="reefNote">Thu hồi được hoàn nửa giá.</p>':'<p class="reefNote">Bể chưa có đồ trang trí.</p>')+
   tank.decor.map((d,j)=>row(furniture[d.type][0]+' #'+(j+1),'Cấp '+d.rank+(d.rank===3?' · Tối đa':d.rank===1?' · Thêm lá':' · Thêm pha lê'),
    '<div class="ornamentTools">'+(d.rank<3?btn('polish','Nâng ›',j):'')+btn('move','Dời',j)+btn('remove','Thu +'+amount('pearl',decorRefund(d)),j)+'</div>')).join('');
  paint(head+body);
  if(i===1&&(levelLock(4)||!(access&8)))lockTool(book.querySelector('[data-reef=shelf][data-id="1"]'),levelLock(4)||reefHints[8]);
  for(const button of book.querySelectorAll('.reefTabs button')){
   const mask=tools[+button.dataset.id];
   const held=levelLock(+button.dataset.id);
   if(held||!(mask&access))lockTool(button,held||reefHints[mask])
  }
  if(i===1)guideOffer();
  showBook();images.draw();
  book.scrollTop=detail?0:oldScroll;
  revealChoice(book.querySelector('.schoolJump :disabled'),left);
  revealTab(nav);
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
   help.innerHTML='<div class="reefHead"><h3 id="reefTipTitle">'+tipName(id)+'</h3><button data-reef="tipClose" aria-label="Đóng">'+glyph('close')+'</button></div><p>'+tips[id]+'</p>'+withIcons(legend(tipWords[id]()));
   help.showModal();help.scrollTop=0;tone('guide');return
  }
  if(op==='tipClose'){help.close();return}
  if(op==='coach'){user.hideFishGuide=!user.hideFishGuide;save();book.close();return}
  if(op==='watch'){
   if(placing)return;
   if(watching&&!anyFood()){pantry();return}
   if(watching&&!canServe())dish=dishes.findIndex((_,i)=>canServe(i));
   watching=!watching;until=0;hud();return
  }
  if(op==='feedThis'){
   book.close();
   if(!anyFood()){pantry();return}
   if(!canServe())dish=dishes.findIndex((_,i)=>canServe(i));
   watching=false;until=0;reef.focusOn(active.key);hud();return
  }
  if(op==='goal'){
   const goal=homeGoal(user);
   if(goal?.ready){onBack('buildHome');return}
   if(goal)say('Còn thiếu '+goal.left+' ngọc · Cho cá ăn rồi chạm con sò');
   return
  }
  if(op==='dish'){
   if(!dishes[id])return;
   dish=id;if(!dish)syrup=false;until=0;tone('guide');
   hud();
   return
  }
  if(op==='view'){
   if(placing){placing=null;reef.zoom(0)}
   disarm();const hide=display.classList.toggle('reefCinema');
   b.setAttribute('aria-pressed',String(hide));b.setAttribute('aria-label',hide?'Hiện giao diện':'Ẩn giao diện');hud();return
  }
  if(op==='unfold'){
   const open=!book.querySelector('.reefNav').classList.toggle('folded');
   b.setAttribute('aria-expanded',String(open));tone('guide');
   if(open)revealTab(0);
   return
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
    say(tank.pearls>=999999?'Ví ngọc đã đầy':!clearEnough(tank)?'Lau bể đến '+tankPlan.clear+'% để tích ngọc':'Cho cá ăn để tích ngọc');return
   }
   const before=tank.pearls;
   const helper=user.farm?.helper;
   if(fishAction(user,'income',0,helper?{helper}:{})){
    save();tone('reward');rewardTap();if(book.open)book.close();say('+'+money(tank.pearls-before)+' ngọc từ đàn cá')
   }else tickBook();
   return
  }
  if(op==='pack'||op==='mix'||op==='fishTask'){
   const top=book.scrollTop;
   if(fishAction(user,op,id)){save();tone('reward');rewardTap()}
   pantry(op==='fishTask');book.scrollTop=top;hud();return
  }
  if(op==='pair'){
   if(levelLock(2)){book.close();say(levelLock(2));return}
   if(!(access&16)){
    paint('<div class="reefHead"><h3>Lai tạo</h3>'+closeBook+'</div><p>Nuôi hai cá đến cấp 2 để mở Lai tạo. Mỗi cá cần 3 bữa.</p>'+btn('tab','Xem đàn cá'));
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
   shelf=neededRank(id)>tank.rank?2:0;picked[0]=id;panel(1);
   const offer=book.querySelector('[data-reef=pick][data-id="'+id+'"]');
   if(offer){
    offer.style.scrollMarginTop=book.querySelector('.reefNav').offsetHeight+'px';
    offer.scrollIntoView({block:'center'})
   }
   return
  }
  if(op==='pick'&&shelf<2){pickWare(id);return}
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
   const locks=[[2,'Cửa hàng','shop'],[4,'Lặn biển','dive'],[8,'Trang trí','decor'],[16,'Lai tạo','breed']]
    .map(([mask,label,icon])=>[label,icon,levelLock({4:3,8:4,16:2}[mask])||(access&mask?'':reefHints[mask])]).filter(l=>l[2]);
   const step=(icon,title,text,extra='')=>'<section class="reefStep">'+glyph(icon)+'<div><h4>'+title+'</h4><p>'+text+'</p>'+extra+'</div></section>';
   paint('<div class="reefHead"><h3>Cách nuôi cá</h3>'+closeBook+'</div><div class="reefSteps">'+
    step('feed','Cho ăn','Bấm Cho ăn, chọn loại cám rồi chạm nước. Mỗi lần chạm cho một cá ăn. Phẩm cao hơn thì no lâu hơn và khó kiếm hơn.',
     '<div class="dishHours">'+dishes.map((d,i)=>'<span>'+dishMark(i)+dishName(i)+'<b>'+d.hours+' giờ</b></span>').join('')+'</div>')+
    step('collect','Nhận ngọc','Cá còn no và bể sạch từ '+tankPlan.clear+'% sẽ tự tạo ngọc, cá đói tạo ít hơn. Chạm con sò dưới đáy bể để nhận.')+
    step('clean','Lau bể','Vuốt lên vệt đục trên kính cho tới khi nước trong.')+
    step('boost','Nâng bậc','Mỗi 3 bữa cá lên một cấp. Đủ cấp, thân thiết và ngọc thì nâng bậc trong Đàn cá để có thêm ngọc mỗi bữa. Từ bậc 3 cần cả vỏ ốc.')+
    step('book','Khi cá đói','Một bữa của phẩm nào cũng làm cá khỏe lại. Cá không bao giờ mất, không tụt cấp, không giảm thân thiết. Cá trong bể phụ và cá đang lặn không đói.',
     '<ul class="hungerSteps"><li data-stage="0"><b>No</b>Tạo đủ ngọc</li><li data-stage="1"><b>Đói</b>Ngọc còn '+hunger.pearls+'%</li><li data-stage="2"><b>Đói lả</b>Sau '+hunger.weak+' giờ đói. Ngừng ngọc, không đi lặn, không ghép đôi</li></ul>')+'</div>'+
    (!(access&4)?btn('coach',user.hideFishGuide?'Chỉ cho tôi':'Tắt chỉ dẫn'):'')+
    (locks.length?'<h4 class="lockTitle">Sắp mở</h4>'+locks.map(([label,icon,reason])=>'<p class="fishGoal"><b>'+glyph(icon)+label+'</b>'+reason+'</p>').join(''):'')+
    legend([words.pearl,words.shell,...feedWords(),words.honey],'Các icon trong bể'));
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
  if(op==='scene'){if(![0,1,2].includes(id))return;tank.theme=id;save();panel();return}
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
   paint('<div class="sellFish"><h3>Bán '+fishTitle(f)+'?</h3>'+portrait(f.id,f.form,f.rare,f.mark)+'<p>Cấp '+level(f)+' · '+formName(f.id,f.form)+'. Bán rồi không lấy lại được.</p>'+
    '<div class="farewell">'+btn('close','Giữ lại')+btn('confirm','Bán '+amount('pearl',sellPrice(f),true),id)+'</div></div>');
   images.draw();return
  }
  if(['polish','polishNow','remove','move'].includes(op)&&!tank.decor[id]){panel(4);return}
  if(op==='polish'){
   // The piece as it stands and as it will stand, before any pearl is paid.
   const d=tank.decor[id],price=decorCost(d),look=rank=>({name:'Cấp '+rank,picture:'<canvas class="specimen" width="280" height="176" aria-hidden="true" data-specimen="d-'+d.type+'-'+rank+'"></canvas>'});
   trail.push({tab:4,entry,target,shelf,schoolFilter,preview,key:active.key,top:book.scrollTop});
   paint('<div class="reefHead"><h3>Nâng '+furniture[d.type][0].toLowerCase()+'</h3>'+closeBook+'</div>'+
    versus(look(d.rank),look(d.rank+1),[['Trang trí thêm',d.rank===1?'Chưa có':'Lá',d.rank===1?'Lá':'Lá và pha lê'],['Thu hồi được',amount('pearl',decorRefund(d)),amount('pearl',decorRefund({...d,rank:d.rank+1}))]])+
    '<div class="farewell">'+btn('close','Để sau')+btn('polishNow',tank.pearls<price?'Thiếu '+amount('pearl',price-tank.pearls):'Nâng · '+amount('pearl',price),id,tank.pearls<price)+'</div>');
   images.draw();book.scrollTop=0;return
  }
  if(op==='polishNow'){trail.pop();commit('polish',id,{rank:tank.decor[id].rank+1,from:{...tank.decor[id]}});return}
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
 // Say once why every bowl is empty after the restart.
 if(restarted)pantry(false,true);
 // A goal opens the page where it is done. A page that is still locked says why.
 else if(arrival){
  const i={shop:1,breed:2,dive:3,decor:4}[arrival];if(i===1)shelf=0;
  panel(i);
  if(!book.open)say(reefHints[tools[i]]||'')
 }
 return {back,stop(){if(closed)return;closed=true;lowSide.onchange=null;document.removeEventListener('visibilitychange',revisit);clearInterval(bookTimer);coach.dispose();realign.disconnect();cancelAnimationFrame(alignFrame);images.dispose();reef.stop();root.onclick=null;root.replaceChildren()}}
}
