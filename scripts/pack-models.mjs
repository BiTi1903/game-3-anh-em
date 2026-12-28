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
 // As round as the live pet, which takes its place a moment later.
 const kit=studio({compact:true});
 for(const form of petForms())yield [petFile(...form),()=>restingPet(kit,...form)];
 for(let area=0;area<4;area++)for(let rank=1;rank<=5;rank++)for(const lite of [true,false])yield [islandFile(area,rank,lite),()=>{
  const {narrow,wide,depth}=islandSpan(rank);
  return collect(islandModel(area,narrow,depth,rank,lite),{end:islandModel(area,wide,depth,rank,lite)})
 }];
}
// Writes art/model/<name>-<hash of the content>.bin. A release that changes one
// pet leaves the names of all other models alone, and phones keep those files.
export async function packModels(dir){
 await mkdir(dir+'art/model',{recursive:true});
 let count=0,bytes=0;
 const writes=[];
 for(const [name,make] of models()){
  const data=gzipSync(new Uint8Array(encode(make())),{level:9});
  const hash=createHash('sha256').update(data).digest('hex').slice(0,10);
  writes.push(writeFile(dir+'art/model/'+name+'-'+hash+'.bin',data));
  count++;bytes+=data.length
 }
 await Promise.all(writes);
 return {count,bytes}
}
