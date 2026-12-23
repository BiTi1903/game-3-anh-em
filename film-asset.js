// The very first visit can precede service worker activation. Keep only the
// orientation the player actually watched, independently of the optional packs.
const cacheName='anh3-intro';
export function filmAsset(portrait){
 const path=portrait?'intro/doc':'intro/ngang';
 return {poster:path+'.webp?v=25s',url:new URL(path+'-4k.mp4?v=25s',document.baseURI).href,
  bytes:portrait?48258457:48273334}
}
export async function savedFilm({url,bytes}){
 try{
  const cache=await caches.open(cacheName),hit=await cache.match(url);
  if(!hit)return;
  const blob=await hit.blob();
  if(blob.size===bytes)return blob;
  await cache.delete(url)
 }catch{/* Private browsing may not have Cache Storage. */}
}

let writing;
export function saveFilm({url,bytes},blob){
 // Cache a Blob after the decoder has accepted it, without a second request
 // or a second 48 MB array on the main thread.
 writing=(async()=>{
  const cache=await caches.open(cacheName);
  await cache.put(url,new Response(blob,{headers:{'Content-Type':'video/mp4','Content-Length':String(bytes)}}));
  const current=[filmAsset(true).url,filmAsset(false).url];
  for(const entry of await cache.keys())if(!current.includes(entry.url))await cache.delete(entry)
 })().catch(()=>{})
}
export async function filmBytes(){
 try{
  await writing;
  const cache=await caches.open(cacheName);
  let total=0;
  for(const key of await cache.keys()){
   const response=await cache.match(key);
   total+=Number(response?.headers.get('Content-Length'))||0
  }
  return total
 }catch{return 0}
}
export async function clearFilms(){
 await writing;
 await caches.delete(cacheName)
}

export async function downloadFilm({url,bytes},signal,progress,retry){
 const res=await fetch(url,{signal,priority:'high',cache:retry?'reload':'default'});
 if(res.status!==200||res.headers.has('Content-Range'))throw Error('Incomplete trailer');
 const length=res.headers.has('Content-Encoding')?0:Number(res.headers.get('Content-Length'));
 if(length&&length!==bytes)throw Error('Unexpected trailer size');
 let blob;
 if(res.body&&typeof TransformStream==='function'){
  let received=0;
  const stream=res.body.pipeThrough(new TransformStream({
   transform(chunk,controller){
    received+=chunk.byteLength;
    progress(received);
    controller.enqueue(chunk)
   }
  }));
  blob=await new Response(stream,{headers:{'Content-Type':'video/mp4'}}).blob()
 }else blob=await res.blob();
 if(blob.size!==bytes)throw Error('Incomplete trailer');
 return blob
}
