// Draws nothing by itself. In the Unity app this stands where the WebGL renderer stands in
// the browser: it tells Unity what is in the scene, once, and then only what has changed.
// Unity does the drawing under the transparent page. Read by unity/Assets/Scripts/Bridge.cs.
//
// A message is a run of parts, all little-endian, each a multiple of four bytes:
//   [kind u32][length of the body in bytes u32][body]
import * as T from './three.module.min.js?v=194464d7e1b3';
import {behind} from './unity-page.js?v=194464d7e1b3';

export const parts={shape:1,patch:2,look:3,picture:4,thing:5,places:6,shown:7,crowd:8,lights:9,frame:10,drop:11,backdrop:13};
// A shape carries every list of its corners by name: `position`, `surf`, `beast`. A list
// that has one entry for each copy of the shape, and not for each corner, says so.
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

const hash=s=>{let a=0x811c9dc5,b=5381;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,0x01000193);b=Math.imul(b,33)^c}return (a>>>0).toString(36)+(b>>>0).toString(36)};
const hashes=new Map(),short=s=>{let h=hashes.get(s);if(!h)hashes.set(s,h=hash(s));return h};
// What a material adds to its shader when three.js compiles it. The game keeps the same
// boxes for these values and only changes what is in them.
const extras=new WeakMap(),bare=new T.Material().onBeforeCompile;
function added(m){
 if(m.onBeforeCompile===bare)return null;
 let had=extras.get(m);if(had?.by===m.onBeforeCompile)return had.uniforms;
 const s={uniforms:{},vertexShader:'',fragmentShader:'',defines:{}};
 try{m.onBeforeCompile(s,{isUnity:true})}catch{/* a patch that needs the real shader adds nothing here */}
 extras.set(m,had={by:m.onBeforeCompile,uniforms:s.uniforms});return had.uniforms
}
const crowds=new WeakMap();
// The lights and the fog decide about a shader too.
export function sceneWords(scene,lights){return [lights.dir,lights.dirShadow,lights.point,lights.spot,lights.hemi,scene.fog?scene.fog.isFogExp2?2:1:0,scene.environment?1:0].join()}
// The name of the program that three.js would compile for this thing. unity/tools/shaders.mjs
// asks for the same name while it collects the programs, so Unity knows which one to use.
// What each name stands for, so that Unity finds the nearest one if it does not know it.
export const words=new Map();
const named=new WeakMap();
// The same answer from memory: a material says when its program has to change.
function programFor(m,o,scene){
 const g=o.geometry,c=g?.attributes.color,around=crowds.get(scene)||'';let had=named.get(m);
 if(!had||had.version!==m.version||had.around!==around||had.see!==m.transparent||had.side!==m.side)named.set(m,had={version:m.version,around,see:m.transparent,side:m.side,names:[]});
 const i=(o.isInstancedMesh?o.instanceColor?2:1:0)|(o.isPoints?4:0)|(o.isSkinnedMesh?8:0)|(o.receiveShadow?16:0)|(c?c.itemSize===4?64:32:0)|(g?.attributes.tangent?128:0);
 return had.names[i]??=programOf(m,o,scene)
}
export function programOf(m,o,scene){
 const g=o.geometry,a=g?.attributes||{},own=m.isShaderMaterial||m.isRawShaderMaterial,lit=m.lights||m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshToonMaterial;
 // Lamps and shadows are nothing to a thing that shines by itself.
 const around=lit?crowds.get(scene)||'':m.fog===true&&scene?.fog?'fog':'';
 const flags=[m.type,own?short(m.vertexShader+m.fragmentShader):'',m.defines?JSON.stringify(m.defines):'',m.onBeforeCompile===bare?'':short(m.customProgramCacheKey()),
  o.isInstancedMesh?o.instanceColor?2:1:0,o.isPoints?1:0,o.isSkinnedMesh?1:0,m.vertexColors?a.color?.itemSize===4?2:1:0,!own&&(m.transparent||m.blending!==T.NormalBlending)?1:0,m.side,m.alphaTest>0?1:0,m.flatShading?1:0,m.toneMapped===false?0:1,m.fog===true?1:0,
  lit?o.receiveShadow?2:1:0,m.sizeAttenuation?1:0,m.premultipliedAlpha?1:0,
  maps.map(k=>m[k]?m[k].channel+1:0).join(''),m.clearcoat>0?1:0,m.sheen>0?1:0,m.transmission>0?1:0,a.tangent&&m.normalMap?1:0];
 const key=short(flags.join('|')+'|'+around);words.set(key,flags.join('|'));return key
}
// Counts the lights of a scene before its things are looked at.
export function countLights(scene){
 const n={dir:0,dirShadow:0,point:0,spot:0,hemi:0};
 scene.traverseVisible(o=>{if(!o.isLight)return;if(o.isDirectionalLight){n.dir++;if(o.castShadow)n.dirShadow++}else if(o.isPointLight)n.point++;else if(o.isSpotLight)n.spot++;else if(o.isHemisphereLight)n.hemi++});
 crowds.set(scene,sceneWords(scene,n))
}

