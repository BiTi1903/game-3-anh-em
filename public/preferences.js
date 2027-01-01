import {assetSettings,bindAssets} from './asset-panel.js';
import {enableMeter} from './frame-meter.js';
import {purse} from './shop-numbers.js';
import {money} from './format.js';
import {leftOut} from './site.js';
const switches={showFps:'Hiện FPS',compactLobby:'Sảnh gọn',sound:'Âm thanh',largeTouch:'Nút lớn',leftHand:'Bắn bên trái',mazeGuide:'Chỉ đường đơn',colorAssist:'Tăng tương phản màu'};
const sliders={
 fxVolume:['Hiệu ứng',85],petVolume:['Tiếng Pet',75],musicVolume:['Nhạc nền',70],
 sensitivity:['Độ nhạy ngắm',50],controlSize:['Cỡ nút bắn',50],mazeLight:['Độ sáng',45]
};
// Every other setting belongs to the account, see account-settings.js.
export const deviceFields=['graphics','shadows','edges'];
// The three picture levels and the pace that goes with each.
export const frameRates={speed:30,balanced:60,detail:90};
// The Unity app keeps the screen at 60 or 120 pictures a second. 90 would come unevenly there, and that looks like a stutter.
export const paceOf=level=>globalThis.anh3Unity?Math.min(60,frameRates[level]):frameRates[level];
export const levels=['auto','speed','balanced','detail'],shadowChoices=['auto','off','low','mid','high'],edgeChoices=['auto','off','mid','high'];
const ranks=['speed','balanced','detail'];
// Scenes read the picture from the page: render.js, the style sheets and the 2D games.
export function setPicture(user,mode){
 const look=document.body.dataset;
 look.graphics=mode;
 look.shadows=shadowChoices.includes(user.shadows)?user.shadows:'auto';
 look.edges=edgeChoices.includes(user.edges)?user.edges:'auto'
}
export const choices=[...Object.keys(switches),...Object.keys(sliders)];
export function preset(mode,device=globalThis.navigator){
 if(ranks.includes(mode))return mode;
 // Safari reports 4 cores for every device below 8 and never reports memory, so
 // 4 cores alone says nothing there. automaticQuality still steps down if slow.
 // Chromium rounds memory to 2, 4 or 8, so a 6 GB phone reports 4 as well.
 const memory=device?.deviceMemory,cores=device?.hardwareConcurrency;
 if(cores<=2||memory<4||memory<=4&&cores<=4)return 'speed';
 return memory<=4||memory!==undefined&&cores<=4||device?.connection?.saveData?'balanced':'detail'
}
// Only observe active lobby frames. Under about 25 frames a second for a while
// is too slow to enjoy. Auto goes down one level at a time, never
// while the user is in another scene or after choosing a manual preset.
// A device that was too slow starts at that level for the next two weeks.
const slowKey='anh3.slowUntil',levelKey='anh3.slowLevel';
function heldLevel(){
 // Before there were three levels a slow device always went to the lowest one.
 try{return Number(localStorage.getItem(slowKey))>Date.now()?ranks.indexOf(localStorage.getItem(levelKey)||'speed'):2}catch{return 2}
}
export function automaticQuality(){
 let slow=0,rest=0,limit=heldLevel(),now=2;
 if(limit<0)limit=0;
 return {
  resolve(mode,device){
   const rank=ranks.indexOf(preset(mode,device));
   now=ranks.includes(mode)?rank:Math.min(rank,limit);
   return ranks[now]
  },
  sample(mode,ms,software){
   if(ranks.includes(mode)||limit===0||now===0&&!software){slow=0;return false}
   if(software){limit=now=0;return true}
   // The stage is built anew after a step down. Those frames say nothing yet.
   if(rest>0){rest--;return false}
   if(ms<=0||ms>=1200){slow=0;return false}
   slow=ms>40?slow+1:Math.max(0,slow-2);
   if(slow<14)return false;
   slow=0;rest=90;limit=now=now-1;
   try{localStorage.setItem(slowKey,Date.now()+14*864e5);localStorage.setItem(levelKey,ranks[limit])}catch{/* Decide again on the next visit. */}
   return true
  }
 }
}
export function controlsLayout(user){
 enableMeter(user.showFps);
 document.body.classList.toggle('compactLobby',!!user.compactLobby);
 document.body.classList.toggle('leftHand',!!user.leftHand);
 document.body.style.setProperty('--aim-scale',String(.70+(user.controlSize??50)*.006))
}

