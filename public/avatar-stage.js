import {showScenery} from './fashion-scenes.js';
import {present} from './frame-meter.js';
import * as T from './three.module.min.js';
import {petAction,petBounds} from './pets.js';
import {petGrade} from './pet-traits.js';
import {studio} from './models.js';
import {frameBudget} from './frame-budget.js';
import {rendererFor,software,constrained,softwareDriver,highRefreshCap,fineness,ownPace,pictureLook} from './render.js';
import {idleSlot} from './render-idle.js';
import {stageAura} from './stage-aura.js';
import {arrive,interacting,whenCalm} from './calm.js';
import {unityPort} from './unity-view.js';

// Clothes are tried on without the pet: it stands in front of them and makes
// the player small. Slot 32 holds the pet.
export const withoutPet=look=>look.map((v,slot)=>slot===32?0:v);

// One fitting room is kept ready while the lobby is on screen: a GL context,
// linked shaders, fabrics and the worn outfit. It is built in idle time, and
// the wardrobe gives it back on closing. It keeps no drawing buffer meanwhile.
let room;
export function closeRoom(){
 const old=room;
 room=null;old?.view.dispose()
}
globalThis.addEventListener?.('pagehide',closeRoom);
export function fittingRoom(placeholder){
 const preset=pictureLook();
 if(room?.preset!==preset||!room.view.alive())closeRoom();
 const view=room?.view??stage(placeholder);
 if(room){room=null;view.resume(placeholder)}
 let closed=false;
 return {...view,dispose(){
  if(closed)return;
  closed=true;closeRoom();
  if(view.park())room={view,preset};else view.dispose()
 }}
}
// The lobby calls this again and again. Every call takes one small step.
function prepareRoom(hero,look){
 if(!room){
  const mirror=document.createElement('div');
  mirror.className='mirror';mirror.append(document.createElement('canvas'));
  const view=stage(mirror.firstChild);
  view.park();room={view,preset:pictureLook()};
  return true
 }
 return room.view.prepare(hero,look)
}

// Time left between two frames. A busy phone has two or three milliseconds
// to spare, enough for one of the small steps that make up an outfit. Nothing
// runs while a finger is on the screen or has only just left it.
function spare(run){
 if(interacting()){setTimeout(spare,120,run);return}
 if(!globalThis.requestIdleCallback){setTimeout(run,50,4);return}
 const since=performance.now(),limit={timeout:400};
 requestIdleCallback(function look(deadline){
  const left=deadline.timeRemaining();
  if(left<2.5&&performance.now()-since<400)requestIdleCallback(look,limit);
  else run(Math.max(1,Math.min(4,left-1)))
 },limit)
}

