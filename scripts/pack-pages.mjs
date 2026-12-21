import {rollup} from 'rollup';
import {transform} from 'esbuild';
import {resolve} from 'node:path';
import {writeFile} from 'node:fs/promises';

// Pack each startup phase once. A shared dependency belongs to the first
// phase that needs it, so session, settings and player state stay singletons.
// Dynamic imports (3D, individual games, etc.) remain lazy.
export async function packPages(dir){
 const bundle=await rollup({
  input:resolve(dir,'main.js'),
  external:id=>id.endsWith('/three.module.min.js')
 });
 try{
  const groups=new Map();
  const {output}=await bundle.generate({
   format:'es',chunkFileNames:'pack-[name].js',onlyExplicitManualChunks:true,
   manualChunks(id,{getModuleInfo}){
    function visit(file,phase){
     if(groups.has(file)||getModuleInfo(file).isExternal)return;
     groups.set(file,phase);
     for(const dep of getModuleInfo(file).importedIds)visit(dep,phase)
    }
    if(!groups.size)for(const phase of ['profile','player','island'])visit(resolve(dir,phase+'.js'),phase);
    return groups.get(id)
   }
  });
  const login=output.find(chunk=>chunk.fileName==='pack-profile.js');
  if(!login||login.imports.length)throw Error('Gói đăng nhập phải độc lập');
  await Promise.all(output.map(async chunk=>{
   const {code}=await transform(chunk.code,{loader:'js',format:'esm',minify:true});
   await writeFile(resolve(dir,chunk.fileName),code)
  }))
 }finally{await bundle.close()}
}
