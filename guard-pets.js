import {petLevel} from './farm.js?v=bbb9f09dd6e0';
import {petSkill} from './pet-traits.js?v=bbb9f09dd6e0';
import {petName} from './garden-guide.js?v=bbb9f09dd6e0';
import {options} from './closet.js?v=bbb9f09dd6e0';
// The player's own pets, strongest first. Bé Mochi helps anyone who has not
// hatched a pet yet, as in the first version of the game.
export function petData(user){
 const names=options.find(o=>o.slot===32).list,ids=user.farm?.hatched?.length?user.farm.hatched:[1];
 return ids.map(id=>{
  const level=petLevel(user,id),skill=petSkill(id,level,!!user.farm?.awakened?.includes(id));
  return skill&&{id,name:petName(user.petNames?.[id])||names[id],kind:skill.kind,grade:skill.grade,level,power:1+.1*skill.grade+.07*skill.tier}
 }).filter(Boolean).sort((a,b)=>b.power-a.power||b.level-a.level||a.id-b.id)
}
