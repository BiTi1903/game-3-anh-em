// The screen between the lobby and a home of Tổ Ấm. It is up in the same frame
// as the tap. The home is then built behind it in small helpings, so that the
// bar moves; what still takes long cannot stop the house from floating, because
// the browser moves it without the page.
const tips=[
 'Chạm một món trong Trang trí để xem thử ngay trong nhà, chưa mất vàng.',
 'Trong Sơn sửa, bạn chọn được đổi từng mảng tường, cả bức, cả phòng hay mặt ngoài.',
 'Bấm nút camera để góc nhìn tự xoay theo hướng bạn đi.',
 'Lại gần xe ngoài sân sẽ có nút để lái.',
 'Làm đơn khách để có vàng, EXP và đồ tặng.',
 'Phòng đủ loại đồ và cùng phong cách được thêm điểm ấm cúng.',
 'Đi tới cây cầu bên hông sân để sang nhà bạn bè.',
 'Mỗi ngày có một Pet ghé chơi và để lại quà.'
];
const wait=ms=>new Promise(done=>setTimeout(done,ms));
// After the next picture, or soon if the page is hidden and draws none.
export const painted=()=>new Promise(done=>{let over=false;const go=()=>{if(!over){over=true;done()}};requestAnimationFrame(()=>setTimeout(go,0));setTimeout(go,120)});
// Await it between two small jobs: it lets the page draw once `budget`
// milliseconds of work have been done since the last picture.
export function sips(budget=10){
 let since=performance.now();
 return async now=>{if(!now&&performance.now()-since<budget)return;await painted();since=performance.now()}
}
// Sảnh Danh Vọng waits behind the same screen, with a picture and tips of its own.
// leave: what the way back does while the home is not there yet.
// soft: fades in as a sky, and shows its picture and bar only when it takes longer.
export function cover({title='Tổ Ấm',say='Đang mở cửa…',ready='Vào nhà thôi!',slowly='Nhà có nhiều đồ, đang dựng thêm chút nữa.',picture='art/nest-house.webp',hints=tips,leave,soft}={}){
 const el=document.createElement('div'),began=performance.now();let at=0,shut=false,taken=false;
 // The code of the home comes over the network. Building it afterwards does not.
 let late='Mạng hơi chậm, chờ thêm chút nhé.';
 el.className='nestDoor'+(soft?' soft':'');el.setAttribute('role','status');
 el.innerHTML='<img alt="" src="'+picture+'" width="320" height="320"><strong></strong><div class="sailTrack" role="progressbar" aria-label="Đang tải '+title+'" aria-valuemin="0" aria-valuemax="100"><i></i></div><p class="doorSay"></p><p class="doorTip"><b>Mẹo</b> '+hints[Math.floor(Math.random()*hints.length)]+'</p><button type="button" hidden>Quay lại</button>';
 const [name,text,track,back]=['strong','.doorSay','.sailTrack','button'].map(q=>el.querySelector(q));name.textContent=title;
 const slow=setTimeout(()=>{back.hidden=false;text.textContent=late},9000);
 const door={
  // How far it is, from 0 to 1. It never goes back.
  step(n,words){at=Math.max(at,Math.min(1,n));track.setAttribute('aria-valuenow',Math.round(at*100));track.style.setProperty('--ready',at);if(words)text.textContent=words},
  // From here on somebody else opens the door.
  take(next){taken=true;leave=next;late=slowly;return door},
  get open(){return shut},
  close(){if(shut)return;shut=true;clearTimeout(slow);back.onclick=null;leave=null;el.classList.add('gone');setTimeout(()=>{el.innerHTML='';el.remove()},globalThis.matchMedia?.('(prefers-reduced-motion:reduce)').matches?0:240)},
  // A look at a finished bar, and no flash when everything was already there.
  async done(){door.step(1,ready);await wait(Math.max(60,420-(performance.now()-began)));door.close()},
  free(){if(!taken)door.close()}
 };
 back.onclick=()=>{door.close();leave?.()};
 document.body.append(el);door.step(.06,say);return door
}
