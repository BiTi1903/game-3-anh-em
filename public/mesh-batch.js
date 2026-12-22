import * as T from './three.module.min.js';
import {compactSurface,raw} from './mesh-lod.js';

// A batch shares only the owning studio's material pool. No renderer or scene globals.
export function meshBatch({compact,materials,mesh,cached,satinSpec}){
 // Merge opaque static meshes into one vertex-colored geometry. Animated pieces and sign textures remain separate.
 const batch=(p,unlit=false)=>mergeParts(p,unlit,null);
 const batchLook=()=>cached(materials,'batch',()=>compact?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:satinSpec}));
 const unlitLook=()=>cached(materials,'emissiveBatch',()=>new T.MeshBasicMaterial({vertexColors:true}));
 const snapshot=(p,target,step)=>mergeParts(p,false,target,null,step);
 // Pack a skinned mesh and rigid attachments in the same bind space.
 // The original spine keeps its blended weights. Each attachment follows
 // the corresponding bone, including when the rig is mirrored.
 function bindParts(body,joints){
  const bindings=new Map([[body,-1]]);
  for(const [part,index] of joints)part.traverse(m=>{if(m.isMesh)bindings.set(m,index)});
  body.geometry=mergeParts(body.parent,false,null,bindings)
 }
 function mergeParts(p,unlit,proxy,bindings,step){
  // A distant, rigid snapshot keeps the source rig intact for instant promotion.
  // Input may already contain vertex-coloured batches from several moving joints.
  p.updateWorldMatrix(true,true);
  const inverse=p.matrixWorld.clone().invert(),all=[];let gems,cloths;
  // The hair cap, fringe and curls use a common material and UV map.
  // Preserve their UVs instead of issuing a draw call for every strand.
  const woven=unlit?.isMaterial?unlit:null;
  p[proxy?'traverseVisible':'traverse'](m=>{
   if(!m.isMesh)return;
   const mat=m.material;
   // Gem facets keep their specular material. Only static reflections can
   // share an emissive batch. Twinkles and the rotating crown stay independent.
   if(!bindings&&!proxy&&!woven&&unlit!==true&&m.userData.inlay){
    const key=mat.isMeshBasicMaterial?true:mat;
    gems??=new Map();
    if(!gems.has(key))gems.set(key,[]);
    gems.get(key).push(m);m.userData.inlay=false;
    return
   }
   // Printed cloth keeps its picture, so it merges only with pieces cut from the
   // same roll. The first batch around a piece settles where it belongs. A later,
   // wider one must not pull it off a sleeve or a wing that moves.
   if(!bindings&&!proxy&&!woven&&unlit!==true&&mat.userData.cloth&&m.geometry.attributes.uv){
    if(m.userData.sewn)return;
    cloths??=new Map();
    if(!cloths.has(mat))cloths.set(mat,[]);
    cloths.get(mat).push(m);m.userData.sewn=true;
    return
   }
   const suitable=unlit===true?mat.isMeshBasicMaterial:mat.isMeshLambertMaterial||mat.isMeshPhongMaterial;
   if(bindings?bindings.has(m):proxy?m.geometry.attributes.normal&&mat.color&&!mat.transparent:woven?mat===woven&&m.geometry.attributes.uv:suitable&&!mat.map&&!mat.transparent&&!mat.vertexColors&&!mat.flatShading){
   all.push(m)
  }});
  if(gems)for(const [key,parts] of gems){
   if(parts.length>1)packParts(p,inverse,parts,key===true?{unlit:true}:{facet:key})
  }
  if(cloths)for(const [cloth,parts] of cloths)if(parts.length>1)packParts(p,inverse,parts,{woven:cloth}).userData.sewn=true;
  if(all.length)return packParts(p,inverse,all,{unlit,woven,proxy,bindings,step})
 }
 function packParts(p,inverse,all,{unlit,woven,proxy,bindings,step,facet}){
  const stride=woven?8:9;
  let n=0,vertices=0;
  for(const {geometry:g} of all){
   vertices+=g.attributes.position.count;n+=(g.index||g.attributes.position).count
  }
  if(!n)return;
  // Preserve shared vertices of indexed primitives when merging static geometry.
  const indices=vertices>65535?new Uint32Array(n):new Uint16Array(n);
  const joints=bindings&&new Uint16Array(vertices*4),weights=bindings&&new Float32Array(vertices*4);
  const a=new Float32Array(vertices*stride);let offset=0,cursor=0;
  for(const m of all){
   const matrix=new T.Matrix4().multiplyMatrices(inverse,m.matrixWorld);
   const normal=new T.Matrix3().getNormalMatrix(matrix),g=m.geometry,c=m.material.color;
   const total=(g.index||g.attributes.position).count;
   const base=offset/stride,mirrored=matrix.determinant()<0;
   if(bindings){
    const bone=bindings.get(m);
    if(bone===-1){
     joints.set(g.attributes.skinIndex.array,base*4);
     weights.set(g.attributes.skinWeight.array,base*4)
    }else for(let i=base*4,end=i+g.attributes.position.count*4;i<end;i+=4){
     joints[i]=bone;weights[i]=1
    }
   }
   // A mirrored piece loses its negative scale after merging. Reverse winding
   // here so the renderer still culls the back of the left curl, thumb and wing.
   const source=g.index?.array;
   for(let i=0;i<total;i++){
    const j=mirrored?i+2-2*(i%3):i;
    indices[cursor++]=base+(source?source[j]:j)
   }
   // This runs for every vertex of a new outfit, pet or fish, on the frame that
   // shows it. Work on the raw arrays instead of one vector object per read.
   const count=g.attributes.position.count,e=matrix.elements,q=normal.elements;
   const pos=raw(g.attributes.position),nor=raw(g.attributes.normal);
   const extra=woven?raw(g.attributes.uv):(proxy||bindings)&&g.attributes.color?raw(g.attributes.color):null;
   for(let k=0;k<count;k++,offset+=stride){
    let i=pos.offset+k*pos.stride,x=pos.array[i],y=pos.array[i+1],z=pos.array[i+2];
    const w=1/(e[3]*x+e[7]*y+e[11]*z+e[15]);
    a[offset]=(e[0]*x+e[4]*y+e[8]*z+e[12])*w;
    a[offset+1]=(e[1]*x+e[5]*y+e[9]*z+e[13])*w;
    a[offset+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*w;
    i=nor.offset+k*nor.stride;x=nor.array[i];y=nor.array[i+1];z=nor.array[i+2];
    const nx=q[0]*x+q[3]*y+q[6]*z,ny=q[1]*x+q[4]*y+q[7]*z,nz=q[2]*x+q[5]*y+q[8]*z;
    const unit=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
    a[offset+3]=nx*unit;a[offset+4]=ny*unit;a[offset+5]=nz*unit;
    if(extra){
     i=extra.offset+k*extra.stride;
     a[offset+6]=extra.array[i];a[offset+7]=extra.array[i+1];
     if(!woven)a[offset+8]=extra.array[i+2]
    }else{a[offset+6]=c.r;a[offset+7]=c.g;a[offset+8]=c.b}
   }
   if(!proxy){if(!m.isSkinnedMesh)m.removeFromParent();if(!g.shared)g.dispose()}
  }
  const [packed,order]=step?compactSurface(a,indices,step):[a,indices];
  const b=new T.BufferGeometry(),data=new T.InterleavedBuffer(packed,stride);
  ['position','normal',woven?'uv':'color'].forEach((key,i)=>b.setAttribute(key,new T.InterleavedBufferAttribute(data,key==='uv'?2:3,i*3)));
  b.setIndex(new T.BufferAttribute(order,1));
  if(bindings){
   b.setAttribute('skinIndex',new T.BufferAttribute(joints,4));
   b.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
   return b
  }
  if(woven||facet)return mesh(p,b,woven||facet,0,0,0);
  if(unlit===true)return mesh(p,b,unlitLook(),0,0,0);
  mesh(proxy||p,b,batchLook(),0,0,0)
 }
 return {batch,snapshot,bindParts,batchLook,unlitLook}
}
