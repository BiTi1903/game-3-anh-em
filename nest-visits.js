// Visits: finding friends, calling on them, and the neighbours over the bridge.
import {knownFriends,rememberFriend} from './known-friends.js?v=0540f5a9dc55';
import {decode} from './nest-rules.js?v=0540f5a9dc55';
import * as view from './nest-view.js?v=0540f5a9dc55';
import {openSky} from './nest-weather.js?v=0540f5a9dc55';
import {neighbourhood} from './nest-neighbours.js?v=0540f5a9dc55';
import {offlineTime} from './plaza.js?v=0540f5a9dc55';
import {cover,sips} from './nest-loading.js?v=0540f5a9dc55';

export function nestVisits(app){
 const {ui,name,profile,tone,toast,esc,offline,visit,find,mine,free,picture,count,bar,dock,drawer,setMode,skyline,furnish,openSheet,shut,visitor}=app;
 async function findFriends(){
  if(offline||!visit){toast('Vào mạng để xem bạn bè nhé.');return}
  tone('friends');openSheet('friends',view.neighbours(null,ui.ctx.kind==='guest'));
  try{const homes=await neighbours();if(ui.alive&&ui.sheetName==='friends')openSheet('friends',view.neighbours(homes,ui.ctx.kind==='guest'))}
  catch(e){if(ui.alive){shut();toast(e.message||'Chưa tải được danh sách bạn. Thử lại nhé.')}}
 }
 // Whoever is online comes first, then homes visited before, then the rest.
 async function neighbours(q){
  const known=knownFriends(),{homes,now}=await visit({garden:'homes',all:true,known,q}),place=f=>f.level===0?99:known.includes(f.id)?known.indexOf(f.id):98;
  return homes.map(f=>({...f,name:esc(f.name),seen:f.online?'Đang online':now?offlineTime(f.lastSeen,now):'',here:f.id===ui.ctx.id})).sort((a,b)=>!!b.online-!!a.online||place(a)-place(b))
 }
 // Typing asks once the player pauses, and only the last answer is shown.
 let asking=0;
 function searchFriends(q){
  const turn=++asking;
  setTimeout(async()=>{
   if(turn!==asking||!ui.alive)return;
   try{const homes=await neighbours(q),list=find('.nsNeighbours');if(turn===asking&&ui.alive&&list)list.innerHTML=view.friendRows(homes,q)}
   catch(e){if(turn===asking&&ui.alive)toast(e.message||'Chưa tải được danh sách bạn. Thử lại nhé.')}
  },450)
 }
 async function callOn(id){
  const way=cover({title:'Thăm nhà bạn',say:'Đang gõ cửa…'});
  try{
   const {nest,name:who}=await visit({garden:'home',target:id});if(!ui.alive||way.open)return;
   const next=decode(nest.plan,{level:nest.level}),rest=sips();way.step(.3,'Đang sang nhà '+who+'…');if(!await furnish(way,rest,next.items,.35,.85)||way.open)return;
   way.take(null);rememberFriend(id);shut();ui.outing.cut();ui.level=nest.level;ui.home=next;ui.ctx={kind:'guest',id,name:who,score:nest.score,shine:nest.shine,finds:nest.finds};lane?.keep(id,who,nest);ui.last=picture();ui.past=[];ui.ahead=[];
   ui.scene.leave();ui.scene.view.f=0;ui.onFloor=0;ui.scene.load(ui.home,ui.level);ui.scene.setAir(openSky(),{now:true,calm:false});ui.scene.frameAll({yaw:.62,now:true});setMode('walk');
   way.step(.92);await ui.scene.prepare(rest);if(!ui.alive)return;await way.done();tone('bloom')
  }catch(e){way.close();if(ui.alive)toast(e.message||'Nhà này tạm đóng cửa.')}
 }
 // Friends live on the islands beside this one. A bridge leads over, and the
 // walk goes on in the next home as if it were one street.
 const lane=visit&&!offline?neighbourhood({profile:profile??name,visit,known:knownFriends}):null;
 let calls=0;
 let pointed=false;
 async function nextDoor(){
  const at=ui.ctx.id||'',turn=++calls;if(!lane||free())return;
  try{
   const list=await lane.beside(at);if(!ui.alive||turn!==calls||ui.mode!=='walk'||free()||(ui.ctx.id||'')!==at)return;
   const built=ui.scene.neighbours(list.map(({side,id,name:who,nest})=>id?{side,id,key:id+nest.score,label:'Nhà '+esc(who),name:'Nhà '+who,who,nest,home:decode(nest.plan,{level:nest.level}),level:nest.level,finds:nest.finds}:
    {side,id,key:'me',label:'Nhà mình',name:'Nhà mình',home:decode(ui.state.plan,{level:ui.state.level,own:ui.state.own,paid:ui.state.skins}),level:ui.state.level,finds:ui.state.finds}));
   if(!pointed&&list.some(q=>q.id)&&mine()&&!ui.guide.on){pointed=true;toast('Có cầu sang '+list.filter(q=>q.id).map(q=>'nhà '+q.name).join(' và ')+' ở hai bên sân.')}
   await built
  }catch{/* Without neighbours the home stands alone. */}
 }
 function crossTo(n){
  if(ui.outing.riding()){toast('Xuống xe rồi hãy qua cầu nhé.');return}
  ui.outing.cut();if(!ui.scene.cross(n.side,land)){tone('error');toast('Chưa có lối đi tới cây cầu.')}
 }
 function land(n){
  if(!ui.alive||ui.mode!=='walk')return;
  shut();ui.trial=null;ui.past=[];ui.ahead=[];ui.onFloor=0;ui.unsaved=false;ui.level=n.level;
  if(n.id){rememberFriend(n.id);ui.ctx={kind:'guest',id:n.id,name:n.who,score:n.nest.score,shine:n.nest.shine,finds:n.nest.finds};ui.home=decode(n.nest.plan,{level:ui.level})}
  else{ui.ctx={kind:'mine'};ui.level=ui.state.level;ui.home=decode(ui.state.plan,{level:ui.level,own:ui.state.own,paid:ui.state.skins})}
  ui.last=picture();ui.scene.walkOn(n,ui.home,ui.level);ui.scene.setAir(openSky(),{calm:false});count();
  dock();bar();drawer();visitor();skyline();tone('bloom');toast(n.id?'Bạn đang ở nhà '+n.who+'. Qua cầu để về.':'Về tới nhà rồi!');nextDoor()
 }
 return {findFriends,searchFriends,callOn,nextDoor,crossTo};
}
