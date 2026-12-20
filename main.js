// Keep the sign-in path independent of WebGL, rooms and the game engines.
try{
 const {resume,loadStyles}=await import('./profile.js?v=5daa3a4922a1');
 const user=await resume();
 const sendRoom=options=>fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/room',{credentials:'omit',referrerPolicy:'no-referrer',...options});
 const pending=document.createElement('div');
 pending.className='startLoad';pending.role='status';pending.textContent='Đang vào đảo…';
 document.body.append(pending);
 try{
  const [{enterIsland}]=await Promise.all([import('./island.js?v=5daa3a4922a1'),loadStyles()]);
  await enterIsland(user,sendRoom)
 }finally{pending.remove()}
}catch(error){
 console.error(error);
 const dialog=document.createElement('dialog');
 dialog.innerHTML='<div class="body"><h2>Chưa tải đủ dữ liệu game</h2><p>Kiểm tra mạng rồi thử lại nhé. Tiến độ đã lưu vẫn được giữ.</p><button class="yellow primary">Tải lại</button></div>';
 dialog.querySelector('button').onclick=()=>location.reload();
 document.body.append(dialog);dialog.showModal()
}
