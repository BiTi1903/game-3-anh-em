// Keep the sign-in path independent of WebGL, rooms and the game engines.
import {laySheet,native,screen} from './unity-ui.js';
const loading=document.getElementById('islandLoad'),track=loading.querySelector('.sailTrack');
const words=loading.querySelector('strong'),hello=words.textContent;
// Between two steps the bar creeps towards the next one, slower and slower, so that a weak
// signal never leaves it standing still. After a while the words say why it takes long.
let at=8,until=23,began=Date.now();
// The Unity app shows the same words and the same bar on a screen of its own.
const splash=native&&screen('loading');
let last=-1,caption;
function mirror(){
 if(loading.hidden){last=-1;if(splash)splash.hide();return}
 const value=Math.round(at),say=words.textContent;
 if(last===value&&caption===say)return;
 last=value;caption=say;
 track.setAttribute('aria-valuenow',value);
 if(splash)splash.show({at:value/100,say})
}
function progress(n,next=n){
 if(loading.hidden){loading.hidden=false;began=Date.now();words.textContent=hello}
 at=Math.max(at,n);until=next;
 track.style.setProperty('--ready',at+'%');
 if(native&&n<90)laySheet(loading);
 mirror()
}
const creep=setInterval(()=>{
 if(loading.hidden)return;
 // A question on top of the splash waits for the player, not for the network.
 if(document.querySelector('dialog[open]')){began=Date.now();return}
 at+=(until-at)*.035;
 track.style.setProperty('--ready',at.toFixed(1)+'%');
 if(Date.now()-began>9000&&words.textContent===hello)words.textContent='Đang chuẩn bị đảo, chờ thêm chút nhé…';
 mirror()
},250);
try{
 const {resume,loadStyles,dismissOutside}=await import('./profile.js');
 dismissOutside();
 progress(23,52);
 const user=await resume(()=>{loading.hidden=true;mirror()});
 progress(55,80);
 const sendRoom=options=>fetch('/api/room',{...options});
 const [{enterIsland}]=await Promise.all([import('./island.js'),loadStyles()]);
 progress(82,99);
 await enterIsland(user,sendRoom,()=>{
  clearInterval(creep);progress(100);if(splash)splash.hide();
  requestAnimationFrame(()=>requestAnimationFrame(()=>loading.remove()))
 })
}catch(error){
 clearInterval(creep);loading.hidden=true;mirror();
 console.error(error);
 const dialog=document.createElement('dialog');
 dialog.dataset.hold='';
 dialog.innerHTML='<div class="body"><h2>Chưa tải đủ dữ liệu game</h2><p>Kiểm tra mạng rồi thử lại nhé. Tiến độ đã lưu vẫn được giữ.</p><button class="yellow primary">Tải lại</button></div>';
 dialog.querySelector('button').onclick=()=>location.reload();
 document.body.append(dialog);dialog.showModal()
}
