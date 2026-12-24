import {serverNow} from './clock.js?v=dc23552b4c5a';
import {amount as resource} from './resources.js?v=dc23552b4c5a';
import {art,farmIcon} from './farm-art.js?v=dc23552b4c5a';
import {time,timer,button} from './farm-controls.js?v=dc23552b4c5a';
import {eggName} from './discoveries.js?v=dc23552b4c5a';
import {outings} from './island-games.js?v=dc23552b4c5a';
import {traits,petDiet} from './pet-traits.js?v=dc23552b4c5a';
import {levels,shiftFor,homeFor,islandPrize,petWork,routes,evolutionFoodCost,seedFoodYield,
 crops,gates,pointsText,mealGain,petMeal,petStage,petPace,petFullUntil,petHunger,habitats,away,farmDay} from './farm.js?v=dc23552b4c5a';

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
 const label='Nhận tất cả ('+count+')';
 if(!claim)header.insertAdjacentHTML('beforeend',button('gatherAll',label,+header.dataset.zone,false,'gold'));
 else if(claim.textContent!==label)claim.textContent=label
}
export function shardReward(before,after){
 let count=0;
 for(const key of Object.keys(after))count+=Math.max(0,after[key]-(before[key]||0));
 return count?'+'+count+' mảnh Ánh kim':''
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
  stage?'<b>Đang đói</b> · Làm việc lâu hơn '+petHunger.slow+'%':'<b>No</b> · Còn '+time(until-now))+'</p>'
}

// The island has only immediate actions. Evolution and skill details live in the profile.
export function dishes(f,k,level,name,profile=false){
  if(!level)return '';
  const job=shiftFor(f,k);
  if(job){
   const area=homeFor(k),p=islandPrize(f,area,k,job.level,job.awakened);
   const prize=resource('star',p.stars)+' '+resource('food',p.food)+(p.seeds?' '+resource('seed',p.seeds):'');
   return '<div class="careJob">'+farmIcon(4)+'<div><b>'+petWork[k]+'</b><small>'+prize+'</small></div>'+
    button('gather',timer(job.ready,'Nhận quà'),k,false,'gold')+'</div>'
  }
  if(f.trip?.id===k)return '<div class="careJob">'+farmIcon(2)+'<div><b>'+routes[f.trip.index].name+'</b><small>Thám hiểm</small></div>'+
   button('nursery','Xem chuyến ›',2)+'</div>';
  const ready=level===levels.length&&f.games[k][4],stage=petStage(f,k);
  if(level===levels.length&&f.affection[k]>=100&&!stage)return '<div class="careJob">'+art(traits[k].crop)+'<b>Đã tối đa cấp &amp; thân thiết</b></div>'+(profile?hungerLine(f,k):'');
  if(ready>serverNow())return '<div class="careJob">'+art(traits[k].crop)+'<b>Đang no</b>'+
   '<span class="mealWait" data-until="'+ready+'" data-done="Sẵn sàng"></span></div>';
  const evoCost=profile&&evolutionFoodCost(k,level+1);
  const evoBanner=evoCost?(()=>{
   const enoughFood=f.food>=evoCost;
   const makeFood=enoughFood?'':f.seeds?button('seedFood','Làm từ hạt (+'+seedFoodYield+')',0):button('tab','Tới Xưởng ›',1);
   return '<div class="careJob evoFeed">'+art('food')+'<div><b>Diện mạo cấp\u00a0'+(level+1)+'</b><small>Cần '+evoCost+' phần ăn · Hiện có '+f.food+'</small></div>'+
    button('evolveFeed','Tiến hóa · '+evoCost,k,!enoughFood,'gold')+makeFood+'</div>'
  })():'';
  return (stage||profile?hungerLine(f,k):'')+evoBanner+'<div class="petDishes">'+petDiet(k).map(i=>{
   const qty=f.stock[i],left=crops[i].need-f.harvests,gain=mealGain(f,k,i);
   const dish=petMeal(i);
   const hint=qty?'No '+dish.hours+' giờ · ×'+qty:left>0?pointsText(f,crops[i].need):'Hết món';
   const action=qty?'Ăn':left>0?'Khóa':'Gieo';
   const reward=gain?'+'+gain+' XP, no '+dish.hours+' giờ':dish.name+', no '+dish.hours+' giờ, +'+dish.bond+' thân thiết';
   return '<button class="petDish" data-farm="'+(qty?'meal':'grow')+'" data-index="'+i+'" data-pet="'+k+'" '+
    (qty?'title="'+reward+'" aria-label="Cho '+name+' ăn '+crops[i].name+', còn '+qty+', '+reward+'"':left>0?'disabled':'')+'>'+
    art(i)+'<span><b>'+crops[i].name+'</b><small>'+hint+'</small></span><strong>'+action+'</strong></button>'
  }).join('')+'</div>'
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
  const roleTag=away(f,k)?' · Đang bận':k===helper?' · Trợ thủ':'';
  const summary='<button class="petSummary" data-farm="inspect" data-index="'+k+'" aria-label="Hồ sơ '+name+'">'+
   '<span class="careFace">'+face+'</span>'+
   '<span class="careFacts">'+eggName(k,name+' ›')+'<small><span>Cấp '+level+'</span><span>♥ '+f.affection[k]+roleTag+'</span><span>'+xp+'</span></small>'+
   '<span class="careBar" style="--fill:'+filled.toFixed(3)+'"></span></span></button>';
  const top='<div class="careTop">'+summary+button('watchPet',watching?'1×':'Ngắm')+switcher+'<button data-farm="hideCare" aria-label="Đóng thông tin Pet">×</button></div>';
  if(!activities)return top+dishes(f,k,level,name);
  const plan=islandPrize(f,zone,k,level,f.awakened.includes(k));
  const stock=f.stock[seed]&&crops[seed].need<=f.harvests;
  const tired=petStage(f,k)===2,cost=tired?'Đói lả, cho ăn trước':stock?crops[seed].name+' ×1 · '+time(plan.seconds*1000*petPace(f,k)):'Gieo '+crops[seed].name+' ›';
  return top+'<div class="careActivities">'+button(stock?'work':'grow',art(seed)+'<span><b>'+petWork[k]+'</b><small>'+cost+'</small></span>',stock?k:seed,tired)+
   button('explore',farmIcon(4)+'<span><b>'+label+'</b><small>Chơi cùng Pet</small></span>',k)+'</div>'
 }
