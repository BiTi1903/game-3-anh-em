// Accounts, coins, progress and rooms always come from the server.
// What this worker keeps on the device is the game's own material: code,
// pictures, fonts, prepared 3D models and clips. The build writes
// asset-list.json with a hash of every file's content. A kept file is used
// without asking the network until a release lists another hash for it, so an
// update downloads only what changed. Nothing is kept unless its hash matches.
const base='/game-3-anh-em/',listName='asset-list.json';
const prefix='anh3-art-'+new URL(self.registration.scope).pathname+'-',cacheName=prefix+'9',kept='anh3-files';
const offline='/game-3-anh-em/app/offline.html';
const warm=[offline,'/game-3-anh-em/app/anh3-180.png'];
// The Android app shows its own screen when a page cannot be opened.
const nativeApp=/[?&]app=1/.test(location.search||'');

self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(warm)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));

// The list in use, as {revision, text, files: path -> hash}. It is read back
// from the device each time the browser restarts this worker.
let current,updating,refused,cleaning;
const address=(path,hash)=>base+path+'?h='+hash;
function parse(text){
 const {revision,groups,bundles=[]}=JSON.parse(text);
 return {revision,text,bundles:bundles.map(([key,id,rows])=>({key,items:rows.map(i=>groups[id][i])})),files:new Map(Object.values(groups).flat().map(([path,hash])=>[path,hash]))}
}
const listed=()=>current??=caches.open(kept).then(store=>store.match(base+listName)).then(hit=>hit&&hit.text()).then(text=>text?parse(text):null).catch(()=>null);
// Code is requested with the revision of its release. An unknown revision
// means the game was updated: fetch its list once, then drop replaced files.
async function listFor(version){
 const list=await listed();
 if(!version||list?.revision===version||refused===version)return list;
 updating??=(async()=>{
  const response=await fetch(base+listName+'?v='+version,{cache:'no-cache'});
  const next=parse(await response.text());
  if(next.revision!==version)throw Error('Danh sách tài nguyên của bản khác');
  const store=await caches.open(kept);
  await store.put(base+listName,new Response(next.text,{headers:{'Content-Type':'application/json'}}));
  current=Promise.resolve(next);
  cleaning=drop(store,next).catch(()=>{})
 })().catch(()=>{refused=version}).finally(()=>{updating=null});
 await updating;
 return listed()
}

async function drop(store,list){
 const wanted=new Set([base+listName,...Array.from(list.files,([path,hash])=>address(path,hash))]);
 for(const request of await store.keys()){
  const u=new URL(request.url);
  if(!wanted.has(u.pathname+u.search))await store.delete(request)
 }
}

async function hashOf(data){
 const sum=new Uint8Array(await crypto.subtle.digest('SHA-256',data));
 return Array.from(sum.subarray(0,6),n=>n.toString(16).padStart(2,'0')).join('')
}
async function keep(store,path,hash,response){
 const data=await response.arrayBuffer();
 if(await hashOf(data)!==hash)return false;
 // A fresh response has no address of its own, so a script kept from an
 // earlier release still resolves its imports from the address requested now.
 await store.put(address(path,hash),new Response(data,{headers:{'Content-Type':response.headers.get('Content-Type')||''}}));
 return true
}
// Video players ask for a byte range, and Safari refuses a whole file instead.
async function portion(request,response){
 const range=/^bytes=(\d+)-(\d*)$/.exec(request.headers.get('Range')||'');
 if(!range)return response;
 const data=await response.blob(),from=+range[1],to=Math.min(range[2]?+range[2]:Infinity,data.size-1);
 if(from>to)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+data.size}});
 return new Response(data.slice(from,to+1),{status:206,headers:{
  'Content-Type':response.headers.get('Content-Type'),'Content-Length':String(to-from+1),
  'Content-Range':'bytes '+from+'-'+to+'/'+data.size,'Accept-Ranges':'bytes'
 }})
}
// Only the bundled Android app provides this read-only endpoint.
const packaged=nativeApp&&/[?&]packed=1/.test(location.search||'');
let inventory;
const installed=()=>inventory??=fetch(base+'apkdata/index.json',{cache:'no-store'}).then(r=>r.json()).then(rows=>new Map(rows)).catch(()=>new Map());
async function localMedia(path,hash){
 if(!hash||!packaged)return;
 const files=await installed();
 if(files.get(path)!==hash)return;
 try{
  const response=await fetch(base+'apkdata/'+hash+path.slice(path.lastIndexOf('.')),{cache:'no-store'});
  if(response.ok&&await hashOf(await response.clone().arrayBuffer())===hash)return response
 }catch{}
 files.delete(path)
}
async function answer(event,path,version){
 const request=event.request,list=await listFor(version);
 // An older page that is still open must not receive the code of a newer one.
 const same=!version||version===list?.revision;
 if(path===listName&&same&&list)return new Response(list.text,{headers:{'Content-Type':'application/json'}});
 const hash=same&&list?.files.get(path);
 if(!hash)return fetch(request);
 if(packaged){
  const media=await localMedia(path,hash);
  if(media)return portion(request,media)
 }
 const store=await caches.open(kept),hit=await store.match(address(path,hash));
 if(hit)return portion(request,hit);
 const response=await fetch(request);
 if(response.status===200&&response.type==='basic'&&!response.redirected){
  event.waitUntil(keep(store,path,hash,response.clone()).catch(()=>{}))
 }
 return response
}
self.addEventListener('fetch',event=>{
 const request=event.request,u=new URL(request.url);
 if(request.method!=='GET'||u.origin!==location.origin)return;
 if(request.mode==='navigate'){
  const scope=self.registration?new URL(self.registration.scope).pathname:base;
  if(nativeApp||!u.pathname.startsWith(scope)||!['','index.html','doc.html'].includes(u.pathname.slice(scope.length)))return;
  event.respondWith(fetch(request).catch(async()=>{
   const page=await caches.match(offline);
   // The hosting service may redirect pretty URLs.
   // Return a clean response so a top-level navigation can use it.
   return new Response(page?await page.text():'Đảo Bí Ẩn · Hãy kết nối mạng và tải lại trang.',{
    headers:{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}
   })
  }));
  return
 }
 if(!u.pathname.startsWith(base))return;
 const path=u.pathname.slice(base.length),version=/^\?v=([\w-]+)$/.exec(u.search)?.[1];
 // Code without a revision is the entry point. It always comes from the server.
 const mine=version?/^[\w.-]+\.(js|css|json)$/.test(path):!u.search&&/^(art|app|clips)\/[\w/.-]+$/.test(path);
 if(!mine)return;
 const reply=answer(event,path,version).catch(()=>fetch(request)).catch(async error=>{
  const spare=await caches.match(request);
  if(spare)return spare;
  throw error
 });
 event.respondWith(reply);
 event.waitUntil(reply.then(()=>cleaning,()=>{}))
});

