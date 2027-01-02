// The piece in hand: taking it, trying it, turning and sizing it, buying it and putting it away.
import {seamless} from './nest-basins.js?v=8acb9f0976c7';
import {isStair,items} from './nest-data.js?v=8acb9f0976c7';
import {most,addItem,kindAt,storePieces,fromStore,lotOf,placed,wallHigh,groundAt,storey} from './nest-rules.js?v=8acb9f0976c7';
import {inRoom,lent} from './nest-orders.js?v=8acb9f0976c7';
import {isPrize,mayBuy,placeOf} from './nest-ladder.js?v=8acb9f0976c7';
import {carry,hangUp,headOf,onCeiling,openSpot,openTop,openWall,ridersOf,settle,spotOf,takeDown,trouble,vehicleFloor,stairFloor} from './nest-hands.js?v=8acb9f0976c7';
import * as view from './nest-view.js?v=8acb9f0976c7';
import {clearFront} from './nest-fronts.js?v=8acb9f0976c7';
import {overgrown} from './nest-ways.js?v=8acb9f0976c7';
import {extend,isRow,swing} from './nest-rows.js?v=8acb9f0976c7';

// What changes the building around it: stairs open the floor above, a pool without a rim opens the railing.
const reshapes=it=>isStair(it.id)||it.f>0&&seamless(it.id);
export function nestHeld(app){
 const {ui,user,tone,toast,box,find,free,room,keep,done,pay,bar,side,hint,drawer,untry}=app;
 function hold(it,isNew=false){
  if(ui.held===it)return;
  drop();ui.held=it;ui.ghost=isNew;ui.astray=false;ui.panel='';ui.told=0;ui.open=false;ui.wasAt=spotOf(it);ui.scene.hold(it,!!trouble(ui.home,it,ui.level),ridersOf(ui.home,it));hint(isNew?'ghost':'held');glow();
  drawer();side()
 }
 function quiet(){find('.nsHint').hidden=true}
 // Let go. A piece that was never paid for goes back to the shop.
 // `next`: another piece is on its way into the hand, and with it another panel.
 function drop(next=false){
  if(untry()){ui.want='';drawer()}
  if(!ui.held)return;quiet();
  const it=ui.held,paid=!ui.ghost;let lost=false;ui.held=null;ui.ghost=false;ui.scene.hold(null);ui.scene.zone([]);
  if(!paid||trouble(ui.home,it,ui.level)){
   if(paid&&ui.wasAt&&!trouble(ui.home,Object.assign(it,ui.wasAt),ui.level,true))ui.scene.touch(it);
   else if(paid&&!free()){storePieces(ui.home,[it]);lost=true}else{ui.home.items=ui.home.items.filter(o=>o!==it);lost=paid}
  }
  if(reshapes(it))ui.scene.refresh('floors','walls');
  ui.scene.refresh('items');if(lost)done();if(next)return;if(ui.mode==='deco')drawer();side()
 }
 // A guest's bed that stands in the garden: light up the room it belongs in.
 function glow(){
  const out=free()&&ui.held&&items[ui.held.id].tags.some(t=>ui.ctx.job.needs[t]&&inRoom(ui.ctx.job,t))&&!ui.scene.rooms(ui.held.f).at(ui.held.x,ui.held.z)?.inside;
  ui.scene.zone(out?ui.scene.rooms(ui.held.f).list.filter(r=>r.inside).flatMap(r=>r.cells):[],ui.held?.f);
  if(out)hint('inside');else if(free()&&find('.nsHint').dataset.stay)find('.nsHint').hidden=true
 }
 function after(it){
  reshapes(it)?ui.scene.refresh('floors','walls','items'):ui.scene.refresh('items');ui.wasAt=spotOf(it);
  const side=ui.ghost?0:overgrown(ui.home,ui.level,it);
  if(side){clearFront(ui.home,side);ui.scene.refresh('ground');toast('Đã dọn vườn có sẵn bên '+(side<0?'trái':'phải')+' để đặt đồ.')}
  if(!ui.ghost)done();glow();if(ui.held===it)drawer()
 }
 // The part of the picture that no panel covers.
 function clear(){
  const r=find('.nsView').getBoundingClientRect(),q={x1:r.left+64,y1:r.top+112,x2:r.right-24,y2:r.bottom-24},d=find('.nsDrawer');
  if(d.checkVisibility()){const p=d.getBoundingClientRect();if(p.width>r.width*.75)q.y2=Math.min(q.y2,p.top-60);else q.x2=Math.min(q.x2,p.left-24)}
  // A lesson keeps its words low on the picture.
  if(box.classList.contains('guided'))q.y2=Math.min(q.y2,r.top+r.height*.62);
  return q.x2-q.x1>60&&q.y2-q.y1>40?q:null
 }
 // Where the player is looking, which is where a new piece goes.
 function aimed(f){
  const q=clear(),{x,z}=ui.scene.goal,at=q&&ui.scene.onFloor((q.x1+q.x2)/2,(q.y1+q.y2)/2,f),lot=lotOf(ui.level);
  return at&&at.far<70&&Math.abs(at.x)<lot.w/2+1&&Math.abs(at.z)<lot.d/2+12?at:{x,z}
 }
 // The camera stays where the player left it, also for a piece that had to go behind a
 // panel or off the picture. A button beside the picture then leads there. Only a
 // lesson, which asks for the piece at once, goes by itself, and just as far as it must.
 function reveal(it,go){
  // The panel has just changed its size, and with it the middle of the picture.
  app.layout();const q=clear();if(!q)return;
  const y=groundAt(ui.home,it.f,it.x,it.z)+(it.y||0),p=ui.scene.screen(it.x,y,it.z),X=Math.min(q.x2,Math.max(q.x1,p.x)),Y=Math.min(q.y2,Math.max(q.y1,p.y));
  const astray=!p.front||X!==p.x||Y!==p.y,lead=go||box.classList.contains('guided');
  if(astray&&!lead){ui.astray=true;side();hint('astray');return}
  if(ui.astray){ui.astray=false;side()}if(!astray)return;
  const g=ui.scene.goal,rise=go?it.f*storey-g.y:0,mid=go||!p.front,at=ui.scene.onFloor(mid?(q.x1+q.x2)/2:X,mid?(q.y1+q.y2)/2:Y,it.f,y-rise-it.f*storey);
  if(at&&at.far<90){g.x+=it.x-at.x;g.y+=rise;g.z+=it.z-at.z}else Object.assign(g,{x:it.x,z:it.z})
 }
 // A piece on trial that no longer fits once it is turned steps aside, if there is room near it.
 function ease(it){
  if(!ui.ghost||kindAt(it)!=='f'||isStair(it.id)||!trouble(ui.home,it,ui.level))return;
  const was=spotOf(it);openSpot(ui.home,it,it.x,it.z,ui.level);
  if(trouble(ui.home,it,ui.level)||Math.hypot(it.x-was.x,it.z-was.z)>7)Object.assign(it,was)
 }
 function pick(id){
  const q=items[id],stock=(ui.state.own[id]||0)-(placed(ui.home)[id]||0),borrow=free();
  // What cannot be bought yet may still be looked at in the home.
  if(borrow?!lent(ui.ctx.job,id):stock<1&&isPrize(id)&&ui.state.own[id]){tone('error');toast('Mỗi nhà chỉ có một '+q.name.toLowerCase()+'.');return}
  if(ui.home.items.length>=room()&&(borrow||stock>0)){tone('error');toast(borrow?'Phòng này đã đầy đồ rồi.':view.fullHome(ui.level));return}
  const f=ui.scene.view.f,{x,z}=aimed(f);
  if(vehicleFloor(id,f)){tone('error');toast(vehicleFloor(id,f));return}
  if(isStair(id)){const why=stairFloor(ui.level,f);if(why){tone('error');toast(why);return}}
  const full=!!ui.held;drop(true);
  const it=addItem(ui.home,id,{f,x,z}),lost=()=>{ui.home.items=ui.home.items.filter(o=>o!==it);tone('error');if(full){drawer();side()}};
  const take=!borrow&&stock>0&&fromStore(ui.home,it);
  if(q.kind==='w'){if(!openWall(ui.home,it,x,z,ui.scene.tall)&&!openWall(ui.home,it,x,z,()=>true)){lost();toast('Tầng này chưa có mảng tường trống để treo.');return}}
  else if(q.kind==='c'){openSpot(ui.home,it,x,z,ui.level);const at=ui.scene.rooms(f).at(x,z);if(at?.inside){const c=at.cells;it.x=c.reduce((n,p)=>n+p[0]+.5,0)/c.length;it.z=c.reduce((n,p)=>n+p[1]+.5,0)/c.length;settle(ui.home,it,it.x,it.z)}onCeiling(it)}
  // A fence goes on with the row in sight that was worked on last.
  else if(isRow(it)&&ui.home.items.some(o=>o!==it&&o.id===id&&o.f===f&&Math.hypot(o.x-x,o.z-z)<9)&&extend(ui.home,it,ui.home.items.findLast(o=>o!==it&&o.id===id&&o.f===f&&Math.hypot(o.x-x,o.z-z)<9),ui.level));
  else if(q.kind!=='t'||!openTop(ui.home,it,x,z))openSpot(ui.home,it,x,z,ui.level,{x:Math.sin(ui.scene.goal.yaw),z:Math.cos(ui.scene.goal.yaw)});
  if(trouble(ui.home,it,ui.level)){lost();toast(trouble(ui.home,it,ui.level)||'Chưa có chỗ trống ở tầng này.');return}
  if(take)take();
  // A basic piece costs nothing: it is the player's as soon as it stands.
  const given=!borrow&&stock<1&&q.free;if(given)ui.state.own[id]=(ui.state.own[id]||0)+1;
  tone('pan:take');ui.scene.refresh('items');hold(it,!borrow&&stock<1&&!given);if(!ui.ghost)after(it);reveal(it)
 }
 // Why the piece in hand cannot be bought yet: a home level or a collection.
 const shutBy=id=>{const at=placeOf(id);return mayBuy(id,ui.state,user)?null:at?{set:at.set.id,name:at.set.name}:{level:items[id].level}};
 function buyHeld(){
  const q=items[ui.held.id];if(shutBy(ui.held.id))return;
  if(ui.home.items.length>room()){toast(view.fullHome(ui.level));return}
  const why=trouble(ui.home,ui.held,ui.level);if(why){tone('error');toast(why);return}
  if(!pay(q))return;
  ui.state.own[ui.held.id]=(ui.state.own[ui.held.id]||0)+1;ui.ghost=false;tone('buy');ui.scene.cheer(ui.held,'buy');after(ui.held);keep(true);ui.told=ui.held.n;ui.scene.hold(ui.held,false,ridersOf(ui.home,ui.held));bar();drawer();hint('held')
 }
 // One more length of the fence in hand, bought and set at the end of its row.
 function link(){
  const from=ui.held,id=from.id,q=items[id],borrow=free(),stock=(ui.state.own[id]||0)-(placed(ui.home)[id]||0);
  if(ui.home.items.length>=room()){tone('error');toast(borrow?'Phòng này đã đầy đồ rồi.':view.fullHome(ui.level));return}
  const it=addItem(ui.home,id,{f:from.f}),back=()=>{ui.home.items=ui.home.items.filter(o=>o!==it)};
  const take=!borrow&&stock>0&&fromStore(ui.home,it);
  if(!extend(ui.home,it,from,ui.level)){back();tone('error');toast('Hai đầu hàng này đã kín. Kéo đoạn này ra chỗ trống nhé.');return}
  if(!borrow&&stock<1){if(!pay(q)){back();return}ui.state.own[id]=(ui.state.own[id]||0)+1}
  if(take)take();
  ui.scene.refresh('items');hold(it);if(!borrow&&stock<1){ui.scene.cheer(it,'buy');ui.told=it.n}tone('buy');after(it);if(!borrow)keep(true);bar();drawer()
 }
 function stow(it){
  const riders=ridersOf(ui.home,it);quiet();ui.held=null;ui.ghost=false;ui.scene.hold(null);ui.scene.zone([]);
  if(free())ui.home.items=ui.home.items.filter(o=>o!==it&&!riders.includes(o));
  else storePieces(ui.home,[...riders,it]);
  tone('barn');reshapes(it)?ui.scene.refresh('floors','walls','items'):ui.scene.refresh('items');done();drawer();side()
 }
 function change(fn){
  const it=ui.held,riders=ridersOf(ui.home,it),was=spotOf(it);ui.told=0;fn(it);
  if(kindAt(it)==='w')it.y=Math.min(it.y,Math.max(0,wallHigh-headOf(it)));
  carry(riders,was,it);for(const o of riders)ui.scene.touch(o);ui.scene.touch(it);ui.scene.hold(it,!!trouble(ui.home,it,ui.level),riders);
  after(it)
 }
 function handTool(k){
  const it=ui.held;if(!it)return;ui.told=0;
  if(k==='done'){drop();tone('pan:place');return}
  if(k==='drop'){drop();tone('back');return}
  if(k==='store'){stow(it);return}
  // A fence turns around the post it shares with its neighbour.
  // From the floor or a table to the wall, or down again.
  if(k==='hang'){
   if(!items[it.id].hang)return;
   const down=!!it.hung;change(o=>down?takeDown(ui.home,o,ui.level):hangUp(ui.home,o,ui.scene.tall));
   if(down===!!it.hung){tone('error');toast('Tầng này chưa có mảng tường trống để treo.');return}
   tone('pan:place');return
  }
  if(k==='turn'&&isRow(it)){change(o=>swing(ui.home,o,45,lotOf(ui.level)));tone('adjust',it.r/12);drawer();return}
  if(k==='link'){link();return}
  if(!ui.ghost&&!free()&&ui.panel==='finish'&&k!=='finish'){
   if(/^finish\d+$/.test(k)){
    const c=Number(k.slice(6));if(c<112)change(o=>{o.c=c});return
   }
   if(k==='original'){change(o=>{o.c=0;o.s=100;delete o.t;if(items[o.id].kind==='c')onCeiling(o)});return}
   if(/^(scale|tilt)[+-]$/.test(k)&&view.resizable(it.id)){
    const step=k.endsWith('+')?5:-5;
    change(o=>{
     if(k.startsWith('scale'))o.s=Math.max(most.small,Math.min(most.big,o.s+step));
     else o.t=Math.max(-most.lean,Math.min(most.lean,(o.t||0)+step))
    });
    return
   }
  }
  if(k==='turn'){change(o=>{o.r=(Math.round(o.r/45)*45+(isStair(o.id)?90:45))%360;if(isStair(o.id)||kindAt(o)!=='t'&&o.r%90===0)settle(ui.home,o,o.x,o.z,{lot:lotOf(ui.level)});ease(o)});tone('adjust',it.r/12);drawer();if(ui.ghost)reveal(it);return}
  if(k==='copy'){const {r,id,c,s,t,hung}=it;pick(id);if(ui.held&&ui.held!==it&&ui.held.id===id&&!isRow(it)&&items[id].kind!=='w'){change(o=>{if(hung)hangUp(ui.home,o,ui.scene.tall);else o.r=r;if(ui.ghost)Object.assign(o,{s,c,t})})}return}
  ui.panel=ui.panel===k?'':k;tone('tab',1);drawer()
 }
 box.addEventListener('input',e=>{
  if(e.target.dataset.friends){app.searchFriends(e.target.value.trim());return}
  if(e.target.dataset.find){ui.query=e.target.value;find('.nsFinds').innerHTML=view.finds(app.finding())}
 });
 const findHeld=()=>{if(ui.held){reveal(ui.held,true);tone('zoom')}};
 return {hold,findHeld,drop,glow,after,pick,shutBy,buyHeld,stow,change,handTool};
}
