import {options} from './closet.js?v=41dd4d51fe40';
import {rank} from './growth.js?v=41dd4d51fe40';
import {levelOf} from './experience.js?v=41dd4d51fe40';
import {canBreed,crops,eggs,gardenLevels,gardenRank,gardenState,habitats,homeFor,millRate,parentsNeeded,petLevel,pointsText,seedCost,unlockedIsland} from './farm.js?v=41dd4d51fe40';
import {outings} from './island-games.js?v=41dd4d51fe40';
import {trialProgress} from './pet-trials.js?v=41dd4d51fe40';
import {traits,petGrade} from './pet-traits.js?v=41dd4d51fe40';
import {gradeName} from './grade-name.js?v=41dd4d51fe40';

// A page previews a collection. It never changes the hatchery or seed gates.
const pages=[[6,12],[8,9],[30,13],[32,14]];
export const eggName=(k,name,lit)=>gradeName(petGrade(k),name,lit);
// Character levels that turn a page, next to the garden and Chibi goals.
const pageLevels=[1,4,5,6];
const names=options.find(o=>o.slot===32).list;
export function discoveryLevel(user){
 const garden=user.islandSeason&&user.farm?gardenRank(user.farm):1;
 return Math.min(pages.length,Math.max(rank(user),pageLevels.filter(n=>levelOf(user.xp)>=n).length,garden))
}
export const portraitPosition=k=>(k-1)%7/.06+'% '+Math.floor((k-1)/7)/.06+'%';

function petGoal(f,id){
 if(f.hatched.includes(id))return 'Đã đón về đảo · Cấp '+petLevel({farm:f},id);
 if(eggs[f.nest?.index]?.pet===id)return 'Đang ấp · Vào tổ trứng để xem giờ nở';
 const egg=eggs.find(e=>e.pet===id);
 if(canBreed(f,egg))return 'Đủ điều kiện · Vào tổ để ấp trứng';
 const goals=[];
 if(f.harvests<egg.need)goals.push(pointsText(f,egg.need));
 const parents=parentsNeeded(egg).filter(k=>!f.hatched.includes(k)||petLevel({farm:f},k)<egg.level);
 if(parents.length)goals.push(parents.map(k=>names[k]).join(' và ')+' cấp '+egg.level);
 for(const t of trialProgress(f,id))if(t.value<t.goal)goals.push(t.label+' '+t.value+'/'+t.goal);
 if(f.stars<egg.stars)goals.push('Thêm '+(egg.stars-f.stars)+' sao');
 if(f.nest)goals.push('Đón trứng đang ấp');
 return goals.join(' · ')
}

export function discoveryPage(user,page=discoveryLevel(user)){
 // Use the same fresh start as the connected areas, without starting a season.
 const f=user.islandSeason&&user.farm||gardenState();
 const [pet,crop]=pages[page-1],zone=homeFor(pet),island=habitats[zone],seed=crops[crop];
 const cost=seedCost(crop),more=seed.need-f.harvests,open=unlockedIsland(f,zone);
 const next=gardenLevels[page];
 return {
  page,total:pages.length,
  next:next==null?'Đã mở đủ các trang xem trước':'Trang '+(page+1)+' · '+pointsText(f,next)+' hoặc lên cấp '+pageLevels[page],
  cards:[
   {kind:'Pet',name:names[pet],pet,story:'Thức tỉnh để mở “'+traits[pet].legend+'”.',goal:petGoal(f,pet),target:'pets'},
   {kind:'Cây',name:seed.name,src:'fruit-'+crop,story:'Xay '+millRate(seed)+' ăn'+(cost?' · Gieo tốn '+cost+' hạt hiếm':'')+'.',
    goal:more>0?pointsText(f,seed.need)+' để mở giống':f.seeds<cost?'Đã mở giống · Cần thêm '+(cost-f.seeds)+' hạt hiếm':'Đã mở giống · Có thể gieo',target:'farm'},
   {kind:'Đảo',name:island.name,src:'haven-'+zone+'-'+(f.lodges[zone]?.rank||1),story:outings[zone]+' cùng Pet. Các bé có thể làm việc cùng lúc.',
    goal:open?'Đã mở đảo · '+f.layout[zone].length+'/'+island.pets.length+' loài':'Đón một Pet của đảo để mở, ví dụ '+names[island.pets[0]]+'.',target:'pets'}
  ]
 }
}
