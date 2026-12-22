import {symbol} from './symbols.js?v=d829efe880c5';

const seen='anh3.welcomeFilm.v1';

// The film is contained in the viewport. On a tall phone the black bars
// should not count towards the pixels actually available for the picture.
function needs4K(){
 const short=Math.min(innerWidth,innerHeight),long=Math.max(innerWidth,innerHeight);
 if(Math.min(short,long*9/16)*(devicePixelRatio||1)<=1080)return false;
 const network=navigator.connection;
 if(['slow-2g','2g','3g'].includes(network?.effectiveType))return false;
 return network?.downlink==null||network.downlink>=9
}

function filmSource(path,type){
 const source=document.createElement('source');
 source.src=path;source.type=type;
 return source
}

// Count visits before sign-in, independently of the player's saved game.
// A room invitation or a restored session should never detour through the film.
export function welcomeFilm(bypass,localKey){
 try{
  if(localStorage.getItem(seen))return;
  localStorage.setItem(seen,'1');
  if(bypass||localStorage.getItem(localKey)||localStorage.getItem('anh3.lastName')||localStorage.getItem('anh3.installSeen'))return
 }catch{return}
 if(navigator.connection?.saveData||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const dialog=document.createElement('dialog');
 if(!dialog.showModal)return;
 dialog.id='welcomeFilm';
 dialog.setAttribute('aria-label','Phim giới thiệu Đảo Bí Ẩn');
 dialog.innerHTML=`<video playsinline muted disablepictureinpicture disableremoteplayback aria-label="Thời trang, đảo Pet, bể cá, vườn mây và các trò chơi trên Đảo Bí Ẩn"></video>
  <button class="filmStart" hidden>▶ Xem phim</button>
  <div class="filmTools">
   <button class="filmSound" aria-label="Bật tiếng">
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="2">
     <path d="M3 9H7L12 5V19L7 15H3Z" fill="currentColor"/>
     <path d="M16 10L21 15M16 15L21 10"/><path d="M16 9Q19 12 16 15M19 6Q25 12 19 18"/>
    </svg>
   </button>
   <button class="filmSkip" autofocus>Bỏ qua ${symbol('next')}</button>
  </div><div class="filmTime" aria-hidden="true"></div>`;
 const video=dialog.querySelector('video'),sound=dialog.querySelector('.filmSound');
 const start=dialog.querySelector('.filmStart'),track=dialog.querySelector('.filmTime');
 if(!video.canPlayType('video/mp4'))return;
 // Keep this orientation for the whole take, including during a resize.
 const path=matchMedia('(orientation: portrait)').matches?'intro/doc':'intro/ngang';
 return new Promise(resolve=>{
  let timer,last=0,done=false;
  function finish(){
   if(done)return;
   done=true;
   clearTimeout(timer);
   window.removeEventListener('pagehide',finish);
   dialog.close();dialog.remove();
   video.pause();video.replaceChildren();video.load();
   resolve()
  }
  function deadline(ms){
   clearTimeout(timer);timer=setTimeout(finish,ms)
  }
  function mute(value){
   video.muted=value;
   sound.setAttribute('aria-label',value?'Bật tiếng':'Tắt tiếng');
   sound.classList.toggle('audible',!value)
  }
  function play(){
   start.hidden=true;
   deadline(3200);
   video.play().catch(error=>{
    if(done)return;
    if(error.name!=='NotAllowedError')return finish();
    // Some WebViews require a tap even for a muted video.
    start.hidden=false;
    deadline(8000)
   })
  }
  dialog.onclose=dialog.querySelector('.filmSkip').onclick=finish;
  sound.onclick=()=>{
   mute(!video.muted);
   if(video.paused)play()
  };
  start.onclick=()=>{mute(false);play()};
  video.onended=video.onerror=finish;
  video.ontimeupdate=()=>{
   if(done||video.currentTime<=last||!Number.isFinite(video.duration))return;
   last=video.currentTime;
   track.style.transform='scaleX('+last/video.duration+')';
   deadline(3200)
  };
  try{
   document.body.append(dialog);dialog.showModal();
   window.addEventListener('pagehide',finish);
   video.muted=true;video.poster=path+'.webp';
   // Native source selection skips unsupported codecs and falls through
   // to Full HD if the 4K source cannot be opened.
   if(needs4K())video.append(filmSource(path+'-4k.mp4','video/mp4; codecs="avc1.640033, mp4a.40.2"'));
   const hd=filmSource(path+'.mp4','video/mp4');
   hd.onerror=finish;
   video.append(hd);
   play()
  }catch{finish()}
 })
}
