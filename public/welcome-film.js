export function firstTrailer(invite,localKey){
 try{
  const store=localStorage,key='anh3.welcomeFilm.v1';
  if(store.getItem(key))return;
  store.setItem(key,'1');
  if(invite||store.getItem(localKey)||store.getItem('anh3.lastName')||store.getItem('anh3.installSeen')||
   matchMedia('(prefers-reduced-motion: reduce)').matches||navigator.connection?.saveData)return
 }catch{return}
 return new Promise(resolve=>welcomeFilm(()=>{},resolve))
}

// Download once, then play a local Blob. No streaming, range requests or
// quality switches during a shot. Let the browser spool large files to disk.
async function downloadFilm(path,signal,progress){
 const res=await fetch(path,{signal});
 if(res.status!==200||res.headers.has('Content-Range'))throw Error('Incomplete trailer');
 const bytes=res.headers.has('Content-Encoding')?0:Number(res.headers.get('Content-Length'));
 let blob;
 if(res.body&&typeof TransformStream==='function'){
  let received=0;
  const stream=res.body.pipeThrough(new TransformStream({
   transform(chunk,controller){
    received+=chunk.byteLength;
    progress(received,bytes);
    controller.enqueue(chunk)
   }
  }));
  blob=await new Response(stream,{headers:{'Content-Type':'video/mp4'}}).blob()
 }else blob=await res.blob();
 if(!blob.size||bytes&&bytes!==blob.size)throw Error('Incomplete trailer');
 return blob
}

export function welcomeFilm(warn,complete){
 if(document.getElementById('welcomeFilm'))return complete?.();
 const portrait=matchMedia('(orientation: portrait)').matches;
 const path=portrait?'intro/doc':'intro/ngang';
 const dialog=document.createElement('dialog');
 dialog.id='welcomeFilm';
 dialog.className=portrait?'portrait':'landscape';
 dialog.setAttribute('aria-label','Trailer Đảo Bí Ẩn');
 dialog.innerHTML=`<div class="filmFrame">
  <video playsinline preload="auto" disablepictureinpicture disableremoteplayback
   aria-label="Thời trang, đảo Pet, bể cá, Vườn Trăng, Vườn Hộ Vệ, Mê Cung, Bắn Súng và Làm Bếp"></video>
  <div class="filmLoad" role="status">Đang tải trailer 4K<progress aria-label="Đã tải" max="100"></progress></div>
 </div>`;
 const frame=dialog.firstElementChild,video=frame.querySelector('video'),meter=frame.querySelector('progress');
 if(!dialog.showModal||!video.canPlayType('video/mp4')){warn('Máy này chưa hỗ trợ phát video.');complete?.();return}
 const controller=new AbortController();
 let url,timer,ready=false,done=false,position=0;
 function finish(message){
  if(done)return;
  done=true;clearTimeout(timer);
  controller.abort();
  window.removeEventListener('pagehide',dismiss);
  document.removeEventListener('visibilitychange',visibility);
  if(document.fullscreenElement===frame)document.exitFullscreen().catch(()=>{});
  dialog.close();dialog.remove();
  video.pause();video.removeAttribute('src');video.load();
  if(url)URL.revokeObjectURL(url);
  if(message)warn(message);
  complete?.()
 }
 const dismiss=()=>finish();
 const failed=()=>finish('Không phát được trailer 4K. Kiểm tra kết nối hoặc thử lại trên thiết bị hỗ trợ 4K nhé.');
 function waitForProgress(){
  clearTimeout(timer);
  if(!done&&!document.hidden)timer=setTimeout(failed,25000)
 }
 function progress(received,bytes){
  waitForProgress();
  if(bytes){
   const percent=Math.min(100,Math.floor(received*100/bytes));
   if(percent!==meter.value)meter.value=percent
  }
 }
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
  if(video.muted){video.muted=false;if(video.paused)play()}
  expand()
 };
 dialog.oncontextmenu=e=>e.preventDefault();
 video.onended=dismiss;
 video.onerror=failed;
 video.onloadedmetadata=()=>{
  if(done)return;
  if(video.videoWidth!==(portrait?2160:3840)||video.videoHeight!==(portrait?3840:2160)||
   !Number.isFinite(video.duration)||Math.abs(video.duration-25)>.1)return failed();
  ready=true;play()
 };
 video.onseeking=()=>{
  if(!done&&Math.abs(video.currentTime-position)>.05)video.currentTime=position
 };
 video.onplaying=()=>{
  meter.parentElement.hidden=true;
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
  window.addEventListener('pagehide',dismiss);
  document.addEventListener('visibilitychange',visibility);
  if(!complete)expand();
  video.poster=path+'.webp?v=25s';
  frame.style.setProperty('--poster','url("'+video.poster+'")');
  waitForProgress();
  downloadFilm(path+'-4k.mp4?v=25s',controller.signal,progress).then(blob=>{
   if(done)return;
   waitForProgress();
   url=URL.createObjectURL(blob);
   video.src=url
  }).catch(failed)
 }catch{failed()}
}
