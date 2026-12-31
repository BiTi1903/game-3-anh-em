// One frame of an island: finish the ground step by step, pose every resident, then draw.
import {interacting} from './calm.js?v=c8cc55aee686';
import {present} from './frame-meter.js?v=c8cc55aee686';
import {breeze} from './island-air.js?v=c8cc55aee686';
import {park} from './park.js?v=c8cc55aee686';
import {shoreArt} from './pet-islands.js?v=c8cc55aee686';
import {auraTime} from './pet-aura.js?v=c8cc55aee686';
import {petReady} from './pet-rest.js?v=c8cc55aee686';

export function islandPaint(app){
 const {
  canvas,view,renderer,gate,scene,camera,small,actors,terrainKit,backdrop,pacing,scenery,reuseTerrain,terrain,
  sunlight,showBitmap,paintLand,landscape,liven,screenMatrix,motion,pending,promote,atlas,addRig,stock,place,spec,attach,blueprint
 }=app;
 function paint(now){
  view.frame=0;
  if(!view.host?.isConnected)return;
  if(!view.plan&&(view.hidden||view.cover?.open)){view.covered=true;return}
  view.frame=requestAnimationFrame(paint);
  if(document.hidden||!view.width||!view.height)return;
  // Split first use into independent passes. A change of host or layout
  // replaces this state before the next frame, never attaching stale scenery.
  // Paint the selected pet over the map thumbnail before constructing
  // the terrain. No need to block input on shader setup for the trees.
  if(!view.landSettled&&now>view.deadline)view.landSettled=true;
  const preview=!view.threaded&&(view.terrainStep===1||view.terrainStep===2&&!view.landSettled);
  if(view.terrainStep===1)view.terrainStep=view.threaded?3:2;
  if(!preview&&view.terrainStep===2){
   if(!view.shorePainted){view.shorePainted=true;shoreArt(terrainKit,view.area,atlas.image||{},+view.host.dataset.rank>4,app.alive);return}
   view.terrainStep=3;terrain();return
  }
  if(view.terrainStep===3){
   view.where=park(scene,view.structures,view.rx,view.rz,+view.host.dataset.rank);
   if(view.threaded)scenery(false);
   view.terrainStep=0;view.dirty=true;return
  }
  if(view.plan){
   const sheet=view.plan;view.plan=null;
   if(sheet.isConnected)blueprint(sheet)
  }
  if(view.hidden||view.cover?.open){view.covered=true;return}
  if(view.covered){view.dirty=true;view.covered=false;pacing.reset()}
  if(view.moving&&now>view.restAt){view.moving=false;view.dirty=view.rebuild=true}
  // Pay for at most one new resident per frame after drawing the selected one.
  // Keep a GPU slot free for a new camera or selection on constrained
  // devices. Coalesce gestures while both submissions are in flight.
  if(gate.busy(small&&!view.dirty?1:2))return;
  if(pending.length&&!view.dirty&&(!actors.size||!pacing.strained||!gate.busy(1))){
   const i=pending.findIndex(({button})=>now>view.deadline||petReady(...spec(button).slice(0,4)));
   if(i>=0){
    const {button,index}=pending.splice(i,1)[0];place(attach(button,index));view.dirty=true;
    if(!pending.length)view.host.removeAttribute('aria-busy')
   }
  }
  const waiting=preview||view.threaded&&view.rebuild&&(view.painting||!showBitmap());
  if(waiting&&!preview){
   if(!view.painting)paintLand(view.projection,motion.matches?0:now/1000);
   // On first arrival the downloaded map illustration is already visible.
   // Show interactive pets over it while the worker finishes the 3D ground.
   // Keep a complete old frame together when reprojecting an existing view.
   if(backdrop.isConnected){view.dirty=false;return}
  }
  if(motion.matches&&!view.dirty&&now>view.settle){
   if(!waiting&&!pending.length&&!view.first){cancelAnimationFrame(view.frame);view.frame=0}
   return
  }
  const dt=pacing.due(now,view.dirty);
  if(!dt)return;
  const nextScale=motion.matches?1:pacing.scale;
  if(view.scale!==nextScale||view.resized){
   view.scale=nextScale;view.resized=false;
   if(renderer.cpu)renderer.setSize(view.width,view.height,false,view.scale);
   else renderer.setDrawingBufferSize(view.width,view.height,view.ratio*view.scale);
   if(!view.bakeLand&&view.scale<1){view.bakeLand=true;view.rebuild=true}
   else if(view.bakeLand&&view.target&&canvas.width>view.target.width*1.32)view.rebuild=true
  }
  view.dirty=false;
  const t=now/1000;
  const reduced=motion.matches;
  if(!waiting){
   if(view.bakeLand&&view.rebuild&&reuseTerrain()){scene.background=view.target.texture;scenery(false);view.rebuild=false}
   breeze.value=(reduced?0:t)%3600;
   if(!view.bakeLand||view.rebuild){sunlight();terrain().animate(reduced?0:t);view.where.animate(reduced?0:t)}
   landscape()
  }
  // Give the browser an input/paint opportunity between the two expensive
  // first-use passes. The map thumbnail is already decoded at this point.
  if(view.first&&!preview){
   view.first=false;
   if(view.bakeLand&&!renderer.cpu){
    view.dirty=true;
    return
   }
  }
  if(view.shadows)view.shadows.count=0;
  const pixels=view.height*camera.zoom/(camera.top-camera.bottom);
  screenMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  const shot={now,t,dt,reduced,preview,pixels,jointless:null};
  for(const a of actors.values())app.pose(a,shot);
  const {jointless}=shot;
  if(view.shadows)view.shadows.instanceMatrix.needsUpdate=true;
  if(view.quest)view.quest.paint(reduced?0:t,view.rx,view.rz,view.width,view.height);
  liven(reduced?0:t,!waiting&&!view.quest);
  // Posing or baking a pet above may have moved this shared clock.
  auraTime.value=reduced?0:t;
  // A shadow one picture late is not seen, so it is drawn in every other one.
  if(app.shades)renderer.shadowMap.needsUpdate=!view.bakeLand&&(preview||reduced||(view.shadeTurn=!view.shadeTurn));
  renderer.render(scene,camera);
  view.quest?.hide();
  gate.submitted();present(canvas,now);
  // The tap has been answered on screen. Now build the joints it asked for.
  // One pet at a time, so an island full of them never stalls the first seconds.
  // Never stack a second model build on a slow draw or a selection.
  if(!waiting&&!pending.length&&!interacting()){
   if(jointless&&now>=view.nextJoint&&performance.now()-now<9){
    addRig(jointless);view.nextJoint=performance.now()+120
   }else if(view.primeAfterDraw){view.primeAfterDraw=false;promote()}
   else stock()
  }
  if(view.transition){
   view.animation?.cancel();view.animation=view.stage.animate(view.transition,{duration:185,easing:'ease-out'});
   view.transition=null
  }
  if(view.host.hasAttribute('data-arriving')){
   if(waiting){
    if(!view.host.hasAttribute('data-preview'))view.host.setAttribute('data-preview','')
   }else{
    view.host.removeAttribute('data-preview');view.host.removeAttribute('data-arriving')
   }
  }
 }
 return {paint};
}
