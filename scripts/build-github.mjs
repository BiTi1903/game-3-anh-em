// The public page and the project assets are served at different paths on GitHub Pages.
import {transform} from 'esbuild';
import {createHash} from 'node:crypto';
import {partSize} from '../public/film-asset.js';
import {packPages} from './pack-pages.mjs';
import {packModels} from './pack-models.mjs';
import {packAssets} from './pack-assets.mjs';
import production from '../production.json' with {type:'json'};
const {api}=production;
if(!/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/.test(api)||!api.startsWith('https://'+production.service+'.'))throw Error('Sai địa chỉ Worker');
const commit=process.env.GITHUB_SHA||'';
const revision=/^[a-f0-9]{40}$/.test(commit)?commit.slice(0,12):'island3d10';
import {cp,writeFile,readFile,mkdir,rm,readdir} from 'node:fs/promises';
import {basename} from 'node:path';
const out='dist/github/';
await rm(out,{recursive:true,force:true});
await mkdir(out,{recursive:true});
await cp('public',out,{recursive:true,filter:path=>!['check-local.html','.assetsignore','_headers','_redirects','_routes.json'].includes(basename(path))});
const edit=async (file,fn)=>{
 const src=await readFile(out+file,'utf8');
 const copy=fn(src);
 if(copy===src)throw new Error('Không thể cập nhật '+file);
 await writeFile(out+file,copy);
};
// Use the existing MP4s on Pages. Per-range hashes prevent mixing releases
// when an interrupted download is resumed from the device.
const films={};
for(const name of ['doc','ngang']){
 const file=await readFile(out+'intro/'+name+'-1440.mp4');
 const chunks=films[name]=[];
 for(let at=0;at<file.length;at+=partSize){
  chunks.push(createHash('sha256').update(file.subarray(at,at+partSize)).digest('hex'))
 }
}
await edit('film-asset.js',s=>s.replace('const release=null;', 'const release='+JSON.stringify(films)+';'));
for(const [file,path] of [['profile.js','api/profile'],['site.js','/api/config'],['main.js','/api/room'],['duels.js','/api/duel'],['topup-shop.js','/api/topup']]){
 await edit(file,src=>{
  const endpoint=new URL(path,api).href;
  const call="fetch('"+path+"',{";
  if(!src.includes(call))throw new Error('Thiếu API '+path);
  return src.replace(call,"fetch('"+endpoint+"',{credentials:'omit',referrerPolicy:'no-referrer',");
 });
}
const assets='/game-3-anh-em/';
const canonical=new URL((await readFile(out+'index.html','utf8')).match(/<link rel="canonical" href="([^"]+)"/)[1]);
const home=canonical.pathname;
// Normalize older bookmarks without reloading. Android intercepts its original project path.
const address=`<base href="${assets}"><script>
if(location.hostname==='${canonical.hostname}'&&location.pathname!=='${home}'&&!navigator.userAgent.includes('Anh3Android/')){
 history.replaceState(history.state,'','${home}'+location.search+location.hash)
}
</script>`;
await edit('index.html',s=>s.replaceAll('href="/','href="./').replace('src="main.js"','src="main.js?v='+revision+'"'));
await edit('manifest.webmanifest',s=>{
 const app=JSON.parse(s.replaceAll('"/','"./'));
 return JSON.stringify({...app,start_url:home,scope:home},null,2)
});
await cp(out+'3 Anh Em.apk',out+'anh-3-3d.apk');
await edit('voice.js',s=>s.replace("key,location.href","key,'"+api+"'"));
await edit('kitchen-link.js',s=>s.replace("code,location.href","code,'"+api+"'"));
await edit('nest-meet.js',s=>s.replace("nest',location.href","nest','"+api+"'"));
await edit('live.js',s=>s.replace("payload.code,location.href","payload.code,'"+api+"'"));
await edit('mobile.js',s=>s.replace("register('/sw.js'",`register((location.pathname.startsWith('${home}')?'${home}sw.js':'${assets}sw.js')`));
await edit('app/offline.html',s=>s.replace('src="/app/','src="'+assets+'app/'));
// A service worker must live under its navigation scope. The public site's
// worker imports this same script, while images and fonts stay in the project.
await edit('sw.js',s=>s.replace("const base='/'","const base='"+assets+"'")
 .replace("prefix='anh3-art-'","prefix='anh3-art-'+new URL(self.registration.scope).pathname+'-'")
 .replaceAll("'/app/","'"+assets+"app/"));
