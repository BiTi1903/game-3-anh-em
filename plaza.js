import {knownFriends} from './known-friends.js?v=9313741af5cf';
import {chatFeed,fitChat} from './chat-panel.js?v=9313741af5cf';
import {sticker,openStickers,stickerButton,messageLine} from './stickers.js?v=9313741af5cf';
import {voiceChat} from './voice.js?v=9313741af5cf';
import {roomInvites,visibleChat} from './room-invites.js?v=9313741af5cf';
import {bootGameChat,chatCursor,switchDraft,channelArt} from './game-chat.js?v=9313741af5cf';
import {chatLimit,chatText,EMOTES,reactions} from './chat.js?v=9313741af5cf';
import {glyph} from './scene-ui.js?v=9313741af5cf';

export function offlineTime(last,now){
 if(!last)return 'Offline';
 const mins=Math.floor(Math.max(now-last,0)/60000);
 if(!mins)return 'Vừa offline';
 return 'Offline · '+(mins<60?mins+' phút':mins<1440?Math.floor(mins/60)+' giờ':Math.floor(mins/1440)+' ngày')+' trước'
}
export function bootPlaza({user,offline,call,info,currentRoom,session,joinRoom,inviteRoom,copy,toast,tone,chime,esc}){
 const onlineBar=document.querySelector('#onlineBar');
 const chatBox=document.querySelector('#plazaChat');
 const heroStage=document.querySelector('#stage');
 if(!onlineBar||!chatBox)return {refresh(){},stop(){},trigger(){}};

 const drafts=new Map();
 const accept=chatCursor();
 let meId=offline?'local':'',users=[],chat=[],request=0,chatOpen=false,listOpen=false,selected=null,timer=0,stopped=false,inflight=0,gameChat;

 let serverDelta=0;
 let asks=[],directory=[],directoryAt=0,voice;
 const unreadIds=new Set();
 const invites=offline?null:roomInvites({currentRoom,createRoom:inviteRoom,join:joinRoom,copy,send,toast,chime,esc,changed:renderOnline,getState:()=>({me:meId,users}),readInvite(id){unreadIds.delete(id);renderChat()}});

 const roomUnread=new Set();
 let channel=null,scope='lobby',roomMessages=[],roomAccept=chatCursor(),roomBusy=0;
 const selectedUnread=(source=scope)=>source==='room'?roomUnread:unreadIds;
 function updateUnread(source,messages,fresh){
  const ids=selectedUnread(source);
  if(scope!==source||!chatOpen&&!gameChat.open()){
   for(const m of fresh)if(m.from!==meId)ids.add(m.id)
  }
  for(const id of ids)if(!messages.some(m=>m.id===id))ids.delete(id)
 }
 function syncChannel(){
  const r=!offline&&currentRoom();
  const kind=r&&['kitchen','caro','pool','tienlen'].includes(r.kind)?r.kind:'arena';
  const key=r?.code?kind+':'+r.code:'';
  if(key===(channel?.key||''))return false;
  voice?.sync();
  channel=key?{kind,code:r.code,key}:null;
  scope=channel?'room':'lobby';
  roomUnread.clear();roomMessages=[];roomAccept=chatCursor();
  if(channel)sendRoom();
  return true
 }
 function tabs(){
  const input=chatBox.querySelector('input');
  scope=channel?'room':'lobby';
  const key=scope==='room'?channel.key:'lobby';
  const hint=scope==='room'&&channel.unsupported?'Chat phòng tạm ngưng':offline?'Chỉ hiện trên máy này…':scope==='room'?'Nhắn phòng…':'Nhắn ở sảnh…';
  const address={key,hint,room:channel?.key};
  switchDraft(input,drafts,address);
  const headers=[chatBox.querySelector('.plazaPanelHead b'),document.querySelector('#gameChatTitle')];
  const label=channel?'<span class="chatScope">'+channelArt.room+'Chat phòng · '+channel.code+'</span>':offline?'Chat trên máy':'Chat sảnh';
  for(const el of headers){
   if(!el||el.dataset.tabs===label)continue;
   el.dataset.tabs=label;el.innerHTML=label;el.onclick=null
  }
  return address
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
   const last=roomMessages.at(-1)?.id;
   const data=await call('roomChat',{kind:target.kind,code:target.code,last,count:roomMessages.length,...payload});
   if(target!==channel)return false;
   if(target.unsupported){target.unsupported=false;renderChat()}
   if(data.unchanged)return true;
   const fresh=roomAccept(data.chat,id);
   if(!fresh)return true;
   meId=data.me;roomMessages=data.chat;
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
  const ok=await (where==='room'?sendRoom(payload):send(payload));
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
  const bar='<button type="button" class="onlineHead" data-plaza-list aria-expanded="'+listOpen+'"><span class="dot"></span><b aria-label="Người chơi online">'+onlineCount+'/'+totalCount+'</b><i>'+(listOpen?'▾':'▸')+'</i></button>'+
   '<button class="visitLobby" data-act="visits">Ghé thăm</button>'+
   (listOpen?renderFriendsDrawer(others):'');
  if(onlineBar.dataset.content!==bar){
   const y=onlineBar.querySelector('.fList')?.scrollTop||0;
   onlineBar.innerHTML=bar;onlineBar.dataset.content=bar;
   if(y&&listOpen)onlineBar.querySelector('.fList').scrollTop=y
  }
  renderActionCard()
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
 function renderFriendsDrawer(others){
  const rows=others.length?others.map(u=>{
   const status=asks.some(a=>a.from===u.id)?'Xin vào phòng':u.online?(u.inRoom?({pool:'Bida',caro:'Cờ caro',kitchen:'Đang làm bếp',maze:'Mê cung',photo:'Chụp nhóm',tienlen:'Tiến lên',arena:'Phòng chơi'})[u.activity]||'Trong phòng':'Online'):offlineTime(u.lastSeen,Date.now()+serverDelta);
   const action=roomButtons(u);
   return '<div class="fRow'+(u.online?' on':' off')+'" data-plaza-user="'+esc(u.id)+'">'+
    '<span class="dot'+(u.online?'':' off')+'"></span>'+
    '<div class="fMeta"><b>'+esc(u.name)+'</b><small>'+status+'</small></div>'+
    action+'</div>'
  }).join(''):'<p class="plazaHint">Chưa có bạn online.</p>';
  return '<div class="friendsDrawer"><div class="fHead"><strong>Người chơi</strong><button type="button" data-plaza-list aria-label="Đóng">'+glyph('close')+'</button></div><div class="fList">'+rows+'</div></div>'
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
  syncChannel();
  const inRoom=!!channel,key=inRoom?'room':'lobby';
  scope=key;
  const messages=inRoom?roomMessages:chat;
  const unread={lobby:unreadIds.size,room:roomUnread.size};
  gameChat?.update(messages,meId,unread,scope===source?fresh:[],tabs());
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
  drawFeed(messages,meId,inRoom?channel.key:'lobby',opening||fresh.some(m=>m.from===meId))
 }

 function mountChat(){
  chatBox.innerHTML='<button type="button" data-chat="lobby" class="plazaToggle glass" aria-label="Mở chat sảnh">'+
   channelArt.lobby+'<span>Chat</span><i hidden></i></button>'+
   '<div class="plazaPanel"><div class="plazaPanelHead"><b>Chat sảnh</b><button type="button" class="plazaMin" aria-label="Đóng chat">'+glyph('close')+'</button></div>'+
   '<div class="plazaFeed" role="log" aria-live="polite" aria-label="Tin nhắn"></div>'+
   '<form class="plazaForm">'+stickerButton+'<input type="text" aria-label="Tin nhắn" enterkeyhint="send" maxlength="80" autocomplete="off"><button type="submit" class="yellow">Gửi</button></form></div>';
  const feed=chatBox.querySelector('.plazaFeed');
  feed.dataset.empty=offline?'Chỉ hiện trên máy này':'Gửi lời chào đầu tiên';
  drawFeed=chatFeed(feed,currentRoom,m=>{chatOpen=false;renderChat();invites?.accept(m)});
  fit=fitChat(chatBox.querySelector('.plazaPanel'),()=>chatOpen,feed);
  chatBox.querySelector('.plazaToggle').onclick=()=>{
   syncChannel();scope=channel?'room':'lobby';
   chatOpen=true;selectedUnread().clear();listOpen=false;selected=null;renderOnline();
   tone('chatOpen');renderChat();
   if(!offline){if(channel)sendRoom();else send();schedule()}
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
   if(text)submit({text})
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
  if(e.target.closest('[data-act=visits]')){listOpen=false;selected=null;renderOnline();return}
  if(e.target.closest('[data-plaza-list]')){listOpen=!listOpen;selected=null;if(listOpen){chatOpen=false;renderChat();send();schedule()}tone(listOpen?'friends':'close');renderOnline();return}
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

 let booted=false;
 async function send(payload={}){
  if(payload.text)tone('chatSend');
  if(payload.emote){
   tone(payload.emote==='sparkle'?780:620,.09,1080);
   if(!gameChat.active()&&!chatOpen)spawnFloat(heroStage,payload.emote)
  }
  if(offline){
   if(payload.text||payload.emote){
    chat.push({id:++request,from:meId,name:info().name,hero:info().hero,text:payload.text||'',emote:payload.emote||'',at:Date.now()});
    if(chat.length>chatLimit)chat.shift();
    renderChat([chat.at(-1)])
   }
   return true
  }
  if(inflight&&!payload.text&&!payload.emote&&!payload.ask&&!payload.answerId)return;
  const id=++request;
  inflight++;
  try{
   const listAccounts=Date.now()-directoryAt>90000;
   const room=currentRoom();
   const data=await call('plaza',{roomCode:room?.locked?'':room?.code||'',roomKind:room?.kind,directory:listAccounts,known:listAccounts?knownFriends():undefined,...payload});
   const raw=Array.isArray(data.chat)?data.chat:[];
   const nextChat=visibleChat(raw,data.me||meId);
   const fresh=accept(nextChat,id);
   if(!fresh)return true;
   meId=data.me||meId;
   asks=data.asks||[];
   users=data.users||[];
   const serverNow=data.now||Date.now();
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
   const inviteFeed=!booted?nextChat.filter(m=>m.emote==='invite'&&m.target===meId&&m.from!==meId&&serverNow-m.at<25000):fresh;
   booted=true;
   invites.receive(inviteFeed,asks);
   if(!gameChat.active())renderOnline();
   renderChat(fresh);
   return true
  }catch(e){
   if(payload.text||payload.emote||payload.ask||payload.answerId)toast(e.status?e.message:'Chưa gửi được, thử lại nhé.')
   return false
  }finally{inflight--}
 }

 let lastPlaza=0;
 function schedule(){
  clearTimeout(timer);
  if(stopped||offline)return;
  const open=chatOpen||gameChat?.open()||invites?.picking();
  const delay=open?1100:channel||listOpen?1500:2500;
  timer=setTimeout(async()=>{
   if(!stopped&&!document.hidden){
    if(syncChannel())renderChat();
    if(channel)sendRoom();
    if(!channel||listOpen||invites?.picking()||Date.now()-lastPlaza>3000){lastPlaza=Date.now();await send()}
   }
   schedule()
  },delay)
 }

 mountChat();
 gameChat=bootGameChat({
  user,offline,send:post,tone,currentRoom,displayName:()=>info().name,accept:m=>invites?.accept(m),lobbyOpen:()=>chatOpen,
  markRead(key){
   syncChannel();scope=key==='room'&&channel?'room':'lobby';selectedUnread().clear();renderChat();
   if(!offline){if(channel)sendRoom();else send()}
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
  voice=voiceChat({currentRoom,session,toast});
  changes=new MutationObserver(()=>{if(syncChannel()){renderChat();schedule();send()}else voice?.sync()});
  for(const root of document.querySelectorAll('#kitchen,#duels,#lobby,#battle,#maze,#tableGames,#modal')){
   changes.observe(root,{attributes:true,attributeFilter:['hidden','open']})
  }
  document.addEventListener('visibilitychange',wake);
  window.addEventListener('online',wake)
 }
 renderOnline();
 renderChat();
 if(!offline){lastPlaza=Date.now();send();schedule()}

 return {
  pickFriends:()=>invites?.pick(),
  showFriends:()=>invites?.refresh(),
  refresh(){syncChannel();renderOnline();renderChat();schedule();if(!offline){if(channel)sendRoom();lastPlaza=Date.now();send()}},
  stop(){
   stopped=true;clearTimeout(timer);changes?.disconnect();
   document.removeEventListener('visibilitychange',wake);
   window.removeEventListener('online',wake);
   voice?.leave()
  },
  trigger(emote){send({emote})}
 }
}
