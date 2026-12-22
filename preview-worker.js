let doll,fish,pets,portrait;
const tile=new OffscreenCanvas(100,100);
async function paint(type,key){
 if(type==='data-specimen'){
  if(!fish){const {specimenStudio}=await import('./fish-guide.js?v=00fbd7007e0b');fish=specimenStudio()}
  return fish.picture(key)
 }
 if(type==='data-portrait'){
  if(!pets){
   const [{stage},{portraitSize}]=await Promise.all([import('./doll.js?v=00fbd7007e0b'),import('./pet-gallery.js?v=00fbd7007e0b')]);
   portrait=new OffscreenCanvas(portraitSize,portraitSize);pets=stage(portrait,true,portraitSize)
  }
  const [id,grade,mastery,kin]=key.split('-').map(Number);
  const look=[];look[32]=id;look[51]=grade;
  pets.view(-.15,0,false);pets.dress(-1,look,false,false,mastery,kin);
  return portrait
 }
 if(!doll){const {stage}=await import('./doll.js?v=00fbd7007e0b');doll=stage(tile,true,true)}
 const [hero,look,angle,crop]=JSON.parse(key);
 doll.view(angle,0,crop);doll.dress(hero,look,crop);
 return tile
}
self.onmessage=async({data:{type,key,id}})=>{
 let image;
 try{
  image=type==='terrain'?(await import('./terrain-preview.js?v=00fbd7007e0b')).landscape(key):(await paint(type,key)).transferToImageBitmap();
  self.postMessage({id,image},[image])
 }catch{
  image?.close();
  self.postMessage({id,image:null})
 }
};
