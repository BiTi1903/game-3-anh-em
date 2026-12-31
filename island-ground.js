// The ground of an island: its trees and houses, baked once and shown behind the pets.
// Also the photo of the island and the plan under the building sheet.
import * as T from './three.module.min.js?v=237cbc6f3fae';
import {group} from './models.js?v=237cbc6f3fae';
import {offscreen} from './preview-queue.js?v=237cbc6f3fae';
import {terrainPadding,terrainWindow} from './terrain-view.js?v=237cbc6f3fae';
import {buildIsland} from './pet-islands.js?v=237cbc6f3fae';
import {castLight,stuffLook,stuffs,taps} from './clay-looks.js?v=237cbc6f3fae';
import {locationOf} from './farm.js?v=237cbc6f3fae';
import {islandEffects} from './island-fx.js?v=237cbc6f3fae';
import {breeze} from './island-air.js?v=237cbc6f3fae';
import {readyModel} from './model-store.js?v=237cbc6f3fae';
import {printer} from './unity-view.js?v=237cbc6f3fae';

export function islandGround(app){
 const {canvas,small,renderer,scene,camera,detail,actors,distant,terrainKit,view,pending,atlas}=app;
 // Render terrain once into GPU memory. Only the software renderer needs
 // a second DOM canvas. Neither path reads WebGL pixels back on selection.
 const backdrop=document.createElement('canvas');
 backdrop.className='islandBackdrop';
 backdrop.setAttribute('aria-hidden','true');
 let pantry;
 const lands=new Map();
 function discard(entry){
  if(entry.world)terrainKit.clear(entry.world.island);
  distant.clear(entry.where.land);entry.target?.dispose();entry.bitmap?.close();entry.cast?.dispose();
  if(!renderer.cpu)renderer.renderLists?.dispose()
 }
 function clearLands(){
  for(const entry of lands.values())discard(entry);
  lands.clear()
 }
 // Ask the driver to compile the common material variants during map
 // idle time. No render or readback, and no rigs for unopened islands.
 function warm(){
  if(renderer.cpu||renderer.isUnity||view.host)return;
  const sample=new T.Group();
  const shapes=group(sample);
  distant.ball(shapes,0,0,0,1,1,1,0xffffff);
  distant.batch(shapes);
  distant.ball(sample,0,0,0,1,1,1,distant.glow(0xffffff));
  const tile=distant.shade(sample,0,0,0,1).material.map;
  distant.flat(sample,0,0,0,1,1,tile,true);
  // Stone, tiles and leaves are the longest shaders of an island. These
  // materials stay, because a program leaves with the last one that uses it.
  pantry??=stuffs.map(name=>{const look=stuffLook(name);look.shared=true;look.defines={...look.defines,...taps(sharpness)};return look});
  for(const look of pantry)distant.ball(sample,0,0,0,1,1,1,0xffffff).material=look;
  renderer.compile(sample,camera,scene);
  if(!detail){
   view.target??=landTarget(1,1);
   renderer.setRenderTarget(view.target);
   try{renderer.compile(sample,camera,scene)}
   finally{renderer.setRenderTarget(null)}
  }
  distant.clear(sample)
 }
 function landTarget(w,h){
  return new T.WebGLRenderTarget(w,h,{
   type:!small&&renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType
  })
 }
 function scenery(visible){
  // Hidden trees and buildings still have their matrices updated by Three.
  // Detach the cached terrain until its camera or contents change.
  for(const land of [view.where?.land,view.world?.island]){
   if(!land)continue;
   if(visible&&!land.parent)scene.add(land);
   else if(!visible&&land.parent)land.removeFromParent()
  }
  if(view.shadows)view.shadows.visible=!visible||!view.bakeLand
 }
 function reuseTerrain(){
  if(!view.target||view.baked!==view.world)return false;
  const crop=terrainWindow(camera,view.landCamera);
  // A close-up must retain enough source pixels. The animal rigs and
  // picking rays always use the full, live camera.
  const keep=view.moving?.34:.68;
  if(!crop||view.target.width*crop.w<canvas.width*keep||view.target.height*crop.h<canvas.height*keep)return false;
  view.target.texture.offset.set(crop.x,crop.y);
  view.target.texture.repeat.set(crop.w,crop.h);
  return true
 }
 // The software renderer shares the preview worker. Keep only one request
 // in flight and reuse a padded bitmap across nearby care/zoom views.
 // The lowest level and devices without a graphics chip keep the painted sea.
 const alive=!renderer.cpu&&!small;
 const shadeInk=[0x14304a,0x0b3f5c,0x4a1c3c,0x140a48];
 const standing=()=>view.structures.map(item=>{const spot=locationOf(item);return {x:view.rx*spot.x,z:view.rz*spot.z}});
 function terrain(){
  return view.world??=buildIsland(scene,terrainKit,view.area,view.rx,view.rz,+view.host.dataset.rank,atlas.image||{},!detail,readyModel(view.landFile),alive&&{share:detail?1:.55,stops:standing(),shade:app.shades?shadeInk[view.area]:0})
 }
 // Sunlight and shaded corners are measured once for each island.
 const sharpness=small?1024:2048;
 function sunlight(){
  if(view.cast||renderer.cpu||!view.where)return;
  view.cast=castLight(renderer,[terrain().island,view.where.land],view.rx,view.rz,sharpness,1,alive?view.area:undefined)
 }
 function showBitmap(){
  if(!view.bitmap)return false;
  const crop=terrainWindow(camera,view.landCamera);
  const keep=view.moving?.34:.68;
  if(!crop||view.bitmap.width*crop.w<canvas.width*keep||view.bitmap.height*crop.h<canvas.height*keep)return false;
  if(backdrop.width!==canvas.width)backdrop.width=canvas.width;
  if(backdrop.height!==canvas.height)backdrop.height=canvas.height;
  const ctx=backdrop.getContext('2d'),{width:w,height:h}=view.bitmap;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(view.bitmap,crop.x*w,(1-crop.y-crop.h)*h,crop.w*w,crop.h*h,0,0,canvas.width,canvas.height);
  if(!backdrop.isConnected)canvas.before(backdrop);
  view.rebuild=false;return true
 }
 async function paintLand(stamp,t){
  view.painting=true;
  let texture,image;
  try{
   if(atlas.image)texture=await createImageBitmap(atlas.image);
   if(!view.host||stamp!==view.projection)return;
   const source=camera.clone(),pad=terrainPadding(camera.zoom);
   source.zoom/=pad;source.updateProjectionMatrix();source.updateMatrixWorld();
   image=await offscreen('terrain',{area:view.area,rx:view.rx,rz:view.rz,rank:+view.host.dataset.rank,structures:view.structures,width:view.width*pad,height:view.height*pad,t,
    atlas:texture,view:source.matrixWorld.toArray(),projection:source.projectionMatrix.toArray()},texture?[texture]:[]);
   if(!image){view.threaded=false;return}
   if(!view.host||stamp!==view.projection)return;
   view.bitmap?.close();view.bitmap=image;image=null;view.landCamera=source
  }catch{view.threaded=false}
  finally{
   texture?.close();image?.close();view.painting=false;
   if(view.host)view.dirty=true
  }
 }
 function landscape(){
  if(!view.bakeLand||!view.rebuild)return;
  scenery(true);
  if(view.effects)view.effects.root.visible=false;
  // No pet is drawn into this picture, so nothing throws a shadow in it.
  const floor=view.world?.island.getObjectByName('catch');if(floor)floor.visible=false;
  const visible=[...actors.values()].filter(a=>a.root.visible);
  for(const {root} of visible)root.visible=false;
  try{
   if(renderer.cpu){
    renderer.render(scene,camera);
    backdrop.width=canvas.width;backdrop.height=canvas.height;
    backdrop.getContext('2d').drawImage(canvas,0,0);
    canvas.before(backdrop)
   }else{
    // The cached texture is lit in linear light and tone mapped once when
    // Three renders it behind the moving actors.
    // Leave a margin for the care panel. Opening it or changing the
    // resident can usually reuse this render instead of repainting the island.
    // Fingers that tilt the view repaint it on every frame, so those take fewer
    // pixels. A zoom needs one new picture at most and gets it sharp at once.
    const now=performance.now(),pad=terrainPadding(camera.zoom),size=pad*(view.moving&&now-view.landAt<250?.6:1);
    view.landAt=now;
    const w=Math.ceil(canvas.width*size),h=Math.ceil(canvas.height*size);
    view.target??=landTarget(w,h);
    view.target.setSize(w,h);
    view.landCamera.copy(camera);
    view.landCamera.zoom/=pad;
    view.landCamera.updateProjectionMatrix();view.landCamera.updateMatrixWorld();
    scene.background=null;
    renderer.setRenderTarget(view.target);
    renderer.render(scene,view.landCamera);
    view.baked=view.world;reuseTerrain()
   }
   view.rebuild=false
  }finally{
   if(floor)floor.visible=true;
   if(view.target){renderer.setRenderTarget(null);scene.background=view.target.texture}
   for(const {root} of visible)root.visible=true;
   scenery(false)
  }
 }
 let effectsKey;
 let entering=[];
 function liven(t,show){
  breeze.value=t%3600;
  const rank=+view.host.dataset.rank,next=[view.area,rank,view.rx,view.rz].join('/');
  // They join once the island and its pets stand, never in the same frame.
  if(show&&!renderer.cpu&&next!==effectsKey&&!pending.length&&!view.host.hasAttribute('data-arriving')){
   view.effects?.dispose();effectsKey=next;view.effects=islandEffects(view.area,rank,view.rx,view.rz,small);
   // One step a frame: prepare the shader of each part, then show each part.
   const parts=[...view.effects?.root.children||[]];
   for(const part of parts)part.visible=false;
   entering=[...parts.map(part=>()=>renderer.compile(part,camera,scene)),...parts.map(part=>()=>{part.visible=true})];
   if(view.effects)scene.add(view.effects.root)
  }else if(show)entering.shift()?.();
  if(!view.effects)return;
  view.effects.root.visible=show&&next===effectsKey;
  view.effects.animate(t,canvas.height*camera.zoom/(camera.top-camera.bottom))
 }
 // Store the previous island with its own camera and target. The active
 // island plus one on small screens (two elsewhere) bounds GPU residency.
 function changeLand(next){
  const saved=lands.get(next);
  lands.delete(next);
  scenery(false);scene.background=null;backdrop.remove();
  if(view.where&&(view.world||view.bitmap)){
   lands.set(view.key,{world:view.world,where:view.where,target:view.target,baked:view.baked,landCamera:view.landCamera,bitmap:view.bitmap,cast:view.cast});
   if(lands.size>(small?1:2)){
    const [id,entry]=lands.entries().next().value;
    lands.delete(id);discard(entry)
   }
  }else{
   if(view.world)terrainKit.clear(view.world.island);
   if(view.where)distant.clear(view.where.land);
   view.target?.dispose();view.bitmap?.close();view.cast?.dispose()
  }
  view.bitmap=saved?.bitmap;
  view.key=next;view.rebuild=true;view.first=!saved;
  view.world=saved?.world;view.where=saved?.where;view.target=saved?.target;view.baked=saved?.baked;view.cast=saved?.cast;
  view.landCamera=saved?.landCamera||new T.OrthographicCamera();
  view.terrainStep=saved?0:1;view.shorePainted=false;
  if(!saved)view.host.setAttribute('data-arriving','')
 }
 // The scene as a picture for the page. Unity keeps its own, so it is asked for the dots.
 function shot(cam,w,h){
  if(!renderer.isUnity){renderer.render(scene,cam);return canvas}
  const board=document.createElement('canvas'),print=printer(renderer,board,w,h);
  print.render(scene,cam);print.dispose();return board
 }
 // Read pixels only on demand. Re-render in this same task because WebGL
 // may discard its drawing buffer as soon as the frame is presented.
 function photo(){
  if(!view.host||view.paused||pending.length||view.bakeLand&&view.rebuild||view.first)return;
  const output=document.createElement('canvas'),ctx=output.getContext('2d');
  output.width=canvas.width;output.height=canvas.height;
  if(backdrop.isConnected)ctx.drawImage(backdrop,0,0,output.width,output.height);
  ctx.drawImage(shot(camera,output.width,output.height),0,0,output.width,output.height);
  view.dirty=true;app.wake();
  return output
 }
 function blueprint(sheet){
   if(!view.host)return;
   if(!view.where){view.plan=sheet;app.wake();return}
   sunlight();terrain();
   // Read the same island from above, so a tap maps to x/rx and z/rz.
   const top=new T.OrthographicCamera(-view.rx,view.rx,view.rz,-view.rz,.1,50);
   top.position.y=18;top.up.set(0,0,-1);top.lookAt(0,0,0);
   const background=scene.background;scene.background=null;
   const visible=[];
   for(const {root} of [...actors.values(),...view.effects?[view.effects]:[]])if(root.visible){visible.push(root);root.visible=false}
   try{
    scenery(true);if(view.shadows)view.shadows.visible=false;
    sheet.getContext('2d').drawImage(shot(top,sheet.width,sheet.height),0,0,sheet.width,sheet.height)
   }finally{
    scene.background=background;scenery(!view.bakeLand);for(const root of visible)root.visible=true;
    renderer.render(scene,camera);view.dirty=true
   }
  }
 return {alive,backdrop,clearLands,warm,scenery,reuseTerrain,terrain,sunlight,showBitmap,paintLand,landscape,liven,changeLand,photo,blueprint};
}
