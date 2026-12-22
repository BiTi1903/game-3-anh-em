import {places} from './places.js?v=04aed9ca5f3d';

const titles={lobby:'Sảnh',dress:'Thời trang',pets:places.pets,album:'Sổ Pet',farm:places.farm,fish:places.fish};
const seen=new Set();
const setting='anh3.clips.off';
let enabled=true;
try{enabled=localStorage.getItem(setting)!=='1'}catch{}
let active;

export function previewClip(key,user,manual=false){
 if(!Object.hasOwn(titles,key)||active||document.hidden)return;
 const net=navigator.connection;
 if(!manual&&(!enabled||seen.has(key)||net?.saveData||/2g/.test(net?.effectiveType)||
  matchMedia('(prefers-reduced-motion: reduce)').matches))return;

 const d=document.createElement('dialog');
 const video=document.createElement('video');
 if(!video.canPlayType('video/mp4'))return;
 d.id='areaClip';
 d.setAttribute('aria-label','Giới thiệu '+titles[key]);
 d.innerHTML='<header><strong></strong><button type="button" autofocus>Bỏ qua ›</button></header>';
 d.querySelector('strong').textContent=titles[key];
 video.playsInline=true;
 video.disablePictureInPicture=true;
 video.volume=(user.musicVolume??70)/100;
 video.muted=!user.sound||!navigator.userActivation?.isActive;
 d.prepend(video);
 document.body.append(d);
 active=d;
 return new Promise(resolve=>{
  let timer;
  const limit=ms=>{clearTimeout(timer);timer=setTimeout(finish,ms)};
  function finish(){
   if(active!==d)return;
   active=null;
   clearTimeout(timer);
   document.removeEventListener('visibilitychange',finish);
   window.removeEventListener('pagehide',finish);
   video.pause();
   video.removeAttribute('src');
   video.load();
   d.close();
   d.remove();
   resolve()
  }
  d.onkeydown=e=>e.stopPropagation();
  d.oncancel=e=>{e.preventDefault();finish()};
  d.onclose=finish;
  d.querySelector('button').onclick=finish;
  video.onended=video.onerror=finish;
  // Give a loaded file time to decode its first frame on slower phones.
  video.onloadedmetadata=()=>{if(active===d)limit(2000)};
  video.addEventListener('playing',()=>{if(active===d)limit(5500)},{once:true});
  document.addEventListener('visibilitychange',finish);
  window.addEventListener('pagehide',finish);
  try{
   d.showModal();
   seen.add(key);
   // Never hold navigation while waiting on a slow connection or blocked autoplay.
   limit(manual?5000:1500);
   video.src=new URL('./clips/'+key+'.mp4',import.meta.url).href;
   video.play().catch(()=>{
    if(active!==d)return;
    if(video.muted)return finish();
    video.muted=true;
    video.play().catch(finish)
   })
  }catch{finish()}
 })
}

export function clipSettings(){
 return '<section class="clipSettings"><h3>Video giới thiệu · 5 giây</h3>'+
  '<div class="row">Tự phát lần đầu mỗi phiên<button type="button" aria-label="Tự phát video giới thiệu" aria-pressed="'+enabled+'" class="'+(enabled?'blue':'flat')+'" data-auto-clips>'+(enabled?'Bật':'Tắt')+'</button></div>'+
  '<div class="clipList" role="group" aria-label="Xem lại video">'+Object.entries(titles).map(([key,label])=>
   '<button type="button" class="light" data-clip="'+key+'">▷ '+label+'</button>').join('')+'</div></section>'
}
export function bindClips(modal,user){
 modal.querySelector('.clipSettings').onclick=e=>{
  const btn=e.target.closest('button');
  if(!btn)return;
  if(btn.dataset.clip)return previewClip(btn.dataset.clip,user,true);
  enabled=!enabled;
  try{localStorage.setItem(setting,enabled?'0':'1')}catch{}
  btn.setAttribute('aria-pressed',enabled);
  btn.className=enabled?'blue':'flat';
  btn.textContent=enabled?'Bật':'Tắt'
 }
}
