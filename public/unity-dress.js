// The dressing room of the Unity app (unity/Assets/Ui/Dress.cs). doll.js goes on choosing, pricing and paying; this file
// shows what its panel says and presses its unseen buttons.
import {cover,holdSheet,laySheet,native,screen,sign,snap} from './unity-ui.js';
import {lookup,sheets,wardrobeSheet} from './wardrobe-thumbs.js';
import {money} from './format.js';

const parts={c:'#categories10',t:'#types10',i:'#swatch10',b:'.wardBuy',m:'.mirror'};
const words=el=>(el?.textContent||'').replace(/\s+/g,' ').replace(/^[✦♡↶✧‹▾↔★]\s*|\s*[›▾]$/g,'').trim();
const order={compare:0,like:1,pet:2,zoom:3,photo:4,previewHero:5};
let shelves=0;
export function nativeDress(modal,now){
 const room=modal.querySelector('.closet');
 if(!native||!room)return;
 modal.classList.add('nativeDress');
 const $=q=>room.querySelector(q),chosen=b=>b.classList.contains('set');
 const key=(part,b)=>part+':'+(b.dataset.room||'none')+':'+(b.dataset.opt||0);
 const options=()=>modal.querySelector('.wardOptions[open]');
 const show=screen('dress',{press(what){
  const [part,kind,n]=what.split(':');
  if(what==='close')modal.querySelector('.exit').click();
  else if(what==='hands')modal.querySelector('.chooseHands').click();
  else if(what==='filter')modal.querySelector('.filterToggle').click();
  else if(what==='menu')options()?.close();
  else if(part==='o')options()?.querySelectorAll('[data-filter-choice]')[kind]?.click();
  else if(parts[part]){
   const at=$(parts[part]);
   [...at.querySelectorAll('[data-room="'+kind+'"]')].find(b=>(b.dataset.opt||'0')===n&&!b.hidden)?.click()
  }
  soon()
 }});
 // Suggestions and saved outfits are drawn one by one, the rest is cut from a sheet.
 const drawn=new Map();
 function piece(canvas){
  if(!canvas.classList.contains('painted'))return '';
  if(!drawn.has(canvas)){drawn.set(canvas,'dress/'+ ++shelves);snap(drawn.get(canvas),canvas)}
  return 'live:'+drawn.get(canvas)
 }
 const choice=(part,b,pic='')=>({key:key(part,b),text:words(b),on:chosen(b),pic});
 let shelf='',last='',said='';
 function tell(){
  due=false;
  if(!modal.open||!room.isConnected){
   watch.disconnect();
   // A panel that is made ready before it opens stays.
   if(!room.isConnected||was){show.hide();cover(false);holdSheet('dress',false)}
   return
  }
  was=true;holdSheet('dress',true);laySheet(modal);
  const top=[...document.querySelectorAll('dialog[open]')].at(-1),menu=options();
  cover(top!==modal&&top!==menu);
  const {hero,slot,plain,coins,title}=now(),types=$('#types10');
  const sheet=plain?sheets.findIndex(a=>a.includes(slot)):-1,cells=sheet<0?null:lookup(hero,sheet);
  const things=[...$('#swatch10').querySelectorAll('button[data-opt]')].filter(b=>!b.hidden).map(b=>{
   const canvas=b.querySelector('canvas'),ink=b.querySelector('i[style]'),small=b.querySelector('small'),says=small?words(small):'',state=b.dataset.state;
   const at=cells?.cells.get(slot)?.get(+b.dataset.opt),whole=words(b.querySelector('span:not(.noItem)'));
   return {key:key('i',b),text:says&&whole.endsWith(says)?whole.slice(0,-says.length).trim():whole,sub:says,coin:state==='sale'&&/\d/.test(says),shut:b.classList.contains('lockedItem')&&state==='locked',
    own:!!small?.querySelector('.hanger')||says==='Đã có',worn:b.classList.contains('worn')&&!!says,like:b.classList.contains('likedPiece'),none:!canvas&&!ink,
    ...ink?{paint:ink.getAttribute('style').slice(11)}:canvas?at==null?{pic:piece(canvas)}:{pic:wardrobeSheet(hero+'-'+sheet,true),at,rows:cells.rows}:{}}
  });
  const list=JSON.stringify(things);
  // Another kind of thing: the shelf begins at what is chosen.
  const kind=[hero,slot,plain,things.length].join();shelf=kind;
  const zoomed=$('.mirror').classList.contains('faceView'),filter=modal.querySelector('.filterToggle'),hands=modal.querySelector('.chooseHands');
  const tools=[...room.querySelectorAll('.mirror [data-room]')].filter(b=>!b.hidden).sort((a,b)=>order[a.dataset.room]-order[b.dataset.room]).map(b=>{
   const k=b.dataset.room,on=b.getAttribute('aria-pressed')==='true'||k==='zoom'&&zoomed;
   return {key:key('m',b),left:order[k]<3,on,...k==='pet'?{pic:sign('pet')}:k==='previewHero'?{pic:sign(hero?'girl':'boy')}:{sign:{compare:'swap',like:'heart',zoom:zoomed?'shrink':'zoom',photo:'camera'}[k]}}
  });
  if(hands&&!hands.hidden)tools.push({key:'hands',pic:sign('glove')});
  const active=$('#swatch10 button.set:not([hidden])'),named=active&&words(active.querySelector('span:not(.noItem)')),small=active?.querySelector('small');
  const strong=$('.wardBuy strong');
  const state={
   title,coins:coins==null?'':money(coins),tag:named?named.slice(0,small?-words(small).length||undefined:undefined).trim():'',tier:types.querySelector('[data-room=outfits].set')||strong?words($('.mirror small')):'',
   hint:words(types.querySelector('strong')),filter:filter&&!filter.hidden?words(filter):'',empty:words($('.emptyFilter,.emptyFit')),
   chosen:active?key('i',active):'',shelf,tools,
   tabs:[...$('#categories10').querySelectorAll('[data-room]')].map((b,i)=>choice('c',b,sign(['pose','shirt','hair','face','extra'][i]))),
   slots:[...types.querySelectorAll('[data-room]')].map(b=>choice('t',b)),
   buys:$('.wardBuy').hidden?[]:[...$('.wardBuy').querySelectorAll('button')].map(b=>({key:key('b',b),text:words(b),coin:['buy','wearSet','setPreview','earn'].includes(b.dataset.room)&&/\d/.test(b.textContent)&&!/nhiệm vụ để mở/.test(b.textContent),off:b.disabled||b.getAttribute('aria-busy')==='true',sign:{undo:'turnL',mix:'wand',previewHero:'back'}[b.dataset.room]||''})),
   ...menu?{menu:{title:menu.getAttribute('aria-label'),of:[...menu.querySelectorAll('[data-filter-choice]')].map((b,i)=>({key:'o:'+i,text:words(b),on:b.getAttribute('aria-pressed')==='true'}))}}:{}
  },rest=JSON.stringify(state);
  // The shelf is long: it goes along only when something on it changed.
  if(rest===said&&list===last)return;
  show.show({...state,same:list===last,things:list===last?[]:things});said=rest;last=list
 }
 let due=false,was=false;
 function soon(){if(!due){due=true;queueMicrotask(tell)}}
 const watch=new MutationObserver(list=>{if(list.some(m=>m.target.id!=='unitySheet'&&m.target.id!=='toast'))soon()});
 watch.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['open','class','hidden','disabled','aria-pressed','aria-busy']});
 soon()
}
