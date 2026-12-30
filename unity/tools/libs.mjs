// Fetches the ready-made parts of the app and puts them where Unity looks for them: node unity/tools/libs.mjs
// V8 plays the rules of the game, Skia and HarfBuzz paint its words, NLayer opens its music. They are large, so the
// repository keeps only their names and their checksums.
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {cp,mkdir,mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {basename,dirname,join,resolve} from 'node:path';

const to=resolve(import.meta.dirname,'../Assets/Plugins'),nuget=(n,v)=>`https://api.nuget.org/v3-flatcontainer/${n}/${v}/${n}.${v}.nupkg`,puerts=n=>`https://github.com/Tencent/puerts/releases/download/Unity_v3.0.5/${n}_3.0.5.tar.gz`;
const phones={'arm64-v8a':'arm64',x86_64:'x64'},android=(name,from)=>Object.fromEntries(Object.entries(phones).map(([cpu,x])=>[from(cpu,x),`Android/libs/${cpu}/${name}`]));
const parts=[
 [puerts('PuerTS_Core'),'e03a587c114343b524e31e2640d376b4a242a8c3b6af9a3c4d9e74962351b8f5',{...android('libPuertsCore.so',c=>`core/Plugins/Android/libs/${c}/libPuertsCore.so`),'core/Plugins/x86_64/libPuertsCore.so':'x86_64/libPuertsCore.so','core/LICENSE':'Libs/licenses/PuerTS.txt'}],
 [puerts('PuerTS_V8'),'8a9899bfa623b4f2e4cce11a452fdaa3a10bfe5efe9f0e9c5c6ded7f96306b05',{...android('libPapiV8.so',c=>`v8/Plugins/Android/libs/${c}/libPapiV8.so`),'v8/Plugins/x86_64/libPapiV8.so':'x86_64/libPapiV8.so'}],
 [nuget('skiasharp','4.159.0'),'bed0bd0dcf5673419ba0b78777b1a882a067a3a7aead0ed9c6394b663f9e770a',{'lib/netstandard2.1/SkiaSharp.dll':'Libs/SkiaSharp.dll','LICENSE.txt':'Libs/licenses/SkiaSharp.txt'}],
 [nuget('skiasharp.nativeassets.android','4.159.0'),'6dba5790d6a2214e7d79fa6d083258f954dc4da93cda9229313f6b0bc5719963',android('libSkiaSharp.so',(c,x)=>`runtimes/android-${x}/native/libSkiaSharp.so`)],
 [nuget('skiasharp.nativeassets.linux.nodependencies','4.159.0'),'add95f4761e78f75a6f1d56de4824181842970dd1a7adae8c060d7c89aa6a3c5',{'runtimes/linux-x64/native/libSkiaSharp.so':'x86_64/libSkiaSharp.so'}],
 [nuget('harfbuzzsharp','15.0.0'),'878af514952784ca93223012e8e88f53630676efcb9e8555ab258cc246ac9918',{'lib/netstandard2.1/HarfBuzzSharp.dll':'Libs/HarfBuzzSharp.dll'}],
 [nuget('harfbuzzsharp.nativeassets.android','15.0.0'),'143faa66c028dfad17c91f4e56bbb69f973ad2fb13db1b16262dd598e0cd5bf0',android('libHarfBuzzSharp.so',(c,x)=>`runtimes/android-${x}/native/libHarfBuzzSharp.so`)],
 [nuget('harfbuzzsharp.nativeassets.linux','15.0.0'),'70273d6d6ea11bf4947a491a96a0872a24f68ede263353a0449fe7f9991fe9a7',{'runtimes/linux-x64/native/libHarfBuzzSharp.so':'x86_64/libHarfBuzzSharp.so'}],
 [nuget('nlayer','1.16.0'),'e0e112c3bfc3b4f49e87cc4855b0f3dc6ac28d257a58b6a4f22098f8d0d4a9b9',{'lib/netstandard2.0/NLayer.dll':'Libs/NLayer.dll'}],
 [nuget('system.runtime.compilerservices.unsafe','6.0.0'),'6c41b53e70e9eee298cff3a02ce5acdd15b04125589be0273f0566026720a762',{'lib/netstandard2.0/System.Runtime.CompilerServices.Unsafe.dll':'Libs/System.Runtime.CompilerServices.Unsafe.dll'}]
];
// How Unity takes a file: `cpu` for a phone, or only for the editor on Linux, or everywhere.
const meta=at=>{
 const id=createHash('md5').update('anh3/'+at).digest('hex'),cpu=at.startsWith('Android/')?at.includes('arm64')?'ARM64':'X86_64':'',mine=at.startsWith('x86_64/');
 const one=(kind,name,on,set={})=>`  - first:\n      ${kind}: ${name}\n    second:\n      enabled: ${on?1:0}\n      settings:${Object.keys(set).length?Object.entries(set).map(([k,v])=>`\n        ${k}: ${v}`).join(''):' {}'}\n`;
 const list=cpu?one('Android','Android',1,{AndroidSharedLibraryType:'Executable',CPU:cpu})+one('Any','',0)+one('Editor','Editor',0,{DefaultValueInitialized:'true'}):mine?one('Android','Android',0,{CPU:'ARMv7'})+one('Any','',0)+one('Editor','Editor',1,{CPU:'x86_64',DefaultValueInitialized:'true',OS:'Linux'}):one('Any','',1)+one('Editor','Editor',0,{DefaultValueInitialized:'true'});
 return `fileFormatVersion: 2\nguid: ${id}\nPluginImporter:\n  externalObjects: {}\n  serializedVersion: 2\n  iconMap: {}\n  executionOrder: {}\n  defineConstraints: []\n  isPreloaded: 0\n  isOverridable: 0\n  isExplicitlyReferenced: 0\n  validateReferences: 0\n  platformData:\n${list}  userData: \n  assetBundleName: \n  assetBundleVariant: \n`;
};
const room=await mkdtemp(join(tmpdir(),'libs-'));
try{
 await Promise.all(parts.map(async([url,sum,files],i)=>{
  let data;for(let tries=0;;tries++)try{const r=await fetch(url);if(!r.ok)throw Error(url+' '+r.status);data=Buffer.from(await r.arrayBuffer());break}catch(e){if(tries>3)throw e;await new Promise(ok=>setTimeout(ok,2000<<tries))}
  const got=createHash('sha256').update(data).digest('hex');if(got!==sum)throw Error(`${url} is not the file it was: ${got}`);
  const file=join(room,i+(url.endsWith('gz')?'.tar.gz':'.zip')),into=join(room,String(i));await mkdir(into);await writeFile(file,data);
  if(url.endsWith('gz'))execFileSync('tar',['xzf',file,'-C',into,...Object.keys(files)]);else execFileSync('unzip',['-q',file,...Object.keys(files),'-d',into]);
  for(const [from,at] of Object.entries(files)){await mkdir(join(to,dirname(at)),{recursive:true});await cp(join(into,from),join(to,at));if(!at.endsWith('.txt'))await writeFile(join(to,at+'.meta'),meta(at))}
  console.log(basename(url),(data.length/1e6).toFixed(1)+' MB')
 }))
}finally{await rm(room,{recursive:true,force:true})}
