import {serverNow} from './clock.js?v=37ac375bc9e8';
import {amount as resource} from './resources.js?v=37ac375bc9e8';
import {art,farmIcon} from './farm-art.js?v=37ac375bc9e8';
import {time,longTime,timer,button} from './farm-controls.js?v=37ac375bc9e8';
import {eggName} from './discoveries.js?v=37ac375bc9e8';
import {outings} from './island-games.js?v=37ac375bc9e8';
import {traits,petDiet,accessories,bonds} from './pet-traits.js?v=37ac375bc9e8';
import {levels,shiftFor,homeFor,islandPrize,petWork,routes,evolutionFoodCost,seedFoodYield,bondStep,
 crops,gates,points,pointsText,mealGain,petMeal,petStage,petPace,petFullUntil,petHunger,habitats,away,farmDay,heldFood,larderRoom} from './farm.js?v=37ac375bc9e8';

export function completedJobs(jobs,now){
 let count=0;
 for(const job of jobs)if(job.ready<=now)count++;
 return count
}

// Patch the existing header even when an action reuses the scene.
export function updateClaim(header,jobs,now){
 const count=completedJobs(jobs,now);
 const claim=header.querySelector('[data-farm=gatherAll]');
 if(count<2){claim?.remove();return}
 const label='Nhận '+count+' quà';
 if(!claim)header.insertAdjacentHTML('beforeend',button('gatherAll',label,+header.dataset.zone,false,'gold'));
 else if(claim.textContent!==label)claim.textContent=label
}
export function shardReward(before,after){
 let count=0;
 for(const key of Object.keys(after))count+=Math.max(0,after[key]-(before[key]||0));
 return count?'+'+count+' mảnh Ánh kim':''
}

// Food won by a step. When the larder could not take it all, the total comes
// first, so the player can check it against the prize that was shown.
export function foodGain(before,after){
 const got=after.food-before.food,held=heldFood(after)-heldFood(before);
 return held>0?'Nhận '+(got+held)+' phần ăn · '+(got>0?got+' vào kho, '+held+' giữ lại':'giữ lại hết')+', có chỗ là tự vào kho':got>0?'+'+got+' phần ăn':''
}
// Said before a prize is taken, so a full larder is never a surprise.
export function holdNote(f,portions){
 const room=larderRoom(f),held=portions-room;
 return held>0?(room?'Kho còn '+room+' chỗ':'Kho đầy')+' · Giữ '+held+' phần để nhận sau':''
}
// The nearest thing that a closer friendship gives, counted in outings when
// one of those is what the player has just done.
export function bondGoal(f,k,outing=0){
 const bond=f.affection[k],extra=(Math.floor(bond/bondStep)+1)*bondStep;
 const [goal,prize]=[...accessories.map((name,i)=>[bonds[i],'nhận '+name]),[extra,'thêm 1 phần ăn mỗi ca']]
  .filter(([n])=>n>bond&&n<=100).sort((a,b)=>a[0]-b[0])[0]||[];
 return !goal?'':'Còn '+(outing?Math.ceil((goal-bond)/outing)+' lần dạo':(goal-bond)+' thân thiết')+' để '+prize
}

// The tag of a pet in the rail.
export function hungerTag(f,k,now=serverNow()){
 const stage=petStage(f,k,now);
 return stage?'<i class="hungerTag" data-stage="'+stage+'">'+(stage===2?'Đói lả':'Đói')+'</i>':''
}
// What being hungry means right now, or how long the last meal lasts.
export function hungerLine(f,k,now=serverNow()){
 const until=petFullUntil(f,k),stage=petStage(f,k,now);
 if(!until||away(f,k))return '';
 return '<p class="petHunger" data-stage="'+stage+'">'+(stage===2?'<b>Đói lả</b> · Cho ăn một bữa là đi làm lại được':
  stage?'<b>Đang đói</b> · Làm việc lâu hơn '+petHunger.slow+'%':'<b>No</b><span> thêm</span> '+longTime(until-now).replace(' phút','<span> phút</span>'))+'</p>'
}

