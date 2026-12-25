import {art,farmIcon} from './farm-art.js';
import {button} from './farm-controls.js';
import {work} from './farm-numbers.js';
import {petNames} from './pet-names.js';
import {eggs,crops,awakenCrops,habitats,routes,foodTrades,lodging,gilding,bondStep,awakenCost,heldFood,larder,points,homeFor} from './farm.js';
import {trialProgress} from './pet-trials.js';
import {mystery} from './mystery-egg.js';

const chip=type=>'<span class="resource r-'+type+'" aria-hidden="true"><i></i></span>';
const range=list=>{const a=Math.min(...list),b=Math.max(...list);return a===b?String(a):a+' đến '+b};
export const spell=minutes=>minutes%60?(minutes>60?Math.floor(minutes/60)+' giờ ':'')+minutes%60+' phút':minutes/60+' giờ';

// This one opens a window of its own.
const shortcuts={seeds:'seedGuide'};

// Every word of the pet islands that a new player has to guess at. The numbers
// come from the rules, so they follow a change made on the admin page. A way
// is [title, detail, destination]. Destinations are handled in pet-farm.js.
export function glossary(f,open){
 const relicRoute=routes[2],firstRank=lodging.stars.findIndex(n=>n>0);
 const trade=kind=>foodTrades.filter(t=>t.kind===kind).map(t=>['Đổi phần ăn',t.food+' phần ăn đổi '+t.label.replace('+',''),'mill']);
 // Lower grades hatch without parents now, so name the pets that cannot turn.
 const plain=eggs.filter(e=>!e.parents.length).map(e=>petNames[e.pet]);
 const glint=Object.values(f.shards).reduce((a,b)=>a+b,0);
 return [
  {name:'Sao',icon:art('star'),have:f.stars,what:'Dùng để ấp trứng, nâng đảo, nâng xưởng và thức tỉnh Pet.',ways:[
   ['Giao việc cho Pet','Mỗi ca được '+range(habitats.map(h=>h.stars))+' sao tùy đảo. Pet cấp cao được nhiều hơn.','islands'],
   ...(firstRank>0?[['Đảo tự sinh sao','Từ cấp '+(firstRank+1)+', cứ '+spell(lodging.minutes)+' đảo sinh '+lodging.stars[firstRank]+' sao. Đảo chứa đủ '+spell(lodging.minutes*lodging.cycles)+' thì dừng, nhớ ghé thu.','islands']]:[]),
   ['Pet đi thám hiểm','Mỗi chuyến được '+range(routes.map(r=>r.stars))+' sao trở lên.','trips'],
   ['Giao đơn hàng, gửi tàu mây','Số sao ghi trên từng đơn.','orders'],
   ['Làm nhiệm vụ','Nhiệm vụ hôm nay và thành tựu đều trả sao.','quests'],
   ...trade('stars')]},
  {name:'Hạt hiếm',icon:chip('seed'),have:f.seeds,what:'Hạt để gieo các giống cây quý như Dâu tinh tú, Sen nguyệt, Quả phượng.',ways:[
   ['Pet đi thám hiểm','Chuyến càng xa càng nhiều hạt.','trips'],
   ...(work.seedLevel<=10?[['Pet từ cấp '+work.seedLevel+' làm việc','Mỗi ca thêm 1 hạt.','islands']]:[]),
   ['Các cách khác','Đổi nông sản, quà tầng mây, đơn tàu, cây đột biến.','seeds'],
   ...trade('seeds')]},
  {name:'Trứng ánh kim',icon:'<img class="illustration goldEgg" src="art/pet-egg.webp" alt="">',have:f.relics,
   what:'Quả trứng báu, dùng để có Pet Ánh kim nhanh hơn. Trứng này không ấp được.',ways:[
   ['Cách kiếm','Mỗi chuyến thám hiểm '+relicRoute.name+' mang về 1 quả. Pet cần cấp '+relicRoute.level+'.','trips'],
   ['Cách dùng 1','Mở hồ sơ Pet, bấm ✦ Ánh kim để đổi 1 quả thay cho '+gilding.shards+' mảnh.'],
   ['Cách dùng 2','Để dành khi ấp trứng. Tỉ lệ nở ra Pet Ánh kim tăng từ '+gilding.chance+'% lên '+gilding.relicChance+'%. Chỉ mất trứng khi nở ra Ánh kim.']]},
  {name:'Trứng bí ẩn',icon:'<img class="illustration goldEgg" src="art/mystery-egg.webp" alt="">',have:f.mystery?.eggs||0,
   what:'Mở ra là có ngay một Pet ngẫu nhiên, không cần Pet bố mẹ hay chờ ấp.',ways:[
   ...(mystery.daily?[['Mua bằng vàng','Mỗi ngày mua được '+mystery.daily+' quả.','eggs']]:[]),
   ...(mystery.gift?[['Làm nhiệm vụ','Xong '+mystery.missions+' nhiệm vụ trong ngày được tặng '+mystery.gift+' quả.','eggs']]:[])]},
  {name:'Pet Ánh kim',icon:'<i class="glintMark" aria-hidden="true">✦</i>',have:f.variants.length,
   what:'Pet có lông óng ánh, mỗi ca làm việc thêm '+work.gilded+' sao. Mọi Pet nở từ trứng đều hóa được'+(plain.length?', trừ '+plain.join(', '):'')+'.',ways:[
   ['Gom mảnh Ánh kim','Mỗi ca làm việc Pet được 1 mảnh. Đủ '+gilding.shards+' mảnh thì bấm ✦ Ánh kim trong hồ sơ. Mảnh của Pet nào dùng cho Pet đó. Đang có '+glint+' mảnh.','islands'],
   ['Dùng trứng ánh kim','Hóa Ánh kim ngay, không cần mảnh.']]},
  {name:'Phần ăn',icon:art('food'),have:f.food,what:'Dùng để tiến hóa, nâng bậc Pet, đổi cám cho cá và đổi quà.',ways:[
   ['Kho đầy thì sao','Kho chứa '+larder(f)+' phần. Quà dư được giữ lại, có chỗ là tự vào kho. Riêng phần ăn tặng thêm khi hái cây thì không giữ lại được.'+(heldFood(f)?' Đang chờ '+heldFood(f)+' phần.':''),'mill'],
   ['Xay nông sản','Vào Xưởng, chọn nông sản để xay.','mill'],
   ['Giao việc cho Pet','Mỗi đảo có mức phần ăn tối đa cho một ca, từ '+range(habitats.map(h=>h.cap))+'.','islands']]},
  {name:'Ngọc cá',icon:chip('pearl'),what:'Dùng để xây công trình trên đảo, mua cá và mua cám.',ways:[
   ['Cho cá ăn','Cá no và khỏe nhả ngọc ở Đảo San Hô.'],...trade('pearls')]},
  {name:'Thân thiết',icon:'<i class="glintMark heart" aria-hidden="true">♥</i>',what:'Từ 0 đến 100. Cứ '+bondStep+' điểm, Pet mang về thêm 1 phần ăn mỗi ca.',ways:[
   ['Cách tăng','Vuốt ve, tắm, chải lông, ném bóng, mời tiệc.','islands']]},
  {name:'Thức tỉnh',icon:farmIcon(3),what:'Dành cho Pet cấp 10. Pet đổi diện mạo và làm việc giỏi hơn mãi mãi.',ways:[
   ['Cần có',awakenCost+' sao, '+awakenCrops.map(([i,n])=>n+' '+crops[i].name.toLowerCase()).join(' và ')+'.']]},
  {name:'Bậc Pet',icon:farmIcon(4),what:'Tập sự, Đồng hành, Hộ vệ, Huyền thoại, Thần thoại. Bậc cao thì thưởng cao hơn.',ways:[
   ['Cách lên bậc','Mở hồ sơ Pet, vào Kỹ năng rồi bấm Nâng bậc để xem cần gì.','islands']]}
 ].map(({name,icon,have,what,ways},i)=>'<details name="petWords"'+(i===open?' open':'')+'><summary><span class="wordIcon">'+icon+'</span><span><b>'+name+'</b><small>'+what+'</small></span>'+
  (have==null?'':'<strong aria-label="Đang có '+have+'">'+have+'</strong>')+'</summary><ul>'+
  ways.map(([title,detail,to])=>'<li><span><b>'+title+'</b>'+detail+'</span>'+(to?shortcuts[to]?button(shortcuts[to],'Xem ›',1):button('wordGo','Tới ›',wordPlaces.indexOf(to)):'')+'</li>').join('')+'</ul></details>').join('')
}
export const wordPlaces=['islands','trips','orders','quests','mill','eggs'];

