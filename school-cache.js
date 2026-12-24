import * as T from './three.module.min.js?v=0487890ad15c';
import {offscreen} from './preview-queue.js?v=0487890ad15c';

// Only immutable shape data crosses the worker boundary. Each renderer owns
// its BufferGeometry, skeleton, uniforms and lifetime. No save or player IDs.
export function schoolKey({id,form=0,mark=0,rare}){
 return [id,form,mark,rare?1:0].join('/')
}
export function schoolGeometry({vertices,indices}){
 const data=new T.InterleavedBuffer(vertices,9),g=new T.BufferGeometry();
 for(const [i,name] of ['position','normal','color'].entries())
  g.setAttribute(name,new T.InterleavedBufferAttribute(data,3,i*3));
 g.setIndex(new T.BufferAttribute(indices,1));
 return g
}
const ready=new Map(),limit=1536*1024;
let bytes=0,preparing=false;
export function preparedSchool(key){
 const data=ready.get(key);
 if(!data)return null;
 ready.delete(key);ready.set(key,data);
 return schoolGeometry(data)
}
export async function warmSchool(fish,stop){
 if(preparing||!fish||fish.length<=6||!globalThis.Worker||navigator.connection?.saveData)return;
 preparing=true;
 try{
  const keys=new Set(fish.slice(1,13).map(schoolKey));
  for(const key of keys){
   if(stop())break;
   if(ready.has(key))continue;
   const mesh=await offscreen('school-mesh',key);
   if(!mesh)break;
   const size=mesh.vertices.byteLength+mesh.indices.byteLength;
   if(size>limit)continue;
   while(bytes+size>limit){
    const [id,old]=ready.entries().next().value;
    ready.delete(id);bytes-=old.size
   }
   bytes+=size;ready.set(key,{...mesh,size})
  }
 }finally{preparing=false}
}
