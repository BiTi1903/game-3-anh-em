// The picture of Tổ Ấm after the player went back to the lobby. Its programs, its pictures and
// its furniture stay with the graphics chip for a while, so that the next way in is short.
// It is let go of when another place opens, when the page is hidden, when the picture level
// changes and after some minutes. Nothing is drawn meanwhile.
import {pictureLook,shadowLevel} from './render.js?v=bed49a3d12c3';
const time=150000;
let kept=null,timer=0;
const look=()=>pictureLook()+'/'+shadowLevel()+'/'+globalThis.devicePixelRatio;
export function dropScene(){
 const old=kept;kept=null;clearTimeout(timer);
 document.removeEventListener('visibilitychange',hide);document.removeEventListener('placeopen',dropScene);
 old?.scene.stop()
}
const hide=()=>{if(document.hidden)dropScene()};
// A phone with little memory keeps nothing, and a picture without a graphics chip is quick to make.
const roomy=scene=>!scene.cpu&&!scene.ported&&!scene.gone&&!document.hidden&&!(navigator.deviceMemory<4);
export function keepScene(scene,canvas){
 dropScene();
 if(!roomy(scene)){scene.stop();return}
 try{scene.sleep()}catch(e){console.error(e);scene.stop();return}
 canvas.remove();kept={scene,canvas,look:look()};timer=setTimeout(dropScene,time);
 document.addEventListener('visibilitychange',hide);document.addEventListener('placeopen',dropScene)
}
// The picture that waits, or null. It belongs to the caller from here on.
export function takeScene(){
 const q=kept;if(!q)return null;
 if(q.look!==look()||q.scene.gone){dropScene();return null}
 kept=null;dropScene();return q
}
