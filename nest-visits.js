// Visits: finding friends, calling on them, and the neighbours over the bridge.
import {knownFriends,rememberFriend} from './known-friends.js?v=5027aef10d0d';
import {walkways} from './nest-walk.js?v=5027aef10d0d';
import {decode,lotOf} from './nest-rules.js?v=5027aef10d0d';
import * as view from './nest-view.js?v=5027aef10d0d';
import {portals} from './nest-data.js?v=5027aef10d0d';
import {openSky} from './nest-weather.js?v=5027aef10d0d';
import {neighbourhood} from './nest-neighbours.js?v=5027aef10d0d';
import {offlineTime} from './plaza.js?v=5027aef10d0d';
import {cover,sips,painted} from './nest-loading.js?v=5027aef10d0d';
import {warp} from './nest-warp.js?v=5027aef10d0d';

export function nestVisits(app){
 const {ui,name,profile,tone,toast,esc,offline,visit,find,mine,free,picture,count,bar,dock,drawer,setMode,skyline,furnish,openSheet,shut,visitor,box}=app;
 async function findFriends(){
  if(offline||!visit){toast('Vào mạng để xem bạn bè nhé.');return}
  const turn=++asking;tone('friends');openSheet('friends',view.neighbours(null,ui.ctx.kind==='guest'));
  try{
   const [homes]=await Promise.all([friendHomes(),app.loadLinks()]);
   if(turn!==asking||!ui.alive||ui.sheetName!=='friends')return;
   ui.friends=homes;sought='';openSheet('friends',view.neighbours(homes,ui.ctx.kind==='guest',ui.links));watchFriends(homes,turn)
  }
  catch(e){if(turn===asking&&ui.sheetName==='friends'&&ui.alive){shut();toast(e.message||'Chưa tải được danh sách bạn. Thử lại nhé.')}}
 }
 // Whoever is online comes first, then homes visited before, then the rest.
 async function friendHomes(q){
  const known=knownFriends(),{homes,now}=await visit({garden:'homes',all:true,known,q});

  const live=await visit({garden:'street',ids:homes.map(h=>h.id)}).catch(()=>null);
  const online=new Set(live?.inside);
  const place=f=>f.level===0?99:known.includes(f.id)?known.indexOf(f.id):98;
  return homes.map(f=>({...f,tele:online.has(f.id),name:esc(f.name),plain:f.name,seen:f.online?'Đang online':now?offlineTime(f.lastSeen,now):'',here:f.id===ui.ctx.id})).sort((a,b)=>b.tele-a.tele||!!b.online-!!a.online||place(a)-place(b))
 }
 // The same list after an invitation or an answer, without asking again.
 function drawFriends(){
  if(ui.sheetName!=='friends')return;const list=find('.nsNeighbours'),panel=find('.nsBeside');
  if(panel)panel.outerHTML=view.linkPanel(ui.links);if(list&&ui.friends)list.innerHTML=view.friendRows(ui.friends,sought,ui.links)
 }
 let sought='';
 // Typing asks once the player pauses, and only the last answer is shown.
 let asking=0;
 function watchFriends(homes,turn,q){
  const list=find('.nsNeighbours');
  if(!list||!homes.length)return;
  const current=()=>ui.alive&&turn===asking&&list.isConnected;
  setTimeout(async()=>{
   if(!current())return;
   if(!document.hidden){
    const reply=await visit({garden:'street',ids:homes.map(h=>h.id)}).catch(()=>null);
    if(!current())return;
    const inside=new Set(reply?.inside);
    if(homes.some(f=>f.tele!==inside.has(f.id))){
     for(const f of homes)f.tele=inside.has(f.id);
     list.innerHTML=view.friendRows(homes,q,ui.links)
    }
   }
   watchFriends(homes,turn,q)
  },5000)
 }
 function searchFriends(q){
  const turn=++asking;
  setTimeout(async()=>{
   if(turn!==asking||!ui.alive)return;
   try{const homes=await friendHomes(q),list=find('.nsNeighbours');if(turn===asking&&ui.alive&&list){ui.friends=homes;sought=q;list.innerHTML=view.friendRows(homes,q,ui.links);watchFriends(homes,turn,q)}}
   catch(e){if(turn===asking&&ui.alive)toast(e.message||'Chưa tải được danh sách bạn. Thử lại nhé.')}
  },450)
 }
 // `tour` is a look at a home of the weekly board: its owner is no friend for that.
 function enterGuest(id,who,nest,next,tour,near){
  if(!tour)rememberFriend(id);shut();ui.outing.cut();ui.level=nest.level;ui.home=next;ui.ctx={kind:'guest',tour,locked:nest.locked||'',bridge:nest.bridge,id,name:who,score:nest.score,shine:nest.shine,finds:nest.finds};lane?.keep(id,who,nest,near);ui.last=picture();ui.past=[];ui.ahead=[];
   ui.scene.leave();ui.scene.view.f=0;ui.onFloor=0;ui.scene.load(ui.home,ui.level);ui.scene.setAir(openSky(),{now:true,calm:false});ui.scene.frameAll({yaw:.62,now:true});setMode('walk','gate');app.askHearts();
 }
 // ---- Tele -------------------------------------------------------------------
 // The effect draws the player up into the air. A stream of light then hides that the
 // next home is built, and the same effect drops them at the other end.
 const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,wait=ms=>new Promise(done=>setTimeout(done,ms));
 // One journey: `open` says that it was called off, close() does so.
 const journey=()=>({open:false,veil:null,close(){this.open=true;this.veil?.close()}});
 // The end of a journey, also of one that was called off: nobody is left in the air.
 function settle(trip){
  trip.veil?.close();if(ui.arriving!==trip)return;
  ui.arriving=null;ui.homing=false;box.classList.remove('homing');
  if(ui.alive&&!trip.landed)ui.scene?.above(null);
  const way=ui.alive&&ui.scene?.lifting;if(way==='hover'||way==='up')ui.scene.lift('down',{time:.35,from:way==='up'?3:.42})
 }
 // Off the chair or out of the car, and with the camera on the player: whoever has
 // looked elsewhere would see nothing happen.
 function ready(){
  const {scene}=ui;shut();app.drop();if(ui.mode!=='walk')setMode('walk');
  ui.outing.cut();if(scene.hero.rest&&!scene.rise())scene.stand();
  const {hero}=scene;hero.path=[];hero.then=null;hero.dance=0;ui.onFloor=hero.f;scene.set({f:hero.f,out:false});scene.locate();app.side();
  // Everything is seen from straight above, whichever camera is in use.
  if(!calm()){scene.lift('hover');scene.above(hero)}
 }
 // Everything that may take long runs behind the light. Called with nothing in the way.
 async function ascend(trip){
  const {portal}=ui.state,{scene}=ui,{hero}=scene,time=app.leaveTime(portal);
  tone(portals[portal].grand?'tele:'+portal:'tele:up');app.flash(portal,{f:hero.f,x:hero.x,y:hero.y,z:hero.z});
  if(!calm())scene.lift('up',{time:time/1000,from:6});
  await wait(time-170);if(!ui.alive||trip.open)return false;
  trip.veil=warp(portal,()=>{trip.open=true;settle(trip)},scene.cam==='first'&&!scene.overhead?0:scene.screen(hero.x,hero.y,hero.z).x);
  await wait(260);return ui.alive&&!trip.open
 }
 function arrive(trip){
  const {portal}=ui.state,{hero}=ui.scene;app.unflash();trip.landed=true;
  if(!calm())ui.scene.above(hero,{now:true,hold:app.flashTime(portal)/1000-.25});
  tone(portals[portal].grand?'tele:'+portal:'tele:down');app.flash(portal,hero);
  if(!calm()){const q=app.landing(portal);ui.scene.lift('down',{...q,from:Math.min(q.from??5.5,5.5)})}
  app.announceArrival()
 }
 async function teleport(target,door){
  if(ui.arriving||!ui.alive||free()||!visit||offline||!door&&!ui.scene.hero)return;
  const trip=journey(),rest=sips();ui.arriving=trip;trip.veil=door?.take(null);
  if(!door)ready();
  try{
   const locate=()=>visit({garden:'tele',target});
   let friend=await locate();
   if(!ui.alive||trip.open)return;
   const id=friend.at,change=id!==(ui.ctx.id||''),ask=change&&id?visit({garden:'home',target:id}):null;ask?.catch(()=>{});
   // The way up is the time in which the home of the friend arrives.
   if(!door&&!await ascend(trip))return;
   let home=ui.home,level=ui.level;const guest=await ask;
   if(!ui.alive||trip.open)return;
   if(change){
    const state=id?guest.nest:ui.state;
    level=state.level;home=decode(state.plan,{level,own:state.own,paid:state.skins,counts:state.counts});
    if(!await furnish(trip.veil,rest,home.items,.95,.99,state.shine)||trip.open)return;
    friend=await locate();
    if(!ui.alive||trip.open)return;
    if(friend.at!==id)throw Error('Bạn ấy vừa đổi nhà. Bấm Tele lại nhé.')
   }
   const {f,x,z}=friend,ways=change?walkways(home,level):ui.scene.ways();
   // Two steps away, so that a first-person view shows the friend and not a head.
   const near=ways.beside(f,x,z,[friend,...(change?[]:ui.scene.crowd.guests())],2);
   if(!near||Math.hypot(near.x-x,near.z-z)>4)throw Error('Chưa có chỗ đứng gần bạn ấy.');
   shut();app.drop();ui.outing.cut();
   if(change){
    if(guest)enterGuest(id,guest.name,guest.nest,home,false,guest.near||null);
    else app.goHome()
   }else if(ui.mode!=='walk')setMode('walk');
   const scene=ui.scene;
   scene.set({f,out:false});ui.onFloor=f;app.put(near);
   scene.hero.yaw=Math.atan2(x-near.x,z-near.z);
   approach(near);rememberFriend(target);
   app.warmFlash(ui.state.portal);if(change)await scene.prepare(rest);
   if(!ui.alive||trip.open)return;
   trip.veil.close();arrive(trip);
   told((change&&app.whyLocked())||'Đã đến cạnh '+friend.name+'.')
  }catch(e){if(ui.alive){toast(e.message||'Chưa thể Tele. Thử lại nhé.')}}
  finally{settle(trip)}
 }
 // The camera waits at the spot before the picture opens.
 function approach({x,z}){
  const {scene}=ui,{hero}=scene;
  if(scene.cam==='free')Object.assign(scene.goal,{x,z,y:hero.y+.6,dist:10,pitch:.76});
  else{app.walkView();Object.assign(scene.goal,{x:hero.x,y:hero.y+1.3,z:hero.z})}
  app.side();scene.flush()
 }
 // Words wait until a masterpiece is over, so that they do not cover it.
 const told=words=>{const wait=portals[ui.state.portal].grand?app.flashTime(ui.state.portal):0,{id}=ui.ctx;if(!wait)toast(words);else setTimeout(()=>{if(ui.alive&&ui.ctx.id===id)toast(words)},wait)};
 // The way back from a friend: the effect takes the player away here and sets them
 // down at their own gate. A room built for a guest is left as before.
 async function goBack(){
  if(ui.arriving)return;
  tone('back');
  if(ui.ctx.kind!=='guest'||ui.mode!=='walk'||!ui.scene.hero){app.goHome();return}
  const trip=journey();ui.homing=true;ui.arriving=trip;box.classList.add('homing');
  try{
   ready();if(!await ascend(trip))return;
   const rest=sips(),{plan,level,own,skins:paid,counts}=ui.state;
   if(!await furnish(trip.veil,rest,decode(plan,{level,own,paid,counts}).items,.2,.75,ui.state.shine)||trip.open)return;
   app.goHome();
   await ui.scene.prepare(rest);if(!ui.alive)return;
   trip.veil.close();arrive(trip);told('Về tới nhà rồi!')
  }catch(e){
   console.error(e);if(ui.alive&&ui.ctx.kind==='guest')app.goHome()
  }finally{settle(trip)}
 }
 async function callOn(id,tour){
  const way=cover({title:'Thăm nhà bạn',say:'Đang gõ cửa…'});
  try{
   const {nest,name:who,near}=await visit({garden:'home',target:id});if(!ui.alive||way.open)return;
   const next=decode(nest.plan,{level:nest.level}),rest=sips();way.step(.3,'Đang sang nhà '+who+'…');if(!await furnish(way,rest,next.items,.35,.85,nest.shine||{})||way.open)return;
   way.take(null);enterGuest(id,who,nest,next,tour,near||null);
   way.step(.92);await ui.scene.prepare(rest);if(!ui.alive)return;ui.scene.comeDown();await way.done();tone('bloom');if(app.whyLocked())toast(app.whyLocked())
  }catch(e){way.close();if(ui.alive)toast(e.message||'Nhà này tạm đóng cửa.')}
 }
 // Friends live on the islands beside this one. A bridge leads over, and the
 // walk goes on in the next home as if it were one street.
 const lane=visit&&!offline?neighbourhood({profile:profile??name,visit,known:knownFriends}):null;
 let calls=0;
 let pointed=false;
 // Coalesce repeated saves, and discard any reply overtaken by another save.
 const pending=new Map();
 function changedHome(id){
  if(!lane||!id||!ui.alive)return;
  const old=pending.get(id);if(old){old.again=true;return}
  const job={again:false,retry:1000};pending.set(id,job);
  const later=ms=>setTimeout(refresh,ms);
  const visible=()=>ui.ctx.id===id||ui.scene.beside.includes(id);
  async function refresh(){
   if(!ui.alive||!visible()){pending.delete(id);return}
   const {scene}=ui;
   // A bridge still owns the destination until the last step.
   const busy=()=>ui.arriving||scene.crossing||scene.hero?.over&&scene.hero.then===scene.hero.over;
   if(busy()){later(350);return}
   job.again=false;
   let reply;
   try{reply=await visit({garden:'home',target:id})}
   catch(e){
    if((!e.status||e.status===429||e.status>=500)&&ui.alive&&visible()){
     job.retry=Math.min(job.retry*2,30000);later(job.retry);return
    }
    pending.delete(id);return
   }
   if(!ui.alive||!visible()){pending.delete(id);return}
   if(job.again||busy()){later(200);return}
   pending.delete(id);
   const {nest,name:who,near}=reply;
   if(!lane.keep(id,who,nest,near||null)&&ui.ctx.id!==id)return;
   if(ui.ctx.id===id)refreshGuest(nest,who);
   nextDoor()
  }
  later(100)
 }
 // The owner has just got off. The save with the new place comes seconds later.
 function parkedAt(id,[kind,x0,z0,x,z,r,y,t]){
  if(ui.ctx.kind!=='guest'||ui.ctx.id!==id)return;
  const it=ui.home.items.find(o=>o.id===kind&&!o.f&&Math.abs(o.x-x0)<.01&&Math.abs(o.z-z0)<.01);
  if(!it||ui.scene.playing?.kind==='ride'&&ui.scene.playing.it===it)return;
  Object.assign(it,{x,z,r,y});if(t)it.t=t;else delete it.t;
  ui.last=picture();ui.scene.refresh('items')
 }
 function refreshGuest(nest,who){
  const {scene}=ui,{level,score,shine,finds,bridge,locked,plan}=nest;
  app.lockTo(locked||'');
  // Against what stands here now, not what was loaded once: a piece may have moved since.
  const layout=level!==ui.level||JSON.stringify(plan)!==app.picture();
  const stars=JSON.stringify(shine)!==JSON.stringify(ui.ctx.shine),grew=level>ui.level;
  Object.assign(ui.ctx,{score,shine,finds,bridge,name:who});
  if(layout){
   const next=decode(plan,{level}),h=scene.hero;
   // A plan may remove the floor, seat or vehicle that the visitor was using.
   const riding=scene.playing,used=riding?.it||h?.rest?.it;
   const same=used&&next.items.find(it=>it.id===used.id&&it.f===used.f&&it.x===used.x&&it.z===used.z&&it.r===used.r&&it.s===used.s&&it.c===used.c);
   const keep=riding?.foreign||same;
   if(!keep){ui.outing.cut();if(h?.rest)scene.stand()}
   if(same&&!riding?.foreign){
    Object.assign(used,same);next.items[next.items.indexOf(same)]=used
   }
   ui.home=next;ui.level=level;ui.last=picture();scene.load(next,level,keep?riding:null);
   if(h&&!keep){
    const ways=scene.ways(),{f,x,z}=h;
    const spot=ways.free(f,x,z)?{f,x,z}:ways.landing(f,x,z)||ways.landing(0,0,lotOf(level).d/2);
    if(spot){
     app.put(spot);ui.onFloor=spot.f;scene.set({f:spot.f});
     if(!scene.chase&&(f!==spot.f||Math.hypot(spot.x-x,spot.z-z)>5))scene.frameFloor(spot.f)
    }
   }
   app.side();if(grew)app.friendGrown(who,level)
  }else if(stars)scene.refresh('items');
  app.seasons();bar();visitor()
 }
 async function nextDoor(){
  const at=ui.ctx.id||'',turn=++calls;if(!lane||free())return;
  try{
   const list=await lane.beside(at);if(!ui.alive||turn!==calls||ui.mode!=='walk'||free()||(ui.ctx.id||'')!==at)return;
   const near=mine()?ui.state.bridge:ui.ctx.bridge;
   const built=ui.scene.neighbours(list.map(({slot,id,name:who,nest})=>id?{slot,id,near,farStyle:nest.bridge,key:id+JSON.stringify(nest),label:'Nhà '+esc(who),name:'Nhà '+who,who,nest,home:decode(nest.plan,{level:nest.level}),level:nest.level,finds:nest.finds,shine:nest.shine}:
    {slot,id,near,farStyle:ui.state.bridge,key:'me',label:'Nhà mình',name:'Nhà mình',home:decode(ui.state.plan,{level:ui.state.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts}),level:ui.state.level,finds:ui.state.finds,shine:ui.state.shine}),lane.me);
   app.side();
   if(!pointed&&list.some(q=>q.id)&&mine()&&!ui.guide.on){
    pointed=true;
    if(!ui.arriving&&!ui.sheetName)toast('Chạm cầu để sang '+list.filter(q=>q.id).map(q=>'nhà '+q.name).join(' và ')+'.')
   }
   await built
  }catch{/* Without neighbours the home stands alone. */}
 }
 // Things are used in the home they belong to. Only a player's own vehicle, whose
 // origin is '', goes along over a bridge.
 const borrowed=()=>ui.outing.riding()&&!!(ui.scene.playing.origin??(ui.ctx.id||''));
 function crossTo(n){
  if(borrowed()){
   toast('Đồ nhà '+ui.ctx.name+' chỉ dùng tại đây. Xe về chỗ cũ, bạn đi bộ qua cầu nhé.');
   ui.outing.giveBack(()=>{if(ui.alive&&ui.mode==='walk')walkOver(n)});return
  }
  if(ui.outing.riding())ui.scene.playing.origin??='';
  else ui.outing.cut();
  walkOver(n)
 }
 function walkOver(n){
  if(!ui.scene.cross(n.slot,land)){tone('error');toast('Chưa có lối đi tới cây cầu.');return}
  if(n.home)prepareCrossing(n).catch(()=>{})
 }
 async function prepareCrossing(n){
  const scene=ui.scene,rest=sips(4),here=ui.home,active=()=>ui.alive&&ui.home===here&&ui.mode==='walk';
  await rest(true);
  if(!active())return;
  const steps=scene.readyHome(n.home,n.level,scene.view.out);
  while(!steps.next().done){await rest();if(!active())return}
  if(n.id&&!n.home.gala&&!n.arrival){n.arrival=walkways(n.home,n.level);await rest();if(!active())return}
  for(const it of n.home.items){scene.warm(it,n.shine?.[it.id]||0);await rest();if(!active())return}
 }
 // Whatever flies may come down in any home it is over. The player is at that home from now
 // on, still in the air: its own neighbours come into sight, and the flight may go on to them.
 function flyTo(n){
  if(borrowed()){toast('Xe của nhà '+ui.ctx.name+' chỉ đáp trong nhà này. Lấy xe của bạn để bay đi xa nhé.');return false}
  ui.scene.playing.origin??='';land(n,true);return true
 }
 function land(n,flown){
  if(!ui.alive||ui.mode!=='walk')return;
  shut();ui.trial=null;ui.past=[];ui.ahead=[];ui.onFloor=0;ui.unsaved=false;ui.level=n.level;
  if(n.id){rememberFriend(n.id);ui.ctx={kind:'guest',locked:n.nest.locked||'',bridge:n.nest.bridge,id:n.id,name:n.who,score:n.nest.score,shine:n.nest.shine,finds:n.nest.finds};ui.home=n.home||decode(n.nest.plan,{level:ui.level})}
  else{ui.ctx={kind:'mine'};ui.level=ui.state.level;ui.home=decode(ui.state.plan,{level:ui.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts})}
  ui.last=picture();ui.scene.walkOn(n,ui.home,ui.level);ui.scene.setAir(openSky(),{calm:false});count();
  app.askHearts();dock();bar();drawer();visitor();skyline();tone('bloom');toast(app.whyLocked()||(n.id?flown?'Đang bay trên nhà '+n.who+'. Bấm Xuống xe để đáp xuống.':'Bạn đang ở nhà '+n.who+'. Qua cầu để về.':'Về tới nhà rồi!'));
  // Give the new home a frame of its own before decoding up to four neighbours.
  const arrived=ui.home;
  painted().then(()=>{if(ui.alive&&ui.mode==='walk'&&ui.home===arrived)nextDoor()})
 }
 return {lane,drawFriends,friendHomes,changedHome,parkedAt,findFriends,searchFriends,callOn,teleport,goBack,nextDoor,crossTo,flyTo,borrowed};
}
