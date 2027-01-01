// Draws nothing by itself. In the Unity app this stands where the WebGL renderer stands in
// the browser: it tells Unity what is in the scene, once, and then only what has changed.
// Unity does the drawing, see unity/Assets/Game/Painter.cs. Where a view lies on the screen it
// learns from the page of the app: `canvas.view` is the number of the view that is drawn there.
//
// A message is a run of parts, all little-endian, each a multiple of four bytes:
//   [kind u32][length of the body in bytes u32][body]
import * as T from './three.module.min.js';

export const parts={shape:1,patch:2,look:3,picture:4,thing:5,places:6,shown:7,crowd:8,lights:9,frame:10,drop:11,word:16,rows:17,store:18,piece:19,runs:20,kit:21,mood:22,beast:24,pack:25};
// The language above. An app that speaks an older one is left alone: the page then draws by
// itself, as in a browser. Goes up, here and in unity/Assets/Game/App.cs, when an old app would
// no longer understand what is said.
export const language=2;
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
 // A home that opens needs a hundred megabytes for a moment: they are given back at once.
 take(){const out=this.buffer.slice(0,this.at);this.at=0;if(this.buffer.byteLength>1e6){this.buffer=new ArrayBuffer(65536);this.views()}return out}
}
// So much is said in one go. More would only lie around twice until Unity has read it.
const breath=4e6;

// A corner list as plain floats, whatever the model keeps it in.
function plain(a,size){
 if(a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute&&a.itemSize===size)return a.array;
 const out=new Float32Array(a.count*size),get=[a.getX,a.getY,a.getZ,a.getW];
 for(let i=0;i<a.count;i++)for(let k=0;k<size;k++)out[i*size+k]=k<a.itemSize?get[k].call(a,i):k===3?1:0;
 return out
}
const blends={[T.NoBlending]:'none',[T.NormalBlending]:'over',[T.AdditiveBlending]:'add',[T.SubtractiveBlending]:'sub',[T.MultiplyBlending]:'times',[T.CustomBlending]:'own'};
const sides={[T.FrontSide]:'front',[T.BackSide]:'back',[T.DoubleSide]:'both'};
const maps=['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','aoMap','bumpMap'];
// Puts a value of a shader down in `S` as plain numbers and says how many there are. None if
// Unity has no use for it. `wide`: a list of vectors, each with so many numbers.
let S=new Float32Array(256),wide=0;
function numbers(x){
 wide=0;
 if(typeof x==='number'){S[0]=x;return 1}
 if(typeof x==='boolean'){S[0]=x?1:0;return 1}
 if(!x)return 0;
 if(x.isColor){S[0]=x.r;S[1]=x.g;S[2]=x.b;return 3}
 if(x.isVector3){S[0]=x.x;S[1]=x.y;S[2]=x.z;return 3}
 if(x.isVector2){S[0]=x.x;S[1]=x.y;return 2}
 if(x.isVector4){S[0]=x.x;S[1]=x.y;S[2]=x.z;S[3]=x.w;return 4}
 if(x.isMatrix4||x.isMatrix3){S.set(x.elements);return x.elements.length}
 if(ArrayBuffer.isView(x)||Array.isArray(x)){
  if(!x.length)return 0;
  if(typeof x[0]!=='object'){if(x.length>S.length)S=new Float32Array(x.length*2);S.set(x);return x.length}
  const one=x[0]?.toArray?.().length||0;if(!one)return 0;if(one*x.length>S.length)S=new Float32Array(one*x.length*2);
  for(let i=0;i<x.length;i++)x[i].toArray(S,i*one);wide=one;return one*x.length
 }
 return typeof x.toArray==='function'?numbers(x.toArray()):0
}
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
 const i=(o.isInstancedMesh?o.instanceColor?2:1:0)|(o.isPoints?4:0)|(o.isSkinnedMesh?8:0)|(o.receiveShadow?16:0)|(c?c.itemSize===4?64:32:0)|(g?.attributes.tangent?128:0)|(o.isBatchedMesh?256:0);
 return had.names[i]??=programOf(m,o,scene)
}
export function programOf(m,o,scene){
 const g=o.geometry,a=g?.attributes||{},own=m.isShaderMaterial||m.isRawShaderMaterial,lit=m.lights||m.isMeshStandardMaterial||m.isMeshPhongMaterial||m.isMeshLambertMaterial||m.isMeshToonMaterial;
 // Lamps and shadows are nothing to a thing that shines by itself.
 const around=lit?crowds.get(scene)||'':m.fog===true&&scene?.fog?'fog':'';
 const flags=[m.type,own?short(m.vertexShader+m.fragmentShader):'',m.defines?JSON.stringify(m.defines):'',m.onBeforeCompile===bare?'':short(m.customProgramCacheKey()),
  o.isInstancedMesh?o.instanceColor?2:1:o.isBatchedMesh?3:0,o.isPoints?1:0,o.isSkinnedMesh?1:0,m.vertexColors?a.color?.itemSize===4?2:1:0,!own&&(m.transparent||m.blending!==T.NormalBlending)?1:0,m.side,m.alphaTest>0?1:0,m.flatShading?1:0,m.toneMapped===false?0:1,m.fog===true?1:0,
  lit?o.receiveShadow?2:1:0,m.sizeAttenuation?1:0,m.premultipliedAlpha?1:0,
  maps.map(k=>m[k]?m[k].channel+1:0).join(''),m.clearcoat>0?1:0,m.sheen>0?1:0,m.transmission>0?1:0,a.tangent&&m.normalMap?1:0];
 const key=short(flags.join('|')+'|'+around);words.set(key,flags.join('|'));return key
}
// Counts the lights of a scene before its things are looked at.
export function countLights(scene,list){
 const n={dir:0,dirShadow:0,point:0,spot:0,hemi:0};
 if(!list){list=[];scene.traverseVisible(o=>{if(o.isLight)list.push(o)})}
 for(const o of list){if(o.kit)continue;if(o.isDirectionalLight){n.dir++;if(o.castShadow)n.dirShadow++}else if(o.isPointLight)n.point++;else if(o.isSpotLight)n.spot++;else if(o.isHemisphereLight)n.hemi++}
 crowds.set(scene,sceneWords(scene,n))
}

