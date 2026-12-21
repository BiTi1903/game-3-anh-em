import {stage} from './doll.js?v=8175fde54238';
import {specimenStudio} from './fish-guide.js?v=8175fde54238';

let doll,fish;
const tile=new OffscreenCanvas(100,100);
function paint(type,key){
 if(type==='data-specimen')return (fish??=specimenStudio()).picture(key);
 doll??=stage(tile,true,true);
 if(type==='data-portrait'){
  const [id,grade,mastery,kin]=key.split('-').map(Number);
  const look=[];look[32]=id;look[51]=grade;
  doll.view(-.15,0,false);doll.dress(-1,look,false,false,mastery,kin)
 }else{
  const [hero,look,angle,crop]=JSON.parse(key);
  doll.view(angle,0,crop);doll.dress(hero,look,crop)
 }
 return tile
}
self.onmessage=async({data:{type,key,id}})=>{
 let image;
 try{
  image=type==='terrain'?(await import('./terrain-preview.js?v=8175fde54238')).landscape(key):paint(type,key).transferToImageBitmap();
  self.postMessage({id,image},[image])
 }catch{
  image?.close();
  self.postMessage({id,image:null})
 }
};
