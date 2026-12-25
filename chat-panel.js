import {messageLine} from './stickers.js?v=87f95fef1d42';

// Keep existing rows and their scroll anchor while older messages expire.
// Lobby and room sequences are independent, even when message IDs coincide.
export function chatFeed(feed,currentRoom,join){
 let version='',channel='';
 return function draw(messages,me,address,force=false){
  const room=currentRoom()?.code||'';
  const next=[address,room,me,messages.length,messages.at(-1)?.id].join('|');
  if(version===next&&!force)return;
  const changed=address!==channel;
  if(changed)feed.replaceChildren();
  channel=address;version=next;
  const follow=force||changed||feed.scrollHeight-feed.scrollTop-feed.clientHeight<24;
  const previous=new Map(Array.from(feed.children,el=>[el.dataset.id,el]));
  for(const m of messages.slice(-18)){
   const id=String(m.id),mine=m.from===me;
   const offer=!mine&&m.emote==='invite'&&m.roomCode&&m.roomCode!==room;
   let row=previous.get(id);
   if(!row){
    row=document.createElement('div');row.className=mine?'pMsg mine':'pMsg';row.dataset.id=id;
    if(!mine){
     const name=document.createElement('b');name.textContent=m.name;row.append(name)
    }
    const line=document.createElement('span');messageLine(line,m);row.append(line);
    feed.append(row)
   }else previous.delete(id);
   const action=row.querySelector('button');
   if(offer&&!action){
    const b=document.createElement('button');b.type='button';b.textContent='Vào '+m.roomCode;
    b.className='pJoinLink';b.onclick=()=>join(m);row.append(b)
   }else if(!offer)action?.remove()
  }
  for(const el of previous.values())el.remove();
  if(follow)feed.scrollTop=feed.scrollHeight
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
