// Start with some headroom over each file's bitrate. Pixel density alone
// tells us nothing about throughput or the ability to sustain a 4K stream.
const sizes=['-480','-720','','-4k'];
function initialSize(video){
 const net=navigator.connection;
 if(net?.saveData||['slow-2g','2g'].includes(net?.effectiveType))return 0;
 const speed=net?.downlink;
 if(speed<1.75)return 0;
 if(!speed||speed<5||net?.effectiveType==='3g')return 1;
 const short=Math.min(innerWidth,innerHeight),long=Math.max(innerWidth,innerHeight);
 const pixels=Math.min(short,long*9/16)*(devicePixelRatio||1);
 if(pixels>1080&&speed>=18&&video.canPlayType('video/mp4; codecs="avc1.640033, mp4a.40.2"'))return 3;
 return 2
}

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

// A replay runs synchronously in the click handler, with audio enabled.
export function welcomeFilm(warn,complete){
 if(document.getElementById('welcomeFilm'))return complete?.();
 const dialog=document.createElement('dialog');
 dialog.id='welcomeFilm';
 dialog.setAttribute('aria-label','Trailer Đảo Bí Ẩn');
 dialog.innerHTML=`<video playsinline disablepictureinpicture disableremoteplayback
  aria-label="Thời trang, đảo Pet, bể cá, vườn mây và các trò chơi trên Đảo Bí Ẩn"></video>
  <button type="button" class="filmSkip" hidden>Bỏ qua</button>`;
 const video=dialog.querySelector('video'),skip=dialog.querySelector('button');
 if(!dialog.showModal||!video.canPlayType('video/mp4')){warn('Máy này chưa hỗ trợ phát video.');complete?.();return}
 const path=matchMedia('(orientation: portrait)').matches?'intro/doc':'intro/ngang';
 let size=initialSize(video),position=0,timer,downshift,done=false,attempt=0;
 function finish(message){
  if(done)return;
  done=true;
  clearTimeout(timer);clearTimeout(downshift);
  window.removeEventListener('pagehide',dismiss);
  document.removeEventListener('visibilitychange',visibility);
  dialog.close();dialog.remove();
  video.pause();video.removeAttribute('src');video.load();
  if(message)warn(message);
  complete?.()
 }
 const dismiss=()=>finish();
 const failed=()=>finish('Không tải được trailer. Kiểm tra mạng rồi thử lại nhé.');
 function waitForProgress(){
  clearTimeout(timer);
  if(!done&&!document.hidden)timer=setTimeout(failed,15000)
 }
 function lighter(){
  if(done)return;
  if(size===0)return failed();
  size--;
  load()
 }
 function stalled(){
  // A connection estimate can be stale. If even the first second of
  // Full HD stalls, avoid another round trip through the HD rendition.
  if(size===2&&position<1)size=1;
  lighter()
 }
 function play(){
  const current=attempt;
  video.play().catch(error=>{
   if(done||current!==attempt||document.hidden)return;
   if(error.name==='NotAllowedError'&&complete&&!video.muted){
    video.muted=true;play()
   }else if(error.name==='NotAllowedError')finish('Trình duyệt đã chặn phát video. Hãy cho phép âm thanh rồi thử lại.');
   else if(error.name!=='AbortError')lighter()
  })
 }
 function load(){
  attempt++;
  clearTimeout(downshift);
  const resume=position;
  dialog.classList.add('buffering');
  waitForProgress();
  video.src=path+sizes[size]+'.mp4';
  video.onloadedmetadata=()=>{if(resume>0)video.currentTime=resume};
  play()
 }
 function visibility(){
  if(document.hidden){
   clearTimeout(timer);clearTimeout(downshift);video.pause()
  }else if(!done&&!video.ended){
   waitForProgress();play()
  }
 }
 dialog.onclose=skip.onclick=dismiss;
 if(complete)dialog.onclick=e=>{
  if(e.target!==skip&&video.muted){video.muted=false;if(video.paused)play()}
 };
 dialog.oncontextmenu=e=>e.preventDefault();
 video.onended=dismiss;
 video.onerror=lighter;
 // Ignore seek requests from external media controls. A lighter source
 // resumes at position, which is also the only allowed seek destination.
 video.onseeking=()=>{
  if(!done&&Math.abs(video.currentTime-position)>.05)video.currentTime=position
 };
 video.onwaiting=()=>{
  if(done||document.hidden)return;
  dialog.classList.add('buffering');
  // A slow first byte is different from a stream falling behind.
  if(size>0&&!video.seeking&&video.readyState>=1){
   clearTimeout(downshift);
   downshift=setTimeout(stalled,position>0?900:5000)
  }
 };
 video.onplaying=()=>{
  clearTimeout(downshift);
  dialog.classList.remove('buffering');
  waitForProgress()
 };
 video.ontimeupdate=()=>{
  if(done||video.seeking||video.currentTime<=position)return;
  position=video.currentTime;
  if(position>=10)skip.hidden=false;
  waitForProgress()
 };
 try{
  warn('');
  document.body.append(dialog);dialog.showModal();
  window.addEventListener('pagehide',dismiss);
  document.addEventListener('visibilitychange',visibility);
  video.poster=path+'.webp';
  load()
 }catch{failed()}
}
