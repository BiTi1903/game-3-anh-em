// Share the scheduling policy, not the model or renderer. Work only on visible
// uncached portraits and drop the queue when a panel changes.
export function previewQueue(root,attribute,capacity,draw){
 const cache=new Map(),pending=new Set();
 let frame=0;
 function copy(node,image){
  node.getContext('2d').drawImage(image,0,0);
  node.classList.add('painted')
 }
 function next(){
  frame=0;
  const first=pending.values().next().value;
  if(!first||!root.isConnected||root.matches('dialog:not([open])'))return;
  const key=first.getAttribute(attribute);
  const image=cache.get(key)||draw(key);
  if(!cache.has(key)&&cache.size>=capacity)cache.delete(cache.keys().next().value);
  cache.set(key,image);
  for(const node of pending)if(node.getAttribute(attribute)===key){
   copy(node,image);observer.unobserve(node);pending.delete(node)
  }
  if(pending.size)frame=requestAnimationFrame(next)
 }
 const observer=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&root.contains(target))pending.add(target);
   else pending.delete(target)
  }
  if(!frame&&pending.size)frame=requestAnimationFrame(next)
 },{root,rootMargin:'48px'});
 function reset(){observer.disconnect();pending.clear();cancelAnimationFrame(frame);frame=0}
 function update(){
  reset();
  for(const el of root.querySelectorAll('['+attribute+']')){
   const hit=cache.get(el.getAttribute(attribute));
   if(hit)copy(el,hit);else observer.observe(el)
  }
 }
 return {update,reset,dispose(){reset();cache.clear()}}
}
