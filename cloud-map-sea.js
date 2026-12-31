// The living sea under the map of the four islands: one picture-wide shader in one draw
// call. Every island colours the water around it, and clouds drift past with their shadows.
// Weak devices keep the painted sea of island-map.css, and so does a lost context.
import * as T from './three.module.min.js?v=237cbc6f3fae';
import {breeze,mapLook} from './island-air.js?v=237cbc6f3fae';
import {constrained,highRefreshCap,preferCPU} from './render.js?v=237cbc6f3fae';
import {frameBudget} from './frame-budget.js?v=237cbc6f3fae';
import {sceneSurface} from './scene-surface.js?v=237cbc6f3fae';
import {defaultIslandPitch as pitch} from './terrain-view.js?v=237cbc6f3fae';

const still={show(){},close(){}};
export function mapSea(){
 if(constrained()||preferCPU())return still;
 const surface=sceneSurface(),{canvas}=surface,renderer=surface.acquire();
 if(renderer.cpu){surface.release();return still}
 canvas.className='mapSea';canvas.setAttribute('aria-hidden','true');
 const look=mapLook(),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,200),{spots}=look.userData.air;
 const sheet=new T.Mesh(new T.PlaneGeometry(1,1),look);sheet.rotation.x=-Math.PI/2;sheet.frustumCulled=false;scene.add(sheet);
 camera.position.set(0,60*Math.sin(pitch),60*Math.cos(pitch));camera.lookAt(0,0,0);
 // Clouds and waves are slow: thirty pictures a second look the same as sixty.
 const pacing=frameBudget({max:Math.min(30,highRefreshCap()),initial:30,floor:renderer.isUnity?1:.6,emergencyFloor:renderer.isUnity?1:.5}),motion=matchMedia('(prefers-reduced-motion: reduce)');
 let chart=null,frame=0,width=0,height=0,scale=0;
 function measure(){
  if(!chart?.isConnected)return;
  const w=chart.clientWidth,h=chart.clientHeight;if(!w||!h)return;
  width=w;height=h;scale=0;
  // Sixteen steps of the world from top to bottom of a map held upright.
  const unit=Math.max(w/9,h/17),tilt=Math.sin(pitch);
  camera.left=-w/unit/2;camera.right=w/unit/2;camera.top=h/unit/2;camera.bottom=-h/unit/2;camera.updateProjectionMatrix();
  sheet.scale.set(w/unit+2,(h/unit+2)/tilt,1);
  // Boxes on the screen, since the sheet of the map may still be growing and an app without a browser moves offsetLeft too.
  const box=chart.getBoundingClientRect(),shown=box.width/chart.offsetWidth||1;
  for(const isle of chart.querySelectorAll('.isle')){
   const r=isle.getBoundingClientRect(),size=r.width/shown/unit,x=((r.left+r.width/2-box.left)/shown-w/2)/unit,y=((r.top+r.height/2-box.top+r.width*.105)/shown-h/2)/unit/tilt;
   // An island of the last rank floats, so it has no beach.
   spots.value[+isle.dataset.index]?.set(x,y,size*(+isle.dataset.rank>4?.27:.415))
  }
  wake()
 }
 function paint(now){
  frame=0;
  if(!chart?.isConnected||document.hidden)return;
  if(!motion.matches)frame=requestAnimationFrame(paint);
  if(chart.closest('.skyFarm')?.querySelector('.farmPopup[open]')&&scale)return;
  if(!pacing.due(now,!scale))return;
  if(scale!==pacing.scale){scale=pacing.scale;renderer.setDrawingBufferSize(width,height,Math.min(devicePixelRatio||1,1.6,Math.sqrt(900000/(width*height)))*scale)}
  breeze.value=motion.matches?0:now/1000%3600;
  renderer.render(scene,camera)
 }
 const wake=()=>{if(!frame&&width)frame=requestAnimationFrame(paint)},seen=()=>{if(!document.hidden){pacing.reset();wake()}};
 const watch=new ResizeObserver(measure),lost=e=>{e.preventDefault();chart?.classList.remove('alive')};
 document.addEventListener('visibilitychange',seen);motion.addEventListener('change',wake);canvas.addEventListener('webglcontextlost',lost);
 return {
  show(el){
   if(el!==chart){watch.disconnect();chart=el;watch.observe(el)}
   if(canvas.parentNode!==el){el.prepend(canvas);el.classList.add('alive')}
   measure()
  },
  close(){
   cancelAnimationFrame(frame);frame=0;watch.disconnect();chart?.classList.remove('alive');chart=null;
   document.removeEventListener('visibilitychange',seen);motion.removeEventListener('change',wake);canvas.removeEventListener('webglcontextlost',lost);
   sheet.geometry.dispose();look.dispose();surface.release()
  }
 }
}
