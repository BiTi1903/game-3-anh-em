import {timed} from './frame-meter.js?v=32f6b3b0cc66';
import * as T from './three.module.min.js?v=32f6b3b0cc66';
import {unityPort,unityRenderer} from './unity-view.js?v=32f6b3b0cc66';

import {paceOf,preset} from './preferences.js?v=32f6b3b0cc66';

export function lowPower(){
 const mode=globalThis.document?.body?.dataset?.graphics;
 return preset(mode)==='speed'
}

// The player's own choice of shadows and smooth edges, or what the picture level gives.
// Shadows: 0 none, 1 plain, 2 soft, 3 soft and fine. Scenes read it once, when they open.
const pick=name=>globalThis.document?.body?.dataset?.[name];
export function shadowLevel(usual={speed:1,balanced:2,detail:3}[preset(pick('graphics'))]){
 const own=['off','low','mid','high'].indexOf(pick('shadows'));
 return own<0?usual:own
}
export const shadowSize=level=>[512,1024,1536,2048][level];
const edges=usual=>{const own=pick('edges');return own==='off'?false:own==='mid'||own==='high'||usual};
// The finest edges draw more pixels than the screen has, on top of the multisampling.
export const fineness=()=>pick('edges')==='high'?1.4:1;

// For frameBudget in the Unity app: a page that is late only has too much to say. How sharp the
// picture is, Unity decides itself.
export const ownPace={floor:1,emergencyFloor:1};

// Two scenes may share a WebGL canvas only when this is the same for both.
export const pictureLook=()=>pick('graphics')+'/'+(pick('edges')||'');

// Adjust only the world buffer. The independent HUD keeps its native scale.
// A short slow streak lowers resolution. Recovery takes longer to avoid oscillation.
export function resolutionScale(){
 let scale=1,slow=0,fast=0;
 return dt=>{
  slow=dt>.028?slow+1:Math.max(0,slow-1);
  // A single 21 ms frame should not discard a full second of headroom.
  fast=dt>0&&dt<.020?fast+1:Math.max(0,fast-(dt>.028?12:2));
  if(slow>=8){scale=Math.max(.55,scale-.15);fast=slow=0}
  if(fast>=120){scale=Math.min(1,scale+.05);fast=0}
  return scale
 }
}

// Keep touch coordinates and overlays in CSS pixels. Resize the drawing buffer
// only on viewport or quality changes, never once per animation frame.
export function gameSurface(canvas,{cpu=false,alpha=false,pixelLimit=150000,budget=960000,dpr=1.5,smooth=false,minScale=.55,unity=false,rich=false}={}){
 const mode=globalThis.document?.body?.dataset?.graphics;
 const renderer=cpu?software(canvas,alpha,pixelLimit):rendererFor(canvas,alpha,{antialias:mode==='detail'||smooth&&mode!=='speed',pixelLimit,unity,rich});
 const quality=resolutionScale();
 if(lowPower()){budget*=.68;dpr=Math.min(1,dpr)}
 if(mode==='detail'&&!renderer.cpu){budget*=1.45;dpr=Math.max(dpr,1.65)}
 const fine=renderer.cpu?1:fineness();
 budget*=fine*fine;dpr*=fine;
 let width,height,scale;
 function size(w,h,dt=0,cap=1){
  const next=Math.max(minScale,Math.min(cap,quality(dt)));
  if(!w||!h||width===w&&height===h&&scale===next)return;
  width=w;height=h;scale=next;
  const ratio=scale*Math.min(dpr,(window.devicePixelRatio||1)*fine,Math.sqrt((renderer.cpu?pixelLimit:budget)/(w*h)));
  if(renderer.cpu){renderer.setSize(w,h,false,scale);return}
  renderer.setSize(Math.max(1,Math.round(w*ratio)),Math.max(1,Math.round(h*ratio)),false)
 }
 return {renderer,size}
}

// Follow remote poses along the shortest turn, including across +/- pi.
export function followPose(body,x,z,yaw,dt){
 const k=1-Math.exp(-dt*11);
 body.position.x+=(x-body.position.x)*k;
 body.position.z+=(z-body.position.z)*k;
 const delta=yaw-body.rotation.y;
 body.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*k
}

