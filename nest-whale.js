import * as T from './three.module.min.js?v=efd8852fa77c';
import {kit} from './nest-kit.js?v=efd8852fa77c';
import {bone,flesh} from './nest-flesh.js?v=efd8852fa77c';
import {auraF,gasBox,gasDone,ghostly,glowing,ribbonF,ribbons,signs,skinF,spread,tones,twice} from './nest-nebula.js?v=efd8852fa77c';
// The galaxy whale and her calves, made of night sky. They are modelled stretched out
// straight, nose to +z, and bent along their way by the graphics chip.
const tau=Math.PI*2;
// Where the body is: `count` frames from the nose to the tail, each a place and three
// directions. line(d,out): the place d units behind the nose.
const p=new T.Vector3(),q=new T.Vector3(),x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3();
export function spine(frames,count,[front,back],line,scale,roll=0){
 const step=(front+back)/(count-1),c=Math.cos(roll),s=Math.sin(roll);
 for(let i=0;i<count;i++){
  const d=i*step*scale;line(d-.3*scale,p);line(d+.3*scale,q);z.copy(p).sub(q).normalize();line(d,p);
  // At a stop use the last tangent. A vertical dive needs a sideways axis too.
  if(z.lengthSq()<1e-10){if(i)z.fromArray(frames,i*12-3);else z.set(0,0,1)}
  y.set(0,1,0);x.crossVectors(y,z);
  if(x.lengthSq()<1e-10)x.set(1,0,0).addScaledVector(z,-z.x);
  x.normalize();y.crossVectors(z,x);if(roll){q.copy(x);x.multiplyScalar(c).addScaledVector(y,s);y.multiplyScalar(c).addScaledVector(q,-s)}
  p.toArray(frames,i*12);x.toArray(frames,i*12+3);y.toArray(frames,i*12+6);z.toArray(frames,i*12+9)
 }
 return step
}
const reach=[2.95,5.1],count=49,span=2.5;
const B=(a,b,r,s,o)=>bone(0,a,b,r,s,{k:.35,...o});
// Round and short like a toy, with a large head.
const body=()=>[
 B([0,.02,1.95],[0,.02,1.2],.86,1.2),B([0,.02,1.2],[0,.05,.1],1.2,1.32,{f:1.05}),B([0,.05,.1],[0,.05,-1.1],1.32,1.04,{f:1.04}),B([0,.05,-1.1],[0,.08,-2.4],1.04,.56),B([0,.08,-2.4],[0,.1,-3.9],.56,.19,{f:.95}),
 B([0,-.36,1.95],[0,-.42,1.1],.72,1.0,{k:.2}),B([0,.95,-1.0],[0,1.32,-1.55],.3,.08,{k:.25,f:.55})
];
const eye=[1.12,.06,1.60,.34];
const cetus=[[.6,.75,.1,.4],[.1,.4,-.55,.72],[-.55,.72,-1.2,.42],[-1.2,.42,-1.05,-.1],[-1.05,-.1,-.2,-.05],[-.2,-.05,.1,.4],[-1.2,.42,-1.95,.4],[-1.95,.4,-2.7,.2]].map(l=>l.map(v=>v/span));
const looks=[
 [[.08,.20,.58],[.18,.62,.98],[.58,.40,1],[.68,.95,1]],[[.08,.24,.50],[.22,.82,.84],[.46,.50,1],[.74,1,.96]],
 [[.30,.15,.54],[.78,.46,1],[1,.54,.84],[.97,.84,1]],[[.10,.18,.56],[.36,.56,1],[.84,.44,.96],[.78,.88,1]]
];
// skin: shade in the folds and kind, as in nest-nebula.js.
function shape(low,far){
 const c=low?1.45:1,{pos,nor,ao,idx}=flesh(far?body().filter(b=>!b.cut):body(),far?[.15*c,.15*c,.18*c]:[.075*c,.075*c,.09*c]),skin=[];for(const v of ao)skin.push(v,0);
 const add=(kind,draw)=>{const k=kit(43,low?.7:1);draw(k);const g=k.finish(false).solid,o=skin.length/2,a=g.attributes.position.array;for(const v of a)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v);for(const i of g.index.array)idx.push(i+o);for(let i=0;i<a.length/3;i++)skin.push(1,kind);g.dispose()};
 // Fins and flukes: two skins with a round front edge, knobbed like those of a humpback.
 if(!far)add(.3,k=>{for(const x of [-1,1]){
  const sheet=(f,thick)=>{for(const s of [1,-1])k.weave((u,w)=>{const p=f(u,w);p[1]+=s*thick*Math.sin(Math.PI*u**.6)*(1-w**3)**.5*(1-.55*w);return p},14,40,0xffffff,s*x>0)};
  sheet((u,w)=>{const wide=.98*(1-w**3.4)**.6*(.92-.42*w),lead=1.0-1.15*w**1.7;return [x*(.9+2.1*w-.2*w*w),-.62-.55*w-.25*w*w,lead-u*wide]},.16);
  sheet((u,w)=>{const wide=.95*(1-w**2.2)**.75+.02,lead=-3.62-.2*w-.6*w**2.2;return [x*2.0*w,.1+.16*w*w,lead-u*wide*(.82+.25*w)]},.1)
 }});
 if(!far)add(2,k=>{for(const x of [-1,1])k.at(x*eye[0],eye[1],eye[2],{ry:x*.4},()=>k.ball(0,0,0,.11,eye[3],eye[3],0xffffff,22))});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('skin',new T.Float32BufferAttribute(skin,2));g.setIndex(idx);return g
}
// Veils from fins and flukes, mist along the back, and around a mother an orbit of dust.
function veils(low,calf){
 const list=[],add=o=>list.push(o),m=low?.55:1;
 for(const x of [-1,1]){
  for(let i=0,n=18*m|0;i<n;i++){const u=i/(n-1),X=1.5+1.4*u;add({p:[[x*X,-.8-.6*u,.1-.8*u],[x*(X+.02),-.88-.6*u,-.7-.8*u],[x*(X-.15+.1*Math.sin(i)),-.86-.55*u+.15*Math.sin(i*2),-1.6-.9*u],[x*(X-.25),-.76-.5*u+.24*Math.sin(i*1.3),-2.5-1.1*u-.35*(i%3)]],w:.15,hue:u,sway:1.8})}
  for(let i=0,n=20*m|0;i<n;i++){const u=i/(n-1),X=.1+1.75*u,l=2.2+.7*Math.sin(i*2.1);add({p:[[x*X,.12+.12*u,-4.4-.4*u],[x*(X+.05),.14+.12*u,-4.8-.35*u-.2*l],[x*(X+.12),.08+.16*Math.sin(i),-4.9-.35*u-.6*l],[x*(X+.1),.08+.3*Math.sin(i*1.7),-5-.35*u-l]],w:.16,hue:1-u,sway:2.2})}
 }
 // A fountain of stardust.
 for(let i=0,n=low?8:16;i<n;i++){const a=i/n*tau,s=Math.sin(a),c=Math.cos(a),h=1+.25*Math.sin(i*2.7);add({p:[[s*.05,1.22,.75+c*.05],[s*.12,1.75*h,.7+c*.12],[s*.5,1.75+.55*h,.55+c*.45],[s*.95,1.72+.2*h,.3+c*.8]],w:.13,hue:(i%4)/3,sway:.7})}
 if(!calf)for(let i=0,n=low?7:16;i<n;i++){
  const r=1.95+.8*((i*7)%16)/16,from=i*2.4,arc=2.2+1.7*((i*5)%7)/7,tilt=.34,lean=.16;
  add({p:Array.from({length:9},(_,j)=>{const a=from+arc*(1-j/8),X=Math.sin(a)*r,Z=Math.cos(a)*r*1.12,Y=Math.sin(i*3.3)*.05;return [X*Math.cos(lean)-Y,.12+X*Math.sin(lean)-Z*Math.sin(tilt)+Y,-.35+Z*Math.cos(tilt)]}),w:.05+.07*((i*3)%5)/5,n:low?20:36,hue:i/n,sway:0})
 }
 return ribbons(low?list.map(o=>({...o,n:o.n||8})):list,14)
}
// The place along the bent line, and the beat of fins and flukes.
const bent=`uniform sampler2D uSpine;uniform float uScale,uBeat,uWave,uTime,uAlpha;
void bend(inout vec3 p,inout vec3 n){
 float r=abs(p.x),b=0.,tip=clamp((-3.2-p.z)/.7,0.,1.);if(r>1.4)b=sin(uBeat*.8+.6+min(0.,p.z)*.35)*(r-1.4)*.5*clamp((p.z+3.2)/2.,0.,1.);
 p.y+=(b+r*sin(uBeat-1.9+(p.z+3.7)*.3)*.18*tip)*uWave;
 float d=(${reach[0].toFixed(2)}-p.z)/${((reach[0]+reach[1])/(count-1)).toFixed(6)},i=clamp(d,0.,${count-1}.-.001),f=fract(i);int j=int(i);
 vec3 at=mix(texelFetch(uSpine,ivec2(0,j),0).xyz,texelFetch(uSpine,ivec2(0,j+1),0).xyz,f),x=mix(texelFetch(uSpine,ivec2(1,j),0).xyz,texelFetch(uSpine,ivec2(1,j+1),0).xyz,f),y=mix(texelFetch(uSpine,ivec2(2,j),0).xyz,texelFetch(uSpine,ivec2(2,j+1),0).xyz,f),z=mix(texelFetch(uSpine,ivec2(3,j),0).xyz,texelFetch(uSpine,ivec2(3,j+1),0).xyz,f);
 p=at+(x*p.x+y*p.y-z*(d-i)*${((reach[0]+reach[1])/(count-1)).toFixed(6)})*uScale;n=normalize(x*n.x+y*n.y+z*n.z);}`;
