// The grand homes on the page: the sheet that shows them, a walk around one on the
// player's own land before paying, buying it and putting it up.
import {manors,isManor,laterFor} from './nest-manors.js?v=32f6b3b0cc66';
import {bySquare,decode,encode,storePieces} from './nest-rules.js?v=32f6b3b0cc66';
import {openSky} from './nest-weather.js?v=32f6b3b0cc66';
import {idleSlot} from './render-idle.js?v=32f6b3b0cc66';
import * as view from './nest-view.js?v=32f6b3b0cc66';
import {icon} from './nest-view.js?v=32f6b3b0cc66';
import {lacks,tag} from './nest-price.js?v=32f6b3b0cc66';

export function nestGrand(app){
 const {ui,user,box,find,tone,toast,keep,done,adopt,count,pay,bar,drawer,drop,setMode,openSheet,shut,layout,mine}=app;
 const owns=id=>ui.state.manors.includes(id);
 const list=()=>{drop();openSheet('manors',view.manorList(ui.state,user));tone('homes')};
 const showManor=id=>{if(isManor(id)){openSheet('manor',view.manorPage(ui.state,user,manors[id]));find('.nsSheet').dataset.manor=id;unpack(id)}};
 // While somebody reads about a house, its furniture is shaped piece by piece, so that
 // the look at it opens without a wait.
 const spare=idleSlot(),planFor=(id,level)=>decode({...manors[id].plan,g:ui.home.ground},{level});
 function unpack(id){
  spare.cancel();
  let list=null,home=null,steps=null;const next=()=>spare.schedule(()=>{
   if(!ui.alive||ui.sheetName!=='manor'||find('.nsSheet').dataset.manor!==id)return;
   const level=Math.max(ui.level,manors[id].level);home||=planFor(id,level);
   list||=[...new Map(home.items.map(it=>[it.id+':'+it.c+!!it.hung,it])).values()];
   const until=performance.now()+6;while(list.length&&performance.now()<until)ui.scene.warm(list.pop());
   // Then its land and its roofs, one step at a time.
   if(!list.length){steps||=ui.scene.readyHome(home,level);if(steps.next().done)return}
   next()
  });
  next()
 }
 // One purchase brings the plan, every finish in it and every piece that stands there.
 function buyManor(id,button,ask='Chạm lần nữa để mua'){
  const m=manors[id];if(!isManor(id)||owns(id)||m.level>ui.state.level)return;
  if(!lacks(m,user)&&button?.dataset.sure!=='1'){if(button){button.dataset.sure='1';button.dataset.sureAt=String(performance.now());button.textContent=ask}return}
  if(button&&performance.now()-Number(button.dataset.sureAt||0)<350)return;
  if(!pay(m))return;
  ui.state.manors.push(id);ui.state.renewed.push(...laterFor(id));
  for(const [k,n] of Object.entries(m.own))ui.state.own[k]=(ui.state.own[k]||0)+n;
  for(const k of m.skins)if(!ui.state.skins.includes(k))ui.state.skins.push(k);
  // Its papers and floors never run out, also those that were bought by the square.
  for(const k of m.skins)if(bySquare(k))delete ui.state.counts[k];
  for(const [k,n] of Object.entries(m.counts))ui.state.counts[k]=(ui.state.counts[k]||0)+n;
  keep(true);tone('upgrade');endTry();count();bar();drawer();showManor(id);toast(m.name+' đã là của bạn!')
 }
 // What stood here goes into the store, and the old plan into a free place for plans.
 function raiseManor(id,button){
  if(!owns(id)||!mine())return;
  const m=manors[id],free=ui.state.saves.indexOf(null);
  if(free<0&&button?.dataset.sure!=='1'){if(button){button.dataset.sure='1';button.dataset.sureAt=String(performance.now());button.textContent='Thay nhà đang ở?'}return}
  if(free<0&&button&&performance.now()-Number(button.dataset.sureAt||0)<350)return;
  endTry();drop();
  if(free>=0)ui.state.saves[free]={name:'Nhà trước '+m.name.toLowerCase(),plan:JSON.parse(ui.last)};
  const old=decode(JSON.parse(ui.last),{level:ui.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts}),next=decode(m.plan,{level:ui.level,own:ui.state.own,paid:ui.state.skins,counts:ui.state.counts});
  storePieces(old,old.items);next.stored=old.stored;next.ground=old.ground;
  shut();if(ui.mode!=='build')setMode('build');
  adopt(encode(next));ui.tool='roof';ui.want='';done();keep(true);
  ui.scene.set({f:0,out:true});ui.scene.grid(false);ui.scene.frameWhole({yaw:.5,pitch:.3});app.side();app.dock();drawer();tone('unlock');
  toast('Đã dựng '+m.name.toLowerCase()+'. Đồ cũ nằm trong Kho'+(free>=0?', nhà cũ ở Bản thiết kế '+(free+1):'')+'.')
 }
 // The camera walks around the house on the player's island. Nothing is saved.
 let trying=null;
 function tryManor(id){
  const m=manors[id];if(!isManor(id)||trying)return;
  spare.cancel();
  ui.scene.answer();
  app.putBack();
  shut();drop();ui.outing.cut();ui.scene.leave();ui.scene.live(false,false);trying={id,out:true,night:false};ui.shooting='try';box.classList.add('shooting');ui.scene.grid(false);
  const level=Math.max(ui.level,m.level);ui.scene.load(planFor(id,level),level);
  ui.scene.set({f:0,out:true});light();find('.nsShoot').hidden=false;tryBar();layout();app.visitor();ui.scene.frameWhole({yaw:.5,pitch:.3,near:true});tone('homes')
 }
 const light=()=>ui.scene.setAir({...openSky(),hour:trying.night?'toi':'sang',sky:'nang'},{now:true});
 const ready=m=>m.level<=ui.state.level&&!lacks(m,user);
 function tryBar(){
  const m=manors[trying.id],more=trying.out?0:trying.f+1<m.floors?trying.f+1:-1;
  find('.nsShoot').innerHTML='<button data-do="tryEnd" aria-label="Thôi xem thử">'+icon('back')+'<span>Thôi</span></button><button data-do="tryLight" aria-label="'+(trying.night?'Xem ban ngày':'Xem ban đêm')+'">'+icon(trying.night?'sun':'moon')+'</button><button data-do="tryIn">'+icon(more<0?'roof':'eye')+(more<0?'Xem mái':'Tầng '+(more+1))+'</button><button class="go" '+(owns(m.id)?'data-do="tryRaise">Dựng':ready(m)?'data-do="tryBuy">Mua '+tag(m):'data-manor="'+m.id+'">Mua '+tag(m))+'</button>'
 }
 function tryIn(){
  const m=manors[trying.id];if(trying.out){trying.out=false;trying.f=0}else if(trying.f+1<m.floors)trying.f++;else trying.out=true;
  ui.scene.set({f:trying.out?0:trying.f,out:trying.out,walls:'cut'});trying.out?ui.scene.frameWhole({pitch:.3,near:true}):ui.scene.frameAll({pitch:.86,k:.8});tone('tab',2);tryBar()
 }
 function endTry(){
  if(!trying)return false;
  spare.cancel();
  trying=null;ui.shooting=false;box.classList.remove('shooting');find('.nsShoot').hidden=true;
  ui.scene.setAir(openSky(),{now:true});ui.scene.load(ui.home,ui.level);ui.scene.set({f:0,out:false,walls:['cut','full','low'].includes(ui.state.look.walls)?ui.state.look.walls:'cut'});ui.onFloor=0;
  if(ui.mode!=='walk')ui.scene.frameAll({pitch:.86,k:.86});setMode(ui.mode,'same');app.side();layout();return true
 }
 const here=()=>find('.nsSheet').dataset.manor;
 const manorTaps={
  manors:list,tryManor:()=>tryManor(here()),buyManor:b=>buyManor(here(),b),raiseManor:b=>raiseManor(here(),b),tryIn,
  // From the walk around it, without going back to its page.
  tryBuy:b=>buyManor(trying.id,b,'Chắc chưa?'),tryRaise:b=>raiseManor(trying.id,b),
  tryEnd(){const id=trying?.id;endTry();tone('back');showManor(id)},tryLight(){trying.night=!trying.night;light();tone('tab',1);tryBar()}
 };
 return {endTry,showManor,manorTaps};
}
