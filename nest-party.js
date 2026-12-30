import {dances} from './nest-dance.js?v=f31e3864b624';
import {partyBeat} from './nest-beat.js?v=f31e3864b624';
import {clockOf,fest,volleyNow} from './nest-fest.js?v=f31e3864b624';
import {canPlay} from './nest-music.js?v=f31e3864b624';
import {cheers,galas,isGala} from './nest-galas.js?v=f31e3864b624';
import * as view from './nest-view.js?v=f31e3864b624';
import {icon} from './nest-view.js?v=f31e3864b624';
// A party at home: the owner opens it and calls friends, and everybody there
// dances, lets off fireworks and may use the things. nest-meet.js carries the word.
export function nestParty(app){
 const {ui,box,find,tone,toast,esc,offline,visit,mine,free}=app;
 const until=new Map(),kinds=new Map(),heats=new Map(),tones=new Map(),later=new Set(),asked=new Map(),beat=partyBeat(app.audio||(()=>null));
 let friends=null,turn=0,volley=0,fired=0,cheered=0,cued=0,step=0,picked=null,trial=null,tray='',said='',missed='';
 const place=()=>free()?null:ui.ctx.id||'',left=(home=place())=>home===null?0:Math.max(0,(until.get(home)||0)-Date.now()),feasting=()=>left()>0;
 // Which kind of party a home gives. A page from before the packs says nothing.
 const kindOf=(home=place())=>kinds.get(home)||'home',ownsGala=k=>k==='home'||ui.state.galas.includes(k);
 const setKind=(home,k)=>kinds.set(home,isGala(k)?k:'home'),forgetHome=home=>{until.delete(home);heats.delete(home);tones.delete(home)};
 const soon=(ms,run)=>{const id=setTimeout(()=>{later.delete(id);if(ui.alive&&ui.scene&&!ui.arriving&&!document.hidden)run()},ms);later.add(id)};
 const crowd=()=>ui.scene?.crowd.list.filter(q=>q.at===place())||[];
 // ---- The sheet ----------------------------------------------------------------
 function sheet(){
  if(mine()&&!feasting()){shop();return}
  app.openSheet('party',view.partySheet({mine:mine(),kind:galas[kindOf()],left:clockOf(left()),minutes:fest.minutes,owner:mine()?'':esc(ui.ctx.name),here:crowd().map(q=>esc(q.name)),friends:mine()&&feasting()?friends:[],offline:offline||!visit,waits:id=>Math.ceil(((asked.get(id)||0)-Date.now())/1000)}))}
 // The kinds of party, cheapest first. `picked` is the one that is looked at.
 function shop(k=picked){
  picked=isGala(k)?k:ui.state.gala;const top=find('.nsChoices')?.scrollTop||0;
  app.openSheet('party',view.galaShop(ui.state,app.user,picked));
  const list=find('.nsSheet .nsChoices');if(!list)return;
  list.scrollTop=top;list.querySelector('[aria-pressed=true]').scrollIntoView({block:'nearest',inline:'nearest'});
  const canvas=find('.nsSample canvas');if(!canvas)return;
  const sharp=Math.min(2,devicePixelRatio||1);canvas.width=Math.max(120,Math.round(canvas.clientWidth*sharp));canvas.height=Math.max(90,Math.round(canvas.clientHeight*sharp));ui.scene.galaPicture(canvas,picked)
 }
 function pickGala(k){shop(k);tone('tab',1)}
 function buyGala(){
  const state=ui.state,q=galas[picked];if(!mine()||ownsGala(picked)||!app.pay(q))return;
  state.galas.push(picked);state.gala=picked;app.user.nest=state;
  const kept=app.save(0)!==false;app.bar();tone('buy');shop();toast(kept?'Đã có '+q.name+'. Bấm Mở tiệc là lên sân khấu.':'Chưa lưu được gói tiệc.')
 }
 // The stage in the yard for a moment, before it is paid for.
 function tryGala(){
  if(!mine()||feasting()||picked==='home')return;
  if(ui.mode!=='walk')app.setMode('walk');
  trial={kind:picked,until:Date.now()+24000};app.shut();stages();
  ui.scene.viewStage();
  toast('Xem thử '+galas[picked].name+'. Người khác chưa thấy đâu.');
  soon(1400,()=>{if(trial){ui.scene.onStage('jets');tone('nest:jets')}});for(const [i,s] of galas[picked].shells.slice(-3).entries())soon(2600+i*900,()=>{if(trial){ui.scene.works(i*37+11,'',s);tone('nest:works')}})
 }
 // Tell the picture which homes have a stage now.
 function stages(){
  const at=place(),list=[];if(ui.arriving||at===null||ui.mode!=='walk'){trial=null;ui.scene.gala([]);return}
  if(trial&&(trial.until<Date.now()||at!==''||feasting()))trial=null;
  if(trial)list.push({here:true,kind:trial.kind});
  for(const home of until.keys())if(kindOf(home)!=='home')list.push({here:home===at,id:home,kind:kindOf(home),tint:tones.get(home)||0});
  ui.scene.gala(list)
 }
 async function party(){
  if(!mine()&&!feasting())return;
  sheet();tone('more');if(mine()&&feasting())await callList()
 }
 async function callList(){
  if(offline||!visit)return;
  const now=++turn;
  try{const all=await app.friendHomes();if(now!==turn||!ui.alive)return;friends=all.filter(f=>f.online||f.tele);if(ui.sheetName==='party')sheet()}
  catch(e){if(now===turn&&ui.alive&&ui.sheetName==='party'){friends=[];sheet();toast(e.message||'Chưa tải được danh sách bạn. Thử lại nhé.')}}
 }
 async function invite(id){
  if((asked.get(id)||0)>Date.now())return;
  asked.set(id,Date.now()+8000);sheet();setTimeout(()=>{if(ui.alive&&ui.sheetName==='party')sheet()},8050);
  try{await visit({garden:'party',target:id});tone('apply');toast('Đã mời '+(friends.find(f=>f.id===id)?.plain||'bạn')+' tới dự tiệc.')}
  catch(e){asked.delete(id);if(ui.alive){toast(e.message||'Chưa gửi được lời mời.');if(ui.sheetName==='party')sheet()}}
 }
 // ---- Opening and closing --------------------------------------------------------
 // A page that connects again tells the server what is left.
 const tellParty=()=>{const ms=(until.get('')||0)-Date.now();if(ms>0)app.say({party:Math.ceil(ms/1000),kind:kindOf(''),need:fest.heat})};
 function openParty(){
  if(!mine()||feasting())return;
  if(ui.mode!=='walk')app.setMode('walk');
  const kind=ownsGala(picked)?picked:ui.state.gala;
  if(ui.state.gala!==kind){ui.state.gala=kind;app.keep()}
  trial=null;forgetHome('');setKind('',kind);until.set('',Date.now()+galas[kind].minutes*60000);friends=null;tellParty();stages();ui.scene.viewStage();begin();sheet();callList();
  toast(kind==='home'?'Mở tiệc rồi! Mời bạn bè tới chung vui nhé.':galas[kind].name+' mở màn! Sân khấu ở ngay trước cổng.')
 }
 // Up to the dance floor, from wherever the player is.
 function toStage(){
  const {scene}=ui,at=scene.stageAt;app.shut();if(!feasting()||scene.playing||scene.hero?.rest&&!scene.rise())return;
  if(!scene.go(0,at.x+(Math.random()-.5)*4,at.z+(Math.random()-.5)*3))toast('Đường ra sân khấu đang bị chắn.');else tone('tab',3)
 }
 function closeParty(){if(!mine()||!feasting())return;forgetHome('');app.say({party:0});app.shut();over()}
 function begin(){volley=volleyNow();tone('nest:works');fire(volley*4+2,place());bar()}
 function over(){tray='';stages();if(ui.scene?.hero?.dance)ui.scene.dance(0);tone('close');bar();toast('Tiệc tan rồi. Hẹn lần sau nhé!')}
 // Word from the server: this home, or the one next door, has a party.
 function hearParty(home,ms,kind,heat){
  const was=left(home);
  if(ms>0){
   until.set(home,Date.now()+ms);heats.set(home,heat||0);
   // The server may not know yet what the owner has just bought.
   if(home||!was||kind!=='home')setKind(home,kind)
  }else forgetHome(home);
  if(ui.scene)stages();
  if(home!==place())return;
  if(ms>0&&!was){begin();missed=home?'Nhà '+ui.ctx.name+' đang mở tiệc! '+(kindOf(home)==='home'?'Cứ dùng đồ thoải mái nhé.':'Sân khấu ở ngay trước cổng.'):'Tiệc nhà bạn vẫn đang vui, còn '+clockOf(ms)+'.'}else if(!(ms>0)&&was)over()
 }
 const watching=home=>left(home)>0&&!ui.sheetName&&ui.mode==='walk'&&!!ui.scene&&!ui.arriving;
 // The number picks one of the shapes that come with the party.
 function fire(seed,home){const list=galas[kindOf(home)].shells;ui.scene.works(seed,home,list[seed%list.length])}
 function hearWorks(home,seed){if(watching(home)){fire(seed,home);if(home===place())tone('nest:works')}}
 function hearHeat(home,heat,seed){
  if(!left(home))return;heats.set(home,heat);if(home===place())bar();
  if(seed!==undefined&&watching(home))show(home,seed)
 }
 // All guests together have filled the bar: flames, paper and rockets for a while.
 function show(home,seed){
  const kind=kindOf(home),{rank,shells:list}=galas[kind],own=home===place(),still=()=>watching(home)&&(home===place())===own;
  if(own){
   tone('nest:show');toast('Đại tiệc bùng nổ!');ui.scene.onStage('jets');
   for(const [ms,name] of [[500,'rain'],[1900,'jets'],[2600,{royal:'petals',lantern:'lamps',galaxy:'lamps',phoenix:'petals'}[kind]||'rain'],[3600,'jets']].slice(0,2+Math.min(2,rank)))soon(ms,()=>{if(still())ui.scene.onStage(name)})
  }
  for(let i=0;i<(own?5+rank*2:3);i++)soon(300+i*430,()=>{if(still())ui.scene.works(seed+i*53,home,list[(seed+i)%list.length])})
 }
 // Without a line to the server the player warms the party up alone.
 function alone(){const heat=(heats.get(place())||0)+100/fest.heat;hearHeat(place(),heat>=99.5?0:Math.round(heat),heat>=99.5?Math.floor(Math.random()*1e6):undefined)}
 // ---- Cheers, and what the host has at hand ---------------------------------------
 function cheer(i){
  const q=cheers[i],now=performance.now(),{hero}=ui.scene;if(!q||!feasting()||!hero||now-cheered<450)return;
  cheered=now;ui.scene.express(q.arms);ui.scene.throwUp(i,hero);tone(q.id==='clap'?'nest:clap':q.id==='toast'?'nest:spark':q.id==='popper'?'fx:pop':'tab',i%4);
  if(!app.say({cheer:i}))alone()
 }
 function hearCheer(home,i,by){
  if(home!==place()||!watching(home)||!cheers[i])return;
  const q=ui.scene.crowd.list.find(q=>q.id===by);if(!q?.shown||!q.now)return;
  ui.scene.throwUp(i,{x:q.now[2],y:q.now[3],z:q.now[4]});if(cheers[i].id==='clap')tone('nest:clap')
 }
 function cue(name,form=0){
  const now=performance.now();if(!mine()||!feasting())return;
  if(cued&&now-cued<1000){tone('back');return}
  cued=now;
  const v=name==='shell'?Math.floor(Math.random()*9e4)*10+form:name==='tint'?((tones.get('')||0)+1)%5:name==='call'?step%dances.length:Math.floor(Math.random()*9);
  const sent=app.say({cue:name,v});play('',name,v,true);if(!sent)alone()
 }
 function play(home,name,v,own=false){
  const {scene}=ui,at=home===place();
  if(name==='tint'){tones.set(home,v);stages();if(at)tone('tab',v%4);return}
  if(!watching(home)&&!own)return;
  if(name==='shell'){scene.works(v,home,v%10);if(at)tone('nest:works')}
  else if(!at)return;
  else if(name==='jets'){scene.onStage('jets');tone('nest:jets')}
  else if(name==='rain'){scene.onStage(['rain','petals','lamps'][v%3]);tone('nest:harp')}
  else if(name==='call'){
   const {hero}=scene;if(!own)toast('Chủ nhà gọi cả tiệc cùng nhảy!');tone('fx:pop');
   if(hero&&!scene.playing&&!hero.rest&&!hero.path.length&&!scene.crossing){scene.dance(v%dances.length+1);bar()}
  }
 }
 function hearCue(home,name,v){if(left(home))play(home,name,v)}
 function toggleTray(){tray=tray?'':'cheer';tone(tray?'more':'close');bar()}
 function swapTray(){tray=tray==='host'?'cheer':'host';tone('tab',2);bar()}
 // ---- What everybody does ---------------------------------------------------------
 function dance(){
  const {scene}=ui,{hero}=scene;if(!feasting()||!hero||ui.arriving||scene.crossing)return;
  if(scene.playing){toast('Dừng việc đang làm rồi ra nhảy nhé.');return}
  if(hero.rest&&!scene.rise())return;
  hero.path=[];hero.then=null;
  const i=step++%dances.length;scene.dance(i+1);tone('tab',i%4);bar()
 }
 function partyWorks(){
  if(!feasting())return;const now=performance.now(),wait=fest.wait*1000-(now-fired);
  if(fired&&wait>0){toast('Pháo đang nạp, chờ '+Math.ceil(wait/1000)+' giây nhé.');return}
  fired=now;const seed=Math.floor(Math.random()*1e6);const sent=app.say({works:seed});fire(seed,place());tone('nest:works');if(!sent)alone()
 }
 // ---- The bar and the clock --------------------------------------------------------
 function bar(){
  const el=find('.nsParty');if(!el)return;
  const show=feasting()&&ui.mode==='walk'&&!!ui.scene?.hero;el.hidden=!show;box.classList.toggle('feast',show);
  if(!show){said='';return}
  if(tray==='host'&&!mine())tray='cheer';box.classList.toggle('cheering',!!tray);
  const n=crowd().length+1,key=ui.scene.hero.dance||0;
  // Only the clock changes every second, and the buttons stay under the finger.
  const kind=kindOf(),mark=[n,key,tray,kind].join();
  if(said!==mark){
   said=mark;const focus=el.contains(document.activeElement)&&document.activeElement.outerHTML;
   const along=el.querySelector('.nsTray .nsList')?.scrollLeft||0;
   el.innerHTML='<button data-do="party" aria-label="Tiệc, '+n+' người. Xem tiệc">'+icon('party')+'<span><b>Tiệc</b><small><i></i> · '+n+'<u> người</u>'+icon('friends')+'</small></span></button><button data-do="dance" aria-label="'+(key?'Đang nhảy '+dances[key-1][0]+'. Đổi điệu':'Nhảy')+'" aria-pressed="'+!!key+'">'+icon('music')+'<em>'+(key?dances[key-1][0]:'Nhảy')+'</em></button><button data-do="partyWorks" aria-label="Bắn pháo hoa">'+icon('works')+'<em>Pháo</em></button><button data-do="tray" aria-label="Khuấy động" aria-expanded="'+!!tray+'">'+icon('flame')+'<em>Vui</em></button>'+(tray?view.partyTray(tray,mine(),galas[kind],kind):'');
   const row=el.querySelector('.nsTray .nsList');if(row)row.scrollLeft=along;
   if(focus)[...el.querySelectorAll('button')].find(b=>b.outerHTML===focus||b.dataset.do==='tray')?.focus({preventScroll:true})
  }
  const heat=heats.get(place())||0;el.querySelector('i').textContent=clockOf(left());el.style.setProperty('--heat',heat+'%');const line=el.querySelector('.nsHeat b');if(line)line.textContent=heat+'%'
 }
 function tick(){
  if(!ui.alive||!ui.scene)return;
  for(const [home,at] of until)if(at<=Date.now()){
   forgetHome(home);if(home==='')app.say({party:0});else if(home===ui.ctx.id)app.changedHome(home);if(home===place()){if(ui.sheetName==='party')app.shut();over()}
  }
  // Homes out of sight say nothing any more, not even that their party is over.
  if(!ui.arriving)for(const home of until.keys())if(home&&home!==place()&&!ui.scene.beside.includes(home))forgetHome(home);
  stages();
  const live=feasting();bar();
  if(live&&missed&&!ui.arriving&&!ui.sheetName){toast(missed);missed=''}
  // Somebody at an instrument is the music. The one who plays has the floor.
  const band=live&&(ui.recital||canPlay(ui.scene.playing?.it.id)||ui.scene.crowd.playing(canPlay));
  if(live&&!band&&!ui.arriving&&app.user.sound)beat.play(kindOf());else beat.hush();
  const now=volleyNow();if(now===volley)return;volley=now;
  if(ui.arriving||ui.sheetName||ui.mode!=='walk'||document.hidden)return;
  for(const home of until.keys())if(home===place()||ui.scene.beside.includes(home)){
   fire(now,home);if(home===place())tone('nest:works');
   // The grander the party, the more rockets follow the first.
   for(let i=1;i<=(galas[kindOf(home)].rank+1)>>1;i++)soon(i*420,()=>{if(watching(home))fire(now+i*31,home)})
  }
 }
 const timer=setInterval(tick,250);
 // An invitation that was accepted while the player is already in Tổ Ấm.
 function called(e){
  if(!ui.alive||!ui.state)return;e.preventDefault();
  if(e.detail===ui.ctx.id){toast('Bạn đang ở tiệc này rồi.');return}
  if(ui.arriving||ui.scene?.crossing){toast('Đang đi dở, thử lại sau một chút nhé.');return}
  app.teleport(e.detail)
 }
 window.addEventListener('nestparty',called);
 function endFest(){clearInterval(timer);for(const id of later)clearTimeout(id);later.clear();window.removeEventListener('nestparty',called);until.clear();beat.end()}
 return {toStage,pickGala,buyGala,tryGala,cheer,hearCheer,cue,hearCue,hearHeat,toggleTray,swapTray,party,openParty,closeParty,invite,tellParty,hearParty,hearWorks,dance,partyWorks,feasting,endFest};
}
