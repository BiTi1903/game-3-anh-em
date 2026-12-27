// Runs once a second while something is growing: countdowns, badges and news.
// It only touches what changed. A page is drawn again when its content is out of date.
import {hold,updateTimers} from './farm-controls.js?v=74445d3fbd6d';
import {dishes,updateClaim} from './pet-care.js?v=74445d3fbd6d';
import {serverNow} from './clock.js?v=74445d3fbd6d';
import {giftIcon,writeLine} from './resources.js?v=74445d3fbd6d';
import {climate,eggs,farmDay,floors,harvestPlan,hungryPets,islandStatus,tasks,terraces,tierOf,visitor} from './farm.js?v=74445d3fbd6d';
import {lifeStatus} from './life-status.js?v=74445d3fbd6d';
import {firstCrop} from './play-guide.js?v=74445d3fbd6d';
import {pinned} from './garden-guide.js?v=74445d3fbd6d';
import {glyph} from './scene-ui.js?v=74445d3fbd6d';
import {giftReady,reachesEggs} from './mystery-egg.js?v=74445d3fbd6d';
import {money} from './format.js?v=74445d3fbd6d';

export function farmClock(app){
 const {ui,user,root,$,page,popup,tone,names,levelOf,unlocked,teach,updatePlots,notice,seedGuide,starterTip,floorInfo,isleLabel,alerts,showPet}=app;
 function resume(){if(!ui.closed)tick()}
 function tick(){
  clearTimeout(ui.clock);
  if(ui.closed||document.hidden)return;
  const now=serverNow();
  if(ui.day!==farmDay(now)){
   ui.day=farmDay(now);
   if(popup.open&&popup.querySelector('[data-farm=rain]'))floorInfo(4);
   if(popup.open&&popup.querySelector('.seedGuide'))seedGuide(ui.seedSource);
   if(!ui.detail&&(ui.tab===4||ui.tab===3&&ui.section===0)){app.render();return}
  }
  const cargo=$('[data-farm=cargo]');
  if(cargo&&ui.f.cargo?.ready<=now&&cargo.querySelector('[data-until]')){app.render();return}
  const guest=$('.orderCard[data-turn]');
  if(guest&&+guest.dataset.turn!==visitor(ui.f,now).turn){app.render();return}
  // An egg that hatches while the player is somewhere else says so once.
  const brooding=ui.f.nest?.ready>now;
  if(ui.nestDue&&ui.f.nest&&!brooding&&!popup.open&&!page.querySelector('[data-farm=hatch]')){tone('reward');notice('Trứng đã nở · Vào Đảo Pet đón bé')}
  ui.nestDue=brooding;
  // A pet that has just got hungry shows it without a tap.
  const starving=hungryPets(ui.f,now).length;
  if(starving!==ui.hungryCount){
   ui.hungryCount=starving;
   if((ui.detail||ui.tab===3&&ui.section===3&&ui.zone>=0)&&!popup.open){app.render();return}
  }
  const waiting=$('.mealWait');
  if(waiting&&+waiting.dataset.until<=now){if(ui.detail){showPet();return}waiting.closest('.careJob').outerHTML=dishes(ui.f,ui.selected,levelOf(ui.selected),names[ui.selected])}
  const weather=climate(now);
  root.classList.toggle('nightfall',weather.night);root.classList.toggle('drizzle',weather.rain);
  const season=$('[data-farm=season]');
  if(season&&season.textContent!==weather.name)season.textContent=weather.name;
  const showNav=!root.classList.contains('atHome'),inGarden=ui.tab===0&&!ui.detail;
  const byTier=inGarden?Array(floors.length).fill(0):null;
  let ripe=0,growing=false;
  for(let i=0;i<ui.f.plots.length;i++){
   const p=ui.f.plots[i];
   if(!p)continue;
   if(p.ready>now)growing=true;
   else{
    ripe++;
    if(byTier)byTier[tierOf(ui.f,i)]++
   }
  }
  if(inGarden)updatePlots(page,now);
  const intro=$('.firstPlant');
  if(intro){
   const {index,phase}=firstCrop(ui.f.plots,now);
   const step=[0,1,1,2][phase],plot=ui.f.plots[index];
   if(+intro.dataset.step!==phase){
    intro.dataset.step=phase;
    intro.querySelectorAll('.cropSteps div').forEach((el,i)=>{
     el.classList.toggle('done',i<step||phase===2&&i===1);
     el.classList.toggle('current',step===i&&phase!==2)
    });
    intro.querySelector('progress').hidden=phase!==2
   }
   if(phase===2)intro.querySelector('progress').value=100*(1-(plot.ready-now)/Math.max(1,plot.ready-(plot.start??plot.ready-15000)))
  }
  const incubation=$('[data-incubation]');
  if(incubation&&ui.f.nest){
   const left=Math.max(0,ui.f.nest.ready-now);
   incubation.value=100-left/(10*eggs[ui.f.nest.index].seconds);
   const ready=left===0;
   const label=$('.firstHatch [data-until]');
   if(label)label.dataset.done='Đón Pet';
   root.classList.toggle('readyToHatch',ready)
  }
  if($('.grove')){
   const tip=$('.nextStep'),all=$('[data-farm=collect]'),boost=$('[data-farm=boostMenu]');
   if(boost){
    // Alone in its row it would be the largest button with nothing to do yet.
    const idle=!growing&&!boost.previousElementSibling;
    if(boost.hidden!==idle)boost.parentElement.hidden=boost.hidden=idle;
    hold(boost,growing?'':'Chưa có cây nào đang lớn')
   }
   const pin=pinned(ui.f,user.farmPin,now),plan=ripe?harvestPlan(ui.f,ui.id,now):null;
   if(tip){
    const label=pin?'⚑ '+pin.name+' · '+pin.hint+' ›':starterTip(plan,now);
    if(tip.textContent!==label)tip.textContent=label
   }
   if(all){
    const count=plan?plan.plots.length:0;
    const partial=count>0&&count<ripe;
    const label=!ripe?'Chưa có chậu chín':!count?'Cần thêm '+money(plan.missing)+' chỗ trong kho':partial?'Thu nhanh · '+count+'/'+ripe+' chậu (Kho sắp đầy)':'Thu nhanh · '+count+' chậu';
    const badge=all.querySelector('b');
    if(all.title!==label){all.title=label;all.setAttribute('aria-label',label)}
    const text=!ripe?'0':!count?'Đầy':partial?count+'/'+ripe:String(count);
    if(badge.textContent!==text)badge.textContent=text;
    badge.hidden=!ripe;
    hold(all,count?'':label)
   }
  }
  const journeyStatus=$('[data-return-at]');
  if(journeyStatus&&+journeyStatus.dataset.returnAt<=now&&journeyStatus.textContent!=='Đã về đảo')journeyStatus.textContent='Đã về đảo';
  const countdown=updateTimers(root,now);
  const header=ui.zone>=0&&page.querySelector('.zoneHeading[data-zone]');
  if(header)updateClaim(header,ui.f.homes[ui.zone],now);
  const take=$('[data-farm=take]');
  if(take&&take.disabled!==(ui.f.queue[0].ready>now))take.disabled=ui.f.queue[0].ready>now;
  if(byTier)for(const b of root.querySelectorAll('.stop')){
   const i=+b.dataset.index;
   const ready=byTier[i]||0;
   b.classList.toggle('hasRipe',ready>0);
   if(+b.dataset.ripe===ready)continue;
   b.dataset.ripe=ready;
   b.setAttribute('aria-label','Chọn tầng · '+terraces[i][0]+(ready?' · '+ready+' chậu chín':''))
  }
  const collect=$('.income');
  if(collect){
   const {stars,most}=islandStatus(ui.f,ui.zone,now),balance='Thu '+stars+' sao',label=collect.querySelector('span');
   if(stars){
    // The first star turns the upgrade button into the one that collects.
    if(!label.textContent.startsWith('Thu'))collect.querySelector('svg').outerHTML=glyph('collect');
    writeLine(label,balance)
   }
   collect.classList.toggle('full',stars>0&&stars>=most)
  }
  if(showNav){
   let income=0;
   const mapped=ui.zone<0&&ui.tab===3;
   for(let i=0;i<ui.f.lodges.length;i++){
    if(islandStatus(ui.f,i,now).stars)income++;
    const isle=mapped&&page.querySelector('.isle[data-land="'+i+'"]');
    if(!isle)continue;
    const status=isle.querySelector('.postStatus'),label=isleLabel(i,now);
    if(!status){if(label)isle.insertAdjacentHTML('beforeend','<span class="postStatus" data-shifts="'+i+'">'+label+'</span>')}
    else if(!label)status.remove();
    else if(status.dataset.line!==label){status.innerHTML=label;status.dataset.line=label}
   }
   const strip=mapped&&page.querySelector('.alerts');
   if(strip){
    const next=alerts(now);
    if(strip.dataset.shown!==next){strip.innerHTML=next;strip.dataset.shown=next}
   }
   const prizes=unlocked(4)?tasks(ui.f,now,user.aquarium).filter(t=>!t.claimed&&t.value===t.goal).length:0;
   // The result of the last tap comes first. The badge on the tab says the rest.
   if(ui.lastPrizes!==null&&prizes>ui.lastPrizes&&ui.tab!==4){
    tone('reward');
    if($('.farmNotice').hidden&&!document.querySelector('#toast')?.matches('.compact.show'))notice(giftIcon()+'Hoàn thành nhiệm vụ! Mở Nhiệm vụ để nhận thưởng.')
   }
   ui.lastPrizes=prizes;
   const counters=[ripe,ui.f.queue.filter(j=>j.ready<=now).length+Number(ui.f.press>0&&ui.f.press<=now),Number(ui.f.cargo?.ready<=now),income+[ui.f.trip,ui.f.nest,...ui.f.homes.flat()].filter(j=>j&&j.ready<=now).length+(reachesEggs(ui.f)?(ui.f.mystery?.eggs||0)+Number(giftReady(user,ui.day)):0),prizes,user.aquarium&&lifeStatus(user,now).fish?'!':0];
   root.querySelectorAll('nav b').forEach((b,i)=>{
    if(b.hidden!==!counters[i])b.hidden=!counters[i];
    const value=String(counters[i]||'');
    if(b.textContent!==value)b.textContent=value;
    if(i===4)b.parentElement.classList.toggle('hasReward',prizes>0)
   })
  }
  teach(now);
  const running=countdown||guest||growing||ui.f.cargo?.ready>now||ui.f.press>now||ui.f.homes.some(list=>list.some(job=>job.ready>now))||
   ui.f.trip?.ready>now||ui.f.nest?.ready>now||ui.f.queue.some(job=>job.ready>now);
  const midnight=(ui.day+1)*86400000-7*3600000;
  ui.clock=setTimeout(tick,Math.min(running?1000:60000,Math.max(20,midnight-now)))
 }
 return {resume,tick};
}
