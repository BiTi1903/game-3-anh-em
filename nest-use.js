// What a piece of the home offers somebody who walks up to it, and what happens
// then. The button beside the player and a tap on the piece both come here.
import {isStair,items} from './nest-data.js?v=86182a19d968';
import {available,capacity} from './nest-seats.js?v=86182a19d968';
import {canAct,canRide,verbOf} from './nest-play.js?v=86182a19d968';
import {chores} from './nest-chores.js?v=86182a19d968';
import {canCast,gleams,isSpecial} from './nest-spells.js?v=86182a19d968';
import {soundOf} from './nest-acts.js?v=86182a19d968';
import {refusal} from './nest-share.js?v=86182a19d968';

// One use for each piece, the most lively one first.
export function useOf(id){
 const q=items[id];
 return canRide(id)?'ride':canAct(id)?'act':canCast(id)?'cast':q.lie?'lie':q.seat?'sit':isStair(id)?'stairs':q.lamp?'lamp':soundOf(id)?'sound':''
}
// A chair, a lamp, a tree or the dishes: they never hide the way to a friend.
export const isQuiet=id=>!!chores[id]||!['ride','act','cast'].includes(useOf(id));
const icons={ride:'wheel',act:'play',cast:'star',lie:'sofa',sit:'sofa',stairs:'up',lamp:'sang',sound:'music'};
// How near one must be, and how much a piece holds back for a livelier one.
const reach={ride:1.3,act:1.3,cast:1.3,lie:1,sit:1,stairs:.9,lamp:.9,sound:.9},shy={lamp:.45,sound:.3,stairs:.2};
// A lamp on the ceiling only when there is nothing else at hand.
const overhead=3;
// The words on the button for a piece, seen from floor f. `mask` says which seats are taken.
export function offerOf(it,f,mask=0){
 const id=it.id,kind=useOf(id),n=capacity(id),full=available(id,mask)<0;
 const say=full?'Đang có người':kind==='ride'&&mask?'Đi cùng':kind==='stairs'?it.f===f?'Lên tầng '+(f+2):'Xuống tầng '+(it.f+1):kind==='lamp'?it.off?'Bật':'Tắt':kind==='sound'?'Bật':verbOf(id);
 const name=items[id].name+(n>1?' · '+n+' chỗ':'');
 return Object.assign({kind,full,icon:icons[kind]},{say,name})
}
// The piece the player means: near, on this floor and rather before them than behind.
export function nearestOf(list,h,gap){
 let best=null,least=Infinity;
 for(const it of list){
  const kind=useOf(it.id);if(!kind||it.f!==h.f&&!(kind==='stairs'&&it.f+1===h.f))continue;
  const d=gap(it,kind);if(d>=reach[kind])continue;
  const x=it.x-h.x,z=it.z-h.z,far=Math.hypot(x,z)||1,ahead=(x*Math.sin(h.yaw)+z*Math.cos(h.yaw))/far,cost=d+(kind==='lamp'&&items[it.id].kind==='c'&&!it.hung?overhead:shy[kind]||0)+.22*(1-ahead);
  if(cost<least){least=cost;best=it}
 }
 return best
}
// Every lamp of a home, and whether one of them still shines.
const lampsOf=home=>home.items.filter(it=>items[it.id].lamp);
export const lightsOf=home=>{const lamps=lampsOf(home);return {n:lamps.length,lit:lamps.some(it=>!it.off)}};
// Remember only lit fixtures, including through undo and reload. If every
// fixture was turned off manually there is no scene to restore, so light all.
export function switchAll(home){
 const lamps=lampsOf(home);
 if(!lamps.length)return '';
 const lit=lamps.some(it=>!it.off),restore=lamps.some(it=>it.relight);
 for(const it of lamps){
  if(lit){it.relight=!it.off;it.off=1}
  else{it.off=restore&&!it.relight?1:0;delete it.relight}
 }
 return lit?'off':'on'
}

export function nestUse(app){
 const {ui,tone,toast,mine,done,castOn,bar}=app;
 const noWay=it=>{tone('error');toast('Chưa có lối đi tới '+items[it.id].name.toLowerCase()+'.')};
 // Beds, chairs, lamps, stairs and everything that only makes a sound. `at` is
 // where a finger touched the piece. True when the piece has answered.
 function useAt(it,at,kind=useOf(it.id)){
  const scene=ui.scene;
  if(kind==='cast'){castOn(it);return true}
  if(kind==='sit'||kind==='lie'){
   const seat=at?scene.nearestSeat(it,at.x,at.y):0;
   if(!scene.go(it.f,it.x,it.z,()=>{if(!scene.rest(it,seat))return;tone('dress');if(isSpecial(it.id))scene.cheer(it,'light')}))noWay(it);
   return true
  }
  if(kind==='stairs'){
   const up=scene.hero.f===it.f?1:0,a=it.r*Math.PI/180,s=up?-1.9:1.9;
   if(!scene.go(it.f+up,it.x+Math.sin(a)*s,it.z+Math.cos(a)*s)){tone('error');toast(up?'Cần sàn ở T'+(it.f+2)+' và lối trống ở cả hai đầu thang.':'Chừa lối trống ở cả hai đầu thang để đi xuống.')}
   return true
  }
  if(kind==='lamp'){
   for(const lamp of lampsOf(ui.home))delete lamp.relight;
   it.off=it.off?0:1;scene.refresh('items');tone('adjust',it.off?10:40);
   if(!it.off&&gleams(it.id)){scene.cheer(it,'light');tone('nest:spark')}
   if(mine())done();return true
  }
  if(kind==='sound'){tone(soundOf(it.id));if(at)scene.go(it.f,it.x,it.z);else scene.face(it);return true}
  return false
 }
 // In the home of somebody who keeps the things to themselves. Stairs are a way, not a thing.
 const locked=it=>ui.ctx.kind==='guest'&&!!ui.ctx.locked&&!['','stairs'].includes(useOf(it.id));
 const whyLocked=()=>ui.ctx.kind==='guest'&&ui.ctx.locked?refusal(ui.ctx.locked,ui.ctx.name):'';
 function refuse(){tone('error');toast(whyLocked())}
 // The owner has just chosen anew. A guest who sits, plays or drives stops.
 function lockTo(why){
  if(why&&app.feasting())why='';
  if(ui.ctx.kind!=='guest'||ui.ctx.locked===why)return;
  ui.ctx.locked=why;bar();
  if(!why){if(!app.feasting())toast('Bạn dùng được đồ trong nhà '+ui.ctx.name+' rồi.');return}
  const {playing,hero}=ui.scene;
  // A car from another home is not a thing of this one.
  if(playing){if(!playing.foreign){if(playing.kind==='ride')ui.outing.cut();else ui.outing.off()}}
  else if(hero?.rest)ui.outing.off();
  toast(whyLocked())
 }
 // Only the owner has this button.
 function lights(){
  const now=mine()&&switchAll(ui.home);if(!now)return;
  ui.scene.refresh('items');tone('adjust',now==='on'?40:10);done();toast(now==='on'?'Đã bật lại đèn.':'Đã tắt hết đèn trong nhà.')
 }
 return {useAt,lights,locked,refuse,whyLocked,lockTo};
}
