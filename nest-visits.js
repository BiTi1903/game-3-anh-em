// Visits: finding friends, calling on them, and the neighbours over the bridge.
import {knownFriends,rememberFriend} from './known-friends.js?v=101ac2e26f3e';
import {walkways} from './nest-walk.js?v=101ac2e26f3e';
import {decode,lotOf} from './nest-rules.js?v=101ac2e26f3e';
import * as view from './nest-view.js?v=101ac2e26f3e';
import {openSky} from './nest-weather.js?v=101ac2e26f3e';
import {neighbourhood} from './nest-neighbours.js?v=101ac2e26f3e';
import {offlineTime} from './plaza.js?v=101ac2e26f3e';
import {cover,sips} from './nest-loading.js?v=101ac2e26f3e';

export function nestVisits(app){
 const {ui,name,profile,tone,toast,esc,offline,visit,find,mine,free,picture,count,bar,dock,drawer,setMode,skyline,furnish,openSheet,shut,visitor}=app;
 async function findFriends(){
  if(offline||!visit){toast('Vào mạng để xem bạn bè nhé.');return}
  const turn=++asking;tone('friends');openSheet('friends',view.neighbours(null,ui.ctx.kind==='guest'));
  try{
   const homes=await neighbours();
   if(turn!==asking||!ui.alive||ui.sheetName!=='friends')return;
   openSheet('friends',view.neighbours(homes,ui.ctx.kind==='guest'));watchFriends(homes,turn)
  }
  catch(e){if(turn===asking&&ui.sheetName==='friends'&&ui.alive){shut();toast(e.message||'Chưa tải được danh sách bạn. Thử lại nhé.')}}
 }
 // Whoever is online comes first, then homes visited before, then the rest.
 async function neighbours(q){
  const known=knownFriends(),{homes,now}=await visit({garden:'homes',all:true,known,q});

  const live=await visit({garden:'street',ids:homes.map(h=>h.id)}).catch(()=>null);
  const online=new Set(live?.inside);
  const place=f=>f.level===0?99:known.includes(f.id)?known.indexOf(f.id):98;
  return homes.map(f=>({...f,tele:online.has(f.id),name:esc(f.name),seen:f.online?'Đang online':now?offlineTime(f.lastSeen,now):'',here:f.id===ui.ctx.id})).sort((a,b)=>b.tele-a.tele||!!b.online-!!a.online||place(a)-place(b))
 }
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
     list.innerHTML=view.friendRows(homes,q)
    }
   }
   watchFriends(homes,turn,q)
  },5000)
 }
 function searchFriends(q){
  const turn=++asking;
  setTimeout(async()=>{
   if(turn!==asking||!ui.alive)return;
   try{const homes=await neighbours(q),list=find('.nsNeighbours');if(turn===asking&&ui.alive&&list){list.innerHTML=view.friendRows(homes,q);watchFriends(homes,turn,q)}}
   catch(e){if(turn===asking&&ui.alive)toast(e.message||'Chưa tải được danh sách bạn. Thử lại nhé.')}
  },450)
 }
 function enterGuest(id,who,nest,next){
  rememberFriend(id);shut();ui.outing.cut();ui.level=nest.level;ui.home=next;ui.ctx={kind:'guest',locked:nest.locked||'',bridge:nest.bridge,id,name:who,score:nest.score,shine:nest.shine,finds:nest.finds};lane?.keep(id,who,nest);ui.last=picture();ui.past=[];ui.ahead=[];
   ui.scene.leave();ui.scene.view.f=0;ui.onFloor=0;ui.scene.load(ui.home,ui.level);ui.scene.setAir(openSky(),{now:true,calm:false});ui.scene.frameAll({yaw:.62,now:true});setMode('walk');
 }
 async function teleport(target,door){
  if(ui.arriving||!ui.alive||free()||!visit||offline)return;
  const way=door||cover({title:'Tele',say:'Đang tìm bạn…',ready:'Đã đến nơi!'});
  ui.arriving=way.take(null);
  try{
   const locate=()=>visit({garden:'tele',target});
   let friend=await locate();
   if(!ui.alive||way.open)return;
   const id=friend.at,change=id!==(ui.ctx.id||'');
   let guest,home=ui.home,level=ui.level;
   if(change){
    if(id)guest=await visit({garden:'home',target:id});
    if(!ui.alive||way.open)return;
    const state=id?guest.nest:ui.state;
    level=state.level;home=decode(state.plan,{level,own:state.own,paid:state.skins,counts:state.counts});
    if(!await furnish(way,sips(),home.items,door?.95:.25,door?.99:.75)||way.open)return;
    friend=await locate();
    if(!ui.alive||way.open)return;
    if(friend.at!==id)throw Error('Bạn ấy vừa đổi nhà. Bấm Tele lại nhé.')
   }
   const {f,x,z}=friend,ways=change?walkways(home,level):ui.scene.ways();
   // Two steps away, so that a first-person view shows the friend and not a head.
   const near=ways.beside(f,x,z,[friend,...(change?[]:ui.scene.crowd.guests())],2);
   if(!near||Math.hypot(near.x-x,near.z-z)>4)throw Error('Chưa có chỗ đứng gần bạn ấy.');
   shut();app.drop();ui.outing.cut();
   if(change){
    if(guest)enterGuest(id,guest.name,guest.nest,home);
    else app.goHome()
   }else if(ui.mode!=='walk')setMode('walk');
   const scene=ui.scene;
   scene.set({f,out:false});ui.onFloor=f;app.put(near);
   scene.hero.yaw=Math.atan2(x-near.x,z-near.z);
   if(scene.cam==='free')Object.assign(scene.goal,{x:(near.x+x)/2,z:(near.z+z)/2,y:scene.hero.y+.6,dist:10,pitch:.76});
   else{app.walkView();Object.assign(scene.goal,{x:near.x,y:scene.hero.y+1.3,z:near.z})}
   app.side();scene.flush();rememberFriend(target);
   if(change)await scene.prepare(sips());
   if(!ui.alive)return;
   way.close();tone('unlock');app.flash(ui.state.portal,scene.hero);app.announceArrival();
   toast((change&&app.whyLocked())||'Đã đến cạnh '+friend.name+'.')
  }catch(e){way.close();if(ui.alive)toast(e.message||'Chưa thể Tele. Thử lại nhé.')}
  finally{ui.arriving=null;way.close()}
 }
 async function callOn(id){
  const way=cover({title:'Thăm nhà bạn',say:'Đang gõ cửa…'});
  try{
   const {nest,name:who}=await visit({garden:'home',target:id});if(!ui.alive||way.open)return;
   const next=decode(nest.plan,{level:nest.level}),rest=sips();way.step(.3,'Đang sang nhà '+who+'…');if(!await furnish(way,rest,next.items,.35,.85)||way.open)return;
   way.take(null);enterGuest(id,who,nest,next);
   way.step(.92);await ui.scene.prepare(rest);if(!ui.alive)return;await way.done();tone('bloom');if(app.whyLocked())toast(app.whyLocked())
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
   const {nest,name:who}=reply;
   if(!lane.keep(id,who,nest)&&ui.ctx.id!==id)return;
   if(ui.ctx.id===id)refreshGuest(nest,who);
   nextDoor()
  }
  later(100)
 }
 function refreshGuest(nest,who){
  const {scene}=ui,{level,score,shine,finds,bridge,locked,plan}=nest;
  app.lockTo(locked||'');
  const layout=level!==ui.level||JSON.stringify(plan)!==ui.last;
  const stars=JSON.stringify(shine)!==JSON.stringify(ui.ctx.shine);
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
   app.side()
  }else if(stars)scene.refresh('items');
  app.seasons();bar();visitor()
 }
 async function nextDoor(){
  const at=ui.ctx.id||'',turn=++calls;if(!lane||free())return;
  try{
   const list=await lane.beside(at);if(!ui.alive||turn!==calls||ui.mode!=='walk'||free()||(ui.ctx.id||'')!==at)return;
   const near=mine()?ui.state.bridge:ui.ctx.bridge;
   const built=ui.scene.neighbours(list.map(({side,id,name:who,nest})=>id?{side,id,near,farStyle:nest.bridge,key:id+JSON.stringify(nest),label:'Nhà '+esc(who),name:'Nhà '+who,who,nest,home:decode(nest.plan,{level:nest.level}),level:nest.level,finds:nest.finds}:
    {side,id,near,farStyle:ui.state.bridge,key:'me',label:'Nhà mình',name:'Nhà mình',home:decode(ui.state.plan,{level:ui.state.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts}),level:ui.state.level,finds:ui.state.finds}),lane.me);
   app.side();
   if(ui.sheetName==='nearFloors')app.showFloors();
   if(!pointed&&list.some(q=>q.id)&&mine()&&!ui.guide.on){
    pointed=true;
    if(!ui.arriving&&!ui.sheetName)toast('Chạm cầu để sang '+list.filter(q=>q.id).map(q=>'nhà '+q.name).join(' và ')+'.')
   }
   await built
  }catch{/* Without neighbours the home stands alone. */}
 }
 // The neighbouring homes are already in the scene. Looking at one never
 // changes the home or the pose sent to the other players.
 function showFloors(){
  const {tallNeighbours:list,view:v}=ui.scene;
  if(!list.length){shut();return}
  openSheet('nearFloors',view.nearFloors(list,v))
 }
 function seeFloor(b){
  const scene=ui.scene,n=scene.tallNeighbours.find(o=>o.side===Number(b.dataset.side)),f=Number(b.dataset.floor);
  shut();
  if(!n||!n.levels.includes(f)||scene.chase||scene.crossing)return;
  scene.set({out:false,walls:'cut',peek:{id:n.id,f}});
  scene.frameFloor(f,n);app.sizeNote('');app.side();tone('floor',f);toast(n.name+' · Tầng '+(f+1))
 }
 function crossTo(n){
  if(ui.outing.riding())ui.scene.playing.origin??=ui.ctx.id||'';
  else ui.outing.cut();
  if(!ui.scene.cross(n.side,land)){tone('error');toast('Chưa có lối đi tới cây cầu.')}
 }
 function land(n){
  if(!ui.alive||ui.mode!=='walk')return;
  shut();ui.trial=null;ui.past=[];ui.ahead=[];ui.onFloor=0;ui.unsaved=false;ui.level=n.level;
  if(n.id){rememberFriend(n.id);ui.ctx={kind:'guest',locked:n.nest.locked||'',bridge:n.nest.bridge,id:n.id,name:n.who,score:n.nest.score,shine:n.nest.shine,finds:n.nest.finds};ui.home=decode(n.nest.plan,{level:ui.level})}
  else{ui.ctx={kind:'mine'};ui.level=ui.state.level;ui.home=decode(ui.state.plan,{level:ui.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts})}
  ui.last=picture();ui.scene.walkOn(n,ui.home,ui.level);ui.scene.setAir(openSky(),{calm:false});count();
  dock();bar();drawer();visitor();skyline();tone('bloom');toast(app.whyLocked()||(n.id?'Bạn đang ở nhà '+n.who+'. Qua cầu để về.':'Về tới nhà rồi!'));nextDoor()
 }
 return {showFloors,seeFloor,changedHome,findFriends,searchFriends,callOn,teleport,nextDoor,crossTo};
}
