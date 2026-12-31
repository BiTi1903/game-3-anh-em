// The picture of an island that stands in until the live one is ready, and the
// downloads that can start before it opens.
import {picture} from './picture.js?v=163d41939a02';
import {constrained,preferCPU} from './render.js?v=163d41939a02';
import {islandPicture,wideScene} from './terrain-view.js?v=163d41939a02';
import {islandFile} from './pet-islands.js?v=163d41939a02';
import {loadModel} from './model-store.js?v=163d41939a02';
import {requestPet} from './pet-rest.js?v=163d41939a02';

let terrainArt;
export function prepareIsland(){
 if(!terrainArt){
  const art=terrainArt={image:null};
  art.ready=picture('art/island-turf.webp').then(image=>{
   art.image=image;
   // Try again on the next visit after a failed download.
   if(!image)terrainArt=null
  })
 }
 return terrainArt
}
// Start downloads as soon as an island is likely to open. This never builds
// anything on the main thread.
let waitingPicture;
export function fetchIsland(area,rank,forms,graphics){
 prepareIsland();
 loadModel(islandFile(area,rank,constrained()||!wideScene(graphics)));
 // The upright picture is already on the map. A wide screen needs its own.
 const {src}=islandPicture(area,innerWidth,innerHeight,rank);
 if(src!==waitingPicture){waitingPicture=src;new Image().src=src}
 for(const form of forms)requestPet(...form)
}
// Show the baked picture exactly where the live island will appear, on water of
// the same colour. A camera that will come back zoomed only gets the water.
export function previewIsland(host,moved){
 const w=host.clientWidth,h=host.clientHeight,px=v=>v.toFixed(1)+'px';
 if(!w||!h)return;
 const {src,left,top,width,height,sea}=islandPicture(+host.dataset.land,w,h,+host.dataset.rank,!!host.querySelector('.cameraTools'),!constrained()&&!preferCPU());
 host.style.setProperty('--island-preview',(moved?'':'url("'+src+'") '+px(left)+' '+px(top)+'/'+px(width)+' '+px(height)+' no-repeat,')+
  'linear-gradient('+sea.map(([color,y])=>color+' '+px(y))+')')
}
