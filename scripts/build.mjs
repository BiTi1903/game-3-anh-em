import {mkdir,readFile,writeFile,cp,readdir} from 'node:fs/promises';
import {build} from 'esbuild';
await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
try{await cp('.openai/hosting.json','dist/.openai/hosting.json')}
catch(e){if(e.code!=='ENOENT')throw e;await writeFile('dist/.openai/hosting.json',JSON.stringify({d1:'DB'}))}
await cp('drizzle','dist/drizzle',{recursive:true});
const types={json:'application/json',bin:'application/octet-stream',webmanifest:'application/manifest+json',apk:'application/vnd.android.package-archive',jpg:'image/jpeg',png:'image/png',html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',js:'text/javascript; charset=utf-8',mp3:'audio/mpeg',mp4:'video/mp4',webp:'image/webp',woff2:'font/woff2',txt:'text/plain; charset=utf-8'};
const files={};
for(const path of await readdir('public',{recursive:true})){
 if(path==='check-local.html'||path==='anh-3.apk')continue;
 const ext=path.endsWith('-shard1')?'bin':path.split('.').at(-1);if(!types[ext])continue;
 const data=await readFile('public/'+path);files['/'+path]=[types[ext],data.toString('base64')];
}
const {outputFiles:[{text:code}]}=await build({entryPoints:['worker/index.js'],bundle:true,format:'esm',target:'es2022',charset:'utf8',write:false});
await writeFile('dist/server/index.js',code+'\nconst packed='+JSON.stringify(files)+`;
function asset(path){
 const file=packed[path==='/'?'/index.html':path.replaceAll('%20',' ')];
 if(!file)return new Response('Không tìm thấy',{status:404});
 return new Response(Uint8Array.from(atob(file[1]),c=>c.charCodeAt(0)),{headers:{'content-type':file[0],'cache-control':path.startsWith('/art/')?'public,max-age=86400':'no-cache','x-content-type-options':'nosniff'}})
}
`);
console.log('Đã đóng gói',Object.keys(files).length,'tệp.');
