import {revision} from './asset-release.js?v=353382c3a9c0';

// asset-list.json, written by scripts/pack-assets.mjs:
// {revision, groups: {id: [[path, hash, bytes, 1 when it is extra detail], …]}}
// Resolves to null in development or when it cannot be fetched. The next call
// asks again.
let request;
export function assetList(){
 if(!revision)return Promise.resolve(null);
 return request??=fetch('asset-list.json?v='+revision).then(async response=>{
  const list=response.ok&&await response.json();
  if(list?.revision!==revision)throw Error('Danh sách tài nguyên của bản khác');
  return list
 }).catch(()=>{request=null;return null})
}
let models;
// 'pet-3-1-2' -> 'art/model/pet-3-1-2-0123456789.bin'. The end of the name is
// the hash of the content, so a file is never mixed with another version of it.
export async function modelFile(name){
 if(!models){
  const list=await assetList();
  if(!list)return null;
  models=new Map();
  for(const [path] of Object.values(list.groups).flat()){
   const model=/^art\/model\/(.+)-[0-9a-f]{10}\.bin$/.exec(path);
   if(model)models.set(model[1],path)
  }
 }
 return models.get(name)
}
