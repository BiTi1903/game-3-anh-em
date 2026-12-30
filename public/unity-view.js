// Draws nothing by itself. In the Unity app this stands where the WebGL renderer stands in
// the browser: it tells Unity what is in the scene, once, and then only what has changed.
// Unity does the drawing under the transparent page. Read by unity/Assets/Scripts/Bridge.cs.
//
// A message is a run of parts, all little-endian, each a multiple of four bytes:
//   [kind u32][length of the body in bytes u32][body]
import * as T from './three.module.min.js';

export const parts={shape:1,patch:2,look:3,picture:4,thing:5,places:6,shown:7,crowd:8,lights:9,frame:10,drop:11};
// What a corner of a shape can carry, in this order, as bits of the head of a shape.
export const corners=[['position',3],['normal',3],['color',3],['surf',3],['uv',2],['uv1',2],['tangent',4]];
const text=new TextEncoder();
// One row of numbers for every view, so that no two things share one.
let next=1,views=0;

export class Message{
 constructor(size=65536){this.buffer=new ArrayBuffer(size);this.at=0;this.views()}
 views(){this.u=new Uint32Array(this.buffer);this.f=new Float32Array(this.buffer);this.b=new Uint8Array(this.buffer)}
 room(bytes){
  if(this.at+bytes<=this.buffer.byteLength)return;
  let size=this.buffer.byteLength;while(size<this.at+bytes)size*=2;
  const old=this.b.subarray(0,this.at);this.buffer=new ArrayBuffer(size);this.b=new Uint8Array(this.buffer);this.b.set(old);this.views()
 }
 begin(kind){this.room(8);this.u[this.at>>2]=kind;this.open=this.at+4;this.at+=8}
 end(){this.u[this.open>>2]=this.at-this.open-4}
 int(...list){this.room(list.length*4);for(const n of list){this.u[this.at>>2]=n;this.at+=4}}
 num(...list){this.room(list.length*4);for(const n of list){this.f[this.at>>2]=n;this.at+=4}}
 floats(array,count=array.length){this.room(count*4);this.f.set(count===array.length?array:array.subarray(0,count),this.at>>2);this.at+=count*4}
 ints(array){this.room(array.length*4);this.u.set(array,this.at>>2);this.at+=array.length*4}
 bytes(array){const n=array.byteLength;this.int(n);this.room(n+3);this.b.set(array,this.at);this.at+=n;while(this.at&3)this.b[this.at++]=0}
 string(s){this.bytes(text.encode(s))}
 take(){const out=this.buffer.slice(0,this.at);this.at=0;return out}
}

// A corner list as plain floats, whatever the model keeps it in.
function plain(a,size){
 if(a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute&&a.itemSize===size)return a.array;
 const out=new Float32Array(a.count*size),get=[a.getX,a.getY,a.getZ,a.getW];
 for(let i=0;i<a.count;i++)for(let k=0;k<size;k++)out[i*size+k]=k<a.itemSize?get[k].call(a,i):k===3?1:0;
 return out
}
const code=c=>c?[c.r,c.g,c.b]:undefined;
const blends={[T.NoBlending]:'none',[T.NormalBlending]:'over',[T.AdditiveBlending]:'add',[T.SubtractiveBlending]:'sub',[T.MultiplyBlending]:'times',[T.CustomBlending]:'own'};
const sides={[T.FrontSide]:'front',[T.BackSide]:'back',[T.DoubleSide]:'both'};
const maps=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','aoMap','bumpMap'];
const plainValue=v=>{
 if(v==null||typeof v==='number'||typeof v==='boolean')return v;
 if(v.isColor)return code(v);
 if(v.isMatrix3||v.isMatrix4)return [...v.elements];
 if(typeof v.toArray==='function')return v.toArray();
 if(ArrayBuffer.isView(v))return [...v];
 if(Array.isArray(v))return v.map(plainValue);
 return undefined
};

