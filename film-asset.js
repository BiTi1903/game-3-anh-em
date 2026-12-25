// The first visit can precede service worker activation. Keep the original
// file URL for existing downloads. Pages adds hashes for resumable ranges.
const cacheName='anh3-intro';
export const partSize=4*1024*1024;
const release={"doc":["8562d3c335e87fd9c3f7a3c6b5093083af7122dd0718e23cfe2ae1b1c6778f10","a72ffd59fb9721031ea917f0a71b193aa44749608adf9aed1d4173c286dd265a","b66f429166a39becf7b6e2741df780e8fb3124d63b986da965009b90a40c3dc5","701866dc57654acdb646850752e53c6c849e04f603c4281a666cd3945f62831c","6d2f38f22b1683ccb19af440f27b5a430f290d25739d0a1c8498184ba9dc63ee","cf32f88c0607af826a6f34040ee788266be7c8485e7734787660a81ce2212da8","2af804361c4dd6981e473ebf713a2ddf24513e11011567dcd2821531dddda55b","f91d4b52f3f4435cda1f789a5d4226b3ab84059f63fe0735da0fb3bd97f5d29c","d15dce63c8a8e35e2e572a50089c4bae743a2aa4fc4196d9c65782027bf1e4a9","93c22e364763c6e005517e173e1f204bd8c3c09ca9090329eea9139afc3061a9","98aa19433ed7aa3ad9aecfce3ebe929eb34eb0dedddda58bc4e3dad0963af6e6","a4eed276531f9edfbc6467777be432eb7f7caf3c64460627cf54529b7be7afcf"],"ngang":["adaa206accca12f061ef9d360598d7b96835627f56f84c499dc4b9b8a16953dd","8cfc47e270b950b92195327273485395174674e3dfb96a41deaec12dc20009bd","3199117b47c142b4c9e675eda46c927340a9904f66a8f0316546e63329624ab3","b75059afae7607d0d069d2bd83af3999d0a3e9d189be69ef91856dfc7585003a","9f688bf09fbdcd27a1fb27b20b3f9529ed376c3e8ec1a7ecb553b9913e0795ed","3fcd9013204f788808546563c4b15ec2d31334a2b4f260162c1978a63abaeff1","c2bfc2700348f18b4ca63ff51f8ede19b28cb5c87e25f0cf323ec1da14501aa4","4a0fb6094b84185f31d629df816908daa54d58874061a8146096ca93dd75d024","03dfb9ffef3807c787082c03d3d6cd7a22690c47ab28b134c07200045d5a0636","2b5778d22b1433fff6a43dbe61843e7fc8d3ec47ba159275ca06de51734451e4","b0c590e2a5b26307666256bd7f4effdc14eecd8501c03cdac63e9c84fb3cecf0","1840f503b0c7c0a910923a92d26fb0c307a74012085145e5f3b580b364c0a042"]};
export function filmAsset(portrait,light){
 const name=portrait?'doc':'ngang',path='intro/'+name;
 // A first visit gets the 4 MB copy, sharp enough for a phone. It is streamed
 // once and not kept.
 if(light)return {poster:path+'.webp?v=25s',url:new URL(path+'-720.mp4?v=25s',document.baseURI).href,
  bytes:portrait?4024327:4043225,label:'HD',size:portrait?[720,1280]:[1280,720]};
 return {poster:path+'.webp?v=25s',url:new URL(path+'-4k.mp4?v=25s',document.baseURI).href,
  bytes:portrait?48258457:48273334,hashes:release?.[name],label:'4K',size:portrait?[2160,3840]:[3840,2160]}
}
const partURL=(film,i)=>film.url+'&part='+i+'-'+film.hashes[i];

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
 // second 48 MB copy. Keep the other orientation if it was downloaded.
 writing=(async()=>{
  const cache=await caches.open(cacheName);
  if(!film.pieces)await store(cache,film.url,blob);
  const current=new Set();
  for(const item of [filmAsset(true),filmAsset(false)]){
   if(item.url!==film.url||!film.pieces)current.add(item.url);
   if(item.url!==film.url||film.pieces)item.hashes?.forEach((_,i)=>current.add(partURL(item,i)))
  }
  for(const entry of await cache.keys())if(!current.has(entry.url))await cache.delete(entry)
 })().catch(()=>{})
}
export async function filmBytes(){
 try{
  await writing;
  const cache=await caches.open(cacheName);
  const sizes=await Promise.all((await cache.keys()).map(async key=>{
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
 if(length&&length!==bytes)throw Error('Unexpected trailer size');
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
 if(blob.size!==bytes)throw Error('Incomplete trailer');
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
  if(response.status!==200||response.headers.has('Content-Range'))throw Error('Incomplete trailer');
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
     throw Error('Unexpected trailer range')
    }
    const blob=await read(res,length(i),n=>{counted+=n;report(n)});
    if(!await matches(blob,hashes[i]))throw Error('Corrupt trailer range');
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
  if(!valid(first,i))throw Error('Unexpected trailer range');
  await Promise.all(Array.from({length:Math.min(4,queue.length+1)},async(_,lane)=>{
   if(lane===0)await part(i,first);
   while(queue.length&&!signal.aborted)await part(queue.shift())
  }))
 }
 if(signal.aborted||received!==bytes)throw Error('Incomplete trailer');
 return new Blob(pieces,{type:'video/mp4'})
}
