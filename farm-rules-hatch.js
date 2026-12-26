// Nest rules: which egg can be bred and how a pet turns golden.
import {trialProgress} from './pet-trials.js?v=a7523f7c1f2f';
import {eggs,parentsNeeded} from './pet-traits.js?v=a7523f7c1f2f';
import {numbers} from './numbers.js?v=a7523f7c1f2f';
import {petLevel} from './farm-rules-pets.js?v=a7523f7c1f2f';

export const gilding=numbers('pets.gild',{area:'pets',title:'Ánh kim'},{
 shards:[5,'Số mảnh để hóa Ánh kim',{unit:'mảnh',min:1,max:1000}],
 chance:[10,'Tỉ lệ nở ra Ánh kim',{unit:'%',max:100}],
 relicChance:[40,'Tỉ lệ nở ra Ánh kim khi có trứng ánh kim',{unit:'%',max:100}]
});
export const canGild=(f,id)=>!!eggs.find(e=>e.pet===id&&e.parents.length)&&f.hatched.includes(id)&&!f.variants.includes(id);
export function canBreed(f,egg){
 return !!egg&&!f.nest&&!f.hatched.includes(egg.pet)&&f.harvests>=egg.need&&f.stars>=egg.stars&&
  parentsNeeded(egg).every(id=>f.hatched.includes(id)&&petLevel({farm:f},id)>=egg.level)&&
  trialProgress(f,egg.pet).every(m=>m.value===m.goal)
}
