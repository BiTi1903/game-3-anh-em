import {modelFile} from './asset-list.js?v=0731d640e9bb';

// Models prepared by scripts/pack-models.mjs. A missing file, an old browser or
// a lost connection resolves to null: build the model here.
const files=new Map(),ready=new Map(),limit=48;
export function loadModel(name){
 if(!globalThis.DecompressionStream)return Promise.resolve(null);
 let request=files.get(name);
 if(!request){
  request=modelFile(name).then(path=>path&&fetch(path)).then(response=>{
   if(!response?.ok)return null;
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
