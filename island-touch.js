// Fingers, wheel and keys on an island: zoom, tilt, pan, and calling the chosen pet.
import * as T from './three.module.min.js?v=6d7e96be0085';
import {defaultIslandPitch,maxIslandPitch,minIslandPitch,minIslandZoom,panDelta} from './terrain-view.js?v=6d7e96be0085';

export function islandTouch(app){
 const {user,view,gate,camera,actors,point,motion}=app;
 function touchView(){
  view.moving=true;view.restAt=performance.now()+150;view.settle=Math.max(view.settle,view.restAt+60)
 }
 function frameIsland(){
  // Selection never changes the player's zoom, pan or framing.
  // Frame the selected pet in the gap between the rail and the compact side sheet.
  const shift=view.portraitView&&view.width>view.height&&view.width<760?Math.min(112,view.width*.18)*(camera.right-camera.left)/(view.width*view.zoom):0;
  const x=view.panX+shift,z=view.panZ;
  view.host.classList.toggle('lowView',view.pitch<.38);
  camera.position.set(x,30*Math.sin(view.pitch),z+30*Math.cos(view.pitch));
  camera.lookAt(x,0,z);
  const reset=view.host.querySelector('[data-view=front]');
  if(reset){
   const tilted=Math.abs(view.pitch-defaultIslandPitch)>.005;
   reset.closest('.orbit').classList.toggle('changed',view.zoom!==1||tilted);
   const label=Math.round(view.zoom*10)/10+'×';
   if(reset.textContent!==label)reset.textContent=label;
   if(reset.previousElementSibling.disabled!==(view.zoom<=minIslandZoom))reset.previousElementSibling.disabled=view.zoom<=minIslandZoom;
   if(reset.nextElementSibling.disabled!==(view.zoom>=2.25))reset.nextElementSibling.disabled=view.zoom>=2.25;
   const up=view.host.querySelector('[data-view=tiltUp]'),down=view.host.querySelector('[data-view=tiltDown]');
   if(up&&up.disabled!==(view.pitch>=maxIslandPitch-.005))up.disabled=view.pitch>=maxIslandPitch-.005;
   if(down&&down.disabled!==(view.pitch<=minIslandPitch+.005))down.disabled=view.pitch<=minIslandPitch+.005
  }
  camera.zoom=view.zoom;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();
  const stamp=[view.key,view.width,view.height,camera.zoom,Math.round(view.pitch*1000),x,z,camera.top].join('/');
  if(stamp!==view.projection){
   view.projection=stamp;view.rebuild=true;
   // Animate the cached land, rigs and their touch targets as one layer.
   point.set(0,0,0).project(camera);
   const origin={width:view.width,height:view.height,x:(1+point.x)*view.width/2,y:(1-point.y)*view.height/2,zoom:camera.zoom};
   if(view.previous&&view.previous.width===view.width&&view.previous.height===view.height&&!motion.matches){
    const r=view.previous.zoom/origin.zoom;
    const dx=view.previous.x-r*origin.x,dy=view.previous.y-r*origin.y;
    // A scaled-down frame reveals a hard rectangle around the sea.
    // Only transform a bitmap that covers all four viewport edges.
    view.transition=dx<=0&&dy<=0&&dx+view.width*r>=view.width&&dy+view.height*r>=view.height?
     [{transform:'translate('+dx+'px,'+dy+'px) scale('+r+')'},{transform:'none'}]:[{opacity:.84},{opacity:1}]
   }
   view.previous=origin
  }
  view.dirty=true;app.wake()
 }
 // Project a ground tap through the active orthographic camera, including pan
 // and zoom. The destination is transient and never alters the saved layout.
 const ground=new T.Plane(new T.Vector3(0,1,0),0);
 const pointer=new T.Vector2();
 const ray=new T.Raycaster();
 function lead(e){
  const pet=actors.get(view.active);
  if(!user||!view.highlight||!pet?.button||pet.busy||view.paused||view.quest||!pet.button.classList.contains('chosen'))return;
  const rect=view.host.getBoundingClientRect();
  pointer.set(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height);
  ray.setFromCamera(pointer,camera);
  if(!ray.ray.intersectPlane(ground,point))return;
  // The coast is elliptical. Keep feet on grass and out of the rear scenery.
  const r=Math.hypot(point.x/view.rx,point.z/view.rz);
  if(r>1||point.z<-.68*view.rz)return;
  const fit=Math.max(1,r/.84);
  pet.goalX=point.x/fit;pet.goalZ=Math.max(-view.rz*.42,point.z/fit);
  pet.nap=pet.reactUntil=0;pet.destination=pet.chase=pet.visit=null;
  pet.until=performance.now()+Math.max(1750,1000+Math.hypot(pet.goalX-pet.x,pet.goalZ-pet.z)*320);
  if(!motion.matches&&view.host.animate&&view.host.getAnimations){
   const ring=view.host.querySelector('.walkTarget')||document.createElement('i');
   ring.className='walkTarget';ring.setAttribute('aria-hidden','true');
   ring.style.left=e.clientX-rect.left+'px';ring.style.top=e.clientY-rect.top+'px';
   if(!ring.parentNode)view.host.append(ring);
   for(const anim of ring.getAnimations())anim.cancel();
   ring.animate([{transform:'scale(.45)',opacity:1},{transform:'scale(1.4)',opacity:0}],{duration:490,easing:'ease-out'}).onfinish=()=>ring.remove()
  }
  view.dirty=true;app.wake();return true
 }
 function controls(){
  let start,drag=false,pinch,led=false;
  // Change the camera instead of shrinking/translating the entire sea.
  // Keep the previous frame intact while an offscreen render is in flight.
  function preview(){
   if(view.gestureFrame)return;
   view.gestureFrame=requestAnimationFrame(()=>{
    view.gestureFrame=0;
    if(view.painting||gate.busy())return;
    view.previous=view.transition=null;touchView();
    if(pinch){view.pitch=pinch.pitch;changeZoom(pinch.zoom)}
    else if(start?.tilt!=null)changePitch(start.tilt);
    else if(start?.pan)move(start.pan)
   })
  }
  function move([x,z]){
   view.panX=Math.max(-view.rx,Math.min(view.rx,x));
   view.panZ=Math.max(-view.rz,Math.min(view.rz,z));
   view.previous=view.transition=null;frameIsland()
  }
  function offset(e){
   const unit=(camera.top-camera.bottom)/(view.height*view.zoom);
   const [dx,dz]=panDelta((e.clientX-start.x)*unit,(e.clientY-start.y)*unit,0,view.pitch);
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
   view.zoom=limit(value);
   if(view.zoom<=1)view.panX=view.panZ=0;
   frameIsland()
  }
  function changePitch(value){
   view.pitch=limitPitch(value);
   view.previous=view.transition=null;
   frameIsland()
  }
  const tools=view.host.querySelector('[data-view=tools]');
  function expand(on){
   if(!tools)return;
   tools.setAttribute('aria-expanded',String(on));
   tools.parentNode.classList.toggle('expanded',on)
  }
  let wheelZoom,wheelPitch;
  function commitWheel(){
   view.wheelFrame=0;
   if(wheelPitch===undefined&&wheelZoom===undefined)return;
   if(wheelPitch!==undefined){view.pitch=wheelPitch;wheelPitch=undefined}
   touchView();
   if(wheelZoom!==undefined){view.zoom=wheelZoom;wheelZoom=undefined;if(view.zoom<=1)view.panX=view.panZ=0}
   view.previous=view.transition=null;
   frameIsland()
  }
  view.host.onwheel=e=>{
   if(view.quest||view.paused||e.target.closest('button:not(.wanderer)')||!e.deltaY)return;
   e.preventDefault();
   if(e.shiftKey)wheelPitch=limitPitch((wheelPitch??view.pitch)+Math.sign(e.deltaY)*.06);
   else wheelZoom=limit((wheelZoom??view.zoom)*Math.exp(-Math.sign(e.deltaY)*Math.min(.22,Math.abs(e.deltaY)*(e.deltaMode?.05:.002))));
   if(!view.wheelFrame)view.wheelFrame=requestAnimationFrame(commitWheel)
  };
  view.host.onpointerdown=e=>{
   led=false;
   if(view.quest)return;
   // Residents are buttons too. A pinch or a drag may begin on one of them.
   if(e.button!==0||e.target.closest('button:not(.wanderer)'))return;
   expand(false);
   if(!view.paused&&e.pointerType==='touch'&&touches.size<2){
    touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(touches.size===2){
     for(const id of touches.keys())view.host.setPointerCapture(id);
     view.animation?.cancel();view.previous=view.transition=null;
     pinch={span:Math.max(1,span()),base:view.zoom,zoom:view.zoom,midY:midY(),basePitch:view.pitch,pitch:view.pitch,panX:view.panX,panZ:view.panZ};drag=true;start=null;return
    }
   }
   if(!e.isPrimary)return;
   drag=false;start={ground:!e.target.closest('.wanderer,[data-farm]'),id:e.pointerId,x:e.clientX,y:e.clientY,panX:view.panX,panZ:view.panZ,pitch:view.pitch}
  };
  view.host.onpointermove=e=>{
   const touch=touches.get(e.pointerId);
   if(touch){touch.x=e.clientX;touch.y=e.clientY}
   if(pinch&&touch){
    pinch.zoom=limit(pinch.base*span()/pinch.span);
    const dy=midY()-pinch.midY;
    if(Math.abs(dy)>12)pinch.pitch=limitPitch(pinch.basePitch-dy/Math.max(240,view.height)*.9);
    preview();return
   }
   if(start?.id!==e.pointerId)return;
   const dx=e.clientX-start.x,dy=e.clientY-start.y;
   if(!drag&&Math.hypot(dx,dy)<7)return;
   if(!drag&&!view.paused)view.host.setPointerCapture(e.pointerId);
   drag=true;
   if(view.paused)return;
   if(view.zoom<=1&&start.ground&&Math.abs(dy)>Math.abs(dx)){
    start.tilt=limitPitch(start.pitch-dy/Math.max(240,view.height)*1.4);preview()
   }else if(view.zoom>1){start.pan=offset(e);preview()}
  };
  view.host.onpointerup=view.host.onpointercancel=view.host.onlostpointercapture=e=>{
   // A child losing implicit capture to this host is not a cancellation.
   if(e.type==='lostpointercapture'&&e.target!==view.host)return;
   const touch=touches.delete(e.pointerId);
   if(pinch&&touch){
    view.previous=view.transition=null;
    if(e.type==='pointerup'){view.pitch=pinch.pitch;changeZoom(pinch.zoom)}
    else{view.panX=pinch.panX;view.panZ=pinch.panZ;view.pitch=pinch.basePitch;changeZoom(pinch.base)}
    pinch=null;touches.clear();return
   }
   if(start?.id!==e.pointerId)return;
   if(drag&&!view.paused&&e.type==='pointerup'){
    if(start.tilt!=null)changePitch(start.tilt);else if(view.zoom>1)move(offset(e));
   }else if(start.tilt!=null)changePitch(start.pitch);
   else if(start.pan)move([start.panX,start.panZ]);
   else if(!drag&&start.ground&&e.type==='pointerup'&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<7&&
    !e.target.closest('.wanderer,button,[data-farm]'))led=lead(e);
   start=null
  };
  view.host.addEventListener('click',e=>{
   if(view.quest||e.target.closest('.fieldQuest'))return;
   // The pet can reach the finger before Chromium dispatches its synthetic click.
   if((led||drag)&&e.detail&&e.target.closest('.wanderer')){e.stopPropagation();return}
   const command=e.target.closest('[data-view]')?.dataset.view;
   if(command){
    if(command==='tools'){expand(tools.getAttribute('aria-expanded')!=='true');return}
    if(command==='tiltUp'){changePitch(view.pitch+.11);return}
    if(command==='tiltDown'){changePitch(view.pitch-.11);return}
    if(command==='front'){expand(false);view.portraitView=null;view.pitch=defaultIslandPitch}
    changeZoom(command==='front'?1:view.zoom+Number(command));return
   }
  },true)
 }
 return {frameIsland,controls};
}