export function unityRenderer(canvas,send,{alpha=false,smooth=true,more=1,glow=0,rich=0,lend=null,behind=null}={}){
 const size=new T.Vector2(1,1),viewport=new T.Vector4(0,0,1,1),out=new Message();
 // What Unity already has. Shapes, looks and pictures live as long as the page uses them.
 const shapes=new Map(),looks=new Set(),pictures=new Map(),stages=new Map(),stores=new Set(),said=new Map();
 let turn=0,count=0,ratio=1,closed=false,paper=false;
 // Several views (the lobby, the mirror, the home) may be open: each one has a number.
 const view=++views;let photo=0;canvas.view=view;
 const pause=()=>{if(out.at>breath)send(out.take())};
 const drop=id=>{if(!closed){out.begin(parts.drop);out.int(id);out.end()}};
 // Names are said once and then go by their number.
 function word(name){let id=said.get(name);if(!id){said.set(name,id=next++);out.begin(parts.word);out.int(id);out.string(name);out.end()}return id}

 // ---- Pictures -----------------------------------------------------------------------------
 const marks=t=>(t.colorSpace===T.SRGBColorSpace?1:0)|(t.flipY&&!t.isCompressedTexture?2:0)|(t.wrapS===T.RepeatWrapping?4:0)|(t.wrapT===T.RepeatWrapping?8:0)|(t.generateMipmaps||t.mipmaps?.length>1?16:0)|(t.magFilter===T.NearestFilter?32:0);
 // Textures that show the same picture in the same way are one to Unity: every planet looks
 // at another corner of one large picture.
 const users=new WeakMap();
 function pictureOf(t,key){
  let had=pictures.get(key);if(!had)pictures.set(key,had={id:next++,key,version:null,of:null,uses:new Set(),last:null});
  const was=users.get(t);if(was?.had===had){was.seen=t.version;return had}
  if(was)leave(t,was.had);else t.addEventListener('dispose',left);
  users.set(t,{had,seen:t.version});had.uses.add(t.uuid);return had
 }
 function leave(t,had){had.uses.delete(t.uuid);if(!had.uses.size&&pictures.get(had.key)===had){pictures.delete(had.key);drop(had.id)}}
 function left({target:t}){t.removeEventListener('dispose',left);const was=users.get(t);if(was){users.delete(t);leave(t,was.had)}}
 // A picture that the game draws itself, such as the curtains of the northern light:
 // Unity keeps an empty one and draws into it.
 const targets=new WeakSet();
 function canvasOf(t,target){
  // Three.js tells of the end of a target, not of the picture in it.
  if(target&&!targets.has(target)){targets.add(target);const gone=()=>{target.removeEventListener('dispose',gone);targets.delete(target);t.dispose()};target.addEventListener('dispose',gone)}
  const q=t.image?.width?t.image:t.image?.[0],w=q?.width||1,h=q?.height||1,stamp=w+','+h,had=pictureOf(t,t.uuid);
  if(had.version===stamp)return had.id;
  had.version=stamp;out.begin(parts.picture);out.int(had.id,w,h,t.isCubeTexture?5:4,marks(t)|(target?.depthBuffer?128:0));out.bytes(new Uint8Array(0));out.end();return had.id
 }
 function picture(t){
  if(t.isRenderTargetTexture)return canvasOf(t);
  const {source}=t,{version}=source,user=users.get(t);
  if(user?.seen===t.version&&user.had.version===version&&user.had.of===source)return user.had.id;
  const kinds=marks(t),had=pictureOf(t,source.uuid+'/'+kinds);if(had.version===version&&had.of===source)return had.id;
  had.version=version;had.of=source;
  const img=t.image;let w=img?.width||0,h=img?.height||0,data=null,kind=0,still=0;
  if(t.isCompressedTexture){const m=t.mipmaps[0];w=m.width;h=m.height;data=new Uint8Array(m.data.buffer,m.data.byteOffset,m.data.byteLength);kind=t.format}
  else if(t.isDataTexture||ArrayBuffer.isView(img?.data)){
   const d=img.data;kind=d instanceof Float32Array?2:d instanceof Uint16Array?3:1;data=new Uint8Array(d.buffer,d.byteOffset,d.byteLength);
   // Places and bones change a few at a time.
   if(kind===2&&d.length<=262144&&!t.isData3DTexture){if(had.last?.length===d.length&&had.w===w&&had.h===h){rows(had,d,w,h);return had.id}had.last=d.slice();had.w=w;had.h=h}
  }else if(w&&h){
   // A canvas is read as it is, any other picture is painted on one first.
   let pen=img.getContext?.('2d');
   if(!pen){still=64;const c=typeof OffscreenCanvas==='function'?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});pen=c.getContext('2d',{willReadFrequently:true});pen.drawImage(img,0,0)}
   // Inside the app the dots go to Unity by themselves. Reading them here would hold the game until the painter is done.
   const lent=lend?.(pen.canvas)||0;
   if(lent){data=new Uint8Array(Int32Array.of(lent).buffer);kind=6}
   else{data=new Uint8Array(pen.getImageData(0,0,w,h).data.buffer);kind=1}
  }
  out.begin(parts.picture);out.int(had.id,w,h,kind,kinds|still);out.bytes(data||new Uint8Array(0));out.end();return had.id
 }
 function rows(had,d,w,h){
  const {last}=had,one=d.length/h;let from=-1,to=-1;
  for(let y=0;y<h;y++){const at=y*one;for(let i=at;i<at+one;i++)if(last[i]!==d[i]){if(from<0)from=y;to=y;break}}
  if(from<0)return;
  const part=d.subarray(from*one,(to+1)*one);last.set(part,from*one);out.begin(parts.rows);out.int(had.id,from,to-from+1,one);out.floats(part);out.end()
 }

 // ---- Looks --------------------------------------------------------------------------------
 // Every value is compared with what was said last, number by number and without a word of
 // text: a home has hundreds of looks and this happens in every picture.
 let mine=null;const news=[];
 function tell(name,n){
  if(!n)return;
  const was=mine.sent.get(name);
  if(was?.length===n&&was.wide===wide){let i=0;while(i<n&&(was[i]===S[i]||S[i]!==S[i]&&was[i]!==was[i]))i++;if(i===n)return;for(;i<n;i++)was[i]=S[i]}
  else{const list=S.slice(0,n);list.wide=wide;mine.sent.set(name,list)}
  news.push(name);word(name)
 }
 const say=(name,x)=>tell(name,numbers(x)),inks=(name,c,k)=>{S[0]=c.r*k;S[1]=c.g*k;S[2]=c.b*k;wide=0;tell(name,3)};
 function show(name,t){const id=picture(t);if(mine.sent.get(name)!==id){mine.sent.set(name,id);news.push(name);word(name)}}
 const usual=['roughness','metalness','reflectivity','clearcoat','clearcoatRoughness','ior','transmission','thickness','bumpScale','aoMapIntensity','alphaTest','size','rotation'];
 const turned=Object.fromEntries(maps.map(k=>[k,k+'Transform']));
 function raw(uniforms){for(const k in uniforms){const x=uniforms[k]?.value;if(x?.isTexture){if(!x.isCubeTexture||x.isRenderTargetTexture)show(k,x)}else say(k,x)}}
 // What the three.js shader would read of a material, by the names it reads them under.
 function values(m,scene){
  say('opacity',m.opacity);
  if(m.isShaderMaterial)return raw(m.uniforms);
  if(m.color)say('diffuse',m.color);
  if(m.emissive)inks('emissive',m.emissive,m.emissiveIntensity??1);
  for(const name of usual)if(typeof m[name]==='number')say(name,m[name]);
  if(m.specular)say('specular',m.specular);
  if(m.isMeshPhongMaterial)say('shininess',Math.max(m.shininess,1e-4));
  if(m.isMeshStandardMaterial&&(m.envMap||scene.environment))say('envMapIntensity',m.envMapIntensity);
  if(m.isMeshStandardMaterial&&scene.environment)show('envMap',scene.environment);
  if(m.isMeshPhysicalMaterial){inks('sheenColor',m.sheenColor,m.sheen);say('sheenRoughness',m.sheenRoughness);say('specularIntensity',m.specularIntensity);say('specularColor',m.specularColor)}
  if(m.normalMap)say('normalScale',m.normalScale);
  for(const name of maps){const t=m[name];if(t){if(t.matrixAutoUpdate)t.updateMatrix();show(name,t);say(turned[name],t.matrix)}}
  const more=added(m);if(more)raw(more)
 }
 const rowsOf=new WeakMap();
 function look(m,o,scene){
  const key=programFor(m,o,scene),row=o.isSkinnedMesh?key+o.uuid:o.isBatchedMesh?key+o.geometry.uuid:key;
  let all=rowsOf.get(m);if(!all)rowsOf.set(m,all=new Map());let had=all.get(row);
  if(had?.turn===turn)return had.id;
  if(!had){all.set(row,had={id:next++,turn:0,sent:new Map(),head:[]});looks.add(had);const gone=()=>{m.removeEventListener('dispose',gone);all.delete(row);if(looks.delete(had))drop(had.id)};m.addEventListener('dispose',gone);if(o.isBatchedMesh)o.geometry.addEventListener('dispose',gone)}
  had.turn=turn;
  const blended=m.transparent||m.blending!==T.NormalBlending,own=m.blending===T.CustomBlending,push=m.polygonOffset,h=had.head;
  const fresh=h[0]!==key||h[1]!==m.side||h[2]!==(blended?m.blending:-1)||h[3]!==(own?m.blendSrc:0)||h[4]!==(own?m.blendDst:0)||h[5]!==m.premultipliedAlpha||h[6]!==m.transparent||h[7]!==m.depthWrite||h[8]!==m.depthTest||h[9]!==m.colorWrite||h[10]!==(push?m.polygonOffsetFactor:0)||h[11]!==(push?m.polygonOffsetUnits:0);
  mine=had;news.length=0;values(m,scene);
  if(o.isSprite)say('center',o.center);
  if(o.isBatchedMesh)show('batchingTexture',o._matricesTexture);
  if(o.isSkinnedMesh){const k=o.skeleton;if(!k.boneTexture)k.computeBoneTexture();k.update();show('boneTexture',k.boneTexture);say('bindMatrix',o.bindMatrix);say('bindMatrixInverse',o.bindMatrixInverse)}
  if(!fresh&&!news.length)return had.id;
  let head='';
  if(fresh){
   had.head=[key,m.side,blended?m.blending:-1,own?m.blendSrc:0,own?m.blendDst:0,m.premultipliedAlpha,m.transparent,m.depthWrite,m.depthTest,m.colorWrite,push?m.polygonOffsetFactor:0,push?m.polygonOffsetUnits:0];
   head=JSON.stringify({shader:key,words:words.get(key),type:m.type,name:m.name||undefined,side:sides[m.side],blend:blended?blends[m.blending]:'none',src:own?m.blendSrc:undefined,dst:own?m.blendDst:undefined,early:m.premultipliedAlpha||undefined,
    see:!!m.transparent,write:m.depthWrite,test:m.depthTest,ink:m.colorWrite,offset:push?[m.polygonOffsetFactor,m.polygonOffsetUnits]:undefined})
  }
  out.begin(parts.look);out.int(had.id);out.string(head);out.int(news.length);
  // A picture goes by its number: no list has -1 entries.
  for(const name of news){const x=had.sent.get(name);out.int(said.get(name));if(typeof x==='number')out.int(0xffffffff,x);else{out.int(x.length,x.wide);out.floats(x)}}
  out.end();return had.id
 }

 // ---- Shapes -------------------------------------------------------------------------------
 const versionOf=a=>a.isInterleavedBufferAttribute?a.data.version:a.version,counts=k=>!k.startsWith('morph')&&k!=='batchId';
 const list=(g,names)=>{out.int(names.length);for(const name of names){const a=g.attributes[name],n=a.itemSize;out.string(name);out.int(n,a.isInstancedBufferAttribute?1:0,a.count);out.floats(plain(a,n),a.count*n)}};
 function shape(g){
  let had=shapes.get(g);
  if(had?.turn===turn)return had.id;
  const {attributes,index}=g;let same=!!had&&had.index===index&&had.order===(index?.version??0),all=!same,n=0;
  if(had)for(const k in attributes){if(!counts(k))continue;if(had.names[n]!==k){same=false;all=true;break}const a=attributes[k];if(had.lists[n]!==a||had.versions[n]!==versionOf(a))same=false;n++}
  if(had&&n!==had.names.length&&!all){same=false;all=true}
  if(same){had.turn=turn;return had.id}
  const names=Object.keys(attributes).filter(counts),lists=names.map(k=>attributes[k]),versions=lists.map(versionOf);
  if(!had){had={id:next++};shapes.set(g,had);const gone=()=>{g.removeEventListener('dispose',gone);if(shapes.get(g)===had){shapes.delete(g);drop(had.id)}};g.addEventListener('dispose',gone)}
  if(!all&&lists.every((a,i)=>a.count===had.lists[i].count&&a.itemSize===had.lists[i].itemSize)){
   // Only some lists changed: the rest and the triangles stay with Unity.
   out.begin(parts.patch);out.int(had.id);list(g,names.filter((k,i)=>lists[i]!==had.lists[i]||versions[i]!==had.versions[i]));out.end()
  }else{
   const order=index?.array;out.begin(parts.shape);out.int(had.id,attributes.position.count,order?index.count:0);list(g,names);
   if(order)out.ints(order.length===index.count?order:order.subarray(0,index.count));
   // Groups split a shape between several materials.
   const groups=g.groups||[];out.int(groups.length);for(const q of groups)out.int(q.start,Math.min(q.count,0xffffffff),q.materialIndex||0);
   out.end()
  }
  Object.assign(had,{turn,index,order:index?.version??0,names,lists,versions});return had.id
 }

 // ---- Things -------------------------------------------------------------------------------
 const kinds=o=>o.isSprite?3:o.isPoints?2:o.isLineSegments?4:o.isLine?5:o.isInstancedMesh?1:o.isBatchedMesh?6:0;
 const M=new T.Matrix4();
 // The furniture of nest-batch.js: which runs of its large shape are seen, and which cast
 // the shadows that stand still and those that move.
 let R=new Uint32Array(256);
 function runs(o,had){
  let n=3;for(const [i,q] of [o.seen,o.still,o.live].entries()){R[i]=q?.n||0;if(n+R[i]*2>R.length){const old=R;R=new Uint32Array((n+R[i]*2)*2);R.set(old)}for(let k=0;k<R[i];k++){R[n++]=q.starts[k];R[n++]=q.counts[k]}}
  const was=had.runs;if(was?.length===n){let i=0;while(i<n&&was[i]===R[i])i++;if(i===n)return}
  had.runs=R.slice(0,n);out.begin(parts.runs);out.int(had.id);out.ints(had.runs);out.end()
 }
 const F=new Float64Array(12);
 function thing(o,scene,stage,live){
  const {things,moved,shown}=stage,{geometry:g}=o,material=scene.overrideMaterial||o.material,many=Array.isArray(material),n=many?material.length:1,run=g.drawRange;
  let had=things.get(o);if(!had)things.set(o,had={id:next++,turn:0,here:false,ids:[],was:new Float64Array(12).fill(NaN),at:new Float64Array(16).fill(NaN),live:0,crowd:'',runs:null});
  let anew=had.ids.length!==n;had.ids.length=n;
  for(let i=0;i<n;i++){const id=look(many?material[i]:material,o,scene);if(had.ids[i]!==id){had.ids[i]=id;anew=true}}
  const copies=g.isInstancedBufferGeometry?Math.min(g.instanceCount,g._maxInstanceCount??Infinity):0;
  // Moving things have a layer of shadows of their own. Asked only when a shadow is due.
  if(live!==null)had.live=live||o.stirs?8:0;
  // The middle, from which three.js takes the order of all that can be looked through.
  let mid=null;if(!o.isSprite){if(o.boundingSphere!==undefined){if(o.boundingSphere===null)o.computeBoundingSphere();mid=o.boundingSphere}else{if(!g.boundingSphere)g.computeBoundingSphere();mid=g.boundingSphere}}
  F[0]=kinds(o);F[1]=o.isBatchedMesh?g.store.id:shape(g);F[2]=(o.castShadow?1:0)|(o.receiveShadow?2:0)|(o.frustumCulled&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!copies?4:0)|had.live|(o.unseen?16:0);
  F[3]=run.start;F[4]=run.count===Infinity?0xffffffff:run.count;F[5]=copies===Infinity?0xffffffff:copies;F[6]=o.renderOrder;F[7]=mid?mid.center.x:0;F[8]=mid?mid.center.y:0;F[9]=mid?mid.center.z:0;
  for(let i=0;i<10;i++)if(had.was[i]!==F[i]){had.was[i]=F[i];anew=true}
  if(anew){out.begin(parts.thing);out.int(had.id,F[0],F[1],F[2],F[3],F[4],F[5]);out.num(F[6],F[7],F[8],F[9]);out.int(n);for(const id of had.ids)out.int(id);out.string(o.name||'');out.end()}
  if(o.isInstancedMesh){
   const now=o.count+','+o.instanceMatrix.version+','+(o.instanceColor?.version??'');
   if(had.crowd!==now){had.crowd=now;out.begin(parts.crowd);out.int(had.id,o.count,o.instanceColor?1:0);out.floats(o.instanceMatrix.array,o.count*16);if(o.instanceColor)out.floats(o.instanceColor.array,o.count*3);out.end()}
  }else if(o.isBatchedMesh)runs(o,had);
  had.turn=stage.turn;
  const e=o.matrixWorld.elements,at=had.at;
  for(let i=0;i<16;i++)if(at[i]!==e[i]){at.set(e);moved.push(had);break}
  if(!had.here){had.here=true;shown.push(had.id)}
  pause()
 }

 // ---- Native models ------------------------------------------------------------------------
 // Only a name and a place: the corners are in the app already, see unity/Assets/Game/KitMesh.cs.
 const kits=new Map();
 function model(o,stage){
  const {things,moved,shown}=stage;let id=kits.get(o.kit),had=things.get(o);
  if(!id){kits.set(o.kit,id=next++);out.begin(parts.kit);out.int(id);out.string(o.kit);out.end()}
  if(!had)things.set(o,had={id:next++,turn:0,here:false,at:new Float64Array(16).fill(NaN),takes:null});
  if(had.takes!==o.receiveShadow){had.takes=o.receiveShadow;out.begin(parts.thing);out.int(had.id,7,id,o.receiveShadow?6:4,0,0,0);out.num(0,0,0,0);out.int(0);out.string(o.kit);out.end()}
  had.turn=stage.turn;const e=o.matrixWorld.elements,at=had.at;
  for(let i=0;i<16;i++)if(at[i]!==e[i]){at.set(e);moved.push(had);break}
  if(!had.here){had.here=true;shown.push(had.id)}
 }
 // The hour of the native models: the sun, the sky, the haze and the clock that wind and water follow.
 function mood(stage){
  const {sun,ink,high,side,low,fog,exposure,haze,stars}=api.mood,far=Math.hypot(...sun);
  out.begin(parts.mood);out.int(stage.id);out.num(sun[0]/far,sun[1]/far,sun[2]/far,fog,...ink,1,...high,exposure,...side,haze,...low,stars,performance.now()/1000%3600,api.more>1.3?1:api.more>1?1.6:3);out.end()
 }

 // ---- Animals with bones -------------------------------------------------------------------
 // What public/native-beasts.js says of them, for the whole scene at once. See unity/Assets/Game/Beast.cs.
 const beasts=new Map();
 function packs(list,stage){
  let n=0;for(const o of list)n+=o.told;if(!n&&!stage.packed)return;stage.packed=n;
  for(const o of list)for(let i=0;i<o.told;i++){const {name}=o.beasts[i];if(!beasts.has(name)){const id=next++;beasts.set(name,id);out.begin(parts.beast);out.int(id);out.string(name);out.end()}}
  out.begin(parts.pack);out.int(stage.id,n);out.num(performance.now()/1000%3600,api.more>1.3?1:api.more>1?1.4:2);
  for(const o of list)for(let i=0;i<o.told;i++){const b=o.beasts[i];out.int(beasts.get(b.name));out.floats(b.numbers)}
  out.end()
 }

 // ---- Lights -------------------------------------------------------------------------------
 const unhalf=new T.Matrix4().set(2,0,0,-1, 0,2,0,-1, 0,0,2,-1, 0,0,0,1);
 const lamps={DirectionalLight:1,HemisphereLight:2,PointLight:3,SpotLight:4,AmbientLight:5};let L=[];
 function lights(scene,list,stage){
  L=[0];const ink=(c,k=1)=>L.push(c.r*k,c.g*k,c.b*k),from=o=>{const e=o.matrixWorld.elements;L.push(e[12],e[13],e[14])};
  for(const o of list){
   const kind=lamps[o.type];if(!kind||!o.intensity)continue;
   // A light of the native models only casts a shadow. Nothing that the page dresses knows of it.
   L[0]++;const shadow=kind===1&&o.castShadow;L.push(o.kit?6:kind,shadow?1:0);ink(o.color,o.intensity);from(o);from(o.target||o);if(o.groundColor)ink(o.groundColor,o.intensity);else L.push(0,0,0);
   L.push(o.distance??0,o.decay??0,o.angle??0,o.penumbra??0);
   // A picture in the ground turns the shadows over by itself, so there the matrix is taken as it is.
   if(shadow){if(!api.target)o.shadow.updateMatrices(o);L.push(o.shadow.mapSize.x,o.shadow.bias,o.shadow.normalBias,o.shadow.radius,...M.multiplyMatrices(unhalf,o.shadow.matrix).elements)}
  }
  const f=scene.fog,b=scene.background;
  L.push(api.toneMappingExposure,f?1:0);if(f){ink(f.color);L.push(f.near??1,f.far??1000,f.density??0)}
  L.push(b?.isColor?1:b?.isTexture?2:0);if(b?.isColor)ink(b);else if(b?.isTexture)L.push(picture(b));
  const was=stage.lit;if(was?.length===L.length){let i=0;while(i<L.length&&was[i]===Math.fround(L[i]))i++;if(i===L.length)return}
  stage.lit=new Float32Array(L);out.begin(parts.lights);out.int(stage.id);out.floats(stage.lit);out.end()
 }
 // Every scene keeps its own lights and its own list of things.
 const stageOf=scene=>{let s=stages.get(scene);if(!s)stages.set(scene,s={id:next++,things:new Map(),lit:null,turn:0,moved:[],shown:[],hidden:[]});return s};
 let layers=null;
 function render(scene,camera){
  if(closed)return;
  const stage=stageOf(scene),{things,moved,shown,hidden}=stage,into=api.target?canvasOf(api.target.texture,api.target):0,side=api.side,me=turn=++count;
  stage.turn=me;
  if(scene.matrixWorldAutoUpdate!==false)scene.updateMatrixWorld();
  if(!camera.parent)camera.updateMatrixWorld();
  const mask=camera.layers.mask,map=api.shadowMap,shade=map.enabled&&(map.autoUpdate||map.needsUpdate)&&!into;
  // What moves by itself draws its shadow over the kept shadow of all that stands still.
  const loose=shade&&layers?.scene(scene)?new Set(layers.movers()):null;
  const list=[],lit=[],native=[],herds=[];
  (function walk(o,live){
   if(!o.visible)return;live||=!!loose&&loose.has(o);
   if(o.isLight)lit.push(o);
   else if(o.isKit)native.push(o);
   else if(o.isPack)herds.push(o);
   else if((o.isMesh||o.isPoints||o.isLine||o.isSprite)&&(o.layers.mask&mask)&&o.material&&(o.isSprite||o.geometry?.attributes.position))list.push(o,shade?live:null);
   for(const c of o.children)walk(c,live)
  })(scene,false);
  countLights(scene,lit);
  // A thing may have another scene drawn just before its own turn.
  for(let i=0;i<list.length;i+=2){const o=list[i];o.onBeforeRender?.(api,scene,camera,o.geometry,o.material,null);turn=me;thing(o,scene,stage,list[i+1])}
  if(native.length){for(const o of native)model(o,stage);if(api.mood)mood(stage)}
  packs(herds,stage);
  for(const [o,had] of things)if(had.turn!==me){
   if(had.here){had.here=false;hidden.push(had.id);had.away=me}
   // Out of the scene for ten seconds or so: Unity may forget it.
   else if(me-had.away>600){things.delete(o);drop(had.id)}
  }
  if(moved.length){
   out.begin(parts.places);out.int(moved.length);out.room(moved.length*52);const {u,f}=out;let p=out.at>>2;
   for(const had of moved){const a=had.at;u[p++]=had.id;for(let c=0;c<16;c+=4){f[p++]=a[c];f[p++]=a[c+1];f[p++]=a[c+2]}}
   out.at=p<<2;out.end()
  }
  if(shown.length||hidden.length){out.begin(parts.shown);out.int(stage.id,shown.length);out.ints(shown);out.int(hidden.length);out.ints(hidden);out.end()}
  moved.length=shown.length=hidden.length=0;
  lights(scene,lit,stage);
  let anew=0;
  if(loose){const now=[...loose];if(layers.stale||now.length!==layers.last.length||now.some((o,i)=>o!==layers.last[i]))anew=16;layers.stale=false;layers.last=now}
  if(!into)map.needsUpdate=false;
  out.begin(parts.frame);
  out.int(photo||view,me,(camera.isOrthographicCamera?1:0)|(shade?2:0)|(map.enabled?4:0)|(alpha?8:0)|anew|(loose?32:0)|(smooth?64:0)|(into&&paper?128:0)|(into?0:api.rich<<8),stage.id,into,side,into?api.target.width:Math.round(size.x*ratio),into?api.target.height:Math.round(size.y*ratio));
  out.num(api.more,photo?0:glow);
  out.floats(camera.projectionMatrix.elements);out.floats(camera.matrixWorld.elements);
  // What only the app lays over a picture goes by how much the lamps are on, and shades and
  // mirrors by how near one looks, see unity/Assets/Game/Rich.cs.
  if(api.rich&&!into)out.num(api.dusk,api.near);
  out.end();
  api.info.render.frame=me;
  send(out.take())
 }

 const over=v=>{out.begin(parts.frame);out.int(v,0,0,0,0,0,0,0);out.end()};
 // The game reads the size of a picture from its canvas.
 const fit=()=>{canvas.width=Math.floor(size.x*ratio);canvas.height=Math.floor(size.y*ratio)};
 // What a phone that is late leaves out, one step after the other, before its pictures come more
 // slowly: first shades and mirrors, then the finest dots, then all that is laid over.
 const steps=rich>1?[[2,more],[1,more],[1,Math.min(more,1.25)],[0,Math.min(more,1.25)]]:rich?[[1,more],[1,1],[0,1]]:[[0,more]];
 const nothing=()=>{},api={
  isUnity:true,cpu:false,domElement:canvas,outputColorSpace:T.SRGBColorSpace,toneMapping:T.ACESFilmicToneMapping,toneMappingExposure:1.08,rich,more,dusk:0,near:1,spares:steps.length-1,ease(n){[api.rich,api.more]=steps[Math.min(n,steps.length-1)]},target:null,side:0,mood:null,
  shadowMap:{enabled:false,type:T.PCFSoftShadowMap,autoUpdate:true,needsUpdate:false},
  capabilities:{isWebGL2:true,maxTextureSize:4096,maxSamples:4,getMaxAnisotropy:()=>4},extensions:{has:()=>false,get:()=>null},
  info:{render:{frame:0,calls:0,triangles:0},memory:{geometries:0,textures:0}},
  // Forgets the scenes, not the shapes and looks in them: whoever is drawn again is told again.
  renderLists:{dispose(){for(const s of stages.values()){for(const had of s.things.values())drop(had.id);drop(s.id)}stages.clear()}},
  autoClear:true,sortObjects:true,localClippingEnabled:false,
  // Nothing the game asks of the graphics chip itself is there.
  getContext:()=>({getExtension:()=>null,getParameter:()=>null,isContextLost:()=>false}),
  setSize(w,h){size.set(w,h);viewport.set(0,0,w,h);fit()},setDrawingBufferSize(w,h,r){size.set(w,h);ratio=r;fit()},setPixelRatio(r){ratio=r},getPixelRatio:()=>ratio,
  getSize:v=>v.copy(size),getDrawingBufferSize:v=>v.copy(size).multiplyScalar(ratio),
  setViewport(x,y,w,h){if(x.isVector4)viewport.copy(x);else viewport.set(x,y,w,h)},getViewport:v=>v.copy(viewport),
  setScissor:nothing,setScissorTest:nothing,/* A picture the game draws for itself begins white, as depths do, or empty. */setClearColor(c,a=1){paper=a===1&&new T.Color(c).getHex()===0xffffff},setClearAlpha:nothing,getClearColor:c=>c.set(0),getClearAlpha:()=>0,clear:nothing,clearDepth:nothing,
  setRenderTarget(t,side=0){api.target=t||null;api.side=side},getRenderTarget:()=>api.target,readRenderTargetPixels:nothing,initTexture:nothing,
  compile:nothing,compileAsync:async()=>{},render,setAnimationLoop:nothing,resetState:nothing,
  // How much Unity has not heard yet: a door may stay shut until it has.
  get behind(){return behind?.()||0},
  // One thing that will come into sight later, told now while a door is shut. It is not shown.
  ahead(o,scene){if(closed||!(o.isMesh||o.isPoints||o.isLine||o.isSprite)||!o.material)return;const s=stageOf(scene);if(s.things.has(o))return;turn=++count;const was=s.turn;s.turn=-1;thing(o,scene,s,null);s.turn=was;if(out.at)send(out.take())},
  // The same scene once more, for a photo: a view of its own that nobody sees. `read(view)` gets
  // the dots back while the scene stands as it is.
  aside(scene,camera,read){photo=++views;try{render(scene,camera);read(photo)}finally{over(photo);send(out.take());photo=0}},
  // The two layers of shadows, see nest-shade.js: `movers` says what can move now.
  layers(top,movers){
   layers={movers,stale:true,last:[],scene:s=>s===top};
   return {anew(){layers.stale=true},lost(){},end(){layers=null}}
  },
  // One large shape for nest-batch.js. Unity keeps it, the page only fills in the pieces.
  store(corners,order){
   const had={id:next++};stores.add(had);out.begin(parts.store);out.int(had.id,corners,order);out.end();
   return {id:had.id,put(slot,g,names){
    const {id,at,n,from,k}=slot,own=g.index?.array;out.begin(parts.piece);out.int(had.id,id,at,n,from,k);for(const name of names)out.floats(g.attributes[name].array,n*3);
    out.room(k*4);for(let i=0,p=out.at>>2;i<k;i++)out.u[p++]=at+(own?own[i]:i);out.at+=k*4;out.end();pause()
   },
   // One more order for corners that are there already, see nest-far.js.
   order(slot,from,ids){out.begin(parts.piece);out.int(had.id,slot.id,slot.at,0,from,ids.length);out.room(ids.length*4);for(let i=0,p=out.at>>2;i<ids.length;i++)out.u[p++]=slot.at+ids[i];out.at+=ids.length*4;out.end();pause()
   },end(){if(stores.delete(had))drop(had.id)}}
  },
  dispose(){
   if(closed)return;closed=true;out.take();if(canvas.view===view)canvas.view=0;
   const ids=[...[...stages.values()].map(s=>s.things),looks,shapes,pictures,stages,stores].flatMap(m=>[...m.values()].map(q=>q.id));
   out.begin(parts.drop);out.int(...ids);out.end();
   // Turn 0 is the end of this view.
   over(view);send(out.take());for(const m of [shapes,looks,pictures,stages,stores])m.clear()
  },
  forceContextLoss:nothing
 };
 return api
}

