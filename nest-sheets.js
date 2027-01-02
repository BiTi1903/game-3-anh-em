// The sheets over the home, the next level, Kho báu and photos.
import {gameDate} from './clock.js?v=2b4fac6ec8a1';
import {photoURL,releasePhoto} from './photo-export.js?v=2b4fac6ec8a1';
import {painted} from './nest-loading.js?v=2b4fac6ec8a1';
import {items,levels,nestPay} from './nest-data.js?v=2b4fac6ec8a1';
import {inLot,lotOf} from './nest-rules.js?v=2b4fac6ec8a1';
import {isVip,jobOfDay,judge,newJobs} from './nest-orders.js?v=2b4fac6ec8a1';
import {isPrize,ladder,ladders,mayBuy,placeOf} from './nest-ladder.js?v=2b4fac6ec8a1';
import * as view from './nest-view.js?v=2b4fac6ec8a1';
import {icon} from './nest-view.js?v=2b4fac6ec8a1';

export function nestSheets(app){
 const {ui,user,tone,toast,onBack,box,find,free,vip,seen,keep,adopt,count,spend,bar,dock,layout,drawer,setMode,drop,pick,visitor}=app;
 let opener=null;
 function openSheet(key,html){
  const veil=find('.nsVeil'),el=find('.nsSheet');const first=veil.hidden;if(first)opener=document.activeElement;
  ui.sheetName=key;const top=el.querySelector('.nsBody')?.scrollTop||0,same=el.dataset.key===key;
  el.innerHTML=html??{
   grow:()=>view.growth(ui.state,ui.score,user.coins,ui.home.items.length),rise:()=>view.riseSheet(ui.state,ui.home.items.length),fresh:()=>view.freshSheet(ui.state,ui.home),orders:()=>view.orders(ui.state,{tab:ui.guests??=newJobs(ui.state).some(i=>!isVip(i))?'':'vip',daily:jobOfDay(ui.state,gameDate()),done:ui.state.order===gameDate(),user,coins:user.coins,score:ui.score.total}),catalogue:()=>view.catalogue(finding()),extras:()=>view.extras(ui.state,free()?null:ui.scene.sky,ui.ctx.kind!=='mine',ui.naming),help:()=>view.help(ui.ctx.kind==='guest'?'':free()?'job':'home'),brief:()=>view.brief(ui.ctx.job,judge(ui.ctx.job,ui.home),{vip:vip(),half:ui.home.items.length>0})
  }[key]();
  el.dataset.key=key;veil.hidden=false;el.setAttribute('aria-label',el.querySelector('h2')?.textContent||'Tổ Ấm');if(same)el.querySelector('.nsBody').scrollTop=top;
  (el.querySelector('footer .go:enabled')||el.querySelector('header button')).focus({preventScroll:true});
  if(first)document.dispatchEvent(new Event('sheetopen'));
  // Nothing moves behind a sheet once it is up.
  ui.scene.hush(true)
 }
 // Open the catalogue with the first screenful. Only extend that exact grid,
 // even when a second search or a different sheet replaces it during a frame.
 function deferCards(ids,context){
  const batch=24,chunk=i=>ids.slice(i,i+batch).map(id=>view.card(id,context)).join('');
  if(ids.length>batch)queueMicrotask(()=>{
   const grid=find('.nsFinds .nsCards');if(!grid)return;
   let i=batch;
   function more(){
    if(!grid.isConnected||!ui.alive||ui.sheetName!=='catalogue'||grid!==find('.nsFinds .nsCards'))return;
    grid.insertAdjacentHTML('beforeend',chunk(i));i+=batch;
    if(i<ids.length)requestAnimationFrame(more)
   }
   requestAnimationFrame(more)
  });
  return chunk(0)
 }
 const finding=()=>({...seen(),kind:ui.ctx.kind,job:ui.ctx.job,query:ui.query,sieve:ui.sieve,deferCards});
 function shut(){
  const veil=find('.nsVeil');if(!veil||veil.hidden)return false;
  veil.hidden=true;ui.sheetName='';find('.nsSheet').innerHTML='';ui.scene.hush(false);if(ui.photoUrl){releasePhoto(ui.photoUrl);ui.photoUrl=''}
  if(opener?.isConnected)opener.focus({preventScroll:true});
  document.dispatchEvent(new Event('sheetshut'));return true
 }
 // The squares that the lot has won shine for a while.
 function newLand(old){
  const lot=lotOf(ui.level),cells=[];
  for(let x=-lot.w/2;x<lot.w/2;x++)for(let z=-lot.d/2;z<lot.d/2;z++)if(!inLot(old,x,z))cells.push([x,z]);
  if(!cells.length)return;
  ui.scene.zone(cells);const {scene}=ui;setTimeout(()=>{if(ui.alive&&ui.scene===scene&&!ui.held&&!ui.shift)scene.zone([])},6000)
 }
 function levelUp(){
  // Ask the home itself once more before any gold is spent.
  count();const next=levels[ui.state.level];if(!next||ui.score.total<next.need||!spend(next.cost))return;
  const old=lotOf(ui.level);ui.state.level++;user.xp+=nestPay.up;ui.level=ui.state.level;adopt(app.grownPath(JSON.parse(ui.last),old));keep(true);tone('upgrade');shut();count();ui.scene.frameAll({k:1});newLand(old);bar();drawer();if(ui.mode==='walk')app.nextDoor();
  app.grown()
 }
 const showSet=id=>{openSheet('set',view.collection(ladders(ui.state,user).find(l=>l.set.id===id),seen()));find('.nsSheet').dataset.set=id};
 function takeRare(id){
  const {set}=placeOf(id),prize=isPrize(id);
  if(!mayBuy(id,ui.state,user)&&!(prize&&ladder(set,ui.state,user).now?.state==='gift')||!prize&&!spend(items[id].price))return;
  const again=ui.state.own[id]>0;ui.state.own[id]=(ui.state.own[id]||0)+1;keep(true);tone(prize?'bloomWin':'unlock');count();bar();dock();drawer();
  if(again){toast('Đã mua thêm '+items[id].name.toLowerCase()+'.');showSet(set.id)}else openSheet('found',view.found(id,ladder(set,ui.state,user)))
 }
 // Where the next piece of a collection is earned.
 function pursue(goal,id){
  if(goal==='kinds'){ui.query='';ui.sieve='moi';openSheet('catalogue');return}
  if(goal==='stars'||goal==='full'){ui.guests=null;openSheet('orders');return}
  if(goal==='skins'){shut();setMode('paint');return}
  if(goal==='gleam'){shut();if(ui.mode!=='deco')setMode('deco');ui.query='';ui.sieve='co';openSheet('catalogue');toast('Chọn một món, vào Thêm rồi bấm Nâng sao.');return}
  app.comeBackTo(id);onBack({door:{pets:'pets',fish:'fish',garden:'farm',guard:'greenhouse'}[goal]})
 }
 function placeRare(id){shut();if(ui.mode!=='deco')setMode('deco');pick(id)}
 // A temporary low angle for a portrait with the sky. Leave the preferred
 // camera and time of day alone, even when the user was in first person.
 let beforeSky=null;
 function skyView(){
  const scene=ui.scene;
  if(beforeSky){
   const {goal,out}=beforeSky;beforeSky=null;
   scene.live(ui.mode==='walk');scene.set({out});Object.assign(scene.goal,goal)
  }else{
   beforeSky={goal:{...scene.goal},out:scene.view.out};
   scene.live(ui.mode==='walk',false);scene.set({out:true});
   // The roof takes the lowest third, however tall the house is, and the rest is sky.
   scene.frameAll({yaw:.16,pitch:.12,y:8.8+Math.max(0,scene.crest-7)*.7,dist:app.wide()?28:36})
  }
  scene.skyward=!!beforeSky;
  const button=find('[data-do=skyView]');
  button.setAttribute('aria-pressed',!!beforeSky);
  button.innerHTML=beforeSky?icon('back')+'Góc cũ':icon('star')+'Ngắm trời'
 }
 function shoot(on){
  if(!on&&beforeSky)skyView();
  shut();drop();ui.shooting=on;const el=find('.nsShoot');el.hidden=!on;box.classList.toggle('shooting',on);ui.scene.grid(!on&&ui.mode==='build'&&!ui.scene.view.out);
  if(on)el.innerHTML='<button data-do="skyView" aria-pressed="false">'+icon('star')+'Ngắm trời</button><button data-do="unshoot">'+icon('back')+'Xong</button><button data-do="walls" aria-label="Đổi cách xem tường">'+icon('wallcut')+'</button><button data-do="out" aria-label="Xem mái nhà">'+icon('roof')+'</button><button class="go" data-do="snapNow">'+icon('camera')+'Chụp</button>';
  layout();visitor()
 }
 async function snapNow(){
  const button=find('[data-do=snapNow]');if(!button||button.getAttribute('aria-busy'))return;
  // The button answers first: a large picture takes a moment to draw.
  button.setAttribute('aria-busy','true');tone('shutter');await painted();
  if(!ui.alive||!button.isConnected||!ui.shooting)return;
  try{ui.photoUrl=await photoURL(ui.scene.photo(2))}catch(e){toast(e.message||'Không thể lưu ảnh.');return}finally{ui.scene?.afterPhoto();button.removeAttribute('aria-busy')}
  if(ui.alive)openSheet('photo',view.photo(ui.photoUrl))
 }
 // Tab stays inside an open sheet.
 box.addEventListener('keydown',e=>{
  if(e.key!=='Tab'||!ui.sheetName)return;
  const list=[...find('.nsSheet').querySelectorAll('button:enabled,a[href],input')],first=list[0],end=list.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();end.focus()}else if(!e.shiftKey&&document.activeElement===end){e.preventDefault();first.focus()}
 });
 return {openSheet,finding,shut,levelUp,showSet,takeRare,pursue,placeRare,shoot,skyView,snapNow};
}
