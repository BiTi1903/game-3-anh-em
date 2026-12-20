import {stage} from './doll.js?v=8dd2139d2fd3';

// Only the selected pet needs a live scene. Draw the visible residents, one
// per frame, into a single offscreen software renderer and reuse the pictures.
export function gallery(page){
 const cache=new Map(),queue=new Set(),scratch=document.createElement('canvas');
 let render,frame=0;
 function draw(){
  frame=0;
  const el=queue.values().next().value;
  if(!el)return;
  const key=el.dataset.portrait;
  if(!cache.has(key)){
   const [id,grade,mastery,lineage]=key.split('-').map(Number);
   render??=stage(scratch,true,true);
   const look=[];look[32]=id;look[51]=grade;
   render.dress(-1,look,false,false,mastery,lineage);
   const tile=document.createElement('canvas');
   tile.width=tile.height=100;
   tile.getContext('2d').drawImage(scratch,0,0,100,100);
   if(cache.size>=42)cache.delete(cache.keys().next().value);
   cache.set(key,tile)
  }
  for(const node of queue)if(node.dataset.portrait===key){
   copy(node);queue.delete(node);observer.unobserve(node)
  }
  if(queue.size)frame=requestAnimationFrame(draw)
 }
 function copy(el){
  el.getContext('2d').drawImage(cache.get(el.dataset.portrait),0,0);
  el.classList.add('painted')
 }
 const observer=new IntersectionObserver(entries=>{
  for(const item of entries){
   if(item.isIntersecting&&item.target.isConnected)queue.add(item.target);
   else queue.delete(item.target)
  }
  if(!frame&&queue.size)frame=requestAnimationFrame(draw)
 },{root:page,rootMargin:'60px'});
 function reset(){
  observer.disconnect();queue.clear();cancelAnimationFrame(frame);frame=0
 }
 return {
  update(){
   reset();
   for(const el of page.querySelectorAll('[data-portrait]')){
    if(cache.has(el.dataset.portrait))copy(el);
    else observer.observe(el)
   }
  },
  dispose(){reset();render?.dispose();cache.clear()}
 }
}
