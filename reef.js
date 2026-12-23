import {serverNow} from './clock.js?v=6839b91792aa';
import {frameGate,habitatBudget} from './scene-surface.js?v=6839b91792aa';
import {present} from './frame-meter.js?v=6839b91792aa';
import * as T from './three.module.min.js?v=6839b91792aa';
import {studio,group} from './models.js?v=6839b91792aa';
import {rendererFor,constrained,softwareDriver} from './render.js?v=6839b91792aa';
import {frameBudget} from './frame-budget.js?v=6839b91792aa';
import {swimmer,reef,schoolModels,forgetShapes} from './reef-models.js?v=6839b91792aa';
import {water} from './reef-water.js?v=6839b91792aa';
import {fishAura,auraTime} from './pet-aura.js?v=6839b91792aa';
import {fishGrade,level,wait,nature,filtration,weak,condition} from './aquarium.js?v=6839b91792aa';
import {wideScene} from './terrain-view.js?v=6839b91792aa';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function reefScene(canvas,tank,events,surfaceLease,arrivals=[]){
 const renderer=surfaceLease?.acquire(225000)??rendererFor(canvas,true,{antialias:!constrained(),pixelLimit:225000});
 const gate=frameGate(renderer);
 const small=constrained()||renderer.cpu;
 if(!events.readOnly)canvas.classList.toggle('budgetCanvas',!!small);
 // Rounder scenery and more pixels need a large tank to show, or the player's
 // own choice of high quality. The full fish model costs a capable phone no more
 // than the compact one, so the chosen and the close-up fish always use it.
 const detail=!small&&wideScene(events.graphics,canvas.clientWidth,canvas.clientHeight);
 const kit=studio({compact:true,distant:true}),fine=small?kit:studio();
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,70);
 const seaLight=new T.HemisphereLight(0xc8f4ff,0x97b9e5,1.59);
 const sun=new T.DirectionalLight(0xfffade,2);
 sun.position.set(4,7,5);scene.add(sun,seaLight);
 // Small screens use the existing painted, biome-tinted background.
 // Avoid a second full-screen texture upload and refraction pass there.
 const surface=small?null:water(scene,!detail);
 // Submit the focal fish first. Build the stationary reef in a later frame.
 let bed,submitted=false;
 const focus=group(scene);
 // Feeding remembers its target even when the player hides the highlight.
 let marked=false,panX,panY;
 const halo=kit.mesh(focus,kit.geo('halo',()=>new T.RingGeometry(.965,1,64)),new T.MeshBasicMaterial({
  color:0xbffff9,transparent:true,opacity:.67,depthWrite:false
 }),0,0,0);
 halo.scale.set(.85,.52,1);
 const screen=new T.Vector3(),local=new T.Vector3();
 const pellets=[];
 const school=new Map(),meals=new Map(),ray=new T.Raycaster(),point=new T.Vector3();
 const vertical=Math.cos(.11),depth=Math.sin(.11);
 const reach=()=>Math.min(4.8,width*.78);
 let w,h,width,height,zoom=1,targetZoom=1,close=false,elapsed=0,raf,nextHUD=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const pacing=habitatBudget(renderer);
 let scale=pacing.scale;
 const quiet=frameBudget({software:80});
 let clock,nextSteer=0;
 const fullBand=[.1,.9],wideBand=[.16,.82],tallBand=[.18,.82];
 camera.position.set(0,20*depth,20*vertical);
 camera.lookAt(0,0,0);
 function project(){
  camera.zoom=zoom;
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function density(){
  if(renderer.cpu){renderer.setSize(w,h,false,scale);return}
  const budget=small?520000:detail?1800000:1200000;
  renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio,small?1.25:2,Math.sqrt(budget/(w*h)))*scale)
 }
 function resize(){
  if(w===canvas.clientWidth&&h===canvas.clientHeight)return;
  w=canvas.clientWidth;h=canvas.clientHeight;
  if(!w||!h)return;
  const before=width;
  height=clamp(4.25/Math.sqrt(w/h),2.74,4.52);width=height*w/h;
  if(before&&before!==width){
   const factor=Math.min(5.2,width*.84)/Math.min(5.2,before*.84);
   for(const a of school.values()){a.x*=factor;a.until=0}
  }
  // Lift the bed above the action bar on wide phones. Ray picking uses
  // this same asymmetric frustum for food and furniture placement.
  const inset=Math.max(0,2.8-height*.76);
  camera.left=-width;camera.right=width;camera.top=height-inset;camera.bottom=-height-inset;
  density();
  project();
  if(before){if(before!==width)arrangement=null;sync()}
 }
 const observe=new ResizeObserver(resize);observe.observe(canvas);resize();
 const range=()=>Math.min(5.2,width*(h<410?.72:.84));
 let arrangement,focusId,pending=0;
 const visibleFish=[],leaders=new Map();
 let schoolScale,region;
 const distant=schoolModels(kit,renderer.cpu);
 let crowded=small||softwareDriver()||tank.fish.length>10,calmSince=0;
 function quality(f){
  const background=f.key!==focusId&&!meals.has(f.key);
  if(background&&crowded&&tank.fish.length>6&&!close)return 2;
  return small||background&&tank.fish.length>(detail?7:3)?1:0
 }
 // Retain a few recently viewed rigs when switching focus. Position,
 // hunger and schooling always belong to the live fish, never to the pool.
 const spare=new Map();
 function model(f,cheap){
  const key=[f.key,f.id,f.form,f.mark,f.rare,cheap].join('/');
  const cached=spare.get(key);
  if(cached){
   spare.delete(key);scene.add(cached.root);
   return cached
  }
  const rig=cheap===2?distant(scene,f):swimmer(cheap?kit:fine,scene,f,!!cheap,renderer.cpu);
  // Fish of the highest rank trail their own light. One draw call each.
  if(fishGrade(f.id)!==4||renderer.cpu)return {...rig,key,cheap,poseAt:0};
  const aura=fishAura(rig.root,{form:f.form,lite:!!cheap});
  return {...rig,aura,key,cheap,poseAt:0,dispose(){aura.geometry.dispose();aura.material.dispose();aura.removeFromParent();rig.dispose()}}
 }
 // Light bursts from a five-hued fish while it rolls once around its length.
 const showTime=1.7;
 function celebrate(a){
  if(!a||fishGrade(a.f.id)!==4||elapsed-(a.showAt??-9)<showTime)return;
  a.showAt=elapsed;a.until=Math.min(a.until,elapsed)
 }
 // They also come to a finger that is drawn through the water.
 function beckon(x,y){
  const p=locate(x,y);let i=0;
  for(const a of visibleFish){
   if(fishGrade(a.f.id)!==4||meals.has(a.f.key)||a.fall!==undefined)continue;
   const lane=i++?.62:0;
   a.tx=clamp(p.x+lane*Math.cos(i*2.4),-range(),range());
   a.ty=clamp(p.y+lane*Math.sin(i*2.4),-1.6,1.8);a.tz=1.2;
   a.until=a.greetUntil=a.chaseUntil=elapsed+1.1
  }
 }
 function release({root,animate,dispose,aura,key,cheap}){
  root.removeFromParent();
  spare.get(key)?.dispose();
  spare.set(key,{root,animate,dispose,aura,key,cheap,poseAt:0});
  if(spare.size>4){
   const [id,old]=spare.entries().next().value;
   spare.delete(id);old.dispose()
  }
 }
 function select(id,show=true){
  marked=show;panX=panY=undefined;
  if(canvas.dataset.marked!==String(marked))canvas.dataset.marked=String(marked);
  focusOn(id)
 }
 // Resize the school now, then swap the detailed models in over the next
 // frames. A tap should not wait for two fish to be built.
 function focusOn(id){
  if(id===focusId)return;
  if(!school.has(id)){updateModels(id,true);return}
  focusId=id;canvas.dataset.focus=String(id);
  for(const a of school.values())fit(a);
  pending=pending||1
 }
 function fit({f,root}){
  root.scale.setScalar((.81+.073*level(f)+f.form*.054)*(f.id===9||f.id===28?.9:f.id===24?1.2:f.id===25?1.32:fishGrade(f.id)===4?1.27:1)*schoolScale*(focusId===f.key?1.16:1))
 }
 function syncBed(){
  const changed=region!==tank.region;
  if(changed){
   region=tank.region;bed.region(region);
   seaLight.color.set([0xc8f4ff,0x86f7bf,0xe2baff,0x809efc,0xffcf99][region])
  }
  const furniture=JSON.stringify(tank.decor);
  const moved=furniture!==arrangement;
  if(moved){bed.furnish(tank.decor,reach());arrangement=furniture}
  if(changed||moved)renderer.setStatic?.(...bed.stable)
 }
 function sync(id=events.selected()){
  if(bed)syncBed();
  const live=new Set(tank.fish);
  for(const [key,a] of school)if(!live.has(a.f)||a.form!==a.f.form){a.dispose();school.delete(key)}
  // Allow more water between large adults in a narrow portrait tank.
  const densityFactor=w<h?1.96-.44*clamp((tank.fish.length-6)/14,0,1):h<400?2.04:2.32;
  schoolScale=Math.min(1.11,densityFactor/Math.sqrt(tank.fish.length));
  updateModels(id,true)
 }
 // Filling a school over several frames does not change the water, decor,
 // or fish data. Only build missing rigs or change their level of detail.
 function updateModels(id,refresh=false){
  let budget=school.size?(small?1:2):0,regroup=refresh;
  pending=0;
  if(id!==focusId){focusId=id;canvas.dataset.focus=String(id)}
  // The chosen or fed fish comes first. The others wait for the next frame.
  const needsRig=f=>school.get(f.key)?.cheap!==quality(f);
  const priority=tank.fish.find(f=>f.key===focusId&&needsRig(f))||
   tank.fish.find(f=>meals.has(f.key)&&needsRig(f));
  // Reserve one slot for the leading fish. A flurry of taps still records
  // every meal immediately, but does not rebuild several rigs in one frame.
  if(priority)budget=Math.max(0,budget-1);
  tank.fish.forEach((f,i)=>{
   let a=school.get(f.key);
   const cheap=quality(f);
   if(!refresh&&a?.cheap===cheap)return;
   if(a&&cheap!==a.cheap&&(f===priority||budget-- > 0)){
    release(a);
    Object.assign(a,model(f,cheap));
    a.root.position.set(a.x,a.y,a.z)
   }
   if(a&&cheap!==a.cheap)pending++;
   if(!a){
    if(f!==priority&&budget-- <= 0){pending++;return}
    // Spread a large school across the water from its very first frame.
    // The earlier single ellipse stacked neighbours before steering settled.
    const radius=tank.fish.length>6?Math.sqrt(i/(tank.fish.length-1)):1;
    a={...model(f,cheap),f,form:f.form,x:i?range()*.94*radius*Math.cos(2.4*i):0,
     y:i?1.53*radius*Math.sin(2.4*i):.25,z:Math.sin(i)*1.2,
     nature:nature(f),poseAt:0,dx:.28,dy:0,dz:0,turn:0,until:0,phase:Math.random()*23};
    const bought=arrivals.indexOf(f.key);
    if(bought>=0){
     arrivals.splice(bought,1);
     // Start just above the glass, facing down, and fall in from there.
     if(!reduced.matches)Object.assign(a,{fall:0,x:(Math.random()-.5)*range()*.7,y:camera.top+1.3,z:.9,dx:.2,dy:-1.5,dz:0,turn:Math.random()<.5?0:Math.PI})
    }
    a.root.position.set(a.x,a.y,a.z);school.set(f.key,a);regroup=true
   }
   a.root.visible=f.key!==tank.dive?.key;
   fit(a)
  });
  if(regroup){
   nextSteer=0;
   leaders.clear();visibleFish.length=0;
   for(const a of school.values()){
    if(a.root.visible)visibleFish.push(a);
    a.leader=leaders.get(a.f.id);
    if(!a.leader&&a.root.visible)leaders.set(a.f.id,a)
   }
  }
  if(!!pending!==canvas.hasAttribute('aria-busy')){
   if(pending)canvas.setAttribute('aria-busy','true');else canvas.removeAttribute('aria-busy')
  }
 }
 sync();
 function locate(x,y){
  const r=canvas.getBoundingClientRect();
  ray.setFromCamera({x:2*(x-r.left)/w-1,y:1-2*(y-r.top)/h},camera);
  ray.ray.at(20,point);return point
 }
 function drop(v){
  if(events.readOnly||events.watching?.()||events.placing()||events.paused())return;
  const now=serverNow();
  const selected=marked?school.get(focusId):null;
  const target=selected&&!wait(selected.f,now)?selected:null;
  let best=Infinity,pick;
  for(const a of visibleFish){
   if(wait(a.f,now)||target&&a!==target)continue;
   const d=Math.hypot(v.x-a.x,v.y-a.y,v.z-a.z);
   if(d<best){best=d;pick=a}
  }
  // An early tap may precede the hungry fish's first frame. Promote
  // just that fish instead of dropping the tap or creating every model.
  if(!pick&&!target&&pending&&tank.dirt<filtration(tank)){
   const next=tank.fish.find(f=>f.key!==tank.dive?.key&&!wait(f,now));
   if(next){updateModels(next.key,true);pick=school.get(next.key)}
  }
  if(!pick||tank.dirt>=filtration(tank)){events.blocked(target?.f);return}
  if(events.dropped(pick.f,now)===false)return;
  // One transaction per tap. Feeding another fish must not wait for
  // the previous animation, and the saved meal survives immediate exit.
  const el=pellets.pop()||document.createElement('i');el.className='reefPellet';
  const position=v.clone();position.x=clamp(v.x,-range(),range());
  canvas.parentNode.append(el);projectMarker(el,position);
  meals.set(pick.f.key,{el,position,y:v.y,started:performance.now()});
  if(pick.cheap===2)pending=1
 }
 if(!events.readOnly)canvas.onkeydown=e=>{
  events.glass?.key(e);
  if(e.repeat||!['Enter',' '].includes(e.key))return;
  e.preventDefault();
  const box=canvas.getBoundingClientRect();
  drop(locate(box.left+w*.5,box.top+h*.32))
 };
 function tap(x,y){
  const p=locate(x,y);
  if(events.placing()){
   // A tap chooses the column. The depth selector keeps every row reachable
   // even on narrow phones, with the camera held at the same angle.
   events.place(clamp(p.x/reach(),-1,1));return
  }
  if(!events.readOnly&&!events.watching?.()){drop(p);return}
  local.copy(p).project(camera);
  let nearest=null,distance=Infinity;
  for(const a of school.values()){
   if(!a.root.visible)continue;
   screen.copy(a.root.position).project(camera);
   const d=Math.hypot((local.x-screen.x)*w*.5,(local.y-screen.y)*h*.68);
   if(d<Math.max(26,h*.32*a.root.scale.x*zoom/height)&&d<distance){distance=d;nearest=a}
  }
  if(nearest){
   select(nearest.f.key,nearest.f.key!==focusId||!marked||fishGrade(nearest.f.id)===4);
   celebrate(nearest);
   events.select(nearest.f,marked);return
  }
  // Guests can call a fish without changing the owner's tank.
  const a=school.get(focusId);
  if(!a?.root.visible||meals.size)return;
  a.tx=clamp(p.x,-range(),range());
  a.ty=clamp(p.y,-1.2,1.35);
  a.tz=1.35;a.until=a.greetUntil=elapsed+2.6
 }
 const pointers=new Map();
 let drag,pinch;
 const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 function advanceZoom(value){
  zoom=value;project();
  // The school changes model on the way in at 1.42 and on the way out at 1.28.
  // Fingers resting near one limit would rebuild it again and again.
  const next=close?zoom>1.28:zoom>=1.42;
  if(next!==close){close=next;pending=1}
 }
 function magnify(v,direct=false){
  const next=clamp(v,.76,1.95);
  if(next<=1)panX=panY=undefined;
  if(next===targetZoom)return;
  targetZoom=next;
  if(direct||reduced.matches)advanceZoom(targetZoom);
  events.zoom?.(targetZoom)
 }
 canvas.onpointerdown=e=>{
  if(e.button!==0||pointers.size>=2)return;
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pointers.size===1&&e.isPrimary)drag={wipe:events.glass?.start(e,zoom>1),id:e.pointerId,x:e.clientX,y:e.clientY,cx:camera.position.x,cy:camera.position.y-20*depth};
  else{events.glass?.cancel();drag=null;pinch=pointers.size===2?span()/zoom:0}
 };
 canvas.onpointermove=e=>{
  const v=pointers.get(e.pointerId);if(!v)return;
  v.x=e.clientX;v.y=e.clientY;
  if(pointers.size>1){if(pinch)magnify(span()/pinch,true);return}
  if(!drag)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(Math.hypot(dx,dy)>7)drag.moved=true;
  if(drag.wipe&&drag.moved){events.glass.move(e);return}
  if(drag.moved&&zoom>1&&!events.placing()){
   const span=1-1/zoom;
   panX=clamp(drag.cx-2*width*dx/(zoom*w),-width*span,width*span);
   panY=clamp(drag.cy+2*height*dy/(zoom*h),-height*span,height*span)
  }else if(drag.moved&&!events.placing())beckon(e.clientX,e.clientY);
 };
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!pointers.delete(e.pointerId))return;
  if(e.type==='pointerup'&&drag?.id===e.pointerId){
   if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<=7){
    events.glass?.cancel();tap(e.clientX,e.clientY)
   }else if(drag.wipe)events.glass.finish(e)
  }else events.glass?.cancel();
  drag=null
 };
 canvas.onwheel=e=>{e.preventDefault();magnify(targetZoom-e.deltaY*.0015)};
 // Apply equal and opposite separation to each pair once. The fish
 // chasing a meal ignores its share, but still deflects the others.
 function steer(){
  for(const a of visibleFish)a.pushX=a.pushY=a.pushZ=0;
  const strength=school.size>10?4.55:3.2;
  for(let i=1;i<visibleFish.length;i++){
   const a=visibleFish[i];
   for(let j=0;j<i;j++){
    const b=visibleFish[j],x=a.x-b.x;
    const gap=(a.f.id===9||a.f.id===28||b.f.id===9||b.f.id===28?2.46:a.f.key===focusId||b.f.key===focusId?2.32:1.93)*(a.root.scale.x+b.root.scale.x)**2*.25;
    if(x*x>=Math.max(gap,1.2))continue;
    const y=a.y-b.y,z=a.z-b.z,up=y*vertical-z*depth;
    const repel=Math.max(0,gap-x*x-up*up*1.62)*strength;
    const push=Math.max(0,1.2-x*x-y*y*1.8-z*z*.29)*1.5;
    if(!push&&!repel)continue;
    const dx=x*(repel+push),dy=up*repel+y*push,dz=z*push*.57;
    a.pushX+=dx;a.pushY+=dy;a.pushZ+=dz;
    b.pushX-=dx;b.pushY-=dy;b.pushZ-=dz
   }
  }
 }
 function projectMarker(el,position){
  screen.copy(position).project(camera);
  el.style.transform='translate3d('+((1+screen.x)*w/2)+'px,'+((1-screen.y)*h/2)+'px,0)'
 }
 // A single pair of glints travels around the school. Reuse the marker
 // and the existing projection instead of adding a particle draw per fish.
 let shine,shining,nextShine=0,shineIndex=0;
 function sparkle(){
  if(events.readOnly)return;
  if(meals.size||reduced.matches||!visibleFish.length){
   if(shine)shine.hidden=true;
   shining=null;return
  }
  if(elapsed>=nextShine){
   nextShine=elapsed+1.6;
   shining=visibleFish[shineIndex++%visibleFish.length];
   if(!shine){
    shine=document.createElement('i');shine.className='reefTwinkle';
    canvas.parentNode.append(shine)
   }
   shine.hidden=false;
   shine.style.color=shining.f.rare?'#ffcf42':shining.f.id%2?'#95f7ff':'#ffcbea'
  }
  if(!shining)return;
  const life=nextShine-elapsed-1;
  if(life<=0||!shining.root.visible||!shining.root.parent){shine.hidden=true;shining=null;return}
  local.copy(shining.root.position);
  local.y+=.29*shining.root.scale.x;
  projectMarker(shine,local);
  shine.style.setProperty('--pulse',Math.sin(Math.PI*life/.6))
 }
 // Pooled thought-bubbles for the hungriest visible fish (up to 3 at once).
 const hungryMarks=[];
 function showHunger(cinema){
  const hide=events.readOnly||meals.size||cinema||events.placing();
  const needy=hide?[]:visibleFish
   .filter(a=>a.tired||a.hunger>=60)
   .sort((a,b)=>(Number(b.tired)-Number(a.tired))||(b.hunger-a.hunger))
   .slice(0,3);
  for(let i=0;i<needy.length;i++){
   const a=needy[i];
   let el=hungryMarks[i];
   if(!el){
    el=document.createElement('span');
    el.className='reefHungry';
    el.setAttribute('aria-hidden','true');
    el.innerHTML='<span class="resource r-feed"><i></i></span><b>!</b>';
    canvas.parentNode.append(el);
    hungryMarks.push(el)
   }
   el.hidden=false;
   el.classList.toggle('urgent',!!a.tired);
   local.copy(a.root.position);
   local.y+=.52*a.root.scale.x;
   projectMarker(el,local)
  }
  for(let i=needy.length;i<hungryMarks.length;i++)hungryMarks[i].hidden=true
 }
 function recycle(dot){
  dot.el.remove();
  if(pellets.length<8){dot.el.removeAttribute('style');pellets.push(dot.el)}
 }
 function finishMeal(){
  if(!meals.size)return;
  for(const dot of meals.values())recycle(dot);
  meals.clear();pending=1;events.eaten()
 }
 function removeMeal(key,dot){
  recycle(dot);meals.delete(key);
  if(!meals.size){pending=1;events.eaten()}
 }
 // Gravity until the fish breaks the surface, then the water brakes it.
 // It joins the school once it has slowed down.
 function plunge(a,dt,upper){
  const surface=upper+.25;
  if(!a.splashed&&a.y<=surface){
   a.splashed=true;
   const el=document.createElement('i');el.className='reefSplash';
   canvas.parentNode.append(el);local.set(a.x,surface,a.z);projectMarker(el,local);
   el.onanimationend=()=>el.remove()
  }
  a.fall+=dt;
  a.dy+=a.splashed?(-.35-a.dy)*Math.min(1,dt*3.1):-15*dt;
  a.y+=a.dy*dt;a.x+=a.dx*dt;a.phase+=dt*(a.splashed?7:11);
  a.root.rotation.set(0,a.turn,clamp(a.dy*.16,-1.15,0),'YXZ');
  a.animate(a.phase,1);
  if(a.splashed&&a.dy>-.75||a.fall>3){a.fall=undefined;a.until=0}
 }
 function swim(a,dt,now,limit,lower,upper,edge){
  if(a.fall!==undefined&&!meals.has(a.f.key)){plunge(a,dt,upper);return}
  const dot=meals.get(a.f.key),hunting=!!dot,featured=a.f.key===focusId;
  const hungry=a.tired||a.hunger>=60;
  if(elapsed>=a.until||!hunting&&(a.tx-a.x)**2+(a.ty-a.y)**2+(a.tz-a.z)**2<.48**2){
   // Hold waypoints >2x longer and keep cruising forward until near a wall,
   // cutting pointless mid-tank turns by well over 50%.
   a.until=elapsed+(a.nature===0?4.5:7.0)+Math.random()*5.2;
   const heading=Math.abs(a.dx)>.05?Math.sign(a.dx):(Math.cos(a.turn)>=0?1:-1);
   const atWall=heading*a.x>limit*.55;
   const dir=atWall?-heading:(Math.random()<.14?-heading:heading);
   const step=(.45+Math.random()*.72)*limit;
   a.tx=clamp(a.x+dir*step,-limit,limit);
   a.ty=hungry
    ?clamp(.35+Math.random()*Math.min(1.15,height*.35),-1.2,Math.min(1.75,height*.5))
    :Math.random()*Math.min(3.4,height*1.04)-Math.min(1.65,height*.5);
   a.tz=Math.random()*2.8-1.4;
   if(!hungry&&a.nature===1){a.ty=a.ty*.55-.55;a.tz=-Math.abs(a.tz)}
   if(!hungry&&a.nature===1&&tank.decor.length&&Math.random()<.22){
    const shelter=tank.decor[a.f.key%tank.decor.length];
    a.tx=shelter.x*reach();a.ty=-1.35;a.tz=shelter.z
   }
  }
  const aim=dot?.position;
  let dx=(hunting?aim.x:a.tx)-a.x,dy=(hunting?aim.y:a.ty+Math.sin(elapsed*(hungry?1.35:.72)+a.phase*.22)*(hungry?.12:.16))-a.y,dz=(hunting?aim.z:a.tz)-a.z;
  if(!hunting&&!(a.greetUntil>elapsed)&&a.leader&&!meals.has(a.leader.f.key)){
   // Followers keep a staggered lane instead of converging on one point.
   const b=a.leader,pull=a.f.meals<3?.85:a.nature===2?.72:.46;
   const gap=(a.root.scale.x+b.root.scale.x)*.88;
   const lane=(a.f.key%2?1:-1)*gap*.56;
   // Look ahead into a turn, keeping a little space for the leader.
   const lead=clamp(b.dx*.32,-gap*.62,gap*.62);
   dx+=(clamp(b.x+lead-Math.cos(b.turn)*gap,-limit,limit)-a.x-dx)*pull;
   dy+=(clamp(b.y+lane,-1.85,1.95)-a.y-dy)*pull;
   dz+=(b.z-lane-a.z-dz)*pull
  }
  const distance=Math.hypot(dx,dy,dz);
  if(dot&&distance<.39&&(now-dot.started)/1000>.24){
   a.until=0;removeMeal(a.f.key,dot);celebrate(a)
  }
  const sprint=5.2;
  const cruise=reduced.matches?.16:a.nature===0?1.04:a.nature===1?.58:.86;
  const mood=a.tired?.46:hungry?.7:1;
  const speed=hunting?Math.min(sprint,distance*4.2):a.chaseUntil>elapsed?Math.min(3.4,distance*2.6):mood*Math.min(cruise,Math.max(cruise*.42,distance*.68));
  const factor=speed/Math.max(.01,distance);
  dx*=factor;dy*=factor;dz*=factor;
  if(!hunting){dx+=a.pushX*.65;dy+=a.pushY*.65;dz+=a.pushZ*.65}
  const mix=Math.min(1,dt*(hunting?8.5:a.chaseUntil>elapsed?4.2:1.15));
  a.dx+=(dx-a.dx)*mix;a.dy+=(dy-a.dy)*mix;a.dz+=(dz-a.dz)*mix;
  if(!hunting){
   a.dz+=clamp(-a.z+clamp(a.z,-1.85,1.85),-1,1)*dt*7;
   a.dx+=clamp(-a.x+clamp(a.x,-limit,limit),-1,1)*dt*7;
   a.dy+=clamp(-a.y+clamp(a.y,-1.95,2.1),-1,1)*dt*7
  }
  a.x+=a.dx*dt;a.y+=a.dy*dt;a.z+=a.dz*dt;
  // Keep the centre of each fish inside the visible swimming band. Use
  // projected height so deep swimmers don't disappear behind the toolbar.
  if(!hunting&&!events.readOnly){
   const y=a.y*vertical-a.z*depth;
   const bound=clamp(y,lower,upper);
   if(bound!==y){a.y+=(bound-y)/vertical;a.dy*=.5}
   a.x=clamp(a.x,-edge,edge)
  }
  if(hunting||Math.hypot(a.dx,a.dz)>.08){
   const angle=Math.atan2(-a.dz*.48,a.dx);
   a.turn+=Math.atan2(Math.sin(angle-a.turn),Math.cos(angle-a.turn))*Math.min(1,dt*(hunting?7:1.9));
  }
  const droop=!hunting&&a.tired?-.16+.05*Math.sin(elapsed*2.4+a.phase):!hunting&&hungry?.09*Math.sin(elapsed*2.1+a.phase):0;
  let roll=0;
  if(a.aura){
   // One of them shows off now and then without being asked.
   if(!reduced.matches&&elapsed>(a.nextShow??=elapsed+6+a.f.key%5*4)){a.nextShow=elapsed+18+Math.random()*16;celebrate(a)}
   const p=reduced.matches?1:clamp((elapsed-(a.showAt??-9))/showTime,0,1);
   a.aura.burst(p);
   roll=p<1?Math.PI*2*p*p*(3-2*p):0
  }
  a.root.rotation.set(a.f.id===9||a.f.id===28?.88+.14*Math.cos(a.phase):roll,a.turn,clamp(a.dy*.35+droop,-.42,.42),'YXZ');
  a.phase+=dt*(.9+speed);
  const margin=1.8*a.root.scale.x;
  const screenY=(a.y-camera.position.y)*vertical-(a.z-camera.position.z)*depth;
  const near=Math.abs(a.x-camera.position.x)<width/zoom+margin&&Math.abs(screenY-(camera.top+camera.bottom)*.5)<height/zoom+margin;
  if(hunting||near&&(featured||elapsed>=a.poseAt)){
   a.animate(a.phase,Math.min(1,speed*(a.tired?.65:1)));
   const far=a.z<-.35||Math.abs(a.x-camera.position.x)>width*.7/zoom;
   const skip=!featured&&!hunting&&(school.size>6||small||crowded)&&!close;
   const delay=far?(renderer.cpu?.20:crowded||pacing.scale<.85?.14:.075):crowded&&(renderer.cpu||pacing.fps<=30)?.055:0;
   a.poseAt=elapsed+(skip?delay:0)
  }
 }
 // Soft projected separation supplements the 3D steering on small screens.
 // A meal stays locked to the intended fish; the others pass around it.
 function separate(dt){
  const min=Math.min(1,86*height/(h*zoom)),strength=Math.min(.52,18*dt);
  for(let i=1;i<visibleFish.length;i++){
   const a=visibleFish[i];
   for(let j=0;j<i;j++){
    const b=visibleFish[j];
    let x=a.x-b.x;
    if(Math.abs(x)>=min)continue;
    let y=(a.y-b.y)*vertical-(a.z-b.z)*depth;
    const d=x*x+y*y;
    if(d>=min*min)continue;
    if(d<.000001){x=.002;y=.001}
    const fraction=(min/Math.max(.002,Math.sqrt(d))-1)*strength;
    x*=fraction;y*=fraction/vertical;
    if(!meals.has(a.f.key)&&a.fall===undefined){a.x+=x;a.y+=y}
    if(!meals.has(b.f.key)&&b.fall===undefined){b.x-=x;b.y-=y}
   }
  }
 }
 function frame(now){
  // The book owns its timers. Sleep completely until its close event.
  if(events.paused()){clock=null;raf=null;return}
  raf=requestAnimationFrame(frame);
  if(document.hidden||!canvas.isConnected||!w||!h)return;
  if(now>nextHUD){
   nextHUD=now+500;events.hud();
   const stamp=serverNow();for(const a of school.values()){a.tired=weak(a.f,stamp);a.hunger=condition(tank,a.f,stamp).hunger}
  }
  // Use sustained pressure, not one slow touch, to switch the school.
  // Recover gradually and leave the selected or feeding fish articulated.
  if(!small&&!reduced.matches){
   if(pacing.scale<=.75||pacing.fps<=30){
    calmSince=0;
    if(!crowded){crowded=true;pending=1}
   }else if(crowded&&pacing.scale===1){
    calmSince||=now;
    if(now-calmSince>4000){crowded=false;calmSince=0;pending=1}
   }else calmSince=0
  }
  if(!meals.size&&gate.busy(small&&!pending?1:2))return;
  const addingBed=submitted&&!bed;
  if(addingBed){bed=reef(kit,scene,!detail,renderer.cpu);syncBed();
   // Start on hidden materials too, such as the ring around a chosen fish.
   renderer.compile?.(scene,camera)
  }
  const filling=!!clock&&pending&&!addingBed;
  const active=reduced.matches&&!meals.size?quiet:pacing;
  if(clock!==active){clock=active;clock.reset()}
  const dt=clock.due(now);
  if(!dt)return;
  // Never prepare models on callbacks that won't submit a frame.
  if(filling)updateModels(focusId);
  if(zoom!==targetZoom){
   const next=zoom+(targetZoom-zoom)*(1-Math.exp(-16*dt));
   advanceZoom(Math.abs(next-targetZoom)<.002?targetZoom:next)
  }
  elapsed+=dt;
  const nextScale=active===quiet?1:pacing.scale;
  if(scale!==nextScale){
   scale=nextScale;
   density()
  }
  for(const [key,dot] of meals){
   const age=Math.max(0,(now-dot.started)/1000);
   if(age>=2.5){
    removeMeal(key,dot)
   }else{
    dot.position.y=clamp(dot.y-age*.62,-1.8,1.7);
    projectMarker(dot.el,dot.position)
   }
  }
  const cinema=events.cinema?.(),band=cinema?fullBand:h<410?wideBand:tallBand;
  const inset=(camera.top+camera.bottom)/2,limit=range(),edge=width*(h<410?.74:.88);
  const lower=inset+height*(1-2*band[1]),upper=inset+height*(1-2*band[0]);
  // A slower steering tick can reuse accelerations between draws, but
  // always resample for a meal or a new school before moving its first fish.
  if(meals.size||elapsed>=nextSteer){
   steer();nextSteer=elapsed+(crowded||visibleFish.length>8?1/24:0)
  }
  for(const a of visibleFish)swim(a,dt,now,limit,lower,upper,edge);
  if(visibleFish.length>8)separate(dt);
  for(const a of visibleFish)a.root.position.set(a.x,a.y,a.z);
  const chosen=school.get(focusId);
  focus.visible=marked&&!!chosen?.root.visible&&!events.placing()&&!cinema;
  if(focus.visible){
   const size=chosen.root.scale.x;
   focus.position.copy(chosen.root.position);
   focus.position.z-=.14;focus.scale.setScalar(size*(1+.024*Math.sin(elapsed*3)));
  }
  const follow=focus.visible&&zoom>1&&!meals.size;
  const k=Math.min(1,dt*4.5),pan=1-1/zoom;
  const px=panX??(follow?chosen.x*pan:0),py=panY??(follow?chosen.y*pan:0);
  if(!meals.size){
   camera.position.x+=(px-camera.position.x)*k;
   camera.position.y+=(20*depth+py-camera.position.y)*k
  }
  // Subtle moving sunlight uses the existing light, with no extra render pass.
  const lightTime=reduced.matches?0:elapsed;
  auraTime.value=lightTime;
  sun.intensity=2+.085*Math.sin(lightTime*.93);
  sun.position.x=4+.65*Math.sin(lightTime*.51);
  sparkle();showHunger(cinema);bed?.animate(lightTime);surface?.update(lightTime,w/h,tank);
  renderer.render(scene,camera);gate.submitted();present(canvas,now);submitted=true
 }
 raf=requestAnimationFrame(frame);
 return {sync,select,focusOn,finishMeal,zoom(delta){magnify(delta?targetZoom+delta:1)},
  resume(){if(raf===null)raf=requestAnimationFrame(frame)},
  stop(){
   cancelAnimationFrame(raf);observe.disconnect();surface?.dispose();gate.reset();
   canvas.onkeydown=canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=canvas.onwheel=null;
   pointers.clear();
   shine?.remove();for(const el of hungryMarks)el.remove();hungryMarks.length=0;
   for(const el of canvas.parentNode?.querySelectorAll('.reefSplash')||[])el.remove();
   for(const dot of meals.values())dot.el.remove();meals.clear();
   for(const a of school.values())a.dispose();
   for(const a of spare.values())a.dispose();
   spare.clear();school.clear();
   forgetShapes(kit);forgetShapes(fine);
   kit.dispose(scene);if(fine!==kit)fine.dispose(new T.Group());
   if(surfaceLease)surfaceLease.release();else{renderer.dispose();renderer.forceContextLoss()}
  }}
}
