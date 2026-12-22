// Prepare 3D models at build time, so phones only download and show them.
// The same code that draws a pet or an island in the game builds it here:
// new pets, ranks and islands are picked up without a manual export.
import {gzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {mkdir,writeFile} from 'node:fs/promises';
import {studio} from '../public/models.js';
import {collect,encode} from '../public/model-pack.js';
import {islandModel,islandSpan,islandFile} from '../public/pet-islands.js';
import {restingPet,petFile,petForms} from '../public/pet-rest.js';

function* models(){
 const kit=studio({compact:true,distant:true});
 for(const form of petForms())yield [petFile(...form),()=>restingPet(kit,...form)];
 for(let area=0;area<4;area++)for(let rank=1;rank<=5;rank++)for(const lite of [true,false])yield [islandFile(area,rank,lite),()=>{
  const {narrow,wide,depth}=islandSpan(rank);
  return collect(islandModel(area,narrow,depth,rank,lite),{end:islandModel(area,wide,depth,rank,lite)})
 }];
}
// Writes art/model/<name>-<tag>.bin and the tag that the game asks for.
export async function packModels(dir){
 const files=[...models()].map(([name,make])=>[name,gzipSync(new Uint8Array(encode(make())),{level:9})]);
 const hash=createHash('sha256');
 for(const [name,data] of files)hash.update(name).update(data);
 const tag=hash.digest('hex').slice(0,10);
 await mkdir(dir+'art/model',{recursive:true});
 await Promise.all(files.map(([name,data])=>writeFile(dir+'art/model/'+name+'-'+tag+'.bin',data)));
 await writeFile(dir+'model-release.js',"export const release='"+tag+"';\n");
 return {count:files.length,bytes:files.reduce((sum,[,data])=>sum+data.length,0)}
}
