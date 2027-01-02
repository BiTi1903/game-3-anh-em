// The home can grow: its name shines, gold rises over the house and a window asks once.
import {items,levels,nestPay} from './nest-data.js?v=8775b02ae7a1';
import {newItem,newSkins} from './nest-new.js?v=8775b02ae7a1';
import {interacting} from './calm.js?v=8775b02ae7a1';
import {kindOf} from './nest-price.js?v=8775b02ae7a1';
import {leaveNote} from './nest-note.js?v=8775b02ae7a1';
import {fanfare,stopFanfare} from './fanfare.js?v=8775b02ae7a1';

// The next level, once the home is cosy enough and the gold for it is there.
export function riseOf(state,score,coins){
 const next=levels[state.level];
 return next&&score&&score.total>=next.need&&coins>=next.cost?next:null
}
// Every level asks once until the game is opened again. "Để sau" means later.
const asked=new Set(),told=new Set();
export function nestRise(app){
 const {ui,user,name,profile,tone,toast,find,mine,openSheet}=app,who=profile??name;
 let timer=0,news=0,quiet=0,noted;
 const ready=()=>mine()&&ui.state&&riseOf(ui.state,ui.score,user.coins),key=()=>who+':'+ui.state.level;
 // Never over a finger, a lesson, a ride, a chat or another window.
 const busy=()=>performance.now()<quiet||ui.arriving||ui.sheetName||ui.guide?.on||ui.shooting||ui.held||ui.outing?.on()||interacting()||document.hidden||!!document.querySelector('.nestDoor,.nsWarp,dialog[open]')||document.activeElement?.matches('input,textarea');
 const cheer=what=>{if(!matchMedia('(prefers-reduced-motion:reduce)').matches)ui.scene.cheerHome(what)};
 function note(){
  const next=levels[ui.state.level],text=next&&ui.score.total>=next.need?{level:ui.state.level,cost:next.cost}:null,now=JSON.stringify(text);
  if(now!==noted){noted=now;leaveNote(who,text)}
 }
 // The bar calls this after every change of gold, score or mode.
 function watchRise(){
  clearTimeout(timer);note();
  const next=ready();if(!next||asked.has(key()))return;
  if(ui.mode==='walk'){timer=setTimeout(shine,1200);return}
  // Hands that are building are not stopped, only told.
  if(told.has(key())||ui.guide?.on)return;
  timer=setTimeout(()=>{
   if(!ui.alive||ui.mode==='walk'||!ready()||told.has(key()))return;
   told.add(key());tone('unlock');toast('Nhà lên được '+next.name+' rồi! Chạm bảng tên nhà để nâng.')
  },1200)
 }
 const later=(run,ms)=>{timer=setTimeout(run,ms)};
 const still=()=>ui.alive&&ui.mode==='walk'&&ready()&&!asked.has(key());
 function shine(){
  if(!still())return;
  if(busy()){later(shine,1000);return}
  cheer('rise');later(ask,900)
 }
 function ask(){
  if(!still())return;
  if(busy()){later(ask,1000);return}
  asked.add(key());openSheet('rise');tone('unlock');
  // A tap meant for the home must not spend the gold.
  const foot=find('.nsSheet footer');foot.inert=true;
  setTimeout(()=>{if(foot.isConnected){foot.inert=false;foot.querySelector('.go').focus({preventScroll:true})}},500)
 }
 // The home has grown: its card, then the whole house under its roof in light and
 // fireworks, seen from all around, and then what is new and where to find it.
 async function grown(){
  const {scene}=ui,{name}=levels[ui.state.level-1],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,walking=ui.mode==='walk',back=scene.keepView(),{out}=scene.view;
  quiet=Infinity;clearTimeout(news);tone('nest:show');
  // A roof takes too long to build without a graphics chip: there the view stays.
  const around=!scene.cpu&&!calm;
  if(around){app.box.classList.add('fete');if(walking)scene.cam='free';scene.set({out:true});scene.frameWhole({yaw:.15,pitch:.34,near:true})}
  if(!calm)scene.fete({spin:.15,wait:scene.cpu?0:2.5});
  await fanfare({theme:'nest',art:'<img src="art/nest-house.webp" alt="" width="600" height="500">',title:name,line:'Nhà cấp '+ui.state.level+' · Thêm '+nestPay.up+' EXP',rank:ui.state.level,top:levels.length,hold:2900,after:around?5200:1800,
   onView(){tone('nest:works');if(scene.cpu)scene.fete()}});
  app.box.classList.remove('fete');quiet=performance.now()+1500;if(!ui.alive||ui.scene!==scene)return;
  if(around){scene.feteOver();scene.set({out});if(walking)app.walkView();back();app.side()}
  if(mine())showNew()
 }
 // A friend's home grows while the player is there: no card, nothing to interrupt.
 function friendGrown(who,level){cheer('rise');if(!matchMedia('(prefers-reduced-motion:reduce)').matches)ui.scene.fete();tone('nest:works');toast('Nhà '+who+' vừa lên cấp '+level+'!')}
 function showNew(){
  if(!ui.alive||!mine())return;
  if(ui.sheetName||ui.held||ui.shooting||interacting()||document.hidden){news=setTimeout(showNew,900);return}
  openSheet('fresh');tone('bloom')
 }
 // The first thing with the word "Mới" comes into view.
 const show=()=>find('.nsDrawer .nsList .nsNew')?.scrollIntoView({block:'center',inline:'nearest'});
 // Each button of that window opens the place and says what to do there.
 const ways={
  floor(){
   const f=ui.home.floors.findIndex((q,i)=>i&&!q.tiles.size),n=app.floorsOf();
   if(f<1||f>=n){if(ui.mode!=='build')app.setMode('build');toast('Bấm T'+(ui.scene.view.f+1)+' bên trái để đổi tầng.');return}
   ui.tool='room';app.setMode('build');if(ui.scene.view.f!==f)app.setFloor(f);
   toast('Kéo trên nhà để vẽ phòng tầng '+(f+1)+'. Xong thì đặt cầu thang ở tầng '+f+'.')
  },
  deck(){
   const f=ui.home.floors.findLastIndex(q=>q.tiles.size||q.walls.size)+1;ui.tool='deck';app.setMode('build');if(ui.scene.view.f!==f)app.setFloor(Math.min(f,app.floorsOf()-1));app.drawer();
   toast('Kéo trên nóc nhà để lát sân thượng.')
  },
  land(){ui.tool='room';app.setMode('build');if(ui.scene.view.f)app.setFloor(0);toast('Đất đã rộng hơn. Kéo từ mép nhà để vẽ thêm phòng.')},
  path(){app.pathTaps.lanes()},
  rides(){app.setMode('deco');if(ui.scene.view.f)app.setFloor(0);app.openTab('xe');
   const ride=Object.keys(items).filter(id=>items[id].cat==='xe'&&newItem(ui.state,id));if(ride.length)ui.coin=kindOf(items[ride[0]]);
   app.drawer();
   show();toast('Chọn xe có chữ Mới, đặt ở sân, rồi vào Dạo chơi và chạm xe để lái.')
  },
  goods(){ui.query='';ui.sieve='cap';openSheet('catalogue')},
  paint(){
   const paper=newSkins(ui.state,'w').length>0;app.setMode('paint');if(!paper){ui.tab='f';app.drawer()}
   show();toast('Chọn mẫu có chữ Mới rồi chạm vào '+(paper?'tường':'sàn')+' để thử.')
  },
  shell(){
   const way=[['r','roof','mái'],['o','door','cửa'],['g','ground','mặt đất']].find(([k])=>newSkins(ui.state,k).length);
   if(!way)return;
   ui.tool=way[1];app.setMode('build');show();toast('Chọn mẫu '+way[2]+' có chữ Mới để xem thử trên nhà.')
  }
 };
 function tryNew(k){if(!Object.hasOwn(ways,k))return;app.shut();app.drop();tone('tab',1);ways[k]()}
 const restRise=()=>{clearTimeout(timer);clearTimeout(news);stopFanfare()};
 return {watchRise,grown,friendGrown,tryNew,restRise};
}
