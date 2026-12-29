// One tab of this browser plays a profile at a time. Two tabs share the sign-in and the
// unsaved copy in `localStorage`, so together they would overwrite each other's progress.
// The browser frees the lock on its own when a tab closes, reloads or crashes.
const patience=700,handover=5000;
let leave=()=>{},release,left=false;
// What to do before this tab stops playing. `stolen` means that the other tab did not wait.
export function beforeLeaving(job){leave=job}
async function moveOut(stolen){
 if(left)return;
 left=true;
 try{await leave(stolen)}catch(e){console.error(e)}
 release?.();
 // A fresh page drops every room, sound and 3D scene, then finds the game open elsewhere.
 location.reload()
}
function hold(name,options){
 return new Promise((resolve,reject)=>{
  navigator.locks.request(name,options,()=>{
   resolve();
   return new Promise(free=>{release=free})
  }).catch(e=>{
   // After the lock was given, this only happens when another tab steals it.
   if(release)moveOut(true);else reject(e)
  })
 })
}
// True when the lock came within `ms`.
async function wait(name,ms){
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),ms);
 try{await hold(name,{signal:stop.signal});return true}
 catch(e){if(e.name!=='AbortError')throw e;return false}
 finally{clearTimeout(timer)}
}
function ask(){
 return new Promise(resolve=>{
  const d=document.createElement('dialog'),again=()=>d.showModal();
  d.id='otherTab';d.dataset.hold='';d.setAttribute('aria-labelledby','otherTabTitle');
  d.innerHTML='<div class="body"><h2 id="otherTabTitle">Game đang mở ở tab khác</h2><p>Mỗi lúc chỉ chơi được ở một tab. Nếu chơi ở đây, tab kia sẽ lưu lại rồi dừng.</p><button type="button" class="yellow primary">Chơi ở tab này</button></div>';
  d.addEventListener('cancel',e=>e.preventDefault());
  // A browser may close it anyway when Esc or Back comes twice in a row.
  d.addEventListener('close',again);
  d.querySelector('button').onclick=()=>{
   d.removeEventListener('close',again);d.close();d.remove();resolve()
  };
  document.body.append(d);d.showModal()
 })
}
// Resolves once this tab may play. `take` skips the question, for a player who just typed
// the password: the server has already ended the session of the other tab.
export async function claimTab(profile,take=false){
 if(!navigator.locks||!window.BroadcastChannel||release)return;
 const name='anh3.tab.'+profile;
 try{
  // A tab that reloads may need a moment to let go of its own lock.
  if(!await wait(name,patience)){
   if(!take)await ask();
   const channel=new BroadcastChannel(name),turn=wait(name,handover);
   channel.postMessage('take');
   // A tab that the phone put to sleep cannot answer.
   if(!await turn)await hold(name,{steal:true});
   channel.close()
  }
 }catch(e){console.error(e);return}
 new BroadcastChannel(name).onmessage=()=>moveOut(false)
}
