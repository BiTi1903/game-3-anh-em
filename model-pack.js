import * as T from './three.module.min.js?v=f676e5d9223a';
import {raw} from './mesh-lod.js?v=f676e5d9223a';

// One format for every prepared model. Nothing here knows about pets, islands
// or outfits. The same plain data serves three jobs:
//  collect(root)       scene objects -> data, in Node or in a Web Worker
//  encode / decode     data <-> a compact ArrayBuffer, written by the build
//  assemble(data, …)   data -> scene objects, with the owner's materials
// Data holds typed arrays only, so transfers(data) can move it off a worker.
//
// nodes: [name, parent, px,py,pz, qx,qy,qz,qw, sx,sy,sz], parents first.
// meshes: {node, name, material, layout, stride, vertices, index, skinIndex?,
// skinWeight?, end?}. `end` is a second set of vertices. A model whose shape
// depends on one number is stored at both limits, and decode blends them.
const surface=[['position',3],['normal',3],['color',3],['uv',2]];

export function collect(root,{material=m=>m.material.name,meta,end}={}){
 const nodes=[],meshes=[],far=end&&collect(end).meshes;
 (function visit(o,parent){
  const at=nodes.push([o.name,parent,...o.position.toArray(),...o.quaternion.toArray(),...o.scale.toArray()])-1;
  if(o.isMesh){
   const g=o.geometry,layout=[],count=g.attributes.position.count;
   let stride=0;
   for(const [name,size] of surface)if(g.attributes[name]){layout.push([name,size,stride]);stride+=size}
   const vertices=new Float32Array(count*stride);
   for(const [name,size,offset] of layout){
    const from=raw(g.attributes[name]);
    for(let i=0;i<count;i++)for(let k=0;k<size;k++)vertices[i*stride+offset+k]=from.array[i*from.stride+from.offset+k]
   }
   const mesh={node:at,material:material(o),layout,stride,vertices,
    index:g.index?g.index.array.slice():Uint32Array.from({length:count},(_,i)=>i)};
   for(const key of ['skinIndex','skinWeight'])if(g.attributes[key])mesh[key]=g.attributes[key].array.slice();
   if(far){
    mesh.end=far[meshes.length].vertices;
    if(mesh.end.length!==vertices.length)throw Error('Hai đầu của mô hình không khớp')
   }
   meshes.push(mesh)
  }
  for(const child of o.children)visit(child,at)
 })(root,-1);
 return {nodes,meshes,meta}
}
export const transfers=data=>data.meshes.flatMap(m=>[m.vertices,m.index,m.skinIndex,m.skinWeight,m.end].filter(Boolean).map(a=>a.buffer));

export function assemble(data,material,make=(geometry,look)=>new T.Mesh(geometry,look)){
 const all=[],meshes=new Map(data.meshes.map(m=>[m.node,m]));
 data.nodes.forEach(([name,parent,px,py,pz,qx,qy,qz,qw,sx,sy,sz],i)=>{
  const m=meshes.get(i);
  let o;
  if(m){
   const g=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(m.vertices,m.stride);
   for(const [key,size,offset] of m.layout)g.setAttribute(key,new T.InterleavedBufferAttribute(buffer,size,offset));
   if(m.skinIndex){
    g.setAttribute('skinIndex',new T.BufferAttribute(m.skinIndex,4));
    g.setAttribute('skinWeight',new T.BufferAttribute(m.skinWeight,4))
   }
   g.setIndex(new T.BufferAttribute(m.index,1));
   o=make(g,material(m.material),m)
  }else o=new T.Group();
  o.name=name;o.position.set(px,py,pz);o.quaternion.set(qx,qy,qz,qw);o.scale.set(sx,sy,sz);
  all[parent]?.add(o);all.push(o)
 });
 return all[0]
}

// Positions and texture coordinates keep 14 bits of their own range. Normals
// and weights keep 8, colours 8 on a square-root scale to spare the shadows.
// Every stream is split per component, stored as steps from the previous
// value and cut into byte planes. That is what lets gzip shrink it.
const fold=v=>v<<1^v>>31,unfold=v=>v>>>1^-(v&1);
const scales={normal:v=>Math.round(v*127),color:v=>Math.round(Math.sqrt(Math.max(0,Math.min(1,v)))*255)};

