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
export function mountMap(view,position){
 view.scrollLeft=position.x*(view.scrollWidth-view.clientWidth);
 view.scrollTop=position.y*(view.scrollHeight-view.clientHeight);
 let drag,frame=0;
 function flush(){
  frame=0;
  if(drag?.active)view.scrollTo(drag.toX,drag.toY)
 }
 view.onscroll=()=>{
  if(view.scrollWidth>view.clientWidth)position.x=view.scrollLeft/(view.scrollWidth-view.clientWidth);
  if(view.scrollHeight>view.clientHeight)position.y=view.scrollTop/(view.scrollHeight-view.clientHeight)
 };
 view.onpointerdown=e=>{
  if(e.pointerType==='mouse'&&!e.button)drag={x:e.clientX,y:e.clientY,left:view.scrollLeft,top:view.scrollTop}
 };
 view.onpointermove=e=>{
  if(!drag||!(e.buttons&1))return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.active){
   if(Math.abs(dx)+Math.abs(dy)<6)return;
   view.setPointerCapture(e.pointerId);drag.active=true
  }
  drag.toX=drag.left-dx;drag.toY=drag.top-dy;
  if(!frame)frame=requestAnimationFrame(flush)
 };
 view.onpointerup=view.onpointercancel=()=>{
  if(frame){cancelAnimationFrame(frame);flush()}
  drag=null
 }
}
