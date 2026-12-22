// List every file the game can load, with a hash of its content. sw.js keeps
// files on the device by this list and asset-store.js shows its groups.
// New art and new modules are picked up here without a manual entry.
import {createHash} from 'node:crypto';
import {readFile,readdir,writeFile} from 'node:fs/promises';

// The first rule that fits decides. Everything else is basic.
const code=names=>new RegExp('^(pack-)?('+names+')\\.js$');
const rules=[
 ['clips',/^clips\//],
 ['outfit',/^art\/(fabric\/|fitting-|runway-|(atelier|brocade|gala|island-silk|legends|pet-weave|roses|wisteria)\.)/],
 ['outfit',code('atelier|closet|couture|doll|fabric|fashion-scenes|festival|finery|gala|legends|moon-fashion|outfit-sets|runway|voyage|wardrobe[a-z-]*|wedding')],
 ['hero',/^art\/portraits\./],
 ['hero',code('avatar-stage|creator|figure|garment-colors|models|sculpt-data|skin')],
 ['pets',/^art\/(model\/|coast\.|habitats\.|haven-|island-turf\.|pet-)/],
 ['pets',code('dragon|guardians|island-pets|mythic-[a-z]+|pets?|pet-[a-z-]+')],
 ['reef',/^art\/(lagoon|pearls|reef-[a-z]+)\./],
 ['reef',code('aquarium|fish[a-z-]*|reef[a-z-]*')],
 ['garden',/^art\/(farm-icons|fruit-|grove-|orchard|planter|seedlings|star-fx|terraces?)/],
 ['garden',code('farm[a-z-]*|garden[a-z-]*|orchard|planters')],
 ['kitchen',/^art\/cook\./],
 ['kitchen',code('kitchen[a-z-]*|pantry[a-z-]*|restaurant[a-z-]*|recipes|food-art|meal-model|dish-reward')]
];
// Detail that large screens use. Phones show the lighter islands.
const extra=/^art\/model\/isle-\d-\d-full-/;
const source=/["'`]\.\/([\w.-]+\.js)(?:\?v=[\w-]+)?["'`]/g;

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
 const art=names.filter(name=>/^art\/(model|fabric)\/[\w-]+\.bin$/.test(name)||/^clips\/[\w-]+\.mp4$/.test(name)||
  /^(art|app)\/[\w-]+\.(webp|svg|png|woff2|mp3)$/.test(name)&&used(name));
 const groups={basic:[]};
 let files=0,bytes=0;
 for(const name of [...scripts.keys(),...styles,...art].sort()){
  const data=await readFile(dir+name);
  const entry=[name,createHash('sha256').update(data).digest('hex').slice(0,12),data.length];
  if(extra.test(name))entry.push(1);
  (groups[rules.find(([,rule])=>rule.test(name))?.[0]||'basic']??=[]).push(entry);
  files++;bytes+=data.length
 }
 await writeFile(dir+'asset-list.json',JSON.stringify({revision,groups}));
 return {files,bytes,groups}
}
