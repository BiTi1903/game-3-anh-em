// The lobby of the Unity app (unity/Assets/Ui/Lobby.cs). The lobby of the page stays as it is, only unseen: this file
// reads what it says after every change, and hands a press on to the button it belongs to.
import {cover,held,laySheet,native,putAt,screen,whenFree} from './unity-ui.js';
import {nativeWindows} from './unity-window.js';
import {levelProgress} from './experience.js';

export function nativeLobby(app){
 if(!native)return;
 nativeWindows();
 const {user,$,playerName,fmt}=app,lobby=$('#lobby'),stickers='art/stickers.webp';
 const seen=b=>!!b&&!b.hidden,words=el=>(el?.textContent||'').replace(/\s+/g,' ').trim(),badge=b=>{const i=b?.querySelector('.badge:not([hidden]),:scope>i:not([hidden])');return i?words(i):''};
 const shut=b=>{const t=b.querySelector('.sealTag');return t?words(t):''};
 // Every part: its name, the button of the page behind it, and its picture.
 const places=[['isles','#isles','app/waygate.webp'],['nest','#nest','art/nest-house.webp']];
 const dock=[['dress','#menu [data-act=dress]',0],['quests','#menu [data-act=quests]',2],['fame','#fameDoor','app/laurels.webp'],['ranks','#menu [data-act=ranks]',3],['camera','#soloCamera',6]];
 const rail=[['settings','#tools [data-act=settings]',12],['mail','#mailbox','mail'],['friends','#onlineBar .onlineHead','friends'],['chat','#plazaChat .plazaToggle',14],['account','#cardLink','cloud']];
 const others=[['profile','#profile'],['wallet','#tools [data-act=wallet]'],['gems','#tools [data-act=gems]'],['goal','#goal']];
 const where=Object.fromEntries([...places,...dock,...rail,...others].map(([key,q])=>[key,q]));
 const part=([key,q,pic])=>{
  const b=$(q);if(!seen(b)||b.closest('[hidden]'))return null;
  const sign=b.querySelector('.placeName,.gateSign,.dockName'),small=sign?.querySelector('small');
  const text=sign?words(sign).slice(0,small?-words(small).length||undefined:undefined).trim():'';
  return {key,text,sub:small?words(small):'',mark:key==='friends'?words(b.querySelector('b')).split('/')[0]:key==='account'?'!':badge(b),gold:!!b.querySelector('.badge.rise')||key==='friends',shut:shut(b),...typeof pic==='number'?{pic:stickers,at:pic}:{pic,at:-1}}
 };
 const show=screen('lobby',{press:key=>$(where[key])?.click(),placed(list){
  for(const one of list.split(';')){const [key,...at]=one.split(',');const b=where[key]&&$(where[key]);if(b)putAt(b,at.map(Number))}
 }});
 let face='',faceOf='';
 function portrait(){
  const look=user.hero+':'+user.look.join();if(look===faceOf)return;
  const c=$('#profile canvas');if(!c)return;faceOf=look;
  // The picture is there once the next one of the page is drawn.
  requestAnimationFrame(()=>{face=c.toDataURL('image/png');tell()})
 }
 function tell(){
  due=false;
  if(held()){show.hide();return}
  const at=$('dialog[open],#onlineBar .friendsDrawer,#onlineBar .plazaCard,#plazaChat.open');
  cover(!!at);
  if(lobby.hidden){show.hide();return}
  laySheet(lobby);portrait();
  const {level,have,need}=levelProgress(user.xp),goal=$('#goal'),hint=seen(goal)&&goal.querySelector('span');
  show.show({
   name:playerName(),face,level:'Cấp '+level,full:need?have/need:1,coins:fmt(user.coins),gems:fmt(user.gems),topup:!!app.canTopup(),
   places:places.map(part).filter(Boolean).map(p=>lobby.classList.contains('world3d')&&!lobby.dataset.scenery?{...p,pic:''}:p),dock:dock.map(part).filter(Boolean),rail:rail.map(part).filter(Boolean),
   ...hint?{goal:{key:'goal',text:words(hint.querySelector('.fewWords')||hint),sub:words(goal.querySelector('b')).replace(/\s*›$/,''),gold:/^Nhận/.test(words(goal.querySelector('b')))}}:{}
  })
 }
 let due=false;whenFree(()=>soon());
 const soon=()=>{if(!due){due=true;queueMicrotask(tell)}};
 document.documentElement.classList.add('nativeLobby');
 const watch=new MutationObserver(list=>{if(list.some(m=>m.target.id!=='unitySheet'&&!(m.type==='attributes'&&m.attributeName==='style')))soon()});
 watch.observe(lobby,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','data-scenery']});
 watch.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
 tell()
}
