import {filmAsset,savedFilm,saveFilm,downloadFilm} from './film-asset.js?v=073d7c21d2a8';
import {assetPlan,setAssets} from './asset-store.js?v=073d7c21d2a8';

const seen='anh3.welcomeFilm.v1';
export function firstTrailer(invite,localKey){
 try{
  const store=localStorage;
  if(store.getItem(seen)||invite||store.getItem(localKey)||store.getItem('anh3.lastName')||
   matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return
 }catch{return}
 return new Promise(resolve=>welcomeFilm(()=>{},resolve))
}

const mb=bytes=>(bytes/1e6).toFixed(1).replace('.',',');
export function welcomeFilm(warn,complete){
 if(document.getElementById('welcomeFilm'))return complete?.();
 const portrait=matchMedia('(orientation: portrait)').matches,film=filmAsset(portrait);
 const dialog=document.createElement('dialog');
 dialog.id='welcomeFilm';
 dialog.className=portrait?'portrait':'landscape';
 dialog.setAttribute('aria-label','Trailer Đảo Bí Ẩn');
 dialog.innerHTML=`<div class="filmFrame">
  <video playsinline preload="auto" disablepictureinpicture disableremoteplayback
   aria-label="Thời trang, đảo Pet, bể cá, Vườn Trăng, Vườn Hộ Vệ, Mê Cung, Bắn Súng và Làm Bếp"></video>
  <div class="filmLoad" tabindex="-1" autofocus>
   <div class="filmTitle"><strong>${complete?'Tải tài nguyên':'Tải trailer 4K'}</strong><b>0%</b></div>
   <progress aria-label="Đã tải trailer 4K" max="100" value="0"></progress>
   <div class="filmInfo"><span>Video mở đầu · 4K</span><span></span></div>
   ${complete&&!assetPlan().asked?'<label><input type="checkbox" checked> Tải phần còn lại khi vào sảnh</label>':''}
   <div class="filmRetry" role="alert" hidden>Mất kết nối hoặc tệp tải chưa đủ. <button type="button">Tải lại</button></div>
  </div>
 </div>`;
 const frame=dialog.firstElementChild,video=frame.querySelector('video'),meter=frame.querySelector('progress');
 const panel=meter.parentElement,retry=panel.querySelector('.filmRetry'),extra=panel.querySelector('input');
 const description=panel.querySelector('.filmInfo :first-child');
 const percent=panel.querySelector('b'),amount=panel.querySelector('.filmInfo :last-child');
 if(!dialog.showModal||!video.canPlayType('video/mp4')){warn('Máy này chưa hỗ trợ phát video.');complete?.();return}
 let url,timer,controller,fresh,cached=false,ready=false,done=false,position=0;
 function finish(message){
  if(done)return;
  done=true;clearTimeout(timer);
  controller?.abort();
  window.removeEventListener('pagehide',leave);
  window.removeEventListener('online',reconnect);
  document.removeEventListener('visibilitychange',visibility);
  if(document.fullscreenElement===frame)document.exitFullscreen().catch(()=>{});
  dialog.close();dialog.remove();
  video.pause();video.removeAttribute('src');video.load();
  if(url)URL.revokeObjectURL(url);
  if(message)warn(message);
  complete?.()
 }
 const dismiss=()=>finish();
 // A page restored by browser Back must still wait for the download.
 const leave=event=>{if(!event.persisted)dismiss()};
 const failed=()=>finish('Không phát được trailer 4K. Kiểm tra kết nối hoặc thử lại trên thiết bị hỗ trợ 4K nhé.');
 function interrupted(){
  if(done)return;
  if(!complete||url)return failed();
  clearTimeout(timer);
  controller.abort();
  description.textContent='Tải gián đoạn';
  retry.hidden=false
 }
 function waitForProgress(){
  clearTimeout(timer);
  if(!done&&retry.hidden&&!document.hidden)timer=setTimeout(interrupted,25000)
 }
 let started=0,measured=0;
 function progress(received,network=0){
  waitForProgress();
  const now=performance.now();
  if(!network){
   started=now;measured=now;
   description.textContent=received?'Đã lưu · 4K':'Video mở đầu · 4K'
  }else if(now-measured>=450){
   measured=now;
   const rate=network*1000/(now-started);
   description.textContent='4K · '+(rate>=1e5?mb(rate)+' MB/s':Math.round(rate/1000)+' KB/s')
  }
  const value=Math.min(99,Math.floor(received*100/film.bytes));
  if(value===meter.value&&received)return;
  meter.value=value;percent.textContent=value+'%';
  amount.textContent=mb(received)+' / '+mb(film.bytes)+' MB'
 }
 async function load(again=false){
  retry.hidden=true;
  controller=new AbortController();
  const {signal}=controller;
  progress(0);
  try{
   const saved=!again&&await savedFilm(film);
   if(signal.aborted)return;
   const blob=saved||await downloadFilm(film,signal,(n,net)=>{if(!signal.aborted)progress(n,net)},again);
   if(signal.aborted)return;
   cached=!!saved;
   if(!saved)fresh=blob;
   description.textContent='Đang mở video 4K';
   waitForProgress();
   url=URL.createObjectURL(blob);
   video.src=url
  }catch{if(!signal.aborted)interrupted()}
 }
 function reconnect(){if(!done&&!retry.hidden)load(true)}
 retry.querySelector('button').onclick=reconnect;
 function play(){
  if(!ready||done||document.hidden||video.ended)return;
  video.play().catch(error=>{
   if(done||document.hidden||error.name==='AbortError')return;
   if(error.name==='NotAllowedError'&&!video.muted){
    video.muted=true;play()
   }else failed()
  })
 }
 function visibility(){
  if(document.hidden){
   clearTimeout(timer);video.pause()
  }else if(!done){
   waitForProgress();play()
  }
 }
 // Fullscreen requires a gesture in browsers. Never take over a fullscreen
 // session that belongs to the rest of the game.
 function expand(){
  if(!document.fullscreenElement&&document.fullscreenEnabled)frame.requestFullscreen?.().catch(()=>{})
 }
 dialog.oncancel=e=>e.preventDefault();
 dialog.onclose=dismiss;
 dialog.onclick=()=>{
  if(!ready)return;
  if(video.muted){video.muted=false;if(video.paused)play()}
  expand()
 };
 dialog.oncontextmenu=e=>e.preventDefault();
 video.onended=dismiss;
 function invalidVideo(){
  if(done)return;
  if(!cached||ready)return failed();
  // Even a local file of the right size can be corrupt. Try the network once.
  cached=false;
  URL.revokeObjectURL(url);url=null;
  load(true)
 }
 video.onerror=invalidVideo;
 video.onloadedmetadata=()=>{
  if(done)return;
  if(video.videoWidth!==(portrait?2160:3840)||video.videoHeight!==(portrait?3840:2160)||
   !Number.isFinite(video.duration)||Math.abs(video.duration-25)>.1)return invalidVideo();
  if(fresh){saveFilm(film,fresh);fresh=null}
  // Never mark a partial first download as complete. The optional queue is
  // picked up by resumeAssets in the lobby, not while decoding this film.
  if(complete){
   if(extra)setAssets({asked:true,on:extra.checked});
   try{localStorage.setItem(seen,'1')}catch{}
  }
  meter.value=100;percent.textContent='100%';amount.textContent=mb(film.bytes)+' MB';
  retry.remove();
  ready=true;play()
 };
 video.onseeking=()=>{
  if(!done&&Math.abs(video.currentTime-position)>.05)video.currentTime=position
 };
 video.onplaying=()=>{
  panel.hidden=true;
  waitForProgress()
 };
 video.ontimeupdate=()=>{
  if(done||video.seeking||video.currentTime<=position)return;
  position=video.currentTime;
  waitForProgress()
 };
 try{
  warn('');
  document.body.append(dialog);dialog.showModal();
  window.addEventListener('pagehide',leave);
  window.addEventListener('online',reconnect);
  document.addEventListener('visibilitychange',visibility);
  if(!complete)expand();
  video.poster=film.poster;
  frame.style.setProperty('--poster','url("'+video.poster+'")');
  load()
 }catch{failed()}
}