// The app puts this in the page before the game starts. A browser has none.
const speaks=()=>+(/\bAnh3Unity\/(\d+)/.exec(globalThis.navigator?.userAgent||'')?.[1]||0);
export const unityPort=()=>{const p=globalThis.anh3Unity;return typeof p?.postMessage==='function'&&speaks()===language?p:null};

// A native model, packed in the app as a mesh of Unity (scripts/kit). The page only says its name and where it stands.
export function kit(name){const o=new T.Object3D();o.isKit=true;o.kit=name;return o}

// A picture for the page itself, such as a photo: Unity draws it and the page gets its dots.
// `like` is the renderer that stands for Unity. Call dispose() on the answer when it is used.
export function printer(like,canvas,w,h){
 canvas.width=w;canvas.height=h;const pen=canvas.getContext('2d'),image=pen.createImageData(w,h);
 return {render(scene,camera){like.aside(scene,camera,view=>{if(unityPort().look(view,w,h,image.data.buffer))pen.putImageData(image,0,0)})},dispose(){}}
}

// What shiny things reflect, without a graphics chip: the picture that PMREMGenerator of three.js
// makes of a ball of sky and a few bright panes, worked out dot by dot. `sky(y)` puts the colour
// at a height from -1 to 1 into a list, a pane is {at,wide,tall,ink}.
const spread=[.125,.215,.35,.446,.526,.582];
export function shine(sky,panes,soft=.03){
 const most=8,width=768,height=1024,out=new Uint16Array(width*height*4),half=T.DataUtils.toHalfFloat,c=[0,0,0],one=half(1);
 const flat=panes.map(({at,wide,tall,ink})=>{const n=at.clone().normalize(),x=new T.Vector3(0,1,0).cross(n).normalize(),y=n.clone().cross(x);return {n,x,y,far:at.length(),w:wide/2,h:tall/2,ink}});
 // How much of a blurred step lies on this side: close to the bell curve, and cheap.
 const step=v=>{const t=1/(1+.33267*Math.abs(v)),d=.3989423*Math.exp(-v*v/2)*t*(.4361836+t*(-.1201676+.937298*t));return v>0?1-d:d};
 // The sky, blurred along the height.
 const rows=new Float32Array(513*3);
 function blurSky(s){for(let i=0;i<=512;i++){const a=(i/512-.5)*Math.PI;let r=0,g=0,b=0,sum=0;for(let k=-8;k<=8;k++){const w=Math.exp(-k*k/8);let q=a+k*s/2;if(q>Math.PI/2)q=Math.PI-q;else if(q<-Math.PI/2)q=-Math.PI-q;sky(Math.sin(q),c);r+=c[0]*w;g+=c[1]*w;b+=c[2]*w;sum+=w}rows[i*3]=r/sum;rows[i*3+1]=g/sum;rows[i*3+2]=b/sum}}
 function dot(x,y,z,s){
  const a=(Math.asin(y)/Math.PI+.5)*512,i=Math.min(511,a|0),f=a-i,o=i*3;c[0]=rows[o]+(rows[o+3]-rows[o])*f;c[1]=rows[o+1]+(rows[o+4]-rows[o+1])*f;c[2]=rows[o+2]+(rows[o+5]-rows[o+2])*f;
  for(const p of flat){
   const n=x*p.n.x+y*p.n.y+z*p.n.z;if(n<=.05)continue;const k=p.far/n,u=(x*p.x.x+y*p.x.y+z*p.x.z)*k,v=(x*p.y.x+y*p.y.y+z*p.y.z)*k,su=s*p.far,e=3.5*su;if(Math.abs(u)>p.w+e||Math.abs(v)>p.h+e)continue;
   const t=(step((u+p.w)/su)-step((u-p.w)/su))*(step((v+p.h)/su)-step((v-p.h)/su));c[0]+=(p.ink[0]-c[0])*t;c[1]+=(p.ink[1]-c[1])*t;c[2]+=(p.ink[2]-c[2])*t
  }
 }
 // A blur as wide as half the sky is a sum over all of it: over a few hundred spots.
 const spots=[];
 function look(){
  for(let face=0;face<6;face++)for(let j=0;j<8;j++)for(let i=0;i<8;i++){const q=sides[face],u=(i+.5)/4-1,v=(j+.5)/4-1,x=q[0]+q[3]*u+q[6]*v,y=q[1]+q[4]*u+q[7]*v,z=q[2]+q[5]*u+q[8]*v,l=1/Math.sqrt(1+u*u+v*v);dot(x*l,y*l,z*l,.12);spots.push(x*l,y*l,z*l,c[0]*l*l*l,c[1]*l*l*l,c[2]*l*l*l,l*l*l)}
 }
 const reach=new Float32Array(1025);
 function widen(s){if(!spots.length){blurSky(.12);look()}for(let i=0;i<=1024;i++){const a=Math.acos(1-i/512);reach[i]=a>3*s?0:Math.exp(-.5*a*a/(s*s-.0144))*(a>.01?a/Math.sin(Math.min(a,3)):1)}}
 function wide(x,y,z){
  let r=0,g=0,b=0,sum=0;
  for(let i=0;i<spots.length;i+=7){const w=reach[((1-x*spots[i]-y*spots[i+1]-z*spots[i+2])*512+.5)|0];if(w>0){r+=spots[i+3]*w;g+=spots[i+4]*w;b+=spots[i+5]*w;sum+=spots[i+6]*w}}
  c[0]=r/sum;c[1]=g/sum;c[2]=b/sum
 }
 // Every side: its middle, the way along a row and the way to the next row.
 const sides=[[1,0,0,0,0,1,0,1,0],[0,1,0,-1,0,0,0,0,-1],[0,0,1,-1,0,0,0,1,0],[-1,0,0,0,0,-1,0,1,0],[0,-1,0,-1,0,0,0,0,1],[0,0,-1,1,0,0,0,1,0]];
 // The six sides of every size, laid out as the shaders of three.js look them up.
 for(let i=0,lod=most;i<most-4+1+spread.length;i++,lod=Math.max(4,lod-1)){
  const size=1<<lod,s=Math.hypot(soft,i===0?0:i>most-4?spread[i-(most-4)-1]:1/size),texel=1/(size-2),x0=3*size*(i>most-4?i-(most-4):0),y0=4*((1<<most)-size);if(i>5)widen(s);else blurSky(s);
  for(let face=0;face<6;face++){
   const X=x0+(face%3)*size,Y=y0+(face>2?size:0),q=sides[face];
   for(let row=0;row<size;row++){const v=2*((row+.5)*(1+2*texel)/size-texel)-1,ax=q[0]+q[6]*v,ay=q[1]+q[7]*v,az=q[2]+q[8]*v;let o=((Y+row)*width+X)*4;
    for(let col=0;col<size;col++,o+=4){
     const u=2*((col+.5)*(1+2*texel)/size-texel)-1,l=1/Math.sqrt(1+u*u+v*v),x=(ax+q[3]*u)*l,y=(ay+q[4]*u)*l,z=(az+q[5]*u)*l;if(i>5)wide(x,y,z);else dot(x,y,z,s);out[o]=half(c[0]);out[o+1]=half(c[1]);out[o+2]=half(c[2]);out[o+3]=one
    }
   }
  }
 }
 const texture=new T.DataTexture(out,width,height,T.RGBAFormat,T.HalfFloatType,T.CubeUVReflectionMapping,T.ClampToEdgeWrapping,T.ClampToEdgeWrapping,T.LinearFilter,T.LinearFilter);
 texture.needsUpdate=true;return {texture,dispose(){texture.dispose()}}
}
