import {dances} from './nest-dance.js?v=488def5c0d98';
import {partyBeat} from './nest-beat.js?v=488def5c0d98';
import {clockOf,fest,volleyNow} from './nest-fest.js?v=488def5c0d98';
import {canPlay} from './nest-music.js?v=488def5c0d98';
import * as view from './nest-view.js?v=488def5c0d98';
import {icon} from './nest-view.js?v=488def5c0d98';
// A party at home: the owner opens it and calls friends, and everybody there
// dances, lets off fireworks and may use the things. nest-meet.js carries the word.
export function nestParty(app){
 const {ui,box,find,tone,toast,esc,offline,visit,mine,free}=app;
 const until=new Map(),asked=new Map(),beat=partyBeat(app.audio||(()=>null));
 let friends=null,turn=0,volley=0,fired=0,step=0,said='',missed='';
 const place=()=>free()?null:ui.ctx.id||'',left=(home=place())=>home===null?0:Math.max(0,(until.get(home)||0)-Date.now()),feasting=()=>left()>0;
 const crowd=()=>ui.scene?.crowd.list.filter(q=>q.at===place())||[];
 // ---- The sheet ----------------------------------------------------------------
 function sheet(){app.openSheet('party',view.partySheet({mine:mine(),on:feasting(),left:clockOf(left()),minutes:fest.minutes,owner:mine()?'':esc(ui.ctx.name),here:crowd().map(q=>esc(q.name)),friends:mine()&&feasting()?friends:[],offline:offline||!visit,waits:id=>Math.ceil(((asked.get(id)||0)-Date.now())/1000)}))}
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
 const tellParty=()=>{const ms=(until.get('')||0)-Date.now();if(ms>0)app.say({party:Math.ceil(ms/1000)})};
 function openParty(){
  if(!mine()||feasting())return;
  if(ui.mode!=='walk')app.setMode('walk');
  until.set('',Date.now()+fest.minutes*60000);friends=null;tellParty();begin();sheet();callList();
  toast('Mở tiệc rồi! Mời bạn bè tới chung vui nhé.')
 }
 function closeParty(){if(!mine()||!feasting())return;until.delete('');app.say({party:0});app.shut();over()}
 function begin(){volley=volleyNow();tone('nest:works');ui.scene.works(volley*4+2,place());bar()}
 function over(){if(ui.scene?.hero?.dance)ui.scene.dance(0);tone('close');bar();toast('Tiệc tan rồi. Hẹn lần sau nhé!')}
 // Word from the server: this home, or the one next door, has a party.
 function hearParty(home,ms){
  const was=left(home);
  if(ms>0)until.set(home,Date.now()+ms);else until.delete(home);
  if(home!==place())return;
  if(ms>0&&!was){begin();missed=home?'Nhà '+ui.ctx.name+' đang mở tiệc! Cứ dùng đồ thoải mái nhé.':'Tiệc nhà bạn vẫn đang vui, còn '+clockOf(ms)+'.'}else if(!(ms>0)&&was)over()
 }
 function hearWorks(home,seed){if(left(home)&&!ui.sheetName&&ui.mode==='walk'){ui.scene.works(seed,home);if(home===place())tone('nest:works')}}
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
  fired=now;const seed=Math.floor(Math.random()*1e6);app.say({works:seed});ui.scene.works(seed,place());tone('nest:works')
 }
 // ---- The bar and the clock --------------------------------------------------------
 function bar(){
  const el=find('.nsParty');if(!el)return;
  const show=feasting()&&ui.mode==='walk'&&!!ui.scene?.hero;el.hidden=!show;box.classList.toggle('feast',show);
  if(!show){said='';return}
  const n=crowd().length+1,key=ui.scene.hero.dance||0;
  // Only the clock changes every second, and the buttons stay under the finger.
  if(said!==n+':'+key){
   said=n+':'+key;
   el.innerHTML='<button data-do="party" aria-label="Tiệc, '+n+' người. Xem tiệc">'+icon('party')+'<span><b>Tiệc</b><small><i></i> · '+n+'<u> người</u>'+icon('friends')+'</small></span></button><button data-do="dance" aria-label="'+(key?'Đang nhảy '+dances[key-1][0]+'. Đổi điệu':'Nhảy')+'" aria-pressed="'+!!key+'">'+icon('music')+'<em>'+(key?dances[key-1][0]:'Nhảy')+'</em></button><button data-do="partyWorks" aria-label="Bắn pháo hoa">'+icon('works')+'<em>Pháo</em></button>'
  }
  el.querySelector('i').textContent=clockOf(left())
 }
 function tick(){
  if(!ui.alive||!ui.scene)return;
  for(const [home,at] of until)if(at<=Date.now()){
   until.delete(home);if(home==='')app.say({party:0});else if(home===ui.ctx.id)app.changedHome(home);if(home===place()){if(ui.sheetName==='party')app.shut();over()}
  }
  // Homes out of sight say nothing any more, not even that their party is over.
  if(!ui.arriving)for(const home of until.keys())if(home&&home!==place()&&!ui.scene.beside.includes(home))until.delete(home);
  const live=feasting();bar();
  if(live&&missed&&!ui.arriving&&!ui.sheetName){toast(missed);missed=''}
  // Somebody at an instrument is the music. The one who plays has the floor.
  const band=live&&(ui.recital||canPlay(ui.scene.playing?.it.id)||ui.scene.crowd.playing(canPlay));
  if(live&&!band&&!ui.arriving&&app.user.sound)beat.play();else beat.hush();
  const now=volleyNow();if(now===volley)return;volley=now;
  if(ui.arriving||ui.sheetName||ui.mode!=='walk'||document.hidden)return;
  for(const home of until.keys())if(home===place()||ui.scene.beside.includes(home)){ui.scene.works(now,home);if(home===place())tone('nest:works')}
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
 function endFest(){clearInterval(timer);window.removeEventListener('nestparty',called);until.clear();beat.end()}
 return {party,openParty,closeParty,invite,tellParty,hearParty,hearWorks,dance,partyWorks,feasting,endFest};
}
