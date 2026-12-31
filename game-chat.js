import {chatFeed,fitChat} from './chat-panel.js?v=237cbc6f3fae';
import {openStickers,stickerButton,messageLine} from './stickers.js?v=237cbc6f3fae';
import {chatText,EMOTES,reactions} from './chat.js?v=237cbc6f3fae';
export {EMOTES,reactions};
export const phrases={
 farm:['Ghé vườn nhé!','Vườn đẹp quá!','Tưới giúp mình'],
 pets:['Ghé đảo nhé!','Xem Pet mới!','Đi thám hiểm thôi'],
 reef:['Ngắm cá nào!','Đến giờ ăn!','Cá đẹp quá!'],
 nest:['Ghé nhà mình nhé!','Nhà đẹp quá!','Đang trang trí nè'],
 tableGames:['Đến lượt bạn!','Hay quá!','Ván nữa nhé?'],
 battle:['Theo mình!','Yểm trợ!','Bắn hay!'],
 maze:['Lối này!','Chờ mình!','Thấy cửa rồi!'],
 kitchen:['Mình làm bánh','Mình pha trà','Xong rồi!'],
 duels:['Tới bạn!','Nước hay!','Chơi lại nhé?'],
 guard:['Đang giữ vườn!','Màn này khó quá!','Rủ mình với!'],
 color:['Thấy rồi!','Khó quá!','Qua màn rồi!','Màu này!','Tinh mắt quá!','Thử lại nhé!']
};

// Games against the clock, where a message may cover one line and no more.
const quick=['battle','maze','kitchen','duels','color'];
// These and the card and pool tables run a clock too. On a phone held sideways the
// chat opens there as one line of quick words, below the bar and clear of the turn.
const timed=[...quick,'tableGames'];
const sideways='(orientation:landscape) and (max-height:480px)';
// Whose turn it is and the time left, repeated at the top of the open chat.
const turnLine={tableGames:'.trick>strong,.poolScore',duels:'.duelSide>strong',battle:'#time',maze:'#mTime',color:'.hueTime'};
// The first snapshot is history, even when empty. Later snapshots can arrive out of order.
export function chatCursor(){
 let last=null,latest=0;
 return (messages,request)=>{
  if(request<latest)return null;
  latest=request;
  const fresh=last===null?[]:messages.filter(m=>m.id>last);
  last=Math.max(last??0,messages.at(-1)?.id??0);
  return fresh
 }
}

const slots={tableGames:'.felt header,.pool header,.nsTalk,.gdCover:not([hidden]) .gdTalk',battle:'#hud',maze:'.mHeader',kitchen:'.panTop',duels:'.duelSide header',colorGame:'.hueBar'};
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.1" fill="none">'+path+'</svg>';
export const channelArt={
 lobby:icon('<path fill="white" d="M6 18.5 3 21l.8-5A9 9 0 0 1 2 10.8C2 5.8 6 2.5 12 2.5s10 3.3 10 8.3-4 8.4-10 8.4A14 14 0 0 1 6 18.5Z"/><path d="M8 11h.1m3.9 0h.1m3.9 0h.1"/>'),
 room:icon('<circle cx="9" cy="8" r="3.5"/><path d="M2 20v-2c0-6 14-6 14 0v2M16 5a3.5 3.5 0 0 1 0 7m2 2q4 1 4 6"/>')
};
const bell=icon('<path d="M6 9a6 6 0 0 1 12 0c0 5 1 5 2 7H4c1-2 2-2 2-7Zm4 11q2 2 4 0"/><path class="quietLine" d="M3 3 21 21"/>');
const cross=icon('<path d="m6 6 12 12M6 18 18 6"/>');
const arrow=icon('<path d="m3 3 18 9-18 9 3-9-3-9Zm3 9h14"/>');

