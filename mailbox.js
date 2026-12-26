import {mailbox} from './profile.js?v=84ef87604b26';

// Keep mail separate from the general chat and from anything a save can roll back.
export function mountMailbox({$,ui,modal,panel,toast,esc,tone}){
 const button=document.createElement('button');
 button.className='postButton glass';button.id='mailbox';button.title='Hộp thư';
 button.setAttribute('aria-label','Hộp thư');
 button.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="4"/><path d="m3 6 9 7 9-7"/></svg><i hidden></i>';
 $('#plazaChat').append(button);
 const badge=button.querySelector('i');
 let seen=0,serial=0,loading=0,latest=0,pendingNotice;
 const visible=()=>!document.hidden&&!$('#lobby').hidden&&!ui.connection&&!ui.running;
 function announce(){
  if(!pendingNotice||!visible()||document.querySelector('dialog[open]')||$('#plazaChat').classList.contains('open'))return;
  if(pendingNotice.seq>seen){
   seen=pendingNotice.seq;toast('Thông báo · '+pendingNotice.title+' · Mở Hộp thư để xem')
  }
  pendingNotice=null
 }
 async function update(force=false){
  if(!force&&(!visible()||loading||Date.now()-latest<90000))return;
  latest=Date.now();
  const token=++serial;loading=token;
  try{
   const {count,notice}=await mailbox.badge();
   if(token!==loading)return;
   badge.hidden=!count;badge.textContent=count>9?'9+':String(count);
   button.setAttribute('aria-label','Hộp thư'+(count?', '+badge.textContent+' chưa đọc':''));
   pendingNotice=notice;announce()
  }catch{/* Reading mail on demand remains available when the badge is offline. */}
  finally{if(token===loading)loading=0}
 }
 async function show(){
  pendingNotice=null;tone('chatOpen');
  panel('Hộp thư','<div class="mailList"><div class="mailRows"></div><button class="light">Đang tải…</button></div>','inbox');
  const box=modal.querySelector('.mailList'),more=box.querySelector('button'),rows=box.querySelector('.mailRows');
  let before;
  async function page(){
   more.disabled=true;
   try{
    const data=await mailbox.list(before);
    if(!box.isConnected||!modal.open)return;
    for(const msg of data.messages){
     const el=document.createElement('details');
     el.className=msg.unread?'fresh':'';
     const when=new Date(msg.sent).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
     el.innerHTML='<summary><small>'+(msg.kind==='notice'?'Thông báo':'Thư')+' · '+when+'</small><strong>'+esc(msg.title)+'</strong></summary><p>'+esc(msg.body)+'</p>';
     let pending=false;
     el.ontoggle=async()=>{
      if(!el.open||!el.classList.contains('fresh')||pending)return;
      pending=true;
      try{await mailbox.read(msg.seq);el.classList.remove('fresh');update(true)}
      catch(err){if(err.status===404)el.remove();else toast('Chưa đánh dấu đã đọc. Mở lại thư để thử lại.')}
      finally{pending=false}
     };
     rows.append(el)
    }
    if(!rows.children.length)rows.textContent='Bạn chưa có thư.';
    before=data.messages.at(-1)?.seq;
    more.hidden=!data.more;more.textContent='Xem thêm'
   }catch{more.textContent='Chưa tải được thư · Thử lại'}
   finally{more.disabled=false}
  }
  more.onclick=page;await page()
 }
 button.onclick=show;
 // Share the lobby visibility cycle. No background interval during play.
 const refresh=()=>{announce();update()};
 document.addEventListener('close',announce,true);
 document.addEventListener('visibilitychange',refresh);
 new MutationObserver(refresh).observe($('#lobby'),{attributes:true,attributeFilter:['hidden']});
 return refresh
}
