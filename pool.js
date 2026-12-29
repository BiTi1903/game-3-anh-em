import {turnMs,showClock} from './turn-clock.js?v=db65233fbc1e';
import {tableExp} from './experience.js?v=db65233fbc1e';
import {present} from './frame-meter.js?v=db65233fbc1e';
import {kickButton,sure} from './kick.js?v=db65233fbc1e';
import {wayOut} from './art.js?v=db65233fbc1e';
import {rack,physics,strike,step,R,W,H,placeCue,expireShot,aimContact} from './pool-physics.js?v=db65233fbc1e';
export {rack,physics,strike};
const colors=['#fff9e7','#ffce17','#2669dd','#ed3043','#763ebb','#ff822c','#139c76','#973752','#181e31'];
export function openTable({root,user,save,onBack,tone,offline,esc,copy,toast,joinCode,tableChanged,invite}){
 const select='<select aria-label="Số lỗ"><option value="8">8 lỗ</option><option value="6">6 lỗ</option></select>';
 const btn=(key,text,style='light')=>'<button data-pool="'+key+'" class="'+style+'">'+text+'</button>';
 const q=s=>root.querySelector(s);
 root.innerHTML='<div class="felt poolLobby"><header>'+btn('exit',wayOut('Chọn trò'))+'<strong>Bida</strong>'+select+'</header>'+
  '<section class="cardMenu"><div class="poolLogo" aria-hidden="true"><i>1</i><i>8</i><i>9</i></div><h2>Bida hai người</h2>'+
  (offline?'':btn('create','Tạo bàn PvP · Tính hạng','blue')+'<div class="joinCards"><input aria-label="Mã bàn bida" placeholder="Mã bàn" autocapitalize="characters" maxlength="6">'+btn('join','Vào bàn')+'</div>')+
  btn('local','Hai người một máy','yellow')+'<small>'+turnMs/1000+' giây mỗi lượt. Kéo lùi rồi thả để đánh. Chạm đúng nhóm trước, sau đó phải có bi vào lỗ hoặc chạm băng. Dọn hết nhóm rồi đánh bi 8. Phạm lỗi hoặc hết giờ, đối thủ được đặt bi trắng.</small></section></div>';
 let cloth,clothKey,clock,deadline,turnLabel,placement;
 let board,c,pick,status,g,aim,portrait,scale,raf,prev,observer,elapsed=0;
 let room,request,timer,closed=false,sending=false,polling=false,confirming=false,heldAt=0,settled=null,unlockAt=0;
 function mount(pockets){
  root.innerHTML='<div class="pool"><header>'+btn('exit',wayOut('Chọn trò'))+'<b>'+(room?'Bida · '+pockets+' lỗ':'Bida · 2 người')+'</b>'+
   (room?btn('copy',room.code):select)+'</header><div class="poolScore"><span role="status"></span><time></time></div><canvas aria-label="Bàn bida. Kéo lùi rồi thả để đánh."></canvas>'+
   '<footer><span></span>'+(room&&!room.me?kickButton('data-pool="kick"',esc(room.players[1])):'')+btn('again','Chơi lại','yellow')+'</footer></div>';
  board=q('canvas');c=board.getContext('2d');pick=q('select');status=q('footer span');
  clock=q('time');turnLabel=q('.poolScore span');
  if(!room)deadline=Date.now()+turnMs;
  if(pick){pick.value=String(pockets);pick.onchange=reset}
  else q('[data-pool=copy]').title='Sao chép mã bàn';
  g=room?.game||rack(pockets);bindBoard();
  observer=new ResizeObserver(resize);observer.observe(root);resize()
 }
 function waiting(){
  root.innerHTML='<div class="felt poolLobby"><header>'+btn('exit',wayOut('Chọn trò'))+'<strong>Bida · '+room.pockets+' lỗ</strong></header>'+
   '<section class="cardMenu"><h2>Đợi bạn vào bàn</h2><span>Gửi mã này cho bạn cùng chơi</span>'+
   btn('copy',room.code,'poolCode yellow')+btn('invite','Mời bạn','blue')+'<small>Chạm để sao chép mã · 1/2 người</small></section></div>'
 }
 function canShoot(){
  return Date.now()<deadline&&!confirming&&!sending&&!g.rolling&&g.winner==null&&(!room||room.me===g.turn&&Date.now()>=unlockAt)
 }
 function name(seat){
  return room?room.me===seat?'Bạn':room.players[seat]:'Người '+(seat+1)
 }
 const arc=(x,y,r,color)=>{c.beginPath();c.fillStyle=color;c.arc(x,y,r,0,Math.PI*2);c.fill()};
 function line(x1,y1,x2,y2,w,color){
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.lineWidth=w;c.strokeStyle=color;c.stroke()
 }
 function paint(){
  const cue=g.balls[0];
  c.setTransform(scale,0,0,scale,0,0);
  if(portrait){c.translate(510,0);c.rotate(Math.PI/2)}
  c.translate(30,30);
  const key=scale+'-'+g.holes.length;
  if(key!==clothKey){
   clothKey=key;
   cloth=document.createElement('canvas');cloth.width=960*scale;cloth.height=510*scale;
   const dest=c;c=cloth.getContext('2d');c.setTransform(scale,0,0,scale,30*scale,30*scale);
   c.fillStyle='#603425';c.fillRect(-30,-30,960,510);
  c.fillStyle='#df9859';c.fillRect(-24,-24,948,498);
  c.fillStyle='#055044';c.fillRect(-14,-14,928,478);
  const felt=c.createRadialGradient(450,225,20,450,225,515);
  felt.addColorStop(0,'#159f89');felt.addColorStop(1,'#006154');
  c.fillStyle=felt;c.fillRect(0,0,W,H);
  for(let j=1;j<8;j++)for(const y of [-19,H+19])arc(W*j/8,y,3,'#fff3af');
   for(let i=0;i<11000;i++){
    const x=(i*571.09)%W,y=(i*81.37+17*Math.sin(i))%H;
    c.fillStyle=i%2?'#00263d18':'#d6fffb12';c.fillRect(x,y,1.1,1.1)
   }
   for(let i=0;i<4;i++){
    c.save();c.translate(W/2,H/2);c.rotate(i*Math.PI/2);
    const len=(i%2?H:W)/2,edge=(i%2?W:H)/2;
    line(-len,-edge-21,len,-edge-21,13,'#8b492d');
    line(-len,-edge-24,len,-edge-24,1.5,'#e6b26f');
    line(-len,-edge-2,len,-edge-2,6,'#12ac8a');
    line(-len,-edge+2,len,-edge+2,3,'#023f49');
    for(let j=1;j<8;j++)arc(-len+len*j/4,-edge-20,2.4,'#ffe297');
    c.restore()
   }
   c.strokeStyle='#c0ffdb42';c.lineWidth=1.8;c.beginPath();c.arc(204,225,85,Math.PI*.5,Math.PI*1.5);c.lineTo(204,440);c.moveTo(204,10);c.lineTo(204,225);c.stroke();
   for(const [x,y] of g.holes){
    arc(x,y,27,'#a46f40');arc(x,y,25,'#281e1f');arc(x,y,21,'#040b19');arc(x,y+5,16,'#10213b')
   }
   c=dest
  }
  c.drawImage(cloth,-30,-30,960,510);
  if(aim){
   const {dx,dy}=aim,d=Math.hypot(dx,dy)||1,x=dx/d,y=dy/d,r=22+Math.min(84,d/2);
   if(d>=5){
    const hit=aimContact(g,x,y),b=hit.target,tint=!b?'#ffffffac':hit.legal?'#b1ff9c':'#ff8381';
    c.save();
    c.setLineDash([5,8]);line(cue.x,cue.y,hit.x,hit.y,2.6,tint);c.setLineDash([]);
    c.beginPath();c.arc(hit.x,hit.y,R,0,2*Math.PI);c.strokeStyle=tint;c.stroke();
    // The sign says the same as the colour, for those who cannot tell them apart.
    if(b){
     const m=R*.42;
     if(hit.legal){line(hit.x-m,hit.y,hit.x-m*.2,hit.y+m*.8,3,tint);line(hit.x-m*.2,hit.y+m*.8,hit.x+m,hit.y-m*.7,3,tint)}
     else{line(hit.x-m,hit.y-m,hit.x+m,hit.y+m,3,tint);line(hit.x-m,hit.y+m,hit.x+m,hit.y-m,3,tint)}
    }
    if(b){
     c.beginPath();c.rect(0,0,W,H);c.clip();
     line(b.x,b.y,b.x+4*(b.x-hit.x),b.y+4*(b.y-hit.y),3,tint)
    }
    c.restore()
   }
   line(cue.x-x*r,cue.y-y*r,cue.x-x*(r+330),cue.y-y*(r+330),8,'#ffda98');
   line(cue.x-x*r,cue.y-y*r,cue.x-x*(r+10),cue.y-y*(r+10),9,'#0a2950')
  }
  if(aim){
   const f=Math.min(1,Math.hypot(aim.dx,aim.dy)/180);
   line(276,440,624,440,10,'#082541');line(276,440,276+348*f,440,7,f>.85?'#ff8553':'#ffdd52')
  }
  for(const {id,x,y,out} of g.balls){
   if(out)continue;
   arc(x+1,y+3,R+1,'#04293c88');arc(x,y,R,id>8?'#fffef3':colors[id]);
   if(id>8){
    c.save();c.clip();c.fillStyle=colors[id-8];c.fillRect(x-R,y-8,2*R,16);c.restore()
   }
   const light=c.createRadialGradient(x-4,y-6,1,x,y,R);
   light.addColorStop(0,'#ffffff80');light.addColorStop(.48,'#ffffff00');light.addColorStop(1,'#00142c90');
   arc(x,y,R,light);
   if(id){
    arc(x,y,7.6,'#fff');c.save();c.translate(x,y);if(portrait)c.rotate(-Math.PI/2);
    c.fillStyle='#0a1331';c.textAlign='center';c.textBaseline='middle';c.font='bold 12px sans-serif';c.fillText(id,0,1);c.restore()
   }
   arc(x-5,y-7,3,'#ffffffc0')
  }
  if(confirming)return;
  // The clock keeps its place while it is not running, so the table does not move.
  const idle=g.rolling||g.winner!=null||Date.now()<unlockAt;
  clock.style.visibility=idle?'hidden':'';
  if(!idle)showClock(clock,deadline);
  if(g.rolling){
   if(turnLabel.textContent!=='Bi đang lăn…')turnLabel.textContent='Bi đang lăn…';
   if(status.textContent)status.textContent='';
   board.style.cursor='default';return
  }
  const busy=room&&(sending||Date.now()<unlockAt);
  const note=aim?'Lực '+Math.min(100,Math.round(Math.hypot(aim.dx,aim.dy)*.58))+'%':sending?'Đang gửi…':g.reason;
  const result=g.winner!=null;
  const own=g.group^g.turn;
  const remaining=g.balls.filter(b=>!b.out&&b.id&&b.id!==8&&Number(b.id>8)===own).length;
  const label=result?name(g.winner)+' thắng!':(room&&g.turn===room.me?'Lượt của bạn':'Lượt '+name(g.turn))+
   (g.group==null?' · Bàn mở':remaining?' · '+remaining+(own?' bi sọc':' bi trơn'):' · Đánh bi 8');
  const again=q('[data-pool=again]');
  if(room){
   const kick=q('[data-pool=kick]');if(kick)kick.hidden=!room.calm;
   again.hidden=!result;
   again.disabled=busy||room.again.includes(room.me);
   again.textContent=room.again.includes(room.me)?'Đã sẵn sàng':room.again.length?'Đồng ý chơi lại':'Chơi lại'
  }
  if(turnLabel.textContent!==label)turnLabel.textContent=label;
  const message=room&&result&&room.again.length?'Đợi người còn lại…':
   !aim&&g.inHand&&!result?g.reason+(room&&room.me!==g.turn?' · Đối thủ đặt bi':placement?' · Kéo để đánh':' · Chạm đặt bi trắng'):note;
  if(status.textContent!==message)status.textContent=message;
  board.style.cursor=canShoot()?'crosshair':'default'
 }
 function resize(){
  if(!board)return;
  aim=null;portrait=matchMedia('(orientation: portrait)').matches;
  // Keep pointer coordinates in table units, independently of the render budget.
  const width=portrait?510:960;
  scale=Math.min(2,Math.max(1,Math.ceil(board.clientWidth*devicePixelRatio/width*4)/4));
  board.width=Math.round(width*scale);board.height=Math.round((portrait?960:510)*scale);paint()
 }
 const impacts={ball:0,rail:0};
 function run(t){
  // Online play has a shared end time. A stalled tab must not delay the next turn.
  if(settled&&Date.now()>=unlockAt){
   g=settled;settled=null;paint();return
  }
  elapsed+=Math.min(settled? .25:.08,(t-prev)/1000);prev=t;
  const before=g.down.length;
  impacts.ball=impacts.rail=0;
  while(elapsed>=step&&g.rolling){physics(g,impacts);elapsed-=step}
  if(g.down.length>before)tone('pocket');
  else if(impacts.ball>42)tone('ball',Math.min(1,Math.sqrt(impacts.ball/820)));
  else if(impacts.rail>65)tone('rail',Math.min(1,Math.sqrt(impacts.rail/870)));
  if(!g.rolling&&!room)deadline=Date.now()+turnMs;
  if(!g.rolling&&settled){g=settled;settled=null}
  paint();present(board,t);if(g.rolling)raf=requestAnimationFrame(run)
 }
 function pull(e){
  const dx=(aim.x-e.clientX)*(portrait?510:960)/board.clientWidth,dy=(aim.y-e.clientY)*(portrait?960:510)/board.clientHeight;
  aim.dx=portrait?dy:dx;aim.dy=portrait?-dx:dy
 }
 function bindBoard(){
  board.onpointerdown=e=>{
   if(!canShoot()||aim||e.button!==0)return;
   board.setPointerCapture(e.pointerId);aim={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
  };
  board.onpointermove=e=>{if(aim?.id===e.pointerId){pull(e);paint()}};
  board.onpointerup=e=>{
   if(aim?.id!==e.pointerId)return;
   pull(e);
   const {dx,dy}=aim;aim=null;
   if(canShoot()&&Math.hypot(dx,dy)>=5){
    if(room){
     const factor=Math.min(1,180/Math.hypot(dx,dy));
     send('strike',{dx:dx*factor,dy:dy*factor,place:placement})
    }else{placement=null;roll(dx,dy)}
   }else if(canShoot()&&g.inHand){
    const rect=board.getBoundingClientRect();
    const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height;
    const x=(portrait?v:u)*960-30,y=(portrait?1-u:v)*510-30;
    if(placeCue(g,x,y))placement={x,y};
    else toast('Chọn chỗ trống trên mặt bàn.')
   }
   paint()
  };
  board.onlostpointercapture=board.onpointercancel=()=>{aim=null;paint()};
 }
 function roll(dx,dy,delay=0){
  if(!strike(g,dx,dy))return;
  prev=performance.now();elapsed=delay;tone('cue',Math.min(1,Math.hypot(dx,dy)/180));raf=requestAnimationFrame(run)
 }
 function reset(){cancelAnimationFrame(raf);placement=aim=null;deadline=Date.now()+turnMs;g=rack(+pick.value);paint()}
 function clearBoard(){
  cancelAnimationFrame(raf);observer?.disconnect();board=null;aim=null;settled=null
 }
 function apply(next,left='Bạn chơi đã rời bàn. Gửi lại mã để mời bạn khác.'){
  if(room&&next.seq<=room.seq)return;
  const last=room;room=next;
  if(last?.players.length!==room.players.length)tableChanged();
  if(last?.game&&last.game.winner==null&&next.game?.winner!=null)tableExp(user,save,next.game.winner===next.me,toast);
  const shot=next.shot;
  placement=null;
  deadline=Date.now()+((next.until||next.now+turnMs)-next.now);
  unlockAt=Date.now()+Math.max(0,(shot?.until||0)-next.now);
  if(next.players.length<2||!board)confirming=false;
  if(next.players.length<2){
   if(board)toast(left);
   clearBoard();waiting();return
  }
  if(!board){mount(next.pockets);tone('tableReady');return}
  aim=null;cancelAnimationFrame(raf);
  // A late poll may have missed an entire turn. Never replay from a stale rack.
  if(shot&&last.seq+1===next.seq&&shot.at!==last.shot?.at&&!last.game.rolling&&last.game.winner==null){
   g=structuredClone(last.game);settled=next.game;
   if(shot.place)placeCue(g,shot.place.x,shot.place.y);
   const elapsed=Math.max(0,next.now-shot.at)/1000;
   roll(shot.dx,shot.dy,Math.min(elapsed,Math.max(0,(shot.until-shot.at)/1000-.35)))
  }else{g=next.game;settled=null}
  paint()
 }
 function leave(code){
  if(code&&request)request({op:'leave',kind:'pool',code}).catch(()=>{})
 }
 function schedule(){
  clearTimeout(timer);
  if(closed||!room||polling||sending)return;
  const wait=document.hidden?6000:room.players.length===1?1550:room.game.turn===room.me&&room.game.winner==null?2600:950;
  timer=setTimeout(()=>send('poll'),wait)
 }
 async function send(op,extra={}){
  const poll=op==='poll';
  if(closed||sending||poll&&polling)return;
  clearTimeout(timer);
  const code=room?.code,seq=room?.seq;
  if(poll)polling=true;
  else{
   sending=true;
   if(board)paint();
   else if(!room)for(const b of root.querySelectorAll('.cardMenu button'))b.disabled=true
  }
  try{
   request??=(await import('./duels.js?v=db65233fbc1e')).request;
   if(closed)return;
   const next=await request({op,kind:'pool',code,seq,...extra});
   if(closed){if(!code)leave(next.code);return}
   apply(next,op==='kick'?'Đã kick '+extra.who:undefined)
  }catch(err){
   if(closed||poll&&seq!==room?.seq)return;
   if(room&&[403,404].includes(err.status)){onBack();toast(err.message);return}
   if(!poll||!err.status)toast(err.message||'Đang thử kết nối lại.');
   if(!poll&&room&&!polling)queueMicrotask(()=>send('poll'))
  }finally{
   if(poll)polling=false;else sending=false;
   if(!closed){
    if(board&&!g.rolling)paint();
    if(!room)for(const b of root.querySelectorAll('.cardMenu button'))b.disabled=false;
    schedule()
   }
  }
 }
 function back(){
  if(!room&&(!board||g.winner!=null)){onBack();return}
  confirming=!confirming;aim=null;
  // Two players at one table keep the time of their turn while the question is up.
  if(!room){if(confirming)heldAt=Date.now();else deadline+=Date.now()-heldAt}
  if(!confirming){q('.poolConfirm')?.remove();if(board)paint();return}
  root.insertAdjacentHTML('beforeend','<div class="poolConfirm"><div><b>Rời bàn bida?</b><p>Ván đang chơi sẽ kết thúc.</p>'+btn('stay','Ở lại')+btn('leave','Rời bàn','yellow')+'</div></div>')
 }
 root.onclick=e=>{
  const key=e.target.closest('[data-pool]')?.dataset.pool;
  if(key)tone(key==='again'||key==='local'?'rack':key);
  if(key==='exit'||key==='stay'){back();return}
  if(key==='leave'){onBack();return}
  if(confirming||sending)return;
  if(key==='invite'){invite();return}
  if(key==='copy'){copy(room.code);return}
  if(key==='kick'){const b=e.target.closest('button');if(sure(b))send('kick',{who:b.dataset.name});return}
  if(key==='local')mount(+q('select').value);
  if(key==='create')send('create',{pockets:+q('select').value});
  if(key==='join')send('join',{code:q('input').value.trim().toUpperCase()});
  if(key==='again'){if(room)send('again');else reset()}
 };
 root.onkeydown=e=>{if(e.key==='Enter'&&e.target.matches('.joinCards input'))q('[data-pool=join]').click()};
 const ticker=setInterval(()=>{
  if(!board||g.rolling||g.winner!=null||Date.now()<unlockAt||confirming&&!room)return;
  if(clock.hidden)paint();
  if(!showClock(clock,deadline))return;
  placement=aim=null;
  if(room){
   if(!polling&&!sending)send('poll')
  }else{
   expireShot(g);deadline=Date.now()+turnMs;paint()
  }
 },250);
 if(joinCode)send('join',{code:joinCode});
 return {back,roomInfo:()=>room?{kind:'pool',code:room.code,locked:false,full:room.players.length===2,members:room.players}:null,stop(){
  if(closed)return;
  closed=true;clearInterval(ticker);clearTimeout(timer);clearBoard();leave(room?.code);
  root.onclick=root.onkeydown=null;root.replaceChildren()
 }}
}
