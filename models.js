import {inherited} from './pet-traits.js?v=00fbd7007e0b';
import {brilliantCut} from './gem-cut.js?v=00fbd7007e0b';
import {sculpted} from './sculpt.js?v=00fbd7007e0b';
import {armSkin,legSkin} from './figure.js?v=00fbd7007e0b';
import {hairOf,shirtOf} from './garment-colors.js?v=00fbd7007e0b';
import {tailoring} from './tailoring.js?v=00fbd7007e0b';
import {atelier} from './atelier.js?v=00fbd7007e0b';
import {compactSurface,raw} from './mesh-lod.js?v=00fbd7007e0b';
import {picture} from './picture.js?v=00fbd7007e0b';
import {hairLocks} from './runway.js?v=00fbd7007e0b';
import {gait} from './locomotion.js?v=00fbd7007e0b';
import {makePet,animatePet,petGrowth} from './pets.js?v=00fbd7007e0b';
import {velvet,plush} from './pet-look.js?v=00fbd7007e0b';
import {adorn} from './finery.js?v=00fbd7007e0b';
import {eyes,makeup,skinOf,lookFor} from './closet.js?v=00fbd7007e0b';
import * as T from './three.module.min.js?v=00fbd7007e0b';
import {RoundedBoxGeometry} from './rounded.js?v=00fbd7007e0b';
import {thumb} from './food-art.js?v=00fbd7007e0b';
import {mealModel} from './meal-model.js?v=00fbd7007e0b';
export const pi=Math.PI;
export const wood=0xab542c,oat=0xffefd2,honey=0xeaa05a,ivory=0xfffaf1,brass=0xf4ae43,red=0xe9442b,espresso=0x492b28,navy=0x24414c,green=0x168780,peach=0xff8292;
export const teaColors={black:0xde975b,berry:0xf57998,matcha:0x88ab45,taro:0xb492ed,peach:0xffa744,cocoa:0x744434,melon:0x77ce89,coconut:0xffefd2,honey:0xffad16,coffee:0x9b5536,blue:0x7d89ee,galaxy:0x7455ed};
export const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();p.add(g);g.position.set(x,y,z);return g};
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function studio({compact=false,redraw,distant=false}={}){
 const fabrics=new Map();
 let refresh=0;
 const materials=new Map(),geos=new Map(),textures=new Map(),dynamicLabels=[];
 function cached(map,key,make){if(!map.has(key)){const obj=make();obj.shared=true;map.set(key,obj)}return map.get(key)}
 const carve=(p,name,c,x=0,y=0,z=0)=>sculpt(p,name+(compact?'Lite':''),c,x,y,z);
 const satinSpec=new T.Color(0x302b39);
 const mat=c=>c.isMaterial?c:cached(materials,c.isColor?c.getHex():c,()=>new T.MeshPhongMaterial({color:c,shininess:18,specular:satinSpec}));
 const glow=c=>cached(materials,'g'+c,()=>new T.MeshBasicMaterial({color:c}));
 function mesh(p,geo,c,x,y,z){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const geo=(key,make)=>cached(geos,key,make);
 function sculpt(p,name,c,x=0,y=0,z=0){
  return mesh(p,geo('sculpt:'+name,()=>sculpted(name)),c,x,y,z)
 }
 function box(p,x,y,z,w,h,d,c,r=0){
  if(compact&&r<.035)r=0;
  const a=r?geo([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):geo('cube',()=>new T.BoxGeometry());
  const m=mesh(p,a,c,x,y,z);if(!r)m.scale.set(w,h,d);return m
 }
 function cyl(p,x,y,z,r,h,c,b=r,n=28){
  if(compact)n=Math.min(n,distant?7:r>=.20?16:10);
  const ratio=b/r,shape=geo('c'+n+'-'+ratio,()=>new T.CylinderGeometry(1,ratio,1,n));
  const m=mesh(p,shape,c,x,y,z);m.scale.set(r,h,r);return m
 }
 function ball(p,x,y,z,a,b,d,c,seg=18){
  if(compact)seg=Math.min(seg,distant?(Math.max(a,b,d)<.043?5:7):Math.max(a,b,d)>.30?14:8);
  const m=mesh(p,geo('b'+seg,()=>new T.SphereGeometry(1,seg,Math.max(distant?3:compact?4:8,seg*.7|0))),c,x,y,z);m.scale.set(a,b,d);return m
 }
 function ring(p,x,y,z,r,t,c,flat=false,n=32){
  if(compact)n=Math.min(n,distant?9:14);
  const m=mesh(p,geo('r'+n+'-'+(t/r),()=>new T.TorusGeometry(1,t/r,compact?4:8,n)),c,x,y,z);
  m.scale.setScalar(r);if(flat)m.rotation.x=-pi/2;return m
 }
 function bar(p,start,end,r,c){
  const a=V(...start),b=V(...end),mid=a.clone().lerp(b,.5);
  const m=cyl(p,...mid.toArray(),r,a.distanceTo(b),c,r,10);
  m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return m
 }
 function tex(key,w,h,paint,ephemeral=false){
  if(ephemeral&&!textures.has(key)){
   dynamicLabels.push(key);
   if(dynamicLabels.length>48){
    const old=dynamicLabels.shift(),t=textures.get(old);
    if(t){
     for(const [mk,mv] of materials)if(mv.map===t){mv.dispose();materials.delete(mk)}
     t.dispose();textures.delete(old)
    }
   }
  }
  return cached(textures,key,()=>{
   const c=globalThis.document?.createElement('canvas')??new OffscreenCanvas(w,h);c.width=w;c.height=h;paint(c.getContext('2d'),w,h,c);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=compact?2:4;return t
  })
 }
 // Reuse one neutral weave across fabric colours. Small icons and CPU scenes
 // keep their single batched colour shader and never fetch this texture.
 function silk(color,pattern='brocade',tile=null){
  if(!redraw||typeof Image==='undefined')return color;
  const key=tile===null?pattern:pattern+'#'+tile;
  const pelt=pattern==='pet-weave'&&tile<3;
  const map=tex(key,512,512,(g,w,h)=>{
   g.fillStyle='#fff';g.fillRect(0,0,w,h);
   if(!fabrics.has(pattern)){
    const request=picture('art/'+pattern+'.webp');
    fabrics.set(pattern,request);
    // The sheet is large once decoded. Keep it only while neighbouring pieces
    // of the same outfit are likely to ask for it.
    request.then(image=>setTimeout(()=>{
     if(fabrics.get(pattern)===request)fabrics.delete(pattern);
     image?.close?.()
    },4000))
   }
   fabrics.get(pattern).then(image=>{
    if(!image)return;
    const t=textures.get(key);
    if(!t||t.image!==g.canvas)return;
    if(tile===null){
     g.globalAlpha=pattern==='wisteria'?1:.68;g.drawImage(image,0,0,w,h)
    }else{
     // Short plush. At full strength the drawn hairs grey out a pale coat.
     if(pelt)g.globalAlpha=.46;
     // The embroidered border separates the two rows at 47% in the gala artwork.
     const x=image.width/2,split=Math.round(image.height*(pattern==='gala'?.47:.5));
     const y=tile<2?0:split,hTile=tile<2?split:image.height-split;
     g.drawImage(image,(tile%2)*x+3,y+3,x-6,hTile-6,0,0,w,h)
    }
    t.needsUpdate=true;
    if(!refresh)refresh=requestAnimationFrame(()=>{refresh=0;redraw()})
   })
  });
  // A pelt is tinted per vertex once the whole animal is assembled.
  const dyed=m=>{if(pelt)m.userData.coat=color;return m};
  map.wrapS=T.RepeatWrapping;
  map.colorSpace=tile===null&&pattern!=='wisteria'?T.NoColorSpace:T.SRGBColorSpace;
  if(pattern==='wisteria'||pattern==='gala'||pattern==='legends'||pattern==='pearls'||pattern==='pet-weave'){
   // Garments wrap about six times wider than tall. Whole repeats keep the motifs
   // in proportion and close the seam at the back.
   map.repeat.set(pattern==='pet-weave'?1:2,pattern==='pet-weave'?1:2);
   map.anisotropy=4;
   if(!compact)return cached(materials,key+':'+color,()=>dyed(new T.MeshPhysicalMaterial({
    map,color:pelt?0xffffff:color,vertexColors:pelt,metalness:pattern==='pearls'?.16:.015,
    roughness:pattern==='pearls'?.35:pattern==='pet-weave'?.76:.54,
    sheen:pattern==='pet-weave'?.38:.64,
    sheenColor:new T.Color(color).lerp(new T.Color(0xffeee4),.55),
    sheenRoughness:pattern==='gala'?.35:.54,
    clearcoat:pattern==='pearls'?.32:pattern==='pet-weave'&&tile===1?.24:.045,clearcoatRoughness:.4,
    // Relief follows the illustrated thread. The low preset never loads a map.
    bumpMap:map,bumpScale:pattern==='pearls'?.0018:.0007
   })))
  }
  return cached(materials,key+':'+color,()=>dyed(new T.MeshPhongMaterial({map,color:pelt?0xffffff:color,vertexColors:pelt,shininess:tile===null?12:29,specular:0x302538})))
 }
 function flat(p,x,y,z,w,h,t,lay=false,transparent=false){
  const m=mesh(p,geo('rect',()=>new T.PlaneGeometry()),cached(materials,t.uuid+transparent,()=>new T.MeshBasicMaterial({map:t,transparent,alphaTest:transparent?.005:.45,depthWrite:!transparent})),x,y,z);
  m.scale.set(w,h,1);if(lay)m.rotation.x=-pi/2;return m
 }
 function label(p,x,y,z,w,h,txt,fg='#fff4d9',bg=null){
  const W=768,H=Math.max(64,Math.round(W*h/w));
  return flat(p,x,y,z,w,h,tex([txt,fg,bg,H].join('_'),W,H,(g,w,h)=>{
   if(bg){g.fillStyle=bg;g.beginPath();g.roundRect(0,0,w,h,h*.45);g.fill()}
   g.font=(h*(bg?.62:.82))+'px Nunito, sans-serif';g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w*.5,h*.535,w*(bg?.88:.98))
  },true),false,true)
 }
 function shade(p,x,y,z,w,d=w){
  return flat(p,x,y,z,w,d,tex('shadow',128,128,g=>{
   const a=g.createRadialGradient(64,64,0,64,64,64);a.addColorStop(0,'#45180583');a.addColorStop(.5,'#61220548');a.addColorStop(1,'#61220500');g.fillStyle=a;g.fillRect(0,0,128,128)
  }),true,true)
 }
 // Merge opaque static meshes into one vertex-colored geometry. Animated pieces and sign textures remain separate.
 const batch=(p,unlit=false)=>mergeParts(p,unlit,null);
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
  const inverse=p.matrixWorld.clone().invert(),all=[];let gems;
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
   const suitable=unlit===true?mat.isMeshBasicMaterial:mat.isMeshLambertMaterial||mat.isMeshPhongMaterial;
   if(bindings?bindings.has(m):proxy?m.geometry.attributes.normal&&mat.color&&!mat.transparent:woven?mat===woven&&m.geometry.attributes.uv:suitable&&!mat.map&&!mat.transparent&&!mat.vertexColors&&!mat.flatShading){
   all.push(m)
  }});
  if(gems)for(const [key,parts] of gems){
   if(parts.length>1)packParts(p,inverse,parts,key===true?{unlit:true}:{facet:key})
  }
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
  if(unlit===true)return mesh(p,b,cached(materials,'emissiveBatch',()=>new T.MeshBasicMaterial({vertexColors:true})),0,0,0);
  mesh(proxy||p,b,cached(materials,'batch',()=>compact?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:satinSpec})),0,0,0)
 }
 function clear(p){
  p.traverse(o=>{if(o.isMesh){if(!o.geometry.shared)o.geometry.dispose();if(!o.material.shared){o.material.map?.dispose();o.material.dispose()}}});p.clear()
 }
 function dispose(p){if(refresh)cancelAnimationFrame(refresh);fabrics.clear();clear(p);dynamicLabels.length=0;for(const cache of [materials,textures,geos]){cache.forEach(t=>t.dispose());cache.clear()}}
 function plant(p,x,y,z,s=1,c=ivory){
  const a=group(p,x,y,z);a.scale.setScalar(s);shade(a,0,.008,0,.72);
  cyl(a,0,.16,0,.21,.32,c,.155);cyl(a,0,.316,0,.22,.066,c);
  cyl(a,0,.355,0,.18,.01,espresso);
  for(let k=0;k<14;k++){
   const f=group(a);f.rotation.y=k*2.4;const b=group(f,0,.337,0);b.rotation.z=.32+(k%5)*.24;
   const h=.72-((k*7)%5)*.083;ball(b,0,h*.46,0,.112,h*.51,.045,[0x46882c,0x91bb39,0x299953,0x55aa37][k%4],8)
  }
  return a
 }
 function bottle(p,x,y,z,h,c,key=''){
  const b=group(p,x,y,z);b.scale.setScalar(h);
  shade(b,0,.005,0,.65);cyl(b,0,.33,0,.193,.64,c);ball(b,0,.63,0,.194,.12,.194,c);cyl(b,0,.815,0,.082,.22,c);
  cyl(b,0,.944,0,.104,.108,brass);cyl(b,0,.35,0,.195,.29,oat);
  if(key)label(b,0,.355,.199,.29,.17,key,'#713e32');
  else ball(b,0,.35,.195,.067,.083,.009,c)
 }
 function cup(p,x,y,z,s=1){
  const b=group(p,x,y,z);b.scale.setScalar(s);
  cyl(b,0,.15,0,.121,.3,ivory,.09);ring(b,0,.298,0,.121,.008,oat,true);
  cyl(b,0,.299,0,.111,.004,0xdeb996);cyl(b,0,.15,0,.116,.1,green,.104);
  ball(b,0,.15,.11,.033,.036,.008,oat);return b
 }
 const metal=l=>[0xffc145,0xc6e3ff,0xf39485,0xfff5e6,0x46345a][l?.[45]]||brass;
 function jewel(p,x,y,z,r,id,l,shine=true){
  const g=group(p,x,y,z),hue=[0,0x45dafa,0xff3475,0xa052fc,0x10ce89,0xffa52d,0xb0ecff][id]||0x47e5ff;
  ring(g,0,0,-r*.18,r*.94,r*.19,metal(l),false,20);
  for(const [px,py] of [[-.72,.72],[.72,.72],[-.72,-.72],[.72,-.72]])ball(g,px*r,py*r,r*.08,r*.17,r*.17,r*.17,metal(l),8);
  const stone=mesh(g,geo('crystal',()=>compact?new T.OctahedronGeometry(1):brilliantCut()),cached(materials,'jewel'+id,()=>new T.MeshPhongMaterial({color:hue,emissive:new T.Color(hue).multiplyScalar(.42),specular:0xffffff,shininess:180,flatShading:true})),0,0,0);
  stone.userData.inlay=true;
  stone.scale.set(r,r*(id===4?1.48:1.1),r*.82);stone.rotation.set(.17,.27,.17);
  ball(g,-r*.26,r*.3,(compact?.71:.8)*r,.21*r,.25*r,.09*r,glow(0xffffff),10).userData.inlay=true;
  ball(g,r*.24,-r*.24,.64*r,.11*r,.11*r,.06*r,glow(0xfff4d6),8).userData.inlay=true;
  if(shine){
   const glint=star(g,.68*r,.78*r,.72*r,r*.98,0xfffef7);
   glint.rotation.z=-.21
  }
  return g
 }
 const orb=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c);
 function petModel(parent,pet,stage=0,mastery=0,lineage=0){
  const index=[13,15,21,23,27,28].includes(pet)?2:[5,6,8,12,14,17,20,24,25,29].includes(pet)?1:0;
  const gene=inherited(lineage);
  const dye=c=>gene?new T.Color(c).lerp(new T.Color(gene.color),.31).getHex():c;
  const rig=makePet(parent,pet,{geo,mastery,carve,dye,pelt:c=>silk(dye(c),'pet-weave',index),group,ball,bar,cyl,ring,glow,jewel,batch,mesh,silk,compact},stage);
  if(mastery&&!rig.userData.wingRank){
   // Paired plumes, set outside the torso so they do not hide facial features.
   const badge=group(rig,0,-.12,-.137);
   const trim=[0x83f4df,0x95b1ff,0xffcf59,0xfff6ce];
   for(const side of [-1,1]){
    for(let i=0;i<mastery;i++){
     const plume=carve(badge,'quill',trim[i],side*.13,.018,0);
     plume.rotation.z=-side*(1.66-.4*i);
     plume.scale.set(side*.23,.21+i*.066,.24)
    }
    star(badge,side*(.32+.03*mastery),.066*mastery-.051,.036,.037+.009*mastery,trim[mastery-1])
   }
   batch(badge);batch(badge,true)
  }
  velvet(rig,cached(materials,'plush',()=>compact?new T.MeshLambertMaterial({vertexColors:true}):plush(new T.MeshPhongMaterial({vertexColors:true,shininess:16,specular:satinSpec}))));
  return rig
 }
 // Panels carry their trim on +z. Repeat it on the reverse of each panel, so
 // wings and fans are not blank when the player turns the character around.
 function bothSides(root){
  for(const panel of root.children)if(!panel.isMesh)for(const part of panel.children.slice()){
   if(part.position.z<.006||!part.isMesh&&!part.userData.twinkle)continue;
   const back=part.clone();
   back.position.z*=-1;
   back.quaternion.set(-part.quaternion.x,-part.quaternion.y,part.quaternion.z,part.quaternion.w);
   panel.add(back)
  }
 }
 function star(p,x,y,z,r,c){
  const g=group(p,x,y,z);
  const shape=geo('glint',()=>{
   const outline=new T.Shape();
   outline.moveTo(0,1);
   for(const [x,y] of [[-.17,.18],[-.78,0],[-.17,-.18],[0,-1],[.17,-.18],[.78,0],[.17,.18]])outline.lineTo(x,y);
   outline.closePath();
   const geometry=new T.ShapeGeometry(outline);
   // Explicit reverse faces for the CPU renderer, in the same draw call.
   const indices=Array.from(geometry.index.array);
   geometry.setIndex(indices.concat(indices.slice().reverse()));
   return geometry
  });
  mesh(g,shape,glow(c),0,0,0).scale.setScalar(r);
  g.userData.twinkle=true;
  return g
 }
 const tailor=tailoring({compact,geo,mesh,bar,ball,box});
 function chef(parent,hero,look=[],name='',customer=false,armed=false,hands=null,rig=null,mastery=0,base=null){
  const rigged=!!rig,arenaKit=rig==='arena';
  if(hero===0||hero===1)look=lookFor(hero,look);
  const theme=atelier[look[21]-41],footwear=atelier[look[24]-12]?.colors;
  const color=theme?.hair===look[7]&&theme?.colors[3]&&look[21]>=89?theme.colors[3]:hairOf(look),apron=shirtOf(look,hero);
  const joint=base?.joint||((name,...args)=>group(...args));
  const skin=skinOf(look),a=joint('root',parent),top=joint('head',a,0,1.306,0),limbs=[],knees=[];
  const [style,,bang,eyesKind,iris,shape,nose,lip,,blush,brow,glasses,cap,clip,coat,,skirt,shoes,ear,neck,pack,wings]=Array.from({length:22},(_,i)=>look[i+7]||0);
  const [earType,mouth,stud,pendant,tiara,bracelet]=[39,40,41,42,43,44].map(i=>look[i]||0);
  const expression=look[37]||0,pose=look[38]||0;
  const [prank,funHat,costume,silly]=[33,34,35,36].map(i=>look[i]||0);
  const wrists=[];
  const head=.935;
  cyl(a,0,.948,0,.113,.161,skin,.124,18);
  top.scale.set(head*([1,1.08,.91,.911,1.08][shape]||1),head*([1,.93,1.085,.91,1.042][shape]||1),head);
  const headY=top.position.y;
  const bottom=[0x243351,0xd96d89,0x4568a4,0x8d7295,0x4a625e,0xdd9d77][skirt],trim=ivory,print=look[48]||0;
  const growth=look[50]||0;
  a.scale.setScalar(1+growth*.052);
  if(growth){
   for(let i=0;i<growth;i++){
    const glint=star(a,[-.59,.61,.53][i],[1.52,1.17,1.74][i],.07,.092,[0xffe469,0xffa2db,0x85ecff][i]);
    glint.rotation.z=.24+i*.16
   }
  }
  const boot=footwear?.[0]||[navy,0xba6544,peach,0xb27644,ivory,brass,0xd9589c,0x1b5496,ivory,0x222743,0xeedaf6,0x493358][shoes]||navy;
  const badge=(p,x,y,z,w,k)=>flat(p,x,y,z,w,w,icon(k));

  const cloth=theme?.colors[0]||(coat||customer?apron:ivory);
  const classic=coat<21;
  for(const u of [-1,1]){
   const leg=joint('leg'+u,a,.132*u,.47,0);limbs.push(leg);
   const sock=skirt===2?(bottom||0x3364a2):skirt===4?ivory:skin;
   const shin=joint('shin'+u,leg,0,-.185,0);knees.push(shin);
   if(base)base.part('sock'+u+':'+sock,leg,()=>legSkin(leg,shin,sock,compact));
   else legSkin(leg,shin,sock,compact);
   if(skirt!==2)cyl(shin,0,-.074,0,.092,.109,trim);
   if(skirt===0||skirt===2||skirt===4){
    const denim=bottom||(skirt===2?0x4568a4:navy);
    cyl(leg,0,-.096,0,.129,.142,denim,.119);
    cyl(leg,0,-.16,0,.121,.021,new T.Color(denim).lerp(new T.Color(trim),.19))
   }
   if(skirt===4)for(let i=0;i<3;i++)cyl(leg,0,-.129-i*.057,0,.086,.026,bottom||peach);
   tailor.shoes(shin,u,shoes,boot,footwear?.[1]||trim,footwear?.[2]||apron);
   if(shoes===3||shoes===4)badge(shin,0,-.144,.203,.14,shoes===3?'bear':'heart');
   const arm=joint('arm'+u,a,u*.267,.868,0);limbs.push(arm);
   const elbow=joint('elbow'+u,arm,.04*u,-.137,.041),wrist=joint('wrist'+u,elbow,-.04*u,.137,-.041);
   wrists.push(elbow);arm.wrist=wrist;
   const glove=hands?.indices[0]?hands.palette[0]:skin;
   if(base)base.part(['arm',u,glove,skin,classic?cloth:'bare'].join(':'),arm,()=>armSkin(arm,elbow,u,glove,skin,cloth,classic,compact));
   else armSkin(arm,elbow,u,glove,skin,cloth,classic,compact);
   if(classic&&coat<4){
    const sleeve=carve(arm,'cuff',cloth,.019*u,.004,.014);
    sleeve.rotation.set(-.19,0,.24*u);
    const cord=ring(arm,.036*u,-.117,.044,.114,.009,coat===1?0xd77c84:ivory,true,16);
    cord.rotation.z=u*.27;
    if(!compact){
     // Piping and a small inset fastener, batched with the upper sleeve.
     const edge=ring(arm,.031*u,-.095,.04,.116,.005,trim,true,16);
     edge.rotation.z=cord.rotation.z;
     ball(arm,.058*u,-.103,.155,.019,.019,.008,brass,8);
     ball(arm,.054*u,-.099,.162,.007,.007,.003,ivory,6)
    }
   }
   if(classic&&coat<4)bar(wrist,[u*.044,-.144,.044],[u*.057,-.186,.058],.106,trim);
   if(coat===1||coat===2)bar(arm,[u*.035,-.115,.036],[u*.039,-.127,.04],.105,bottom||trim);
   if(!hands&&!compact)sculpt(wrist,'thumb',glove,u*.014,-.247,.127).rotation.z=-u*.47;
   else if(!hands)ball(wrist,u*.009,-.242,.121,.036,.05,.037,glove,12).rotation.z=-u*.45;
   if(!hands&&!compact)for(let j=0;j<4;j++){
    const offset=(j-1.5)*.035;
    ball(wrist,u*(.066+offset),-.299+.01*Math.abs(j-1.5),.11-.013*j,.024,.037+(j===1?.006:0),.029,skin,10).rotation.z=u*.15
   }
   if(hands){
    const {indices,palette}=hands;
    ball(wrist,.009*u,-.252,.128,.049,.047,.045,glove);
    bar(wrist,[u*.045,-.146,.045],[u*.056,-.183,.056],.108,palette[2]);
    if(indices[3])star(wrist,.079*u,-.243,.17,.049,palette[3]);
    if(indices[4]||indices[0]>3)star(wrist,.16*u,-.207,.118,.042,indices[4]?palette[4]:brass)
   }
   if(coat===5)for(let i=0;i<3;i++)cyl(arm,.024*u,-.05*i,.02,.106,.019,trim);
   if(coat===6)orb(arm,0,-.029,0,.137,peach)
  }
  if(classic)tailor.jacket(a,silk(cloth,'island-silk',coat%4),customer&&coat<=2?trim:null,false);
  if(skirt<20)cyl(a,0,.433,0,.261,.142,bottom||(skirt===2?0x4568a4:navy),.251);
  if([1,3,5].includes(skirt)){
   const fabric=bottom||(skirt===5?peach:apron);
   tailor.skirt(a,silk(fabric,'island-silk',skirt%4),trim,.54,skirt===3?.277:.321,.397,10);
   if(skirt===3)tailor.skirt(a,fabric,trim,.563,.387,.379,10)
  }
  if(customer&&(coat===1||coat===2)){
   for(const d of [-1,1]){
    const edge=coat===1?0xca526b:0xfff2d7;
    const collar=carve(a,'lapel',edge,d*.106,.793,.234);
    collar.scale.set(d*1.25,1.03,1.06);collar.rotation.z=d*.22;
    bar(a,[d*.186,.881,.193],[d*.012,.676,.298],.011,brass);
    ball(a,d*.073,.673,.312,.083,.047,.033,coat===1?0xad3759:0x296264,16).rotation.z=d*.28;
    if(!print)for(const y of [.553,.608])ball(a,d*.079,y,.252,.014,.014,.01,brass,9)
   }
   ball(a,0,.676,.35,.032,.032,.019,brass)
  }
  if(coat===3||!customer&&classic){
   box(a,0,.641,.243,.397,.4,.104,customer?(bottom||0x5577bd):apron,.042);
   box(a,0,.561,.301,.227,.11,.027,oat,.011);
   for(let u of [-1,1])bar(a,[.175*u,.905,.124],[.133*u,.711,.286],.031,apron)
  }
  if(coat===1&&!customer||coat===4)for(const u of [-1,1]){
   const edge=coat===1?bottom||trim:trim;
   bar(a,[.192*u,.87,.16],[0,.689,.262],.042,edge);
   if(coat===1){
    bar(a,[.18*u,.878,.192],[0,.716,.291],.009,cloth);
    if(!print&&!neck&&!pendant){
     ball(a,u*.063,.701,.296,.073,.046,.036,edge,10).rotation.z=u*.27;
     bar(a,[0,.687,.278],[u*.061,.581,.26],.023,edge)
    }
   }
  }
  if(coat===1&&!customer&&!print&&!neck&&!pendant)orb(a,0,.702,.332,.034,brass);
  if(coat===2){
   ring(a,0,.866,0,.244,.074,apron,true,20);
   for(const u of [-1,1]){
    bar(a,[.087*u,.853,.298],[.062*u,.692,.276],.012,trim);
    ball(a,u*.062,.692,.277,.016,.024,.016,brass,8);
    bar(a,[.103*u,.614,.237],[.152*u,.559,.215],.012,trim)
   }
  }
  if(coat===4||coat===5)for(let i=0;i<3;i++)ball(a,0,.684-.063*i,.26,.02,.02,.016,brass,8);
  if(print&&print!==7&&coat<21){
   const z=(!customer||coat===3)?.326:coat>=11?.316:.26;
   if(print===4){
    if(!customer||coat===3){
     for(let y of [.68,.742])box(a,0,y,z,.339,.03,.017,trim,.008)
    }else for(let y of [.621,.711])cyl(a,0,y,0,.318-y*.08,.038,trim,.322-y*.08,28)
   }else{
    const small=coat===4||coat===5;
    badge(a,small?-.114:0,.642,z+.006,small?.124:.202,['','heart','stars','flower','','bear','bow'][print])
   }
  }
  if(bracelet)for(const u of [-1,1]){
   const g=group(limbs[u<0?1:3].wrist,.05*u,-.185,.058);g.rotation.z=u*.28;
   ring(g,0,0,0,.107,.016,metal(look),true);
   for(let k=-1;k<2;k++)jewel(g,k*.059,0,.115-Math.abs(k)*.021,k?.019:.036,bracelet,look,k===0)
  }
  if(pendant){
   for(let i=0;i<=20;i++){
    const t=(i-10)/10;
    orb(a,t*.236,.668+t*t*.212,.36-.096*t*t,.016+(i%2)*.005,i%2?metal(look):ivory)
   }
   const front=costume?.509:.389;
   jewel(a,0,.612,front,.078,pendant,look);
   if(pendant===2)badge(a,0,.621,front+.063,.116,'heart');
   if(pendant>=4)for(let u of [-1,1])jewel(a,.117*u,.702,front,.038,pendant===6?u+3:pendant,look)
  }
  const chain=pendant?0:neck||[0,1,6,4][look[3]];
  if(chain){
   for(const u of [-1,1])bar(a,[u*.172,.916,.244],[0,.734,.325],.013,brass);
   if(chain===5)box(a,0,.681,.337,.07,.221,.027,navy);
   else if(chain===6)jewel(a,0,.705,.357,.062,3,look);
   else if(chain===1)orb(a,0,.719,.338,.051,0x29dbea);
   else badge(a,0,.725,.359,.189,['','','bow','heart','sun'][chain]||'heart')
  }
  const bag=pack||look[6];
  if(bag&&silly!==2){
   box(a,0,.69,-.319,.47,.49,.219,(!pack&&[0,0xa75fee,0x358cc5,ivory][bag])||[apron,0x89402b,0xb16d36,ivory,red,green][bag]||apron,.087);
   for(const u of [-1,1])bar(a,[u*.224,.931,.11],[u*.232,.65,-.354],.039,wood);
   if(bag>1)badge(a,0,.68,-.436,.312,['','','bear','cat','berrybits','goldstar'][bag]).rotation.y=pi
  }
  const accents=[];
  const wing=wings||(look[6]===3?1:0);
  if(wing&&wing<5)for(const u of [-1,1]){
   const pinion=group(a,u*.214,.656,-.252);
   for(let i=0;i<4;i++){
    const c=wing===4?[red,brass,green,0x9369ea][i]:[0,ivory,0xad86f8,0x423667][wing];
    if(compact)ball(pinion,u*(.12+i*.054),i*.086,.01,.099,.231,.063,c).rotation.z=-u*(.73+i*.052);
    else{
     const feather=sculpt(pinion,'flight',c,u*.03,i*.048,.01*i);
     feather.scale.set(u,1+i*.08,1);
     feather.rotation.z=-u*(1.89-i*.364);
     bar(pinion,[0,.05*i,.024+i*.01],[u*.249,.158*i-.083,.04],.008,ivory)
    }
   }
   batch(pinion);accents.push(t=>{pinion.rotation.y=u*(.16+.21*Math.sin(t*2.4));pinion.rotation.z=u*.08*Math.sin(t*2.4+.6)})
  }
  const strands=silk(color,'pet-weave',3);
  ball(top,0,.04,-.055,.461,.441,.433,strands,28);
  if(compact)ball(top,0,-.036,.081,.413,.366,.379,skin,18);
  else sculpt(top,'cheeks',skin);
  // Only the long cut needs a back panel. On the others it broke through the crown.
  if(style===3)for(let i=-2;i<=2;i++)ball(top,.118*i,-.026,-.346+.015*i*i,.107,.544,.098,strands);
  if(style===6){
   ball(top,0,.27,-.453,.14,.155,.135,peach);
   ball(top,0,.123,-.592,.178,.416,.194,color).rotation.x=-.32;
   ball(top,0,.395,-.457,.158,.163,.16,color)
  }
  let paintEyes=!base;
  const lids=base?base.part(['eyes',hero,eyesKind,iris,expression].join(':'),top,()=>{
   paintEyes=true;return group(top,0,-.044,0)
  }):group(top,0,-.044,0);
  if(base){
   lids.position.set(0,-.044,0);lids.scale.setScalar(1)
  }
  const eyeGlow=new T.Color(eyes[iris]||0x783f25).lerp(new T.Color(0xffc982),.47);
  for(const u of [-1,1]){
   const x=u*.155,eyec=iris?eyes[iris]:0x633738;
   if(expression===14)mesh(top,new T.TorusGeometry(.052,.011,8,18,pi),espresso,x,-.023,.457).rotation.z=pi;
   else if(expression===17){
    ball(top,x,-.043,.446,.08,.083,.025,ivory);
    for(let i=0;i<26;i++){
     const t=i*.5;
     orb(top,x+.0054*t*Math.sin(t),-.043+.0054*t*Math.cos(t),.47,.011,espresso)
    }
   }else if(eyesKind===3||[6,15,18].includes(expression)||([2,4].includes(expression)&&u===1))mesh(top,new T.TorusGeometry(.053,.012,8,16,pi),espresso,x,-.056,.446);
   else if(paintEyes){
    const start=top.children.length;
    const sy=eyesKind===2?.068:eyesKind===4?.037:eyesKind===5?.107:.094;
    ball(top,x,-.044,.425,.081,sy+.006,.029,ivory,22);
    if(!hero&&eyesKind!==4)ball(top,x+u*.063,-.038+sy*.61,.437,.024,.008,.009,espresso,10).rotation.z=u*.55;
    ball(top,x,-.04,.428,.071,sy+.004,.031,espresso,20);
    ball(top,x,-.044,.449,.059,sy*.9,.018,eyec,20);
    ball(top,x,-.044-sy*.41,.458,.046,sy*.41,.012,eyeGlow,16);
    for(const d of [-1,1])ball(top,x+d*.026,-.044-sy*.59,.469,.006,sy*.085,.004,glow(0xffedca),8).rotation.z=d*.45;
    ball(top,x,-.042,.461,.041,sy*.64,.012,0x22142b,16);
    ball(top,x-.018,-.038+sy*.44,.475,.022,.024,.009,glow(0xffffff),10);
    star(top,x+.023,-.046-sy*.26,.476,.013,0xfffcee);
    if(!hero&&eyesKind!==4)ball(top,x+u*.066,-.042+sy*.37,.442,.018,.006,.007,espresso,8).rotation.z=u*.32;
    if(eyesKind===1||eyesKind===5)orb(top,x+.016,-.042+sy*.15,.476,.01,glow(0xffffff));
    for(const part of top.children.slice(start)){
     part.position.y+=.044;lids.add(part)
    }
   }
   ball(top,x,.086,.418,.056,.010,.018,0x653938).rotation.z=u*(expression===13?.52:expression===12?-.49:[-.11,0,.4,-.41][brow]||0);
   if(blush<3){
    ball(top,u*.247,-.13,.37,.064,.025,.012,blush===1?0xf2a677:0xf6a99a).rotation.y=u*.57;
    if(blush!==2)for(const d of [-1,1])ball(top,u*(.24+d*.012),-.13,.39-d*.008,.004,.011,.004,0xffdcbe,8).rotation.z=-.42
   }
   if(blush===2)for(let i=0;i<3;i++)orb(top,u*(.206+i*.033),-.128-(i%2)*.024,.403-i*.016,.01,wood);
   if(blush===3||blush===4)badge(top,u*.252,-.132,.414,.091,blush===3?'heart':'goldstar');
   if(glasses&&!prank){
    const rim=[0,espresso,brass,peach,navy][glasses];
    ring(top,x,-.036,.487,.112,.011,rim);if(glasses===4)ball(top,x,-.036,.482,.112,.106,.013,navy);
    box(top,0,-.024,.478,.092,.012,.017,rim)
   }
   const locks=style===1||style===3;
   const side=carve(top,'tress',strands,u*.387,locks?-.019:.074,.155);
   side.scale.set(u,style===3?1.5:locks?1.17:.92,1);
   side.rotation.y=u*.25;side.rotation.z=u*.094;
   if(style===2||!style&&hero===2)ball(top,u*.43,.169,-.13,.194,style===2?.191:.256,.19,color);
   if(style===2&&!tiara&&!cap){
    for(const j of [-1,1])ball(top,u*(.408+j*.047),.167+j*.033,.075,.069,.036,.031,ivory,12).rotation.z=u*.62;
    ball(top,u*.421,.128,.071,.032,.117,.024,ivory,10).rotation.z=u*.29
   }
   if(style===7){
    for(let i=0;i<6;i++){
     const lock=ball(top,u*(.422+.045*Math.sin(i*1.6)),.083-i*.106,.133+i*.015,.081,.106,.097,color);
     lock.rotation.z=(i%2?1:-1)*u*.56
    }
    badge(top,u*.462,-.365,.319,.135,'bow')
   }
   if(style===5)for(let i=0;i<5;i++)orb(top,u*(.389+.024*Math.cos(i)),.306-i*.124,.117,.126,color);
   if(earType){
    const point=earType>=3,rx=point?.141:earType===2?.104:.073,ry=point?.075:.098;
    const pin=group(top,.422*u,-.098,.197);pin.rotation.z=u*(point?[.42,.85,.1][earType-3]:.12);
    ball(pin,0,0,0,rx,ry,.069,skin);
    ball(pin,0,0,.051,rx*.67,ry*.67,.029,earType===4?0xf487ac:0xe68773);
    if(point)cyl(pin,u*.119,0,0,.005,.19,skin,.073,8).rotation.z=-u*pi/2
   }
   if(stud){
    const x=u*.436,drop=.237+(stud%3)*.033;
    orb(top,x,-.13,.302,.032,ivory);
    bar(top,[x,-.134,.303],[x,-drop,.322],.008,metal(look));
    jewel(top,x,-drop,.332,.052,stud,look);
    if(stud>=3)orb(top,x,-drop-.076,.322,.024,stud===5?ivory:metal(look));
    if(stud===6)jewel(top,x,-.179,.333,.029,1,look)
   }
   const gem=stud?0:ear||[0,1,4,5][look[2]];
   if(gem){const ex=u*.394;orb(top,ex,-.129,.277,.022,brass);bar(top,[ex,-.144,.28],[ex,-.198,.267],.008,brass);
    if(gem===1)orb(top,ex,-.211,.266,.041,ivory);else if(gem===2)ring(top,ex,-.204,.276,.05,.012,brass);
    else badge(top,ex,-.213,.28,.119,gem===4?'heart':gem===5?'goldstar':'berrybits')
   }
   if(cap===2||!cap&&!look[1]&&hero===3)cyl(top,u*.262,.37,-.045,.01,.26,hero?0x226c79:navy,.16,4).rotation.z=-u*.26;
   if(cap===3){ball(top,u*.217,.504,0,.098,.29,.093,ivory).rotation.z=-u*.18;ball(top,u*.217,.54,.061,.057,.193,.047,peach).rotation.z=-u*.18}
  }
  if(hero===1&&style===0&&!cap&&!funHat&&!tiara){
   for(const s of [-1,1])ball(top,s*.048,.425,.046,.063,.124,.072,color).rotation.z=-s*.74
  }
  if(!compact)for(const s of [-1,1]){
   const curl=group(top,.359*s,.222,.222);
   const lock=sculpt(curl,'curl',color);
   lock.scale.set(s,style>=12?1.25:hero?.61:.86,1);
   const glint=new T.Color(color).lerp(new T.Color(0xffd3b0),.26);
   ball(curl,-.02*s,-.103*lock.scale.y,.038,.008,.043*lock.scale.y,.006,glint,9);
   batch(curl);
   accents.push(t=>{curl.rotation.x=.04+.06*Math.sin(t*2.3+s*.27);curl.rotation.z=s*(.094+.05*Math.sin(t*1.9))})
  }
  hairLocks(top,style,bang,color,{carve,ball,group,sculpt,compact,sew:tailor.sew,strands,batch,motion:accents});
  if(clip&&clip<=5)badge(top,.29,.189,.385,.212,['','flower','bow','goldstar','heart','berrybits'][clip]);
  if(nose!==3)ball(top,0,-.093,.465,nose===1?.033:.019,nose===1?.022:.015,.013,nose===2?peach:new T.Color(skin).multiplyScalar(.78));
  const lipstick=lip?(makeup[lip]||espresso):([4,5,12,13,14,15].includes(look[15])?0xff998d:0x813a38);
  if(expression===12||expression===13){
   mesh(top,new T.TorusGeometry(.046,.012,8,18,pi),espresso,0,-.206,.463);
   if(expression===13)for(const u of [-1,1])ball(top,.223*u,-.144,.367,.091,.063,.046,0xff7670)
  }else if(expression===14||expression===17)ball(top,0,-.174,.444,.036,.038,.016,espresso);
  else if(expression===16){
   for(const u of [-1,1]){
    mesh(top,new T.TorusGeometry(.032,.009,8,16,pi),espresso,.032*u,-.166,.458).rotation.z=pi;
    for(const j of [-1,1])bar(top,[.208*u,-.133,.433],[.336*u,-.133+j*.025,.415],.007,espresso)
   }
  }else if(mouth>0&&mouth<7){
   const c=lip?lipstick:espresso;
   if(mouth===1||mouth===2||mouth===6){
    const n=mouth===2?2:1;
    for(let i=0;i<n;i++)mesh(top,new T.TorusGeometry(n===2?.035:.057,.013,8,16,pi),c,(i-(n-1)*.5)*.071,-.166,.447).rotation.z=mouth===6?0:pi
   }else if(mouth===4){
    for(const u of [-1,1])ball(top,u*.024,-.17,.461,.042,.026,.019,lip?c:0xc13657).rotation.z=u*.42;
    ball(top,0,-.19,.461,.046,.021,.021,lip?c:0xd73964)
   }else{
    ball(top,0,-.179,.439,.089,.045,.031,c);
    if(mouth===3)for(const u of [-1,1])box(top,u*.021,-.186,.472,.038,.061,.026,ivory,.007);
    else ball(top,0,-.169,.457,.078,.031,.02,ivory)
   }
  }else if(mouth===7||expression===1||expression===4){
   ball(top,0,-.168,.447,.079,.049,.021,0x6f2430);
   const tongue=group(top,0,-.173,.47);tongue.rotation.z=expression===4?.42:-.08;
   ball(tongue,0,-.044,.002,.052,.065,.018,0xff5877);
   bar(tongue,[0,-.017,.02],[0,-.06,.022],.004,0xbc3457);
   ball(tongue,.024,-.07,.018,.011,.006,.003,0xffadc0)
  }else if(expression===3||expression===15){
   for(const u of [-1,1])ball(top,u*.019,-.171,.461,.034,.022,.025,lip?lipstick:0xe74672).rotation.z=u*.43;
   badge(top,.13,-.182,.535,.104,'heart')
  }else if(expression===5)ball(top,0,-.182,.44,.038,.048,.014,espresso);
  else if(expression===6||expression===18){ball(top,0,-.164,.446,.086,.069,.018,0x892e40);ball(top,0,-.189,.459,.056,.035,.009,0xff6988)}
  else if(expression===7){
   for(const u of [-1,1])ball(top,.221*u,-.146,.335,.123,.097,.068,skin);
   ball(top,0,-.179,.445,.055,.011,.013,lipstick)
  }else{
   mesh(top,new T.TorusGeometry(.045,lip?.017:.008,8,22,pi),lipstick,0,-.16,.443).rotation.z=pi;
   if(lip)ball(top,0,-.195,.445,.033,.016,.012,lipstick)
  }
  if(prank===1){
   for(const u of [-1,1]){
    ring(top,.154*u,-.037,.516,.118,.018,navy);
    box(top,.153*u,.093,.512,.218,.041,.044,espresso,.018).rotation.z=.18*u;
    ball(top,.071*u,-.181,.521,.101,.045,.048,espresso).rotation.z=-.255*u
   }
   bar(top,[-.046,-.034,.515],[.046,-.034,.515],.021,navy);
   ball(top,0,-.088,.553,.077,.093,.095,0xf78154)
  }else if(prank===2)for(const u of [-1,1]){
   orb(top,.15*u,-.031,.524,.134,ivory);
   orb(top,.107*u,-.031+u*.046,.641,.05,navy)
  }else if(prank===3){
   orb(top,0,-.091,.48,.048,peach);
   for(const u of [-1,1])for(let i=-1;i<=1;i++)bar(top,[.112*u,-.135+i*.02,.47],[.398*u,-.135+i*.088,.47],.007,navy)
  }
  if(tiara&&tiara<=6){

   ring(top,0,.377,0,.39,.023,metal(look),true);
   for(let i=-3;i<4;i++){
    const x=.122*i,z=.435-.019*i*i,y=.373+(.14-.04*Math.abs(i))*(tiara>2?1.32:.88);
    bar(top,[x,.339,z],[x,y,z],.017,metal(look));
    jewel(top,x,y,z,i?.047:.079,tiara===6?i+4:tiara,look,i%2===0);
    if(i<3)bar(top,[x,.334,z],[x+.122,.334,.435-.019*(i+1)**2],.016,metal(look))
   }
  }else if(funHat===1){
   const pan=group(top,0,.46,.012);pan.rotation.set(.29,0,-.13);
   cyl(pan,0,0,0,.31,.068,navy,.265);ring(pan,0,.041,0,.307,.027,navy,true);
   bar(pan,[.246,0,.01],[.64,.075,0],.049,espresso);
   for(let u=0;u<6;u++)ball(pan,.107*Math.sin(u),.036,.11*Math.cos(u),.134,.031,.125,ivory);
   ball(pan,0,.072,.01,.097,.074,.104,0xffad0a)
  }else if(funHat===2){
   box(top,0,.459,0,.59,.137,.395,ivory,.043);
   for(const u of [-1,1])bar(top,[u*.23,.519,-.071],[u*.28,.752,-.069],.02,navy);
   for(let i=0;i<4;i++)orb(top,.14-i*.074,.461,.199,.016,i===3?red:green)
  }else if(funHat===3){
   bar(top,[0,.408,0],[0,.621,0],.023,green);
   for(const u of [-1,1])ball(top,.118*u,.641,0,.162,.077,.079,0x8acb42).rotation.z=.47*u
  }else if(!cap&&!look[1]&&!tiara&&!customer){
   cyl(top,0,.431,0,.29,.136,ivory,.255);
   for(let j=-1;j<2;j++)ball(top,.177*j,.526-j*j*.032,0,.181,.144,.225,ivory);
   cyl(top,0,.392,0,.281,.048,apron)
  }else if(cap===1||!cap&&!look[1]&&hero===3){
   cyl(top,0,.362,0,.344,.09,apron,.369);
   ball(top,.04,.439,0,.406,.126,.395,apron,24).rotation.z=-.113;
   orb(top,.027,.565,0,.032,brass);orb(top,.205,.41,.323,.036,brass)
  }else if(cap===4||!cap&&look[1]===3){
   cyl(top,0,.401,0,.289,.107,brass);
   for(let i=0;i<7;i++)cyl(top,.221*Math.cos(i*.897),.506,.221*Math.sin(i*.897),.007,.181,brass,.102,5)
  }else if(cap===5||!cap&&look[1]===2)ring(top,0,.575,0,.314,.029,brass,true);
  else if(cap===6){cyl(top,0,.429,0,.221,.164,oat);orb(top,0,.56,0,.072,red)}
  else if(!cap&&look[1]===1)for(const u of [-1,1])ball(top,.072*u,.527,0,.046,.121,.046,0x8cd832).rotation.z=-.76*u;
  if(costume===1){
   box(a,0,.629,.309,.652,.578,.146,0xbd5a24,.067);
   box(a,0,.629,.389,.587,.51,.079,0xffdda1,.039);
   for(const u of [-1,1]){
    ball(a,.153*u,.848,.336,.205,.132,.097,0xb55228);
    ball(a,.152*u,.845,.383,.18,.104,.066,0xffdda1);
    orb(a,.102*u,.654,.427,.024,espresso);ball(a,.171*u,.597,.43,.05,.025,.01,peach)
   }
   mesh(a,new T.TorusGeometry(.046,.01,8,16,pi),espresso,0,.599,.441).rotation.z=pi
  }else if(costume===2){
   ring(a,0,.514,0,.387,.131,brass,true);
   orb(a,0,.68,.434,.146,brass);ball(a,0,.635,.581,.121,.043,.081,0xff691f);
   for(const u of [-1,1])orb(a,.076*u,.706,.542,.023,espresso)
  }else if(costume===3){
   box(a,0,.63,0,.613,.52,.66,red,.049);
   box(a,0,.638,.343,.1,.55,.02,brass);box(a,0,.637,.343,.625,.099,.023,brass);
   for(const u of [-1,1])ring(a,u*.096,.662,.38,.08,.029,brass)
  }
  if(silly===1)for(const foot of [limbs[0],limbs[2]]){
   ball(foot,0,-.352,.09,.132,.124,.199,0xff761c);
   for(const u of [-1,1]){
    orb(foot,.087*u,-.319,.222,.048,ivory);orb(foot,.087*u,-.314,.256,.023,navy);
    ball(foot,.056*u,-.312,-.122,.053,.082,.081,red).rotation.z=-.34*u
   }
   ring(foot,0,-.377,.289,.039,.014,red)
  }else if(silly===2){
   box(a,0,.74,-.324,.473,.424,.202,ivory,.051);
   box(a,0,.953,-.322,.505,.069,.24,ivory,.032);
   box(a,.149,.841,-.433,.107,.047,.028,brass,.012);
   cyl(a,0,.384,-.488,.131,.217,ivory,.163);
   cyl(a,0,.541,-.502,.235,.18,ivory,.105);
   cyl(a,0,.635,-.502,.201,.019,0x53cbd8);
   ring(a,0,.652,-.502,.222,.039,ivory,true);
   for(const u of [-1,1])bar(a,[.214*u,.888,.169],[.239*u,.642,-.331],.033,0x89d4ed)
  }else if(silly===3){
   let q=[0,.429,-.187];for(let i=0;i<=24;i++){
    const next=[.081*Math.cos(i*.47),.475+.081*Math.sin(i*.47),-.273-i*.013];bar(a,q,next,.029,peach);q=next
   }
  }
  if(look[32]&&!arenaKit){
   const grade=look[51]||0,level=petGrowth(grade);
   petModel(a,look[32],grade,mastery).position.set((look[32]>=8?.869:.69)+.065*level,(look[32]>=8?.563:.45)+.049*level,.064)
  }
  if(name)label(a,0,2.128,0,1.28,.252,name,'#ffffff','#203d48');
  // Align each limb to its resting pose. Locomotion temporarily replaces the pose.
  const effects=group(a),arm=limbs[3];
  if(pose===1)for(const u of [-1,1]){
   bar(effects,[.51,1.01,.041],[.52+.063*u,1.156,.096],.028,skin);
   orb(effects,.52+.063*u,1.156,.096,.029,skin)
  }
  if(pose===4)badge(effects,0,.858,.389,.216,'heart');
  if(pose===9)for(const u of [-1,1])badge(effects,u*.6,1.13+u*.13,.29,.165,'goldstar');
  if(pose===10){badge(effects,0,1.92,.22,.28,'heart');star(effects,-.42,1.76,.26,.07,0xffd76b);star(effects,.42,1.76,.26,.07,0xff99da)}
  if(pose===11){badge(effects,.34,1.16,.44,.2,'heart');star(effects,.48,1.34,.42,.065,0xfff3a0)}
  if(pose===12){for(const u of [-1,1])star(effects,u*.52,1.42,.24,.08,0x8df8ff);ring(effects,0,1.88,0,.32,.015,glow(0xffe985),true,24)}
  if(pose===13){for(const u of [-1,1])star(effects,u*.44,1.56,.26,.075,0xffdf66)}
  if(expression===8)for(const u of [-1,1])star(top,u*.152,-.02,.485,.072,0xffe454);
  if(expression===9)for(const u of [-1,1])badge(top,u*.155,-.02,.495,.14,'heart');
  if(expression===10)star(top,.25,-.1,.47,.058,0xfff08a);
  if(expression===11)for(const u of [-1,1])ball(top,u*.22,-.135,.41,.075,.042,.03,0xff6b95);
  for(const u of [-1,1]){
   if(pose===16)star(effects,u*.606,1.15,.14,.054,0xffe650);
   if(pose===18)for(let j=0;j<3;j++)bar(effects,[u*(.37+.041*j),.1,.08],[u*(.507+.077*j),.112+j*.067,.097],.013,0xffc31a);
   if(expression===12||expression===18){
    const x=u*(expression===12?.154:.221);
    ball(top,x,-.132,.455,.022,expression===12?.064:.036,.012,0x5bd7ff);
    orb(top,x,-.16,.465,.014,ivory)
   }
   if(expression===19){
    box(top,.155*u,-.031,.489,.076,.076,.017,glow(0x8fffee)).rotation.z=.785;
    star(top,.155*u,-.031,.508,.051,ivory)
   }
  }
  if(expression===14)for(let j=0;j<3;j++){
   const x=.255+j*.086,y=.009+j*.081;
   for(const d of [-1,1])bar(top,[x-.029,y+.03*d,.456],[x+.029,y+.03*d,.456],.009,0x4c87cb);
   bar(top,[x-.029,y-.03,.456],[x+.029,y+.03,.456],.009,0x4c87cb)
  }
  if(expression===15)badge(top,.263,-.092,.536,.141,'heart');
  if(armed){
   const gun=group(limbs[1],-.061,-.196,.117);gun.rotation.z=.2;
   const tint=hero===1?0x00bdef:0xf961a6;
   box(gun,-.016,.025,.008,.119,.22,.105,navy,.018);
   box(gun,-.167,.134,0,.526,.158,.161,navy,.04);
   box(gun,-.101,.156,.026,.417,.156,.157,tint,.038);
   box(gun,-.408,.154,.003,.082,.19,.181,brass,.02);
   box(gun,-.198,.271,0,.176,.089,.094,ivory,.032);
   box(gun,-.218,.27,.05,.076,.062,.025,0x1a6baa,.006);
   for(const x of [-.21,-.15,-.09])box(gun,x,.163,.111,.033,.072,.015,ivory,.006);
   orb(gun,-.005,.15,.107,.044,brass)
  }
  const poses=[
   [],[.16,0,0,-.32,0,.18,-.16,1.92],[.17,.18,-.22,-1.37,-.39,-.18,.19,1.37],
   [-.19,0,-.26,-1.34,-1.45,-.43,.26,1.34],[.12,.13,-1.11,.85,0,-.13,-1.11,-.85],
   [.41,.45,-.36,-1.85,0,-.39,-1.79,-.54],[-.92,.52,-.13,-2.23,-.39,-.48,-.34,2.23],
   [.12,-.28,-.53,-.96,-.93,.4,-.23,.64],[.74,0,-1.24,-.14,0,0,-1.24,.14],[0,.21,-.24,-.98,-.91,-.27,-.13,2.07],
   [.08,.12,-.18,-2.55,.08,-.12,-.18,2.55],[.14,.16,-.35,-.52,-.2,-.14,-1.22,.72],
   [-.35,.22,-.25,-1.55,-.35,-.22,-.25,1.55],[.12,-.15,-.85,.55,-.15,.18,-.15,2.2],
   [.04,.15,-.68,.6,-.49,-.13,-.99,-.49],[.1,.06,-.38,-1.4,-1.17,-.41,-.15,1.91],
   [.04,-.19,0,-1.58,.04,.19,0,1.58],[-.31,-.2,-.99,.21,-.42,.12,-.84,-.17],
   [.12,-.58,.17,-.71,.12,.58,.17,.71],[.11,.1,-1.05,.48,-.27,-.08,-1.05,-.48]
  ];
  function move(stride=null,busy=false,time=performance.now()/1000){
   if(animated&&time!==null)animate(time);
   const still=stride===null&&!busy;
   const angles=still?poses[pose]||[]:[];
   limbs.forEach((m,i)=>m.rotation.set(still?angles[2*i]||0:(i===0||i===3?1:-1)*(stride||0)-(busy&&i%2?.47:0),0,angles[2*i+1]||0));
   if(still&&pose===1)arm.rotation.set(-.42,0,1.98);
   wrists.forEach((elbow,i)=>{
    const s=i?1:-1,hand=limbs[2*i+1];
    elbow.rotation.set(0,0,0);
    if(!still&&!busy&&stride){
     // Keep the forearm relaxed as the upper arm swings behind the torso.
     elbow.rotation.x=-Math.min(.38,Math.abs(stride)*.29+Math.max(0,-hand.rotation.x)*.35);
     hand.rotation.z=s*Math.min(.095,Math.abs(stride)*.14)
    }else if(still&&pose===16){
     hand.rotation.set(-.26,0,s*1.29);elbow.rotation.z=s*1.69
    }else if(still&&(pose===19||pose===14&&i)){
     hand.rotation.set(-1.077,0,-s*.25);elbow.rotation.x=-1.63
    }
   });
   top.rotation.z=still?([0,.179,-.14,.26,-.155,-.37,.17,-.21,.24,-.19,.12,-.16,.08,-.18,-.21,-.15,.06,.21,0,.18][pose]||0):0;
   top.rotation.x=still?({5:.41,14:.16,17:.32,18:-.23,19:.11}[pose]||0):0;
   if(pose===17)top.rotation.y=still?.88:0;
   effects.visible=still
  }
  const fabricMotion=adorn(look,a,top,limbs,{bothSides,carve,sculpt,tailor,compact,silk,group,bar,ball,ring,cyl,box,glow,jewel,batch,star,color,apron,trim,bottom,boot,gold:metal(look)});
  const animated=!!(accents.length||fabricMotion||look[32]||lids.children.length);
  function animate(time){
   const blink=(time+.43*hero)%(3.7+hero*.27);
   const lid=Math.min(1,Math.abs(blink-2.9)*8);
   lids.scale.y=.07+.93*lid*lid*(3-2*lid);
   lids.position.x=.006*Math.sin(time*1.15)+.004*Math.sin(time*2.3);
   lids.position.y=-.044+.003*Math.cos(time*1.7);
   fabricMotion?.(time);
   for(const animatePart of accents)animatePart(time);
   if(look[32])animatePet(a,time*1000)
  }
  if(arenaKit){
   // Team headset, padded cuffs and utility belt share the rig's opaque
   // batches. Preserve hats, jewellery and custom facial accessories.
   const accent=hero%2?0x5ff6ec:0xffcd52,band=0x233050;
   if(!ear&&!earType&&!silly){
    for(const u of [-1,1]){
     const pad=group(top,.433*u,-.017,.045);
     pad.rotation.z=pi/2;
     cyl(pad,0,0,0,.149,.112,band,.149,10);
     cyl(pad,0,-.061*u,0,.111,.041,accent,.111,10);
     cyl(pad,0,-.086*u,0,.064,.018,band,.064,8);
     bar(top,[.46*u,.053,.07],[.368*u,.318,.038],.034,band)
    }
    bar(top,[.46,-.094,.085],[.378,-.192,.332],.014,band);
    ball(top,.356,-.192,.344,.052,.026,.029,band)
   }
   for(const u of [-1,1]){
    const arm=limbs[u<0?1:3];
    bar(arm,[u*.034,-.126,.038],[u*.052,-.196,.059],.109,band);
    bar(arm,[u*.047,-.172,.052],[u*.054,-.191,.059],.112,accent);
    if(!pack)box(a,u*.201,.685,-.184,.076,.445,.116,band)
   }
   cyl(a,0,.49,0,.283,.079,band,.283,12);
   box(a,0,.491,.285,.129,.083,.045,accent);
   for(const u of [-1,1])box(a,.214*u,.491,.208,.113,.116,.074,band);
   if(!bag){
    box(a,0,.683,-.283,.414,.456,.222,band,.065);
    box(a,0,.67,-.398,.323,.252,.049,apron);
    box(a,0,.729,-.426,.244,.031,.015,accent)
   }
  }
  if(strands.isMaterial)batch(top,strands);
  if(paintEyes){batch(lids);batch(lids,true)}
  wrists.forEach(b=>batch(b));
  if(rigged){
   knees.forEach(batch);
   batch(top,true)
  }
  [top,...limbs,effects].forEach(batch);batch(a);move(null,false,null);
  const actor={a,top,limbs,wrists,move,animate,animated,headY};
  if(rigged){
   // Rigid joint hierarchy. Clothing travels with the same joint as its body part.
   const close=group(a),spine=group(close,0,.5,0),torso=group(spine,0,-.5,0);
   for(const node of [...a.children])if(node!==close){
    (node===limbs[0]||node===limbs[2]?close:torso).add(node)
   }
   // A small silhouette at distance keeps the player's colour, hair and facing.
   const far=group(a),boots=[];
   box(far,0,.69,0,.54,.56,.44,cloth);
   ball(far,0,1.31,-.035,.48,.465,.46,color,8);
   ball(far,0,1.24,.138,.416,.333,.334,skin,8);
   box(far,0,1.525,.256,.72,.144,.242,color);
   if(arenaKit){
    box(far,0,.5,0,.58,.084,.47,navy);
    box(far,0,.69,-.29,.425,.42,.215,navy)
   }
   for(const u of [-1,1]){
    box(far,.16*u,1.26,.446,.093,.124,.04,espresso);
    box(far,.317*u,.708,0,.132,.341,.19,cloth);
    if(style===1||style===2)ball(far,.45*u,1.466,0,.161,.19,.18,color,6);
    const foot=group(far,.13*u,.45,0);
    box(foot,0,-.154,0,.19,.29,.19,bottom||navy);
    box(foot,0,-.36,.04,.23,.15,.31,boot);batch(foot);boots.push(foot)
   }
   batch(far);far.visible=false;
   const stride=gait();
   if(rig==='kitchen')actor.joints={close,spine,knees};
   actor.ride=(x,z,yaw,dt,distance,busy=false,aim=0)=>{
    const p=stride(x,z,yaw,dt,a.scale.y,busy,aim);
    far.visible=distance>(far.visible?8:9)*a.scale.y;
    close.visible=!far.visible;
    if(!far.visible){
     move(.51*p.swing,false);
     spine.position.y=.5+p.rise;
     spine.rotation.set(p.lean-p.pitch*.23,-p.swing*.13,p.roll);
     top.rotation.set(-p.lean-p.pitch*.38,p.swing*.09,-p.roll*.68);
    }
    for(let i=0;i<2;i++){
     const sign=i===0?1:-1,leg=far.visible?boots[i]:limbs[2*i];
     const bend=Math.max(0,sign*p.lift)*.77;
     leg.rotation.set(sign*p.swing*.54-bend*.47,0,-sign*p.strafe*.46);
     if(!far.visible){
      knees[i].rotation.x=bend;
      limbs[i*2+1].rotation.x=-sign*p.swing*.49*(1-p.carry)-p.carry*.96
     }
    }
    return p
   };
  }
  shade(a,0,.01,0,1.26,.82);
  return actor
 }
 const meal=mealModel({V,box,cyl,mesh,bar,flat,ball,batch,label,ring,group,icon,teaColors,pi,brass,espresso,green,ivory,oat,red});
 function icon(k){return tex('food-'+k,176,176,(g,w,h,c)=>thumb(c,k))}
 return {geo,carve,mesh,jewel,metal,box,ball,ring,bar,cyl,plant,bottle,cup,tex,flat,label,shade,chef,meal,mat,glow,batch,bindParts,snapshot,clear,dispose,icon,petModel}
}
