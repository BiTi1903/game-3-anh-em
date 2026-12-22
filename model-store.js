import {release} from './model-release.js?v=2c122a5ac62c';

// Models prepared by scripts/pack-models.mjs. The file name carries the tag of
// the release, so a cached copy can never mix with newer code. A missing file,
// an old browser or a lost connection resolves to null: build the model here.
const files=new Map(),ready=new Map(),limit=48;
export function loadModel(name){
 if(!release||!globalThis.DecompressionStream)return Promise.resolve(null);
 let request=files.get(name);
 if(!request){
  request=fetch('art/model/'+name+'-'+release+'.bin').then(response=>{
   if(!response.ok)return null;
   return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  }).catch(()=>null).then(buffer=>{
   if(files.get(name)!==request)return buffer;
   if(buffer)ready.set(name,buffer);else files.delete(name);
   return buffer
  });
  files.set(name,request);
  if(files.size>limit){
   const oldest=files.keys().next().value;
   files.delete(oldest);ready.delete(oldest)
  }
 }
 return request
}
// The file if it has already arrived. Drawing code never waits for it.
export const readyModel=name=>ready.get(name);