export function unityRenderer(canvas,send,{alpha=false}={}){
 const size=new T.Vector2(1,1),viewport=new T.Vector4(0,0,1,1),out=new Message();
 // What Unity already has. Shapes, looks and pictures live as long as the page uses them.
 const shapes=new Map(),looks=new Map(),pictures=new Map(),stages=new Map();
 let turn=0,ratio=1,closed=false;
 // Several views (the lobby, the mirror, the home) may be open: each one has a number.
 const view=++views;let paper=null;

 // A picture that the game draws itself, such as the curtains of the northern light:
 // Unity keeps an empty one and draws into it.
 function canvasOf(t){
  const q=t.image?.width?t.image:t.image?.[0],w=q?.width||1,h=q?.height||1,stamp=w+','+h;let had=pictures.get(t.uuid);
  if(had?.version===stamp)return had.id;
  if(!had){pictures.set(t.uuid,had={id:next++});t.addEventListener('dispose',()=>gone(pictures,t.uuid))}
  had.version=stamp;out.begin(parts.picture);out.int(had.id,w,h,t.isCubeTexture?5:4,marks(t));out.bytes(new Uint8Array(0));out.end();return had.id
 }
 const marks=t=>(t.colorSpace===T.SRGBColorSpace?1:0)|(t.flipY&&!t.isCompressedTexture?2:0)|(t.wrapS===T.RepeatWrapping?4:0)|(t.wrapT===T.RepeatWrapping?8:0)|(t.generateMipmaps||t.mipmaps?.length>1?16:0)|(t.magFilter===T.NearestFilter?32:0);
 function picture(t){
  if(t.isRenderTargetTexture)return canvasOf(t);
  const img=t.image,had=pictures.get(t.uuid);
  if(had&&had.version===t.version)return had.id;
  const id=had?.id??next++;if(!had)t.addEventListener('dispose',()=>gone(pictures,t.uuid));
  pictures.set(t.uuid,{id,version:t.version});
  let w=img?.width||0,h=img?.height||0,data=null,kind=0;
  if(t.isCompressedTexture){const m=t.mipmaps[0];w=m.width;h=m.height;data=new Uint8Array(m.data.buffer,m.data.byteOffset,m.data.byteLength);kind=t.format}
  else if(t.isDataTexture||ArrayBuffer.isView(img?.data)){const d=img.data;kind=d instanceof Float32Array?2:d instanceof Uint16Array?3:1;data=new Uint8Array(d.buffer,d.byteOffset,d.byteLength)}
  else if(w&&h){
   // A canvas is read as it is, any other picture is painted on one first.
   let pen=img.getContext?.('2d');
   if(!pen){const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});pen=c.getContext('2d',{willReadFrequently:true});pen.drawImage(img,0,0)}
   data=new Uint8Array(pen.getImageData(0,0,w,h).data.buffer);kind=1
  }
  out.begin(parts.picture);
  out.int(id,w,h,kind,marks(t));
  out.bytes(data||new Uint8Array(0));out.end();
  return id
 }

 // What the three.js shader would read of a material, by the names it reads them under.
 function values(m,scene){
  const v={opacity:m.opacity};
  if(m.isShaderMaterial)Object.assign(v,raw(m.uniforms));
  else{
   if(m.color)v.diffuse=code(m.color);
   if(m.emissive)v.emissive=code(m.emissive).map(x=>x*(m.emissiveIntensity??1));
   for(const name of ['roughness','metalness','reflectivity','clearcoat','clearcoatRoughness','ior','transmission','thickness','bumpScale','aoMapIntensity','alphaTest','size','rotation'])if(typeof m[name]==='number')v[name]=m[name];
   if(m.specular)v.specular=code(m.specular);
   if(m.isMeshPhongMaterial)v.shininess=Math.max(m.shininess,1e-4);
   if(m.isMeshStandardMaterial&&(m.envMap||scene.environment))v.envMapIntensity=m.envMapIntensity;
   if(m.isMeshStandardMaterial&&scene.environment)v.envMap={picture:picture(scene.environment)};
   if(m.isMeshPhysicalMaterial){v.sheenColor=code(m.sheenColor).map(x=>x*m.sheen);v.sheenRoughness=m.sheenRoughness;v.specularIntensity=m.specularIntensity;v.specularColor=code(m.specularColor)}
   if(m.normalMap)v.normalScale=m.normalScale.toArray();
   for(const name of maps){const t=m[name];if(t){if(t.matrixAutoUpdate)t.updateMatrix();v[name]={picture:picture(t)};v[name+'Transform']=[...t.matrix.elements]}}
   Object.assign(v,raw(added(m)))
  }
  return v
 }
 function raw(uniforms){
  const v={};
  for(const [k,u] of Object.entries(uniforms||{})){const x=u?.value;if(x?.isTexture){if(!x.isCubeTexture||x.isRenderTargetTexture)v[k]={picture:picture(x)}}else{const q=plainValue(x);if(q!==undefined)v[k]=q}}
  return v
 }
 function look(m,o,scene){
  const key=programFor(m,o,scene),row=m.uuid+key+(o.isSkinnedMesh?o.uuid:'');let had=looks.get(row);
  if(had?.turn===turn)return had.id;
  const fresh=!had;if(fresh){looks.set(row,had={id:next++,sent:{},head:''});m.addEventListener('dispose',()=>gone(looks,row))}
  had.turn=turn;
  const head=JSON.stringify({shader:key,words:words.get(key),type:m.type,name:m.name||undefined,side:sides[m.side],blend:m.transparent||m.blending!==T.NormalBlending?blends[m.blending]:'none',src:m.blending===T.CustomBlending?m.blendSrc:undefined,dst:m.blending===T.CustomBlending?m.blendDst:undefined,early:m.premultipliedAlpha||undefined,
   see:!!m.transparent,write:m.depthWrite,test:m.depthTest,ink:m.colorWrite,offset:m.polygonOffset?[m.polygonOffsetFactor,m.polygonOffsetUnits]:undefined});
  const now=values(m,scene),some={};
  if(o.isSprite)now.center=o.center.toArray();
  if(o.isSkinnedMesh){const k=o.skeleton;if(!k.boneTexture)k.computeBoneTexture();k.update();Object.assign(now,{boneTexture:{picture:picture(k.boneTexture)},bindMatrix:[...o.bindMatrix.elements],bindMatrixInverse:[...o.bindMatrixInverse.elements]})}let n=0;
  for(const k in now){const w=JSON.stringify(now[k]);if(had.sent[k]!==w){had.sent[k]=w;some[k]=now[k];n++}}
  if(n||head!==had.head){
   out.begin(parts.look);out.int(had.id);out.string('{"head":'+(head!==had.head?head:'null')+',"values":'+JSON.stringify(some)+'}');out.end();had.head=head
  }
  return had.id
 }

 const versionOf=a=>a.isInterleavedBufferAttribute?a.data.version:a.version;
 const lists=g=>Object.keys(g.attributes).filter(k=>!k.startsWith('morph')&&k!=='batchId').sort();
 const tell=(g,names)=>{out.int(names.length);for(const name of names){const a=g.attributes[name],n=a.itemSize;out.string(name);out.int(n,a.isInstancedBufferAttribute?1:0,a.count);out.floats(plain(a,n),a.count*n)}};
 function shape(g){
  let had=shapes.get(g.uuid);
  if(had?.turn===turn)return had.id;
  const names=lists(g),versions=names.map(k=>versionOf(g.attributes[k])),stamp=versions.join()+'|'+(g.index?.version??'')+'|'+names.join();
  if(had&&had.stamp===stamp){had.turn=turn;return had.id}
  const count=g.attributes.position.count,index=g.index?.array,body=count+'|'+(g.index?.version??'')+'|'+names.join();
  if(!had){had={id:next++};g.addEventListener('dispose',()=>gone(shapes,g.uuid))}
  if(had.body===body){
   // Only some lists changed: the rest and the triangles stay with Unity.
   out.begin(parts.patch);out.int(had.id);tell(g,names.filter((k,i)=>versions[i]!==had.versions[i]));out.end()
  }else{
   out.begin(parts.shape);out.int(had.id,count,index?g.index.count:0);tell(g,names);
   if(index)out.ints(index.length===g.index.count?index:index.subarray(0,g.index.count));
   // Groups split a shape between several materials.
   const groups=g.groups||[];out.int(groups.length);for(const q of groups)out.int(q.start,Math.min(q.count,0xffffffff),q.materialIndex||0);
   out.end()
  }
  shapes.set(g.uuid,Object.assign(had,{turn,stamp,body,versions}));
  return had.id
 }
 function gone(map,key){
  const had=map.get(key);if(!had)return;map.delete(key);if(closed)return;
  out.begin(parts.drop);out.int(had.id);out.end()
 }

 const kinds=o=>o.isSprite?3:o.isPoints?2:o.isLineSegments?4:o.isLine?5:o.isInstancedMesh?1:0;
 const moved=[],shown=[],hidden=[],M=new T.Matrix4();
 function thing(o,scene,things){
  const material=[o.material].flat(),run=o.geometry.drawRange;
  const ids=material.map(m=>look(m,o,scene)),g=shape(o.geometry),copies=o.geometry.isInstancedBufferGeometry?Math.min(o.geometry.instanceCount,o.geometry._maxInstanceCount??Infinity):0;
  let had=things.get(o.uuid);
  const words=[g,ids.join(),o.castShadow,o.receiveShadow,o.renderOrder,run.start,run.count,copies].join('|');
  if(!had)things.set(o.uuid,had={id:next++,words:'',at:new Float32Array(16).fill(NaN),live:false});
  if(had.words!==words){
   had.words=words;out.begin(parts.thing);
   out.int(had.id,kinds(o),g,(o.castShadow?1:0)|(o.receiveShadow?2:0)|(o.frustumCulled&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!copies?4:0),run.start,run.count===Infinity?0xffffffff:run.count,copies===Infinity?0xffffffff:copies);out.num(o.renderOrder);out.int(ids.length,...ids);out.string(o.name||'');out.end()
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
   if(o.castShadow){const s=o.shadow.camera;o.shadow.updateMatrices(o);l.shadow=[o.shadow.mapSize.x,o.shadow.bias,o.shadow.normalBias,o.shadow.radius];l.see=[...M.multiplyMatrices(s.projectionMatrix,s.matrixWorldInverse).elements]}
   list.push(l)
  });
  const f=scene.fog,b=scene.background;
  return JSON.stringify({list,fog:f?{color:code(f.color),near:f.near,far:f.far,density:f.density}:null,back:b?.isColor?code(b):b?.isTexture?{picture:picture(b)}:null,tone:api.toneMapping,exposure:api.toneMappingExposure})
 }
 // Every scene keeps its own lights and its own list of things.
 const stageOf=scene=>{let s=stages.get(scene.uuid);if(!s)stages.set(scene.uuid,s={id:next++,things:new Map(),lit:'',turn:0});return s};
 function render(scene,camera){
  if(closed)return;
  const stage=stageOf(scene),{things}=stage,into=api.target?canvasOf(api.target.texture):0,side=api.side;
  stage.turn=++turn;
  if(scene.matrixWorldAutoUpdate!==false)scene.updateMatrixWorld();
  if(!camera.parent)camera.updateMatrixWorld();
  countLights(scene);const mask=camera.layers.mask;
  (function walk(o){
   if(!o.visible)return;
   if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&!o.isBatchedMesh&&(o.layers.mask&mask)&&o.material&&(o.isSprite||o.geometry?.attributes.position)){
    o.onBeforeRender?.(api,scene,camera,o.geometry,o.material,null);thing(o,scene,things)
   }
   for(const c of o.children)walk(c)
  })(scene);
  for(const [key,had] of things)if(had.turn!==turn){
   if(had.live){had.live=false;hidden.push(had.id);had.away=turn}
   // Out of the scene for ten seconds or so: Unity may forget it.
   else if(turn-had.away>600){things.delete(key);out.begin(parts.drop);out.int(had.id);out.end()}
  }
  if(moved.length){out.begin(parts.places);out.int(moved.length);for(const had of moved){out.int(had.id);const a=had.at;out.num(a[0],a[1],a[2],a[4],a[5],a[6],a[8],a[9],a[10],a[12],a[13],a[14])}out.end()}
  if(shown.length||hidden.length){out.begin(parts.shown);out.int(stage.id,shown.length,...shown,hidden.length,...hidden);out.end()}
  moved.length=shown.length=hidden.length=0;
  const now=lights(scene);if(now!==stage.lit){stage.lit=now;out.begin(parts.lights);out.int(stage.id);out.string(now);out.end()}
  // Where the picture lies on the page, in parts of the page.
  const box=canvas.getBoundingClientRect?.()||{left:0,top:0,width:1,height:1},W=globalThis.innerWidth||1,H=globalThis.innerHeight||1;
  out.begin(parts.frame);const map=api.shadowMap,shade=map.enabled&&(map.autoUpdate||map.needsUpdate);if(!into)map.needsUpdate=false;
  out.int(view,turn,(camera.isOrthographicCamera?1:0)|(shade&&!into?2:0)|(map.enabled?4:0)|(alpha?8:0),stage.id,into,side,into?api.target.width:Math.round(size.x*ratio),into?api.target.height:Math.round(size.y*ratio));
  out.num(box.left/W,box.top/H,box.width/W,box.height/H,camera.near,camera.far);
  out.floats(new Float32Array(camera.projectionMatrix.elements));out.floats(new Float32Array(camera.matrixWorld.elements));out.end();
  if(!into&&canvas.isConnected){
   paper??=behind(canvas,alpha);
   // What the page has painted behind this view goes to Unity, as the page is clear there.
   paper.look(turn,picture2d=>{const t=paper.texture??=new T.CanvasTexture(picture2d);t.image=picture2d;t.generateMipmaps=false;t.needsUpdate=true;const id=picture(t);out.begin(parts.backdrop);out.int(view,id);out.end()})
  }
  api.info.render.frame=turn;
  send(out.take())
 }

 // The game reads the size of a picture from its canvas.
 const fit=()=>{canvas.width=Math.floor(size.x*ratio);canvas.height=Math.floor(size.y*ratio)};
 const nothing=()=>{},api={
  isUnity:true,cpu:false,domElement:canvas,outputColorSpace:T.SRGBColorSpace,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.08,target:null,side:0,
  shadowMap:{enabled:false,type:T.PCFSoftShadowMap,autoUpdate:true,needsUpdate:false},
  capabilities:{isWebGL2:true,maxTextureSize:4096,maxSamples:4,getMaxAnisotropy:()=>4},extensions:{has:()=>false,get:()=>null},
  info:{render:{frame:0,calls:0,triangles:0},memory:{geometries:0,textures:0}},renderLists:{dispose:nothing},
  autoClear:true,sortObjects:true,localClippingEnabled:false,
  // Nothing the game asks of the graphics chip itself is there.
  getContext:()=>({getExtension:()=>null,getParameter:()=>null,isContextLost:()=>false}),
  setSize(w,h){size.set(w,h);viewport.set(0,0,w,h);fit()},setDrawingBufferSize(w,h,r){size.set(w,h);ratio=r;fit()},setPixelRatio(r){ratio=r},getPixelRatio:()=>ratio,
  getSize:v=>v.copy(size),getDrawingBufferSize:v=>v.copy(size).multiplyScalar(ratio),
  setViewport(x,y,w,h){if(x.isVector4)viewport.copy(x);else viewport.set(x,y,w,h)},getViewport:v=>v.copy(viewport),
  setScissor:nothing,setScissorTest:nothing,setClearColor:nothing,setClearAlpha:nothing,getClearColor:c=>c.set(0),getClearAlpha:()=>0,clear:nothing,clearDepth:nothing,
  setRenderTarget(t,side=0){api.target=t||null;api.side=side},getRenderTarget:()=>api.target,readRenderTargetPixels:nothing,initTexture:nothing,
  compile:nothing,compileAsync:async()=>{},render,setAnimationLoop:nothing,resetState:nothing,
  dispose(){
   if(closed)return;closed=true;out.take();paper?.end();
   const ids=[...[...stages.values()].map(s=>s.things),looks,shapes,pictures,stages].flatMap(m=>[...m.values()].map(q=>q.id));
   out.begin(parts.drop);out.int(...ids);out.end();
   // Turn 0 is the end of this view.
   out.begin(parts.frame);out.int(view,0,0,0,0,0,0,0);out.end();send(out.take());for(const m of [shapes,looks,pictures,stages])m.clear()
  },
  forceContextLoss:nothing
 };
 return api
}

