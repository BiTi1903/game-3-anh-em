import {turnMs,showClock} from './turn-clock.js?v=1c9ee566f723';
import {tableExp} from './experience.js?v=1c9ee566f723';
import {deal,playCards,suggest,validPlay,combination,expireTurn} from './tien-len.js?v=1c9ee566f723';
import {request} from './duels.js?v=1c9ee566f723';
import {kickButton,sure} from './kick.js?v=1c9ee566f723';
import {wayOut} from './art.js?v=1c9ee566f723';

const label=id=>['3','4','5','6','7','8','9','10','J','Q','K','A','2'][id>>2]+'♠♣♦♥'[id%4];
const button=(key,title,style='light')=>'<button class="'+style+'" data-table="'+key+'">'+title+'</button>';
function fan(cards,hand=false){
 return '<div class="fan" style="--size:'+cards.length+'">'+cards.map(n=>{
  const text=label(n);
  return '<button class="playingCard '+(n%4>1?'redCard':'')+'" '+(hand?'data-card="'+n+'" aria-pressed="false"':'disabled')+'><b>'+text.slice(0,-1)+'</b><span>'+text.slice(-1)+'</span><i>'+text.slice(-1)+'</i></button>'
 }).join('')+'</div>'
}
export function openTable({root,user,save,name,offline,esc,tone,toast,copy,onBack,joinCode,tableChanged,invite}){
 let g,local,hint=[],selected=[],timer,countdown,submitting=false,inflight=false,pending,closed=false,offset=0,closing=false,heldAt=0;
 const draw=body=>{
  root.innerHTML='<div class="felt"><header>'+button('exit',wayOut('Chọn trò'))+'<strong>Tiến lên</strong>'+(g?.code?button('copy',g.code):'<small>Miền Nam</small>')+'</header>'+body+'</div>'
 };
 function menu(){
  draw('<section class="cardMenu"><div class="showDeck" aria-hidden="true">'+fan([28,33,38,43,51])+'</div><h2>Tiến lên miền Nam</h2>'+
   button('solo','Chơi với 3 máy','yellow')+(offline?'':button('create','Tạo bàn PvP · 2–4 người','blue')+
   '<div class="joinCards"><input aria-label="Mã bàn" placeholder="Mã bàn" maxlength="6">'+button('join','Vào bàn')+'</div>')+
   '<details><summary>Luật bàn</summary><p>13 lá mỗi người. Lá nhỏ nhất đã chia đi trước. Thứ tự 3 đến 2, bích ♠, chuồn ♣, rô ♦, cơ ♥. Đánh lẻ, đôi, sám, tứ quý, sảnh từ 3 lá hoặc từ 3 đôi thông. Sảnh và đôi thông không chứa 2.</p><p>Chặn bằng bộ cùng loại, cùng độ dài, lớn hơn. Ba đôi thông chặt một heo. Tứ quý chặt một hoặc đôi heo và ba đôi thông. Từ bốn đôi thông chặt được cả tứ quý. Chỉ chặt đúng lượt. Bỏ lượt thì đợi vòng mới. Chơi tới khi xếp hạng đủ cả bàn. Nếu người vừa hết bài giữ cái, người kế tiếp còn bài mở vòng.</p><p>Viền xanh là bộ đề xuất, bấm Đánh để dùng hoặc tự chọn lá. Không có bộ chặn sẽ tự bỏ. Mỗi lượt 20 giây, hết giờ tự bỏ hoặc đánh lá nhỏ nhất khi mở vòng. Rời khi còn bài sẽ kết thúc ván.</p></details></section>')
 }
 function actions(){
  const own=g.playing&&g.winner==null&&g.me===g.turn;
  const cards=selected.length?selected:hint;
  for(const el of root.querySelectorAll('[data-card]')){
   const id=+el.dataset.card;
   el.setAttribute('aria-pressed',String(selected.includes(id)));
   const lit=own&&!selected.length&&hint.includes(id);
   el.classList.toggle('suggested',lit);
   el.setAttribute('aria-label',label(id)+(lit?' · Đề xuất':''))
  }
  const move=root.querySelector('[data-table=move]'),pass=root.querySelector('[data-table=pass]');
  if(!move)return;
  const valid=own&&cards.length&&validPlay(g,g.hand,cards);
  const note=root.querySelector('.trick .playNote');
  if(note){
   note.dataset.note??=note.textContent;
   let message=note.dataset.note;
   if(own&&selected.length&&!valid){
    if(g.first!=null&&!selected.includes(g.first))message='Cần có '+label(g.first);
    else message=combination(selected)?'Chưa chặn được':'Bộ chưa hợp lệ'
   }
   if(note.textContent!==message)note.textContent=message
  }
  const text=valid?'Đánh · '+combination(cards).type:'Đánh';
  if(move.textContent!==text)move.textContent=text;
  move.disabled=!valid||submitting||!!pending;
  pass.disabled=!own||!g.table||submitting||!!pending
 }
 function seconds(){
  const clock=root.querySelector('.cardClock');
  if(!clock||local&&closing||!showClock(clock,g.until-offset))return;
  if(local){clearTimeout(timer);expireTurn(local);step()}
  else if(!inflight)send('poll')
 }
 function notice(){
  const last=g.last;
  if(!last)return '';
  const who=i=>i===g.me?'Bạn':g.players[i].name;
  const rank=g.order?.indexOf(last.seat)??-1;
  const messages=[];
  if(last.timed)messages.push(who(last.seat)+' hết giờ'+(last.played?' · Tự đánh':' · Tự bỏ'));
  else if(!last.played)messages.push(who(last.seat)+' bỏ lượt');
  if(rank>=0)messages.push(who(last.seat)+' về hạng '+(rank+1));
  if(last.skipped.length)messages.push(last.skipped.includes(g.me)?'Bạn không chặn được · Tự bỏ':
   (last.skipped.length===1?who(last.skipped[0]):last.skipped.length+' người')+' tự bỏ · Không chặn được');
  return messages.join('  •  ')
 }
 function render(fresh=false){
  const {playing,me,players,turn,table,winner,passed,first,code,hand,order=[],last}=g;
  const ended=winner!=null;
  if(fresh){
   hint=playing&&!ended&&me===turn?suggest(g,hand):[];
   if(playing&&last?.played&&last.seat!==me)tone('cardDrop');
   if(ended)tone('cardWin')
  }
  const seats=players.map((p,i)=>{
   const rank=order.indexOf(i);
   const detail=!playing?(i===0?'Chủ bàn':'Sẵn sàng'):rank>=0?'Hạng '+(rank+1):passed.includes(i)?'Đã bỏ':p.count+' lá';
   return '<div class="'+(i===turn&&!ended?'acting':rank>=0?'placed':'')+'"><i class="seatBadge">'+esc(Array.from(p.name)[0]||'•')+'</i><b>'+esc(p.name)+'</b><small>'+(me===i?'Bạn · ':'')+detail+'</small>'+
    (code&&me===g.host&&i!==me&&(!playing||ended)?kickButton('data-table="kick" data-seat="'+i+'"',esc(p.name)):'')+'</div>'
  });
  const own=seats.splice(me,1)[0];
  const go=me===(g.host??0)&&players.length>1?button('start',ended?'Chơi lại':'Chia bài','yellow'):'<span>'+(players.length===1?'Đang đợi bạn…':'Đợi chủ bàn chia bài')+'</span>';
  const status=turn===me?'Lượt của bạn':'Lượt '+esc(players[turn]?.name||'');
  const note=first!=null?'Mở bằng '+label(first):table?esc(players[g.leader].name)+' · '+table.type:'Vòng mới';
  const ranks=order.map((i,k)=>'<li><b>'+(k+1)+'</b> '+(i===me?'Bạn':esc(players[i].name))+'</li>').join('');
  const center=!playing?'<b>Mã bàn '+code+'</b>'+(players.length<4?button('invite','Mời bạn','blue'):'<small>Đã đủ người</small>'):ended?
   '<strong>🏆 '+(me===winner?'Bạn thắng!':esc(players[winner].name)+' thắng!')+'</strong><ol class="podium">'+ranks+'</ol>':
   '<strong>'+status+' <span class="cardClock"></span></strong><small class="playNote" aria-live="polite">'+note+'</small>';
  const shown=table||last?.cleared;
  const from=(last?.seat-me+players.length)%players.length;
  const slide=fresh&&last?.played?' fly seat'+from:'';
  const message=playing&&!ended?notice():'';
  draw('<div class="seats">'+seats.join('')+'</div><div class="trick'+slide+'">'+center+
   (shown&&!ended?'<div class="laid'+(table?'':' cleared')+'">'+fan(shown.cards)+'</div>':'')+
   (message?'<small class="passNote" role="status">'+esc(message)+'</small>':'')+'</div><div class="yourHand">'+
   (!ended?'<div class="seats ownSeat">'+own+'</div>':'')+(playing&&!ended&&hand.length?fan(hand,true):'')+'</div><footer>'+
   (closing?'<span>'+(local?'Rời ván đang chơi?':'Rời bàn?')+'</span>'+button('cancel','Ở lại')+button('leave','Rời','yellow'):!playing||ended?go:
    order.includes(me)?'<span>Hạng '+(order.indexOf(me)+1)+' · Đang xem</span>':
    button('pass','Bỏ lượt')+button('move','Đánh','yellow'))+'</footer>');
  actions();seconds()
 }
 function solo(){
  local=deal([name,...['Bơ','Mây','Nấm','Mít'].filter(n=>n!==name).slice(0,3)].map(name=>({name})));step()
 }
 function step(){
  g={...local,until:Date.now()+turnMs,me:0,hand:local.hands[0],playing:true,players:local.players.map((p,i)=>({...p,count:local.hands[i].length}))};
  selected=[];render(true);
  if(g.winner!=null){tableExp(user,save,g.winner===0,toast);return}
  think()
 }
 function think(){
  if(g.turn)timer=setTimeout(()=>{
   playCards(local,g.turn,suggest(local,local.hands[g.turn]));step()
  },local.last?.skipped.length?1550:980)
 }
 async function send(op,extra={}){
  if(closed||local)return;
  if(inflight){
   if(op!=='poll'&&g&&!pending)pending={op,extra,seq:g.seq};
   return
  }
  inflight=true;submitting=op==='move';if(submitting)actions();clearTimeout(timer);
  const previous=g;
  try{
   const state=await request({op,kind:'tienlen',delta:true,code:g?.code,seq:g?.seq,...extra});
   if(closed){
    if(!g&&state.code)request({op:'leave',kind:'tienlen',code:state.code}).catch(()=>{});
    return
   }
   if(state.left){quit();return}
   offset=state.now-Date.now();
   if(!g||g.seq!==state.seq){
    g=state;
    if(!previous||previous.players.length!==g.players.length||g.playing!==previous.playing)tableChanged();
    selected=previous?.playing&&previous.winner==null&&previous.turn!==g.me?selected.filter(c=>g.hand.includes(c)):[];
    if(g.me===g.turn&&previous?.turn!==g.me)tone('fx:ready');
    if(previous?.playing&&previous.winner==null&&g.winner!=null)tableExp(user,save,g.winner===g.me,toast);
    if(previous?.playing&&!g.playing)toast('Có người rời bàn. Hãy chia lại bài.');
    render(true)
   }
  }catch(e){
   if(closed)return;
   // The list of games opens over anything said before it.
   if(g&&[403,404].includes(e.status))quit();
   toast(e.message||'Không kết nối được bàn.');
   if(closed)return
  }finally{
   inflight=submitting=false;
   if(!closed&&g&&!local){
    const queued=pending;pending=null;
    actions();
    if(queued?.seq===g.seq)send(queued.op,queued.extra);
    else timer=setTimeout(()=>send('poll'),document.hidden?5000:g.playing?(g.me===g.turn?2300:1150):1700)
   }
  }
 }
 function quit(){
  stop();onBack()
 }
 function stop(){
  if(closed)return;
  closed=true;clearInterval(countdown);clearTimeout(timer);
  root.onclick=null;root.replaceChildren();
  if(g?.code)request({kind:'tienlen',op:'leave',code:g.code}).catch(()=>{})
 }
 function back(){
  if(g?.code&&!closing){closing=true;render();return}
  // The round against the machines stands still while the question is up.
  if(local&&g.winner==null&&!closing){closing=true;clearTimeout(timer);heldAt=Date.now();render();return}
  if(closing){
   closing=false;if(local)g.until+=Date.now()-heldAt;
   render();if(local)think();return
  }
  quit()
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const k=b.dataset.table;
  if(k==='kick'){
   const seat=+b.dataset.seat,who=g.players[seat].name;
   tone('leave');if(sure(b))send('kick',{seat,who});return
  }
  if(k)tone(k==='move'?'cardDrop':k==='solo'||k==='start'?'shuffle':k);
  if(k==='exit'||k==='cancel'){back();return}
  if(k==='leave'){quit();return}
  if(k==='invite'){invite();return}
  if(k==='copy'){copy(g.code);return}
  if(!g&&inflight)return;
  if(k==='solo'||k==='start'&&local){solo();return}
  if(k==='create'||k==='start'){send(k);return}
  if(k==='join'){send('join',{code:root.querySelector('input').value});return}
  if(!g?.playing||g.winner!=null||closing)return;
  if(b.hasAttribute('data-card')){
   const c=+b.dataset.card;
   selected=selected.includes(c)?selected.filter(n=>n!==c):[...selected,c];
   tone('cardPick',c);actions()
  }else if(k==='move'||k==='pass'){
   if(g.turn!==g.me||Date.now()+offset>=g.until){seconds();return}
   const cards=k==='move'?(selected.length?selected:hint):[];
   if(local){if(playCards(local,0,cards))step()}else send('move',{cards})
  }
 };
 menu();if(joinCode)send('join',{code:joinCode});countdown=setInterval(seconds,250);
 return {stop,back,roomInfo:()=>g?.code?{kind:'tienlen',code:g.code,locked:g.playing,full:g.players.length>=4,members:g.players.filter(p=>!p.left).map(p=>p.name)}:null}
}
