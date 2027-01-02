// Draws one hall behind an outfit: models lit in Blender (scripts/kit/halls.py), a painted sky, a floor that
// mirrors, and what moves by itself. It knows nothing of the page, so it runs in hall-worker.js as well as here.
import * as T from './three.module.min.js?v=5027aef10d0d';
import {rendererFor} from './render.js?v=5027aef10d0d';
import {looks,skyKit} from './hall-looks.js?v=5027aef10d0d';

// ---- The file, see `save` in scripts/kit/halls_kit.py -----------------------------------------------
function read(buffer){
 const raw=new Uint8Array(buffer),long=new DataView(buffer).getUint32(4,true);
 if(new TextDecoder().decode(raw.subarray(0,4))!=='HAL1')throw Error('hall');
 const head=JSON.parse(new TextDecoder().decode(raw.subarray(8,8+long)));let at=8+long;
 // Every number is the step from the one before, low bytes first, then the high ones.
 const words=(n,out,from,stride)=>{let was=0;for(let i=0;i<n;i++){const d=raw[at+i]|raw[at+n+i]<<8;was=was+((d>>>1)^-(d&1))&65535;out[from+i*stride]=was}at+=n*2};
 return head.map(({part,corners,faces,both,low,size})=>{
  const place=new Uint16Array(corners*4),rest=new Uint8Array(corners*12),order=new Uint16Array(faces*3);
  for(let a=0;a<3;a++)words(corners,place,a,4);
  for(const c of [0,1,2,4,5,6,7,8,9,10,11]){let was=0;for(let i=0;i<corners;i++)rest[i*12+c]=was=was+raw[at+i]&255;at+=corners}
  words(faces*3,order,0,1);
  return {part,both,grid:[...low,size],place,rest,order}
 })
}
const files=new Map();
export function hallFile(name){
 let file=files.get(name);
 if(file)files.delete(name);
 else{
  file=fetch(new URL('art/hall-'+name+'.bin',import.meta.url)).then(r=>{if(!r.ok)throw Error(r.status);return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}).then(read);
  file.catch(()=>files.delete(name))
 }
 files.set(name,file);
 if(files.size>3)files.delete(files.keys().next().value);
 return file
}

// ---- Light ------------------------------------------------------------------------------------------
const PI='3.14159265';
const words=`precision highp float;precision highp sampler2D;
uniform vec3 uSun,uInk,uEye;uniform vec4 uAir,uDof;uniform float uTime,uExpo;uniform sampler2D uSky,uRoom;
vec2 wayOf(vec3 d){return vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.)));}
vec3 skyAt(vec3 d){vec2 w=wayOf(d);return textureLod(uSky,vec2(w.x/3.6+.5,(w.y+.42)/1.92),0.).rgb;}
vec3 roomAt(vec3 d,float soft){vec2 w=wayOf(d);return textureLod(uRoom,vec2(w.x/(2.*${PI})+.5,w.y/${PI}+.5),soft).rgb;}
float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
// From light to the numbers of the screen, with a soft shoulder.
vec3 show(vec3 c){c=max(c*uExpo,0.);float l=dot(c,vec3(.25,.6,.15));c=max(mix(vec3(l),c,1.18),0.);vec3 film=c/(c+.172)*1.04-.012;
 // Keep colour in the brightest trim, tint just the shadows a cool violet.
 return clamp(film+vec3(.018,.011,.04)*pow(1.-clamp(l,0.,1.),4.),0.,1.);}
vec3 misty(vec3 c,vec3 away){float far=length(away);vec3 v=away/far;return mix(c,roomAt(normalize(vec3(v.x,max(v.y,0.)*.6+.03,v.z)),2.5),(1.-exp(-max(0.,far-uAir.x)*uAir.y))*uAir.z);}
float blur(float far){return smoothstep(uDof.x,uDof.y,far)*uDof.z;}
#ifdef DIRECT
#define DONE(c,f) vec4(show(c),1.)
#else
#define DONE(c,f) vec4(min(c,vec3(24.)),blur(f))
#endif
`;
const solidVertex=`in vec4 nor,lit,surf;uniform vec4 uGrid;uniform vec2 uFlip;uniform float uTime;out vec3 vAt,vN;out vec4 vC,vS;
void main(){vec3 p=position*uGrid.w+uGrid.xyz;float a=uTime*1.3+p.x*1.1+p.z*.8;p+=vec3(sin(a)*.05+sin(a*2.7+p.y*3.)*.014,sin(a*1.9)*.008,cos(a*.8)*.036)*surf.w;
 vec4 w=modelMatrix*vec4(p,1.);vAt=w.xyz;vN=mat3(modelMatrix)*nor.xyz;if(uFlip.x>.5){vAt.y=2.*uFlip.y-vAt.y;vN.y=-vN.y;}
 vC=lit;vS=surf;gl_Position=projectionMatrix*viewMatrix*w;}`;
