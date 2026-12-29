// The residents: which model each one uses, and swapping it without a pause.
import {interacting} from './calm.js?v=e847cf0e7ca2';
import {whenIdle} from './render-idle.js?v=e847cf0e7ca2';
import {changeCharm} from './island-companion.js?v=e847cf0e7ca2';
import {group,studio} from './models.js?v=e847cf0e7ca2';
import {assemble} from './model-pack.js?v=e847cf0e7ca2';
import {petAura} from './pet-aura.js?v=e847cf0e7ca2';
import {petGrowth} from './pets.js?v=e847cf0e7ca2';
import {petGrade} from './pet-traits.js?v=e847cf0e7ca2';
import {prismScale} from './pet-prism.js?v=e847cf0e7ca2';
import {titanReach} from './pet-titans.js?v=e847cf0e7ca2';
import {measure,petModelOf,restTime} from './pet-rest.js?v=e847cf0e7ca2';

// Roaming cadence, hop height and favourite landmark by permanent species ID.
export const habits=[null,
 [1.9,.10,3],[2.4,.05,0],[1.4,.04,2],[2.6,.14,1],[1.1,.04,1],[1.8,.18,1],
 [1.3,.10,3],[2.2,.19,1],[.82,.04,2],[3.1,.09,2],[1.45,.05,3],[1.65,.22,3],
 [2.3,.21,3],[2.72,.14,2],[1.9,.18,1],[2.16,.1,3],[.86,.03,1],[2.62,.12,2],
 [1.8,.16,3],[1.23,.15,1],[2.33,.19,2],[.94,.06,0],[2.81,.13,3],[.74,.03,1],
 [1.82,.1,1],[2.48,.11,0],[1.55,.07,3],[1.7,.16,2],[1.21,.2,3],[1.65,.18,1],[2.18,.22,3],[2.72,.11,2],
 [1.86,.2,3],[1.72,.12,2],[.8,.05,1],[2.06,.2,3],
 [1.58,.18,2],[2.12,.2,3],[1.36,.09,0],[.7,.04,2],[1.02,.06,1],[.9,.05,0]
];
// How long a resident answers a hand, a ball or the call to dance.
export const answers={pet:1400,play:1400,dance:3000};

