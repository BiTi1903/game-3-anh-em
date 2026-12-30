// Writes what the editor plays in the app while it is built (Check in Build.cs) and what a test build plays on an
// emulator: node unity/tools/look.mjs [folder] [names]. The first line of a script says how large the screen is, how the
// page is opened and how many seconds it may take.
import {cp,mkdir,readFile,rm,writeFile} from 'node:fs/promises';
import {join,resolve} from 'node:path';
import {rules} from './bundle.mjs';
import {homeSave} from './home.mjs';

const into=resolve(process.argv[2]||'unity/Look'),wanted=process.argv.slice(3),begin=save=>`{const late=${Date.parse('2026-06-10T03:00:00Z')}-Date.now(),real=Date.now.bind(Date);Date.now=()=>real()+late}
localStorage.setItem('anh3.d1.local.v1',${JSON.stringify(JSON.stringify(save))});
const told=setInterval(()=>{const l=find('#islandLoad');print('AT '+Math.round(__now()/1000)+' s, lobby '+!!find('#nest')+', '+(l?l.textContent.trim().slice(0,90):'open'))},5000);
await until(()=>find('#nest')&&!find('#islandLoad'),240000);clearInterval(told);await wait(1500);
const shut=async()=>{for(let i=0;i<3;i++){const c=[...document.querySelectorAll('.nestSheet [data-do=close],dialog[open] [data-close],.nsSheet [data-do=shut],.nsAsk [data-do=shut]')].filter(shows);if(!c.length)break;c.at(-1).click();await wait(250)}};
const home=async()=>{await tap('#nest');await until(()=>find('.nsDock button'),90000);await until(()=>!find('.nestDoor'),120000);await wait(2500);await shut();await wait(300)};
const air=async(hour,sky,season,ms=2500)=>{const s=nestUI.scene;s.setAir({hour,sky,season},{now:true});s.flush();await wait(ms)};
`;
const steps={
 nha:['412x915@2 ?may=1 600',homeSave(9),`await shot('sanh');await home();await shot('nha');
await tap('[data-mode=deco]');await wait(700);await shot('trang-tri');await tap('[data-mode=build]');await wait(700);await shot('xay');await tap('[data-mode=walk]');await wait(500);
await tap('[data-do=extras]');await wait(500);await shot('them');await shut();
await tap('[data-do=extras]');await wait(500);await tap('[data-do=manors]');await wait(1500);await shot('mau-nha');await shut();
await tap('[data-do=extras]');await wait(500);await tap('[data-do=snap]');await wait(700);await tap('[data-do=snapNow]');await until(()=>find('.nsShot'),60000);await wait(1500);await shot('anh-chup');await shut();await tap('[data-do=unshoot]');await wait(500);
await air('toi','nang','ha');await shot('nha-toi');await air('sang','tuyet','dong');await shot('nha-tuyet');await air('chieu','mua','thu');await shot('nha-mua');
{const s=nestUI.scene;s.setAir({hour:'sang',sky:'nang',season:'xuan'},{now:true});s.set({out:true});s.frameWhole();s.flush()}await wait(5000);await shot('nha-ngoai');
{const s=nestUI.scene,gala=s.gala;s.gala=()=>{};s.setAir({hour:'toi',sky:'nang',season:'ha'},{now:true});gala([{here:true,kind:'phoenix',tint:1}]);s.viewStage();s.flush()}await wait(5000);await shot('tiec');
// The clock says when an animal of the galaxy or a dragon flies.
const beast=async(ms,kind,name)=>{const to=Date.parse('2026-06-10T03:00:00Z')+ms-Date.now(),was=Date.now;Date.now=()=>was()+to;const s=nestUI.scene;s.set({out:true});s.setAir({hour:'auto',sky:'auto',season:'auto'},{now:true});s.frameWhole();s.flush();
 await until(()=>s.rare.some(q=>q.kind===kind),20000,kind);s.gaze(kind,()=>{});await wait(8000);await shot(name);s.gaze('')};
await beast(3125000,'whale','ca-voi');await beast(1669000,'dragon','rong')`],
 'thoi-trang':['412x915@2 ?may=1 200',homeSave(9),`await tap('#lobby [data-act="dress"]');await until(()=>find('.mirror canvas'),60000);await wait(5000);await shot('thoi-trang')`],
 ngang:['915x412@2 ?may=1 300',homeSave(9),`await shot('ngang-sanh');await home();await shot('ngang-nha');await tap('[data-mode=deco]');await wait(700);await shot('ngang-trang-tri')`]
};
export const words=async name=>{const [head,save,what]=steps[name];return `// ${head}\n${await readFile(join(import.meta.dirname,'../desk/steps.js'),'utf8')}\n(async()=>{try{\n${begin(save)}${what}\n}catch(x){console.error('steps',x);await shot('hong')}__copy('desk-end')})();\n`};
// On an emulator a real finger presses now and then, sent by unity/tools/try.mjs.
// Its graphics chip is only imitated, so the 3D is asked for at its lowest level.
steps.emulator=['412x915@2 ?may=1 600',{...homeSave(9),graphics:'speed'},`const hand=async(q,ms=1500)=>{const [x,y]=middle(await until(()=>shows(find(q))&&find(q)));__copy('desk-hand|tap|'+x+'|'+y);await wait(ms)};
print('SIZE '+innerWidth+' '+innerHeight+' '+devicePixelRatio+' cores '+navigator.hardwareConcurrency);await wait(4000);await shot('1-sanh');
await hand('#nest',6000);print('door '+!!find('.nestDoor')+' dock '+!!find('.nsDock button'));if(!find('.nestDoor')&&!find('.nsDock button'))await tap('#nest');
await until(()=>find('.nsDock button'),240000);await until(()=>!find('.nestDoor'),240000);await wait(9000);await shut();await wait(4000);await shot('2-nha');
{let n=0,on=true;const f=()=>{n++;if(on)requestAnimationFrame(f)};f();const t=performance.now();await wait(4000);on=false;print('page frames each second '+(n*1000/(performance.now()-t)).toFixed(1))}
await hand('[data-mode=deco]',2000);await until(()=>find('.nsDock [data-mode=deco][aria-pressed=true]'),40000);await wait(6000);await shot('3-trang-tri');await hand('[data-mode=walk]',3000);
await air('toi','nang','ha',9000);await shot('4-nha-toi');__copy('desk-hand|turn|0|0');await wait(9000);print('SIZE '+innerWidth+' '+innerHeight);await shot('5-ngang');__copy('desk-hand|turn|0|0|back');await wait(9000);
__copy('desk-hand|back|0|0');await wait(6000);await shot('6-tro-ve');{const c=new AudioContext();print('sound '+c.state+' '+c.sampleRate+' '+c.currentTime.toFixed(2))}
{const f=document.createElement('input');f.id='probe';f.type='text';f.style.cssText='position:fixed;left:40px;top:300px;width:300px;height:44px;font-size:18px;z-index:99999';document.body.append(f);await wait(1500);await hand('#probe',4000);__copy('desk-hand|text|0|0|chao ban');for(let i=0,was='',same=0;i<40&&(same<5||!was);i++){await wait(1000);same=f.value===was?same+1:0;was=f.value}print('typed "'+f.value+'" focus '+(document.activeElement===f)+' height '+innerHeight);await shot('7-ban-phim');__copy('desk-hand|back|0|0');await wait(4000);print('height '+innerHeight);f.remove()}
// The released server is only asked what everybody may read, and is refused a line without an account.
const api='${JSON.parse(await readFile('production.json','utf8')).api}';
try{const t=performance.now(),r=await fetch('https://biti1903.github.io/dao-bi-an/'),b=await r.text();print('secure '+r.status+' '+b.length+' letters in '+Math.round(performance.now()-t)+' ms')}catch(x){print('secure FAILED '+x)}
const line=(url,kinds)=>new Promise(done=>{const w=new WebSocket(url,kinds),got=[];w.binaryType='arraybuffer';w.onopen=()=>{got.push('open '+w.protocol);w.send('xin chào');w.send(new Uint8Array([1,2,250]))};w.onmessage=e=>{got.push(typeof e.data==='string'?e.data:[...new Uint8Array(e.data)].join(' '));if(got.length===3)w.close(1000,'xong')};w.onclose=e=>done(got.join(', ')+' closed '+e.code+' '+e.reason);setTimeout(()=>done(got.join(', ')+' no end'),25000)});
print('line '+await line('ws://localhost:8138/',['mot','hai']));print('secure line '+await line(api.replace('http','ws')+'/api/live/nest',['nest-v1']))`];
await rm(into,{recursive:true,force:true});await mkdir(into,{recursive:true});
await rules(join(into,'main.js'),{change:{'nest-page.js':[['ui.scene=nestScene(','window.nestUI=ui;ui.scene=nestScene(']]}});
await mkdir(join(into,'emulator'));await cp(join(into,'main.js'),join(into,'emulator/main.js'));await writeFile(join(into,'emulator/steps.js'),await words('emulator'));
for(const name of Object.keys(steps))if(name!=='emulator'&&(!wanted.length||wanted.includes(name)))await writeFile(join(into,`steps-${name}.js`),await words(name));
process.exit(0);