const solidFragment=words+`in vec3 vAt,vN;in vec4 vC,vS;uniform vec2 uFlip,uSize;uniform vec4 uFeet,uFloor;uniform vec3 uTint;uniform sampler2D uMirror;out vec4 pc;
void main(){
 if(uFlip.x>.5&&vAt.y<uFlip.y+.004)discard;
 vec3 away=vAt-uEye;float far=length(away);vec3 v=away/far,n=normalize(vN);if(dot(n,v)>0.)n=n-2.*dot(n,v)*v;
 vec3 lit=pow(vC.rgb,vec3(2.2))*4.;float open=vC.a,gloss=vS.x,glow=vS.z,flow=step(.25,vS.y)*step(vS.y,.75),metal=vS.y*(1.-flow),seen=open*open;
 float bright=max(lit.r,max(lit.g,lit.b));vec3 tint=lit/max(bright,.02);
 float floorish=step(.97,n.y)*step(.97,gloss)*step(abs(vAt.y-uFloor.x),uFloor.y)*(1.-metal);
 if(floorish>.5&&uFloor.w>0.){float t=uTime*.5;vec2 p=vAt.xz*1.7;n=normalize(vec3((n2(p+t)-.5+.5*(n2(p*2.7-t)-.5))*uFloor.w,1.,(n2(p+31.-t)-.5+.5*(n2(p*2.7+9.+t)-.5))*uFloor.w));}
 float face=max(0.,-dot(n,v)),edge=pow(1.-face,4.);vec3 r=reflect(v,n),c=lit;
 // Where the players stand it is darker.
 if(vN.y>.5&&vAt.y<.3){vec4 dx=vAt.x-uFeet;dx=exp(-(dx*dx*5.5+vAt.z*vAt.z*8.));c*=1.-.62*max(max(dx.x,dx.y),max(dx.z,dx.w));}
 if(floorish>.5){
  // Thin veins in the polished stone only. Water already has its own normals.
#ifdef MIRROR
  if(uFloor.w==0.&&far<22.){
   vec2 tile=vAt.xz*1.8;
   float vein=abs(n2(tile+2.*n2(tile*.65))-.5);
   c*=.91+.15*n2(tile*6.)+.22*(1.-smoothstep(.01,.06,vein));
  }
#endif
  vec2 uv=gl_FragCoord.xy/uSize+n.xz*.16/max(1.,far*.16);
#ifdef MIRROR
  vec4 m=textureLod(uMirror,uv,uFloor.w>0.?.45:.65);
#else
  vec4 m=vec4(0.);
#endif
  vec3 up=vec3(r.x,abs(r.y),r.z),s=mix(roomAt(up,1.5),skyAt(up),.6)*(1.-m.a)+m.rgb;
  c=mix(c,s*mix(vec3(1.),uTint,.5),uFloor.z*(.42+.58*edge));
 }else{
  vec3 h=normalize(uSun-v);float nh=max(0.,dot(n,h)),soft=(1.-gloss)*6.;vec3 a=roomAt(r,soft+1.);
  c=mix(c,lit*.42+tint*a*(.35+.75*seen)*1.25,metal*.85);
  c+=uInk*pow(nh,mix(10.,180.,gloss*gloss))*gloss*gloss*1.5*seen*mix(vec3(1.),tint,metal);
  // A narrow highlight from the opposite side picks out bevels and metal threads.
  float rim=max(0.,dot(n,normalize(vec3(-uSun.x,.32,.85)-v)));
  c+=mix(vec3(.68,.8,1.),tint,metal)*pow(rim,64.)*gloss*gloss*seen*(.24+.68*metal);
  c+=a*(edge*(.12+.60*gloss)+.06*gloss*gloss)*seen*(1.-metal);
 }
 // The stone band of the 1.55 m dais (halls_kit.py). Inlay follows the model, including in the mirror.
 float radius=length(vAt.xz);
 if(abs(vAt.y)<.018&&n.y>.95&&radius>.88&&radius<1.44){
  float angle=atan(vAt.z,vAt.x),petal=cos(angle*16.),band=abs(radius-1.16);
  float width=max(.009,far*.0014),line=min(abs(band-.228),abs(band-.17*abs(petal)));
  float cut=1.-smoothstep(.0,width,line);
  float jewel=1.-smoothstep(.048,.048+width,band+abs(sin(angle*8.))*.21);
  vec3 enamel=mix(vec3(1.15,.63,.18),uInk,.35);
  float gleam=pow(.5+.5*cos(angle*2.+uTime*.65),8.);
  c=mix(c,enamel*(.35+gleam),cut);
  c=mix(c,uInk*(1.4+gleam*2.),jewel);
 }
 if(flow>.5){float k=n2(vec2((vAt.x+vAt.z)*7.,vAt.y*1.1+uTime*2.6)),j=n2(vec2((vAt.x+vAt.z)*19.,vAt.y*2.4+uTime*4.2));c=c*(.72+.5*k)+.75*smoothstep(.55,.95,k*.55+j*.5)*(.4+.6*seen);}
 c+=lit*glow*(.55+.12*sin(uTime*1.7+vAt.x*3.+vAt.z*2.));
 pc=DONE(misty(c,away),far);
#ifndef DIRECT
 if(uFlip.x>.5)pc.a=1.;
#endif
}`;
// A triangle over the whole picture
const coverVertex='out vec2 vUv;void main(){vUv=position.xy*.5+.5;gl_Position=vec4(position.xy,1.,1.);}';
const skyFragment=words+`in vec2 vUv;uniform mat4 uBack,uTurn;out vec4 pc;
void main(){vec4 p=uBack*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(mat3(uTurn)*(p.xyz/p.w)),c=skyAt(d);c+=(h2(gl_FragCoord.xy)-.5)*.006;pc=DONE(c,900.);}`;
const paintFragment=body=>`precision highp float;in vec2 vUv;uniform float uAll;uniform vec3 uSun,uInk,uHigh,uSide,uLow;out vec4 pc;
${skyKit}
vec3 sky(vec3 d){vec3 c=ground(d);${body} return c;}
void main(){float a=uAll>.5?(vUv.x-.5)*2.*${PI}:(vUv.x-.5)*3.6,b=uAll>.5?(vUv.y-.5)*${PI}:vUv.y*1.92-.42;pc=vec4(max(sky(vec3(sin(a)*cos(b),sin(b),-cos(a)*cos(b))),0.),1.);}`;

