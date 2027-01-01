import {knownFriends} from './known-friends.js?v=479ec333a6a6';
import {chatFeed,fitChat} from './chat-panel.js?v=479ec333a6a6';
import {sticker,openStickers,stickerButton,messageLine} from './stickers.js?v=479ec333a6a6';
import {voiceChat} from './voice.js?v=479ec333a6a6';
import {roomInvites,visibleChat} from './room-invites.js?v=479ec333a6a6';
import {bootGameChat,chatCursor,switchDraft,channelArt} from './game-chat.js?v=479ec333a6a6';
import {chatText,EMOTES,inviteLife,lobbyChatLife,mergeChat,reactions,roomKeep} from './chat.js?v=479ec333a6a6';
import {glyph} from './scene-ui.js?v=479ec333a6a6';
import {grow,gardenState,helping,helpsLeft,points,receiveGifts} from './farm.js?v=479ec333a6a6';
import {serverNow} from './clock.js?v=479ec333a6a6';
import {safetyDesk} from './safety.js?v=479ec333a6a6';

export function offlineTime(last,now){
 if(!last)return 'Đang vắng';
 const mins=Math.floor(Math.max(now-last,0)/60000);
 if(!mins)return 'Vừa rời game';
 return 'Vắng '+(mins<60?mins+' phút':mins<1440?Math.floor(mins/60)+' giờ':Math.floor(mins/1440)+' ngày')
}
export function bootPlaza({onMail,canTele,teleport,user,save,offline,call,info,currentRoom,session,joinRoom,inviteRoom,copy,toast,tone,chime,esc,visit,canVisit,saved}){
 const onlineBar=document.querySelector('#onlineBar');
 const chatBox=document.querySelector('#plazaChat');
 const heroStage=document.querySelector('#stage');
 if(!onlineBar||!chatBox)return {refresh(){},stop(){},trigger(){}};

 const drafts=new Map();
 const accept=chatCursor();
 let meId=offline?'local':'',users=[],chat=[],request=0,chatOpen=false,listOpen=false,selected=null,timer=0,stopped=false,inflight=0,gameChat;

 let serverDelta=0;
 let asks=[],directory=[],directoryAt=0,voice,search='',found=[],searching=0;
 const unreadIds=new Set();
 const invites=offline?null:roomInvites({currentRoom,createRoom:inviteRoom,join:joinRoom,copy,send,toast,chime,esc,changed:renderOnline,getState:()=>({me:meId,users}),readInvite(id){unreadIds.delete(id);renderChat()}});

 const desk=offline?null:safetyDesk({call,toast,tone,esc,changed(list,gone){
  if(gone){
   chat=chat.filter(m=>m.from!==gone);nest.messages=nest.messages.filter(m=>m.from!==gone);roomMessages=roomMessages.filter(m=>m.from!==gone);
   users=users.filter(u=>u.id!==gone);directory=directory.filter(u=>u.id!==gone);found=found.filter(u=>u.id!==gone);asks=asks.filter(a=>a.from!==gone);
   if(selected===gone)selected=null
  }
  // Ask for the whole list again, so whoever was let back in returns at once.
  directoryAt=0;renderOnline();renderChat();send()
 }});
 // The server looks the message up again, so only its number goes along.
 const about=desk&&(m=>desk.player({id:m.from,name:m.name,text:m.text,message:m.id,place:scope,...scope==='room'&&channel?{kind:channel.kind,code:channel.code}:{}}));
 const roomUnread=new Set();
 // `scope` is the tab in front. It is the room on entering one, and the lobby
 // stays one tap away. Room messages live only here: leaving drops them.
 const roomCursor=()=>{const next=chatCursor();next([],0);return next};
 let channel=null,scope='lobby',roomMessages=[],roomAccept=roomCursor(),roomBusy=0,home=null;
 let more=false,fetching=false;
 // Tổ Ấm talks among itself. Its messages come with the same answer as the lobby's,
 // asked for only while a home is on screen, and the two never mix.
 const nest={on:false,messages:[],accept:chatCursor(),unread:new Set(),more:false};
 const selectedUnread=(source=scope)=>({room:roomUnread,nest:nest.unread})[source]||unreadIds;
 // The channel that belongs to the place on screen.
 const front=()=>nest.on?'nest':channel?'room':'lobby';
 const reading=source=>scope===source&&(chatOpen||gameChat?.open());
 function updateUnread(source,messages,fresh){
  const ids=selectedUnread(source);
  if(!reading(source)){
   for(const m of fresh)if(m.from!==meId)ids.add(m.id)
  }
  for(const id of ids)if(!messages.some(m=>m.id===id))ids.delete(id)
 }
 function syncChannel(){
  const moved=syncNest();
  return syncRoom()||moved
 }
 // What was said while the player was out is history. Only later messages are news.
 function syncNest(){
  const on=gameChat?.game()==='nest';
  if(on===nest.on)return false;
  nest.on=on;nest.accept=chatCursor();nest.unread.clear();scope=front();
  if(on&&!offline)send();
  return true
 }
 function syncRoom(){
  const r=!offline&&currentRoom();
  const kind=r&&['kitchen','caro','pool','tienlen'].includes(r.kind)?r.kind:'arena';
  const key=r?.code?kind+':'+r.code:'';
  if(key===(channel?.key||''))return false;
  voice?.sync();
  // A game table opened from the lobby room is a visit. The room keeps its chat.
  if(!key)home=null;
  else if(channel?.kind==='arena')home={...channel,messages:roomMessages,accept:roomAccept};
  const back=key&&home?.key===key?home:null;
  channel=key?{kind,code:r.code,key,since:back?.since}:null;
  scope=front();
  roomUnread.clear();roomMessages=back?.messages||[];roomAccept=back?.accept||roomCursor();
  if(channel)sendRoom();
  return true
 }
 function tabs(){
  const input=chatBox.querySelector('input');
  const key=scope==='room'?channel.key:scope;
  const hint=scope==='room'&&channel.unsupported?'Chat phòng tạm ngưng':offline?'Chỉ hiện trên máy này…':scope==='room'?'Nhắn phòng…':scope==='nest'?'Nhắn trong Tổ Ấm…':'Nhắn ở sảnh…';
  const address={key,hint,room:channel?.key,front:front()};
  switchDraft(input,drafts,address);
  const headers=[chatBox.querySelector('.plazaPanelHead b'),document.querySelector('#gameChatTitle')];
  const tab=(name,text)=>{
   const n=scope===name?0:selectedUnread(name).size;
   return '<button type="button" data-channel="'+name+'" aria-pressed="'+(scope===name)+'">'+text+(n?'<i>'+(n>9?'9+':n)+'</i>':'')+'</button>'
  };
  const own=(nest.on?tab('nest','Tổ Ấm'):'')+(channel?tab('room','Phòng'):'');
  const label=offline?'Chat trên máy':own?own+tab('lobby','Sảnh'):'Chat sảnh';
  for(const el of headers){
   if(!el||el.dataset.tabs===label)continue;
   el.dataset.tabs=label;el.innerHTML=label;
   el.onclick=e=>{const b=e.target.closest('[data-channel]');if(b)showTab(b.dataset.channel)}
  }
  return address
 }
 function showTab(name){
  if(scope===name||name==='room'&&!channel||name==='nest'&&!nest.on)return;
  scope=name;selectedUnread().clear();tone('chatOpen');renderChat();
  if(name==='room')sendRoom();else send();
  schedule()
 }
 // A closed chat opens on the channel of this place again.
 function settle(){
  if(!reading(scope)||scope==='room'&&!channel||scope==='nest'&&!nest.on)scope=front()
 }
 // The page of messages before the oldest one here, up to twelve hours back.
 async function loadOlder(){
  const place=scope,list=place==='nest'?nest.messages:chat;
  if(offline||fetching||place==='room'||!list.length||!(place==='nest'?nest.more:more))return;
  fetching=true;
  try{
   const page=await call('plaza',{before:list[0].id,place}),older=page.chat||[];
   if(place==='nest'){nest.more=!!page.more;nest.messages=mergeChat(nest.messages,older)}
   else{more=!!page.more;chat=mergeChat(chat,older)}
   renderChat()
  }catch{/* The next scroll asks again. */}
  finally{fetching=false}
 }
 async function sendRoom(payload={}){
  const target=channel,id=++request;
  const posting=!!(payload.text||payload.emote);
  if(!target||roomBusy&&!posting)return false;
  if(target.unsupported&&Date.now()<target.retry){
   if(posting)toast('Chat phòng đang chờ cập nhật. Bản nháp vẫn ở đây.');
   return false
  }
  roomBusy++;
  try{
   const data=await call('roomChat',{kind:target.kind,code:target.code,after:roomMessages.at(-1)?.id??0,...payload});
   if(target!==channel)return false;
   if(target.unsupported){target.unsupported=false;renderChat()}
   // Sitting down again starts a new conversation.
   if(target.since!==undefined&&target.since!==data.since){roomMessages=[];roomAccept=roomCursor()}
   target.since=data.since;
   const fresh=roomAccept(data.chat,id);
   if(!fresh)return true;
   meId=data.me;
   if(!data.chat.length)return true;
   roomMessages=mergeChat(roomMessages,data.chat).slice(-roomKeep);
   updateUnread('room',roomMessages,fresh);
   renderChat(fresh,'room');return true
  }catch(e){
   if(target!==channel)return false;
   if(e.status===409){toast(e.message);return false}
   if(e.status===403||e.status===400){
    voice?.leave();
    target.unsupported=true;target.retry=Date.now()+30000;
    renderChat()
   }
   if(posting)toast(target.unsupported?'Kênh phòng chưa sẵn sàng. Đã giữ bản nháp.':'Chưa gửi được tin trong phòng.');
   return false
  }finally{roomBusy--}
 }
 async function post(payload){
  if(syncChannel())renderChat();
  const target=channel,where=scope;
  const ok=await (where==='room'?sendRoom(payload):send(where==='nest'?{...payload,place:'nest'}:payload));
  if(syncChannel())renderChat();
  return ok&&target===channel&&where===scope
 }

 function spawnFloat(host,emote){
  if(!host)return;
  const el=document.createElement('span');
  el.className='plazaFloat';
  messageLine(el,{emote});
  host.append(el);
  setTimeout(()=>el.remove(),1500)
 }

 function renderOnline(){
  if(offline){onlineBar.hidden=true;return}
  const others=users.filter(u=>u.id!==meId);
  const onlineCount=users.filter(u=>u.online).length||1;
  const totalCount=Math.max(1,users.length);
  onlineBar.classList.toggle('expanded',listOpen);
  if(!onlineBar.firstChild)onlineBar.innerHTML='<button type="button" class="onlineHead" data-plaza-list></button>';
  const head=onlineBar.firstChild;
  head.setAttribute('aria-expanded',String(listOpen));
  fill(head,'<span class="dot"></span><b aria-label="Bạn bè đang online">'+onlineCount+'/'+totalCount+'</b><i>'+(listOpen?'▾':'▸')+'</i>');
  renderFriendsDrawer(others);
  renderActionCard()
 }
 function fill(el,html){
  if(el.dataset.content!==html){el.innerHTML=html;el.dataset.content=html}
 }

 function roomButtons(u){
  if(!u.online)return '';
  const room=currentRoom();
  if(room&&room.code===u.roomCode)return '<span class="offTag">Cùng phòng</span>';
  const ask=asks.find(a=>a.from===u.id);
  if(ask)return '<button type="button" class="yellow" data-answer="'+ask.id+'">Đồng ý</button><button type="button" data-answer="'+ask.id+'" data-no>Từ chối</button>';
  const wait=invites.cooldown(u.id);
  const invite=room?.locked||room?.full?'':'<button type="button" class="blue" data-plaza-invite="'+esc(u.id)+'" '+(wait?'disabled':'')+'>'+(wait||'Mời vào')+'</button>';
  return (u.inRoom?'<button type="button" class="yellow" data-plaza-ask="'+esc(u.id)+'">Xin vào</button>':'')+invite
 }
 const plain=name=>name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d').replaceAll('Đ','D').toLowerCase();
 // The names on this page answer at once. The server adds the players it lists no more.
 function searchFriends(text){
  search=text;found=[];clearTimeout(searching);renderOnline();
  if(text)searching=setTimeout(async()=>{
   const list=await gardens(text);
   if(text===search){found=list;renderOnline();street(true)}
  },450)
 }
 // Water and food from friends arrive with the list of gardens.
 async function gardens(q=''){
  if(!canVisit())return [];
  try{
   const data=await call('plaza',{garden:'list',known:knownFriends(),q}),gained=receiveGifts(user,data.gifts);
   if(gained.length){
    saved();tone('reward');renderOnline();
    toast(gained.map(m=>m.name+(m.kind==='water'?' tưới giúp 1 chậu':' tặng '+grow.gift+' phần ăn')).join(' · '))
   }
   return data.friends
  }catch{return []}
 }
 let inside=new Set(),askedAt=0,requestStreet=0;
 async function street(force=false){
  if(!listOpen||!canTele?.()||!force&&Date.now()-askedAt<5000)return;
  const ids=[...new Set([...found,...users].map(u=>u.id))];
  if(!ids.length)return;
  const turn=++requestStreet;askedAt=Date.now();
  const reply=await call('plaza',{garden:'street',ids}).catch(()=>null);
  if(turn!==requestStreet||!listOpen)return;
  inside=new Set(reply?.inside);renderOnline()
 }
 function openList(){
  if(offline)return;
  listOpen=true;chatOpen=false;selected=null;search='';found=[];
  inside.clear();renderChat();renderOnline();send();gardens();street(true);schedule()
 }
 function renderFriendsDrawer(others){
  let drawer=onlineBar.querySelector('.friendsDrawer');
  if(!listOpen){drawer?.remove();return}
  if(!drawer){
   drawer=document.createElement('div');drawer.className='friendsDrawer';
   drawer.innerHTML='<div class="fHead"><strong>Bạn bè</strong><button type="button" data-plaza-list aria-label="Đóng">'+glyph('close')+'</button></div>'+
    '<input type="search" maxlength="14" enterkeyhint="search" autocomplete="off" placeholder="Tìm bạn theo tên" aria-label="Tìm bạn theo tên"><div class="fList"></div><p class="fNote"></p>';
   drawer.querySelector('input').oninput=e=>searchFriends(e.target.value.trim());
   onlineBar.append(drawer)
  }
  const visits=canVisit(),wanted=plain(search);
  drawer.querySelector('.fNote').textContent=visits?'Ghé thăm để tưới giúp hoặc tặng quà: +'+points(helping.points)+' điểm vườn mỗi bạn. Hôm nay còn '+helpsLeft(gardenState(user.farm),serverNow())+' bạn.':'';
  if(wanted){
   others=others.filter(u=>plain(u.name).includes(wanted));
   others.push(...found.filter(u=>u.id!==meId&&!others.some(o=>o.id===u.id)))
  }
  const rows=others.length?others.map(u=>{
   const tele=inside.has(u.id)&&canTele?.();
   const status=tele?'Trong Tổ Ấm':asks.some(a=>a.from===u.id)?'Xin vào phòng':u.online?(u.inRoom?({pool:'Bida',caro:'Cờ caro',kitchen:'Đang làm bếp',maze:'Mê cung',photo:'Chụp nhóm',tienlen:'Tiến lên',arena:'Phòng chơi'})[u.activity]||'Trong phòng':'Online'):offlineTime(u.lastSeen,Date.now()+serverDelta);
   const action=roomButtons(u);
   return '<div class="fRow'+(u.online?' on':' off')+'" data-plaza-user="'+esc(u.id)+'">'+
    '<span class="dot'+(u.online?'':' off')+'"></span>'+
    '<div class="fMeta"><b>'+esc(u.name)+'</b><small>'+status+'</small></div>'+
    '<button type="button" class="fMore" data-plaza-more="'+esc(u.id)+'" aria-label="Báo cáo hoặc chặn '+esc(u.name)+'">⋯</button>'+
    (tele?'<button type="button" class="fTele" data-tele="'+esc(u.id)+'" aria-label="Tele đến '+esc(u.name)+'">Tele</button>':'')+
    (visits?'<button type="button" class="fVisit" data-plaza-visit="'+esc(u.id)+'" aria-label="Ghé thăm '+esc(u.name)+'">Ghé thăm</button>':'')+
    (action?'<div class="fActs">'+action+'</div>':'')+'</div>'
  }).join(''):'<p class="plazaHint">'+(wanted?'Không có ai tên “'+esc(search)+'”.':'Chưa có bạn nào.')+'</p>';
  fill(drawer.querySelector('.fList'),rows+'<button type="button" class="fBlocked" data-plaza-blocked>Người đã chặn</button>')
 }

 function renderActionCard(){
  let card=onlineBar.querySelector('.plazaCard');
  const u=users.find(x=>x.id===selected&&x.id!==meId&&x.online);
  if(!u||listOpen){card?.remove();if(!u)selected=null;return}
  if(!card){card=document.createElement('div');card.className='plazaCard';onlineBar.append(card)}
  card.innerHTML='<div class="pCardHead"><strong>'+esc(u.name)+'</strong><button type="button" data-plaza-close aria-label="Đóng">'+glyph('close')+'</button></div>'+
   '<div class="pCardBtns">'+
   reactions.map(k=>'<button type="button" data-plaza-act="'+k+'" aria-label="'+EMOTES[k][1]+'">'+sticker(k)+'</button>').join('')+
   stickerButton+roomButtons(u)+
   '</div>'
 }

 let drawFeed,fit;
 function renderChat(fresh=[],source='lobby'){
  syncChannel();settle();
  const inRoom=!!channel,key=inRoom?'room':'lobby';
  const messages=scope==='room'?roomMessages:scope==='nest'?nest.messages:chat;
  const unread={lobby:unreadIds.size,room:roomUnread.size,nest:nest.unread.size+roomUnread.size};
  // People who share a room are still heard while one of them is at home.
  gameChat?.update(messages,meId,unread,scope===source||source==='room'?fresh:[],tabs());
  const toggle=chatBox.querySelector('.plazaToggle');
  if(toggle){
   if(toggle.dataset.chat!==key){
    toggle.dataset.chat=key;
    toggle.setAttribute('aria-label',inRoom?'Mở chat phòng':'Mở chat sảnh');
    toggle.innerHTML=channelArt.lobby+'<span>Chat</span><i hidden></i>'
   }
   const count=unread[key],badge=toggle.querySelector('i');
   toggle.setAttribute('aria-expanded',String(chatOpen));
   badge.hidden=!count||chatOpen;badge.textContent=count>9?'9+':String(count)
  }
  const opening=chatOpen&&!chatBox.classList.contains('open');
  chatBox.classList.toggle('open',chatOpen);
  if(!chatOpen)return;
  if(opening)fit();
  drawFeed(messages,meId,scope==='room'?channel.key:scope,opening||fresh.some(m=>m.from===meId))
 }

 function mountChat(){
  chatBox.innerHTML='<button type="button" data-chat="lobby" class="plazaToggle glass" aria-label="Mở chat sảnh">'+
   channelArt.lobby+'<span>Chat</span><i hidden></i></button>'+
   '<div class="plazaPanel"><div class="plazaPanelHead"><b>Chat sảnh</b><button type="button" class="plazaMin" aria-label="Đóng chat">'+glyph('close')+'</button></div>'+
   '<div class="plazaFeed" role="log" aria-live="polite" aria-label="Tin nhắn"></div>'+
   '<form class="plazaForm">'+stickerButton+'<input type="text" aria-label="Tin nhắn" enterkeyhint="send" maxlength="80" autocomplete="off"><button type="submit" class="yellow">Gửi</button></form></div>';
  const feed=chatBox.querySelector('.plazaFeed');
  feed.dataset.empty=offline?'Chỉ hiện trên máy này':'Gửi lời chào đầu tiên';
  drawFeed=chatFeed(feed,currentRoom,m=>{chatOpen=false;renderChat();invites?.accept(m)},loadOlder,about);
  fit=fitChat(chatBox.querySelector('.plazaPanel'),()=>chatOpen,feed);
  chatBox.querySelector('.plazaToggle').onclick=()=>{
   syncChannel();
   chatOpen=true;selectedUnread().clear();listOpen=false;selected=null;renderOnline();
   tone('chatOpen');renderChat();
   if(!offline){if(scope==='room')sendRoom();else send();schedule()}
   if(matchMedia('(pointer:fine)').matches)chatBox.querySelector('input')?.focus({preventScroll:true})
  };
  chatBox.querySelector('.plazaMin').onclick=()=>{chatOpen=false;tone('chatClose');renderChat()};
  let posting=false;
  async function submit(payload){
   if(posting)return;
   posting=true;chatBox.setAttribute('aria-busy','true');
   const input=chatBox.querySelector('input'),draft=input.value;
   try{
    if(await post(payload)&&input.value===draft){
     if(payload.text)input.value='';
     feed.scrollTop=feed.scrollHeight
    }
   }finally{posting=false;chatBox.removeAttribute('aria-busy')}
  }
  chatBox.querySelector('.plazaForm').onsubmit=e=>{
   e.preventDefault();
   const text=chatText(chatBox.querySelector('input').value);
   if(text)submit({text});else chatBox.querySelector('input').focus()
  };
  chatBox.querySelector('[data-album]').onclick=()=>{
   const key=chatBox.querySelector('input').dataset.channel;
   openStickers(user,emote=>{if(chatOpen&&key===chatBox.querySelector('input').dataset.channel)submit({emote})})
  }
 }

 const lobby=document.querySelector('#lobby');
 lobby.addEventListener('pointerdown',e=>{
  if(chatOpen&&!chatBox.contains(e.target)){chatOpen=false;renderChat()}
  if(listOpen&&!onlineBar.contains(e.target)){listOpen=false;selected=null;renderOnline()}
 });
 chatBox.addEventListener('keydown',e=>{
  if(e.key==='Escape'){chatOpen=false;renderChat();chatBox.querySelector('.plazaToggle')?.focus()}
 });
 onlineBar.onclick=e=>{
  if(e.target.closest('[data-plaza-list]')){
   tone(listOpen?'close':'friends');
   if(listOpen){listOpen=false;selected=null;renderOnline()}else openList();
   return
  }
  if(e.target.closest('[data-plaza-blocked]')){desk?.blocked();return}
  const more=e.target.closest('[data-plaza-more]')?.dataset.plazaMore;
  if(more){const u=[...users,...found].find(u=>u.id===more);if(u)desk?.player({id:u.id,name:u.name});return}
  const target=e.target.closest('[data-tele]')?.dataset.tele;
  if(target&&inside.has(target)&&canTele?.()){listOpen=false;renderOnline();teleport(target);return}
  const guest=e.target.closest('[data-plaza-visit]')?.dataset.plazaVisit;
  if(guest){tone('visits');visit([...users,...found].find(u=>u.id===guest));return}
  if(e.target.closest('[data-plaza-close]')){selected=null;renderOnline();return}
  const answer=e.target.closest('[data-answer]');
  if(answer){
   const ask=asks.find(a=>a.id===answer.dataset.answer);
   if(ask)invites.respond(ask,!answer.hasAttribute('data-no'));return
  }
  const ask=e.target.closest('[data-plaza-ask]');
  if(ask){ask.disabled=true;send({ask:ask.dataset.plazaAsk}).then(ok=>{
   if(ok)toast('Đã xin vào phòng');ask.disabled=false
  });return}
  const inv=e.target.closest('[data-plaza-invite]');
  if(inv){const uid=inv.dataset.plazaInvite;selected=null;renderOnline();invites?.invite(uid);return}
  if(e.target.closest('[data-album]')&&selected){
   const target=selected;
   openStickers(user,emote=>{if(target===selected){send({emote,target});selected=null;renderOnline()}});
   return
  }
  const actBtn=e.target.closest('[data-plaza-act]');
  if(actBtn&&selected){
   send({emote:actBtn.dataset.plazaAct,target:selected});
   selected=null;renderOnline();return
  }
  const chip=e.target.closest('.fRow.on[data-plaza-user]');
  if(chip){
   const uid=chip.dataset.plazaUser;
   listOpen=false;selected=selected===uid?null:uid;
   tone('friend');renderOnline()
  }
 };

 function hearNest(page,id,serverNow){
  if(!page||!nest.on)return;
  const fresh=nest.accept(page.chat,id);
  if(!fresh)return;
  if(page.reset){nest.more=!!page.more;if(nest.more)nest.messages=[]}
  nest.messages=mergeChat(nest.messages,page.chat).filter(m=>m.at>=serverNow-lobbyChatLife);
  updateUnread('nest',nest.messages,fresh);
  renderChat(fresh,'nest')
 }
 let booted=false;
 async function send(payload={}){
  if(payload.text)tone('chatSend');
  if(payload.emote){
   tone(payload.emote==='sparkle'?'fx:gem':'fx:pop');
   if(!gameChat.active()&&!chatOpen)spawnFloat(heroStage,payload.emote)
  }
  if(offline){
   if(payload.text||payload.emote){
    const list=payload.place==='nest'?nest.messages:chat;
    list.push({id:++request,from:meId,name:info().name,hero:info().hero,text:payload.text||'',emote:payload.emote||'',at:Date.now()});
    if(list.length>roomKeep)list.shift();
    renderChat([list.at(-1)],payload.place||'lobby')
   }
   return true
  }
  if(inflight&&!payload.text&&!payload.emote&&!payload.ask&&!payload.answerId)return;
  const id=++request;
  inflight++;
  try{
   const listAccounts=Date.now()-directoryAt>90000;
   const room=currentRoom();
   const data=await call('plaza',{roomCode:room?.locked?'':room?.code||'',roomKind:room?.kind,directory:listAccounts,known:listAccounts?knownFriends():undefined,after:chat.at(-1)?.id??0,nest:nest.on?nest.messages.at(-1)?.id??0:undefined,...payload});
   const raw=Array.isArray(data.chat)?data.chat:[];
   const serverNow=data.now||Date.now();
   const news=visibleChat(raw,data.me||meId);
   const fresh=accept(news,id);
   if(!fresh)return true;
   onMail?.(data.mailStamp);
   // More was said than fits a page: start from it, so that nothing is skipped.
   if(data.reset){more=!!data.more;if(more)chat=[]}
   const nextChat=mergeChat(chat,news).filter(m=>m.at>=serverNow-(m.emote==='invite'?inviteLife:lobbyChatLife));
   meId=data.me||meId;
   asks=data.asks||[];
   users=data.users||[];
   serverDelta=serverNow-Date.now();
   if(listAccounts){
    directory=users.map(({id,name,hero,lastSeen})=>({id,name,hero,lastSeen,online:false}));
    directoryAt=Date.now()
   }else{
    for(const u of users){
     const entry=directory.find(v=>v.id===u.id);
     if(entry)entry.lastSeen=u.lastSeen||entry.lastSeen;
     else directory.push({id:u.id,name:u.name,hero:u.hero,lastSeen:u.lastSeen,online:false})
    }
    const ids=new Set(users.map(u=>u.id));
    users.push(...directory.filter(u=>!ids.has(u.id)))
   }
   chat=nextChat;
   updateUnread('lobby',chat,fresh);
   if(!gameChat.active())for(const m of fresh){
    if(m.from===meId||m.target!==meId||!m.emote||m.emote==='invite')continue;
    tone('message');
    spawnFloat(heroStage,m.emote);
    toast(m.name+' · '+(EMOTES[m.emote]?.[1]||'Biểu cảm'))
   }
   const inviteFeed=!booted?news.filter(m=>m.emote==='invite'&&m.target===meId&&m.from!==meId&&serverNow-m.at<25000):fresh;
   booted=true;
   invites.receive(inviteFeed,asks);
   if(!gameChat.active()){renderOnline();street()}
   hearNest(data.nest,id,serverNow);
   renderChat(fresh);
   return true
  }catch(e){
   if(payload.text||payload.emote||payload.ask||payload.answerId)toast(e.status?e.message:'Chưa gửi được, thử lại nhé.')
   return false
  }finally{inflight--}
 }

 let lastPlaza=0;
 // Nobody has touched the lobby for a while: look around less often. The next
 // touch asks at once, and ten seconds keeps this player online for the others.
 let touched=Date.now(),resting=false;
 const idleAfter=45000;
 function stir(){
  touched=Date.now();
  if(resting){resting=false;wake()}
 }
 function schedule(){
  clearTimeout(timer);
  if(stopped||offline)return;
  const open=chatOpen||gameChat?.open()||invites?.picking();
  resting=!open&&!channel&&!listOpen&&Date.now()-touched>idleAfter;
  const delay=open?1100:channel||listOpen?1500:resting?10000:2500,lobbyTab=open&&scope!=='room';
  timer=setTimeout(async()=>{
   if(!stopped&&!document.hidden){
    if(syncChannel())renderChat();
    if(channel)sendRoom();
    if(!channel||lobbyTab||listOpen||invites?.picking()||Date.now()-lastPlaza>3000){lastPlaza=Date.now();await send()}
   }
   schedule()
  },delay)
 }

 mountChat();
 gameChat=bootGameChat({
  user,save,offline,send:post,tone,currentRoom,displayName:()=>info().name,accept:m=>invites?.accept(m),lobbyOpen:()=>chatOpen,
  older:loadOlder,about,
  markRead(){
   syncChannel();selectedUnread().clear();renderChat();
   if(!offline){if(scope==='room')sendRoom();else send()}
   schedule()
  },
  enter(){chatOpen=false;listOpen=false;selected=null;renderChat();schedule()}
 });
 let changes;
 const wake=()=>{
  if(stopped||offline||document.hidden)return;
  if(syncChannel())renderChat();
  if(channel)sendRoom();
  lastPlaza=Date.now();send();schedule()
 };
 if(!offline){
  voice=voiceChat({user,save,currentRoom,session,toast});
  changes=new MutationObserver(()=>{if(syncChannel()){renderChat();schedule();send()}else voice?.sync()});
  for(const root of document.querySelectorAll('#kitchen,#duels,#lobby,#battle,#maze,#tableGames,#modal')){
   changes.observe(root,{attributes:true,attributeFilter:['hidden','open']})
  }
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('online',wake);
  for(const event of ['pointerdown','keydown'])window.addEventListener(event,stir,{capture:true,passive:true})
 }
 renderOnline();
 renderChat();
 if(!offline){lastPlaza=Date.now();send();schedule()}

 return {
  pickFriends:()=>invites?.pick(),
  showFriends:()=>invites?.refresh(),
  openList,
  refresh(){syncChannel();renderOnline();renderChat();schedule();if(!offline){if(channel)sendRoom();lastPlaza=Date.now();send()}},
  stop(){
   stopped=true;clearTimeout(timer);changes?.disconnect();
   document.removeEventListener('visibilitychange',wake);
   window.removeEventListener('online',wake);
   for(const event of ['pointerdown','keydown'])window.removeEventListener(event,stir,true);
   voice?.leave()
  },
  trigger(emote){send({emote})}
 }
}
