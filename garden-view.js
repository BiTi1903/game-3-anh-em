import {tiers,floors} from './farm.js?v=b78cc6f1dc90';

// A mounted garden keeps its own scroll position across inventory changes.
export function gardenGestures(root,state,execute,tone,simple){
 const $=q=>root.querySelector(q);
 let altitude=0,offset=0,visibility;
 function disconnect(){
  visibility?.disconnect();visibility=null
 }
 function fly(n,smooth=true){
  const grove=$('.grove'),row=grove?.querySelector('.cloudRow[data-floor="'+n+'"]');
  if(!row)return;
  const top=grove.scrollTop+row.getBoundingClientRect().top-grove.getBoundingClientRect().top-(grove.clientHeight-row.clientHeight)/2;
  grove.scrollTo({top,behavior:smooth&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
  highlight(Math.min(n,tiers(state())-1))
 }
 function highlight(n){
  altitude=n;root.dataset.sky=n;
  const sky=$('.weather');
  if(sky&&sky.dataset.level!==String(n)){
   sky.dataset.level=n;
   const count=(simple?3:6)*(n+1);
   sky.innerHTML='<div class="aurora"></div><div class="moon"></div>'+Array.from({length:count},(_,i)=>
    '<i style="--x:'+((i*47+5)%99)+'%;--y:'+((i*23+7)%96)+'%;--wait:-'+((i*71)%130)/10+'s;--rate:'+(7+(i%7))+'s;--size:'+(5+i%6)+'px"></i>'
   ).join('')+(n===4?'<b></b><b></b><b></b>':'')
  }
  for(const b of root.querySelectorAll('.stop'))b.setAttribute('aria-current',String(+b.dataset.index===n))
 }
 function mountGarden(){
  root.classList.remove('shower');
  const grove=$('.grove'),flight=$('.flight');
  const rows=[...grove.children];
  disconnect();
  if(typeof IntersectionObserver!=='undefined'){
   visibility=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries)target.classList.toggle('outOfView',!isIntersecting)
   },{root:grove,rootMargin:'72px 0px'});
   for(const row of rows)visibility.observe(row)
  }
  grove.scrollTop=grove.scrollHeight-grove.clientHeight-offset;
  highlight(altitude);
  let viewWidth=grove.clientWidth,viewHeight=grove.clientHeight;
  grove.onscroll=()=>{
   if(!grove.isConnected)return;
   // A device rotation can deliver a scroll event before ResizeObserver.
   // Preserve the chosen tier instead of treating that change as a swipe.
   if(viewWidth!==grove.clientWidth||viewHeight!==grove.clientHeight){
    viewWidth=grove.clientWidth;viewHeight=grove.clientHeight;
    fly(altitude,false);return
   }
   offset=grove.scrollHeight-grove.clientHeight-grove.scrollTop;
   const y=grove.getBoundingClientRect().top+grove.clientHeight/2;
   let nearest=0,best=Infinity;
   for(const row of rows){
    const box=row.getBoundingClientRect(),d=Math.abs(box.top+box.height/2-y);
    if(d<best&&!row.classList.contains('sleeping')){nearest=+row.dataset.floor;best=d}
   }
   if(offset<3)nearest=0;
   if(grove.scrollTop<3&&offset>3)nearest=tiers(state())-1;
   if(altitude!==nearest)highlight(nearest)
  };
  // Gestures select a tier by direction. The summit sits above the meadow
  // for wheel, keyboard and pointer users alike. Capture only an actual drag
  // so taps still activate the pot, floor label or numbered stop.
  let swipe,dragged=false;
  flight.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return;
   const plot=e.target.closest('[data-farm=plot]');
   dragged=false;
   swipe={id:e.pointerId,x:e.clientX,y:e.clientY,from:altitude,plot}
  };
  const unmark=()=>flight.querySelectorAll('.swept').forEach(el=>el.classList.remove('swept'));
  function sweepTo(x){
   const cells=swipe.cells;
   const a=cells.indexOf(swipe.plot);
   const b=cells.reduce((best,el,i)=>{
    return x>=swipe.edges[i]?i:best
   },0);
   cells.forEach((el,i)=>el.classList.toggle('swept',(i-a)*(i-b)<=0&&el.dataset.phase===swipe.plot.dataset.phase));
   return +cells[b].dataset.index
  }
  flight.onpointermove=e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   const dx=Math.abs(swipe.x-e.clientX),dy=Math.abs(swipe.y-e.clientY);
   if(!dragged){
    if(Math.max(dx,dy)<10)return;
    swipe.horizontal=swipe.plot&&dx>dy;
    if(swipe.horizontal){
     swipe.cells=[...swipe.plot.parentNode.querySelectorAll('[data-farm=plot]')];
     swipe.edges=swipe.cells.map(el=>{const r=el.getBoundingClientRect();return r.left-.03*r.width})
    }
    dragged=true;flight.setPointerCapture(e.pointerId)
   }
   if(swipe.horizontal)sweepTo(e.clientX)
  };
  flight.onpointercancel=()=>{unmark();swipe=null};
  flight.onpointerup=e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   if(swipe.horizontal){
    const from=+swipe.plot.dataset.index,to=sweepTo(e.clientX);
    unmark();swipe=null;execute('plot',from,to);return
   }
   const dy=swipe.y-e.clientY,from=swipe.from;
   swipe=null;
   if(Math.abs(dy)<19){
    const stop=e.target.closest('.stop');
    if(stop&&!stop.disabled&&!dragged){const n=+stop.dataset.index;tone('lift',n);fly(n)}
    return
   }
   dragged=true;
   const top=tiers(state())-1,n=Math.min(top,Math.max(0,from+Math.sign(dy)));
   if(n!==from){tone('lift',n);fly(n)}
   else if(dy>0&&top<floors.length-1)fly(top+1);
   else fly(n)
  };
  flight.addEventListener('click',e=>{if(dragged&&e.detail)e.stopPropagation()},true)
 }
 return {fly,mountGarden,dispose:disconnect,get altitude(){return altitude},remember(){
  disconnect();
  const old=$('.grove');
  if(old)offset=Math.max(0,old.scrollHeight-old.clientHeight-old.scrollTop)
 }}
}
