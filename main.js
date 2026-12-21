// Keep the sign-in path independent of WebGL, rooms and the game engines.
const loading=document.getElementById('islandLoad'),track=loading.querySelector('.sailTrack');
function progress(n){
 loading.hidden=false;
 track.setAttribute('aria-valuenow',n);
 track.style.setProperty('--ready',n+'%')
}
try{
 const {resume,loadStyles}=await import('./profile.js?v=78276dc005cd');
 progress(23);
 const user=await resume(()=>{loading.hidden=true});
 progress(55);
 const sendRoom=options=>fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/room',{credentials:'omit',referrerPolicy:'no-referrer',...options});
 const [{enterIsland}]=await Promise.all([import('./island.js?v=78276dc005cd'),loadStyles()]);
 progress(82);
 await enterIsland(user,sendRoom);
 progress(100);
 requestAnimationFrame(()=>requestAnimationFrame(()=>loading.remove()))
}catch(error){
 console.error(error);
 const dialog=document.createElement('dialog');
 dialog.innerHTML='<div class="body"><h2>Chưa tải đủ dữ liệu game</h2><p>Kiểm tra mạng rồi thử lại nhé. Tiến độ đã lưu vẫn được giữ.</p><button class="yellow primary">Tải lại</button></div>';
 dialog.querySelector('button').onclick=()=>location.reload();
 document.body.append(dialog);dialog.showModal()
}