export function preferences({user,offline,act,panel,modal,save,refresh,tone,toast,mix}){
 // One row of choices of which exactly one is on. `notes` is the small second line.
 function row(name,title,values,names,notes=[]){
  const own=values.includes(user[name])?user[name]:'auto';
  return `<b id="pick-${name}">${title}</b><div class="picks" role="group" aria-labelledby="pick-${name}">`+values.map((v,i)=>`<button data-act="${name}" data-id="${i}" aria-pressed="${own===v}" class="${own===v?'blue':'light'}">${names[i]}${notes[i]?`<i>${notes[i]}</i>`:''}</button>`).join('')+'</div>'
 }
 const mode=preset(document.body.dataset.graphics),fps=paceOf(mode);
 const quality=row('graphics','Chất lượng hình ảnh',levels,['Tự động','Thấp','Vừa','Cao'],['theo máy',...ranks.map(k=>paceOf(k)+' FPS')])+
  '<small>Đang dùng mức '+['Thấp','Vừa','Cao'][ranks.indexOf(mode)]+', tối đa '+fps+' FPS.'+(fps>60?' Màn hình 60 Hz chỉ hiện được 60 FPS.':'')+'</small>'+
  row('shadows','Bóng đổ',shadowChoices,['Tự động','Tắt','Thấp','Vừa','Cao'])+'<small>Bóng nắng ở Tổ Ấm và Sảnh Danh Vọng.</small>'+
  row('edges','Khử răng cưa',edgeChoices,['Tự động','Tắt','Vừa','Cao'])+'<small>Mức Cao cho viền mịn nhất nhưng nặng máy hơn. Tự động là theo mức hình ảnh.</small>';
 function option(k){
  if(switches[k])return '<div class="row">'+switches[k]+act(k,user[k]?'Bật':'Tắt',user[k]?'blue':'flat').replace('<button','<button aria-label="'+switches[k]+'" aria-pressed="'+!!user[k]+'"')+'</div>';
  const [title,start]=sliders[k],v=user[k]??start;
  return `<label class="row">${title}<input type="range" min="0" max="100" data-volume="${k}" value="${v}"><output>${v}</output></label>`
 }
 const sections=[['Âm thanh','sound','fxVolume','petVolume','musicVolume'],...leftOut('map')?[]:[['Điều khiển súng','largeTouch','leftHand','sensitivity','controlSize']],...leftOut('maze')?[]:[['Mê cung','mazeGuide','mazeLight']],['Giao diện','compactLobby','colorAssist']];
 const list=sections.map(([title,...keys])=>'<section><h3>'+title+'</h3>'+keys.map(option).join('')+'</section>').join('');
 const gift='<section class="giftBox"><h3>Mã quà tặng</h3><form class="giftForm"><input type="text" id="giftCode" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nhập mã quà" placeholder="Nhập mã quà…"><button type="submit" class="yellow">Nhận</button></form></section>';
 const scroll=modal.querySelector('.preferences')?modal.querySelector('.body').scrollTop:0;
 const authBtn=offline?(location.hostname==='appassets.androidplatform.net'?'':act('online','Đăng nhập online','blue primary')):act('account','Tài khoản','light primary')+act('signout','Đăng xuất','light primary');
 panel('Cài đặt','<div class="preferences"><div class="quality">'+quality+option('showFps')+'</div>'+list+assetSettings()+gift+'</div>'+
  act('help','Cách chơi','light primary')+authBtn,'settings');
 bindAssets(modal);
 modal.querySelector('.body').scrollTop=scroll;
 const giftForm=modal.querySelector('.giftForm');
 if(giftForm)giftForm.onsubmit=e=>{
  e.preventDefault();
  const input=giftForm.querySelector('#giftCode');
  const code=(input?.value||'').trim().toLowerCase();
  if(!code){toast?.('Hãy nhập mã quà.');return}
  if(code==='bitideptrai'){
   user.coins=(user.coins||0)+purse.code;
   user.giftClaims=(user.giftClaims||0)+1;
   input.value='';
   tone('reward');
   (refresh||save)();
   toast?.('Nhập mã thành công · +'+money(purse.code)+' vàng!')
  }else{
   tone('error');
   toast?.('Mã quà chưa đúng.')
  }
 };
 for(const el of modal.querySelectorAll('[data-volume]')){
  el.oninput=()=>{
   user[el.dataset.volume]=Number(el.value);
   el.nextElementSibling.value=el.value;
   if(el.dataset.volume.endsWith('Volume'))mix()
  };
  el.onchange=()=>{controlsLayout(user);save();
   if(el.dataset.volume==='petVolume')tone('pet:greet',user.farm?.helper||1);
   else tone('adjust',Number(el.value))}
 }
}
