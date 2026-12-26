import {matchingSet,outfitSet} from './outfit-sets.js?v=6c1f20a55355';
import {access,items,choose,selected} from './wardrobe.js?v=6c1f20a55355';
import {lookFor,options} from './closet.js?v=6c1f20a55355';

export function recover(user,base,raw){
 const previous=lookFor(user.hero,raw);
 let out=base;
 for(const {slot,group} of options){
  if([5,6,8].includes(group)||[12,13,15,39,40].includes(slot))continue;
  const entry=items(slot)[selected(previous,slot)];
  if(entry&&access(user,slot,entry).owned)out=choose(out,slot,entry)
 }
 return out
}
const pieceSlots=[7,21,23,24,28,43];


export function suggestions(user,base,slot=21,preview=base){
 const {hero}=user;
 const wardrobe=new Map();
 function available(key){
  if(!wardrobe.has(key))wardrobe.set(key,new Map(items(key).filter(entry=>entry.key===key&&access(user,key,entry).owned).map(e=>[e.i,e])));
  return wardrobe.get(key)
 }
 const owns=(key,id)=>available(key).has(id);
 const result=[],seen=new Set();
 function add(item){
  const key=item.look.join();
  if(!seen.has(key)){seen.add(key);result.push(item)}
 }
 const match=pieceSlots.includes(slot)?matchingSet(hero,slot,preview[slot]):-1;
 if(match>=0)add({...outfitSet(user,match,base),index:match});
 // Never copy an unowned preview into a free outfit. Use the last accepted
 // selection as the anchor, preserving the player's face, body and pet.
 // Mix different cuts the player owns, always keeping the selected piece.
 const themes=['Dạo phố','Ngày hội','Hẹn cuối tuần','Dã ngoại','Buổi diễn','Du lịch'];
 for(const [i,name] of themes.entries()){
  let look=base.slice();
  for(const k of [21,23,24,7,28,43,20,48]){
   if(k===slot||[19,20,34,43].includes(slot)&&[20,43].includes(k))continue;
   const choices=[...available(k).values()];
   if(!choices.length)continue;
   const rotation=k===7?i:k===24?Math.floor(i/2):i+Math.floor(i/3);
   const entry=choices[(rotation+k)%choices.length];
   look=choose(look,k,entry)
  }
  if(i===0&&pieceSlots.includes(slot)){
   const index=matchingSet(hero,slot,base[slot]);
   if(index>=0){
    const partner=outfitSet(user,index,base).look;
    for(const k of pieceSlots)if(k!==slot&&owns(k,partner[k]))look=choose(look,k,available(k).get(partner[k]))
   }
  }
  if(look.join()!==base.join())add({look,name,price:0})
 }
 return result
}
export function remix(user,base){
 return suggestions(user,base).find(item=>!item.price&&item.look.join()!==base.join())?.look||base.slice()
}
