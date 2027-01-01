// The shared window of the lobby, the short message at the top and the way a game is loaded.
import {afterPaint} from './after-paint.js?v=1810c8986684';
import {whenIdle} from './render-idle.js?v=1810c8986684';
import {isShut,comesLater} from './site.js?v=1810c8986684';
import {drawFaces,ic} from './art.js?v=1810c8986684';
import {money} from './format.js?v=1810c8986684';

export function lobbyWindow(app){
 const {ui,user,$,modal}=app;
 const closed=key=>{
  if(!isShut(key))return false;
  toast(comesLater(key)?'Đảo này sắp có trong bản mới.':'Mục này đang tạm đóng.');return true
 };
 const fmt=money;
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const act=(a,label,cls='light',i='',off=false)=>'<button class="'+cls+'" data-act="'+a+'" data-id="'+i+'" '+(off?'disabled':'')+'>'+label+'</button>';
 let toastTimer;
 // How far down the title and the buttons at the top of the screen reach. A notice
 // opens below them, so none of them is covered while it shows.
 function topRow(page){
  let low=0;
  for(const e of page.querySelectorAll('button,h1,h2')){
   const r=e.getBoundingClientRect();
   if(r.width&&r.top<innerHeight*.1&&r.bottom<innerHeight*.25&&e.checkVisibility?.())low=Math.max(low,r.bottom)
  }
  return Math.round(low)
 }
 function placeNotice(el){
  const page=[...document.querySelectorAll('dialog[open]')].pop(),row=topRow(page||document.body);
  el.style.top='';el.style.setProperty('--row',row+8+'px');
  // A window with its title further down keeps that title: the notice stands above it.
  const room=page&&!row?page.offsetTop-el.offsetHeight-8:innerHeight;
  if(el.offsetTop>room)el.style.top='max(6px,var(--notch,0px),'+room+'px)'
 }
 // A window that opens while a notice shows would cover it, such as the gift that
 // follows a new level. The notice is lifted above that window.
 new MutationObserver(changes=>{
  const el=$('#toast');
  if(!el.classList.contains('show')||!changes.some(({target})=>target.localName==='dialog'&&target.open))return;
  el.hidePopover?.();el.showPopover?.();placeNotice(el)
 }).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:['open']});
 function toast(s,compact=false,icon='',hint=false){
  const el=$('#toast');el.classList.toggle('nestHint',hint);
  el.textContent=s;
  if(icon)el.insertAdjacentHTML('afterbegin',icon);
  el.classList.toggle('compact',compact);el.showPopover?.();placeNotice(el);el.classList.add('show');
  el.dataset.at=Math.round(performance.now());clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{el.classList.remove('show');el.hidePopover?.()},3000)
 }
 async function openMode(load,show){
  const ticket=++ui.opening,last=ui.mode,host=modal.open?modal:$('#lobby');
  host.dataset.opening=ticket;
  try{
   // Import while the pressed frame is painted, even on a warm module cache.
   const [game]=await Promise.all([load(),new Promise(resolve=>afterPaint().run(resolve))]);
   if(ticket===ui.opening&&!ui.running&&last===ui.mode&&!$('#lobby').hidden)await show(game)
  }catch(e){if(ticket===ui.opening){console.error(e);toast('Chưa tải được trò chơi. Thử lại nhé.')}}
  finally{if(+host.dataset.opening===ticket)delete host.dataset.opening}
 }
 function close(){modal.close();ui.mode='';if(ui.paused){ui.paused=false;ui.match.pauseGame(false)}}
 // A closed window gives back its buttons and pictures. The wardrobe alone
 // leaves some 390 elements and 55 canvases, which stayed until the next window.
 let unshown=false;
 modal.addEventListener('close',()=>whenIdle(()=>{
  if(modal.open||unshown)return;
  for(const canvas of modal.querySelectorAll('canvas'))canvas.width=canvas.height=0;
  modal.replaceChildren()
 }));
 function panel(title,body,kind='',wide=false,defer=false){
  // The same panel drawn again after a tap keeps its place on the page.
  const top=modal.open&&ui.mode===kind&&modal.querySelector('.modal-head h2')?.innerHTML===title?modal.scrollTop:0;
  ui.mode=kind;modal.className=wide?'wide':'';unshown=defer;
  modal.innerHTML='<div class="modal-head"><h2>'+title+'</h2>'+([ 'result' ].includes(kind)?'':act('close',ic('close'),'exit').replace('<button','<button aria-label="Đóng"'))+'</div><div class="body">'+body+'</div>';
  function reveal(){
   unshown=false;
   if(!modal.open)modal.showModal();
   modal.scrollTop=top;
   drawFaces(modal,{[user.hero]:user.look})
  }
  // The clothes drawer has many cells. Mount the finished grid before
  // showModal measures focus targets and performs the first layout.
  if(defer)return reveal;
  reveal()
 }
 async function copy(s){
  try{await navigator.clipboard.writeText(s);toast('Đã sao chép!')}
  catch{
   const t=document.createElement('input');modal.append(t);t.value=s;t.select();
   const ok=document.execCommand('copy');t.remove();
   toast(ok?'Đã sao chép!':'Chọn và sao chép nội dung bên dưới.')
  }
 }
 return {closed,fmt,esc,act,toast,openMode,close,panel,copy};
}