// The island has only immediate actions. Evolution and skill details live in the profile.
export function dishes(f,k,level,name,profile=false){
  if(!level)return '';
  const job=shiftFor(f,k);
  if(job){
   const area=homeFor(k),p=islandPrize(f,area,k,job.level,job.awakened);
   const prize=resource('star',p.stars)+' '+resource('food',p.food)+(p.seeds?' '+resource('seed',p.seeds):'');
   const hold=holdNote(f,p.food);
   return '<div class="careJob">'+farmIcon(4)+'<div><b>'+petWork[k]+'</b><small>'+prize+'</small>'+(hold?'<small class="holdNote">'+hold+'</small>':'')+'</div>'+
    button('gather',timer(job.ready,'Nhận quà'),k,false,'gold')+'</div>'
  }
  if(f.trip?.id===k)return '<div class="careJob">'+farmIcon(2)+'<div><b>'+routes[f.trip.index].name+'</b><small>Thám hiểm</small></div>'+
   button('nursery','Xem chuyến ›',2)+'</div>';
  const ready=level===levels.length&&f.games[k][4],stage=petStage(f,k);
  if(level===levels.length&&f.affection[k]>=100&&!stage)return '<div class="careJob">'+art(traits[k].crop)+'<b>Đã tối đa cấp &amp; thân thiết</b></div>';
  if(ready>serverNow())return '<div class="careJob">'+art(traits[k].crop)+'<b>No thêm</b>'+
   '<span class="mealWait" data-long data-until="'+ready+'" data-done="Sẵn sàng">'+longTime(ready-serverNow())+'</span></div>';
  const evoCost=profile&&evolutionFoodCost(k,level+1);
  const evoBanner=evoCost?(()=>{
   const enoughFood=f.food>=evoCost;
   const makeFood=enoughFood?'':f.seeds?button('seedFood','Làm từ hạt (+'+seedFoodYield+')',0):button('tab','Tới Xưởng ›',1);
   // Garden food is the quick way up. The dishes below reach the same level.
   return '<div class="careJob evoFeed">'+art('food')+'<div><b>Diện mạo cấp\u00a0'+(level+1)+'</b><small>Có '+f.food+' phần ăn · Ăn món bên dưới cũng lên cấp</small></div>'+
    button('evolveFeed','Lên cấp ngay<small>'+evoCost+' phần ăn</small>',k,!enoughFood,'gold')+makeFood+'</div>'
  })():'';
  // The profile says it once, beside the level.
  return (stage&&!profile?hungerLine(f,k):'')+evoBanner+'<div class="petDishes">'+petDiet(k).map(i=>{
   const qty=f.stock[i],left=crops[i].need-f.harvests,gain=mealGain(f,k,i);
   const dish=petMeal(i),lifts=gain>0&&f.fed[k]+gain>=levels[level];
   const hint=!qty?left>0?pointsText(f,crops[i].need):'Hết món':lifts?'<span class="lifts">Ăn để lên cấp '+(level+1)+'</span>':
    ['+'+(gain?gain+' XP':dish.bond+' ♥'),'No '+dish.hours+'h'].map(part=>'<span>'+part+'</span>').join(' · ');
   const action=qty?'Ăn':left>0?'Khóa':'Gieo';
   const reward=(gain?'+'+gain+' XP, no '+dish.hours+' giờ':dish.name+', no '+dish.hours+' giờ, +'+dish.bond+' thân thiết')+(lifts?', lên cấp '+(level+1):'');
   return '<button class="petDish" data-farm="'+(qty?'meal':'grow')+'" data-index="'+i+'" data-pet="'+k+'" '+
    (qty?'title="'+reward+'" aria-label="Cho '+name+' ăn '+crops[i].name+', còn '+qty+', '+reward+'"':left>0?'disabled':'')+'>'+
    art(i)+'<span><b>'+crops[i].name+(qty?' ×'+qty:'')+'</b><small>'+hint+'</small></span><strong>'+action+'</strong></button>'
  }).join('')+'</div>'
 }