export function stage(canvas,thumb=false,tile=false,onFrame){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.02,20);
 const limited=thumb||constrained();
 let mirror=canvas.closest?.('.mirror');
 if(!thumb)canvas.classList.toggle('budgetCanvas',limited);
 const lobby=canvas.parentElement?.id==='hero',creating=!!canvas.closest?.('.fitView'),petStage=canvas.closest?.('.petStage');
 // Small previews cannot amortize GPU shader compilation on software GL.
 const raster=thumb||(lobby||petStage)&&softwareDriver();
 // In the Unity app the lobby is a place in 3D around the player. It fills the whole lobby on a canvas of its
 // own, while `canvas` still says where the player stands and takes the touches.
 const plate=lobby&&!raster&&unityPort()?document.createElement('canvas'):null;let world=null;
 if(plate){const home=canvas.closest('#lobby');plate.id='lobbyWorld';plate.setAttribute('aria-hidden','true');home.prepend(plate)}
 const renderer=raster?software(canvas,true):rendererFor(plate||canvas,true,{antialias:!limited||!!plate,unity:lobby||creating||!!mirror});
 const compact=thumb||limited||!!renderer.cpu;
 const etc2=!compact&&renderer.extensions.has('WEBGL_compressed_texture_etc');
 const S=studio({avatar:thumb?undefined:lobby?'player':mirror||creating&&renderer.isUnity?'portrait':undefined,compact,etc2,pets:!renderer.cpu,redraw:compact?undefined:render});
 const light=new T.DirectionalLight(0xfff4e8,1.86);light.position.set(4.1,5.3,6.8);
 const rim=new T.DirectionalLight(0xcbe9ff,1.68);rim.position.set(-4.5,4.2,-5.5);
 const bounce=new T.DirectionalLight(0xffe1da,.46);bounce.position.set(2.5,-2.5,3.5);
 const fill=new T.HemisphereLight(0xf6fbff,0xffe4e2,1.58);
 scene.add(light,rim,bounce,fill);
 // The low sun of the harbour stands behind the player in the lobby and draws the edge of
 // the hair. In the fitting room the same edge comes from the round window, and the light
 // in front stays near white, so that the colour of a dress is its own.
 if(lobby||mirror||creating){
  light.color.set(lobby?0xffedd6:0xfff3e6);light.intensity=lobby?1.92:1.9;
  rim.color.set(lobby?0xffc79c:0xffdcb4);rim.intensity=lobby?2.9:2.6;rim.position.set(lobby?-3.1:-2.6,4.9,-5.2);
  bounce.color.set(lobby?0xffc9dc:0xffdcc8);bounce.intensity=.55;
  fill.color.set(lobby?0xf1ebff:0xf8f4ff);fill.groundColor.set(0xffdcd0);fill.intensity=1.5
 }
 if(plate)import('./lobby-world.js').then(m=>{if(!plate.isConnected)return;world=m.lobbyWorld(scene,renderer);plate.parentElement.classList.add('world3d');bufferScale=0;render()}).catch(e=>console.error(e));
 const shaded=a=>{if(plate)a.traverse(m=>{if(m.isMesh&&![m.material].flat()[0]?.transparent)m.castShadow=true})};
 let displayPose=0;
 function poseAngle(pose){
  if(pose===17)return -1.92;
  if(pose!==15)return 0;
  if(reduced||thumb)return .65;
  const t=Math.min(1,(stamp%4200)/2400);
  return Math.PI*2*t*t*(3-2*t)
 }
 let model,angle=-.15,zoom=false,tilt=0,bounds,bufferWidth,bufferHeight,bufferScale,frame=0,stamp=0;
 const fitting=!!canvas.closest?.('.fitView');
 // Screens where one outfit follows another. The next one is built beside the
 // one on display, a few milliseconds per frame, and only then do they swap.
 const staged=!thumb&&!!(lobby||fitting||mirror&&!canvas.closest('.posesView'));
 const others=new Map();
 let guests,guestFrame=0;
 let lineup=[],self=0,spots='';
 // Friends stand side by side. A pet gets its own place between two players, on
 // its owner's side and no wider than a player. Wings and tails may pass behind a
 // neighbour, the animal itself never does. `crowd`: 0 alone, 1 a pair, 2 more.
 const shoulder=[.6,.6,.52];
 function seat(rig,id,crowd){
  const pet=rig.a.getObjectByName('pet');
  if((rig.crowd||0)===crowd)return false;
  rig.crowd=crowd;rig.reach=shoulder[crowd];
  if(!pet)return false;
  const home=rig.petHome??={at:pet.position.clone(),size:pet.scale.clone(),box:null};
  pet.position.copy(home.at);pet.scale.copy(home.size);
  if(crowd){
   const legend=petGrade(id)===4,box=home.box??=upright(rig.a,()=>petBounds(pet));
   // The measured width of a legend is mostly feathers and light.
   const wide=(box.max.x-box.min.x)/2,half=legend?Math.min(wide,id>=39?.72:.5):wide;
   const size=Math.min(1,(crowd>1?.42:.5)/half);
   pet.scale.multiplyScalar(size);
   pet.position.set(rig.reach-.06+half*size,box.min.y+(home.at.y-box.min.y)*size,legend?-.12:.1);
   rig.reach=pet.position.x+half*size
  }
  return true
 }
 // Measure a player who faces the camera, wherever they stand and look now.
 function upright(root,run){
  const turn=root.rotation.y,at=root.position.clone();
  root.rotation.y=0;root.position.set(0,0,0);root.updateMatrixWorld(true);
  const result=run();
  root.rotation.y=turn;root.position.copy(at);root.updateMatrixWorld(true);
  return result
 }
 function seats(){
  const crowd=others.size?lineup.length>2?2:1:0,rigs=lineup.map(p=>p.id===self?model:others.get(p.id));
  for(const [i,rig] of rigs.entries()){
   if(!rig)continue;
   if(seat(rig,lineup[i].look?.[32],crowd))rig.bounds=upright(rig.a,()=>new T.Box3().setFromObject(rig.a));
   if(rig===model&&rig.bounds)bounds=rig.bounds
  }
  const near=crowd>1?1.34:1.48,at=[0];
  for(let i=1;i<rigs.length;i++)at.push(at[i-1]+Math.max(near,(rigs[i-1]?.reach||shoulder[crowd])+shoulder[crowd]));
  return at.map(x=>x-at.at(-1)/2)
 }
 // Reuse each rig across heartbeats, changing it only when the seat's outfit changes.
 function group(members,me){
  lineup=members;self=me;
  cancelAnimationFrame(guestFrame);guestFrame=0;
  const active=new Set(members.map(p=>p.id));
  for(const [id,other] of others)if(!active.has(id)||id===me){
   guests.clear(other.a);other.a.removeFromParent();others.delete(id)
  }
  const queue=[];
  for(const p of members){
   if(p.id===me)continue;
   const key=p.hero+':'+p.look;
   const old=others.get(p.id);if(old?.key===key)continue;
   queue.push({p,old,key})
  }
  canvas.dataset.players=members.length;
  function next(){
   guestFrame=0;
   const {p,old,key}=queue.shift();
   if(old){guests.clear(old.a);old.a.removeFromParent()}
   guests??=studio({compact:true,avatar:'guest',skinned:!renderer.cpu});
   const other=guests.chef(scene,p.hero,p.look,'',true,false);shaded(other.a);
   other.bounds=new T.Box3().setFromObject(other.a);
   other.key=key;others.set(p.id,other);
   if(queue.length)guestFrame=requestAnimationFrame(next);
   render()
  }
  if(queue.length)next();else render()
 }
 const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const idle=(lobby||mirror)&&!reduced&&!renderer.cpu;
 const preview=lobby||mirror||petStage;
 const aura=idle&&!limited?stageAura(!lobby):null;
 if(aura)scene.add(aura.group);
 const garden=petStage?.closest('.skyFarm');
 let quiet=false;
 // Don't submit a backlog of identical idle poses while the GPU is
 // compiling the first outfit, resizing, or busy with a previous frame.
 const gl=preview&&!renderer.cpu?renderer.getContext():null;
 let fence=null;
 function releaseFence(){
  if(fence){gl.deleteSync(fence);fence=null}
 }
 const pacing=frameBudget({max:renderer.cpu?60:highRefreshCap(),...renderer.isUnity?ownPace:{floor:.625},software:renderer.cpu?90:0});
 let nap=0,away=false,judging=0;
 function halt(){cancelAnimationFrame(frame);clearTimeout(nap)}
 let tap=-1,zone=0,swivel=0,resting=false,lastInput=0,eyesOpen=true;
 function wake(){
  lastInput=performance.now();
  if(!resting)return;
  resting=false;bufferScale=0;pacing.reset();frame=requestAnimationFrame(animate)
 }
 function react(y){
  if(wanted){wanted.touch=y;return}
  if(!model?.top||reduced||renderer.cpu)return;
  wake();zone=y;tap=performance.now();
  halt();frame=requestAnimationFrame(animate)
 }
 let lastPose='',transition;
 const joints=actor=>[actor.top,...actor.limbs,...actor.wrists];
 function tweenPose(now){
  const {from,to,start}=transition;
  const t=Math.max(0,Math.min(1,(now-start)/380));
  const ease=t*t*(3-2*t);
  joints(model).forEach((part,i)=>part.quaternion.slerpQuaternions(from[i],to[i],ease));
  if(t===1)transition=null
 }
 // Shaders link in the background. Until then the canvas keeps its last frame
 // and the page stays responsive. Materials already drawn here skip the wait.
 const seen=new WeakSet();
 let linking=null,holding=0,asleep=false,preparing=false,linked=0;
 function link(actor){
  let fresh=false;
  actor.a.traverse(({material})=>{if(material&&!seen.has(material)){seen.add(material);fresh=true}});
  if(fresh&&renderer.compileAsync){
   // An outfit that shares a material still linking has to wait for it too.
   const all=linking=Promise.all([linking,renderer.compileAsync(actor.a,cam,scene).catch(()=>{})])
    .then(()=>{if(linking===all)linking=null})
  }
  return linking
 }
 function settle(){
  if(!mirror||renderer.cpu||reduced){render();return}
  const ticket=++holding;
  const show=()=>{
   if(ticket!==holding)return;
   holding=0;
   if(asleep||!canvas.isConnected)return;
   render()
  };
  // Build and first draw land on two separate frames.
  Promise.resolve(link(model)).then(()=>requestAnimationFrame(show))
 }
 // A phone short of graphics memory takes the context away, often while the
 // game is in the background. three.js uploads everything again once it is
 // back, but an idle preview would not draw and the character stayed missing.
 if(!renderer.cpu)canvas.addEventListener('webglcontextrestored',()=>{
  fence=null;bufferScale=0;
  if(asleep||!model||!canvas.isConnected)return;
  halt();resting=false;holding=0;pacing.reset();render();
  if(idle||model.animated||model.a.animated)frame=requestAnimationFrame(animate)
 });
 // Send an outfit and its fabrics to the GPU through a single pixel. The next
 // frame clears that pixel before anyone can see it.
 function upload(actor){
  if(!actor||renderer.cpu)return;
  const other=actor!==model,view=renderer.getViewport(new T.Vector4());
  if(other){scene.add(actor.a);if(model)model.a.visible=false}
  cam.left=cam.bottom=-3;cam.right=cam.top=3;
  cam.position.set(0,1,6);cam.rotation.x=0;cam.updateProjectionMatrix();
  renderer.setViewport(0,0,1,1);renderer.render(scene,cam);renderer.setViewport(view);
  if(other){actor.a.removeFromParent();if(model)model.a.visible=true}
 }
 // Meshes that share a material belong together: the first one pays for all.
 function partsOf(root){
  const parts=new Map();
  root.traverseVisible(m=>{
   if(!m.isMesh)return;
   const key=[m.material].flat()[0];
   if(parts.has(key))parts.get(key).push(m);else parts.set(key,[m])
  });
  return [...parts.values()]
 }
 function uploadPart(actor,part){
  const keep=new Set(part),hidden=[];
  actor.a.traverse(m=>{if(m.isMesh&&!keep.has(m)){hidden.push([m,m.layers.mask]);m.layers.mask=0}});
  upload(actor);
  for(const [m,mask] of hidden)m.layers.mask=mask
 }
 // True when a frame was drawn.
 function render(){
  if(asleep){upload(model);return false}
  if(!model||holding||plate&&!world)return false;
  if(uploads.length&&!wanted)upload(uploads.shift().model);
  // A tile is a square preview. Its size is 100 unless the caller asks for more.
  const edge=tile===true?100:tile;
  const w=edge||canvas.clientWidth||350,h=edge||canvas.clientHeight||360;
  const crop=Array.isArray(zoom)?zoom:null;
  const scale=model.a.scale.y;
  const focus=zoom&&!crop;
  const petView=model.a.name==='pet';
  const portrait=petView&&tile&&!crop;
  // Fill the companion's own stage, with just enough headroom for a jump.
  const parlour=petView&&!tile&&!!crop;
  // A close look goes from the collar to the top of the hair or the hat. Wings reach
  // higher than any hat and may run out of the picture.
  const crown=focus&&!petView?Math.min(bounds.max.y,scale*2.02):0,collar=scale*.92;
  const target=crop&&!parlour?crop[0]:crown?(crown+collar)/2:focus?scale*1.37:(bounds.max.y+bounds.min.y)/2;
  const width=Math.max(Math.abs(bounds.max.x),Math.abs(bounds.min.x),Math.abs(bounds.min.z),Math.abs(bounds.max.z));
  const places=lobby&&lineup.length?seats():[0];
  let groupMinX=Infinity,groupMaxX=-Infinity,groupMinY=bounds.min.y,groupMaxY=bounds.max.y;
  if(others.size){
   for(const [i,p] of lineup.entries()){
    const b=p.id===self?bounds:others.get(p.id)?.bounds??bounds;
    if(!b)continue;
    const x=places[i];
    const pad=Math.max(Math.abs(b.min.z),Math.abs(b.max.z))*.18;
    groupMinX=Math.min(groupMinX,x+b.min.x-pad);
    groupMaxX=Math.max(groupMaxX,x+b.max.x+pad);
    groupMinY=Math.min(groupMinY,b.min.y);
    groupMaxY=Math.max(groupMaxY,b.max.y)
   }
  }
  const hasGroup=others.size&&Number.isFinite(groupMinX);
  const half=((hasGroup?groupMaxY:bounds.max.y)-(hasGroup?groupMinY:bounds.min.y))/2;
  const span=portrait?half*1.05:parlour?Math.min(half*1.5,crop[1]):crop?crop[1]:crown?(crown-collar)/2+.05:focus?Math.max(.85*scale,bounds.max.y-target+.06):Math.max(half*1.13,1.02);
  const margin=fitting?Math.min(w*.22,54):0;
  const groupHalf=hasGroup?Math.max((groupMaxX-groupMinX)/2,places.at(-1)+.92)*1.06:0;
  const need=portrait?(bounds.max.x-bounds.min.x)*.53:parlour?Math.min(width*1.16,crop[1]):hasGroup?groupHalf:crop?(petView?crop[1]:tile?span:.39):crown?scale*.44:focus?Math.max(.77,scale*.73):width*1.11;
  const a=Math.max(span,need*h/(w-2*margin),tilt&&!crop?Math.hypot(half,width)*1.08:0);
  cam.left=-a*w/h;cam.right=-cam.left;cam.top=a;cam.bottom=-a;
  const camX=hasGroup?(groupMinX+groupMaxX)/2:portrait?(bounds.max.x+bounds.min.x)/2:0;
  // The feet stay on the platform of the mirror, however wide the look is.
  const eye=lobby?(hasGroup?groupMinY:bounds.min.y)+a*.92:mirror&&!crop&&!focus&&!tilt?bounds.min.y+a/1.13:target;
  cam.position.set(camX,eye+4*Math.sin(tilt),4*Math.cos(tilt));cam.rotation.x=-tilt;
  cam.updateProjectionMatrix();model.a.rotation.y=angle+poseAngle(displayPose)+(idle?Math.sin(stamp*.00085)*.14:0);
  if(lobby){
   for(const [i,p] of lineup.entries()){
    const rig=p.id===self?model:others.get(p.id);
    if(!rig)continue;
    const offset=i-(lineup.length-1)/2;
    rig.a.position.x=places[i];
    rig.a.position.z=-Math.abs(offset)*.25;
    rig.a.rotation.y=angle+poseAngle(p.look?.[38])-offset*.15+(idle?Math.sin(stamp*.00085+i)*.09:0);
    if(p.id!==self&&idle&&!limited){
     rig.top.position.y=rig.headY+.008*Math.sin(stamp*.00245+i)
    }
   }
   if(!others.size)model.a.position.x=model.a.position.z=0;
   // Where each player stands across the picture, so that the names stand under them.
   const at=hasGroup?places.map(x=>+((x-camX)/cam.right/2+.5).toFixed(3)):[];
   if(at.join()!==spots){spots=at.join();canvas.dispatchEvent(new CustomEvent('lineup',{bubbles:true,detail:at}))}
  }
  // Preserve thin features on small previews. Once motion stops, spend
  // the available pixel budget on a single crisp still.
  const still=preview&&(reduced||resting);
  const resolution=thumb||renderer.cpu||still?1:pacing.scale;
  if(bufferWidth!==w||bufferHeight!==h||bufferScale!==resolution){
   bufferWidth=w;bufferHeight=h;bufferScale=resolution;
   if(renderer.cpu)renderer.setSize(w,h,false);
   else{
    const quality=limited?(still?1.5:1):document.body.dataset.graphics==='detail'?2.75:lobby?1.5:2;
    const fine=fineness(),pixels=(still?Math.max(1.5,window.devicePixelRatio||1):window.devicePixelRatio||1)*fine;
    const ratio=Math.min(quality*fine,pixels,fine*Math.sqrt((limited?310000:960000)/(w*h)));
    const density=preview?Math.max(Math.min(1,ratio),resolution*ratio):resolution*ratio;
    if(plate)renderer.setDrawingBufferSize(plate.clientWidth||w,plate.clientHeight||h,density);else renderer.setDrawingBufferSize(w,h,density)
   }
  }
  for(const o of others.values())o.animate?.(stamp/1000);
  if(idle&&model.top){
   // Soft idle pose, independent of accessory animations or manual rotation.
   const breath=Math.sin(stamp*.00245);
   model.top.position.y=model.headY+.008*breath;
   model.top.rotation.y=(displayPose===17?.88:0)+.065*Math.sin(stamp*.00121);
   const pulse=tap<0?0:Math.sin(Math.PI*Math.min(1,Math.max(0,stamp-tap)/720));
   model.top.rotation.y+=swivel;
   swivel*=.82;
   model.top.position.y+=pulse*(zone<.45?-.048:.018);
   model.a.position.y=.005*(1+breath)+(zone>=.45?.095:0)*pulse;
   if(!displayPose&&!transition){
    const sway=Math.sin(stamp*.00151+.8);
    model.top.rotation.x=.022*sway;
    model.top.rotation.z=.02*breath+(zone<.45?.21:0)*pulse;
    model.limbs[1].rotation.x=.035*sway;
    model.limbs[1].rotation.z=-.028*(1+breath);
    model.limbs[3].rotation.x=-.035*sway;
    model.limbs[3].rotation.z=(limited?0:.035*(1+breath))+(zone>=.45?pulse*(1.96+.28*Math.sin(stamp*.027)):0)
   }
  }
  if(aura){
   aura.group.visible=!focus&&!crop&&!tilt;
   if(aura.group.visible){aura.group.position.x=camX;aura.fit(hasGroup?groupMinY:bounds.min.y,hasGroup?groupMaxY:bounds.max.y,hasGroup?groupHalf:1);aura.tick(stamp)}
  }
  const ground=hasGroup?groupMinY:bounds.min.y;
  if(world&&!world.look(canvas,a,camX,eye+a,ground))return false;
  world?.tick(stamp);
  renderer.render(scene,world?world.camera:cam);
  if(gl?.fenceSync){
   releaseFence();fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
  }
  return true
 }
 function animate(now){
  // The garden's ResizeObserver resumes this canvas when its tab returns.
  if(!canvas.isConnected||petStage&&!canvas.clientWidth){frame=0;return}
  frame=requestAnimationFrame(animate);
  if(document.hidden||document.querySelector(lobby?'dialog[open],#lobby[data-opening],#lobby[hidden]':'.farmPopup[open]')){
   // Covered by another screen. Look again a few times a second, so the
   // garden, the islands and the tank have every frame to themselves.
   away=true;stamp=now;halt();frame=-1;
   nap=setTimeout(()=>{frame=requestAnimationFrame(animate)},200);return
  }
  if(away){
   // The frames lost while the other screen closed say nothing about this one.
   away=false;stamp=now;judging=now+3000;pacing.restart(now);arrive()
  }
  if(fence&&gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return;
  if(!pacing.due(now)||!petStage&&!canvas.clientWidth)return;
  if(garden){
   const slow=pacing.scale<=.75||pacing.strained;
   if(slow!==quiet&&(slow||pacing.scale===1)){
    quiet=slow;garden.classList.toggle('quietGarden',quiet)
   }
  }
  // A stalled fitting room should not keep redrawing an idle pose at half resolution.
  // It rests between blinks, or the still would keep its eyes half shut.
  if(mirror&&!onFrame&&!transition&&eyesOpen&&pacing.scale<.875&&now-lastInput>1600){
   halt();resting=true;bufferScale=0;render();return
  }
  if(transition){
   tweenPose(now);
   if(!transition&&!model.animated&&!model.a.animated&&!idle)halt()
  }
  if(now>=judging&&onFrame?.(now-stamp))return;
  stamp=now;eyesOpen=(model.animate||model.a.animate)?.(now/1000)!==false;
  if(render())present(canvas,now)
 }
 // Few outfits have cut gems. Start on their two materials with the first
 // outfit, or the first gem set the player tries freezes the mirror.
 const warmJob=idleSlot();
 let warmed=false;
 function warm(){
  warmed=true;
  const sample=new T.Group();
  S.jewel(sample,0,0,0,.1,1);
  if(renderer.compileAsync)renderer.compileAsync(sample,cam,scene).catch(()=>{}).finally(()=>S.clear(sample));
  else{renderer.compile(sample,cam,scene);S.clear(sample)}
 }
 const moving=()=>!thumb&&!reduced&&(transition||model.animated||model.a.animated||idle);
 const poseOf=(hero,look,armed=false,mastery=0,lineage=0)=>hero+'|'+look+'|'+armed+'|'+mastery+'|'+lineage;

 // Finished outfits by pose, oldest first, including the one on display. Sets
 // differ four times in size, so the limit counts geometry and not outfits.
 const outfits=new Map(),budget=mirror?(limited?9:20)*1048576:0;
 // `wanted` is what the player chose last, `job` the outfit under construction,
 // `ahead` the outfits visible on the shelf, `uploads` those the GPU lacks.
 let wanted=null,job=null,ahead=[],uploads=[],pumping=0,idling=false;
 function weigh(root){
  let bytes=0;
  root.traverse(({geometry})=>{
   if(!geometry||geometry.shared)return;
   for(const part of [geometry.index,...Object.values(geometry.attributes)])bytes+=part?.array?.byteLength||0
  });
  return bytes
 }
 // Outfits still on the shelf go last, the one on display never.
 function trim(limit=budget,force=true){
  const shelf=new Set(ahead.map(item=>item.pose));
  let bytes=0;
  for(const outfit of outfits.values())bytes+=outfit.bytes;
  for(const last of force?[false,true]:[false])for(const [pose,outfit] of outfits){
   if(bytes<=limit)return bytes;
   if(outfit.model===model||pose===wanted?.pose||!last&&shelf.has(pose))continue;
   outfits.delete(pose);uploads=uploads.filter(item=>item!==outfit);
   bytes-=outfit.bytes;S.clear(outfit.model.a)
  }
  return bytes
 }
 function start({pose,hero,look,armed,mastery}){
  const holder=new T.Group();
  job={pose,holder,steps:S.chefSteps(holder,hero,look,'',true,armed,null,null,mastery)}
 }
 function drop(){
  if(!job)return;
  job.steps.return();S.clear(job.holder);job=null
 }
 function build(limit){
  const begun=performance.now();
  let step;
  do step=job.steps.next();while(!step.done&&performance.now()-begun<limit);
  if(!step.done)return;
  const actor=step.value,{pose}=job;
  job=null;actor.a.removeFromParent();
  const outfit={model:actor,bounds:new T.Box3().setFromObject(actor.a),bytes:weigh(actor.a),ready:false};
  outfits.set(pose,outfit);
  const wait=renderer.cpu||asleep?null:link(actor);
  const done=()=>{outfit.ready=true};
  // A driver that never reports back must not keep the outfit away.
  if(wait){wait.then(done);setTimeout(done,3000)}else done();
  if(pose!==wanted?.pose&&!renderer.cpu)uploads.push(outfit)
 }
 // One step towards the outfit the player chose.
 function advance(limit){
  const outfit=outfits.get(wanted.pose);
  if(outfit){
   if(!outfit.ready)return;
   // The first outfit goes to the GPU one part per frame before it is drawn.
   if(mirror&&!model&&!asleep&&!renderer.cpu){
    outfit.parts??=partsOf(outfit.model.a);
    if(outfit.parts.length){uploadPart(outfit.model,outfit.parts.shift());return}
   }
   show(outfit);return
  }
  if(job?.pose!==wanted.pose){drop();start(wanted)}
  build(limit)
 }
 function pump(){
  pumping=0;
  if(!wanted||asleep)return;
  // Software drawing shares the UI thread. Finish at most one time slice
  // before yielding to the next tap, even if no GPU upload is needed.
  advance(renderer.cpu?5:7);
  if(wanted)pumping=requestAnimationFrame(pump)
 }
 // Spare time goes to the worn outfit while the room waits in the lobby, and
 // to the outfits on the shelf once the player looks around.
 function scout(){
  if(idling||asleep!==!!wanted)return;
  if(!wanted&&job&&!ahead.some(item=>item.pose===job.pose))drop();
  if(!wanted&&!job){
   const next=ahead.find(item=>!outfits.has(item.pose)),room=budget*.85;
   if(!next||trim(room,false)>room)return;
   start(next)
  }
  idling=true;
  spare(ms=>{
   idling=false;
   if(asleep){if(wanted)advance(ms)}
   else if(job&&!wanted)build(ms);
   scout()
  })
 }
 function show(outfit){
  const {pose,hero,look,face,touch}=wanted;
  wanted=null;halt();tap=-1;
  model?.a.removeFromParent();
  outfits.delete(pose);outfits.set(pose,outfit);uploads=uploads.filter(item=>item!==outfit);
  ({model,bounds}=outfit);lastPose=pose;zoom=face;displayPose=look[38];
  if(displayPose===15)model.animated=true;
  scene.add(model.a);shaded(model.a);
  setTimeout(trim,0);
  if(asleep)return;
  if(mirror)showScenery(mirror,look);
  lastInput=performance.now();
  if(resting){resting=false;bufferScale=0}
  render();
  if(moving())frame=requestAnimationFrame(animate);
  if(touch!==null)react(touch);
  if(mirror&&!warmed&&!renderer.cpu)warmJob.schedule(warm);
  if(lobby)watchRoom(hero,withoutPet(look));
  scout()
 }
 function choose(hero,look,face,armed,mastery,lineage){
  const pose=poseOf(hero,look,armed,mastery,lineage),waking=asleep&&!preparing;
  asleep=preparing;
  cancelAnimationFrame(pumping);
  if(model&&lastPose===pose){
   wanted=null;zoom=face;
   if(asleep)return;
   if(mirror)showScenery(mirror,look);
   render();
   if(waking&&moving()){halt();frame=requestAnimationFrame(animate)}
   scout();return
  }
  // A room that was put away still wears what was tried on last time.
  if(waking&&model){model.a.removeFromParent();model=null;lastPose=''}
  if(!model&&mirror)showScenery(mirror,look);
  if(mirror)pacing.settle(performance.now(),1500);
  if(model&&!asleep)wake();
  wanted={pose,hero,look:look.slice(),face,armed,mastery,touch:null};
  if(asleep)scout();else pump()
 }
 function dress(i,l,face=false,armed=false,mastery=0,lineage=0){
  if(staged)return choose(i,l,face,armed,mastery,lineage);
  if(mirror)showScenery(mirror,l);
  const pose=poseOf(i,l,armed,mastery,lineage);
  if(model&&lastPose===pose&&!thumb){zoom=face;render();return}
  const from=!thumb&&!reduced&&model?.limbs&&mirror?
   joints(model).map(part=>part.quaternion.clone()):null;
  transition=null;lastInput=performance.now();
  if(resting){resting=false;bufferScale=0}
  lastPose=pose;tap=-1;halt();
  if(model){model.a.removeFromParent();S.clear(model.a)}
  model=i===-1?{a:S.petModel(scene,l[32],l[51],mastery,lineage)}:S.chef(scene,i,l,'',true,armed,null,null,mastery);
  displayPose=i===-1?0:l[38];
  if(displayPose===15)model.animated=true;
  bounds=i===-1?petBounds(model.a):new T.Box3().setFromObject(model.a);zoom=face;
  if(from&&model.limbs){
   const start=performance.now();
   transition={from,to:joints(model).map(part=>part.quaternion.clone()),start};
   tweenPose(start)
  }
  settle();
  if(mirror&&!warmed&&!renderer.cpu)warmJob.schedule(warm);
  if(petStage)present(canvas,performance.now());
  if(moving())frame=requestAnimationFrame(animate)
 }
 // Prepare the fitting room while this lobby is idle on screen. Give it back
 // about 15 seconds after another screen or app has taken over.
 let watch=0,gone=0,done='',roomJob=null;
 function dropRoomJob(){roomJob?.();roomJob=null}
 function watchRoom(hero,look){
  clearInterval(watch);gone=0;dropRoomJob();
  watch=setInterval(()=>keepRoom(hero,look),700);
  if(renderer.cpu)keepRoom(hero,look)
 }
 const covered=()=>document.hidden||!canvas.isConnected||!canvas.clientWidth||!!document.querySelector('dialog[open],#lobby[data-opening],#lobby[hidden]');
 function keepRoom(hero,look){
  if(covered()){
   dropRoomJob();
   if(room&&++gone>20)closeRoom();
   return
  }
  gone=0;
  if(!room)done='';
  const key=hero+'|'+look;
  if(roomJob||done===key||navigator.deviceMemory<=2)return;
  // One step at a time, and only while the lobby runs smoothly and nobody is
  // touching it. A step that costs a frame puts the next one off by a second.
  // A software mirror needs no second GL context or shader compilation.
  // Start its first idle slice promptly, but cancel it on navigation.
  const schedule=renderer.cpu?fn=>{
   let cancelled=false;
   spare(()=>{if(!cancelled)fn()});
   return ()=>{cancelled=true}
  }:whenCalm;
  roomJob=schedule(()=>{
   roomJob=null;
   if(covered())return;
   if(!prepareRoom(hero,look))done=key;else if(!renderer.cpu)keepRoom(hero,look)
  })
 }
 return {software:!!renderer.cpu,react,dress,group,framing:()=>[cam.position.y,cam.top],
  resize(){
   if(canvas.clientWidth===bufferWidth&&canvas.clientHeight===bufferHeight&&(!petStage||frame))return;
   render();
   if(petStage&&model&&!frame&&!reduced){
    pacing.reset();frame=requestAnimationFrame(animate)
   }
  },
  interact:k=>petAction(model?.a,k),
  view(yaw,pitch,close,defer=false){angle=yaw;tilt=pitch;zoom=close;if(!tile&&!defer)render()},
  turn(dx){
   if(idle){wake();swivel=Math.max(-.16,Math.min(.16,-dx*.49))}
   angle+=dx;if(!idle)render()
  },
  front(back=false){angle=back?Math.PI-.15:-.15},
  alive:()=>!!renderer.cpu||!renderer.getContext().isContextLost(),
  // Outfits the player can see on the shelf, nearest to the chosen one first.
  ahead(hero,looks){
   if(!staged||!mirror||renderer.cpu||navigator.deviceMemory<=2)return;
   ahead=looks.map(look=>({pose:poseOf(hero,look),hero,look:look.slice(),armed:false,mastery:0}));
   scout()
  },
  // One step per call: outfit, shaders, upload. False once all is ready.
  prepare(hero,look){
   const pose=poseOf(hero,look);
   if(wanted?.pose===pose)return true;
   if(!model||lastPose!==pose){
    preparing=true;choose(hero,look,false,false,0,0);preparing=false;linked=0;return true
   }
   if(renderer.cpu||linked===2)return false;
   if(!linked){
    linked=1;
    const done=()=>{if(linked===1)linked=2;if(asleep)upload(model)};
    if(!warmed)warm();
    if(renderer.compileAsync)renderer.compileAsync(scene,cam).then(done,done);else done()
   }
   return true
  },
  // Pose stages have nothing worth keeping.
  park(){
   if(!mirror||!staged)return false;
   cancelAnimationFrame(pumping);wanted=null;ahead=[];drop();
   halt();warmJob.cancel();releaseFence();
   frame=0;asleep=true;holding=0;transition=null;resting=false;tap=-1;swivel=0;
   canvas.remove();
   if(!renderer.cpu)renderer.setDrawingBufferSize(1,1,1);
   bufferWidth=bufferHeight=bufferScale=0;
   return true
  },
  resume(placeholder){
   mirror=placeholder.closest('.mirror');
   angle=-.15;tilt=0;zoom=false;
   placeholder.replaceWith(canvas)
  },
  dispose(){
   cancelAnimationFrame(pumping);wanted=null;ahead=[];drop();
   halt();cancelAnimationFrame(guestFrame);warmJob.cancel();releaseFence();
   for(const outfit of outfits.values())S.clear(outfit.model.a);
   outfits.clear();
   if(lobby){clearInterval(watch);dropRoomJob();closeRoom()}
   if(guests){for(const a of others.values()){guests.clear(a.a);a.a.removeFromParent()}others.clear();guests.dispose(new T.Group())}
   world?.stop();S.dispose(scene);renderer.dispose();renderer.forceContextLoss();plate?.remove()
  }
 }
}
