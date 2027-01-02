// Public, plain-text configuration only. Offline profiles retain bundled defaults.
import {applyNumbers} from './numbers.js?v=5027aef10d0d';
import {applyLook,recallLook} from './look.js?v=5027aef10d0d';
import {noticeMark} from './account-settings.js?v=5027aef10d0d';
// A place inside a closed game is closed with it.
const inside={workshop:'farm',orders:'farm',farmQuests:'farm',cargo:'farm',press:'farm',trips:'pets',build:'pets',hatchery:'pets',dive:'fish',decor:'fish',breed:'fish'};
export const isShut=key=>site.closed.includes(key)||site.closed.includes(inside[key]);
// The Google Play build says so in its user agent. That store takes payment only
// through its own billing, and games with playing cards cannot be licensed in
// Vietnam, so the top-up shop and Tiến lên stay out of it.
export const playBuild=/\bAnh3Play\b/.test(globalThis.navigator?.userAgent||'');
// The Unity app has the lobby, the fashion and Tổ Ấm. The three islands come later, and the
// games of the web stay on the web.
export const unityBuild=/\bAnh3Unity\b/.test(globalThis.navigator?.userAgent||'');
const later=unityBuild?['farm','pets','fish']:[];
export const comesLater=key=>later.includes(key)||later.includes(inside[key]);
const apart=[...playBuild||unityBuild?['cards']:[],...unityBuild?[...later,'map','bloom','maze','kitchen','caro','pool','colorFind','guard']:[]];
// What that app will never have is not even mentioned there.
export const leftOut=key=>unityBuild&&!comesLater(key)&&(key==='guns'||apart.includes(key));
if(unityBuild)globalThis.document?.documentElement.classList.add('inUnity');
export const site={registration:true,theme:'auto',colors:{id:'galaxy'},text:{},labels:{},closed:[...apart],prices:{},numbers:{},topup:false};
let online=false,revision=0,loading;
if(globalThis.document)recallLook();
async function readSettings(){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),3500);
 try{
  const response=await fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/config',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',body:'{}',cache:'no-store',signal:controller.signal});
  if(!response.ok)throw Error();
  const data=await response.json();
  if(!Number.isSafeInteger(data.rev)||!Array.isArray(data.settings?.closed))throw Error();
  return data
 }finally{clearTimeout(timeout)}
}
export async function loadSettings(){
 online=true;
 try{
  const result=await readSettings();
  revision=result.rev;
  Object.assign(site,result.settings,{topup:result.topup===true&&!playBuild&&!unityBuild});
  if(apart.length)site.closed=[...new Set([...site.closed,...apart])];applyNumbers(site.numbers??={});applyLook(site.colors)
 }catch{/* A configuration outage must not prevent login. */}
}
// Which published revision this page plays by. Saves carry it.
export const configRev=()=>revision;
// The server answers every save with the revision in force. Fetch the newer one
// and swap its numbers in once `idle` says that no action waits to be saved.
// Names, prices and closed games still follow when the game opens again.
export function followConfig(rev,idle){
 if(!online||!Number.isSafeInteger(rev)||rev<=revision||loading)return;
 loading=readSettings().then(result=>{
  if(!idle())return;
  revision=result.rev;site.numbers=result.settings.numbers||{};applyNumbers(site.numbers);
  window.dispatchEvent(new Event('numbers'))
 }).catch(()=>{}).finally(()=>{loading=null})
}
export async function purchaseWarning(){
 if(!online)return '';
 if(site.closed.includes('store'))return 'Đang tạm dừng mua đồ.';
 try{
  const {settings}=await readSettings();
  if(settings.closed.includes('store'))return 'Đang tạm dừng mua đồ.';
  if(JSON.stringify(settings.prices)!==JSON.stringify(site.prices))return 'Giá đã thay đổi. Mở lại game để xem giá mới.';
  return ''
 }catch{return 'Chưa kiểm tra được giá. Vui lòng thử lại.'}
}
export function updateMenu(root){
 for(const b of root.querySelectorAll('.gameShelf [data-act],#hobbies [data-act]')){
  const key=b.dataset.act,name=site.labels[key];
  const span=b.querySelector('small')?.parentElement;
  const text=b.querySelector('.placeName,.dockName')?.firstChild??(span?.querySelector('small')?span.firstChild:b.lastChild);
  if(name&&text?.nodeType===3){text.nodeValue=name;b.setAttribute('aria-label',name)}
  if(site.closed.includes(key)){
   const off=comesLater(key)?'Sắp có':'Tạm đóng';b.disabled=true;b.setAttribute('aria-label',(name||text?.textContent||'')+' · '+off);
   if(span?.querySelector('small'))span.querySelector('small').textContent=off;
   else if(text?.nodeType===3)text.nodeValue=off
  }
 }
}
export function showNotice(user,save){
 const message=site.text.notice;
 if(!message)return;
 if(user.noticeSeen===noticeMark(message))return;
 const dialog=document.createElement('dialog');
 dialog.className='recovery gameWindow';
 dialog.innerHTML='<form method="dialog"><div class="modal-head"><h2>Thông báo</h2></div><div class="body cardForm"><p></p><button class="yellow">Đã hiểu</button></div></form>';
 dialog.querySelector('p').textContent=message;dialog.querySelector('p').style.overflowWrap='anywhere';
 dialog.onclose=()=>{dialog.remove();user.noticeSeen=noticeMark(message);save()};
 document.body.append(dialog);dialog.showModal()
}