export function unityRenderer(canvas,send,{alpha=false}={}){
 const size=new T.Vector2(1,1),viewport=new T.Vector4(0,0,1,1),out=new Message();
 // What Unity already has. Shapes, looks and pictures live as long as the page uses them.
 const shapes=new Map(),looks=new Map(),pictures=new Map(),things=new Map();
 let turn=0,ratio=1,closed=false;
 // Several views (the lobby, the mirror, the home) may be open: each one has a number.
 const view=++views;

 function picture(t){
  const img=t.image,had=pictures.get(t.uuid);
  if(had&&had.version===t.version)return had.id;
  const id=had?.id??next++;if(!had)t.addEventListener('dispose',()=>gone(pictures,t.uuid));
  pictures.set(t.uuid,{id,version:t.version});
  let w=img?.width||0,h=img?.height||0,data=null,kind=0;
  if(t.isCompressedTexture){const m=t.mipmaps[0];w=m.width;h=m.height;data=new Uint8Array(m.data.buffer,m.data.byteOffset,m.data.byteLength);kind=t.format}
  else if(t.isDataTexture||ArrayBuffer.isView(img?.data)){const d=img.data;kind=d instanceof Float32Array?2:1;data=new Uint8Array(d.buffer,d.byteOffset,d.byteLength)}
  else if(w&&h){
   // A canvas is read as it is, any other picture is painted on one first.
   let pen=img.getContext?.('2d');
   if(!pen){const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});pen=c.getContext('2d',{willReadFrequently:true});pen.drawImage(img,0,0)}
   data=new Uint8Array(pen.getImageData(0,0,w,h).data.buffer);kind=1
  }
  out.begin(parts.picture);
  out.int(id,w,h,kind,(t.colorSpace===T.SRGBColorSpace?1:0)|(t.flipY&&!t.isCompressedTexture?2:0)|(t.wrapS===T.RepeatWrapping?4:0)|(t.wrapT===T.RepeatWrapping?8:0)|(t.generateMipmaps||t.mipmaps?.length>1?16:0)|(t.magFilter===T.NearestFilter?32:0));
  out.bytes(data||new Uint8Array(0));out.end();
  return id
 }

 // The words that describe a material. Only a look whose words changed is sent again.
 function describe(m){
  const o={type:m.type,name:m.name||undefined,key:m.userData.unity,side:sides[m.side],blend:m.transparent||m.blending!==T.NormalBlending?blends[m.blending]:'none',
   alpha:m.opacity,cut:m.alphaTest||undefined,write:m.depthWrite,test:m.depthTest,colors:!!m.vertexColors,fog:m.fog,tone:m.toneMapped,color:code(m.color),glow:code(m.emissive),
   glowing:m.emissiveIntensity,rough:m.roughness,metal:m.metalness,shine:m.envMapIntensity,coat:m.clearcoat||undefined,coatRough:m.clearcoat?m.clearcoatRoughness:undefined,
   sheen:m.sheen||undefined,sheenColor:m.sheen?code(m.sheenColor):undefined,glass:m.transmission||undefined,ior:m.transmission?m.ior:undefined,flat:m.flatShading||undefined,size:m.isPointsMaterial?m.size:undefined,
   bump:m.bumpMap?m.bumpScale:undefined,normal:m.normalMap?m.normalScale.toArray():undefined,offset:m.polygonOffset?[m.polygonOffsetFactor,m.polygonOffsetUnits]:undefined};
  if(!m.isShaderMaterial)for(const name of maps){const t=m[name];if(t){t.updateMatrix();o[name]=picture(t);if(name==='map')o.mapAt=[t.offset.x,t.offset.y,t.repeat.x,t.repeat.y,t.rotation]}}
  // Values that a look of its own reads. The words of its shader stay in the browser:
  // Unity knows the look by its name in userData.unity.
  const extra=m.isShaderMaterial?m.uniforms:m.userData.unityValues;
  if(extra&&o.key){o.values={};for(const [k,{value:v}] of Object.entries(extra))if(v?.isTexture){if(!v.isRenderTargetTexture&&!v.isCubeTexture)o.values[k]={picture:picture(v)}}else{const p=plainValue(v);if(p!==undefined)o.values[k]=p}}
  return JSON.stringify(o)
 }
 function look(m){
  let had=looks.get(m.uuid);
  if(had?.turn===turn)return had.id;
  if(!had){looks.set(m.uuid,had={id:next++,words:''});m.addEventListener('dispose',()=>gone(looks,m.uuid))}
  had.turn=turn;const words=describe(m);
  if(words!==had.words){had.words=words;out.begin(parts.look);out.int(had.id);out.string(words);out.end()}
  return had.id
 }

 const stamp=g=>{let s='';for(const [name] of corners){const a=g.attributes[name];if(a)s+=(a.isInterleavedBufferAttribute?a.data.version:a.version)+','}return s+(g.index?.version??'')};
 function shape(g){
  let had=shapes.get(g.uuid);
  if(had?.turn===turn)return had.id;
  const now=stamp(g);if(had&&had.stamp===now){had.turn=turn;return had.id}
  const count=g.attributes.position.count,list=corners.filter(([name])=>g.attributes[name]),index=g.index?.array;
  // Only the places of the corners moved: the rest stays with Unity.
  const same=had&&had.count===count&&had.index===g.index?.version&&had.names===list.join();
  if(!had){had={id:next++};g.addEventListener('dispose',()=>gone(shapes,g.uuid))}
  if(same){
   out.begin(parts.patch);out.int(had.id,count);let bits=0;const changed=list.filter(([name])=>g.attributes[name].version!==had.versions[name]);
   for(const c of changed)bits|=1<<corners.indexOf(c);out.int(bits);for(const [name,n] of changed)out.floats(plain(g.attributes[name],n),count*n);out.end()
  }else{
   let bits=0;for(const c of list)bits|=1<<corners.indexOf(c);
   out.begin(parts.shape);out.int(had.id,count,index?g.index.count:0,bits);
   for(const [name,n] of list)out.floats(plain(g.attributes[name],n),count*n);
   if(index)out.ints(index.length===g.index.count?index:index.subarray(0,g.index.count));
   // Groups split a shape between several materials.
   const groups=g.groups||[];out.int(groups.length);for(const q of groups)out.int(q.start,Math.min(q.count,0xffffffff),q.materialIndex||0);
   out.end()
  }
  shapes.set(g.uuid,Object.assign(had,{turn,stamp:now,count,index:g.index?.version,names:list.join(),versions:Object.fromEntries(list.map(([name])=>[name,g.attributes[name].version]))}));
  return had.id
 }
 function gone(map,key){
  const had=map.get(key);if(!had)return;map.delete(key);if(closed)return;
  out.begin(parts.drop);out.int(had.id);out.end()
 }

 const kinds=o=>o.isSprite?3:o.isPoints?2:o.isLineSegments?4:o.isLine?5:o.isInstancedMesh?1:0;
 const moved=[],shown=[],hidden=[],M=new T.Matrix4();
 function thing(o,order){
  const material=[o.material].flat(),run=o.geometry.drawRange;
  const ids=material.map(look),g=o.isSprite?0:shape(o.geometry);
  let had=things.get(o.uuid);
  const words=[g,ids.join(),o.castShadow,o.receiveShadow,o.renderOrder,run.start,run.count,o.layers.mask].join('|');
  if(!had)things.set(o.uuid,had={id:next++,words:'',at:new Float32Array(16).fill(NaN),live:false});
  if(had.words!==words){
   had.words=words;out.begin(parts.thing);
   out.int(had.id,kinds(o),g,(o.castShadow?1:0)|(o.receiveShadow?2:0),run.start,run.count===Infinity?0xffffffff:run.count);out.num(o.renderOrder);out.int(ids.length,...ids);out.string(o.name||'');out.end()
  }
  if(o.isInstancedMesh){
   const now=o.count+','+o.instanceMatrix.version+','+(o.instanceColor?.version??'');
   if(had.crowd!==now){had.crowd=now;out.begin(parts.crowd);out.int(had.id,o.count,o.instanceColor?1:0);out.floats(o.instanceMatrix.array,o.count*16);if(o.instanceColor)out.floats(o.instanceColor.array,o.count*3);out.end()}
  }
  had.turn=turn;
  const e=o.matrixWorld.elements,at=had.at;
  for(let i=0;i<16;i++)if(at[i]!==Math.fround(e[i])){at.set(e);moved.push(had);break}
  if(!had.live){had.live=true;shown.push(had.id)}
 }

 function lights(scene){
  const list=[];
  scene.traverseVisible(o=>{
   if(!o.isLight||!o.intensity)return;
   const e=o.matrixWorld.elements,l={kind:o.type,color:code(o.color),power:o.intensity,at:[e[12],e[13],e[14]]};
   if(o.target){const t=o.target.matrixWorld.elements;l.to=[t[12],t[13],t[14]]}
   if(o.isHemisphereLight)l.ground=code(o.groundColor);
   if(o.distance!==undefined){l.reach=o.distance;l.decay=o.decay}
   if(o.isSpotLight){l.angle=o.angle;l.soft=o.penumbra}
   if(o.castShadow){const s=o.shadow.camera;l.shadow=[o.shadow.mapSize.x,o.shadow.bias,o.shadow.normalBias,s.left,s.right,s.top,s.bottom,s.near,s.far,o.shadow.radius]}
   list.push(l)
  });
  const f=scene.fog,b=scene.background;
  return JSON.stringify({list,fog:f?{color:code(f.color),near:f.near,far:f.far,density:f.density}:null,back:b?.isColor?code(b):null,around:scene.userData.around,shine:scene.environmentIntensity,tone:api.toneMapping,exposure:api.toneMappingExposure})
 }
 let lit='';
 function render(scene,camera){
  // A picture for the game itself, such as a baked sky, has no place on the screen.
  if(closed||api.target)return;
  turn++;
  if(scene.matrixWorldAutoUpdate!==false)scene.updateMatrixWorld();
  if(!camera.parent)camera.updateMatrixWorld();
  const mask=camera.layers.mask;
  (function walk(o){
   if(!o.visible)return;
   if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&!o.isBatchedMesh&&(o.layers.mask&mask)&&o.material&&(o.isSprite||o.geometry?.attributes.position)){
    o.onBeforeRender?.(api,scene,camera,o.geometry,o.material,null);thing(o)
   }
   for(const c of o.children)walk(c)
  })(scene);
  for(const [key,had] of things)if(had.turn!==turn){
   if(had.live){had.live=false;hidden.push(had.id);had.away=turn}
   // Out of the scene for ten seconds or so: Unity may forget it.
   else if(turn-had.away>600){things.delete(key);out.begin(parts.drop);out.int(had.id);out.end()}
  }
  if(moved.length){out.begin(parts.places);out.int(moved.length);for(const had of moved){out.int(had.id);const a=had.at;out.num(a[0],a[1],a[2],a[4],a[5],a[6],a[8],a[9],a[10],a[12],a[13],a[14])}out.end()}
  if(shown.length||hidden.length){out.begin(parts.shown);out.int(shown.length,...shown,hidden.length,...hidden);out.end()}
  moved.length=shown.length=hidden.length=0;
  const now=lights(scene);if(now!==lit){lit=now;out.begin(parts.lights);out.string(now);out.end()}
  // Where the picture lies on the page, in parts of the page.
  const box=canvas.getBoundingClientRect?.()||{left:0,top:0,width:1,height:1},W=globalThis.innerWidth||1,H=globalThis.innerHeight||1;
  out.begin(parts.frame);out.int(view,turn,camera.isOrthographicCamera?1:0);
  out.num(box.left/W,box.top/H,box.width/W,box.height/H,camera.near,camera.far);
  out.floats(new Float32Array(camera.projectionMatrix.elements));out.floats(new Float32Array(camera.matrixWorld.elements));out.end();
  api.info.render.frame=turn;
  send(out.take())
 }

 const nothing=()=>{},api={
  isUnity:true,cpu:false,domElement:canvas,outputColorSpace:T.SRGBColorSpace,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.08,target:null,
  shadowMap:{enabled:false,type:T.PCFSoftShadowMap,autoUpdate:true,needsUpdate:false},
  capabilities:{isWebGL2:true,maxTextureSize:4096,maxSamples:4,getMaxAnisotropy:()=>4},extensions:{has:()=>false,get:()=>null},
  info:{render:{frame:0,calls:0,triangles:0},memory:{geometries:0,textures:0}},renderLists:{dispose:nothing},
  autoClear:true,sortObjects:true,localClippingEnabled:false,
  // Nothing the game asks of the graphics chip itself is there.
  getContext:()=>({getExtension:()=>null,getParameter:()=>null,isContextLost:()=>false}),
  setSize(w,h){size.set(w,h);viewport.set(0,0,w,h)},setDrawingBufferSize(w,h,r){size.set(w,h);ratio=r},setPixelRatio(r){ratio=r},getPixelRatio:()=>ratio,
  getSize:v=>v.copy(size),getDrawingBufferSize:v=>v.copy(size).multiplyScalar(ratio),
  setViewport(x,y,w,h){if(x.isVector4)viewport.copy(x);else viewport.set(x,y,w,h)},getViewport:v=>v.copy(viewport),
  setScissor:nothing,setScissorTest:nothing,setClearColor:nothing,setClearAlpha:nothing,getClearColor:c=>c.set(0),getClearAlpha:()=>0,clear:nothing,clearDepth:nothing,
  setRenderTarget(t){api.target=t||null},getRenderTarget:()=>api.target,readRenderTargetPixels:nothing,initTexture:nothing,
  compile:nothing,compileAsync:async()=>{},render,setAnimationLoop:nothing,resetState:nothing,
  dispose(){
   if(closed)return;closed=true;out.take();
   const ids=[things,looks,shapes,pictures].flatMap(m=>[...m.values()].map(q=>q.id));
   out.begin(parts.drop);out.int(...ids);out.end();
   // Turn 0 is the end of this view.
   out.begin(parts.frame);out.int(view,0,0);out.end();send(out.take());for(const m of [shapes,looks,pictures,things])m.clear()
  },
  forceContextLoss:nothing
 };
 return api
}

// The app puts this in the page before the game starts. A browser has none.
export const unityPort=()=>{const p=globalThis.anh3Unity;return typeof p?.postMessage==='function'?p:null};
