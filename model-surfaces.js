// Painted surfaces: canvas textures, cloth, labels, icons and soft shadows.
import * as T from './three.module.min.js?v=84ef87604b26';
import {fabricStore} from './fabric.js?v=84ef87604b26';
import {pi} from './model-colors.js?v=84ef87604b26';
import {satin} from './pet-look.js?v=84ef87604b26';
import {thumb} from './food-art.js?v=84ef87604b26';

export function modelSurfaces(kit){
 const {textures,dynamicLabels,materials,cached,compact,etc2,swatchSize,redraw,mesh,geo}=kit;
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
 const fabrics=fabricStore({etc2,size:swatchSize,textures,materials,redraw});
 // Reuse one neutral weave across fabric colours. Small icons and CPU scenes
 // keep their single batched colour shader and never fetch this texture.
 function silk(color,pattern='brocade',tile=null){
  if(!redraw||typeof Image==='undefined')return color;
  const key=tile===null?pattern:pattern+'#'+tile;
  const pelt=pattern==='pet-weave'&&tile<3;
  const map=tex(key,swatchSize,swatchSize,(g,w,h)=>{
   g.fillStyle='#fff';g.fillRect(0,0,w,h);
   fabrics.paint(g,key,pattern,tile,pelt)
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
   const fur=pattern==='pet-weave';
   if(!compact)return cached(materials,key+':'+color,()=>dyed(satin(new T.MeshPhongMaterial({
    map,color:pelt?0xffffff:color,vertexColors:pelt,shininess:fur?9:16,specular:fur?0x17151a:0x26222b
   }),color,fur?.16:.2)))
  }
  // No extra edge light here, but the same shader as the fancier cloth, so a
  // new outfit never waits for another program to link.
  return cached(materials,key+':'+color,()=>dyed(satin(new T.MeshPhongMaterial({map,color:pelt?0xffffff:color,vertexColors:pelt,shininess:tile===null?12:29,specular:0x302538}),color,0)))
 }
 // Cloth of a garment. Marked, so pieces from one roll share a draw call.
 function cloths(color,pattern,tile){
  const material=silk(color,pattern,tile);
  if(material.isMaterial)material.userData.cloth=true;
  return material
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
 function icon(k){return tex('food-'+k,176,176,(g,w,h,c)=>thumb(c,k))}
 return {tex,fabrics,silk,cloths,flat,label,shade,icon}
}
