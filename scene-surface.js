import {rendererFor,constrained,softwareDriver,software,preferCPU,highRefreshCap,ownPace,pictureLook} from './render.js?v=32f6b3b0cc66';
import {frameBudget} from './frame-budget.js?v=32f6b3b0cc66';

// The two 3D habitats share a resolution policy. HUD and touch coordinates
// stay native while the world adjusts to sustained frame pressure.
export function habitatBudget(renderer){
 if(renderer.isUnity)return frameBudget({max:highRefreshCap(),...ownPace});
 const initialScale=!renderer.cpu&&softwareDriver()?.75:1;
 return frameBudget({max:highRefreshCap(),initialScale,floor:.625,emergencyFloor:Math.min(innerWidth,innerHeight)<400?.625:.5})
}

// Reuse at most one detached, transparent WebGL surface during quick trips
// between islands and the aquarium. All scene objects belong to the caller.
let spare;
function discard(){
 if(!spare)return;
 clearTimeout(spare.timer);
 const {renderer}=spare;spare=null;
 renderer.dispose();renderer.forceContextLoss()
}
globalThis.addEventListener?.('pagehide',discard);
export function sceneSurface(placeholder){
 const preset=pictureLook();
 if(spare&&(spare.preset!==preset||spare.renderer.getContext().isContextLost()))discard();
 let renderer=spare?.renderer;
 const canvas=renderer?.domElement||placeholder||document.createElement('canvas');
 if(spare){
  clearTimeout(spare.timer);spare=null;
  if(placeholder){
   for(const {name,value} of placeholder.attributes)canvas.setAttribute(name,value);
   placeholder.replaceWith(canvas)
  }
 }
 let closed=false;
 return {
  canvas,
  acquire(pixelLimit){
   if(renderer)return renderer;
   renderer=preferCPU()?software(canvas,true,pixelLimit):
    rendererFor(canvas,true,{antialias:!constrained(),pixelLimit,unity:true});
   return renderer
  },
  release(){
   if(closed)return;
   closed=true;canvas.remove();
   if(!renderer)return;
   if(renderer.cpu){renderer.dispose();return}
   // Forget references to the last scene, its draw list and DOM state.
   renderer.setRenderTarget(null);
   renderer.renderLists.dispose();
   renderer.setDrawingBufferSize(1,1,1);
   for(const name of canvas.getAttributeNames())if(name!=='width'&&name!=='height')canvas.removeAttribute(name);
   discard();
   spare={renderer,preset,timer:setTimeout(discard,12000)};
   renderer=null
  }
 }
}

// Allow the GPU to render while JS prepares one more frame. Do not wait
// synchronously or queue a long tail of obsolete frames behind a slow GPU.
export function frameGate(renderer){
 const gl=renderer.cpu?null:renderer.getContext(),queue=[];
 function remove(){gl.deleteSync(queue.shift())}
 return {
  busy(limit=2){
   while(queue.length&&gl.clientWaitSync(queue[0],0,0)!==gl.TIMEOUT_EXPIRED)remove();
   return queue.length>=limit
  },
  submitted(){
   if(!gl?.fenceSync)return;
   if(queue.length>=2)remove();
   const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
   if(fence)queue.push(fence)
  },
  reset(){while(queue.length)remove()}
 }
}
