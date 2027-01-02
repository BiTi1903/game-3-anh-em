// Inviting, joining, moving to another room, the list of members and the group photo.
import {sure} from './kick.js?v=9befcf8629e4';
import {roomLink} from './room-invites.js?v=9befcf8629e4';
import {ic} from './art.js?v=9befcf8629e4';
import {isOpen} from './journey.js?v=9befcf8629e4';
import {site} from './site.js?v=9befcf8629e4';

export function lobbyInvites(app){
 const {
  ui,user,$,modal,esc,act,toast,tone,me,owner,info,people,loadKitchen,loadDuels,inMaze,openMaze,playerRows,groupFaces,party,close,panel,call,setRoom,
  schedule,releasePreviousRoom,perform,goHome,enterTable
 }=app;
 async function groupPhoto(dish=user.latestDish,previous){
  if(ui.running||inMaze()||ui.connection?.race)return;
  if(!ui.connection){
   ui.waitingDish=dish;
   panel('Phòng ảnh Đảo Bí Ẩn','<div class="bpWelcome"><b>Cùng tạo dáng với bạn bè</b><p>Tối đa 4 người. Ai cũng được chọn biểu cảm, tư thế và món mình làm.</p></div>'+act('makeBooth','Tạo phòng chụp ảnh','yellow primary')+act('joinBooth','Nhập mã phòng','light primary'),'photoWelcome');return
  }
  const code=ui.connection.code;
  try{
   const {enterBooth}=await import('./booth.js?v=9befcf8629e4');
   if(ui.connection?.code!==code||ui.running||inMaze())return;
   ui.booth?.dispose();
   ui.booth=enterBooth({user,room:code,info,people,me,panel,dish,previous,toast,chime:()=>tone('shutter'),tone,
    nudge:()=>{if(!ui.inflight&&!ui.busy)schedule()},inviteOnline:()=>app.plaza.pickFriends(),
    shoot:data=>call('snap',data),reopen:settings=>groupPhoto(dish,settings)})
  }catch(e){console.error(e);toast('Không mở được máy ảnh. Thử lại nhé.')}
 }
 function join(code=''){
  panel('Vào phòng','<label>Mã phòng<input id="roomcode" maxlength="6" placeholder="Nhập 6 ký tự" autocomplete="off" value="'+esc(code)+'"></label>'+act('enter','Vào phòng','yellow primary'),'join');$('#roomcode').focus()
 }
 const invitation=()=>roomLink(location.href,{code:ui.connection.code,kind:inMaze()?'maze':ui.booth?.active()?'photo':'arena',linkedKitchen:ui.kitchen?.active()});
 function invite(){
  if(!ui.connection){perform('create');return}
  panel('Mời bạn chơi Đảo Bí Ẩn',(ui.connection.race?'<p>Phòng đua có '+ui.connection.race.seats+' chỗ. Mời đủ bạn rồi cùng bấm Sẵn sàng.</p>':'<p>Gửi mã hoặc liên kết đến tối đa 3 người bạn.</p>')+act('copycode',ui.connection.code+ic('copy'),'bigcode')+'<div data-invite-list></div><div id="inviteSlots"></div>'+(owner()&&!inMaze()&&!ui.running&&!ui.kitchen?.active()?act('modes','Chọn trò','yellow primary'):'')+'<input readonly aria-label="Liên kết mời" id="inviteURL" value="'+esc(invitation())+'">'+act('shareRoom',ic('users')+' Chia sẻ lời mời','blue primary')+act('copylink',ic('copy')+' Sao chép liên kết','light primary')+(!inMaze()&&!ui.running?act('groupPhoto','Chụp nhóm','light primary'):'')+act('close',ui.kitchen?.active()?'Về bếp':inMaze()?'Về mê cung':'Về sảnh','light primary'),'invite');updateInvite();app.plaza.showFriends();$('#inviteURL').onclick=e=>e.target.select()
 }
 function showMembers(){
  panel('Người trong phòng','<p>Người được mời ra chỉ vào lại được khi bạn mời lại.</p><div id="inviteSlots"></div>'+act('close','Xong','yellow primary'),'members');updateInvite()
 }
 async function kick(id){
  const guest=people().find(p=>p.id===id),button=modal.querySelector('[data-act=kick][data-id="'+id+'"]');
  if(!guest||!button||!sure(button)||ui.busy)return;
  ui.busy=true;clearTimeout(ui.pollTimer);
  try{
   if(ui.inflight)await ui.inflight.catch(()=>{});
   setRoom(await call('kick',{seat:id,who:guest.name}));toast('Đã kick '+guest.name)
  }catch(e){toast(e.status?e.message:'Kết nối chưa ổn định. Hãy thử lại.')}
  finally{ui.busy=false;party();schedule()}
 }
 function updateInvite(){
  const el=$('#inviteSlots');if(!el)return;
  const body=playerRows();if(body!==el.dataset.rows){el.innerHTML=body;el.dataset.rows=body}groupFaces(el,people());
 }
 function leave(){
  if(ui.connection)panel('Rời phòng?',(owner()?'Phòng sẽ đóng với tất cả người chơi.':'Bạn có thể vào lại khi phòng đang chờ.')+act('confirmLeave','Rời phòng','yellow primary')+act('close','Ở lại','light primary'),'leave')
 }
 function currentRoom(){
  const room=ui.sideGame?.roomInfo?.()||ui.kitchen?.roomInfo()||ui.duels?.roomInfo();
  if(room)return room;
  if(!ui.connection)return null;
  const kind=ui.booth?.active()?'photo':inMaze()||ui.connection.race?'maze':'arena';
  return {kind,code:ui.connection.code,full:people().length>=(ui.connection.race?.seats||4),locked:ui.connection.phase!=='lobby'||!!ui.connection.race?.start}
 }
 // The page of Tổ Ấm goes there itself when it is open. Without `from` it is an
 // invitation to join two homes, which is answered in the list of friends.
 function joinParty(from){
  if(ui.busy||!window.dispatchEvent(new CustomEvent(from?'nestparty':'nestlinks',{detail:from,cancelable:true})))return;
  if(!isOpen(user,'nest')||site.closed.includes('nest')){toast('Bạn chưa mở được Tổ Ấm, nên chưa '+(from?'tới dự tiệc':'xem lời mời')+' được.');return}
  const go=()=>{
   if(ui.busy)return;
   if(ui.kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
   close();releasePreviousRoom();goHome();app.handlers.nest(from||{links:true})
  };
  if(!ui.connection&&!$('#lobby').hidden)return go();
  panel(from?'Tới dự tiệc?':'Vào Tổ Ấm?','Bạn sẽ rời trò đang chơi.<button type="button" class="yellow primary" id="confirmSwitch">'+(from?'Tới dự tiệc':'Xem lời mời')+'</button>'+act('close','Ở lại','light primary'),'switchRoom');
  $('#confirmSwitch').onclick=go
 }
 function joinInvitation(code,kind='arena',from){
  if(kind==='party')return joinParty(from);
  if(kind==='xom')return joinParty();
  if(!/^[A-Z0-9]{6}$/.test(code)||ui.busy)return;
  const isTable=kind==='pool'||kind==='tienlen';
  if(isTable&&!$('#lobby').hidden)return enterTable(kind,code);
  if(currentRoom()?.code===code&&currentRoom()?.kind===kind){
   if(kind==='photo'&&!ui.booth?.active())return groupPhoto();
   if(kind==='maze'&&!inMaze())return openMaze();
   toast('Bạn đang ở phòng này.');return
  }
  const switchRoom=async()=>{
   if(ui.busy)return;
   close();
   if(isTable){
    if(ui.kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
    releasePreviousRoom();goHome();return enterTable(kind,code)
   }
   if(kind==='caro'||kind==='kitchen'){
    if(ui.kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
    ui.busy=true;clearTimeout(ui.pollTimer);
    try{
     if(ui.inflight)await ui.inflight.catch(()=>{});
     const enter=kind==='caro'?await (await loadDuels()).reserve(code):await (await loadKitchen()).reserve(code);
     releasePreviousRoom();
     await enter()
    }catch(e){toast(e.status?e.message:'Chưa vào được phòng. Thử lại nhé.')}
    finally{ui.busy=false;party();schedule()}
    return
   }
   ui.linkedMaze=kind==='maze';ui.linkedPhoto=kind==='photo';ui.linkedKitchen=false;
   try{await perform('join',{code},ui.linkedPhoto)}
   finally{ui.linkedMaze=false;ui.linkedPhoto=false}
  };
  if(!ui.connection&&!$('#lobby').hidden)return switchRoom();
  panel('Chuyển sang phòng '+code+'?',(ui.connection&&owner()?'Rời phòng sẽ đóng phòng bạn đang làm chủ.':'Bạn sẽ rời trò đang chơi.')+
   '<button type="button" class="yellow primary" id="confirmSwitch">Chuyển phòng</button>'+act('close','Ở lại','light primary'),'switchRoom');
  $('#confirmSwitch').onclick=switchRoom
 }
 return {groupPhoto,join,invitation,invite,showMembers,kick,updateInvite,leave,currentRoom,joinInvitation};
}
