// Nhà đẹp: the heart a guest leaves behind, and the board of the week.
import {levels} from './nest-data.js?v=529a18f37c04';
import {hearts} from './nest-hearts.js?v=529a18f37c04';
import {icon,money,sheet} from './nest-view.js?v=529a18f37c04';
import {symbol} from './symbols.js?v=529a18f37c04';

const tabs=last=>'<div class="nsTabs nsKinds" role="group" aria-label="Tuần">'+[['','Tuần này'],['1','Tuần trước']].map(([k,t])=>'<button data-beauty="'+k+'" aria-pressed="'+(k===(last?'1':''))+'">'+t+'</button>').join('')+'</div>';
const tim=n=>'<span class="nsTim" aria-label="'+n+' tim">'+icon('heart')+money(n)+'</span>';
const row=(h,i,here)=>'<li'+(h.me?' class="me"':'')+'><b class="nsPlace p'+(i+1)+'">'+(i+1)+'</b><i class="nsWho">'+symbol(h.hero===1?'boy':'girl')+'</i><p><b>'+h.name+'</b><small>'+(levels[h.level-1]?.name||'Nhà cấp '+h.level)+(h.given?' · Đã thả tim':'')+'</small></p>'+tim(h.n)+
 (h.me?'<em>Nhà bạn</em>':here===h.id?'<em>Ở đây</em>':'<button data-friend="'+h.id+'" aria-label="Ghé nhà '+h.name+'">Ghé</button>')+'</li>';
export function beautySheet(board,last,here){
 const homes=board?.homes,mine=board?.mine,days=board?.days;
 if(!board)return sheet('Nhà đẹp',tabs(last)+'<p class="nsNote">Đang xem bảng…</p>');
 return sheet('Nhà đẹp',tabs(last)+
  '<p class="nsMine">'+icon('trophy')+'<span>'+(mine?'<b>Nhà bạn hạng '+money(mine.rank)+'</b>'+money(mine.n)+' tim '+(last?'tuần trước':'tuần này'):'<b>Nhà bạn chưa có tim '+(last?'tuần trước':'tuần này')+'</b>'+(last?'Tuần này còn '+days+' ngày.':'Rủ bạn bè sang chơi và thả tim nhé.'))+'</span></p>'+
  (homes.length?'<ol class="nsFriends nsBeauty">'+homes.map((h,i)=>row(h,i,here)).join('')+'</ol>':'<p class="nsNote">'+(last?'Tuần trước chưa có nhà nào nhận tim.':'Chưa có nhà nào nhận tim. Ghé nhà bạn bè và thả tim đầu tiên nhé.')+'</p>')+
  '<p class="nsNote">Ghé nhà ai đẹp thì thả tim, mỗi nhà một tim một tuần, tối đa '+hearts.daily+' tim một ngày. '+(last?'':'Còn '+days+' ngày, sáng thứ Hai đếm lại từ đầu.')+' Ba nhà đứng đầu đeo cúp trên bảng tên suốt tuần sau.'+'</p>')
}

export function nestBeauty(app){
 const {ui,visit,offline,tone,toast,esc,box,openSheet,shut,visitor}=app;
 let turn=0,busy=false;
 // How many hearts the home on screen has, asked once on every arrival.
 async function askHearts(){
  const {id}=ui.ctx;ui.love=null;
  if(app.mine()&&ui.medal===undefined&&visit&&!offline){
   ui.medal=0;const cup=await visit({garden:'medal'}).catch(()=>null);
   if(cup?.medal&&ui.alive){ui.medal=cup.medal;app.bar()}return
  }
  if(ui.ctx.kind!=='guest'||!visit||offline)return;
  const got=await visit({garden:'hearts',target:id}).catch(()=>null);
  if(!got||!ui.alive||ui.ctx.id!==id)return;
  ui.love={...got,id};visitor();if(got.medal)app.bar()
 }
 async function love(){
  const {id,name}=ui.ctx;if(busy||ui.love?.id!==id)return;
  busy=true;
  try{
   const got=await visit({garden:'heart',target:id});if(!ui.alive)return;
   if(ui.ctx.id===id){shower();ui.love={...got,id};visitor()}
   tone('reward');toast('Đã thả tim cho nhà '+name+'. Tuần này nhà có '+money(got.n)+' tim.')
  }catch(e){if(ui.alive){tone('error');toast(e.message||'Chưa thả được tim. Thử lại nhé.')}}
  finally{busy=false}
 }
 // Hearts rise from the button that was touched.
 function shower(){
  const from=box.querySelector('.nsVisitor').getBoundingClientRect(),at=box.getBoundingClientRect(),el=document.createElement('div');
  el.className='nsShower';el.setAttribute('aria-hidden','true');
  el.style.left=from.left-at.left+from.width/2+'px';el.style.top=from.top-at.top+'px';
  el.innerHTML=Array.from({length:12},(_,i)=>'<i style="--x:'+Math.round((i-5.5)*17+Math.random()*12)+'px;--y:'+Math.round(-110-Math.random()*130)+'px;--s:'+(.7+Math.random()*.9).toFixed(2)+';--d:'+Math.round(Math.random()*350)+'ms">'+icon('heart')+'</i>').join('');
  box.append(el);setTimeout(()=>el.remove(),2300)
 }
 async function openBeauty(last=false){
  if(!visit||offline){toast('Vào mạng để xem nhà đẹp nhé.');return}
  const mine=++turn;openSheet('beauty',beautySheet(null,last));
  try{
   const board=await visit({garden:'beauty',last});
   if(mine!==turn||!ui.alive||ui.sheetName!=='beauty')return;
   for(const h of board.homes)h.name=esc(h.name);
   openSheet('beauty',beautySheet(board,last,ui.ctx.id))
  }catch(e){if(mine===turn&&ui.alive&&ui.sheetName==='beauty'){shut();toast(e.message||'Chưa tải được bảng. Thử lại nhé.')}}
 }
 return {askHearts,love,openBeauty};
}