// Petals, sparks, snow, stars. Each is a small card that lives in a box of air.
const moteVertex=`in vec4 seed;uniform float uTime,uPx;uniform vec3 uLow,uWide,uWind;uniform vec4 uKind;uniform vec3 uA,uB;out vec2 vUv;out vec4 vC;out float vFar;
void main(){vec3 s=fract(seed.xyz+uWind*(.6+.8*seed.w)*uTime/uWide),p=uLow+s*uWide;float w=seed.w*6.283,t=uTime;
 p+=vec3(sin(t*.7+w*3.)*.35,sin(t*.5+w*7.)*.18,cos(t*.6+w*5.)*.3)*uKind.y;
 float size=uKind.x*(.55+.9*fract(seed.w*7.3)),on=smoothstep(0.,.12,s.y)*smoothstep(1.,.86,s.y);vec3 q;
 if(uKind.z<.5||uKind.z>3.5){float a=t*(1.+seed.w)+w*4.,b=t*.9*(.6+seed.x)+w;vec3 i=vec3(cos(a),sin(a)*.5,sin(a)*.8),j=vec3(-sin(b)*.5,cos(b),sin(b)*.7);p+=(i*position.x+j*position.y)*size;on*=.75+.25*sin(a);q=(viewMatrix*vec4(p,1.)).xyz;}
 else{q=(viewMatrix*vec4(p,1.)).xyz;q.xy+=position.xy*size;if(uKind.z<2.5)on*=.35+.65*pow(.5+.5*sin(t*(1.2+2.*seed.x)+w*9.),2.);}
 vUv=position.xy;vC=vec4(mix(uA,uB,fract(seed.w*13.7)),on);vFar=-q.z;gl_Position=projectionMatrix*vec4(q,1.);}`;
