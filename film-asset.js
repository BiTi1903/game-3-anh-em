// The owner has put the opening film away for now (29/12/2026): no button, no question
// and no download. The files stay in the repository. Set this to true to bring it back.
export const filmShown=false;
// The first visit can precede service worker activation. Keep the original
// file URL for existing downloads. Pages adds hashes for resumable ranges.
const cacheName='anh3-intro';
export const partSize=4*1024*1024;
const release={"doc":["ea7325b9fd367452ac37c0555100acab41fe1aea5055be1c40a8c42f31905b15","50ccb48cbcc84f8a15ac90d07e38896f7ca9bae1bede618c4b218458c7837df3","4fbdf25eedb04408227e2dd6c6c52bf68ee417e52e75849374cd2105ba4ccecf","d601acaeb16e9ecee2a7a75bae8b38f372d6f1f69c70eb7e8156147dafa76009","768c2c45a7a42276035004f63aa16855b58cf812717387d53c76e14eee5db22c","2ea50e72cff72e9f1745976cce72f7c9c52daee92a288562f6070b42e2c59dbd","28088ca9fb768f34fb7ffeb78d1f29c8ae94783257b22c741980e3da0a757aed","9da01c158d166db2a909952c889026e7beaa1412dedcdbd258c608664cdd9281","ef39e7378f3a386fba795eafc106f5b9c182e95c0032c75e98c0f78b8c2d6082","ae15c1896604e4a813f95ee71f99e43d03550e3fdbd1ef79c59396a999e1ec4e","972943d79ccf16f026c0c86ad171b23a830720e96567ea36cde8e30e2345578d","f8448ab09a4e2b5ed89ac8dce47ecd2b21aef577fbe185a23968e920020adf3c","cf570ee07c212836fc831228e96347fbb274fa573b421286663b1a0ebe5d4520","c5391fea7d3cc98fb0ba40c5d2c97385c01db26a862ae1e07ffd0f2562579a60","5a1014fa7e7fa0c69995e28eb76cbb52603584c06a6f71238ab15dc6158c0a11","67dbca84db94878c966635bfbe95aa776d21ebb47e64859592557655396f6c6b","752820423cd3e2fbaeb133ef132edc1f104540b7a72d6bd0e58431c5f261ccee","2c213fdad5d7683c5c5a6b64cc99b3a60d1dfa938fb4abd73ae4de9419898488"],"ngang":["2f69e4e40cd2fe7ffea891d76c02a4c522602fb79818163195f13147307aa6da","6a4b3f5c0acbd489e7d666afbcd5db5db1f958fb5578cc2fd64cf4210cda8a7c","3419a9f5c98a68d3ac726cd7e798c36009852a48dbb10ce73f5841c5cd5b2234","c7da0d2780ef8bd10e551ea8f3118824f6de218f1c3beac8fe306188d20170b4","7912fe09fabbb48c9ba404cb2f4bbd2bbeafff6ab7e033886f7faa4693d63c5f","b2ebce8195cb72383c0c658c5575eef650d3413a93eadcc1abcf8eb940de1c08","c9dd4d7f842d6fb7762f00caa6af7c6306eb8c9db275bc124360a20a43281de4","adc9a96e94091bde2d136970b676eec0f15d2a19a76134fbd8fcd39ffb625046","4587f17ef0057fd85be33cb3563907dcbf13aba14c3ee4b33897916f4ee2afd7","57fd538c981fc1476560d1878b84fe4199d49432bb440ee28679a723c4eae007","4f4e2fdd907143dbfb767806555b94da0b3d7925e925631978bfa5169ffa5bee","5d61bf081610ae18a76dbf8eefccb7e8a1e6b57832cd38debd86d9d8a1c0b303","1246bf35edef877373122b45506c0641da3ef670a5380f5db49a19b54123b14e","84731c1219fdd15081447066590c5e7356466e0f4351fed91bbd32f4d8a9eea3","8d9e3959ff9469350f08cec00b7d2e5db2841b1ae6bc1741d345fc29e9cc20de","cd00c01198c4382373565b5cf7549c90eaedb954a57e50c8d766e42a9601c544","b19567bb0408f49f988050623bc891aedc048674691433a166f28d256c0a398d","8b916d02ba084ba9396df76016117f01f01fd11fadafd17856598a8aef8958ec"]};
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
