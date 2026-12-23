import {serverNow} from './clock.js?v=fca3f420f878';
import {amount as resource} from './resources.js?v=fca3f420f878';
import {art,farmIcon} from './farm-art.js?v=fca3f420f878';
import {time,timer,button} from './farm-controls.js?v=fca3f420f878';
import {eggName} from './discoveries.js?v=fca3f420f878';
import {outings} from './island-games.js?v=fca3f420f878';
import {traits,petDiet} from './pet-traits.js?v=fca3f420f878';
import {levels,shiftFor,homeFor,islandPrize,petWork,routes,evolutionFoodCost,seedFoodYield,
 crops,gates,pointsText,mealGain,petMeal,habitats,away,farmDay} from './farm.js?v=fca3f420f878';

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
  if(level===levels.length&&f.affection[k]>=100)return '<div class="careJob">'+art(traits[k].crop)+'<b>Đã tối đa cấp &amp; thân thiết</b></div>';
  const ready=level===levels.length&&f.games[k][4];
  if(ready>serverNow())return '<div class="careJob">'+art(traits[k].crop)+'<b>Đang no</b>'+
   '<span class="mealWait" data-until="'+ready+'" data-done="Sẵn sàng"></span></div>';
  const evoCost=profile&&evolutionFoodCost(k,level+1);
  const evoBanner=evoCost?(()=>{
   const enoughFood=f.food>=evoCost;
   const makeFood=enoughFood?'':f.seeds?button('seedFood','Làm từ hạt (+'+seedFoodYield+')',0):button('tab','Tới Xưởng ›',1);
   return '<div class="careJob evoFeed">'+art('food')+'<div><b>Diện mạo cấp\u00a0'+(level+1)+'</b><small>Cần '+evoCost+' phần ăn · Hiện có '+f.food+'</small></div>'+
    button('evolveFeed','Tiến hóa · '+evoCost,k,!enoughFood,'gold')+makeFood+'</div>'
  })():'';
  return evoBanner+'<div class="petDishes">'+petDiet(k).map(i=>{
   const qty=f.stock[i],left=crops[i].need-f.harvests,gain=mealGain(f,k,i);
   const dish=petMeal(i),grown=level===levels.length;
   const hint=qty?grown?'No '+dish.hours+' giờ · Còn '+qty:'Còn '+qty:left>0?pointsText(f,crops[i].need):'Hết món';
   const action=qty?'Ăn':left>0?'Khóa':'Gieo';
   const reward=gain?'+'+gain+' XP':dish.name+', no '+dish.hours+' giờ, +'+dish.bond+' thân thiết';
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
  const cost=stock?crops[seed].name+' ×1 · '+time(plan.seconds*1000):'Gieo '+crops[seed].name+' ›';
  return top+'<div class="careActivities">'+button(stock?'work':'grow',art(seed)+'<span><b>'+petWork[k]+'</b><small>'+cost+'</small></span>',stock?k:seed)+
   button('explore',farmIcon(4)+'<span><b>'+label+'</b><small>Chơi cùng Pet</small></span>',k)+'</div>'
 }