// The app puts this in the page before the game starts. A browser has none.
export const unityPort=()=>{const p=globalThis.anh3Unity;return typeof p?.postMessage==='function'?p:null};

// A picture for the page itself, such as a photo or a card in the shop, is drawn by the page.
// `like` is the renderer that stands for Unity. Call dispose() on the answer when it is used.
export function printer(like,canvas,w,h){
 const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true,preserveDrawingBuffer:true}),map=r.shadowMap;
 r.toneMapping=like.toneMapping;r.toneMappingExposure=like.toneMappingExposure;map.enabled=like.shadowMap.enabled;map.type=like.shadowMap.type;r.setSize(w,h,false);
 return {render:(scene,camera)=>r.render(scene,camera),dispose(){r.dispose();r.forceContextLoss()}}
}

// Lets the graphics chip of the page make one picture, `make(renderer)`, and hands it over
// as plain numbers: what shiny things reflect is blurred by three.js itself.
export function baked(make){
 const r=new T.WebGLRenderer({canvas:document.createElement('canvas')});
 try{
  const target=make(r),{width,height}=target,list=new Uint16Array(width*height*4);
  r.readRenderTargetPixels(target,0,0,width,height,list);target.dispose();
  const texture=new T.DataTexture(list,width,height,T.RGBAFormat,T.HalfFloatType,T.CubeUVReflectionMapping,T.ClampToEdgeWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter);
  texture.needsUpdate=true;return {texture,dispose(){texture.dispose()}}
 }finally{r.dispose();r.forceContextLoss()}
}
