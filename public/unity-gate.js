// Signing in and making a player in the Unity app (unity/Assets/Ui/Gate.cs and Creator.cs). The form of the page stays,
// unseen: it goes on checking and sending, this file shows what it says and presses what was pressed.
import {cover,laySheet,native,screen,sign,snap} from './unity-ui.js';

export function nativeGate(root){
 if(!native||root.nativeGate)return;
 root.nativeGate=true;
 const $=q=>root.querySelector(q),words=el=>(el?.textContent||'').replace(/\s+/g,' ').trim();
 const line=(input,label)=>{
  const pin=input.id.endsWith('Pass'),shown=!pin||input.type==='text',on=document.activeElement===input;
  // A hidden password stays in the page, only its length goes out.
  return {key:input.id,label,value:shown?input.value:'',hint:input.placeholder||'',count:input.value.length,pin,shown,on,eye:pin}
 };
 const write=id=>{const input=document.getElementById(id);if(input&&!input.disabled)input.focus()};
 const rest=()=>document.activeElement?.blur?.();
 const buttons={main:'.sun',other:'#createGame,#goBack',forgot:'#forgot',keep:'#rememberName',rules:'.privacyLink'};
 const gate=screen('gate',{press(key){
  if(key.startsWith('eye:')){$('[data-show='+key.slice(4)+']')?.click();soon();return}
  if(!buttons[key]){write(key);return}
  rest();$(buttons[key])?.click();soon()
 }});
 const creator=screen('creator',{press(key){
  const [kind,a,b]=key.split(':');
  if(key==='firstName'){write(key);return}
  rest();
  const q={h:'#gender [data-h="'+a+'"]',t:'.firstTabs [data-t="'+a+'"]',cam:'[data-camera='+a+']',s:'#firstOptions [data-slot="'+a+'"][data-index="'+b+'"]',back:'#returnGate',next:'#choosePin'}[kind];
  if(q)$(q)?.click();
  soon()
 }});
 const pressed=b=>b.getAttribute('aria-pressed')==='true';
 // A piece of clothing is drawn by the page when its turn comes.
 const sent=new Map();
 const piece=canvas=>{
  const look=canvas.dataset.look;if(!look)return '';
  let key=sent.get(look);
  if(!key&&canvas.classList.contains('painted')&&canvas.paintedKey===look){key='creator/'+sent.size;sent.set(look,key);snap(key,canvas)}
  return key?'live:'+key:''
 };
 let hero='';
 function tell(){
  due=false;
  if(!root.isConnected){watch.disconnect();gate.hide();creator.hide();cover(false);return}
  if(root.hidden)return;
  cover(!!document.querySelector('dialog[open]'));
  laySheet(root);
  if($('#firstFit')){
   gate.hide();hero='';
   const icons=['skin','hair','face','shirt','pants','shoes','pose'];
   creator.show({
    title:words($('.firstTitle h1')),step:words($('.firstTitle span')),back:!$('#returnGate').hidden,warn:words($('.warn')),next:words($('#choosePin')),
    name:line($('#firstName'),''),
    who:[...$('#gender').children].map(b=>({key:'h:'+b.dataset.h,text:words(b),pic:sign(b.dataset.h==='1'?'boy':'girl'),on:pressed(b)})),
    tabs:[...$('.firstTabs').children].map((b,i)=>({key:'t:'+b.dataset.t,text:words(b),pic:sign(icons[i]),on:pressed(b)})),
    views:[...root.querySelectorAll('[data-camera]')].map(b=>({key:'cam:'+b.dataset.camera,pic:sign(b.dataset.camera==='zoom'&&pressed(b)?'shrink':b.dataset.camera,pressed(b)?'#4a2704':'#fff6e0'),on:pressed(b)})),
    parts:[...root.querySelectorAll('#firstOptions .part')].map(p=>{
     const value=words(p.querySelector('p b')),grid=p.lastElementChild;
     return {title:words(p.querySelector('p')).slice(0,-value.length||undefined).trim(),value,kind:grid.className==='skinGrid'?'skin':grid.className==='inks'?'ink':'cut',
      things:[...grid.children].map(b=>({key:'s:'+b.dataset.slot+':'+b.dataset.index,text:b.title,on:pressed(b),
       ...b.querySelector('i')?{paint:b.querySelector('i').getAttribute('style').slice(8)}:{pic:piece(b.querySelector('canvas'))}}))}
    })
   });
   return
  }
  const form=$('form');if(!form)return;
  creator.hide();sent.clear();
  const go=$('.sun'),other=$(buttons.other),keep=$('#rememberName');
  gate.show({
   title:words($('h1')),sub:words($('.subtitle')),start:!!keep,hero,warn:words($('.warn')),main:words(go),other:words(other),
   busy:go.disabled,shut:!!other?.disabled,forgot:words($('#forgot')),keep:words(keep?.parentNode),kept:!!keep?.checked,rules:words($('.privacyLink')),
   lines:[...form.querySelectorAll('input:not([type=checkbox])')].map(i=>line(i,words(form.querySelector('label[for='+i.id+']'))))
  })
 }
 let due=false;
 function soon(){if(!due){due=true;queueMicrotask(tell)}}
 const watch=new MutationObserver(list=>{if(list.some(m=>m.target.id!=='unitySheet'))soon()});
 watch.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','class','open','disabled','aria-pressed','type']});
 for(const kind of ['input','change','focusin','focusout'])root.addEventListener(kind,soon);
 // The player just made stands beside the last step.
 root.addEventListener('portrait',e=>{hero='live:gate/hero';snap('gate/hero',e.target);soon()});
 tell()
}