// The resident that can join an island soonest, and how far the player is. The
// species stays a secret until its egg hatches.
function nextResident(f,area){
 const egg=eggs.filter(e=>homeFor(e.pet)===area&&!f.hatched.includes(e.pet)).sort((a,b)=>a.need-b.need)[0];
 if(!egg)return 'Ấp thêm trứng của đảo này';
 if(f.nest&&eggs[f.nest.index]===egg)return 'Bé kế tiếp đang ấp';
 const steps=[...(egg.need?[points(Math.min(f.harvests,egg.need))+'/'+points(egg.need)+' điểm vườn']:[]),
  ...trialProgress(f,egg.pet).map(t=>t.value+'/'+t.goal+' '+t.label.toLowerCase())];
 return 'Bé kế tiếp: '+(steps.join(' · ')||'ấp được ngay')
}
// The upgrade sheet of one island: what it gives now, then what the next level
// asks for. It says nothing about what later levels hold.
export function islandSheet(f,area,{rank,top,cost,jobs,residents,rate,most,slots},perk){
 const {cap}=habitats[area],faster=lodging.faster[rank-1];
 const row=(icon,label,value,note='')=>'<li><span class="wordIcon">'+icon+'</span><span><b>'+label+'</b>'+(note?'<small>'+note+'</small>':'')+'</span><strong>'+value+'</strong></li>';
 const now=[
  rate?row(art('star'),'Đảo sinh sao',rate+' sao / '+spell(lodging.minutes),'Đầy sau '+spell(lodging.minutes*lodging.cycles)+' · Tối đa '+most+' sao'):
   row(art('star'),'Đảo sinh sao','Chưa có','Nâng đảo để có thêm nguồn sao này'),
  row(farmIcon(1),'Chỗ xây công trình',slots+' ô'),
  row(art('food'),'Phần ăn mỗi ca làm','Tối đa '+cap,'Cho mỗi Pet đi làm'),
  faster?row(farmIcon(4),'Pet làm xong sớm hơn',faster+'%'):'',
  top&&perk?row(art('egg'),'Quà thêm mỗi ca',perk):''
 ].join('');
 const need=(have,goal,label,note,to,word)=>{
  const done=have>=goal;
  return '<li class="'+(done?'done':'')+'"><span class="tick" aria-hidden="true">'+(done?'✓':'')+'</span><span><b>'+label+'</b>'+(note&&!done?'<small>'+note+'</small>':'')+'</span>'+
   '<strong>'+Math.min(have,goal)+'/'+goal+'</strong>'+(done||!to?'':button(to[0],word,to[1]))+'</li>'
 };
 return '<div class="islandPlan"><section><h3>Đảo đang có</h3><ul>'+now+'</ul></section><section>'+
  (top?'<p class="planTop">✦ Đảo đã ở cấp cao nhất</p>':'<h3>Cần có để lên cấp '+(rank+1)+'</h3><ul class="planNeeds">'+
   need(f.layout[area].length,residents,'Pet sống trên đảo',nextResident(f,area),['planEggs',area],'Ấp trứng ›')+
   (jobs?need(f.jobs,jobs,'Ca làm đã xong','Tính chung cả bốn đảo'):'')+
   need(f.stars,cost,'Sao','',['words',0],'Cách kiếm ›')+'</ul>')+'</section></div>'
}
// Shown once the level is paid for, so the change on the island gets a name.
const homes=['Cối xay gió','Lâu đài vỏ ốc','Nhà dưới cây lớn','Đài thiên văn'];
const wonders=['cầu vồng và khinh khí cầu','biển mây hồng','cây vàng và đèn giấy','vành đai sao và các hành tinh'];
const wildlife=['đàn bướm','bong bóng nước','lá thu bay','đom đóm'];
export const islandNews=(area,rank)=>[,,'Hai căn nhà nhỏ, sân đá, vòng hoa quanh bờ, dây đèn và '+wildlife[area],
 homes[area]+' xây lại to hơn trên ngọn đồi, hai thác nước, hồ nhỏ, cầu cảng và một đảo phụ',
 'Lâu đài trên đồi hai tầng, vòng phép giữa sân, dải sáng bay quanh mái và đảo phụ thứ hai',
 'Cả đảo bay lên trời, cung điện mái mới, rồng lượn quanh, thác đổ xuống mây, '+wonders[area]][rank];
