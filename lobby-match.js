// A match from start to reward: launch, pause, results and the receipt of the server.
import {emblem} from './farm-art.js?v=5027aef10d0d';
import {battleReward} from './battle-rewards.js?v=5027aef10d0d';
import {matchReward} from './recipes.js?v=5027aef10d0d';
import {drawFaces,face,ic} from './art.js?v=5027aef10d0d';
import {paperRain} from './paper-rain.js?v=5027aef10d0d';

export function lobbyMatch(app){
 const {ui,user,$,modal,closed,resetMissions,earn,save,fmt,esc,act,toast,tone,audio,me,owner,people,cloud,closeMaze,refresh,panel}=app;
 let serverRound=false;
 let receiptTimer;
 // How the match on the screen was started, for Chơi lại.
 let last={boom:0,practice:false};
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
  ui.match?.stopGame();last={boom,practice};
  // A home that waits in the lobby makes room, see nest-kept.js.
  document.dispatchEvent(new Event('placeopen'));
  closeMaze();app.prepareRoomGame();ui.running=true;ui.completed=false;$('#lobby').hidden=true;$('#battle').hidden=false;ui.stats=null;
  clearTimeout(receiptTimer);
  ui.paying=serverRound=!!ui.connection?.settlement&&members.length>1&&!practice;
  ui.match=boom?ui.bloom.bloomGame():ui.arena;
  if(boom){
   ui.match.startGame({members,me:me(),map:boom-1,seed,owner:owner(),getPlayers:people,tone,end:bloomResults});return
  }
  ui.arena.startGame({practice,audio,members,arena:ui.map,me:me(),owner:owner(),getPlayers:people,lastSync:()=>ui.connection?.receivedAt,user,tone,end:practice?frame=>{
   ui.running=false;panel('Luyện tập','<p>Hạ '+frame.p.find(p=>p.id===me()).k+' mục tiêu. Không tính điểm.</p>'+ending(),'result')
  }:results})
 }
 // A guest waits for the host, who plays again or picks another game.
 function ending(){
  const guest=!!ui.connection&&!owner();
  return (guest?'<p class="matchWait">Chủ phòng sẽ chọn chơi lại hoặc trò khác.</p>':'')+'<div class="matchEnd">'+(guest?'':act('again','Chơi lại','yellow primary'))+act('home','Về sảnh',guest?'yellow primary':'light primary')+'</div>'
 }
 // The result of a match, best first, with the player's own line lit. `rows` are
 // {id,name,hero,look,cells}, and `even` says whether two of them stand level.
 function standings(title,pay,heads,rows,even,won){
  let place=1;
  rows.forEach((r,i)=>{if(i&&!even(rows[i-1],r))place=i+1;r.place=place});
  panel(title,'<p class="winPay">'+ic('coin')+'<span>'+pay+'</span></p><table class="matchTable"><thead><tr><th scope="col" aria-label="Hạng"></th><th scope="col">Người chơi</th>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
   rows.map(r=>'<tr'+(r.id===me()?' class="mine"':'')+'><td><i class="place'+r.place+'">'+r.place+'</i></td><td><div>'+face(r.hero)+'<b>'+esc(r.name)+'</b></div></td>'+r.cells.map(c=>'<td>'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table>'+ending(),'result');
  modal.querySelectorAll('.matchTable tbody tr').forEach((line,i)=>drawFaces(line,{[rows[i].hero]:rows[i].look}));
  if(won)paperRain()
 }
 function bloomResults(frame,team){
  if(ui.stats||!ui.running)return;
  ui.stats=frame;ui.completed=owner()&&!!ui.connection;ui.running=false;
  const {xp,coins}=battleReward('bloom',{id:me()},frame.winner);
  resetMissions();user.blooms=(user.blooms||0)+1;if(!serverRound){user.rounds++;user.xp+=xp;user.coins+=coins}
  earn({play:1});save();tone(frame.winner===me()?'bloomWin':'bloomEnd');
  const won=frame.winner===me(),rows=[...frame.p].sort((a,b)=>b.hp-a.hp).map(p=>{
   const {name='Người chơi',hero=0,look}=team.find(q=>q.id===p.id)||{};
   return {id:p.id,name,hero,look,hp:p.hp,cells:[p.hp?'♥ '+p.hp:'Hết tim']}
  });
  standings(frame.winner<0?'Hòa!':won?'Bạn thắng!':esc(rows.find(r=>r.id===frame.winner)?.name||'Đối thủ')+' thắng!','+'+fmt(coins)+' vàng · +'+fmt(xp)+' EXP',['Tim còn'],rows,(a,b)=>a.hp===b.hp,won);
  if(ui.connection&&!ui.inflight)app.schedule()
 }
 function results(frame){
  if(ui.stats||!ui.running)return;ui.stats=frame;ui.completed=owner()&&!!ui.connection;ui.running=false;resetMissions();
  const sorted=[...frame.p].sort((a,b)=>b.k-a.k||a.d-b.d),self=sorted.find(p=>p.id===me());if(!self){app.dropRoom();return}
  const {win}=matchReward(serverRound?{...user}:user,sorted,self,!!ui.connection&&sorted.some(p=>p.id!==me()&&!p.bot));
  const {xp,coins:reward}=battleReward('arena',self,win?self.id:-1);
  if(!serverRound){user.rounds++;user.kills+=self.k;user.xp+=xp;user.coins+=reward}
  earn({play:1,duel:1,kills:self.k});save();tone(win?'arenaWin':'arenaEnd');
  const level=(a,b)=>a.k===b.k&&a.d===b.d,[top,next]=sorted,tie=!top.k||!!next&&level(top,next);
  standings(win?'Bạn thắng!':tie?'Hòa!':esc(top.name)+' thắng!','+'+fmt(reward)+' vàng · +'+fmt(xp)+' EXP',['Hạ gục','Bị hạ'],sorted.map(p=>({id:p.id,name:p.name,hero:p.hero,look:p.look,k:p.k,d:p.d,cells:[p.k,p.d]})),level,win);
  if(ui.connection&&!ui.inflight)app.schedule()
 }
 function pause(){
  if(!ui.running)return;
  ui.paused=owner()&&(!ui.connection||people().length===1);if(ui.paused)ui.match.pauseGame(true);else ui.match.resetInput?.();
  panel(ui.paused?'Tạm dừng':'Trận đang diễn ra','<div class="pauseMenu">'+(ui.paused?'':'<p>Trận online vẫn tiếp tục khi mở bảng này.</p>')+act('close','Tiếp tục','yellow primary')+($('#bloomBoard')?act('bloomHelp','Cách chơi Bom Hoa','light primary'):'<p>Chạm bắn nhanh · Giữ tối đa 2 giây rồi thả.'+(matchMedia('(hover:hover)').matches?' Phím R nạp đạn, Shift tăng tốc.':'')+'</p>')+act('sound',(user.sound?emblem(13):ic('mute'))+(user.sound?'Tắt âm thanh':'Bật âm thanh'),'light primary')+act('quit',ui.connection?'Rời phòng':'Về sảnh','light primary')+'</div>','pause')
 }
 // The host's last frame has to reach the server before the room opens again.
 function saving(next){
  if(!ui.completed&&!(ui.inflight&&ui.connection.phase==='playing'))return false;
  ui.afterSave=next;toast('Đang lưu kết quả…');return true
 }
 function home(){
  if(!ui.connection||!owner())app.goHome();
  else if(!saving(home))app.perform('reset')
 }
 // The same match once more, on the same map.
 async function again(){
  const {boom,practice}=last,seed=boom?ui.bloom.newSeed():undefined;
  if(closed(boom?'bloom':'map'))return;
  if(!ui.connection){app.goHome();launch(people(),boom,seed,practice);return}
  if(!owner()||saving(again))return;
  await app.perform('reset');
  if(ui.connection?.phase==='lobby'&&!ui.running)app.perform('start',boom?{boom,seed}:{})
 }
 return {checkPayment,launch,pause,home,again};
}
