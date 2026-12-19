import {matchingSet,outfitSet} from './outfit-sets.js?v=1ec2045ae943';
import {atelier} from './atelier.js?v=1ec2045ae943';
import {access,items,choose,selected} from './wardrobe.js?v=1ec2045ae943';
import {lookFor,options} from './closet.js?v=1ec2045ae943';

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
// Primary, companion, piping. The first four palettes use starter dyes only.
const palettes=[
 ['Dâu kem',1,8,1],['Biển xanh',2,8,2],['Bạc hà',3,8,3],['Kẹo đào',8,1,8],
 ['Vườn trà',8,3,3],['Mây trời',8,2,8],['Nắng mật',4,11,8],['Đêm tím',5,6,15],
 ['San hô',10,6,8],['Khói bạc',13,8,6],['Tuyết xuân',15,12,8]
];
const pieceSlots=[7,21,23,24,28,43];
const dyes=[22,46,47,49];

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
 const anchor=base[slot];
 const pair=slot===23?base[23]+1:base[21];
 const shade=atelier[pair-41]?.colors[4]||base[slot===23?46:22];
 const ranked=palettes.filter(([,a,b,t])=>owns(22,a)&&owns(46,b)&&owns(49,t)&&owns(47,a));
 const score=([,a,b])=>Number(a===shade)*2+Number(b===shade);
 ranked.sort((a,b)=>score(b)-score(a));
 const pick=(key,...ids)=>ids.find(id=>owns(key,id))??available(key).keys().next().value;
 for(const [i,[name,a,b,t]] of ranked.entries()){
  let look=base.slice();
  const set=(key,id)=>{
   if(key!==slot&&owns(key,id))look=choose(look,key,available(key).get(id))
  };
  for(const key of [19,20,26,27,28,33,34,35,36,42,43,48])set(key,0);
  const top=hero?[2,0,4,5]:[1,3,6],lower=hero?[0,2,4]:[1,3,5];
  const coat=pick(21,slot===23&&anchor>=10?anchor+1:-1,top[i%top.length],top[0]);
  set(21,coat);
  set(23,pick(23,slot===21&&anchor>=11?anchor-1:-1,lower[(i+1)%3],lower[0]));
  set(24,pick(24,i%2?hero?1:3:hero?0:2));
  if(!i&&pair>=21){
   const index=matchingSet(hero,21,pair);
   if(index>=0){
    const partner=outfitSet(user,index,base).look;
    for(const key of [21,23,24,43,28])set(key,partner[key])
   }
  }
  // Start with the selected dye. Offer coordinated recolours on later cards.
  const lead=slot===21?22:slot===23?46:slot===24?47:0;
  for(const [j,key] of dyes.entries())if(i||key!==lead)set(key,[a,b,i%2?8:a,t===a?8:t][j]);
  if(slot!==43&&slot!==19&&slot!==20&&slot!==34&&!look[43]&&i%3===1)set(20,hero?3:1);
  if(look.join()!==base.join())add({look,name,price:0})
 }
 return result
}
export function remix(user,base){
 return suggestions(user,base).find(item=>!item.price&&item.look.join()!==base.join())?.look||base.slice()
}
