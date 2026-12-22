let doll,fish;
const tile=new OffscreenCanvas(100,100);
async function paint(type,key){
 if(type==='data-specimen'){
  if(!fish){const {specimenStudio}=await import('./fish-guide.js?v=f229378e91e2');fish=specimenStudio()}
  return fish.picture(key)
 }
 if(!doll){const {stage}=await import('./doll.js?v=f229378e91e2');doll=stage(tile,true,true)}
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
  image=type==='terrain'?(await import('./terrain-preview.js?v=f229378e91e2')).landscape(key):(await paint(type,key)).transferToImageBitmap();
  self.postMessage({id,image},[image])
 }catch{
  image?.close();
  self.postMessage({id,image:null})
 }
};
