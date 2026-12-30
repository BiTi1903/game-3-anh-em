import {islet} from './brand.js';
import {lookVars} from '../public/look.js';
import {messages} from './messages.js';
import {reports} from './reports.js';
const $=s=>document.querySelector(s);
const root=$('#root'),modal=$('#confirm');
const workflow='https://github.com/BiTi1903/game-3-anh-em/actions/workflows/admin.yml';
const game='https://biti1903.github.io/dao-bi-an/';
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const when=t=>new Date(t).toLocaleString('vi-VN',{dateStyle:'short',timeStyle:'short'});
const number=n=>Number(n||0).toLocaleString('vi-VN');
const hex=b=>Array.from(new Uint8Array(b),v=>v.toString(16).padStart(2,'0')).join('');
const encoder=new TextEncoder();
const icons={
 reports:'M5 21V4h14l-3 5 3 5H5',
 mail:'M3 5h18v14H3z M3 6l9 7 9-7',menu:'M3 5h18M3 12h18M3 19h18',close:'M5 5l14 14M19 5 5 19',
 reload:'M3 11a9 9 0 1 1 2 7M3 5v6h6',next:'m9 5 7 7-7 7',
 backup:'M3 7h18v14H3zM2 3h20v4H2z M9 12h6',
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 numbers:'M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 guard:'M12 21V10M12 12Q4 12 4 4q8 0 8 8Zm0 2q8 0 8-8-8 0-8 8ZM5 21h14',
 design:'M3 4h18v16H3z M3 9h18M10 9v11',
 play:'M6 4l14 8-14 8Z',
 shop:'M5 8h14l2 13H3L5 8Zm3 2V7a4 4 0 0 1 8 0v3',
 topup:'M3 6h18v13H3z M3 10h18 M7 15h4',
 people:'M15 21v-2a6 6 0 0 0-12 0v2M5 7a4 4 0 1 1 8 0 4 4 0 1 1-8 0M17 4q6 3 0 7M18 14q4 1 3 7',
 history:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v6l4 2',
 stats:'M4 20h16M6 20v-7h3v7m2 0V5h3v15m2 0v-9h3v9',
 key:'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3M12 14v3',
 copy:'M8 8h12v13H8z M16 5V3H4v13h1',arrow:'M5 19 19 5M6 5h13v13',
 check:'M4 12l5 5L20 6',search:'M4 11a7 7 0 1 0 14 0 7 7 0 1 0-14 0M16 16l5 5',back:'M21 12H4l7-7m-7 7 7 7'
};
const picture=(src,cls='')=>src?`<img src="${src}" alt="" class="pic ${cls}">`:'';
const icon=id=>`<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${icons[id]}"/></svg>`;
const logo='<div class="brand"><i aria-hidden="true"></i><div>Đảo Bí Ẩn<small>Quản trị game</small></div></div>';
const post=messages({$,api,run,toast,esc,when,confirmChange});
const desk=reports({$,api,run,toast,esc,when,counted:n=>{model.reports+=n}});
let pair,key,code,model,draft,tab='home',timer,busy=false,profileDirty=false;
const fold=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d').trim();
const dirty=()=>model&&differences(model.settings,draft).length>0;
const themeNames={auto:'Theo nhân vật',peach:'Đào',ocean:'Đại dương'};
// The shared colours: a ready-made set by name, or four colours of the owner.
const lookOf=v=>v?.id==='custom'?v:model.looks[v?.id]||model.looks.galaxy;
const lookKey=v=>v?.id==='custom'?JSON.stringify([v.bar,v.end,v.soft,v.go,v.stars]):v?.id||'galaxy';
const lookTitle=v=>v?.id==='custom'?'Tự chọn ('+[v.bar,v.end,v.soft,v.go].join(' ')+(v.stars?', có sao':'')+')':lookOf(v).name;
const textNames={welcome:'Lời chào',enter:'Nút đăng nhập',signup:'Nút đăng ký',notice:'Hộp thoại khi vào sảnh',help:'Cách liên hệ khi quên mật khẩu'};
const keys=(a,b)=>new Set([...Object.keys(a),...Object.keys(b)]);
function differences(base,next){
 const rows=[];
 function add(section,key,title,before,after,display=v=>v||'Mặc định'){
  if(before!==after)rows.push({section,key,title,before,after,old:display(before),value:display(after)})
 }
 add('theme',null,'Màu màn hình chào',base.theme,next.theme,v=>themeNames[v]);
 if(lookKey(base.colors)!==lookKey(next.colors))rows.push({section:'colors',key:null,title:'Màu giao diện chung',before:base.colors,after:next.colors,old:lookTitle(base.colors),value:lookTitle(next.colors)});
 add('registration',null,'Đăng ký',base.registration,next.registration,v=>v?'Cho phép':'Tạm dừng');
 for(const [k,title] of Object.entries(model.features)){
  add('closed',k,title,base.closed.includes(k),next.closed.includes(k),v=>v?'Đóng':'Mở');
  add('labels',k,'Tên mục · '+title,base.labels[k],next.labels[k],v=>v||title)
 }
 for(const k of keys(base.text,next.text))add('text',k,textNames[k],base.text[k],next.text[k],v=>v||defaults[k]||'Tắt');
 for(const k of keys(base.prices,next.prices)){
  const item=model.byKey.get(k);
  add('prices',k,item?item.name+' · '+item.group:k,base.prices[k],next.prices[k],v=>number(v??item?.price)+' vàng'+(v==null?' (gốc)':''))
 }
 const mine=base.numbers||{},other=next.numbers||{};
 for(const k of keys(mine,other)){
  const f=model.fields.get(k);
  if(f)add('numbers',k,numberTitle(f),mine[k]??f.base,other[k]??f.base,v=>showNumber(f,v))
 }
 return rows
}
function setModel(info){
 model=info;
 model.fields=new Map(model.numbers.flatMap(g=>g.fields.map(f=>[f.id,Object.assign(f,{group:g})])));
 model.byKey=new Map(model.catalog.map(item=>[item.key,item]))
}
function review(rows){
 return rows.length?'<div class="changes">'+rows.map(r=>`<div><strong>${esc(r.title)}</strong><del>${esc(r.old)}</del><span aria-hidden="true"> → </span><ins>${esc(r.value)}</ins></div>`).join('')+'</div>':''
}
function toast(text){
 const box=$('#status');box.textContent=text;box.hidden=false;clearTimeout(timer);
 timer=setTimeout(()=>box.hidden=true,5600)
}
function confirmChange(title,body,yes,rows=[]){
 modal.innerHTML=`<h2 id="confirmTitle">${esc(title)}</h2><p>${esc(body)}</p>${review(rows)}<div class="row end"><button id="cancel">Hủy</button><button id="yes" class="primary">${esc(yes)}</button></div>`;
 return new Promise(resolve=>{
  modal.onclose=()=>resolve(modal.returnValue==='yes');
  $('#cancel').onclick=()=>modal.close('no');$('#yes').onclick=()=>modal.close('yes');
  modal.returnValue='';modal.showModal();modal.scrollTop=0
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
 const info=await response.json().catch(()=>({}));
 if(response.ok&&!Object.keys(info).length)throw Error('Phản hồi không hợp lệ. Hãy kiểm tra lịch sử trước khi thử lại.');
 if(response.status===403){
  model=draft=lastPlayer=null;profileDirty=false;post.forget();
  query=productQuery=category=numberQuery='';numberGroup='';changedOnly=false;accountStatus=historyScope='all';customOnly=false;
  offset=shopStart=listTop=0;modal.replaceChildren();gate()
 }
 if(!response.ok)throw Object.assign(Error(info.error||'Không thể tải dữ liệu.'),{status:response.status});
 return info
}
async function run(fn){
 if(busy)return;
 busy=true;root.inert=true;root.setAttribute('aria-busy','true');
 try{await fn()}catch(e){
  toast(e.name==='TimeoutError'||e instanceof TypeError?'Chưa nhận được phản hồi. Kiểm tra kết nối và lịch sử trước khi thử lại.':e.message||'Không tải được dữ liệu.');
  if($('#view')&&!$('#view').childElementCount)$('#view').innerHTML=`<button data-tab="${tab}">Thử lại</button>`;
  if($('#list')?.textContent==='Đang tải…')$('#list').innerHTML='<button data-tab="people">Thử lại</button>'
 }
 finally{busy=false;root.inert=false;root.removeAttribute('aria-busy')}
}
const deviceBlock=()=>`<div class="device"><code id="code">${code}</code><button id="copy">${icon('copy')} Sao chép</button></div>`;
const link=`<a href="${workflow}" rel="noopener noreferrer" target="_blank">Admin devices ${icon('arrow')}</a>`;
function gate(){
 root.innerHTML=`<section class="auth"><div class="poster">${logo}<div class="caption">Đảo Bí Ẩn</div><div class="land"></div></div>
 <main><span class="label">${icon('key')} Quyền truy cập</span><h1>Duyệt thiết bị</h1>
 <p>Chủ kho GitHub duyệt một lần cho mỗi trình duyệt.</p>
 ${deviceBlock()}
 <ol><li>Sao chép mã thiết bị phía trên.</li><li>Mở ${link}, chọn <b>Run workflow</b> trên <b>main</b>.</li><li>Chọn <b>approve</b>, dán mã vào <b>device</b> và chạy. Khi GitHub báo thành công, quay lại đây.</li></ol>
 <button class="primary wide" id="retry">Kiểm tra quyền ${icon('check')}</button>
 <small>Chỉ duyệt mã trên thiết bị của bạn. Tránh dùng tab ẩn danh.</small></main></section>`
}
async function start(){
 setModel(await api('home'));
 draft=structuredClone(model.settings);draft.numbers??={};
 tab='home';shell()
}
const names={home:'Tổng quan',stats:'Thống kê',people:'Người chơi',mail:'Thư & thông báo',reports:'Báo cáo',topup:'Nạp tiền',numbers:'Thông số',guard:'Vườn Hộ Vệ',shop:'Trang phục',play:'Mục chơi',design:'Giao diện',history:'Lịch sử',key:'Thiết bị'};
const headings={home:'Điều hành',numbers:'Cấu hình game',history:'Hệ thống'};
const drawer=open=>{
 const frame=$('.layout');if(!frame)return;
 frame.classList.toggle('navOpen',open);
 $('#menuToggle').setAttribute('aria-expanded',String(open));
 if(open)$('nav [aria-current]')?.focus()
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.navOpen')){drawer(false);$('#menuToggle').focus()}
});

// The header wraps on narrow screens, so what sticks below it follows its real height.
const headSize=new ResizeObserver(([e])=>document.documentElement.style.setProperty('--head',Math.floor(e.target.getBoundingClientRect().height)+'px'));
const button=(k,label)=>`<button data-tab="${k}" ${k===tab?'aria-current="page"':''}>${icon(k)}${label}</button>`;
const check=(id,title,on)=>`<label class="toggle"><input type="checkbox" ${id} ${on?'checked':''}><span>${title}</span></label>`;
function shell(showPage=true){
 profileDirty=false;
 root.innerHTML=`<div class="layout"><aside id="sideBar">${logo}<nav aria-label="Khu vực quản trị">${Object.entries(names).map(([k,v])=>(headings[k]?'<small>'+headings[k]+'</small>':'')+button(k,v)).join('')}</nav>
 <a href="${game}" target="_blank" rel="noopener">Mở game ${icon('arrow')}</a></aside>
 <button class="shade" id="closeMenu" aria-label="Đóng menu" tabindex="-1"></button>
 <main><header><button id="menuToggle" aria-controls="sideBar" aria-expanded="false" aria-label="Menu quản trị">${icon('menu')}</button>
 <div class="heading"><h1>${names[tab]}</h1><small>Bản ${model.rev}<span id="dirty"></span></small></div>
 <div class="row" id="actions"><button id="discard">Bỏ sửa</button><button class="primary" id="publish">${icon('check')} Xuất bản</button></div>
 <button id="reload" aria-label="Làm mới tổng quan" title="Làm mới" ${tab==='home'?'':'hidden'}>${icon('reload')}<span>Làm mới</span></button></header>
 <div id="view"></div></main></div>`;
 headSize.disconnect();headSize.observe($('header'));
 const render={home,numbers,guard,design,play,shop,people,mail:()=>post.show(),reports:()=>desk.show(),topup,stats,history:historyList,key:devices}[tab];
 $('#status').hidden=true;
 window.scrollTo(0,0);sync();
 if(showPage)return render()
}
function sync(){
 const changes=differences(model.settings,draft).length;
 $('#actions').hidden=!changes||!!$('#player')||tab==='mail';
 $('#reload').hidden=!!changes||tab!=='home';
 if(tab==='shop'&&$('#itemCount'))countShop();
 $('#dirty').textContent=changes?', '+changes+' thay đổi chưa xuất bản':'';
 $('#actions').title='Áp dụng cấu hình chung cho web và app online';
 for(const n of document.querySelectorAll('[data-preview]'))n.textContent=draft.text[n.dataset.preview]||defaults[n.dataset.preview]
}

const changedIn=list=>list.reduce((n,g)=>n+g.fields.filter(f=>f.id in draft.numbers).length,0);
function home(){
 const count=Object.keys(model.features).length;
 const metric=(kind,label,value,act)=>`<button class="metric" ${act}><i>${icon(kind)}</i><span>${label}<strong>${value}</strong></span>${icon('next')}</button>`;
 $('#view').innerHTML=`<div class="metrics">
 ${metric('people','Người chơi',number(model.total),'data-tab="people"')}
 ${metric('key','Đã khóa',number(model.locked),'id="lockedList"')}
 ${metric('play','Mục đang mở',count-draft.closed.length+' / '+count,'data-tab="play"')}
 ${metric('shop','Món đổi giá',number(Object.keys(draft.prices).length),'data-tab="shop"')}</div>
 <div class="sea"><div class="skyArt"></div><form id="find" role="search">
 <label for="findNumber">Tra cứu thông số</label>
 <div class="searchBox">${icon('search')}<input id="findNumber" type="search" placeholder="Giá nâng bể, thời gian ấp…" autocomplete="off"><button class="primary">Tìm</button></div></form></div>
 <div class="homeGrid"><section><h2>Cấu hình theo khu vực</h2>
 <div class="isles">${Object.entries(model.areas).map(([k,title])=>{
  const list=model.numbers.filter(g=>g.area===k),moved=changedIn(list);
  return `<button data-area="${k}">${islet(k)}<span><b>${title}</b><small>${moved?moved+' số đã đổi':number(list.reduce((n,g)=>n+g.fields.length,0))+' thông số'}</small></span></button>`
 }).join('')}<button data-tab="guard"><i class="islet art-games"></i><span><b>Vườn Hộ Vệ</b><small>Chỉnh và thử màn</small></span></button></div></section>
 <div><section class="quick"><h2>Thao tác nhanh</h2>
 ${[['people','Tra cứu hồ sơ'],['reports','Báo cáo người chơi'+(model.reports?' ('+number(model.reports)+')':'')],['mail','Gửi thư, thông báo'],['history','Lịch sử và khôi phục']].map(([k,v])=>`<button class="line" data-tab="${k}">${icon(k)}${v}${icon('next')}</button>`).join('')}</section>
 <section class="overview"><h2>Truy cập</h2>${check('id="registration"','Cho phép đăng ký mới',draft.registration)}
 <button class="line" data-tab="key">Thiết bị đã duyệt <strong>${number(model.devices)}</strong></button></section></div></div>
 <small class="release">${model.published?'Xuất bản lúc '+when(model.published):'Cấu hình gốc'} · Máy chủ ${esc(model.release.slice(0,12))}</small>`;
 $('#find').onsubmit=e=>{e.preventDefault();numberQuery=$('#findNumber').value.trim();changedOnly=false;tab='numbers';shell()}
}

// ---- Every number of the game. The server sends the groups, the limits and
// the original values. The draft keeps only what differs from the original.
let numberArea='garden',numberGroup='',numberQuery='',changedOnly=false;
const stored={ms:1,s:1000,m:60000,h:3600000};
const timeUnits=[['giây',1000],['phút',60000],['giờ',3600000],['ngày',86400000]];
const shownUnit=new Map();
const decimal=n=>Number(n).toLocaleString('vi-VN',{maximumFractionDigits:4});
const valueOf=f=>Object.hasOwn(draft.numbers,f.id)?draft.numbers[f.id]:f.base;
const numberTitle=f=>f.group.title+': '+(f.row?f.row+', ':'')+f.label.replace(' · ',' ').toLowerCase();
function unitFor(f){
 if(!shownUnit.has(f.id)){
  const ms=valueOf(f)*stored[f.time];
  shownUnit.set(f.id,ms?(timeUnits.findLast(([,size])=>ms>=size&&ms%size===0)||timeUnits[0])[1]:1000)
 }
 return shownUnit.get(f.id)
}
function duration(ms){
 const parts=[];
 for(const [name,size] of timeUnits.toReversed()){
  const n=size===1000?Math.round(ms/10)/100:Math.floor(ms/size);
  if(n){parts.push(decimal(n)+' '+name);ms-=n*size}
 }
 return parts.slice(0,3).join(' ')||'0 giây'
}
function showNumber(f,v){
 if(!Number.isFinite(v))return 'Chưa hợp lệ';
 const text=f.flags?f.flags.filter((_,i)=>Math.floor(v/2**i)%2).join(', ')||f.none:f.choices?f.choices[v]??v:f.time?duration(v*stored[f.time]):decimal(v)+(f.unit?(f.unit[0]==='%'?'':' ')+f.unit:'');
 return text+(v===f.base?' (gốc)':'')
}
function numberProblem(f){
 const v=valueOf(f),limit=n=>f.time?duration(n*stored[f.time]):decimal(n);
 if(!Number.isFinite(v))return 'Nhập một con số.';
 if(!f.step&&!Number.isSafeInteger(v))return 'Chỉ nhận số nguyên.';
 if(v<f.min||v>f.max)return 'Từ '+limit(f.min)+' đến '+limit(f.max)+'.';
 if(f.rising){
  const list=f.group.fields.filter(o=>o.set===f.set&&o.rising),before=list[list.indexOf(f)-1];
  if(before&&v<valueOf(before))return 'Không được nhỏ hơn mốc trước.'
 }
 return ''
}
function fieldHtml(f,label){
 const v=valueOf(f),id='n-'+f.id,moved=f.id in draft.numbers,problem=moved||f.rising?numberProblem(f):'';
 let control;
 if(f.choices)control=`<select id="${id}" data-num="${f.id}">${f.choices.map((name,i)=>`<option value="${i}" ${i===v?'selected':''}>${esc(name)}</option>`).join('')}</select>`;
 else if(f.flags)control=`<div class="flags" role="group" aria-label="${esc(label)}">${f.flags.map((name,i)=>`<label><input type="checkbox" data-flag="${f.id}" value="${i}" ${Math.floor(v/2**i)%2?'checked':''}>${picture(f.group.id==='games.guardLevels'&&garden.art?.foes[i])}<span>${esc(name)}</span></label>`).join('')}</div>`;
 else{
  const size=f.time?unitFor(f)/stored[f.time]:1;
  control=`<input type="number" inputmode="decimal" step="any" id="${id}" data-num="${f.id}" value="${Number.isFinite(v)?+(v/size).toFixed(4):''}" aria-invalid="${!!problem}">`+
   (f.time?`<select data-unit="${f.id}" aria-label="Đơn vị">${timeUnits.map(([name,ms])=>`<option value="${ms}" ${ms===unitFor(f)?'selected':''}>${name}</option>`).join('')}</select>`:'')
 }
 return `<div class="num${moved?' moved':''}${f.time?' timed':''}${f.flags?' many':''}" data-field="${f.id}"><label ${f.flags?'':`for="${id}"`}>${esc(label)}${f.unit&&!fold(label).includes(fold(f.unit))?` <span>(${esc(f.unit)})</span>`:''}</label><div class="cell">${control}</div>
 <button type="button" class="backTo" data-back="${f.id}" ${moved?'':'hidden'}>${icon('back')}Gốc ${esc(showNumber(f,f.base).replace(' (gốc)',''))}</button><em ${problem?'':'hidden'}>${problem}</em>${f.note?`<small>${esc(f.note)}</small>`:''}</div>`
}
// The rows of a group: one line for each table row, list or single number.
function lines(g){
 const out=new Map();
 for(const f of g.fields){
  const key=g.table?f.id.split('.')[2]:f.set||f.id;
  if(!out.has(key))out.set(key,[]);
  out.get(key).push(f)
 }
 return [...out.values()]
}
const listTitle=f=>f.set?f.label.slice(0,f.label.lastIndexOf(' · ')):f.label;
const listItem=f=>f.set?f.label.slice(f.label.lastIndexOf(' · ')+3):f.label;
function lineHtml(g,list){
 const [first]=list;
 if(!g.table&&!first.set)return `<div class="numLine single">${fieldHtml(first,first.label)}</div>`;
 return `<div class="numLine"><h3>${rowArt(g,first)}${esc(g.table?first.row:listTitle(first))}</h3><div class="cells">${list.map(f=>fieldHtml(f,g.table?f.label:listItem(f))).join('')}</div></div>`
}
function groupHtml(g,rows,alone){
 const moved=changedIn([g]),columns=g.table?[...new Map(g.fields.map(f=>[f.column,f])).values()]:[];
 return `<section class="numGroup" data-kind="${g.area}"><div class="row spread"><h2>${esc(g.title)}</h2>${moved?`<button data-origin="${g.id}">${icon('back')}Về gốc cả nhóm</button>`:''}</div>${g.note?`<p>${esc(g.note)}</p>`:''}
 ${alone&&rows.length>2&&g.table?`<details class="bulk"><summary>Đổi cả cột một lần</summary><form data-bulk="${g.id}"><label>Cột<select name="column">${columns.map(f=>`<option value="${esc(f.column)}">${esc(f.label)}</option>`).join('')}</select></label><label>Nhân với<input name="factor" type="number" step="any" min="0" value="2" inputmode="decimal" required></label><button class="primary">Nhân cả cột</button></form></details>`:''}
 ${rows.map(list=>lineHtml(g,list)).join('')}</section>`
}
function numbers(){
 $('#view').innerHTML=`<div class="searchBox">${icon('search')}<input id="numberSearch" type="search" aria-label="Tìm con số" placeholder="Tìm: giá, thời gian, tên Pet, tên cây" value="${esc(numberQuery)}" autocomplete="off"></div>
 ${check('id="changedOnly"','Chỉ hiện số khác với gốc <b id="movedCount"></b>',changedOnly)}<div id="numbers"></div>`;
 let wait;
 $('#numberSearch').oninput=e=>{numberQuery=e.target.value;clearTimeout(wait);wait=setTimeout(numberView,140)};
 $('#changedOnly').onchange=e=>{changedOnly=e.target.checked;numberView()};
 numberView()
}
function numberView(page=0){
 if(!Number.isInteger(page))page=0;
 const box=$('#numbers');
 if(!box)return;
 $('#movedCount').textContent='('+changedIn(model.numbers)+')';
 const words=fold(numberQuery).split(/\s+/).filter(Boolean);
 if(words.length||changedOnly){
  let left=60,skip=page*60;
  const found=model.numbers.map(g=>[g,lines(g).filter(list=>(!changedOnly||list.some(f=>f.id in draft.numbers))&&
   words.every(w=>fold([model.areas[g.area],g.title,list[0].row,...list.map(f=>f.label)].join(' ')).includes(w)))]).filter(([,rows])=>rows.length);
  // A group named by the search comes before a group that only mentions it.
  if(words.length)found.sort(([a],[b])=>words.filter(w=>fold(b.title).includes(w)).length-words.filter(w=>fold(a.title).includes(w)).length);
  const total=found.reduce((n,[,rows])=>n+rows.length,0),html=[];
  for(const [g,rows] of found){
   if(left<=0)break;
   if(skip>=rows.length){skip-=rows.length;continue}
   const subset=rows.slice(skip,skip+left);skip=0;
   html.push(groupHtml(g,subset));left-=subset.length
  }
  if(total&&page*60>=total)return numberView();
  box.className='';
  const pages=total>60?`<div class="row spread resultsPager"><button data-results="${page-1}" ${page?'':'disabled'}>Trước</button><b>${page*60+1}–${Math.min(total,(page+1)*60)} / ${number(total)}</b><button data-results="${page+1}" ${(page+1)*60>=total?'disabled':''}>Sau</button></div>`:'';
  box.innerHTML=total?pages+html.join('')+pages:
   `<p class="empty">${words.length?'Không tìm thấy con số nào. Thử từ ngắn hơn, ví dụ “giá” hoặc “thời gian”.':'Mọi con số đang ở giá trị gốc.'}</p>`;
  return
 }
 const list=model.numbers.filter(g=>g.area===numberArea),wideView=matchMedia('(min-width:1000px)').matches;
 const open=list.find(g=>g.id===numberGroup)||(wideView?list[0]:null);
 box.className='numberPage'+(open?' opened':'');
 box.innerHTML=`<div class="areas" role="group" aria-label="Khu vực">${Object.entries(model.areas).map(([k,title])=>`<button data-area="${k}" aria-pressed="${k===numberArea}">${islet(k)}<span>${title}</span></button>`).join('')}</div>
 <div class="groups">${list.map(g=>{const moved=changedIn([g]);return `<button data-group="${g.id}" ${g===open?'aria-current="true"':''}><span>${esc(g.title)}</span>${moved?`<b>${moved}</b>`:''}</button>`}).join('')}
 ${numberArea==='shop'?'<button data-tab="shop"><span>Giá từng món quần áo</span></button>':''}</div>
 <div class="pane">${open?`<button class="allGroups" data-group="">${icon('back')}Tất cả nhóm</button>`+groupHtml(open,lines(open),true):''}</div>`
}
function setNumber(f,value){
 if(value===f.base)delete draft.numbers[f.id];else draft.numbers[f.id]=value
}
// Repaint the state of a field and of the list it belongs to, never the input.
function markNumber(f){
 for(const o of f.set?f.group.fields.filter(o=>o.set===f.set):[f]){
  const box=document.querySelector(`[data-field="${o.id}"]`);
  if(!box)continue;
  const moved=o.id in draft.numbers,problem=moved||o.rising?numberProblem(o):'';
  box.classList.toggle('moved',moved);
  box.querySelector('[data-num]')?.setAttribute('aria-invalid',String(!!problem));
  box.querySelector('.backTo').hidden=!moved;
  const note=box.querySelector('em');note.textContent=problem;note.hidden=!problem
 }
 if($('#movedCount'))$('#movedCount').textContent='('+changedIn(model.numbers)+')'
}
function numberInput(n){
 const f=model.fields.get(n.dataset.num||n.dataset.unit||n.dataset.flag);
 if(n.dataset.flag){
  const bit=2**n.value,v=valueOf(f);
  setNumber(f,Math.floor(v/bit)%2===Number(n.checked)?v:v+(n.checked?bit:-bit));markNumber(f);return
 }
 if(n.dataset.unit){
  // Only the unit on the page changes, the time stays the same.
  shownUnit.set(f.id,+n.value);
  const v=valueOf(f);
  if(Number.isFinite(v))document.getElementById('n-'+f.id).value=+(v*stored[f.time]/n.value).toFixed(4);
  return
 }
 if(n.value===''&&!n.validity.badInput)setNumber(f,f.base);
 else if(n.validity.badInput)draft.numbers[f.id]=null;
 else{
  const raw=Number(n.value)*(f.time?unitFor(f)/stored[f.time]:1);
  setNumber(f,f.time&&!f.step?Math.round(raw):+raw.toFixed(6))
 }
 markNumber(f)
}
function bulkChange(form){
 const g=model.numbers.find(g=>g.id===form.dataset.bulk),column=form.elements.column.value,factor=Number(form.elements.factor.value);
 if(!Number.isFinite(factor)||factor<0)return;
 const list=g.fields.filter(f=>f.column===column);
 for(const f of list){
  const raw=valueOf(f)*factor;
  setNumber(f,Math.min(f.max,Math.max(f.min,f.step?+raw.toFixed(4):Math.round(raw))));
  shownUnit.delete(f.id)
 }
 numberView();sync();toast('Đã nhân '+list.length+' số trong bản nháp. Kiểm tra rồi bấm Xuất bản.')
}
// ---- Vườn Hộ Vệ. The same numbers as above, laid out the way the game shows
// them. The pictures and the player that tries a level come from the game.
const garden={part:'levels',level:0,rank:0,hard:false,kit:null,art:null,results:new Map()};
const gardenParts={levels:'Màn chơi',plants:'Cây',foes:'Quái & trùm',rules:'Luật & thưởng'};
const gardenGroups={plants:['guardPlants','guardForms','guardFormGoals','guardCombos','guardSlots'],foes:['guardFoes','guardBosses'],levels:['guardLevels']};
function rowArt(g,f){
 const list=garden.art&&{'games.guardPlants':garden.art.plants,'games.guardFoes':garden.art.foes,'games.guardBosses':garden.art.bosses}[g.id];
 if(!list)return '';
 const rows=[...new Set(g.fields.map(o=>o.id.split('.')[2]))];
 return picture(list[rows.indexOf(f.id.split('.')[2])],'big')
}
async function guard(){
 if(!garden.kit){
  $('#view').innerHTML='<p>Đang mở khu vườn…</p>';
  try{
   const kit=await import('/admin/guard.js');
   if(!kit.missing){garden.art=await kit.pictures();garden.kit=kit}
  }catch(e){console.error(e)}
  if(tab!=='guard')return
 }
 gardenView()
}
const levelFields=i=>model.numbers.find(g=>g.id==='games.guardLevels').fields.filter(f=>f.id.startsWith('games.guardLevels.'+i+'.'));
function gardenPlans(){
 garden.kit?.use(draft.numbers);
 return garden.kit?.plans()
}
function gardenView(){
 const {part}=garden,own=id=>(gardenGroups[part]||[]).includes(id),used=Object.values(gardenGroups).flat();
 const list=model.numbers.filter(g=>g.id.startsWith('games.guard')).filter(g=>part==='rules'?!used.includes(g.id.slice(6)):own(g.id.slice(6)));
 $('#view').innerHTML=`<div class="segments" role="group" aria-label="Phần của Vườn Hộ Vệ">${Object.entries(gardenParts).map(([k,v])=>`<button data-part="${k}" aria-pressed="${k===part}">${v}</button>`).join('')}</div>`+
  (part==='levels'?garden.kit?'<div id="garden"></div>':'<p class="empty">Chưa tải được hình và phần chơi thử. Vẫn sửa được từng màn ở mục Con số, khu vực Trò chơi.</p>':list.map(g=>groupHtml(g,lines(g),true)).join(''));
 if(part==='levels'&&garden.kit)gardenLevels()
}
function levelCard(p,i){
 const moved=levelFields(i).some(f=>f.id in draft.numbers),result=garden.results.get(i),faces=p.boss===null?p.foes.map(k=>garden.art.foes[k]):[garden.art.bosses[p.boss],...p.foes.map(k=>garden.art.foes[k])];
 return `<button data-garden-level="${i}" aria-pressed="${i===garden.level}" class="${moved?'moved':''}"><span><b>${p.name}</b>${p.title}</span><span class="faces">${faces.slice(0,6).map(src=>picture(src)).join('')}</span>${result?`<small class="${result.won?'good':'bad'}">${result.won?'Máy thắng '+result.stars+' sao':'Máy thua'}</small>`:moved?'<small>Đã sửa</small>':''}</button>`
}
function gardenLevels(){
 const plans=gardenPlans(),{perWorld,gardens,topLevel,usualRank}=garden.kit,land=Math.floor(garden.level/perWorld),i=garden.level,p=plans[i],rank=garden.rank||usualRank(i);
 const auto=levelFields(i).find(f=>f.flags),result=garden.results.get(i);
 $('#garden').innerHTML=`<div class="lands" role="group" aria-label="Khu vườn">${gardens.map((name,w)=>`<button data-garden="${w}" aria-pressed="${w===land}">${picture(garden.art.lands[w])}<span>${esc(name)}</span></button>`).join('')}</div>
 <div class="levels">${plans.slice(land*perWorld,(land+1)*perWorld).map((p,n)=>levelCard(p,land*perWorld+n)).join('')}</div>
 <div class="levelEdit"><section class="numGroup"><div class="row spread"><h2>Màn ${p.name}</h2><button data-plain="${i}" ${levelFields(i).some(f=>f.id in draft.numbers)?'':'hidden'}>${icon('back')}Về gốc cả màn</button></div>
 <div class="cells">${levelFields(i).filter(f=>!f.flags).map(f=>fieldHtml(f,f.label)).join('')}</div>
 <h3 class="mixTitle">Quái trong màn</h3><p id="autoFoes">${autoText(p,auto)}</p>${fieldHtml(auto,'Chọn quái')}</section>
 <section class="trial"><h2>Cho máy chơi thử</h2><p>Máy chơi bằng con số trong bản nháp này, chưa cần xuất bản. Máy chơi đơn giản nên người chơi giỏi sẽ làm tốt hơn.</p>
 <div class="row"><label>Cấp cây<select id="trialRank">${Array.from({length:topLevel},(_,n)=>`<option value="${n+1}" ${n+1===rank?'selected':''}>Cấp ${n+1}</option>`).join('')}</select></label>${check('id="trialHard"','Chế độ Khó',garden.hard)}</div>
 <div class="row"><button class="primary" data-trial="one">Thử màn ${p.name}</button><button data-trial="land">Thử cả ${perWorld} màn</button></div>
 <div id="trial" role="status">${result?trialText(p,result):''}</div></section></div>`;
 $('#trialRank').onchange=e=>garden.rank=+e.target.value;$('#trialHard').onchange=e=>garden.hard=e.target.checked
}
const autoText=(p,f)=>valueOf(f)?'Màn này chỉ dùng những quái được đánh dấu.':'Chưa đánh dấu con nào nên game tự chọn: '+p.foes.map(k=>f.flags[k]).join(', ')+'.';
const clock=t=>Math.floor(t/60)+' phút '+String(Math.round(t%60)).padStart(2,'0')+' giây';
const trialText=(p,r)=>`<p><strong>Màn ${p.name}${r.hard?' Khó':''}, cây cấp ${r.rank}:</strong> ${r.won?`thắng ${r.stars} sao sau ${clock(r.time)}, mất ${r.lost} cây, còn ${r.guards}/5 Pet canh làn.`:r.boss?`thua, trùm còn ${Math.ceil(r.boss*100)}% máu.`:`thua ở đợt ${r.wave}/${r.waves}.`}</p>`;
// Refresh what a changed number says elsewhere on the page, never the inputs.
function gardenMark(){
 if(garden.part!=='levels'||!garden.kit)return;
 const plans=gardenPlans(),i=garden.level,f=levelFields(i).find(f=>f.flags);
 garden.results.delete(i);
 document.querySelector(`[data-garden-level="${i}"]`).outerHTML=levelCard(plans[i],i);
 $('#autoFoes').textContent=autoText(plans[i],f);
 $('[data-plain]').hidden=!levelFields(i).some(f=>f.id in draft.numbers)
}
async function gardenClick(d){
 if(d.part){garden.part=d.part;gardenView();return}
 if(d.garden||d.gardenLevel){
  garden.level=d.garden?+d.garden*garden.kit.perWorld:+d.gardenLevel;garden.rank=0;gardenLevels();
  if(d.gardenLevel&&matchMedia('(max-width:999px)').matches)$('.levelEdit').scrollIntoView({block:'start'});
  return
 }
 if(d.plain){for(const f of levelFields(+d.plain)){delete draft.numbers[f.id];shownUnit.delete(f.id)}garden.results.delete(+d.plain);gardenLevels();sync();return}
 const wrong=model.numbers.filter(g=>g.id.startsWith('games.guard')).flatMap(g=>g.fields).find(f=>(f.id in draft.numbers||f.rising)&&numberProblem(f));
 if(wrong)return toast(numberTitle(wrong)+'. '+numberProblem(wrong));
 const {perWorld,attempt,usualRank}=garden.kit,plans=gardenPlans(),first=Math.floor(garden.level/perWorld)*perWorld,box=$('#trial');
 const todo=d.trial==='one'?[garden.level]:Array.from({length:perWorld},(_,n)=>first+n),done=[];
 for(const i of todo){
  box.innerHTML=done.join('')+`<p>Đang chơi màn ${plans[i].name}…</p>`;
  await new Promise(r=>setTimeout(r,20));
  const rank=d.trial==='one'?+$('#trialRank').value:garden.rank||usualRank(i),r={...attempt(i,{rank,hard:garden.hard}),rank,hard:garden.hard};
  garden.results.set(i,r);done.push(trialText(plans[i],r));
  document.querySelector(`[data-garden-level="${i}"]`).outerHTML=levelCard(plans[i],i)
 }
 box.innerHTML=done.join('')
}
async function devices(){
 $('#view').innerHTML=`<section><h2>Trình duyệt hiện tại</h2>${deviceBlock()}<p>Lưu mã công khai này để thu hồi quyền nếu mất thiết bị. Xóa dữ liệu trình duyệt sẽ tạo mã mới.</p>
 <p>Chủ kho mở ${link}, chọn <b>Run workflow</b>, chọn <b>revoke</b> và nhập mã cần thu hồi.</p></section><section id="devices"><h2>Thiết bị đã duyệt</h2></section>`
 const {devices}=await api('devices');
 for(const item of devices){
  $('#devices').insertAdjacentHTML('beforeend',`<div class="line"><span>${when(item.approved)} ${item.fingerprint===code?' · Máy này':''}<code>${esc(item.fingerprint)}</code></span><button data-code="${esc(item.fingerprint)}" aria-label="Sao chép mã">${icon('copy')}</button></div>`)
 }
}
const defaults={welcome:'Chào bạn!',enter:'Vào chơi',signup:'Tạo tài khoản',notice:'',help:''};
function design(){
 const t=textNames;
 $('#view').innerHTML=`<div class="columns"><section><h2>Màn hình vào game</h2>${Object.entries(t).map(([k,v])=>`<label>${v}<input type="text" data-text="${k}" maxlength="${model.textLimits[k]}" placeholder="${defaults[k]||'Để trống để tắt'}" value="${esc(draft.text[k])}"></label>`).join('')}
 <small>Để chữ chạy ngang, vào Thư &amp; thông báo và chọn Thông báo chạy ngang.</small>
 <label>Màu màn hình chào<select id="theme">${Object.entries(themeNames).map(([k,v])=>`<option value="${k}" ${draft.theme===k?'selected':''}>${v}</option>`).join('')}</select></label></section>
 <section class="sample" data-theme="${draft.theme}"><small>Mô phỏng đăng nhập</small><div class="heroes"><i></i><i></i><i></i></div>
 <div class="loginDemo"><h2 data-preview="welcome"></h2><span>Tên tài khoản</span><span>Mật khẩu 6 số</span><b data-preview="enter"></b>${draft.registration?'<b data-preview="signup"></b>':'<b class="paused">Tạm dừng đăng ký</b>'}</div>
 <div class="noticePreview"><small>Hộp thoại khi vào sảnh</small><p data-preview="notice"></p></div></section></div>
 <section class="looks"><h2>Màu giao diện chung</h2><p>Áp dụng cho thanh, bảng, thẻ và nút ở mọi nơi trong game. Màu chữ tự đổi theo nền để luôn dễ đọc.</p>
 <div class="lookSets" role="group" aria-label="Bộ màu có sẵn">${Object.entries(model.looks).map(([id,v])=>`<button data-look="${id}"><i data-swatch="${id}"></i>${v.name}</button>`).join('')}<button data-look="custom"><i data-swatch="custom"></i>Tự chọn</button></div>
 <div class="columns"><div id="lookInputs">${Object.entries(model.lookParts).map(([k,v])=>`<label class="lookInput">${v}<input type="color" data-colour="${k}"></label>`).join('')}${check('id="lookStars"','Rắc sao lên nền thanh',false)}</div>
 <div class="lookDemo" aria-hidden="true"><div class="demoBar"><b>Đảo Mây</b><span>321</span></div><div class="demoSheet"><h3>Tên bảng</h3><p>Chữ trong bảng và phần mô tả.</p><div class="demoCard">Thẻ đang chọn</div><div class="row"><b class="demoSoft">Nút thường</b><b class="demoGo">Nút chính</b></div></div></div></div></section>`;paintLooks();sync()
}
function dress(node,v){
 const vars=lookVars(v);
 for(const [k,value] of Object.entries(vars))node.style.setProperty(k,value)
}
function paintLooks(){
 const now=lookOf(draft.colors),custom=draft.colors?.id==='custom';
 for(const b of document.querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',String(b.dataset.look===(draft.colors?.id||'galaxy')));
 for(const i of document.querySelectorAll('[data-swatch]'))dress(i,i.dataset.swatch==='custom'?draft.colors:{id:i.dataset.swatch});
 for(const n of document.querySelectorAll('[data-colour]'))n.value=now[n.dataset.colour];
 $('#lookStars').checked=!!now.stars;$('#lookInputs').classList.toggle('chosen',custom);dress($('.lookDemo'),draft.colors);dress($('.sample'),draft.colors)
}
// Touching any colour starts a set of the owner's own from the one on screen.
function ownLook(change){const {bar,end,soft,go,stars}=lookOf(draft.colors);draft.colors={id:'custom',bar,end,soft,go,stars:!!stars,...change};paintLooks()}
function play(){
 $('#view').innerHTML=`<p>Đổi tên trên menu hoặc tạm khóa lối vào. Trận đang chơi vẫn tiếp tục.</p><div class="grid">${Object.entries(model.features).map(([k,v])=>`<section><div class="row spread"><b>${v}</b>${check('data-mode="'+k+'"','Mở',!draft.closed.includes(k))}</div>${k==='store'?'<p>Tắt thì người chơi chưa mua được trang phục và Trứng bí ẩn. Vẫn thử đồ được.</p>':`<label>Tên trên menu<input data-name="${k}" maxlength="${['fish','farm','pets'].includes(k)?12:22}" placeholder="${v}" value="${esc(draft.labels[k])}"></label>`}</section>`).join('')}</div>`
}
const pageSize=20;
function pager(start,more){
 return `<div class="row spread pager"><button data-start="${start-pageSize}" ${start?'':'disabled'}>Trang trước</button><b>${1+start/pageSize}</b><button data-start="${start+pageSize}" ${more?'':'disabled'}>Trang sau</button></div>`
}
let shopFound=0,shopStart=0,productQuery='',category='',customOnly=false;
function shop(){
 $('#view').innerHTML=`<section>
 <div class="stick"><div class="filters"><input id="filter" type="search" aria-label="Tên trang phục" placeholder="Tìm trang phục" value="${esc(productQuery)}"><select id="group" aria-label="Nhóm trang phục"><option value="">Tất cả nhóm</option>${Array.from(new Set(model.catalog.map(i=>i.group))).map(g=>`<option>${esc(g)}</option>`).join('')}</select></div>
 <div class="row spread">${check('id="customOnly"','Chỉ giá đã đổi',customOnly)}<small id="itemCount"></small></div></div>
 <div id="list"></div></section>`;
 $('#group').value=category;
 $('#filter').oninput=$('#group').onchange=$('#customOnly').onchange=()=>{goods(0);window.scrollTo(0,0)};
 goods(shopStart)
}
// How many prices wait for Xuất bản, beside the number of items found.
function countShop(){
 const old=model.settings.prices,keys=new Set([...Object.keys(old),...Object.keys(draft.prices)]);
 const moved=[...keys].filter(k=>old[k]!==draft.prices[k]).length;
 $('#itemCount').textContent=number(shopFound)+' vật phẩm'+(moved?' · '+moved+' giá chưa xuất bản':'')
}
function goods(start){
 productQuery=$('#filter').value;category=$('#group').value;customOnly=$('#customOnly').checked;
 const q=fold(productQuery);
 const list=model.catalog.filter(i=>(!category||i.group===category)&&fold(i.name+' '+i.group+' '+i.key).includes(q)&&(!customOnly||Object.hasOwn(draft.prices,i.key)));
 shopStart=start=Math.min(start,Math.max(0,Math.ceil(list.length/pageSize)-1)*pageSize);
 shopFound=list.length;countShop();
 $('#list').innerHTML=list.length?list.slice(start,start+pageSize).map(i=>`<div class="line product">
 <label for="price-${i.key}">${esc(i.name)}<small>${esc(i.group)} · ${i.heroes.length===2?'Cả hai':i.heroes[0]?'Nam':'Nữ'} · Gốc ${number(i.price)}</small></label>
 <input id="price-${i.key}" type="number" inputmode="numeric" min="1" max="1000000" data-price="${i.key}" value="${draft.prices[i.key]??''}" placeholder="${i.price}">
 <button data-reset="${i.key}" title="Dùng giá gốc" aria-label="Dùng giá gốc cho ${esc(i.name)}" ${Object.hasOwn(draft.prices,i.key)?'':'disabled'}>${icon('back')}</button>
 </div>`).join('')+pager(start,list.length>start+pageSize):'<p class="empty">Không có vật phẩm phù hợp.</p>'
}
let query='',offset=0,accountStatus='all',listTop=0,historyScope='all',lastPlayer;
function people(){
 profileDirty=false;lastPlayer=null;
 $('#view').innerHTML=`<section><form id="search">
 <input type="search" maxlength="64" aria-label="Tìm người chơi" value="${esc(query)}" placeholder="Tên, tài khoản hoặc mã hồ sơ">
 <select id="accountStatus" aria-label="Trạng thái tài khoản"><option value="all">Tất cả</option><option value="active">Đang mở</option><option value="blocked">Đã khóa</option></select>
 <button class="primary">Tìm</button></form>
 <div id="list">Đang tải…</div></section>
 <section><details id="giftAll"><summary>Tặng quà nhiều người</summary><form id="gift"><div class="grid">
 <label>Gửi cho<select name="days"><option value="0">Mọi tài khoản đang mở</option><option value="1">Người chơi trong 24 giờ qua</option><option value="7">Người chơi trong 7 ngày qua</option><option value="30">Người chơi trong 30 ngày qua</option></select></label>
 <label>Vàng mỗi người<input name="coins" type="number" inputmode="numeric" min="0" max="${model.giftMost.coins}" value="0" required></label>
 <label>Kim cương mỗi người<input name="gems" type="number" inputmode="numeric" min="0" max="${model.giftMost.gems}" value="0" required></label>
 <label>Lý do<input name="reason" required maxlength="100" placeholder="Ghi vào lịch sử"></label></div>
 <p>Tối đa ${number(model.giftMost.coins)} vàng và ${number(model.giftMost.gems)} kim cương mỗi lần. Tài khoản đang khóa không nhận. Quà đã gửi không hoàn tác hàng loạt được.</p>
 <button class="primary">Xem số người nhận</button></form></details></section>`;
 $('#accountStatus').value=accountStatus;
 $('#search').onsubmit=e=>{e.preventDefault();query=$('#search input').value;accountStatus=$('#accountStatus').value;run(()=>players(0))};
 $('#accountStatus').onchange=()=>$('#search').requestSubmit();
 $('#gift').onsubmit=e=>{e.preventDefault();run(()=>giveAll(e.target))};
 sync();return players(offset)
}
// Count first, so the owner sees how many players a gift reaches before it goes out.
async function giveAll(form){
 const {days,coins,gems,reason}=form.elements,gift={days:+days.value,coins:+coins.value,gems:+gems.value,reason:reason.value.trim()};
 if(!gift.coins&&!gift.gems)return toast('Nhập số vàng hoặc kim cương muốn tặng.');
 if(!gift.reason||/[<>]/.test(gift.reason))return toast('Điền lý do, không dùng dấu < và >.');
 const {total}=await api('gift',{days:gift.days,count:true});
 if(!total)return toast('Không có người chơi nào khớp.');
 const each=[gift.coins&&number(gift.coins)+' vàng',gift.gems&&number(gift.gems)+' kim cương'].filter(Boolean).join(' và ');
 if(!await confirmChange('Tặng '+number(total)+' người?','Mỗi người nhận '+each+'. Quà vào tài khoản ngay và không hoàn tác hàng loạt được.','Gửi quà'))return;
 const done=await api('gift',gift);
 form.reset();toast('Đã tặng '+each+' cho '+number(done.total)+' người.');
 return players(offset)
}
// ---- Money from players: where it goes, how the game hears about it, the
// orders. The server keeps only the fingerprint of the SePay key.
let orderStart=0,orderStatus='';
const dong=n=>number(n)+' đ';
const bankNotes=['',
 'Nhập đúng số tài khoản in trong app ngân hàng.',
 'Ngân hàng này chỉ báo tiền qua tài khoản ảo. Mở tài khoản ảo (VA) trong SePay rồi nhập số VA đó vào ô số tài khoản.',
 'Ngân hàng này chỉ dùng được với tài khoản hộ kinh doanh hoặc công ty, và phải nhập số tài khoản ảo (VA) của SePay. Tài khoản cá nhân nên chọn ngân hàng khác.'];
async function topup(){return topupView(await api('topup',{offset:orderStart,status:orderStatus}))}
function topupView(s){
 const hook=location.origin+'/api/topup/sepay',open=s.on&&s.ready;
 const steps=[
  ['Tài khoản nhận tiền',!!s.account],['Khóa SePay',!!s.key],['SePay gọi được tới game',!!s.seen],['Mở bán',open]
 ];
 $('#view').innerHTML=`<section class="tillState"><div class="row spread"><div><h2>${open?'Đang bán gói nạp':'Chưa bán gói nạp'}</h2>
 <p>${open?'Người chơi thấy nút nạp trong game. Tiền vào tài khoản là kim cương tự cộng.':'Người chơi chưa thấy nút nạp. Làm lần lượt các bước dưới đây để mở.'}</p></div>
 <button id="topupOpen" ${open?'':'class="primary"'} ${open||s.ready?'':'disabled'}>${open?'Ngừng bán':'Mở bán'}</button></div>
 <ol class="tillSteps">${steps.map(([name,ok])=>`<li${ok?' class="ok"':''}>${ok?icon('check'):''}${name}<span class="unseen">${ok?', xong':', chưa xong'}</span></li>`).join('')}</ol></section>
 <div class="columns"><section><h2>1. Tài khoản nhận tiền</h2><form id="till">
 <label>Ngân hàng<select name="bank" required><option value="">Chọn ngân hàng</option>${Object.entries(s.banks).map(([bin,[name]])=>`<option value="${bin}" ${bin===s.bank?'selected':''}>${esc(name)}</option>`).join('')}</select></label>
 <small id="bankNote"></small>
 <label>Số tài khoản<input name="account" required minlength="4" maxlength="30" autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(s.account)}"></label>
 <label>Tên chủ tài khoản<input name="name" required maxlength="50" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Viết không dấu, như trong app ngân hàng" value="${esc(s.name)}"></label>
 <div class="row end"><button class="primary">Lưu tài khoản</button></div></form></section>
 <section><h2>2. Nối SePay</h2><p>SePay báo cho game mỗi khi tiền vào tài khoản. Gói miễn phí nhận 50 giao dịch mỗi tháng.</p>
 <ol><li>Tạo tài khoản tại <a href="https://my.sepay.vn" target="_blank" rel="noopener noreferrer">my.sepay.vn ${icon('arrow')}</a> và liên kết tài khoản ngân hàng ở bước 1.</li>
 <li>Trong SePay, mở <b>Webhooks</b>, bấm <b>Thêm webhook</b>. Loại sự kiện chọn <b>Tiền vào</b>, dán địa chỉ này vào ô <b>URL</b>:<div class="device"><code>${esc(hook)}</code><button data-copy="${esc(hook)}" aria-label="Sao chép địa chỉ">${icon('copy')} Sao chép</button></div></li>
 <li>Ở bước Tài khoản, chọn tài khoản của bước 1 và để tắt <b>Bỏ qua giao dịch không có mã</b>.</li>
 <li>Ở bước Bảo mật, chọn <b>API Key</b> rồi dán khóa tạo ở đây.
 <div class="row tillKey"><button id="topupKey">${icon('key')} ${s.key?'Đổi khóa':'Tạo khóa'}</button>${s.key?`<small>Đang dùng khóa có đuôi ${esc(s.key)}, tạo ${when(s.issued)}.</small>`:''}</div></li>
 <li>Lưu webhook, mở menu ⋮ của nó và bấm <b>Gửi thử</b>, hoặc tự chuyển 2.000 đồng vào tài khoản. Sau đó bấm kiểm tra.
 <div class="row tillKey"><button id="topupCheck">Kiểm tra</button><small>${s.seen?'SePay gọi lần cuối '+when(s.seen)+'.':'Chưa thấy SePay gọi.'}</small></div></li></ol></section></div>
 ${s.odd.length?`<section class="events"><h2>Khoản chuyển cần xem</h2><p>Tiền đã vào nhưng game chưa cộng quà. Tìm đơn đúng bên dưới và xác nhận, hoặc hoàn tiền, rồi đánh dấu đã xử lý.</p>
 ${s.odd.map(t=>`<div class="line"><span>${dong(t.amount)}, ${t.state==='short'?'chuyển thiếu cho đơn '+esc(t.code):t.code?'không tìm thấy đơn '+esc(t.code):'không có mã đơn'}<small>${when(t.at)} · ${esc(t.content)}</small></span><button data-seen="${esc(t.id)}">Đã xử lý</button></div>`).join('')}</section>`:''}
 <div class="columns"><section class="overview"><h2>Doanh thu</h2>
 ${[['Hôm nay',dong(s.sums.today)],['30 ngày qua',dong(s.sums.month)],['Từ trước đến nay',dong(s.sums.total)],['Số đơn đã trả',number(s.sums.n)],['Số người đã nạp',number(s.sums.buyers)]].map(([k,v])=>`<div class="line">${k} <strong>${v}</strong></div>`).join('')}
 <button id="topupPacks">Sửa giá và quà của từng gói</button></section>
 <section class="tillOrders"><h2>Đơn nạp</h2><div class="segments">${Object.entries({'':'Tất cả',paid:'Đã nhận tiền',wait:'Đang chờ'}).map(([k,v])=>`<button data-orders="${k}" aria-pressed="${orderStatus===k}">${v}</button>`).join('')}</div>
 <div class="events">${s.orders.map(o=>`<div class="line"><span>${esc(o.name)}, ${dong(o.amount)}<small>${esc(o.by)} · ${esc(o.code)} · ${when(o.at)}${o.manual?' · xác nhận tay':''}</small></span><span class="row">${o.status==='paid'?'<small>Đã cộng</small>':`<button data-paid="${esc(o.code)}">Đã nhận tiền</button>`}<button data-id="${esc(o.player)}">Hồ sơ</button></span></div>`).join('')||'<p class="empty">Chưa có đơn nào.</p>'}</div>
 ${orderStart||s.more?pager(orderStart,s.more):''}</section></div>`;
 topupView.now=s;
 const form=$('#till'),bank=form.elements.bank,note=()=>$('#bankNote').textContent=bankNotes[s.banks[bank.value]?.[1]||0];
 bank.onchange=note;note();
 form.onsubmit=e=>{
  e.preventDefault();
  const next=Object.fromEntries(new FormData(form));
  run(async()=>{
   if(s.account&&['bank','account','name'].some(k=>next[k].trim()!==s[k])&&
    !await confirmChange('Đổi tài khoản nhận tiền?','Mọi mã QR tạo từ bây giờ sẽ trỏ về '+s.banks[next.bank][0]+' '+next.account.trim()+', '+next.name.trim()+'.','Đổi tài khoản'))return;
   topupView(await api('topupSave',{...next,on:s.on}));toast('Đã lưu tài khoản nhận tiền.')
  })
 }
}
// One line of text that goes into the history.
function askReason(title,body,label,yes,rows=[]){
 modal.innerHTML=`<form><h2 id="confirmTitle">${esc(title)}</h2><p>${esc(body)}</p>${review(rows)}<label>${esc(label)}<input name="reason" required maxlength="100" autocomplete="off" placeholder="Ghi vào lịch sử"></label>
 <p role="alert" class="wrong"></p><div class="row end"><button type="button" id="cancel">Hủy</button><button class="primary">${esc(yes)}</button></div></form>`;
 let reason='';
 modal.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  const text=e.target.elements.reason.value.trim();
  if(!text||/[<>]/.test(text)){$('.wrong').textContent='Điền lý do, không dùng dấu < và >.';return}
  reason=text;modal.close()
 };
 return new Promise(resolve=>{
  modal.onclose=()=>{modal.replaceChildren();resolve(reason)};
  $('#cancel').onclick=()=>modal.close();
  modal.showModal();modal.scrollTop=0
 })
}
function showKey(secret){
 modal.innerHTML=`<h2 id="confirmTitle">Khóa cho SePay</h2><div class="device"><code id="sepayKey">${esc(secret)}</code><button id="copyKey">${icon('copy')} Sao chép</button></div>
 <p>Dán vào ô API Key của webhook trong SePay ngay bây giờ. Đóng cửa sổ là không xem lại được, khi đó hãy tạo khóa mới. Đừng gửi khóa này cho ai, vì người có khóa có thể tự cộng kim cương.</p><p role="status"></p>
 <div class="row end"><button id="yes" class="primary">Đã dán xong</button></div>`;
 $('#yes').onclick=()=>modal.close();
 $('#copyKey').onclick=async()=>{
  const said=modal.querySelector('[role=status]');
  try{await navigator.clipboard.writeText(secret);said.textContent='Đã sao chép.'}
  catch{getSelection().selectAllChildren($('#sepayKey'));said.textContent='Nhấn giữ khóa và chọn Sao chép.'}
 };
 return new Promise(resolve=>{
  modal.onclose=()=>{modal.replaceChildren();resolve()};
  modal.showModal();modal.scrollTop=0
 })
}
async function topupClick(n,d){
 const s=topupView.now;
 if(d.copy){
  try{await navigator.clipboard.writeText(d.copy);toast('Đã sao chép.')}
  catch{getSelection().selectAllChildren(n.previousElementSibling);toast('Nhấn giữ địa chỉ và chọn Sao chép.')}
  return
 }
 if('orders' in d){orderStatus=d.orders;orderStart=0;return topup()}
 if(n.id==='topupCheck'){await topup();return toast(topupView.now.seen?'SePay đã gọi tới game.':'Chưa thấy SePay gọi. Kiểm tra địa chỉ và khóa trong SePay rồi thử lại.')}
 if(n.id==='topupPacks'){numberArea='shop';numberGroup='shop.topup';numberQuery='';changedOnly=false;tab='numbers';return shell()}
 if(n.id==='topupKey'){
  if(s.key&&!await confirmChange('Đổi khóa SePay?','Khóa cũ ngừng dùng ngay và cửa hàng nạp tạm ẩn cho tới khi SePay gọi được bằng khóa mới. Tiền vào trong lúc đó chỉ được cộng khi SePay gửi lại.','Tạo khóa mới'))return;
  const {secret}=await api('topupKey');
  await showKey(secret);return topup()
 }
 if(n.id==='topupOpen'){
  const on=!(s.on&&s.ready);
  if(!await (on?confirmChange('Mở bán gói nạp?','Người chơi sẽ thấy nút nạp và chuyển tiền thật vào '+s.banks[s.bank][0]+' '+s.account+', '+s.name+'.','Mở bán'):
   confirmChange('Ngừng bán gói nạp?','Nút nạp biến mất khỏi game. Đơn đã chuyển tiền vẫn được cộng quà.','Ngừng bán')))return;
  topupView(await api('topupSave',{on,bank:s.bank,account:s.account,name:s.name}));
  return toast(on?'Đã mở bán. Người chơi đang mở game sẽ thấy nút nạp khi tải lại.':'Đã ngừng bán.')
 }
 if(d.paid){
  const o=s.orders.find(o=>o.code===d.paid);
  const reason=await askReason('Cộng quà cho '+o.by+'?','Chỉ xác nhận khi bạn đã thấy '+dong(o.amount)+' trong tài khoản ngân hàng. Quà cộng ngay và không tự lấy lại được.','Bạn đã kiểm tra bằng cách nào','Cộng quà');
  if(!reason)return;
  topupView(await api('topupConfirm',{code:o.code,reason,offset:orderStart,status:orderStatus}));return toast('Đã cộng quà cho '+o.by+'.')
 }
 const reason=await askReason('Đánh dấu đã xử lý?','Khoản chuyển này sẽ rời khỏi danh sách cần xem.','Bạn đã xử lý thế nào','Đã xử lý');
 if(reason)topupView(await api('topupSeen',{id:d.seen,reason,offset:orderStart,status:orderStatus}))
}
async function stats(){
 const s=await api('stats'),share=n=>s.total?Math.round(n/s.total*100)+'%':'0%';
 const peak=Math.max(1,...s.days.map(d=>d.active));
 const games=Object.entries(s.games).sort(([,a],[,b])=>b.players-a.players);
 $('#view').innerHTML=`<section class="trend"><div class="row spread"><h2>Người chơi trong 14 ngày</h2><small>Giờ Việt Nam</small></div>
 ${s.days.some(d=>d.active)?`<div class="bars">${[...s.days].reverse().map(d=>`<div title="${d.day} · ${number(d.active)} người"><strong>${number(d.active)}</strong><svg viewBox="0 0 20 100" preserveAspectRatio="none" aria-hidden="true"><rect x="0" y="${100-100*d.active/peak}" width="20" height="${100*d.active/peak}" rx="3"/></svg><small>${d.day.slice(8)}</small></div>`).join('')}</div>`:'<p class="empty">Chưa có lượt chơi được ghi nhận trong kỳ này.</p>'}</section>
 <div class="columns"><section class="overview"><h2>Người chơi</h2>
 ${[['Tất cả tài khoản',s.total],['Chơi trong 7 ngày qua',s.week],['Chơi trong 30 ngày qua',s.month],['Vàng đang có',s.coins],['Người nhiều vàng nhất',s.richest],['Kim cương đang có',s.gems]].map(([k,v])=>`<div class="line">${k} <strong>${number(v)}</strong></div>`).join('')}</section>
 <section><h2>14 ngày gần đây</h2><table class="figures"><thead><tr><th>Ngày</th><th>Người chơi</th><th>Tài khoản mới</th><th>Tổng vàng đầu ngày</th></tr></thead><tbody>
 ${s.days.map(d=>`<tr><th>${d.day.slice(8)}/${d.day.slice(5,7)}</th><td>${number(d.active)}</td><td>${number(d.joined)}</td><td>${d.gold==null?'':number(d.gold)}</td></tr>`).join('')}</tbody></table>
 <p>Bắt đầu đếm từ bản này, nên những ngày trước đó là 0. Ngày tính theo giờ Việt Nam. Tổng vàng ghi lại khi người đầu tiên chơi trong ngày.</p></section>
 <section><h2>Đã chơi từng mục</h2><table class="figures"><thead><tr><th>Mục</th><th>Số người</th><th>Tỉ lệ</th><th>Số ván</th></tr></thead><tbody>
 ${games.map(([k,g])=>`<tr><th>${esc(model.features[k])}</th><td>${number(g.players)}</td><td>${share(g.players)}</td><td>${g.matches==null?'':number(g.matches)}</td></tr>`).join('')}</tbody></table>
 <p>Số ván chỉ có ở các trò tính điểm xếp hạng.</p></section></div>`
}
async function players(start){
 const data=await api('players',{query,status:accountStatus,offset:start});
 if(start&&!data.players.length)return players(0);
 offset=start;
 $('#list').innerHTML=(data.players.map(p=>`<button class="line profile" data-id="${esc(p.id)}"><span class="badge">${esc(Array.from(p.name||'?')[0])}</span><span>${esc(p.name)} ${p.blocked?'<em>Đã khóa</em>':''}<small>${esc(p.id.slice(0,8))} · ${when(p.updated)}</small></span><span>${number(p.coins)} vàng<small>${number(p.xp)} EXP</small></span></button>`).join('')||'<p class="empty">Không có kết quả.</p>')+pager(start,data.more)
}
async function openProfile(id){
 const {player}=await api('player',{id});
 if(tab!=='people'){tab='people';shell(false)}
 editor(player)
}
function profileDiff(before,after){
 const rows=[];
 function add(title,old,value){if(old!==value)rows.push({title,old,value})}
 add('Tên',before.name,after.name);
 add('Tài khoản',before.blocked?'Đã khóa':'Đang mở',after.blocked?'Đã khóa':'Đang mở');
 for(const k of keys(before.values,after.values))add(model.resources[k],before.values[k]??'—',after.values[k]??'—');
 const inventory=p=>new Map([
  ...p.items.map(k=>['Trang phục · '+(model.byKey.get(k)?.name||k)+' #'+k,1]),
  ...p.ownedPets.map(id=>['Pet · '+(model.petCatalog.find(v=>v.id===id)?.name||id),1]),
  ...p.ownedFishList.map(f=>['Cá · '+f.name+' #'+f.key,'Bậc '+f.form+(f.rare?' ★':'')]),
  ...p.ownedNest.map(({id,n})=>['Tổ Ấm · '+(model.nestCatalog.find(v=>v.id===id)?.name||id),n])
 ]);
 const a=inventory(before),b=inventory(after);
 for(const key of new Set([...a.keys(),...b.keys()]))add(key,a.get(key)??'—',b.get(key)??'—');
 return rows
}
function editor(p){
 profileDirty=false;lastPlayer=p;window.scrollTo(0,0);
 const items=model.catalog.filter(item=>item.heroes.includes(p.hero)&&!p.items.includes(item.key));
 const ownedPets=new Set(p.ownedPets||[]);
 const petList=(model.petCatalog||[]).filter(pet=>!ownedPets.has(pet.id));
 const petCount=model.petCatalog.length,fishList=model.fishCatalog||[];
 const ownedFishList=p.ownedFishList||[];
 const fishRoom=Math.max(0,model.tankSize-(p.fish||0)-(p.hasEgg?1:0));
 $('#view').innerHTML=`<div class="row spread"><button id="return">${icon('back')} Danh sách</button><span class="row profileTools"><button id="writeMail">${icon('mail')} Gửi thư</button><button id="checkpoint">${icon('backup')} Tạo mốc</button><button id="forgotten">${icon('key')} Quên mật khẩu</button><button id="playerHistory">${icon('history')} Lịch sử</button></span></div><form id="player"><section>
 <h2>${esc(p.name)} · ${esc(p.id.slice(0,8))}</h2><p>Bản ${p.rev} · ${when(p.updated)} · ${number(p.pets)} Pet · ${number(p.fish)} cá · ${number(p.harvests)} điểm vườn</p>
 ${p.codeUntil?`<p>Mã đặt lại mật khẩu đang chờ dùng, hết hạn ${when(p.codeUntil)}.</p>`:p.resetAt?`<p>Đã đặt lại mật khẩu ${when(p.resetAt)}.</p>`:''}
 <div class="grid"><label>Tên hiển thị<input name="nickname" required value="${esc(p.name)}" maxlength="14"></label>
 ${check('name="blocked"','Khóa tài khoản online',p.blocked)}
 ${p.hasArchive?check('name="restoreArchive"','Khôi phục vườn, Pet & cá cũ',false):''}</div></section>
 <div class="profileJumps">${[['petSearch','Pet'],['fishSearch','Cá'],['giftSearch','Trang phục'],...(p.hasNest?[['nestSearch','Tổ Ấm']]:[]),['balance','Tài nguyên'],['savePanel','Lưu hồ sơ']].map(([k,label])=>`<button type="button" data-jump="${k}">${label}</button>`).join('')}</div>
 <section><h2>Pet (${number(p.pets)}/${petCount})</h2>
 <div class="filters"><input type="search" id="petSearch" aria-label="Tìm Pet" placeholder="Tìm tên hoặc phẩm Pet">
 <select name="petGift" aria-label="Tặng Pet"></select></div>
 <div id="petGifts"></div><small id="petGiftCount"></small>
 ${ownedPets.size?'<small>Đang có (bấm để đánh dấu xóa):</small><div id="ownedPets" class="ownedList"></div>':''}</section>
 <section><h2>Cá (${number(p.fish)}/${model.tankSize}${p.hasEgg?' · 1 trứng':''})</h2>
 <div class="filters"><input type="search" id="fishSearch" aria-label="Tìm Cá" placeholder="Tìm loài cá">
 <select name="fishGift" aria-label="Tặng Cá"></select></div>
 <div id="fishGifts"></div><small id="fishGiftCount"></small>
 ${ownedFishList.length>1?'<small>Đang có trong bể (bấm để đánh dấu xóa, luôn giữ ít nhất 1 con đang ở bể):</small><div id="ownedFish" class="ownedList"></div>':''}</section>
 <section><h2>Trang phục (${p.items.length} món)</h2>
 <div class="filters"><input type="search" id="giftSearch" aria-label="Tìm quà" placeholder="Tìm món hoặc nhóm">
 <select name="gift" aria-label="Tặng trang phục"></select></div>
 <div id="gifts"></div><small id="giftCount"></small>
 ${p.items.length?'<small>Đang sở hữu (bấm để đánh dấu xóa):</small><div id="ownedItems" class="ownedList"></div>':''}</section>
 ${p.hasNest?`<section><h2>Đồ Tổ Ấm (${number(p.nestThings)} món)</h2>
 <div class="filters"><input type="search" id="nestSearch" aria-label="Tìm đồ Tổ Ấm" placeholder="Tìm tên đồ">
 <select name="nestGift" aria-label="Tặng đồ Tổ Ấm"></select></div>
 <div id="nestGifts"></div><small id="nestGiftCount"></small><small>Kho đồ · Chỉ được thu hồi số lượng dư, không dùng trong nhà hoặc bản bố trí đã lưu.</small><div id="ownedNest" class="ownedList"></div></section>`:''}
 <section id="balance"><h2>Tài nguyên &amp; tiến độ</h2><div class="grid">${Object.entries(p.values).map(([k,v])=>`<label>${model.resources[k]}<input type="number" name="${k}" min="${k==='nest.level'?1:0}" max="${model.limits[k]}" required value="${esc(v)}"></label>`).join('')}</div></section>
 <section id="savePanel"><label>Lý do cập nhật<input name="reason" required maxlength="100" placeholder="Ghi vào lịch sử, không nhập thông tin riêng tư"></label>
 <p>Chỉnh sửa hồ sơ có hiệu lực ngay. Người chơi sẽ tự động đồng bộ về máy khi ở sảnh.</p>
 <button class="primary">Lưu hồ sơ</button></section></form>`;
 const form=$('#player');
 for(const button of form.querySelectorAll('[data-jump]'))button.onclick=()=>{
  const el=document.getElementById(button.dataset.jump);
  el.closest('section').scrollIntoView({block:'start'});
  (el.matches('input')?el:el.querySelector('input'))?.focus({preventScroll:true})
 };
 const revokeNest=new Map();
 const gifts=new Set(),select=form.elements.gift;
 const petGifts=new Set(),petSelect=form.elements.petGift;
 const fishGifts=[],fishSelect=form.elements.fishGift;
 const nestGifts=new Map(),nestSelect=form.elements.nestGift,nestById=new Map(model.nestCatalog.map(x=>[x.id,x]));
 const revokeItems=new Set(),revokePets=new Set(),revokeFish=new Set();
 const petById=new Map((model.petCatalog||[]).map(x=>[x.id,x]));
 const fishById=new Map(fishList.map(x=>[x.id,x]));
 function giftOptions(){
  const q=fold($('#giftSearch').value);
  const available=items.filter(i=>!gifts.has(i.key)&&fold(i.name+' '+i.group+' '+i.key).includes(q));
  select.disabled=!available.length||gifts.size>=30;
  select.innerHTML=`<option value="">${!available.length?'Không có món phù hợp':gifts.size>=30?'Đã chọn 30 món':'Chọn món chưa sở hữu'}</option>`+
   available.map(i=>`<option value="${i.key}">${esc(i.name)} · ${esc(i.group)}</option>`).join('');
  $('#giftCount').textContent=gifts.size?'Đã chọn tặng '+gifts.size+'/30 món':'Chỉ hiện món phù hợp với nhân vật.'
 }
 function petOptions(){
  const q=fold($('#petSearch').value);
  const available=petList.filter(i=>!petGifts.has(i.id)&&fold(i.name+' '+i.grade).includes(q));
  petSelect.disabled=!available.length;
  petSelect.innerHTML=`<option value="">${!available.length?'Đã sở hữu đủ hoặc không khớp':'Chọn Pet chưa sở hữu'}</option>`+
   available.map(i=>`<option value="${i.id}">${esc(i.name)} · ${esc(i.grade)}</option>`).join('');
  $('#petGiftCount').textContent=petGifts.size?'Đã chọn tặng '+petGifts.size+' Pet':'Chỉ hiện Pet người chơi chưa có.'
 }
 function fishOptions(){
  const q=fold($('#fishSearch').value);
  const available=fishList.filter(i=>fold(i.name).includes(q));
  const left=Math.max(0,fishRoom+revokeFish.size-fishGifts.length);
  fishSelect.disabled=!available.length||!left;
  fishSelect.innerHTML=`<option value="">${!left?(p.hasEgg?'Bể đã đủ chỗ (đang ấp 1 trứng)':'Bể cá đã đủ '+model.tankSize+' con'):!available.length?'Không tìm thấy loài cá':'Chọn loài cá để tặng'}</option>`+
   available.map(i=>`<option value="${i.id}">${esc(i.name)}</option>`).join('');
  $('#fishGiftCount').textContent=fishGifts.length?'Đã chọn tặng '+fishGifts.length+' cá (còn '+left+' chỗ)':p.hasEgg?'Bể đang ấp 1 trứng nên giữ 1 chỗ trống (tối đa '+model.tankSize+' cá).':'Có thể tặng nhiều con cùng loài, tối đa '+model.tankSize+' cá trong bể.'
 }
 function refreshNest(){
  if(!nestSelect)return;
  const q=fold($('#nestSearch').value),available=model.nestCatalog.filter(i=>fold(i.name).includes(q)),full=nestGifts.size>=30;
  nestSelect.disabled=!available.length||full;
  nestSelect.innerHTML=`<option value="">${full?'Đã chọn 30 món':available.length?'Chọn món để tặng':'Không tìm thấy món'}</option>`+available.map(i=>`<option value="${esc(i.id)}">${esc(i.name)}</option>`).join('');
  $('#nestGifts').innerHTML=Array.from(nestGifts,([id,n])=>`<button type="button" data-remove-nest="${esc(id)}" title="Bớt một món">+ ${esc(nestById.get(id).name)}${n>1?' × '+n:''} ×</button>`).join('');
  $('#nestGiftCount').textContent=nestGifts.size?'Chọn lại cùng món để tặng thêm, bấm vào món để bớt.':'Đồ tặng vào kho của ngôi nhà.';
  const owned=$('#ownedNest');
  owned.innerHTML=p.ownedNest.map(({id,n,free})=>{
   const name=nestById.get(id)?.name||id,count=revokeNest.get(id)||0;
   return `<label class="stockItem" data-needle="${esc(name+' '+id)}">${esc(name)} × ${n}
   <small>${free?'Thu hồi tối đa '+Math.min(20,free):'Đang dùng hoặc đồ gốc'}</small>
   ${free?`<input aria-label="Thu hồi ${esc(name)}" type="number" data-take="${esc(id)}" min="0" max="${Math.min(20,free)}" required value="${count}">`:''}</label>`
  }).join('');
  filterOwned('nestSearch','ownedNest');checkEdited()
 }
 function filterOwned(from,to){
  const q=fold($('#'+from).value);
  for(const item of document.querySelectorAll('#'+to+' > *')){
   item.hidden=!!q&&!fold(item.dataset.needle||item.title||item.textContent).includes(q)
  }
 }
 function refreshOwned(){
  const op=$('#ownedPets');
  if(op)op.innerHTML=[...ownedPets].map(id=>`<button type="button" data-del-pet="${id}" data-needle="${esc((petById.get(id)?.name||id)+' '+(petById.get(id)?.grade||''))}" class="${revokePets.has(id)?'marked':''}">${esc(petById.get(id)?.name||('Pet '+id))} ${revokePets.has(id)?'↩':'×'}</button>`).join('');
  const of=$('#ownedFish');
  if(of)of.innerHTML=ownedFishList.map(f=>`<button type="button" data-del-fish="${f.key}" class="${revokeFish.has(f.key)?'marked':''}">${esc(f.name)} #${f.key}${f.diving?' (lặn)':''}${f.rare?' ★':''} ${revokeFish.has(f.key)?'↩':'×'}</button>`).join('');
  const oi=$('#ownedItems');
  if(oi)oi.innerHTML=p.items.map(k=>`<button type="button" data-del-item="${k}" data-needle="${esc((model.byKey.get(k)?.name||k)+' '+(model.byKey.get(k)?.group||'')+' '+k)}" class="${revokeItems.has(k)?'marked':''}">${esc(model.byKey.get(k)?.name||k)} ${revokeItems.has(k)?'↩':'×'}</button>`).join('');
  filterOwned('giftSearch','ownedItems');filterOwned('petSearch','ownedPets');filterOwned('fishSearch','ownedFish');
  fishOptions();checkEdited()
 }
 function refreshGifts(){
  giftOptions();
  $('#gifts').innerHTML=Array.from(gifts,k=>`<button type="button" data-remove="${k}" title="Bỏ món">+ ${esc(model.byKey.get(k).name)} ×</button>`).join('');
  checkEdited()
 }
 function refreshPets(){
  petOptions();
  $('#petGifts').innerHTML=Array.from(petGifts,id=>`<button type="button" data-remove-pet="${id}" title="Bỏ Pet">+ ${esc(petById.get(id)?.name||('Pet '+id))} ×</button>`).join('');
  checkEdited()
 }
 function refreshFish(){
  fishOptions();
  $('#fishGifts').innerHTML=fishGifts.map((id,idx)=>`<button type="button" data-remove-fish="${idx}" title="Bỏ cá">+ ${esc(fishById.get(id)?.name||('Cá '+id))} ×</button>`).join('');
  checkEdited()
 }
 function checkEdited(){
  profileDirty=!!revokeNest.size||!!gifts.size||!!petGifts.size||!!fishGifts.length||!!nestGifts.size||!!revokeItems.size||!!revokePets.size||!!revokeFish.size||Array.from(form.elements).some(n=>n.name&&!['gift','petGift','fishGift','nestGift'].includes(n.name)&&(n.type==='checkbox'?n.checked!==n.defaultChecked:n.value!==n.defaultValue))
 }
 form.oninput=checkEdited;
 $('#giftSearch').oninput=()=>{giftOptions();filterOwned('giftSearch','ownedItems')};
 $('#petSearch').oninput=()=>{petOptions();filterOwned('petSearch','ownedPets')};
 $('#fishSearch').oninput=()=>{fishOptions();filterOwned('fishSearch','ownedFish')};
 select.onchange=()=>{if(select.value){gifts.add(select.value);refreshGifts()}};
 petSelect.onchange=()=>{if(petSelect.value){petGifts.add(Number(petSelect.value));refreshPets()}};
 fishSelect.onchange=()=>{if(fishSelect.value&&fishGifts.length<fishRoom+revokeFish.size){fishGifts.push(Number(fishSelect.value));refreshFish()}};
 $('#gifts').onclick=e=>{const k=e.target.closest('button')?.dataset.remove;if(k){gifts.delete(k);refreshGifts()}};
 $('#petGifts').onclick=e=>{const k=e.target.closest('button')?.dataset.removePet;if(k){petGifts.delete(Number(k));refreshPets()}};
 $('#fishGifts').onclick=e=>{const k=e.target.closest('button')?.dataset.removeFish;if(k!==undefined){fishGifts.splice(Number(k),1);refreshFish()}};
 if(nestSelect){
  $('#nestSearch').oninput=refreshNest;
  $('#ownedNest').oninput=e=>{
   const el=e.target,id=el.dataset.take;
   if(el.valueAsNumber>0)revokeNest.set(id,el.valueAsNumber);else revokeNest.delete(id);
   el.closest('label').classList.toggle('marked',revokeNest.has(id));checkEdited()
  };
  nestSelect.onchange=()=>{const id=nestSelect.value;if(id){nestGifts.set(id,Math.min(20,(nestGifts.get(id)||0)+1));refreshNest()}};
  $('#nestGifts').onclick=e=>{const id=e.target.closest('button')?.dataset.removeNest;if(id){const n=nestGifts.get(id)-1;if(n)nestGifts.set(id,n);else nestGifts.delete(id);refreshNest()}}
 }
 $('#ownedPets')?.addEventListener('click',e=>{const id=Number(e.target.closest('button')?.dataset.delPet);if(!id)return;if(revokePets.has(id))revokePets.delete(id);else revokePets.add(id);refreshOwned()});
 $('#ownedFish')?.addEventListener('click',e=>{const fk=e.target.closest('button')?.dataset.delFish;if(fk===undefined)return;const n=Number(fk);if(revokeFish.has(n))revokeFish.delete(n);else{const leftActive=ownedFishList.filter(f=>!f.diving&&!revokeFish.has(f.key)&&f.key!==n).length;if(ownedFishList.length-revokeFish.size>1&&leftActive>=1)revokeFish.add(n);else toast('Cần giữ lại ít nhất 1 con cá đang ở trong bể (không đi lặn).')}refreshOwned()});
 $('#ownedItems')?.addEventListener('click',e=>{const k=e.target.closest('button')?.dataset.delItem;if(!k)return;if(revokeItems.has(k))revokeItems.delete(k);else revokeItems.add(k);refreshOwned()});
 giftOptions();petOptions();refreshNest();refreshOwned();sync();
 form.onsubmit=e=>{
  e.preventDefault();
  const data=new FormData(form),patch={},details=[];
  const name=data.get('nickname').trim(),reason=data.get('reason').trim();
  if(/[<>]/.test(name+reason))return toast('Bỏ dấu < và > trong tên hoặc lý do.');
  if(!name||!reason)return toast('Điền tên và lý do cập nhật.');
  if(name!==p.name){patch.name=name;details.push('Tên mới '+name)}
  if(data.has('blocked')!==p.blocked){patch.blocked=!p.blocked;details.push(p.blocked?'Mở khóa':'Khóa đăng nhập và lưu online. Phòng đang chơi có thể vẫn tiếp tục.')}
  if(p.hasArchive&&data.has('restoreArchive')){patch.restoreArchive=true;details.push('Khôi phục vườn, Pet & cá cũ')}
  if(revokePets.size){patch.revokePets=[...revokePets];details.push('Xóa Pet '+patch.revokePets.map(id=>petById.get(id)?.name||id).join(', '))}
  if(petGifts.size){patch.grantPets=[...petGifts];details.push('Tặng Pet '+patch.grantPets.map(id=>petById.get(id)?.name||id).join(', '))}
  if(revokeFish.size){patch.revokeFish=[...revokeFish];details.push('Thu hồi cá '+patch.revokeFish.map(key=>ownedFishList.find(f=>f.key===key).name+' #'+key).join(', '))}
  if(fishGifts.length){patch.grantFish=[...fishGifts];details.push('Tặng cá '+patch.grantFish.map(id=>fishById.get(id)?.name||id).join(', '))}
  if(revokeItems.size>50)return toast('Tối đa 50 trang phục mỗi lần thu hồi.');
  if(revokeItems.size){patch.revoke=[...revokeItems];details.push('Xóa '+patch.revoke.map(k=>model.byKey.get(k)?.name||k).join(', '))}
  if(gifts.size){patch.grant=[...gifts];details.push('Tặng '+patch.grant.map(k=>model.byKey.get(k).name).join(', '))}
  if(revokeNest.size){
   if(revokeNest.size>30)return toast('Tối đa 30 loại đồ mỗi lần thu hồi.');
   if([...revokeNest.keys()].some(id=>nestGifts.has(id)))return toast('Không thể vừa tặng vừa thu hồi cùng một món.');
   patch.revokeNest=[...revokeNest];details.push('Thu hồi đồ Tổ Ấm '+patch.revokeNest.map(([id,n])=>nestById.get(id).name+' × '+n).join(', '))
  }
  if(nestGifts.size){patch.grantNest=[...nestGifts];details.push('Tặng đồ Tổ Ấm '+patch.grantNest.map(([id,n])=>nestById.get(id).name+(n>1?' × '+n:'')).join(', '))}
  for(const [k,v] of Object.entries(p.values)){
   const n=Number(data.get(k));
   if(n!==v){patch[k]=n;details.push(model.resources[k]+' '+number(v)+' → '+number(n))}
  }
  if(!details.length)return toast('Chưa thay đổi hồ sơ.');
  run(async()=>{
   if(!await confirmChange('Cập nhật '+p.name+'?',details.join('\n')+'\nLý do · '+reason,'Lưu ngay'))return;
   try{
    const result=await api('edit',{id:p.id,rev:p.rev,patch,reason});
    if(p.blocked!==result.player.blocked)model.locked+=result.player.blocked?1:-1;
    editor(result.player);toast('Đã lưu hồ sơ.')
   }catch(err){
    if(err.status!==409)throw err;
    const {player}=await api('player',{id:p.id});
    const changed=Object.keys(p.values).filter(k=>p.values[k]!==player.values[k]).map(k=>({title:model.resources[k],old:number(p.values[k]),value:number(player.values[k])}));
    if(await confirmChange('Hồ sơ đã thay đổi','Máy chủ đang ở bản '+player.rev+'. Tải lại sẽ bỏ phần đang sửa. Hủy để giữ nội dung và kiểm tra lại.','Tải bản mới',changed))editor(player)
   }
  })
 }
}
// The code is shown once. Its keyed hash is all the server keeps.
function resetPassword(p){
 modal.innerHTML=`<form><h2 id="confirmTitle">Đặt lại mật khẩu cho ${esc(p.name)}</h2>
 <p>Tên hiển thị có thể trùng nhau. Chỉ cấp mã khi chắc người nhắn là chủ tài khoản. Hỏi tên đăng nhập và thứ chỉ họ thấy, như số vàng và kim cương. Bạn bè xem được Pet, cá và vườn nên đừng dựa vào đó.</p>
 <label>Tên đăng nhập người chơi báo<input name="account" required minlength="3" maxlength="24" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
 <label>Bạn đã xác minh bằng cách nào<input name="reason" required maxlength="100" autocomplete="off" placeholder="Ghi vào lịch sử, không nhập thông tin riêng tư"></label>
 ${p.codeUntil?'<p>Mã đang chờ dùng sẽ bị hủy.</p>':''}<p role="alert" class="wrong"></p>
 <div class="row end"><button type="button" id="cancel">Hủy</button><button class="primary">Cấp mã</button></div></form>`;
 const form=modal.querySelector('form'),note=$('.wrong'),submit=form.querySelector('.primary');
 let result;
 form.onsubmit=async e=>{
  e.preventDefault();if(submit.disabled)return;
  const {account,reason}=Object.fromEntries(new FormData(form));
  if(/[<>]/.test(reason)||!reason.trim()){note.textContent='Điền cách xác minh, không dùng dấu < và >.';return}
  submit.disabled=true;note.textContent='';
  try{
   result=await api('resetCode',{id:p.id,rev:p.rev,account,reason});
   const code=result.code.match(/.{4}/g).join('-'),until=when(result.player.codeUntil);
   modal.innerHTML=`<h2 id="confirmTitle">Mã cho ${esc(p.name)}</h2><div class="device"><code id="resetCode">${code}</code><button id="copyReset">${icon('copy')} Sao chép tin nhắn</button></div>
   <p id="resetMessage">Mã đặt lại mật khẩu Đảo Bí Ẩn: ${code}. Mở game, bấm Quên mật khẩu?, nhập tên đăng nhập, mã này và mật khẩu mới. Mã dùng một lần, trước ${until}.</p>
   <p>Gửi tin này cho đúng người chơi. Đóng cửa sổ là không xem lại được mã, khi đó hãy cấp mã mới.</p><p role="status"></p><div class="row end"><button id="yes" class="primary">Xong</button></div>`;
   $('#yes').onclick=()=>modal.close();
   $('#copyReset').onclick=async()=>{
    const said=modal.querySelector('[role=status]');
    try{await navigator.clipboard.writeText($('#resetMessage').textContent);said.textContent='Đã sao chép.'}
    catch{getSelection().selectAllChildren($('#resetMessage'));said.textContent='Nhấn giữ tin nhắn và chọn Sao chép.'}
   }
  }catch(err){
   if(err.status===403){modal.close();return}
   note.textContent=err.status===409?'Người chơi vừa lưu bản mới. Đóng, mở lại hồ sơ rồi thử lại.':err.status?err.message:'Chưa nhận được phản hồi. Đóng, mở lại hồ sơ rồi thử lại.';
   submit.disabled=false
  }
 };
 return new Promise(resolve=>{
  modal.onclose=()=>{modal.replaceChildren();resolve(result?.player)};
  $('#cancel').onclick=()=>modal.close();
  modal.showModal();modal.scrollTop=0
 })
}
// Lines in the history that belong to no single player.
let historyQuery='';
const shared={mail:'Hộp thư',gift:'Quà chung',topup:'Nạp tiền'};
async function historyList(before=Number.MAX_SAFE_INTEGER){
 const scope=historyScope,query=historyQuery;
 const {events,more}=await api('history',{before,scope,query});
 if(tab!=='history'||historyScope!==scope||historyQuery!==query)return;
 const site=historyScope==='site',personal=historyScope.length===64;
 if(before===Number.MAX_SAFE_INTEGER){
  $('#view').innerHTML=`<section><div class="row spread"><h2>${personal?'Hồ sơ '+esc(historyScope.slice(0,8)):'Thay đổi gần đây'}</h2>
   ${personal?`<button data-id="${esc(historyScope)}">Mở hồ sơ</button>`:'<button data-restore="0">Cấu hình gốc</button>'}</div>
   <form id="findHistory" class="searchBox">${icon('search')}<input type="search" aria-label="Tìm lịch sử" value="${esc(historyQuery)}" maxlength="80" placeholder="Mã đơn, mã hồ sơ, lý do…"><button>Tìm</button></form>
   <div class="segments auditTabs">${Object.entries({all:'Tất cả',attention:'Cần xem',players:'Người chơi',topup:'Nạp tiền',gift:'Quà chung',site:'Cấu hình',mail:'Hộp thư'}).map(([k,v])=>`<button data-scope="${k}" aria-pressed="${historyScope===k}">${v}</button>`).join('')}</div>
   ${scope==='attention'?'<p>Trừ vàng hoặc kim cương, đổi khóa tài khoản, khôi phục hồ sơ hoặc thiếu bản sao. Hãy xem lý do trước khi hoàn tác.</p>':''}
   <div id="list" class="events"></div></section>`;
  $('#findHistory').onsubmit=e=>{e.preventDefault();historyQuery=$('#findHistory input').value.trim();run(()=>historyList())}
 }
 $('#older')?.remove();
 $('#list').insertAdjacentHTML('beforeend',events.map(e=>{
  const flags=[e.undone?'Đã hoàn tác':'',e.attention&&!e.undone?'Cần xem':'',e.target.length===64&&!e.whole?'Không có bản sao toàn bộ':''].filter(Boolean);
  const actions=e.target==='site'
   ?`<button data-restore="${e.revision}">Dùng bản ${e.revision}</button>`
   :`<span class="row">${e.single?`<button data-undo="${e.seq}" data-at="${e.at}" data-target="${esc(e.target)}">Hoàn tác</button>`:''}${e.whole?`<button data-undo="${e.seq}" data-whole="true" data-target="${esc(e.target)}" data-at="${e.at}" class="danger">${e.revision<0?'Khôi phục mốc':'Khôi phục cả hồ sơ'}</button>`:''}${personal||site||Object.hasOwn(shared,e.target)?'':`<button data-id="${esc(e.target)}">${esc(e.target.slice(0,8))}</button>`}</span>`;
  return `<div class="line"><span><small>${e.target==='site'?'Cấu hình · Bản '+e.revision:shared[e.target]||'Hồ sơ · Bản '+(e.revision<0?-e.revision-1:e.revision)} · ${when(e.at)}</small>${esc(e.summary)}${flags.length?'<small><em>'+flags.join(' · ')+'</em></small>':''}<small>#${e.seq} · ${e.device==='system'?'Tự động':'Thiết bị '+esc(e.device)}</small></span>${actions}</div>`
 }).join('')+(more?`<button id="older" data-before="${events.at(-1).seq}">Xem thêm</button>`:events.length?'':'<p class="empty">Chưa có thay đổi.</p>'))
}
root.addEventListener('input',e=>{
 const n=e.target,d=n.dataset;
 if(!draft||n.closest('#player'))return;
 if(n.id==='registration')draft.registration=n.checked;
 if(d.colour)ownLook({[d.colour]:n.value});
 if(n.id==='lookStars')ownLook({stars:n.checked});
 if(n.id==='theme'){$('.sample').dataset.theme=n.value;draft.theme=n.value}
 if(d.num||d.unit||d.flag){numberInput(n);if(tab==='guard')gardenMark()}
 if(d.mode)draft.closed=Object.keys(model.features).filter(k=>k===d.mode?!n.checked:draft.closed.includes(k));
 for(const [key,obj] of [['text',draft.text],['name',draft.labels],['price',draft.prices]]){
  if(!d[key])continue;
  const id=d[key],value=n.value.trim();
  if(key==='price'){
   const invalid=n.validity.badInput||value&&(!Number.isSafeInteger(+value)||+value<1||+value>1000000);
   n.setAttribute('aria-invalid',String(!!invalid));
   if(invalid)obj[id]=value?Number(value):0;
   else if(!value||+value===model.byKey.get(id).price)delete obj[id];
   else obj[id]=+value;
   n.nextElementSibling.disabled=!Object.hasOwn(obj,id)
  }else if(!value||key==='name'&&value===model.features[id])delete obj[id];
  else obj[id]=value
 }
 sync()
});
// Reapply only edited fields to a newer server snapshot. A conflicting
// field needs a second review and never triggers an automatic publish.
async function reconcile(){
 const latest=await api('home');
 const next=structuredClone(latest.settings),local=differences(model.settings,draft);
 const remote=differences(model.settings,latest.settings);
 const conflicts=[];
 for(const row of local){
  const {section,key,after}=row;
  const other=remote.find(r=>r.section===section&&r.key===key);
  if(other&&other.after!==after)conflicts.push({...row,old:other.value});
  if(!key)next[section]=after;
  else if(section==='closed'){
   const closed=new Set(next.closed);
   if(after)closed.add(key);else closed.delete(key);
   next.closed=Object.keys(latest.features).filter(k=>closed.has(k))
  }else if(section==='numbers'){
   next.numbers??={};
   if(after===latest.numbers.flatMap(g=>g.fields).find(f=>f.id===key)?.base)delete next.numbers[key];else next.numbers[key]=after
  }else if(after===undefined)delete next[section][key];
  else next[section][key]=after
 }
 if(conflicts.length&&!await confirmChange('Có thay đổi trùng nhau','So sánh bản '+latest.rev+' với phần bạn sửa. Tiếp tục để giữ phần sửa trong bản nháp.','Giữ trong nháp',conflicts))return;
 setModel(latest);draft=next;draft.numbers??={};
 await shell();
 toast(dirty()?'Đã ghép với bản '+model.rev+'. Kiểm tra lại trước khi xuất bản.':'Đã tải bản '+model.rev+'.')
}
async function publish(){
 const invalid=Object.entries(draft.prices).find(([,n])=>!Number.isInteger(n)||n<1||n>1000000);
 if(invalid){
  const product=model.byKey.get(invalid[0]);
  productQuery=product.name;category=product.group;customOnly=false;shopStart=0;tab='shop';shell();
  document.getElementById('price-'+invalid[0])?.focus();
  return toast('Giá phải từ 1 đến 1.000.000 vàng. Kiểm tra '+product.name)
 }
 const wrong=[...model.fields.values()].find(f=>(f.id in draft.numbers||f.rising)&&numberProblem(f));
 if(wrong?.group.id==='games.guardLevels'){
  garden.level=+wrong.id.split('.')[2];garden.part='levels';tab='guard';await shell();
  document.getElementById('n-'+wrong.id)?.focus();
  return toast(numberTitle(wrong)+'. '+numberProblem(wrong))
 }
 if(wrong){
  numberQuery='';changedOnly=false;numberArea=wrong.group.area;numberGroup=wrong.group.id;tab='numbers';shell();
  document.getElementById('n-'+wrong.id)?.focus();
  return toast(numberTitle(wrong)+'. '+numberProblem(wrong))
 }
 const rows=differences(model.settings,draft);
 if(!rows.length)return;
 if(rows.some(r=>typeof r.after==='string'&&/[<>]/.test(r.after)))return toast('Bỏ dấu < và > trong nội dung hoặc tên mục.');
 if(!await confirmChange('Xuất bản '+rows.length+' thay đổi?','Con số mới áp dụng cho mọi người chơi online trong vài giây, không cần cập nhật game. Lời chào, màu và giá quần áo hiện khi mở lại game.','Xuất bản',rows))return;
 let result;
 try{result=await api('publish',{rev:model.rev,settings:draft})}
 catch(err){if(err.status===409)return reconcile();throw err}
 Object.assign(model,result);model.published=Date.now();draft=structuredClone(model.settings);draft.numbers??={};
 await shell();toast('Đã lưu cấu hình bản '+model.rev+'.')
}
root.addEventListener('click',e=>{
 const n=e.target.closest('button');
 if(n?.id==='menuToggle'||n?.id==='closeMenu'){drawer(n.id==='menuToggle');return}
 if(!n||!root.contains(n)||n.closest('form'))return;
 run(async()=>{
  const d=n.dataset;
  if('results' in d){numberView(+d.results);window.scrollTo(0,0);return}
  if(tab==='mail'&&d.tab&&post.dirty()&&!await confirmChange('Rời trang soạn thư?','Thư đang viết chưa được gửi.','Bỏ thư nháp'))return;
  if(n.id==='copy'||d.code){
   try{await navigator.clipboard.writeText(d.code||code);toast('Đã sao chép mã thiết bị.')}
   catch{
    const range=document.createRange();
    range.selectNodeContents(d.code?n.closest('.line').querySelector('code'):$('#code'));
    const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
    toast('Nhấn giữ mã thiết bị và chọn Sao chép.')
   }
   return
  }
  if(n.id==='retry')return start();
  if(n.id==='reload')return reconcile();
  if(n.id==='lockedList'){tab='people';accountStatus='blocked';offset=0;query='';return shell()}
  if(d.area){numberArea=d.area;numberGroup='';numberQuery='';changedOnly=false;if(tab!=='numbers'){tab='numbers';return shell()}return numberView()}
  if('group' in d){numberGroup=d.group;numberView();window.scrollTo(0,0);return}
  if(d.back){
   const f=model.fields.get(d.back);delete draft.numbers[f.id];shownUnit.delete(f.id);
   n.closest('.num').outerHTML=fieldHtml(f,f.group.table?f.label:listItem(f));markNumber(f);if(tab==='guard')gardenMark();sync();return
  }
  if(d.copy||d.paid||d.seen||'orders' in d||n.id.startsWith('topup'))return topupClick(n,d);
  if(d.part||d.garden||d.gardenLevel||d.trial||d.plain){return gardenClick(d)}
  if(d.origin){for(const f of model.numbers.find(g=>g.id===d.origin).fields){delete draft.numbers[f.id];shownUnit.delete(f.id)}if(tab==='guard')gardenView();else numberView();sync();return}
  if(d.reset){delete draft.prices[d.reset];goods(shopStart);sync();return}
  if(d.scope){historyScope=d.scope;return historyList()}
  if(profileDirty&&n.id!=='checkpoint'&&!await confirmChange('Rời hồ sơ?','Những chỉnh sửa chưa lưu sẽ bị mất.','Rời hồ sơ'))return;
  if(n.id==='publish')return publish();
  if(n.id==='discard'&&await confirmChange('Bỏ bản nháp?','Phục hồi cấu hình đã xuất bản.','Bỏ sửa')){draft=structuredClone(model.settings);draft.numbers??={};return shell()}
  if(n.id==='forgotten'){
   const player=await resetPassword(lastPlayer);
   if(player)editor(player);
   return
  }
  if(n.id==='writeMail'){tab='mail';shell(false);return post.show(lastPlayer)}
  if(n.id==='checkpoint'){
   const reason=await askReason('Tạo điểm khôi phục cho '+lastPlayer.name+'?','Chỉ lưu dữ liệu trên máy chủ ở bản '+lastPlayer.rev+'. Không gồm sửa đổi chưa lưu. Mỗi bản tạo được một mốc.','Tên mốc hoặc lý do','Tạo mốc');
   if(reason){await api('checkpoint',{id:lastPlayer.id,rev:lastPlayer.rev,reason});toast('Đã sao lưu. Mở Lịch sử để khôi phục.')}
   return
  }
  if(n.id==='playerHistory'){historyQuery='';historyScope=lastPlayer.id;tab='history';return shell()}
  if(d.look){if(d.look==='custom')ownLook({});else{draft.colors={id:d.look};paintLooks()}sync();return}
  if(d.tab){
   if(d.tab==='history'){historyScope='all';historyQuery=''}
   if(d.tab==='numbers'){numberGroup=numberQuery='';changedOnly=false}
   if(d.tab==='topup'){orderStart=0;orderStatus=''}
   if(d.tab==='people'&&tab!=='people'){accountStatus='all';offset=0;query=''}
   tab=d.tab;return shell()
  }
  if(d.start){
   if(tab==='shop')goods(+d.start);
   else if(tab==='topup'){orderStart=+d.start;return topup()}
   else await players(+d.start);
   window.scrollTo(0,0);return
  }
  if(n.id==='return'){await people();window.scrollTo(0,listTop);return}
  if(d.id){listTop=tab==='people'?window.scrollY:0;return openProfile(d.id)}
  if(d.before)return historyList(+d.before);
  if(d.restore){
   const {settings}=await api('revision',{rev:+d.restore});
   const rows=differences(draft,settings);
   if(!rows.length)return toast('Bản này trùng với cấu hình đang xem.');
   if(await confirmChange('Dùng cấu hình bản '+d.restore+'?','Thay bản nháp hiện tại. Chỉ xuất bản sau khi bạn xác nhận lại.','Tạo bản nháp',rows)){
    draft=settings;draft.numbers??={};tab='home';return shell()
   }
  }
  if(d.undo&&d.target){
   const {player}=await api('player',{id:d.target});
   const whole=!!d.whole;
   const {after,summary}=await api('previewUndo',{id:player.id,rev:player.rev,seq:+d.undo,whole});
   const rows=profileDiff(player,after);
   const label=player.name+' · '+player.id.slice(0,8);
   const reason=await askReason(whole?'Khôi phục toàn bộ '+label+'?':'Hoàn tác cho '+label+'?',
    when(+d.at||Date.now())+' · '+summary+(whole?'\nMọi tiến độ sau mốc này sẽ bị thay thế, bao gồm các phần không hiện trong bảng. Mật khẩu và thư giữ nguyên.':'\nCác thay đổi khác vẫn được giữ.'),'Lý do thay đổi',whole?'Khôi phục cả hồ sơ':'Hoàn tác',rows);
   if(!reason)return;
   const result=await api('undoPlayer',{id:player.id,rev:player.rev,seq:+d.undo,reason,...(whole?{whole}:{})});
   if(player.blocked!==result.player.blocked)model.locked+=result.player.blocked?1:-1;
   if(tab!=='people'){tab='people';shell(false)}
   editor(result.player);toast(whole?'Đã đưa hồ sơ về bản cũ.':'Đã hoàn tác thay đổi.')
  }
 })
});
root.addEventListener('submit',e=>{
 if(!e.target.dataset.bulk)return;
 e.preventDefault();bulkChange(e.target)
});
window.addEventListener('beforeunload',e=>{if(dirty()||profileDirty||tab==='mail'&&post.dirty()){e.preventDefault();e.returnValue=true}});
try{
 pair=await deviceKeys();
 key=hex(await crypto.subtle.exportKey('raw',pair.publicKey));
 code=hex(await crypto.subtle.digest('SHA-256',encoder.encode(key)));
 gate();await run(async()=>{try{await start()}catch(e){if(e.status!==403)throw e}})
}catch{
 root.innerHTML='<main><h1>Không lưu được khóa thiết bị</h1><p>Dùng HTTPS và cho phép trình duyệt lưu dữ liệu trang, rồi tải lại.</p></main>'
}