// Requests from asset-store.js. The page decides what to download and when.
// This worker is the only one that writes to the device.
const tasks={
 // Paths that are already on the device for the list in use.
 async saved({version}){
  const list=await listFor(version),store=await caches.open(kept);
  const have=new Set((await store.keys()).map(({url})=>{const u=new URL(url);return u.pathname+u.search}));
  const packed=packaged?await installed():null;
  return {revision:list?.revision,bundles:true,paths:list?Array.from(list.files).filter(file=>packed?.get(file[0])===file[1]||have.has(address(...file))).map(([path])=>path):[]}
 },
 // Never trust paths or offsets from a client. Only the release manifest
 // defines each bundle, and cached members retain their individual hashes.
 async bundle({index,version,foreground}){
  const list=await listFor(version),pack=list?.bundles[index];
  if(!pack||list.revision!==version||!/^[0-9a-f]{12}$/.test(pack.key))return {ok:false};
  const store=await caches.open(kept);
  const response=await fetch(base+'bundles/'+pack.key+'.bin',{cache:'force-cache',priority:foreground?'high':'low'});
  if(response.status!==200)return {ok:false};
  const data=await response.arrayBuffer();
  if(data.byteLength!==pack.items.reduce((n,item)=>n+item[2],0)||await hashOf(data)!==pack.key)return {ok:false};
  let offset=0;
  for(let i=0;i<pack.items.length;i+=4){
   const results=await Promise.all(pack.items.slice(i,i+4).map(([path,hash,length])=>{
    const bytes=data.slice(offset,offset+length);
    offset+=length;
    const type=path.endsWith('.bin')?'application/octet-stream':path.endsWith('.png')?'image/png':'image/webp';
    return keep(store,path,hash,new Response(bytes,{headers:{'Content-Type':type}}))
   }));
   if(results.includes(false))return {ok:false}
  }
  return {ok:true}
 },
 async keep({path,version,foreground}){
  const list=await listFor(version),hash=list?.files.get(path);
  if(!hash||list.revision!==version)return {ok:false};
  const store=await caches.open(kept);
  if(await store.match(address(path,hash)))return {ok:true};
  const url=base+path+(/\.(js|css)$/.test(path)?'?v='+version:'');
  // A copy the browser fetched for this visit is good if its hash matches.
  for(const cache of ['force-cache','reload']){
   const response=await fetch(url,{cache,priority:foreground?'high':'low'});
   if(response.ok&&await keep(store,path,hash,response))return {ok:true}
  }
  return {ok:false}
 },
 // Read a kept file again. A damaged one is dropped so it can be replaced.
 async check({path}){
  const hash=(await listed())?.files.get(path),store=await caches.open(kept);
  if(packaged&&await localMedia(path,hash))return {ok:true};
  const hit=hash&&await store.match(address(path,hash));
  if(!hit)return {ok:false};
  if(await hashOf(await hit.arrayBuffer())===hash)return {ok:true};
  await store.delete(address(path,hash));
  return {ok:false}
 },
 // Detach the old cache in one operation. In-flight bundle writes still
 // point to the detached cache, so cannot undo the player's clear request.
 async clear(){
  const list=await listed();
  await caches.delete(kept);
  if(list){
   const store=await caches.open(kept);
   await store.put(base+listName,new Response(list.text,{headers:{'Content-Type':'application/json'}}))
  }
  return {ok:true}
 }
};
self.addEventListener('message',event=>{
 const port=event.ports[0],task=port&&Object.hasOwn(tasks,event.data?.task)&&tasks[event.data.task];
 if(!task)return;
 event.waitUntil(task(event.data).then(
  result=>port.postMessage(result),
  error=>port.postMessage({ok:false,full:error?.name==='QuotaExceededError'})
 ))
});
