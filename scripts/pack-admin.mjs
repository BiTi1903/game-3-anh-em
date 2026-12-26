// Packs admin/guard-page.js with the game files it uses into one script that
// the Worker serves as /admin/guard.js. The crop pictures travel inside it.
import {build} from 'esbuild';
import {readFileSync} from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
const at=path=>fileURLToPath(new URL('../'+path,import.meta.url));
export async function packAdmin(){
 await build({entryPoints:[at('admin/app.js')],outfile:at('admin/app.bundle.js'),bundle:true,minify:true,
  format:'esm',target:'es2022',external:['/admin/guard.js'],loader:{'.webp':'dataurl','.woff2':'binary'},logLevel:'error'});
 const art={name:'art',setup(b){
  // The page's rules allow pictures only from its own origin or written in place.
  b.onLoad({filter:/public[\\/]planters\.js$/},()=>({loader:'js',contents:'const list='+JSON.stringify(
   Array.from({length:15},(_,i)=>'data:image/webp;base64,'+readFileSync(at('public/art/fruit-'+i+'.webp')).toString('base64')))+';export const produce=i=>list[i]'}));
  // fetch() may not read those either, an <img> may.
  b.onLoad({filter:/public[\\/]picture\.js$/},()=>({loader:'js',contents:'export async function picture(url){const image=new Image();image.src=url;try{await image.decode();return image}catch{return null}}'}));
 }};
 await build({entryPoints:[at('admin/guard-page.js')],outfile:at('admin/guard.bundle.js'),bundle:true,minify:true,format:'esm',target:'es2022',plugins:[art],logLevel:'error'})
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)await packAdmin();
