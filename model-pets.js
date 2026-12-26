// A Pet dressed in its own pelt and joined into a few draw calls.
import * as T from './three.module.min.js?v=84ef87604b26';
import {group} from './model-colors.js?v=84ef87604b26';
import {inherited,petGrade} from './pet-traits.js?v=84ef87604b26';
import {makePet} from './pets.js?v=84ef87604b26';
import {opal} from './pet-aura.js?v=84ef87604b26';
import {plush,velvet} from './pet-look.js?v=84ef87604b26';

export function modelPets(kit){
 const {cached,materials,compact,satinSpec,geo,carve,silk,ball,bar,cyl,ring,glow,jewel,batch,mesh,star,pets,
  joinRig,batchLook,rigLook,unlitLook,rigGlow}=kit;
 // Parts whose colour runs from one end to the other. A batch absorbs them.
 const tinted=()=>cached(materials,'tinted',()=>new T.MeshPhongMaterial({vertexColors:true}));
 // A joined pet wears a copy, because skinned and plain meshes cannot share one shader.
 function petCoat(prism,joined=''){
  if(!prism)return cached(materials,'plush'+joined,()=>compact?new T.MeshLambertMaterial({vertexColors:true}):plush(new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:satinSpec})));
  return cached(materials,'opal'+joined,()=>opal(compact?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:52,specular:0x5a5568})))
 }
 function petModel(parent,pet,stage=0,mastery=0,lineage=0){
  const index=[13,15,21,23,27,28].includes(pet)?2:[5,6,8,12,14,17,20,24,25,29].includes(pet)?1:0;
  const gene=inherited(lineage);
  const dye=c=>gene?new T.Color(c).lerp(new T.Color(gene.color),.31).getHex():c;
  const rig=makePet(parent,pet,{geo,mastery,carve,dye,pelt:c=>silk(dye(c),'pet-weave',index),group,ball,bar,cyl,ring,glow,jewel,batch,mesh,silk,compact,tinted:tinted()},stage);
  if(mastery&&!rig.userData.wingRank){
   // Paired plumes, set outside the torso so they do not hide facial features.
   const badge=group(rig,0,-.12,-.137);
   const trim=[0x83f4df,0x95b1ff,0xffcf59,0xfff6ce];
   for(const side of [-1,1]){
    for(let i=0;i<mastery;i++){
     const plume=carve(badge,'quill',trim[i],side*.13,.018,0);
     plume.rotation.z=-side*(1.66-.4*i);
     plume.scale.set(side*.23,.21+i*.066,.24)
    }
    star(badge,side*(.32+.03*mastery),.066*mastery-.051,.036,.037+.009*mastery,trim[mastery-1])
   }
   batch(badge);batch(badge,true)
  }
  const prism=petGrade(pet)===4;
  velvet(rig,petCoat(prism));
  // A legendary pet has up to forty moving parts. Draw them in two or three calls.
  if(pets)joinRig(rig,null,new T.Box3().setFromObject(rig).applyMatrix4(rig.matrixWorld.clone().invert()),new Map([[petCoat(prism),petCoat(prism,'Rig')],[batchLook(),rigLook()],[unlitLook(),rigGlow()]]));
  return rig
 }
 return {tinted,petCoat,petModel}
}
