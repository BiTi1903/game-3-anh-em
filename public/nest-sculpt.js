// The animals of the treasure shelves. scripts/nest_sculpt.py models them in
// Blender and packs them into one small file, which a home fetches the first
// time one of them is near.
const cache=new Map();
export const clay=(name,low)=>cache.get(low)?.[name]||null;
let asked={};
export function loadClay(low=false){
 return asked[low]??=fetch('art/nest-sculpt'+(low?'-low':'')+'.bin').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(data=>{
  const size=new DataView(data).getUint32(0,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size))),out={};
  for(const [name,[at,count,faces,top]] of Object.entries(head)){
   const from=4+size+at,pos=new Int16Array(data,from,count*6),raw=new Uint8Array(data,from,count*12),dir=new Int8Array(data,from,count*12);
   out[name]={count,top,pos,dir,raw,idx:new Uint16Array(data,from+count*12,faces)}
  }
  cache.set(low,out);return out
 }).catch(e=>{delete asked[low];throw e})
}
