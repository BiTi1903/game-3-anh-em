import {glyph} from './scene-ui.js?v=8acb9f0976c7';
import {festCode} from './nest-fest.js?v=8acb9f0976c7';
import {linkCode} from './nest-links.js?v=8acb9f0976c7';
// Room codes can overlap across game types. Carry the destination in
// the readable invitation text, with a fallback for older, textless invites.
const titles={pool:'bàn Bida',tienlen:'bàn Tiến lên',arena:'phòng đấu',maze:'mê cung',kitchen:'bếp',caro:'phòng Caro',photo:'phòng ảnh',party:'tiệc Tổ Ấm',xom:'xóm Tổ Ấm'};
export const inviteText=kind=>'Mời vào '+titles[kind];
export const inviteKind=msg=>Object.keys(titles).find(k=>inviteText(k)===msg.text)||'arena';
// Older Android versions still start at the project path. Share the public
// game address regardless of the path used by their WebView.
export function roomLink(base,{kind,code,linkedKitchen=false}){
 const url=new URL(base);url.search='';url.hash='';
 if(url.origin==='https://biti1903.github.io')url.pathname='/dao-bi-an/';
 url.searchParams.set(['pool','tienlen'].includes(kind)?kind:kind==='caro'?'dau':kind==='kitchen'?'bep':'phong',code);
 if(linkedKitchen)url.searchParams.set('bep','1');
 else if(kind==='maze'||kind==='photo')url.searchParams.set(kind==='maze'?'maze':'anh','1');
 return url.href
}
export function candidates(users,me,room){
 const online=users.filter(u=>u.online&&u.id!==me&&(!room||u.roomCode!==room.code));
 // Pantry seats expose names only. Never disqualify two people with the same name.
 if(!room?.members?.length)return online;
 return online.filter(u=>!room.members.includes(u.name)||online.some(v=>v!==u&&v.name===u.name))
}
export function visibleChat(messages,me){
 return messages.filter(m=>m.emote!=='invite'||m.from===me||m.target===me||!m.target)
}

