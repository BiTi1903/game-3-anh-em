import {wearingSet} from './outfit-sets.js?v=613145a61d6b';

// Only these complete signature outfits change the shared lobby, mirror and photo scene.
const locations=new Map([
 [21,'Thác Mộc Lan','ffc5a6'],
 [22,'Vũ hội Lam Ngọc','ffe5ae'],
 [39,'Vành Nhật Thực','ffeeac'],
 [40,'Nhà hát Ảo Ảnh','a1f9ff'],
 [111,'Đỉnh Rồng Hoàng Hôn','ffdb8b'],
 [112,'Ngai Hắc Long','ffc680'],
 [113,'Đền Trăng Non','ffcad4'],
 [114,'Đền Trăng Bạc','bde6ff']
].map(([id,name,tint])=>[id,{id,name,tint:'#'+tint,url:'art/runway-'+id+'.svg'}]));

export function fashionScene(look){
 const scene=locations.get(look?.[21]);
 if(scene&&wearingSet(look))return scene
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
 const scene=fashionScene(look);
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
