import {hasCoreLook} from './outfit-sets.js?v=4ccb618202d2';
import {hallBehind} from './hall-stage.js?v=4ccb618202d2';

// Signature art takes precedence over the shared theme of a complete outfit.
const locations=new Map([
 [21,'Thác Mộc Lan','ffc5a6',1],
 [22,'Vũ hội Lam Ngọc','ffe5ae',2],
 [39,'Vành Nhật Thực','ffeeac',3],
 [40,'Nhà hát Ảo Ảnh','a1f9ff',4],
 [111,'Đỉnh Rồng Hoàng Hôn','ffdb8b',5],
 [112,'Ngai Hắc Long','ffc680',6],
 [113,'Đền Trăng Non','ffcad4',7],
 [114,'Đền Trăng Bạc','bde6ff',8],
 [115,'Cung Điện Phượng Hoàng','ffd494',9],
 [116,'Điện Thái Dương','ffe9a8',10],
 [117,'Biển Sao Ngân Hà','b8d8ff',11],
 [118,'Ngai Tinh Không','a6d4ff',12],
 [119,'Thánh Đường Pha Lê','ffe6f5',13],
 [120,'Lâu Đài Cực Quang','9efce8',14]
].map(([id,name,tint,rank])=>[id,{id,name,tint:'#'+tint,rank,url:'art/runway-'+id+'.webp'}]));

// Keyed by permanent shirt IDs. Retiring a set does not move the others.
for(const [name,file,tint,pairs] of [
 ['Phòng khiêu vũ','velvet','#ffd9af',[27,49,63,67,75,83]],
 ['Rừng đom đóm','grove','#a3ffee',[33,37,53,57,73,85,87,93,103]],
 ['Bãi biển nắng','beach','#fff0c2',[121,123,125,127]],
 ['Vịnh ngọc','bay','#b4f6ff',[35,43,55,77,105]],
 ['Đồi trăng','moon','#dedcff',[51,59,65,79,81,89,107,109]],
 ['Phố ánh sáng','neon','#ffb7fc',[45,97,99,101]],
 ['Vườn đèn lồng','lantern','#ffccab',[41,47,61,69,71,91,95]]
]){
 const theme={id:file,name,tint,rank:0,url:'art/runway-'+file+'.webp'};
 for(const pair of pairs){locations.set(pair,theme);locations.set(pair+1,theme)}
}
export function fashionScene(look){
 const scene=locations.get(look?.[21]);
 if(scene&&hasCoreLook(look))return scene
}
function bestFashionScene(looks){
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
 if(recent.size>12)recent.delete(recent.keys().next().value);
 return pending
}
export async function showScenery(host,look){
 const scene=Array.isArray(look)&&Array.isArray(look[0])?bestFashionScene(look):fashionScene(look);
 if(requests.get(host)===scene)return;
 requests.set(host,scene);
 if(!scene){
  hallBehind(host);
  delete host.dataset.scenery;
  host.style.removeProperty('--scene-art');
  host.style.removeProperty('--scene-light');
  return
 }
 const image=await sceneImage(scene);
 if(requests.get(host)!==scene||!host.isConnected)return;
 if(!image){
  requests.delete(host);hallBehind(host);
  delete host.dataset.scenery;
  host.style.removeProperty('--scene-art');
  host.style.removeProperty('--scene-light');
  return
 }
 host.style.setProperty('--scene-art','url("'+scene.url+'")');
 host.style.setProperty('--scene-light',scene.tint);
 host.dataset.scenery=scene.id;
 hallBehind(host,String(scene.id))
}