const moteFragment=words+`in vec2 vUv;in vec4 vC;in float vFar;uniform vec4 uKind;out vec4 pc;
void main(){float r=length(vUv),k;
 if(uKind.z<.5){vec2 p=vUv*vec2(1.25,1.);p.x/=.62+.38*p.y;k=smoothstep(1.,.86,length(p))*(1.-smoothstep(.0,.14,-p.y-.72));}
 else if(uKind.z<1.5)k=pow(max(0.,1.-r),2.4)*1.6;
 else if(uKind.z<2.5){vec2 a=abs(vUv);float ray=max(0.,1.-r);
  k=ray*ray*(.6+1.5*(1.-smoothstep(0.,.12,min(a.x,a.y))))+1.6*exp(-48.*r*r);}
 else if(uKind.z<3.5)k=smoothstep(1.,.35,r)*.9;
 else k=smoothstep(1.,.9,abs(vUv.x)*3.+abs(vUv.y))*(.7+.3*step(0.,vUv.x));
 k*=vC.a;if(k<.01)discard;
 vec3 c=vC.rgb;if(uKind.z<.5||uKind.z>3.5)c*=.75+.45*vUv.y*.5+.25;
#ifdef DIRECT
 c=show(c);
#endif
 pc=vec4(c*k,uKind.w*k);
#ifndef DIRECT
 pc.a=uKind.w*k*blur(vFar);
#endif
}`;
// Shafts of light and curtains of the northern light: both only add.
const beamVertex='in vec2 run;uniform vec3 uEye;out vec2 vRun;out vec3 vAt,vN;void main(){vRun=run;vec4 w=modelMatrix*vec4(position,1.);vAt=w.xyz;vN=normal;gl_Position=projectionMatrix*viewMatrix*w;}';
const beamFragment=words+`in vec2 vRun;in vec3 vAt,vN;uniform vec4 uBeam;uniform float uCurtain;out vec4 pc;
void main(){float k;vec3 c=uBeam.rgb;
 if(uCurtain>.5){float u=vRun.x,y=vRun.y,t=uTime;float f=n2(vec2(u*3.2+t*.05,t*.07))*.65+n2(vec2(u*11.-t*.12,t*.1))*.35,s=n2(vec2(u*46.+t*.3,t*.16));k=smoothstep(0.,.07,y)*pow(1.-y,1.7)*(.18+1.15*f*f)*(.55+.75*s)*smoothstep(0.,.12,u)*smoothstep(1.,.88,u)*2.;
  c=mix(mix(c,c.brg,.15),mix(c.gbr,vec3(.75,.35,1.2),.75),smoothstep(.12,.72,y+.2*(s-.5)));}
 else{vec3 v=normalize(vAt-uEye);float e=abs(dot(normalize(vN),v));k=pow(e,1.6)*smoothstep(0.,.05,vRun.y)*pow(1.-vRun.y,1.25)*(.72+.4*n2(vec2(vRun.x*14.,vRun.y*2.-uTime*.06)));}
 c*=k*uBeam.a;
#ifdef DIRECT
 c=show(c)*.8;
#endif
 pc=vec4(c,0.);}`;
