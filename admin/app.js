const $=s=>document.querySelector(s);
const root=$('#root'),modal=$('#confirm');
const workflow='https://github.com/BiTi1903/game-3-anh-em/actions/workflows/admin.yml';
const game='https://biti1903.github.io/game-3-anh-em/';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const when=t=>new Date(t).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
const number=n=>Number(n||0).toLocaleString('vi-VN');
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const encoder=new TextEncoder();
const icons={
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 design:'M3 4h18v16H3z M3 9h18M10 9v11',
 play:'M6 4l14 8-14 8Z',
 shop:'M5 8h14l2 13H3L5 8Zm3 2V7a4 4 0 0 1 8 0v3',
 people:'M15 21v-2a6 6 0 0 0-12 0v2M5 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0M17 4q6 3 0 7M18 14q4 1 3 7',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',
 key:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 copy:'M8 8h12v13H8z M16 5V3H4v13h1',arrow:'M5 19 19 5M6 5h13v13',
 check:'M4 12l5 5L20 6',back:'M21 12H4l7-7m-7 7 7 7'
};
const icon=id=>`<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const logo='<div class="brand"><b>3</b> Anh Em</div>';
const art=`<svg aria-hidden="true" viewBox="0 0 440 306" class="land">
 <circle cx="279" cy="106" r="67" fill="#ffcc69"/>
 <path stroke="#fff9ce" stroke-width="3" stroke-linecap="round" d="M203 39l-4-5m55-11-2-9m99 39 7-5m-42-23 2-7M90 72v12m-6-6h12m285 33v10m-5-5h10"/>
 <path fill="#cbf4df" d="M41 133q8-15 26-12a28 28 0 0 1 54 0q20-1 25 12zm255-36q4-10 17-9a22 22 0 0 1 42 0q16-2 20 9z"/>
 <path fill="#48a994" d="M0 205q84-115 184-34t256-31v166H0z"/>
 <path fill="#9dd8a5" d="M0 223q69-7 163-40t277 36v87H0z"/>
 <path fill="#ffe4ab" d="M165 134h87v60h-87z"/><path fill="#ff885d" d="M148 139l61-48 61 48z"/><path fill="#bf5337" d="M188 194v-21a14 14 0 0 1 28 0v21z"/>
 <path fill="#155956" d="M227 152h14v16h-14zM209 114a6 6 0 1 0 0 12 6 6 0 1 0 0-12"/>
 <path fill="#fff1c9" d="M196 193q119 26 54 63t103 50h81q-230-11-129-58 59-33-95-55z"/>
 <g fill="#12685b"><path d="M70 230l31-81 30 81zm38 6 35-109 31 109zm198-10 42-116 47 116z"/></g>
 <path fill="#143f41" d="M0 178q144 115 269 128H0zm440 35q-71 12-117 93h117z"/>
 <g fill="#ffd773"><circle cx="80" cy="250" r="6"/><circle cx="61" cy="268" r="4"/><circle cx="99" cy="274" r="5"/><circle cx="375" cy="282" r="4"/><circle cx="391" cy="265" r="6"/></g></svg>`;
let pair,key,code,model,draft,tab='home',timer,busy=false,profileDirty=false;
const dirty=()=>model&&JSON.stringify(draft)!==JSON.stringify(model.settings);
function toast(text){
 const box=$('#status');box.textContent=text;box.hidden=false;clearTimeout(timer);
 timer=setTimeout(()=>box.hidden=true,5600)
}
function confirmChange(title,body,yes){
 modal.innerHTML=`<h2>${esc(title)}</h2><p>${esc(body)}</p><div class="row end"><button id="cancel">Hủy</button><button id="yes" class="primary">${esc(yes)}</button></div>`;
 return new Promise(resolve=>{
  modal.onclose=()=>resolve(modal.returnValue==='yes');
  $('#cancel').onclick=()=>modal.close('no');$('#yes').onclick=()=>modal.close('yes');
  modal.returnValue='';modal.showModal()
 })
}
async function deviceKeys(){
 // No shared passwords. A read-write transaction also serializes first use in two tabs.
 const generated=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify']);
 return new Promise((resolve,reject)=>{
  const open=indexedDB.open('anh3-admin',1);
  open.onerror=()=>reject(open.error);
  open.onupgradeneeded=()=>open.result.createObjectStore('keys');
  open.onsuccess=()=>{
   const db=open.result,tx=db.transaction('keys','readwrite'),store=tx.objectStore('keys'),get=store.get('current');
   get.onsuccess=()=>{if(!get.result)store.add(generated,'current')};
   tx.oncomplete=()=>{db.close();resolve(get.result||generated)};
   tx.onabort=()=>{db.close();reject(tx.error)}
  }
 })
}
async function api(op,data={}){
 const message=JSON.stringify({op,...data,at:Date.now()});
 const signature=hex(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},pair.privateKey,encoder.encode('3anh-admin-v1:'+message)));
 const response=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({key,message,signature}),credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});
 const info=await response.json();
 if(response.status===403){model=draft=null;profileDirty=false;gate()}
 if(!response.ok)throw Object.assign(Error(info.error||'Không thể tải dữ liệu.'),{status:response.status});
 return info
}
async function run(fn){
 if(busy)return;
 busy=true;root.inert=true;
 try{await fn()}catch(e){toast(e.message||'Mất kết nối. Vui lòng thử lại.')}
 finally{busy=false;root.inert=false}
}
const deviceBlock=()=>`<div class="device"><code id="code">${code}</code><button id="copy">${icon('copy')} Sao chép</button></div>`;
const link=`<a href="${workflow}" rel="noopener noreferrer" target="_blank">Admin devices ${icon('arrow')}</a>`;
function gate(){
 root.innerHTML=`<section class="auth"><div class="poster">${logo}<div class="caption">Không gian<br>quản trị</div>${art}</div>
 <main><span class="label">${icon('key')} Quyền truy cập</span><h1>Duyệt thiết bị</h1>
 <p>Mỗi trình duyệt cần được chủ kho GitHub duyệt một lần để quản lý game.</p>
 ${deviceBlock()}
 <ol><li>Sao chép mã của thiết bị này.</li><li>Mở ${link}, chọn <b>Run workflow</b> trên <b>main</b>.</li><li>Chọn <b>approve</b>, dán mã vào <b>device</b> và chạy. Khi GitHub báo thành công, quay lại đây.</li></ol>
 <button class="primary wide" id="retry">Kiểm tra quyền ${icon('check')}</button>
 <small>Chỉ duyệt mã trên thiết bị của bạn. Tránh dùng tab ẩn danh.</small></main></section>`
}
async function start(){
 model=await api('home');
 draft=structuredClone(model.settings);
 tab='home';shell()
}
const names={home:'Tổng quan',design:'Giao diện',play:'Trò chơi',shop:'Cửa hàng',people:'Người chơi',history:'Lịch sử',key:'Thiết bị'};
const button=(k,label)=>`<button data-tab="${k}" ${k===tab?'aria-current="page"':''}>${icon(k)}${label}</button>`;
const check=(id,title,on)=>`<label class="toggle"><input type="checkbox" ${id} ${on?'checked':''}><span>${title}</span></label>`;
function shell(){
 profileDirty=false;
 root.innerHTML=`<div class="layout"><aside>${logo}<nav>${Object.entries(names).map(([k,v])=>button(k,v)).join('')}</nav>
 <a href="${game}" target="_blank" rel="noopener">Mở game ${icon('arrow')}</a></aside>
 <main><header><div><small>QUẢN TRỊ &nbsp; / &nbsp; BẢN ${model.rev}</small><h1>${names[tab]}</h1></div>
 <div class="row" id="actions"><button id="discard">Bỏ sửa</button><button class="primary" id="publish">Xuất bản</button></div></header>
 <div id="view"></div></main></div>`;
 const render={home,design,play,shop,people,history:historyList,key:devices}[tab];
 const selected=$('nav [aria-current]');
 if(selected)selected.parentElement.scrollLeft=selected.offsetLeft-selected.parentElement.offsetLeft-28;
 window.scrollTo(0,0);sync();return render()
}
function sync(){
 $('#actions').hidden=!dirty();
 $('#actions').title='Áp dụng cấu hình chung cho web và app online';
 for(const n of document.querySelectorAll('[data-preview]'))n.textContent=draft.text[n.dataset.preview]||defaults[n.dataset.preview]
}
const fields={text:'Nội dung',theme:'Màu sảnh',registration:'Đăng ký',closed:'Chế độ chơi',labels:'Tên mục',prices:'Giá bán'};
function home(){
 const count=Object.keys(model.features).length;
 $('#view').innerHTML=`<div class="billboard"><div><span class="label">3 ANH EM</span><h2>Web &amp; Android</h2><p>Thay đổi chung có hiệu lực khi người chơi mở lại game online.</p></div>${art}</div>
 <div class="tiles">${[['people','Hồ sơ online',number(model.total)],['play','Đang mở',count-draft.closed.length+' / '+count],['shop','Giá tùy chỉnh',Object.keys(draft.prices).length]].map(([k,title,n])=>`<button data-tab="${k}">${icon(k)} ${title}<strong>${n}</strong></button>`).join('')}</div>
 <section><h2>Đăng ký tài khoản</h2>${check('id="registration"','Cho phép tạo tài khoản mới',draft.registration)}<p>Người chơi hiện có vẫn đăng nhập được khi tắt đăng ký.</p></section>
 <small>Bản máy chủ · ${esc(model.release.slice(0,12))} ${dirty()?' · Đang hiển thị bản nháp':''}</small>`
}
async function devices(){
 $('#view').innerHTML=`<section><h2>Trình duyệt hiện tại</h2>${deviceBlock()}<p>Lưu mã công khai này để thu hồi quyền nếu mất thiết bị. Xóa dữ liệu trình duyệt sẽ tạo mã mới.</p>
 <p>Chủ kho mở ${link}, chọn <b>Run workflow</b>, chọn <b>revoke</b> và nhập mã cần thu hồi.</p></section><section id="devices"><h2>Thiết bị đã duyệt</h2></section>`
 const {devices}=await api('devices');
 for(const item of devices){
  $('#devices').insertAdjacentHTML('beforeend',`<div class="line"><span>${when(item.approved)} ${item.fingerprint===code?' · Máy này':''}<code>${esc(item.fingerprint)}</code></span><button data-code="${esc(item.fingerprint)}" aria-label="Sao chép mã">${icon('copy')}</button></div>`)
 }
}
const defaults={welcome:'Chào bạn!',enter:'Vào chơi',signup:'Tạo tài khoản',notice:''};
function design(){
 const t={welcome:'Lời chào',enter:'Nút đăng nhập',signup:'Nút đăng ký',notice:'Thông báo khi vào sảnh'};
 $('#view').innerHTML=`<div class="columns"><section><h2>Màn hình vào game</h2>${Object.entries(t).map(([k,v])=>`<label>${v}<input type="text" data-text="${k}" maxlength="${model.textLimits[k]}" placeholder="${defaults[k]||'Để trống để tắt'}" value="${esc(draft.text[k])}"></label>`).join('')}
 <label>Màu sảnh<select id="theme">${Object.entries({auto:'Theo nhân vật',peach:'Đào',ocean:'Đại dương'}).map(([k,v])=>`<option value="${k}" ${draft.theme===k?'selected':''}>${v}</option>`).join('')}</select></label></section>
 <section class="sample" data-theme="${draft.theme}"><small>XEM TRƯỚC NỘI DUNG</small><h2 data-preview="welcome"></h2><b data-preview="enter"></b>${draft.registration?'<b data-preview="signup"></b>':''}<p data-preview="notice"></p></section></div>`;sync()
}
function play(){
 $('#view').innerHTML=`<p>Đổi tên trên menu hoặc tạm khóa lối vào. Trận đang chơi vẫn tiếp tục.</p><div class="grid">${Object.entries(model.features).map(([k,v])=>`<section><div class="row spread"><b>${v}</b>${check('data-mode="'+k+'"','Mở',!draft.closed.includes(k))}</div><label>Tên trên menu<input data-name="${k}" maxlength="${['fish','farm','pets','store'].includes(k)?12:22}" placeholder="${v}" value="${esc(draft.labels[k])}"></label></section>`).join('')}</div>`
}
const pageSize=20;
function pager(start,more){
 return `<div class="row spread pager"><button data-start="${start-pageSize}" ${start?'':'disabled'}>Trang trước</button><b>${1+start/pageSize}</b><button data-start="${start+pageSize}" ${more?'':'disabled'}>Trang sau</button></div>`
}
function shop(){
 $('#view').innerHTML=`<section><h2>Giá thời trang</h2><p>Đơn vị vàng. Xóa giá tùy chỉnh để dùng lại giá gốc.</p>
 <div class="filters"><input id="filter" type="search" aria-label="Tên trang phục" placeholder="Tìm trang phục"><select id="group" aria-label="Nhóm trang phục"><option value="">Tất cả nhóm</option>${Array.from(new Set(model.catalog.map(i=>i.group))).map(g=>`<option>${esc(g)}</option>`).join('')}</select></div>
 <div id="list"></div></section>`;
 $('#filter').oninput=$('#group').onchange=()=>goods(0);
 goods(0)
}
function goods(start){
 const q=$('#filter').value.toLowerCase().trim(),group=$('#group').value;
 const list=model.catalog.filter(i=>(!group||i.group===group)&&i.name.toLowerCase().includes(q));
 $('#list').innerHTML=`<p>${list.length} vật phẩm</p>`+list.slice(start,start+pageSize).map(i=>`<label class="line"><span>${esc(i.name)}<small>${esc(i.group)} · Gốc ${number(i.price)}</small></span>
 <input type="number" min="1" max="1000000" data-price="${i.key}" value="${draft.prices[i.key]??''}" placeholder="${i.price}"></label>`).join('')+pager(start,list.length>start+pageSize)
}
let query='',offset=0;
function people(){
 profileDirty=false;
 $('#view').innerHTML=`<section><form id="search" class="row"><input type="search" maxlength="30" aria-label="Tìm người chơi" value="${esc(query)}" placeholder="Tên hiển thị hoặc đúng tài khoản"><button class="primary">Tìm</button></form>
 <div id="list">Đang tải…</div></section>`;
 $('#search').onsubmit=e=>{e.preventDefault();query=$('#search input').value;run(()=>players(0))};
 return players(offset)
}
async function players(start){
 const data=await api('players',{query,offset:start});offset=start;
 $('#list').innerHTML=(data.players.map(p=>`<button class="line" data-id="${esc(p.id)}"><span>${esc(p.name)} ${p.blocked?'<em>Đã khóa</em>':''}<small>${esc(p.id.slice(0,8))} · ${when(p.updated)}</small></span><span>${number(p.coins)} vàng<small>${number(p.xp)} XP</small></span></button>`).join('')||'<p>Không có kết quả.</p>')+pager(start,data.more)
}
function editor(p){
 profileDirty=false;
 const items=model.catalog.filter(item=>item.heroes.includes(p.hero)&&!p.items.includes(item.key));
 $('#view').innerHTML=`<button id="return">${icon('back')} Danh sách</button><form id="player"><section>
 <h2>${esc(p.name)} · ${esc(p.id.slice(0,8))}</h2><p>Bản ${p.rev} · ${when(p.updated)} · ${number(p.pets)} Pet · ${number(p.fish)} cá · ${number(p.harvests)} lượt thu hoạch</p>
 <div class="grid"><label>Tên hiển thị<input name="nickname" required value="${esc(p.name)}" maxlength="14"></label>
 <label>Tặng trang phục<select name="gift"><option value="">Chọn món chưa sở hữu</option>${items.map(i=>`<option value="${i.key}">${esc(i.name)} · ${esc(i.group)}</option>`).join('')}</select></label></div>
 ${check('name="blocked"','Khóa tài khoản online',p.blocked)}</section>
 <section><h2>Tài nguyên &amp; tiến độ</h2><div class="grid">${Object.entries(p.values).map(([k,v])=>`<label>${model.resources[k]}<input type="number" name="${k}" min="0" max="${k.includes('.')?999999:99999999}" required value="${esc(v)}"></label>`).join('')}</div></section>
 <section><label>Lý do cập nhật<input name="reason" required maxlength="100" placeholder="Ghi vào lịch sử, không nhập thông tin riêng tư"></label>
 <p>Chỉnh sửa hồ sơ có hiệu lực ngay. Nên để người chơi lưu và thoát trước khi sửa.</p>
 <button class="primary">Lưu hồ sơ</button></section></form>`;
 const form=$('#player');
 form.oninput=()=>{profileDirty=true};
 form.onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(form),patch={},details=[];
  const name=data.get('nickname').trim(),reason=data.get('reason').trim();
  if(!name||!reason)return toast('Điền tên và lý do cập nhật.');
  if(name!==p.name){patch.name=name;details.push('Tên mới '+name)}
  if(data.has('blocked')!==p.blocked){patch.blocked=!p.blocked;details.push(p.blocked?'Mở khóa':'Khóa tài khoản')}
  if(data.get('gift')){patch.grant=[data.get('gift')];details.push('Tặng '+items.find(i=>i.key===patch.grant[0]).name)}
  for(const [k,v] of Object.entries(p.values)){
   const n=Number(data.get(k));
   if(n!==v){patch[k]=n;details.push(model.resources[k]+' '+number(v)+' → '+number(n))}
  }
  if(!details.length)return toast('Chưa thay đổi hồ sơ.');
  run(async()=>{
   if(!await confirmChange('Cập nhật '+p.name+'?',details.join(' · '),'Lưu ngay'))return;
   const result=await api('edit',{id:p.id,rev:p.rev,patch,reason});editor(result.player);toast('Đã lưu hồ sơ.')
  })
 }
}
async function historyList(before=Number.MAX_SAFE_INTEGER){
 const {events}=await api('history',{before});
 if(before===Number.MAX_SAFE_INTEGER)$('#view').innerHTML='<section id="list"><h2>Thay đổi gần đây</h2><button data-restore="0">Dùng cấu hình gốc</button></section>';
 $('#older')?.remove();
 $('#list').insertAdjacentHTML('beforeend',events.map(e=>`<div class="line"><span>${esc(e.summary)}<small>${when(e.at)} · Thiết bị ${esc(e.device)}</small></span>${e.target==='site'?`<button data-restore="${e.revision}">Dùng bản ${e.revision}</button>`:`<button data-id="${esc(e.target)}">${esc(e.target.slice(0,8))}</button>`}</div>`).join('')+(events.length===25?`<button id="older" data-before="${events.at(-1).seq}">Xem thêm</button>`:events.length?'':'<p>Hết lịch sử.</p>'))
}
root.addEventListener('input',e=>{
 const n=e.target,d=n.dataset;
 if(!draft||n.closest('#player'))return;
 if(n.id==='registration')draft.registration=n.checked;
 if(n.id==='theme'){$('.sample').dataset.theme=n.value;draft.theme=n.value}
 if(d.mode)draft.closed=Object.keys(model.features).filter(k=>k===d.mode?!n.checked:draft.closed.includes(k));
 for(const [key,obj] of [['text',draft.text],['name',draft.labels],['price',draft.prices]]){
  if(!d[key])continue;
  if(!n.value.trim())delete obj[d[key]];
  else obj[d[key]]=key==='price'?Number(n.value):n.value
 }
 sync()
});
async function publish(){
 const invalid=Object.entries(draft.prices).find(([,n])=>!Number.isInteger(n)||n<1||n>1000000);
 if(invalid)return toast('Giá phải từ 1 đến 1.000.000 vàng. Kiểm tra '+model.catalog.find(i=>i.key===invalid[0]).name);
 const summary=Object.keys(fields).filter(k=>JSON.stringify(draft[k])!==JSON.stringify(model.settings[k])).map(k=>fields[k]).join(', ');
 if(!await confirmChange('Xuất bản cho web và app?',summary+'. Người chơi nhận cấu hình khi mở lại game online.','Xuất bản'))return;
 const result=await api('publish',{rev:model.rev,settings:draft});
 Object.assign(model,result);draft=structuredClone(model.settings);
 await shell();toast('Đã lưu cấu hình bản '+model.rev+'.')
}
root.addEventListener('click',e=>{
 const n=e.target.closest('button');
 if(!n||n.closest('form'))return;
 run(async()=>{
  const d=n.dataset;
  if(n.id==='copy'||d.code){await navigator.clipboard.writeText(d.code||code);toast('Đã sao chép mã thiết bị.');return}
  if(n.id==='retry')return start();
  if(profileDirty&&!await confirmChange('Rời hồ sơ?','Những chỉnh sửa chưa lưu sẽ bị mất.','Rời hồ sơ'))return;
  if(n.id==='publish')return publish();
  if(n.id==='discard'&&await confirmChange('Bỏ bản nháp?','Phục hồi cấu hình đã xuất bản.','Bỏ sửa')){draft=structuredClone(model.settings);return shell()}
  if(d.tab){tab=d.tab;return shell()}
  if(d.start)return tab==='shop'?goods(+d.start):players(+d.start);
  if(n.id==='return')return people();
  if(d.id){const {player}=await api('player',{id:d.id});if(tab!=='people'){tab='people';await shell()}editor(player);return}
  if(d.before)return historyList(+d.before);
  if(d.restore&&await confirmChange('Dùng cấu hình bản '+d.restore+'?','Thay bản nháp hiện tại. Bạn có thể xem lại trước khi xuất bản.','Tạo bản nháp')){
   draft=(await api('revision',{rev:+d.restore})).settings;tab='home';return shell()
  }
 })
});
window.addEventListener('beforeunload',e=>{if(dirty()||profileDirty){e.preventDefault();e.returnValue=true}});
try{
 pair=await deviceKeys();
 key=hex(await crypto.subtle.exportKey('raw',pair.publicKey));
 code=hex(await crypto.subtle.digest('SHA-256',encoder.encode(key)));
 gate();await run(async()=>{try{await start()}catch(e){if(e.status!==403)throw e}})
}catch{
 root.innerHTML='<main><h1>Không lưu được khóa thiết bị</h1><p>Dùng HTTPS và cho phép trình duyệt lưu dữ liệu trang, rồi tải lại.</p></main>'
}
