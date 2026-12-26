// Fingers, mouse and keys on the picture of the home, and what each of them starts.
import {items} from './nest-data.js?v=24c50f556478';
import {lotOf,storey} from './nest-rules.js?v=24c50f556478';
import {carry,hang,ridersOf,settle,spotOf,trouble} from './nest-hands.js?v=24c50f556478';
import {isRow,join} from './nest-rows.js?v=24c50f556478';
import {soundOf} from './nest-acts.js?v=24c50f556478';
import {canCast,gleams,isSpecial} from './nest-spells.js?v=24c50f556478';
import {canAct,canRide} from './nest-play.js?v=24c50f556478';

export function nestTouch(app){
 const {
  ui,tone,toast,find,scope,paints,mine,free,loose,done,jump,drawer,castOn,hold,drop,glow,after,endShow,buyHeld,stow,change,handTool,draft,surface,
  paintAt,hangDoor
 }=app;
 function dragHeld(e){
  const it=ui.held,q=items[it.id],riders=ridersOf(ui.home,it),was=spotOf(it),from=e,grab={dx:0,dz:0},p=ui.scene.onFloor(e.x,e.y,it.f,it.y);
  if(p&&['f','r','c'].includes(q.kind)&&Math.hypot(p.x-it.x,p.z-it.z)<3)Object.assign(grab,{dx:it.x-p.x,dz:it.z-p.z});
  const skip=new Set([it.n,...riders.map(r=>r.n)]),base=loose()&&ui.scene.screen(it.x,it.f*storey+it.y,it.z);let moved=false;
  return {
   move(e){
    const old=spotOf(it),lot=lotOf(ui.level),marks=[];if(ui.demo&&ui.demo.kind!=='lamp')endShow();
    if(q.kind==='w'){const hit=ui.scene.wallAt(e.x,e.y);if(!hit)return;hang(it,hit,loose(),ui.home.items)}
    // Placed freely, the foot of the piece rests on whatever lies under it.
    else if(loose()&&it.id!=='stairs'&&q.kind!=='c'){
     // A fence looks for its neighbour on the ground first: it must not climb it.
     const g=isRow(it)&&ui.scene.onFloor(e.x,e.y,it.f,was.y),near=g&&join(ui.home,it,g.x+grab.dx,g.z+grab.dz,{reach:.36,lot}),at=near||ui.scene.restAt(e.x+base.x-from.x,e.y+base.y-from.y,skip);if(!at)return;
     it.y=at.y;settle(ui.home,it,at.x,at.z,{free:true,lot,skip,marks})
    }
    else if(q.kind==='t'){
     const top=ui.scene.topAt(e.x,e.y,skip);
     const g=top||ui.scene.onFloor(e.x,e.y,it.f);if(!g)return;it.y=top?top.y:0;settle(ui.home,it,g.x,g.z,{lot,skip,marks})
    }else{const g=ui.scene.onFloor(e.x,e.y,it.f,q.kind==='c'?it.y:was.y);if(!g)return;settle(ui.home,it,g.x+grab.dx,g.z+grab.dz,{lot,free:loose(),skip,marks})}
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
   const p=ui.scene.onFloor(e.x,e.y,0),bridge=p&&ui.scene.bridgeAt(p.x,p.z);
   if(bridge)app.crossTo(bridge);else if(p)ui.scene.driveTo(p.x,p.z);
   return
  }
  // A fire goes on and off with a tap. The button beside it is for warming up.
  if(it&&(canRide(it.id)||canAct(it.id))&&it.id!=='campfire'&&ui.scene.playing?.it!==it){ui.outing.cut();ui.outing.use(it);return}
  if(ui.outing.on()){ui.outing.off();if(!q)return}
  if(it&&canCast(it.id)){castOn(it);return}
  if(q&&(q.seat||q.lie)){const seat=ui.scene.nearestSeat(it,e.x,e.y);if(!ui.scene.go(it.f,it.x,it.z,()=>{if(!ui.scene.rest(it,seat))return;tone('dress');if(isSpecial(it.id))ui.scene.cheer(it,'light')})){tone('error')}return}
  if(it?.id==='stairs'){const up=ui.scene.hero.f===it.f?1:0,a=it.r*Math.PI/180,s=up?-1.9:1.9;ui.scene.go(it.f+up,it.x+Math.sin(a)*s,it.z+Math.cos(a)*s);return}
  if(q&&q.lamp){it.off=it.off?0:1;ui.scene.refresh('items');tone('adjust',it.off?10:40);if(!it.off&&gleams(it.id)){ui.scene.cheer(it,'light');tone('nest:spark')}if(mine())done();return}
  if(q&&gleams(it.id)&&!soundOf(it.id)){ui.scene.cheer(it,'light');tone('nest:spark')}
  if(q&&soundOf(it.id))tone(soundOf(it.id));
  const p=q?{x:it.x,z:it.z}:ui.scene.onFloor(e.x,e.y),next=p&&!q&&!ui.scene.view.f&&ui.scene.bridgeAt(p.x,p.z);if(next){app.crossTo(next);return}
  if(p)ui.scene.go(ui.scene.view.f,p.x,p.z)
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
     if(mineHit&&(mineHit.exact||over[0].it===ui.held))return dragHeld(e);
     return {...turn,tap(){const other=over.length&&ui.scene.itemAt(e.x,e.y);if(ui.ghost){const drag=dragHeld(e);drag.move(e);drag.end();return}if(other&&other!==ui.held){drop();hold(other);tone('pan:take')}else{drop();tone('pan:place')}}}
    }
    const it=ui.scene.itemAt(e.x,e.y);
    if(it)long=setTimeout(()=>{if(act?.wait===it){hold(it,false,false);tone('pan:take');act=dragHeld(e);navigator.vibrate?.(12)}},330);
    return {...turn,wait:it,tap(){if(it){hold(it);tone('pan:take')}}}
   }
   if(ui.mode==='paint'){
    if(scope[paints()]!=='one'||!surface(e))return {...turn,tap(){if(paintAt(e)){tone('apply');done()}drawer()}};
    // A drag along a wall or over a floor goes on painting. From anywhere else it moves the view.
    let n=0,from=e;const one=(e,dragged)=>{if(paintAt(e,dragged)){n++;tone('pan:apply')}},end=()=>{if(n)done();drawer()};
    return {move(e){if(from){one(from,true);from=null}one(e,true)},tap(){one(e);end()},end,cancel:end}
   }
   if(ui.tool==='door')return {...turn,tap:()=>hangDoor(e)};
   if(ui.tool==='roof'||ui.tool==='ground')return turn;
   return draft(e)||turn
  }
  const point=e=>({x:e.clientX,y:e.clientY,button:e.button});
  canvas.addEventListener('pointerdown',e=>{
   if(fingers.size>1)return;
   // Words over the home step aside for the first touch.
   ui.mouse=e.pointerType==='mouse';if(!find('.nsHint').dataset.stay)find('.nsHint').hidden=true;
   canvas.setPointerCapture?.(e.pointerId);fingers.set(e.pointerId,point(e));clearTimeout(long);
   if(fingers.size===2){act?.cancel?.();if(!act?.free&&act?.end&&!act.cancel)act.end(true);act=null;ui.scene.grip(true);start=null;pair={from:spread(),last:null,kind:'',twist:0,turns:false};return}
   start={x:e.clientX,y:e.clientY,moved:false};act=press(point(e));if(act?.free)ui.scene.grip(true)
  });
  canvas.addEventListener('pointermove',e=>{
   const p=fingers.get(e.pointerId);if(!p)return;
   const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
   if(pair&&fingers.size===2){two();return}
   if(!act||!start)return;
   if(!start.moved){if(Math.hypot(e.clientX-start.x,e.clientY-start.y)<(e.pointerType==='touch'?9:5))return;start.moved=true;clearTimeout(long)}
   act.move?.(point(e),dx,dy)
  });
  const up=e=>{
   if(!fingers.delete(e.pointerId))return;clearTimeout(long);
   // The finger that stays goes on moving the view, from where it is.
   if(fingers.size){pair=null;ui.scene.grip(true);act={free:true,move:slide};start={moved:true};return}
   ui.scene.grip(false);const now=act,moved=start?.moved;act=null;start=null;if(!now)return;
   if(e.type==='pointercancel'){now.cancel?now.cancel():now.end?.(moved);return}
   if(!moved)now.tap?.();now.end?.(moved)
  };
  canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.addEventListener('wheel',e=>{e.preventDefault();ui.scene.drag(point(e),point(e),{scale:Math.exp(Math.max(-60,Math.min(60,e.deltaY))*(e.ctrlKey?.008:.0024))})},{passive:false});
  canvas.addEventListener('keydown',keys)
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
  // Arrows follow the screen, whichever way the camera looks. On a walk nest-outing.js has them.
  const c=Math.cos(ui.scene.goal.yaw),s=Math.sin(ui.scene.goal.yaw),dx=move[0]*c+move[1]*s,dz=-move[0]*s+move[1]*c;
  if(ui.held&&items[ui.held.id].kind!=='w'){const X=Math.abs(dx)>Math.abs(dz)?Math.sign(dx):0,Z=X?0:Math.sign(dz);change(o=>{settle(ui.home,o,o.x+X*.25,o.z+Z*.25,{exact:true,lot:lotOf(ui.level)})});return}
  ui.scene.pan(-move[0]*40,-move[1]*40)
 }
 return {hands};
}
