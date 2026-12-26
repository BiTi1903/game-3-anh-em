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
   <button class="wide primary">Xem trước khi gửi</button></form></section>
   <section><div class="row spread"><h2>Lịch sử gửi</h2><button id="mailReload">Làm mới</button></div>
   <div id="outbox"></div></section></div>`;
  const form=$('#compose'),f=form.elements;
  let sendId=crypto.randomUUID(),searchSerial=0;
  function describe(){
   const news=f.kind.value==='notice';
   $('#kindNote').textContent=news?'Chạy ngang trên mọi màn hình sau khi đăng nhập, mỗi thiết bị một lần trong 24 giờ. Không thể bấm mở và không lưu vào hộp thư.':'Hiện chấm đỏ và số chưa đọc trên phong bì. Người nhận mở thư để đọc.';
   f.title.placeholder=news?'Tiêu đề thông báo':'Tiêu đề hiển thị trong hộp thư';
   f.body.placeholder=news?'Viết ngắn gọn để người chơi dễ đọc khi chữ chạy ngang':'Viết lời nhắn cho người chơi';
   $('#bodyCount').textContent=f.body.value.length+' / 1.200 ký tự';
   dirty=!!(f.title.value||f.body.value)
  }
  function receiver(){
   const slot=$('#recipient');
   const serial=++searchSerial;
   if(f.audience.value==='all'){
    slot.innerHTML='<p class="warning">'+(f.kind.value==='notice'?'Mọi người chơi online trong 24 giờ tới đều có thể thấy thông báo này.':'Mọi tài khoản online đều có thể đọc, kể cả người đăng ký sau này, đến khi bạn thu hồi.')+'</p>';return
   }
   if(to){
    slot.innerHTML=`<div class="line"><b>${esc(to.name)} · ${esc(to.id.slice(0,8))}</b><button type="button">Đổi</button></div>`;
    slot.querySelector('button').onclick=()=>{to=null;receiver()};return
   }
   slot.innerHTML='<input type="search" aria-label="Tìm người nhận" placeholder="Tên, tài khoản hoặc mã hồ sơ" maxlength="64"><div class="matches" aria-live="polite"></div>';
   const field=slot.querySelector('input'),list=slot.querySelector('.matches');
   let timer,ticket=0;
   field.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
   field.oninput=()=>{
    const query=field.value.trim(),n=++ticket;
    clearTimeout(timer);list.replaceChildren();
    if(!query)return;
    timer=setTimeout(async()=>{
     if(serial!==searchSerial||!field.isConnected)return;
     try{
      const {players,more}=await api('players',{query,offset:0,status:'active'});
      if(n!==ticket||serial!==searchSerial)return;
      list.innerHTML=players.map((p,i)=>`<button type="button" class="line" data-index="${i}">${esc(p.name)}<small>${esc(p.id.slice(0,8))}</small></button>`).join('')+(more?'<small>Gõ thêm để tìm chính xác.</small>':'')||'Không tìm thấy người chơi.';
      list.onclick=e=>{const b=e.target.closest('button');if(b){to=players[+b.dataset.index];receiver()}}
     }catch{if(n===ticket)list.textContent='Không tìm được người nhận. Thử lại.'}
    },300)
   }
  }
  f.kind.onchange=()=>{if(f.audience.value==='all')receiver()};
  f.audience.onchange=receiver;form.oninput=describe;receiver();describe();
  form.onsubmit=e=>{
   e.preventDefault();
   const all=f.audience.value==='all',id=all?'all':to?.id;
   if(!id)return toast('Chọn một người nhận trước khi gửi.');
   const title=f.title.value.trim(),body=f.body.value.trim(),kind=f.kind.value;
   if(!title||!body||/[<>]/.test(title+body))return toast('Điền tiêu đề và nội dung, không dùng dấu < hoặc >.');
   const name=all?'toàn máy chủ':to.name+' · '+id.slice(0,8);
   run(async()=>{
    if(!await confirmChange('Gửi '+(kind==='notice'?'thông báo':'thư')+' đến '+name+'?',title+'\n\n'+body,all?'Gửi toàn máy chủ':kind==='notice'?'Gửi thông báo':'Gửi thư'))return;
    await api('sendMail',{id,kind,title,body,sendId});
    sendId=crypto.randomUUID();f.body.value=f.title.value='';f.audience.value='one';f.kind.value='letter';to=null;receiver();describe();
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
