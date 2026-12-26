// The piece in hand: taking it, trying it, turning and sizing it, buying it and putting it away.
import {items} from './nest-data.js?v=24c50f556478';
import {addItem,lotOf,placed,wallHigh} from './nest-rules.js?v=24c50f556478';
import {inRoom,lent} from './nest-orders.js?v=24c50f556478';
import {isPrize,mayBuy,placeOf} from './nest-ladder.js?v=24c50f556478';
import {carry,headOf,onCeiling,openSpot,openTop,openWall,ridersOf,settle,spotOf,trouble} from './nest-hands.js?v=24c50f556478';
import * as view from './nest-view.js?v=24c50f556478';
import {demoOf,soundOf} from './nest-acts.js?v=24c50f556478';
import {extend,hinge,isRow,swing} from './nest-rows.js?v=24c50f556478';
import {spells} from './nest-spells.js?v=24c50f556478';

export function nestHeld(app){
 const {ui,user,tone,toast,box,find,mine,free,room,loose,keep,remember,done,pay,bar,side,hint,drawer,untry}=app;
 function hold(it,isNew=false,focus=true){
  if(ui.held===it)return;
  drop();ui.held=it;ui.ghost=isNew;ui.panel='';ui.told=0;ui.open=false;ui.wasAt=spotOf(it);ui.scene.hold(it,!!trouble(ui.home,it,ui.level),ridersOf(ui.home,it));hint(isNew?'ghost':'held');glow();
  // A long press starts a drag. The camera must not move the object under that finger.
  if(isNew&&['lamp','cast'].includes(demoOf(it.id)))show();
  drawer();if(focus)near();side()
 }
 const unchanged=()=>ui.closeUp&&Object.entries(ui.closeUp.to).every(([k,v])=>ui.scene.goal[k]===v);
 function near(keepAngle=false){
  const {goal,view}=ui.scene;
  const previous=ui.closeUp||{from:{...goal},walls:view.walls,out:view.out};
  if(!keepAngle&&(view.out||view.walls==='full'))ui.scene.set({out:false,walls:view.walls==='full'?'cut':view.walls});
  // Keep both ends in reach when extending and reconnecting a fence.
  if(isRow(ui.held))ui.scene.frameAll({x:ui.held.x,z:ui.held.z,pitch:keepAngle?goal.pitch:1.05,yaw:keepAngle?goal.yaw:0,dist:Math.max(14,goal.dist)});
  else ui.scene.framePiece(ui.held,keepAngle);
  ui.closeUp={...previous,to:{...goal},x:ui.held.x,z:ui.held.z}
 }
 function fitHeld(){
  if(ui.held&&unchanged()&&ui.held.x===ui.closeUp.x&&ui.held.z===ui.closeUp.z)near(true)
 }
 // Restore the old view only if the player hasn't moved the camera by hand.
 function quiet(){
  find('.nsHint').hidden=true;
  if(!ui.closeUp)return;
  const {from,walls,out}=ui.closeUp;
  if(unchanged())Object.assign(ui.scene.goal,from);
  if(out||walls==='full'&&ui.scene.view.walls==='cut')ui.scene.set({out,walls});
  ui.closeUp=null
 }
 // Let go. A piece that was never paid for goes back to the shop.
 function drop(){
  if(untry()){ui.want='';drawer()}
  if(!ui.held)return;quiet();endShow();
  const it=ui.held,paid=!ui.ghost;let lost=false;ui.held=null;ui.ghost=false;ui.scene.hold(null);ui.scene.zone([]);
  if(!paid||trouble(ui.home,it,ui.level)){
   if(paid&&ui.wasAt&&!trouble(ui.home,Object.assign(it,ui.wasAt),ui.level))ui.scene.touch(it);
   else{ui.home.items=ui.home.items.filter(o=>o!==it);lost=paid}
  }
  ui.scene.refresh('items');if(lost)done();if(ui.mode==='deco')drawer();side()
 }
 // A guest's bed that stands in the garden: light up the room it belongs in.
 function glow(){
  const out=free()&&ui.held&&items[ui.held.id].tags.some(t=>ui.ctx.job.needs[t]&&inRoom(ui.ctx.job,t))&&!ui.scene.rooms(ui.held.f).at(ui.held.x,ui.held.z)?.inside;
  ui.scene.zone(out?ui.scene.rooms(ui.held.f).list.filter(r=>r.inside).flatMap(r=>r.cells):[],ui.held?.f);
  if(out)hint('inside');else if(free()&&find('.nsHint').dataset.stay)find('.nsHint').hidden=true
 }
 function after(it){
  it.id==='stairs'?ui.scene.refresh('floors','walls','items'):ui.scene.refresh('items');ui.wasAt=spotOf(it);if(!ui.ghost)done();glow();if(ui.held===it)drawer()
 }
 function pick(id){
  const q=items[id],stock=(ui.state.own[id]||0)-(placed(ui.home)[id]||0),borrow=free();
  // What cannot be bought yet may still be looked at in the home.
  if(borrow?!lent(ui.ctx.job,id):stock<1&&isPrize(id)&&ui.state.own[id]){tone('error');toast('Mỗi nhà chỉ có một '+q.name.toLowerCase()+'.');return}
  if(ui.home.items.length>=room()&&(borrow||stock>0)){tone('error');toast(borrow?'Phòng này đã đầy đồ rồi.':'Nhà đã đầy '+room()+' món. Nâng cấp nhà để đặt thêm.');return}
  const f=ui.scene.view.f,{x,z}=ui.scene.goal;
  if(id==='stairs'&&f+1>=lotOf(ui.level).floors){tone('error');toast('Cầu thang cần có tầng trên. Lên nhà cấp 3 để xây hai tầng.');return}
  drop();
  const it=addItem(ui.home,id,{f,x,z}),lost=()=>{ui.home.items=ui.home.items.filter(o=>o!==it);tone('error')};
  if(q.kind==='w'){if(!openWall(ui.home,it,x,z,ui.scene.tall)&&!openWall(ui.home,it,x,z,()=>true)){lost();toast('Tầng này chưa có tường để treo.');return}}
  else if(q.kind==='c'){openSpot(ui.home,it,x,z,ui.level);const at=ui.scene.rooms(f).at(x,z);if(at?.inside){const c=at.cells;it.x=c.reduce((n,p)=>n+p[0]+.5,0)/c.length;it.z=c.reduce((n,p)=>n+p[1]+.5,0)/c.length;settle(ui.home,it,it.x,it.z)}onCeiling(it)}
  // A fence goes on with the row in sight that was worked on last.
  else if(isRow(it)&&ui.home.items.some(o=>o!==it&&o.id===id&&o.f===f&&Math.hypot(o.x-x,o.z-z)<9)&&extend(ui.home,it,ui.home.items.findLast(o=>o!==it&&o.id===id&&o.f===f&&Math.hypot(o.x-x,o.z-z)<9),ui.level));
  else if(q.kind!=='t'||!openTop(ui.home,it,x,z))openSpot(ui.home,it,x,z,ui.level,{x:Math.sin(ui.scene.goal.yaw),z:Math.cos(ui.scene.goal.yaw)});
  if(trouble(ui.home,it,ui.level)){lost();toast(trouble(ui.home,it,ui.level)||'Chưa có chỗ trống ở tầng này.');return}
  tone('pan:take');ui.scene.refresh('items');hold(it,!borrow&&stock<1);if(!ui.ghost)after(it)
 }
 // Why the piece in hand cannot be bought yet: a home level or a collection.
 const shutBy=id=>{const at=placeOf(id);return mayBuy(id,ui.state,user)?null:at?{set:at.set.id,name:at.set.name}:{level:items[id].level}};
 function show(){
  const kind=demoOf(ui.held.id);endShow();
  if(kind==='lamp'){ui.demo={kind,air:ui.scene.air};ui.scene.setAir({...ui.scene.air,hour:'toi',sky:'nang'});ui.scene.lit(true);return}
  // A piece that answers a touch does so at once, a shining one in the dark.
  if(kind==='cast'){if(items[ui.held.id].lamp){ui.demo={kind:'lamp',air:ui.scene.air};ui.scene.setAir({...ui.scene.air,hour:'toi',sky:'nang'});ui.scene.lit(true)}const it=ui.held;ui.scene.cast(it,open=>tone(open===false?'pan:lid':spells[it.id].sound),true);return}
  if(kind==='sound'){tone(soundOf(ui.held.id));return}
  // Somebody comes in and tries it.
  ui.scene.enter({hero:user.hero,look:user.look||[]});Object.assign(ui.scene.hero,{f:ui.held.f,x:ui.held.x,z:ui.held.z});kind==='ride'||kind==='play'?ui.scene.try(ui.held):ui.scene.rest(ui.held);ui.scene.live(true,false);ui.demo={kind};tone('dress')
 }
 function endShow(){
  if(!ui.demo)return;const {kind,air}=ui.demo;ui.demo=null;
  if(kind==='lamp'){ui.scene.lit(false);ui.scene.setAir(air)}else{ui.scene.leave();ui.scene.live(false,false)}
 }
 function buyHeld(){
  const q=items[ui.held.id];if(shutBy(ui.held.id))return;
  if(ui.home.items.length>room()){toast('Nhà đã đầy. Nâng cấp nhà để đặt thêm.');return}
  const why=trouble(ui.home,ui.held,ui.level);if(why){tone('error');toast(why);return}
  if(!pay(q))return;
  ui.state.own[ui.held.id]=(ui.state.own[ui.held.id]||0)+1;ui.ghost=false;tone('buy');ui.scene.cheer(ui.held,'buy');after(ui.held);keep(true);ui.told=ui.held.n;ui.scene.hold(ui.held,false,ridersOf(ui.home,ui.held));bar();drawer();hint('held')
 }
 // One more length of the fence in hand, bought and set at the end of its row.
 function link(){
  const from=ui.held,id=from.id,q=items[id],borrow=free(),stock=(ui.state.own[id]||0)-(placed(ui.home)[id]||0);
  if(ui.home.items.length>=room()){tone('error');toast(borrow?'Phòng này đã đầy đồ rồi.':'Nhà đã đầy '+room()+' món. Nâng cấp nhà để đặt thêm.');return}
  const it=addItem(ui.home,id,{f:from.f}),back=()=>{ui.home.items=ui.home.items.filter(o=>o!==it)};
  if(!extend(ui.home,it,from,ui.level)){back();tone('error');toast('Hai đầu hàng này đã kín. Kéo đoạn này ra chỗ trống nhé.');return}
  if(!borrow&&stock<1){if(!pay(q)){back();return}ui.state.own[id]=(ui.state.own[id]||0)+1}
  ui.scene.refresh('items');hold(it);if(!borrow&&stock<1){ui.scene.cheer(it,'buy');ui.told=it.n}tone('buy');after(it);if(!borrow)keep(true);bar();Object.assign(ui.scene.goal,{x:it.x,z:it.z});drawer()
 }
 function stow(it){
  const riders=ridersOf(ui.home,it);quiet();endShow();ui.held=null;ui.ghost=false;ui.scene.hold(null);ui.scene.zone([]);
  ui.home.items=ui.home.items.filter(o=>o!==it&&!riders.includes(o));tone('barn');it.id==='stairs'?ui.scene.refresh('floors','walls','items'):ui.scene.refresh('items');done();drawer();side()
 }
 function change(fn,quiet){
  const it=ui.held,riders=ridersOf(ui.home,it),was=spotOf(it);ui.told=0;if(ui.demo?.kind!=='lamp')endShow();fn(it);
  const q=items[it.id];
  // A lamp keeps to the ceiling unless its height is what changes.
  if(q.kind==='c'&&!loose()&&was.s!==it.s)onCeiling(it);
  if(q.kind==='w')it.y=Math.min(it.y,Math.max(0,wallHigh-headOf(it)));
  carry(riders,was,it);for(const o of riders)ui.scene.touch(o);ui.scene.touch(it);ui.scene.hold(it,!!trouble(ui.home,it,ui.level),riders);
  if(!quiet)after(it)
 }
 function handTool(k){
  const it=ui.held;if(!it)return;ui.told=0;
  if(k==='done'){drop();tone('pan:place');return}
  if(k==='drop'){drop();tone('back');return}
  if(k==='store'){stow(it);return}
  if(k==='demo'){ui.demo?endShow():show();if(ui.demo)tone('tab',2);drawer();return}
  if(k==='loose'){ui.state.look.loose=!loose();if(mine())keep();else remember();tone('tab',loose()?3:0);hint(loose()?'loose':'held');drawer();return}
  // A fence turns around the post it shares with its neighbour.
  if(k==='turn'&&isRow(it)){change(o=>swing(ui.home,o,loose()?15:45,lotOf(ui.level)));tone('adjust',it.r/12);drawer();return}
  if(k==='link'){link();return}
  if(k==='turn'&&loose()&&it.id!=='stairs'){change(o=>{o.r=(Math.round(o.r/15)*15+15)%360});tone('adjust',it.r/12);drawer();return}
  if(k==='turn'){change(o=>{o.r=(Math.round(o.r/45)*45+(o.id==='stairs'?90:45))%360;if(o.id==='stairs'||items[o.id].kind!=='t'&&o.r%90===0)settle(ui.home,o,o.x,o.z,{lot:lotOf(ui.level)})});tone('adjust',it.r/12);drawer();return}
  if(k==='copy'){const {c,s,r}=it,id=it.id;pick(id);if(ui.held&&ui.held!==it&&ui.held.id===id&&!isRow(it)){change(o=>{o.c=c;o.s=s;if(items[id].kind!=='w')o.r=r});drawer()}return}
  ui.panel=ui.panel===k?'':k;tone('tab',1);drawer();if(ui.panel==='size'||ui.panel==='color')near(true)
 }
 // A fence keeps its hold on its neighbour while it turns or grows.
 const set=(k,v,quiet)=>change(it=>{if(isRow(it)&&(k==='r'||k==='s'))hinge(ui.home,it,o=>{o[k]=v});else it[k]=k==='y'?v/100:v},quiet);
 // One step of what the slider turns. A turn goes round, the others end.
 function turnKnob(k,by){
  const {min,max,at}=view.knobs(ui.held,loose())[k],v=k==='r'?(Math.round(at/5)*5+by*5+360)%360:Math.min(max,Math.max(min,at+by*5));
  set(k,v)
 }
 // A finger that slides past a right angle is caught by it. Keys and the two
 // buttons still reach every step.
 let sliding=false;
 box.addEventListener('pointerdown',e=>{sliding=!!e.target.dataset?.slide},true);
 box.addEventListener('keydown',()=>{sliding=false},true);
 box.addEventListener('input',e=>{
  if(e.target.dataset.friends){app.searchFriends(e.target.value.trim());return}
  if(e.target.dataset.find){ui.query=e.target.value;find('.nsFinds').innerHTML=view.finds(app.finding());return}
  const d=e.target.dataset.slide;if(!d||!ui.held)return;let v=Number(e.target.value);
  if(sliding&&d==='r'&&Math.abs(v-Math.round(v/90)*90)<=5&&v<355){v=Math.round(v/90)*90;e.target.value=v}
  set(d,v,true);const text=view.knobText(d,v);e.target.setAttribute('aria-valuetext',text);find('.nsKnobs [aria-pressed=true] b').textContent=text
 });
 box.addEventListener('change',e=>{if(e.target.dataset.slide&&ui.held)after(ui.held)});
 return {hold,drop,glow,after,fitHeld,pick,shutBy,endShow,buyHeld,stow,change,handTool,turnKnob};
}
