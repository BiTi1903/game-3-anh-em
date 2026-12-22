let doll,fish,pets,portrait,school,resident;
const tile=new OffscreenCanvas(100,100);
async function paint(type,key){
 if(type==='data-specimen'){
  if(!fish){const {specimenStudio}=await import('./fish-guide.js?v=2c122a5ac62c');fish=specimenStudio()}
  return fish.picture(key)
 }
 if(type==='data-portrait'){
  if(!pets){
   const [{stage},{portraitSize}]=await Promise.all([import('./avatar-stage.js?v=2c122a5ac62c'),import('./pet-gallery.js?v=2c122a5ac62c')]);
   portrait=new OffscreenCanvas(portraitSize,portraitSize);pets=stage(portrait,true,portraitSize)
  }
  const [id,grade,mastery,kin]=key.split('-').map(Number);
  const look=[];look[32]=id;look[51]=grade;
  pets.view(-.15,0,false);pets.dress(-1,look,false,false,mastery,kin);
  return portrait
 }
 if(!doll){const {stage}=await import('./avatar-stage.js?v=2c122a5ac62c');doll=stage(tile,true,true)}
 const [hero,look,angle,crop]=JSON.parse(key);
 doll.view(angle,0,crop);doll.dress(hero,look,crop);
 return tile
}
self.onmessage=async({data:{type,key,id}})=>{
 let image;
 try{
  if(type==='school-mesh'){
   const [{studio},{Group},{swimmer}]=await Promise.all([import('./models.js?v=2c122a5ac62c'),import('./three.module.min.js?v=2c122a5ac62c'),import('./reef-models.js?v=2c122a5ac62c')]);
   school??=studio({compact:true,distant:true});
   const [idFish,form,mark,rare]=key.split('/').map(Number);
   const mesh=swimmer(school,new Group(),{id:idFish,form,mark,rare},true,false,true);
   const vertices=mesh.attributes.position.data.array,indices=mesh.index.array;
   self.postMessage({id,image:{vertices,indices}},[vertices.buffer,indices.buffer]);
   return
  }
  if(type==='pet-mesh'){
   const [{studio},{restingPet},{transfers}]=await Promise.all([import('./models.js?v=2c122a5ac62c'),import('./pet-rest.js?v=2c122a5ac62c'),import('./model-pack.js?v=2c122a5ac62c')]);
   resident??=studio({compact:true,distant:true});
   const data=restingPet(resident,...key);
   self.postMessage({id,image:data},transfers(data));
   return
  }
  image=type==='terrain'?(await import('./terrain-preview.js?v=2c122a5ac62c')).landscape(key):(await paint(type,key)).transferToImageBitmap();
  self.postMessage({id,image},[image])
 }catch{
  image?.close();
  self.postMessage({id,image:null})
 }
};
