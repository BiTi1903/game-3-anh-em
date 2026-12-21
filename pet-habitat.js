import {outingScene} from './outing-scene.js?v=0c1a8f1086b9';
import {changeCharm} from './island-companion.js?v=0c1a8f1086b9';
import {present} from './frame-meter.js?v=0c1a8f1086b9';
import {park,signature} from './park.js?v=0c1a8f1086b9';
import * as T from './three.module.min.js?v=0c1a8f1086b9';
import {studio,group} from './models.js?v=0c1a8f1086b9';
import {frameBudget} from './frame-budget.js?v=0c1a8f1086b9';
import {sceneSurface,frameGate} from './scene-surface.js?v=0c1a8f1086b9';
import {constrained,softwareDriver} from './render.js?v=0c1a8f1086b9';
import {offscreen} from './preview-queue.js?v=0c1a8f1086b9';
import {terrainWindow,panDelta,minIslandZoom,terrainPadding} from './terrain-view.js?v=0c1a8f1086b9';
import {buildIsland} from './pet-islands.js?v=0c1a8f1086b9';

// One renderer per open farm. Screen labels follow the projected 3D feet,
// and taps on the terrain intersect the same ground plane as the actors.
// Roaming cadence, hop height and favourite landmark by permanent species ID.
// Houses are private. Springs, caves and lanterns are shared.
const habits=[null,
 [1.9,.10,3],[2.4,.05,0],[1.4,.04,2],[2.6,.14,1],[1.1,.04,1],[1.8,.18,1],
 [1.3,.10,3],[2.2,.19,1],[.82,.04,2],[3.1,.09,2],[1.45,.05,3],[1.65,.22,3],
 [2.3,.21,3],[2.72,.14,2],[1.9,.18,1],[2.16,.1,3],[.86,.03,1],[2.62,.12,2],
 [1.8,.16,3],[1.23,.15,1],[2.33,.19,2],[.94,.06,0],[2.81,.13,3],[.74,.03,1],
 [1.82,.1,1],[2.48,.11,0],[1.55,.07,3],[1.7,.16,2],[1.21,.2,3],[1.65,.18,1],[2.18,.22,3],[2.72,.11,2]
];
let terrainImage;
export function prepareIsland(){
 if(!terrainImage){
  terrainImage=new Image();
  terrainImage.decoding='async';
  terrainImage.src='art/island-turf.webp'
 }
 return terrainImage
}
export function habitatScene(user,flushSelection){
 let quest;
 const surface=sceneSurface(),{canvas}=surface,small=constrained();
 canvas.className='livePets';canvas.setAttribute('aria-hidden','true');
 const renderer=surface.acquire(212000),gate=frameGate(renderer);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,80);
 const detail=!renderer.cpu&&!small&&Math.min(innerWidth,innerHeight)>=640;
 const kit=studio({compact:!detail,redraw:!small&&!renderer.cpu?()=>{dirty=true;wake()}:undefined}),actors=new Map();
 const distant=studio({compact:true,distant:true});
 // Scenery sits behind the selected high-detail pet. Cache the lighter
 // terrain kit across visits and keep the actor's full articulated rig.
 const terrainKit=distant;
 // All nine residents use the same contact shadow. Submit it in one draw.
 let shadows,shadowPlane;
 const shadowMatrix=new T.Matrix4();
 if(!renderer.cpu){
  const plane=distant.shade(new T.Group(),0,.018,0,.88,.62);
  plane.updateMatrix();shadowPlane=plane.matrix;
  shadows=new T.InstancedMesh(plane.geometry,plane.material,habits.length);
  shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);
  shadows.count=0;shadows.frustumCulled=false;
  scene.add(shadows)
 }
 // Render terrain once into GPU memory. Only the software renderer needs
 // a second DOM canvas. Neither path reads WebGL pixels back on selection.
 const backdrop=document.createElement('canvas');
 backdrop.className='islandBackdrop';
 backdrop.setAttribute('aria-hidden','true');
 let first=true,bakeLand=false,rebuild=false,target,projection='',terrainStep=0,plan;
 // Start software GL below native resolution. The frame budget restores
 // pixels after sustained headroom. UI and touch coordinates stay native.
 const initialScale=!renderer.cpu&&softwareDriver()?.75:1;
 const pacing=frameBudget({initialScale,floor:.625,emergencyFloor:Math.min(innerWidth,innerHeight)<400?.625:.5,software:renderer.cpu?100:0});
 let landCamera=new T.OrthographicCamera();
 let baked,bitmap,painting=false;
 let threaded=renderer.cpu&&!!(globalThis.createImageBitmap&&globalThis.OffscreenCanvas&&globalThis.Worker);
 const lands=new Map();
 function discard(entry){
  if(entry.world)terrainKit.clear(entry.world.island);
  distant.clear(entry.where.land);entry.target?.dispose();entry.bitmap?.close()
 }
 function clearLands(){
  for(const entry of lands.values())discard(entry);
  lands.clear()
 }
 const invalidate=()=>{clearLands();baked=null;dirty=rebuild=true;wake()};
 canvas.addEventListener('webglcontextrestored',invalidate);
 // Ask the driver to compile the common material variants during map
 // idle time. No render or readback, and no rigs for unopened islands.
 function warm(){
  if(renderer.cpu||host)return;
  const sample=new T.Group();
  const shapes=group(sample);
  distant.ball(shapes,0,0,0,1,1,1,0xffffff);
  distant.batch(shapes);
  distant.ball(sample,0,0,0,1,1,1,distant.glow(0xffffff));
  const tile=distant.shade(sample,0,0,0,1).material.map;
  distant.flat(sample,0,0,0,1,1,tile,true);
  renderer.compile(sample,camera,scene);
  if(!detail){
   target??=landTarget(1,1);
   renderer.setRenderTarget(target);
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
  for(const land of [where?.land,world?.island]){
   if(!land)continue;
   if(visible&&!land.parent)scene.add(land);
   else if(!visible&&land.parent)land.removeFromParent()
  }
  if(shadows)shadows.visible=!visible||!bakeLand
 }
 function reuseTerrain(){
  if(!target||baked!==world)return false;
  const crop=terrainWindow(camera,landCamera);
  // A close-up must retain enough source pixels. The animal rigs and
  // picking rays always use the full, live camera.
  if(!crop||target.width*crop.w<canvas.width*.68||target.height*crop.h<canvas.height*.68)return false;
  target.texture.offset.set(crop.x,crop.y);
  target.texture.repeat.set(crop.w,crop.h);
  return true
 }
 // The software renderer shares the preview worker. Keep only one request
 // in flight and reuse a padded bitmap across nearby care/zoom views.
 function terrain(){
  return world??=buildIsland(scene,terrainKit,area,rx,rz,+host.dataset.rank,false,atlas,!detail)
 }
 function showBitmap(){
  if(!bitmap)return false;
  const crop=terrainWindow(camera,landCamera);
  if(!crop||bitmap.width*crop.w<canvas.width*.68||bitmap.height*crop.h<canvas.height*.68)return false;
  if(backdrop.width!==canvas.width)backdrop.width=canvas.width;
  if(backdrop.height!==canvas.height)backdrop.height=canvas.height;
  const ctx=backdrop.getContext('2d'),{width:w,height:h}=bitmap;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.drawImage(bitmap,crop.x*w,(1-crop.y-crop.h)*h,crop.w*w,crop.h*h,0,0,canvas.width,canvas.height);
  if(!backdrop.isConnected)canvas.before(backdrop);
  rebuild=false;return true
 }
 async function paintLand(stamp,t){
  painting=true;
  let texture,image;
  try{
   if(atlas.naturalWidth)texture=await createImageBitmap(atlas);
   if(!host||stamp!==projection)return;
   const source=camera.clone(),pad=terrainPadding(camera.zoom,caret);
   source.zoom/=pad;source.updateProjectionMatrix();source.updateMatrixWorld();
   image=await offscreen('terrain',{area,rx,rz,rank:+host.dataset.rank,structures,width:width*pad,height:height*pad,t,
    atlas:texture,view:source.matrixWorld.toArray(),projection:source.projectionMatrix.toArray()},texture?[texture]:[]);
   if(!image){threaded=false;return}
   if(!host||stamp!==projection)return;
   bitmap?.close();bitmap=image;image=null;landCamera=source
  }catch{threaded=false}
  finally{
   texture?.close();image?.close();painting=false;
   if(host)dirty=true
  }
 }
 function landscape(){
  if(!bakeLand||!rebuild)return;
  if(reuseTerrain()){scene.background=target.texture;scenery(false);rebuild=false;return}
  scenery(true);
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
    const pad=terrainPadding(camera.zoom,caret);
    const w=Math.ceil(canvas.width*pad),h=Math.ceil(canvas.height*pad);
    target??=landTarget(w,h);
    target.setSize(w,h);
    landCamera.copy(camera);
    landCamera.zoom/=pad;
    landCamera.updateProjectionMatrix();landCamera.updateMatrixWorld();
    scene.background=null;
    renderer.setRenderTarget(target);
    renderer.render(scene,landCamera);
    baked=world;reuseTerrain()
   }
   rebuild=false
  }finally{
   if(target){renderer.setRenderTarget(null);scene.background=target.texture}
   for(const {root} of visible)root.visible=true;
   scenery(false)
  }
 }
 let scale=initialScale,ratio=1,dirty=true,settle=0,caret,dockTop,covered=false;
 const light=new T.DirectionalLight(0xfff1e1,1.88);
 light.position.set(4,7,5);
 const rim=new T.DirectionalLight(0xd6ecff,.86);
 rim.position.set(-4,3,-7);
 scene.add(light,rim,new T.HemisphereLight(0xfff9ef,0xf5dbef,1.5));
 const point=new T.Vector3(),cursor=new T.Vector2(),ray=new T.Raycaster();
 const ground=new T.Plane(new T.Vector3(0,1,0),0);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,host,active,width,height,paused,area,key,world,rx;
 let yaw=0,gestureFrame=0,wheelFrame=0,zoom=1,panX=0,panZ=0,stage,previous,transition,count=0,framing;
 const pending=[];
 let rz=3.36,structures=[],where,hidden=false,highlight=true;
 let cover,animation;
 function wake(){
  if(!host||frame)return;
  dirty=true;pacing.reset();frame=requestAnimationFrame(paint)
 }
 motion.addEventListener('change',wake);
 const visibility=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.target===host){
   hidden=!entry.isIntersecting;
   if(!hidden)wake()
  }
 });
 const reserve=new Map();
 // Prime just the neighbour on the resident rail. Do not compete with touch,
 // terrain construction or the scene's first frame on a slow phone.
 let idleRig,primeAfterDraw=false;
 function cancelPrime(){
  if(idleRig!=null)window.cancelIdleCallback?.(idleRig);
  idleRig=null
 }
 function primeNeighbour(){
  if(!window.requestIdleCallback||idleRig!=null||actors.size<2||!actors.has(active)||pending.length||paused||quest)return;
  const nextIndex=(actors.get(active).index+1)%count;
  const next=[...actors.values()].find(a=>a.index===nextIndex);
  if(!next)return;
  const args=[next.id,next.grade,next.mastery,next.kin,true];
  if(reserve.has(tokenFor(...args)))return;
  idleRig=requestIdleCallback(deadline=>{
   idleRig=null;
   if(deadline.timeRemaining()<10||!host?.isConnected||hidden||document.hidden||cover?.open||
      dirty||pending.length||gate.busy()||navigator.scheduling?.isInputPending?.())return;
   if(!reserve.has(tokenFor(...args))){retire(make(...args));trimReserve()}
  })
 }
 function retire(a){
  if(!a.rig.parent)a.body.add(a.rig);
  a.root.removeFromParent();
  const token=tokenFor(a.id,a.grade,a.mastery,a.kin,a.maker===kit);
  // Cached rigs must not retain the detached island and all its controls.
  a.button=a.labelHost=a.chase=a.visit=a.destination=null;
  // Two detail levels can be retired during a rapid change of focus.
  const replaced=reserve.get(token);
  if(replaced&&replaced!==a)replaced.maker.clear(replaced.root);
  reserve.set(token,a);
 }
 // Only evict after the next island has reclaimed its residents.
 function trimReserve(){
  while(reserve.size>(small?10:18)){
   const [key,old]=reserve.entries().next().value;
   old.maker.clear(old.root);reserve.delete(key)
  }
 }
 const atlas=prepareIsland();
 const loaded=()=>{if(host)resize()};
 if(!atlas.naturalWidth)atlas.addEventListener('load',loaded,{once:true});
 function tokenFor(id,grade,mastery,kin,featured){
  return [id,kin,grade,mastery,featured].join('-')
 }
 function make(id,grade,mastery,kin,featured){
  const token=tokenFor(id,grade,mastery,kin,featured);
  if(reserve.has(token)){
   const a=reserve.get(token);reserve.delete(token);
   a.x=null;a.commandUntil=a.wander=a.nap=a.until=a.holdUntil=a.reactUntil=0;a.chase=null;a.visit=null;scene.add(a.root);return a
  }
  const root=group(scene),body=group(root);
  const maker=featured?kit:distant;
  const rig=maker.petModel(body,id,grade,mastery,kin);
  const box=new T.Box3().setFromObject(rig),size=box.getSize(new T.Vector3());
  const diameter=Math.max(size.x,size.y,.4);
  const marker=maker===kit&&kit.ring(root,0,.026,0,.352,.022,kit.glow(0xffeb7c),true);
  if(!shadows)maker.shade(root,0,.018,0,.88,.62);
  return {root,body,rig,marker,maker,id,grade,mastery,kin,habit:habits[id],diameter,foot:-box.min.y/diameter,seed:id*2.414}
 }
 function frameIsland(){
  const focus=actors.get(active),factor=Math.max(0,1-1/zoom);
  const x=caret?0:Math.max(-rx,Math.min(rx,(focus?.homeX||0)*factor+panX));
  const z=caret?0:Math.max(-rz,Math.min(rz,(focus?.homeZ||0)*factor+panZ));
  const arm=30*Math.cos(.66);
  camera.position.set(x+arm*Math.sin(yaw),30*Math.sin(.66),z+arm*Math.cos(yaw));
  camera.lookAt(x,0,z);
  const reset=host.querySelector('[data-view=front]');
  if(reset){
   const angle=Math.round(yaw*180/Math.PI);
   if(host.dataset.angle!==String(angle))host.dataset.angle=angle;
   reset.closest('.orbit').classList.toggle('changed',!!angle||zoom!==1);
   const label=Math.round(zoom*10)/10+'×';
   if(reset.textContent!==label)reset.textContent=label;
   if(reset.previousElementSibling.disabled!==(zoom<=minIslandZoom))reset.previousElementSibling.disabled=zoom<=minIslandZoom;
   if(reset.nextElementSibling.disabled!==(zoom>=2.25))reset.nextElementSibling.disabled=zoom>=2.25
  }
  camera.zoom=caret?Math.max(zoom,count>3?1.39:1.18):zoom;camera.clearViewOffset();
  if(caret&&focus){
   const target=new T.Vector3(focus.homeX,.38*focus.radius,focus.homeZ);
   camera.updateMatrixWorld();target.project(camera);
   const rect=host.getBoundingClientRect(),left=caret.left-rect.left,top=caret.top-rect.top;
   const side=left>width*.42;
   const cx=(side?left:width)/2,cy=(side?height:top+68)/2;
   const dx=(target.x+1)*width/2-cx,dy=(1-target.y)*height/2-cy;
   // A job or food row can change the panel height between residents.
   // Keep the exact projection (and cached terrain) when the new pet fits.
   const margin=focus.radius*height*camera.zoom/(camera.top-camera.bottom)*.72;
   const valid=framing&&framing.key===key&&framing.zoom===camera.zoom&&framing.w===width&&framing.h===height&&framing.side===side;
   if(!valid||Math.abs(dx-framing.dx)>Math.min(24,width*.05)||Math.abs(dy-framing.dy)>Math.min(48,height*.07)
     ||cx+dx-framing.dx+margin>(side?left:width)||cy+dy-framing.dy+margin>(side?height:top)){
    framing={dx,dy,key,w:width,h:height,side,zoom:camera.zoom}
   }
   camera.setViewOffset(width,height,framing.dx,framing.dy,width,height)
  }else framing=null
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const stamp=[key,width,height,camera.zoom,x,z,yaw,camera.view?.enabled?camera.view.offsetX:0,camera.view?.enabled?camera.view.offsetY:0].join('/');
  if(stamp!==projection){
   projection=stamp;rebuild=true;
   // Animate the cached land, rigs and their touch targets as one layer.
   point.set(0,0,0).project(camera);
   const origin={width,height,x:(1+point.x)*width/2,y:(1-point.y)*height/2,zoom:camera.zoom};
   if(previous&&previous.width===width&&previous.height===height&&!motion.matches){
    const r=previous.zoom/origin.zoom;
    const dx=previous.x-r*origin.x,dy=previous.y-r*origin.y;
    // A scaled-down frame reveals a hard rectangle around the sea.
    // Only transform a bitmap that covers all four viewport edges.
    transition=dx<=0&&dy<=0&&dx+width*r>=width&&dy+height*r>=height?
     [{transform:'translate('+dx+'px,'+dy+'px) scale('+r+')'},{transform:'none'}]:[{opacity:.84},{opacity:1}]
   }
   previous=origin
  }
  dirty=true;wake()
 }
 // Store the previous island with its own camera and target. The active
 // island plus one on small screens (two elsewhere) bounds GPU residency.
 function changeLand(next){
  const saved=lands.get(next);
  lands.delete(next);
  scenery(false);scene.background=null;backdrop.remove();
  if(where&&(world||bitmap)){
   lands.set(key,{world,where,target,baked,landCamera,bitmap});
   if(lands.size>(small?1:2)){
    const [id,entry]=lands.entries().next().value;
    lands.delete(id);discard(entry)
   }
  }else{
   if(world)terrainKit.clear(world.island);
   if(where)distant.clear(where.land);
   target?.dispose();bitmap?.close()
  }
  bitmap=saved?.bitmap;
  key=next;rebuild=true;first=!saved;
  world=saved?.world;where=saved?.where;target=saved?.target;baked=saved?.baked;
  landCamera=saved?.landCamera||new T.OrthographicCamera();
  terrainStep=saved?0:1;
  if(!saved)host.setAttribute('data-arriving','')
 }
 function resize(changed){
  if(!host)return;
  const prevWidth=width,prevHeight=height,prevRatio=ratio;
  width=host.clientWidth;height=host.clientHeight;
  if(!width||!height)return;
  const expansion=1+.06*(Number(host.dataset.rank)-1);
  const aspect=width/height,half=Math.max(3.42,3.23/aspect)*expansion;
  rx=Math.min(6.15*expansion,half*aspect*.87);rz=3.36*expansion;
  camera.left=-half*aspect;camera.right=-camera.left;
  camera.top=half+.29;camera.bottom=.29-half;
  const panel=host.closest('.farmPopup')?null:host.closest('.skyFarm')?.querySelector('.carePanel');
  caret=panel?.offsetWidth?panel.getBoundingClientRect():null;
  const dock=panel?.parentElement.querySelector('.petDock');
  dockTop=dock?.offsetHeight?dock.getBoundingClientRect().top-host.getBoundingClientRect().top:height;
  ratio=Math.min(devicePixelRatio||1,small?1:detail?2.5:1.8,Math.sqrt((small?440000:detail?2100000:1260000)/(width*height)));
  if(prevRatio!==ratio||prevWidth!==width||prevHeight!==height){
   if(renderer.cpu)renderer.setSize(width,height,false);
   else renderer.setDrawingBufferSize(width,height,ratio*scale)
  }
  const next=[area,rx,rz,host.dataset.rank,atlas.naturalWidth,JSON.stringify(structures)].join('/');
  if(key!==next)changeLand(next);
  const split=count>3?Math.ceil(count/2):0;
  const bake=renderer.cpu||small||count>=5&&!detail||scale<1;
  if(bake!==bakeLand)rebuild=true;
  bakeLand=bake;
  if(!bakeLand){
   scene.background=null;target?.dispose();target=baked=null;
   backdrop.remove();scenery(true)
  }else if(renderer.cpu&&!backdrop.isConnected)rebuild=true;
  if(changed instanceof Set&&prevWidth===width&&prevHeight===height){
   for(const id of changed)if(actors.has(id))place(actors.get(id),split)
  }else for(const a of actors.values())place(a,split);
  frameIsland()
 }
 function place(a,split=count>3?Math.ceil(count/2):0){
  const focus=actors.get(active);
  const center=split+Math.floor((count-split)/2);
  const feature=!paused&&count>=5&&focus;
  const j=feature?(a===focus?center:a.index===center?focus.index:a.index):a.index;
  const back=j<split,cols=back?split:count-split;
  a.homeX=((back?j:j-split)-(cols-1)/2)*Math.min(rx*.58,rx*1.79/cols);
  a.homeZ=(back?.22:split?2.23:1.51)-.32*(a.homeX/rx)**2;
  if(feature&&!back){
   // Reserve a central lane even with an even number of foreground pets.
   const offset=j-center;
   a.homeX=offset*rx*(width>height?.72:.82)/Math.max(1,Math.ceil((cols-1)/2));
   a.homeZ=offset?1.99-.59*(a.homeX/rx)**2:2.49
  }
  if(feature&&back){
   a.homeZ-=.57;
   if(width>height)a.homeX*=.85
  }
  const size=Math.min(rx*(count===1?1.1:count===2?.78:1.68/cols),split?1.46:2.24)*(back?.94:1);
  if(a.x==null||paused||(caret||feature)&&active===a.id&&!(a.commandUntil>performance.now())||a.previousWidth!==width||a.busy){a.x=a.homeX;a.z=a.homeZ;a.previousWidth=width;a.until=a.wander=0}
  // Normalization fits the model. Restore a visible size difference
  // between a hatchling, an adult and its awakened form.
  a.radius=size*(a.id===active&&highlight&&count>3?1.3:1)*(.86+.013*a.grade+.024*a.mastery+(a.grade===10?.055:0));
  a.root.scale.setScalar(a.radius);a.body.scale.setScalar(1/a.diameter)
 }
 const observer=new ResizeObserver(resize);
 function paint(now){
  frame=0;
  if(!host?.isConnected)return;
  if(!plan&&(hidden||cover?.open)){covered=true;return}
  frame=requestAnimationFrame(paint);
  if(document.hidden||!width||!height)return;
  // Split first use into independent passes. A change of host or layout
  // replaces this state before the next frame, never attaching stale scenery.
  // Paint the selected pet over the map thumbnail before constructing
  // the terrain. No need to block input on shader setup for the trees.
  const preview=terrainStep===1&&!threaded;
  if(terrainStep===1)terrainStep=threaded?3:2;
  if(!preview&&terrainStep===2){terrainStep=3;terrain();return}
  if(terrainStep===3){
   where=park(scene,distant,structures,rx,rz);
   if(threaded)scenery(false);
   terrainStep=0;dirty=true;return
  }
  if(plan){
   const sheet=plan;plan=null;
   if(sheet.isConnected)blueprint(sheet)
  }
  if(hidden||cover?.open){covered=true;return}
  if(covered){dirty=true;covered=false;pacing.reset()}
  // Pay for at most one new resident per frame after drawing the selected one.
  // Keep a GPU slot free for a new camera or selection on constrained
  // devices. Coalesce gestures while both submissions are in flight.
  if(gate.busy(small&&!dirty?1:2))return;
  if(pending.length&&!dirty){
   const {button,index}=pending.shift();place(attach(button,index));dirty=true;
   if(!pending.length)host.removeAttribute('aria-busy')
  }
  const waiting=preview||threaded&&rebuild&&(painting||!showBitmap());
  if(waiting&&!preview){
   if(!painting)paintLand(projection,motion.matches?0:now/1000);
   // On first arrival the downloaded map illustration is already visible.
   // Show interactive pets over it while the worker finishes the 3D ground.
   // Keep a complete old frame together when reprojecting an existing view.
   if(backdrop.isConnected){dirty=false;return}
  }
  if(motion.matches&&!dirty&&now>settle){
   if(!waiting&&!pending.length&&!first){cancelAnimationFrame(frame);frame=0}
   return
  }
  const dt=pacing.due(now,dirty);
  if(!dt)return;
  const nextScale=motion.matches?1:pacing.scale;
  if(scale!==nextScale){
   scale=nextScale;
   renderer.setPixelRatio(ratio*scale);
   if(!bakeLand&&scale<1){bakeLand=true;rebuild=true}
   else if(bakeLand&&target&&canvas.width>target.width*1.32)rebuild=true
  }
  dirty=false;
  const t=now/1000;
  const reduced=motion.matches;
  if(!waiting){
   if(!bakeLand||rebuild){terrain().animate(reduced?0:t);where.animate(reduced?0:t)}
   landscape()
  }
  // Give the browser an input/paint opportunity between the two expensive
  // first-use passes. The map thumbnail is already decoded at this point.
  if(first&&!preview){
   first=false;
   if(bakeLand&&!renderer.cpu){
    dirty=true;
    return
   }
  }
  if(shadows)shadows.count=0;
  const pixels=height*camera.zoom/(camera.top-camera.bottom);
  for(const a of actors.values()){
   const {root,body,rig,button,seed,homeX,homeZ,radius}=a;
   const chosen=a.id===active&&highlight,responding=now<a.reactUntil;
   const walking=!preview&&!reduced&&!paused&&!a.busy&&!(caret&&chosen)&&!(now>=a.until&&chosen&&count>5);
   const called=(walking||reduced&&!paused&&!a.busy&&!caret&&chosen)&&now<a.until;
   if(walking&&!called&&now>=a.wander){
    const lodge=where.stops.find(b=>b.pet===a.id);
    const visit=lodge||where.stops.find(b=>b.kind===a.habit[2]&&b.kind);
    a.visit=visit&&Math.random()<.46?visit:null;
    const energy=a.habit[0],sleepy=energy<1.2;
    const rest=!chosen&&(a.visit?.kind===0||Math.random()<(sleepy?.32:energy>2?.06:.14));
    const friend=!rest&&!a.visit&&Math.random()<(energy>2?.56:.32)&&[...actors.values()].find(b=>
     b!==a&&!b.busy&&!b.chase&&!b.visit&&!(caret&&b.id===active)&&!(b.nap>now)&&!(b.until>now)&&
     Math.abs(b.homeX-homeX)<radius*1.85&&Math.abs(b.homeZ-homeZ)<radius);
    a.wander=now+(rest&&sleepy?4500:2200)+Math.random()*3200;
    a.nap=rest?a.wander:0;
    a.dx=(Math.random()-.5)*Math.min(radius,rx*.48);
    a.dz=(Math.random()-.5)*.68;
    a.gait=a.habit[0]*(.81+.38*Math.random());
    a.chase=null;
    if(friend){
     const game={start:now,x:(homeX+friend.homeX)/2,z:(homeZ+friend.homeZ)/2,
      radius:Math.min(radius,friend.radius)*.61};
     a.chase=friend.chase=game;
     a.lane=1;friend.lane=-1;
     friend.wander=a.wander=now+3200;
     a.rig.react('pet');friend.rig.react('pet')
    }
   }
   const play=walking&&!called&&a.chase;
   const visit=called?a.destination:walking&&a.visit;
   const settled=visit&&Math.hypot(a.x-visit.x,a.z-visit.z)<radius*.73;
   const asleep=walking&&(!called||visit)&&!responding&&now<a.nap&&(!visit||settled);
   const mood=responding?({8:'≈',9:'💧',10:'Gừ!',11:'Gào!',12:'🔥',13:'❄',14:'✧',29:'✦'}[a.id]||'♥'):asleep?'Zzz':play?now-play.start<900?'♥':'♪':settled?['♥','≈','✦','☀'][visit.kind]:'';
   if(mood!==a.mood){button.dataset.mood=mood;a.mood=mood}
   let dx=called?a.goalX:homeX+(walking?a.dx:0);
   let dz=called?a.goalZ:homeZ+(walking?a.dz:0);
   if(play){
    const arc=(now-play.start)*.00196;
    dx=play.x+play.radius*a.lane*Math.cos(arc);
    dz=play.z+play.radius*a.lane*Math.sin(arc)
   }else if(visit){
    dx=visit.x*.81;dz=visit.z*.76+.18
   }
   if(walking&&!called)for(const b of actors.values()){
    if(a===b||b.x==null)continue;
    const x=dx-b.x,z=dz-b.z,d2=x*x+.5*z*z;
    const gap=(radius+b.radius)*(b.id===active?.62:.41);
    if(d2>=gap*gap)continue;
    const push=gap/Math.max(.001,Math.sqrt(d2))-1;
    dx+=x*push;dz+=z*push
   }
   const ease=reduced?1:Math.min(1,dt*(called?3.2:play?6:a.gait||2));
   if(walking&&!called){
    const reach=Math.max(1,Math.hypot(dx/rx,dz/rz)/.84);
    dx/=reach;dz/=reach
   }
   const freeze=now<(a.holdUntil||0);
   const stepX=freeze?0:(dx-a.x)*ease,stepZ=freeze?0:(dz-a.z)*ease;
   a.x+=stepX;a.z+=stepZ;
   root.position.set(a.x,0,a.z);
   point.copy(root.position).project(camera);
   const px=(1+point.x)*width/2,py=(1-point.y)*height/2;
   const side=Math.round(Math.max(44,pixels*radius));
   const visible=px>-side&&py>-side&&px<width+side&&py<height+side;
   if(button.hidden===visible)button.hidden=!visible;
   root.visible=visible;
   if(!visible)continue;
   if(shadows){
    shadowMatrix.makeScale(radius,radius,radius).setPosition(a.x,0,a.z).multiply(shadowPlane);
    shadows.setMatrixAt(shadows.count++,shadowMatrix)
   }
   a.hitX=px;a.hitY=py-.32*side;
   const speed=reduced?0:Math.min(1,Math.hypot(stepX,stepZ)*16/radius);
   const facing=chosen&&caret?yaw:reduced||responding?0:Math.atan2(stepX/radius*34,.35);
   const angle=facing-body.rotation.y;
   body.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(reduced?1:Math.min(1,dt*5));
   const stride=Math.sin(t*(4+1.4*a.habit[0])+seed);
   const lift=walking&&a.habit[1]>=.15&&!asleep?.095*(1+Math.sin(t*2.7+seed)):0;
   body.position.y=a.foot+.045+Math.abs(stride)*speed*a.habit[1]+lift-(asleep?.057:0);
   let roll=asleep?.26:stride*speed*.09;
   if(responding&&!reduced){
    const pulse=Math.sin(Math.min(1,(a.reactUntil-now)/900)*Math.PI);
    if(a.id===8){body.position.y+=pulse*.34;roll+=pulse*.47}
    if(a.id===10||a.id===11)body.position.z=.09*pulse
   }else body.position.z=0;
   body.rotation.z+=(roll-body.rotation.z)*(reduced?1:Math.min(1,dt*10));
   body.scale.y=(reduced?1:1+.014*Math.sin(t*(asleep?1.6:2.9)+seed))/a.diameter;
   body.rotation.x=settled&&visit.kind===1?.24+.12*stride:0;
   const far=side<75||Math.abs(point.x)>.78||a.z<.5;
   const resting=a.id===active&&!highlight;
   const rigid=!chosen&&!responding&&(small||renderer.cpu||resting||scale<=.71||far&&count>=5||count>7&&scale<.94);
   // The evolved pet's two floor rings read as a persistent selection.
   // Hide them before baking the unselected pose as well.
   if(rig.evolutionSeal)rig.evolutionSeal.visible=highlight&&chosen;
   if(rigid&&!a.proxy){
    rig.animate(1.15);
    a.proxy=group(body);
    distant.snapshot(body,a.proxy,a.diameter*(small?.036:.022))
   }
   if(a.proxy)a.proxy.visible=rigid;
   if(rigid&&rig.parent)rig.removeFromParent();
   else if(!rigid&&!rig.parent)body.add(rig);
   if(!rigid&&(chosen||responding||now>=(a.nextPose||0))){
    rig.animate(reduced&&!responding?0:asleep?0:t);
    a.nextPose=now+(resting||far?(scale<.875?165:100):count>3?50:0)
   }
   if(a.fx){
    if(highlight&&chosen)a.fx.animate(reduced?0:t,responding,body.rotation.y);
    else a.fx.effect.visible=false
   }
   if(a.pin){
    a.pin.position.set(a.charm===1?-.25:0,body.position.y+.51+(a.charm===3?.08:0),.16);
    a.pin.rotation.y=body.rotation.y
   }
   if(a.marker)a.marker.visible=highlight&&chosen;
   // Keep labels out of the resident strip, including after a zoom or rotation.
   const above=py+side*.03+21>dockTop;
   if(a.above!==above||a.labelHost!==button){
    button.classList.toggle('labelAbove',above);a.above=above;a.labelHost=button
   }
   if(side!==a.side){button.style.width=button.style.height=side+'px';a.side=side}
   const transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) translate(-50%,-82%)';
   if(a.transform!==transform){button.style.transform=transform;a.transform=transform}
  }
  if(shadows)shadows.instanceMatrix.needsUpdate=true;
  if(quest)quest.paint(reduced?0:t,rx,rz,width,height);
  renderer.render(scene,camera);
  quest?.hide();
  gate.submitted();present(canvas,now);
  if(primeAfterDraw&&!pending.length&&!waiting){primeAfterDraw=false;primeNeighbour()}
  if(transition){
   animation?.cancel();animation=stage.animate(transition,{duration:185,easing:'ease-out'});
   transition=null
  }
  if(host.hasAttribute('data-arriving')){
   if(waiting){
    if(!host.hasAttribute('data-preview'))host.setAttribute('data-preview','')
   }else{
    host.removeAttribute('data-preview');host.removeAttribute('data-arriving')
   }
  }
 }
 function detach(){
  cancelPrime();
  quest?.dispose();quest=null;
  cancelAnimationFrame(gestureFrame);cancelAnimationFrame(wheelFrame);gestureFrame=wheelFrame=0;
  stage=null;framing=previous=transition=plan=null;pending.length=0;
  for(const a of actors.values())a.button=a.labelHost=null;
  animation?.cancel();animation=null;
  cover?.removeEventListener('close',wake);cover=null;
  cancelAnimationFrame(frame);frame=0;observer.disconnect();visibility.disconnect();host=null;canvas.remove();backdrop.remove()
 }
 function controls(){
  let start,drag=false,pinch;
  // Change the camera instead of shrinking/translating the entire sea.
  // Keep the previous frame intact while an offscreen render is in flight.
  function preview(){
   if(gestureFrame)return;
   gestureFrame=requestAnimationFrame(()=>{
    gestureFrame=0;
    if(painting||gate.busy())return;
    previous=transition=null;
    if(pinch)changeZoom(pinch.zoom);
    else if(start?.pan)move(start.pan)
   })
  }
  function move([x,z]){
   panX=Math.max(-rx,Math.min(rx,x));
   panZ=Math.max(-rz,Math.min(rz,z));
   previous=transition=null;frameIsland()
  }
  function offset(e){
   const unit=(camera.top-camera.bottom)/(height*zoom);
   const [dx,dz]=panDelta((e.clientX-start.x)*unit,(e.clientY-start.y)*unit,yaw);
   return [start.panX-dx,start.panZ-dz]
  }
  const touches=new Map();
  const limit=value=>Math.min(2.25,Math.max(minIslandZoom,value));
  const span=()=>{
   const [a,b]=touches.values();
   return Math.hypot(a.x-b.x,a.y-b.y)
  };
  function changeZoom(value){
   zoom=limit(value);
   if(zoom<=1)panX=panZ=0;
   frameIsland()
  }
  const tools=host.querySelector('[data-view=tools]');
  function expand(on){
   if(!tools)return;
   tools.setAttribute('aria-expanded',String(on));
   tools.parentNode.classList.toggle('expanded',on)
  }
  function turn(value){
   yaw=Math.atan2(Math.sin(value),Math.cos(value));
   framing=previous=transition=null;panX=panZ=0;
   frameIsland()
  }
  let wheelZoom;
  host.onwheel=e=>{
   if(quest||caret||paused||e.target.closest('button')||!e.deltaY)return;
   e.preventDefault();
   wheelZoom=limit((wheelZoom??zoom)*Math.exp(-Math.sign(e.deltaY)*Math.min(.22,Math.abs(e.deltaY)*(e.deltaMode?.05:.002))));
   if(!wheelFrame)wheelFrame=requestAnimationFrame(()=>{
    wheelFrame=0;changeZoom(wheelZoom);wheelZoom=undefined
   })
  };
  host.onpointerdown=e=>{
   if(quest)return;
   if(e.button!==0||e.target.closest('button:not(.wanderer)'))return;
   expand(false);
   if(!caret&&!paused&&e.pointerType==='touch'&&touches.size<2){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===2){
     for(const id of touches.keys())host.setPointerCapture(id);
     animation?.cancel();previous=transition=null;
     pinch={span:Math.max(1,span()),base:zoom,zoom,panX,panZ};drag=true;start=null;return
    }
   }
   if(!e.isPrimary)return;
   const tapped=actors.get(+e.target.closest('.wanderer')?.dataset.index);
   if(tapped)tapped.holdUntil=performance.now()+650;
   drag=false;start={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,panX,panZ}
  };
  host.onpointermove=e=>{
   const touch=touches.get(e.pointerId);
   if(touch){touch.x=e.clientX;touch.y=e.clientY}
   if(pinch&&touch){
    pinch.zoom=limit(pinch.base*span()/pinch.span);
    preview();return
   }
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(!drag&&Math.hypot(dx,dy)<7)return;
   if(!drag&&!caret&&!paused)host.setPointerCapture(e.pointerId);
   drag=true;
   if(caret||paused)return;
   if(zoom>1){start.pan=offset(e);preview()}
   else{
    start.angle=start.yaw-dx*2*Math.PI/Math.max(340,width);
    if(!gestureFrame&&!renderer.cpu&&!motion.matches)gestureFrame=requestAnimationFrame(()=>{
     gestureFrame=0;
     if(start?.angle!=null&&!gate.busy())turn(start.angle)
    })
   }
  };
  host.onpointerup=host.onpointercancel=host.onlostpointercapture=e=>{
   // A child losing implicit capture to this host is not a cancellation.
   if(e.type==='lostpointercapture'&&e.target!==host)return;
   const touch=touches.delete(e.pointerId);
   if(pinch&&touch){
    previous=transition=null;
    if(e.type==='pointerup')changeZoom(pinch.zoom);
    else{panX=pinch.panX;panZ=pinch.panZ;changeZoom(pinch.base)}
    pinch=null;touches.clear();return
   }
   if(start?.id!==e.pointerId)return;
   if(drag&&!caret&&!paused&&e.type==='pointerup'){
    if(zoom>1)move(offset(e));
    else if(start.angle!=null)turn(start.angle)
   }else if(start.pan)move([start.panX,start.panZ]);
   start=null
  };
  host.addEventListener('click',e=>{
   if(quest||e.target.closest('.fieldQuest'))return;
   const command=e.target.closest('[data-view]')?.dataset.view;
   if(command){
    if(command==='tools'){expand(tools.getAttribute('aria-expanded')!=='true');return}
    if(command==='turn'){turn(yaw+Math.PI/4);return}
    if(command==='front'){yaw=0;framing=null;expand(false)}
    changeZoom(command==='front'?1:zoom+Number(command));return
   }
   if(drag&&e.detail&&!e.target.closest('button:not(.wanderer)')){e.stopImmediatePropagation();return}
   const tapped=e.target.closest('.wanderer');
   if(tapped&&e.detail){
    // Resolve overlapping buttons by the nearest visible body, not DOM order.
    const box=stage.getBoundingClientRect();
    const x=(e.clientX-box.left)*width/box.width,y=(e.clientY-box.top)*height/box.height;
    let closest=tapped,best=Infinity;
    for(const a of actors.values()){
     if(a.button.hidden)continue;
     const dx=x-a.hitX,dy=y-a.hitY;
     if(Math.max(Math.abs(dx),Math.abs(dy))>a.side/2)continue;
     const d=dx*dx+dy*dy;
     if(d<best){best=d;closest=a.button}
    }
    if(closest!==tapped){e.stopImmediatePropagation();closest.click()}
    return
   }
   if(e.target.closest('button')||paused||!where)return;
   // Project against the view that was tapped. Applying the pending
   // selection can recenter the camera and reuse the shared point vector.
   const rect=stage.getBoundingClientRect();
   cursor.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
   ray.setFromCamera(cursor,camera);
   if(!ray.ray.intersectPlane(ground,point))return;
   const {x,z}=point;
   flushSelection?.();
   const a=actors.get(active);
   if(!a||a.busy||!where)return;
   function call(until){
    a.until=a.commandUntil=until;a.chase=a.visit=null;a.nap=a.holdUntil=0;
    settle=until+2500;dirty=true;wake();
    host.dispatchEvent(new CustomEvent('pet-call',{bubbles:true,detail:active}))
   }
   const stop=where.stops.find(b=>(b.kind||b.pet===a.id)&&Math.hypot(x-b.x,z-b.z+.24)<.71);
   if(stop){
    a.destination=stop;
    a.goalX=.81*stop.x;a.goalZ=.76*stop.z+.18;
    call(performance.now()+5400);a.nap=stop.kind===0?a.until:0;
    a.wander=a.until;settle=a.until;dirty=true;return
   }
   if(Math.hypot(x/rx,z/rz)>.9||z<-.81)return;
   for(const other of actors.values())if(a!==other&&Math.hypot(x-other.x,z-other.z)<(other.radius+a.radius)*.34)return;
   a.destination=null;a.goalX=x;a.goalZ=z;call(performance.now()+4500)
  },true)
 }
 function spec(button){
  const id=+button.dataset.index;
  return [id,+button.dataset.grade,+button.dataset.mastery||0,+button.dataset.kin||0,id===active]
 }
 function attach(button,index){
  const args=spec(button),id=args[0];
  const actor=actors.get(id)||make(...args);
  actor.busy=button.hasAttribute('data-busy');changeCharm(actor,user);
  if(!actors.has(id)){
   actor.visit=actor.chase=null;actor.wander=0;actor.mood=null
  }
  const gold=button.classList.contains('golden');
  if(id===active&&highlight&&(!actor.fx||actor.gold!==gold)){
   if(actor.fx){kit.clear(actor.fx.effect);actor.fx.effect.removeFromParent()}
   actor.fx=signature(actor.root,id,kit,gold,small||renderer.cpu);actor.gold=gold
  }
  button.style.zIndex=id===active?'3':'2';
  actor.transform='';actor.button=button;actor.side=0;actor.index=index;
  actors.set(id,actor);
  return actor
 }
 // Read pixels only on demand. Re-render in this same task because WebGL
 // may discard its drawing buffer as soon as the frame is presented.
 function photo(){
  if(!host||caret||paused||pending.length||bakeLand&&rebuild||first)return;
  const output=document.createElement('canvas'),ctx=output.getContext('2d');
  output.width=canvas.width;output.height=canvas.height;
  if(backdrop.isConnected)ctx.drawImage(backdrop,0,0,output.width,output.height);
  renderer.render(scene,camera);
  ctx.drawImage(canvas,0,0,output.width,output.height);
  dirty=true;wake();
  return output
 }
 function blueprint(sheet){
   if(!host)return;
   if(!where){plan=sheet;wake();return}
   terrain();
   // Read the same island from above, so a tap maps to x/rx and z/rz.
   const top=new T.OrthographicCamera(-rx,rx,rz,-rz,.1,50);
   top.position.y=18;top.up.set(0,0,-1);top.lookAt(0,0,0);
   const background=scene.background;scene.background=null;
   const visible=[];
   for(const {root} of actors.values())if(root.visible){visible.push(root);root.visible=false}
   try{
    scenery(true);if(shadows)shadows.visible=false;renderer.render(scene,top);
    sheet.getContext('2d').drawImage(canvas,0,0,sheet.width,sheet.height)
   }finally{
    scene.background=background;scenery(!bakeLand);for(const root of visible)root.visible=true;
    renderer.render(scene,camera);dirty=true
   }
  }
 return {
  warm,
  prime(id,grade,mastery,kin){
   if(!host&&id&&!actors.size)retire(make(id,grade,mastery,kin,true))
  },
  select(id,on){
   if(!host)return;
   cancelPrime();primeAfterDraw=true;
   highlight=on;
   if(!on&&actors.has(id))actors.get(id).reactUntil=0;
   if(active!==id){
    const previous=actors.get(active),current=actors.get(id);
    const waiting=pending.findIndex(entry=>+entry.button.dataset.index===id);
    if(!previous||!current&&waiting<0)return;
    const incoming=current||pending.splice(waiting,1)[0];
    const from=previous.button,to=incoming.button;
    active=id;panX=panZ=0;
    // Swap only the two rigs and their physical slots. Other pets keep
    // walking, napping or playing with their existing companions.
    for(const a of [previous,current])if(a){actors.delete(a.id);retire(a)}
    const next=attach(to,previous.index);
    // Don't build both detail levels during one tap. The retiring pet's
    // cheaper model can join the normal one-per-frame warmup queue.
    if(reserve.has(tokenFor(...spec(from))))attach(from,incoming.index);
    else{from.hidden=true;pending.unshift({button:from,index:incoming.index})}
    trimReserve();
    if(pending.length)host.setAttribute('aria-busy','true');else host.removeAttribute('aria-busy');
    resize(new Set([next.id,previous.id]))
   }else{
    const actor=actors.get(id);
    if(on&&actor&&(!actor.fx||actor.gold!==actor.button.classList.contains('golden')))attach(actor.button,actor.index);
    resize(new Set([id]))
   }
   dirty=true
  },
  show(el,selected,arranging,builds=[],marked=true){
   cancelPrime();primeAfterDraw=true;
   highlight=marked;
   structures=builds;
   const same=host&&host===el;
   if(!same)detach();else{cancelAnimationFrame(frame);frame=0}
   if(!el)return;
   if(selected!==active||!same)panX=panZ=0;
   host=el;active=selected;paused=arranging;
   if(+host.dataset.land!==area){area=+host.dataset.land;zoom=1;yaw=0}
   if(!same){
    stage=host.querySelector('.petWorld')||document.createElement('div');
    stage.className='petWorld';host.prepend(stage);stage.prepend(canvas);pacing.reset()
   }
   const nodes=[...host.querySelectorAll('.wanderer')];
   pending.length=0;count=nodes.length;
   for(const a of actors.values()){
    if(a.maker!==(a.id===active?kit:distant)||!nodes.some(b=>+b.dataset.index===a.id&&+b.dataset.grade===a.grade&&(+b.dataset.mastery||0)===a.mastery&&(+b.dataset.kin||0)===a.kin)){
     retire(a);actors.delete(a.id)
    }
   }
   nodes.forEach((button,index)=>{
    const id=+button.dataset.index;
    if(button.parentNode!==stage)stage.append(button);
    if(id===active||actors.has(id)||reserve.has(tokenFor(...spec(button))))attach(button,index);
    else{button.hidden=true;pending.push({button,index})}
   });
   trimReserve();
   if(pending.length)host.setAttribute('aria-busy','true');else host.removeAttribute('aria-busy');
   if(!same){
    controls();hidden=false;
    cover=host.closest('.farmPopup')?null:host.closest('.skyFarm')?.querySelector('.farmPopup');
    cover?.addEventListener('close',wake);
    visibility.observe(host);observer.observe(host)
   }
   resize();wake()
  },
  blueprint,photo,
  outing(options){
   quest?.dispose();quest=null;
   if(!host)return;
   yaw=0;zoom=1;panX=panZ=0;
   if(options)quest=outingScene({...options,host,kit:distant,scene,camera,follow(p){
    const pet=actors.get(active);
    if(!pet)return;
    pet.goalX=p.x;pet.goalZ=p.z;pet.until=pet.commandUntil=performance.now()+1400;
    pet.nap=0;pet.destination=pet.chase=pet.visit=null;pet.rig.react('play');
    dirty=true;settle=pet.until;wake()
   }});
   resize();dirty=true;wake()
  },
  react(id,kind='pet'){
   const a=actors.get(id);
   if(!a)return;
   a.reactUntil=performance.now()+1400;
   settle=a.reactUntil+500;dirty=true;wake();a.rig.react(kind)
  },
  dispose(){motion.removeEventListener('change',wake);atlas.removeEventListener('load',loaded);canvas.removeEventListener('webglcontextrestored',invalidate);detach();
   clearLands();bitmap?.close();scenery(true);shadows?.dispose();
   for(const a of actors.values())if(!a.rig.parent)a.body.add(a.rig);
   scene.background=null;target?.dispose();actors.clear();for(const a of reserve.values())a.maker.clear(a.root);reserve.clear();kit.dispose(scene);distant.dispose(new T.Group());gate.reset();surface.release()}
 }
}
