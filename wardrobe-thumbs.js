import {fits} from './closet.js?v=2b3c6ff6554f';
import {items} from './wardrobe.js?v=2b3c6ff6554f';
import {setCount} from './outfit-sets.js?v=2b3c6ff6554f';

const frames={7:[1.3,.77],9:[1.32,.64],10:[1.29,.44],12:[1.3,.61],13:[1.22,.4],16:[1.26,.46],17:[1.32,.45],18:[1.29,.53],19:[1.48,.83],20:[1.42,.72],21:[.61,.53],23:[.36,.45],24:[.195,.36],25:[1.2,.57],26:[.75,.37],27:[.68,.55],28:[.83,1.06],33:[1.29,.58],37:[1.28,.58],39:[1.26,.58],40:[1.21,.37],41:[1.19,.6],42:[.72,.33],43:[1.54,.83],48:[.64,.38]};

export function cropThumb(slot,l){
 if(![29,30,31].includes(slot)&&(!slot||l[30]!==5))l[29]=l[30]=l[31]=0;
 l[50]=l[51]=l[32]=0;
 if(slot!==38)l[38]=0;
 if([7,9,10,12,13,16,17].includes(slot))l[1]=l[19]=l[20]=l[18]=l[34]=l[43]=0;
 return {frame:frames[slot]||false,yaw:[27,28].includes(slot)?Math.PI-.12:[25,39,41].includes(slot)?.8:-.12}
}

// Stable slot and item IDs rather than display order. Rebuild using scripts/wardrobe-atlas.mjs.
export const sheets=[[0],[21,23,24],[7,28,43],[9,10,12,13,16,17,18,19,20,25,26,27,33,34,35,36,37,38,39,40,41,42,44,45,48]];
export function lookup(hero,sheet){
 const cells=new Map();
 for(const slot of sheets[sheet]){
  const group=new Map();
  cells.set(slot,group);
  if(!slot){for(let i=0;i<setCount;i++)group.set(i,i);continue}
  for(const [i,item] of items(slot).entries())if(fits(hero,item.key,item.i))group.set(i,group.size)
 }
 let count=0;
 for(const group of cells.values())for(const id of group.keys())group.set(id,count++);
 return {cells,rows:Math.ceil(count/10)}
}
export function paintSheet(hero,slot,canvases,fallback){
 const sheet=sheets.findIndex(a=>a.includes(slot));
 if(sheet<0)return false;
 const {cells,rows}=lookup(hero,sheet),group=cells.get(slot);
 const image=new Image();
 image.decoding='async';
 image.onload=()=>{
  if(image.width!==1000||image.height!==rows*100)return fallback();
  for(const el of canvases){
   if(!el.isConnected)continue;
   const index=group.get(+el.parentElement.dataset.opt);
   if(index!=null)el.getContext('2d').drawImage(image,index%10*100,Math.floor(index/10)*100,100,100,0,0,100,100)
  }
 };
 image.onerror=fallback;
 image.src='art/fitting-'+hero+'-'+sheet+'.webp';
 return true
}