const bodyV=`attribute vec2 skin;varying vec3 vRest,vRestN,vNor,vEye,vLook;varying vec4 vSkin;varying float vHue;
#ifdef AURA
varying float vA;
#endif
${bent}
void main(){vec3 p=position,n=normal;
#ifdef AURA
 p+=n*AURA*(.8+.2*sin(uTime*.9+p.z));vA=uAlpha;
#endif
 bend(p,n);vRest=position;vRestN=normal;vSkin=vec4(skin,uAlpha,0.);vHue=0.;vec4 m=modelViewMatrix*vec4(p,1.);vNor=normalize(normalMatrix*n);vEye=normalize(-m.xyz);
 // The way of the eye, turned back into the space of the resting body.
 float i=clamp((${reach[0].toFixed(2)}-position.z)/${((reach[0]+reach[1])/(count-1)).toFixed(6)},0.,${count-1}.);int j=int(i);vec3 d=normalize(p-cameraPosition);
 vLook=vec3(dot(d,texelFetch(uSpine,ivec2(1,j),0).xyz),dot(d,texelFetch(uSpine,ivec2(2,j),0).xyz),dot(d,texelFetch(uSpine,ivec2(3,j),0).xyz));gl_Position=projectionMatrix*m;}`;
const veilV=`attribute vec3 way;attribute vec4 hair,strand;varying vec4 vHair;varying vec2 vMore;
${bent}${spread}
vec3 flow(vec3 p){float v=hair.y,t=uTime*1.5+hair.w,k=v*(.3+.7*v)*strand.w;p.x+=(sin(t-v*4.)*.15+sin(t*1.7-v*7.)*.05)*k;p.y+=(cos(t*.8-v*3.6)*.15+sin(t*2.1-v*8.)*.04)*k;vec3 n=vec3(0.,1.,0.);bend(p,n);return p;}
void main(){vec3 a=(modelViewMatrix*vec4(flow(position),1.)).xyz,b=(modelViewMatrix*vec4(flow(position+way*.05),1.)).xyz;float v=hair.y;vHair=hair;vMore=vec2(strand.z,uAlpha*.9);
 gl_Position=projectionMatrix*vec4(spread(a,b,hair.x,max(hair.z*uScale*(.45+.9*v)*(1.-.5*v*v),-a.z*.0011)),1.);}`;

