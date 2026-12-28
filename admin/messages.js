// Admin letters and notices share one outbox. A message stays a draft until
// the operator has reviewed the actual recipient, title and text.
export function messages({$,api,run,toast,esc,when,icon,confirmChange}){
 let to=null,dirty=false;
 function forget(){to=null;dirty=false}
 async function show(player=null){
  forget();to=player;
  $('#view').innerHTML=`<div class="columns mailDesk">
   <section><h2>Thư và thông báo</h2><form id="compose">
   <label>Loại tin<select name="kind"><option value="letter">Thư trong game</option><option value="notice">Thông báo chạy ngang</option></select></label>
   <small id="kindNote"></small>
   <label>Người nhận<select name="audience"><option value="one">Một người chơi</option><option value="all">Toàn máy chủ</option></select></label>
   <div id="recipient"></div>
   <label>Tiêu đề<input name="title" required maxlength="80" placeholder="Tiêu đề hiển thị trong hộp thư"></label>
   <label>Nội dung<textarea name="body" required maxlength="1200" rows="6" placeholder="Viết lời nhắn cho người chơi"></textarea></label>
   <small id="bodyCount"></small>
   <div class="sendBar"><button class="wide primary">Xem trước khi gửi</button></div></form></section>
   <section><div class="row spread"><h2>Lịch sử gửi</h2><button id="mailReload">Làm mới</button></div>
   <div id="outbox"></div></section></div>`;
  const form=$('#compose'),f=form.elements;
  let sendId=crypto.randomUUID();
  function describe(){
   const news=f.kind.value==='notice';
   $('#kindNote').textContent=news?'Chạy ngang trên mọi màn hình sau khi đăng nhập, mỗi thiết bị một lần trong 24 giờ. Không thể bấm mở và không lưu vào hộp thư.':'Hiện chấm đỏ và số chưa đọc trên phong bì. Người nhận mở thư để đọc.';
   f.title.placeholder=news?'Tiêu đề thông báo':'Tiêu đề hiển thị trong hộp thư';
   f.body.placeholder=news?'Viết ngắn gọn để người chơi dễ đọc khi chữ chạy ngang':'Viết lời nhắn cho người chơi';
   $('#bodyCount').textContent=f.body.value.length+' / 1.200 ký tự';
   dirty=!!(f.title.value||f.body.value)
  }
  function receiver(){
   const slot=$('#recipient'),all=f.audience.value==='all',send=form.querySelector('.primary');
   send.disabled=!all&&!to;
   send.textContent=all?'Xem trước · Toàn máy chủ':to?'Xem trước · '+to.name+' · '+to.id.slice(0,8):'Chọn người nhận trước';
   if(f.audience.value==='all'){
    slot.innerHTML='<p class="warning">'+(f.kind.value==='notice'?'Chỉ người đang online lúc gửi thấy thông báo, chạy một lần. Ai vào game sau sẽ không nhận.':'Mọi tài khoản online đều có thể đọc, kể cả người đăng ký sau này, đến khi bạn thu hồi.')+'</p>';return
   }
   if(to){
    slot.innerHTML=`<div class="line"><b>${esc(to.name)} · ${esc(to.id.slice(0,8))}</b><button type="button">Đổi</button></div>`;
    slot.querySelector('button').onclick=()=>{to=null;receiver()};return
   }
   slot.innerHTML='<label>Chọn người nhận<input type="search" aria-label="Tìm người nhận" placeholder="Tên, tài khoản hoặc mã hồ sơ" maxlength="64" autocomplete="off"></label><div class="matches" aria-live="polite"></div>';
   const field=slot.querySelector('input'),list=slot.querySelector('.matches');
   let timer,ticket=0;
   // Only the latest search in the current picker can offer a recipient.
   function search(offset=0,delay=0){
    clearTimeout(timer);
    const query=field.value.trim(),n=++ticket;
    const active=()=>field.isConnected&&ticket===n;
    if(!offset)list.replaceChildren();
    const status=document.createElement('small');
    status.textContent='Đang tải danh sách…';list.append(status);
    timer=setTimeout(async()=>{
     if(!active())return;
     try{
      const {players,more}=await api('players',{query,offset,status:'active'});
      if(!active())return;
      status.remove();
      for(const p of players){
       const choice=document.createElement('button');
       choice.type='button';choice.className='line';
       choice.innerHTML='<span>'+esc(p.name||'Chưa đặt tên')+'<small>'+esc(p.id.slice(0,8))+'</small></span><strong>Chọn</strong>';
       choice.onclick=()=>{to=p;receiver()};
       list.append(choice)
      }
      if(!list.children.length)list.textContent=query?'Không tìm thấy người chơi.':'Chưa có người chơi.';
      if(more){
       const next=document.createElement('button');
       next.type='button';next.textContent='Xem thêm người chơi';
       next.onclick=()=>{next.remove();search(offset+players.length)};
       list.append(next)
      }
     }catch{
      if(!active())return;
      const retry=document.createElement('button');
      retry.type='button';retry.textContent='Chưa tải được danh sách · Thử lại';
      retry.onclick=()=>{retry.remove();search(offset)};
      status.replaceWith(retry)
     }
    },delay)
   }
   field.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}};
   field.oninput=()=>search(0,250);
   search()
  }
  f.kind.onchange=()=>{describe();if(f.audience.value==='all')receiver()};
  f.audience.onchange=receiver;form.oninput=describe;receiver();describe();
  form.onsubmit=e=>{
   e.preventDefault();
   const all=f.audience.value==='all',id=all?'all':to?.id;
   if(!id)return toast('Chọn một người nhận trước khi gửi.');
   const title=f.title.value.trim(),body=f.body.value.trim(),kind=f.kind.value;
   if(!title||!body||/[<>]/.test(title+body))return toast('Điền tiêu đề và nội dung, không dùng dấu < hoặc >.');
   const name=all?'toàn máy chủ':to.name+' · '+id.slice(0,8);
   run(async()=>{
    if(!await confirmChange('Gửi '+(kind==='notice'?'thông báo':'thư')+' đến '+name+'?',title+'\n\n'+body,all?'Gửi toàn máy chủ':'Gửi cho '+name))return;
    await api('sendMail',{id,kind,title,body,sendId});
    sendId=crypto.randomUUID();f.body.value=f.title.value='';f.audience.value='one';to=null;receiver();describe();
    toast('Đã gửi đến '+name+'.');await sent()
   })
  };
  $('#mailReload').onclick=()=>run(()=>sent());
  const out=$('#outbox');
  async function sent(before){
   const {messages,more}=await api('sentMail',{before});
   if(!before)out.replaceChildren();
   out.querySelector('[data-earlier]')?.remove();
   out.insertAdjacentHTML('beforeend',messages.map(m=>`<article class="letter"><small>${m.kind==='notice'?'Thông báo':'Thư'} #${m.seq} · ${when(m.sent)}</small>
    <details><summary>${esc(m.title)}</summary><p>${esc(m.body)}</p></details>
    <div class="row spread"><span>${m.recipient==='all'?'Toàn máy chủ':esc(m.recipient.slice(0,8))}</span>
    ${m.withdrawn?'<small>Đã thu hồi</small>':'<button data-kind="'+m.kind+'" data-withdraw="'+m.seq+'" class="danger">Thu hồi</button>'}</div></article>`).join('')+(more?'<button data-earlier="'+messages.at(-1).seq+'">Xem thêm</button>':''));
   if(!out.children.length)out.innerHTML='<p class="empty">Chưa gửi tin nào.</p>'
  }
  out.onclick=e=>{
   const d=e.target.closest('button')?.dataset;
   if(d?.earlier)run(()=>sent(+d.earlier));
   if(d?.withdraw)run(async()=>{
    const news=d.kind==='notice';
    if(!await confirmChange('Thu hồi '+(news?'thông báo':'thư')+' #'+d.withdraw+'?',news?'Dừng phát ở lần đồng bộ kế tiếp.':'Thư sẽ biến mất khi người chơi tải lại hộp thư. Người nhận có thể đã đọc nội dung.','Thu hồi'))return;
    await api('withdrawMail',{seq:+d.withdraw});toast(news?'Đã thu hồi thông báo.':'Đã thu hồi thư.');await sent()
   })
  };
  await sent()
 }
 return {show,dirty:()=>dirty,forget}
}
