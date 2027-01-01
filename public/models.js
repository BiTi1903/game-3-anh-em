// The studio of 3D models. Every scene owns one, with its own geometry, materials and textures.
import {tailoring} from './tailoring.js';
import {meshBatch} from './mesh-batch.js';
import {avatarDetail} from './avatar-detail.js';
import {mealModel} from './meal-model.js';
import {modelShapes} from './model-shapes.js';
import {modelSurfaces} from './model-surfaces.js';
import {modelProps} from './model-props.js';
import {modelPets} from './model-pets.js';
import {chefs} from './chef.js';
import {unityPort} from './unity-view.js';
import {V,group,pi,ivory,brass,espresso,green,oat,red,teaColors} from './model-colors.js';
export {pi,wood,oat,honey,ivory,brass,red,espresso,navy,green,peach,teaColors,group} from './model-colors.js';
export function studio({compact=false,redraw,distant=false,avatar,etc2=false,skinned=false,pets=skinned}={}){
 // anh3Chef: only the characters, for the tool that collects the app's shaders.
 const app=!!(unityPort()||globalThis.anh3Fine||globalThis.anh3Chef),detail=avatarDetail(avatar,compact,app);
 const swatchSize=avatar==='player'?384:512;
 const materials=new Map(),geos=new Map(),textures=new Map(),dynamicLabels=[];
 // Each part takes what it needs from the kit and adds its own tools for the next.
 // The Unity app has characters of its own: see chef-hair.js and chef-visage.js.
 const fine=!distant&&!!avatar&&app;
 const kit={fine,compact,redraw,distant,etc2,skinned,pets,detail,swatchSize,materials,geos,textures,dynamicLabels};
 for(const part of [modelShapes,modelSurfaces,meshBatch,modelProps,modelPets])Object.assign(kit,part(kit));
 const {geo,carve,mesh,jewel,metal,box,ball,ring,bar,cyl,plant,bottle,cup,tex,flat,label,shade,mat,glow,
  batch,bindParts,batchLook,snapshot,rigProbe,tinted,icon,petModel,fabrics}=kit;
 kit.badge=(p,x,y,z,w,k)=>flat(p,x,y,z,w,w,icon(k));
 kit.lightCloth=compact||!!detail?.lightCloth;
 kit.tailor=tailoring({fine,detail,batchLook,compact:kit.lightCloth,geo,mesh,bar,ball,box});
 const {chef,chefSteps}=chefs(kit);
 const meal=mealModel({V,box,cyl,mesh,bar,flat,ball,batch,label,ring,group,icon,teaColors,pi,brass,espresso,green,ivory,oat,red});
 function clear(p){
  p.traverse(o=>{o.skeleton?.dispose();if(o.isMesh){if(!o.geometry.shared)o.geometry.dispose();for(const m of [o.material].flat())if(!m.shared){m.map?.dispose();m.dispose()}}});p.clear()
 }
 function dispose(p){fabrics.dispose();clear(p);dynamicLabels.length=0;for(const cache of [materials,textures,geos]){cache.forEach(t=>t.dispose());cache.clear()}}
 return {geo,carve,mesh,jewel,metal,box,ball,ring,bar,cyl,plant,bottle,cup,tex,flat,label,shade,chef,chefSteps,meal,mat,glow,batch,bindParts,batchLook,snapshot,rigProbe,tinted,clear,dispose,icon,petModel}
}
