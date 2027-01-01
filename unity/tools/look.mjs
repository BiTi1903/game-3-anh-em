// Writes what the editor plays in the app while it is built (Check in Build.cs) and what a test build plays on an
// emulator: node unity/tools/look.mjs [folder] [names]. The first line of a script says how large the screen is, how the
// page is opened and how many seconds it may take.
import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {rules} from './bundle.mjs';
import {homeSave,islesSave} from './home.mjs';

const into=resolve(process.argv[2]||'unity/Look'),wanted=process.argv[3]?process.argv.slice(3):['soi-ngoc','soi-heo','soi-chau-cao','soi-chau-thap'],begin=save=>`{const late=${Date.parse('2026-06-10T03:00:00Z')}-Date.now(),real=Date.now.bind(Date);Date.now=()=>real()+late}
localStorage.setItem('anh3.d1.local.v1',${JSON.stringify(JSON.stringify(save))});
const told=setInterval(()=>{const l=find('#islandLoad');print('AT '+Math.round(__now()/1000)+' s, lobby '+!!find('#nest')+', '+(l?l.textContent.trim().slice(0,90):'open'))},5000);
await until(()=>find('#nest')&&!find('#islandLoad'),240000);clearInterval(told);await wait(1500);
const shut=async()=>{for(let i=0;i<3;i++){const c=[...document.querySelectorAll('.nestSheet [data-do=close],dialog[open] [data-close],.nsSheet [data-do=shut],.nsAsk [data-do=shut]')].filter(shows);if(!c.length)break;c.at(-1).click();await wait(250)}};
const home=async()=>{await tap('#nest');await until(()=>find('.nsDock button'),90000);await until(()=>!find('.nestDoor'),120000);if(window.nestPen){nestPen.ease?.(0);nestPen.ease=()=>{}}await wait(2500);await shut();await wait(300)};
const air=async(hour,sky,season,ms=2500)=>{const s=nestUI.scene;s.setAir({hour,sky,season},{now:true});s.flush();await wait(ms)};
const isles=async(where,ms=3000)=>{await tap('#lobby [data-act=isles]');await wait(700);await tap('#hobbies [data-act='+where+']');await wait(ms)};
const button=(q,text)=>[...document.querySelectorAll(q+' button')].filter(b=>b.textContent.trim().startsWith(text)&&shows(b)).at(-1);
`;
const steps={
 // Only on this branch, to find the cause of four faults.
 'soi-heo':['412x915@2 ?may=1 300',homeSave(9),`await home();const s=nestUI.scene,base=Date.parse('2026-06-10T03:00:00Z');
for(const [name,ms] of [['ngay',1403289],['dem',3321710],['ngay2',2042763]]){let at=base+ms;Date.now=()=>at;s.set({out:true});s.setAir({hour:'auto',sky:'auto',season:'auto'},{now:true});s.frameWhole();s.flush();
 await until(()=>s.rare.some(q=>q.kind==='dolphins'),20000,'dolphins');s.gaze('dolphins',()=>{});await wait(14000);await shot('heo-'+name+'-1');at+=1500;await wait(3500);await shot('heo-'+name+'-2');at+=1500;await wait(3500);await shot('heo-'+name+'-3');s.gaze('');await wait(5000)}`],
 'soi-ngoc':['412x915@2 ?may=1 300',(h=>{const go=o=>{if(o&&typeof o==='object'){if(Array.isArray(o.r)&&'g' in o)o.g=11;Object.values(o).forEach(go)}};go(h);return h})(homeSave(10)),`await home();const s=nestUI.scene;s.set({out:false,walls:'cut'});s.cam='free';print('GROUND '+s.home?.ground);
for(const sky of ['nang','tuyet']){await air('sang',sky,sky==='nang'?'ha':'dong');for(const z of [9,-1]){s.frameAll({x:0,z,dist:14,pitch:.4,yaw:.5,now:true});s.flush();await wait(1500);print('NEAR '+nestPen.near);await shot('ngoc-'+sky+(z>0?'-san':'-nha'))}}`],
 'soi-bang':['412x915@2 ?may=1 300',homeSave(9,'phale'),`await home();const s=nestUI.scene,{hero}=s;await air('sang','nang','ha');s.set({out:false,walls:'cut'});s.cam='free';
for(const dist of [12,24,32,44]){s.frameAll({x:0,z:-1,dist,pitch:.5,yaw:.5,now:true});s.flush();await wait(1500);print('NEAR '+dist+' '+nestPen.near);await shot('bang-'+dist)}
s.frameAll({x:0,z:-1,dist:12,pitch:.5,yaw:.5,now:true});nestPen.rich=1;s.flush();await wait(1500);await shot('bang-12-vua');nestPen.rich=2;
await air('sang','tuyet','dong');for(const yaw of [.5,1.3]){s.frameAll({x:0,z:5,dist:14,pitch:.45,yaw,now:true});s.flush();await wait(1500);await shot('tuyet-'+yaw)}`],
 ...Object.fromEntries([['cao','detail'],['vua','balanced'],['thap','speed']].map(([name,graphics])=>['soi-chau-'+name,['412x915@2 ?may=1 200',{...islesSave(),graphics,farm:{...islesSave().farm,harvests:9000,opened:5,plots:Array.from({length:15},(_,i)=>({crop:(i+10)%15,watered:i%3===1,ready:Date.parse('2026-06-10T02:00:00Z')+(i%3?5e6:0),start:Date.parse('2026-06-10T01:00:00Z')}))}},`await isles('farm',16000);await shot('chau-${name}-1');await tap('[data-farm=stepTier][data-index="1"]');await wait(1500);await tap('[data-farm=stepTier][data-index="1"]');await wait(1500);await tap('[data-farm=stepTier][data-index="1"]');await wait(2500);await shot('chau-${name}-4')`]])),
 nha:['412x915@2 ?may=1 600',homeSave(9),`await shot('sanh');await home();await shot('nha');
await tap('[data-mode=deco]');await wait(700);await shot('trang-tri');await tap('[data-mode=build]');await wait(700);await shot('xay');await tap('[data-mode=walk]');await wait(500);
await tap('[data-do=extras]');await wait(500);await shot('them');await shut();
await tap('[data-do=extras]');await wait(500);await tap('[data-do=manors]');await wait(1500);await shot('mau-nha');await shut();
await tap('[data-do=extras]');await wait(500);await tap('[data-do=snap]');await wait(700);await tap('[data-do=snapNow]');await until(()=>find('.nsShot'),60000);await wait(1500);await shot('anh-chup');await shut();await tap('[data-do=unshoot]');await wait(500);
await air('toi','nang','ha');await shot('nha-toi');await air('sang','tuyet','dong');await shot('nha-tuyet');await air('chieu','mua','thu');await shot('nha-mua');
// A room from near, first without what Rich.cs adds, then with it.
{const s=nestUI.scene,{hero}=s;for(const [hour,name] of [['sang','ngay'],['toi','toi']]){await air(hour,'nang','ha');s.set({out:false,walls:'cut'});s.cam='free';s.frameAll({x:hero.x,z:hero.z,dist:9,pitch:.42,yaw:.6,now:true});for(const rich of [0,2]){nestPen.rich=rich;s.flush();await wait(1200);await shot('gan-'+name+(rich?'':'-cu'))}}
 // The furniture and the garden from near: what nest-lux.js and nest-fine.js build.
 await air('sang','nang','ha');for(const [name,id,dist,yaw] of [['ghe','royalsofa',9,.5],['ban','tableroyal',10,.7],['hoa','flowerround',10,.6],['cay','sakura',13,.5]]){const it=nestUI.home.items.find(q=>q.id===id);if(!it)continue;s.frameAll({x:it.x,z:it.z,dist,pitch:.4,yaw,now:true});s.flush();await wait(1500);await shot('gan-'+name)}
 s.set({out:true});s.frameWhole();for(const rich of [0,2]){nestPen.rich=rich;s.flush();await wait(1200);await shot('ngoai-toi'+(rich?'':'-cu'))}}
{const s=nestUI.scene;s.setAir({hour:'sang',sky:'nang',season:'xuan'},{now:true});s.set({out:true});s.frameWhole();s.flush()}await wait(5000);await shot('nha-ngoai');
{const s=nestUI.scene,gala=s.gala;s.gala=()=>{};s.setAir({hour:'toi',sky:'nang',season:'ha'},{now:true});gala([{here:true,kind:'phoenix',tint:1}]);s.viewStage();s.flush()}await wait(5000);await shot('tiec');
// The clock says when an animal of the galaxy or a dragon flies.
const beast=async(ms,kind,name)=>{const to=Date.parse('2026-06-10T03:00:00Z')+ms-Date.now(),was=Date.now;Date.now=()=>was()+to;const s=nestUI.scene;s.set({out:true});s.setAir({hour:'auto',sky:'auto',season:'auto'},{now:true});s.frameWhole();s.flush();
 await until(()=>s.rare.some(q=>q.kind===kind),20000,kind);s.gaze(kind,()=>{});await wait(8000);await shot(name);s.gaze('')};
await beast(3125000,'whale','ca-voi');await beast(1669000,'dragon','rong')`],
 // Without a save: the sign-in page, and the room where a player is made.
 'dang-nhap':['412x915@2 ?x=1 90',null,`await until(()=>find('#gate form'),60000);await wait(3000);await shot('dang-nhap')`],
 'tao-nhan-vat':['412x915@2 ?may=1 120',null,`await until(()=>find('.fitView canvas'),90000);await wait(6000);await shot('tao-nhan-vat');await tap('[data-camera=zoom]');await wait(2000);await shot('can-mat')`],
 'thoi-trang':['412x915@2 ?may=1 200',homeSave(9),`await tap('#lobby [data-act="dress"]');await until(()=>find('.mirror canvas'),60000);await wait(5000);await shot('thoi-trang')`],
 'dao-pet':['412x915@2 ?may=1 300',islesSave(),`await isles('farm',12000);await shot('dao-may');await tap('nav [data-farm=tab][data-index="3"]');await wait(2500);await shot('ban-do-pet');
for(const i of [0,1,2,3]){await tap('.isle[data-farm=homes][data-index="'+i+'"]');await wait(9000);await shot('dao-pet-'+(i+1));
 if(i===0){await tap('.petDock button');await wait(1500);await tap(button('.skyFarm','Ngắm'));await wait(3000);await shot('ngam-pet');tell(9,0,0);await wait(1500)}
 if(i===3){await tap(button('.skyFarm','Xây đảo'));await wait(2500);await shot('xay-dao')}else{tell(9,0,0);await wait(1500)}}`],
 'dao-may':['412x915@2 ?may=1 200',{...islesSave(),farm:{...islesSave().farm,harvests:9000,opened:5,plots:Array.from({length:15},(_,i)=>({crop:(i+10)%15,ready:Date.parse('2026-06-10T02:00:00Z')+(i%4===3?5e6:0),start:Date.parse('2026-06-10T01:00:00Z')}))}},`await isles('farm',16000);await shot('vuon-tang-1');for(const i of [2,3,4,5]){await tap('[data-farm=stepTier][data-index="1"]');await wait(2500);if(i%2)await shot('vuon-tang-'+i)}`],
 'dao-san-ho':['412x915@2 ?may=1 200',islesSave(),`await isles('fish',12000);await shot('dao-san-ho');await tap('#tableGames [data-reef=book]');await wait(2000);await shot('so-ca')`],
 // The five seas at three hours, on a phone that lies down.
 'ngang-san-ho':['915x412@2 ?may=1 300',islesSave(),`await isles('fish',12000);await shot('ngang-san-ho')`],
 ...Object.fromEntries([[1,1],[2,2],[3,0],[4,1]].map(([region,theme])=>['san-ho-'+(region+1),['412x915@2 ?may=1 200',{...islesSave(),aquarium:{...islesSave().aquarium,visits:[9,9,9,9],region,theme}},`await isles('fish',12000);await shot('san-ho-${region+1}')`]])),
 'danh-vong':['412x915@2 ?may=1 200',homeSave(9),`find('#fameDoor').hidden=false;await wait(300);await tap('#fameDoor');await wait(15000);await shot('danh-vong')`],
 'chup-anh':['412x915@2 ?may=1 200',homeSave(9),`await tap('#soloCamera');await wait(700);await tap(button('dialog[open]','Chụp một mình'));await until(()=>find('.camera3'),20000);await wait(4000);await shot('chup-anh');await tap('#snap10');await until(()=>shows(find('.photoPrint')),30000);await wait(1500);await shot('anh-in')`],
 'ngang-dao':['915x412@2 ?may=1 200',islesSave(),`await isles('farm',14000);await shot('ngang-dao-may');await tap('nav [data-farm=tab][data-index="3"]');await wait(2000);await tap('.isle[data-farm=homes][data-index="1"]');await wait(8000);await shot('ngang-dao-pet')`],
 // The whole of a Tele without a friend: up, the light between two homes, down.
 tele:['412x915@2.625 ?may=1 300',homeSave(9),`await home();const kinds=['lotus','phoenix','foxfire'];
for(const key of kinds){nestUI.state.portal=key;const long=nestUI.app.flashTime(key);print('TELE '+key);let n=0,most=0,was=0,on=true;const f=t=>{if(was){n++;most=Math.max(most,t-was)}was=t;if(on)requestAnimationFrame(f)};requestAnimationFrame(f);
 const {hero}=nestUI.scene;nestUI.scene.above(hero);nestUI.app.flash(key,{f:hero.f,x:hero.x,y:hero.y,z:hero.z});await wait(long*.45);await shot('tele-'+key);await wait(long*.55);on=false;print('TELE '+key+' '+(n*1000/long).toFixed(1)+' pictures each second, longest '+most.toFixed(0)+' ms');nestUI.scene.above(null);await wait(700)}
{print('TELE between');let n=0,was=0,most=0,on=true;const f=t=>{if(was){n++;most=Math.max(most,t-was)}was=t;if(on)requestAnimationFrame(f)};requestAnimationFrame(f);const veil=nestUI.app.warp('phoenix',()=>{},206);await wait(1500);await shot('tele-giua');await wait(1500);on=false;print('TELE between '+(n/3).toFixed(1)+' pictures each second, longest '+most.toFixed(0)+' ms');veil.close();await wait(600)}`],
 ngang:['915x412@2 ?may=1 300',homeSave(9),`await shot('ngang-sanh');await home();await shot('ngang-nha');await tap('[data-mode=deco]');await wait(700);await shot('ngang-trang-tri')`]
};
export const words=async name=>{const [head,save,what]=steps[name];return `// ${head}\n${await readFile(join(import.meta.dirname,'../desk/steps.js'),'utf8')}\n(async()=>{try{\n${save?begin(save):''}${what}\n}catch(x){console.error('steps',x);await shot('hong')}__copy('desk-end')})();\n`};
// On an emulator a real finger presses now and then, sent by unity/tools/try.mjs.
// Its graphics chip is only imitated, so the 3D is asked for at its lowest level.
steps.emulator=['412x915@2 ?may=1 600',{...islesSave(),graphics:'speed'},`const hand=async(q,ms=1500)=>{const [x,y]=middle(await until(()=>shows(find(q))&&find(q)));__copy('desk-hand|tap|'+x+'|'+y);await wait(ms)};
print('SIZE '+innerWidth+' '+innerHeight+' '+devicePixelRatio+' cores '+navigator.hardwareConcurrency);await wait(4000);await shot('1-sanh');
await hand('#nest',6000);print('door '+!!find('.nestDoor')+' dock '+!!find('.nsDock button'));if(!find('.nestDoor')&&!find('.nsDock button'))await tap('#nest');
await until(()=>find('.nsDock button'),240000);await until(()=>!find('.nestDoor'),240000);await wait(9000);await shut();await wait(4000);await shot('2-nha');
{let n=0,on=true;const f=()=>{n++;if(on)requestAnimationFrame(f)};f();const t=performance.now();await wait(4000);on=false;print('page frames each second '+(n*1000/(performance.now()-t)).toFixed(1))}
await hand('[data-mode=deco]',2000);await until(()=>find('.nsDock [data-mode=deco][aria-pressed=true]'),40000);await wait(6000);await shot('3-trang-tri');await hand('[data-mode=walk]',3000);
// A Tele as it is drawn on the phone, and how evenly.
const even=async(name,ms)=>{let n=0,was=0,most=0,on=true;const f=t=>{if(was){n++;most=Math.max(most,t-was)}was=t;if(on)requestAnimationFrame(f)};requestAnimationFrame(f);const t=performance.now();await wait(ms);on=false;print('TELE '+name+' '+(n*1000/(performance.now()-t)).toFixed(1)+' page frames each second, longest '+most.toFixed(0)+' ms')};
for(const key of ['lotus','phoenix','foxfire']){const {hero}=nestUI.scene,go=()=>{nestUI.scene.above(hero);nestUI.app.flash(key,{f:hero.f,x:hero.x,y:hero.y,z:hero.z})};go();await even(key,nestUI.app.flashTime(key));await wait(1500);go();await wait(nestUI.app.flashTime(key)*.4);await shot('tele-'+key);await wait(4000)}
{const veil=nestUI.app.warp('phoenix',()=>{},206);await even('between',4000);await shot('tele-giua');veil.close();nestUI.scene.above(null);await wait(1500)}
await air('toi','nang','ha',9000);await shot('4-nha-toi');
// The same with all that Rich.cs adds, which this phone would not ask for by itself.
for(const rich of [0,2]){nestPen.rich=rich;const s=nestUI.scene;s.flush();await wait(6000);let n=0,on=true;const f=()=>{n++;if(on)requestAnimationFrame(f)};f();const t=performance.now();await wait(5000);on=false;print('RICH '+rich+' '+(n*1000/(performance.now()-t)).toFixed(1)+' page frames each second');if(rich)await shot('4-nha-dep')}nestPen.rich=0;nestUI.scene.flush();await wait(2000);
__copy('desk-hand|turn|0|0');await wait(9000);print('SIZE '+innerWidth+' '+innerHeight);await shot('5-ngang');__copy('desk-hand|turn|0|0|back');await wait(9000);
__copy('desk-hand|back|0|0');await wait(6000);await shot('6-tro-ve');
await isles('farm',9000);await shot('dao-may');await tap('nav [data-farm=tab][data-index="3"]');await wait(6000);await shot('ban-do-pet');await tap('.isle[data-farm=homes][data-index="1"]');await wait(30000);await shot('dao-pet');
for(let i=0;i<6;i++){const b=find('#lobby [data-act=isles]'),q=b?.getBoundingClientRect();if(q?.width&&b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2)))break;__copy('desk-hand|back|0|0');await wait(4000)}await isles('fish',45000);await shot('dao-san-ho');
const homely=()=>{const b=find('#nest'),q=b?.getBoundingClientRect();return q?.width&&b.contains(document.elementFromPoint(q.x+q.width/2,q.y+q.height/2))};for(let i=0;i<5&&!homely();i++){__copy('desk-hand|back|0|0');await wait(4000)}await shot('sanh-lai');
{const c=new AudioContext();print('sound '+c.state+' '+c.sampleRate+' '+c.currentTime.toFixed(2))}
{const g=document.createElement('p');g.textContent='○ ✓ ★ ▲ ▼ ＋ ✦ ♥ ✕ › 😀';g.style.cssText='position:fixed;left:20px;top:200px;font-size:26px;color:#fff;background:#223;z-index:99999';document.body.append(g);setTimeout(()=>g.remove(),25000);const f=document.createElement('input');f.id='probe';f.type='text';f.style.cssText='position:fixed;left:40px;top:300px;width:300px;height:44px;font-size:18px;z-index:99999';document.body.append(f);await wait(1500);await hand('#probe',4000);__copy('desk-hand|text|0|0|chao ban');for(let i=0,was='',same=0;i<40&&(same<5||!was);i++){await wait(1000);same=f.value===was?same+1:0;was=f.value}print('typed "'+f.value+'" focus '+(document.activeElement===f)+' height '+innerHeight);await shot('7-ban-phim');__copy('desk-hand|back|0|0');await wait(4000);print('height '+innerHeight);f.remove()}
// The released server is only asked what everybody may read, and is refused a line without an account.
const api='${JSON.parse(await readFile('production.json','utf8')).api}';
try{const t=performance.now(),r=await fetch('https://biti1903.github.io/dao-bi-an/'),b=await r.text();print('secure '+r.status+' '+b.length+' letters in '+Math.round(performance.now()-t)+' ms')}catch(x){print('secure FAILED '+x)}
const line=(url,kinds)=>new Promise(done=>{const w=new WebSocket(url,kinds),got=[];w.binaryType='arraybuffer';w.onopen=()=>{got.push('open '+w.protocol);w.send('xin chào');w.send(new Uint8Array([1,2,250]))};w.onmessage=e=>{got.push(typeof e.data==='string'?e.data:[...new Uint8Array(e.data)].join(' '));if(got.length===3)w.close(1000,'xong')};w.onclose=e=>done(got.join(', ')+' closed '+e.code+' '+e.reason);setTimeout(()=>done(got.join(', ')+' no end'),25000)});
print('line '+await line('ws://localhost:8138/',['mot','hai']));print('secure line '+await line(api.replace('http','ws')+'/api/live/nest',['nest-v1']))`];
await rm(into,{recursive:true,force:true});await mkdir(into,{recursive:true});
await rules(join(into,'main.js'),{change:{'nest-scene.js':[['cpu=!!renderer.cpu,low','cpu=!!(window.nestPen=renderer).cpu,low']],'nest-page.js':[['ui.scene=nestScene(','window.nestUI=ui;ui.app=app;ui.scene=nestScene(']],'nest-visits.js':[['const calm=()=>','app.warp=warp;const calm=()=>']]}});
await mkdir(join(into,'emulator'));await cp(join(into,'main.js'),join(into,'emulator/main.js'));await writeFile(join(into,'emulator/steps.js'),await words('emulator'));
for(const name of Object.keys(steps))if(name!=='emulator'&&(!wanted.length||wanted.includes(name)))await writeFile(join(into,`steps-${name}.js`),await words(name));
process.exit(0);
