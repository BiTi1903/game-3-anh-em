import {welcomeFilm,firstFilm} from './welcome-film.js?v=8775b02ae7a1';
import {filmShown} from './film-asset.js?v=8775b02ae7a1';
import {remember,remembered,forget,recalled} from './remember.js?v=8775b02ae7a1';
import {mergeProgress,mergePartial,rescueCopies} from './save-merge.js?v=8775b02ae7a1';
import {beforeLeaving,claimTab} from './one-tab.js?v=8775b02ae7a1';
import {followServer,serverNow} from './clock.js?v=8775b02ae7a1';
import {site,loadSettings,configRev,followConfig} from './site.js?v=8775b02ae7a1';
function mergeBattle(user,receipt,rev){
 if(!receipt||receipt.base!==rev||receipt.rev!==rev+1)return false;
 for(const k of ['xp','coins','gems','rounds','kills','wins','duelWins'])user[k]=(user[k]||0)+(receipt.delta[k]||0);
 return true
}
import {progressSender} from './activity.js?v=8775b02ae7a1';
import {deviceFields} from './preferences.js?v=8775b02ae7a1';
import {formerSettings,openSave,packSave,settingFields} from './account-settings.js?v=8775b02ae7a1';
import {installButton,bindInstall,offerInstall} from './mobile.js?v=8775b02ae7a1';
import {symbol} from './symbols.js?v=8775b02ae7a1';
// Rides along with the sign-in code, so the first screen loads no extra file.
export {dismissOutside} from './dismiss.js?v=8775b02ae7a1';
const loadPlayer=()=>import('./player.js?v=8775b02ae7a1');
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
 const [module]=await Promise.all([import('./creator.js?v=8775b02ae7a1'),loadStyles()]);
 return module
}
function welcome(root){
 for(const [n,c] of [...root.children].entries()){
  const image=new Image();
  image.onload=()=>c.getContext('2d').drawImage(image,0,0);
  image.src='art/welcome-'+n+'.webp'
 }
}
// While the player reads and types, the files of the lobby come in behind the login page.
// The browser only keeps them, nothing runs yet. The build lists them in `data-lobby`.
let ahead=null;
function fetchAhead(){
 const pack=document.querySelector('link[data-lobby]');
 if(ahead||!pack||navigator.connection?.saveData)return;
 const version=pack.dataset.game.split('?')[1];
 ahead=[pack.dataset.game,...pack.dataset.lobby.split(' ').map(file=>file+'?'+version),
  ...['art/lobby-sky.webp',matchMedia('(orientation:portrait)').matches?'art/lobby-terrace-tall.webp':'art/lobby-terrace.webp','art/stickers.webp','art/titan.woff2','art/lobby-isle-mystery.webp','art/lobby-isle-nest.webp','art/lobby-isle-guard.webp','art/nest-house.webp','art/sound/ui.bin']];
 const next=()=>{
  const file=ahead.shift();
  if(file)fetch(file,{priority:'low'}).then(r=>r.arrayBuffer()).then(next,()=>{})
 };
 for(let lane=0;lane<3;lane++)next()
}
const read=(k,def=null)=>{try{return JSON.parse(localStorage.getItem(k))??def}catch{return def}};
const remove=k=>{try{localStorage.removeItem(k)}catch{}};
export let firstVisit=false;
// Signing in lasts seven days on this device unless the player turned that off.
const keepKey='anh3.keepLogin.v1',keepNot=()=>{try{return localStorage.getItem(keepKey)==='no'}catch{return false}};
let loginName='',preferencesKey='',rememberFailed=false;
function progressData(user){
 const data=packSave(user);delete data._steps;
 // The server reattaches this clock. Its property order must not cause a
 // new local write immediately after a clean pull from another device.
 delete data.worldStart;
 for(const key of deviceFields)delete data[key];
 return data
}
let baseline,session='',rev=0,dirty=false,inFlight,timer,last='',cacheKey='',conflict=false,expired=false;
// The settings revision behind actions kept from an earlier visit.
let playedRev=null;
export function roomHeaders(op){
 return (op==='create'||op==='join'||op==='duel'||op==='pantry'||op==='plaza'||op==='roomChat'||op==='topup')?{'X-Game-Session':session}:{}
}
export const mailbox={
 list:(before,unread)=>api('inbox',{before,unread}),read:seq=>api('readMail',{seq}),badge:after=>api('mailBadge',{after})
};
async function api(op,payload={}){
 const body=JSON.stringify({op,...payload});
 const auth=['latest','receipt','save','mailBadge','inbox','readMail'].includes(op)?{'X-Game-Session':session}:{};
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
 session=r.session;rev=r.rev;
 cacheKey='anh3.d1.pending.'+profileKey();
 const pending=read(cacheKey);
 let data=r.data;
 const payment=data.battleReceipt;delete data.battleReceipt;
 baseline=JSON.stringify(progressData(player(openSave(data))));
 if(pending?.data&&pending.data.hero===data.hero){
  if(Number.isSafeInteger(pending.config))playedRev=pending.config;
  if(payment?.rev===r.rev&&mergeBattle(pending.data,payment,pending.rev))pending.rev=r.rev;
  if(pending.rev===r.rev){data=pending.data;dirty=true}
  else if(JSON.stringify(progressData(openSave(data)))===JSON.stringify(progressData(openSave(pending.data))))remove(cacheKey);
  else{
   const merged=mergeProgress(pending.base,pending.data,JSON.parse(baseline),pending.steps);
   if(merged){
    data=pending.data=merged.data;pending.steps=merged.steps;dirty=true
   }else{
    baseline=pending.base?JSON.stringify(pending.base):null;
    conflict=true;rev=pending.rev;data=pending.data;dirty=true
   }
  }
 }
 preferencesKey=cacheKey+'.device';
 const prefs=read(preferencesKey,{}),opened=openSave(data);
 last=JSON.stringify(progressData(opened));
 const u=player(opened);
 // The first visit since settings belong to the account hands over those of this device.
 if(!data.settings)Object.assign(u,formerSettings(prefs));
 u._steps=data===pending?.data?pending.steps||[]:[];
 for(const key of deviceFields)if(prefs[key]!==undefined)u[key]=prefs[key];
 return u
}
const privacyLink='<a class="privacyLink" href="privacy.html">Chính sách quyền riêng tư</a>';
// Keep the login form and any unsynced progress open while reading.
document.addEventListener('click',e=>{
 const link=e.target.closest?.('a.privacyLink');
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 const d=document.createElement('dialog');
 d.className='privacySheet';
 d.setAttribute('aria-label','Chính sách quyền riêng tư');
 d.innerHTML='<button type="button">Đóng</button><iframe title="Chính sách quyền riêng tư" src="privacy.html"></iframe>';
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>d.remove();
 document.body.append(d);d.showModal()
});
// The same for one profile on this device, whatever name it shows.
export const profileKey=()=>offline?'may':session.split('.')[0].slice(0,24);
export const offline=location.hostname==='appassets.androidplatform.net'||new URL(location.href).searchParams.has('may');
if(offline)document.body.classList.add('offline3');
const localKey='anh3.d1.local.v1';
export function resume(showForm=()=>{}){
 return new Promise((resolve,reject)=>{
  const root=document.querySelector('#gate'),brand=document.querySelector('#brand');
  const $=s=>root.querySelector(s);
  let sounds=false;
  // The sign-in form does not wait for its sounds.
  let tone=()=>{};const say=(...words)=>tone(...words);
  function reveal(){
   root.hidden=false;showForm();
   if(!sounds){sounds=true;import('./sound.js?v=8775b02ae7a1').then(({soundscape})=>{({tone}=soundscape({sound:true}))}).catch(()=>{})}
  }
  if(offline){
   offerInstall();
   const create=async()=>{
    await claimTab('may');
    const old=read(localKey);
    if(old){const {player}=await loadPlayer();root.remove();resolve(player(old));return}
    const [{createPlayer},{player}]=await Promise.all([creator(),loadPlayer()]);
    createPlayer(root,null,()=>{root.querySelector('#firstName')?.focus()},u=>{
     firstVisit=true;u.heroNames={[u.hero]:u.name};root.remove();resolve(player(u))
    },say);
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
     ${start&&filmShown?`<button type="button" id="watchFilm" title="Xem phim mở đầu" aria-label="Xem phim mở đầu Đảo Bí Ẩn" aria-haspopup="dialog">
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
      ${start?'<div class="loginOptions"><label title="Chỉ dùng trên máy riêng. Đăng xuất để xóa."><input id="rememberName" type="checkbox"> Giữ đăng nhập 7 ngày</label><button id="forgot" type="button">Quên mật khẩu?</button></div>':''}
      <p role="alert" class="warn"></p>
      <button type="submit" class="sun">${symbol(start?'enter':'lock')}${start?'Vào chơi':'Tạo tài khoản'} </button>
      ${start?'<button type="button" id="createGame" class="sea">'+symbol('add')+' Tạo tài khoản</button>'+(installButton?'<div class="gateLinks">'+installButton+'</div>':''):'<button type="button" id="goBack">'+symbol('prev')+' Quay lại</button>'}
      ${privacyLink}
    </form></section>`;
   $('#mark').append(brand);applyGate();reveal();
   if(start){
    welcome($('.pair'));bindInstall(root);setTimeout(fetchAhead,600);
    if(filmShown)$('#watchFilm').onclick=()=>{if(!busy)welcomeFilm(warn)}
   }else Promise.all([import('./doll.js?v=8775b02ae7a1'),loadPlayer()]).then(([{portrait3d},{player}])=>{if($('canvas'))portrait3d($('canvas'),draft?.hero||0,draft?.look||player().look)}).catch(()=>{});
   async function edit(){
    if(busy)return;
    busy=true;
    try{
     const {createPlayer}=await creator();
     createPlayer(root,draft,()=>screen(),u=>screen('new',u),say)
    }catch{warn('Không tải được phòng tạo nhân vật. Hãy thử lại.')}
    finally{busy=false}
   }
   if(!start&&draft?.name)$('#accountName').value=draft.name;
   if(start){
    const name=read('anh3.lastName','');
    $('#rememberName').checked=!keepNot();$('#accountName').value=name;
    $('#rememberName').onchange=()=>{
     const keep=$('#rememberName').checked;
     if(!keep)remove('anh3.lastName');
     try{keep?localStorage.removeItem(keepKey):localStorage.setItem(keepKey,'no')}catch{}
    };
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
     firstVisit=!start&&!invite;loginName=account;session=r.session;
     await claimTab(profileKey(),true);
     if(start?$('#rememberName').checked:!keepNot()){
      try{await remember(account,r.session);remove('anh3.lastName')}
      catch{await forget();rememberFailed=true}
     }else if(remembered())await forget();
     ahead=[];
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
   if(!remembered()){await firstFilm(invite,localKey);screen();offerInstall();return}
   offerInstall();
   busy=true;
   // Keep the initial splash mounted while the server verifies the saved
   // session. Only mount the sign-in form if this actually fails.
   try{
    let saved=await recalled();
    const profile=saved.session.split('.')[0];
    session=saved.session;
    await claimTab(profileKey());
    // The other tab may have renewed the session, signed out or changed account meanwhile.
    saved=await recalled();
    if(saved.session.split('.')[0]!==profile){location.reload();return}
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
export function playerCloud({user,toast,panel,act,canSync=()=>true,refreshed=()=>{},onKick=()=>{}}){
 const badge=document.querySelector('#cardLink');
 if(rememberFailed)toast('Máy này chưa lưu được đăng nhập. Lần sau bạn cần nhập lại mật khẩu.');
 if(offline){
  let moved=false;
  const save=()=>{if(moved)return false;try{localStorage.setItem(localKey,JSON.stringify(user));badge.textContent='✓ Trên máy';return true}catch{toast('Không đủ chỗ lưu trên máy.');return false}};
  beforeLeaving(stolen=>{if(!stolen)save();moved=true});
  return {save,actions:{account:()=>panel('Chơi trên máy','<p>Tiến độ lưu trên thiết bị này. Xóa dữ liệu ứng dụng sẽ xóa tiến độ.</p>'+privacyLink+(location.hostname==='appassets.androidplatform.net'?'':act('online','Đăng nhập online','blue primary'))+act('close','Đóng','yellow primary')),online:()=>location.assign(location.pathname)}}
 }
 const submit=progressSender(payload=>api('save',{...payload,config:playedRev??configRev()}));
 const idle=()=>!dirty&&!inFlight&&!user._steps?.length;
 const newer=r=>followConfig(r.config,idle);
 let autoRecover=false,recoverTimer=0,pause=300,checking,storedPrefs,retry,pulling,lastPull=Date.now(),pendingPull=false,stale=false,leaving='',moving=false;
 // Nothing is saved from here on, so this window stays in front of the game until
 // the player signs in again. It is a dialog of its own: the shared window can be
 // closed, or replaced by whatever opens next.
 function signedOut(){
  const d=document.createElement('dialog');
  d.id='signedOut';d.className='gameWindow';d.dataset.hold='';d.setAttribute('aria-labelledby','signedOutTitle');
  d.innerHTML='<div class="modal-head"><h2 id="signedOutTitle">Phiên đăng nhập đã kết thúc</h2></div><div class="body cardForm"><p>Tài khoản này vừa được mở trên máy khác, hoặc phiên đăng nhập đã hết hạn. Máy này đã ngừng lưu, bạn đăng nhập lại để chơi tiếp nhé.</p>'+act('reenter','Đăng nhập lại','yellow primary')+'</div>';
  d.addEventListener('cancel',e=>e.preventDefault());
  // A browser may close it anyway when Esc or Back comes twice in a row.
  d.addEventListener('close',()=>d.showModal());
  document.body.append(d);d.showModal();
  // A result or a notice that opens later goes behind it.
  new MutationObserver(list=>{if(list.some(({target})=>target!==d&&target.open))d.close()}).observe(document,{subtree:true,attributes:true,attributeFilter:['open']})
 }
 function onExpired(){
  if(expired)return;
  expired=true;
  clearTimeout(timer);clearTimeout(recoverTimer);
  // While moving to another tab, the kept sign-in already belongs to that tab.
  if(!moving)forget().catch(()=>{});
  // Keep unsaved local edits so signing back in can resume and merge them.
  if(dirty)cache();else remove(cacheKey);
  onKick();
  update();
  if(!moving)signedOut()
 }
 // Another tab of this browser takes the game over. Send what is left, then never touch
 // the save again: from here on the copy on this device belongs to the other tab.
 beforeLeaving(async stolen=>{
  moving=true;
  if(!stolen&&!expired){
   await Promise.race([flush().catch(()=>{}),new Promise(done=>setTimeout(done,2500))]);
   if(!expired){save();if(dirty)cache(true)}
  }
  expired=true;clearTimeout(timer);clearTimeout(recoverTimer)
 });
 function receive(payment,version){
  if(payment?.rev!==version||!mergeBattle(user,payment,rev))return false;
  if(baseline){
   const old=JSON.parse(baseline);mergeBattle(old,payment,rev);baseline=JSON.stringify(old)
  }
  rev=version;
  save();update();
  // A gift from the owner arrives the same way as the pay of a match.
  const [from]=(payment.match||'').split(':');
  window.dispatchEvent(new CustomEvent({admin:'giftpaid',gift:'giftpaid',topup:'topuppaid'}[from]||'battlepaid',{detail:payment.delta}));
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
 // Saving happens on its own, so nobody is told about it. The account button and
 // its window only speak up when this device cannot reach the server.
 let trouble='',stored='';
 function update(problem=''){
  trouble=problem;
  badge.textContent=expired?'! Đăng nhập lại':problem?dirty?'! Chưa lưu được':'! Mất kết nối':'Tài khoản';
  badge.dataset.sync=expired?'expired':problem?'waiting':dirty?'saving':'saved';
  // The account itself is in Cài đặt. Here it only speaks up about trouble.
  badge.hidden=!expired&&!problem;
  const el=document.querySelector('#syncNote');
  if(el){el.textContent=problem;el.hidden=!problem}
 }
 // `stored` is the progress this device has written down. A write that failed
 // empties it, so that the same progress is written again at the next chance.
 function cache(quiet){
  try{localStorage.setItem(cacheKey,'{"rev":'+rev+',"base":'+(baseline||'null')+',"data":'+last+',"steps":'+JSON.stringify(user._steps||[])+',"config":'+(playedRev??configRev())+'}');stored=last;return true}
  catch{stored='';if(!quiet)toast('Không thể lưu tạm trên máy.');return false}
 }
 // Nothing is lost if the game closes now: the server or this device has it.
 const safe=()=>!dirty||stored===last;
 // Tell a screen that shows a warning that its change is safe after all.
 const settled=()=>window.dispatchEvent(new Event('progresskept'));
 // Every save is on this device before it returns. `wait` is how long the server
 // may wait for it, so that a run of small changes goes up once. The answer says
 // whether the latest progress is safe, also when nothing changed since the last
 // call. Trying again writes the same copy and sends nothing twice.
 function save(wait=300){
  if(expired)return false;
  const prefs=JSON.stringify(Object.fromEntries(deviceFields.map(k=>[k,user[k]])));
  try{if(prefs!==storedPrefs){localStorage.setItem(preferencesKey,prefs);storedPrefs=prefs}}catch{toast('Không lưu được cài đặt máy này.')}
  const data=JSON.stringify(progressData(user));
  if(data===last){
   if(safe())return true;
   if(!cache(true))return false;
   settled();return true
  }
  last=data;dirty=true;pause=wait;
  const kept=cache();update(trouble);clearTimeout(timer);timer=setTimeout(upload,pause);return kept
 }
 async function upload(){
  clearTimeout(timer);
  if(!dirty||expired||autoRecover)return;
  if(inFlight)return inFlight;
  // A timeout can occur after the conditional update succeeded. Resend the
  // exact original payload first so the server can recognise that revision.
  const snap=retry?.rev===rev?retry.snap:last,data=JSON.parse(snap),count=data.worldSeq||0;
  retry=null;
  const steps=user._steps?.slice(0,Math.max(0,user._steps.length-((user.worldSeq||0)-count)))||[];
  inFlight=submit(data,rev,steps,()=>{}).then(r=>{
   if(moving&&expired)return;
   user._steps?.splice(0,steps.length);
   rev=r.rev;baseline=snap;dirty=last!==snap;lastPull=Date.now();
   const warned=!stored;
   if(dirty)cache();else{remove(cacheKey);playedRev=null}
   if(warned&&safe())settled();
   newer(r);
   // The server replayed these actions under newer rules. Keep playing and
   // take its copy once this page is clean and back in the lobby.
   if(r.rebased)stale=pendingPull=true;
   update();
   if(stale&&!dirty)setTimeout(()=>checkLatest(),0)
  }).catch(e=>{
   if(moving&&expired)return;
   if(e.status===401){onExpired();return}
   if(e.status===409&&receive(e.receipt,e.rev))return;
   if(e.status===409){
    pendingPull=true;
    setTimeout(()=>checkLatest(),0);
    return
   }
   if(e.status===422){
    autoRecover=true;pendingPull=true;
    setTimeout(()=>checkLatest(true),0);
    return
   }
   // Space may have been freed while the network is still away.
   if(!safe()&&cache(true))settled();
   update(e.status?e.message:'Mạng chậm. Game đang tự kết nối lại, bạn cứ chơi tiếp.');
   if(!e.status||e.status>=500||e.status===429){
    retry={snap,rev};timer=setTimeout(upload,8000)
   }
  }).finally(()=>{inFlight=null;if(!retry&&!autoRecover&&!expired&&last!==snap){clearTimeout(timer);timer=setTimeout(upload,pause)}});
  return inFlight
 }
 // Re-read on resume, conflict or explicit sync. Only swap live objects in
 // the lobby, never while a game owns references into the current save.
 async function pull(force){
  if(expired)return;
  if(!canSync()){pendingPull=true;return}
  if(stale&&dirty&&!force){pendingPull=true;return}
  clearTimeout(recoverTimer);
  pendingPull=false;lastPull=Date.now();
  const at=rev;
  const r=await api('latest',{rev:force||stale?0:at});
  newer(r);update();
  if(!r.data||r.rev<at||expired){if(force){autoRecover=false;if(dirty)timer=setTimeout(upload,300)}return}
  const {player}=await loadPlayer();
  if(at!==rev||expired||inFlight||checking||!canSync()||stale&&dirty&&!force){pendingPull=true;return}
  delete r.data.battleReceipt;
  const latest=progressData(player(openSave(r.data)));
  const base=baseline&&JSON.parse(baseline),local=progressData(user);
  const exact=!force&&dirty?mergeProgress(base,local,latest,user._steps):null;
  const partial=!force&&dirty&&!exact?mergePartial(base,local,latest,user._steps):null;
  const merged=force||!dirty?{data:latest,steps:[],dropped:force&&dirty}:
   exact?{...exact,dropped:false}:partial||{data:latest,steps:[],dropped:true};
  const dropped=!!merged.dropped;
  if(dropped&&dirty){
   const pending=localStorage.getItem(cacheKey);
   try{if(pending)localStorage.setItem(cacheKey+'.previous',pending.slice(0,-1)+',"at":'+serverNow()+'}')}catch{}
  }
  const next=player(openSave(merged.data));
  for(const k of [...deviceFields,...(merged.data.settings?[]:settingFields)])if(k in user)next[k]=user[k];
  for(const k of Object.keys(user))if(!Object.hasOwn(next,k))delete user[k];
  Object.assign(user,next,{_steps:merged.steps});
  rev=r.rev;baseline=JSON.stringify(latest);last=JSON.stringify(progressData(user));
  conflict=autoRecover=stale=false;retry=null;clearTimeout(timer);
  dirty=last!==baseline||merged.steps.length>0;
  if(dirty){cache();timer=setTimeout(upload,300)}else remove(cacheKey);
  update();
  refreshed();if(dropped)toast('Bản lưu lệch với máy chủ nên đã lấy bản trên máy chủ. Vào Cài đặt, mở Tài khoản nếu muốn thử lấy lại phần thiếu.')
 }
 function checkLatest(force=false){
  if(pulling)return force?pulling.then(()=>{if(autoRecover)return checkLatest(true)}):pulling;
  if(expired||inFlight||checking||retry)return;
  pulling=pull(force).catch(e=>{
   if(e.status===401){onExpired();return}
   update(e.status?e.message:'Chưa kết nối được máy chủ. Sẽ tự thử lại khi có mạng.');
   if(autoRecover){clearTimeout(recoverTimer);recoverTimer=setTimeout(()=>checkLatest(true),8000)}
  }).finally(()=>{pulling=null});
  return pulling
 }
 async function flush(){
  if(expired)return;
  save();await inFlight;if(dirty&&!expired)await upload()
 }
 // Offer the copy the server did not take, whole at first and then without the
 // part that may have been refused. The server still checks every one of them.
 async function rescue(){
  const key=cacheKey+'.previous',backup=read(key);
  if(!backup||expired)return;
  await flush();
  if(!idle()||autoRecover||pulling||!canSync()){toast('Đang lưu tiến độ mới. Đợi một chút rồi thử lại nhé.');return}
  const button=document.querySelector('[data-act=rescue]');if(button)button.disabled=true;
  try{
   const {player}=await loadPlayer(),r=await api('latest',{rev:0});
   if(!r.data||r.rev!==rev||!idle()){toast('Tiến độ vừa thay đổi. Bấm thử lại nhé.');return}
   delete r.data.battleReceipt;
   const send=progressSender(payload=>api('save',{...payload,config:backup.config??configRev()}));
   const copies=rescueCopies(backup,progressData(player(openSave(r.data))));
   let taken=false;
   for(const copy of copies){
    try{await send(copy.data,rev,copy.steps,()=>{});taken=true;break}
    catch(e){if(e.status!==422)throw e}
   }
   if(taken||!copies.length)remove(key);
   if(taken){await checkLatest(true);toast('Đã lấy lại phần tiến độ còn dùng được.')}
   else toast(copies.length?'Máy chủ vẫn không nhận bản này. Tiến độ hiện tại giữ nguyên.':'Bản cũ không còn gì khác với tiến độ hiện tại.');
   account()
  }catch(e){
   if(e.status===401)onExpired();
   else{toast(e.status?e.message:'Chưa kết nối được máy chủ. Thử lại sau nhé.');checkLatest(true)}
  }finally{if(button?.isConnected)button.disabled=false}
 }
 function account(){
  const kept=!expired&&read(cacheKey+'.previous');
  panel('Tài khoản','<div class="cardForm"><p id="syncNote" role="status" hidden></p>'+
   (kept?.data?'<p>Máy này còn giữ một bản tiến độ chưa lưu được'+(kept.at?' lúc '+new Date(kept.at).toLocaleTimeString('vi-VN',{hour:'2-digit',minute:'2-digit'})+' ngày '+new Date(kept.at).toLocaleDateString('vi-VN',{day:'numeric',month:'numeric'}).replace('-','/'):'')+'.</p>'+act('rescue','Thử lấy lại','light primary'):'')+'<p>Mỗi tài khoản chỉ chơi trên một thiết bị cùng lúc. Nhớ mật khẩu để vào lại sau khi đăng xuất.</p>'+
   (expired?act('reenter','Đăng nhập lại','yellow primary'):'')+
   act('signout','Đăng xuất','light primary')+privacyLink+'</div>','account');
  update(trouble)
 }
 const resumeSync=()=>{if(expired)return;if(autoRecover)checkLatest(true);else if(dirty)upload();else checkLatest()};
 const lobbySync=()=>{if(expired)return;if(pendingPull||autoRecover)setTimeout(()=>checkLatest(autoRecover),0);else if(!dirty&&Date.now()-lastPull>=15000)setTimeout(()=>checkLatest(),0)};
 window.addEventListener('online',resumeSync);
 window.addEventListener('focus',()=>{if(!document.hidden&&Date.now()-lastPull>=5000)resumeSync()});
 setInterval(()=>{
  if(!document.hidden&&!dirty&&!expired&&canSync()&&Date.now()-lastPull>=15000)checkLatest()
 },10000);
 document.addEventListener('close',lobbySync,true);
 window.addEventListener('pagehide',()=>{save();upload()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){save();upload()}else resumeSync()});
 update();if(conflict){autoRecover=true;setTimeout(()=>checkLatest(true),50)}else if(dirty)timer=setTimeout(upload,400);else save();
 return {save,reconcile,onExpired,resume:lobbySync,
  // What was just bought: from its receipt, or with the whole save once home.
  received:async()=>await reconcile()||checkLatest(),
  async beforePayment(){
   await flush();
   if(expired)throw Object.assign(Error('Phiên đăng nhập đã kết thúc. Hãy đăng nhập lại.'),{status:401});
   if(dirty)throw Error('Đang tự động lưu…');
   return rev
  },
  confirmPayment(next){rev=Math.max(rev,next)},
  actions:{account,rescue,reenter:async()=>{await forget();location.reload()},
  signout:async()=>{
   if(!expired)await flush();
   // The last change is nowhere but on this page. Ask once before it goes.
   if(!expired&&!safe()&&leaving!==last){leaving=last;toast('Tiến độ mới nhất chưa lưu được. Bấm Đăng xuất lần nữa để bỏ phần đó.');return}
   await forget();remove('anh3.lastName');location.reload()}
 }}
}

async function recovery(api,account){
 const [{openRecovery}]=await Promise.all([import('./recovery.js?v=8775b02ae7a1'),loadStyles()]);
 openRecovery(api,account)
}
