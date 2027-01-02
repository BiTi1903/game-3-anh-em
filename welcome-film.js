import {filmShown,filmAsset,filmSeconds,plays2K,savedFilm,saveFilm,downloadFilm} from './film-asset.js?v=1b5bb0da84aa';
import {assetPlan,setAssets} from './asset-store.js?v=1b5bb0da84aa';

const seen='anh3.welcomeFilm.v1';
export function firstFilm(invite,localKey){
 if(!filmShown)return;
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
 const portrait=matchMedia('(orientation: portrait)').matches;
 let film=filmAsset(portrait),modest=false,chosen=false,asking=false;
 const settle=()=>{modest=true;film=filmAsset(portrait,true)};
 const light=filmAsset(portrait,true);
 const dialog=document.createElement('dialog');
 dialog.id='welcomeFilm';
 dialog.className=portrait?'portrait':'landscape';
 dialog.setAttribute('aria-label','Phim mở đầu Đảo Bí Ẩn');
 dialog.innerHTML=`<div class="filmFrame">
  <video playsinline preload="auto" disablepictureinpicture disableremoteplayback
   aria-label="Biển đêm, cá voi và cây vũ trụ, trứng nở ra rồng bảy màu, Đảo Bí Ẩn đang chờ bạn khám phá"></video>
  <div class="filmLoad" tabindex="-1" autofocus>
   <div class="filmArt" aria-hidden="true"><div class="starStage">
    <i class="orbit"></i><i class="compass"></i><img alt="" src="app/moon-court.webp" width="1230" height="820">
   </div></div>
   <div class="filmCard" data-step="wait">
    <div class="filmAsk"><strong>Xem phim mở đầu?</strong><p></p>
     <button type="button" data-film="light"></button><button type="button" data-film="full"></button></div>
    <div class="filmTitle"><strong>Tải tài nguyên</strong><b>0%</b></div>
    <progress aria-label="Tài nguyên đã tải" max="100" value="0"></progress>
    <div class="filmInfo"><span>Phim mở đầu · ${film.label}</span><span></span></div>
    ${complete&&!assetPlan().asked?'<label><input type="checkbox" checked> Tải tài nguyên còn lại khi vào sảnh</label>':''}
    <div class="filmRetry" role="alert" hidden>Mất kết nối hoặc tệp tải chưa đủ. <button type="button">Tải lại</button></div>
   </div>
  </div>
  <button type="button" class="filmSkip">${complete?'Vào game':'Đóng'}</button>
 </div>`;
 const frame=dialog.firstElementChild,video=frame.querySelector('video'),meter=frame.querySelector('progress');
 const panel=frame.querySelector('.filmLoad'),retry=panel.querySelector('.filmRetry'),extra=panel.querySelector('input');
 const card=panel.querySelector('.filmCard'),[small,full]=card.querySelectorAll('[data-film]');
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
 // The film is a welcome, never a gate: the button, Escape and Back leave it at
 // any time, also while it loads or when the network is gone.
 function skip(){
  remember();finish()
 }
 function remember(){
  if(!complete)return;
  if(extra)setAssets({asked:true,on:extra.checked});
  try{localStorage.setItem(seen,'1')}catch{}
 }
 // A page restored by browser Back must still wait for the download.
 const leave=event=>{if(!event.persisted)dismiss()};
 const failed=()=>finish('Không phát được phim mở đầu. Kiểm tra kết nối rồi thử lại nhé.');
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
  if(!done&&!asking&&retry.hidden&&!document.hidden)timer=setTimeout(interrupted,25000)
 }
 let started=0,measured=0;
 function progress(received,network=0){
  waitForProgress();
  const now=performance.now();
  if(!network){
   started=now;measured=now;
   description.textContent=(received?'Đã lưu · ':'Phim mở đầu · ')+film.label
  }else if(now-measured>=450){
   measured=now;
   const rate=network*1000/(now-started);
   description.textContent=film.label+' · '+(rate>=1e5?mb(rate)+' MB/s':Math.round(rate/1000)+' KB/s')
  }
  const value=Math.min(99,Math.floor(received*100/film.bytes));
  if(value===meter.value&&received)return;
  meter.value=value;percent.textContent=value+'%';
  amount.textContent=mb(received)+' / '+mb(film.bytes)+' MB'
 }
 // A download this large is the player's choice. A film already on the device
 // plays at once.
 function ask(){
  asking=true;clearTimeout(timer);
  card.dataset.step='ask';
  card.querySelector('p').textContent='Dài '+Math.round(filmSeconds)+' giây. Phim tải xong mới phát.';
  small.textContent=(modest?'Xem phim · ':'Bản nhẹ · ')+mb(light.bytes).split(',')[0]+' MB';
  full.textContent='Bản nét 2K · '+mb(film.bytes).split(',')[0]+' MB';
  full.hidden=modest
 }
 for(const b of [small,full])b.onclick=()=>{
  if(!asking||done)return;
  asking=false;chosen=true;
  if(b===small)settle();
  load()
 };
 async function load(again=false){
  retry.hidden=true;
  controller=new AbortController();
  const {signal}=controller;
  progress(0);
  try{
   if(!modest&&!await plays2K(portrait))settle();
   if(signal.aborted)return;
   let saved=!again&&await savedFilm(film);
   if(!saved&&!again&&!modest){
    // The Full HD copy is here because the player or the device asked for it.
    saved=await savedFilm(filmAsset(portrait,true));
    if(saved)settle()
   }
   if(signal.aborted)return;
   if(!saved&&!chosen)return ask();
   if(!saved)card.dataset.step='load';
   const blob=saved||await downloadFilm(film,signal,(n,net)=>{if(!signal.aborted)progress(n,net)},again);
   if(signal.aborted)return;
   cached=!!saved;
   if(!saved)fresh=blob;
   description.textContent='Đang mở phim';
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
 dialog.oncancel=e=>{e.preventDefault();skip()};
 dialog.onclose=dismiss;
 frame.querySelector('.filmSkip').onclick=skip;
 dialog.onclick=e=>{
  if(!ready||done||e.target.closest('button'))return;
  if(video.muted){video.muted=false;if(video.paused)play()}
  expand()
 };
 dialog.oncontextmenu=e=>e.preventDefault();
 video.onended=dismiss;
 function invalidVideo(){
  if(done)return;
  // Even a local file of the right size can be corrupt. Try the network once.
  // A phone that promised 2K and cannot show it gets the Full HD copy.
  if(!cached||ready){
   if(modest)return failed();
   settle()
  }
  cached=ready=false;position=0;panel.hidden=false;
  URL.revokeObjectURL(url);url=null;
  load(true)
 }
 video.onerror=invalidVideo;
 video.onloadedmetadata=()=>{
  if(done)return;
  if(video.videoWidth!==film.size[0]||video.videoHeight!==film.size[1]||
   !Number.isFinite(video.duration)||Math.abs(video.duration-filmSeconds)>.1)return invalidVideo();
  if(fresh)saveFilm(film,fresh);
  fresh=null;
  // The optional queue is picked up by resumeAssets in the lobby, not while
  // decoding this film.
  remember();
  meter.value=100;percent.textContent='100%';amount.textContent=mb(film.bytes)+' MB';
  retry.hidden=true;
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
