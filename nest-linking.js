import {links,slotNames} from './nest-links.js?v=4ccb618202d2';
// Hàng xóm: asking a friend to join the two islands, answering, and parting again. The
// rules are on the server (worker/nest-links.js). ui.links is what it said last.
export function nestLinking(app){
 const {ui,find,visit,offline,tone,toast,esc,lane}=app;
 let busy=false,asked=0;
 const clean=state=>({...state,...Object.fromEntries(['homes','asks','sent'].map(k=>[k,state[k].map(q=>({...q,plain:q.name,name:esc(q.name)}))]))});
 function learn(state){
  if(!state?.homes||!ui.alive)return false;
  const was=JSON.stringify(ui.links?.near??null);lane.learn(state);ui.links=clean(state);app.bar?.();
  return was!==JSON.stringify(state.near??null)
 }
 async function loadLinks(){
  if(!lane||offline)return;const turn=++asked;
  try{const state=await visit({garden:'links'});if(turn===asked&&!busy&&learn(state)&&ui.scene){lane.forget(state.near?.map(q=>q.id)||[]);around()}}catch{/* An older server knows no links. */}
 }
 // The bridges as they are now. Whoever is on one gets to its end first.
 function around(){
  if(!ui.alive)return;
  if(ui.arriving||ui.scene?.crossing){setTimeout(around,400);return}
  if(ui.mode==='walk')app.nextDoor()
 }
 async function linkTo(op,id,button){
  if(busy||!lane)return;
  // Parting takes a second tap.
  if(op==='end'&&!button.dataset.sure){
   button.dataset.sure='1';button.textContent='Chắc chưa?';tone('tab',1);
   setTimeout(()=>{delete button.dataset.sure;button.textContent='Hủy'},2600);return
  }
  const all=[...ui.links?.homes||[],...ui.links?.asks||[],...ui.links?.sent||[],...ui.friends||[]],name=all.find(q=>q.id===id)?.plain||'bạn',own=ui.links?.sent.some(q=>q.id===id);
  busy=true;button.disabled=true;asked++;
  try{
   const state=await visit({garden:'link-'+op,target:id});if(!ui.alive)return;
   const moved=learn(state);if(moved){lane.forget([id,...state.near.map(q=>q.id)]);around()}
   const joined=state.homes.some(q=>q.id===id);
   tone(joined?'unlock':op==='ask'?'apply':'close');
   toast(joined?'Đã nối với nhà '+name+'. Cầu ở '+slotNames[state.homes.find(q=>q.id===id).slot].toLowerCase()+' nhà bạn.':
    op==='ask'?'Đã mời '+name+' làm nhà kế bên. Lời mời chờ '+links.days+' ngày.':
    op==='end'?'Đã gỡ cầu với nhà '+name+'. Hai bên vẫn là bạn bè và thăm nhau được.':own?'Đã rút lời mời.':'Đã từ chối lời mời.');
   app.drawFriends()
  }catch(e){if(ui.alive){tone('error');toast(e.message||'Chưa gửi được. Thử lại nhé.');busy=false;await loadLinks();app.drawFriends()}}
  finally{busy=false;if(button.isConnected)button.disabled=false}
 }
 // Word from the server while the player is in Tổ Ấm.
 async function hearLink({link,id,name}){
  await loadLinks();if(!ui.alive)return;
  if(link!=='ask'&&link!=='no'){lane.forget([id,...ui.links?.near?.map(q=>q.id)||[]].filter(Boolean));around()}
  if(link==='ask'){tone('mail');toast(name+' mời bạn làm hàng xóm. Bấm nút Thăm nhà để trả lời.')}
  if(link==='yes'){tone('unlock');toast('Nhà '+name+' đã nối cầu với nhà bạn!')}
  if(link==='end')toast('Nhà '+name+' đã gỡ cầu nối. Bạn vẫn thăm nhà bạn ấy được.');
  if(ui.sheetName==='friends'&&find('.nsBeside'))app.drawFriends()
 }
 // From an invitation that was opened elsewhere in the game.
 function called(e){if(ui.alive&&ui.state&&ui.scene){e.preventDefault();app.findFriends()}}
 window.addEventListener('nestlinks',called);
 loadLinks().then(()=>{const n=ui.links?.asks.length;if(n&&ui.alive)setTimeout(()=>{if(ui.alive&&!ui.sheetName&&!ui.guide?.on)toast(n>1?n+' bạn mời làm hàng xóm. Bấm nút Thăm nhà để trả lời.':ui.links.asks[0]?.plain+' mời bạn làm hàng xóm. Bấm nút Thăm nhà để trả lời.')},6000)});
 function endLinks(){window.removeEventListener('nestlinks',called)}
 return {linkTo,hearLink,loadLinks,endLinks};
}
