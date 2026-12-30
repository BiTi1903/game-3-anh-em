// Runs inside the page of the game: walks through what Tổ Ấm shows and returns it as plain
// lists of triangles, sorted by how the surface feels. window.nestUI comes from export.mjs.
export async function collect({skyOnly=false}={}){
 const view=nestUI.scene,{T,scene,renderer}=view,q3=n=>Math.round(n*100)/100;
 scene.updateMatrixWorld(true);
 const groups=new Map(),v=new T.Vector3(),n=new T.Vector3(),n3=new T.Matrix3(),pictures=new Map(),skipped={};
 const into=(key,make)=>{let g=groups.get(key);if(!g)groups.set(key,g={...make(),pos:[],nor:[],rgb:[],uv:[],idx:[],n:0});return g};
 const picture=map=>{
  const src=map.image;if(pictures.has(src))return pictures.get(src).name;
  const c=document.createElement('canvas');c.width=src.width;c.height=src.height;c.getContext('2d').drawImage(src,0,0);
  const name='pic'+pictures.size;pictures.set(src,{name,url:c.toDataURL('image/png')});return name
 };
 const lamps=new Map();
 // One run of triangles of a geometry, put where it stands in the world.
 function add(o,m,from,count,matrix,instance){
  const g=o.geometry,a=g.attributes,index=g.index,surf=a.surf,flip=matrix.determinant()<0;n3.getNormalMatrix(matrix);
  const seen=new Map();
  for(let i=from;i+2<from+count;i+=3){
   const t=[0,1,2].map(k=>index?index.getX(i+k):i+k);if(flip)t.reverse();
   let key,make;
   if(surf){
    let [r,e,glow]=[q3(surf.getX(t[0])),q3(surf.getY(t[0])),q3(surf.getZ(t[0]))];const wet=r>2;
    const tint=()=>[a.color.getX(t[0]),a.color.getY(t[0]),a.color.getZ(t[0])].map(k=>Math.round(k*3)/3);
    const kind=m.transparent?'glass':wet?'water':glow>=.99?'lamp':'solid',c=kind==='lamp'?tint():null;
    if(wet){r=.06;glow=0}
    key=[kind,r,e,glow,c].join('_');make=()=>({kind,rough:r,metal:e,glow,tint:c,alpha:m.transparent?m.opacity:1})
   }else{
    const pic=m.map?picture(m.map):'';key=['cloth',pic,m.color.getHexString(),m.roughness,m.metalness].join('_');
    make=()=>({kind:pic?'picture':'solid',pic,rough:m.roughness??.9,metal:m.metalness??0,glow:0,alpha:1,both:m.side===T.DoubleSide})
   }
   const to=into(key,make);
   for(const j of t){
    const known=key+'|'+j;let k=seen.get(known);
    if(k===undefined){
     k=to.n++;seen.set(known,k);v.fromBufferAttribute(a.position,j).applyMatrix4(matrix);n.fromBufferAttribute(a.normal,j).applyMatrix3(n3).normalize();if(!n.lengthSq())n.set(0,1,0);
     to.pos.push(v.x,v.y,v.z);to.nor.push(n.x,n.y,n.z);
     const c=a.color&&m.vertexColors?[a.color.getX(j),a.color.getY(j),a.color.getZ(j)]:[1,1,1];to.rgb.push(c[0]*m.color.r,c[1]*m.color.g,c[2]*m.color.b);
     if(m.map){const u=new T.Vector2(a.uv.getX(j),a.uv.getY(j)).applyMatrix3(m.map.matrix);to.uv.push(u.x,1-u.y)}
     if(to.kind==='lamp'){const cell=[v.x,v.y,v.z].map(x=>Math.round(x/1.6)).join();const l=lamps.get(cell)||{at:[0,0,0],rgb:[0,0,0],n:0};[v.x,v.y,v.z].forEach((x,i)=>l.at[i]+=x);c.forEach((x,i)=>l.rgb[i]+=x);l.n++;lamps.set(cell,l)}
    }
    to.idx.push(k)
   }
  }
 }
 const batches=new Set();scene.traverse(o=>{if(o.isBatchedMesh)batches.add(o.parent)});
 const sprites=[],M=new T.Matrix4();
 if(!skyOnly)scene.traverseVisible(o=>{
  if(o.isSprite){
   const m=o.material;if(!m.map?.image||m.blending!==T.NormalBlending||m.opacity<.2)return;
   m.map.updateMatrix();const p=o.getWorldPosition(new T.Vector3()),s=o.getWorldScale(new T.Vector3());
   // Planets hang endlessly far away and move with the eye.
   const far=!!o.userData.at&&o.userData.k!==undefined;if(far)p.copy(o.userData.at);
   sprites.push({at:p.toArray(),size:[s.x,s.y],far,alpha:m.opacity,pic:picture(m.map),box:[m.map.offset.x,m.map.offset.y,m.map.repeat.x,m.map.repeat.y]});return
  }
  if(!o.isMesh||o.isSkinnedMesh)return;
  const m=[o.material].flat()[0],a=o.geometry.attributes;
  if(!m.isMeshStandardMaterial||!a.position||!a.normal){skipped[m.type]=(skipped[m.type]||0)+1;return}
  const all=o.geometry.index?.count??a.position.count,run=o.geometry.drawRange,count=Math.min(all,run.count);
  // nest-batch.js draws these again in one go: the pieces themselves are still in the scene.
  if(o.isBatchedMesh||batches.has(o.parent))return;
  if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);add(o,m,run.start,count,M.clone().premultiply(o.matrixWorld))}}
  else add(o,m,run.start,count,o.matrixWorld)
 });
 // Only the clouds far away, near the horizon: one that is close or deep below would be cut
 // where two sides of the cube meet.
 scene.traverse(o=>{if(o.material?.uniforms?.uPearl){const a=o.geometry.attributes.spot;for(let i=0;i<a.count;i++){const r=Math.hypot(a.getX(i),a.getZ(i));if(r<34||a.getY(i)<-.3*r)a.setW(i,0)};a.needsUpdate=true}});
 // The sky without planets, clouds or home, on the six sides of a cube.
 const shown=[];scene.traverse(o=>{if((o.isMesh||o.isPoints||o.isSprite)&&o.visible){const dome=o.material.uniforms?.uSky||o.isPoints&&o.geometry.attributes.pick||o.material.uniforms?.uPearl;if(!dome){shown.push(o);o.visible=false}}});
 const size=1024,target=new T.WebGLRenderTarget(size,size,{colorSpace:T.SRGBColorSpace}),cam=new T.PerspectiveCamera(90,1,.1,1000),sides={};
 const eye=new T.Vector3();for(const o of scene.children)o.updateMatrixWorld();
 scene.traverse(o=>{if(o.material?.uniforms?.uSky||o.isPoints&&o.visible)o.position.set(0,0,0)});
 const looks={px:[1,0,0,0,1,0],nx:[-1,0,0,0,1,0],py:[0,1,0,0,0,1],ny:[0,-1,0,0,0,-1],pz:[0,0,1,0,1,0],nz:[0,0,-1,0,1,0]};
 for(const [k,[x,y,z,a,b,c]] of Object.entries(looks)){
  cam.position.copy(eye);cam.up.set(a,b,c);cam.lookAt(x,y,z);cam.updateMatrixWorld();renderer.setRenderTarget(target);renderer.setViewport(0,0,size,size);renderer.clear();renderer.render(scene,cam);
  const px=new Uint8Array(size*size*4);renderer.readRenderTargetPixels(target,0,0,size,size,px);
sides[k]=px;
 }
 renderer.setRenderTarget(null);for(const o of shown)o.visible=true;
 // One long picture of it, the way Unity's panoramic sky reads it. Unity has x the other way.
 const wide=4096,tall=2048,el=document.createElement('canvas');el.width=wide;el.height=tall;const paper=el.getContext('2d'),im=paper.createImageData(wide,tall);
 const frames=Object.fromEntries(Object.entries(looks).map(([k,q])=>{const f=new T.Vector3(...q.slice(0,3)),up=new T.Vector3(...q.slice(3));return [k,{f,up,right:new T.Vector3().crossVectors(f,up),px:sides[k]}]})),dir=new T.Vector3();
 for(let j=0;j<tall;j++)for(let i=0;i<wide;i++){
  const lon=(.5-(i+.5)/wide)*Math.PI*2,lat=(j+.5)/tall*Math.PI,s=Math.sin(lat);dir.set(-Math.cos(lon)*s,Math.cos(lat),Math.sin(lon)*s);
  const X=Math.abs(dir.x),Y=Math.abs(dir.y),Z=Math.abs(dir.z),k=X>=Y&&X>=Z?dir.x>0?'px':'nx':Y>=Z?dir.y>0?'py':'ny':dir.z>0?'pz':'nz',q=frames[k],d=dir.dot(q.f);
  const a=Math.min(size-1.001,Math.max(0,(dir.dot(q.right)/d*.5+.5)*size-.5)),b=Math.min(size-1.001,Math.max(0,(dir.dot(q.up)/d*.5+.5)*size-.5)),x=a|0,y=b|0,u=a-x,v=b-y,at=(y*size+x)*4,to=(j*wide+i)*4;
  for(let c=0;c<3;c++)im.data[to+c]=(q.px[at+c]*(1-u)+q.px[at+4+c]*u)*(1-v)+(q.px[at+size*4+c]*(1-u)+q.px[at+size*4+4+c]*u)*v;im.data[to+3]=255
 }
 paper.putImageData(im,0,0);const sky=el.toDataURL('image/jpeg',.95);
 const b64=(A,list)=>{const u=new Uint8Array(new A(list).buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return btoa(s)};
 const out=[...groups].map(([key,g])=>({key,kind:g.kind,pic:g.pic,rough:g.rough,metal:g.metal,glow:g.glow,tint:g.tint,alpha:g.alpha,both:g.both,n:g.n,tris:g.idx.length/3,pos:b64(Float32Array,g.pos),nor:b64(Float32Array,g.nor),rgb:b64(Float32Array,g.rgb),uv:g.uv.length?b64(Float32Array,g.uv):null,idx:b64(Uint32Array,g.idx)}));
 const lights=[...lamps.values()].sort((a,b)=>b.n-a.n).slice(0,48).map(l=>({at:l.at.map(x=>x/l.n),rgb:l.rgb.map(x=>x/l.n),weight:l.n}));
 return {groups:out,pictures:[...pictures.values()],sprites,sky,lights,skipped,sun:view.sun?{at:view.sun.position.toArray(),to:view.sun.target.position.toArray(),color:view.sun.color.toArray(),power:view.sun.intensity}:null}
}