// What a meal for the whole island takes from the barn, shown before it is
// served. `plan` is the exact list of meals that the button then runs.
export function mealSheet(f,area,{plan,keep,names,icon}){
 const now=serverNow(),meals=new Map(plan),left=f.stock.slice();
 for(const [,crop] of plan)left[crop]--;
 const row=(k,text,tone='')=>'<li'+tone+'>'+icon(k)+'<span>'+eggName(k,names[k])+'<small>'+text+'</small></span>'+hungerTag(f,k,now)+'</li>';
 const fed=plan.map(([k,crop])=>{
  const gain=mealGain(f,k,crop);
  return row(k,'1 '+crops[crop].name.toLowerCase()+' · '+(gain?'+'+gain+' XP':'no '+petMeal(crop).hours+' giờ'))
 });
 const missed=f.layout[area].filter(k=>f.hatched.includes(k)&&!away(f,k)&&!meals.has(k)&&(f.fed[k]<levels.at(-1)||petStage(f,k,now)))
  .map(k=>row(k,(petDiet(k).some(i=>left[i])?'Món đang giữ · Thích ':'Hết món · Thích ')+petDiet(k).map(i=>crops[i].name.toLowerCase()).join(', '),' class="unfed"'));
 const hungry=plan.filter(([k])=>petStage(f,k,now)).length;
 const waiting=hungry+f.layout[area].filter(k=>f.hatched.includes(k)&&!away(f,k)&&!meals.has(k)&&petStage(f,k,now)).length;
 const used=[...new Set(plan.map(([,crop])=>crop))];
 const kept=used.filter(i=>keep.get(i)).map(i=>keep.get(i)+' '+crops[i].name.toLowerCase());
 const spent=used.filter(i=>!left[i]).length;
 // Only the list scrolls. The cost and the warning stay right above the buttons.
 return '<div class="mealPlan"><p>'+(waiting?waiting+' bé đang đói'+(waiting>hungry?', đủ món cho '+hungry+' bé.':'.')+(plan.length>hungry?' Các bé còn lại đang no, ăn thêm để lên cấp.':''):'Các bé đang no. Ăn thêm để lên cấp.')+'</p>'+
  '<ul tabindex="0" aria-label="Bữa ăn của từng bé">'+fed.concat(missed).join('')+'</ul>'+
  '<div class="mealStock"><b>Dùng '+plan.length+' món'+(spent?' · <em>Sẽ hết '+spent+' loại</em>':'')+'</b><div>'+
  used.map(i=>'<span class="'+(left[i]?'':'none')+'">'+art(i)+(left[i]?'còn '+left[i]:'hết')+'</span>').join('')+
  (kept.length?'<small>Đã chừa '+kept.join(', ')+' cho mục đang ghim.</small>':'')+'</div></div></div>'
}
export function careCard(f,k,{level,name,zone,helper,activityPet,watching,face}){
  if(!level)return '';
  const {crop:seed}=habitats[zone];
  const canAssign=!away(f,k)&&f.harvests>=gates.cook;
  const activities=canAssign&&activityPet===k;
  const label=(f.discoveries[zone]===farmDay(serverNow())?'✓ ':'')+outings[zone];
  const switcher=canAssign?button('activities',activities?'Món ăn':'Hoạt động',k,false,'activityLink'):'';
  const goal=levels[level],xp=goal?f.fed[k]+'/'+goal+' XP':'Tối đa';
  const filled=goal?Math.min(1,Math.max(0,(f.fed[k]-levels[level-1])/(goal-levels[level-1]))):1;
  const roleTag=away(f,k)?'Đang bận':k===helper?'Trợ thủ':'';
  const summary='<button class="petSummary" data-farm="inspect" data-index="'+k+'" aria-label="Hồ sơ '+name+'">'+
   '<span class="careFace">'+face+'</span>'+
   '<span class="careFacts">'+eggName(k,name+' ›')+'<small><span>Cấp '+level+' · '+xp+'</span>'+(roleTag?'<span>'+roleTag+'</span>':'')+'</small>'+
   '<span class="careBar" style="--fill:'+filled.toFixed(3)+'"></span></span></button>';
  const top='<div class="careTop">'+summary+button('watchPet',watching?'1×':'Ngắm')+switcher+'<button data-farm="hideCare" aria-label="Đóng thông tin Pet">×</button></div>';
  if(!activities)return top+dishes(f,k,level,name);
  const plan=islandPrize(f,zone,k,level,f.awakened.includes(k));
  // A shift whose crop is still locked names the goal and leads to the garden.
  const {need,name:goods}=crops[seed],shut=need>f.harvests,stock=f.stock[seed]&&!shut;
  const tired=petStage(f,k)===2,cost=shut?points(f.harvests)+'/'+points(need)+' điểm vườn ›':tired?'Đói lả, cho ăn trước':stock?goods+' ×1 · '+time(plan.seconds*1000*petPace(f,k)):'Gieo '+goods+' ›';
  return top+'<div class="careActivities">'+(shut?button('petGarden',art(seed)+'<span><b>'+petWork[k]+'</b><small>'+cost+'</small></span>',k):
   button(stock?'work':'grow',art(seed)+'<span><b>'+petWork[k]+'</b><small>'+cost+'</small></span>',stock?k:seed,tired))+
   button('explore',farmIcon(4)+'<span><b>'+label+'</b><small>'+(shut?'Chơi được ngay':'Chơi cùng Pet')+'</small></span>',k)+'</div>'
 }
