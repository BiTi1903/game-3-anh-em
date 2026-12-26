import {options,offer,fits,fixedSlots} from './closet.js?v=e5adaa8e8d1e';
const outfits=[
null,
['Không đội','Mầm non','Vòng thiên sứ','Vương miện cổ'],
['Không đeo','Ngọc trai nhỏ','Tim đào','Sao băng'],
['Không đeo','Mặt ngọc','Thạch anh','Mặt trời'],
null,
null,
['Không đeo','Dâu tím','Biển sâu','Cánh tiên']];


// The first seven positions are kept in the save format. Each now lives under
// its matching control, so changing an item clears only a conflicting layer.
const original=[-1,19,25,26,-1,-1,27];
const overrides={19:[20,34,43],20:[19,34,43],34:[19,20,43],43:[19,20,34],25:[41],41:[25],26:[42],42:[26],27:[36],36:[27],37:[40]};
const thresholds={19:[1,6,3],27:[1,2,2]};
// The catalogue is shared. Ownership and prices are read from the player.
const catalogue=new Map();
export function items(slot){
 if(catalogue.has(slot))return catalogue.get(slot);
 const o=options[slot-7],old=original.indexOf(slot);
 const list=o.list.map((name,i)=>({name,i,key:slot,color:o.colors?.[i]}));
 if(old>=0)outfits[old].slice(1).forEach((name,n)=>{
  list.push({name,i:n+1,key:old})
 });
 catalogue.set(slot,list);
 return list
}
export function selected(look,slot){
 const old=original.indexOf(slot);
 return look[slot]||old<0||!look[old]?look[slot]:options[slot-7].list.length+look[old]-1
}
export function access(user,slot,item){
 const {i,key}=item;
 if(!fits(user.hero,key,i))return {owned:false,need:Infinity,left:Infinity};
 if(key===slot)return offer(user,slot,i);
 const need=thresholds[slot]?.[i-1]??(i*4+key%4);
 const owned=(user.owned?.[key]||0)>=i||user.look[key]===i||(user.tasksDone||0)>=need;
 return {owned,need,left:owned?0:need-(user.tasksDone||0)}
}
export function choose(look,slot,item){
 if(fixedSlots.includes(slot))return look.slice();
 const copy=look.slice(),old=original.indexOf(slot);
 if(old>=0)copy[old]=0;
 copy[slot]=0;copy[item.key]=item.i;
 if(item.i){
  for(const other of overrides[slot]||[]){
   copy[other]=0;
   const previous=original.indexOf(other);
   if(previous>=0)copy[previous]=0
  }
  if(slot===28&&copy[6]===3)copy[6]=0;
  if(slot===27&&copy[6]===3)copy[28]=0
 }
 return copy
}
