// Playing music at home: the list of songs, the screen the notes fall on, the free
// keyboard and the drums (nest-drums.js).
// The songs are in nest-songs.js, the rules in nest-music.js, the sound in
// sound-keys.js. The player is already sitting at the instrument.
import {items} from './nest-data.js?v=1c9ee566f723';
import {groups,score,songOf,songs} from './nest-songs.js?v=1c9ee566f723';
import {canPlay,freeOnly,judgeTap,lanes,percentOf,starsFor,tilesOf,tune,tunePay,voices} from './nest-music.js?v=1c9ee566f723';
import {drawPad,kitOn,padAt,padFor,pads} from './nest-drums.js?v=1c9ee566f723';
import {fingers} from './nest-play.js?v=1c9ee566f723';
import {icon,starRow} from './nest-view.js?v=1c9ee566f723';
import {amount} from './nest-price.js?v=1c9ee566f723';

const ways=[
 ['calm','tap','Thong thả','Nốt dừng lại chờ bạn chạm. Không cần nhanh, không sợ sai.'],
 ['beat','clock','Đúng nhịp','Nốt rơi theo nhạc. Chạm đúng lúc để được ba sao, lần đầu mỗi bài có thưởng.'],
 ['hear','ear','Nghe đàn','Nhân vật tự đàn trọn bài, bạn ngồi nghe.']
];
const levels=['','Dễ','Vừa','Khó'],say=['Lỡ rồi','Được','Tuyệt!'];
const paint=['#ff8cc0','#ffcf5c','#6fe6b6','#8fb6ff'],keysOf=['d','f','j','k'];
// Where the view stands around each kind of instrument, from its front.
const views={harp:.35,guitar:.45,marimba:.7,tranh:.8,kit:.12};
const white=[0,2,4,5,7,9,11],whiteKeys='asdfghjkl;',blackKeys={w:1,e:3,t:6,y:8,u:10,o:13,p:15};
const time=s=>Math.floor(s/60)+':'+String(Math.round(s%60)).padStart(2,'0');
export function nestRecital(app){
 const {ui,box,find,tone,toast,keys,user,save,profile,name}=app;
 // What was reached stays on this device.
 const shelf='chibi-tunes:'+(profile??name);
 const book={way:'calm',best:{},done:[]};try{Object.assign(book,JSON.parse(localStorage.getItem(shelf)))}catch{}
 const note=()=>{try{localStorage.setItem(shelf,JSON.stringify(book))}catch{/* Then it lasts until the page closes. */}};
 const calm=matchMedia('(prefers-reduced-motion:reduce)');
 let group=groups[0][0],r=null,frame=0,back=null;
 const at=()=>ui.scene?.playing?.kind==='act'&&canPlay(ui.scene.playing.it.id)?ui.scene.playing.it:null;
 const tuneUp=()=>{const it=at();return it?keys.ready(voices[it.id]):Promise.reject(Error('Hãy ngồi vào đàn trước nhé.'))};

 // ---- The list -----------------------------------------------------------------
 function list(){
  const way=ways.find(w=>w[0]===book.way)||ways[0],it=at();
  const row=s=>{const best=book.best[s.id]||0,done=book.done.includes(s.id);return '<li><button data-tune="song" data-song="'+s.id+'"><i class="nsSongArt" data-group="'+s.group+'">'+icon('music')+'</i><span><b>'+s.name+'</b><small>'+s.by+'</small></span><span class="nsSongMark">'+(best?starRow(best):way[0]==='beat'&&!ui.state.tunes.includes(s.id)?amount(tunePay(s).gold):done?'<em>'+icon('check')+'Đã đàn</em>':'')+'<small>'+levels[s.level]+' · '+time(score(s).length)+'</small></span></button></li>'};
  return '<header><h2>'+(it?items[it.id].name:'Chọn bài')+'</h2><button data-do="shut" aria-label="Đóng">'+icon('close')+'</button></header><div class="nsBody nsSongs">'+
   (user.sound?'':'<p class="nsNote">Âm thanh đang tắt. Bật trong Cài đặt để nghe tiếng đàn.</p>')+
   '<div class="nsSongWays"><div class="nsTabs nsWays" role="group" aria-label="Cách chơi">'+ways.map(([k,i,t])=>'<button data-tune="way" data-way="'+k+'" aria-pressed="'+(k===way[0])+'">'+icon(i)+t+'</button>').join('')+'</div><p class="nsWaySays">'+way[3]+'</p>'+
   '<button class="nsFreeKeys" data-tune="free">'+icon('ivory')+'<span><b>Đàn tự do</b><small>Cả bàn phím là của bạn</small></span>'+icon('tri')+'</button></div><div class="nsSongPick">'+
   '<div class="nsTabs nsGroups" role="group" aria-label="Loại nhạc">'+groups.map(([k,t])=>'<button data-tune="group" data-group="'+k+'" aria-pressed="'+(k===group)+'">'+t+'</button>').join('')+'</div>'+
   '<ul class="nsSongList">'+songs.filter(s=>s.group===group).map(row).join('')+'</ul></div></div>'
 }
 const openSongs=()=>{const it=at();if(!it)return;if(freeOnly(it.id)){begin('');return}tuneUp().catch(()=>{});app.openSheet('tunes',list())};
 // Sitting down at an instrument opens the list, at the drums it is time to play.
 function sitDown(it){if(canPlay(it?.id)&&at()&&!ui.guide?.on)openSongs()}

 // ---- One performance ----------------------------------------------------------
 async function begin(id,way=book.way){
  if(!at())return;
  const song=songOf(id),piece=song&&score(song);
  end(true);ui.sheetName&&app.shut();
  const it=at(),kit=freeOnly(it.id),run=r=ui.recital={song,way:song?way:'free',it,kit,hits:new Map(),strokes:0,seen:'',T:-1.8,li:0,ri:0,head:0,left:piece?.left||[],right:piece?.right||[],length:piece?piece.length:0,tiles:song?tilesOf(song):[],perfect:0,good:0,combo:0,most:0,
   sparks:[],flash:Array(lanes).fill(-9),shake:Array(lanes).fill(-9),bars:[],down:new Map(),base:60,paused:true,over:false,ready:false,said:0};
  fingers.on=true;fingers.hit=[-9,-9];
  box.classList.add('tuning');const el=find('.nsTune');el.hidden=false;
  el.innerHTML='<div class="nsTuneTop"><button data-tune="pause" aria-label="Tạm dừng">'+icon('pause')+'</button><p><b>'+(song?song.name:kit?items[it.id].name:'Đàn tự do')+'</b><small'+(song?'':' role="status"')+'>'+(song?ways.find(w=>w[0]===way)[2]:!kit?reachOf(run.base):!user.sound?'Âm thanh đang tắt':ui.mouse?'Bấm phím ghi trên mặt trống':'Chạm mặt trống để gõ')+'</small></p>'+(way==='beat'&&song?'<span class="nsTuneStars">'+starRow(0)+'</span>':song||kit?'':'<button data-tune="list" aria-label="Chọn bài">'+icon('music')+'</button><span class="nsOctave"><button data-tune="lower" aria-label="Quãng trầm hơn">'+icon('minus')+'</button><button data-tune="higher" aria-label="Quãng cao hơn">'+icon('plus')+'</button></span>')+'<button data-tune="end" aria-label="'+(kit?'Thôi đánh trống':'Dừng đàn')+'">'+icon('close')+'</button></div>'+(song?'<div class="nsTuneBar"><i></i></div>':'')+
   '<div class="nsTuneStage"><canvas tabindex="0" role="application" aria-label="'+(song?'Bốn làn nốt. Chạm làn có nốt, hoặc bấm phím D, F, J, K.':kit?'Bộ trống. '+pads.map(p=>p.name+' phím '+(p.hint===' '?'Cách':p.hint.toUpperCase())).join(', ')+'.':'Bàn phím đàn. Bấm các phím A tới L để đàn.')+'"></canvas><p class="nsTuneSay" aria-hidden="true"></p><div class="nsTuneEnd" hidden></div><p class="nsTuneWait" role="status">'+(kit?'Đang bày bộ trống…':'Đang lên dây đàn…')+'</p></div>';
  el.querySelector('[data-tune=pause]').hidden=!song;
  run.canvas=el.querySelector('canvas');run.g=run.canvas.getContext('2d');run.say=el.querySelector('.nsTuneSay');run.bar=el.querySelector('.nsTuneBar i');run.stars=el.querySelector('.nsTuneStars');
  run.canvas.addEventListener('pointerdown',press);for(const k of ['pointerup','pointercancel','lostpointercapture'])run.canvas.addEventListener(k,lift);run.canvas.addEventListener('pointermove',slide);
  app.layout();back??=ui.scene.concert(run.it,views[voices[run.it.id]]??.95);run.canvas.focus({preventScroll:true});
  app.opening(song?.id);
  try{await tuneUp()}catch(e){if(r===run){end();toast(e?.message?.startsWith('Hãy')?e.message:'Chưa tải được tiếng '+(run.kit?'trống':'đàn')+'. Kiểm tra mạng rồi thử lại nhé.')}return}
  if(r!==run)return;
  el.querySelector('.nsTuneWait').remove();run.ready=true;run.paused=false;run.last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop)
 }
 const leave=()=>{if(ui.alive)back?.();back=null};
 function end(silent){
  if(!r)return false;
  cancelAnimationFrame(frame);keys.hush(.12);fingers.on=false;r=ui.recital=null;
  box.classList.remove('tuning');const el=find('.nsTune');if(el){el.hidden=true;el.innerHTML='';el.classList.remove('paused')}
  if(!silent){if(ui.alive){tone('back');app.layout()}leave()}return true
 }
 function pause(on=!r?.paused){
  if(!r||!r.ready||r.over||r.way==='free')return;
  r.paused=on;keys.hush(.08);r.last=performance.now();
  const b=find('.nsTune [data-tune=pause]');b.innerHTML=icon(on?'tri':'pause');b.setAttribute('aria-label',on?'Đàn tiếp':'Tạm dừng');find('.nsTune').classList.toggle('paused',on);
  // Half a breath before the notes go on.
  if(!on&&r.way==='beat')r.hold=.7
 }
 // The others at home hear the same key.
 const playKey=(key,o)=>{keys.strike(key,o);app.share(key,o)};
 const strike=(n,at=0,loud=.9)=>playKey(n.m,{at,loud,long:n.d??.4});
 function sing(tile,grade){
  const [first,...more]=tile.notes;strike(first,0,grade===2?.95:.8);for(const n of more)strike(n,Math.max(.03,n.t-r.T),.72);
  tile.done=grade;bow(tile.lane);r.flash[tile.lane]=performance.now()
 }
 const bow=lane=>{fingers.hit[lane<lanes/2?0:1]=performance.now()/1000};
 function spark(lane,n,color=paint[lane]){if(calm.matches)n=Math.min(3,n);for(let i=0;i<n;i++)r.sparks.push({lane,color,x:(Math.random()-.5)*.7,vx:(Math.random()-.5)*1.4,vy:-.5-Math.random()*1.3,born:performance.now(),life:450+Math.random()*450,big:2+Math.random()*4})}
 function speak(grade){
  r.say.innerHTML='<b data-grade="'+grade+'">'+say[grade]+'</b>'+(r.combo>4?'<small>'+r.combo+' liền</small>':'');r.say.classList.remove('pop');void r.say.offsetWidth;r.say.classList.add('pop')
 }
 function tap(lane){
  if(!r?.ready||r.paused||r.over||r.way==='hear')return;
  r.flash[lane]=performance.now();
  if(r.way==='calm'){
   const next=r.tiles[r.head];if(!next)return;
   if(next.lane!==lane){r.shake[next.lane]=performance.now();return}
   // Ahead of the music: it jumps to the note, and the hand on the left follows.
   while(r.left[r.li]?.t<next.t-.03)r.li++;
   r.T=Math.max(r.T,next.t);sing(next,2);r.head++;r.perfect++;spark(lane,9);return
  }
  const now=r.T-keys.late(),near=tune.good/1000;let hit=null;
  for(let i=r.head;i<r.tiles.length&&r.tiles[i].t-now<=near;i++){const q=r.tiles[i];if(q.done===undefined&&q.lane===lane){hit=q;break}}
  if(!hit)return;
  const grade=Math.max(1,judgeTap(hit.t-now));sing(hit,grade);r.combo++;r.most=Math.max(r.most,r.combo);if(grade===2)r.perfect++;else r.good++;
  spark(lane,grade===2?14:6);speak(grade);mark();
  if(r.combo%25===0)ui.scene.cheer(r.it,'star')
 }
 function mark(){const n=starsFor(percentOf({...r,total:r.tiles.length}));if(n!==r.said&&r.stars){r.said=n;r.stars.innerHTML=starRow(n)}}
 function finish(){
  r.over=true;r.ended=performance.now();find('.nsTune [data-tune=pause]').hidden=true;const el=find('.nsTuneEnd'),{song,way,tiles}=r,percent=percentOf({...r,total:tiles.length}),stars=way==='beat'?starsFor(percent):0,old=book.best[song.id]||0;
  if(way!=='hear'&&!book.done.includes(song.id))book.done.push(song.id);
  if(stars>old)book.best[song.id]=stars;note();
  // Three stars pay once for every song. The save keeps which ones.
  const pay=stars===3&&!ui.state.tunes.includes(song.id)?tunePay(song):null;
  if(pay){ui.state.tunes.push(song.id);user.coins+=pay.gold;user.xp+=pay.xp;user.nest=ui.state;save(0);app.bar()}
  const text=way==='beat'?stars===3?'Đàn hay quá!':stars===2?'Rất có nhịp!':stars?'Đàn trọn bài!':'Thử lại nhé!':way==='calm'?'Đàn trọn bài!':'Hết bài';
  el.innerHTML=(way==='beat'?'<div class="nsTuneBig">'+starRow(stars)+'</div>':'<div class="nsTuneNote">'+icon('music')+'</div>')+'<h2>'+text+'</h2><p>'+song.name+(way==='beat'?'</p><ul><li><b>'+percent+'%</b>đúng nhịp</li><li><b>'+r.perfect+'</b>Tuyệt</li><li><b>'+r.most+'</b>nốt liền</li></ul>'+(pay?'<p class="nsTunePay">Thưởng 3 sao lần đầu: '+amount(pay.gold)+' <b>+'+pay.xp+' EXP</b></p>':stars>old&&old?'<p>Kỷ lục mới của bạn!</p>':''):'</p>')+
   '<div class="nsTuneNext"><button data-tune="again">'+icon('turn')+'Đàn lại</button>'+(way==='beat'?'':'<button data-tune="try">'+icon('clock')+(way==='hear'?'Tự đánh':'Đúng nhịp')+'</button>')+'<button class="go" data-tune="list">'+icon('music')+'Bài khác</button></div>';
  el.hidden=false;el.querySelector('.go').focus({preventScroll:true});
  if(way!=='hear'){tone(stars===3||way==='calm'?'bloomWin':'reward');ui.scene.cheer(r.it,'star')}
 }

 // ---- Every frame ---------------------------------------------------------------
 function loop(now){
  if(!r)return;frame=requestAnimationFrame(loop);
  // The home changed under the player, or they were asked to get up.
  if(at()!==r.it){end();return}
  const dt=Math.min(.25,(now-r.last)/1000);r.last=now;
  if(!r.paused&&!r.over&&r.way!=='free'){
   if(r.hold>0)r.hold-=dt;
   else{
    const next=r.tiles[r.head],stop=r.way==='calm'&&next?next.t:Infinity,look=r.T+.12;
    r.T=Math.min(r.T+dt,stop);
    while(r.li<r.left.length&&r.left[r.li].t<=look&&r.left[r.li].t<stop-.02){const n=r.left[r.li++];strike(n,n.t-r.T,r.way==='hear'?.5:.42)}
    if(r.way==='hear')while(r.ri<r.right.length&&r.right[r.ri].t<=look){const n=r.right[r.ri++];strike(n,n.t-r.T,.9)}
    const seen=r.T-keys.late();
    while(r.way!=='calm'&&r.head<r.tiles.length){
     const q=r.tiles[r.head];
     if(q.done!==undefined){r.head++;continue}
     if(r.way==='hear'){if(seen<q.t)break;q.done=2;r.flash[q.lane]=now;spark(q.lane,7);bow(q.lane)}
     else{if(seen<=q.t+tune.good/1000)break;q.done=0;r.combo=0;speak(0)}
     r.head++
    }
    if(r.T>r.length+.9)finish()
   }
   if(r.bar)r.bar.style.scale=Math.min(1,Math.max(0,r.T/r.length))+' 1'
  }
  draw(now)
 }
 function size(){
  const c=r.canvas,k=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;
  if(c.width!==Math.round(w*k)||c.height!==Math.round(h*k)){c.width=Math.round(w*k);c.height=Math.round(h*k)}
  r.g.setTransform(k,0,0,k,0,0);r.g.clearRect(0,0,w,h);return {g:r.g,w,h}
 }
 // The drums stand still until somebody strikes them, and are only drawn when they move.
 function drums(now){
  const c=r.canvas,shape=c.clientWidth+'x'+c.clientHeight+(ui.mouse?'k':''),busy=now-(r.struck??-9999)<1600;
  if(!busy&&r.seen===shape)return;
  const {g,w,h}=size();if(!w||!h)return;r.seen=busy?'':shape;
  for(const p of kitOn(w,h))drawPad(g,p,(now-(r.hits.get(p.key)??-1e6))/1000,{still:calm.matches,letters:ui.mouse});
  r.sparks=r.sparks.filter(s=>now-s.born<s.life);
  for(const s of r.sparks){const u=(now-s.born)/1000,left=1-(now-s.born)/s.life;star(g,s.x+s.vx*110*u,s.y+s.vy*110*u+150*u*u,s.big*(.5+left),s.color,left)}
 }
 function drumOn(p,loud,x,y){
  if(!r?.ready)return;const now=performance.now();
  playKey(p.key,{loud,long:3.5});r.hits.set(p.key,now);r.struck=now;
  // One hand after the other. The big drum is for the foot.
  if(p.kind!=='kick')bow(++r.strokes%2?0:lanes-1);
  if(x===undefined){const q=kitOn(r.canvas.clientWidth,r.canvas.clientHeight).find(q=>q.key===p.key);x=q.x;y=q.y}
  for(let i=0;i<(calm.matches?2:8);i++)r.sparks.push({x,y,vx:(Math.random()-.5)*2,vy:-.4-Math.random()*1.4,color:paint[i%4],born:now,life:380+Math.random()*380,big:2+Math.random()*3.5})
 }
 const pill=(g,x,y,w,h,q)=>{g.beginPath();g.roundRect(x,y,w,h,Math.min(q,h/2,w/2))};
 function draw(now){
  if(r.kit){drums(now);return}
  const {g,w,h}=size();if(!w||!h)return;
  if(r.way==='free'){board(g,w,h,now);return}
  // Wide panels keep the four lanes close together.
  const wide=Math.min(w,460),left=(w-wide)/2,lane=wide/lanes,line=h-Math.min(74,h*.2),fall=tune.fall/1000,seen=r.T-(r.way==='calm'?0:keys.late());
  for(let i=0;i<lanes;i++){
   const x=left+i*lane,lit=Math.max(0,1-(now-r.flash[i])/320),far=(now-r.shake[i])/420,sway=far<1&&!calm.matches?Math.sin(far*18)*4*(1-far):0;
   const beam=g.createLinearGradient(0,0,0,line);beam.addColorStop(0,'#ffffff05');beam.addColorStop(1,paint[i]+(lit>0?'66':'1f'));
   g.fillStyle=beam;pill(g,x+3,0,lane-6,line,10);g.fill();
   // The key to press.
   const y=line+6+(lit>0?3*lit:0),tall=Math.min(56,h-line-12);
   g.fillStyle=lit>0?paint[i]:'#ffffff24';pill(g,x+5+sway,y,lane-10,tall,14);g.fill();g.lineWidth=2;g.strokeStyle=paint[i];g.stroke();
   if(ui.mouse&&r.way!=='hear'){g.fillStyle=lit>0?'#2a1e5a':'#fff8f2';g.font='850 17px Nunito,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(keysOf[i].toUpperCase(),x+lane/2+sway,y+tall/2)}
  }
  g.fillStyle='#fff8f2cc';pill(g,left+4,line-1.5,wide-8,3,2);g.fill();
  for(let i=Math.max(0,r.head-8);i<r.tiles.length;i++){
   const q=r.tiles[i],low=line-(q.t-seen)/fall*line,tall=Math.max(30,Math.min(q.long/fall*line-7,line*.42)),high=low-tall;
   if(high>h)continue;if(low<-4)break;if(q.done>0)continue;
   const x=left+q.lane*lane+6,wideness=lane-12,color=paint[q.lane],waits=r.way==='calm'&&i===r.head;
   g.save();if(q.done===0)g.globalAlpha=Math.max(0,.4-(low-line)/90);
   if(waits){const beat=calm.matches?.6:.5+.5*Math.sin(now/170);g.shadowColor=color;g.shadowBlur=10+16*beat}
   const body=g.createLinearGradient(0,high,0,low);body.addColorStop(0,color+'b8');body.addColorStop(1,color);
   g.fillStyle=body;pill(g,x,high,wideness,tall,12);g.fill();g.shadowBlur=0;
   g.fillStyle='#ffffff8c';pill(g,x+5,high+4,wideness-10,Math.min(9,tall*.25),5);g.fill();
   g.lineWidth=waits?3:1.5;g.strokeStyle=waits?'#fff':'#ffffffa6';pill(g,x,high,wideness,tall,12);g.stroke();
   if(q.notes.length>1){g.fillStyle='#2a1e5ab3';const n=Math.min(6,q.notes.length);for(let k=0;k<n;k++){g.beginPath();g.arc(x+wideness/2+(k-(n-1)/2)*9,low-12,2.6,0,7);g.fill()}}
   g.restore()
  }
  for(let i=0;i<lanes;i++){const age=(now-r.flash[i])/380;if(age<1&&(r.way!=='beat'||r.combo)){g.globalAlpha=1-age;g.lineWidth=3*(1-age)+.5;g.strokeStyle=paint[i];g.beginPath();g.ellipse(left+(i+.5)*lane,line,lane*(.25+.5*age),lane*(.1+.2*age),0,0,7);g.stroke();g.globalAlpha=1}}
  r.sparks=r.sparks.filter(s=>now-s.born<s.life);
  for(const s of r.sparks){const u=(now-s.born)/1000,x=left+(s.lane+.5+s.x*.6)*lane+s.vx*70*u,y=line+s.vy*150*u+190*u*u,left_=1-(now-s.born)/s.life;star(g,x,y,s.big*(.5+left_),s.color,left_)}
 }
 function star(g,x,y,q,color,a){g.globalAlpha=a;g.fillStyle=color;g.beginPath();for(let k=0;k<8;k++){const l=k%2?q*.38:q*1.5,t=k*Math.PI/4;g.lineTo(x+Math.sin(t)*l,y-Math.cos(t)*l)}g.fill();g.fillStyle='#fff';g.beginPath();g.arc(x,y,q*.35,0,7);g.fill();g.globalAlpha=1}
 // The whole keyboard, for playing whatever comes to mind.
 function spread(w){const n=w>760?15:w>480?11:8;return {n,wide:w/n}}
 const keyAt=i=>r.base+12*Math.floor(i/7)+white[i%7];
 const top=h=>h-Math.min(230,h*.62);
 function find_(x,y,w,h){
  const {n,wide}=spread(w),y0=top(h);if(y<y0-30)return null;
  if(y<y0+(h-y0)*.6)for(let i=0;i<n;i++)if(![2,6].includes(i%7)&&i<n-1&&Math.abs(x-(i+1)*wide)<wide*.32)return keyAt(i)+1;
  return keyAt(Math.max(0,Math.min(n-1,Math.floor(x/wide))))
 }
 function hold(id,key){
  const old=r.down.get(id);if(old?.key===key)return;if(old)old.bar.up=performance.now();
  if(key===null){r.down.delete(id);return}
  const bar={key,born:performance.now()};r.bars.push(bar);r.down.set(id,{key,bar});playKey(key,{loud:.9,long:.7});bow(key%2?1:0)
 }
 function board(g,w,h,now){
  const {n,wide}=spread(w),y0=top(h),held=new Set([...r.down.values()].map(q=>q.key)),spot=key=>{const o=key-r.base,i=Math.floor(o/12)*7,k=o%12,j=white.indexOf(k);return j>=0?[(i+j)*wide+3,wide-6]:[(i+white.indexOf(k-1)+1)*wide-wide*.3,wide*.6]};
  r.bars=r.bars.filter(b=>!b.up||now-b.up<1500);
  for(const b of r.bars){const [x,bw]=spot(b.key),low=y0-(b.up?(now-b.up)*.14:0),high=y0-(now-b.born)*.14,color=paint[b.key%4];if(x<-wide||x>w)continue;const v=g.createLinearGradient(0,Math.min(high,low-6),0,low);v.addColorStop(0,color+'00');v.addColorStop(1,color);g.fillStyle=v;pill(g,x,high,bw,Math.max(6,low-high),8);g.fill();if(!b.up)star(g,x+bw/2,y0-4,7+2*Math.sin(now/70),color,1)}
  for(let i=0;i<n;i++){const key=keyAt(i),on=held.has(key);g.fillStyle=on?paint[key%4]:'#fffdf6';g.beginPath();g.roundRect(i*wide+1.5,y0+(on?3:0),wide-3,h-y0-4,[3,3,10,10]);g.fill();if(!on){g.fillStyle='#d8cfe0';g.fillRect(i*wide+4,h-12,wide-8,4)}
   if(i%7===0||ui.mouse&&whiteKeys[i]){g.fillStyle='#5a4d7e';g.font='800 14px Nunito,sans-serif';g.textAlign='center';g.textBaseline='alphabetic';g.fillText(ui.mouse?(whiteKeys[i]||'').toUpperCase():'Đô',i*wide+wide/2,h-20)}}
  for(let i=0;i<n-1;i++)if(![2,6].includes(i%7)){const key=keyAt(i)+1,on=held.has(key);g.fillStyle=on?paint[key%4]:'#2a1e4a';g.beginPath();g.roundRect((i+1)*wide-wide*.3,y0,wide*.6,(h-y0)*.6+(on?2:0),[2,2,8,8]);g.fill();if(!on){g.fillStyle='#ffffff30';pill(g,(i+1)*wide-wide*.2,y0+5,wide*.4,(h-y0)*.44,5);g.fill()}}
 }

 // ---- Fingers and keys ------------------------------------------------------------
 const spotOf=e=>{const q=r.canvas.getBoundingClientRect();return {x:e.clientX-q.left,y:e.clientY-q.top,w:q.width,h:q.height}};
 function press(e){
  if(!r)return;e.preventDefault();const {x,y,w,h}=spotOf(e);
  // Nearer to the middle it sounds fuller. Every finger strikes for itself.
  if(r.kit){const q=padAt(kitOn(w,h),x,y);if(q)drumOn(q.pad,.98-.3*Math.min(1,q.off),x,y);return}
  if(r.way==='free'){r.canvas.setPointerCapture?.(e.pointerId);const key=find_(x,y,w,h);if(key!==null&&r.ready)hold(e.pointerId,key);return}
  const wide=Math.min(w,460);tap(Math.max(0,Math.min(lanes-1,Math.floor((x-(w-wide)/2)/wide*lanes))))
 }
 function slide(e){if(r?.way==='free'&&r.down.has(e.pointerId)){const {x,y,w,h}=spotOf(e);hold(e.pointerId,find_(x,y,w,h))}}
 function lift(e){if(r?.way==='free'&&r.down.has(e.pointerId))hold(e.pointerId,null)}
 function down(e){
  if(!r||!ui.alive||ui.sheetName||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,[contenteditable]'))return;
  const k=e.key.toLowerCase();
  if(k==='escape'){end();e.preventDefault();e.stopImmediatePropagation();return}
  if(r.kit){
   const p=padFor(k);if(!p||k===' '&&e.target.closest?.('button'))return;
   if(!e.repeat)drumOn(p,.92);e.preventDefault();e.stopImmediatePropagation();return
  }
  if(r.way==='free'){
   const i=whiteKeys.indexOf(k),key=i>=0?keyAt(i):Object.hasOwn(blackKeys,k)?r.base+blackKeys[k]:null;
   if(key!==null&&r.ready){if(!e.repeat)hold('k'+k,key);e.preventDefault();e.stopImmediatePropagation()}return
  }
  const lane=keysOf.includes(k)?keysOf.indexOf(k):'1234'.indexOf(k);
  if(lane>=0&&k.length===1){if(!e.repeat)tap(lane);e.preventDefault();e.stopImmediatePropagation()}
  else if(k===' '&&!e.target.closest?.('button')){pause();e.preventDefault()}
 }
 const up=e=>{if(r?.way==='free')hold('k'+e.key.toLowerCase(),null)},hidden=()=>{if(document.hidden)pause(true)};
 addEventListener('keydown',down,true);addEventListener('keyup',up);document.addEventListener('visibilitychange',hidden);
 const reachOf=base=>'Âm '+{36:'rất trầm',48:'trầm',60:'giữa',72:'cao'}[base];
 function octave(by){
  r.base=Math.max(36,Math.min(72,r.base+by));tone('tab',by>0?2:1);find('.nsTuneTop small').textContent=reachOf(r.base);
  find('[data-tune=lower]').disabled=r.base===36;find('[data-tune=higher]').disabled=r.base===72
 }
 const actions={
  way(b){book.way=b.dataset.way;note();tone('tab',1);redraw('[data-way='+book.way+']')},
  group(b){group=b.dataset.group;tone('tab',1);redraw('[data-group='+group+']')},
  song(b){begin(b.dataset.song)},free(){begin('')},again(){begin(r.song.id,r.way)},try(){begin(r.song.id,'beat')},
  list(){end(true);leave();app.layout();openSongs()},end(){end()},pause(){pause()},
  lower(){octave(-12)},higher(){octave(12)}
 };
 const redraw=q=>{app.openSheet('tunes',list());find('.nsSheet '+q)?.focus({preventScroll:true})};
 box.addEventListener('click',e=>{const b=e.target.closest?.('[data-tune]');
  // A finger that is still tapping does not choose what comes next.
  if(b?.closest('.nsTuneEnd')&&performance.now()-r?.ended<600)return;
  if(b&&!b.disabled)actions[b.dataset.tune]?.(b)
 });
 const endRecital=()=>end();
 function stopRecital(){end(true);keys.drop();removeEventListener('keydown',down,true);removeEventListener('keyup',up);document.removeEventListener('visibilitychange',hidden)}
 return {sitDown,openSongs,endRecital,stopRecital};
}
