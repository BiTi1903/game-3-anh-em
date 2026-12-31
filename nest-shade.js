import * as T from './three.module.min.js?v=e083a369bc3f';
// The shadow picture of a home in two layers. Walls, trees and furniture that stand
// still are drawn into it once and kept aside. After that only what moves is drawn
// over a copy of them, so a walk through a full home costs the shadow of one person
// and not of the whole house, and that shadow can follow in every single picture.
//  movers(): what can move now, as objects that stand in the scene.
//  crate: the furniture of nest-batch.js. crate.shade(which) picks what it draws.
export function shadeLayers({renderer,scene,sun,movers,crate}){
 // Unity keeps both layers itself and only has to know what can move.
 if(renderer.isUnity)return renderer.layers(scene,movers);
 const maps=renderer.shadowMap,cast=maps.render,wipe=renderer.clear,gl=renderer.getContext(),able=renderer.capabilities.isWebGL2;
 // The shadow pass only asks for these three: it walks through the children.
 const few={visible:true,layers:new T.Layers(),children:[]};
 let kept=null,stale=true,last=[];
 const chip=target=>renderer.properties.get(target).__webglFramebuffer;
 function copy(from,to){
  const {width,height}=from,{state}=renderer;
  state.bindFramebuffer(gl.READ_FRAMEBUFFER,chip(from));state.bindFramebuffer(gl.DRAW_FRAMEBUFFER,chip(to));
  gl.blitFramebuffer(0,0,width,height,0,0,width,height,gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT,gl.NEAREST);
  state.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
 }
 const inSight=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true};
 function layered(lights,scene,camera){
  // Another small scene may be drawn in between: it leaves both layers alone.
  if(!able||!maps.enabled||!maps.needsUpdate||!lights.includes(sun))return cast.call(maps,lights,scene,camera);
  const list=movers();
  if(list.length!==last.length||list.some((o,i)=>o!==last[i])){stale=true;last=list}
  let fresh=false;
  if(stale||!kept){
   const hidden=list.filter(o=>o.visible);for(const o of hidden)o.visible=false;
   crate?.shade('still');
   try{cast.call(maps,lights,scene,camera)}finally{for(const o of hidden)o.visible=true}
   const {map}=sun.shadow;
   if(kept?.width!==map.width){kept?.dispose();kept=new T.WebGLRenderTarget(map.width,map.height,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,generateMipmaps:false})}
   const was=renderer.getRenderTarget();renderer.setRenderTarget(kept);renderer.setRenderTarget(map);copy(map,kept);renderer.setRenderTarget(was);
   stale=false;fresh=true;maps.needsUpdate=true
  }
  // Over the kept layer, in place of an empty one.
  few.children=[...list.filter(inSight),...(crate?[crate.group]:[])];crate?.shade('live');
  renderer.clear=()=>{if(!fresh){copy(kept,sun.shadow.map);renderer.state.bindFramebuffer(gl.FRAMEBUFFER,chip(sun.shadow.map))}};
  try{cast.call(maps,lights,few,camera)}finally{renderer.clear=wipe;few.children=[]}
 }
 maps.render=layered;
 return {
  // Something that stands still has changed.
  anew(){stale=true},
  // The chip has lost its pictures.
  lost(){stale=true;kept=null},
  end(){maps.render=cast;kept?.dispose();kept=null}
 }
}
