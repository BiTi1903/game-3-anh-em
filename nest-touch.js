// Fingers, mouse and keys on the picture of the home, and what each of them starts.
import {items} from './nest-data.js?v=bed49a3d12c3';
import {groundAt,kindAt,lotOf,thick} from './nest-rules.js?v=bed49a3d12c3';
import {keepOn} from './nest-tops.js?v=bed49a3d12c3';
import {carry,hang,ridersOf,settle,spotOf,topOver,trouble} from './nest-hands.js?v=bed49a3d12c3';
import {gleams} from './nest-spells.js?v=bed49a3d12c3';
import {canAct,canRide} from './nest-play.js?v=bed49a3d12c3';

export function nestTouch(app){
 const {
  ui,tone,toast,find,scope,paints,free,done,jump,drawer,useAt,locked,refuse,hold,drop,glow,after,buyHeld,stow,change,handTool,draft,pull,surface,
  paintAt,hangDoor
 }=app;
 // Where the pointer of a drag points for a piece that a table, a floor or a wall may
 // hold. A television leaves its stand once its foot is well up the wall, and
 // comes down again when it is pulled low. `foot` is the pointer moved to where
 // the piece stands, `e` the pointer itself.
 function aimAt(it,q,e,foot,skip){
  const hit=q.hang&&ui.scene.wallAt(foot.x,foot.y),wall=hit&&ui.scene.tall(hit.w)?hit:null;let top=q.kind==='t'?ui.scene.topAt(foot.x,foot.y,skip,it):null,floor=null;
  if(wall&&(!top||wall.far<top.far)){
   const on=ui.scene.wallAt(e.x,e.y);
   if(wall.y>.35&&(q.kind==='t'||on&&on.y>(it.hung?.7:1.1)))return {wall:on&&ui.scene.tall(on.w)?on:wall};
   // Low on the wall is the floor in front of it, never the room behind.
   const out=(wall.side==='b'?1:-1)*(thick/2+q.d*it.s/200);floor=wall.w.d?{x:wall.w.x+out,z:wall.at}:{x:wall.at,z:wall.w.z+out};top=null
  }
  // A television that comes down over its stand does not end up inside it.
  floor??=ui.scene.onFloor(foot.x,foot.y,it.f);
  return {floor,top:top||(q.hang&&q.kind==='t'&&floor?topOver(ui.home,it,floor.x,floor.z,skip):null)}
 }
 function dragHeld(e,grasped=false){
  const it=ui.held,q=items[it.id],riders=ridersOf(ui.home,it),was=spotOf(it),grab={dx:0,dz:0},p=ui.scene.onFloor(e.x,e.y,it.f,it.y),loose=q.kind==='t'||!!q.hang;
  if(p&&!loose&&['f','r','c'].includes(q.kind)&&Math.hypot(p.x-it.x,p.z-it.z)<3)Object.assign(grab,{dx:it.x-p.x,dz:it.z-p.z});
  // A tall thing is held by its body, and what counts is where its foot goes.
  const stand=loose&&grasped&&ui.scene.screen(it.x,groundAt(ui.home,it.f,it.x,it.z)+it.y,it.z),lift=stand&&Math.hypot(stand.x-e.x,stand.y-e.y)<240?{x:stand.x-e.x,y:stand.y-e.y}:{x:0,y:0};
  const skip=new Set([it.n,...riders.map(r=>r.n)]);let moved=false;
  return {
   move(e){
    const old=spotOf(it),lot=lotOf(ui.level),marks=[];
    if(q.kind==='w'){const hit=ui.scene.wallAt(e.x,e.y);if(!hit)return;hang(it,hit,false,ui.home.items)}
    else if(loose){
     const {wall,top,floor}=aimAt(it,q,e,{x:e.x+lift.x,y:e.y+lift.y},skip),g=top||floor;
     if(wall){it.hung=1;hang(it,wall,false,ui.home.items)}
     else{if(!g)return;if(it.hung)delete it.hung;it.y=top?top.y:0;settle(ui.home,it,g.x,g.z,{lot,skip,marks});if(top)keepOn(top.it,top.p,it,q)}
    }else{const g=ui.scene.onFloor(e.x,e.y,it.f,q.kind==='c'?it.y:was.y);if(!g)return;settle(ui.home,it,g.x+grab.dx,g.z+grab.dz,{lot,skip,marks})}
    if(old.x!==it.x||old.z!==it.z||old.y!==it.y||old.r!==it.r){moved=true;carry(riders,old,it);for(const o of riders)ui.scene.touch(o);ui.scene.hold(it,!!trouble(ui.home,it,ui.level),riders);ui.scene.touch(it);ui.scene.lines(marks,it);if(free())glow()}
   },
   end(){
    ui.scene.lines([],it);
    const why=trouble(ui.home,it,ui.level);
    if(why&&!ui.ghost){carry(riders,spotOf(it),Object.assign(it,was));for(const o of riders)ui.scene.touch(o);ui.scene.touch(it);ui.scene.hold(it,false,riders);tone('error');toast(why);return}
    if(moved){tone('pan:place');ui.told=0;after(it);ui.drags++}
   }
  }
 }
 function walkTo(e){
  const pet=ui.scene.petAt(e.x,e.y);if(pet){ui.scene.pet(pet);tone('pet:pet',pet.id);return}
  if(ui.scene.crossing)return;
  const it=ui.scene.itemAt(e.x,e.y,o=>items[o.id].kind!=='r'),q=it&&items[it.id];
  if(ui.outing.riding()){
   const p=ui.scene.onFloor(e.x,e.y,0),q=ui.scene.playing,bridge=p&&!(q.r.fly&&!q.under&&ui.scene.homeAt(p.x,p.z))&&ui.scene.bridgeAt(p.x,p.z);
   if(bridge)app.crossTo(bridge);else if(p)ui.scene.driveTo(p.x,p.z);
   return
  }
  if(ui.scene.swimTo(e.x,e.y))return;
  if(it&&locked(it)){refuse();return}
  // A fire goes on and off with a tap. The button beside it is for warming up.
  if(it&&(canRide(it.id)||canAct(it.id))&&it.id!=='campfire'&&ui.scene.playing?.it!==it){ui.outing.cut();ui.outing.use(it);return}
  if(ui.outing.on()){const same=ui.scene.playing.it===it;ui.outing.off();if(same)return}
  if(it&&useAt(it,e,it.id==='campfire'?'lamp':undefined))return;
  if(!it){const sign=ui.scene.signAt(e.x,e.y);if(sign>=0&&app.gazeSign(sign))return}
  if(q&&gleams(it.id)){ui.scene.cheer(it,'light');tone('nest:spark')}
  const p=q?{x:it.x,z:it.z}:ui.scene.onFloor(e.x,e.y),next=p&&!q&&!ui.scene.view.f&&ui.scene.bridgeAt(p.x,p.z);if(next){app.crossTo(next);return}
  const f=ui.scene.view.f;if(p&&!ui.scene.go(f,p.x,p.z)&&f!==ui.scene.hero?.f){tone('error');toast('Chưa có cầu thang tới tầng này.')}
 }
 function hands(canvas){
  const fingers=new Map();let act=null,start=null,pair=null,long=0;
  // One finger moves the land, or the view around the player when the camera
  // stands behind them.
  const swing=(e,dx,dy)=>ui.scene.orbit(dx,dy),slide=(e,dx,dy)=>ui.scene.chase||ui.shooting?swing(e,dx,dy):ui.scene.drag({x:e.x-dx,y:e.y-dy},e);
  const spread=()=>{const [a,b]=[...fingers.values()];return {ax:a.x,ay:a.y,bx:b.x,by:b.y,x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(24,Math.hypot(a.x-b.x,a.y-b.y)),a:Math.atan2(b.y-a.y,b.x-a.x)}};
  // Two fingers: side by side they turn and tip the view. Pinched or twisted, the
  // land under them comes closer or turns with them. The first bit of the way says
  // which it is, and it stays that until they leave.
  function two(){
   const now=spread(),{from,last}=pair;
   if(!pair.kind){
    const a=[now.ax-from.ax,now.ay-from.ay],b=[now.bx-from.bx,now.by-from.by],la=Math.hypot(...a),lb=Math.hypot(...b);if(Math.max(la,lb)<8||Math.min(la,lb)<3&&Math.max(la,lb)<16)return;
    pair.kind=Math.min(la,lb)>3&&(a[0]*b[0]+a[1]*b[1])/(la*lb)>.8&&Math.abs(now.d-from.d)<(la+lb)*.42?'swing':'pinch';pair.last=now;return
   }
   pair.last=now;if(pair.kind==='swing'){ui.scene.orbit(now.x-last.x,now.y-last.y);return}
   // Fingers never pinch quite straight, so a small twist is not meant.
   const by=Math.atan2(Math.sin(now.a-last.a),Math.cos(now.a-last.a));pair.twist+=by;pair.turns||=Math.abs(pair.twist)>.16;
   ui.scene.drag(last,now,{scale:last.d/now.d,twist:pair.turns?by:0})
  }
  function press(e){
   if(e.button===2)return {free:true,move:swing};
   const turn={free:true,move:slide};if(e.button===1)return turn;
   if(ui.shooting)return turn;
   if(ui.mode==='walk')return {...turn,tap:()=>walkTo(e)};
   if(ui.mode==='deco'){
    if(ui.held){
     const over=ui.scene.itemsAt(e.x,e.y),mineHit=over.find(q=>q.it===ui.held);
     if(mineHit&&(mineHit.exact||over[0].it===ui.held))return dragHeld(e,true);
     return {...turn,tap(){const other=over.length&&ui.scene.itemAt(e.x,e.y);if(ui.ghost){const drag=dragHeld(e);drag.move(e);drag.end();return}if(other&&other!==ui.held){drop();hold(other);tone('pan:take')}else{drop();tone('pan:place')}}}
    }
    const it=ui.scene.itemAt(e.x,e.y);
    if(it)long=setTimeout(()=>{if(act?.wait===it){hold(it,false,false);tone('pan:take');act=dragHeld(e,true);navigator.vibrate?.(12)}},330);
    return {...turn,wait:it,tap(){if(it){hold(it);tone('pan:take')}}}
   }
   if(ui.mode==='paint'){
    if(scope[paints()]!=='one'||!surface(e))return {...turn,tap(){if(paintAt(e)){tone('apply');done()}drawer()}};
    // A drag along a wall or over a floor goes on painting. From anywhere else it moves the view.
    let n=0,from=e;const one=(e,dragged)=>{if(paintAt(e,dragged)){n++;tone('pan:apply')}},end=()=>{if(n&&!ui.trial)done();drawer()};
    return {move(e){if(from){one(from,true);from=null}one(e,true)},tap(){one(e);end()},end,cancel:end}
   }
   if(ui.tool==='door')return {...turn,tap:()=>hangDoor(e)};
   if(ui.tool==='roof'||ui.tool==='ground')return turn;
   if(ui.tool==='path')return app.lay(e)||turn;
   if(ui.tool==='move')return app.haul(e)||turn;
   if(ui.tool==='join')return pull(e)||{...turn,tap:()=>toast('Chạm hoặc kéo đúng vào tường của một phòng.')};
   return draft(e)||turn
  }
  const point=e=>({x:e.clientX,y:e.clientY,button:e.button});
  const {gone:signal}=app;
  canvas.addEventListener('pointerdown',e=>{
   if(fingers.size>1)return;
   // Words over the home step aside for the first touch.
   ui.mouse=e.pointerType==='mouse';if(!find('.nsHint').dataset.stay)find('.nsHint').hidden=true;
   canvas.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,point(e));clearTimeout(long);
   if(fingers.size===2){act?.cancel?.();if(!act?.free&&act?.end&&!act.cancel)act.end(true);act=null;ui.scene.grip(true);start=null;pair={from:spread(),last:null,kind:'',twist:0,turns:false};return}
   start={x:e.clientX,y:e.clientY,moved:false};act=press(point(e));if(act?.free)ui.scene.grip(true)
  },{signal});
  canvas.addEventListener('pointermove',e=>{
   const p=fingers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
   if(pair&&fingers.size===2){two();return}
   if(!act||!start)return;
   if(!start.moved){if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<(e.pointerType==='touch'?9:5))return;start.moved=true;clearTimeout(long)}
   act.move?.(point(e),dx,dy)
  },{signal});
  const up=e=>{
   if(!fingers.delete(e.pointerId))return;clearTimeout(long);
   // The finger that stays goes on moving the view, from where it is.
   if(fingers.size){pair=null;ui.scene.grip(true);act={free:true,move:slide};start={moved:true};return}
   ui.scene.grip(false);const now=act,moved=start?.moved;act=null;start=null;if(!now)return;
   if(e.type==='pointercancel'){now.cancel?now.cancel():now.end?.(moved);return}
   if(!moved)now.tap?.();now.end?.(moved)
  };
  canvas.addEventListener('pointerup',up,{signal});canvas.addEventListener('pointercancel',up,{signal});
  canvas.addEventListener('contextmenu',e=>e.preventDefault(),{signal});
  canvas.addEventListener('wheel',e=>{e.preventDefault();ui.scene.drag(point(e),point(e),{scale:Math.exp(Math.max(-60,Math.min(60,e.deltaY))*(e.ctrlKey?.008:.0024))})},{passive:false,signal});
  canvas.addEventListener('keydown',keys,{signal})
 }
 function keys(e){
  const k=e.key.toLowerCase(),move={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0]}[k];
  if((e.ctrlKey||e.metaKey)&&(k==='z'||k==='y')){e.preventDefault();if(ui.mode!=='walk'){k==='y'||e.shiftKey?jump(ui.ahead,ui.past):jump(ui.past,ui.ahead)}return}
  if(ui.held){
   if(k==='r'){handTool('turn');return}
   if(k==='delete'||k==='backspace'){e.preventDefault();ui.ghost?drop():stow(ui.held);return}
   if(k==='enter'){e.preventDefault();ui.ghost?buyHeld():handTool('done');return}
  }
  if(!move)return;
  e.preventDefault();
  if(ui.mode==='build'&&ui.tool==='move'){app.nudge(k.slice(5));return}
  // Arrows follow the screen, whichever way the camera looks. On a walk nest-outing.js has them.
  const c=Math.cos(ui.scene.goal.yaw),s=Math.sin(ui.scene.goal.yaw),dx=move[0]*c+move[1]*s,dz=-move[0]*s+move[1]*c;
  if(ui.held&&kindAt(ui.held)!=='w'){const X=Math.abs(dx)>Math.abs(dz)?Math.sign(dx):0,Z=X?0:Math.sign(dz);change(o=>{settle(ui.home,o,o.x+X*.25,o.z+Z*.25,{exact:true,lot:lotOf(ui.level)})});return}
  ui.scene.pan(-move[0]*40,-move[1]*40)
 }
 return {hands};
}
