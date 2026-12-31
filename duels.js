import {turnMs} from './turn-clock.js?v=163d41939a02';
import {tableExp} from './experience.js?v=163d41939a02';
import {portrait3d} from './doll.js?v=163d41939a02';
import {roomHeaders,offline} from './profile.js?v=163d41939a02';
import {side,winningLine} from './caro.js?v=163d41939a02';
import {mazeLevels} from './arena-config.js?v=163d41939a02';
import {aquarium} from './aquarium.js?v=163d41939a02';
import {petLevel} from './farm.js?v=163d41939a02';
import {places} from './places.js?v=163d41939a02';
import {money,seconds} from './format.js?v=163d41939a02';
import {kickButton,sure} from './kick.js?v=163d41939a02';
import {wayOut} from './art.js?v=163d41939a02';
import {featureOf,isOpen,lockText,openLevel} from './journey.js?v=163d41939a02';
import {isShut} from './site.js?v=163d41939a02';
const title={pool:'Bida',caro:'Cờ caro',maze:'Đua mê cung',arena:'Đấu súng Pixel',bloom:'Bom Hoa',color:'Tìm màu',mazeSolo:'Mê cung một mình',guard:'Vườn Hộ Vệ',all:'Tổng PvP',...places};
// The ranking window has two boards. Each keeps its own row of tabs.
const gameTabs=['all','pool','caro','bloom','arena','maze','color','mazeSolo','guard'],islandTabs=['farm','pets','fish'];
// Solo games rank by stages cleared, then by time.
// Where a player without a place on a board goes to earn one.
const entrance={all:['modes','Chọn trò'],pool:['pool','Chơi Bida'],caro:['caro','Chơi Caro'],bloom:['bloom','Chơi Bom Hoa'],arena:['map','Vào Đấu súng'],
 maze:['maze','Vào Mê cung'],mazeSolo:['maze','Vào Mê cung'],color:['colorFind','Chơi Tìm màu'],guard:['greenhouse','Vào vườn'],
 farm:['farm','Đến đảo'],pets:['pets','Đến đảo'],fish:['fish','Đến đảo']};
