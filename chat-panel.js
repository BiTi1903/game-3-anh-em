import {messageLine} from './stickers.js?v=1b5bb0da84aa';
import {festCode} from './nest-fest.js?v=1b5bb0da84aa';
import {linkCode} from './nest-links.js?v=1b5bb0da84aa';

const clock=at=>new Date(at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'});
// Keep existing rows and the place the player is reading while messages arrive
// below, older ones load above or the oldest expire. Lobby and room sequences
// are independent, even when message IDs coincide. `older` is asked for the page
// before this one when the reader nears the top.
// A tap on the name of someone else calls `about` with the message.
export function chatFeed(feed,currentRoom,join,older=()=>{},about){
 let version='',channel='';
 feed.addEventListener('scroll',()=>{if(feed.scrollTop<60&&feed.scrollHeight>feed.clientHeight)older()},{passive:true});
 return function draw(messages,me,address,force=false){
  const room=currentRoom()?.code||'';
  const next=[address,room,me,messages.length,messages[0]?.id,messages.at(-1)?.id].join('|');
  if(version===next&&!force)return;
  const changed=address!==channel;
  if(changed)feed.replaceChildren();
  channel=address;version=next;
  const follow=force||changed||feed.scrollHeight-feed.scrollTop-feed.clientHeight<24;
  const anchor=!follow&&Array.from(feed.children).find(el=>el.offsetTop+el.offsetHeight>feed.scrollTop+feed.offsetTop);
  const offset=anchor?anchor.offsetTop-feed.scrollTop:0;
  const previous=new Map(Array.from(feed.children,el=>[el.dataset.id,el]));
  let place=feed.firstChild;
  for(const m of messages){
   const id=String(m.id),mine=m.from===me;
   const offer=!mine&&m.emote==='invite'&&m.roomCode&&m.roomCode!==room;
   let row=previous.get(id);
   if(!row){
    row=document.createElement('div');row.className=mine?'pMsg mine':'pMsg';row.dataset.id=id;
    if(!mine){
     const name=document.createElement('b');name.textContent=m.name;
     if(about&&m.from){
      const who=document.createElement('button');who.type='button';who.className='pWho';
      who.setAttribute('aria-label','Báo cáo hoặc chặn '+m.name);
      const dots=document.createElement('i');dots.textContent='⋯';dots.setAttribute('aria-hidden','true');
      who.append(name,dots);who.onclick=()=>about(m);row.append(who)
     }else row.append(name)
    }
    const line=document.createElement('span');messageLine(line,m);
    const time=document.createElement('time');time.textContent=clock(m.at);row.append(line,time)
   }else previous.delete(id);
   if(row===place)place=place.nextSibling;
   else feed.insertBefore(row,place);
   const action=row.querySelector('.pJoinLink');
   if(offer&&!action){
    const b=document.createElement('button');b.type='button';b.textContent=m.roomCode===festCode?'Tới dự tiệc':m.roomCode===linkCode?'Xem lời mời':'Vào '+m.roomCode;
    b.className='pJoinLink';b.onclick=()=>join(m);row.append(b)
   }else if(!offer)action?.remove()
  }
  for(const el of previous.values())el.remove();
  if(follow)feed.scrollTop=feed.scrollHeight;
  else if(anchor?.isConnected)feed.scrollTop=anchor.offsetTop-offset
 }
}

// A software keyboard can move the visual viewport without resizing the page.
export function fitChat(panel,visible,feed){
 function fit(){
  if(!visible())return;
  const follow=feed.scrollHeight-feed.scrollTop-feed.clientHeight<24;
  const v=window.visualViewport,h=Math.round(v?.height||innerHeight);
  panel.style.setProperty('--gc-height',h+'px');
  panel.style.setProperty('--gc-top',(v?.offsetTop||0)+'px');
  panel.classList.toggle('compact',h<240);
  if(follow)feed.scrollTop=feed.scrollHeight
 }
 window.addEventListener('resize',fit);
 window.visualViewport?.addEventListener('resize',fit);
 window.visualViewport?.addEventListener('scroll',fit);
 return fit
}
