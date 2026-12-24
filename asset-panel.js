import {openAssets,assetPlan,assetStatus,watchAssets,hurryAssets,pauseAssets,keepAssets,skipAssets,setAssets,repairAssets,clearAssets,knowsWifi} from './asset-store.js?v=17969d751d55';

const size=bytes=>(bytes/1e6).toLocaleString('vi-VN',{maximumFractionDigits:1})+' MB';
// Never show 100% while something is still missing.
const share=({have,total})=>have>=total?100:Math.min(99,Math.floor(have/total*100));
const waits={wifi:'Đang chờ Wi-Fi',offline:'Đang chờ mạng',saver:'Tạm dừng vì máy bật tiết kiệm dữ liệu',play:'Tạm dừng khi đang trong trận'};
function note(status){
 const left=status.total-status.have;
 if(status.phase==='checking')return 'Đang kiểm tra '+status.checked+'/'+status.files+' tệp';
 if(status.waiting)return waits[status.waiting]+' · còn '+size(left);
 if(status.phase==='loading')return 'Đang tải · còn '+size(left);
 if(status.problem==='full')return 'Máy hết chỗ trống. Còn thiếu '+size(left);
 if(status.problem==='network')return 'Mạng yếu, còn thiếu '+size(left)+'. Bấm tải để thử lại.';
 return left?'Còn '+size(left)+' chưa tải':'Đã tải đủ tài nguyên'
}
const toggle=(name,label,on)=>'<div class="row">'+label+'<button type="button" data-asset="'+name+'" aria-label="'+label+'" aria-pressed="'+on+'" class="'+(on?'blue':'flat')+'">'+(on?'Bật':'Tắt')+'</button></div>';
const wifiRow=()=>knowsWifi()?toggle('wifi','Chỉ tải khi có Wi-Fi',assetPlan().wifi):'';
const rows=()=>'<ul class="assetList">'+assetStatus().groups.map(group=>'<li data-group="'+group.id+'"><span>'+group.name+'</span><b></b></li>').join('')+'</ul>';
const meter='<progress class="assetMeter" max="100" aria-label="Tài nguyên đã tải"></progress><p class="assetNote" role="status"></p>';

// Redraw at most once per frame, and stop when the panel is gone.
function follow(root,draw){
 let frame=0;
 const paint=()=>{
  frame=0;
  if(!root.isConnected){stop();return}
  const status=assetStatus();
  for(const group of status.groups){
   const row=root.querySelector('[data-group='+group.id+']'),done=share(group)===100;
   if(!row)continue;
   row.classList.toggle('done',done);
   row.lastElementChild.textContent=done?'✓':share(group)+'%'
  }
  root.querySelector('.assetMeter').value=share(status);
  draw(status)
 };
 const stop=watchAssets(()=>{frame||=requestAnimationFrame(paint)});
 paint()
}
function press(button){
 if(button.dataset.asset!=='wifi'&&button.dataset.asset!=='hd')return false;
 const on=button.getAttribute('aria-pressed')!=='true';
 setAssets({[button.dataset.asset]:on});
 button.setAttribute('aria-pressed',on);button.className=on?'blue':'flat';button.textContent=on?'Bật':'Tắt';
 return true
}

