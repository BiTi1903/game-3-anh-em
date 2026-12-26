import {ic} from './art.js?v=359abe34f7f1';
import {money} from './format.js?v=359abe34f7f1';
import {photoLink} from './photo-export.js?v=359abe34f7f1';
import {roomHeaders} from './profile.js?v=359abe34f7f1';
import {purse} from './shop-numbers.js?v=359abe34f7f1';
import {site} from './site.js?v=359abe34f7f1';
import {symbol} from './symbols.js?v=359abe34f7f1';
import {qrCode,vietQr} from './vietqr.js?v=359abe34f7f1';

// Cells of art/topup.webp, drawn by scripts/build-topup-art.mjs.
const art=['tanthu','thethang','kc10','kc20','kc50','kc100','kc200','kc500'];
const picture=id=>{const i=Math.max(0,art.indexOf(id));return '<i class="topupArt" style="--x:'+i%4+';--y:'+Math.floor(i/4)+'"></i>'};
const dong=n=>money(n)+' đ';
async function request(op,args={}){
 const response=await fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/topup',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'application/json',...roomHeaders('topup')},body:JSON.stringify({op,...args}),cache:'no-store',signal:AbortSignal.timeout(16000)});
 const r=await response.json().catch(()=>({}));
 if(!response.ok)throw Object.assign(Error(r.error||'Chưa kết nối được cửa hàng nạp.'),{status:response.status,told:!!r.error});
 return r
}
const reason=e=>e.told?e.message:'Mạng chậm. Kiểm tra kết nối rồi thử lại nhé.';

// The picture a player keeps: the code, the amount and the memo in one image,
// so a bank app can read it from the photo library.
function qrImage(order,receiver){
 const grid=qrCode(vietQr({...receiver,amount:order.amount,memo:order.code})),n=grid.length,dot=Math.floor(640/n),side=dot*n,W=side+96,H=side+190;
 const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;
 const c=canvas.getContext('2d');
 c.fillStyle='#fff';c.fillRect(0,0,W,H);c.fillStyle='#1c1040';
 grid.forEach((row,y)=>row.forEach((on,x)=>{if(on)c.fillRect(48+x*dot,48+y*dot,dot,dot)}));
 c.textAlign='center';c.font='900 50px Nunito, sans-serif';c.fillText(dong(order.amount),W/2,side+112);
 c.font='800 34px Nunito, sans-serif';c.fillText(order.code,W/2,side+160);
 return canvas
}

// One order is watched at a time, also after the window has closed.
let watched=null;
function watch(order,paid){
 if(watched?.code===order.code){watched.paid=paid;return}
 clearTimeout(watched?.timer);
 const job=watched={code:order.code,paid,since:Date.now(),timer:0,asking:false};
 const again=()=>{
  clearTimeout(job.timer);
  const age=Date.now()-job.since;
  if(watched===job&&age<40*60000)job.timer=setTimeout(look,age<4*60000?3000:10000)
 };
 async function look(){
  if(job.asking||watched!==job)return;
  if(document.hidden)return again();
  job.asking=true;
  try{
   const {order:now}=await request('check',{code:job.code});
   if(now.status==='paid'){if(watched===job)watched=null;job.paid(now);return}
  }catch(e){if(e.status===401||e.status===404){if(watched===job)watched=null;return}}
  finally{job.asking=false}
  again()
 }
 job.look=look;again()
}
// Coming back from the bank app is the moment to look.
document.addEventListener('visibilitychange',()=>{if(!document.hidden)watched?.look()});

