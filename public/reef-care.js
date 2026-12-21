// Glass is in screen space. Pan and pinch move the reef behind it.
const positions=[[34,44],[67,64],[71,35],[25,68],[49,56]];
export function reefGlass(anchor,canWipe,remove){
 const spots=new Map();
 let stroke;
 function sync(count){
  if(count===spots.size)return;
  cancel();
  for(const [index,node] of spots){
   if(spots.size<=count)break;
   node.remove();spots.delete(index)
  }
  for(let i=0;i<positions.length&&spots.size<count;i++){
   if(spots.has(i))continue;
   const node=document.createElement('i'),[x,y]=positions[i];
   node.className='smudge';node.setAttribute('aria-hidden','true');
   node.style.left=x+'%';node.style.top=y+'%';
   anchor.before(node);spots.set(i,node)
  }
 }
 function cancel(){
  if(stroke)for(const {node} of stroke.stains)node.style.opacity='';
  stroke=null
 }
 function start(e,zoomed){
  if(!spots.size||!canWipe())return false;
  const stains=[];
  for(const [index,node] of spots){
   const r=node.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,radius=r.width*.4;
   if(zoomed&&Math.hypot(e.clientX-x,e.clientY-y)>radius)continue;
   stains.push({index,node,x,y,radius,left:28})
  }
  if(!stains.length)return false;
  stroke={x:e.clientX,y:e.clientY,stains};
  return true
 }
 // Clip the segment to each patch so sparse touch events work on slow phones.
 function move(e){
  if(!stroke)return;
  const {x,y,stains}=stroke,dx=e.clientX-x,dy=e.clientY-y,len=Math.hypot(dx,dy);
  if(!len)return;
  for(const s of stains)if(s.left){
   const a=s.x-x,b=s.y-y,along=(a*dx+b*dy)/len,across=(a*dy-b*dx)/len;
   const half=Math.sqrt(Math.max(0,s.radius*s.radius-across*across));
   const hit=Math.min(len,along+half)-Math.max(0,along-half);
   if(hit<=0)continue;
   s.left=Math.max(0,s.left-hit);
   s.node.style.opacity=.12+.88*s.left/28
  }
  stroke.x=e.clientX;stroke.y=e.clientY
 }
 function finish(e){
  if(!stroke)return;
  move(e);
  const hits=stroke.stains.filter(s=>!s.left);
  cancel();
  if(hits.length&&canWipe())remove(hits.length,n=>{
   for(const {index,node} of hits.slice(0,n)){node.remove();spots.delete(index)}
  })
 }
 function key(e){
  if(!spots.size||stroke||!canWipe()||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  if(!e.repeat)remove(1,()=>{})
 }
 return {sync,start,move,finish,cancel,key,first:()=>spots.values().next().value}
}
