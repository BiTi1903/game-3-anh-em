export const ornaments=[['San hô đào',12],['Lụa biển',16],['Ngọc trai',34],['Cổng đá',56],['Tháp pha lê',92],['Hải quỳ',48],['Tàn tích',85],['Sen sao',125]];
export const polishCost=d=>d.rank<3?Math.ceil(ornaments[d.type][1]*d.rank*.6):0;
export const salvage=d=>Math.floor((ornaments[d.type][1]+(d.rank>1?polishCost({...d,rank:1}):0)+(d.rank>2?polishCost({...d,rank:2}):0))/2);
export const decorPoint=n=>Number.isFinite(n)?Math.min(1,Math.max(-1,n)):0;

// Old journals identify a move by index and type. New ones also carry a
// copy of the original placement, so a shifted row cannot affect a sibling.
function matches(item,from){
 return item&&(from===undefined||from&&item.type===from.type&&item.rank===from.rank&&item.x===from.x&&item.z===from.z)
}

export function decorate(tank,action,id,args){
 if(!Number.isInteger(id))return false;
 if(action==='place'){
  if(!ornaments[id]||!Number.isFinite(args.x)||!Number.isFinite(args.z))return false;
  const x=decorPoint(args.x),z=decorPoint(args.z);
  if(args.move!==undefined){
   const item=tank.decor[args.move];
   if(!Number.isInteger(args.move)||!matches(item,args.from)||item.type!==id)return false;
   item.x=x;item.z=z;
   return true
  }
  const cost=ornaments[id][1];
  if(args.from!==undefined||tank.decor.length>=12||tank.pearls<cost)return false;
  tank.pearls-=cost;tank.decor.push({type:id,x,z,rank:1});
  return true
 }
 const item=tank.decor[id];
 if(!matches(item,args.from))return false;
 if(action==='polish'){
  const cost=polishCost(item);
  if(!cost||args.rank!==item.rank+1||tank.pearls<cost)return false;
  tank.pearls-=cost;item.rank++
 }else if(action==='remove'){
  tank.pearls+=salvage(item);tank.decor.splice(id,1)
 }else return false;
 return true
}
