// Measure only the part of a pointer stroke inside each stain. Long sparse
// touch moves on slower phones must clean the same path as short moves.
export function wipeGlass(book,dirt,close,complete){
 const spots=[[50,50],[21,28],[78,68],[26,77],[75,22]].slice(0,Math.min(5,dirt));
 book.innerHTML='<div class="wipeGlass"><div class="reefHead"><h3>Vuốt sạch rêu</h3><b aria-live="polite"></b>'+close+'</div>'+
  '<div class="scrubField" tabindex="0" role="group" aria-label="Kéo qua rêu hoặc dùng phím mũi tên">'+
  spots.map(([x,y])=>'<i class="smudge" style="left:'+x+'%;top:'+y+'%"></i>').join('')+
  '<i class="sponge" hidden></i></div></div>';
 const field=book.querySelector('.scrubField'),brush=field.lastElementChild,status=book.querySelector('.reefHead b');
 const stains=spots.map(([x,y],i)=>({x:x/100,y:y/100,node:field.children[i],left:42}));
 let done=0,drag,x,y;
 const update=()=>status.textContent=done+' / '+stains.length;
 update();
 function stroke(nx,ny,r){
  if(!book.open||done===stains.length)return;
  nx=Math.max(0,Math.min(r.width,nx));ny=Math.max(0,Math.min(r.height,ny));
  const dx=nx-x,dy=ny-y,len=Math.hypot(dx,dy);
  if(len){
   for(const s of stains)if(s.left>0){
    const a=s.x*r.width-x,b=s.y*r.height-y;
    const along=(a*dx+b*dy)/len,across=(a*dy-b*dx)/len;
    const half=Math.sqrt(Math.max(0,36**2-across**2));
    const hit=Math.min(len,along+half)-Math.max(0,along-half);
    if(hit<=0)continue;
    s.left=Math.max(0,s.left-hit);
    s.node.style.opacity=s.left?(.32+.68*s.left/42):0;
    if(!s.left){done++;update()}
   }
  }
  x=nx;y=ny;brush.hidden=false;brush.style.transform='translate('+x+'px,'+y+'px) rotate(-20deg)';
  if(done===stains.length&&drag===undefined)complete()
 }
 field.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  drag=e.pointerId;field.setPointerCapture(drag);
  const r=field.getBoundingClientRect();
  x=e.clientX-r.left;y=e.clientY-r.top;stroke(x,y,r)
 };
 field.onpointermove=e=>{
  if(e.pointerId!==drag)return;
  const r=field.getBoundingClientRect();stroke(e.clientX-r.left,e.clientY-r.top,r)
 };
 field.onpointercancel=field.onpointerup=field.onlostpointercapture=e=>{
  if(drag!==e.pointerId)return;
  drag=undefined;brush.hidden=true;
  if(done===stains.length&&book.open)complete()
 };
 field.onkeydown=e=>{
  const step={ArrowUp:[0,-18],ArrowDown:[0,18],ArrowLeft:[-18,0],ArrowRight:[18,0]}[e.key];
  if(!step||drag!==undefined)return;
  e.preventDefault();
  const r=field.getBoundingClientRect();x??=r.width/2;y??=r.height/2;
  stroke(x+step[0],y+step[1],r)
 }
}
