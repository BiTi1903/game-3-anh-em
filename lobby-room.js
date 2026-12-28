// The shared room: every call to the server, the steady sync and what a new state changes.
import {roomCadence} from './room-sync.js?v=69435d1d9612';
import {arenaLink} from './live.js?v=69435d1d9612';
import {wornHands} from './hand-fashion.js?v=69435d1d9612';
import {roomHeaders} from './profile.js?v=69435d1d9612';
import {arenaMaps,mapOpen} from './arena-config.js?v=69435d1d9612';

export function lobbyRoom(app){
 const {
  ui,user,$,sendRoom,playerName,toast,me,owner,info,cloud,loadBloom,loadArena,openKitchen,inMaze,closeMaze,openMaze,party,refresh,close,checkPayment,
  launch,closeSideGame
 }=app;
 const live=arenaLink();
 const syncDelay=roomCadence();
 let serial=0;
 let lastRound=-1;
 let badSince=0;
 async function call(op,extra={}){
  const seat={code:ui.connection?.code,me:me(),token:ui.connection?.token};
  let payload;
  if(op==='join')payload={...info(),op,code:extra.code.trim().toUpperCase()};
  else if(op==='leave')payload={op,...seat};
  else if(op==='sync'&&ui.connection?.inputSync&&ui.running)payload={op,...seat,round:ui.connection.round,arena:ui.map,inputsOnly:true,knownRoster:!owner(),...extra};
  else if(op==='roomChat')payload={op,...extra};
  else if(op==='plaza')payload={op,name:playerName(),hero:user.hero,...extra};
  else if(op==='pantry')payload={...info(),op,handStyle:wornHands(user),...extra};
  else{
   const photo=ui.booth?.send();
   const active=owner()&&ui.connection?.phase==='lobby'&&(ui.sideGame?.roomInfo?.()||ui.kitchen?.roomInfo()||ui.duels?.roomInfo());
   const activity=active&&!active.full&&!active.locked?{kind:active.kind,code:active.code}:undefined;
   payload={...info(),op,photo,activity,maze:ui.maze?.send(),...seat,...extra}
  }
  payload.payout=true;
  const body=payload.frame?.compact?JSON.stringify(payload,(k,v)=>typeof v==='number'?Math.round(v*1000)/1000:v):JSON.stringify(payload);
  if(payload.inputsOnly){
   const packet=await live.exchange(payload,body);
   if(packet)return packet
  }else if(['finish','leave','reset'].includes(op))live.close();
  const res=await sendRoom({method:'POST',headers:{'Content-Type':'application/json',...roomHeaders(op)},body,signal:AbortSignal.timeout(8500),keepalive:op==='leave'||op==='pantry'&&extra.action==='leave'});
  const data=await res.json();if(!res.ok){if(res.status===401)cloud.onExpired?.();const err=new Error(data.error);err.status=res.status;throw err}
  // D1 has the last checkpoint, which can be several seconds older than the live stream.
  if(payload.inputsOnly&&live.checkpointing()&&data.phase==='playing'){
   if(payload.me)data.frame=null;
   else for(const p of data.players)p.ctrl=ui.connection?.players.find(q=>q.id===p.id)?.ctrl||p.ctrl
  }
  return data
 }
 function prepareRoomGame(){
  closeSideGame();
  ui.puzzles?.stop();
  if(!$('#duels').hidden)ui.duels.leave();
  ui.booth?.dispose();ui.booth=null;
  ui.kitchen?.hide();close()
 }
 function setRoom(r){
  // Creation and joining issue the seat credential once. Sync sends only the public state.
  if(r.phase!=='playing')live.close();
  if(r.code!==ui.connection?.code)queueMicrotask(()=>app.plaza.refresh());
  r.receivedAt=performance.now();
  if(r.inputsOnly)r.players=r.players.map(p=>({...ui.connection.players.find(q=>q.id===p.id),...p}));
  const wasPlaying=ui.connection?.phase==='playing';
  ui.connection={...r,token:r.token??ui.connection?.token};
  if(r.race){
   if(inMaze()&&ui.maze&&!ui.maze.racing)closeMaze();
   r.race.received=performance.now();
   if(!inMaze()&&!ui.running){prepareRoomGame();openMaze(r.race.map)}
  }if(!owner())ui.map=mapOpen(r.arena)?r.arena:arenaMaps[0];if(!ui.running&&!ui.kitchen?.active()&&!inMaze())party();
  if(!owner()&&r.phase==='playing'&&lastRound!==r.round){
   lastRound=r.round;
   // A host on an older version can still be playing on a removed map.
   if(mapOpen(r.arena,r.frame?.boom))launch(r.players,r.frame?.boom,r.frame?.seed);
   else toast('Trận này dùng bản đồ đã bỏ. Chờ trận sau nhé.')
  }
  if(wasPlaying&&r.phase!=='playing'&&ui.paying)checkPayment();
  if(!owner()&&r.frame&&ui.running){ui.match.receiveFrame(r.frame)}
  if(r.phase==='lobby'&&ui.running){ui.match?.stopGame();goHome();toast('Chủ phòng đã trở về sảnh.')}
  if(ui.mode==='members'&&r.players.length<2)close();
  if(ui.mode==='invite'||ui.mode==='members')app.updateInvite();
  if(ui.booth?.active())ui.booth.refresh(r.players,r.shot);
 }
 let lastInputSync=0;
 function wakeRoom(e){
  if(!ui.running||!ui.connection||ui.busy||ui.inflight||live.connected()||e.repeat||document.hidden)return;
  const now=performance.now();
  if(now-lastInputSync<syncDelay.tapGap())return;
  lastInputSync=now;schedule()
 }
 for(const event of ['pointerdown','pointerup','keydown','keyup'])window.addEventListener(event,wakeRoom);
 function schedule(delay=0){clearTimeout(ui.pollTimer);if(ui.connection)ui.pollTimer=setTimeout(sync,delay)}
 async function sync(){
  if(ui.busy||!ui.connection)return;
  const id=serial,playing=ui.running&&ui.connection.phase==='playing',finish=owner()&&ui.completed;
  const payload=playing?(owner()?{frame:ui.match.gameFrame(ui.connection.frameDelta===true)}:{ctrl:ui.match.localInput()}):{};
  if(finish){payload.frame=ui.stats;payload.round=ui.connection.round}
  const stamp=performance.now();
  try{
   ui.inflight=call(finish?'finish':'sync',payload);const r=await ui.inflight;if(serial!==id)return;
   if(!owner()&&r.phase==='playing'&&lastRound!==r.round){
    if(r.frame?.boom)await loadBloom();else await loadArena();
    if(id!==serial)return
   }
   if(finish){ui.completed=false;if(ui.afterSave){queueMicrotask(ui.afterSave);ui.afterSave=null}}
   badSince=0;setRoom(r)
  }catch(e){
   if(serial!==id)return;
   badSince||=Date.now();
   if(e.status===410){dropRoom();toast(e.message);return}
   if(e.status===404||e.status===403||Date.now()-badSince>20000){dropRoom();toast('Đã mất kết nối với phòng.');return}
   toast('Đang kết nối lại…')
  }finally{ui.inflight=null;if(!ui.busy&&serial===id)schedule(syncDelay({playing:ui.running,socket:live.connected(),hidden:document.hidden,unsynced:badSince,payload,remote:ui.connection?.frame,photo:ui.booth?.active(),maze:inMaze(),race:ui.connection?.race,kitchen:ui.kitchen?.active(),table:ui.sideGame?.roomInfo?.(),elapsed:performance.now()-stamp}))}
 }
 function releasePreviousRoom(){
  closeSideGame();
  // call() captures the old seat before we install the new one.
  if(ui.connection)call('leave').catch(()=>toast('Phòng cũ sẽ tự đóng sau khi hết thời gian chờ.'));
  if(!$('#duels').hidden)ui.duels.leave();
  if(!$('#colorGame').hidden)ui.puzzles?.back();
  if(ui.connection||ui.running||inMaze()||ui.kitchen?.active())dropRoom()
 }
 async function perform(op,extra={},forPhoto=false){
  if(ui.busy)return;ui.busy=true;clearTimeout(ui.pollTimer);party();
  try{
   if(ui.inflight)await ui.inflight.catch(()=>{});
   if(!ui.connection&&!['create','join'].includes(op))return;
   if(op==='leave'){try{await call('leave')}finally{dropRoom()}return}
   if(op==='join'&&ui.connection?.code===extra.code){close();toast('Bạn đang ở phòng này.');return}
   if(op==='join'&&ui.kitchen?.pending()){toast('Đợi bếp lưu xong nhé…');return}
   const r=await call(op,extra);
   if(op==='join')releasePreviousRoom();
   close();setRoom(r);
   if(op==='create'&&!r.race){if(forPhoto)app.groupPhoto(ui.waitingDish);else if(!extra.silent)app.invite()}
   if(op==='join'){
    if(!r.race&&(forPhoto||ui.linkedPhoto))app.groupPhoto(ui.waitingDish||user.latestDish);
    else if(r.race||ui.linkedMaze||!ui.linkedKitchen&&r.players.some(p=>p.maze))openMaze();
    else if(ui.linkedKitchen||r.players.some(p=>p.cafe))openKitchen();
    ui.linkedKitchen=false;ui.linkedMaze=false;ui.linkedPhoto=false;ui.waitingDish=null
    toast('Đã vào phòng '+r.code)
   }
   if(op==='start'){lastRound=r.round;launch(r.players,extra.boom,extra.seed)}
   if(op==='reset')goHome()
  }catch(e){if(e.status===404&&ui.connection&&op!=='join')dropRoom();toast(e.status?e.message:'Kết nối chưa ổn định. Hãy thử lại.')}
  finally{ui.busy=false;party();schedule()}
 }
 function dropRoom(){
  if(ui.running&&ui.paying)checkPayment();
  live.close();ui.afterSave=null;
  serial++;clearTimeout(ui.pollTimer);ui.connection=null;app.plaza.refresh();lastRound=-1;badSince=0;ui.completed=false;ui.match?.stopGame();goHome()
 }
 function goHome(){ui.match?.stopGame();closeSideGame();closeMaze();ui.kitchen?.hide();ui.running=false;ui.stats=null;close();$('#battle').hidden=true;$('#lobby').hidden=false;refresh();cloud.resume?.()}
 window.addEventListener('pagehide',()=>{if(ui.connection)call('leave').catch(()=>{})});
 return {call,prepareRoomGame,setRoom,schedule,releasePreviousRoom,perform,dropRoom,goHome};
}
