import {options} from './closet.js?v=8bf4472b77a7';
import {rank} from './growth.js?v=8bf4472b77a7';
import {canBreed,crops,eggs,gardenLevels,gardenRank,gardenState,habitats,homeFor,petLevel,seedCost,unlockedIsland} from './farm.js?v=8bf4472b77a7';
import {outings} from './island-games.js?v=8bf4472b77a7';
import {trialProgress} from './pet-trials.js?v=8bf4472b77a7';
import {traits} from './pet-traits.js?v=8bf4472b77a7';

// A page previews a collection. It never changes the hatchery or seed gates.
const pages=[[6,12],[8,9],[30,13],[32,14]];
export const grades=['Thường','Hiếm','Sử thi','Huyền thoại','Thần thoại'];
export function gradeOf(k){
 const {need}=eggs[k-1];
 return need>=150?4:need>=72?3:need>=24?2:need>=6?1:0
}
export function eggName(k,name){
 const rank=gradeOf(k);
 return '<span class="eggName" data-grade="'+rank+'" title="'+grades[rank]+'">'+name+'</span>'
}
const names=options.find(o=>o.slot===32).list;
export function discoveryLevel(user){
 const garden=user.islandSeason&&user.farm?gardenRank(user.farm):1;
 return Math.min(pages.length,Math.max(rank(user),1+Math.floor((user.xp||0)/100),garden))
}
export const portraitPosition=k=>(k-1)%6*20+'% '+Math.floor((k-1)/6)*20+'%';

function petGoal(f,id){
 if(f.hatched.includes(id))return 'Đã đón về đảo · Cấp '+petLevel({farm:f},id);
 if(eggs[f.nest?.index]?.pet===id)return 'Đang ấp · Vào tổ trứng để xem giờ nở';
 const egg=eggs.find(e=>e.pet===id);
 if(canBreed(f,egg))return 'Đủ điều kiện · Vào tổ để ấp trứng';
 const goals=[];
 if(f.harvests<egg.need)goals.push('Hái thêm '+(egg.need-f.harvests)+' chậu');
 const parents=egg.parents.filter(k=>!f.hatched.includes(k)||petLevel({farm:f},k)<egg.level);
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
  next:next==null?'Đã mở đủ các trang xem trước':'Trang '+(page+1)+' · Hái thêm '+(next-f.harvests)+' chậu hoặc lên cấp '+(page+1),
  cards:[
   {kind:'Pet',name:names[pet],pet,story:'Thức tỉnh để mở “'+traits[pet].legend+'”.',goal:petGoal(f,pet),target:'pets'},
   {kind:'Cây',name:seed.name,src:'fruit-'+crop,story:'Xay được '+seed.food+' phần ăn'+(cost?' · Gieo tốn '+cost+' hạt hiếm':'')+'.',
    goal:more>0?'Hái thêm '+more+' chậu để mở giống':f.seeds<cost?'Đã mở giống · Cần thêm '+(cost-f.seeds)+' hạt hiếm':'Đã mở giống · Có thể gieo',target:'farm'},
   {kind:'Đảo',name:island.name,src:'haven-'+zone,story:outings[zone]+' cùng Pet · '+island.work+' để nhận quà.',
    goal:open?'Đã mở đảo · '+f.layout[zone].length+'/'+island.pets.length+' loài':'Đón một Pet của đảo để mở, ví dụ '+names[island.pets[0]]+'.',target:'pets'}
  ]
 }
}
