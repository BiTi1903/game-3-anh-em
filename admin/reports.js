// What players reported about each other. The words of a message come from the server.
const places={lobby:'Chat sảnh',nest:'Chat Tổ Ấm',room:'Chat phòng'};
export function reports({$,api,run,toast,esc,when,counted}){
 let done=false;
 async function show(){
  done=false;
  $('#view').innerHTML='<section><div class="row spread"><h2>Báo cáo người chơi</h2><span class="row"><button data-list="open" aria-pressed="true">Chưa xem</button><button data-list="done" aria-pressed="false">Đã xử lý</button></span></div>'+
   '<p>Mở hồ sơ để khóa tài khoản hoặc đổi tên. Báo cáo tự xóa sau 90 ngày.</p><div id="reportList"></div></section>';
  $('#view').querySelector('.row .row').onclick=e=>{
   const b=e.target.closest('[data-list]');if(!b)return;
   done=b.dataset.list==='done';
   for(const n of $('#view').querySelectorAll('[data-list]'))n.setAttribute('aria-pressed',String(n===b));
   run(()=>load())
  };
  $('#reportList').onclick=e=>{
   const d=e.target.closest('button')?.dataset;
   if(d?.earlier)run(()=>load(+d.earlier));
   if(d?.close)run(async()=>{
    await api('closeReport',{id:+d.close,closed:!done});counted(done?1:-1);
    toast(done?'Đã mở lại báo cáo.':'Đã xử lý báo cáo.');await load()
   })
  };
  await load()
 }
 async function load(before){
  const {reports:list,more}=await api('reports',{before,done}),out=$('#reportList');
  if(!before)out.replaceChildren();
  out.querySelector('[data-earlier]')?.remove();
  out.insertAdjacentHTML('beforeend',list.map(r=>`<article class="letter"><small>#${r.id} · ${when(r.at)}${places[r.place]?' · '+places[r.place]:''}</small>
   <p><b>${esc(r.targetName)}</b> · ${esc(r.reason)}${r.people>1?' · '+r.people+' người đã báo cáo':''}</p>${r.said?'<p>“'+esc(r.said)+'”</p>':''}
   <small>Người báo cáo: ${esc(r.reporterName)} · ${esc(r.reporter.slice(0,8))}</small>
   <div class="row"><button data-id="${esc(r.target)}">Mở hồ sơ</button><button data-close="${r.id}">${done?'Mở lại':'Đã xử lý'}</button></div></article>`).join('')+(more?'<button data-earlier="'+list.at(-1).id+'">Xem thêm</button>':''));
  if(!out.children.length)out.innerHTML='<p class="empty">'+(done?'Chưa xử lý báo cáo nào.':'Không có báo cáo mới.')+'</p>'
 }
 return {show}
}