export function encode(data){
 const parts=[];let size=0;
 const put=bytes=>{parts.push(bytes);size+=bytes.length};
 function steps(n,at,wide){
  const out=new Uint8Array(wide?n*2:n);let last=0;
  for(let i=0;i<n;i++){
   const v=at(i),d=fold(wide?v-last<<16>>16:v-last<<24>>24);last=v;
   out[i]=d&255;if(wide)out[n+i]=d>>8&255
  }
  put(out)
 }
 const meshes=data.meshes.map(m=>{
  const {stride,vertices,end,index}=m,count=vertices.length/stride,ranges=[];
  if(count>65535)throw Error('Lưới quá lớn');
  for(const [name,length,offset] of m.layout)for(let k=0;k<length;k++){
   const o=offset+k;
   let snap=scales[name];
   if(!snap){
    let low=Infinity,high=-Infinity;
    for(const list of end?[vertices,end]:[vertices])for(let i=o;i<list.length;i+=stride){low=Math.min(low,list[i]);high=Math.max(high,list[i])}
    const step=(high-low)/16383||1;
    ranges.push(low,step);snap=v=>Math.round((v-low)/step)
   }
   const wide=!scales[name];
   steps(count,i=>snap(vertices[i*stride+o]),wide);
   if(end&&name!=='color')steps(count,i=>snap(end[i*stride+o])-snap(vertices[i*stride+o]),true)
  }
  steps(index.length,i=>index[i],true);
  if(m.skinIndex){
   for(let k=0;k<4;k++){
    steps(count,i=>m.skinIndex[i*4+k],false);steps(count,i=>Math.round(m.skinWeight[i*4+k]*255),false)
   }
  }
  return {node:m.node,material:m.material,layout:m.layout,stride,count,faces:index.length,ranges,skin:!!m.skinIndex,end:!!end}
 });
 const head=new TextEncoder().encode(JSON.stringify({nodes:data.nodes.map(n=>n.map(v=>typeof v==='number'?+v.toFixed(6):v)),meshes,meta:data.meta}));
 const out=new Uint8Array(4+head.length+size);
 new DataView(out.buffer).setUint32(0,head.length,true);out.set(head,4);
 let at=4+head.length;
 for(const bytes of parts){out.set(bytes,at);at+=bytes.length}
 return out.buffer
}

// `blend` runs from 0, the stored shape, to 1, its other limit.
export function decode(buffer,blend=0){
 const bytes=new Uint8Array(buffer),length=new DataView(buffer).getUint32(0,true);
 const {nodes,meshes,meta}=JSON.parse(new TextDecoder().decode(bytes.subarray(4,4+length)));
 let at=4+length;
 function steps(n,wide,put){
  let v=0;
  for(let i=0;i<n;i++){
   if(wide)v=v+unfold(bytes[at+i]|bytes[at+n+i]<<8)<<16>>16;
   else v=v+unfold(bytes[at+i])<<24>>24;
   put(i,v)
  }
  at+=wide?n*2:n
 }
 return {nodes,meta,meshes:meshes.map(({node,material,layout,stride,count,faces,ranges,skin,end})=>{
  const vertices=new Float32Array(count*stride);let range=0;
  for(const [name,size,offset] of layout)for(let k=0;k<size;k++){
   const o=offset+k,wide=!scales[name];
   const low=wide?ranges[range++]:0,step=wide?ranges[range++]:name==='normal'?1/127:1;
   steps(count,wide,name==='color'?(i,v)=>{vertices[i*stride+o]=v&255}:(i,v)=>{vertices[i*stride+o]=low+v*step});
   if(end&&name!=='color')steps(count,true,(i,v)=>{if(v)vertices[i*stride+o]+=v*step*blend});
   if(name==='color')for(let i=o;i<vertices.length;i+=stride)vertices[i]=(vertices[i]/255)**2
  }
  const index=new Uint16Array(faces);
  steps(faces,true,(i,v)=>{index[i]=v});
  const mesh={node,material,layout,stride,vertices,index};
  if(skin){
   mesh.skinIndex=new Uint16Array(count*4);mesh.skinWeight=new Float32Array(count*4);
   for(let k=0;k<4;k++){
    steps(count,false,(i,v)=>{mesh.skinIndex[i*4+k]=v&255});
    steps(count,false,(i,v)=>{mesh.skinWeight[i*4+k]=(v&255)/255})
   }
  }
  return mesh
 })}
}
