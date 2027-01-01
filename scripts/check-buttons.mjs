// Walks through every screen of the game on three sizes of phone and looks at each button: is it large
// enough, in sight, uncovered and readable? Plays the source itself, so no build is needed.
//   node scripts/check-buttons.mjs [name or size ...]   SHOTS=folder keeps a picture of every screen,
//   LIST=file.json writes down every button, PRESS=1 also presses each kind of
//   button with a finger and says what nothing answers to, GL=1 draws with WebGL.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {chromium} from 'playwright-core';
import {homeSave,islesSave} from '../unity/tools/home.mjs';

const {SHOTS,LIST,PRESS,GL,CPUS=4}=process.env,only=process.argv.slice(2);
const sizes={nho:[320,568],doc:[390,844],ngang:[844,390]};
const full={...islesSave(),graphics:'speed',journey:undefined},newborn={hero:0,name:'Bé Mây',graphics:'speed',coins:400,gems:3,xp:0};
const at=level=>({...homeSave(level),graphics:'speed'});
const tap=(p,q)=>p.evaluate(q=>{const b=[...document.querySelectorAll(q)].find(e=>e.checkVisibility());if(!b)throw Error('No '+q);b.click()},q);
const go=(...list)=>async p=>{for(const q of list){await p.waitForFunction(q=>[...document.querySelectorAll(q)].some(e=>e.checkVisibility()),q);await tap(p,q);await p.waitForTimeout(350)}};
const lobby=(...list)=>({save:full,run:go(...list)}),act=(k,id)=>'[data-act="'+k+'"]'+(id===undefined?'':'[data-id="'+id+'"]');
const nest=(...list)=>({save:at(9),run:async p=>{await go('#nest')(p);await p.waitForSelector('.nsDock button',{timeout:40000});await p.waitForSelector('.nestDoor',{state:'detached',timeout:40000});await go(...list)(p)}});
const extra=k=>nest('[data-do=extras]','.nsSheet [data-do='+k+']'),isle=k=>['#isles','#hobbies '+act(k)];
const farm=(...list)=>({save:full,run:async p=>{await go(...isle('farm'))(p);await p.waitForSelector('.skyFarm nav');await p.waitForTimeout(500);await go(...list)(p)}});
const reef=(...list)=>({save:full,run:async p=>{await go(...isle('fish'))(p);await p.waitForSelector('.lagoon .bar');await p.waitForTimeout(500);await go(...list)(p)}});
const tab=i=>'nav [data-farm=tab][data-index="'+i+'"]';
const screens={
 'dang-nhap':{gate:true,run:async()=>{}},'quen-mat-khau':{gate:true,run:go('#forgot')},'tao-nhan-vat':{save:null,run:p=>p.waitForSelector('.fitView canvas')},
 'sanh':lobby(),'sanh-moi':{save:newborn,run:async()=>{}},
 'ho-so':lobby(act('profile')),'nhan-vat':lobby(act('characters')),'cai-dat':lobby(act('settings')),'tap-hoa':lobby(act('wallet')),'nhiem-vu':lobby('#menu '+act('quests')),
 'so-kham-pha':lobby('#menu '+act('quests'),act('discoveries')),'xep-hang':lobby('#menu '+act('ranks')),'may-anh':lobby(act('cameraMenu')),'chup-mot-minh':lobby(act('cameraMenu'),act('soloPhoto')),
 'chon-tro':lobby('#map'),'cac-dao':lobby('#isles'),'cap-nhan-vat':{save:newborn,run:go('#goal,'+act('profile'))},'tro-chuyen':lobby('.plazaToggle'),'nhan-dan':lobby('.plazaToggle','.plazaForm [data-album]'),
 'thoi-trang':lobby('#menu '+act('dress')),'thoi-trang-loc':lobby('#menu '+act('dress'),'.filterToggle'),'thoi-trang-bo':lobby('#menu '+act('dress'),'[data-room=outfits]'),
 'nha':nest(),'trang-tri':nest('[data-mode=deco]'),'kho-do':nest('[data-mode=deco]','[data-do=shelves]'),'cam-do':nest('[data-mode=deco]','.nsDrawer [data-item]:not(.shut)'),
 'xay':nest('[data-mode=build]'),'xay-mai':nest('[data-mode=build]','[data-tab=roof]'),'xay-cua':nest('[data-mode=build]','[data-tab=door]'),'xay-loi':nest('[data-mode=build]','[data-tab=path]'),'son':nest('[data-mode=paint]'),'son-san':nest('[data-mode=paint]','.nsDrawer [data-tab=f]'),
 'don-khach':nest('[data-mode=jobs]'),'nha-cap':nest('[data-do=grow]'),'nha-them':nest('[data-do=extras]'),
 ...Object.fromEntries(['manors','yards','bridges','shares','portals','help','party'].map(k=>['nha-'+k,extra(k)])),'nha-ban':nest('[data-do=visit]'),'nha-dep':nest('[data-do=beauty]'),'nha-chup':extra('snap'),
 'vuon':farm(),'xuong':farm(tab(1)),'giao-hang':farm(tab(2)),'ban-do-pet':farm(tab(3)),'vuon-nhiem-vu':farm(tab(4)),'dao-pet':farm(tab(3),'.isle[data-farm=homes]'),'dao-pet-be':farm(tab(3),'.isle[data-farm=homes]','.petDock button'),
 'san-ho':reef(),'san-ho-mua':reef('.bar [data-reef=shop]'),'san-ho-so':reef('.bar [data-reef=book]'),'san-ho-giup':reef('[data-reef=help]'),
 'danh-vong':{save:full,run:async p=>{await p.evaluate(()=>{const d=document.querySelector('#fameDoor');d.hidden=false});await go('#fameDoor')(p);await p.waitForTimeout(2500)}},
 'vuon-ho-ve':lobby('#map','#modal '+act('guard')),'bom-hoa':lobby('#map','#modal '+act('bloom')),'me-cung':lobby('#map','#modal '+act('maze')),'caro':lobby('#map','#modal '+act('caro')),'tien-len':lobby('#map','#modal '+act('cards')),
 'bida':lobby('#map','#modal '+act('pool')),'bep':lobby('#map','#modal '+act('kitchen')),'dau-sung':lobby('#map','#modal '+act('map')),'tim-mau':lobby('#map','#modal '+act('colorFind')),'kho-sung':lobby('#map','#modal '+act('map'),'#modal '+act('guns'))
};
const names=Object.keys(screens).filter(n=>!only.some(o=>screens[o])||only.includes(n)),views=Object.keys(sizes).filter(s=>!only.some(o=>sizes[o])||only.includes(s));

