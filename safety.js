import {glyph} from './scene-ui.js?v=ca65081a857e';
import {reportReasons} from './safety-reasons.js?v=ca65081a857e';

// One small window for two things: what to do about a player, and who is blocked.
// It opens above any game, so it brings everything it needs.
export function safetyDesk({call,toast,tone,esc,changed}){
 let dialog,turn=0;
 function show(title,body){
  if(!dialog){
   dialog=document.createElement('dialog');dialog.id='safetyDesk';dialog.className='gameWindow';dialog.setAttribute('aria-labelledby','safetyTitle');
   dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('.exit'))dialog.close()});
   dialog.addEventListener('close',()=>{turn++});
   document.body.append(dialog)
  }
  dialog.innerHTML='<div class="modal-head"><h2 id="safetyTitle">'+title+'</h2><button type="button" class="exit" aria-label="Đóng">'+glyph('close')+'</button></div><div class="body">'+body+'</div>';
  if(!dialog.open)dialog.showModal();
  return dialog.querySelector('.body')
 }
 // One request at a time. A window closed meanwhile keeps quiet.
 async function ask(button,args){
  const mine=turn;button.disabled=true;
  try{return await call('plaza',args)}
  catch(e){toast(e.status?e.message:'Chưa gửi được, thử lại nhé.')}
  finally{if(mine===turn)button.disabled=false}
 }
 function player({id,name,...from}){
  const label=esc(name||'Người chơi');
  const body=show(label,'<div class="safetyActs"><button type="button" class="blue" data-safe="report">Báo cáo</button><button type="button" class="red" data-safe="block">Chặn</button></div>'+
   '<p>Chặn: hai bạn không thấy nhau trong danh sách, không mời, ghé thăm hay nghe tiếng nhau. Bạn không còn thấy tin nhắn của người này.</p>');
  tone('friend');
  body.querySelector('[data-safe=block]').onclick=async e=>{
   const done=await ask(e.currentTarget,{garden:'block',target:id});
   if(done){dialog.close();changed(done.blocked,id);toast('Đã chặn '+(name||'người chơi')+'. Bỏ chặn ở cuối danh sách bạn bè.')}
  };
  body.querySelector('[data-safe=report]').onclick=()=>reasons({id,name,...from})
 }
 function reasons({id,name,text,...from}){
  const body=show('Báo cáo '+esc(name||'người chơi'),(text?'<blockquote>'+esc(text)+'</blockquote>':'')+'<div class="safetyList">'+reportReasons.map((r,i)=>'<button type="button" class="light" data-reason="'+i+'">'+r+'</button>').join('')+'</div>');
  body.querySelector('.safetyList').onclick=async e=>{
   const b=e.target.closest('[data-reason]');if(!b)return;
   if(await ask(b,{garden:'report',target:id,reason:+b.dataset.reason,...from})){dialog.close();toast('Đã gửi báo cáo cho quản trị game.')}
  }
 }
 async function blocked(){
  const body=show('Người đã chặn','<p>Đang tải…</p>'),mine=turn;
  const draw=list=>{body.innerHTML=list.length?'<div class="safetyList">'+list.map(p=>'<div><b>'+esc(p.name)+'</b><button type="button" class="light" data-free="'+esc(p.id)+'">Bỏ chặn</button></div>').join('')+'</div>':'<p>Bạn chưa chặn ai.</p>'};
  try{const {blocked:list}=await call('plaza',{garden:'blocks'});if(mine===turn)draw(list)}
  catch{if(mine===turn)body.innerHTML='<p>Chưa tải được danh sách. Đóng rồi mở lại nhé.</p>'}
  body.onclick=async e=>{
   const b=e.target.closest('[data-free]');if(!b)return;
   const done=await ask(b,{garden:'unblock',target:b.dataset.free});
   if(done){changed(done.blocked);if(mine===turn)draw(done.blocked)}
  }
 }
 return {player,blocked}
}
