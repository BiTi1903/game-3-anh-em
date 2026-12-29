import {timed} from './frame-meter.js?v=86182a19d968';
import * as T from './three.module.min.js?v=86182a19d968';

import {frameRates,preset} from './preferences.js?v=86182a19d968';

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
export function gameSurface(canvas,{cpu=false,alpha=false,pixelLimit=150000,budget=960000,dpr=1.5,smooth=false,minScale=.55}={}){
 const mode=globalThis.document?.body?.dataset?.graphics;
 const renderer=cpu?software(canvas,alpha,pixelLimit):rendererFor(canvas,alpha,{antialias:mode==='detail'||smooth&&mode!=='speed',pixelLimit});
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
 const pace=frameRates[preset(pick('graphics'))];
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
export function rendererFor(canvas,alpha=false,{antialias=true,pixelLimit}={}){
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
export function software(canvas,alpha,pixelLimit=302000){
 const ctx=canvas.getContext('2d',{alpha}),maps=new WeakMap(),clip=new T.Matrix4(),mat=new T.Matrix4(),norm=new T.Matrix3();
 const transparent=[],frustum=new T.Frustum(),sky=new T.Color(0x83d6ff);
 let W,H,buffer,pixels,packed,zbuf,view=new Float32Array(0);
 const dataOf=t=>{
  if(maps.has(t))return maps.get(t);
  const img=t.image,a=img.getContext('2d').getImageData(0,0,img.width,img.height);
  const raw={width:a.width,height:a.height,data:a.data};maps.set(t,raw);return raw
 };
 const colors=new Uint8Array(1025);
 for(let i=0;i<1025;i++)colors[i]=Math.round(255*Math.pow(i/1024,.45));
 const tint=c=>colors[Math.min(1024,Math.max(0,c*1024|0))];
 // Cache only opaque scenery and its depth. The camera, layout, and
 // visibility must all agree before using it behind animated objects.
 // World-space lighting does not change when the camera turns. Cache
 // three bytes per vertex only for static meshes until setStatic runs again.
 const fixed=new Map(),lastClip=new T.Matrix4();
 let plate,depth,ready=false,seen=false,background;
 function setStatic(...roots){
  fixed.clear();ready=seen=false;
  for(const root of roots)root.traverseVisible(m=>{if(m.isMesh&&!m.material.transparent)fixed.set(m,null)})
 }
 function render(scene,cam){
  if(!W||!H)return;
  const bg=scene.background||sky;
  const clearAlpha=alpha&&!scene.background;
  const r0=clearAlpha?0:tint(bg.r),g0=clearAlpha?0:tint(bg.g),b0=clearAlpha?0:tint(bg.b),a0=clearAlpha?0:255;
  scene.updateMatrixWorld();cam.updateMatrixWorld();clip.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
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
  transparent.length=0;frustum.setFromProjectionMatrix(clip);
  function draw(m){
   if(!m.geometry||!m.material||!m.material.visible||!frustum.intersectsObject(m))return;
   const geo=m.geometry,attrs=geo.attributes,pos=attrs.position,normal=attrs.normal,col=attrs.color,uv=attrs.uv;
   if(!pos||!normal)return;
   const material=m.material,tex=material.map,index=geo.index?.array,c=material.color;
   const map=tex?dataOf(tex):null,light=material.isMeshLambertMaterial||material.isMeshPhongMaterial||material.isMeshStandardMaterial;
   const baked=fixed.get(m);
   const e=mat.multiplyMatrices(clip,m.matrixWorld).elements;
   const f=light&&!baked&&!tex?norm.getNormalMatrix(m.matrixWorld).elements:null;
   const paint=baked===null&&f?new Uint8Array(pos.count*3):null;
   const size=pos.count*9,near=cam.near;
   if(view.length<size+36)view=new Float32Array(size+36);
   const a=view,src=pos.array,nr=normal.array,stride=pos.data?.stride||3,no=normal.offset||0,cc=col?.offset||0,rgb=col?.array;
   for(let i=0,j=0,k=0;i<size;i+=9,j+=stride,k+=2){
    const x=src[j],y=src[j+1],z=src[j+2],w=e[3]*x+e[7]*y+e[11]*z+e[15],inv=w<near?-1:1/w;
    a[i]=(1+(e[0]*x+e[4]*y+e[8]*z+e[12])*inv)*W*.5;
    a[i+1]=(1-(e[1]*x+e[5]*y+e[9]*z+e[13])*inv)*H*.5;
    a[i+2]=(e[2]*x+e[6]*y+e[10]*z+e[14])*inv;
    a[i+3]=w;
    // Textured triangles sample the map directly and never read vertex colours.
    if(tex){a[i+4]=uv.array[k]*inv;a[i+5]=uv.array[k+1]*inv;continue}
    if(baked){
     const offset=i/3;
     a[i+6]=baked[offset];a[i+7]=baked[offset+1];a[i+8]=baked[offset+2];continue
    }
    let br=1,rim=0;
    if(light){
     const xx=nr[j+no],yy=nr[j+no+1],zz=nr[j+no+2];
     const nx=f[0]*xx+f[3]*yy+f[6]*zz,ny=f[1]*xx+f[4]*yy+f[7]*zz,nz=f[2]*xx+f[5]*yy+f[8]*zz;
     const invN=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
     const ux=nx*invN,uy=ny*invN,uz=nz*invN;
     const key=Math.max(0,ux*.38+uy*.84+uz*.39);
     const fill=Math.max(0,-ux*.45+uy*.35+uz*.4);
     rim=material.isMeshPhongMaterial||material.isMeshStandardMaterial?Math.pow(1-Math.min(1,Math.abs(uz)),2.4)*.16:0;
     br=.72+.5*key+.12*fill+rim
    }
    const rC=(col?rgb[j+cc]:c.r)*br+rim*.35,gC=(col?rgb[j+cc+1]:c.g)*br*.995+rim*.35,bC=(col?rgb[j+cc+2]:c.b)*br*.985+rim*.42;
    a[i+6]=tint(rC);a[i+7]=tint(gC);a[i+8]=tint(bC);
    if(paint){
     const offset=i/3;
     paint[offset]=a[i+6];paint[offset+1]=a[i+7];paint[offset+2]=a[i+8]
    }
   }
   if(paint)fixed.set(m,paint);
   const count=index?.length||pos.count,front=m.matrixWorld.determinant()<0?-1:1;
   // Clip triangles crossing the eye plane before division. Invisible geometry
   // behind the camera must never cover the player's hands or fill the frame.
   function cut(i,j,out){
    const wi=a[i+3],wj=a[j+3],t=(near-wi)/(wj-wi),fi=wi<near?-1:wi,fj=wj<near?-1:wj;
    for(let k=0;k<9;k++){
     const o=k===0?W/2:k===1?H/2:0;
     a[out+k]=k>=6?a[i+k]*(1-t)+a[j+k]*t:o+((a[i+k]-o)*fi*(1-t)+(a[j+k]-o)*fj*t)/near
    }
    a[out+2]=-1;a[out+3]=near
   }
   for(let n=0;n<count;n+=3){
    const i=index?index[n]*9:n*9,j=index?index[n+1]*9:i+9,k=index?index[n+2]*9:i+18;
    const u=a[i+3]<near,v=a[j+3]<near,w=a[k+3]<near;
    if(!u&&!v&&!w){triangle(i,j,k);continue}
    if(u&&v&&w)continue;
    const poly=[i,j,k];let out=size;
    for(let q=0;q<3;q++){
     const A=poly[q],B=poly[(q+1)%3];
     if(a[A+3]>=near){for(let r=0;r<9;r++)a[out+r]=a[A+r];out+=9}
     if((a[A+3]>=near)!==(a[B+3]>=near)){cut(A,B,out);out+=9}
    }
    triangle(size,size+9,size+18);if(out>size+27)triangle(size,size+18,size+27)
   }
   function triangle(i,j,k){
    const x=a[i],y=a[i+1],u=a[j],v=a[j+1],s=a[k],t=a[k+1];
    if((x<0&&u<0&&s<0)||(x>=W&&u>=W&&s>=W)||(y<0&&v<0&&t<0)||(y>=H&&v>=H&&t>=H))return;
    if(a[i+2]<-1&&a[j+2]<-1&&a[k+2]<-1)return;
    const det=(v-t)*(x-s)+(s-u)*(y-t);
    if(det*front>=-.02)return;
    const L=Math.max(0,Math.ceil(Math.min(x,u,s))),R=Math.min(W-1,Math.floor(Math.max(x,u,s)));
    const top=Math.max(0,Math.ceil(Math.min(y,v,t))),bot=Math.min(H-1,Math.floor(Math.max(y,v,t)));
    if(L>R||top>bot)return;
    const ax=(v-t)/det,ay=(s-u)/det,bx=(t-y)/det,by=(x-s)/det,cx=-ax-bx;
    const zk=a[k+2],zi=a[i+2]-zk,zj=a[j+2]-zk,write=material.depthWrite,solid=!map&&material.opacity===1;
    const rk=a[k+6],gk=a[k+7],bk=a[k+8],ri=a[i+6]-rk,rj=a[j+6]-rk,gi=a[i+7]-gk,gj=a[j+7]-gk,bi=a[i+8]-bk,bj=a[j+8]-bk;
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
     for(let px=from;px<=to;px++,A+=ax,B+=bx,off++){
      if(A<-.00001||B<-.00001||A+B>1.00001)continue;
      const d=zk+A*zi+B*zj;
      if(d< -1||d>1||d>zbuf[off]+.0000001)continue;
      const p=off*4;
      if(solid){
       if(write)zbuf[off]=d;
       pixels[p]=rk+A*ri+B*rj;pixels[p+1]=gk+A*gi+B*gj;pixels[p+2]=bk+A*bi+B*bj;pixels[p+3]=255;
       continue
      }
      let r,g,b,opacity=material.opacity;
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
      }else if(clearAlpha){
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
  }
  if(fixed.size&&!ready){
   for(const m of fixed.keys())draw(m);
   if(stable){
    plate??=new Uint8ClampedArray(pixels.length);depth??=new Float32Array(zbuf.length);
    plate.set(pixels);depth.set(zbuf);ready=true
   }
   seen=true;lastClip.copy(clip);background=color
  }
  scene.traverseVisible(m=>{if(m.isMesh){if(m.material.transparent)transparent.push(m);else if(!fixed.has(m))draw(m)}});
  for(const m of transparent)draw(m);
  ctx.putImageData(buffer,0,0)
 }
 return {cpu:true,render,setStatic,setPixelRatio(){},setSize(w,h,style=false,scale=1){
  const r=Math.min(1.4,Math.sqrt(pixelLimit/Math.max(1,w*h)))*scale;
  const width=Math.max(1,Math.round(w*r)),height=Math.max(1,Math.round(h*r));
  if(W===width&&H===height&&canvas.width===width&&canvas.height===height&&buffer)return;
  plate=depth=null;ready=seen=false;
  W=canvas.width=width;H=canvas.height=height;
  buffer=ctx.createImageData(W,H);pixels=buffer.data;packed=new Uint32Array(pixels.buffer,pixels.byteOffset,W*H);zbuf=new Float32Array(W*H)
 },dispose(){fixed.clear();transparent.length=0;plate=depth=view=buffer=pixels=packed=zbuf=null},forceContextLoss(){}}
}
