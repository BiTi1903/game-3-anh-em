// The windows of the lobby, the wardrobe and the home in the Unity app: settings, missions, letters, friends. Unity puts up
// the topmost one from what it says (unity-mirror.js), over whatever screen lies below. A window with a 3D view, a film or
// a spotlight stays the one of the page.
import {lendSheet,native} from './unity-ui.js';
import {mirrorOf} from './unity-mirror.js';

const plain=d=>!d.matches('.nativeDress,.wardOptions,#mailRibbon,#islandTour,[data-page]')&&!d.querySelector('video,iframe,select')&&![...d.querySelectorAll('canvas')].some(c=>c.view&&c.id!=='unitySheet');
export function nativeWindows(){
 if(!native||!globalThis.anh3Ui.rows)return;
 let on=null,shown=null;
 function look(){
  due=false;const top=[...document.querySelectorAll('dialog[open]')].at(-1),lobby=document.querySelector('#lobby');
  const to=top&&(lobby&&!lobby.hidden||document.documentElement.classList.contains('inNest')||document.querySelector('.nativeDress[open]'))&&plain(top)?top:null;
  if(to===on){if(on)lendSheet(on);return}
  if(on){shown.stop();on.classList.remove('nativeWindow')}
  on=to;shown=null;lendSheet(on);
  if(on){on.classList.add('nativeWindow');shown=mirrorOf('window',on,[['','low','w']],{before(){return lendSheet(on)}})}
 }
 let due=false;const soon=()=>{if(!due){due=true;queueMicrotask(look)}};
 new MutationObserver(list=>{if(list.some(m=>m.target.id!=='unitySheet'&&(m.type==='attributes'?m.target.localName==='dialog':m.target.localName==='dialog'||m.target===document.body||on?.contains(m.target))))soon()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']})
}
