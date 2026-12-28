import * as T from './three.module.min.js?v=48ce07992fe1';
import {picture} from './picture.js?v=48ce07992fe1';

// Fixed KTX 1.1 subset written by scripts/pack-fabrics.py. No transcode,
// WASM download or uncompressed bitmap on the compressed path.
const header=[0x58544bab,0xbb313120,0x0a1a0a0d,0x04030201,0,1,0,0x9275,0x1907,512,512,0,0,1,10,0];
export function fabricTexture(buffer){
 if(buffer.byteLength!==174880)return null;
 const view=new DataView(buffer);
 if(header.some((v,i)=>view.getUint32(i*4,true)!==v))return null;
 const levels=[];
 for(let n=512,pos=64;n>=1;n>>=1){
  const size=Math.max(4,n)**2/2;
  if(view.getUint32(pos,true)!==size)return null;
  levels.push({data:new Uint8Array(buffer,pos+4,size),width:n,height:n});
  pos+=size+4
 }
 const texture=new T.CompressedTexture(levels,512,512,T.RGB_ETC2_Format);
 texture.colorSpace=T.SRGBColorSpace;
 texture.minFilter=T.LinearMipMapLinearFilter;
 texture.needsUpdate=true;
 return texture
}
async function packed(pattern,tile){
 const suffix=tile===null?'':'-'+tile;
 try{
  // The weave comes after the screen it is seen on.
  const response=await fetch('art/fabric/'+pattern+suffix+'.bin',{priority:'low'});
  return response.ok?fabricTexture(await response.arrayBuffer()):null
 }catch{return null}
}

// Per studio. Dispose the old map only after all materials sharing it have
// switched, including embroidered bump maps and parked outfits.
export function fabricStore({etc2,size,textures,materials,redraw}){
 const sources=new Map();
 let frame=0;
 function notify(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;redraw()})
 }
 function source(pattern,tiled){
  if(!sources.has(pattern)){
   const request=picture('art/'+pattern+'.webp',tiled?size*2:size);
   sources.set(pattern,request);
   request.then(image=>setTimeout(()=>{
    if(sources.get(pattern)===request)sources.delete(pattern);
    image?.close?.()
   },4000))
  }
  return sources.get(pattern)
 }
 async function paint(g,key,pattern,tile,pelt){
  const active=()=>textures.get(key)?.image===g.canvas;
  if(etc2&&(tile===null?pattern==='wisteria':tile>=0&&tile<4&&['gala','legends','island-silk'].includes(pattern))){
   const map=await packed(pattern,tile);
   if(!active()){map?.dispose();return}
   if(map){
    const old=textures.get(key);
    map.wrapS=old.wrapS;map.wrapT=old.wrapT;map.repeat.copy(old.repeat);map.anisotropy=old.anisotropy;
    textures.set(key,map);
    for(const material of materials.values()){
     if(material.map===old)material.map=map;
     if(material.bumpMap===old)material.bumpMap=map
    }
    old.dispose();notify();return
   }
  }
  const image=await source(pattern,tile!==null);
  if(!image||!active())return;
  const w=g.canvas.width,h=g.canvas.height;
  if(tile===null){
   g.globalAlpha=pattern==='wisteria'?1:.68;g.drawImage(image,0,0,w,h)
  }else{
   if(pelt)g.globalAlpha=.46;
   const x=image.width/2,split=Math.round(image.height*(pattern==='gala'?.47:.5));
   const y=tile<2?0:split,hTile=tile<2?split:image.height-split;
   g.drawImage(image,(tile%2)*x+3,y+3,x-6,hTile-6,0,0,w,h)
  }
  textures.get(key).needsUpdate=true;notify()
 }
 return {paint,dispose(){if(frame)cancelAnimationFrame(frame);sources.clear()}}
}
