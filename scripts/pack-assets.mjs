// List every file the game can load, with a hash of its content. sw.js keeps
// files on the device by this list and asset-store.js shows its groups.
// New art and new modules are picked up here without a manual entry.
import {createHash} from 'node:crypto';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';

// The first rule that fits decides. Everything else is basic.
const code=names=>new RegExp('^(pack-)?('+names+')\\.js$');
const rules=[
 ['clips',/^clips\//],
 ['sound',/^art\/sound\//],
 ['outfit',/^art\/(fabric\/|fitting-|runway-|(atelier|brocade|gala|island-silk|legends|pet-weave|roses|wisteria)\.)/],
 ['outfit',code('atelier|closet|couture|doll|fabric|fashion-scenes|festival|finery|gala|legends|moon-fashion|outfit-sets|runway|swimwear|voyage|wardrobe[a-z-]*|wedding')],
 ['hero',/^art\/portraits\./],
 ['hero',code('avatar-stage|creator|figure|garment-colors|models|sculpt-data|skin')],
 ['pets',/^art\/(model\/|coast\.|haven-|island-turf\.|pet-)/],
 ['pets',code('dragon|guardians|island-pets|pets?|pet-[a-z-]+')],
 ['reef',/^art\/(lagoon|pearls|reef-[a-z]+)\./],
 ['reef',code('aquarium|fish[a-z-]*|reef[a-z-]*')],
 ['garden',/^art\/(farm-icons|fruit-|grove-|orchard|planters-|seedlings|star-fx|terrace\.)/],
 ['garden',code('farm[a-z-]*|garden[a-z-]*|orchard|planters')],
 ['kitchen',/^art\/cook\./],
 ['kitchen',code('kitchen[a-z-]*|pantry[a-z-]*|restaurant[a-z-]*|recipes|food-art|meal-model|dish-reward')]
];
// Detail that large screens use. Phones show the lighter islands.
const extra=/^art\/model\/isle-\d-\d-full-/;
const source=/["'`]\.\/([\w.-]+\.js)(?:\?v=[\w-]+)?["'`]/g;

const fingerprint=data=>createHash('sha256').update(data).digest('hex').slice(0,12);

// A fast connection still pays for each request. Combine nearby art files for
// a cold install, without changing the URLs used by the game or by updates.
// Each tuple refers to rows of one group, with HD and standard files separate.
async function packArt(dir,groups){
 const bundles=[];
 for(const [id,items] of Object.entries(groups)){
  for(const hd of [false,true]){
   let rows=[],parts=[],size=0;
   async function flush(){
    if(rows.length>1){
     const data=Buffer.concat(parts),key=fingerprint(data);
     if(!bundles.length)await mkdir(dir+'bundles',{recursive:true});
     await writeFile(dir+'bundles/'+key+'.bin',data);
     bundles.push([key,id,rows])
    }
    rows=[];parts=[];size=0
   }
   for(const [i,[path,,bytes,extra]] of items.entries()){
    if(!/^art\/.*\.(bin|webp|png)$/.test(path)||!!extra!==hd||bytes>512*1024)continue;
    if(rows.length>=32||size+bytes>512*1024)await flush();
    rows.push(i);parts.push(await readFile(dir+path));size+=bytes
   }
   await flush()
  }
 }
 return bundles
}

export async function packAssets(dir,revision){
 const names=(await readdir(dir,{recursive:true})).map(name=>name.replaceAll('\\','/'));
 // Follow the imports. The build leaves unpacked modules that nothing loads.
 const scripts=new Map(),queue=['main.js'];
 for(let name;(name=queue.pop());){
  if(scripts.has(name)||!names.includes(name))continue;
  const text=await readFile(dir+name,'utf8');
  scripts.set(name,text);
  if(name!=='three.module.min.js')for(const [,next] of text.matchAll(source))queue.push(next)
 }
 const styles=names.filter(name=>/^[\w-]+\.css$/.test(name));
 const text=[...scripts.values(),...await Promise.all([...styles,'launch.js'].map(name=>readFile(dir+name,'utf8')))].join('\n');
 // Art is loaded by its full name, by a quoted name or by a numbered prefix.
 function used(name){
  const [,stem,ext]=/([\w-]+)\.(\w+)$/.exec(name),start=stem.split('-')[0]+'-';
  return text.includes(stem+'.'+ext)||["'","\"","`"].some(q=>text.includes(q+stem+q))||text.includes('art/'+start)
 }
 // The app carries its own wardrobe pictures. A browser never asks for them.
 const art=names.filter(name=>!name.startsWith('art/fitting-app-')&&(/^art\/(model|fabric|sound)\/[\w-]+\.bin$/.test(name)||/^clips\/[\w-]+\.mp4$/.test(name)||
  /^(art|app)\/[\w-]+\.(webp|svg|png|woff2|mp3)$/.test(name)&&used(name)));
 const groups={basic:[]};
 let files=0,bytes=0;
 for(const name of [...scripts.keys(),...styles,...art].sort()){
  const data=await readFile(dir+name);
  const entry=[name,fingerprint(data),data.length];
  if(extra.test(name))entry.push(1);
  (groups[rules.find(([,rule])=>rule.test(name))?.[0]||'basic']??=[]).push(entry);
  files++;bytes+=data.length
 }
 const bundles=await packArt(dir,groups);
 await writeFile(dir+'asset-list.json',JSON.stringify({revision,groups,bundles}));
 return {files,bytes,groups}
}
