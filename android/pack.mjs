// Copy only immutable media from the tested web build, never accounts or code.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {join} from 'node:path';
const [source,out]=process.argv.slice(2);
const {groups}=JSON.parse(await readFile(join(source,'asset-list.json'),'utf8'));
await mkdir(out,{recursive:true});
const rows=[],seen=new Set();
let bytes=0;
for(const [path,hash,size] of Object.values(groups).flat()){
 if(!/^(art|app)\/[\w/-]+\.(bin|woff2|png|webp|svg|mp3)$/.test(path))continue;
 const data=await readFile(join(source,path));
 if(data.length!==size||createHash('sha256').update(data).digest('hex').slice(0,12)!==hash)throw Error(path);
 rows.push([path,hash]);
 const name=hash+path.slice(path.lastIndexOf('.'));
 if(seen.has(name))continue;
 seen.add(name);bytes+=size;await writeFile(join(out,name),data)
}
if(!rows.some(([p])=>p.startsWith('art/model/')))throw Error('Missing models');
await writeFile(join(out,'index.json'),JSON.stringify(rows));
console.log(rows.length,'assets,',bytes,'bytes');