await edit('asset-release.js',s=>s.replace("revision=''","revision='"+revision+"'"));
const models=await packModels(out);
console.log('Đã dựng sẵn '+models.count+' mô hình 3D, '+(models.bytes/1e6).toFixed(1)+' MB.');
const {lobby}=await packPages(out);
// Version nested imports as well as the entrypoint so an earlier cached UI cannot mix with this release.
for(const f of await readdir(out)){
 if(!f.endsWith('.js')||f==='three.module.min.js')continue;
 const src=await readFile(out+f,'utf8');
 await writeFile(out+f,src.replace(/(['"])(\.\/[a-z0-9.-]+\.js)\1/g,(_,quote,path)=>quote+path+'?v='+revision+quote))
}
// Keep stylesheet order identical to the Worker build. The login view only needs the first pack.
const html=await readFile(out+'index.html','utf8');
const sheets=[...html.matchAll(/<link rel="stylesheet" href="([a-z0-9.-]+\.css)">/g)];
const split=sheets.findIndex(([,file])=>file==='kitchen.css');
if(split<1)throw Error('Thiếu CSS đăng nhập hoặc trò chơi');
async function pack(name,part){
 const css=await Promise.all(part.map(([,file])=>readFile(out+file,'utf8')));
 const packed=await transform(css.join('\n'),{loader:'css',minifyWhitespace:true});
 if(packed.warnings.length)throw Error(JSON.stringify(packed.warnings));
 await writeFile(out+name,packed.code)
}
await pack('entry.css',sheets.slice(0,split));
await pack('game.css',sheets.slice(split));
const link='<link rel="stylesheet" href="entry.css?v='+revision+'" data-game="game.css?v='+revision+'" data-lobby="'+lobby.join(' ')+'">';
const loginPreload=['pack-profile.js','pack-base.js'].map(file=>'<link rel="modulepreload" href="'+file+'?v='+revision+'">').join('');
const page=sheets.reduce((body,[tag],n)=>body.replace(tag,n?'':link),html).replace('<head>','<head>'+address);
await writeFile(out+'index.html',page.replace(link,link+loginPreload));
// Ship the stable shell, worker and signed installer on the user site. Keep the lobby
// markup together with its matching versioned modules in each game release.
const entry='<script type="module" src="main.js?v='+revision+'"></script>';
if(!page.includes(entry)||!page.includes('</head><body>'))throw Error('Thiếu điểm khởi động game');
const body=page.split('<body>')[1].split('</body>')[0].replace(entry,'');
// Reuse the same loader node so the waterfall and portal keep moving through handoff.
const gate=body.indexOf('<main id="gate"');
const loader=body.slice(0,gate).trim();
if(gate<0||!loader.startsWith('<div id="islandLoad"'))throw Error('Thiếu màn vào đảo');
const arrival=await transform(await readFile(out+'arrival.css','utf8'),{loader:'css',minifyWhitespace:true});
await writeFile(out+'launch.js',`// Fetch the login modules while the stylesheet loads.
for(const file of ['main.js','pack-profile.js','pack-base.js']){
 const preload=document.createElement('link');
 preload.rel='modulepreload';
 preload.href=file+'?v=${revision}';
 document.head.append(preload)
}
const style=document.createElement('link');
style.rel='stylesheet';
style.href='entry.css?v=${revision}';
style.dataset.game='game.css?v=${revision}';
style.dataset.lobby='${lobby.join(' ')}';
await new Promise((resolve,reject)=>{
 style.onload=resolve;
 style.onerror=reject;
 document.head.append(style)
});
if(!document.querySelector('#islandLoad[data-scene="star"]')){
 document.body.innerHTML=${JSON.stringify(loader)}
}
document.body.insertAdjacentHTML('beforeend',${JSON.stringify(body.slice(gate))});
document.getElementById('arrivalStyle')?.remove();
await import('./main.js?v=${revision}');
`);
const shell=page.split('</head>')[0].replace(link,'<link rel="modulepreload" href="launch.js">').trimEnd()+`
<style id="arrivalStyle">${arrival.code}</style>
</head><body>
${loader}
<script type="module">
const screen=document.getElementById('islandLoad');
// Safari resolves an inline import against the page address and skips <base>.
try{await import('${assets}launch.js')}catch(error){
 console.error(error);
 document.body.replaceChildren(screen);
 screen.hidden=false;
 screen.querySelector('.sailTrack').hidden=true;
 screen.querySelector('strong').textContent='Chưa tải được game. Kiểm tra kết nối rồi thử lại nhé.';
 const retry=screen.querySelector('button');
 retry.hidden=false;
 retry.onclick=()=>location.reload()
}
</script>
</body></html>\n`;
await mkdir(out+'dao-bi-an',{recursive:true});
await writeFile(out+'dao-bi-an/index.html',shell);
await cp(out+'dao-bi-an-3.5.1.apk',out+'dao-bi-an/dao-bi-an-3.5.1.apk');
await writeFile(out+'dao-bi-an/sw.js',`importScripts('${assets}sw.js');\n`);
for(const [,file] of sheets)await rm(out+file);
const kept=await packAssets(out,revision);
console.log('Danh sách tài nguyên: '+kept.files+' tệp, '+(kept.bytes/1e6).toFixed(1)+' MB.');
await writeFile(out+'.nojekyll','');
console.log('Đã đóng gói bản GitHub Pages, có chơi online và chơi trên máy.');
