import {wearingSet} from './outfit-sets.js';

// Only these complete signature outfits change the shared lobby, mirror and photo scene.
const locations=new Map([
 [21,'Thác Mộc Lan','ffc5a6',1],
 [22,'Vũ hội Lam Ngọc','ffe5ae',2],
 [39,'Vành Nhật Thực','ffeeac',3],
 [40,'Nhà hát Ảo Ảnh','a1f9ff',4],
 [111,'Đỉnh Rồng Hoàng Hôn','ffdb8b',5],
 [112,'Ngai Hắc Long','ffc680',6],
 [113,'Đền Trăng Non','ffcad4',7],
 [114,'Đền Trăng Bạc','bde6ff',8]
].map(([id,name,tint,rank])=>[id,{id,name,tint:'#'+tint,rank,url:'art/runway-'+id+'.svg'}]));

export function fashionScene(look){
 const scene=locations.get(look?.[21]);
 if(scene&&wearingSet(look))return scene
}
export function bestFashionScene(looks){
 let best;
 for(const look of looks){
  const scene=fashionScene(look);
  if(scene&&(!best||scene.rank>best.rank))best=scene
 }
 return best
}

// A small shared cache lets the mirror, lobby and camera reuse the same
// decoded image, without loading the entire collection at startup.
const recent=new Map(),requests=new WeakMap();
export function sceneImage(scene){
 let pending=recent.get(scene);
 if(pending)recent.delete(scene);
 else{
  const img=new Image();
  img.decoding='async';
  img.src=scene.url;
  pending=img.decode().then(()=>img,()=>{
   if(recent.get(scene)===pending)recent.delete(scene);
   return null
  })
 }
 recent.set(scene,pending);
 if(recent.size>5)recent.delete(recent.keys().next().value);
 return pending
}
export async function showScenery(host,look){
 const scene=Array.isArray(look)&&Array.isArray(look[0])?bestFashionScene(look):fashionScene(look);
 if(requests.get(host)===scene)return;
 requests.set(host,scene);
 delete host.dataset.scenery;
 host.style.removeProperty('--scene-art');
 host.style.removeProperty('--scene-light');
 if(!scene)return;
 const image=await sceneImage(scene);
 if(requests.get(host)!==scene||!host.isConnected)return;
 if(!image){requests.delete(host);return}
 host.style.setProperty('--scene-art','url("'+scene.url+'")');
 host.style.setProperty('--scene-light',scene.tint);
 host.dataset.scenery=scene.id
}
