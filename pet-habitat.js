// The live view of one pet island: opening it, choosing a pet and closing it.
// `view` is what the island shows now, `app` holds what the parts offer each other, the
// same way as the farm screen in pet-farm.js.
import * as T from './three.module.min.js?v=76dbd94e63f7';
import {outingScene} from './outing-scene.js?v=76dbd94e63f7';
import {studio} from './models.js?v=76dbd94e63f7';
import {sceneSurface,frameGate,habitatBudget} from './scene-surface.js?v=76dbd94e63f7';
import {constrained,softwareDriver,fineness,shadowLevel,shadowSize} from './render.js?v=76dbd94e63f7';
import {defaultIslandPitch,islandFrame,wideScene} from './terrain-view.js?v=76dbd94e63f7';
import {islandFile} from './pet-islands.js?v=76dbd94e63f7';
import {loadModel} from './model-store.js?v=76dbd94e63f7';
import {petReady,requestPet} from './pet-rest.js?v=76dbd94e63f7';
import {prepareIsland} from './island-picture.js?v=76dbd94e63f7';
import {moods} from './island-air.js?v=76dbd94e63f7';
import {islandGround} from './island-ground.js?v=76dbd94e63f7';
import {answers,habits,islandRigs} from './island-rigs.js?v=76dbd94e63f7';
import {islandTouch} from './island-touch.js?v=76dbd94e63f7';
import {islandResidents} from './island-residents.js?v=76dbd94e63f7';
import {islandPaint} from './island-paint.js?v=76dbd94e63f7';

