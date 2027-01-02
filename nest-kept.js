// The picture of Tổ Ấm after the player went back to the lobby. Its programs, its pictures and
// its furniture stay with the graphics chip for a while, so that the next way in is short.
// It is let go of when another place opens, when the page is hidden, when the picture level
// changes and after some minutes. Nothing is drawn meanwhile.
//
// For a player who rests in the lobby the first picture is made the same way, see readyHome().
import {pictureLook,shadowLevel,preferCPU} from './render.js?v=8acb9f0976c7';
import {nestScene} from './nest-scene.js?v=8acb9f0976c7';
import {decode,nestState} from './nest-rules.js?v=8acb9f0976c7';
import {openSky} from './nest-weather.js?v=8acb9f0976c7';
// A home that was made ahead waits longer. Once it has waited in vain it is not made again
// until the player has been somewhere else.
const time=150000,ahead=600000;
let kept=null,timer=0,unwanted=false;
const look=()=>pictureLook()+'/'+shadowLevel()+'/'+globalThis.devicePixelRatio;
export function dropScene(){
 const old=kept;kept=null;clearTimeout(timer);
 document.removeEventListener('visibilitychange',hide);document.removeEventListener('placeopen',away);
 if(old?.making){old.making.over=true;old.canvas.remove()}
 old?.scene.stop()
}
const hide=()=>{if(document.hidden)dropScene()},away=()=>{unwanted=false;dropScene()};
// A phone with little memory keeps nothing, and a picture without a graphics chip is quick to make.
const roomy=scene=>!scene.cpu&&!scene.ported&&!scene.gone&&!document.hidden&&!(navigator.deviceMemory<4);
export function keepScene(scene,canvas){
 dropScene();
 if(!roomy(scene)){scene.stop();return}
 try{scene.sleep()}catch(e){console.error(e);scene.stop();return}
 canvas.remove();hold({scene,canvas,look:look()});timer=setTimeout(dropScene,time)
}
function hold(q){kept=q;document.addEventListener('visibilitychange',hide);document.addEventListener('placeopen',away)}
// Makes the home of the player while nothing else happens, in helpings so small that the
// lobby goes on. `busy` says that the player is doing something: the work then waits. Who
// presses Tổ Ấm before it is done takes over what there is.
export async function readyHome(user,busy){
 if(kept||unwanted||!user.nest||navigator.deviceMemory<4||preferCPU()||document.hidden)return;
 const state=nestState(user.nest);if(!state)return;
 const canvas=document.createElement('canvas'),making={over:false,loaded:false};
 canvas.className='nsView';canvas.setAttribute('aria-hidden','true');canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;visibility:hidden;pointer-events:none;z-index:-1';
 document.body.append(canvas);
 let scene;try{scene=nestScene(canvas,{behind:true})}catch(e){canvas.remove();throw e}
 if(!roomy(scene)){canvas.remove();scene.stop();return}
 const mine={scene,canvas,look:look(),making};hold(mine);
 let since=performance.now();
 const rest=async now=>{
  if(!now&&performance.now()-since<5)return;
  await new Promise(done=>requestIdleCallback(done,{timeout:400}));
  while(!making.over&&busy())await new Promise(done=>setTimeout(done,300));
  since=performance.now()
 };
 try{
  await rest(true);
  const home=decode(state.plan,{level:state.level,own:state.own,paid:state.skins,counts:state.counts});let clay=false;
  scene.shines(id=>state.shine[id]||0);
  for(const it of new Map(home.items.map(it=>[it.id+':'+it.c,it])).values()){if(making.over)return;clay=scene.warm(it)||clay;await rest()}
  if(clay)await scene.clay().catch(()=>{});
  if(making.over)return;
  making.loaded=true;scene.set({walls:['cut','full','low'].includes(state.look.walls)?state.look.walls:'cut'});scene.load(home,state.level);scene.setAir(openSky(),{now:true,calm:false});scene.frameAll({yaw:.62,now:true});
  await scene.prepare(rest,true);if(making.over)return;
  mine.making=null;scene.sleep();canvas.remove();canvas.removeAttribute('style');canvas.removeAttribute('aria-hidden');timer=setTimeout(()=>{unwanted=true;dropScene()},ahead)
 }catch(e){if(making.over)return;console.error(e);unwanted=true;dropScene()}
}
// The picture that waits, or null. It belongs to the caller from here on.
export function takeScene(){
 unwanted=false;const q=kept;if(!q)return null;
 if(q.look!==look()||q.scene.gone){dropScene();return null}
 kept=null;dropScene();
 if(q.making){q.making.over=true;if(q.making.loaded)q.scene.sleep();q.canvas.removeAttribute('style');q.canvas.removeAttribute('aria-hidden')}
 return q
}
