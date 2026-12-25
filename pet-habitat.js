import {whenIdle} from './render-idle.js?v=a98a814193db';
import {outingScene} from './outing-scene.js?v=a98a814193db';
import {changeCharm} from './island-companion.js?v=a98a814193db';
import {present} from './frame-meter.js?v=a98a814193db';
import {park} from './park.js?v=a98a814193db';
import * as T from './three.module.min.js?v=a98a814193db';
import {studio,group} from './models.js?v=a98a814193db';
import {sceneSurface,frameGate,habitatBudget} from './scene-surface.js?v=a98a814193db';
import {constrained,softwareDriver} from './render.js?v=a98a814193db';
import {offscreen} from './preview-queue.js?v=a98a814193db';
import {picture} from './picture.js?v=a98a814193db';
import {terrainWindow,panDelta,minIslandZoom,minIslandPitch,maxIslandPitch,defaultIslandPitch,terrainPadding,islandFrame,islandPicture,wideScene} from './terrain-view.js?v=a98a814193db';
import {buildIsland,islandFile,shoreArt} from './pet-islands.js?v=a98a814193db';
import {castLight,stuffs,stuffLook,taps} from './clay-looks.js?v=a98a814193db';
import {islandEffects} from './island-fx.js?v=a98a814193db';
import {assemble} from './model-pack.js?v=a98a814193db';
import {loadModel,readyModel} from './model-store.js?v=a98a814193db';
import {petAura,auraTime} from './pet-aura.js?v=a98a814193db';
import {petGrowth} from './pets.js?v=a98a814193db';
import {petGrade} from './pet-traits.js?v=a98a814193db';
import {prismScale} from './pet-prism.js?v=a98a814193db';
import {titanReach} from './pet-titans.js?v=a98a814193db';
import {measure,rest,requestPet,petReady,petModelOf} from './pet-rest.js?v=a98a814193db';

