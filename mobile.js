import {symbol} from './symbols.js?v=8acb9f0976c7';
import {glyph} from './scene-ui.js?v=8acb9f0976c7';
const androidApp=/Anh3Android\//.test(navigator.userAgent);
const homeScreen=androidApp||navigator.standalone===true||matchMedia('(display-mode:standalone)').matches;
const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isMobile=apple||/Android|Mobile|Mobi/i.test(navigator.userAgent);
const platform=apple?'ios':/Android/.test(navigator.userAgent)?'android':'ios';
const logo='<img width="62" height="62" src="app/anh3-180.png" alt="Đảo Bí Ẩn">';
const share='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 9H4v12h16V9h-3M12 14V2m-5 5 5-5 5 5"/></svg>';
const down='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v4h16v-4M12 2v13m-5-5 5 5 5-5"/></svg>';
export const installButton=homeScreen?'':'<button type="button" id="installGame">'+down+'Tải / Cài game</button>';
document.documentElement.classList.toggle('asApp',homeScreen);

function markInstallSeen(){try{localStorage.setItem('anh3.installSeen','1')}catch{}}
function hasSeenInstall(){try{return localStorage.getItem('anh3.installSeen')==='1'}catch{return false}}

function showInstall(){
 if(document.querySelector('#installGuide'))return;
 markInstallSeen();
 const d=document.createElement('dialog');d.id='installGuide';d.setAttribute('aria-labelledby','installHeading');
 d.innerHTML='<div class="installTop">'+logo+'<div><small>ĐẢO BÍ ẨN</small><h2 id="installHeading">Tải và cài đặt</h2></div><button aria-label="Đóng" class="exit">'+glyph('close')+'</button></div>'+
 '<div class="installBody"><div class="devices"><button data-device="android">Android (APK)</button><button data-device="ios">iPhone / iPad</button></div>'+
 '<div id="mobileHow"></div><p class="phoneNote">Bản web và ứng dụng Android hỗ trợ chơi online cùng bạn bè. Nhấn nút bên dưới để chơi ngay trên trình duyệt.</p></div><button class="playNow">Chơi ngay trên web '+symbol('next')+'</button>';
 document.body.append(d);
 function select(device){
  for(const b of d.querySelectorAll('[data-device]'))b.setAttribute('aria-pressed',String(b.dataset.device===device));
  d.querySelector('#mobileHow').innerHTML=device==='ios'?
   '<p class="phoneNote" style="margin:.75em 0 .25em">iPhone / iPad cài trực tiếp qua <b>Safari</b> thành app toàn màn hình (không cần file APK):</p><ol><li>Mở trang này trong trình duyệt <b>Safari</b>.</li><li>Nhấn nút <b>Chia sẻ</b> '+share+' ở thanh dưới cùng (hoặc menu <b>•••</b>).</li><li>Chọn <b>Thêm vào MH chính</b>, bật <b>Mở dưới dạng ứng dụng web</b> (nếu có), rồi nhấn <b>Thêm</b>.</li></ol>':
   '<div id="androidApk"></div><ol><li>Từ 3.5.0, chọn <b>Cập nhật</b>. Nếu dùng 3.4.0 hoặc cũ hơn, hãy giữ ứng dụng cũ để xem dữ liệu trên máy. Đăng nhập bằng tài khoản đang dùng.</li><li>Vào phòng, mở <b>Chat</b>, chạm mic và chọn <b>Cho phép khi dùng ứng dụng</b>.</li></ol>';
  if(device==='android'){
   // Only offer a native APK that is actually published on this server.
   const target=d.querySelector('#androidApk');
   const apk=new URL('dao-bi-an-3.5.1.apk',location.href);
   fetch(apk,{method:'HEAD',cache:'no-store'}).then(r=>{
    if(r.ok && /application\/(vnd\.android\.package-archive|octet-stream)/i.test(r.headers.get('content-type')||'') && target.isConnected){
     target.innerHTML='<a class="apkGet" href="'+apk.href+'" download="dao-bi-an-3.5.1.apk">'+down+' Tải Đảo Bí Ẩn · 3.5.1</a>';
    }
   }).catch(()=>{})
  }
 }
 select(platform);
 d.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.device)select(b.dataset.device);else d.close()
 };
 d.onclose=()=>d.remove();d.showModal()
}
export function bindInstall(root){
 const b=root.querySelector('#installGame');if(!b)return;
 b.onclick=showInstall;
 if(new URLSearchParams(location.search).get('cai')==='1'){
  const url=new URL(location.href);url.searchParams.delete('cai');
  history.replaceState(null,'',url.pathname+url.search);showInstall()
 }
}
// Sign-in calls this once the opening film is out of the way.
export function offerInstall(){
 const query=new URLSearchParams(location.search);
 if(['pool','tienlen','phong','bep','dau'].some(key=>query.has(key)))return;
 if(isMobile && !homeScreen && !hasSeenInstall() && query.get('cai')!=='1'){
  showInstall();
 }
}

export async function shareRoom(link,copy){
 // The 3.4 and earlier share bridge rebuilds links using its baked-in project path.
 // Let those versions use Web Share or copy the public link instead.
 if(androidApp&&location.pathname==='/dao-bi-an/'){
  location.href='anh3://share'+new URL(link,location.href).search;return
 }
 if(navigator.share){
  try{await navigator.share({title:'Đảo Bí Ẩn',text:'Vào Đảo Bí Ẩn chơi cùng mình nhé!',url:link});return}
  catch(e){if(e.name==='AbortError')return}
 }
 await copy(link)
}
window.anh3Back=()=>{
 const d=Array.from(document.querySelectorAll('dialog[open]')).at(-1);
 const chat=document.querySelector('#gameChat:not([hidden]) .gcClose');
 if(chat&&(!d||d.id==='modal'&&d.classList.contains('farmView'))){chat.click();return true}
 if(d){if(d.dispatchEvent(new Event('cancel',{cancelable:true})))d.close();return true}
 const b=document.querySelector('#returnGate,#goBack,#duels:not([hidden]) [data-pvp=back],#battle:not([hidden]) [data-act=pause],#maze:not([hidden]) [data-m=exit]');
 if(b){b.click();return true}
 if(document.querySelector('#kitchen:not([hidden]),#tableGames:not([hidden]),#colorGame:not([hidden])')){document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));return true}
 return false
};
// The browser's Back button closes the front screen instead of leaving the game.
// One spare history entry absorbs the press. It is added on a tap because
// browsers skip entries that a page creates without the player's input.
if(!androidApp){
 let armed=false;
 const arm=()=>{
  if(armed)return;
  armed=true;history.pushState({anh3:'back'},'')
 };
 for(const type of ['click','keydown'])window.addEventListener(type,arm,{capture:true,passive:true});
 window.addEventListener('popstate',()=>{
  armed=false;
  // Nothing is open in the lobby or at sign-in, so let this press leave.
  if(window.anh3Back())arm();else history.back()
 })
}
// The Android app keeps files the same way. Its web view reads them back after
// a restart, and app=1 leaves failed page loads to the app's own screen.
if('serviceWorker' in navigator && window.top===window.self){
 const register=()=>navigator.serviceWorker.register((location.pathname.startsWith('/dao-bi-an/')?'/dao-bi-an/sw.js':'/game-3-anh-em/sw.js')+(androidApp?'?app=1'+(/Anh3Packed\//.test(navigator.userAgent)?'&packed=1':''):''),{updateViaCache:'none'}).catch(()=>{});
 if(document.readyState==='complete')register();
 else window.addEventListener('load',register,{once:true})
}
