// The private house a player saves pearls for. The goal keeps the pet, its
// island and the chosen place, so every step on another island leads back here.
import {builds,furnitureCost,homeFor,islandSlots} from './farm.js?v=17969d751d55';

export const houseOf=(f,pet)=>[...f.builds[homeFor(pet)]||[],...f.vault[homeFor(pet)]||[]].find(b=>!b.kind&&b.pet===pet);
// Stars that a house on the island adds to every shift of its owner.
export const houseShare=(f,pet)=>(f.builds[homeFor(pet)]?.find(b=>!b.kind&&b.pet===pet)?.rank||0)*builds.bonus[0];
export const freeSlot=(f,area,slot)=>Number.isInteger(slot)&&slot>=0&&slot<islandSlots(f.lodges[area]?.rank||1)&&!f.builds[area].some(b=>b.slot===slot);
export function homeGoal(user){
 const f=user.farm,{pet,slot}=user.homeGoal||{};
 if(!Array.isArray(f?.hatched)||!f.builds||!f.hatched.includes(pet)||houseOf(f,pet))return null;
 const area=homeFor(pet),price=furnitureCost(0),pearls=Math.min(price,user.aquarium?.pearls||0);
 return {pet,area,price,pearls,left:price-pearls,ready:pearls>=price,
  slot:freeSlot(f,area,slot)?slot:Array.from({length:12},(_,i)=>i).find(i=>freeSlot(f,area,i))}
}
export function pinHome(user,pet,slot){user.homeGoal={pet,slot}}
export function dropHome(user){delete user.homeGoal}
