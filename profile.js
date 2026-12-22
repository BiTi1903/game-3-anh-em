import {welcomeFilm,firstTrailer} from './welcome-film.js?v=2230c4e0cbfc';
import {remember,remembered,forget,recalled} from './remember.js?v=2230c4e0cbfc';
import {mergeProgress} from './save-merge.js?v=2230c4e0cbfc';
import {followServer} from './clock.js?v=2230c4e0cbfc';
import {site,loadSettings} from './site.js?v=2230c4e0cbfc';
export function mergeBattle(user,receipt,rev){
 if(!receipt||receipt.base!==rev||receipt.rev!==rev+1)return false;
 for(const k of ['xp','coins','rounds','kills','wins','duelWins'])user[k]=(user[k]||0)+(receipt.delta[k]||0);
 return true
}
import {progressSender} from './activity.js?v=2230c4e0cbfc';
import {deviceFields} from './preferences.js?v=2230c4e0cbfc';
import {installButton,bindInstall} from './mobile.js?v=2230c4e0cbfc';
import {symbol} from './symbols.js?v=2230c4e0cbfc';
const loadPlayer=()=>import('./player.js?v=2230c4e0cbfc');
let styles;
export function loadStyles(){
 const pack=document.querySelector('link[data-game]');
 if(!pack)return;
 return styles??=new Promise((resolve,reject)=>{
  const link=document.createElement('link');
  link.rel='stylesheet';link.href=pack.dataset.game;
  link.onload=()=>resolve();
  link.onerror=()=>{link.remove();styles=null;reject(Error('Chưa tải được giao diện. Thử lại nhé.'))};
  document.head.append(link)
 })
}
async function creator(){
 const [module]=await Promise.all([import('./creator.js?v=2230c4e0cbfc'),loadStyles()]);
 return module
}
function welcome(root){
 for(const [n,c] of [...root.children].entries()){
  const image=new Image();
  image.onload=()=>c.getContext('2d').drawImage(image,0,0);
  image.src='art/welcome-'+n+'.webp'
 }
}
const read=(k,def=null)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}};
const remove=k=>{try{localStorage.removeItem(k)}catch{}};
export let firstVisit=false;
let loginName='',preferencesKey='',rememberFailed=false;
function progressData(user){
 const data={...user};delete data._steps;
 // The server reattaches this clock. Its property order must not cause a
 // new local write immediately after a clean pull from another device.
 delete data.worldStart;
 for(const key of deviceFields)delete data[key];
 return data
}
let baseline,session='',rev=0,dirty=false,status='',inFlight,timer,last='',cacheKey='',conflict=false,serverRev=0,expired=false;
export function roomHeaders(op){
 return (op==='create'||op==='join'||op==='duel'||op==='pantry'||op==='plaza'||op==='roomChat')?{'X-Game-Session':session}:{}
}
async function api(op,payload={}){
 const body=JSON.stringify({op,...payload});
 const auth=op==='latest'||op==='receipt'||op==='save'||op==='backup'?{'X-Game-Session':session}:{};
 const sent=performance.now();
 const response=await fetch('https://chibi-blast-dao-may.lebaothien19032003.workers.dev/api/profile',{credentials:'omit',referrerPolicy:'no-referrer',method:'POST',headers:{'Content-Type':'application/json',...auth},body,
  redirect:'error',cache:'no-store',signal:AbortSignal.timeout(16000),keepalive:op==='save'&&new Blob([body]).size<60000});
 const r=await response.json();
 followServer(r.now,sent);
 if(!response.ok)throw Object.assign(new Error(r.error),{status:response.status,rev:r.rev,receipt:r.receipt});
 // An active player receives a fresh seven-day session before the old one ends.
 if(op==='latest'&&r.session&&session){
  session=r.session;
  if(remembered())remember(loginName,session).catch(()=>{})
 }
 if(['new','load'].includes(op)&&(!r.session||!r.data))throw Error('Missing game service');
 return r
}
const pinBox=(id,label)=>`<label class="pinLabel" for="${id}">${label}</label><div class="keyField">
 <input id="${id}" type="password" inputmode="numeric" pattern="[0-9]{6}" autocomplete="off" maxlength="6" autocapitalize="off" spellcheck="false" placeholder="○ ○ ○ ○ ○ ○">
 <button type="button" data-show="${id}" aria-label="Hiện mã" title="Hiện mã">${symbol("show")}</button></div>`;
