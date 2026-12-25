// Count actual draws of the foreground scene, never the rAF callbacks it skips.
// The badge is opt-in and needs no extra animation loop. Beside the rate it
// tells apart the three things a slow frame can come from: script time, GPU
// time (where the browser can measure it) and single long freezes.
let enabled=false,badge,source,start,last,count,timer;
let script=0,freeze=0,frozen=-Infinity;
const gauges=new WeakMap();

function hide(){
 clearTimeout(timer);
 badge?.remove();badge=source=null
}
export function enableMeter(on){
 enabled=!!on;
 if(!enabled)hide()
}
// Time one draw at a time and collect the answer a few frames later, so that
// measuring never makes the page wait for the GPU.
export function timed(renderer){
 const draw=renderer.render,gl=renderer.getContext();
 let ext,query=null,total=0,samples=0;
 renderer.render=function(...args){
  if(!enabled||query||gl.isContextLost())return draw.apply(this,args);
  ext??=gl.createQuery&&gl.getExtension('EXT_disjoint_timer_query_webgl2')||false;
  if(!ext)return draw.apply(this,args);
  query=gl.createQuery();
  gl.beginQuery(ext.TIME_ELAPSED_EXT,query);
  try{return draw.apply(this,args)}finally{gl.endQuery(ext.TIME_ELAPSED_EXT)}
 };
 gauges.set(renderer.domElement,{
  poll(){
   if(!query)return;
   if(gl.isContextLost()){query=null;return}
   if(!gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE))return;
   if(!gl.getParameter(ext.GPU_DISJOINT_EXT)){total+=gl.getQueryParameter(query,gl.QUERY_RESULT)/1e6;samples++}
   gl.deleteQuery(query);query=null
  },
  take(){
   const ms=samples?total/samples:null;
   total=samples=0;
   return ms
  }
 });
 return renderer
}
const ms=value=>value<10?value.toFixed(1):Math.round(value);
export function present(canvas,now){
 if(!enabled||document.hidden||!canvas.isConnected)return;
 const gauge=gauges.get(canvas);
 gauge?.poll();
 if(canvas!==source||now-last>1500){
  hide();source=canvas;start=last=now;count=script=0;frozen=-Infinity;gauge?.take();
  timer=setTimeout(hide,1800);return
 }
 if(now<=last)return;
 const gap=now-last;
 if(gap>=80&&(gap>freeze||now-frozen>3000)){freeze=gap;frozen=now}
 last=now;count++;
 script+=Math.max(0,Math.min(500,performance.now()-now));
 const span=now-start;
 if(span<750)return;
 const gpu=gauge?.take();
 const text=[Math.round(1000*count/span)+' FPS','CPU '+ms(script/count)+' ms',gpu!=null&&'GPU '+ms(gpu)+' ms',now-frozen<3000&&'khựng '+Math.round(freeze)+' ms'].filter(Boolean).map(part=>part.replaceAll(' ','\u00a0')).join('\u00a0· ');
 start=now;count=script=0;
 if(!badge?.isConnected){
  badge=document.createElement('span');
  badge.id='fpsMeter';badge.setAttribute('aria-hidden','true');
  (canvas.closest('dialog[open]')||document.body).append(badge);
  if(badge.showPopover){
   badge.popover='manual';
   badge.showPopover()
  }
 }
 if(badge.textContent!==text)badge.textContent=text;
 clearTimeout(timer);timer=setTimeout(hide,1800)
}
