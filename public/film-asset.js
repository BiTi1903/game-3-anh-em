// The owner has put the opening film away for now (29/12/2026): no button, no question
// and no download. The files stay in the repository. Set this to true to bring it back.
export const filmShown=false;
// The first visit can precede service worker activation. Keep the original
// file URL for existing downloads. Pages adds hashes for resumable ranges.
const cacheName='anh3-intro';
export const partSize=4*1024*1024;
const release=null;
export const filmSeconds=47.6;
export function filmAsset(portrait,modest){
 portrait=!!portrait;
 const name=portrait?'doc':'ngang',path='intro/'+name;
 // The Full HD copy is the light choice, and the only one for a device whose
 // video decoder stops below 2K.
 if(modest)return {portrait,poster:path+'.webp?v=48s',url:new URL(path+'-1080.mp4?v=48s',document.baseURI).href,
  bytes:portrait?18172638:18197813,label:'Full HD',size:portrait?[1080,1920]:[1920,1080]};
 return {portrait,poster:path+'.webp?v=48s',url:new URL(path+'-1440.mp4?v=48s',document.baseURI).href,
  bytes:portrait?73005162:72841457,hashes:release?.[name],label:'2K',size:portrait?[1440,2560]:[2560,1440]}
}
let sharp;
// Ask the device once. A browser that cannot tell gets the 2K film as well.
export const plays2K=portrait=>sharp??=(async()=>{
 try{
  const [width,height]=filmAsset(portrait).size;
  const answer=await navigator.mediaCapabilities.decodingInfo({type:'file',video:{contentType:'video/mp4; codecs="avc1.640032"',width,height,bitrate:12e6,framerate:30}});
  return answer.supported
 }catch{return true}
})();
const partURL=(film,i)=>film.url+'&part='+i+'-'+film.hashes[i];
// The one list of what the film may be stored as: upright and sideways, each in
// 2K and in Full HD. Saving, counting and cleaning up all go by it.
const editions=()=>[true,false].flatMap(portrait=>[false,true].map(modest=>filmAsset(portrait,modest)));
const partsOf=film=>(film.hashes||[]).map((_,i)=>partURL(film,i));
const kept=()=>new Set(editions().flatMap(film=>[film.url,...partsOf(film)]));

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
function store(cache,key,blob){
 return cache.put(key,new Response(blob,{headers:{'Content-Type':'video/mp4','Content-Length':String(blob.size)}}))
}
export function saveFilm(film,blob){
 // The verified pieces are already playable as one Blob. Do not write a
 // second copy. Keep the other orientation if it was downloaded, and only the
 // edition that was watched of this one.
 writing=(async()=>{
  const cache=await caches.open(cacheName);
  const current=new Set(film.pieces?partsOf(film):[film.url]);
  for(const item of editions())if(item.portrait!==film.portrait)for(const key of [item.url,...partsOf(item)])current.add(key);
  // Clean up first: a phone that is nearly full may need that very space.
  for(const entry of await cache.keys())if(!current.has(entry.url))await cache.delete(entry);
  if(!film.pieces)await store(cache,film.url,blob)
 })().catch(()=>{})
}
export async function filmBytes(){
 try{
  await writing;
  const cache=await caches.open(cacheName),current=kept();
  const sizes=await Promise.all((await cache.keys()).map(async key=>{
   // Free the space of a film from an older release.
   if(!current.has(key.url)){await cache.delete(key);return 0}
   const response=await cache.match(key);
   return Number(response?.headers.get('Content-Length'))||0
  }));
  return sizes.reduce((a,b)=>a+b,0)
 }catch{return 0}
}
export async function clearFilms(){
 await writing;
 await caches.delete(cacheName)
}

