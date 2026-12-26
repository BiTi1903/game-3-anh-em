// A match from start to reward: launch, pause, results and the receipt of the server.
import {emblem} from './farm-art.js?v=b2ba2709e64b';
import {battleReward} from './battle-rewards.js?v=b2ba2709e64b';
import {matchReward} from './recipes.js?v=b2ba2709e64b';
import {face,ic} from './art.js?v=b2ba2709e64b';

export function lobbyMatch(app){
 const {ui,user,$,resetMissions,earn,save,fmt,esc,act,toast,tone,audio,me,owner,people,cloud,closeMaze,refresh,panel}=app;
 let serverRound=false;
 let receiptTimer;
 function checkPayment(attempt=0){
  if(!ui.paying)return;
  clearTimeout(receiptTimer);
  cloud.reconcile().catch(()=>null).then(()=>{
   if(ui.paying&&attempt<4)receiptTimer=setTimeout(()=>checkPayment(attempt+1),1000*2**attempt)
  })
 }
 window.addEventListener('online',()=>checkPayment());
 window.addEventListener('battlepaid',({detail})=>{
  ui.paying=false;clearTimeout(receiptTimer);refresh();
  if(!ui.stats)toast('Đã nhận thưởng · +'+detail.coins+' vàng · +'+detail.xp+' EXP')
 });
 window.addEventListener('topuppaid',({detail})=>{
  refresh();tone('reward');
  toast('Đã nhận '+[detail.gems&&fmt(detail.gems)+' kim cương',detail.coins&&fmt(detail.coins)+' vàng'].filter(Boolean).join(' và '))
 });
 window.addEventListener('giftpaid',({detail})=>{
  refresh();
  toast('Bạn được tặng '+[detail.coins&&fmt(detail.coins)+' vàng',detail.gems&&fmt(detail.gems)+' kim cương',detail.xp&&fmt(detail.xp)+' EXP'].filter(Boolean).join(', '))
 });
 function launch(members,boom=0,seed,practice=false){
  closeMaze();app.prepareRoomGame();ui.running=true;ui.completed=false;$('#lobby').hidden=true;$('#battle').hidden=false;ui.stats=null;
  clearTimeout(receiptTimer);
  ui.paying=serverRound=!!ui.connection?.settlement&&members.length>1&&!practice;
  ui.match=boom?ui.bloom.bloomGame():ui.arena;
  if(boom){
   ui.match.startGame({members,me:me(),map:boom-1,seed,owner:owner(),getPlayers:people,tone,end:bloomResults});return
  }
  ui.arena.startGame({practice,audio,members,arena:ui.map,me:me(),owner:owner(),getPlayers:people,lastSync:()=>ui.connection?.receivedAt,user,tone,end:practice?frame=>{
   ui.running=false;panel('Luyện tập','<p>Hạ '+frame.p.find(p=>p.id===me()).k+' mục tiêu · Không tính điểm</p>'+act('home','Về sảnh','yellow primary'),'result')
  }:results})
 }
 function bloomResults(frame){
  if(ui.stats||!ui.running)return;
  ui.stats=frame;ui.completed=owner()&&!!ui.connection;ui.running=false;
  const {xp,coins}=battleReward('bloom',{id:me()},frame.winner);
  resetMissions();if(!serverRound){user.rounds++;user.xp+=xp;user.coins+=coins}
  earn({play:1});save();tone(frame.winner===me()?'bloomWin':'bloomEnd');
  const won=frame.winner===me(),title=frame.winner<0?'Hòa!':won?'Bạn thắng!':'Hết trận';
  panel(title,'<p>+'+coins+' vàng · +'+xp+' EXP</p><div class="summary">'+frame.p.map(p=>'<span>'+esc(people().find(q=>q.id===p.id)?.name||'Máy '+p.id)+'<b>'+p.hp+' ♥</b></span>').join('')+'</div>'+act('home','Về sảnh','yellow primary'),'result');
  if(ui.connection&&!ui.inflight)app.schedule()
 }
 function results(frame){
  if(ui.stats||!ui.running)return;ui.stats=frame;ui.completed=owner()&&!!ui.connection;ui.running=false;resetMissions();
  const sorted=[...frame.p].sort((a,b)=>b.k-a.k||a.d-b.d),self=sorted.find(p=>p.id===me());if(!self){app.dropRoom();return}
  const {win}=matchReward(serverRound?{...user}:user,sorted,self,!!ui.connection&&sorted.some(p=>p.id!==me()&&!p.bot));
  const {xp,coins:reward}=battleReward('arena',self,win?self.id:-1);
  if(!serverRound){user.rounds++;user.kills+=self.k;user.xp+=xp;user.coins+=reward}
  earn({play:1,kills:self.k});save();tone(win?'arenaWin':'arenaEnd');
  panel(win?'Chiến thắng!':'Kết quả trận đấu','<div class="summary"><span>Hạ gục<b>'+self.k+'</b></span><span>Vàng<b>+'+reward+'</b></span><span>EXP<b>+'+xp+'</b></span></div><div class="stack">'+sorted.map((p,i)=>'<div class="row">'+(i+1)+'. '+face(p.hero)+'<b>'+esc(p.name)+'</b><span>'+p.k+' hạ gục · '+p.d+' lần bị hạ</span></div>').join('')+'</div>'+act('home','Về sảnh','yellow primary'),'result');
  if(ui.connection&&!ui.inflight)app.schedule()
 }
 function pause(){
  if(!ui.running)return;
  ui.paused=owner()&&(!ui.connection||people().length===1);if(ui.paused)ui.match.pauseGame(true);else ui.match.resetInput?.();
  panel(ui.paused?'Tạm dừng':'Trận đang diễn ra',(ui.paused?'':'<p>Trận online vẫn tiếp tục khi mở bảng này.</p>')+act('close','Tiếp tục','yellow primary')+($('#bloomBoard')?act('bloomHelp','Cách chơi Bom Hoa','light primary'):'<p>Chạm bắn nhanh · Giữ tối đa 2 giây rồi thả.'+(matchMedia('(hover:hover)').matches?' Phím R nạp đạn, Shift tăng tốc.':'')+'</p>')+act('sound',(user.sound?emblem(13):ic('mute'))+(user.sound?'Tắt âm thanh':'Bật âm thanh'),'blue primary')+act('quit',ui.connection?'Rời phòng':'Thoát trận','light primary'),'pause')
 }
 function home(){if(ui.connection&&owner()){if(ui.completed||ui.inflight&&ui.connection.phase==='playing'){ui.homeRequested=true;toast('Đang lưu kết quả…');return}app.perform('reset')}else app.goHome()}
 return {checkPayment,launch,pause,home};
}