async function activate(r){
 const {player}=await loadPlayer();
 session=r.session;rev=r.rev;status='Đã lưu trên máy chủ';
 cacheKey='anh3.d1.pending.'+session.split('.')[0].slice(0,24);
 const pending=read(cacheKey);
 let data=r.data;
 const payment=data.battleReceipt;delete data.battleReceipt;
 baseline=JSON.stringify(progressData(player(data)));
 if(pending?.data&&pending.data.hero===data.hero){
  if(payment?.rev===r.rev&&mergeBattle(pending.data,payment,pending.rev))pending.rev=r.rev;
  if(pending.rev===r.rev){data=pending.data;dirty=true;status='Đang lưu tiếp tiến độ trên máy này…'}
  else if(JSON.stringify(progressData(data))===JSON.stringify(progressData(pending.data)))remove(cacheKey);
  else{
   const merged=mergeProgress(pending.base,pending.data,JSON.parse(baseline),pending.steps);
   if(merged){
    data=pending.data=merged.data;pending.steps=merged.steps;dirty=true;status='Đang đồng bộ hai thiết bị…'
   }else{
    baseline=pending.base?JSON.stringify(pending.base):null;
    conflict=true;serverRev=r.rev;rev=pending.rev;data=pending.data;dirty=true;status='Hai máy cùng sửa tiến độ. Kiểm tra trước khi tiếp tục.'
   }
  }
 }
 preferencesKey=cacheKey+'.device';
 last=JSON.stringify(progressData(data));
 const prefs=read(preferencesKey,{});
 const u=player(data);
 u._steps=data===pending?.data?pending.steps||[]:[];
 for(const key of deviceFields)if(prefs[key]!==undefined)u[key]=prefs[key];
 return u
}
export const offline=location.hostname==='appassets.androidplatform.net'||new URL(location.href).searchParams.has('may');
if(offline)document.body.classList.add('offline3');
const localKey='anh3.d1.local.v1';
export function resume(showForm=()=>{}){
 return new Promise((resolve,reject)=>{
  const root=document.querySelector('#gate'),brand=document.querySelector('#brand');
  const $=s=>root.querySelector(s);
  function reveal(){
   root.hidden=false;showForm()
  }
  if(offline){
   const old=read(localKey);
   if(old){loadPlayer().then(({player})=>{root.remove();resolve(player(old))}).catch(reject);return}
   const create=async()=>{
    const [{createPlayer},{player}]=await Promise.all([creator(),loadPlayer()]);
    createPlayer(root,null,()=>{root.querySelector('#firstName')?.focus()},u=>{
     firstVisit=true;u.heroNames={[u.hero]:u.name};root.remove();resolve(player(u))
    });
    reveal();$('#choosePin').textContent='Vào chơi';
    $('#returnGate').hidden=true;
    $('.firstTitle span').textContent='Đảo Bí Ẩn'
   };
   create().catch(reject);return
  }
  const query=new URL(location.href).searchParams;
  const invite=['pool','tienlen','phong','bep','dau'].some(k=>query.has(k));
  let busy=false;
  function applyGate(){
   if(busy||!$('#createGame'))return;
   const {welcome,enter,signup}=site.text;
   if(welcome)$('h1').textContent=welcome;
   if(enter)$('.sun').lastChild.nodeValue=enter;
   $('#createGame').disabled=!site.registration;
   $('#createGame').lastChild.nodeValue=site.registration?(signup||' Tạo tài khoản'):' Tạm dừng đăng ký'
  }
  const ready=loadSettings().then(applyGate);
  function screen(mode='load',draft=null){
   const start=mode==='load';
   const pin='<label class="pinLabel" for="accountName">'+(start?'Tên tài khoản':'Tên đăng nhập · Có thể đổi tại đây')+'</label><input id="accountName" autocomplete="username" placeholder="Tên đăng nhập" minlength="3" maxlength="24" autocapitalize="off" spellcheck="false">';
   root.className='entering'+(start?'':' shortHero');
   root.innerHTML=`<section class="welcome">
    <div class="intro">
     <div id="mark"></div>
     ${start?`<button type="button" id="watchFilm" title="Xem trailer" aria-label="Xem trailer Đảo Bí Ẩn" aria-haspopup="dialog">
      <svg aria-hidden="true" viewBox="0 0 36 36">
       <rect x="3" y="11" width="30" height="22" rx="5" fill="#153f61"/>
       <path d="M3 11 2 6Q2 4 4 4L29 1Q31 1 31.5 3L32 7Z" fill="#153f61"/>
       <path d="M6 4 10 10M15 3 19 9M24 2 28 8" stroke="#fff9df" stroke-width="4"/>
       <path d="M15 16Q14 15 14 17V27Q14 29 16 28L24 23Q26 22 24 21Z" fill="#fff8cf"/>
      </svg>
     </button>`:''}
     <div class="pair${start?' triple':' single'}" role="img" aria-label="${start?'Ba nhân vật, một nam và hai nữ':'Nhân vật bạn chọn'}">${'<canvas width="480" height="500"></canvas>'.repeat(start?3:1)}</div>
    </div>
    <form class="sheet" novalidate>

      <h1>${start?'Chào bạn!':'Tạo tài khoản'}</h1>
      ${start&&invite?'<p class="subtitle">Đăng nhập để vào phòng</p>':''}
      ${pin}
      ${pinBox('gamePass','Mật khẩu 6 số')}
      ${start?'':pinBox('repeatPass','Nhập lại mật khẩu')}
      ${start?'<div class="loginOptions"><label title="Chỉ dùng trên máy riêng. Đăng xuất để xóa."><input id="rememberName" type="checkbox"> Ghi nhớ 7 ngày</label><button id="forgot" type="button">Quên mật khẩu?</button></div>':''}
      <p role="alert" class="warn"></p>
      <button type="submit" class="sun">${symbol(start?'enter':'lock')}${start?'Vào chơi':'Tạo tài khoản'} </button>
      ${start?'<button type="button" id="createGame" class="sea">'+symbol('add')+' Tạo tài khoản</button>'+(installButton?'<div class="gateLinks">'+installButton+'</div>':''):'<button type="button" id="goBack">'+symbol('prev')+' Quay lại</button>'}
    </form></section>`;
   $('#mark').append(brand);applyGate();reveal();
   if(start){
    welcome($('.pair'));bindInstall(root);
    $('#watchFilm').onclick=()=>{if(!busy)welcomeFilm(warn)}
   }else Promise.all([import('./doll.js?v=2230c4e0cbfc'),loadPlayer()]).then(([{portrait3d},{player}])=>{if($('canvas'))portrait3d($('canvas'),draft?.hero||0,draft?.look||player().look)}).catch(()=>{});
   async function edit(){
    if(busy)return;
    busy=true;
    try{
     const {createPlayer}=await creator();
     createPlayer(root,draft,()=>screen(),u=>screen('new',u))
    }catch{warn('Không tải được phòng tạo nhân vật. Hãy thử lại.')}
    finally{busy=false}
   }
   if(!start&&draft?.name)$('#accountName').value=draft.name;
   if(start){
    const name=read('anh3.lastName','');
    $('#rememberName').checked=false;$('#accountName').value=name;
    $('#rememberName').onchange=()=>{if(!$('#rememberName').checked)remove('anh3.lastName')};
    $('#forgot').onclick=()=>recovery(api,$('#accountName').value.trim());
    $('#createGame').onclick=edit
   }
   else $('#goBack').onclick=edit;
   for(const b of root.querySelectorAll('[data-show]')){
    const input=$('#'+b.dataset.show);
    b.onclick=()=>{
     input.type=input.type==='text'?'password':'text';b.innerHTML=symbol(input.type==='text'?'hide':'show');b.title=(input.type==='text'?'Ẩn ':'Hiện ')+(b.dataset.show.endsWith('Pass')?'mật khẩu':'mã');b.setAttribute('aria-label',b.title)
    };
    input.oninput=()=>{input.value=input.value.replace(/[^0-9]/g,'').slice(0,6);$('.warn').textContent=''}
   }
   const warn=message=>{$('.warn').textContent=message};
   $('form').onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    const account=$('#accountName').value.trim();
    if(account.length<3){warn('Tên tài khoản cần ít nhất 3 ký tự.');$('#accountName').focus();return}
    const password=$('#gamePass').value;
    if(!/^\d{6}$/.test(password)){warn('Mật khẩu cần đúng 6 chữ số.');$('#gamePass').focus();return}
    if(!start&&password!==$('#repeatPass').value){warn('Hai mật khẩu chưa giống nhau.');$('#repeatPass').focus();return}
    const payload={password,account};
    if(draft){draft.heroNames={[draft.hero]:draft.name};payload.data=progressData(draft)}
    busy=true;warn('');
    const button=$('.sun'),text=button.innerHTML;button.textContent='Đang kết nối…';
    for(const b of root.querySelectorAll('button,input'))b.disabled=true;
    try{
     const r=await api(start?'load':'new',payload);
     firstVisit=!start&&!invite;loginName=account;
     if(start&&$('#rememberName').checked){
      try{await remember(account,r.session);remove('anh3.lastName')}
      catch{await forget();rememberFailed=true}
     }else if(remembered())await forget();
     const user=await activate(r);
     document.querySelector('#tools').before(brand);
     await ready;root.remove();resolve(user)
    }catch(error){
     warn(error.status?error.message:'Không kết nối được với máy chủ lưu game. Hãy thử lại.');

     button.innerHTML=text;
     for(const b of root.querySelectorAll('button,input'))b.disabled=false;
     busy=false;applyGate()
    }
   }
  }
  async function restore(){
   if(!remembered()){await firstTrailer(invite,localKey);screen();return}
   busy=true;
   // Keep the initial splash mounted while the server verifies the saved
   // session. Only mount the sign-in form if this actually fails.
   try{
    const saved=await recalled();
    session=saved.session;loginName=saved.account;
    const r=await api('latest',{rev:0});
    if(!r.data)throw Error('Missing profile');
    const user=await activate({...r,session});
    document.querySelector('#tools').before(brand);
    await ready;root.remove();resolve(user)
   }catch(e){
    if(!session||e.status===401||e.status===404)await forget();
    session='';busy=false;screen();
    $('.warn').textContent=e.status===401?'Phiên đã hết hạn. Đăng nhập lại nhé.':'Chưa thể tự đăng nhập. Bạn có thể đăng nhập lại.'
   }
  }
  restore().catch(reject)
 })
}
export function playerCloud({user,toast,panel,act,canSync=()=>true,refreshed=()=>{}}){
 const badge=document.querySelector('#cardLink');
 if(rememberFailed)toast('Máy này chưa lưu được đăng nhập. Lần sau bạn cần nhập lại mật khẩu.');
 if(offline){
  const save=()=>{try{localStorage.setItem(localKey,JSON.stringify(user));badge.textContent='✓ Trên máy'}catch{toast('Không đủ chỗ lưu trên máy.')}};
  return {save,actions:{account:()=>panel('Chơi trên máy','<p>Tiến độ lưu trên thiết bị này. Xóa dữ liệu ứng dụng sẽ xóa tiến độ.</p>'+(location.hostname==='appassets.androidplatform.net'?'':act('online','Đăng nhập online','blue primary'))+act('close','Đóng','yellow primary')),online:()=>location.assign(location.pathname)}}
 }
 const submit=progressSender(payload=>api('save',payload));
 let rejected=false,autoRecover=false,checking,storedPrefs,retry,pulling,lastPull=Date.now(),pendingPull=false,stale=false;
 function receive(payment,version){
  if(payment?.rev!==version||!mergeBattle(user,payment,rev))return false;
  if(baseline){
   const old=JSON.parse(baseline);mergeBattle(old,payment,rev);baseline=JSON.stringify(old)
  }
  rev=version;
  save();update('Đã nhận thưởng trên máy chủ');
  window.dispatchEvent(new CustomEvent('battlepaid',{detail:payment.delta}));
  return true
 }
 function reconcile(){
  if(checking)return checking;
  checking=(async()=>{
   await inFlight;
   const r=await api('receipt');
   return receive(r.receipt,r.rev)?r.receipt.delta:null
  })().finally(()=>{checking=null});
  return checking
 }
 function update(msg){
  status=msg;
  badge.textContent=conflict?'! Kiểm tra lưu':dirty?'● Chờ lưu':'✓ Đã lưu';
  badge.title='Tiến độ và tài khoản';
  const el=document.querySelector('#syncNote');if(el)el.textContent=msg
 }
 function cache(){
  try{localStorage.setItem(cacheKey,'{"rev":'+rev+',"base":'+(baseline||'null')+',"data":'+last+',"steps":'+JSON.stringify(user._steps||[])+'}')}
  catch{toast('Không thể lưu tạm trên máy.')}
 }
 function save(){
  const prefs=JSON.stringify(Object.fromEntries(deviceFields.map(k=>[k,user[k]])));
  try{if(prefs!==storedPrefs){localStorage.setItem(preferencesKey,prefs);storedPrefs=prefs}}catch{toast('Không lưu được cài đặt máy này.')}
  const data=JSON.stringify(progressData(user));if(data===last)return;
  last=data;dirty=true;
  if(conflict){cache();if(!rejected)update('Máy khác có bản mới. Chọn bản muốn giữ trước khi tiếp tục.');return}
  cache();update('Đang lưu…');clearTimeout(timer);timer=setTimeout(upload,500)
 }
 async function upload(){
  clearTimeout(timer);
  if(!dirty||conflict||expired)return;
  if(inFlight)return inFlight;
  // A timeout can occur after the conditional update succeeded. Resend the
  // exact original payload first so the server can recognise that revision.
  const snap=retry?.rev===rev?retry.snap:last,data=JSON.parse(snap),count=data.worldSeq||0;
  retry=null;
  const steps=user._steps?.slice(0,Math.max(0,user._steps.length-((user.worldSeq||0)-count)))||[];
  inFlight=submit(data,rev,steps,(i,n)=>update('Đang đồng bộ '+i+'/'+n+' thao tác…')).then(r=>{
   user._steps?.splice(0,steps.length);
   rev=r.rev;baseline=snap;dirty=last!==snap;lastPull=Date.now();
   if(dirty)cache();else remove(cacheKey);
   // The server replayed these actions under newer rules. Keep playing and
   // take its copy once this page is clean and back in the lobby.
   if(r.rebased)stale=pendingPull=true;
   update(dirty?'Đang lưu…':stale?'Đã lưu. Game vừa cập nhật, về sảnh để nhận bản mới.':'Đã lưu trên máy chủ');
   if(stale&&!dirty)setTimeout(()=>checkLatest(),0)
  }).catch(e=>{
   if(e.status===409&&receive(e.receipt,e.rev))return;
   conflict=e.status===409||e.status===422;
   if(e.status===422){rejected=true;autoRecover=true;pendingPull=true;setTimeout(()=>checkLatest(true),0)}
   if(conflict)serverRev=e.rev;
   if(e.status===409){pendingPull=true;setTimeout(()=>checkLatest(),0)}
   if(e.status===401)expired=true;
   update(e.status===422?'Đang tự động đồng bộ lại theo máy chủ…':conflict?'Máy khác đã lưu bản mới. Đang tự gộp…':e.status?e.message:'Đã lưu tạm. Đang chờ kết nối.');
   if(!e.status||e.status>=500||e.status===429){
    retry={snap,rev};timer=setTimeout(upload,16000)
   }
  }).finally(()=>{inFlight=null;if(!retry&&!conflict&&last!==snap)timer=setTimeout(upload,500)});
  return inFlight
 }
 // Re-read on resume, conflict or explicit sync. Only swap live objects in
 // the lobby, never while a game owns references into the current save.
 async function pull(force){
  if(!canSync()){pendingPull=true;update('Rời phòng và về sảnh để tự đồng bộ bản mới.');return}
  if(stale&&dirty&&!force){pendingPull=true;return}
  pendingPull=false;lastPull=Date.now();
  const at=rev;
  const r=await api('latest',{rev:force||stale?0:at});
  if(!r.data||r.rev<at||expired)return;
  const {player}=await loadPlayer();
  if(at!==rev||inFlight||checking||!canSync()||stale&&dirty&&!force){pendingPull=true;return}
  delete r.data.battleReceipt;
  const latest=progressData(player(r.data));
  const merged=force||!dirty?{data:latest,steps:[]}:
   mergeProgress(baseline&&JSON.parse(baseline),progressData(user),latest,user._steps);
  if(!merged){
   conflict=true;serverRev=r.rev;
   update('Cùng một phần tiến độ đã đổi ở hai máy. Bản trên máy này vẫn được giữ.');
   return
  }
  const recovered=autoRecover;
  if(force&&dirty){
   const pending=localStorage.getItem(cacheKey);
   if(pending)localStorage.setItem(cacheKey+'.previous',pending)
  }
  const next=player(merged.data);
  for(const k of deviceFields)if(k in user)next[k]=user[k];
  for(const k of Object.keys(user))if(!Object.hasOwn(next,k))delete user[k];
  Object.assign(user,next,{_steps:merged.steps});
  rev=r.rev;baseline=JSON.stringify(latest);last=JSON.stringify(progressData(user));
  conflict=rejected=autoRecover=stale=false;retry=null;clearTimeout(timer);
  dirty=last!==baseline||merged.steps.length>0;
  if(dirty){cache();timer=setTimeout(upload,500)}else remove(cacheKey);
  update(dirty?'Đang lưu phần vừa gộp…':'Đã đồng bộ với máy chủ');
  refreshed();toast(recovered?'Đã tự động đồng bộ lại theo máy chủ':dirty?'Đã gộp thay đổi từ hai máy':'Đã cập nhật tiến độ')
 }
 function checkLatest(force=false){
  if(pulling)return force?pulling.then(()=>{if(conflict)return checkLatest(true)}):pulling;
  if(expired||inFlight||checking||retry||!force&&rejected)return;
  pulling=pull(force).catch(e=>{
   if(e.status===401)expired=true;
   update(e.status?e.message:'Chưa kiểm tra được bản mới. Thử lại khi có mạng.')
  }).finally(()=>{pulling=null});
  return pulling
 }
 async function flush(){
  save();await inFlight;if(dirty)await upload()
 }
 function account(){
  panel('Tiến độ của bạn','<div class="cardForm"><p id="syncNote"></p><p>Tiến độ tự lưu theo tài khoản. Giữ kín mật khẩu, chỉ gửi mã phòng cho bạn bè.</p>'+
   (expired?act('reenter','Đăng nhập lại','yellow primary'):conflict?(rejected?'':act('chooseLocal','Kiểm tra và gộp lại','yellow primary'))+act('chooseRemote','Dùng tiến độ máy chủ','blue primary'):act('flush','Đồng bộ ngay','yellow primary'))+
   act('backup','Lấy mã khôi phục','light primary')+act('signout','Đăng xuất','light primary')+'</div>','account');
  update(status)
 }
 const resumeSync=()=>{if(autoRecover)checkLatest(true);else if(dirty&&!conflict)upload();else if(!conflict)checkLatest()};
 const lobbySync=()=>{if(pendingPull||autoRecover)setTimeout(()=>checkLatest(autoRecover),0);else if(!dirty&&!conflict&&Date.now()-lastPull>=15000)setTimeout(()=>checkLatest(),0)};
 window.addEventListener('online',resumeSync);
 window.addEventListener('focus',()=>{if(!document.hidden&&Date.now()-lastPull>=5000)resumeSync()});
 setInterval(()=>{
  if(!document.hidden&&!dirty&&!expired&&!conflict&&canSync()&&Date.now()-lastPull>=15000)checkLatest()
 },10000);
 document.addEventListener('close',lobbySync,true);
 window.addEventListener('pagehide',()=>{save();upload()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){save();upload()}else resumeSync()});
 update(status);if(conflict)setTimeout(account,50);if(dirty&&!conflict)timer=setTimeout(upload,650);
 return {save,reconcile,resume:lobbySync,
  async beforePayment(){
   await flush();
   if(conflict||expired)throw Object.assign(Error('Kiểm tra lưu trong Tài khoản rồi mở lại bếp.'),{status:412});
   if(dirty)throw Error('Đang chờ lưu');
   return rev
  },
  confirmPayment(next){rev=Math.max(rev,next)},
  actions:{account,backup:()=>recovery(api,loginName,true),reenter:async()=>{await forget();location.reload()},flush:async()=>{await flush();await checkLatest();account()},
  signout:async()=>{if(!expired)await flush();if(dirty&&!expired){account();toast('Chờ lưu xong trước khi thoát nhé.');return}await forget();remove('anh3.lastName');location.reload()},
  chooseLocal:async()=>{await checkLatest();if(conflict)toast('Chưa thể gộp an toàn. Bản trên máy chủ được giữ nguyên.');account()},
  chooseRemote:async()=>{
   if(!serverRev||!confirm('Dùng bản máy chủ '+serverRev+'? Bản chưa đồng bộ được lưu riêng trên máy này.'))return;
   await checkLatest(true);account()
  }
 }}
}

async function recovery(api,account,backup=false){
 const [{openRecovery}]=await Promise.all([import('./recovery.js?v=2230c4e0cbfc'),loadStyles()]);
 openRecovery(api,account,backup)
}
