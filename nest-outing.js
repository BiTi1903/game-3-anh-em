import {items} from './nest-data.js?v=ee231cc7d56b';
import {footprint} from './nest-rules.js?v=ee231cc7d56b';
import {canRide,canAct,rides} from './nest-play.js?v=ee231cc7d56b';
import {isQuiet,nearestOf,offerOf,useOf} from './nest-use.js?v=ee231cc7d56b';
import {icon} from './nest-view.js?v=ee231cc7d56b';
import {startOf,hornOf} from './nest-acts.js?v=ee231cc7d56b';
import {basins} from './nest-basins.js?v=ee231cc7d56b';
import {canPlay,freeOnly} from './nest-music.js?v=ee231cc7d56b';
// The buttons of a stroll: one that offers what the piece beside the player is for,
// and a stick, a horn and a way to get off or stand up again. On foot the stick is
// there as well, in both views that follow the player.
export const outingHTML='<div class="nsOffer"><button class="nsNear" data-out="use" hidden></button><button data-out="light" hidden></button></div><div class="nsRide" hidden></div>';
const arrows={arrowup:[0,-1],arrowdown:[0,1],arrowleft:[-1,0],arrowright:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
export function outings({box,scene,home,free,tone,toast,parked,returned,started,cross,flyTo=()=>false,borrowed,sight,act,locked,motor,songs}){
 const near=box.querySelector('.nsNear'),lamp=box.querySelector('[data-out=light]'),panel=box.querySelector('.nsRide'),pressed=new Set();
 let offer=null,lastOffer='',looked=0,low=false,pull=null,view=null,leaving=false,afoot=false,resting=false,seen='',finger=null,asked=null;
 // How long the question where a vehicle goes stays up. Without an answer it stays where it is.
 const patience=20000;
 const riding=()=>scene.playing?.kind==='ride',ship=()=>riding()&&!!scene.playing.r?.far&&!scene.playing.show,swimming=()=>!!scene.playing?.pool&&!scene.playing.show,on=()=>!!scene.playing;
 const walking=()=>!on()&&free()&&!!scene.hero;
 // How far the player stands from the edge of a piece.
 function gap(it,h){const p=footprint(it),c=Math.cos(p.a),s=Math.sin(p.a),x=h.x-it.x,z=h.z-it.z;return Math.hypot(Math.max(0,Math.abs(x*c-z*s)-p.w),Math.max(0,Math.abs(x*s+z*c)-p.d))}
 function look(){
  const h=scene.hero;let best=null;
  if(h&&!h.rest&&!on()&&free())best=nearestOf(home().items,h,(it,kind)=>{if(locked(it)||scene.covers(it)||scene.crowd.gone(it))return Infinity;const lift=kind==='ride'&&scene.crowd.lift(it);return lift?Math.hypot(h.x-lift.position.x,h.z-lift.position.z)-.6:gap(it,h)});
  // Beside a bridge the quiet things wait. A vehicle or something to play with does not.
  if(h&&(!on()||riding())&&free()&&(!best||isQuiet(best.id)))best=scene.bridgeNear()||best;
  // In the air over another home the button goes on there.
  const below=h&&riding()&&free()?scene.overHome:null;if(below)best=below;
  const deal=best&&!best.side?offerOf(best,h.f,scene.crowd.occupied(best)):null,light=deal&&items[best.id].lamp&&useOf(best.id)!=='lamp',stays=!!best?.side&&!below&&borrowed(),said=deal?deal.say+deal.name+best.off:below?'below':stays?'stays':'';
  if(best===offer&&near.hidden===!best&&lastOffer===said)return;
  lastOffer=said;offer=best;near.hidden=!best;near.disabled=false;
  lamp.hidden=!light;
  if(light){
   const text=best.off?'Bật đèn':'Tắt đèn';
   lamp.innerHTML=icon(best.off?'bulboff':'bulb')+'<span>'+text+'</span>';
   lamp.setAttribute('aria-label',text+' · '+items[best.id].name)
  }
  if(below)near.innerHTML=icon('locate')+'<span><b>'+(best.id?'Ghé nhà này':'Về nhà mình')+'</b><small>'+(best.id?best.label:'Ngay bên dưới')+'</small></span>';
  else if(best?.side)near.innerHTML=icon('bridge')+'<span><b>'+(best.id?'Sang nhà bạn':'Về nhà mình')+'</b><small>'+(stays?'Xe ở lại đây':best.id?best.label:'Qua cầu')+'</small></span>';
  else if(deal){near.disabled=deal.full;near.innerHTML=icon(deal.icon)+'<span><b>'+deal.say+'</b><small>'+deal.name+'</small></span>'}
 }
 function show(){
  const q=scene.playing,follows=scene.cam!=='free',says=q?.kind==='ride'?'Cần lái.':swimming()?'Cần bơi.':q?q.kind==='act'&&follows?'Cần đi.':'':afoot?'Cần đi.':'';
  panel.hidden=!q&&!afoot&&!resting&&!asked;box.classList.toggle('asking',!q&&!!asked);box.classList.toggle('riding',!!q);box.classList.toggle('afoot',!q&&afoot);box.classList.toggle('resting',!q&&resting);panel.dataset.kind=q?.kind||'walk';
  // The stick stays the same one, so a finger on it may go on walking.
  let stick=panel.querySelector('.nsStick');
  if(!says){stick?.remove();pull=null;finger=null}
  else{
   if(!stick){stick=document.createElement('div');stick.className='nsStick';stick.tabIndex=0;stick.setAttribute('role','application');stick.innerHTML='<i></i>';panel.prepend(stick);pull=null;finger=null}
   stick.setAttribute('aria-label',says+' Kéo về hướng muốn đi, hoặc dùng phím mũi tên.')
  }
  panel.querySelector('.nsOut')?.remove();
  if(!q&&asked){
   const name=items[asked.old.it.id].name;
   panel.insertAdjacentHTML('beforeend','<div class="nsOut nsWhere" role="group" aria-label="Chọn chỗ để '+name+'"><small>'+name+'</small><button data-out="return">'+icon('undo')+'<span>Về chỗ cũ</span></button><button data-out="stay">'+icon('locate')+'<span>Để tại đây</span></button></div>');return
  }
  if(!q){if(resting)panel.insertAdjacentHTML('beforeend','<div class="nsOut"><button class="go" data-out="off">'+icon('walk')+'<span>Đứng dậy</span></button></div>');return}
  panel.insertAdjacentHTML('beforeend',
   '<div class="nsOut">'+(swimming()?'<button data-out="leap">'+icon('jump')+'<span>'+basins[q.it.id].leap[0]+'</span></button>':'')+(q.kind==='ride'?'<button data-out="horn">'+icon(rides[q.it.id].sit==='bike'||rides[q.it.id].sit==='kick'?'bell':'horn')+'<span>'+(rides[q.it.id].sit==='saddle'?'Gọi':'Bấm còi')+'</span></button>'+(ship()?'<button data-out="herd" aria-pressed="'+!!scene.voyage+'">'+icon('star')+'<span>'+(scene.voyage?'Đàn khác':'Ngắm thú')+'</span></button>':''):canPlay(q.it?.id)?'<button data-out="songs">'+icon('music')+'<span>'+(freeOnly(q.it.id)?'Gõ trống':'Chọn bài')+'</span></button>':'')+'<button class="go" data-out="off">'+icon('walk')+'<span>'+(q.kind==='ride'?rides[q.it.id].fly?'Xuống xe':rides[q.it.id].sit==='push'?'Buông xe':'Xuống xe':q.kind==='passenger'?'Xuống xe':q.a?.end||(q.a?.do==='soak'?'Bước ra':q.a?.do==='swim'?'Lên bờ':'Thôi chơi'))+'</span></button></div>')
 }
 function use(it){
  if(it.side){near.hidden=true;offer=null;if(riding()&&scene.overHome===it)flyTo(it);else cross(it);return}
  if(!canRide(it.id)&&!canAct(it.id)){near.hidden=true;offer=null;looked=performance.now()+600;act(it);return}
  if(!scene.use(it,()=>{
   asked=null;   near.hidden=true;leaving=false;const r=rides[it.id];show();tone(r?startOf(it.id):'dress');
   const {dist,pitch}=scene.goal;view={dist,pitch,out:scene.view.out,cam:scene.cam};
   if(scene.playing?.kind==='ride')motor?.(false);
   if(r?.fly&&scene.playing?.kind==='ride')toast(r.far?'Kéo cần lái để cất cánh, hoặc bấm Ngắm thú để tàu tự bay tới đàn thú.':'Xe đang chờ. Kéo cần lái hoặc chạm điểm đến để cất cánh.');
   if(r){low=!!scene.playing?.under;if(r.fly&&!low)scene.set({out:true});sight(r)}
   started(it);
   // From above the view comes down to the pool, and goes back afterwards.
   if(swimming()&&scene.cam==='free')scene.locate()
  })){tone('error');toast('Chưa có lối đi tới '+items[it.id].name.toLowerCase()+'.')}
 }
 function off(){
  if(!on()&&resting){scene.rise();tone('back');return}
  if(!on()||leaving||scene.crossing)return;
  // Over the home of a neighbour it lands there, with the player's own vehicle only.
  const below=riding()&&scene.overHome;if(below&&!borrowed())flyTo(below);
  leaving=true;if(riding()||swimming()){pull=null;pressed.clear()}tone('back');
  if(riding()&&scene.playing.launched)toast(ship()&&Math.hypot(scene.hero.x,scene.hero.z)>45?'Tàu đang quay về đảo để hạ xuống.':'Đang hạ xuống chỗ trống gần nhất.');
  scene.park(old=>{leaving=false;back();show();if(old&&parked(old)){asked={old,till:performance.now()+patience};show()}looked=0})
 }
 // ---- A ship among the animals. Each press goes on to the next kind that is out there.
 const herdWords={river:'đàn thú ngân hà',dragon:'rồng',whale:'cá voi ngân hà',dolphins:'đàn cá heo hồng',rays:'cá đuối',jellies:'sứa phát sáng'};
 function follow(kind){
  if(!ship()||leaving||scene.crossing)return false;
  const list=scene.herds.map(q=>q.kind),at=list.indexOf(scene.voyage),next=kind||list[(at+1)%list.length];
  if(!next){tone('error');toast('Sương đang dày, chưa thấy đàn thú nào. Trời quang hơn rồi bay ra nhé.');return false}
  if(next===scene.voyage){toast('Lúc này chỉ có '+herdWords[next]+' ở ngoài đó.');return true}
  if(scene.playing.under){tone('error');toast('Đưa tàu ra sân trước rồi bay đi ngắm thú nhé.');return false}
  pull=null;pressed.clear();
  if(!scene.sail(next,()=>{if(!riding())return;show();if(!leaving&&!pull&&!pressed.size)toast(herdWords[next].replace(/^./,c=>c.toUpperCase())+' đã bơi đi xa. Bấm Ngắm thú để tìm đàn khác.')}))return false;
  tone('homes');show();toast('Tàu đang bay tới '+herdWords[next]+'. Kéo cần lái khi muốn tự lái.');return true
 }
 // Where the vehicle goes that was just left: back to its old place, or it stays.
 function answer(back,quiet){const q=asked;if(!q)return;asked=null;show();looked=0;if(back)returned(q.old);else if(!quiet)tone('close')}
 // Back on foot, with the view the player had. Another camera since then starts afresh.
 const back=()=>{if(view){const {dist,pitch,out,cam}=view;view=null;scene.set({out});if(cam===scene.cam){scene.reach();Object.assign(scene.goal,{dist,pitch})}else sight()}};
 const putBack=old=>{if(old?.was&&!old.show&&!old.foreign){Object.assign(old.it,old.was);scene.touch(old.it)}};
 // A friend's vehicle returns to its place, and the player goes on without it.
 function giveBack(then){
  if(!riding()||leaving||scene.crossing)return;leaving=true;pull=null;pressed.clear();
  scene.park(old=>{leaving=false;putBack(old);back();show();looked=0},then)
 }
 // Stop at once, because the home is about to change. The vehicle goes back.
 function cut(){
  const old=scene.playing&&scene.cut();pull=null;pressed.clear();leaving=false;if(asked){asked=null;show()}if(!old){offer=null;near.hidden=true;return}
  putBack(old);back();show();near.hidden=true
 }
 function horn(){
  const q=scene.playing;if(q?.kind!=='ride'||!q.b)return;
  tone(hornOf(q.it.id));if(!q.show)motor?.(true)
 }
 const stickAt=e=>{const el=panel.querySelector('.nsStick'),r=el.getBoundingClientRect(),R=r.width/2,x=(e.clientX-r.left-R)/R,y=(e.clientY-r.top-R)/R,l=Math.hypot(x,y),k=l>1?1/l:1;pull=l<.16?[0,0]:[x*k,y*k];el.firstChild.style.translate=pull[0]*R*.62+'px '+pull[1]*R*.62+'px'};
 const drop=()=>{pull=null;const i=panel.querySelector('.nsStick i');if(i)i.style.translate=''};
 panel.addEventListener('pointerdown',e=>{if(!e.target.closest('.nsStick')||finger!==null)return;finger=e.pointerId;e.target.closest('.nsStick').setPointerCapture?.(finger);stickAt(e);e.preventDefault()});
 panel.addEventListener('pointermove',e=>{if(e.pointerId===finger)stickAt(e)});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])panel.addEventListener(k,e=>{if(e.pointerId===finger){finger=null;drop()}});
 const press=e=>{
  const b=e.target.closest?.('[data-out]');if(!b)return;
  if(b.dataset.out==='light'){
   if(offer&&!near.hidden&&free()&&items[offer.id]?.lamp){act(offer,null,'lamp');look()}
   return
  }
  if(b.dataset.out==='use'){if(offer)use(offer)}else if(b.dataset.out==='off')off();else if(b.dataset.out==='songs')songs();else if(b.dataset.out==='leap')scene.leap();else if(b.dataset.out==='herd')follow();else if(b.dataset.out==='return')answer(true);else if(b.dataset.out==='stay')answer(false);else horn()
 };
 box.addEventListener('click',press);
 const down=e=>{
  if(!box.isConnected||box.classList.contains('tuning')||e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,textarea,[contenteditable]'))return;
  const k=e.key.toLowerCase();
  if(k==='e'&&!e.repeat){if(on()||resting){off();e.preventDefault()}else if(offer&&!near.hidden&&free()){use(offer);e.preventDefault()}return}
  if(k===' '&&swimming()&&!e.target.closest?.('button')){if(!e.repeat)scene.leap();e.preventDefault();return}
  if(!riding()){if(arrows[k]&&(walking()||scene.playing?.kind==='act'&&free())&&(e.target===document.body||e.target.closest?.('.nsView,.nsStick'))){pressed.add(k);e.preventDefault();e.stopPropagation()}return}
  if(k===' '&&!e.target.closest?.('button')){horn();e.preventDefault();return}
  if(arrows[k]){pressed.add(k);e.preventDefault();e.stopPropagation()}
 },up=e=>pressed.delete(e.key.toLowerCase()),blur=()=>pressed.clear();
 addEventListener('keydown',down,true);addEventListener('keyup',up);addEventListener('blur',blur);
 return {
  use,off,cut,giveBack,riding,on,follow,
  // A ship that is free to go and see what comes by.
  get voyaging(){return ship()&&!leaving&&!scene.crossing&&!scene.voyage&&!scene.playing.under},
  share(seat){
   if(!scene.share(seat))return false;
   asked=null;leaving=false;pull=null;pressed.clear();show();return true
  },
  // Once for each picture. The stick follows the camera.
  tick(now=performance.now()){
   // Out from under the roof the whole house comes into view.
   if(low&&!scene.playing?.under){low=false;if(riding())scene.set({out:true})}
   const foot=walking()&&scene.cam!=='free',sat=walking()&&!!scene.hero.rest;if(foot!==afoot||sat!==resting){afoot=foot;resting=sat;if(!on()){show();started()}}
   // Another view while busy with a piece brings the stick, or takes it away.
   if(scene.cam!==seen){seen=scene.cam;if(scene.playing?.kind==='act')show()}
   // Whoever pulls the stick while busy with a piece has had enough of it.
   if(scene.playing?.kind==='act'&&!swimming()&&!leaving&&free()&&scene.cam!=='free'&&(pressed.size||pull&&Math.hypot(...pull)>.45))off();
   if(riding()||swimming()||walking()){
    let [x,y]=pull||[0,0];for(const k of pressed){x+=arrows[k][0];y+=arrows[k][1]}
    const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
    const c=Math.cos(scene.goal.yaw),s=Math.sin(scene.goal.yaw),go=riding()||swimming()?scene.steer:scene.walkBy;
    if(l>.05)go(x*c+y*s,-x*s+y*c);else go(0,0)
   }else scene.walkBy(0,0)
   if(now>looked){
    looked=now+150;look();if(asked&&(now>asked.till||!home().items.includes(asked.old.it)))answer(false,true);
    box.classList.toggle('nsMoving',!!(free()&&!on()&&(scene.hero?.path?.length||pressed.size||pull&&Math.hypot(...pull)>.05)))
   }
  },
  stop(){removeEventListener('keydown',down,true);removeEventListener('keyup',up);removeEventListener('blur',blur)}
 }
}
