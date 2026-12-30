// Writes what collect.js found as one .glb: a mesh for each surface, with its colours on
// the corners. Unity reads it with glTFast.
const pad=(b,to=4,fill=0)=>b.length%to?Buffer.concat([b,Buffer.alloc(to-b.length%to,fill)]):b;
const floats=s=>{const b=Buffer.from(s,'base64');return new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length))};
export function glb(d){
 const chunks=[],views=[],accessors=[],meshes=[],nodes=[],materials=[],images=[],textures=[];let at=0;
 const view=(b,target,stride)=>{b=pad(b);views.push({buffer:0,byteOffset:at,byteLength:b.length,...(target&&{target}),...(stride&&{byteStride:stride})});chunks.push(b);at+=b.length;return views.length-1};
 const accessor=o=>accessors.push(o)-1;
 const used=new Map(d.pictures.map(q=>[q.name,q]));
 const texture=name=>{const q=used.get(name);if(q.at===undefined){images.push({name,mimeType:'image/png',bufferView:view(Buffer.from(q.url.split(',')[1],'base64'))});q.at=textures.push({source:images.length-1,sampler:0})-1}return q.at};
 for(const g of d.groups){
  const pos=floats(g.pos),nor=floats(g.nor),rgb=floats(g.rgb),n=g.n,min=[1e9,1e9,1e9],max=[-1e9,-1e9,-1e9];
  for(let i=0;i<pos.length;i++){min[i%3]=Math.min(min[i%3],pos[i]);max[i%3]=Math.max(max[i%3],pos[i])}
  // Sixteen bits for a colour: eight would show steps in the dark ones, which are linear here.
  const c=new Uint16Array(n*4).fill(65535);for(let i=0;i<n;i++)for(let k=0;k<3;k++)c[i*4+k]=Math.round(Math.min(1,Math.max(0,rgb[i*3+k]))*65535);
  const attributes={
   POSITION:accessor({bufferView:view(Buffer.from(pos.buffer),34962),componentType:5126,count:n,type:'VEC3',min,max}),
   NORMAL:accessor({bufferView:view(Buffer.from(nor.buffer),34962),componentType:5126,count:n,type:'VEC3'}),
   COLOR_0:accessor({bufferView:view(Buffer.from(c.buffer),34962),componentType:5123,normalized:true,count:n,type:'VEC4'})
  };
  if(g.uv)attributes.TEXCOORD_0=accessor({bufferView:view(Buffer.from(floats(g.uv).buffer),34962),componentType:5126,count:n,type:'VEC2'});
  const idx=Buffer.from(g.idx,'base64'),indices=accessor({bufferView:view(idx,34963),componentType:5125,count:g.tris*3,type:'SCALAR'});
  const glow=g.kind==='lamp'?g.tint:null,name=g.kind+'_'+materials.length;
  materials.push({name,pbrMetallicRoughness:{roughnessFactor:Math.min(1,g.rough),metallicFactor:g.metal,baseColorFactor:[1,1,1,g.kind==='glass'?g.alpha:1],...(g.pic&&{baseColorTexture:{index:texture(g.pic)}})},...(glow&&{emissiveFactor:glow}),...(g.kind==='glass'&&{alphaMode:'BLEND'}),...((g.both||g.pic)&&{doubleSided:true})});
  meshes.push({name,primitives:[{attributes,indices,material:materials.length-1}]});nodes.push({name,mesh:meshes.length-1})
 }
 const json={asset:{version:'2.0',generator:'Dao Bi An'},scene:0,scenes:[{nodes:nodes.map((_,i)=>i)}],nodes,meshes,materials,accessors,bufferViews:views,buffers:[{byteLength:at}],...(images.length&&{images,textures,samplers:[{magFilter:9729,minFilter:9987,wrapS:10497,wrapT:10497}]})};
 const head=pad(Buffer.from(JSON.stringify(json)),4,32),body=Buffer.concat(chunks),out=Buffer.alloc(12);
 out.write('glTF',0);out.writeUInt32LE(2,4);out.writeUInt32LE(28+head.length+body.length,8);
 const part=(b,t)=>{const h=Buffer.alloc(8);h.writeUInt32LE(b.length,0);h.write(t,4,'latin1');return Buffer.concat([h,b])};
 return Buffer.concat([out,part(head,'JSON'),part(body,'BIN\0')])
}
