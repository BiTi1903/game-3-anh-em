import {deal,playCards,suggest,validPlay} from './tien-len.js?v=4099cc9392dd';
import {request} from './duels.js?v=4099cc9392dd';

const label=id=>['3','4','5','6','7','8','9','10','J','Q','K','A','2'][id>>2]+'♠♣♦♥'[id%4];
const button=(key,title,style='light')=>'<button class="'+style+'" data-table="'+key+'">'+title+'</button>';
function fan(cards,hand=false){
 return '<div class="fan" style="--size:'+cards.length+'">'+cards.map(n=>{
  const text=label(n);
  return '<button class="playingCard '+(n%4>1?'redCard':'')+'" '+(hand?'data-card="'+n+'" aria-pressed="false"':'disabled')+'><b>'+text.slice(0,-1)+'</b><span>'+text.slice(-1)+'</span><i>'+text.slice(-1)+'</i></button>'
 }).join('')+'</div>'
}
export function openTable({root,name,offline,esc,tone,toast,copy,onBack,joinCode,tableChanged,invite}){
 let g,local,selected=[],timer,countdown,inflight=false,pending,closed=false,offset=0,closing=false;
 const draw=body=>{
  root.innerHTML='<div class="felt"><header>'+button('exit','‹ Trò chơi')+'<strong>Tiến lên</strong>'+(g?.code?button('copy',g.code):'<small>Miền Nam</small>')+'</header>'+body+'</div>'
 };
 function menu(){
  draw('<section class="cardMenu"><div class="showDeck">♠ <em>♥ ♦</em> ♣</div><h2>Tiến lên miền Nam</h2>'+
   button('solo','Chơi với 3 máy','yellow')+(offline?'':button('create','Tạo bàn PvP · 2–4 người','blue')+
   '<div class="joinCards"><input aria-label="Mã bàn" placeholder="Mã bàn" maxlength="6">'+button('join','Vào bàn')+'</div>')+
   '<details><summary>Luật bàn</summary><p>13 lá mỗi người. Lá nhỏ nhất đã chia đi trước. Thứ tự 3 đến 2, bích ♠, chuồn ♣, rô ♦, cơ ♥. Đánh lẻ, đôi, sám, tứ quý, sảnh từ 3 lá hoặc từ 3 đôi thông. Sảnh và đôi thông không chứa 2.</p><p>Chặn bằng bộ cùng loại, cùng độ dài, lớn hơn. Ba đôi thông chặt một heo. Tứ quý chặt một hoặc đôi heo và ba đôi thông. Từ bốn đôi thông chặt được cả tứ quý. Chỉ chặt đúng lượt. Bỏ lượt thì đợi vòng mới. Hết bài trước là thắng.</p><p>PvP có 30 giây mỗi lượt, hết giờ tự bỏ hoặc đánh lá nhỏ nhất khi mở vòng. Rời bàn sẽ kết thúc ván.</p></details></section>')
 }
 function actions(){
  for(const el of root.querySelectorAll('[data-card]'))el.setAttribute('aria-pressed',String(selected.includes(+el.dataset.card)));
  const own=g.me===g.turn;
  for(const k of ['move','hint','pass']){
   const b=root.querySelector('[data-table='+k+']');
   if(b)b.disabled=!own||inflight||closing||(k==='move'&&(!selected.length||!validPlay(g,g.hand,selected)))||(k==='pass'&&!g.table)
  }
 }
 function seconds(){
  const clock=root.querySelector('.cardClock');
  if(clock){
   const left=Math.max(0,Math.ceil((g.until-Date.now()-offset)/1000));
   clock.textContent=left+'s';clock.style.setProperty('--turn',Math.min(360,12*left)+'deg');
   clock.classList.toggle('urgent',left<=5)
  }
 }
 function render(){
  const {playing,me,players,turn,table,winner,passed,first,code,hand}=g;
  const ended=winner!=null;
  const seats=players.map((p,i)=>'<div class="'+(i===turn&&!ended?'acting':'')+'"><i class="seatBadge">'+esc(Array.from(p.name)[0]||'•')+'</i><b>'+esc(p.name)+'</b><small>'+(me===i?'Bạn · ':'')+(playing?(passed.includes(i)?'Đã bỏ':p.count+' lá'):i===0?'Chủ bàn':'Sẵn sàng')+'</small></div>');
  const own=seats.splice(me,1)[0];
  const go=me===0&&players.length>1?button('start',ended?'Ván mới':'Chia bài','yellow'):'<span>'+(players.length===1?'Đang đợi bạn…':'Đợi chủ bàn chia bài')+'</span>';
  const status=turn===me?'Lượt của bạn':'Lượt '+esc(players[turn]?.name||'');
  const note=first!=null?'Mở bằng '+label(first):table?esc(players[g.leader].name)+' · '+table.type:'Vòng mới';
  const center=!playing?'<b>Mã bàn '+code+'</b>'+(players.length<4?button('invite','Mời bạn','blue'):'<small>Đã đủ người</small>'):ended?'<b>🏆 '+(me===winner?'Bạn thắng!':esc(players[winner].name)+' thắng!')+'</b>':
   '<strong>'+status+(code?' <span class="cardClock"></span>':'')+'</strong><small>'+note+'</small>';
  draw('<div class="seats">'+seats.join('')+'</div><div class="trick">'+center+(table?fan(table.cards):'')+'</div><div class="yourHand"><div class="seats ownSeat">'+own+'</div>'+(playing?fan(hand,true):'')+'</div><footer>'+
   (closing?'<span>Rời bàn?</span>'+button('cancel','Ở lại')+button('leave','Rời','yellow'):!playing||ended?go:
    button('hint','Gợi ý')+button('pass','Bỏ lượt')+button('move','Đánh','yellow'))+'</footer>');
  seconds();actions()
 }
 function solo(){
  local=deal([name,'Bơ','Mây','Nấm'].map(name=>({name})));step()
 }
 function step(){
  g={...local,me:0,hand:local.hands[0],playing:true,players:local.players.map((p,i)=>({...p,count:local.hands[i].length}))};
  selected=[];render();
  if(g.winner!=null){tone('cardWin');return}
  if(g.turn)timer=setTimeout(()=>{
   playCards(local,g.turn,suggest(local,local.hands[g.turn]));step()
  },820)
 }
 async function send(op,extra={}){
  if(closed||local)return;
  if(inflight){
   if(op!=='poll'&&g&&!pending)pending={op,extra,seq:g.seq};
   return
  }
  inflight=true;clearTimeout(timer);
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
    selected=selected.filter(c=>g.hand.includes(c));
    if(g.me===g.turn&&previous?.turn!==g.me)tone(650,.1,890);
    if(previous?.playing&&!g.playing)toast('Có người rời bàn. Hãy chia lại bài.');
    render()
   }
  }catch(e){
   if(closed)return;
   toast(e.message||'Không kết nối được bàn.');
   if(g&&[403,404].includes(e.status)){quit();return}
  }finally{
   inflight=false;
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
  if(closing){closing=false;render();return}
  quit()
 }
 root.onclick=e=>{
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  const k=b.dataset.table;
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
  }else if(k==='hint'){
   selected=suggest(g,g.hand);
   if(!selected.length)toast('Không chặn được. Hãy bỏ lượt.');
   actions()
  }else if(k==='move'||k==='pass'){
   const cards=k==='move'?selected:[];
   if(local){if(playCards(local,0,cards))step()}else send('move',{cards})
  }
 };
 menu();if(joinCode)send('join',{code:joinCode});countdown=setInterval(seconds,500);
 return {stop,back,roomInfo:()=>g?.code?{kind:'tienlen',code:g.code,locked:g.playing,full:g.players.length>=4,members:g.players.map(p=>p.name)}:null}
}