const keyOf=el=>Object.entries(el.dataset).slice(0,2).map(([k,v])=>k+'='+v).join(' ')||el.id||String(el.className),nameOf=el=>(el.getAttribute('aria-label')||el.innerText||el.placeholder||el.title||el.labels?.[0]?.innerText||'').replace(/\s+/g,' ').trim().slice(0,48);
// Runs in the page. Every button in sight, with what is wrong about it.
function survey(){
 const top=[...document.querySelectorAll('dialog[open],.nsVeil:not([hidden]) .nsSheet,.nsAsk:not([hidden])')].filter(e=>e.checkVisibility()).at(-1)||document.body,W=innerWidth,H=innerHeight,list=[],bad=[];
 const light=c=>{const [r,g,b]=c.map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b},rgba=s=>{const v=(s.replace(/^color\(srgb/,'').match(/[\d.]+/g)||[]).map(Number);return s.startsWith('color(')?v.map((n,i)=>i<3?n*255:n):v};
 // The plain colour behind the words, or nothing where a picture or gradient lies there.
 const ground=el=>{for(let e=el;e;e=e.parentElement){const c=getComputedStyle(e);if(c.backgroundImage!=='none')return;const [r,g,b,a=1]=rgba(c.backgroundColor);if(a>.95)return [r,g,b];if(a>0)return}};
 for(const el of top.querySelectorAll('button,a[href],summary,input:not([type=hidden]),select')){
  if(!el.checkVisibility({visibilityProperty:true,opacityProperty:true}))continue;
  const r=el.getBoundingClientRect(),name=nameOf(el),key=keyOf(el),tag=el.tagName,label=name||key;
  if(!r.width)continue;
  let box=[0,0,W,H];for(let e=el.parentElement;e;e=e.parentElement)if(getComputedStyle(e).overflow!=='visible'){const q=e.getBoundingClientRect();box=[Math.max(box[0],q.left),Math.max(box[1],q.top),Math.min(box[2],q.right),Math.min(box[3],q.bottom)]}
  if(r.right<box[0]+r.width*.9||r.left>box[2]-r.width*.9||r.bottom<box[1]+r.height*.9||r.top>box[3]-r.height*.9){list.push({key,name,tag,w:Math.round(r.width),h:Math.round(r.height),state:'cuộn mới thấy',seen:false});continue}
  const x=r.left+r.width/2,y=r.top+r.height/2,inside=x>0&&y>0&&x<W&&y<H,hit=inside&&document.elementFromPoint(x,y);
  const say=what=>bad.push(what+': '+label);
  if(!name)say('không tên');
  if(!el.matches('input[type=checkbox],input[type=radio]')&&(r.width<43.5||r.height<43.5))say('nhỏ '+Math.round(r.width)+'x'+Math.round(r.height));
  if(hit&&!el.contains(hit)&&!hit.contains(el)&&!hit.closest('label')?.contains(el))say('bị che bởi '+(hit.id||hit.className?.baseVal||hit.className||hit.tagName));
  if(el.scrollWidth>el.clientWidth+2&&getComputedStyle(el).overflow!=='visible'&&!el.querySelector('.fullName'))say('chữ bị cắt');
  const words=el.disabled?[]:[el,...el.querySelectorAll('*')].filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&e.checkVisibility({opacityProperty:true,visibilityProperty:true}));let worst=99;
  for(const e of words){const bg=ground(e),ink=rgba(getComputedStyle(e).color).slice(0,3);if(!bg)continue;const [a,b]=[light(bg),light(ink)].sort((m,n)=>n-m);worst=Math.min(worst,(a+.05)/(b+.05))}
  if(worst<4.45)say('chữ mờ '+worst.toFixed(1));
  list.push({key,name,tag,w:Math.round(r.width),h:Math.round(r.height),state:[el.disabled&&'khóa',el.getAttribute('aria-pressed')==='true'&&'chọn',el.hasAttribute('data-lock')&&'chưa mở'].filter(Boolean).join(' '),seen:!!hit&&el.contains(hit)})
 }
 if(document.documentElement.scrollWidth>W+1)bad.push('trang rộng hơn màn hình');
 return {list,bad}
}
const server=spawn(process.execPath,['server.mjs'],{cwd:new URL('..',import.meta.url),env:{...process.env,DB_PATH:':memory:',PORT:'0',HOST:'127.0.0.1'},stdio:['ignore','pipe','inherit']});
const url='http://127.0.0.1:'+Number(String((await once(server.stdout,'data'))[0]).trim().split(' ').at(-1));
const executablePath=[process.env.CHROME_BIN,'/opt/pw-browsers/chromium','/usr/bin/google-chrome','/usr/bin/chromium'].find(p=>p&&existsSync(p));
const browser=await chromium.launch({executablePath,args:GL?['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox']:['--disable-webgl','--no-sandbox']});
if(SHOTS)mkdirSync(SHOTS,{recursive:true});
async function open(view,screen){
 const [width,height]=sizes[view],context=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block',deviceScaleFactor:1}),p=await context.newPage(),errors=[];
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e.message).slice(0,160)));
 await context.route(a=>a.origin!==url,r=>r.abort());
 const save=screen.save;
 await p.addInitScript(s=>{if(s&&!localStorage.getItem('anh3.d1.local.v1'))localStorage.setItem('anh3.d1.local.v1',s)},save?JSON.stringify(save):'');
 await p.addInitScript('window.keyOf='+keyOf+';window.nameOf='+nameOf+';window.find3=(key,name)=>{for(const e of document.querySelectorAll("button,a[href],summary")){if(keyOf(e)!==key||nameOf(e)!==name)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(r.width&&e.contains(document.elementFromPoint(x,y)))return [x,y]}}');
 await p.goto(url+(screen.gate?'/':'/?may=1'));
 if(screen.gate)await p.waitForSelector('#gate form',{timeout:40000});else if(save!==null)await p.waitForSelector('#islandLoad',{state:'detached',timeout:40000});await p.waitForTimeout(400);
 if(!screen.gate&&save!==null){for(const q of ['#doorMap .exit,#doorMap .doorFoot button','#islandTour [data-tour=skip]'])if(await p.locator(q).first().isVisible())await p.locator(q).first().click()}
 await screen.run(p);await p.waitForTimeout(600);
 return {p,errors,done:()=>context.close()}
}
// Presses every kind of button of a screen once, each from the same start, and keeps those that stay silent or break.
async function press(view,name,row){
 const seen=new Set(),todo=row.list.filter(b=>{const kind=b.key.replace(/=\d+\b|(?<= )\S+=.*/g,'')+b.state;if(!b.seen||/khóa|cuộn/.test(b.state)||/INPUT|SELECT/.test(b.tag)||seen.has(kind))return false;seen.add(kind);return true});
 let s;const fresh=async()=>{await s?.done();s=await open(view,screens[name])};
 for(const b of todo){
  try{
   if(!s)await fresh();
   let spot=await s.p.evaluate(({key,name})=>window.find3(key,name),b);if(!spot){await fresh();spot=await s.p.evaluate(({key,name})=>window.find3(key,name),b)}if(!spot){b.press='không thấy lại';continue}
   await s.p.evaluate(()=>{window.moved=0;window.eye?.disconnect();window.eye=new MutationObserver(l=>{window.moved+=l.length});eye.observe(document,{subtree:true,childList:true,attributes:true,characterData:true});window.mark=document.querySelectorAll('button').length+document.body.innerText.length});
   const n=s.errors.length;await s.p.touchscreen.tap(...spot);await s.p.waitForTimeout(450);
   const now=await s.p.evaluate(()=>({moved:window.moved,same:window.mark===document.querySelectorAll('button').length+document.body.innerText.length})).catch(()=>({moved:1,same:false}));
   b.press=s.errors.length>n?'lỗi: '+s.errors.at(-1):now.moved?'có đáp':'im lặng';if(b.press!=='có đáp')row.bad.push('bấm '+b.press+': '+(b.name||b.key));
   if(!now.same||s.errors.length>n){await s.done();s=null}
  }catch(e){b.press='hỏng: '+String(e.message).split('\n')[0].slice(0,120);row.bad.push('bấm '+b.press+': '+(b.name||b.key));await s?.done();s=null}
 }
 await s?.done()
}
const jobs=views.flatMap(v=>names.map(n=>[v,n])),report=[];
await Promise.all(Array.from({length:+CPUS},async()=>{for(let job;(job=jobs.shift());){
 const [view,name]=job,row={view,name,bad:[],list:[]};report.push(row);
 let s;try{
  s=await open(view,screens[name]);if(SHOTS)await s.p.screenshot({path:SHOTS+'/'+name+'-'+view+'.png'});
  Object.assign(row,await s.p.evaluate(survey));row.bad.push(...s.errors.map(e=>'lỗi: '+e))
 }catch(e){row.bad.push('không mở được: '+String(e.message).split('\n')[0].slice(0,160))}
 await s?.done();if(PRESS){await press(view,name,row);if(LIST)writeFileSync(LIST,JSON.stringify(report,null,1))}
}}));
report.sort((a,b)=>names.indexOf(a.name)-names.indexOf(b.name));
if(LIST)writeFileSync(LIST,JSON.stringify(report,null,1));
for(const {view,name,bad} of report)if(bad.length)console.log(name+' '+view+'\n  '+[...new Set(bad)].join('\n  '));
console.log(report.length+' màn, '+report.reduce((n,r)=>n+r.list.length,0)+' nút, '+report.filter(r=>r.bad.length).length+' màn có chỗ cần xem');
await browser.close();server.kill();process.exit(0);
