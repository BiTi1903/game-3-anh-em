import {rollup} from 'rollup';
import {transform} from 'esbuild';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';

// Pack each startup phase once. A shared dependency belongs to the first
// phase that needs it, so session, settings and player state stay singletons.
// Dynamic imports (3D, individual games, etc.) remain lazy.
// The preview worker is a second entry of the same graph. It reads the packs the
// page already has instead of downloading its own copy of every module. So does
// the worker that draws the hall behind an outfit.
export async function packPages(dir){
 const bundle=await rollup({
  input:['main.js','preview-worker.js','hall-worker.js'].map(file=>resolve(dir,file)),
  external:id=>id.endsWith('/three.module.min.js')
 });
 try{
  const groups=new Map();
  const {output}=await bundle.generate({
   format:'es',chunkFileNames:'pack-[name].js',onlyExplicitManualChunks:true,
   manualChunks(id,{getModuleInfo}){
    const drawing=new Set();
    // The login and lobby packs touch the page while they load, which a worker
    // cannot do. What it also needs from them goes into packs without a page.
    function trace(file){
     const info=getModuleInfo(file);
     if(drawing.has(file)||info.isExternal)return;
     drawing.add(file);
     for(const dep of [...info.importedIds,...info.dynamicallyImportedIds])trace(dep)
    }
    function visit(file,phase){
     if(groups.has(file)||getModuleInfo(file).isExternal)return;
     groups.set(file,drawing.has(file)&&{profile:'base',island:'drawing'}[phase]||phase);
     for(const dep of getModuleInfo(file).importedIds)visit(dep,phase)
    }
    if(!groups.size)for(const file of ['preview-worker.js','hall-worker.js'])trace(resolve(dir,file));
    if(!groups.size)for(const phase of ['profile','player','sound','island'])visit(resolve(dir,phase+'.js'),phase);
    return groups.get(id)
   }
  });
  const login=output.find(chunk=>chunk.fileName==='pack-profile.js');
  if(!login||login.imports.some(name=>name!=='pack-base.js'))throw Error('Gói đăng nhập phải độc lập');
  const files=new Map(output.map(chunk=>[chunk.fileName,chunk])),reached=new Set();
  function reach(name){
   if(reached.has(name)||!files.has(name))return;
   reached.add(name);files.get(name).imports.forEach(reach)
  }
  files.get('preview-worker.js').dynamicImports.forEach(reach);
  files.get('hall-worker.js').imports.forEach(reach);
  if(reached.has('pack-profile.js')||reached.has('pack-island.js'))throw Error('Worker không được tải gói của trang');
  // What the lobby needs before it can show. The login page fetches these ahead.
  const lobby=new Set();
  function need(name){
   const file=name.split('/').pop();
   if(lobby.has(file)||login.fileName===file||login.imports.includes(file))return;
   if(files.has(file)){lobby.add(file);files.get(file).imports.forEach(need)}
   else if(file==='three.module.min.js')lobby.add(file);
   else throw Error('Thiếu gói của sảnh '+file)
  }
  ['pack-island.js','pack-doll.js','pack-pets.js'].forEach(need);
  await Promise.all(output.map(async chunk=>{
   const {code}=await transform(chunk.code,{loader:'js',format:'esm',minify:true});
   await writeFile(resolve(dir,chunk.fileName),code)
  }));
  // Node has no page either. A pack that needs one stops the build here instead
  // of silently sending every preview back to the main thread.
  globalThis.OffscreenCanvas??=class{getContext(){return {}}};
  for(const name of reached)await import(pathToFileURL(resolve(dir,name)).href).catch(error=>{
   throw Error('Worker không nạp được '+name+': '+error.message)
  });
  return {lobby:[...lobby]}
 }finally{await bundle.close()}
}
