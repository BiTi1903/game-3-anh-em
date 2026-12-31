import {equippedPet,companionSpot} from './nest-companions.js?v=d6ecbc5ffe70';
import {evolution} from './player.js?v=d6ecbc5ffe70';
// Going from walking to building and back, up the stairs, and into the home behind its loading screen.
import {builtFloors,deckOnly,isDeck,risen,decode,groundAt,isDoor,lotOf,storey} from './nest-rules.js?v=d6ecbc5ffe70';
import * as view from './nest-view.js?v=d6ecbc5ffe70';
import {rides} from './nest-play.js?v=d6ecbc5ffe70';
import {openSky} from './nest-weather.js?v=d6ecbc5ffe70';
import {sips} from './nest-loading.js?v=d6ecbc5ffe70';
import {mend} from './nest-rows.js?v=d6ecbc5ffe70';

export function nestModes(app){
 const {find,ui,user,tone,toast,onBack,box,wide,scope,paints,free,mine,seen,kit,picture,count,frame,bar,side,dock,hint,easy,drawer,shelve}=app;
 function setMode(next,key){
  if(next==='jobs'){app.openSheet('orders');return}
  app.drop();ui.outing.cut();const from=ui.mode;ui.before=null;ui.fitted=false;if(from==='build')app.leaveBuild(next);ui.mode=next;ui.want='';ui.open=false;ui.samples=false;box.dataset.mode=ui.mode;
  // The tool of another home may not exist in this one.
  if(!kit().some(t=>t[0]===ui.tool))ui.tool='room';
  const live=ui.mode==='walk';easy();ui.scene.sideBy(live);if(live)app.seasons();
  if(live){
   ui.scene.set({out:false});ui.scene.grid(false);
   if(!ui.scene.hero)arrive();
   ui.scene.live(true,true);walkView();goBackUp()
  }else{
   if(from==='walk'||key==='new'){ui.scene.leave();ui.scene.live(false,false);ui.scene.frameAll({pitch:ui.mode==='build'?1.05:.86,k:.86})}
   if(ui.mode==='paint'&&ui.tab!=='f')ui.tab='w';
   if(ui.mode==='deco'&&(key!=='same'))ui.tab=free()?'can':view.listOf('kho',seen()).length?'kho':'khach';
   if(ui.mode==='deco')shelve();
   if(ui.mode==='build')ui.scene.set({out:['roof','ground'].includes(ui.tool)});else ui.scene.set({out:false});
   ui.scene.grid(ui.mode==='build'&&!ui.scene.view.out)
  }
  hint(live?'walk':ui.mode==='deco'?'deco':ui.mode==='build'?ui.tool:paints()+':'+scope[paints()]);
  dock();bar();drawer();app.visitor();if(live)app.nextDoor();ui.scene.soon();
  // Walls are painted from closer by, once the drawer has taken its place.
  if(ui.mode==='build'&&from!=='build'&&from!=='walk')ui.scene.frameAll({pitch:1.05,k:.86});
  if(ui.mode==='paint'&&!app.facade()&&from==='walk')ui.scene.frameHome({pitch:.86})
 }
 // Whoever was led to an empty floor from a walk goes on from where they stood.
 function goBackUp(){
  const was=ui.stood;ui.stood=null;if(!was||!mine())return;
  const spot=ui.scene.ways().reach(was.f,was.x,was.z);if(!spot)return;
  put(spot);ui.scene.hero.yaw=was.yaw;ui.onFloor=spot.f;ui.scene.set({f:spot.f});was.view();if(camera()!=='free')walkView()
 }
 const equipped=()=>equippedPet(user.look,user.farm?.hatched);
 function pack(){
  const id=ui.state.look.pets&&equipped();
  return id?{id,grade:evolution(user,id),mastery:user.farm?.mastery?.[id]||0}:null
 }
 // Behind the player on foot, on the road and in the air: how far off on a wide
 // and on a tall screen, how steep, and how near and far two fingers can bring it.
 const behind={walk:[4.8,5.8,.34,2.4,9],road:[8,10,.32,4,16],air:[12,15,.34,6,24]};
 const camera=()=>ui.state.look.cam;
 function walkView(ride=rides[ui.scene.playing?.it.id]){
  const {goal,hero:h}=ui.scene;ui.scene.cam=camera();
  if(camera()==='free'){if(ride)ui.scene.locate();else ui.scene.frameWalk();return}
  if(h&&h.f!==ui.scene.street)ui.scene.set({f:h.f});
  if(camera()==='first')Object.assign(goal,{dist:0,pitch:.14});
  else{
   const [across,tall,pitch,near,far]=behind[ride?ride.fly?'air':'road':'walk'];
   ui.scene.reach(near,far);Object.assign(goal,{dist:wide()?across:tall,pitch})
  }
  if(h){const to=(ui.scene.playing?.yaw??h.yaw)+Math.PI-goal.yaw;goal.yaw+=Math.atan2(Math.sin(to),Math.cos(to))}
 }
 function arrive(){
  ui.scene.enter({hero:user.hero,look:user.look||[]},pack());
  // Step in through the front door.
  const rooms=ui.scene.rooms(0);let at=null;
  for(const w of ui.home.floors[0].walls.values()){
   if(!isDoor(w))continue;
   const [bx,bz,ax,az]=[w.x+.5,w.z+.5,w.d?w.x-.5:w.x+.5,w.d?w.z+.5:w.z-.5],b=rooms.at(bx,bz)?.inside,a=rooms.at(ax,az)?.inside;
   if(a!==b&&(!at||w.z>at.w.z))at={w,x:(w.d?w.x:w.x+.5)+(w.d?(b?1:-1)*1.8:0),z:(w.d?w.z+.5:w.z)+(w.d?0:(b?1:-1)*1.8)}
  }
  const spot=ui.scene.ways().reach(0,at?.x??0,at?.z??lotOf(ui.level).d/2);if(spot)put(spot)
 }
 function gatherPets(){
  const {hero,herd:[pet]}=ui.scene;
  if(!pet)return;
  const q=companionSpot(ui.scene.ways(),pet,hero)||hero;
  Object.assign(pet,{f:q.f,x:q.x,z:q.z,y:groundAt(ui.home,q.f,q.x,q.z),path:[],check:0})
 }
 function put(spot){
  const h=ui.scene.hero;if(!h)return;if(h.rest)ui.scene.stand();
  h.path=[];h.then=null;Object.assign(h,{f:spot.f,x:spot.x,z:spot.z,y:groundAt(ui.home,spot.f,spot.x,spot.z)});
  gatherPets()
 }
 // The view climbs the stairs with the player, and comes back from another floor
 // when the stick moves them.
 function follow(){
  ui.outing?.tick();
  if(ui.mode==='walk'&&ui.scene.hero&&(ui.scene.hero.f!==ui.onFloor||ui.scene.pulled&&ui.scene.street!==ui.scene.hero.f)){ui.onFloor=ui.scene.hero.f;ui.scene.set({f:ui.onFloor});side()}
  indoors()
 }
 // Whoever steps into the house is offered the view from the eyes, next to the button
 // that changes it. Once closed it stays away until the next visit.
 let inside=false,looked=0,offered=0;
 function indoors(){
  const now=performance.now();if(now-looked<300)return;looked=now;
  if(ui.mode==='walk'&&camera()==='free'&&ui.scene.close!==ui.close){ui.close=ui.scene.close;side()}
  const el=find('.nsEyes'),h=ui.scene.hero,calm=ui.mode==='walk'&&h&&camera()!=='first'&&!ui.arriving&&!ui.guide?.on&&!ui.sheetName&&!ui.shooting&&!ui.scene.playing&&find('.nsCall').hidden&&!ui.scene.view.out;if(!el)return;
  if(!calm){el.hidden=true;return}
  const was=inside;inside=!!ui.scene.rooms(h.f)?.at(h.x,h.z)?.inside;
  if(inside&&!was&&!ui.unpeeked&&(!offered||now-offered>20000)){
   if(!find('.nsSide [data-do=cam]')){inside=false;return}
   el.hidden=false;offered=now;placeEyes()
  }else if(!inside||now-offered>9000)el.hidden=true
 }
 // Beside the button for the camera, wherever that stands now. The camera buttons may
 // stand in two columns: the words go beside the last one. Without room they go away.
 function placeEyes(){
  const el=find('.nsEyes');if(!el||el.hidden)return;
  const cam=find('.nsSide [data-do=cam]');if(!cam){el.hidden=true;return}
  const r=cam.getBoundingClientRect(),b=box.getBoundingClientRect(),right=Math.max(...[...find('.nsSide').children].map(e=>e.getBoundingClientRect().right))-b.left+10;
  el.style.left=right+'px';el.style.top=r.top-b.top+r.height/2+'px';
  if(right+el.offsetWidth>b.width-4)el.hidden=true
 }
 // How many floors there are to switch between. A visitor sees those that stand
 // there: an empty one would only offer the owner a place to build.
 const floorsOf=()=>ui.ctx.kind==='guest'?builtFloors(ui.home,ui.level).length:free()&&!ui.ctx.job.build?1:Math.min(lotOf(ui.level).floors,risen(ui.home,ui.level)+1);
 // What a floor is called: a terrace has no number.
 const floorName=f=>isDeck(ui.home,ui.level,f)?'Sân thượng':'Tầng '+(f+1);
 // The floor in view on the whole street. One that stands only next door is named
 // after that home.
 const streetFloor=()=>{const f=ui.scene.street;return builtFloors(ui.home,ui.level).includes(f)||!beside().includes(f)?floorName(f):ui.scene.deckBeside(f)?'Sân thượng':'Tầng '+(f+1)};
 // From above one button shows the same floor of every home on the street, so it
 // also counts the floors next door. Behind the player there is no such button.
 const beside=()=>ui.mode==='walk'&&camera()==='free'?ui.scene.levelsBeside:[];
 const floorsSeen=()=>[...new Set([...(ui.ctx.kind==='guest'?builtFloors(ui.home,ui.level):Array(floorsOf()).keys()),...beside()])].sort((a,b)=>a-b);
 // What the button for the floors would lead to next, when that is still to be built.
 const isBlank=f=>ui.mode==='walk'&&f>0&&mine()&&!beside().includes(f)&&!ui.home.floors[f].tiles.size;
 function blankAbove(){
  const f=floorsSeen().find(i=>i>=ui.scene.street+1)??0;
  return isBlank(f)?deckOnly(ui.level,f)?'sân':'T'+(f+1):''
 }
 function setFloor(f){
  const scene=ui.scene,built=builtFloors(ui.home,ui.level),near=beside().includes(f=floorsSeen().find(i=>i>=f)??0);
  // An empty floor of one's own is drawn first, so the button leads to the tool for it.
  if(isBlank(f)){
   const h=scene.hero,stood=h&&!h.rest&&{f:h.f,x:h.x,z:h.z,yaw:h.yaw,view:scene.keepView()};
   const top=deckOnly(ui.level,f);ui.tool=top?'deck':'room';setMode('build');toast(top?'Nóc nhà còn trống. Kéo trên nhà để lát sân thượng nhé.':'Tầng '+(f+1)+' còn trống. Kéo trên nhà để vẽ phòng nhé.');ui.stood=stood
  }
  // On a walk the button only looks: the player stays where they are and goes up by the stairs.
  if(ui.mode==='walk'&&scene.hero){
   if(scene.crossing)return;
   const here=built.includes(f),last=here?f:built.filter(i=>i<f).at(-1);
   if(!here&&!near){toast(floorName(f)+' chưa có chỗ đứng.');tone('error');return}
   if(!here)toast((mine()?'Nhà mình':'Nhà này')+' chưa có tầng '+(f+1)+', vẫn hiện tầng '+(last+1)+'.');
   ui.before=null;scene.set({f:last,street:here?null:f,out:false});scene.climb(f);
   tone('floor',f);side();return
  }
  app.drop();if(ui.mode==='build'&&deckOnly(ui.level,f)&&['room','wall','join','door'].includes(ui.tool)){ui.tool='deck';hint('deck')}
  ui.scene.set({f});ui.scene.goal.y=f*storey;tone('floor',f);bar();drawer()
 }
 // Once for every home: rows of fences laid before posts met by themselves are
 // closed. The first undo brings the old places back.
 function straight(){
  if(ui.state.look.rows)return;ui.state.look.rows=true;
  if(!mend(ui.home,ui.level))return;
  ui.past.push(ui.last);ui.last=picture();app.keep();setTimeout(()=>{if(ui.alive)toast('Hàng rào trong sân đã được nối thẳng lại.')},2600)
 }
 // `ready`: the plan that has just been read, so that it is not read twice.
 function enterMine(ready){
  app.closeReview();ui.stood=null;ui.built=false;ui.outing.cut();ui.trial=null;ui.ctx={kind:'mine'};ui.level=ui.state.level;ui.past=[];ui.ahead=[];ui.home=ready||readMine();ui.last=picture();ui.unsaved=false;straight();
  ui.scene.view.f=0;ui.onFloor=0;ui.scene.set({walls:['cut','full','low'].includes(ui.state.look.walls)?ui.state.look.walls:'cut'});ui.scene.load(ui.home,ui.level);ui.scene.setAir(openSky(),{now:true,calm:false});
  ui.scene.leave();count();ui.scene.frameAll({yaw:.62,now:true});setMode('walk');app.askHearts()
 }
 const readMine=()=>decode(ui.state.plan,{level:ui.state.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts});
 async function furnish(way,rest,list,from=.4,to=.76,shine=null){
  const kinds=[...new Map(list.map(it=>[it.id+':'+it.c,it])).values()];let clay=false;
  for(const [i,it] of kinds.entries()){clay=ui.scene.warm(it,shine?shine[it.id]||0:undefined)||clay;way.step(from+(to-from)*i/kinds.length,'Đang bày đồ vào nhà…');await rest();if(!ui.alive)return false}
  if(clay)await Promise.race([ui.scene.clay().catch(()=>{}),new Promise(done=>setTimeout(done,2500))]);
  return ui.alive
 }
 async function moveIn(way,then){
  const rest=sips();ui.arriving=way.take(()=>onBack());
  try{
   way.step(.34,'Đang dọn sân vườn…');await rest(true);if(!ui.alive)return;
   frame();await rest(true);
   if(!ui.alive)return;
   const {plan,level}=ui.state,home=readMine();
   if(!await furnish(way,rest,home.items))return;
   way.step(.8,'Đang gọi mọi người về…');await rest(true);if(!ui.alive)return;
   enterMine(ui.state.plan===plan&&ui.state.level===level?home:null);then?.();
   way.step(.9,'Đang bật đèn…');await rest(true);if(!ui.alive)return;
   app.warmTele(ui.state.portal);await ui.scene.prepare(rest);if(!ui.alive)return;
   ui.arriving=null;
   if(app.spot?.tele&&app.visit&&!app.offline){way.step(.95,'Đang tìm bạn…');await app.teleport(app.spot.tele,way)}
   else await way.done()
  }catch(e){if(ui.alive){console.error(e);way.close();toast('Chưa mở được Tổ Ấm. Thử lại nhé.');onBack()}}
 }
 return {placeEyes,setMode,equipped,pack,camera,walkView,arrive,put,gatherPets,follow,floorsOf,floorName,streetFloor,floorsSeen,blankAbove,setFloor,enterMine,furnish,moveIn};
}