// One renderer per open farm. Screen labels follow the projected 3D feet,
// and camera drags never select or redirect a resident.
// Houses are private. Springs, caves and lanterns are shared.
export function habitatScene(user){
 const surface=sceneSurface(),{canvas}=surface,small=constrained();
 canvas.className='livePets';
 canvas.setAttribute('aria-hidden','true');
 const renderer=surface.acquire(212000);
 const gate=frameGate(renderer);
 const scene=new T.Scene();
 const camera=new T.OrthographicCamera(-1,1,1,-1,.01,80);
 const detail=!renderer.cpu&&!small&&wideScene(user?.graphics);
 const redraw=!small&&!renderer.cpu?()=>{view.dirty=true;wake()}:undefined;
 // Without a graphics card only a few residents at a time can move their joints.
 // Every other device animates all of them, chosen or not.
 const weak=renderer.cpu||softwareDriver();
 const pets=!renderer.cpu;
 const kit=studio({compact:!detail,redraw,pets});
 const actors=new Map();
 const distant=studio({compact:true,distant:true});
 // The residents nobody chose. Their joints share a few draw calls.
 const crowd=weak?distant:detail?studio({compact:true,pets}):kit;
 // Scenery sits behind the selected high-detail pet and is drawn once into the
 // backdrop, so larger screens can afford rounder trees and roofs. Cache the
 // terrain kit across visits and keep the actor's full articulated rig.
 const terrainKit=detail?studio({compact:true}):distant;
 const pacing=habitatBudget(renderer),atlas=prepareIsland();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const view={
  // The island on screen: its element, its residents' row and the outing played on it.
  host:null,stage:null,cover:null,quest:null,plan:null,area:undefined,rx:undefined,rz:3.36,count:0,structures:[],
  active:undefined,highlight:true,paused:false,hidden:false,
  width:undefined,height:undefined,railEdge:0,
  // The camera, with the place it returns to after watching one pet.
  zoom:1,pitch:defaultIslandPitch,panX:0,panZ:0,portraitView:null,previous:null,transition:null,animation:null,
  gestureFrame:0,wheelFrame:0,
  // While the player zooms, tilts or pans, the ground makes do with fewer pixels
  // and only the chosen pet keeps its joints. Both return once the view rests.
  moving:false,restAt:0,landAt:0,
  // Drawing: whether something changed, how sharp it is, and what waits for a frame.
  frame:0,dirty:true,settle:0,covered:false,first:true,scale:pacing.scale,ratio:1,resized:false,nextJoint:0,
  // The ground is rendered once into GPU memory. The software renderer shares the
  // preview worker and keeps a bitmap instead.
  key:undefined,world:null,where:null,bakeLand:false,rebuild:false,target:null,baked:null,bitmap:null,cast:null,
  landCamera:new T.OrthographicCamera(),projection:'',terrainStep:0,painting:false,
  threaded:renderer.cpu&&!!(globalThis.createImageBitmap&&globalThis.OffscreenCanvas&&globalThis.Worker),
  // Prepared files usually beat the first frame. Pets and the map picture
  // stand in until then, and after this deadline the island builds its own.
  landFile:null,landSettled:false,shorePainted:false,deadline:0,
  // The effects of an upgraded island move with the pets, over the baked ground.
  effects:null,
  // All nine residents use the same contact shadow. Submit it in one draw.
  shadows:null,shadowPlane:null,shadeTurn:false,
  // A capable phone draws the chosen pet with the full model once the player
  // brings it close, measured in the pixels it really covers. That size already
  // includes the resolution the frame time allows.
  near:false,closeKit:null,
  // Swap a visible rig only after a frame has reached the screen. Rapid
  // selection changes cancel the pending upgrade and keep the live poses.
  idleRig:null,swapTimer:0,primeAfterDraw:false,idleParts:null,stockTimer:0
 };
 const shadowMatrix=new T.Matrix4();
 if(!renderer.cpu){
  const plane=distant.shade(new T.Group(),0,.018,0,.88,.62);
  plane.updateMatrix();view.shadowPlane=plane.matrix;
  view.shadows=new T.InstancedMesh(plane.geometry,plane.material,habits.length);
  view.shadows.instanceMatrix.setUsage(T.DynamicDrawUsage);
  view.shadows.count=0;view.shadows.frustumCulled=false;
  scene.add(view.shadows)
 }
 const light=new T.DirectionalLight(0xffebcb,1.95);
 light.position.set(4,7,5);
 const rim=new T.DirectionalLight(0xbfeaff,1.02);
 rim.position.set(-4,3,-7);
 const dome=new T.HemisphereLight(0xfff9f2,0xe2cde5,1.36);
 scene.add(light,rim,dome);
 // The pets throw a real shadow where the ground is drawn with them. In a still picture
 // of the ground they keep the soft spot under their feet.
 const shades=small||renderer.cpu?0:shadowLevel();
 if(shades){
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=shades<2?T.PCFShadowMap:T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  light.castShadow=true;light.shadow.mapSize.setScalar(shadowSize(shades));light.shadow.bias=-.0008;light.shadow.normalBias=.02;light.shadow.radius=shades>2?4:3
 }
 // Each island has its own hour of the day.
 function daylight(){
  if(small||renderer.cpu)return;
  const {sun,key,rim:[back,power],dome:[sky,earth,fill]}=moods[view.area];
  light.position.set(...sun).multiplyScalar(1.5);light.color.set(key[0]);light.intensity=key[1];
  rim.color.set(back);rim.intensity=power;dome.color.set(sky);dome.groundColor.set(earth);dome.intensity=fill;
  if(shades){Object.assign(light.shadow.camera,{left:-view.rx*1.2,right:view.rx*1.2,top:view.rz*1.15,bottom:-view.rz*1.15,near:1,far:26});light.shadow.camera.updateProjectionMatrix()}
 }
 const pending=[];
 const app={view,user,canvas,small,renderer,gate,scene,camera,detail,redraw,weak,shades,pets,kit,actors,distant,crowd,terrainKit,shadowMatrix,
  pacing,atlas,motion,pending,point:new T.Vector3(),screenMatrix:new T.Matrix4(),wake};
 for(const part of [islandGround,islandRigs,islandTouch,islandResidents,islandPaint])Object.assign(app,part(app));
 const invalidate=()=>{app.clearLands();view.cast?.dispose();view.baked=view.cast=null;view.dirty=view.rebuild=true;wake()};
 canvas.addEventListener('webglcontextrestored',invalidate);
 function wake(){
  if(!view.host||view.frame)return;
  view.dirty=true;pacing.reset();view.frame=requestAnimationFrame(app.paint)
 }
 motion.addEventListener('change',wake);
 const visibility=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.target===view.host){
   view.hidden=!entry.isIntersecting;
   if(!view.hidden)wake()
  }
 });
 const loaded=()=>{if(view.host)resize()};
 if(!atlas.image)atlas.ready.then(loaded);
 function resize(changed){
  if(!view.host)return;
  const prevWidth=view.width,prevHeight=view.height,prevRatio=view.ratio;
  view.width=view.host.clientWidth;view.height=view.host.clientHeight;
  if(!view.width||!view.height)return;
  const {half,lift,...land}=islandFrame(view.width,view.height,+view.host.dataset.rank,!!view.host.querySelector('.cameraTools')&&!view.quest);
  view.rx=land.rx;view.rz=land.rz;
  // Held sideways, the resident list covers the left edge of the scene.
  const rail=view.width>view.height&&!view.quest&&view.host.parentNode?.querySelector('.residentRail');
  view.railEdge=rail?rail.getBoundingClientRect().right-view.host.getBoundingClientRect().left:0;
  camera.left=-half*view.width/view.height;camera.right=-camera.left;
  camera.top=half+lift;camera.bottom=lift-half;
  view.ratio=Math.min(devicePixelRatio||1,small?1:detail?2.5:1.8,Math.sqrt((small?440000:detail?2100000:1260000)/(view.width*view.height)))*(renderer.cpu?1:fineness());
  if(prevRatio!==view.ratio||prevWidth!==view.width||prevHeight!==view.height){
   if(renderer.cpu)renderer.setSize(view.width,view.height,false,view.scale);
   // A new size wipes the canvas. Once the island is on screen, wait for the frame
   // that draws it again, or the whole island would blink.
   else if(view.host.hasAttribute('data-arriving'))renderer.setDrawingBufferSize(view.width,view.height,view.ratio*view.scale);
   else view.resized=true
  }
  const next=[view.area,view.rx,view.rz,view.host.dataset.rank,!!atlas.image,JSON.stringify(view.structures)].join('/');
  if(view.key!==next){daylight();app.changeLand(next)}
  const split=view.count>3?Math.ceil(view.count/2):0;
  // Unity keeps the ground itself, so it is drawn with the pets.
  const bake=!renderer.isUnity&&(renderer.cpu||small||view.count>=5&&!detail||view.scale<1);
  if(bake!==view.bakeLand)view.rebuild=true;
  view.bakeLand=bake;
  if(!view.bakeLand){
   scene.background=null;view.target?.dispose();view.target=view.baked=null;
   app.backdrop.remove();app.scenery(true)
  }else if(renderer.cpu&&!app.backdrop.isConnected)view.rebuild=true;
  if(changed instanceof Set&&prevWidth===view.width&&prevHeight===view.height){
   for(const id of changed)if(actors.has(id))app.place(actors.get(id),split)
  }else for(const a of actors.values())app.place(a,split);
  app.frameIsland()
 }
 const observer=new ResizeObserver(resize);
 function detach(){
  app.cancelPrime();view.idleParts?.();view.idleParts=null;clearTimeout(view.stockTimer);view.stockTimer=0;
  view.quest?.dispose();view.quest=null;
  cancelAnimationFrame(view.gestureFrame);cancelAnimationFrame(view.wheelFrame);view.gestureFrame=view.wheelFrame=0;
  view.stage=null;view.previous=view.transition=view.plan=null;pending.length=0;
  for(const a of actors.values())a.button=a.labelHost=null;
  view.animation?.cancel();view.animation=null;
  view.cover?.removeEventListener('close',wake);view.cover=null;
  cancelAnimationFrame(view.frame);view.frame=0;observer.disconnect();visibility.disconnect();view.host=null;canvas.remove();app.backdrop.remove()
 }
 return {
  warm:app.warm,
  cameraState:()=>({area:view.area,zoom:view.zoom,pitch:view.pitch,panX:view.panX,panZ:view.panZ,portraitView:view.portraitView}),
  restoreCamera(state){
   if(!view.host||view.area!==state.area)return;
   ({zoom:view.zoom,pitch:view.pitch,panX:view.panX,panZ:view.panZ,portraitView:view.portraitView}=state);view.previous=view.transition=null;app.frameIsland()
  },
  watchingPet:()=>!!view.portraitView,
  watchPet(){
   const a=actors.get(view.active);
   if(!a||!view.host)return;
   if(view.portraitView){({zoom:view.zoom,pitch:view.pitch,panX:view.panX,panZ:view.panZ}=view.portraitView);view.portraitView=null}
   else{
    view.portraitView={zoom:view.zoom,pitch:view.pitch,panX:view.panX,panZ:view.panZ};
    view.panX=a.x;view.panZ=a.z;view.pitch=.19;view.zoom=1.65
   }
   view.previous=view.transition=null;app.frameIsland();return !!view.portraitView
  },
  prime(id,grade,mastery,kin,featured=true){
   if(view.host||!id||actors.size||!petReady(id,grade,mastery,kin))return;
   const key=app.tokenFor(id,grade,mastery,kin,app.levelFor(featured));
   if(app.reserve.has(key))return;
   app.retire(app.make(id,grade,mastery,kin,featured));app.trimReserve()
  },
  select(id,on){
   if(!view.host)return;
   app.cancelPrime();view.primeAfterDraw=true;
   view.highlight=on;
   const old=actors.get(view.active);
   if(old&&(!on||id!==view.active)){
    old.until=old.reactUntil=0;old.button.style.zIndex='2'
   }
   if(view.portraitView&&(!on||id!==view.active)){
    ({zoom:view.zoom,pitch:view.pitch,panX:view.panX,panZ:view.panZ}=view.portraitView);view.portraitView=null;app.frameIsland()
   }
   view.active=id;
   let actor=actors.get(id);
   if(!actor){
    const i=pending.findIndex(entry=>+entry.button.dataset.index===id);
    if(i>=0){
     const {button,index}=pending.splice(i,1)[0];
     actor=app.attach(button,index);app.place(actor);
     if(!pending.length)view.host.removeAttribute('aria-busy')
    }
   }
   if(actor)actor.button.style.zIndex=on?'3':'2';
   view.dirty=true;wake()
  },
  show(el,selected,arranging,builds=[],marked=true){
   app.cancelPrime();view.primeAfterDraw=true;
   view.highlight=marked;
   view.structures=builds;
   const same=view.host&&view.host===el;
   if(!same)detach();else{cancelAnimationFrame(view.frame);view.frame=0}
   if(!el)return;
   if(!same){view.panX=view.panZ=0;view.portraitView=null}
   view.host=el;view.active=selected;view.paused=arranging;
   if(+view.host.dataset.land!==view.area){view.area=+view.host.dataset.land;view.zoom=1;view.pitch=defaultIslandPitch}
   if(!same){
    view.stage=view.host.querySelector('.petWorld')||document.createElement('div');
    view.stage.className='petWorld';view.host.prepend(view.stage);view.stage.prepend(canvas);pacing.reset()
   }
   const nodes=[...view.host.querySelectorAll('.wanderer')];
   pending.length=0;view.count=nodes.length;
   view.deadline=performance.now()+1500;
   const file=islandFile(view.area,+view.host.dataset.rank,!detail);
   if(file!==view.landFile){
    view.landFile=file;view.landSettled=false;
    Promise.all([loadModel(file),atlas.ready]).then(()=>{if(view.landFile===file){view.landSettled=true;wake()}})
   }
   for(const a of actors.values()){
    if(a.maker!==(!small&&a.id===view.active?app.focal():crowd)||!nodes.some(b=>+b.dataset.index===a.id&&+b.dataset.grade===a.grade&&(+b.dataset.mastery||0)===a.mastery&&(+b.dataset.kin||0)===a.kin)){
     app.retire(a);actors.delete(a.id)
    }
   }
   nodes.forEach((button,index)=>{
    const id=+button.dataset.index;
    if(button.parentNode!==view.stage)view.stage.append(button);
    const [,...form]=app.spec(button);
    requestPet(id,...form.slice(0,3));
    if(actors.has(id)||app.reserve.has(app.tokenFor(id,...form.slice(0,3),app.levelFor(id===view.active)))||id===view.active&&petReady(id,...form.slice(0,3)))app.attach(button,index);
    else{button.hidden=true;pending.push({button,index})}
   });
   app.trimReserve();
   if(pending.length)view.host.setAttribute('aria-busy','true');else view.host.removeAttribute('aria-busy');
   if(!same){
    app.controls();view.hidden=false;
    view.cover=view.host.closest('.farmPopup')?null:view.host.closest('.skyFarm')?.querySelector('.farmPopup');
    view.cover?.addEventListener('close',wake);
    visibility.observe(view.host);observer.observe(view.host)
   }
   resize();wake()
  },
  blueprint:app.blueprint,photo:app.photo,
  outing(options){
   view.quest?.dispose();view.quest=null;
   if(!view.host)return;
   view.zoom=1;view.pitch=defaultIslandPitch;view.panX=view.panZ=0;
   if(options)view.quest=outingScene({...options,host:view.host,kit:distant,scene,camera,follow(p){
    const pet=actors.get(view.active);
    if(!pet)return;
    pet.goalX=p.x;pet.goalZ=p.z;pet.until=pet.commandUntil=performance.now()+1400;
    pet.nap=0;pet.destination=pet.chase=pet.visit=null;app.move(pet,'play');
    view.dirty=true;view.settle=pet.until;wake()
   }});
   resize();view.dirty=true;wake()
  },
  react(id,kind='pet'){
   const a=actors.get(id);
   if(!a)return;
   a.reactFor=answers[kind]||1400;
   a.reactUntil=performance.now()+a.reactFor;
   view.settle=a.reactUntil+500;view.dirty=true;wake();app.move(a,kind)
  },
  dispose(){motion.removeEventListener('change',wake);canvas.removeEventListener('webglcontextrestored',invalidate);detach();
   view.effects?.dispose();app.clearLands();view.bitmap?.close();app.scenery(true);view.shadows?.dispose();
   for(const a of actors.values())if(a.rig&&!a.rig.parent)a.body.add(a.rig);
   if(shades){light.shadow.map?.dispose();light.shadow.map=null;renderer.shadowMap.enabled=false;renderer.shadowMap.autoUpdate=true}
   scene.background=null;view.target?.dispose();actors.clear();for(const a of app.reserve.values())a.maker.clear(a.root);app.reserve.clear();kit.dispose(scene);view.closeKit?.dispose(new T.Group());if(crowd!==kit&&crowd!==distant)crowd.dispose(new T.Group());distant.dispose(new T.Group());if(terrainKit!==distant)terrainKit.dispose(new T.Group());gate.reset();surface.release()}
 }
}