// Shapes are shared by all of them. Returns what nest-beasts.js moves: see creature() there.
export function whales({low}){
 const gas=gasBox(low),near=twice(shape(low,false)),small=low?near:twice(shape(true,false)),outline=shape(low,true),coats=[veils(low,false),veils(true,true)];
 function one(i){
  const mother=i===0,frames=new Float32Array(count*12),pack=new Float32Array(count*16),map=new T.DataTexture(pack,4,count,T.RGBAFormat,T.FloatType);map.needsUpdate=true;
  const uniforms={uTime:{value:0},uDay:{value:0},uGas:{value:gas},uTone:tones(looks[i%looks.length]),uSign:signs(cetus),uSwirl:{value:new T.Vector2(-.15,.12)},uEye:{value:new T.Vector3(eye[2],eye[1],eye[3])},uFace:{value:[new T.Vector2(2.95,-.34),new T.Vector2(1.5,-.5),new T.Vector2(0,-9)]},uSpine:{value:map},uScale:{value:1},uBeat:{value:0},uWave:{value:1},uAlpha:{value:1}};
  const defines={SIGNS:cetus.length,SPAN:span.toFixed(1),WHALE:1,FACE:1,CHEEK:'vec2(-.55,-1.3)'};if(!low)defines.FINE=1;
  const mesh=new T.Group(),add=(g,m,order)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;mesh.add(o);return o};mesh.visible=false;
  const solid=new T.ShaderMaterial({defines,fog:false,toneMapped:false,side:T.DoubleSide,vertexShader:bodyV,fragmentShader:skinF,uniforms}),pale=ghostly(solid),skin=add(mother?near:small,solid,1);
  add(outline,new T.ShaderMaterial({...glowing,side:T.BackSide,defines:{AURA:'.34'},vertexShader:bodyV,fragmentShader:auraF,uniforms}),2);
  add(coats[mother?0:1],new T.ShaderMaterial({...glowing,defines:{LATE:'.24'},vertexShader:veilV,fragmentShader:ribbonF,uniforms}),3);
  return {
   mesh,frames,count,
   pose(line,scale,{roll=0,beat=0,wave=1}={}){
    spine(frames,count,reach,line,scale,roll);for(let j=0;j<count;j++)for(let c=0;c<4;c++)for(let a=0;a<3;a++)pack[(j*4+c)*4+a]=frames[j*12+c*3+a];
    map.needsUpdate=true;uniforms.uScale.value=scale;uniforms.uBeat.value=beat%(tau*5);uniforms.uWave.value=wave
   },
   light(time,alpha){uniforms.uTime.value=time;uniforms.uAlpha.value=alpha;skin.material=alpha>.995?solid:pale},
   end(){map.dispose();for(const m of [solid,...pale,...mesh.children.slice(1).map(o=>o.material)])m.dispose()}
  }
 }
 return {one,end(){for(const g of new Set([near,small,outline,...coats]))g.dispose();gasDone()}}
}
