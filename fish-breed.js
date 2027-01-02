// Breeding and diving: who can go, what it costs and what comes home.
import {amount} from './resources.js?v=efd8852fa77c';
import {bag} from './fish-food.js?v=efd8852fa77c';
import {discovered,portrait} from './fish-guide.js?v=efd8852fa77c';
import {breedPlan,diveDuration,diveReward,dives,diveShells,hybrids,level,neededRank,pairing,species,surveys} from './aquarium.js?v=efd8852fa77c';
import {btn,byFish,feedType,fishTitle,row,timer,travelTime} from './fish-words.js?v=efd8852fa77c';

export function fishBreed(app){
 const {ui,tank,remember,busy,tired,free}=app;
 function currentFish(f,role){
  return '<div class="chosenFish">'+portrait(f.id,f.form,f.rare,f.mark)+'<div><small>'+role+'</small><b>'+fishTitle(f)+' · Cấp '+level(f)+'</b></div>'+btn('tab','Đổi cá',0)+'</div>'
 }
 // Two kinds of gifts share their pictures, so each row says whose it is. A
 // tap names every picture.
 const loot=(name,gifts)=>'<button class="diveLoot" data-reef="tip" data-id="3" aria-haspopup="dialog"><b>'+name+'</b>'+gifts+'</button>';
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
    loot('Quà chuyến lặn',amount('pearl',diveReward(diver,j),true)+' '+amount('shell',diveShells(diver,j),true)+(bag.dive[j]?' '+amount(feedType(j),bag.dive[j],true):''))+send+
    '<div class="survey"><b>Khảo sát '+Math.min(visits,goal)+'/'+goal+'</b>'+action+'<progress aria-label="Khảo sát '+name+'" value="'+Math.min(visits,goal)+'" max="'+goal+'"></progress>'+(done?'<small>'+prize+'</small>':loot('Quà khảo sát',prize))+'</div></section>'
  }).join('')+'</div>'
 }
 function breeding(f,room){
  const egg=tank.egg;
  if(egg)return '<div class="breedEgg">'+row(species[egg.id][0],room?'Đang ấp · Chờ nở để đón cá mới':'Cần 1 chỗ trống trong bể để đón cá',room?timer('hatch',egg.ready,'Đón cá'):btn('tab','Về đàn',0),portrait(egg.id))+'</div>';
  const match=pairing(tank,ui.target);
  if(match&&!match.every(Boolean)){
   const recipe=hybrids.find(r=>r[2]===ui.target);
   return '<div class="breedTarget"><h3>Ghép đôi để đón '+species[ui.target][0]+'</h3><p>Cần đủ 2 cá cấp 2 đang ở bể.</p>'+match.map((fish,j)=>
    row(species[recipe[j]][0],fish?'Sẵn sàng · #'+(fish.key+1):'Cần cá cấp 2 đang ở bể',fish?'':btn('species','Tra loài',recipe[j]),portrait(recipe[j]))).join('')+btn('breedPick','Chọn cặp khác',-1)+'</div>'
  }
  const eligible=a=>level(a)>=2&&!busy(a);
  const readyFish=tank.fish.filter(eligible).sort(byFish);
  if(!match&&!eligible(f)&&readyFish.length){f=ui.active=readyFish[0];remember()}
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
  // What can hatch now comes first, then a new mixed species, a mixed one and any pair.
  }).sort((x,y)=>(Number(!y.reason)-Number(!x.reason))||(Number(y.isNew&&y.isHybrid)-Number(x.isNew&&x.isHybrid))||(Number(y.isHybrid)-Number(x.isHybrid))||(Number(!!y.plan)-Number(!!x.plan))||byFish(x.a,y.a));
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
 return {expedition,breeding};
}