const stageUnit={color:'màn',mazeSolo:'màn',guard:'đợt'};
const islandBoards={
 farm:{value:r=>money(r.score)+' điểm',stats:r=>money(r.extra)+' đơn',note:'Xếp theo điểm vườn. Bằng nhau xét số đơn đã giao.'},
 pets:{value:r=>r.score+' Pet',stats:r=>'Tổng cấp '+r.extra,note:'Xếp theo số Pet đã có. Bằng nhau xét tổng cấp Pet.'},
 fish:{value:r=>r.score+' loài',stats:r=>'Bể cấp '+r.extra,note:'Xếp theo số loài cá đã gặp. Bằng nhau xét cấp bể.'}
};
const $=s=>document.querySelector(s);
const button=(k,t,cl='light',v='')=>'<button class="'+cl+'" data-pvp="'+k+'" data-val="'+v+'">'+t+'</button>';
const fmtSec=s=>s>0?seconds(+s):'--';
export async function request(data){
 const r=await fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/duel',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{...roomHeaders('duel'),'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(10000)});
 const ans=await r.json();
 if(!r.ok)throw Object.assign(new Error(ans.error),{status:r.status});
 return ans
}
export function bootDuels({user,save,panel,close,tone,toast,esc,inviteOnline,busy}){
 const stage=$('#duels'),lobby=$('#lobby');
 let round,timer,countdown,joined=false,shift=0,previous='',working=false,pending,searching=false;
 let blockBoth=false,selected=null,submitting=false;
 function room(code=''){
  if(busy()){toast('Rời phòng hiện tại trước nhé.');return}
  panel(title.caro+' · 1 đấu 1','<div class="duelMenu"><div class="caroRules" role="group" aria-label="Luật thắng">'+
   ['Tự do','Chặn 2 đầu'].map((label,i)=>'<button data-pvp="rule" data-val="'+i+'" aria-pressed="'+(!!i===blockBoth)+'">'+label+'</button>').join('')+
   '</div><small id="caroHelp">'+ruleText()+'</small>'+
  (offline?'':button('find','Tìm đối thủ','yellow')+button('create','Tạo phòng riêng')+'<div><input id="duelPin" placeholder="Mã phòng" aria-label="Mã phòng" maxlength="6" autocapitalize="characters" value="'+esc(code)+'">'+button('join','Vào','blue')+'</div>')+
  button('local','Hai người một máy')+'</div>','duels')
 }
 function ruleText(){
  return blockBoth?'5+ quân thẳng hàng, không bị chặn cả hai đầu.':'5+ quân thẳng hàng là thắng.'
 }
 function selfStageRow(k){
  if(k!=='mazeSolo'){
   const st=user[k+'Best']||0,tm=user[k+'BestTime']||0;
   return st?[{rank:1,name:user.name||'Bạn',stages:st,time:tm,me:true}]:[]
  }
  const solos=Object.entries(user.gardenTimes||{}).filter(([k])=>/^solo\d+$/.test(k)).map(([,v])=>v).filter(v=>Number.isFinite(v)&&v>0);
  const st=Math.min(mazeLevels.length,user.mazeStages||solos.length);
  const tm=user.mazeBestTime||(solos.length?Math.round((solos.reduce((a,b)=>a+b,0)/1000)*10)/10:0);
  return st?[{rank:1,name:user.name||'Bạn',stages:st,time:tm,me:true}]:[]
 }
 // The same figures the server ranks, for a game kept on this device.
 function selfIslandRow(k){
  if(!user.islandSeason)return [];
  const f=user.farm,t=aquarium(user.aquarium),pets=f?.hatched||[];
  const [score,extra]=k==='farm'?[f?.harvests||0,f?.delivered||0]:
   k==='pets'?[pets.length,pets.reduce((sum,id)=>sum+petLevel(user,id),0)]:
   [t.seen.length,t.rank+1];
  return score?[{rank:1,name:user.name||'Bạn',score,extra,me:true}]:[]
 }
 const scopeBar=island=>'<div class="rankScope" role="group" aria-label="Loại bảng xếp hạng">'+
  [['Xếp hạng trò',offline?'caro':'all',!island],['Xếp hạng đảo','farm',island]].map(([t,k,on])=>
   '<button data-pvp="rank" data-val="'+k+'" aria-pressed="'+on+'">'+t+'</button>').join('')+(offline?'':'<button data-act="fame" aria-pressed="false">Danh Vọng</button>')+'</div>';
 // The board on screen stays until the next one has arrived, so a tap on a
 // filter changes the rows and nothing else. A board seen before shows at once.
 const boards=new Map();
 let ranking=0;
 function rankPage(kind,tabs,board,note){
  const buttons=tabs.map(k=>button('rank',title[k],k===kind?'blue':'light',k)).join('');
  const old=$('#modal[open] #rankSelf');
  if(!old){
   panel('Bảng xếp hạng',scopeBar(!!board)+'<div id="rankSelf" role="status">Đang tải…</div><div id="rankTry" hidden></div><div class="rankTabs'+(board?'':' many')+'">'+buttons+
    '</div><small id="rankNote">'+note+'</small><section id="rankRows"></section><button class="light" id="rankMore" hidden>Xem thêm</button>','ranks');return
  }
  const strip=$('.rankTabs'),known=[...strip.children].map(b=>b.dataset.val).join();
  if(known===tabs.join())for(const b of strip.children)b.className=b.dataset.val===kind?'blue':'light';
  else{strip.className='rankTabs'+(board?'':' many');strip.innerHTML=buttons}
  strip.querySelector('.blue')?.scrollIntoView({block:'nearest',inline:'center'});
  for(const b of document.querySelectorAll('.rankScope [data-val]'))b.setAttribute('aria-pressed',String((b.dataset.val==='farm')===!!board));
  $('#rankNote').textContent=note;$('#rankTry').hidden=true
 }
 async function rank(kind='all'){
  const turn=++ranking;
  const board=islandBoards[kind];
  const unit=stageUnit[kind],stageMode=!!unit;
  if(offline&&board){
   const row=selfIslandRow(kind)[0];
   panel('Xếp hạng trên máy này',scopeBar(true)+'<div class="rankTabs">'+islandTabs.map(k=>button('rank',title[k],k===kind?'blue':'light',k)).join('')+
    '</div><section id="rankRows">'+(row?'<div class="myRow"><b>1</b><span>'+esc(row.name)+'</span><small>'+board.stats(row)+'</small><strong>'+board.value(row)+'</strong></div>':'Chưa có tiến độ trên đảo này.')+'</section><small>'+board.note+'</small>','ranks');return
  }
  if(offline){
   const tab=stageMode?kind:'caro';
   const tabs=['caro','color','mazeSolo','guard'].map(k=>button('rank',title[k],k===tab?'blue':'light',k)).join('');
   if(tab==='caro'){
    const [x,o,d]=user.localStats||[0,0,0];
    panel('Xếp hạng trên máy này',scopeBar(false)+'<div class="rankTabs">'+tabs+'</div><div class="duelMenu"><div class="localScore"><b>Cờ caro</b><span>Quân X · '+(3*x+d)+' điểm</span><span>Quân O · '+(3*o+d)+' điểm</span></div><small>Thắng +3 &nbsp; · &nbsp; Hòa +1 &nbsp; · &nbsp; Thua +0</small></div>','ranks');return
   }
   const rows=selfStageRow(tab);
   panel('Xếp hạng · '+title[tab],scopeBar(false)+'<div class="rankTabs">'+tabs+'</div><section id="rankRows">'+(rows.map(r=>'<div class="myRow"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><small>⏱ '+fmtSec(r.time)+'</small><strong>'+r.stages+' '+unit+'</strong></div>').join('')||'Chưa có kỷ lục.')+'</section><small>Xếp theo số '+unit+' cao nhất · Bằng '+unit+' tính thời gian nhanh hơn</small>','ranks');return
  }
  const tabs=board?islandTabs:gameTabs;
  const note=board?board.note:stageMode?'Ưu tiên nhiều '+unit+' hơn, sau đó là thời gian ngắn hơn.':'Thắng +3 · Hòa +1 · Thua +0. Bằng điểm xét số trận thắng.';
  rankPage(kind,tabs,board,note);
  const el=$('#rankRows'),summary=$('#rankSelf'),more=$('#rankMore');
  const stats=r=>board?board.stats(r):stageMode?fmtSec(r.time):r.wins+'/'+r.games+' thắng';
  const value=r=>board?board.value(r):stageMode?r.stages+' '+unit:r.pts+' điểm';
  let offset=0;
  function show(res){
   if(!offset)el.replaceChildren();
   el.removeAttribute('aria-busy');
   const self=res.self||res.rows.find(r=>r.me);
   summary.textContent=title[kind]+' · '+(self?'Hạng của bạn #'+self.rank+' · '+value(self)+' · '+stats(self):'Bạn chưa có hạng');
   const start=$('#rankTry'),[act,label]=entrance[kind];
   const door=featureOf(act),wait=door&&!isOpen(user,door);
   start.hidden=!!self;
   if(!self&&(isShut(act)||wait))start.innerHTML='<span>'+(isShut(act)?'Mục này đang tạm đóng.':lockText(door)+'.')+'</span>'+(wait&&!isShut(act)?'<button data-act="journey" class="light">Mở ở cấp '+openLevel(door)+'</button>':'');
   else if(!self)start.innerHTML='<span>'+(board?'Bắt đầu chăm đảo này':stageMode?'Vượt một '+unit:'Đấu xong một trận với bạn')+' là có tên trên bảng.</span><button data-act="'+act+'" class="yellow">'+label+'</button>';
   el.insertAdjacentHTML('beforeend',res.rows.map(r=>'<div class="'+(r.me?'myRow':'')+'"><b>'+r.rank+'</b><span>'+esc(r.name)+'</span><small>'+stats(r)+'</small><strong>'+value(r)+'</strong></div>').join(''));
   if(!el.children.length)el.textContent=board?'Chưa có ai có tiến độ trên đảo này.':stageMode?'Chưa có ai vượt '+unit+'.':'Chưa có trận đấu.';
   more.hidden=res.nextOffset==null;more.textContent='Xem thêm'
  }
  async function load(){
   more.disabled=true;more.textContent='Đang tải…';
   try{
    const res=await request({op:'rank',kind,offset});
    if(!el.isConnected||turn!==ranking)return;
    if(!offset)boards.set(kind,res);
    show(res);offset=res.nextOffset
   }catch{
    if(turn!==ranking)return;
    if(!offset){
     if(!boards.has(kind))el.replaceChildren();
     summary.textContent='Chưa tải được bảng điểm.'
    }
    el.removeAttribute('aria-busy');
    more.hidden=false;more.textContent='Thử lại'
   }finally{if(turn===ranking)more.disabled=false}
  }
  more.onclick=()=>{tone('more');load()};
  if(boards.has(kind))show(boards.get(kind));
  else if(el.children.length)el.setAttribute('aria-busy','true');
  await load()
 }
 // Keep the two rendered models across turns, timer ticks and rematches.
 const portraits=new Map();
 function showPlayers(players){
  for(const el of stage.querySelectorAll('.duelAvatar')){
   const i=Number(el.dataset.seat),p=players[i],key=JSON.stringify([p.hero,p.look]);
   if(portraits.get(i)?.key!==key){
    const image=document.createElement('canvas');image.width=image.height=144;
    portrait3d(image,p.hero,p.look||[],false,true);
    portraits.set(i,{key,image})
   }
   el.getContext('2d').drawImage(portraits.get(i).image,0,0)
  }
 }
 function hide(){
  resetDrag();clearSelection();portraits.clear();
  clearTimeout(timer);round=null;previous='';pending=null;joined=false;
  clearTimeout(countdown);close();stage.hidden=true;lobby.hidden=false;stage.replaceChildren()
 }
 const ask=()=>{if(!round)return;if(round.winner!==null||!round.start)leave();else panel('Rời trận?',button('exit','Rời trận','yellow primary')+button('stay','Chơi tiếp','light primary'),'leaveDuel')};
 function leave(){
  if(!round)return;
  if(!round.local)request({op:'leave',code:round.code,mid:round.mid}).catch(()=>{});
  hide()
 }
 function clock(){
  clearTimeout(countdown);
  if(!round?.start||round.winner!==null)return;
  const remaining=round.until-Date.now()-shift;
  const time=stage.querySelector('time'),label=Math.max(0,Math.ceil(remaining/1000))+' giây';
  if(time.textContent!==label)time.textContent=label;
  if(remaining>0)countdown=setTimeout(clock,remaining%1000+15);
  else if(round.local){
   round.winner=1-round.turn;round.reason='Hết giờ';
   user.localStats??=[0,0,0];user.localStats[round.winner]++;save();redraw()
  }
 }
 function status(s){
  if(s.cancelled)return 'Trận bị hủy';
  if(s.winner===-1)return s.local?'Hòa':'Hòa • +1';
  if(s.winner!==null){
   const reason=s.reason==='Hết giờ'?'Hết giờ · ':'';
   if(s.local)return reason+(s.winner?'O':'X')+' thắng!';
   return reason+(s.winner===s.me?'Chiến thắng • +3':'Thua • +0')
  }
  if(!s.players[1])return searching?'Đang tìm đối thủ…':'Đang chờ bạn…';
  if(!s.start)return 'Đã đủ người';
  if(s.local)return 'Lượt '+(s.turn?'O':'X');
  return s.turn===s.me?'Lượt bạn':'Lượt đối thủ'
 }
 function action(s){
  if(s.left)return '';
  if(s.winner!==null)return s.again[s.me]?'Chờ đối thủ…':button('again','Chơi lại','yellow');
  if(s.start)return '';
  if(!s.players[1])return button('copy','Mời bạn · '+s.code,'yellow');
  return s.ready[s.me]?'Đang chờ…':button('ready','Sẵn sàng','yellow')
 }
 function redraw(){
  const s=round,playing=s.start&&s.winner===null;
  const hash=[s.mid,s.seq,s.winner,s.players.length,s.start,s.ready,s.again,s.left].join('|');
  if(hash===previous)return;
  previous=hash;
  resetDrag();clearSelection();
  stage.hidden=false;
  if(!stage.firstElementChild){
   stage.innerHTML='<section class="duelSide"><header>'+button('back',wayOut('Về sảnh'))+'<b>'+title.caro+'</b></header></section>'+
    '<div id="caroBoard">'+s.board.map((_,i)=>'<button data-pvp="move" data-val="'+i+'"></button>').join('')+'</div>'
  }
  const panel=stage.firstElementChild,board=stage.lastElementChild;
  panel.querySelector('header b').textContent=s.blockBoth?'Chặn 2 đầu':'Caro tự do';
  // Keep the header, chat button and board cells mounted across moves.
  while(panel.lastChild!==panel.firstChild)panel.lastChild.remove();
  panel.insertAdjacentHTML('beforeend',s.players.map((q,i)=>
   '<div class="duelist '+(playing&&s.turn===i?'current':'')+'">'+
   (s.local?'':'<canvas class="duelAvatar" data-seat="'+i+'" aria-hidden="true" width="144" height="144"></canvas>')+
   '<b>'+(i?'○':'✕')+'</b><span>'+esc(q.name)+'</span><small>'+
   (s.ready[i]&&!s.start?'✓':!s.local&&i===s.me?'Bạn':'')+'</small></div>'
  ).join('')+'<strong aria-live="polite">'+status(s)+' <time></time></strong>'+'<div class="duelFoot">'+(playing&&(s.local||s.turn===s.me)?'<small id="caroHint" aria-live="polite">Chạm để chọn ô · Chạm lại để đánh</small>':'')+action(s)+
   (!s.local&&!s.me&&s.players[1]&&!playing&&!s.left?kickButton('data-pvp="kick"',esc(s.players[1].name)):'')+'</div>');
  if(!s.local)showPlayers(s.players);
  board.classList.toggle('turn',!!playing&&(s.local||s.turn===s.me));
  s.board.forEach((v,i)=>{
   const cell=board.children[i],style='v'+v+(s.last===i?' latest':'')+(s.line?.includes(i)?' victory':'');
   if(cell.className===style)return;
   cell.className=style;cell.textContent=['','✕','○'][v];
   cell.setAttribute('aria-label',(i%side+1)+', '+(Math.floor(i/side)+1)+' '+['','X','O'][v])
  });
  clock()
 }
 function local(){
  clearTimeout(timer);close();lobby.hidden=true;previous='';
  round={kind:'caro',blockBoth,players:[{name:user.name},{name:'Bạn chơi'}],board:Array(side**2).fill(0),local:true,me:0,turn:round?.local?1-round.opening:0,seq:0,start:1,winner:null,again:[],ready:[]};
  shift=0;round.opening=round.turn;round.until=Date.now()+turnMs;redraw()
 }
 function clearSelection(){
  if(selected){selected.classList.remove('chosenCell');selected.removeAttribute('aria-pressed');selected.removeAttribute('aria-description')}
  selected=null;submitting=false
 }
 // A selection stays local. Only the second tap on the same empty cell sends a move.
 function play(i){
  const s=round;
  if(!s?.start||submitting||s.board[i]!==0||s.winner!==null||(!s.local&&s.turn!==s.me))return;
  if(Date.now()+shift>=s.until){clock();return}
  const cell=stage.lastElementChild.children[i];
  if(selected!==cell){
   clearSelection();selected=cell;
   tone('aim');cell.dataset.mark=s.turn?'○':'✕';
   cell.classList.add('chosenCell');cell.setAttribute('aria-description','Chạm lần nữa để đánh tại ô này');cell.setAttribute('aria-pressed','true');
   $('#caroHint').textContent='Ô '+String.fromCharCode(65+i%side)+(Math.floor(i/side)+1)+' · Chạm lại để đánh';
   return
  }
  if(!s.local){
   submitting=true;$('#caroHint').textContent='Đang đánh…';
   send('move',{i,seq:s.seq,mid:s.mid});return
  }
  tone('stone',s.turn);s.seq++;s.last=i;s.board[i]=s.turn+1;s.line=winningLine(s.board,i,s.blockBoth);
  if(s.line||s.seq===s.board.length){
   s.winner=s.line?s.turn:-1;user.localStats??=[0,0,0];user.localStats[s.line?s.turn:2]++;save();tone('caroWin')
  }else{s.turn=1-s.turn;s.until=Date.now()+turnMs}
  redraw()
 }
 async function send(op,extra={}){
  if(working){if(op!=='poll'&&round)pending=[op,extra];return}
  working=true;clearTimeout(timer);
  const prev=round;
  try{
   const menu=$('#modal .duelMenu');
   const data=await request({code:prev?.code,mid:prev?.mid,kind:'caro',op,...extra});
   if(data.kind!=='caro'){
    request({op:'leave',code:data.code,mid:data.mid}).catch(()=>{});
    toast('Mã này không phải phòng Caro.');return
   }
   if(!prev&&(round||!menu?.isConnected||!$('#modal').open)){
    request({op:'leave',code:data.code,mid:data.mid}).catch(()=>{});return
   }
   if(prev!==round)return;
   shift=data.now-Date.now();
   if(!joined){close();lobby.hidden=true;joined=true;searching=op==='find'}
   if(data.winner!=null&&prev?.winner!==data.winner){
    tone('caroWin');if(prev)tableExp(user,save,data.winner===data.me,toast)
   }
   else if(data.seq!==prev?.seq)tone(data.seq?'stone':'tableReady',1-data.turn);
   round=data;redraw()
  }catch(err){
   if(prev!==round)return;
   if(op==='move'){
    submitting=false;
    if($('#caroHint'))$('#caroHint').textContent='Chạm lại để thử lại';
   }
   if(err.status===409&&op!=='poll'&&!extra.retry)pending=op==='move'?['poll',{}]:[op,{...extra,retry:true}];
   else if((err.status===401||err.status===404)&&round){hide();toast(err.message)}
   else if(op!=='poll')toast(err.status?err.message:'Mất kết nối, thử lại nhé.')
  }finally{
   working=false;
   if(round&&!round.local){
    if(pending){
     const next=pending;pending=null;
     const stale=next[0]==='move'&&(next[1].mid!==round.mid||next[1].seq!==round.seq||round.winner!==null);
     if(stale)clearSelection();
     timer=setTimeout(()=>stale?send('poll'):send(...next),0)
    }
    else if(!round.left)timer=setTimeout(()=>send('poll'),document.hidden?12000:round.start&&round.winner===null?850:1900)
   }
  }
 }
 // Capture just the active turn. Drag to correct the cell before release.
 let press=null,preview=null;
 function previewAt(e){
  preview?.classList.remove('preview');
  const cell=document.elementFromPoint(e.clientX,e.clientY)?.closest('#caroBoard.turn .v0');
  preview=cell||null;
  if(preview){
   preview.dataset.mark=round.turn?'○':'✕';
   preview.classList.add('preview')
  }
 }
 function resetDrag(){
  preview?.classList.remove('preview');preview=null;press=null
 }
 stage.addEventListener('pointerdown',e=>{
  if(press||e.button!==0||!e.target.closest('#caroBoard.turn button'))return;
  const board=stage.lastElementChild;
  press={id:e.pointerId,mid:round.mid,turn:round.turn,seq:round.seq};board.setPointerCapture(e.pointerId);previewAt(e)
 });
 stage.addEventListener('pointermove',e=>{if(press?.id===e.pointerId)previewAt(e)});
 stage.addEventListener('pointerup',e=>{
  if(press?.id!==e.pointerId)return;
  const valid=round&&round.mid===press.mid&&round.seq===press.seq&&round.turn===press.turn&&round.winner===null;
  if(valid)previewAt(e);
  const cell=preview;resetDrag();
  if(valid&&cell){play(+cell.dataset.val)}
 });
 for(const name of ['pointercancel','lostpointercapture'])stage.addEventListener(name,e=>{
  if(e.pointerId===press?.id)resetDrag()
 });
 document.addEventListener('click',e=>{
  const b=e.target.closest('[data-pvp]');if(!b)return;
  const op=b.dataset.pvp,v=b.dataset.val;
  if(op==='move'&&e.detail)return;
  if(op!=='move')tone(op);
  if(op==='kick')return sure(b)&&send('kick',{who:b.dataset.name});
  if(op==='rule'){
   blockBoth=v==='1';
   for(const el of document.querySelectorAll('.caroRules button'))el.setAttribute('aria-pressed',String(el===b));
   $('#caroHelp').textContent=ruleText();return
  }
  if(op==='create'||op==='find')return send(op,{blockBoth});
  if(op==='local'||(op==='again'&&round.local))return local();
  if(op==='move')return play(+v);
  if(op==='rank')return rank(v);
  if(op==='back')return ask();
  if(op==='exit')return leave();
  if(op==='stay')return close();
  if(op==='copy')return inviteOnline();
  if(op==='join')return send('join',{code:$('#duelPin').value.trim().toUpperCase()});
  send(op)
 });
 return {room,rank,back:ask,leave,
  roomInfo:()=>round&&!round.local&&!round.left?{kind:'caro',code:round.code,full:!!round.players[1],locked:!!round.start}:null,
  async reserve(code){
   const data=await request({op:'join',kind:'caro',code});
   if(data.kind!=='caro'){
    request({op:'leave',code,mid:data.mid}).catch(()=>{});
    throw Object.assign(new Error('Mã này không phải phòng Caro.'),{status:400})
   }
   return ()=>{
    clearTimeout(timer);shift=data.now-Date.now();joined=true;searching=false;
    close();lobby.hidden=true;round=data;redraw();timer=setTimeout(()=>send('poll'),720)
   }
  }
 }
}
