import {mailbox,profileKey} from './profile.js?v=7f1d1e8618df';

const envelope='<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="#683c54" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="28" height="21" rx="5" fill="#ffcd65"/><path d="M3 24l10-9h6l10 9" fill="#ffe698"/><path d="M3 9q0-3 4-3h18q4 0 4 3L16 20Z" fill="#fff7dd"/><circle cx="16" cy="18" r="4.6" fill="#ef6180"/><path stroke="none" fill="white" d="m16 15 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/></svg>';
const speaker='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h5l9-5v16l-9-5H3zM8 15l2 6H6l-2-6M20 9q3 3 0 6"/></svg>';

// A broadcast never creates a letter or a read receipt. Retain only the
// sequence number, scoped to this player on this device.
function announcements({$,panel,esc,ui}){
 const key='anh3.broadcast.'+profileKey(),lobby=$('#lobby'),chat=$('#plazaChat');
 const strip=document.createElement('div');
 strip.id='mailRibbon';strip.hidden=true;
 strip.innerHTML='<button class="newsOpen">'+speaker+'<span aria-live="polite"></span></button><button class="newsClose" aria-label="Đóng thông báo">×</button>';
 lobby.append(strip);
 const line=strip.querySelector('span');
 let seen=0,current,queue=[];
 try{seen=Number(localStorage.getItem(key))||0}catch{/* This session only. */}
 function enough(){
  if(!current)return;
  seen=current.seq;
  try{localStorage.setItem(key,seen)}catch{/* This session only. */}
  strip.hidden=true;current=null;line.replaceChildren();next()
 }
 function next(){
  if(current||!queue.length||document.hidden||lobby.hidden||ui.connection||ui.running||ui.sideGame||
   document.querySelector('dialog[open]')||chat.classList.contains('open'))return;
  current=queue.shift();
  const body=Array.from(current.body.replace(/\s+/g,' '));
  const text=current.title+'  ·  '+(body.length>140?body.slice(0,140).join('')+'…  ·  Chạm để xem đầy đủ':body.join(''));
  const label=document.createElement('b');
  label.textContent=text;
  label.style.setProperty('--travel',Math.max(9,Math.min(42,6+text.length*.14))+'s');
  line.replaceChildren(label);
  strip.querySelector('button').setAttribute('aria-label','Mở thông báo · '+current.title);
  strip.hidden=false;
  label.onanimationend=()=>{if(label.isConnected)enough()}
 }
 strip.querySelector('.newsClose').onclick=enough;
 strip.querySelector('.newsOpen').onclick=()=>{
  if(!current)return;
  panel('Thông báo','<div class="newsDetail"><strong>'+esc(current.title)+'</strong><p>'+esc(current.body)+'</p></div>','announcement');
  enough()
 };
 document.addEventListener('close',next,true);
 new MutationObserver(next).observe(chat,{attributes:true,attributeFilter:['class']});
 return {
  next,get seen(){return seen},
  sync(notices){
   queue=notices.filter(n=>n.seq>seen&&n.seq!==current?.seq);
   if(current&&!notices.some(n=>n.seq===current.seq)){current=null;strip.hidden=true;line.replaceChildren()}
   next()
  }
 }
}

export function mountMailbox(app){
 const {$,ui,modal,panel,toast,esc,tone}=app;
 const button=document.createElement('button');
 button.className='postButton glass';button.id='mailbox';button.title='Hộp thư';
 button.setAttribute('aria-label','Hộp thư');
 button.innerHTML=envelope+'<i hidden></i>';
 $('#plazaChat').append(button);
 const badge=button.querySelector('i'),news=announcements(app);
 let serial=0,loading=0,latest=0;
 const visible=()=>!document.hidden&&!$('#lobby').hidden&&!ui.connection&&!ui.running&&!ui.sideGame;
 async function update(force=false){
  if(!force&&(!visible()||loading||Date.now()-latest<90000))return;
  latest=Date.now();
  const token=++serial;loading=token;
  try{
   const {count,notices=[]}=await mailbox.badge(news.seen);
   if(token!==loading)return;
   badge.hidden=!count;badge.textContent=count>9?'9+':String(count);
   button.setAttribute('aria-label','Hộp thư'+(count?', '+badge.textContent+' thư chưa đọc':''));
   news.sync(notices)
  }catch{/* Reading mail on demand remains available when the badge is offline. */}
  finally{if(token===loading)loading=0}
 }
 function show(){
  tone('chatOpen');
  panel('Hộp thư','<div class="mailList"><nav aria-label="Lọc thư"><button aria-pressed="true">Tất cả</button><button aria-pressed="false">Chưa đọc</button></nav>'+
   '<div class="mailScroll"><div class="mailRows"></div><button class="light">Đang tải…</button></div></div>','inbox');
  const box=modal.querySelector('.mailList'),more=box.querySelector('.mailScroll button'),rows=box.querySelector('.mailRows');
  const filters=box.querySelectorAll('nav button');
  let before,only=false,request=0;
  function empty(){
   if(rows.children.length||!more.hidden)return;
   rows.innerHTML='<div class="mailEmpty">'+envelope+'<strong>'+(only?'Đã đọc hết thư':'Chưa có thư')+'</strong></div>'
  }
  function letter(msg){
   const el=document.createElement('details');
   el.className=msg.unread?'fresh':'';
   const when=new Date(msg.sent).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
   el.innerHTML='<summary>'+envelope+'<span><small><time>'+when+'</time><i>Mới</i></small><strong>'+esc(msg.title)+'</strong></span></summary><p>'+esc(msg.body)+'</p>';
   let pending=false;
   function prune(){if(only&&!el.open&&!el.classList.contains('fresh')){el.remove();empty()}}
   el.ontoggle=async()=>{
    if(!el.open){prune();return}
    if(!el.classList.contains('fresh')||pending)return;
    pending=true;
    try{await mailbox.read(msg.seq);el.classList.remove('fresh');prune();update(true)}
    catch(err){if(err.status===404){el.remove();empty();update(true)}else toast('Chưa đánh dấu đã đọc. Mở lại thư để thử lại.')}
    finally{pending=false}
   };
   rows.append(el)
  }
  async function page(){
   const id=++request;
   more.disabled=true;more.hidden=false;more.textContent='Đang tải…';
   try{
    const data=await mailbox.list(before,only);
    if(id!==request||!box.isConnected||!modal.open)return;
    for(const msg of data.messages)if(msg.kind==='letter')letter(msg);
    before=data.messages.at(-1)?.seq;
    more.hidden=!data.more;more.textContent='Xem thêm';empty()
   }catch{if(id===request)more.textContent='Chưa tải được thư · Thử lại'}
   finally{if(id===request)more.disabled=false}
  }
  filters.forEach((tab,i)=>{tab.onclick=()=>{
   if(only===!!i)return;
   only=!!i;before=undefined;
   filters.forEach(b=>b.setAttribute('aria-pressed',b===tab));
   rows.replaceChildren();rows.parentElement.scrollTop=0;page()
  }});
  more.onclick=page;page()
 }
 button.onclick=show;
 // Share the lobby visibility cycle. No background interval during play.
 const refresh=()=>{news.next();update()};
 document.addEventListener('visibilitychange',refresh);
 new MutationObserver(refresh).observe($('#lobby'),{attributes:true,attributeFilter:['hidden']});
 return refresh
}