// Each input keeps only the lobby, Tổ Ấm and the current room. Never carry a draft
// across an invite, a rematch with a different code, or a room exit.
export function switchDraft(input,drafts,{key,hint,room}){
 const prev=input.dataset.channel;
 if(prev!==key){
  if(prev)drafts.set(prev,input.value);
  input.value=drafts.get(key)||'';
  input.dataset.channel=key
 }
 for(const id of drafts.keys())if(id!=='lobby'&&id!=='nest'&&id!==room)drafts.delete(id);
 input.placeholder=hint;
 return prev!==key
}
export function bootGameChat({user,save,offline,send,markRead,enter,tone,accept,older,about,currentRoom,displayName,lobbyOpen}){
 const roots=Object.keys(slots).map(id=>document.getElementById(id)).filter(Boolean);
 const toggle=document.createElement('button');
 toggle.id='gameChatToggle';toggle.type='button';
 toggle.dataset.chat='lobby';
 toggle.setAttribute('aria-label',offline?'Chat trên máy':'Chat sảnh');
 toggle.setAttribute('aria-controls','gameChat');
 toggle.setAttribute('aria-expanded','false');
 toggle.innerHTML=channelArt.lobby+'<span>Chat</span><i hidden></i>';
 const panel=document.createElement('section');
 panel.id='gameChat';panel.hidden=true;
 panel.setAttribute('aria-labelledby','gameChatTitle');
 panel.innerHTML='<div class="gcHead"><b id="gameChatTitle">'+(offline?'Chat trên máy':'Chat chung')+'</b><span class="gcTurn" hidden></span>'+
  '<button type="button" class="gcMute">'+bell+'</button><button type="button" class="gcClose" aria-label="Đóng chat">'+cross+'</button></div>'+
  '<div class="gcFeed" role="log" aria-live="polite" aria-label="Tin nhắn"></div>'+
  '<div class="gcPhrases"></div><button type="button" class="gcWrite">Nhắn tin</button><form>'+stickerButton+'<input maxlength="80" aria-label="Tin nhắn" autocomplete="off" enterkeyhint="send" placeholder="'+(offline?'Chỉ hiện trên máy này…':'Nhắn với mọi người…')+'"><button type="submit" aria-label="Gửi tin nhắn">'+arrow+'</button></form>';
 const pop=document.createElement('div');
 pop.id='gameChatPop';pop.hidden=true;pop.setAttribute('role','status');
 pop.innerHTML='<b></b><span></span><i hidden></i>';
 document.body.append(panel,pop);
 const $=s=>panel.querySelector(s),feed=$('.gcFeed'),input=$('input'),mute=$('.gcMute');
 const drafts=new Map();
 let game='',topic='',quiet=!!user.quietChat,hideTimer,history=[],me='',pending=false,waiting=0;
 function muteState(){
  mute.setAttribute('aria-pressed',String(quiet));
  mute.title=quiet?'Hiện thông báo chat':'Ẩn thông báo chat';
  mute.setAttribute('aria-label',mute.title)
 }
 muteState();
 mute.onclick=()=>{
  quiet=user.quietChat=!quiet;muteState();save()
 };
 function popHost(){
  const openDialogs=[...document.querySelectorAll('dialog[open]')];
  return openDialogs.at(-1)||document.body
 }
 function notify(msg){
  if(!msg||!panel.hidden||lobbyOpen?.()||document.hidden||msg.emote==='invite')return;
  if(document.querySelector('#roomNotice[open],#friendPicker[open],#stickerBook[open],#safetyDesk[open]'))return;
  if(msg.from!==me&&(quiet||msg.target&&msg.target!==me))return;
  const host=popHost();
  if(pop.parentNode!==host)host.append(pop);
  // Messages that follow each other share the line. The number says how many came.
  waiting=pop.hidden||msg.from===me?1:waiting+1;
  const more=pop.querySelector('i');more.hidden=waiting<2;more.textContent=waiting>9?'9+':waiting;
  more.setAttribute('aria-label',waiting+' tin mới');
  pop.classList.toggle('brief',quick.includes(game));
  pop.querySelector('b').textContent=msg.from===me?displayName():(msg.name||'Người chơi');
  messageLine(pop.querySelector('span'),msg);
  pop.classList.toggle('gcReaction',!!msg.emote&&!msg.text);
  pop.hidden=false;
  for(const animation of pop.getAnimations?.()||[]){animation.currentTime=0;animation.play()}
  clearTimeout(hideTimer);hideTimer=setTimeout(()=>pop.hidden=true,5500)
 }
 feed.dataset.empty=offline?'Chỉ hiện trên máy này':'Gửi lời chào đầu tiên';
 const render=chatFeed(feed,currentRoom,m=>{close();accept(m)},older,about);
 const draw=force=>render(history,me,input.dataset.channel,force);
 const fit=fitChat(panel,()=>!panel.hidden,feed);
 const line=on=>panel.classList.toggle('line',on);
 const inLine=()=>panel.classList.contains('line');
 let clock;
 function turn(){
  const text=[...document.querySelectorAll(turnLine[game]||'.gcNone')].find(el=>el.offsetWidth)?.innerText.replace(/\s+/g,' ').trim().replace(/^(.*\S)\s+(\d+ giây)$/,'$2 · $1')||'',el=$('.gcTurn');
  if(el.textContent!==text)el.textContent=text;
  el.hidden=!text
 }
 function close(){
  clearInterval(clock);
  if(panel.contains(document.activeElement))document.activeElement.blur();
  panel.hidden=true;toggle.setAttribute('aria-expanded','false')
 }
 toggle.onclick=()=>{
  if(toggle.getAttribute('aria-expanded')==='true'){tone('chatClose');close();return}
  tone('chatOpen');panel.hidden=false;pop.hidden=true;
  line(timed.includes(game)&&matchMedia(sideways).matches);
  if(inLine()){
   panel.style.setProperty('--gc-line',Math.round(toggle.getBoundingClientRect().bottom+4)+'px');
   panel.style.setProperty('--gc-left',Math.round(document.querySelector('.duelSide')?.getBoundingClientRect().left||9)+'px');
   toggle.setAttribute('aria-expanded','true');return
  }
  expand()
 };
 function expand(){
  line(false);markRead();fit();draw(true);
  turn();clearInterval(clock);clock=setInterval(turn,500);
  if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
 }
 $('.gcWrite').onclick=()=>{expand();input.focus({preventScroll:true})};
 $('.gcClose').onclick=()=>{tone('chatClose');close()};
 document.addEventListener('pointerdown',e=>{
  if(!panel.hidden&&!panel.contains(e.target)&&!toggle.contains(e.target)&&!e.target.closest('#stickerBook,#safetyDesk,[data-farm=back],[data-farm=exit],[data-reef=exit]')){
   close();
   if(!timed.includes(game))return;
   // The touch that puts the chat away must not also shoot, place or play.
   e.preventDefault();e.stopPropagation();
   const swallow=event=>{event.preventDefault();event.stopPropagation()};
   window.addEventListener('click',swallow,{capture:true,once:true});
   window.addEventListener('pointerup',()=>setTimeout(()=>window.removeEventListener('click',swallow,true),60),{capture:true,once:true})
  }
 },true);
 document.addEventListener('click',e=>{
  if(!panel.hidden&&e.target.closest('[data-farm=back],[data-farm=exit],[data-reef=exit]')){
   e.preventDefault();e.stopPropagation();close()
  }
 },true);
 window.addEventListener('keydown',e=>{
  if(panel.hidden||document.querySelector('dialog[open]:not(#modal.farmView)'))return;
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();close()}
  // Keep Space, WASD, arrows and game shortcuts out of the game while composing.
  // Let keyup through so a movement key held before opening is released.
  e.stopPropagation()
 },true);
 async function post(payload,quick){
  if(pending)return;
  pending=true;panel.setAttribute('aria-busy','true');
  const draft=input.value;
  try{
   const ok=await send(payload);
   if(ok&&(quick||draft===input.value)){
    if(!quick)input.value='';
    close();notify({...payload,from:me})
   }
  }finally{pending=false;panel.removeAttribute('aria-busy')}
 }
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-album')){
   const gameAtOpen=game,channel=input.dataset.channel;
   openStickers(user,emote=>{if(gameAtOpen===game&&channel===input.dataset.channel&&!panel.hidden)post({emote},true)})
  }
  if(b.dataset.phrase)post({text:b.dataset.phrase},true)
 };
 $('form').onsubmit=e=>{
  e.preventDefault();
  const text=chatText(input.value);
  if(text)post({text},false)
 };
 function attach(){
  const farm=modal?.open&&modal.classList.contains('farmView')&&modal.querySelector('.skyFarm');
  const root=farm||roots.find(el=>!el.hidden);
  const reef=root?.querySelector('.lagoon');
  const bar=farm?root.querySelector('header'):reef?reef.querySelector('header'):root?.querySelector(slots[root.id]);
  const nest=root?.querySelector(':scope>.nest'),guard=root?.querySelector(':scope>.guard');
  // The home swaps its first page for the rooms inside its own frame.
  if(nest)observer.observe(nest,{childList:true});
  // Vườn Hộ Vệ keeps its chat in the pause window.
  if(guard)observer.observe(guard,{childList:true});
  const rest=guard?.querySelector('.gdCover');
  if(rest)observer.observe(rest,{attributes:true,attributeFilter:['hidden'],childList:true});
  // Đảo Mây and Đảo Pet are pages of one window, which marks the open one.
  if(farm)observer.observe(farm,{attributes:true,attributeFilter:['class']});
  const next=bar?(farm?'farm':reef?'reef':nest?'nest':guard?'guard':root.querySelector('.colorStage')?'color':root.id):'';
  // A modal dialog makes all siblings inert. Keep one feed and input,
  // moving them into its top layer while this map is active.
  const host=farm?modal:document.body;
  if(panel.parentNode!==host)host.append(panel);
  const pHost=popHost();
  if(pop.parentNode!==pHost)pHost.append(pop);
  if(next!==game){
   close();pop.hidden=true;game=next;panel.dataset.game=game;feed.replaceChildren();
   enter();
   if(!game){topic='';toggle.remove();return}
  }
  // Another page of the same place changes the quick words only. The channel,
  // the open panel and what is being typed stay.
  const about=farm&&farm.matches('.atlasMode,.petDetail')?'pets':game;
  if(game&&topic!==about){
   topic=about;
   $('.gcPhrases').replaceChildren(...(root.classList.contains('bloom')?['Né bom!','Chạy thôi!','Chơi lại nhé?']:phrases[topic]).map(text=>{
    const b=document.createElement('button');
    b.type='button';b.textContent=b.dataset.phrase=text;return b
   }))
  }
  if(bar&&toggle.parentNode!==bar){
   bar.insertBefore(toggle,bar.querySelector('[data-act="pause"],[data-act="invite"],[data-hue="pause"],[data-pan="book"],[data-reef="help"],[data-farm="guide"]'))
  }
 }
 const observer=new MutationObserver(attach);
 for(const root of roots)observer.observe(root,{attributes:true,attributeFilter:['hidden'],childList:true});
 const modal=document.querySelector('#modal');
 if(modal)observer.observe(modal,{attributes:true,attributeFilter:['open'],childList:true});
 attach();
 return {
  active:()=>!!game,
  // Which game is on screen. Tổ Ấm talks in a channel of its own.
  game:()=>game,
  // One line of quick words shows no messages, so they stay unread.
  open:()=>!panel.hidden&&!inLine(),
  notify,
  update(messages,self,unread,fresh,channel){
   if(switchDraft(input,drafts,channel)){pop.hidden=true;feed.replaceChildren()}
   history=messages;me=self;
   const key=channel.front,inRoom=key==='room';
   toggle.classList.toggle('inRoom',inRoom);
   if(toggle.dataset.chat!==key){
    toggle.dataset.chat=key;
    toggle.setAttribute('aria-label',inRoom?'Chat phòng, loa và mic':offline?'Chat trên máy':key==='nest'?'Chat Tổ Ấm':'Chat sảnh');
    toggle.innerHTML=channelArt.lobby+'<span>Chat</span><i hidden></i>'
   }
   const count=unread[key],badge=toggle.querySelector('i'),shown=!panel.hidden,open=shown&&!inLine();
   toggle.setAttribute('aria-expanded',String(shown));
   badge.hidden=!count||open;
   badge.textContent=count>9?'9+':String(count);
   if(!panel.hidden)draw(fresh.some(m=>m.from===me));
   else{
    const msg=fresh.findLast(m=>m.from!==me&&m.emote!=='invite'&&(!m.target||m.target===me));
    if(msg)notify(msg)
   }
  }
 }
}