export function roomInvites({currentRoom,createRoom,join,copy,getState,send,toast,chime,esc,readInvite,changed}){
 const picker=document.createElement('dialog');
 picker.id='friendPicker';picker.className='gameWindow';picker.setAttribute('aria-label','Mời bạn online');
 picker.innerHTML='<div class="modal-head"><h2>Mời bạn</h2><button type="button" class="exit" aria-label="Đóng">'+glyph('close')+'</button></div>'+
  '<div class="body"><div data-invite-list></div><div class="friendCopy"><button type="button" class="light"></button>'+
  '<button type="button" class="blue">Chép liên kết</button></div></div>';
 const notice=document.createElement('dialog');
 notice.id='roomNotice';notice.className='gameWindow';notice.setAttribute('aria-labelledby','roomPrompt');
 notice.innerHTML='<div class="modal-head"><h2>Lời mời</h2></div><div class="body"><p id="roomPrompt"></p><b></b><footer><button type="button" class="light" autofocus>Bỏ qua</button><button type="button" class="yellow">Vào phòng</button></footer></div>';
 document.body.append(picker,notice);
 const sent=new Map(),pending=new Set();
 let selected=null,timer;
 const key=(uid,room)=>room.kind+':'+room.code+':'+uid;
 let tick;
 function cooldown(uid,room=currentRoom()){
  if(pending.has(uid))return 'Đang mời…';
  const seconds=room?Math.ceil(((sent.get(key(uid,room))||0)-Date.now())/1000):0;
  return seconds>0?seconds+' giây':''
 }
 function updateButtons(){
  clearTimeout(tick);
  const now=Date.now();
  for(const [id,until] of sent)if(until<=now)sent.delete(id);
  render();changed();
  if(sent.size)tick=setTimeout(updateButtons,Math.min(...Array.from(sent.values(),end=>(end-now-1)%1000+1)))
 }
 const list=()=>picker.open?picker.querySelector('[data-invite-list]'):document.querySelector('#modal[open] [data-invite-list]');
 function render(){
  const host=list();if(!host)return;
  const room=currentRoom();
  if(!room||picker.open&&(room.code!==selected.code||room.kind!==selected.kind||room.locked)){
   if(picker.open)picker.close();return
  }
  const {users,me}=getState(),all=candidates(users,me,room);
  const rows=all.map(u=>{
   const state=cooldown(u.id,room);
   return '<div><span>'+esc(u.name)+'</span><button type="button" class="blue" data-invite-id="'+esc(u.id)+'" '+(state?'disabled':'')+'>'+(state||'Mời')+'</button></div>'
  }).join('');
  const html='<b>Bạn đang online · '+all.length+'</b>'+(room.locked?'<p>Trận đã bắt đầu</p>':room.full?'<p>Phòng đã đủ người</p>':
   rows?'<div class="friendRows">'+rows+'</div>':'<p>Chưa có bạn nào để mời</p>');
  if(host.dataset.body!==html){
   const y=host.querySelector('.friendRows')?.scrollTop||0;
   host.innerHTML=html;host.dataset.body=html;
   if(y&&host.querySelector('.friendRows'))host.querySelector('.friendRows').scrollTop=y
  }
  host.onclick=e=>{
   const b=e.target.closest('[data-invite-id]');
   if(b)invite(b.dataset.inviteId,room)
  }
 }
 async function invite(uid,expected,answerId){
  if(cooldown(uid))return;
  pending.add(uid);updateButtons();
  try{
   if(!currentRoom()&&!expected)await createRoom();
   const room=currentRoom();if(!room)return;
   if(expected&&(expected.code!==room.code||expected.kind!==room.kind))return;
   if(room.full){toast('Phòng đã đủ người.');return}
   if(room.locked){toast('Hãy mời bạn khi về phòng chờ.');return}
   const {users,me}=getState(),friend=candidates(users,me,room).find(u=>u.id===uid);
   if(!friend){toast('Bạn này đã vào phòng hoặc vừa ngoại tuyến.');return}
   const id=key(uid,room);
   if(sent.get(id)>Date.now()){toast('Bạn vừa gửi lời mời rồi.');return}
   if(await send({emote:'invite',answerId,target:uid,roomCode:room.code,text:inviteText(room.kind)})){
    sent.set(id,Date.now()+5000);toast('Đã mời '+friend.name+' vào '+titles[room.kind]+'!')
   }
  }finally{pending.delete(uid);updateButtons()}
 }
 function refresh(){
  render();send()
 }
 function pick(){
  const room=currentRoom();if(!room||room.locked)return;
  selected=room;
  picker.querySelector('h2').textContent=inviteText(room.kind);
  const [code,link]=picker.querySelectorAll('.friendCopy button');
  code.textContent='Chép mã '+room.code;code.onclick=()=>copy(room.code);
  link.onclick=()=>copy(roomLink(location.href,room));
  if(!picker.open)picker.showModal();
  refresh()
 }
 picker.querySelector('.exit').onclick=()=>picker.close();
 const queue=[];
 const seenInvites=new Set(),handledAsks=new Set();
 let active=null;
 function finish(){
  clearTimeout(timer);
  active=null;
  if(notice.open)notice.close()
 }
 function accept(msg){
  if(!msg?.roomCode||msg.target&&msg.target!==getState().me)return;
  seenInvites.add(msg.id);
  if(active?.id===msg.id)finish();
  readInvite(msg.id);join(msg.roomCode,inviteKind(msg),msg.from)
 }
 function respond(ask,approve){
  const room=currentRoom();
  handledAsks.add(ask.id);
  if(active?.id===ask.id)finish();
  if(!room)return;
  if(approve)invite(ask.from,room,ask.id);
  else send({answerId:ask.id})
 }
 function choose(yes){
  const m=active;
  if(!m)return;
  if(!m.roomCode)return respond(m,yes);
  if(yes)accept(m);
  else{seenInvites.add(m.id);readInvite(m.id);finish()}
 }
 function showNext(){
  if(active||document.hidden)return;
  while(queue.length){
   const {message:m,until}=queue.shift();
   const room=currentRoom();
   if(until<=Date.now()||m.roomCode&&room?.code===m.roomCode&&room.kind===inviteKind(m))continue;
   active=m;
   notice.querySelector('h2').textContent=m.roomCode===festCode?'Lời mời dự tiệc':m.roomCode===linkCode?'Lời mời làm hàng xóm':m.roomCode?'Lời mời chơi':'Xin vào phòng';
   notice.querySelector('p').textContent=m.name+(m.roomCode===linkCode?' mời bạn nối hai nhà trong Tổ Ấm':m.roomCode?' mời bạn vào '+titles[inviteKind(m)]:' muốn vào phòng của bạn');
   notice.querySelector('b').textContent=[festCode,linkCode].includes(m.roomCode)?'':m.roomCode||'';
   notice.querySelector('.yellow').textContent=m.roomCode===festCode?'Tới dự':m.roomCode===linkCode?'Xem':m.roomCode?'Vào phòng':'Đồng ý';
   if(!notice.open)notice.showModal();
   chime();
   timer=setTimeout(finish,Math.max(1000,until-Date.now()));
   break
  }
 }
 notice.querySelector('.light').onclick=()=>choose(false);
 notice.querySelector('.yellow').onclick=()=>choose(true);
 notice.oncancel=e=>{e.preventDefault();choose(false)};
 notice.onclose=showNext;
 document.addEventListener('visibilitychange',showNext);
 function receive(fresh,asks=[]){
  render();
  const {me}=getState();
  const pending=m=>m.id===active?.id||queue.some(item=>item.message.id===m.id);
  for(const message of fresh){
   if(message.emote==='invite'&&message.target===me&&message.from!==me&&message.roomCode&&!seenInvites.has(message.id)&&!pending(message)){
    seenInvites.add(message.id);
    queue.push({message,until:Date.now()+30000})
   }
  }
  const askIds=new Set(asks.map(a=>a.id));
  if(active&&!active.roomCode&&!askIds.has(active.id))finish();
  for(let i=queue.length-1;i>=0;i--)if(!queue[i].message.roomCode&&!askIds.has(queue[i].message.id))queue.splice(i,1);
  for(const id of handledAsks)if(!askIds.has(id))handledAsks.delete(id);
  for(const ask of asks){
   if(!handledAsks.has(ask.id)&&!pending(ask)){
    handledAsks.add(ask.id);
    queue.push({message:{id:ask.id,name:ask.name,from:ask.from},until:Date.now()+20000})
   }
  }
  showNext()
 }
 return {pick,invite,receive,refresh,accept,cooldown,respond,picking:()=>picker.open}
}
