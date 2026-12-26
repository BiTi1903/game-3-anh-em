import {items} from './nest-data.js?v=6608d1d91440';
import {footprint} from './nest-rules.js?v=6608d1d91440';
import {capacity,available} from './nest-seats.js?v=6608d1d91440';
import {canRide,canAct,verbOf,rides} from './nest-play.js?v=6608d1d91440';
import {canCast} from './nest-spells.js?v=6608d1d91440';
import {icon} from './nest-view.js?v=6608d1d91440';
import {startOf,hornOf} from './nest-acts.js?v=6608d1d91440';
// The buttons of a stroll through the yard: one that offers the vehicle or the
// swing beside the player, and a stick, a horn and a way to get off again. On foot
// the stick is there as well, in both views that follow the player.
export const outingHTML='<button class="nsNear" data-out="use" hidden></button><div class="nsRide" hidden></div>';
const arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
export function outings({box,scene,home,free,tone,toast,parked,started,cross,sight,cast}){
 const near=box.querySelector('.nsNear'),panel=box.querySelector('.nsRide'),pressed=new Set();
 let offer=null,lastOffer='',looked=0,pull=null,view=null,leaving=false,afoot=false,finger=null;
 const riding=()=>scene.playing?.kind==='ride',on=()=>!!scene.playing;
 const walking=()=>!on()&&free()&&!!scene.hero;
 // How far the player stands from the edge of a piece.
 function gap(it,h){const p=footprint(it),c=Math.cos(p.a),s=Math.sin(p.a),x=h.x-it.x,z=h.z-it.z;return Math.hypot(Math.max(0,Math.abs(x*c-z*s)-p.w),Math.max(0,Math.abs(x*s+z*c)-p.d))}
 function look(){
  const h=scene.hero;let best=null,far=1.3;
  if(h&&!h.rest&&!on()&&free())for(const it of home().items){
   if(it.f!==h.f||!canRide(it.id)&&!canAct(it.id)&&!canCast(it.id))continue;
   const lift=canRide(it.id)&&scene.crowd.lift(it);
   const d=lift?Math.hypot(h.x-lift.position.x,h.z-lift.position.z)-.6:gap(it,h);if(d<far){far=d;best=it}
  }
  // Nothing to play with here, but perhaps a bridge.
  if(!best&&h&&(!on()||riding())&&free())best=scene.bridgeNear();
  const mask=best&&!best.side?scene.crowd.occupied(best):0;
  if(best===offer&&near.hidden===!best&&lastOffer===mask)return;
  lastOffer=mask;offer=best;near.hidden=!best;near.disabled=false;
  if(best?.side)near.innerHTML=icon('bridge')+'<span><b>'+(best.id?'Sang nhà bạn':'Về nhà mình')+'</b><small>'+(best.id?best.label:'Qua cầu')+'</small></span>';
  else if(best){
   const id=best.id,n=capacity(id),full=available(id,mask)<0;
   near.disabled=full;
   const verb=full?'Đang có người':canRide(id)&&mask?'Đi cùng':verbOf(id);
   near.innerHTML=icon(canRide(id)?'wheel':canCast(id)?'star':'play')+'<span><b>'+verb+'</b><small>'+items[id].name+(n>1?' · '+n+' chỗ':'')+'</small></span>'
  }
 }
 function show(){
  const q=scene.playing,stick=says=>'<div class="nsStick" role="application" tabindex="0" aria-label="'+says+' Kéo về hướng muốn đi, hoặc dùng phím mũi tên."><i></i></div>';
  pull=null;finger=null;panel.hidden=!q&&!afoot;box.classList.toggle('riding',!!q);box.classList.toggle('afoot',!q&&afoot);panel.dataset.kind=q?.kind||'walk';
  if(!q){panel.innerHTML=afoot?stick('Cần đi.'):'';return}
  panel.innerHTML=(q.kind==='ride'?stick('Cần lái.'):'')+
   '<div class="nsOut">'+(q.kind==='ride'?'<button data-out="horn">'+icon(rides[q.it.id].sit==='bike'||rides[q.it.id].sit==='kick'?'bell':'horn')+'<span>'+(rides[q.it.id].sit==='saddle'?'Gọi':'Bấm còi')+'</span></button>':'')+'<button class="go" data-out="off">'+icon('walk')+'<span>'+(q.kind==='ride'?rides[q.it.id].fly?'Hạ xuống':rides[q.it.id].sit==='push'?'Buông xe':'Xuống xe':q.kind==='passenger'?'Xuống xe':q.a?.end||(q.a?.do==='soak'?'Bước ra':q.a?.do==='swim'?'Lên bờ':'Thôi chơi'))+'</span></button></div>'
 }
 function use(it){
  if(it.side){near.hidden=true;offer=null;cross(it);return}
  if(canCast(it.id)){cast(it);return}
  if(!scene.use(it,()=>{
   near.hidden=true;leaving=false;const r=rides[it.id];show();tone(r?startOf(it.id):'dress');
   const {dist,pitch}=scene.goal;view={dist,pitch,out:scene.view.out,cam:scene.cam};
   if(r){if(r.fly)scene.set({out:true});sight(r)}
   started(it)
  })){tone('error');toast('Chưa có lối đi tới '+items[it.id].name.toLowerCase()+'.')}
 }
 function off(){
  if(!on()||leaving||scene.crossing)return;leaving=true;pull=null;pressed.clear();tone('back');
  if(riding()&&rides[scene.playing.it.id]?.fly)toast('Đang hạ xuống chỗ trống gần nhất.');
  scene.park(old=>{leaving=false;back();show();if(old)parked(old);looked=0})
 }
 // Back on foot, with the view the player had. Another camera since then starts afresh.
 const back=()=>{if(view){const {dist,pitch,out,cam}=view;view=null;scene.set({out});if(cam===scene.cam){scene.reach();Object.assign(scene.goal,{dist,pitch})}else sight()}};
 // Stop at once, because the home is about to change. The vehicle goes back.
 function cut(){
  const old=scene.playing&&scene.cut();pull=null;pressed.clear();leaving=false;if(!old){offer=null;near.hidden=true;return}
  if(old.was&&!old.show&&!old.foreign){Object.assign(old.it,old.was);scene.touch(old.it)}
  back();show();near.hidden=true
 }
 function horn(){const id=scene.playing?.it.id;if(rides[id])tone(hornOf(id))}
 const stickAt=e=>{const el=panel.querySelector('.nsStick'),r=el.getBoundingClientRect(),R=r.width/2,x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R,l=Math.hypot(x,y),k=l>1?1/l:1;pull=l<.16?[0,0]:[x*k,y*k];el.firstChild.style.translate=pull[0]*R*.62+'px '+pull[1]*R*.62+'px'};
 const drop=()=>{pull=null;const i=panel.querySelector('.nsStick i');if(i)i.style.translate=''};
 panel.addEventListener('pointerdown',e=>{if(!e.target.closest('.nsStick')||finger!==null)return;finger=e.pointerId;e.target.closest('.nsStick').setPointerCapture?.(finger);stickAt(e);e.preventDefault()});
 panel.addEventListener('pointermove',e=>{if(e.pointerId===finger)stickAt(e)});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(k,e=>{if(e.pointerId===finger){finger=null;drop()}});
 const press=e=>{
  const b=e.target.closest?.('[data-out]');if(!b)return;
  if(b.dataset.out==='use'){if(offer)use(offer)}else if(b.dataset.out==='off')off();else horn()
 };
 box.addEventListener('click',press);
 const down=e=>{
  if(!box.isConnected||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,[contenteditable]'))return;
  const k=e.key.toLowerCase();
  if(k==='e'&&!e.repeat){if(on()){off();e.preventDefault()}else if(offer&&!near.hidden&&free()){use(offer);e.preventDefault()}return}
  if(!riding()){if(arrows[k]&&walking()&&(e.target===document.body||e.target.closest?.('.nsView,.nsStick'))){pressed.add(k);e.preventDefault();e.stopPropagation()}return}
  if(k===' '&&!e.target.closest?.('button')){horn();e.preventDefault();return}
  if(arrows[k]){pressed.add(k);e.preventDefault();e.stopPropagation()}
 },up=e=>pressed.delete(e.key.toLowerCase()),blur=()=>pressed.clear();
 addEventListener('keydown',down,true);addEventListener('keyup',up);addEventListener('blur',blur);
 return {
  use,off,cut,riding,on,
  // Once for each picture. The stick follows the camera.
  tick(now=performance.now()){
   const foot=walking()&&scene.cam!=='free';if(foot!==afoot){afoot=foot;if(!on())show()}
   if(riding()||walking()){
    let [x,y]=pull||[0,0];for(const k of pressed){x+=arrows[k][0];y+=arrows[k][1]}
    const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
    const c=Math.cos(scene.goal.yaw),s=Math.sin(scene.goal.yaw),go=riding()?scene.steer:scene.walkBy;
    if(l>.05)go(x*c+y*s,-x*s+y*c);else go(0,0)
   }else scene.walkBy(0,0)
   if(now>looked){looked=now+200;look()}
  },
  stop(){removeEventListener('keydown',down,true);removeEventListener('keyup',up);removeEventListener('blur',blur)}
 }
}