export function islandRigs(app){
 const {user,view,small,renderer,gate,scene,camera,redraw,pets,kit,actors,distant,crowd,pending}=app;
 const nearKit=()=>view.closeKit??=studio({redraw,pets});
 const focal=()=>view.near?nearKit():kit;
 const levelOf=maker=>maker===crowd?0:maker===kit?1:2;
 const levelFor=featured=>small||!featured?0:view.near?2:kit===crowd?0:1;
 const reserve=new Map();
 function cancelPrime(){
  view.idleRig?.();clearTimeout(view.swapTimer);
  view.idleRig=null
 }
 function promote(){
  const a=actors.get(view.active);
  if(small||!view.highlight||!a||view.idleRig!=null||view.paused||view.quest)return;
  view.idleRig=whenIdle(room=>{
   view.idleRig=null;
   if(actors.get(view.active)!==a||!view.host?.isConnected||view.hidden||document.hidden||view.cover?.open||view.quest||view.paused)return;
   if(interacting()||!room||view.dirty||pending.length||gate.busy()||navigator.scheduling?.isInputPending?.()){
    view.primeAfterDraw=true;return
   }
   // Return the last close-up to its cached rig outside the tap handler.
   for(const old of actors.values()){
    if(old===a||old.maker===crowd)continue;
    if(old.reactUntil>performance.now()){
     if(a.maker===focal()){
      clearTimeout(view.swapTimer);
      view.swapTimer=setTimeout(()=>{view.primeAfterDraw=true;app.wake()},Math.max(20,old.reactUntil-performance.now()+16))
     }
     continue
    }
    if(!reserve.has(tokenFor(old.id,old.grade,old.mastery,old.kin,0))&&a.maker!==focal())continue;
    swapRig(old);view.primeAfterDraw=true;return
   }
   if(a.maker===focal())return;
   // Build the detailed pet first and give the driver time to compile its
   // materials. The visible pet keeps moving, and the swap itself is cheap.
   if(!reserve.has(tokenFor(a.id,a.grade,a.mastery,a.kin,levelFor(true)))){
    const next=make(a.id,a.grade,a.mastery,a.kin,true,true);
    retire(next);
    view.swapTimer=setTimeout(()=>{
     if(view.host&&view.highlight&&actors.get(view.active)===a){view.primeAfterDraw=true;app.wake()}
    },200);
    return
   }
   swapRig(a);view.primeAfterDraw=true
  })
 }
 function swapRig(a){
  const {button,index,x,z,reactUntil,reactFor,reaction,goalX,goalZ,until,nap,wander,dx,dz,gait,commandUntil,visit,chase,lane,destination,diameter,foot,shift,doze,nextDance}=a;
  actors.delete(a.id);retire(a);
  const next=attach(button,index);
  // The closer model has a few more sparks and measures a little larger. Keep the
  // size, the height and the clock, so that only the detail changes.
  Object.assign(next,{diameter,foot,shift,doze,nextDance});
  place(next);
  Object.assign(next,{x,z,goalX,goalZ,until,nap,wander,dx,dz,gait,commandUntil,visit,chase,lane,destination});
  next.body.quaternion.copy(a.body.quaternion);
  if(reactUntil>performance.now()){next.reactUntil=reactUntil;next.reactFor=reactFor;move(next,...reaction||['pet'])}else settle(next);
  trimReserve();view.dirty=true;app.wake()
 }
 function retire(a){
  if(a.rig&&!a.rig.parent)a.body.add(a.rig);
  a.root.removeFromParent();
  const token=tokenFor(a.id,a.grade,a.mastery,a.kin,levelOf(a.maker));
  // Cached rigs must not retain the detached island and all its controls.
  a.button=a.labelHost=a.chase=a.visit=a.destination=null;
  // Two detail levels can be retired during a rapid change of focus.
  const replaced=reserve.get(token);
  if(replaced&&replaced!==a)replaced.maker.clear(replaced.root);
  reserve.set(token,a);
 }
 // Only evict after the next island has reclaimed its residents.
 function trimReserve(){
  while(reserve.size>(small?10:18)){
   const [key,old]=reserve.entries().next().value;
   old.maker.clear(old.root);reserve.delete(key)
  }
 }
 function tokenFor(id,grade,mastery,kin,level){
  return [id,kin,grade,mastery,level].join('-')
 }
 // A pet may stand on the island before its moving parts exist.
 // Each one keeps its own clock, `shift` seconds away from the page's.
 function move(a,kind,at=performance.now()/1000+(a.shift||0)){
  a.reaction=[kind,at];
  if(a.rig?.parent)a.rig.react(kind,at);else a.greeting=kind
 }
 // The still model stands in one fixed pose. Start the clock of the live one from
 // that pose, or the pet would jump the moment its joints take over.
 function wakeRig(a,t){
  a.shift=restTime-t;a.body.add(a.rig);
  if(a.greeting&&a.reactUntil>performance.now())move(a,a.greeting,t+a.shift);else settle(a);
  a.greeting=null
 }
 // An answer dated on another clock would never end.
 function settle(a){a.reaction=null;a.rig?.react('pet',-9)}
 // Build the joints of a resident that was placed from a prepared model.
 function addRig(a){
  a.rig=a.maker.petModel(a.body,a.id,a.grade,a.mastery,a.kin);
  // Give the driver a moment to compile before the first live frame.
  renderer.compile?.(a.root,camera,scene);
  a.rig.removeFromParent();
  a.rigReady=performance.now()+(renderer.cpu?0:90);
  shine(a)
 }
 // The light of the highest rank belongs to the resident, not to its joints, so
 // a still model far away glitters as well. The lotus on the floor stays out,
 // because a ring there means that a pet is selected.
 function shine(a){
  if(petGrade(a.id)!==4||renderer.cpu)return a;
  if(!a.aura){
   const size=group(a.body);
   size.scale.setScalar((1.36+.128*petGrowth(a.grade))*prismScale);
   a.aura=petAura(size,a.id,{grade:a.grade,mastery:a.mastery,lite:true,ground:false})
  }
  if(a.rig?.aura)a.rig.aura.visible=false;
  return a
 }
 // Prepare the other residents while nothing else happens, so that a later
 // tap finds the joints in place.
 function stock(){
  if(view.idleParts||view.stockTimer||!view.host)return;
  if(![...actors.values()].some(a=>!a.rig))return;
  view.idleParts=whenIdle(room=>{
   view.idleParts=null;
   const active=actors.get(view.active);
   const a=active&&!active.rig?active:[...actors.values()].find(b=>!b.rig);
   if(!a||!view.host||view.hidden||document.hidden||view.cover?.open)return;
   if(room&&!interacting()&&!view.dirty&&!pending.length&&!gate.busy()&&!navigator.scheduling?.isInputPending?.())addRig(a);
   view.stockTimer=setTimeout(()=>{view.stockTimer=0;stock()},room?120:240)
  })
 }
 function make(id,grade,mastery,kin,featured,complete=false){
  const token=tokenFor(id,grade,mastery,kin,levelFor(featured));
  if(reserve.has(token)){
   const a=reserve.get(token);reserve.delete(token);
   a.x=null;a.commandUntil=a.wander=a.nap=a.until=a.reactUntil=0;a.chase=null;a.visit=null;scene.add(a.root);return a
  }
  const still=petModelOf(id,grade,mastery,kin);
  // Show the prepared model first. promote() adds the close-up in idle time.
  if(still&&featured&&!small&&!complete)return make(id,grade,mastery,kin,false);
  const root=group(scene),body=group(root);
  const maker=featured&&!small?focal():crowd;
  if(still&&maker===crowd){
   const proxy=assemble(still,distant.batchLook),{diameter,foot}=still.meta;
   body.add(proxy);
   const marker=maker.ring(root,0,.026,0,.352,.022,maker.glow(0x83fff0),true);
   marker.visible=false;
   if(!view.shadows)maker.shade(root,0,.018,0,.88,.62);
   return shine({root,body,rig:null,proxy,marker,maker,id,grade,mastery,kin,habit:habits[id],diameter,foot,seed:id*2.414})
  }
  const rig=maker.petModel(body,id,grade,mastery,kin);
  const {diameter,foot}=measure(rig);
  const marker=maker.ring(root,0,.026,0,.352,.022,maker.glow(0x83fff0),true);
  if(!view.shadows)maker.shade(root,0,.018,0,.88,.62);
  // A resident is first drawn as one baked mesh. Start on the materials of its
  // live rig and marker now, so the first tap does not wait for the driver.
  renderer.compile?.(root,camera,scene);
  return shine({root,body,rig,marker,maker,id,grade,mastery,kin,habit:habits[id],diameter,foot,seed:id*2.414})
 }
 function place(a,split=view.count>3?Math.ceil(view.count/2):0){
  const center=split+Math.floor((view.count-split)/2);
  const feature=!view.paused&&view.count>=5;
  const j=a.index;
  const back=j<split,cols=back?split:view.count-split;
  a.homeX=((back?j:j-split)-(cols-1)/2)*Math.min(view.rx*.58,view.rx*1.79/cols);
  a.homeZ=(back?.22:split?2.23:1.51)-.32*(a.homeX/view.rx)**2;
  if(feature&&!back){
   // Reserve a central lane even with an even number of foreground pets.
   const offset=j-center;
   a.homeX=offset*view.rx*(view.width>view.height?.72:.82)/Math.max(1,Math.ceil((cols-1)/2));
   a.homeZ=offset?1.99-.59*(a.homeX/view.rx)**2:2.49
  }
  if(feature&&back){
   a.homeZ-=.57;
   if(view.width>view.height)a.homeX*=.85
  }
  if(view.railEdge){
   // Squeeze the row to the right just enough to clear the list.
   const unit=view.height/(camera.top-camera.bottom),reach=view.rx*.74;
   const inset=Math.max(0,((view.railEdge+30-view.width/2)/unit+reach)/(view.rx+reach));
   a.homeX=a.homeX*(1-inset)+view.rx*inset
  }
  const size=Math.min(view.rx*(view.count===1?1.1:view.count===2?.78:1.68/cols),split?1.46:2.24)*(back?.94:1);
  if(a.x==null||view.paused||a.previousWidth!==view.width||a.busy){a.x=a.homeX;a.z=a.homeZ;a.previousWidth=view.width;a.until=a.wander=0}
  // Normalization fits the model. Restore a visible size difference
  // between a hatchling, an adult and its awakened form.
  a.radius=size*(.86+.013*a.grade+.024*a.mastery+(a.grade===10?.055:0))*(petGrade(a.id)===4?prismScale*(titanReach[a.id]||1):1);
  a.root.scale.setScalar(a.radius);a.body.scale.setScalar(1/a.diameter)
 }
 function spec(button){
  const id=+button.dataset.index;
  return [id,+button.dataset.grade,+button.dataset.mastery||0,+button.dataset.kin||0,id===view.active]
 }
 function attach(button,index){
  const args=spec(button),id=args[0];
  const actor=actors.get(id)||make(...args);
  actor.busy=button.hasAttribute('data-busy');actor.weary=button.dataset.hunger==='2';changeCharm(actor,user,+button.dataset.charm);
  if(!actors.has(id)){
   actor.visit=actor.chase=null;actor.wander=0;actor.mood=null
  }
  button.style.zIndex=id===view.active?'3':'2';
  actor.screenX=actor.screenY=null;actor.button=button;actor.side=0;actor.index=index;
  actors.set(id,actor);
  return actor
 }
 return {focal,levelFor,reserve,cancelPrime,promote,retire,trimReserve,tokenFor,move,wakeRig,addRig,stock,make,place,spec,attach};
}