async function read(res,bytes,progress){
 const length=res.headers.has('Content-Encoding')?0:Number(res.headers.get('Content-Length'));
 if(length&&length!==bytes)throw Error('Unexpected film size');
 let blob;
 if(res.body&&typeof TransformStream==='function'){
  const stream=res.body.pipeThrough(new TransformStream({
   transform(chunk,controller){
    progress(chunk.byteLength);
    controller.enqueue(chunk)
   }
  }));
  blob=await new Response(stream,{headers:{'Content-Type':'video/mp4'}}).blob()
 }else{
  blob=await res.blob();
  progress(blob.size)
 }
 if(blob.size!==bytes)throw Error('Incomplete film');
 return blob
}
async function matches(blob,hash){
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',await blob.arrayBuffer()));
 return Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')===hash
}

export async function downloadFilm(film,signal,progress,retry){
 const {url,bytes,hashes}=film;
 let received=0,transferred=0;
 const options={signal,priority:'high',cache:retry?'reload':'default'};
 function report(count){
  received+=count;transferred+=count;
  progress(received,transferred)
 }
 async function whole(response){
  if(response.status!==200||response.headers.has('Content-Range'))throw Error('Incomplete film');
  received=0;
  const blob=await read(response,bytes,report);
  film.pieces=null;
  return blob
 }
 if(!hashes||!globalThis.crypto?.subtle)return whole(await fetch(url,options));

 // Persist finished ranges, including when the connection changes mid-load.
 // Retain them in memory too if the WebView has denied storage.
 let cache;
 try{cache=await caches.open(cacheName)}catch{}
 const pieces=film.pieces??=new Array(hashes.length);
 const start=i=>i*partSize;
 const end=i=>Math.min(bytes,start(i+1))-1;
 const length=i=>end(i)-start(i)+1;
 const queue=[];
 for(let i=0;i<hashes.length;i++){
  if(!pieces[i]&&cache){
   try{
    const hit=await cache.match(partURL(film,i));
    if(hit){
     const blob=await hit.blob();
     if(blob.size===length(i)&&await matches(blob,hashes[i]))pieces[i]=blob;
     else await cache.delete(partURL(film,i))
    }
   }catch{/* The network can still supply this range. */}
  }
  if(pieces[i]){received+=length(i);progress(received,transferred)}
  else queue.push(i)
 }
 // Avoid contending for the browser's single partial HTTP cache entry.
 // Only the verified ranges in Cache Storage should survive a reload.
 function request(i){
  return fetch(url,{...options,cache:'no-store',headers:{Range:'bytes='+start(i)+'-'+end(i)}})
 }
 function valid(response,i){
  return response.status===206&&response.headers.get('Content-Range')==='bytes '+start(i)+'-'+end(i)+'/'+bytes
 }
 async function part(i,response){
  for(let attempt=0;attempt<2;attempt++){
   let counted=0;
   try{
    const res=response||await request(i);
    if(!valid(res,i)){
     await res.body?.cancel();
     throw Error('Unexpected film range')
    }
    const blob=await read(res,length(i),n=>{counted+=n;report(n)});
    if(!await matches(blob,hashes[i]))throw Error('Corrupt film range');
    pieces[i]=blob;
    if(cache)await store(cache,partURL(film,i),blob).catch(()=>{});
    return
   }catch(error){
    received-=counted;
    if(signal.aborted||attempt)throw error;
    response=null
   }
  }
 }
 if(queue.length){
  // Check the first response before starting other requests. Servers that
  // ignore Range return the whole MP4 once, never four copies.
  const i=queue.shift(),first=await request(i);
  if(first.status===200)return whole(first);
  if(first.status===416)return whole(await fetch(url,options));
  if(!valid(first,i))throw Error('Unexpected film range');
  await Promise.all(Array.from({length:Math.min(4,queue.length+1)},async(_,lane)=>{
   if(lane===0)await part(i,first);
   while(queue.length&&!signal.aborted)await part(queue.shift())
  }))
 }
 if(signal.aborted||received!==bytes)throw Error('Incomplete film');
 return new Blob(pieces,{type:'video/mp4'})
}
