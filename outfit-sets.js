import {atelier} from './atelier.js?v=fde546c3e713';
import {listPrice,lookFor,priceOf,retiredKey} from './closet.js?v=fde546c3e713';

// A set is a combination of existing item IDs. Owning the pieces also
// unlocks the whole set, including for players who bought them separately.
const designs=[
 ['Ngọc Lan','Dạ Yến',1,1,1],
 ['Ballet Hồng','Biển Xanh',0,0,0],
 ['Anh Đào','Tia Chớp',0,1,0],
 ['Dạ Hội','Champagne',1,0,0],
 ['Kẹo Bông','Matcha',0,0,1],
 ['Nữ Hoàng Băng','Hoàng Tử Sao',1,1,0],
 ['Hồ Điệp Pha Lê','Long Kỵ Sĩ',0,2,2],
 ['Tiên San Hô','Thuyền Trưởng',1,3,3],
 ['Sen Ngọc','Thần Sấm',0,4,4],
 ['Nữ Thần Nhật Thực','Ảo Thuật Gia',1,5,5],
 ...atelier.flatMap((a,i)=>i%2?[]:[[a.name,atelier[i+1].name,2+i/2,6+i/2,6+i/2]])

].map((set,i)=>[...set,i]).filter(([, , , , ,i])=>!retiredKey('21:'+(21+2*i)));
function setParts(index,h){
 const [,,shoe,head,wing,original]=designs[index];
 const top=21+original*2+h;
 return {7:atelier[top-41]?.hair??(h?9:11),21:top,23:top-1,24:8+shoe*2+h,28:11+wing*2+h,43:13+head*2+h}
}
// Dạ Hội and Champagne used to share the wings of Ngọc Lan and Dạ Yến. Whoever
// owns that pair keeps a complete set and wears it as before.
const evening=designs.findIndex(([name])=>name==='Dạ Hội'),oldWing=h=>13+h;
const fitsPart=(index,h,slot,id,worn)=>worn===id||index===evening&&slot===28&&worn===oldWing(h);
export function matchingSet(hero,slot,id){
 return designs.findIndex((_,i)=>setParts(i,hero)[slot]===id)
}
export const tiers=['Thường','Hiếm','Sử thi','Huyền thoại','Thần thoại','Hào Quang'];
// A sale changes what a set costs, never its rarity: that follows the list price.
export function tierOfSet(index,hero){
 const parts=setParts(index,hero);
 if(parts[21]>=115&&parts[21]<=120)return 5;
 const value=Object.entries(parts).reduce((n,[k,id])=>n+listPrice(+k,id),0);
 return value<2200?0:value<3800?1:value<5300?2:value<7000?3:4
}
export function outfitSet(user,index,base=user.look){
 const h=user.hero,[girl,boy]=designs[index];
 const look=lookFor(h,base);
 // Keep skin, face, pose, proportions, pet and progress. Remove conflicting layers.
 for(const slot of [0,1,2,3,4,5,6,8,18,19,20,22,25,26,27,33,34,35,36,41,42,44,46,47,48,49])look[slot]=0;
 const parts=setParts(index,h);
 const missing=[];
 let price=0;
 const has=key=>!!user.purchases?.includes(key);
 if(index===evening&&!has('28:'+parts[28])&&has('28:'+oldWing(h)))parts[28]=oldWing(h);
 for(const [slot,id] of Object.entries(parts)){
  look[slot]=id;
  const key=slot+':'+id;
  if(!has(key)){missing.push(key);price+=priceOf(+slot,id)}
 }
 return {name:h?boy:girl,look,price,missing}
}
export function buySet(user,index,base){
 const pack=outfitSet(user,index,base);
 if(pack.price>user.coins)return null;
 user.coins-=pack.price;
 user.purchases=[...(user.purchases||[]),...pack.missing];
 user.look=pack.look;
 user.looks={[user.hero]:pack.look};
 return pack
}
export function hasCoreLook(l){
 if(!l)return false;
 const top=l[21],h=Number(top%2===0),i=matchingSet(h,21,top);
 if(i<0||!designs[i])return false;
 const parts=setParts(i,h);
 return [21,23,24,28,43].every(slot=>fitsPart(i,h,slot,parts[slot],l[slot]))
}
export function wearingSet(l){
 const h=Number(l[21]%2===0),i=matchingSet(h,21,l[21]);
 return !!designs[i]&&Object.entries(setParts(i,h)).every(([slot,id])=>fitsPart(i,h,+slot,id,l[slot]))
}
export const setCount=designs.length;