const downFragment=words+`in vec2 vUv;uniform sampler2D uFrom;uniform vec2 uStep;out vec4 pc;
void main(){vec2 s=uStep;pc=vec4((texture(uFrom,vUv).rgb*4.+texture(uFrom,vUv+s).rgb+texture(uFrom,vUv-s).rgb+texture(uFrom,vUv+vec2(s.x,-s.y)).rgb+texture(uFrom,vUv-vec2(s.x,-s.y)).rgb)/8.,1.);}`;
const upFragment=words+`in vec2 vUv;uniform sampler2D uFrom,uMore;uniform vec2 uStep;uniform float uKeep;out vec4 pc;
void main(){vec2 s=uStep;vec3 c=texture(uFrom,vUv+vec2(s.x,0)).rgb*2.+texture(uFrom,vUv-vec2(s.x,0)).rgb*2.+texture(uFrom,vUv+vec2(0,s.y)).rgb*2.+texture(uFrom,vUv-vec2(0,s.y)).rgb*2.+texture(uFrom,vUv+s).rgb+texture(uFrom,vUv-s).rgb+texture(uFrom,vUv+vec2(s.x,-s.y)).rgb+texture(uFrom,vUv-vec2(s.x,-s.y)).rgb;pc=vec4(mix(texture(uMore,vUv).rgb,c/12.,uKeep),1.);}`;
const lastFragment=words+`in vec2 vUv;uniform sampler2D uFrom,uNear,uFarther,uGlow;uniform float uBloom;out vec4 pc;
void main(){vec4 s=texture(uFrom,vUv);vec3 a=texture(uNear,vUv).rgb,b=texture(uFarther,vUv).rgb;float k=clamp(s.a,0.,1.);
 vec3 c=mix(s.rgb,mix(a,b,smoothstep(.45,1.,k)),smoothstep(.06,.72,k));
 // Reuse the first downsample for local contrast. Limit the correction on silhouettes.
 vec3 detail=clamp(s.rgb-a,-.28*c,.42*c);
 c+=detail*.42*(1.-smoothstep(.05,.48,k));
 vec3 g=texture(uGlow,vUv).rgb;
 float halo=smoothstep(.18,.95,max(g.r,max(g.g,g.b)));
 c+=max(g-c,vec3(0.))*uBloom*(.24+.88*halo)+max(vec3(0.),g-.9)*uBloom*.55;
 vec2 q=vUv-.5;c*=1.-.34*smoothstep(.18,.62,dot(q,q)*1.6);pc=vec4(show(c)+(h2(gl_FragCoord.xy)-.5)/255.,1.);}`;

const color=c=>new T.Color(c);// from '#rrggbb' to linear light
const light=c=>Array.isArray(c)?new T.Vector3(...c):new T.Vector3(...color(c).toArray());

