import {gateVolume} from './audio-device.js?v=fae05159f252';
import {assetSettings,bindAssets} from './asset-panel.js?v=fae05159f252';
import {enableMeter} from './frame-meter.js?v=fae05159f252';
const switches={showFps:'Hiện FPS',compactLobby:'Sảnh gọn',sound:'Âm thanh',largeTouch:'Nút lớn',leftHand:'Bắn bên trái',mazeGuide:'Chỉ đường đơn',colorAssist:'Tăng tương phản màu'};
const sliders={
 fxVolume:['Hiệu ứng',85],petVolume:['Tiếng pet',75],musicVolume:['Nhạc nền',70],
 sensitivity:['Độ nhạy ngắm',50],controlSize:['Cỡ nút bắn',50],mazeLight:['Độ sáng',45]
};
export const deviceFields=[...Object.keys(switches),...Object.keys(sliders),'graphics','cameraDistance','thirdKitchen','mazeMusic'];
export function preset(mode,device=globalThis.navigator){
 if(mode==='speed'||mode==='detail')return mode;
 // Safari reports 4 cores for every device below 8 and never reports memory, so
 // 4 cores alone says nothing there. automaticQuality still steps down if slow.
 const memory=device?.deviceMemory,cores=device?.hardwareConcurrency;
 const slow=cores<=(memory===undefined?2:4)||memory<=4||device?.connection?.saveData;
 return slow?'speed':'detail'
}
// Only observe active lobby frames. Auto can downshift once per visit, never
// while the user is in another scene or after choosing a manual preset.
export function automaticQuality(){
 let slow=0,limited=false;
 return {
  resolve(mode,device){return limited&&mode!=='detail'&&mode!=='speed'?'speed':preset(mode,device)},
  sample(mode,ms,software){
   if(mode==='speed'||mode==='detail'||limited){slow=0;return false}
   if(!software){
    if(ms<=0||ms>=1200){slow=0;return false}
    slow=ms>76?slow+1:Math.max(0,slow-2);
    if(slow<14)return false
   }
   limited=true;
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

export function preferences({user,offline,act,panel,modal,save,refresh,tone,toast,mix,helperStage=1}){
 const quality=['auto','speed','detail'].map((v,i)=>{
  const on=(['speed','detail'].includes(user.graphics)?user.graphics:'auto')===v;
  return `<button data-act="graphics" data-id="${i}" aria-pressed="${on}" class="${on?'blue':'light'}">${['Tự động','Thấp','Cao'][i]}</button>`
 }).join('');
 function option(k){
  if(switches[k])return '<div class="row">'+switches[k]+act(k,user[k]?'Bật':'Tắt',user[k]?'blue':'flat').replace('<button','<button aria-label="'+switches[k]+'" aria-pressed="'+!!user[k]+'"')+'</div>';
  const [title,start]=sliders[k],v=user[k]??start;
  return `<label class="row">${title}<input type="range" min="0" max="100" data-volume="${k}" value="${v}"><output>${v}</output></label>`
 }
 const sections=[['Âm thanh','sound','fxVolume','petVolume','musicVolume'],['Điều khiển súng','largeTouch','leftHand','sensitivity','controlSize'],['Mê cung','mazeGuide','mazeLight'],['Giao diện','compactLobby','colorAssist']];
 const list=sections.map(([title,...keys])=>'<section><h3>'+title+'</h3>'+keys.map(option).join('')+'</section>').join('');
 const gift='<section class="giftBox"><h3>Mã quà tặng</h3><form class="giftForm"><input type="text" id="giftCode" maxlength="32" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Nhập mã quà" placeholder="Nhập mã quà…"><button type="submit" class="yellow">Nhận</button></form></section>';
 const scroll=modal.querySelector('.preferences')?modal.querySelector('.body').scrollTop:0;
 const authBtn=offline?(location.hostname==='appassets.androidplatform.net'?'':act('online','Đăng nhập online','blue primary')):act('signout','Đăng xuất','light primary');
 panel('Cài đặt','<div class="preferences"><div class="quality"><b>Chất lượng hình ảnh</b><div>'+quality+'</div><small>Mức '+(document.body.dataset.graphics==='speed'?'Thấp · ưu tiên độ mượt (tối đa 60 FPS)':'Cao · tăng chi tiết, mở khóa tới 90 FPS trên máy mạnh')+'</small>'+option('showFps')+'</div>'+list+'<a href="https://github.com/BiTi1903/game-3-anh-em/blob/main/AUDIO.md" target="_blank" rel="noopener noreferrer">Nguồn và giấy phép âm thanh</a>'+assetSettings()+gift+'</div>'+
  (user.islandArchive?act('oldIslands','Khôi phục vườn, pet và cá cũ','light primary'):'')+act('help','Cách chơi','light primary')+authBtn,'settings');
 bindAssets(modal);
 modal.querySelector('.body').scrollTop=scroll;
 const giftForm=modal.querySelector('.giftForm');
 if(giftForm)giftForm.onsubmit=e=>{
  e.preventDefault();
  const input=giftForm.querySelector('#giftCode');
  const code=(input?.value||'').trim().toLowerCase();
  if(!code){toast?.('Hãy nhập mã quà.');return}
  if(code==='bitideptrai'){
   user.coins=(user.coins||0)+10000;
   user.giftClaims=(user.giftClaims||0)+1;
   input.value='';
   tone('reward');
   (refresh||save)();
   toast?.('Nhập mã thành công · +10.000 vàng!')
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
   if(el.dataset.volume==='fxVolume')gateVolume(user);
   if(el.dataset.volume==='petVolume')tone('pet:greet',user.farm?.helper||1,helperStage);
   else if(el.dataset.volume==='musicVolume')return;
   else tone('adjust',Number(el.value))}
 }
}
