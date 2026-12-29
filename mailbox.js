import {mailbox} from './profile.js?v=18a2f2c22eda';

const envelope='<svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="#683c54" stroke-width="1.65" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="28" height="21" rx="5" fill="#ffcd65"/><path d="M3 24l10-9h6l10 9" fill="#ffe698"/><path d="M3 9q0-3 4-3h18q4 0 4 3L16 20Z" fill="#fff7dd"/><circle cx="16" cy="18" r="4.6" fill="#ef6180"/><path stroke="none" fill="white" d="m16 15 1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/></svg>';
const speaker='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h5l9-5v16l-9-5H3zM8 15l2 6H6l-2-6M20 9q3 3 0 6"/></svg>';

// The plaza calls a player offline after this long without a heartbeat.
const onlineFor=35000;

// A broadcast never creates a letter or a read receipt. It reaches only the
// players who are online when it is sent: whatever was sent before this page
// joined, or while it was away, is skipped.
function announcements(){
 const strip=document.createElement('div');
 strip.id='mailRibbon';strip.setAttribute('role','status');
 strip.innerHTML=speaker+'<span><b></b></span>';
 const line=strip.querySelector('span'),label=line.firstChild;
 let seen=0,missed=0,current,queue=[],motion;
 const waiting=n=>n.seq===current?.seq||queue.some(q=>q.seq===n.seq);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 // Resizing a phone changes the space for each step as well as the travel time.
 const dimensions=new ResizeObserver(()=>{if(current)layout()});
 function layout(){
  const width=Math.max(1,line.clientWidth),length=label.offsetWidth;
  const pages=Math.max(2,1+Math.ceil((length-width)/(.75*width)));
  const from=reduced.matches?0:width,to=reduced.matches?Math.min(0,width-length):-length;
  const frames=[from,to].map(x=>({transform:'translateX('+x+'px)'}));
  const timing=reduced.matches?{duration:pages*5200,easing:'steps('+pages+', jump-none)'}:{duration:Math.max(9000,(width+length)*12),easing:'linear'};
  if(!motion){
   motion=label.animate(frames,{...timing,fill:'forwards'});
   motion.onfinish=finish
  }else{
   const progress=motion.currentTime/motion.effect.getTiming().duration;
   motion.effect.setKeyframes(frames);motion.effect.updateTiming(timing);
   motion.currentTime=timing.duration*progress
  }
 }
 function finish(event){
  if(event.target!==motion)return;
  seen=current.seq;
  stop();next()
 }
 // Keep the same animation above a newly opened dialog or full-screen game.
 // A manual popover has no controls, focus target, light dismiss or Escape action.
 function raise(){
  if(!current)return;
  if(strip.showPopover){
   if(strip.matches(':popover-open'))strip.hidePopover();
   strip.showPopover()
  }else{
   const host=document.querySelectorAll('dialog[open]');
   (host[host.length-1]||document.fullscreenElement||document.body).append(strip)
  }
 }
 const layers=new MutationObserver(records=>{
  if(records.some(r=>r.target.tagName==='DIALOG'))raise()
 });
 function stop(){
  dimensions.disconnect();layers.disconnect();document.removeEventListener('fullscreenchange',raise);
  motion.cancel();motion=null;current=null;strip.remove();label.textContent=''
 }
 function next(){
  if(current||!queue.length||document.hidden)return;
  current=queue.shift();
  label.textContent=(current.title+'  ·  '+current.body).replace(/\s+/g,' ');
  if(strip.showPopover)strip.popover='manual';
  document.body.append(strip);raise();
  layers.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
  document.addEventListener('fullscreenchange',raise);
  // The whole message travels at reading speed, even when it exceeds 140 characters.
  layout();dimensions.observe(line);dimensions.observe(label)
 }
 return {
  visibility(){
   if(document.hidden)motion?.pause();
   else if(motion)motion.play();
   else next()
  },
  get seen(){return seen},
  sync(notices,joining){
   // Lines that arrived before the connection dropped still get their turn.
   if(joining)missed=Math.max(missed,...notices.filter(n=>!waiting(n)).map(n=>n.seq));
   queue=notices.filter(n=>n.seq>seen&&n.seq!==current?.seq&&(n.seq>missed||waiting(n)));
   if(current&&!notices.some(n=>n.seq===current.seq))stop();
   next()
  }
 }
}

export function mountMailbox(app){
 const {$,modal,panel,toast,esc,tone}=app;
 const button=document.createElement('button');
 button.className='postButton glass';button.id='mailbox';button.title='Hộp thư';
 button.setAttribute('aria-label','Hộp thư');
 button.innerHTML=envelope+'<i hidden></i>';
 $('#plazaChat').append(button);
 const badge=button.querySelector('i'),news=announcements();
 let serial=0,loading=0,latest=0,stamp,retryAt=0,contact=0,joining=true;
 async function update(force=false,incoming){
  const now=Date.now();
  if(now-contact>onlineFor)joining=true;
  if(incoming!==undefined)contact=now;
  const changed=incoming!==undefined&&incoming!==stamp;
  if(!force&&(document.hidden||loading||now<retryAt||(!changed&&now-latest<90000)))return;
  const token=++serial;loading=token;
  try{
   const {count,notices=[],mailStamp}=await mailbox.badge(news.seen);
   if(token!==loading)return;
   badge.hidden=!count;badge.textContent=count>9?'9+':String(count);
   button.setAttribute('aria-label','Hộp thư'+(count?', '+badge.textContent+' thư chưa đọc':''));
   news.sync(notices,joining);joining=false;
   stamp=mailStamp;latest=contact=Date.now();retryAt=0
  }catch{
   if(token===loading){latest=0;retryAt=Date.now()+5000}
  }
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
 // Reuse the plaza heartbeat during play. The 90 s refresh is a fallback.
 function wake(){if(!document.hidden&&!loading)update(true)}
 document.addEventListener('visibilitychange',()=>{news.visibility();wake()});
 window.addEventListener('online',wake);
 return incoming=>update(false,incoming)
}
