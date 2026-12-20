import * as T from './three.module.min.js?v=910b745ba74e';
import {studio,group} from './models.js?v=910b745ba74e';
import {rendererFor,lowPower,resolutionScale} from './render.js?v=910b745ba74e';
import {buildIsland} from './pet-islands.js?v=910b745ba74e';

// One renderer per open farm. Screen labels follow the projected 3D feet,
// and taps on the terrain intersect the same ground plane as the actors.
export function habitatScene(){
 const canvas=document.createElement('canvas'),small=lowPower();
 canvas.className='livePets';canvas.setAttribute('aria-hidden','true');
 const renderer=rendererFor(canvas,true,{antialias:!small,pixelLimit:212000});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,80);
 const detail=!renderer.cpu&&document.body.dataset.graphics==='detail';
 const kit=studio({compact:!detail,redraw:!small&&!renderer.cpu?()=>{last=0}:undefined}),actors=new Map();
 const distant=studio({compact:true,distant:true});
 const scaleFor=resolutionScale();
 let scale=1,ratio=1,dirty=true,settle=0,caret,covered=false;
 const light=new T.DirectionalLight(0xfff1e1,1.88);
 light.position.set(4,7,5);
 const rim=new T.DirectionalLight(0xd6ecff,.86);
 rim.position.set(-4,3,-7);
 scene.add(light,rim,new T.HemisphereLight(0xfff9ef,0xf5dbef,1.5));
 const point=new T.Vector3(),cursor=new T.Vector2(),ray=new T.Raycaster();
 const ground=new T.Plane(new T.Vector3(0,1,0),0);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const interval=renderer.cpu?100:small?50:detail?16:33;
 let frame=0,last=0,host,active,width,height,paused,area,key,world,rx;
 let yaw=0,pitch=.66,zoom=1;
 const rz=3.36;
 const atlas=new Image();
 atlas.onload=()=>{key='';if(host)resize()};
 atlas.src='art/island-turf.webp';
 function make(id,grade){
  const root=group(scene),body=group(root);
  const maker=id===active?kit:distant;
  const rig=maker.petModel(body,id,grade);
  const box=new T.Box3().setFromObject(rig),size=box.getSize(new T.Vector3());
  const diameter=Math.max(size.x,size.y,.4);
  const marker=kit.ring(root,0,.026,0,.352,.022,kit.glow(0xffeb7c),true);
  kit.shade(root,0,.018,0,.96,.79);
  return {root,body,rig,marker,maker,id,grade,diameter,foot:-box.min.y/diameter,seed:id*2.414}
 }
 function orbit(){
  camera.position.set(30*Math.cos(pitch)*Math.sin(yaw),30*Math.sin(pitch),30*Math.cos(pitch)*Math.cos(yaw));
  const focus=actors.get(active),factor=Math.max(0,1-1/zoom);
  const x=(focus?.homeX||0)*factor,z=(focus?.homeZ||0)*factor;
  camera.position.x+=x;camera.position.z+=z;
  camera.lookAt(x,0,z);
  camera.zoom=zoom;camera.clearViewOffset();
  if(caret&&focus){
   const target=new T.Vector3(focus.homeX,.38*focus.radius,focus.homeZ);
   camera.updateMatrixWorld();target.project(camera);
   const left=caret.left-host.getBoundingClientRect().left;
   const top=caret.top-host.getBoundingClientRect().top;
   const side=left>width*.42;
   camera.setViewOffset(width,height,(target.x+1)*width/2-(side?left:width)/2,(1-target.y)*height/2-(side?height:top+68)/2,width,height)
  }
  camera.updateProjectionMatrix();camera.updateMatrixWorld();dirty=true
 }
 function resize(){
  if(!host)return;
  width=host.clientWidth;height=host.clientHeight;
  if(!width||!height)return;
  const aspect=width/height,half=Math.max(3.42,3.23/aspect);
  rx=Math.min(6.15,half*aspect*.87);
  camera.left=-half*aspect;camera.right=-camera.left;
  camera.top=half+.29;camera.bottom=.29-half;
  const panel=host.closest('.skyFarm').querySelector('.carePanel');
  caret=panel?.offsetWidth?panel.getBoundingClientRect():null;
  ratio=Math.min(devicePixelRatio||1,small?1:detail?2.5:1.8,Math.sqrt((small?440000:detail?2100000:1260000)/(width*height)));
  renderer.setPixelRatio(ratio*scale);
  renderer.setSize(width,height,false);
  const next=area+'/'+rx+'/'+host.dataset.rank;
  if(key!==next){
   if(world){kit.clear(world.island);world.island.removeFromParent()}
   key=next;world=buildIsland(scene,kit,area,rx,rz,+host.dataset.rank,false,atlas)
  }
  const count=actors.size,split=count>3?Math.ceil(count/2):0;
  for(const a of actors.values()){
   const j=a.index,back=j<split,cols=back?split:count-split;
   a.homeX=((back?j:j-split)-(cols-1)/2)*Math.min(rx*.58,rx*1.79/cols);
   a.homeZ=(back?.22:split?2.23:1.51)-.32*(a.homeX/rx)**2;
   const size=Math.min(rx*(count===1?1.1:count===2?.78:1.68/cols),split?1.46:2.24)*(back?.94:1);
   if(a.x==null||paused||caret&&active===a.id||a.previousWidth!==width){a.x=a.homeX;a.z=a.homeZ;a.previousWidth=width;a.until=0}
   a.radius=size;
   a.root.scale.setScalar(size);a.body.scale.setScalar(1/a.diameter)
  }
  orbit();last=0
 }
 const observer=new ResizeObserver(resize);
 function paint(now){
  if(!host?.isConnected)return;
  frame=requestAnimationFrame(paint);
  if(document.hidden||!width||!height||host.closest('.skyFarm').querySelector('.farmPopup[open]')){covered=true;return}
  if(covered){dirty=true;covered=false;last=0}
  if(now-last<interval&&!dirty)return;
  if(motion.matches&&!dirty&&last&&now>settle)return;
  if(!motion.matches&&last&&now-last<400){
   const next=scaleFor((now-last)/1000*16/Math.max(interval,16));
   if(next!==scale){scale=next;renderer.setPixelRatio(ratio*scale)}
  }
  dirty=false;
  const dt=Math.min(.1,(now-last)/1000),t=now/1000;
  last=now;
  const reduced=motion.matches;
  world.animate(reduced?0:t,yaw);
  for(const a of actors.values()){
   const {root,body,rig,button,seed,homeX,homeZ,radius}=a;
   const walking=!reduced&&!paused&&!(caret&&active===a.id),called=now<a.until&&!paused,responding=now<a.reactUntil;
   const swing=walking?Math.sin(t*.78+seed):0;
   const dx=called?a.goalX:homeX+swing*rx*(actors.size<4?.155:.073);
   const dz=called?a.goalZ:homeZ+(walking?.241*Math.sin(t*.91+seed):0);
   const ease=Math.min(1,dt*2.5);
   const stepX=(dx-a.x)*ease,stepZ=(dz-a.z)*ease;
   a.x+=stepX;a.z+=stepZ;
   const speed=Math.min(1,Math.hypot(stepX,stepZ)*16/radius);
   const facing=responding?yaw:Math.atan2(stepX/radius*34,.35);
   body.rotation.y+=(facing-body.rotation.y)*Math.min(1,dt*5);
   body.position.y=a.foot+.045+Math.abs(Math.sin(t*7+seed))*speed*.11;
   body.rotation.z=Math.sin(t*7+seed)*speed*.09;
   root.position.set(a.x,0,a.z);
   rig.animate(reduced&&!responding?0:t);
   a.marker.visible=a.id===active;
   point.copy(root.position).project(camera);
   const px=(1+point.x)*width/2,py=(1-point.y)*height/2;
   const side=Math.round(Math.max(36,height*radius*zoom/(camera.top-camera.bottom)));
   if(side!==a.side){button.style.width=button.style.height=side+'px';a.side=side}
   const transform='translate3d('+Math.round(px)+'px,'+Math.round(py)+'px,0) translate(-50%,-82%)';
   if(a.transform!==transform){button.style.transform=transform;a.transform=transform}
  }
  renderer.render(scene,camera)
 }
 let chart,overview;
 function clearChart(){
  if(!chart)return;
  chart.disconnect();kit.clear(overview);chart=overview=null
 }
 // Position each miniature above its own HTML target. The chart is one
 // canvas, including on mobile when panned or enlarged.
 function showMap(el){
  overview=new T.Scene();
  overview.add(...scene.children.filter(child=>child.isLight).map(l=>l.clone()));
  const cam=new T.OrthographicCamera(-1,1,1,-1,.1,6000);
  cam.position.z=3000;
  const miniatures=[...el.querySelectorAll('.isle')].map((button,i)=>{
   const root=group(overview);
   root.rotation.x=.48;
   const island=buildIsland(root,kit,i,4,3.3,+button.dataset.rank,true);
   const pet=kit.petModel(root,+button.dataset.star,+button.dataset.grade);
   const size=new T.Box3().setFromObject(pet).getSize(new T.Vector3());
   pet.scale.multiplyScalar(3.8/Math.max(size.x,size.y));
   pet.position.set(1.09,1.15,1.65);
   return {root,button,island,pet}
  });
  el.append(canvas);
  function layout(){
   const w=el.clientWidth,h=el.clientHeight;
   if(!w||!h)return;
   renderer.setPixelRatio(Math.min(1.6,devicePixelRatio||1,Math.sqrt(1300000/(w*h))));
   renderer.setSize(w,h,false);
   cam.left=0;cam.right=w;cam.top=h;cam.bottom=0;cam.updateProjectionMatrix();
   for(const {root,button} of miniatures){
    root.position.set(button.offsetLeft,h-button.offsetTop,0);
    root.scale.setScalar(button.offsetWidth/8.55)
   }
   last=0
  }
  function tick(now){
   if(!el.isConnected)return;
   frame=requestAnimationFrame(tick);
   if(document.hidden||now-last<(renderer.cpu?145:48)||el.closest('.skyFarm').querySelector('.farmPopup[open]'))return;
   const t=now/1000;
   for(const {root,island,pet} of miniatures){
    island.animate(t,0);root.rotation.y=Math.sin(t*.51+root.position.x)*.16;
    pet.animate(t)
   }
   renderer.render(overview,cam);last=now;
   if(motion.matches)cancelAnimationFrame(frame)
  }
  chart=new ResizeObserver(()=>{cancelAnimationFrame(frame);layout();frame=requestAnimationFrame(tick)});
  chart.observe(el);layout();frame=requestAnimationFrame(tick)
 }
 function detach(){
  clearChart();
  cancelAnimationFrame(frame);observer.disconnect();host=null;canvas.remove()
 }
 function controls(){
  let start,drag=false;
  host.onpointerdown=e=>{
   if(e.target.closest('button:not(.wanderer)')||!e.isPrimary)return;
   drag=false;start={x:e.clientX,y:e.clientY,yaw,pitch}
  };
  host.onpointermove=e=>{
   if(!start||!e.isPrimary)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(!drag&&Math.hypot(dx,dy)<7)return;
   drag=true;host.setPointerCapture(e.pointerId);
   yaw=Math.max(-.95,Math.min(.95,start.yaw-dx*.008));
   pitch=Math.min(1.11,Math.max(.43,start.pitch+dy*.006));
   orbit()
  };
  host.onpointerup=host.onpointercancel=()=>{start=null};
  host.addEventListener('click',e=>{
   if(drag&&e.detail){e.stopPropagation();drag=false;return}
   const command=e.target.closest('[data-view]')?.dataset.view;
   if(command){
    if(command==='front'){yaw=0;pitch=.66;zoom=1}
    else zoom=Math.max(.78,Math.min(1.32,zoom+Number(command)));
    orbit();return
   }
   if(e.target.closest('button')||paused)return;
   const a=actors.get(active);
   if(!a)return;
   const rect=host.getBoundingClientRect();
   cursor.set(2*(e.clientX-rect.left)/width-1,1-2*(e.clientY-rect.top)/height);
   ray.setFromCamera(cursor,camera);
   if(!ray.ray.intersectPlane(ground,point)||Math.hypot(point.x/rx,point.z/rz)>.9||point.z<-.81)return;
   for(const other of actors.values())if(a!==other&&Math.hypot(point.x-other.x,point.z-other.z)<(other.radius+a.radius)*.34)return;
   a.goalX=point.x;a.goalZ=point.z;a.until=performance.now()+4500;settle=a.until+2500;dirty=true
  },true)
 }
 return {
  show(el,selected,arranging,map){
   const same=host&&host===el;
   if(!same)detach();else cancelAnimationFrame(frame);
   if(map){showMap(map);return}
   if(!el)return;
   host=el;active=selected;paused=arranging;
   if(+host.dataset.land!==area){area=+host.dataset.land;yaw=0;pitch=.66;zoom=1}
   if(!same)host.prepend(canvas);
   const nodes=[...host.querySelectorAll('.wanderer')];
   for(const a of actors.values()){
    if(a.maker!==(a.id===active?kit:distant)||!nodes.some(b=>+b.dataset.index===a.id&&+b.dataset.grade===a.grade)){
     a.maker.clear(a.root);a.root.removeFromParent();actors.delete(a.id)
    }
   }
   nodes.forEach((button,index)=>{
    const id=+button.dataset.index,grade=+button.dataset.grade;
    const actor=actors.get(id)||make(id,grade);
    actor.transform='';actor.button=button;actor.side=0;actor.index=index;actors.set(id,actor)
   });
   if(!same){controls();observer.observe(host)}resize();frame=requestAnimationFrame(paint)
  },
  react(id,kind='pet'){
   const a=actors.get(id);
   if(!a)return;
   a.reactUntil=performance.now()+1400;
   settle=a.reactUntil+500;dirty=true;a.rig.react(kind)
  },
  dispose(){atlas.onload=null;detach();actors.clear();kit.dispose(scene);distant.dispose(new T.Group());renderer.dispose();renderer.forceContextLoss()}
 }
}
