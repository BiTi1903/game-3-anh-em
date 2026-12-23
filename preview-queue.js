// One worker shared by the dressing room, nursery and aquarium. Do not post
// a backlog of obsolete looks when the player swipes through several tabs.
let worker,strikes=0,resting=0,id=0,expiry;
const requests=new Map();
function retire(){
 clearTimeout(expiry);worker?.terminate();worker=null;
 for(const resolve of requests.values())resolve(null);
 requests.clear()
}
// One slow download or a phone put to sleep must not send every later picture
// to the page thread. Rest a little longer after each failure in a row and
// give up only at the third. Any finished picture clears the count.
function unavailable(){
 strikes++;resting=performance.now()+4000*strikes;retire()
}
function overdue(){
 // Timers of a hidden page say nothing about the worker.
 if(globalThis.document?.hidden)expiry=setTimeout(overdue,5000);
 else unavailable()
}
export function warmPreviews(){
 if(strikes>2||performance.now()<resting||!globalThis.Worker||!globalThis.OffscreenCanvas)return null;
 try{
  if(!worker){
   worker=new Worker(new URL('./preview-worker.js?v=6839b91792aa',import.meta.url),{type:'module'});
   worker.onmessage=({data})=>{
    const resolve=requests.get(data.id);
    if(!resolve){data.image?.close?.();return}
    requests.delete(data.id);resolve(data.image);
    if(data.image)strikes=0;
    clearTimeout(expiry);
    if(requests.size)expiry=setTimeout(overdue,5000);
    else expiry=setTimeout(retire,8000)
   };
   worker.onerror=e=>{e.preventDefault();unavailable()};
   worker.onmessageerror=unavailable;
   expiry=setTimeout(retire,8000)
  }
  return worker
 }catch{unavailable();return null}
}
export function offscreen(type,key,transfer=[]){
 if(!warmPreviews())return null;
 try{
  clearTimeout(expiry);
  expiry=setTimeout(overdue,5000);
  const order=++id;
  worker.postMessage({type,key,id:order},transfer);
  return new Promise(resolve=>requests.set(order,resolve))
 }catch{unavailable();return null}
}

// Only finished bitmaps survive a panel close. The cache is bounded per kind.
const stores=new Map();
export function previewQueue(root,attribute,capacity,draw){
 if(!stores.has(attribute))stores.set(attribute,new Map());
 const cache=stores.get(attribute),pending=new Set();
 let frame=0,version=0,busy=false,observer;
 function copy(node,image){
  const ctx=node.getContext('2d');
  ctx.clearRect(0,0,node.width,node.height);
  ctx.drawImage(image,0,0,node.width,node.height);
  node.paintedKey=node.getAttribute(attribute);
  node.classList.add('painted')
 }
 function schedule(){
  if(!busy&&!frame&&pending.size)frame=requestAnimationFrame(next)
 }
 async function next(){
  frame=0;
  if(!root.isConnected||root.matches('dialog:not([open])'))return;
  const node=pending.values().next().value;
  if(!node)return;
  const key=node.getAttribute(attribute),stamp=version;
  busy=true;
  try{
   let image=cache.get(key);
   if(!image){
    image=await offscreen(attribute,key);
    if(stamp!==version||!root.isConnected){image?.close();return}
    if(!pending.has(node)){image?.close();return}
    // A concurrent panel may have finished the same preview first.
    if(cache.has(key)){image?.close();image=cache.get(key)}
    image??=draw(key);
    if(!cache.has(key)&&cache.size>=capacity){
     const oldest=cache.keys().next().value;
     cache.get(oldest).close?.();cache.delete(oldest)
    }
    cache.set(key,image)
   }
   for(const el of pending)if(el.getAttribute(attribute)===key){
    pending.delete(el);observer.unobserve(el);copy(el,image)
   }
  }finally{busy=false;schedule()}
 }
 function reset(){
  version++;observer?.disconnect();observer=null;pending.clear();cancelAnimationFrame(frame);frame=0
 }
 function update(){
  reset();
  observer=new IntersectionObserver((entries,source)=>{
   if(source!==observer)return;
   for(const {target,isIntersecting} of entries){
    if(isIntersecting&&root.contains(target))pending.add(target);
    else pending.delete(target)
   }
   schedule()
  },{root,rootMargin:'14px'});
  for(const el of root.querySelectorAll('['+attribute+']')){
   const key=el.getAttribute(attribute),hit=cache.get(key);
   if(hit){
    if(el.classList.contains('painted')&&el.paintedKey===key)continue;
    cache.delete(key);cache.set(key,hit);copy(el,hit)
   }else{el.classList.remove('painted');observer.observe(el)}
  }
 }
 return {update,reset,dispose:reset}
}