// Shown once per device, over the loading screen. Resolves when
// the player goes on to the game. The download continues behind it. A phone
// that needs longer to get ready is asked on its next visit.
export async function offerAssets({panel,modal,close,free}){
 if(assetPlan().asked)return;
 const ready=await Promise.race([openAssets(),new Promise(resolve=>setTimeout(resolve,2000))]);
 if(!ready||!free())return;
 panel('Tải tài nguyên','<div class="assetGate"><p>Tải về máy một lần, lần sau vào nhanh hơn. Khi game cập nhật chỉ tải phần đã đổi.</p>'+
  rows()+meter+wifiRow()+'<div class="assetButtons"><button type="button" class="yellow primary" data-asset="all">Tải tất cả</button><button type="button" class="light primary" data-asset="play">Vừa chơi vừa tải</button></div></div>','assets');
 const root=modal.querySelector('.assetGate'),buttons=root.querySelector('.assetButtons');
 let started=false;
 follow(root,status=>{
  const left=status.total-status.have;
  const wait=status.waiting?waits[status.waiting]+' · ':'';
  root.querySelector('.assetNote').textContent=!started&&left?'Tổng '+size(status.total)+(status.have?', còn '+size(left):''):!left?'Đã tải đủ tài nguyên':status.phase==='idle'?note(status):wait+size(status.have)+' / '+size(status.total);
  if(!started)return;
  const again=status.phase==='idle'&&left>0;
  buttons.firstElementChild.hidden=!again;
  buttons.lastElementChild.textContent=left?'Vào chơi, tải tiếp ở nền':'Vào chơi';
  buttons.lastElementChild.className=(again?'light':'yellow')+' primary'
 });
 root.onclick=e=>{
  const button=e.target.closest('button');
  if(!button||press(button))return;
  if(button.dataset.asset==='play'){keepAssets();close();return}
  started=true;button.textContent='Tải lại';
  hurryAssets(true);keepAssets()
 };
 await new Promise(resolve=>modal.addEventListener('close',resolve,{once:true}));
 hurryAssets(false);
 if(!assetPlan().asked)skipAssets()
}

export const assetSettings=()=>'<section class="assetBox" hidden><h3>Tài nguyên trên máy</h3></section>';
export async function bindAssets(modal){
 const root=modal.querySelector('.assetBox');
 if(!await openAssets()||!root.isConnected)return;
 const plan=assetPlan(),apple=/iPhone|iPad|iPod/.test(navigator.userAgent);
 root.insertAdjacentHTML('beforeend','<p class="assetUsed"></p>'+meter+
  '<div class="assetButtons"><button type="button" class="blue" data-asset="all"></button></div>'+
  '<details><summary>Xem từng phần</summary>'+rows()+'</details>'+
  toggle('hd','Tải tài nguyên HD',plan.hd)+wifiRow()+
  '<div class="assetButtons"><button type="button" class="light" data-asset="repair">Kiểm tra và sửa</button><button type="button" class="light" data-asset="clear">Xóa tài nguyên</button></div>'+
  '<small>Xóa tệp game và video đã tải trên máy này. Tài khoản và tiến độ vẫn giữ nguyên.'+(apple?' Safari có thể tự xóa các tệp này nếu 7 ngày liền không mở game, khi đó game sẽ tải lại.':'')+'</small>');
 root.hidden=false;
 const button=name=>root.querySelector('[data-asset='+name+']');
 let sure=0,result='';
 follow(root,status=>{
  const left=status.total-status.have,busy=status.phase!=='idle';
  root.querySelector('.assetUsed').innerHTML='Đã dùng <b>'+size(status.kept)+'</b> trên máy'+(status.video?' · Video '+size(status.video):'');
  root.querySelector('.assetNote').textContent=!busy&&result||note(status);
  button('all').textContent=status.phase==='loading'?'Tạm dừng':left?'Tải toàn bộ ('+size(left)+')':'Đã tải đủ';
  button('all').disabled=status.phase==='checking'||!busy&&!left;
  button('repair').disabled=busy||!status.files;
  button('clear').disabled=status.phase==='checking'||!status.files&&!status.video
 });
 hurryAssets(true);
 modal.addEventListener('close',()=>hurryAssets(false),{once:true});
 root.onclick=async e=>{
  const pressed=e.target.closest('button');
  if(!pressed||press(pressed))return;
  const name=pressed.dataset.asset;
  result='';
  if(name!=='clear'){sure=0;button('clear').textContent='Xóa tài nguyên'}
  if(name==='all')return assetStatus().phase==='loading'?pauseAssets():keepAssets();
  if(name==='repair'){
   const fixed=await repairAssets();
   result=assetStatus().problem?'':fixed?'Đã sửa '+fixed+' tệp bị lỗi':'Không có tệp nào bị lỗi'
  }
  if(name==='clear'){
   if(!sure||performance.now()-sure>6000){sure=performance.now();pressed.textContent='Bấm lần nữa để xóa';return}
   sure=0;pressed.textContent='Xóa tài nguyên';
   result=await clearAssets()?'Đã xóa tài nguyên trên máy':'Chưa xóa được. Thử lại nhé.'
  }
  // Show the result through the same painter as the progress.
  setAssets({})
 }
}
