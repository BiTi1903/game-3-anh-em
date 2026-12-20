// Pages and the Worker are on different sites. Keep the existing seven-day
// session on this device only, encrypted with a non-exportable browser key.
// Never persist a password. The Worker must validate the session every time.
const marker='anh3.remember.v1';
async function record(mode,operation){
 const db=await new Promise((resolve,reject)=>{
  const req=indexedDB.open('anh3.signin',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('device');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error)
 });
 try{
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction('device',mode),req=operation(tx.objectStore('device'));
   tx.oncomplete=()=>resolve(req.result);
   tx.onabort=()=>reject(tx.error)
  })
 }finally{db.close()}
}
export function remembered(){
 try{return localStorage.getItem(marker)==='yes'}catch{return false}
}
export async function forget(){
 try{localStorage.removeItem(marker)}catch{}
 try{await record('readwrite',store=>store.delete('current'))}catch{}
}
export async function remember(account,session){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const bytes=new TextEncoder().encode(JSON.stringify({account,session}));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,bytes);
 await record('readwrite',store=>store.put({key,iv,data},'current'));
 localStorage.setItem(marker,'yes')
}
export async function recalled(){
 const {key,iv,data}=await record('readonly',store=>store.get('current'));
 const plain=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,data);
 return JSON.parse(new TextDecoder().decode(plain))
}