// One renderer per open farm. Screen labels follow the projected 3D feet,
// and camera drags never select or redirect a resident.
// Roaming cadence, hop height and favourite landmark by permanent species ID.
// Houses are private. Springs, caves and lanterns are shared.
const petBox=100;
// How long a resident answers a hand, a ball or the call to dance.
const answers={pet:1400,play:1400,dance:3000};
const habits=[null,
 [1.9,.10,3],[2.4,.05,0],[1.4,.04,2],[2.6,.14,1],[1.1,.04,1],[1.8,.18,1],
 [1.3,.10,3],[2.2,.19,1],[.82,.04,2],[3.1,.09,2],[1.45,.05,3],[1.65,.22,3],
 [2.3,.21,3],[2.72,.14,2],[1.9,.18,1],[2.16,.1,3],[.86,.03,1],[2.62,.12,2],
 [1.8,.16,3],[1.23,.15,1],[2.33,.19,2],[.94,.06,0],[2.81,.13,3],[.74,.03,1],
 [1.82,.1,1],[2.48,.11,0],[1.55,.07,3],[1.7,.16,2],[1.21,.2,3],[1.65,.18,1],[2.18,.22,3],[2.72,.11,2],
 [1.86,.2,3],[1.72,.12,2],[.8,.05,1],[2.06,.2,3],
 [1.58,.18,2],[2.12,.2,3],[1.36,.09,0],[.7,.04,2],[1.02,.06,1],[.9,.05,0]
];
let terrainArt;
function prepareIsland(){
 if(!terrainArt){
  const art=terrainArt={image:null};
  art.ready=picture('art/island-turf.webp').then(image=>{
   art.image=image;
   // Try again on the next visit after a failed download.
   if(!image)terrainArt=null
  })
 }
 return terrainArt
}
// Start downloads as soon as an island is likely to open. This never builds
// anything on the main thread.
let waitingPicture;
export function fetchIsland(area,rank,forms,graphics){
 prepareIsland();
 loadModel(islandFile(area,rank,constrained()||!wideScene(graphics)));
 // The upright picture is already on the map. A wide screen needs its own.
 const {src}=islandPicture(area,innerWidth,innerHeight,rank);
 if(src!==waitingPicture){waitingPicture=src;new Image().src=src}
 for(const form of forms)requestPet(...form)
}
// Show the baked picture exactly where the live island will appear, on water of
// the same colour. A camera that will come back zoomed only gets the water.
export function previewIsland(host,moved){
 const w=host.clientWidth,h=host.clientHeight,px=v=>v.toFixed(1)+'px';
 if(!w||!h)return;
 const {src,left,top,width,height,sea}=islandPicture(+host.dataset.land,w,h,+host.dataset.rank,!!host.querySelector('.cameraTools'));
 host.style.setProperty('--island-preview',(moved?'':'url("'+src+'") '+px(left)+' '+px(top)+'/'+px(width)+' '+px(height)+' no-repeat,')+
  'linear-gradient('+sea.map(([color,y])=>color+' '+px(y))+')')
}
export function habitatScene(user){
 let quest;
 const surface=sceneSurface(),{canvas}=surface,small=constrained();
 canvas.className='livePets';canvas.setAttribute('aria-hidden','true');
 const renderer=surface.acquire(212000),gate=frameGate(renderer);
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,80);
 const detail=!renderer.cpu&&!small&&wideScene(user?.graphics);
 const redraw=!small&&!renderer.cpu?()=>{dirty=true;wake()}:undefined;
 // Without a graphics card only a few residents at a time can move their joints.
 // Every other device animates all of them, chosen or not.
 const weak=renderer.cpu||softwareDriver(),pets=!renderer.cpu;
 const kit=studio({compact:!detail,redraw,pets}),actors=new Map();
 const distant=studio({compact:true,distant:true});
 // The residents nobody chose. Their joints share a few draw calls.
 const crowd=weak?distant:detail?studio({compact:true,pets}):kit;
 // A capable phone draws the chosen pet with the full model once the player
 // brings it close, measured in the pixels it really covers. That size already
 // includes the resolution the frame time allows.
 let closeKit,near=false;
 const nearKit=()=>closeKit??=studio({redraw,pets});
 const focal=()=>near?nearKit():kit;
 const levelOf=maker=>maker===crowd?0:maker===kit?1:2;
 const levelFor=featured=>small||!featured?0:near?2:kit===crowd?0:1;
 // Scenery sits behind the selected high-detail pet and is drawn once into the
 // backdrop, so larger screens can afford rounder trees and roofs. Cache the
 // terrain kit across visits and keep the actor's full articulated rig.
 const terrainKit=detail?studio({compact:true}):distant;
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
 const pacing=habitatBudget(renderer);
 let landCamera=new T.OrthographicCamera();
 let baked,bitmap,cast,pantry,painting=false;
 let threaded=renderer.cpu&&!!(globalThis.createImageBitmap&&globalThis.OffscreenCanvas&&globalThis.Worker);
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
 const invalidate=()=>{clearLands();cast?.dispose();baked=cast=null;dirty=rebuild=true;wake()};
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
  // Stone, tiles and leaves are the longest shaders of an island. These
  // materials stay, because a program leaves with the last one that uses it.
  pantry??=stuffs.map(name=>{const look=stuffLook(name);look.shared=true;look.defines={...look.defines,...taps(sharpness)};return look});
  for(const look of pantry)distant.ball(sample,0,0,0,1,1,1,0xffffff).material=look;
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
  const keep=moving?.34:.68;
  if(!crop||target.width*crop.w<canvas.width*keep||target.height*crop.h<canvas.height*keep)return false;
  target.texture.offset.set(crop.x,crop.y);
  target.texture.repeat.set(crop.w,crop.h);
  return true
 }
 // The software renderer shares the preview worker. Keep only one request
 // in flight and reuse a padded bitmap across nearby care/zoom views.
 function terrain(){
  return world??=buildIsland(scene,terrainKit,area,rx,rz,+host.dataset.rank,atlas.image||{},!detail,readyModel(landFile))
 }
 // Sunlight and shaded corners are measured once for each island.
 const sharpness=small?1024:2048;
 function sunlight(){
  if(cast||renderer.cpu||!where)return;
  cast=castLight(renderer,[terrain().island,where.land],rx,rz,sharpness,1)
 }
 function showBitmap(){
  if(!bitmap)return false;
  const crop=terrainWindow(camera,landCamera);
  const keep=moving?.34:.68;
  if(!crop||bitmap.width*crop.w<canvas.width*keep||bitmap.height*crop.h<canvas.height*keep)return false;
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
   if(atlas.image)texture=await createImageBitmap(atlas.image);
   if(!host||stamp!==projection)return;
   const source=camera.clone(),pad=terrainPadding(camera.zoom);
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
  scenery(true);
  if(effects)effects.root.visible=false;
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
    const now=performance.now(),pad=terrainPadding(camera.zoom),size=pad*(moving&&now-landAt<250?.6:1);
    landAt=now;
    const w=Math.ceil(canvas.width*size),h=Math.ceil(canvas.height*size);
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
 // The effects of an upgraded island move with the pets, over the baked ground.
 let effects,effectsKey,entering=[];
 function liven(t,show){
  const rank=+host.dataset.rank,next=[area,rank,rx,rz].join('/');
  // They join once the island and its pets stand, never in the same frame.
  if(show&&!renderer.cpu&&next!==effectsKey&&!pending.length&&!host.hasAttribute('data-arriving')){
   effects?.dispose();effectsKey=next;effects=islandEffects(area,rank,rx,rz,small);
   // One step a frame: prepare the shader of each part, then show each part.
   const parts=[...effects?.root.children||[]];
   for(const part of parts)part.visible=false;
   entering=[...parts.map(part=>()=>renderer.compile(part,camera,scene)),...parts.map(part=>()=>{part.visible=true})];
   if(effects)scene.add(effects.root)
  }else if(show)entering.shift()?.();
  if(!effects)return;
  effects.root.visible=show&&next===effectsKey;
  effects.animate(t,canvas.height*camera.zoom/(camera.top-camera.bottom))
 }
 let nextJoint=0,scale=pacing.scale,ratio=1,dirty=true,settle=0,covered=false;
 // While the player zooms, tilts or pans, the ground makes do with fewer pixels
 // and only the chosen pet keeps its joints. Both return once the view rests.
 let moving=false,restAt=0,landAt=0;
 function touchView(){
  moving=true;restAt=performance.now()+150;settle=Math.max(settle,restAt+60)
 }
 const light=new T.DirectionalLight(0xffebcb,1.95);
 light.position.set(4,7,5);
 const rim=new T.DirectionalLight(0xbfeaff,1.02);
 rim.position.set(-4,3,-7);
 scene.add(light,rim,new T.HemisphereLight(0xfff9f2,0xe2cde5,1.36));
 const point=new T.Vector3(),screenMatrix=new T.Matrix4();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let frame=0,host,active,width,height,paused,area,key,world,rx;
 let gestureFrame=0,wheelFrame=0,zoom=1,pitch=defaultIslandPitch,portraitView=null,panX=0,panZ=0,stage,previous,transition,count=0;
 const pending=[];
 // Prepared files usually beat the first frame. Pets and the map picture
 // stand in until then, and after this deadline the island builds its own.
 let landFile,landSettled=false,shorePainted=false,deadline=0;
 let railEdge=0;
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
 // Swap a visible rig only after a frame has reached the screen. Rapid
 // selection changes cancel the pending upgrade and keep the live poses.
 let idleRig,swapTimer,primeAfterDraw=false;
 function cancelPrime(){
  idleRig?.();clearTimeout(swapTimer);
  idleRig=null
 }
 function promote(){
  const a=actors.get(active);
  if(small||!highlight||!a||idleRig!=null||paused||quest)return;
  idleRig=whenIdle(room=>{
   idleRig=null;
   if(actors.get(active)!==a||!host?.isConnected||hidden||document.hidden||cover?.open||quest||paused)return;
   if(!room||dirty||pending.length||gate.busy()||navigator.scheduling?.isInputPending?.()){
    primeAfterDraw=true;return
   }
   // Return the last close-up to its cached rig outside the tap handler.
   for(const old of actors.values()){
    if(old===a||old.maker===crowd)continue;
    if(old.reactUntil>performance.now()){
     if(a.maker===focal()){
      clearTimeout(swapTimer);
      swapTimer=setTimeout(()=>{primeAfterDraw=true;wake()},Math.max(20,old.reactUntil-performance.now()+16))
     }
     continue
    }
    if(!reserve.has(tokenFor(old.id,old.grade,old.mastery,old.kin,0))&&a.maker!==focal())continue;
    swapRig(old);primeAfterDraw=true;return
   }
   if(a.maker===focal())return;
   // Build the detailed pet first and give the driver time to compile its
   // materials. The visible pet keeps moving, and the swap itself is cheap.
   if(!reserve.has(tokenFor(a.id,a.grade,a.mastery,a.kin,levelFor(true)))){
    const next=make(a.id,a.grade,a.mastery,a.kin,true,true);
    retire(next);
    swapTimer=setTimeout(()=>{
     if(host&&highlight&&actors.get(active)===a){primeAfterDraw=true;wake()}
    },200);
    return
   }
   swapRig(a);primeAfterDraw=true
  })
 }
 function swapRig(a){
  const {button,index,x,z,reactUntil,goalX,goalZ,until,nap,wander,dx,dz,gait,commandUntil,visit,chase,lane,destination}=a;
  actors.delete(a.id);retire(a);
  const next=attach(button,index);
  place(next);
  Object.assign(next,{x,z,goalX,goalZ,until,nap,wander,dx,dz,gait,commandUntil,visit,chase,lane,destination});
  next.body.quaternion.copy(a.body.quaternion);
  if(reactUntil>performance.now()){next.reactUntil=reactUntil;move(next,'pet')}
  trimReserve();dirty=true;wake()
 }
 function retire(a){
  if(a.rig&&!a.rig.parent)a.body.add(a.rig);
  a.root.removeFromParent();
  const token=tokenFor(a.id,a.grade,a.mastery,a.kin,levelOf(a.maker));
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
 if(!atlas.image)atlas.ready.then(loaded);
 function tokenFor(id,grade,mastery,kin,level){
  return [id,kin,grade,mastery,level].join('-')
 }
 // A pet may stand on the island before its moving parts exist.
 function move(a,kind){
  if(a.rig)a.rig.react(kind);else a.greeting=kind
 }
 // Build the joints of a resident that was placed from a prepared model.
 function addRig(a){
  a.rig=a.maker.petModel(a.body,a.id,a.grade,a.mastery,a.kin);
  // Give the driver a moment to compile before the first live frame.
  renderer.compile?.(a.root,camera,scene);
  a.rig.removeFromParent();
  a.rigReady=performance.now()+(renderer.cpu?0:90);
  shine(a);
  if(a.greeting&&a.reactUntil>performance.now())a.rig.react(a.greeting);
  a.greeting=null
 }
 // The light of the highest rank belongs to the resident, not to its joints, so
 // a still model far away glitters as well. The lotus on the floor stays out,
 // because a ring there means that a pet is selected.
 function shine(a){
  if(petGrade(a.id)!==4||renderer.cpu)return a;
  if(!a.aura){
   const size=group(a.body);
   size.scale.setScalar((1.36+.128*petGrowth(a.grade))*prismScale);
   a.aura=petAura(size,a.id,{grade:a.grade,mastery:a.mastery,lite:true,ground:false})
  }
  if(a.rig?.aura)a.rig.aura.visible=false;
  return a
 }
 let idleParts;
 // Prepare the other residents while nothing else happens, so that a later
 // tap finds the joints in place.
 function stock(){
  if(idleParts||!host)return;
  if(![...actors.values()].some(a=>!a.rig))return;
  idleParts=whenIdle(room=>{
   idleParts=null;
   const a=[...actors.values()].find(b=>!b.rig);
   if(!a||!host||hidden||document.hidden||cover?.open)return;
   if(room&&!dirty&&!pending.length&&!gate.busy()&&!navigator.scheduling?.isInputPending?.())addRig(a);
   stockTimer=setTimeout(stock,room?60:240)
  })
 }
 let stockTimer;
 function make(id,grade,mastery,kin,featured,complete=false){
  const token=tokenFor(id,grade,mastery,kin,levelFor(featured));
  if(reserve.has(token)){
   const a=reserve.get(token);reserve.delete(token);
   a.x=null;a.commandUntil=a.wander=a.nap=a.until=a.reactUntil=0;a.chase=null;a.visit=null;scene.add(a.root);return a
  }
  const still=petModelOf(id,grade,mastery,kin);
  // Show the prepared model first. promote() adds the close-up in idle time.
  if(still&&featured&&!small&&!complete)return make(id,grade,mastery,kin,false);
  const root=group(scene),body=group(root);
  const maker=featured&&!small?focal():crowd;
  if(still&&maker===crowd){
   const proxy=assemble(still,distant.batchLook),{diameter,foot}=still.meta;
   body.add(proxy);
   const marker=maker.ring(root,0,.026,0,.352,.022,maker.glow(0x83fff0),true);
   marker.visible=false;
   if(!shadows)maker.shade(root,0,.018,0,.88,.62);
   return shine({root,body,rig:null,proxy,marker,maker,id,grade,mastery,kin,habit:habits[id],diameter,foot,seed:id*2.414})
  }
  const rig=maker.petModel(body,id,grade,mastery,kin);
  const {diameter,foot}=measure(rig);
  const marker=maker.ring(root,0,.026,0,.352,.022,maker.glow(0x83fff0),true);
  if(!shadows)maker.shade(root,0,.018,0,.88,.62);
  // A resident is first drawn as one baked mesh. Start on the materials of its
  // live rig and marker now, so the first tap does not wait for the driver.
  renderer.compile?.(root,camera,scene);
  return shine({root,body,rig,marker,maker,id,grade,mastery,kin,habit:habits[id],diameter,foot,seed:id*2.414})
 }
 function frameIsland(){
  // Selection never changes the player's zoom, pan or framing.
  // Frame the selected pet in the gap between the rail and the compact side sheet.
  const shift=portraitView&&width>height&&width<760?Math.min(112,width*.18)*(camera.right-camera.left)/(width*zoom):0;
  const x=panX+shift,z=panZ;
  host.classList.toggle('lowView',pitch<.38);
  camera.position.set(x,30*Math.sin(pitch),z+30*Math.cos(pitch));
  camera.lookAt(x,0,z);
  const reset=host.querySelector('[data-view=front]');
  if(reset){
   const tilted=Math.abs(pitch-defaultIslandPitch)>.005;
   reset.closest('.orbit').classList.toggle('changed',zoom!==1||tilted);
   const label=Math.round(zoom*10)/10+'×';
   if(reset.textContent!==label)reset.textContent=label;
   if(reset.previousElementSibling.disabled!==(zoom<=minIslandZoom))reset.previousElementSibling.disabled=zoom<=minIslandZoom;
   if(reset.nextElementSibling.disabled!==(zoom>=2.25))reset.nextElementSibling.disabled=zoom>=2.25;
   const up=host.querySelector('[data-view=tiltUp]'),down=host.querySelector('[data-view=tiltDown]');
   if(up&&up.disabled!==(pitch>=maxIslandPitch-.005))up.disabled=pitch>=maxIslandPitch-.005;
   if(down&&down.disabled!==(pitch<=minIslandPitch+.005))down.disabled=pitch<=minIslandPitch+.005
  }
  camera.zoom=zoom;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const stamp=[key,width,height,camera.zoom,Math.round(pitch*1000),x,z,camera.top].join('/');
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
   lands.set(key,{world,where,target,baked,landCamera,bitmap,cast});
   if(lands.size>(small?1:2)){
    const [id,entry]=lands.entries().next().value;
    lands.delete(id);discard(entry)
   }
  }else{
   if(world)terrainKit.clear(world.island);
   if(where)distant.clear(where.land);
   target?.dispose();bitmap?.close();cast?.dispose()
  }
  bitmap=saved?.bitmap;
  key=next;rebuild=true;first=!saved;
  world=saved?.world;where=saved?.where;target=saved?.target;baked=saved?.baked;cast=saved?.cast;
  landCamera=saved?.landCamera||new T.OrthographicCamera();
  terrainStep=saved?0:1;shorePainted=false;
  if(!saved)host.setAttribute('data-arriving','')
 }
 function resize(changed){
  if(!host)return;
  const prevWidth=width,prevHeight=height,prevRatio=ratio;
  width=host.clientWidth;height=host.clientHeight;
  if(!width||!height)return;
  const {half,lift,...land}=islandFrame(width,height,+host.dataset.rank,!!host.querySelector('.cameraTools')&&!quest);
  rx=land.rx;rz=land.rz;
  // Held sideways, the resident list covers the left edge of the scene.
  const rail=width>height&&!quest&&host.parentNode?.querySelector('.residentRail');
  railEdge=rail?rail.getBoundingClientRect().right-host.getBoundingClientRect().left:0;
  camera.left=-half*width/height;camera.right=-camera.left;
  camera.top=half+lift;camera.bottom=lift-half;
  ratio=Math.min(devicePixelRatio||1,small?1:detail?2.5:1.8,Math.sqrt((small?440000:detail?2100000:1260000)/(width*height)));
  if(prevRatio!==ratio||prevWidth!==width||prevHeight!==height){
   if(renderer.cpu)renderer.setSize(width,height,false,scale);
   else renderer.setDrawingBufferSize(width,height,ratio*scale)
  }
  const next=[area,rx,rz,host.dataset.rank,!!atlas.image,JSON.stringify(structures)].join('/');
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
  const center=split+Math.floor((count-split)/2);
  const feature=!paused&&count>=5;
  const j=a.index;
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
  if(railEdge){
   // Squeeze the row to the right just enough to clear the list.
   const unit=height/(camera.top-camera.bottom),reach=rx*.74;
   const inset=Math.max(0,((railEdge+30-width/2)/unit+reach)/(rx+reach));
   a.homeX=a.homeX*(1-inset)+rx*inset
  }
  const size=Math.min(rx*(count===1?1.1:count===2?.78:1.68/cols),split?1.46:2.24)*(back?.94:1);
  if(a.x==null||paused||a.previousWidth!==width||a.busy){a.x=a.homeX;a.z=a.homeZ;a.previousWidth=width;a.until=a.wander=0}
  // Normalization fits the model. Restore a visible size difference
  // between a hatchling, an adult and its awakened form.
  a.radius=size*(.86+.013*a.grade+.024*a.mastery+(a.grade===10?.055:0))*(petGrade(a.id)===4?prismScale*(titanReach[a.id]||1):1);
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
  if(!landSettled&&now>deadline)landSettled=true;
  const preview=!threaded&&(terrainStep===1||terrainStep===2&&!landSettled);
  if(terrainStep===1)terrainStep=threaded?3:2;
  if(!preview&&terrainStep===2){
   if(!shorePainted){shorePainted=true;shoreArt(terrainKit,area,atlas.image||{},+host.dataset.rank>4);return}
   terrainStep=3;terrain();return
  }
  if(terrainStep===3){
   where=park(scene,structures,rx,rz,+host.dataset.rank);
   if(threaded)scenery(false);
   terrainStep=0;dirty=true;return
  }
  if(plan){
   const sheet=plan;plan=null;
   if(sheet.isConnected)blueprint(sheet)
  }
  if(hidden||cover?.open){covered=true;return}
  if(covered){dirty=true;covered=false;pacing.reset()}
  if(moving&&now>restAt){moving=false;dirty=rebuild=true}
  // Pay for at most one new resident per frame after drawing the selected one.
  // Keep a GPU slot free for a new camera or selection on constrained
  // devices. Coalesce gestures while both submissions are in flight.
  if(gate.busy(small&&!dirty?1:2))return;
  if(pending.length&&!dirty&&(!actors.size||pacing.fps>=42||!gate.busy(1))){
   const i=pending.findIndex(({button})=>now>deadline||petReady(...spec(button).slice(0,4)));
   if(i>=0){
    const {button,index}=pending.splice(i,1)[0];place(attach(button,index));dirty=true;
    if(!pending.length)host.removeAttribute('aria-busy')
   }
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
   if(renderer.cpu)renderer.setSize(width,height,false,scale);
   else renderer.setPixelRatio(ratio*scale);
   if(!bakeLand&&scale<1){bakeLand=true;rebuild=true}
   else if(bakeLand&&target&&canvas.width>target.width*1.32)rebuild=true
  }
  dirty=false;
  const t=now/1000;
  const reduced=motion.matches;
  if(!reduced)auraTime.value=t;
  if(!waiting){
   if(bakeLand&&rebuild&&reuseTerrain()){scene.background=target.texture;scenery(false);rebuild=false}
   if(!bakeLand||rebuild){sunlight();terrain().animate(reduced?0:t);where.animate(reduced?0:t)}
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
  let jointless=null;
  const pixels=height*camera.zoom/(camera.top-camera.bottom);
  screenMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  for(const a of actors.values()){
   const {root,body,rig,button,seed,homeX,homeZ,radius}=a;
   const chosen=a.id===active&&highlight,responding=now<a.reactUntil;
   const walking=!preview&&!reduced&&!paused&&!a.busy&&!chosen;
   const called=(walking||!paused&&!a.busy&&chosen)&&now<a.until;
   if(walking&&!called&&now>=a.wander){
    const lodge=where.stops.find(b=>b.pet===a.id);
    const visit=lodge||where.stops.find(b=>b.kind===a.habit[2]&&b.kind);
    a.visit=visit&&Math.random()<.46?visit:null;
    const energy=a.habit[0],sleepy=energy<1.2;
    const rest=!chosen&&(a.visit?.kind===0||Math.random()<(a.weary?.4:sleepy?.32:energy>2?.06:.14));
    const friend=!rest&&!a.visit&&Math.random()<(energy>2?.56:.32)&&[...actors.values()].find(b=>
     b!==a&&!b.busy&&!b.chase&&!b.visit&&!(highlight&&b.id===active)&&!(b.nap>now)&&!(b.until>now)&&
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
     move(a,'pet');move(friend,'pet')
    }
   }
   const play=walking&&!called&&a.chase;
   const visit=called?a.destination:walking&&a.visit;
   const settled=visit&&Math.hypot(a.x-visit.x,a.z-visit.z)<radius*.73;
   // A nap closes the eyes and lowers the body. The pet keeps breathing.
   const asleep=!responding&&walking&&(!called||visit)&&now<a.nap&&(!visit||settled);
   const mood=responding?({8:'≈',9:'💧',10:'Gừ!',11:'Gào!',12:'🔥',13:'❄',14:'✧',29:'✦'}[a.id]||'♥'):asleep?'Zzz':play?now-play.start<900?'♥':'♪':settled?['♥','≈','✦','☀'][visit.kind]:'';
   if(mood!==a.mood){button.dataset.mood=mood;a.mood=mood}
   let dx=called?a.goalX:chosen?a.x:homeX+(walking?a.dx:0);
   let dz=called?a.goalZ:chosen?a.z:homeZ+(walking?a.dz:0);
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
   const guided=called&&chosen&&!quest;
   const strideRate=guided?Math.min(5,(3.8+a.habit[0])/Math.max(.01,Math.hypot(dx-a.x,dz-a.z))):3.2;
   const ease=reduced?1:Math.min(1,dt*(called?strideRate:play?6:a.gait||2));
   if(walking&&!called){
    const reach=Math.max(1,Math.hypot(dx/rx,dz/rz)/.84);
    dx/=reach;dz/=reach;
    // The large ones would cover the house from behind it.
    if(petGrade(a.id)===4)dz=Math.max(dz,-.12)
   }
   const stepX=(dx-a.x)*ease,stepZ=(dz-a.z)*ease;
   a.x+=stepX;a.z+=stepZ;
   root.position.set(a.x,0,a.z);
   point.copy(root.position).applyMatrix4(screenMatrix);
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
   const speed=reduced?0:Math.min(1,Math.hypot(stepX,stepZ)*16/radius);
   const facing=chosen&&!guided||reduced||responding?0:Math.atan2(stepX/radius*34,.35);
   const angle=facing-body.rotation.y;
   body.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*(reduced?1:Math.min(1,dt*5));
   const stride=Math.sin(t*(4+1.4*a.habit[0])+seed);
   const lift=walking&&a.habit[1]>=.15&&!asleep?.095*(1+Math.sin(t*2.7+seed)):0;
   body.position.y=a.foot+.045+Math.abs(stride)*speed*a.habit[1]+lift-(a.doze=(a.doze||0)+((asleep?.05:0)-(a.doze||0))*(reduced?1:Math.min(1,dt*4)));
   let roll=stride*speed*.09;
   if(responding&&!reduced){
    const pulse=Math.sin(Math.min(1,(a.reactUntil-now)/900)*Math.PI);
    const hop=pulse*pulse;
    body.position.y+=hop*(a.habit[1]>=.15?.14:.065);
    roll+=.075*hop*Math.sin(8*pulse+seed);
    if(a.id===8){body.position.y+=pulse*.34;roll+=pulse*.47}
    if(a.id===10||a.id===11)body.position.z=.09*pulse
   }else body.position.z=0;
   body.rotation.z+=(roll-body.rotation.z)*(reduced?1:Math.min(1,dt*10));
   body.scale.y=(reduced?1:1+(asleep?.028:.014)*Math.sin(t*(asleep?1.6:2.9)+seed))/a.diameter;
   body.rotation.x=settled&&visit.kind===1?.24+.12*stride:a.doze*1.6;
   // Leave the close-up at a smaller size than it starts at, so a slow pinch
   // cannot swap the model back and forth.
   if(chosen&&!detail&&!small){
    const covered=side*ratio*scale;
    if(near?covered<190:covered>=230){near=!near;primeAfterDraw=true}
   }
   // Without a graphics card the residents take turns, three at a time.
   const turn=(Math.floor(now/4500)+a.index)%Math.max(1,Math.ceil(count/3))===0;
   const lively=!weak||chosen||responding||turn&&!moving;
   // Without joints the prepared model hops and turns in one piece.
   if(lively&&!a.rig&&(!jointless||chosen))jointless=a;
   const rigid=!lively||!a.rig||now<a.rigReady;
   // The evolved pet's two floor rings read as a persistent selection.
   // Hide them before baking the unselected pose as well.
   if(rig?.evolutionSeal)rig.evolutionSeal.visible=false;
   if(rigid&&!a.proxy){
    a.proxy=rest(distant,body,rig,group(body),a.diameter*(small?.036:.022))
   }
   if(a.proxy)a.proxy.visible=rigid;
   // After sustained slow frames, batch the resting close-up once at full
   // precision. Breathing and light remain live. Any input restores the rig.
   if(rigid&&rig?.parent)rig.removeFromParent();
   else if(!rigid&&!rig.parent)body.add(rig);
   if(!rigid&&(!weak||chosen||responding||now>=(a.nextPose||0))){
    rig.sleeping=asleep;
    rig.animate(reduced&&!responding?0:t);
    a.nextPose=now+80
   }
   if(a.aura){
    a.aura.burst(responding&&!reduced?1-(a.reactUntil-now)/(a.reactFor||1400):0);
    // Now and then one of them dances for itself.
    if(lively&&!rigid&&!responding&&!asleep&&walking&&!called&&now>(a.nextDance??=now+9000+seed%7*2600)){
     a.nextDance=now+26000+Math.random()*24000;
     a.reactFor=answers.dance;a.reactUntil=now+a.reactFor;move(a,'dance')
    }
   }
   if(a.pin){
    a.pin.position.set(a.charm===1?-.25:0,body.position.y+.51+(a.charm===3?.08:0),.16);
    a.pin.rotation.y=body.rotation.y
   }
   if(a.marker){
    a.marker.visible=highlight&&chosen;
    if(a.marker.visible)a.marker.scale.setScalar(.352*(reduced?1:1+.035*Math.sin(t*3.2)))
   }
   // The size reaches the button as a scale. A new width and height for nine
   // pets on every zoom frame would lay out and paint the page again.
   const above=py+side*.03+21>height;
   if(a.above!==above||a.labelHost!==button){
    button.classList.toggle('labelAbove',above);a.above=above;a.labelHost=button
   }
   const x=Math.round(px),y=Math.round(py);
   // At home the box is empty and takes no taps, so it can wait for the fingers.
   if((side!==a.side||a.screenX!==x||a.screenY!==y)&&!(moving&&!button.firstChild)){
    const size=side/petBox;
    button.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+size.toFixed(4)+') translate(-50%,-82%)';
    // Only a visited island writes a name on its pets.
    if(side!==a.side&&button.firstChild)button.style.setProperty('--unscale',(1/size).toFixed(4));
    a.side=side;a.screenX=x;a.screenY=y
   }
  }
  if(shadows)shadows.instanceMatrix.needsUpdate=true;
  if(quest)quest.paint(reduced?0:t,rx,rz,width,height);
  liven(reduced?0:t,!waiting&&!quest);
  renderer.render(scene,camera);
  quest?.hide();
  gate.submitted();present(canvas,now);
  // The tap has been answered on screen. Now build the joints it asked for.
  // One pet at a time, so an island full of them never stalls the first seconds.
  if(jointless&&!waiting&&(jointless.id===active||now>=nextJoint)){addRig(jointless);nextJoint=performance.now()+70}
  else if(!waiting&&!pending.length)stock();
  if(primeAfterDraw&&!pending.length&&!waiting){primeAfterDraw=false;promote()}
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
  cancelPrime();idleParts?.();idleParts=null;clearTimeout(stockTimer);
  quest?.dispose();quest=null;
  cancelAnimationFrame(gestureFrame);cancelAnimationFrame(wheelFrame);gestureFrame=wheelFrame=0;
  stage=null;previous=transition=plan=null;pending.length=0;
  for(const a of actors.values())a.button=a.labelHost=null;
  animation?.cancel();animation=null;
  cover?.removeEventListener('close',wake);cover=null;
  cancelAnimationFrame(frame);frame=0;observer.disconnect();visibility.disconnect();host=null;canvas.remove();backdrop.remove()
 }
 // Project a ground tap through the active orthographic camera, including pan
 // and zoom. The destination is transient and never alters the saved layout.
 const ground=new T.Plane(new T.Vector3(0,1,0),0);
 const pointer=new T.Vector2(),ray=new T.Raycaster();
 function lead(e){
  const pet=actors.get(active);
  if(!user||!highlight||!pet?.button||pet.busy||paused||quest||!pet.button.classList.contains('chosen'))return;
  const rect=host.getBoundingClientRect();
  pointer.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
  ray.setFromCamera(pointer,camera);
  if(!ray.ray.intersectPlane(ground,point))return;
  // The coast is elliptical. Keep feet on grass and out of the rear scenery.
  const r=Math.hypot(point.x/rx,point.z/rz);
  if(r>1||point.z<-.68*rz)return;
  const fit=Math.max(1,r/.84);
  pet.goalX=point.x/fit;pet.goalZ=Math.max(-rz*.42,point.z/fit);
  pet.nap=pet.reactUntil=0;pet.destination=pet.chase=pet.visit=null;
  pet.until=performance.now()+Math.max(1750,1000+Math.hypot(pet.goalX-pet.x,pet.goalZ-pet.z)*320);
  if(!motion.matches&&host.animate&&host.getAnimations){
   const ring=host.querySelector('.walkTarget')||document.createElement('i');
   ring.className='walkTarget';ring.setAttribute('aria-hidden','true');
   ring.style.left=e.clientX-rect.left+'px';ring.style.top=e.clientY-rect.top+'px';
   if(!ring.parentNode)host.append(ring);
   for(const anim of ring.getAnimations())anim.cancel();
   ring.animate([{transform:'scale(.45)',opacity:1},{transform:'scale(1.4)',opacity:0}],{duration:490,easing:'ease-out'}).onfinish=()=>ring.remove()
  }
  dirty=true;wake();return true
 }
 function controls(){
  let start,drag=false,pinch,led=false;
  // Change the camera instead of shrinking/translating the entire sea.
  // Keep the previous frame intact while an offscreen render is in flight.
  function preview(){
   if(gestureFrame)return;
   gestureFrame=requestAnimationFrame(()=>{
    gestureFrame=0;
    if(painting||gate.busy())return;
    previous=transition=null;touchView();
    if(pinch){pitch=pinch.pitch;changeZoom(pinch.zoom)}
    else if(start?.tilt!=null)changePitch(start.tilt);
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
   const [dx,dz]=panDelta((e.clientX-start.x)*unit,(e.clientY-start.y)*unit,0,pitch);
   return [start.panX-dx,start.panZ-dz]
  }
  const touches=new Map();
  const limit=value=>Math.min(2.25,Math.max(minIslandZoom,value));
  const limitPitch=value=>Math.min(maxIslandPitch,Math.max(minIslandPitch,value));
  const span=()=>{
   const [a,b]=touches.values();
   return Math.hypot(a.x-b.x,a.y-b.y)
  };
  const midY=()=>{
   const [a,b]=touches.values();
   return (a.y+b.y)*.5
  };
  function changeZoom(value){
   zoom=limit(value);
   if(zoom<=1)panX=panZ=0;
   frameIsland()
  }
  function changePitch(value){
   pitch=limitPitch(value);
   previous=transition=null;
   frameIsland()
  }
  const tools=host.querySelector('[data-view=tools]');
  function expand(on){
   if(!tools)return;
   tools.setAttribute('aria-expanded',String(on));
   tools.parentNode.classList.toggle('expanded',on)
  }
  let wheelZoom,wheelPitch;
  function commitWheel(){
   wheelFrame=0;
   if(wheelPitch===undefined&&wheelZoom===undefined)return;
   if(wheelPitch!==undefined){pitch=wheelPitch;wheelPitch=undefined}
   touchView();
   if(wheelZoom!==undefined){zoom=wheelZoom;wheelZoom=undefined;if(zoom<=1)panX=panZ=0}
   previous=transition=null;
   frameIsland()
  }
  host.onwheel=e=>{
   if(quest||paused||e.target.closest('button:not(.wanderer)')||!e.deltaY)return;
   e.preventDefault();
   if(e.shiftKey)wheelPitch=limitPitch((wheelPitch??pitch)+Math.sign(e.deltaY)*.06);
   else wheelZoom=limit((wheelZoom??zoom)*Math.exp(-Math.sign(e.deltaY)*Math.min(.22,Math.abs(e.deltaY)*(e.deltaMode?.05:.002))));
   if(!wheelFrame)wheelFrame=requestAnimationFrame(commitWheel)
  };
  host.onpointerdown=e=>{
   led=false;
   if(quest)return;
   // Residents are buttons too. A pinch or a drag may begin on one of them.
   if(e.button!==0||e.target.closest('button:not(.wanderer)'))return;
   expand(false);
   if(!paused&&e.pointerType==='touch'&&touches.size<2){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===2){
     for(const id of touches.keys())host.setPointerCapture(id);
     animation?.cancel();previous=transition=null;
     pinch={span:Math.max(1,span()),base:zoom,zoom,midY:midY(),basePitch:pitch,pitch,panX,panZ};drag=true;start=null;return
    }
   }
   if(!e.isPrimary)return;
   drag=false;start={ground:!e.target.closest('.wanderer,[data-farm]'),id:e.pointerId,x:e.clientX,y:e.clientY,panX,panZ,pitch}
  };
  host.onpointermove=e=>{
   const touch=touches.get(e.pointerId);
   if(touch){touch.x=e.clientX;touch.y=e.clientY}
   if(pinch&&touch){
    pinch.zoom=limit(pinch.base*span()/pinch.span);
    const dy=midY()-pinch.midY;
    if(Math.abs(dy)>12)pinch.pitch=limitPitch(pinch.basePitch-dy/Math.max(240,height)*.9);
    preview();return
   }
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(!drag&&Math.hypot(dx,dy)<7)return;
   if(!drag&&!paused)host.setPointerCapture(e.pointerId);
   drag=true;
   if(paused)return;
   if(zoom<=1&&start.ground&&Math.abs(dy)>Math.abs(dx)){
    start.tilt=limitPitch(start.pitch-dy/Math.max(240,height)*1.4);preview()
   }else if(zoom>1){start.pan=offset(e);preview()}
  };
  host.onpointerup=host.onpointercancel=host.onlostpointercapture=e=>{
   // A child losing implicit capture to this host is not a cancellation.
   if(e.type==='lostpointercapture'&&e.target!==host)return;
   const touch=touches.delete(e.pointerId);
   if(pinch&&touch){
    previous=transition=null;
    if(e.type==='pointerup'){pitch=pinch.pitch;changeZoom(pinch.zoom)}
    else{panX=pinch.panX;panZ=pinch.panZ;pitch=pinch.basePitch;changeZoom(pinch.base)}
    pinch=null;touches.clear();return
   }
   if(start?.id!==e.pointerId)return;
   if(drag&&!paused&&e.type==='pointerup'){
    if(start.tilt!=null)changePitch(start.tilt);else if(zoom>1)move(offset(e));
   }else if(start.tilt!=null)changePitch(start.pitch);
   else if(start.pan)move([start.panX,start.panZ]);
   else if(!drag&&start.ground&&e.type==='pointerup'&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<7&&
    !e.target.closest('.wanderer,button,[data-farm]'))led=lead(e);
   start=null
  };
  host.addEventListener('click',e=>{
   if(quest||e.target.closest('.fieldQuest'))return;
   // The pet can reach the finger before Chromium dispatches its synthetic click.
   if((led||drag)&&e.detail&&e.target.closest('.wanderer')){e.stopPropagation();return}
   const command=e.target.closest('[data-view]')?.dataset.view;
   if(command){
    if(command==='tools'){expand(tools.getAttribute('aria-expanded')!=='true');return}
    if(command==='tiltUp'){changePitch(pitch+.11);return}
    if(command==='tiltDown'){changePitch(pitch-.11);return}
    if(command==='front'){expand(false);portraitView=null;pitch=defaultIslandPitch}
    changeZoom(command==='front'?1:zoom+Number(command));return
   }
  },true)
 }
 function spec(button){
  const id=+button.dataset.index;
  return [id,+button.dataset.grade,+button.dataset.mastery||0,+button.dataset.kin||0,id===active]
 }
 function attach(button,index){
  const args=spec(button),id=args[0];
  const actor=actors.get(id)||make(...args);
  actor.busy=button.hasAttribute('data-busy');actor.weary=button.dataset.hunger==='2';changeCharm(actor,user,+button.dataset.charm);
  if(!actors.has(id)){
   actor.visit=actor.chase=null;actor.wander=0;actor.mood=null
  }
  button.style.zIndex=id===active?'3':'2';
  actor.screenX=actor.screenY=null;actor.button=button;actor.side=0;actor.index=index;
  actors.set(id,actor);
  return actor
 }
 // Read pixels only on demand. Re-render in this same task because WebGL
 // may discard its drawing buffer as soon as the frame is presented.
 function photo(){
  if(!host||paused||pending.length||bakeLand&&rebuild||first)return;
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
   sunlight();terrain();
   // Read the same island from above, so a tap maps to x/rx and z/rz.
   const top=new T.OrthographicCamera(-rx,rx,rz,-rz,.1,50);
   top.position.y=18;top.up.set(0,0,-1);top.lookAt(0,0,0);
   const background=scene.background;scene.background=null;
   const visible=[];
   for(const {root} of [...actors.values(),...effects?[effects]:[]])if(root.visible){visible.push(root);root.visible=false}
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
  cameraState:()=>({area,zoom,pitch,panX,panZ,portraitView}),
  restoreCamera(state){
   if(!host||area!==state.area)return;
   ({zoom,pitch,panX,panZ,portraitView}=state);previous=transition=null;frameIsland()
  },
  watchingPet:()=>!!portraitView,
  watchPet(){
   const a=actors.get(active);
   if(!a||!host)return;
   if(portraitView){({zoom,pitch,panX,panZ}=portraitView);portraitView=null}
   else{
    portraitView={zoom,pitch,panX,panZ};
    panX=a.x;panZ=a.z;pitch=.19;zoom=1.65
   }
   previous=transition=null;frameIsland();return !!portraitView
  },
  prime(id,grade,mastery,kin){
   if(!host&&id&&!actors.size)retire(make(id,grade,mastery,kin,true))
  },
  select(id,on){
   if(!host)return;
   cancelPrime();primeAfterDraw=true;
   highlight=on;
   const old=actors.get(active);
   if(old&&(!on||id!==active)){
    old.until=old.reactUntil=0;old.button.style.zIndex='2'
   }
   if(portraitView&&(!on||id!==active)){
    ({zoom,pitch,panX,panZ}=portraitView);portraitView=null;frameIsland()
   }
   active=id;
   let actor=actors.get(id);
   if(!actor){
    const i=pending.findIndex(entry=>+entry.button.dataset.index===id);
    if(i>=0){
     const {button,index}=pending.splice(i,1)[0];
     actor=attach(button,index);place(actor);
     if(!pending.length)host.removeAttribute('aria-busy')
    }
   }
   if(actor)actor.button.style.zIndex=on?'3':'2';
   dirty=true;wake()
  },
  show(el,selected,arranging,builds=[],marked=true){
   cancelPrime();primeAfterDraw=true;
   highlight=marked;
   structures=builds;
   const same=host&&host===el;
   if(!same)detach();else{cancelAnimationFrame(frame);frame=0}
   if(!el)return;
   if(!same){panX=panZ=0;portraitView=null}
   host=el;active=selected;paused=arranging;
   if(+host.dataset.land!==area){area=+host.dataset.land;zoom=1;pitch=defaultIslandPitch}
   if(!same){
    stage=host.querySelector('.petWorld')||document.createElement('div');
    stage.className='petWorld';host.prepend(stage);stage.prepend(canvas);pacing.reset()
   }
   const nodes=[...host.querySelectorAll('.wanderer')];
   pending.length=0;count=nodes.length;
   deadline=performance.now()+1500;
   const file=islandFile(area,+host.dataset.rank,!detail);
   if(file!==landFile){
    landFile=file;landSettled=false;
    Promise.all([loadModel(file),atlas.ready]).then(()=>{if(landFile===file){landSettled=true;wake()}})
   }
   for(const a of actors.values()){
    if(a.maker!==(!small&&a.id===active?focal():crowd)||!nodes.some(b=>+b.dataset.index===a.id&&+b.dataset.grade===a.grade&&(+b.dataset.mastery||0)===a.mastery&&(+b.dataset.kin||0)===a.kin)){
     retire(a);actors.delete(a.id)
    }
   }
   nodes.forEach((button,index)=>{
    const id=+button.dataset.index;
    if(button.parentNode!==stage)stage.append(button);
    const [,...form]=spec(button);
    requestPet(id,...form.slice(0,3));
    if(actors.has(id)||reserve.has(tokenFor(id,...form.slice(0,3),levelFor(id===active)))||id===active&&petReady(id,...form.slice(0,3)))attach(button,index);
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
   zoom=1;pitch=defaultIslandPitch;panX=panZ=0;
   if(options)quest=outingScene({...options,host,kit:distant,scene,camera,follow(p){
    const pet=actors.get(active);
    if(!pet)return;
    pet.goalX=p.x;pet.goalZ=p.z;pet.until=pet.commandUntil=performance.now()+1400;
    pet.nap=0;pet.destination=pet.chase=pet.visit=null;move(pet,'play');
    dirty=true;settle=pet.until;wake()
   }});
   resize();dirty=true;wake()
  },
  react(id,kind='pet'){
   const a=actors.get(id);
   if(!a)return;
   a.reactFor=answers[kind]||1400;
   a.reactUntil=performance.now()+a.reactFor;
   settle=a.reactUntil+500;dirty=true;wake();move(a,kind)
  },
  dispose(){motion.removeEventListener('change',wake);canvas.removeEventListener('webglcontextrestored',invalidate);detach();
   effects?.dispose();clearLands();bitmap?.close();scenery(true);shadows?.dispose();
   for(const a of actors.values())if(a.rig&&!a.rig.parent)a.body.add(a.rig);
   scene.background=null;target?.dispose();actors.clear();for(const a of reserve.values())a.maker.clear(a.root);reserve.clear();kit.dispose(scene);closeKit?.dispose(new T.Group());if(crowd!==kit&&crowd!==distant)crowd.dispose(new T.Group());distant.dispose(new T.Group());if(terrainKit!==distant)terrainKit.dispose(new T.Group());gate.reset();surface.release()}
 }
}
