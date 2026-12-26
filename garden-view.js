import {tiers,floors} from './farm.js?v=4442ab9e092c';

// A mounted garden keeps its own scroll position across inventory changes.
export function gardenGestures(root,state,execute,tone,simple,updatePlots){
 const $=q=>root.querySelector(q);
 let altitude=0,offset=0,visibility,destination,unbind;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function disconnect(){
  unbind?.();unbind=null;
  visibility?.disconnect();visibility=null
 }
 function fly(n,smooth=true){
  const grove=$('.grove'),row=grove?.querySelector('.cloudRow[data-floor="'+n+'"]');
  if(!row)return;
  const top=grove.scrollTop+row.getBoundingClientRect().top-grove.getBoundingClientRect().top-(grove.clientHeight-row.clientHeight)/2;
  destination=Math.max(0,Math.min(grove.scrollHeight-grove.clientHeight,top));
  grove.scrollTo({top:destination,behavior:smooth&&!reduced.matches?'smooth':'instant'});
  highlight(Math.min(n,tiers(state())-1))
 }
 function highlight(n){
  const sky=$('.weather');
  if(altitude===n&&sky?.dataset.level===String(n))return;
  altitude=n;root.dataset.sky=n;
  if(sky){
   sky.dataset.level=n;
   // Keep animated particles alive between tiers. Add a group only the
   // first time it is needed, then hide the extra groups on the way down.
   if(!sky.children.length)sky.innerHTML='<div class="aurora"></div><div class="moon"></div>';
   const count=simple?3:6;
   for(let level=sky.children.length-2;level<=n;level++){
    const group=document.createElement('span');
    group.innerHTML=Array.from({length:count},(_,j)=>{
     const i=level*count+j;
     return '<i style="--x:'+((i*47+5)%99)+'%;--y:'+((i*23+7)%96)+'%;--wait:-'+((i*71)%130)/10+'s;--rate:'+(7+(i%7))+'s;--size:'+(5+i%6)+'px"></i>'
    }).join('')+(level===4?'<b></b><b></b><b></b>':'');
    sky.append(group)
   }
   for(let i=2;i<sky.children.length;i++)if(sky.children[i].hidden!==(i>n+2))sky.children[i].hidden=i>n+2
  }
  for(const b of root.querySelectorAll('.stepTier')){
   const target=n+Number(b.dataset.index);
   b.disabled=target<0||target>=tiers(state())
  }
  for(const b of root.querySelectorAll('.stop')){
   const current=String(+b.dataset.index===n);
   if(b.getAttribute('aria-current')!==current)b.setAttribute('aria-current',current)
  }
 }
 function mountGarden(){
  root.classList.remove('shower');
  const grove=$('.grove'),flight=$('.flight');
  const rows=[...grove.children];
  disconnect();
  if(typeof IntersectionObserver!=='undefined'){
   visibility=new IntersectionObserver(entries=>{
    if(!grove.isConnected)return;
    for(const {target,isIntersecting} of entries){
     if(isIntersecting&&target.classList.contains('outOfView')){
      target.classList.remove('outOfView');updatePlots(target)
     }else if(!isIntersecting)target.classList.add('outOfView')
    }
   },{root:grove,rootMargin:'72px 0px'});
   for(const row of rows)visibility.observe(row)
  }
  destination=null;
  grove.scrollTop=grove.scrollHeight-grove.clientHeight-offset;
  highlight(altitude);
  let viewWidth,viewHeight,range,centers;
  function measure(){
   viewWidth=grove.clientWidth;viewHeight=grove.clientHeight;
   range=grove.scrollHeight-viewHeight;
   const origin=grove.scrollTop-grove.getBoundingClientRect().top-viewHeight/2;
   centers=rows.filter(row=>!row.classList.contains('sleeping')).map(row=>{
    const box=row.getBoundingClientRect();
    return {floor:+row.dataset.floor,top:origin+box.top+box.height/2}
   })
  }
  measure();
  // A floor button owns the target until the player scrolls manually.
  // A short stack may show two floors at the same physical scroll offset.
  grove.onwheel=grove.onkeydown=()=>{destination=null};
  grove.onscroll=()=>{
   if(!grove.isConnected)return;
   // A device rotation can deliver a scroll event before ResizeObserver.
   // Preserve the chosen tier instead of treating that change as a swipe.
   if(viewWidth!==grove.clientWidth||viewHeight!==grove.clientHeight){
    measure();
    fly(altitude,false);return
   }
   const top=grove.scrollTop;
   offset=range-top;
   if(destination!=null)return;
   let nearest=0,best=Infinity;
   for(const row of centers){
    const distance=Math.abs(row.top-top);
    if(distance<best){nearest=row.floor;best=distance}
   }
   if(offset<3)nearest=0;
   else if(top<3)nearest=tiers(state())-1;
   if(altitude!==nearest)highlight(nearest)
  };
  // Gestures select a tier by direction. The summit sits above the meadow
  // for wheel, keyboard and pointer users alike. Capture only an actual drag
  // so taps still activate the pot, floor label or numbered stop.
  let swipe,dragged=false;
  flight.onpointerdown=e=>{
   if(!e.isPrimary){if(swipe){unmark();swipe=null;dragged=true}return}
   if(e.button!==0)return;
   const plot=e.target.closest('[data-farm=plot]');
   dragged=false;
   swipe={id:e.pointerId,x:e.clientX,y:e.clientY,from:altitude,plot,phase:plot?.dataset.phase}
  };
  const unmark=()=>flight.querySelectorAll('.swept').forEach(el=>el.classList.remove('swept'));
  function sweepTo(x){
   const {cells,edges,phase,first}=swipe;
   let last=0;
   while(last<edges.length&&x>=edges[last])last++;
   if(swipe.last!==last){
    swipe.last=last;
    cells.forEach((el,i)=>el.classList.toggle('swept',(i-first)*(i-last)<=0&&el.dataset.phase===phase))
   }
   return +cells[last].dataset.index
  }
  flight.onpointermove=e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   const dx=Math.abs(swipe.x-e.clientX),dy=Math.abs(swipe.y-e.clientY);
   if(!dragged){
    if(Math.max(dx,dy)<10)return;
    swipe.horizontal=dx>dy;
    if(swipe.horizontal&&!swipe.plot){
     swipe=null;dragged=true;return
    }
    if(swipe.horizontal){
     swipe.cells=[...swipe.plot.parentNode.querySelectorAll('[data-farm=plot]')];
     swipe.first=swipe.cells.indexOf(swipe.plot);
     const boxes=swipe.cells.map(el=>el.getBoundingClientRect());
     swipe.edges=boxes.slice(1).map((r,i)=>(boxes[i].right+r.left)/2)
    }
    dragged=true;flight.setPointerCapture(e.pointerId)
   }
   if(swipe.horizontal)sweepTo(e.clientX)
  };
  flight.onpointercancel=flight.onlostpointercapture=e=>{
   if(e.type==='lostpointercapture'&&e.target!==flight)return;
   if(swipe?.id===e.pointerId){unmark();swipe=null;dragged=true}
  };
  flight.onpointerup=e=>{
   if(!swipe||swipe.id!==e.pointerId)return;
   if(swipe.horizontal){
    const from=+swipe.plot.dataset.index,to=sweepTo(e.clientX);
    const valid=swipe.plot.dataset.phase===swipe.phase&&from!==to;
    const action=swipe.phase==='growing'?'sprinkle':'plot';
    unmark();swipe=null;
    if(valid)execute(action,from,to);
    return
   }
   // Follow the finger. Pull down to bring the higher island into view.
   const dy=e.clientY-swipe.y,from=swipe.from;
   swipe=null;
   if(Math.abs(dy)<19)return;
   dragged=true;
   const top=tiers(state())-1,n=Math.min(top,Math.max(0,from+Math.sign(dy)));
   if(n!==from){tone('lift',n);fly(n)}
   else if(dy>0&&top<floors.length-1)fly(top+1);
   else fly(n)
  };
  const suppress=e=>{if(dragged&&e.detail)e.stopPropagation()};
  flight.addEventListener('click',suppress,true);
  unbind=()=>{
   flight.removeEventListener('click',suppress,true);
   if(swipe)unmark()
  }
 }
 return {fly,mountGarden,dispose:disconnect,get altitude(){return altitude},remember(){
  disconnect();
  const old=$('.grove');
  if(old)offset=Math.max(0,old.scrollHeight-old.clientHeight-old.scrollTop)
 }}
}