// Detect a software GL driver once, before allocating any multisampled buffers.
// Interactions remain in CSS coordinates whichever path draws the scene.
let accelerated,probed=false;
export function constrained(){return lowPower()||softwareDriver()}
// Each picture level has its own pace. frameBudget only goes above 60 when the
// screen is faster than that and the device has time to spare.
export function highRefreshCap(){
 const pace=paceOf(preset(pick('graphics')));
 return pace>60&&(typeof globalThis.document?.createElement!=='function'||softwareDriver())?60:pace
}
// Firefox and private modes may hide the debug extension, yet still name a
// software renderer in the plain RENDERER string.
function hardware(gl){
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER))
}
const contextOf=(canvas,opts)=>canvas.getContext?.('webgl2',opts)||canvas.getContext?.('webgl',opts);
export function softwareDriver(){
 if(unityPort())return false;
 if(accelerated==null&&!probed){
  probed=true;
  const gl=contextOf(document.createElement('canvas'),{antialias:false});
  if(gl){
   accelerated=hardware(gl);
   gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
 }
 return !accelerated
}
// The bounded CPU rasterizer beats a GL driver that is itself emulated on the
// CPU, so the speed preset takes it there. The driver's own name decides.
// failIfMajorPerformanceCaveat must not: browsers may also refuse a real but
// blocklisted phone GPU with it, and that GPU is still far faster than JS.
export function preferCPU(){return lowPower()&&softwareDriver()}
// Use the same scene, meshes, depth testing, perspective and interaction coordinates
// on browsers where the GPU or WebGL is unavailable.
export function rendererFor(canvas,alpha=false,{antialias=true,pixelLimit,unity=false,rich=false}={}){
 // The Unity app draws the large views under the page, see unity-view.js.
 const port=unity&&unityPort(),level=preset(pick('graphics'));
 // How many more pixels than the page Unity draws, and how much what is bright shines.
 if(port){accelerated=true;return unityRenderer(canvas,m=>port.postMessage(m),{lend:port.lend,behind:port.behind,alpha,smooth:edges(antialias),more:{speed:1,balanced:1.25,detail:1.6}[level],glow:level==='detail'?.2:0,rich:rich?{speed:0,balanced:1,detail:2}[level]:0})}
 const opts={alpha,antialias:edges(antialias),powerPreference:'high-performance'};
 const context=preferCPU()?null:contextOf(canvas,opts);
 if(context){
  accelerated??=hardware(context);
  const r=new T.WebGLRenderer({...opts,canvas,context});
  r.outputColorSpace=T.SRGBColorSpace;
  r.toneMapping=T.ACESFilmicToneMapping;
  r.toneMappingExposure=1.08;
  return timed(r)
 }
 return software(canvas,alpha,pixelLimit)
}
// Where every vertex falls on the picture. `deep`, for a shape that reaches the
// eye, is how far each one is.
function place(src,stride,total,e,near,W,H,flat,deep){
 const e0=e[0],e1=e[1],e3=e[3],e4=e[4],e5=e[5],e7=e[7],e8=e[8],e9=e[9],e11=e[11],e12=e[12],e13=e[13],e15=e[15];
 for(let i=0,j=0,n=0;i<total;i++,j+=stride,n+=2){
  const x=src[j],y=src[j+1],z=src[j+2],w=e3*x+e7*y+e11*z+e15,inv=w<near?-1:1/w;
  flat[n]=(1+(e0*x+e4*y+e8*z+e12)*inv)*W*.5;
  flat[n+1]=(1-(e1*x+e5*y+e9*z+e13)*inv)*H*.5;
  if(deep)deep[i]=w
 }
}
// The triangles that may colour a pixel, in their own order: those that face the
// eye and have the middle of a pixel between their sides. Out of a million in a
// full home about 80,000 are left, so this loop stays small and by itself.
function sift(index,count,flat,deep,near,front,right,bottom,out){
 let c=0;
 for(let n=0;n<count;n+=3){
  const i=index[n],j=index[n+1],k=index[n+2];
  if(deep){
   const u=deep[i]<near,v=deep[j]<near,w=deep[k]<near;
   if(u||v||w){if(!(u&&v&&w))out[c++]=n;continue}
  }
  const x=flat[i*2],y=flat[i*2+1],u=flat[j*2],v=flat[j*2+1],s=flat[k*2],t=flat[k*2+1];
  if(((v-t)*(x-s)+(s-u)*(y-t))*front>=-.02)continue;
  let lo=x<u?x:u,hi=x<u?u:x;if(s<lo)lo=s;else if(s>hi)hi=s;
  if(hi<0||lo>right||Math.ceil(lo)>hi)continue;
  lo=y<v?y:v;hi=y<v?v:y;if(t<lo)lo=t;else if(t>hi)hi=t;
  if(hi<0||lo>bottom||Math.ceil(lo)>hi)continue;
  out[c++]=n
 }
 return c
}
export function software(canvas,alpha,pixelLimit=302000){
 const ctx=canvas.getContext('2d',{alpha}),maps=new WeakMap(),clip=new T.Matrix4(),mat=new T.Matrix4(),norm=new T.Matrix3();
 const transparent=[],frustum=new T.Frustum(),sky=new T.Color(0x83d6ff);
 let W,H,buffer,pixels,packed,zbuf,flat=new Float32Array(0),deep=flat,loose=new Uint8Array(0),found=new Int32Array(0),order=new Uint32Array(0);
 const corner=new Float32Array(72);
 const dataOf=t=>{
  if(maps.has(t))return maps.get(t);
  const img=t.image,a=img.getContext('2d').getImageData(0,0,img.width,img.height);
  // A picture without a clear spot hides what is behind it, like paint.
  const raw={width:a.width,height:a.height,data:a.data,words:new Uint32Array(a.data.buffer,a.data.byteOffset,a.width*a.height),full:true};
  for(let i=3;i<a.data.length;i+=4)if(a.data[i]!==255){raw.full=false;break}
  raw.soft=t.userData?.soft===true;raw.fine=t.userData?.fine===true&&raw.full;if(raw.fine&&t.mipmaps?.length>1)raw.small=t.mipmaps.slice(1);maps.set(t,raw);return raw
 };
 // The next smaller copy of a picture of small tiles: far away its points would be picked
 // at random and flicker, so there the mean of four is shown.
 const halved=q=>q.half??=(()=>{
  // A picture that brings its own smaller copies, see calmer() in nest-skins.js.
  if(q.small?.length){const [el,...small]=q.small,{width,height,data}=el.getContext('2d').getImageData(0,0,el.width,el.height);return {width,height,data,words:new Uint32Array(data.buffer),full:true,fine:true,small}}
  const w=q.width>>1,h=q.height>>1,from=q.data,data=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<4;c++){const o=(y*2*q.width+x*2)*4+c,p=o+q.width*4;data[(y*w+x)*4+c]=(from[o]+from[o+4]+from[p]+from[p+4]+2)>>2}
  return {width:w,height:h,data,words:new Uint32Array(data.buffer),full:true,fine:true}
 })();
 const colors=new Uint8Array(1025);
 for(let i=0;i<1025;i++)colors[i]=Math.round(255*Math.pow(i/1024,.45));
 const tint=c=>colors[Math.min(1024,Math.max(0,c*1024|0))];
 // Cache only opaque scenery and its depth. The camera, layout, and
 // visibility must all agree before using it behind animated objects.
 // World-space lighting does not change when the camera turns, so the shade of
 // a vertex of static scenery is worked out once, when it first shows.
 const fixed=new Set(),lastClip=new T.Matrix4(),shades=new WeakMap(),boxes=new WeakMap();
 let plate,depth,ready=false,seen=false,background,far=new Set();
 // What lies endlessly far away and moves with the eye only: it is kept with the scenery.
 // Call it again when one of them changes.
 function backdrop(list){far=new Set(list);ready=seen=false}
 function setStatic(...roots){
  fixed.clear();ready=seen=false;
  for(const root of roots)root.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent){fixed.add(m);const was=shades.get(m);if(was)was.sure=false}})
 }
 const versionOf=a=>a?(a.data||a).version:0;
 // Red, green, blue and "done" for every vertex. Gathering the scenery again,
 // as for each wall that opens in a turn, keeps the shades that still hold.
 function shadesOf(m,geo,material,col){
  let q=shades.get(m);if(q?.sure)return q.bytes;
  const {normal}=geo.attributes,e=m.matrixWorld.elements,c=material.color;
  const key=[normal,col,versionOf(normal),versionOf(col),material.type,c.r,c.g,c.b,e[0],e[1],e[2],e[4],e[5],e[6],e[8],e[9],e[10]];
  if(!q||key.some((v,i)=>v!==q.key[i]))shades.set(m,q={key,bytes:new Uint8Array(geo.attributes.position.count*4)});
  q.sure=true;return q.bytes
 }
 function boxOf(geo,pos){
  const version=versionOf(pos);let q=boxes.get(geo);
  if(q?.pos!==pos||q.version!==version)boxes.set(geo,q={pos,version,box:new T.Box3().setFromBufferAttribute(pos)});
  return q.box
 }
 // The corners of a shape without an index, in their own order.
 function countTo(n){if(order.length<n){order=new Uint32Array(n);for(let i=0;i<n;i++)order[i]=i}return order}
 // Where a box lies on the screen: -1 when nothing of it can show, because it is
 // beside the picture or behind what has been drawn; 0 when it reaches the eye.
 function hides({min,max},e,near){
  let L=1e9,R=-1e9,top=1e9,bot=-1e9,z=1e9;
  for(let q=0;q<8;q++){
   const x=q&1?max.x:min.x,y=q&2?max.y:min.y,d=q&4?max.z:min.z,w=e[3]*x+e[7]*y+e[11]*d+e[15];
   if(w<near*1.01)return 0;
   const px=(1+(e[0]*x+e[4]*y+e[8]*d+e[12])/w)*W*.5,py=(1-(e[1]*x+e[5]*y+e[9]*d+e[13])/w)*H*.5,pz=(e[2]*x+e[6]*y+e[10]*d+e[14])/w;
   if(px<L)L=px;if(px>R)R=px;if(py<top)top=py;if(py>bot)bot=py;if(pz<z)z=pz
  }
  L=Math.max(0,Math.floor(L));R=Math.min(W-1,Math.ceil(R));top=Math.max(0,Math.floor(top));bot=Math.min(H-1,Math.ceil(bot));z-=.000001;
  for(let y=top;y<=bot;y++)for(let o=y*W+L,end=y*W+R;o<=end;o++)if(zbuf[o]>=z)return 1;
  return -1
 }
 // What draw() is at: one shape with its material, and the buffers it goes to.
 // Kept here so that the functions below are made once, not for every shape.
 let e,f,near,front,opaque,seeThrough,world,material,light,shiny,tex,tile,c,col,uv,src,nr,rgb,stride,no,cc,bytes,zs,rgba,rgbas,wide,high,turns,turn=0;
 // Red, green and blue of a vertex, in the light.
 function shade(i,o){
  const j=i*stride;let br=1,rim=0;
  if(light){
   f??=norm.getNormalMatrix(world).elements;
   const xx=nr[j+no],yy=nr[j+no+1],zz=nr[j+no+2];
   const nx=f[0]*xx+f[3]*yy+f[6]*zz,ny=f[1]*xx+f[4]*yy+f[7]*zz,nz=f[2]*xx+f[5]*yy+f[8]*zz;
   const invN=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
   const ux=nx*invN,uy=ny*invN,uz=nz*invN;
   const key=Math.max(0,ux*.38+uy*.84+uz*.39);
   const fill=Math.max(0,-ux*.45+uy*.35+uz*.4);
   rim=shiny?Math.pow(1-Math.min(1,Math.abs(uz)),2.4)*.16:0;
   br=.72+.5*key+.12*fill+rim
  }
  bytes[o]=tint((col?rgb[j+cc]:c.r)*br+rim*.35);bytes[o+1]=tint((col?rgb[j+cc+1]:c.g)*br*.995+rim*.35);bytes[o+2]=tint((col?rgb[j+cc+2]:c.b)*br*.985+rim*.42);bytes[o+3]=1
 }
 // Everything about one vertex: place, depth, w, then either the place on the
 // texture or the colour.
 function take(i,out){
  const a=corner,j=i*stride,x=src[j],y=src[j+1],z=src[j+2],w=e[3]*x+e[7]*y+e[11]*z+e[15],inv=w<near?-1:1/w;
  a[out]=flat[i*2];a[out+1]=flat[i*2+1];a[out+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*inv;a[out+3]=w;
  // Textured triangles sample the map directly and never read vertex colours.
  if(tex){a[out+4]=uv.array[i*2]*inv;a[out+5]=uv.array[i*2+1]*inv;return}
  const o=i*4;if(!bytes[o+3])shade(i,o);
  a[out+6]=bytes[o];a[out+7]=bytes[o+1];a[out+8]=bytes[o+2]
 }
 // Clip triangles crossing the eye plane before division. Invisible geometry
 // behind the camera must never cover the player's hands or fill the frame.
 function cut(i,j,out){
  const a=corner,wi=a[i+3],wj=a[j+3],t=(near-wi)/(wj-wi),fi=wi<near?-1:wi,fj=wj<near?-1:wj;
  for(let k=0;k<9;k++){
   const o=k===0?wide/2:k===1?high/2:0;
   a[out+k]=k>=6?a[i+k]*(1-t)+a[j+k]*t:o+((a[i+k]-o)*fi*(1-t)+(a[j+k]-o)*fj*t)/near
  }
  a[out+2]=-1;a[out+3]=near
 }
 function across(i,j,k){
  const a=corner,poly=[0,9,18];let out=27;take(i,0);take(j,9);take(k,18);
  for(let q=0;q<3;q++){
   const A=poly[q],B=poly[(q+1)%3];
   if(a[A+3]>=near){for(let r=0;r<9;r++)a[out+r]=a[A+r];out+=9}
   if((a[A+3]>=near)!==(a[B+3]>=near)){cut(A,B,out);out+=9}
  }
  triangle(27,36,45);if(out>54)triangle(27,45,54)
 }
 // Paint without a picture, which hides what is behind it: nearly every triangle of a
 // home. Kept short and by itself, it runs far quicker than as one more case below.
 function plain(i,j,k){
  const a=corner,x=a[i],y=a[i+1],u=a[j],v=a[j+1],s=a[k],t=a[k+1],zk=a[k+2],zi=a[i+2]-zk,zj=a[j+2]-zk;
  const det=(v-t)*(x-s)+(s-u)*(y-t);
  if(det*front>=-.02||a[i+2]<-1&&a[j+2]<-1&&zk<-1)return;
  let lo=x<u?x:u,hi=x<u?u:x;if(s<lo)lo=s;else if(s>hi)hi=s;
  const L=lo>0?Math.ceil(lo):0,R=hi<wide-1?Math.floor(hi):wide-1;
  lo=y<v?y:v;hi=y<v?v:y;if(t<lo)lo=t;else if(t>hi)hi=t;
  const top=lo>0?Math.ceil(lo):0,bot=hi<high-1?Math.floor(hi):high-1;
  if(L>R||top>bot)return;
  const ax=(v-t)/det,ay=(s-u)/det,bx=(t-y)/det,by=(x-s)/det,cx=-ax-bx;
  const rk=a[k+6],gk=a[k+7],bk=a[k+8],ri=a[i+6]-rk,rj=a[j+6]-rk,gi=a[i+7]-gk,gj=a[j+7]-gk,bi=a[i+8]-bk,bj=a[j+8]-bk;
  const zbuf=zs,pixels=rgba,order=turns,mine=turn;
  for(let py=top;py<=bot;py++){
   const A0=ax*(L-s)+ay*(py-t),B0=bx*(L-s)+by*(py-t);
   let from=L,to=R;
   if(R-L>5){
    let lo=0,hi=R-L;
    if(ax>0)lo=Math.max(lo,-A0/ax);else if(ax<0)hi=Math.min(hi,-A0/ax);
    if(bx>0)lo=Math.max(lo,-B0/bx);else if(bx<0)hi=Math.min(hi,-B0/bx);
    const C0=1-A0-B0;
    if(cx>0)lo=Math.max(lo,-C0/cx);else if(cx<0)hi=Math.min(hi,-C0/cx);
    if(lo>hi+2)continue;
    from=L+Math.max(0,Math.floor(lo)-1);to=L+Math.min(R-L,Math.ceil(hi)+1)
   }
   let A=A0+ax*(from-L),B=B0+bx*(from-L),off=py*wide+from,px=from;
   while(px<=to&&(A<-.00001||B<-.00001||A+B>1.00001)){px++;A+=ax;B+=bx;off++}
   for(;px<=to&&A>=-.00001&&B>=-.00001&&A+B<=1.00001;px++,A+=ax,B+=bx,off++){
    const d=zk+A*zi+B*zj,z=zbuf[off];
    if(d>z+.0000001||d< -1||d>1||mine<order[off]&&d>=z-.0000001)continue;
    zbuf[off]=d;order[off]=mine;const p=off*4;
    pixels[p]=rk+A*ri+B*rj;pixels[p+1]=gk+A*gi+B*gj;pixels[p+2]=bk+A*bi+B*bj;pixels[p+3]=255
   }
  }
 }
 function triangle(i,j,k){
  if(opaque)return plain(i,j,k);
  const a=corner,W=wide,H=high,x=a[i],y=a[i+1],u=a[j],v=a[j+1],s=a[k],t=a[k+1];
  if((x<0&&u<0&&s<0)||(x>=W&&u>=W&&s>=W)||(y<0&&v<0&&t<0)||(y>=H&&v>=H&&t>=H))return;
  if(a[i+2]<-1&&a[j+2]<-1&&a[k+2]<-1)return;
  const det=(v-t)*(x-s)+(s-u)*(y-t);
  if(det*front>=-.02)return;
  const L=Math.max(0,Math.ceil(Math.min(x,u,s))),R=Math.min(W-1,Math.floor(Math.max(x,u,s)));
  const top=Math.max(0,Math.ceil(Math.min(y,v,t))),bot=Math.min(H-1,Math.floor(Math.max(y,v,t)));
  if(L>R||top>bot)return;
  const ax=(v-t)/det,ay=(s-u)/det,bx=(t-y)/det,by=(x-s)/det,cx=-ax-bx;
  const zk=a[k+2],zi=a[i+2]-zk,zj=a[j+2]-zk,write=material.depthWrite,solid=!tile&&material.opacity===1,picture=tile?.full&&write&&material.opacity===1;
  const rk=a[k+6],gk=a[k+7],bk=a[k+8],ri=a[i+6]-rk,rj=a[j+6]-rk,gi=a[i+7]-gk,gj=a[j+7]-gk,bi=a[i+8]-bk,bj=a[j+8]-bk;
  const zbuf=zs,pixels=rgba,words=rgbas,strength=material.opacity;let map=tile;
  if(picture&&map.fine){
   // Points of the picture for one point on the screen, over the whole triangle.
   const A=a[i+4]*a[i+3],B=a[i+5]*a[i+3],C=a[j+4]*a[j+3]-A,D=a[j+5]*a[j+3]-B,E=a[k+4]*a[k+3]-A,F=a[k+5]*a[k+3]-B;
   for(let much=Math.abs((C*F-D*E)*tex.repeat.x*tex.repeat.y/det)*map.width*map.height;much>2.4&&map.width>16;much/=4)map=halved(map)
  }
  const mw=map?.width,mh=map?.height,mu=map?tex.repeat.x*mw:0,mv=map?tex.repeat.y*mh:0,wi=a[i+3],wj=a[j+3],wk=a[k+3],ui=a[i+4],uj=a[j+4],uk=a[k+4],vi=a[i+5],vj=a[j+5],vk=a[k+5];
  for(let py=top;py<=bot;py++){
   const A0=ax*(L-s)+ay*(py-t),B0=bx*(L-s)+by*(py-t);
   let from=L,to=R;
   // Long rows of a big triangle are mostly outside it. Solve each edge for
   // the covered span, one pixel wider so the exact test below still decides.
   if(R-L>5){
    let lo=0,hi=R-L;
    if(ax>0)lo=Math.max(lo,-A0/ax);else if(ax<0)hi=Math.min(hi,-A0/ax);
    if(bx>0)lo=Math.max(lo,-B0/bx);else if(bx<0)hi=Math.min(hi,-B0/bx);
    const C0=1-A0-B0;
    if(cx>0)lo=Math.max(lo,-C0/cx);else if(cx<0)hi=Math.min(hi,-C0/cx);
    if(lo>hi+2)continue;
    from=L+Math.max(0,Math.floor(lo)-1);to=L+Math.min(R-L,Math.ceil(hi)+1)
   }
   let A=A0+ax*(from-L),B=B0+bx*(from-L),off=py*W+from;
   let px=from;
   // What is inside lies in one piece, so its two ends are looked for by themselves.
   while(px<=to&&(A<-.00001||B<-.00001||A+B>1.00001)){px++;A+=ax;B+=bx;off++}
   if(picture&&map.soft){
    // A picture seen larger than it is: mix the four points around, two colours at a time.
    // Each sum grows by the same step to the right. The place in the picture is worked out
    // at every eighth pixel and runs straight in between.
    const data=map.words,q0=1/wi,q1=1/wj,q2=1/wk,k=mu*2048,l=mv*2048,inside=n=>{const p=A+ax*n,q=B+bx*n;return p>=-.00001&&q>=-.00001&&p+q<=1.00001};
    let n=to-px;while(n>=0&&!inside(n))n--;
    if(n<0)continue;
    const C0=1-A-B,w=A*q0+B*q1+C0*q2,u=(A*ui+B*uj+C0*uk)*k,v=(A*vi+B*vj+C0*vk)*l,d0=zk+A*zi+B*zj;
    const dw=ax*q0+bx*q1+cx*q2,du=(ax*ui+bx*uj+cx*uk)*k,dv=(ax*vi+bx*vj+cx*vk)*l,dd=ax*zi+bx*zj,last=mh-1;
    let x0=u/w,y0=v/w;
    for(let at=0;at<=n;at+=8){
     const e=Math.min(8,n-at+1),t=at+e,x1=(u+du*t)/(w+dw*t),y1=(v+dv*t)/(w+dw*t),dx=(x1-x0)/e|0,dy=(y0-y1)/e|0;
     let x=x0+mw*2048-1024|0,y=l-1024-y0|0,o=off+at,d=d0+dd*at;x0=x1;y0=y1;
     for(const end=o+e;o<end;o++,x+=dx,y+=dy,d+=dd){
      if(d>zbuf[o])continue;
      let tx=x>>11;if(tx>=mw)tx-=mw;
      const sx=x>>6&31,sy=y>>6&31,ty=y>>11,nx=tx+1===mw?0:tx+1,r0=(ty<0?0:ty)*mw,r1=(ty<last?ty+1:last)*mw;
      const p=data[r0+tx],q=data[r0+nx],r=data[r1+tx],s=data[r1+nx],ks=sx*sy>>5,kq=sx-ks,kr=sy-ks,kp=32-sx-kr;
      words[o]=((p&0xff00ff)*kp+(q&0xff00ff)*kq+(r&0xff00ff)*kr+(s&0xff00ff)*ks>>>5)&0xff00ff|((p>>>8&0xff)*kp+(q>>>8&0xff)*kq+(r>>>8&0xff)*kr+(s>>>8&0xff)*ks<<3)&0xff00|0xff000000
     }
    }
    continue
   }
   if(picture){
    // As above: sums that grow by the same step, and one division a pixel.
    const data=map.words,q0=1/wi,q1=1/wj,q2=1/wk,C0=1-A-B;
    let w=A*q0+B*q1+C0*q2,u=(A*ui+B*uj+C0*uk)*mu,v=(A*vi+B*vj+C0*vk)*mv;
    const dw=ax*q0+bx*q1+cx*q2,du=(ax*ui+bx*uj+cx*uk)*mu,dv=(ax*vi+bx*vj+cx*vk)*mv;
    for(;px<=to&&A>=-.00001&&B>=-.00001&&A+B<=1.00001;px++,A+=ax,B+=bx,off++,w+=dw,u+=du,v+=dv){
     const d=zk+A*zi+B*zj,z=zbuf[off];
     if(d>z+.0000001||d< -1||d>1||turn<turns[off]&&d>=z-.0000001)continue;
     zbuf[off]=d;turns[off]=turn;
     const inv=1/w;let tx=Math.floor(u*inv),ty=Math.floor(mv-v*inv);
     if(tx<0||tx>=mw)tx=(mw+tx%mw)%mw;if(ty<0||ty>=mh)ty=(mh+ty%mh)%mh;
     words[off]=data[tx+ty*mw]
    }
    continue
   }
   for(;px<=to&&A>=-.00001&&B>=-.00001&&A+B<=1.00001;px++,A+=ax,B+=bx,off++){
    const d=zk+A*zi+B*zj;
    if(d< -1||d>1||d>zbuf[off]+.0000001)continue;
    const p=off*4;
    if(solid){
     pixels[p]=rk+A*ri+B*rj;pixels[p+1]=gk+A*gi+B*gj;pixels[p+2]=bk+A*bi+B*bj;pixels[p+3]=255;
     continue
    }
    let r,g,b,opacity=strength;
    if(map){
     const C=1-A-B,inv=1/(A/a[i+3]+B/a[j+3]+C/a[k+3]);
     const tx=Math.floor((A*a[i+4]+B*a[j+4]+C*a[k+4])*inv*tex.repeat.x*map.width);
     const ty=Math.floor((1-(A*a[i+5]+B*a[j+5]+C*a[k+5])*inv)*tex.repeat.y*map.height);
     const o=4*((map.width+tx%map.width)%map.width+((map.height+ty%map.height)%map.height)*map.width);
     opacity*=map.data[o+3]/255;if(opacity<.012)continue;
     r=map.data[o];g=map.data[o+1];b=map.data[o+2]
    }else{
     r=rk+A*ri+B*rj;g=gk+A*gi+B*gj;b=bk+A*bi+B*bj
    }
    if(write)zbuf[off]=d;
    if(opacity===1){
     pixels[p]=r;pixels[p+1]=g;pixels[p+2]=b;pixels[p+3]=255
    }else if(seeThrough){
     const dstA=pixels[p+3]/255,outA=opacity+dstA*(1-opacity);
     if(outA>0){
      const kDst=dstA*(1-opacity)/outA,kSrc=opacity/outA;
      pixels[p]=r*kSrc+pixels[p]*kDst;pixels[p+1]=g*kSrc+pixels[p+1]*kDst;pixels[p+2]=b*kSrc+pixels[p+2]*kDst;pixels[p+3]=Math.min(255,Math.round(outA*255))
     }
    }else{
     pixels[p]=r*opacity+pixels[p]*(1-opacity);pixels[p+1]=g*opacity+pixels[p+1]*(1-opacity);pixels[p+2]=b*opacity+pixels[p+2]*(1-opacity);pixels[p+3]=255
    }
   }
  }
 }
 // How far away the middle of a shape is, less its size.
 function nearest(m){
  const {center,radius}=m.geometry.boundingSphere,q=m.matrixWorld.elements,k=clip.elements,x=q[0]*center.x+q[4]*center.y+q[8]*center.z+q[12],y=q[1]*center.x+q[5]*center.y+q[9]*center.z+q[13],z=q[2]*center.x+q[6]*center.y+q[10]*center.z+q[14];
  return k[3]*x+k[7]*y+k[11]*z+k[15]+radius*Math.hypot(q[0],q[1],q[2])
 }
 // `halt` is asked between two shapes. Once it says yes the picture is left unfinished: the
 // canvas keeps the one before, and false tells the caller to draw again.
 function render(scene,cam,halt=null){
  if(!W||!H)return true;
  const bg=scene.background||sky;
  const clearAlpha=alpha&&!scene.background;
  const r0=clearAlpha?0:tint(bg.r),g0=clearAlpha?0:tint(bg.g),b0=clearAlpha?0:tint(bg.b),a0=clearAlpha?0:255;
  scene.updateMatrixWorld();cam.updateMatrixWorld();clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  zs=zbuf;rgba=pixels;rgbas=packed;wide=W;high=H;seeThrough=clearAlpha;
  const color=(r0<<24)|(g0<<16)|(b0<<8)|a0;
  const stable=fixed.size&&seen&&background===color&&lastClip.equals(clip);
  if(!stable)ready=false;
  if(ready){pixels.set(plate);zbuf.set(depth)}
  else{
   zbuf.fill(1e9);
   if(clearAlpha)pixels.fill(0);
   else{
    // Read the first pixel back as a word to respect host byte order.
    pixels[0]=r0;pixels[1]=g0;pixels[2]=b0;pixels[3]=a0;
    packed.fill(packed[0])
   }
  }
  turn=0;turns.fill(0);transparent.length=0;frustum.setFromProjectionMatrix(clip);
  function draw(m){
   if(!m.geometry||!m.material||!m.material.visible||!frustum.intersectsObject(m))return;
   const geo=m.geometry,{position:pos,normal,color}=geo.attributes;
   if(!pos||!normal)return;
   e=mat.multiplyMatrices(clip,m.matrixWorld).elements;near=cam.near;
   const reach=hides(boxOf(geo,pos),e,near);if(reach<0)return;
   world=m.matrixWorld;f=null;front=world.determinant()<0?-1:1;
   material=m.material;tex=material.map;tile=tex?dataOf(tex):null;c=material.color;opaque=!tile&&material.opacity===1&&material.depthWrite;
   shiny=!!(material.isMeshPhongMaterial||material.isMeshStandardMaterial);light=shiny||!!material.isMeshLambertMaterial;
   col=color;uv=geo.attributes.uv;src=pos.array;nr=normal.array;rgb=col?.array;stride=pos.data?.stride||3;no=normal.offset||0;cc=col?.offset||0;
   // Most triangles of a full home are smaller than a pixel or face away. So only
   // the place on the screen is worked out for every vertex; depth and colour
   // follow for the triangles that show.
   const total=pos.count,index=geo.index?.array,count=index?.length||total,close=reach===0;
   if(flat.length<total*2){flat=new Float32Array(total*2);deep=new Float32Array(total)}
   if(found.length<count/3)found=new Int32Array(Math.ceil(count/3));
   place(src,stride,total,e,near,W,H,flat,close?deep:null);
   if(!tex){
    if(light&&fixed.has(m))bytes=shadesOf(m,geo,material,col);
    else{if(loose.length<total*4)loose=new Uint8Array(total*4);else loose.fill(0,0,total*4);bytes=loose}
   }
   const show=sift(index||countTo(count),count,flat,close?deep:null,near,front,W-1,H-1,found);
   for(let q=0;q<show;q++){
    const n=found[q],i=index?index[n]:n,j=index?index[n+1]:n+1,k=index?index[n+2]:n+2;
    if(close&&(deep[i]<near||deep[j]<near||deep[k]<near)){across(i,j,k);continue}
    take(i,0);take(j,9);take(k,18);triangle(0,9,18)
   }
  }
  // Solid scenery from near to far, so that a pixel is seldom coloured twice and
  // what stands behind a wall is passed over. `turn` is its place in the old
  // order: where two sides lie in one plane, the later one still wins. Glass and
  // pictures need everything before them to be there, so they split the row.
  function paintFixed(){
   let row=[],place=0;
   const flush=()=>{row.sort((a,b)=>a.near-b.near);for(const q of row){if(halt?.())return false;turn=q.turn;draw(q.m)}row=[];return true};
   for(const m of fixed){
    place++;if(!m.geometry?.attributes.position||!m.material||!frustum.intersectsObject(m))continue;
    const k=m.material,plain=(!k.map||dataOf(k.map).full)&&k.opacity===1&&k.depthWrite;if(!plain&&!flush())return false;
    row.push({m,turn:place,near:nearest(m)});if(!plain&&!flush())return false
   }
   if(!flush())return false;turn=65535;return true
  }
  const paintFar=()=>{for(const m of far)if(m.visible)draw(m)};
  if(fixed.size&&!ready){
   if(!paintFixed())return false;
   paintFar();
   // Kept at once: the next picture is often the same, and a copy costs far less than
   // drawing the whole home again.
   plate??=new Uint8ClampedArray(pixels.length);depth??=new Float32Array(zbuf.length);
   plate.set(pixels);depth.set(zbuf);ready=seen=true;lastClip.copy(clip);background=color
  }
  scene.traverseVisible(m=>{if(m.isMesh){if(m.material.transparent){if(!far.has(m))transparent.push(m)}else if(!fixed.has(m)&&!far.has(m))draw(m)}});
  if(!fixed.size)paintFar();
  for(const m of transparent)draw(m);
  ctx.putImageData(buffer,0,0);return true
 }
 return {cpu:true,render,setStatic,backdrop,setPixelRatio(){},setSize(w,h,style=false,scale=1){
  const r=Math.min(1.4,Math.sqrt(pixelLimit/Math.max(1,w*h)))*scale;
  const width=Math.max(1,Math.round(w*r)),height=Math.max(1,Math.round(h*r));
  if(W===width&&H===height&&canvas.width===width&&canvas.height===height&&buffer)return;
  plate=depth=null;ready=seen=false;
  W=canvas.width=width;H=canvas.height=height;
  buffer=ctx.createImageData(W,H);pixels=buffer.data;packed=new Uint32Array(pixels.buffer,pixels.byteOffset,W*H);zbuf=new Float32Array(W*H);turns=new Uint16Array(W*H)
 },dispose(){fixed.clear();far.clear();transparent.length=0;plate=depth=flat=deep=loose=found=order=turns=bytes=zs=rgba=rgbas=src=nr=rgb=col=uv=world=material=tile=tex=buffer=pixels=packed=zbuf=null},forceContextLoss(){}}
}
