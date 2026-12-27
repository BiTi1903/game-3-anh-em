// The home can grow: its name shines, gold rises over the house and a window asks once.
import {floors,grounds,items,levels,openings,roofs,walls} from './nest-data.js?v=b5cada3bfd10';
import {interacting} from './calm.js?v=b5cada3bfd10';
import {leaveNote} from './nest-note.js?v=b5cada3bfd10';
import {paperRain} from './paper-rain.js?v=b5cada3bfd10';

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
 const busy=()=>performance.now()<quiet||ui.arriving||ui.sheetName||ui.guide?.on||ui.shooting||ui.held||ui.outing?.on()||interacting()||document.hidden||!!document.querySelector('.nestDoor,dialog[open]')||document.activeElement?.matches('input,textarea');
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
 // The home has grown: fireworks and paper, a while to look at them, and then what
 // is new and where to find it.
 function grown(){quiet=performance.now()+6000;cheer('grown');paperRain();clearTimeout(news);news=setTimeout(showNew,3000)}
 function showNew(){
  if(!ui.alive||!mine())return;
  if(ui.sheetName||ui.held||ui.shooting||interacting()||document.hidden){news=setTimeout(showNew,900);return}
  openSheet('fresh');tone('bloom')
 }
 // The finishes and pieces this level has opened wear a word in the open list, and
 // the first of them is brought into view.
 const opened=(k,list)=>list.flatMap((q,i)=>q?.level===ui.state.level&&!q.only&&!q.manor?[k+i]:[]);
 function mark(name,ids){
  const cards=ids.map(id=>find('.nsDrawer [data-'+name+'="'+id+'"]')).filter(Boolean);
  for(const el of cards)el.classList.add('nsNew');
  cards[0]?.scrollIntoView({block:'center',inline:'nearest'})
 }
 // Each button of that window opens the place and says what to do there.
 const ways={
  floor(){
   const f=ui.home.floors.findIndex((q,i)=>i&&!q.tiles.size),n=app.floorsOf();
   if(f<1||f>=n){if(ui.mode!=='build')app.setMode('build');toast('Bấm T'+(ui.scene.view.f+1)+' bên trái để đổi tầng.');return}
   ui.tool='room';app.setMode('build');if(ui.scene.view.f!==f)app.setFloor(f);
   toast('Kéo trên nhà để vẽ phòng tầng '+(f+1)+'. Xong thì đặt cầu thang ở tầng '+f+'.')
  },
  land(){ui.tool='room';app.setMode('build');if(ui.scene.view.f)app.setFloor(0);toast('Đất đã rộng hơn. Kéo từ mép nhà để vẽ thêm phòng.')},
  rides(){app.setMode('deco');if(ui.scene.view.f)app.setFloor(0);app.openTab('xe');app.drawer();
   mark('item',Object.keys(items).filter(id=>items[id].cat==='xe'&&items[id].level===ui.state.level));toast('Chọn xe có chữ Mới, đặt ở sân, rồi vào Dạo chơi và chạm xe để lái.')
  },
  goods(){ui.query='';ui.sieve='cap';openSheet('catalogue')},
  paint(){
   const paper=opened('w',walls);app.setMode('paint');if(!paper.length){ui.tab='f';app.drawer()}
   mark('skin',paper.length?paper:opened('f',floors));toast('Chọn mẫu có chữ Mới rồi chạm vào '+(paper.length?'tường':'sàn')+' để thử.')
  },
  shell(){
   const [k,ids,tool,name]=[['r',roofs,'roof','mái'],['o',openings,'door','cửa'],['g',grounds,'ground','mặt đất']].map(([k,list,...rest])=>[k,opened(k,list),...rest]).find(q=>q[1].length)||[];
   if(!k)return;
   ui.tool=tool;app.setMode('build');mark('skin',ids);toast('Chọn mẫu '+name+' có chữ Mới để xem thử trên nhà.')
  }
 };
 function tryNew(k){if(!Object.hasOwn(ways,k))return;app.shut();app.drop();tone('tab',1);ways[k]()}
 const restRise=()=>{clearTimeout(timer);clearTimeout(news)};
 return {watchRise,grown,tryNew,restRise};
}