export async function openTopup({user,panel,modal,toast,tone,cloud,exchange,close}){
 const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 let data=await request('shop').catch(e=>{toast(reason(e));return null});
 if(!data)return;
 if(!data.open){site.topup=false;toast('Cửa hàng nạp đang tạm đóng.');return}
 const root=()=>modal.querySelector('.topup');
 const showing=name=>modal.open&&root()?.dataset.view===name;
 const gift=o=>money(o.gems+(o.bonus||0))+' kim cương'+(o.coins?' và '+money(o.coins)+' vàng':'');
 function draw(view,title,body){
  panel(title,'<div class="topup" data-view="'+view+'">'+body+'</div>','topup',true);
  root().onclick=press
 }
 const purseRow=()=>'<div class="topupPurse"><span>'+ic('gem')+'<b>'+money(user.gems)+'</b></span><span>'+ic('coin')+'<b>'+money(user.coins)+'</b></span></div>';
 function special(p){
  const lines=p.days?['<b>'+money(p.gems)+'</b> kim cương nhận ngay','<b>'+money(p.daily)+'</b> kim cương mỗi ngày, trong '+p.days+' ngày']:
   ['<b>'+money(p.gems)+'</b> kim cương',...(p.coins?['<b>'+money(p.coins)+'</b> vàng']:[])];
  const note=p.once?'Mỗi người một lần':p.days?'Tổng '+money(p.gems+p.days*p.daily)+' kim cương':'';
  return '<button class="topupSpecial" data-pack="'+p.id+'">'+picture(p.id)+'<span class="topupWords"><strong>'+esc(p.name)+'</strong>'+lines.map(s=>'<span>'+s+'</span>').join('')+(note?'<small>'+note+'</small>':'')+'</span><span class="topupPrice">'+dong(p.price)+'</span></button>'
 }
 const ordinary=p=>'<button class="topupPack" data-pack="'+p.id+'">'+(p.bonus?'<em>Lần đầu +'+money(p.bonus)+'</em>':'')+picture(p.id)+
  '<span class="topupAmount">'+ic('gem')+'<b>'+money(p.gems+p.bonus)+'</b></span>'+(p.coins?'<small>và '+money(p.coins)+' vàng</small>':'')+'<span class="topupPrice">'+dong(p.price)+'</span></button>';
 function cardRow(){
  const c=data.card;
  if(!c||!c.owed&&!c.left)return '';
  return '<div class="topupCard">'+picture('thethang')+'<span><b>Thẻ tháng</b><small>'+(c.left?'Còn '+c.left+' ngày sau hôm nay':c.owed?'Đã hết hạn, còn quà chưa nhận':'')+'</small></span>'+
   (c.owed?'<button class="topupGo" data-topup="claim">Nhận '+money(c.owed*c.daily)+' '+ic('gem')+'</button>':'<span class="topupDone">'+ic('check')+' Hôm nay đã nhận</span>')+'</div>'
 }
 function trades(){
  const most=Math.floor(user.gems/purse.trade),steps=[1,10].filter(n=>n<most||n===1);
  const one=(n,label)=>'<button data-trade="'+n+'" '+(most<n||!n?'disabled':'')+'>'+label+'<span>'+ic('gem')+money(n*purse.trade)+' '+symbol('next')+' '+ic('coin')+money(n*purse.tradeGold)+'</span></button>';
  return '<section class="topupTrade"><h3>Đổi kim cương ra vàng</h3><div>'+steps.map(n=>one(n,'')).join('')+(most>1?one(most,'Đổi hết'):'')+'</div></section>'
 }
 function history(){
  if(!data.orders.length)return '';
  return '<details class="topupHistory"><summary>Lịch sử nạp</summary><ul>'+data.orders.map(o=>'<li><span><b>'+esc(o.name)+'</b><small>'+new Date(o.at).toLocaleString('vi-VN',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})+' · '+esc(o.code)+'</small></span><span>'+dong(o.amount)+'<small class="'+o.status+'">'+(o.status==='paid'?'Đã nhận':'Chưa thấy tiền')+'</small></span></li>').join('')+'</ul></details>'
 }
 function shelf(){
  const top=data.packs.filter(p=>p.once||p.days),rest=data.packs.filter(p=>!p.once&&!p.days);
  draw('shelf','Nạp kim cương',purseRow()+cardRow()+(top.length?'<div class="topupTop">'+top.map(special).join('')+'</div>':'')+
   '<div class="topupGrid">'+rest.map(ordinary).join('')+'</div>'+trades()+history()+
   '<p class="topupFine">Trả bằng chuyển khoản: quét mã QR trong app ngân hàng hoặc MoMo. Kim cương chỉ dùng trong game, không đổi lại thành tiền. Nếu bạn dưới 18 tuổi, hãy hỏi bố mẹ trước khi nạp.</p>')
 }
 const copyRow=(name,shown,value,mark='')=>'<div class="'+mark+'"><dt>'+name+'</dt><dd>'+esc(shown)+'</dd>'+(value?'<button data-copy="'+esc(value)+'" aria-label="Sao chép '+name.toLowerCase()+'">'+ic('copy')+'Chép</button>':'')+'</div>';
 async function pay(p){
  const {order,receiver}=await request('order',{pack:p.id,price:p.price,gems:p.gems+p.bonus});
  draw('pay',esc(p.name),'<div class="topupPay"><figure><img alt="Mã QR chuyển '+dong(order.amount)+', nội dung '+order.code+'"><a class="topupSave" download="Dao-Bi-An-'+order.code+'.png">Lưu ảnh QR</a></figure>'+
   '<div class="topupInfo"><p class="topupGet">'+picture(p.id)+'<span>Bạn nhận<b>'+gift(order)+'</b>'+(order.days?'<small>và '+money(order.daily)+' kim cương mỗi ngày trong '+order.days+' ngày</small>':'')+'</span></p>'+
   '<dl>'+copyRow('Ngân hàng',receiver.bank)+copyRow('Số tài khoản',receiver.account,receiver.account)+copyRow('Chủ tài khoản',receiver.name)+copyRow('Số tiền',dong(order.amount),String(order.amount))+copyRow('Nội dung',order.code,order.code,'topupMemo')+'</dl>'+
   '<p class="topupHint">Quét mã bằng app ngân hàng hoặc MoMo. Nếu chơi trên chính điện thoại này, lưu ảnh QR rồi chọn ảnh đó trong mục quét mã.</p>'+
   '<p class="topupWait" role="status"><i></i><span>Đang chờ tiền tới. Giữ nguyên nội dung <b>'+order.code+'</b> để quà vào đúng tài khoản của bạn.</span></p></div></div>'+
   '<div class="topupActions"><button data-topup="shelf">'+symbol('prev')+'Gói khác</button><button data-topup="help">Đã chuyển mà chưa nhận?</button></div><p class="topupHelp" hidden></p>');
  const node=root(),link=node.querySelector('.topupSave');
  await document.fonts?.load('900 50px Nunito').catch(()=>{});
  if(link.isConnected)photoLink(modal,qrImage(order,receiver),link,node.querySelector('figure img'));
  node.querySelector('.topupHelp').textContent='Tiền thường tới sau vài giây, đôi khi vài phút. Bạn có thể đóng bảng này, quà vẫn tự vào tài khoản. Nếu quá 30 phút chưa thấy, gửi mã '+order.code+' và ảnh chuyển khoản cho chủ game'+(site.text.help?': '+site.text.help:'.');
  watch(order,o=>arrived(o))
 }
 async function arrived(order){
  // The gift is in the save on the server. Bring it to this page.
  await cloud.received?.().catch(()=>{});
  if(!showing('pay')){return}
  tone('unlock');
  draw('done','Nạp thành công','<div class="topupWin">'+picture(order.pack)+'<h3>+'+gift(order)+'</h3>'+(order.days?'<p>Thẻ tháng đã bật. Mở cửa hàng này mỗi ngày để nhận '+money(order.daily)+' kim cương.</p>':'<p>Cảm ơn bạn đã ủng hộ Đảo Bí Ẩn!</p>')+
   '<div class="topupActions"><button data-topup="reload">Về cửa hàng</button><button class="topupGo" data-topup="close">Chơi tiếp</button></div></div>')
 }
 let busy=false;
 async function press(e){
  const b=e.target.closest('button');
  if(!b||b.disabled||busy)return;
  const d=b.dataset;
  if(d.copy){
   try{await navigator.clipboard.writeText(d.copy);tone('gems');toast('Đã chép '+d.copy)}
   catch{toast('Nhấn giữ dòng chữ để chép nhé.')}
   return
  }
  if(d.trade){if(exchange(+d.trade))shelf();return}
  if(d.topup==='close')return close();
  if(d.topup==='help'){const p=root().querySelector('.topupHelp');p.hidden=!p.hidden;if(!p.hidden)p.scrollIntoView({block:'nearest'});return}
  busy=true;b.setAttribute('aria-busy','true');tone(d.pack?'wallet':'gems');
  try{
   if(d.pack)await pay(data.packs.find(p=>p.id===d.pack));
   else if(d.topup==='claim'){await request('claim');await cloud.received?.();data=await request('shop');if(showing('shelf'))shelf()}
   else if(d.topup==='shelf'||d.topup==='reload'){data=await request('shop');if(modal.open)shelf()}
  }catch(error){
   tone('error');toast(reason(error));
   if(error.status===409||error.status===403){data=await request('shop').catch(()=>data);if(!data.open)close();else if(showing('shelf'))shelf()}
  }finally{busy=false;b.removeAttribute('aria-busy')}
 }
 shelf()
}
