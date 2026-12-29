import * as T from './three.module.min.js?v=9b347b27f364';
import {collect,decode} from './model-pack.js?v=9b347b27f364';
import {traits} from './pet-traits.js?v=9b347b27f364';
import {loadModel} from './model-store.js?v=9b347b27f364';
import {offscreen} from './preview-queue.js?v=9b347b27f364';

// A resident that stands far away is one still mesh with the exact shape of the
// live one. Eyes, lids and plumes lie a hair above each other, so vertices that
// move at all would show the inside of the pet. The build
// prepares every form a player can own. A pet with an inherited colour is
// rare, so the preview worker or the island itself makes it when needed.
export const petFile=(id,grade,mastery)=>['pet',id,grade,mastery].join('-');
export function* petForms(){
 for(let id=1;id<traits.length;id++)for(let mastery=0;mastery<=4;mastery++)
  for(let grade=[0,2,6,10,10][mastery];grade<=10;grade++)yield [id,grade,mastery]
}
export function measure(rig){
 const box=new T.Box3().setFromObject(rig),size=box.getSize(new T.Vector3());
 const diameter=Math.max(size.x,size.y,.4);
 return {diameter,foot:-box.min.y/diameter}
}
// The moment of the cycle a still model is taken from.
export const restTime=1.15;
// The two rings of an evolved pet read as a selection, and its sparks would hang
// still in the air. Leave both out.
export function rest(kit,body,rig,target){
 rig.animate(restTime);
 const sparks=rig.getObjectByName('stardust');
 if(rig.evolutionSeal)rig.evolutionSeal.visible=false;
 if(sparks)sparks.visible=false;
 kit.snapshot(body,target);
 if(sparks)sparks.visible=true;
 return target
}
export function restingPet(kit,id,grade,mastery,kin=0){
 const body=new T.Group(),rig=kit.petModel(body,id,grade,mastery,kin);
 const meta=measure(rig),still=rest(kit,body,rig,new T.Group());
 const data=collect(still,{material:()=>'batch',meta});
 kit.clear(body);kit.clear(still);
 return data
}

// Resolved models, ready to be placed without waiting. `null` means that the
// island has to build this pet itself.
const known=new Map(),asked=new Set();
const keyOf=form=>form.join('-');
export function requestPet(...form){
 const key=keyOf(form),[id,grade,mastery,kin]=form;
 if(known.has(key)||asked.has(key))return;
 asked.add(key);
 (async()=>{
  const file=kin?null:await loadModel(petFile(id,grade,mastery));
  const model=file?decode(file):await offscreen('pet-mesh',form);
  asked.delete(key);known.set(key,model||null);
  if(known.size>40)known.delete(known.keys().next().value)
 })()
}
export const petReady=(...form)=>known.has(keyOf(form));
export const petModelOf=(...form)=>known.get(keyOf(form));
