// The home in the Unity app: which parts of its page Unity puts up, see unity-mirror.js.
import {cover,holdSheet,laySheet,native} from './unity-ui.js';
import {mirrorOf} from './unity-mirror.js';

// From the lowest to the highest, with the side each comes from.
const parts=[['.nsSide','left','h'],['.nsBack','right','h'],['.nsTalk','right','h'],['.nsEyes','pop','h'],['.nsCall','top','h'],['.nsParty','right','h'],['.nsSaved','pop','h'],['.nsHead','top','h'],['.nsHint','low','n'],['.nsVisitor','left','h'],['.nsOffer','right','h'],['.nsDock','low','d'],['.nsDrawer','low','g'],['.nsShoot','low','h'],['.nsSheet','low','v']];
export function nativeNest(box){
 if(!native||!globalThis.anh3Ui.rows)return {stop(){}};
 const page=document.documentElement;box.classList.add('nativeNest');page.classList.add('inNest');
 const shown=mirrorOf('nest',box,parts,{
  before(){
   if(!box.querySelector('.nsView'))return false;
   if(laySheet(box))shown.whole();
   const guide=box.querySelector('.nsGuide');
   cover(!!document.querySelector('dialog[open],#gameChat:not([hidden])')||!!guide&&!guide.hidden&&guide.getBoundingClientRect().width>0);return true
  },
  press(what){if(what!=='veil')return false;box.querySelector('.nsVeil')?.click();return true}
 });
 // What opens over the home takes the fingers: a window, the chat.
 const doors=new MutationObserver(list=>{if(list.some(m=>m.attributeName==='open'||m.target.id==='gameChat'))shown.soon()});doors.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open','hidden']});
 holdSheet('nest',true);
 return {stop(){doors.disconnect();page.classList.remove('inNest');shown.stop();cover(false);holdSheet('nest',false)}}
}
