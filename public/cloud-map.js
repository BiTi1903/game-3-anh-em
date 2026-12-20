// Curves and anchors share a 100 × 100 coordinate system in both layouts.
const routes=[
 'M26 30 C42 12 54 44 74 21 Q65 40 50 50 Q27 63 26 76 C48 61 61 86 74 67',
 'M13 60 C15 14 30 65 36 34 C47 15 45 85 64 62 S80 70 87 34'
];
export function skyRoute(){
 return routes.map(d=>'<svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+
  '<path d="'+d+'" fill="none" stroke="#3689ad" opacity=".45" vector-effect="non-scaling-stroke" stroke-width="6"/>'+
  '<path d="'+d+'" fill="none" stroke="#fff9b4" vector-effect="non-scaling-stroke" stroke-width="4" stroke-linecap="round" stroke-dasharray="3 10"/></svg>').join('')
}

// Touch screens use native pan. On desktop capture the mouse only after
// crossing the drag threshold, so clicks on islands still open them.
export function mountMap(view,position,zoom){
 const ratio=(value,limit)=>Math.max(0,Math.min(1,value/limit));
 let drag,frame=0,width,height,maxX,maxY;
 function restore(){
  width=view.clientWidth;height=view.clientHeight;
  maxX=view.scrollWidth-width;maxY=view.scrollHeight-height;
  view.scrollLeft=position.x*maxX;
  view.scrollTop=position.y*maxY
 }
 restore();
 // Native one-finger pan stays intact. A pinch changes the map scale once
 // per gesture and anchors the new viewport on the point between fingers.
 let pinch;
 const span=(a,b)=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
 function magnify(on,x,y){
  if(on){
   const box=view.getBoundingClientRect();
   position.x=ratio(x-box.left,width);position.y=ratio(y-box.top,height)
  }
  zoom(on)
 }
 view.addEventListener('touchstart',e=>{
  const [a,b]=e.touches;
  pinch=b?span(a,b):0
 },{passive:true});
 view.addEventListener('touchmove',e=>{
  if(!pinch||e.touches.length!==2)return;
  if(e.cancelable)e.preventDefault();
  const [a,b]=e.touches,scale=span(a,b)/pinch;
  if(scale>.84&&scale<1.18)return;
  pinch=0;
  magnify(scale>1,(a.clientX+b.clientX)/2,(a.clientY+b.clientY)/2)
 },{passive:false});
 view.onwheel=e=>{
  if(!e.deltaY)return;
  if(e.cancelable)e.preventDefault();
  magnify(e.deltaY<0,e.clientX,e.clientY)
 };
 function flush(){
  frame=0;
  if(drag?.active&&view.isConnected)view.scrollTo(drag.toX,drag.toY)
 }
 view.onscroll=()=>{
  // Rotation can dispatch scroll before ResizeObserver. Keep the previous
  // normalized position, and ignore iOS overscroll beyond either edge.
  if(!view.isConnected)return;
  if(view.clientWidth!==width||view.clientHeight!==height){restore();return}
  if(maxX>0)position.x=ratio(view.scrollLeft,maxX);
  if(maxY>0)position.y=ratio(view.scrollTop,maxY)
 };
 view.onpointerdown=e=>{
  if((maxX||maxY)&&e.pointerType==='mouse'&&!e.button)drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop}
 };
 view.onpointermove=e=>{
  if(drag?.id!==e.pointerId||!(e.buttons&1))return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active){
   if(Math.abs(dx)+Math.abs(dy)<6)return;
   view.setPointerCapture(e.pointerId);drag.active=true
  }
  drag.toX=drag.left-dx;drag.toY=drag.top-dy;
  if(!frame)frame=requestAnimationFrame(flush)
 };
 view.onpointerup=view.onpointercancel=view.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  if(frame){cancelAnimationFrame(frame);flush()}
  drag=null
 };
 return restore
}