// level: 0 plain, 1 with a mirror, glow and depth, 2 the same with more dots.
export function hallView(canvas,{level=1,warn}={}){
 const renderer=rendererFor(canvas,false,{antialias:!level});
 if(renderer.cpu)return null;
 renderer.outputColorSpace=T.LinearSRGBColorSpace;renderer.toneMapping=T.NoToneMapping;renderer.autoClear=false;
 const gl=renderer.getContext();
 if(!renderer.extensions.has('EXT_color_buffer_float')&&!renderer.extensions.has('EXT_color_buffer_half_float'))level=0;
 const rich=level>0,half={type:rich?T.HalfFloatType:T.UnsignedByteType,depthBuffer:false};
 const V3=()=>({value:new T.Vector3()}),V4=(...a)=>({value:new T.Vector4(...a)}),num=value=>({value});
 const shared={uSun:V3(),uInk:V3(),uEye:V3(),uAir:V4(),uDof:V4(),uTime:num(0),uExpo:num(1),uSky:num(null),uRoom:num(null)};
 const floor={uFlip:{value:new T.Vector2()},uSize:{value:new T.Vector2(1,1)},uFeet:V4(0,99,99,99),uFloor:V4(),uTint:V3(),uMirror:num(null)};
 const defines={...(rich?{MIRROR:1}:{DIRECT:1})};
 const make=(vertexShader,fragmentShader,uniforms,more={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,toneMapped:false,defines,vertexShader,fragmentShader,uniforms:{...shared,...uniforms},...more});
 const cam=new T.PerspectiveCamera(),scene=new T.Scene(),world=new T.Group(),airy=new T.Group(),back=new T.Scene();
 scene.add(world,airy);scene.matrixWorldAutoUpdate=true;cam.matrixAutoUpdate=false;
 const cover=new T.BufferGeometry();cover.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));
 const plate=new T.Mesh(cover);plate.frustumCulled=false;
 const flat=new T.Scene();flat.add(plate);const still=new T.Camera();
 const sky=make(coverVertex,skyFragment,{uBack:{value:cam.projectionMatrixInverse},uTurn:{value:cam.matrixWorld}},{depthWrite:false,depthFunc:T.LessEqualDepth});
 const backdrop=new T.Mesh(cover,sky);backdrop.frustumCulled=false;back.add(backdrop);
 // ---- Targets
 const target=(w,h,more)=>new T.WebGLRenderTarget(w,h,{...half,...more});
 const pano=target(...(level>1?[2048,1152]:level?[1536,864]:[1024,576]),{wrapS:T.ClampToEdgeWrapping});
 const room=target(256,128,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,wrapS:T.RepeatWrapping});
 shared.uSky.value=pano.texture;shared.uRoom.value=room.texture;
 let main,mirror,downs=[],ups=[];
 if(rich){
  main=target(4,4,{depthBuffer:true,samples:4});mirror=target(4,4,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  downs=Array.from({length:5},()=>target(4,4));ups=Array.from({length:4},()=>target(4,4));floor.uMirror.value=mirror.texture
 }
 const down=make(coverVertex,downFragment,{uFrom:num(null),uStep:{value:new T.Vector2()}},{depthTest:false,depthWrite:false});
 const up=make(coverVertex,upFragment,{uFrom:num(null),uMore:num(null),uStep:{value:new T.Vector2()},uKeep:num(.6)},{depthTest:false,depthWrite:false});
 const last=make(coverVertex,lastFragment,{uFrom:num(null),uNear:num(null),uFarther:num(null),uGlow:num(null),uBloom:num(.1)},{depthTest:false,depthWrite:false});
 const pass=(material,to)=>{plate.material=material;renderer.setRenderTarget(to);renderer.render(flat,still)};
 const spin=new T.Quaternion(),one=new T.Vector3(1,1,1);
 let look=null,name='',moving=[],W=0,H=0,dots=0,scale=1,over=false;
 const view={w:1,h:1,dpr:1,foot:[.5,.9],unit:100,depth:6,eye:1.5,yaw:0,feet:[0]};

 // ---- One hall out, the next one in
 function clear(){
  for(const group of [world,airy])for(const o of [...group.children]){o.geometry.dispose();o.material.dispose();o.removeFromParent()}
  moving=[]
 }
 function paint(){
  const material=make(coverVertex,paintFragment(look.sky),{uAll:num(0),uHigh:{value:light(look.high)},uSide:{value:light(look.side)},uLow:{value:light(look.low)}},{depthTest:false,depthWrite:false});
  pass(material,pano);material.uniforms.uAll.value=1;pass(material,room);renderer.setRenderTarget(null);material.dispose()
 }
 function dress(parts){
  for(const {part,both,grid,place,rest,order} of parts){
   const g=new T.BufferGeometry(),bytes=new T.InterleavedBuffer(rest,12),signed=new T.InterleavedBuffer(new Int8Array(rest.buffer),12);
   g.setAttribute('position',new T.BufferAttribute(place,4,true));g.setAttribute('nor',new T.InterleavedBufferAttribute(signed,4,0,true));
   g.setAttribute('lit',new T.InterleavedBufferAttribute(bytes,4,4,true));g.setAttribute('surf',new T.InterleavedBufferAttribute(bytes,4,8,true));
   g.setIndex(new T.BufferAttribute(order,1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e4);
   const o=new T.Mesh(g,make(solidVertex,solidFragment,{...floor,uGrid:V4(...grid)},{side:both?T.DoubleSide:T.FrontSide}));
   o.name=part;o.matrixAutoUpdate=false;o.frustumCulled=false;world.add(o);
   const way=look.move?.[part];if(way)moving.push([o,way])
  }
 }
 function strew(){
  for(const {kind,count,size,low,wide,wind=[0,0,0],colors,sway=1,solid=kind==='petal'||kind==='leaf'||kind==='snow'} of look.motes||[]){
   const g=new T.InstancedBufferGeometry(),n=Math.round(count*[.4,.8,1][level]),seed=new Float32Array(n*4);
   for(let i=0;i<n*4;i++)seed[i]=(Math.sin(i*127.1+count)*43758.5453%1+1)%1;
   g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3]);
   g.setAttribute('seed',new T.InstancedBufferAttribute(seed,4));g.instanceCount=n;
   const id={petal:0,glow:1,star:2,snow:3,leaf:4}[kind];
   const o=new T.Mesh(g,make(moteVertex,moteFragment,{uLow:{value:light(low)},uWide:{value:light(wide)},uWind:{value:light(wind)},uKind:V4(size,sway,id,solid?1:0),uA:{value:light(colors[0])},uB:{value:light(colors[1])}},
    {transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor}));
   if(!rich&&!solid)o.material.blendDst=T.OneFactor;
   o.frustumCulled=false;o.renderOrder=3;airy.add(o)
  }
  const adding={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
  const ribbon=(rows,cols,at,uBeam,curtain)=>{
   const place=[],run=[],order=[];
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){place.push(...at(j/cols,i/rows));run.push(j/cols,i/rows);if(i<rows&&j<cols){const k=i*(cols+1)+j;order.push(k,k+1,k+cols+2,k,k+cols+2,k+cols+1)}}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(place,3));g.setAttribute('run',new T.Float32BufferAttribute(run,2));g.setIndex(order);g.computeVertexNormals();
   const o=new T.Mesh(g,make(beamVertex,beamFragment,{uBeam,uCurtain:num(curtain)},adding));o.frustumCulled=false;o.renderOrder=curtain?1:2;airy.add(o)
  };
  for(const [from,to,r0,r1,c,power] of look.beams||[]){
   const a=new T.Vector3(...from),d=new T.Vector3(...to).sub(a),x=new T.Vector3(0,0,1).cross(d).normalize(),y=d.clone().cross(x).normalize(),l=light(c);
   ribbon(6,20,(u,v)=>{const t=u*Math.PI*2,r=r0+(r1-r0)*v;return a.clone().addScaledVector(d,v).addScaledVector(x,Math.cos(t)*r).addScaledVector(y,Math.sin(t)*r).toArray()},V4(l.x,l.y,l.z,power),0)
  }
  for(const {points,tall,c,power=1} of look.curtains||[]){
   const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),l=light(c);
   ribbon(8,90,(u,v)=>{const p=line.getPoint(u);return [p.x+Math.sin(u*40)*.5*(1-v*.5),p.y+v*tall*(.75+.3*Math.sin(u*17)+.12*Math.sin(u*43)),p.z+Math.cos(u*31)*.8]},V4(l.x,l.y,l.z,power),1)
  }
 }
 const ready=()=>{const e=gl.getError();if(e&&warn)warn('GL '+e)};
 async function show(next){
  const parts=await hallFile(next);if(over)return false;
  clear();look=looks[next];name=next;
  shared.uSun.value.set(...look.sun).normalize();shared.uInk.value.copy(light(look.ink));shared.uExpo.value=look.expo??.74;
  const [from,thick,most=1]=look.air,[near,far,much]=look.dof||[14,60,.7];shared.uAir.value.set(from,thick,most,0);shared.uDof.value.set(near,far,much,0);
  const f=look.floor||{};floor.uFloor.value.set(f.y??-.16,f.reach??.2,f.shine??.55,f.wave??0);floor.uTint.value.copy(light(f.tint||[1,1,1]));
  last.uniforms.uBloom.value=look.bloom??.12;
  paint();dress(parts);strew();
  // The chip links its programs while the page goes on.
  await Promise.all([[scene,cam],[back,cam]].map(a=>renderer.compileAsync(...a).catch(()=>{})));
  ready();return !over&&name===next
 }

 // ---- The eye. A metre where the player stands is `unit` dots long everywhere, as on the canvas of the player.
 function aim(){
  const {w,h,foot:[fx,fy],unit,depth,eye,yaw}=view,k=.2/depth;
  cam.projectionMatrix.makePerspective(-fx/unit*k,(w-fx)/unit*k,(fy/unit-eye)*k,(-(h-fy)/unit-eye)*k,.2,260);
  cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  cam.position.set(Math.sin(yaw)*depth,eye,Math.cos(yaw)*depth);cam.quaternion.setFromAxisAngle(new T.Vector3(0,1,0),yaw);
  cam.matrix.compose(cam.position,cam.quaternion,one);cam.updateMatrixWorld(true);
  const feet=[...view.feet,99,99,99].slice(0,4);floor.uFeet.value.set(...feet)
 }
 function size(){
  const most=[420000,820000,1700000][level],r=Math.min(view.dpr,[1,1.75,2.5][level],Math.sqrt(most/(view.w*view.h)))*Math.min(1,scale),w=Math.max(2,Math.round(view.w*r)),h=Math.max(2,Math.round(view.h*r));
  if(w===W&&h===H)return;
  W=w;H=h;dots=w*h;renderer.setSize(w,h,false);
  if(!rich)return;
  main.setSize(w,h);mirror.setSize(w>>1,h>>1);
  downs.forEach((t,i)=>t.setSize(Math.max(1,w>>i+1),Math.max(1,h>>i+1)));ups.forEach((t,i)=>t.setSize(Math.max(1,w>>i+1),Math.max(1,h>>i+1)))
 }
 const flip=new T.Matrix4(),own=new T.Matrix4(),pivot=new T.Vector3();
 function move(time){
  for(const [o,[kind,...a]] of moving){
   if(kind==='spin'){const [axis,speed,at]=a;spin.setFromAxisAngle(pivot.set(...axis).normalize(),time*speed);own.makeRotationFromQuaternion(spin);o.matrix.makeTranslation(...at).multiply(own).multiply(own.makeTranslation(-at[0],-at[1],-at[2]))}
   else if(kind==='bob'){const [high,speed,at=0]=a;o.matrix.makeTranslation(0,Math.sin(time*speed+at)*high,0)}
   else if(kind==='drift'){const [wide,speed]=a;o.matrix.makeTranslation(Math.sin(time*speed)*wide,0,0)}
   else if(kind==='sway'){const [angle,speed,at]=a;own.makeRotationZ(Math.sin(time*speed)*angle);o.matrix.makeTranslation(...at).multiply(own).multiply(own.makeTranslation(-at[0],-at[1],-at[2]))}
   o.matrixWorldNeedsUpdate=true
  }
 }
 function draw(time){
  if(!look||over)return;
  size();aim();shared.uTime.value=time;move(time);
  const y=floor.uFloor.value.x;
  if(rich&&look.floor!==null){
   // What stands over the floor, upside down. The place that is open to the sky stays empty.
   world.matrixAutoUpdate=false;world.matrix.copy(flip.makeScale(1,-1,1).setPosition(0,2*y,0));world.matrixWorldNeedsUpdate=true;airy.visible=false;
   floor.uFlip.value.set(1,y);shared.uEye.value.copy(cam.position);floor.uMirror.value=null;
   renderer.setRenderTarget(mirror);renderer.setClearColor(0,0);renderer.clear();renderer.render(scene,cam);
   world.matrix.identity();world.matrixWorldNeedsUpdate=true;airy.visible=true;floor.uFlip.value.set(0,0);floor.uMirror.value=mirror.texture
  }
  shared.uEye.value.copy(cam.position);floor.uSize.value.set(W,H);
  renderer.setRenderTarget(rich?main:null);renderer.setClearColor(0,1);renderer.clear();
  renderer.render(scene,cam);renderer.render(back,cam);
  if(rich){
   let from=main;
   for(const to of downs){down.uniforms.uFrom.value=from.texture;down.uniforms.uStep.value.set(1/from.width,1/from.height);pass(down,to);from=to}
   for(let i=ups.length-1;i>=0;i--){up.uniforms.uFrom.value=from.texture;up.uniforms.uMore.value=downs[i].texture;up.uniforms.uStep.value.set(1/from.width,1/from.height);pass(up,ups[i]);from=ups[i]}
   const u=last.uniforms;u.uFrom.value=main.texture;u.uNear.value=downs[0].texture;u.uFarther.value=downs[1].texture;u.uGlow.value=ups[0].texture;pass(last,null)
  }
 }
 return {show,draw,view,renderer,get name(){return name},get dots(){return dots},
  set scale(v){scale=v},get scale(){return scale},
  dispose(){over=true;clear();cover.dispose();for(const t of [pano,room,main,mirror,...downs,...ups])t?.dispose();for(const m of [sky,down,up,last])m.dispose();renderer.dispose();renderer.forceContextLoss()}
 }
}
