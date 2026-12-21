import {frameGate} from './scene-surface.js?v=e7161ecd0560';
import {present} from './frame-meter.js?v=e7161ecd0560';
import * as T from './three.module.min.js?v=e7161ecd0560';
import {studio,group} from './models.js?v=e7161ecd0560';
import {rendererFor,constrained,softwareDriver} from './render.js?v=e7161ecd0560';
import {frameBudget} from './frame-budget.js?v=e7161ecd0560';
import {swimmer,reef,schoolModels} from './reef-models.js?v=e7161ecd0560';
import {level,wait,nature,filtration,weak} from './aquarium.js?v=e7161ecd0560';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// The painted far reef sits behind a refracting water layer. All foreground
// scenery, food and animals share the same camera and depth buffer.
function water(scene){
 const image=new T.TextureLoader().load('art/lagoon.webp');
 image.colorSpace=T.SRGBColorSpace;
 const uniforms={map:{value:image},clock:{value:0},aspect:{value:1},tint:{value:new T.Color()}};
 const palettes=[0xffffff,0x87ffdc,0xe1abff,0x899bf7,0xffcc94].map(t=>new T.Color(t));
 const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:'varying vec2 tc;void main(){tc=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`uniform float clock,aspect;uniform sampler2D map;uniform vec3 tint;varying vec2 tc;
   void main(){
    vec2 p=tc-.5; p*=vec2(min(aspect,1.),min(1./aspect,1.))*.88;
    float phase=clock+p.y*19.;
    p.x+=.002*sin(phase+p.x*24.)+.002*cos(clock*1.5+p.y*26.);
    p.y+=.0018*cos(p.x*19.-phase);
    float ray=pow(max(0.,sin(37.*p.x+9.*p.y+.55*sin(phase*.24+p.x*14.))),8.)*.12;
    float caustic=sin(p.x*47.+phase)*cos(p.y*56.+p.x*10.-clock*.6);
    ray+=.075*smoothstep(.62,1.,caustic);
    vec3 reef=texture2D(map,p+.5).rgb;
    float glow=smoothstep(.33,1.,tc.y)*(.7+.3*sin(9.*tc.x+clock*.27));
    reef=mix(reef,vec3(.24,1.,.92),glow*.31);
    reef=mix(reef,vec3(.02,.12,.37),.32*(1.-tc.y));
    gl_FragColor=vec4((reef*.62+vec3(.38,.92,1.)*ray*tc.y)*tint,1.);
    #include <colorspace_fragment>
   }`
 }));
 sheet.frustumCulled=false;sheet.renderOrder=-100;
 scene.add(sheet);
 return {update(t,aspect,tank){
  uniforms.clock.value=t;uniforms.aspect.value=aspect/(image.image?image.image.width/image.image.height:1);
  uniforms.tint.value.set([0xffffff,0xffccb0,0x8d8fe4][tank.theme]).multiply(palettes[tank.region])
 },dispose:()=>image.dispose()}
}

export function reefScene(canvas,tank,events,surfaceLease){
 const renderer=surfaceLease?.acquire(225000)??rendererFor(canvas,true,{antialias:!constrained(),pixelLimit:225000});
 const gate=frameGate(renderer);
 const small=constrained()||renderer.cpu;
 if(!events.readOnly)canvas.classList.toggle('budgetCanvas',!!small);
 // Reserve high density meshes for close-ups. Device presets alone cannot
 // predict an expensive aquarium on a small device or a software GL driver.
 const detail=!small&&Math.min(canvas.clientWidth,canvas.clientHeight)>=640;
 const kit=studio({compact:true,distant:true}),fine=small?kit:studio({compact:!detail});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.05,70);
 const seaLight=new T.HemisphereLight(0xc8f4ff,0x97b9e5,1.59);
 const sun=new T.DirectionalLight(0xfffade,2);
 sun.position.set(4,7,5);scene.add(sun,seaLight);
 // Small screens use the existing painted, biome-tinted background.
 // Avoid a second full-screen texture upload and refraction pass there.
 const surface=small?null:water(scene),bed=reef(kit,scene,!detail);
 const focus=group(scene);
 // Feeding remembers its target even when the player hides the highlight.
 let marked=false,panX,panY;
 const halo=kit.mesh(focus,kit.geo('halo',()=>new T.RingGeometry(.965,1,64)),new T.MeshBasicMaterial({
  color:0xbffff9,transparent:true,opacity:.67,depthWrite:false
 }),0,0,0);
 halo.scale.set(.85,.52,1);
 const shadow=kit.shade(scene,0,-2.24,0,1.3,.7);
 const screen=new T.Vector3(),local=new T.Vector3();
 const school=new Map(),food=group(scene),ray=new T.Raycaster(),point=new T.Vector3();
 for(let i=0;i<6;i++)kit.ball(food,Math.sin(i*4)*.118,Math.cos(i*3)*.085,i*.023,.044,.043,.05,i%2?0xffe180:0xff8446,7);
 kit.batch(food);food.visible=false;
 const vertical=Math.cos(.11),depth=Math.sin(.11);
 const reach=()=>Math.min(4.8,width*.78);
 let w,h,width,height,zoom=1,targetZoom=1,elapsed=0,raf,meal=null,nextHUD=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Start software GL below native resolution. The frame budget restores
 // pixels after sustained headroom. UI and touch coordinates stay native.
 const initialScale=!renderer.cpu&&softwareDriver()?.75:1;
 const pacing=frameBudget({initialScale,floor:.625,emergencyFloor:Math.min(innerWidth,innerHeight)<400?.625:.5});
 let scale=initialScale;
 const quiet=frameBudget({software:80});
 let clock,band;
 const fullBand=[.1,.9],wideBand=[.29,.625],tallBand=[.24,.75];
 camera.position.set(0,20*depth,20*vertical);
 camera.lookAt(0,0,0);
 function project(){
  camera.zoom=zoom;
  camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function density(){
  if(renderer.cpu){renderer.setSize(w,h,false,scale);return}
  const budget=small?400000:detail?1440000:880000;
  renderer.setDrawingBufferSize(w,h,Math.min(devicePixelRatio,small?1:2,Math.sqrt(budget/(w*h)))*scale)
 }
 function resize(){
  if(w===canvas.clientWidth&&h===canvas.clientHeight)return;
  w=canvas.clientWidth;h=canvas.clientHeight;
  if(!w||!h)return;
  const before=width;
  height=clamp(4.25/Math.sqrt(w/h),2.74,4.52);width=height*w/h;
  if(before&&before!==width){
   const factor=Math.min(4.85,width*.68)/Math.min(4.85,before*.68);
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
 const range=()=>Math.min(4.85,width*(h<410?.55:.68));
 let arrangement,focusId,pending=0;
 const visibleFish=[],leaders=new Map();
 let schoolScale,region;
 const distant=schoolModels(kit,renderer.cpu);
 let crowded=small,calmSince=0;
 function quality(f){
  const background=f.key!==focusId&&meal?.a?.f!==f;
  if(background&&crowded&&tank.fish.length>6&&zoom<1.42)return 2;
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
  return {...rig,key,cheap,poseAt:0}
 }
 function release({root,animate,dispose,key,cheap}){
  root.removeFromParent();
  spare.get(key)?.dispose();
  spare.set(key,{root,animate,dispose,key,cheap,poseAt:0});
  if(spare.size>4){
   const [id,old]=spare.entries().next().value;
   spare.delete(id);old.dispose()
  }
 }
 function select(id,show=true){
  marked=show;panX=panY=undefined;
  if(canvas.dataset.marked!==String(marked))canvas.dataset.marked=String(marked);
  if(id!==focusId)updateModels(id,true)
 }
 function sync(id=events.selected()){
  const changed=region!==tank.region;
  if(changed){
   region=tank.region;bed.region(region);
   seaLight.color.set([0xc8f4ff,0x86f7bf,0xe2baff,0x809efc,0xffcf99][region])
  }
  const furniture=JSON.stringify(tank.decor);
  const moved=furniture!==arrangement;
  if(moved){bed.furnish(tank.decor,reach());arrangement=furniture}
  if(changed||moved)renderer.setStatic?.(...bed.stable);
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
  tank.fish.forEach((f,i)=>{
   let a=school.get(f.key);
   const cheap=quality(f);
   if(!refresh&&a?.cheap===cheap)return;
   if(a&&cheap!==a.cheap&&(f.key===focusId||a===meal?.a||budget-- > 0)){
    release(a);
    Object.assign(a,model(f,cheap));
    a.root.position.set(a.x,a.y,a.z)
   }
   if(a&&cheap!==a.cheap)pending++;
   if(!a){
    if(f.key!==focusId&&budget-- <= 0){pending++;return}
    // Spread a large school across the water from its very first frame.
    // The earlier single ellipse stacked neighbours before steering settled.
    const radius=tank.fish.length>6?Math.sqrt(i/(tank.fish.length-1)):1;
    a={...model(f,cheap),f,form:f.form,x:i?range()*.94*radius*Math.cos(2.4*i):0,
     y:i?1.53*radius*Math.sin(2.4*i):.25,z:Math.sin(i)*1.2,
     nature:nature(f),poseAt:0,dx:.28,dy:0,dz:0,turn:0,until:0,phase:Math.random()*23};
    a.root.position.set(a.x,a.y,a.z);school.set(f.key,a);regroup=true
   }
   a.root.visible=f.key!==tank.dive?.key;
   a.root.scale.setScalar((.81+.073*level(f)+f.form*.054)*(f.id===9||f.id===28?.9:f.id===24?1.2:f.id===25?1.32:1)*schoolScale*(focusId===f.key?1.16:1))
  });
  if(regroup){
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
  if(meal||events.readOnly||events.watching?.()||events.placing()||events.paused())return;
  const now=Date.now();
  if(events.spreading?.()){
   const count=events.scatter(now);
   if(!count)return;
   const spacing=Math.min(.86,.31*width/zoom),half=spacing*(count-1)/2;
   const center=clamp(v.x,camera.position.x-width*.75/zoom+half,camera.position.x+width*.75/zoom-half);
   const middle=new T.Vector3();
   ray.setFromCamera({x:0,y:0},camera);
   ray.ray.at(20,middle);
   const line=clamp(v.y,middle.y-height*.12/zoom,middle.y+height*.34/zoom);
   const dots=Array.from({length:count},(_,i)=>{
    const el=document.createElement('i');el.className='reefPellet';
    const y=line+(i%2?-.15:.15);
    const position=new T.Vector3(center-half+i*spacing,y,0);
    canvas.parentNode.append(el);
    return {position,el,y}
   });
   meal={dots,at:elapsed,left:count};
   drift(0);return
  }
  const target=marked?school.get(focusId):null;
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
  const start=v.clone(),end=v.clone();
  end.x=clamp(v.x,-range(),range());end.y=clamp(v.y-.95,-1.48,1.42);
  meal={a:pick,at:elapsed,start,end};
  if(pick.cheap===2)pending=1;
  food.position.copy(start);food.visible=true
 }
 if(!events.readOnly)canvas.onkeydown=e=>{
  events.glass?.key(e);
  if(e.repeat||!['Enter',' '].includes(e.key))return;
  e.preventDefault();
  const box=canvas.getBoundingClientRect();
  drop(locate(box.left+w*.5,box.top+h*.32))
 };
 function tap(x,y){
  if(meal)return;
  const p=locate(x,y);
  if(events.placing()){
   // A tap chooses the column. The depth selector keeps every row reachable
   // even on narrow phones, with the camera held at the same angle.
   events.place(clamp(p.x/reach(),-1,1));return
  }
  if(!events.watching?.()&&events.spreading?.()){drop(p);return}
  local.copy(p).project(camera);
  let nearest=null,distance=Infinity;
  for(const a of school.values()){
   if(!a.root.visible)continue;
   screen.copy(a.root.position).project(camera);
   const d=Math.hypot((local.x-screen.x)*w*.5,(local.y-screen.y)*h*.68);
   if(d<Math.max(26,h*.32*a.root.scale.x*zoom/height)&&d<distance){distance=d;nearest=a}
  }
  if(nearest){
   select(nearest.f.key,nearest.f.key!==focusId||!marked);
   events.select(nearest.f,marked);return
  }
  if(!events.readOnly&&!events.watching?.()){drop(p);return}
  // Guests can call a fish without changing the owner's tank.
  const a=school.get(focusId);
  if(!a?.root.visible||meal)return;
  a.tx=clamp(p.x,-range(),range());
  a.ty=clamp(p.y,-1.2,1.35);
  a.tz=1.35;a.until=a.greetUntil=elapsed+2.6
 }
 const pointers=new Map();
 let drag,pinch;
 const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)};
 function advanceZoom(value){
  const close=zoom>=1.42;
  zoom=value;project();
  if(close!==(zoom>=1.42))pending=1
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
  }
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
 let nextSteer=0;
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
  if(meal||reduced.matches||!visibleFish.length){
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
 function drift(age){
  for(const dot of meal.dots)if(dot.el){
   dot.position.y=dot.y-age*.39;
   projectMarker(dot.el,dot.position)
  }
 }
 function finishMeal(){
  if(!meal)return;
  const {a,dots}=meal;
  if(a)a.until=0;
  if(dots){
   for(const dot of dots)dot.el?.remove();
   for(const fish of visibleFish)fish.pellet=null
  }
  meal=null;pending=1;food.visible=false;events.eaten(a?.f)
 }
 // A pellet can attract multiple fish. Only the first one to reach it
 // consumes it. Others retarget on the next frame, until the food sinks.
 function chase(now){
  for(const a of visibleFish){
   a.pellet=null;
   if(wait(a.f,now))continue;
   let best=Infinity;
   for(const dot of meal.dots)if(dot.el){
    const p=dot.position,d=(p.x-a.x)**2+(p.y-a.y)**2+(p.z-a.z)**2;
    if(d<best){a.pellet=dot;best=d}
   }
  }
 }
 function swim(a,dt){
  const dot=a.pellet?.el?a.pellet:null,hunting=meal?.a===a||!!dot,featured=a.f.key===focusId;
  if(elapsed>=a.until){
   a.until=elapsed+(a.nature===0?1:2.8)+Math.random()*3.2;
   a.tx=(Math.random()*2-1)*range();a.ty=Math.random()*Math.min(3.05,height*.7)-Math.min(1.42,height*.37);a.tz=Math.random()*2.8-1.4;
   if(a.nature===1){a.ty=a.ty*.46-.62;a.tz=-Math.abs(a.tz)}
   if(a.nature===1&&tank.decor.length&&Math.random()<.34){
    const shelter=tank.decor[a.f.key%tank.decor.length];
    a.tx=shelter.x*reach();a.ty=-1.24;a.tz=shelter.z
   }
  }
  const aim=dot?.position||food.position;
  let dx=(hunting?aim.x:a.tx)-a.x,dy=(hunting?aim.y:a.ty)-a.y,dz=(hunting?aim.z:a.tz)-a.z;
  if(!hunting&&!(a.greetUntil>elapsed)&&a.leader&&a.leader!==meal?.a){
   // Followers keep a staggered lane instead of converging on one point.
   const b=a.leader,pull=a.f.meals<3?.93:a.nature===2?.81:.58;
   const gap=(a.root.scale.x+b.root.scale.x)*.81;
   const lane=(a.f.key%2?1:-1)*gap*.52;
   // Look ahead into a turn, keeping a little space for the leader.
   const lead=clamp(b.dx*.32,-gap*.62,gap*.62);
   dx+=(clamp(b.x+lead-Math.cos(b.turn)*gap,-range(),range())-a.x-dx)*pull;
   dy+=(clamp(b.y+lane,-1.43,1.6)-a.y-dy)*pull;
   dz+=(b.z-lane-a.z-dz)*pull
  }
  const distance=Math.hypot(dx,dy,dz);
  if(dot&&distance<.38&&elapsed-meal.at>.43&&events.bite(a.f)){
   dot.el.remove();dot.el=null;meal.left--;a.pellet=null;a.until=0
  }else if(meal?.a===a&&(distance<.39&&elapsed-meal.at>.24||elapsed-meal.at>2.5))finishMeal();
  const sprint=dot?(a.nature===0?3.45:a.nature===1?1.83:2.6):5;
  const speed=hunting?Math.min(sprint,distance*4):(a.tired?.52:1)*Math.min(reduced.matches?.14:a.nature===0?.93:a.nature===1?.47:.76,distance*.85);
  const factor=speed/Math.max(.01,distance);
  dx*=factor;dy*=factor;dz*=factor;
  if(!hunting){dx+=a.pushX;dy+=a.pushY;dz+=a.pushZ}
  const mix=Math.min(1,dt*(hunting?8:2.1));
  a.dx+=(dx-a.dx)*mix;a.dy+=(dy-a.dy)*mix;a.dz+=(dz-a.dz)*mix;
  if(!hunting){
   a.dz+=clamp(-a.z+clamp(a.z,-1.7,1.7),-1,1)*dt*9;
   a.dx+=clamp(-a.x+clamp(a.x,-range(),range()),-1,1)*dt*9;
   a.dy+=clamp(-a.y+clamp(a.y,-1.35,1.66),-1,1)*dt*9
  }
  a.x+=a.dx*dt;a.y+=a.dy*dt;a.z+=a.dz*dt;
  // Keep the centre of each fish inside the visible swimming band. Use
  // projected height so deep swimmers don't disappear behind the toolbar.
  if(!hunting&&!events.readOnly){
   const inset=(camera.top+camera.bottom)/2;
   const y=a.y*vertical-a.z*depth;
   const bound=clamp(y,inset+height*(1-2*band[1]),inset+height*(1-2*band[0]));
   if(bound!==y){a.y+=(bound-y)/vertical;a.dy*=.36}
   const edge=h<410?width*.57:width*.8;
   a.x=clamp(a.x,-edge,edge)
  }
  const angle=Math.atan2(-a.dz*.57,a.dx);
  a.turn+=Math.atan2(Math.sin(angle-a.turn),Math.cos(angle-a.turn))*Math.min(1,dt*4.1);
  a.root.rotation.set(a.f.id===9||a.f.id===28?.88+.14*Math.cos(a.phase):0,a.turn,clamp(a.dy*.52,-.54,.54),'YXZ');
  a.phase+=dt*(.91+speed);
  const margin=1.8*a.root.scale.x;
  const screenY=(a.y-camera.position.y)*vertical-(a.z-camera.position.z)*depth;
  const near=Math.abs(a.x-camera.position.x)<width/zoom+margin&&Math.abs(screenY-(camera.top+camera.bottom)*.5)<height/zoom+margin;
  if(hunting||near&&(featured||elapsed>=a.poseAt)){
   a.animate(a.phase,Math.min(1,speed));
   const far=a.z<-.35||Math.abs(a.x-camera.position.x)>width*.7/zoom;
   const skip=!featured&&!hunting&&school.size>6&&zoom<1.42;
   const delay=far?(renderer.cpu?.20:crowded||pacing.scale<.85?.14:.075):crowded?.055:0;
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
    if(meal?.a!==a&&!a.pellet){a.x+=x;a.y+=y}
    if(meal?.a!==b&&!b.pellet){b.x-=x;b.y-=y}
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
   const stamp=Date.now();for(const a of school.values())a.tired=weak(a.f,stamp)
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
  if(!meal&&gate.busy(small&&!pending?1:2))return;
  const filling=!!clock&&pending;
  const active=reduced.matches&&!meal?quiet:pacing;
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
  if(meal?.dots){
   const age=elapsed-meal.at;
   if(age>=2.45)finishMeal();
   else{drift(age);chase(Date.now())}
  }else if(meal){
   const age=elapsed-meal.at;
   const t=Math.min(1,age/.95);
   food.position.lerpVectors(meal.start,meal.end,t*(2-t));
   food.position.y-=Math.min(.21,age*.12);
   food.rotation.y=age*1.6;
   food.scale.setScalar(1.5*Math.max(.46,1-age*.28))
  }
  band=events.cinema?.()?fullBand:h<410?wideBand:tallBand;
  // A slower steering tick can reuse accelerations between draws, but
  // always resample for a meal or a new school before moving its first fish.
  if(meal||elapsed>=nextSteer||visibleFish.some(a=>a.pushX===undefined)){
   steer();nextSteer=elapsed+(crowded||visibleFish.length>8?1/24:0)
  }
  for(const a of visibleFish)swim(a,dt);
  if(meal?.left===0)finishMeal();
  if(visibleFish.length>8)separate(dt);
  for(const a of visibleFish)a.root.position.set(a.x,a.y,a.z);
  const chosen=school.get(focusId);
  focus.visible=marked&&!!chosen?.root.visible&&!events.placing()&&!events.cinema?.();
  shadow.visible=focus.visible;
  if(focus.visible){
   const size=chosen.root.scale.x;
   focus.position.copy(chosen.root.position);
   focus.position.z-=.14;focus.scale.setScalar(size*(1+.024*Math.sin(elapsed*3)));
   shadow.position.set(chosen.x,-2.22-.012*chosen.x**2,chosen.z);
   shadow.scale.set(size*1.45,Math.max(.46,size*.84),1)
  }
  const follow=focus.visible&&zoom>1&&!meal;
  const k=Math.min(1,dt*4.5),pan=1-1/zoom;
  const px=panX??(follow?chosen.x*pan:0),py=panY??(follow?chosen.y*pan:0);
  if(!meal){
   camera.position.x+=(px-camera.position.x)*k;
   camera.position.y+=(20*depth+py-camera.position.y)*k
  }
  // Subtle moving sunlight uses the existing light, with no extra render pass.
  const lightTime=reduced.matches?0:elapsed;
  sun.intensity=2+.085*Math.sin(lightTime*.93);
  sun.position.x=4+.65*Math.sin(lightTime*.51);
  sparkle();bed.animate(lightTime);surface?.update(lightTime,w/h,tank);
  renderer.render(scene,camera);gate.submitted();present(canvas,now)
 }
 raf=requestAnimationFrame(frame);
 return {sync,select,finishMeal,zoom(delta){magnify(delta?targetZoom+delta:1)},
  resume(){if(raf===null)raf=requestAnimationFrame(frame)},
  stop(){
   cancelAnimationFrame(raf);observe.disconnect();surface?.dispose();gate.reset();
   canvas.onkeydown=canvas.onpointerdown=canvas.onpointermove=canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=canvas.onwheel=null;
   pointers.clear();
   shine?.remove();for(const dot of meal?.dots||[])dot.el?.remove();
   for(const a of school.values())a.dispose();
   for(const a of spare.values())a.dispose();
   spare.clear();school.clear();
   kit.dispose(scene);if(fine!==kit)fine.dispose(new T.Group());
   if(surfaceLease)surfaceLease.release();else{renderer.dispose();renderer.forceContextLoss()}
  }}
}
