import * as T from './three.module.min.js?v=8e8485d7e0e8';
import {kit} from './nest-kit.js?v=8e8485d7e0e8';
import {bone,flesh} from './nest-flesh.js?v=8e8485d7e0e8';
import {auraF,gasBox,gasDone,ghostly,glowing,ribbonF,ribbons,signs,skinF,spread,tones,twice} from './nest-nebula.js?v=8e8485d7e0e8';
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
  y.set(0,1,0);x.crossVectors(y,z).normalize();y.crossVectors(z,x);if(roll){q.copy(x);x.multiplyScalar(c).addScaledVector(y,s);y.multiplyScalar(c).addScaledVector(q,-s)}
  p.toArray(frames,i*12);x.toArray(frames,i*12+3);y.toArray(frames,i*12+6);z.toArray(frames,i*12+9)
 }
 return step
}
const reach=[2.95,6.9],count=49,span=2.5;
const B=(a,b,r,s,o)=>bone(0,a,b,r,s,{k:.35,...o});
const body=()=>[
 B([0,.04,2.42],[0,.02,1.7],.36,.82),B([0,.02,1.7],[0,.04,.4],.82,1.06,{f:1.04}),B([0,.04,.4],[0,.03,-1],1.06,.98,{f:1.05}),B([0,.03,-1],[0,.05,-2.8],.98,.58),B([0,.05,-2.8],[0,.04,-4.5],.58,.25),B([0,.04,-4.5],[0,.02,-5.7],.25,.12,{f:.9}),
 B([0,-.30,2.42],[0,-.44,1.5],.40,.74,{k:.12}),B([0,-.44,1.5],[0,-.32,-.6],.74,.66),
 // Lips, brows, the hump with its small fin and the knuckles down to the tail.
 B([.0,-.13,2.76],[.72,-.2,2.05],.05,.07,{k:.09}),B([.72,-.2,2.05],[1.0,-.34,1.5],.07,.05,{k:.1}),B([.60,.30,2.1],[.86,.22,1.6],.12,.13,{k:.16}),
 B([0,.86,-1.5],[0,1.22,-2.05],.24,.05,{k:.22,f:.5}),...[-2.6,-3.05,-3.5,-3.9,-4.3].map((v,i)=>B([0,.56-.085*i,v+.08],[0,.62-.09*i,v-.06],.1,.07,{k:.1,f:.6})),
 B([.98,-.07,1.86],[.98,-.07,1.86],.13,.13,{k:.1,cut:true})
];
const eye=[.915,-.07,1.875,.185];
const cetus=[[1.05,.62,.55,.12],[.55,.12,-.25,.55],[-.25,.55,-1.25,.22],[-1.25,.22,-1.15,-.42],[-1.15,-.42,-.1,-.3],[-.1,-.3,.55,.12],[-1.25,.22,-2.4,.3],[-2.4,.3,-3.5,.12]].map(l=>l.map(v=>v/span));
const looks=[
 [[.018,.04,.21],[.05,.48,.80],[.45,.17,.88],[.46,.90,1]],[[.03,.05,.22],[.08,.68,.72],[.30,.30,.98],[.60,1,.95]],
 [[.05,.03,.24],[.62,.24,.92],[.95,.36,.70],[.92,.74,1]],[[.03,.035,.22],[.20,.38,.96],[.72,.22,.86],[.66,.80,1]]
];
// skin: shade in the folds and kind, as in nest-nebula.js.
function shape(low,far){
 const c=low?1.45:1,{pos,nor,ao,idx}=flesh(far?body().filter(b=>!b.cut):body(),far?[.15*c,.15*c,.18*c]:[.075*c,.075*c,.09*c]),skin=[];for(const v of ao)skin.push(v,0);
 const add=(kind,draw)=>{const k=kit(43,low?.7:1);draw(k);const g=k.finish(false).solid,o=skin.length/2,a=g.attributes.position.array;for(const v of a)pos.push(v);for(const v of g.attributes.normal.array)nor.push(v);for(const i of g.index.array)idx.push(i+o);for(let i=0;i<a.length/3;i++)skin.push(1,kind);g.dispose()};
 // Fins and flukes: two skins with a round front edge, knobbed like those of a humpback.
 if(!far)add(.3,k=>{for(const x of [-1,1]){
  const sheet=(f,thick)=>{for(const s of [1,-1])k.weave((u,w)=>{const p=f(u,w);p[1]+=s*thick*Math.sin(Math.PI*u**.6)*(1-w**3)**.5*(1-.55*w);return p},14,40,0xffffff,s*x>0)};
  sheet((u,w)=>{const wide=.98*(1-w**3.4)**.6*(.92-.42*w),lead=1.32-1.75*w**1.7+.055*Math.abs(Math.sin(w*20))*(1-w);return [x*(.72+3.05*w-.25*w*w),-.50-.70*w-.30*w*w,lead-u*wide-.07*u*Math.sin(w*26)*w]},.13);
  sheet((u,w)=>{const wide=1.12*(1-w**2.2)**.75+.02,lead=-5.05-.3*w-.95*w**2.2;return [x*2.45*w,.02+.16*w*w,lead-u*wide*(.82+.25*w)-.045*u*Math.abs(Math.sin(w*24))]},.085)
 }});
 if(!far)add(1,k=>{
  // A smile, star crystals down the back and pearls on the snout.
  for(const x of [-1,1]){
   k.tube([[x*.14,-.15,2.83],[x*.52,-.21,2.52],[x*.86,-.36,2.0],[x*1.03,-.38,1.66],[x*1.07,-.24,1.5]],.02,0xffffff,{steps:26,s:6,end:.012});
   for(let i=0;i<9;i++){const u=i/8;k.ball(x*(.12+.5*u**.8),.36+.36*Math.sin(u*2),2.62-1.05*u,.034,.03,.034,0xffffff,7)}
   for(let i=0;i<6;i++)k.ball(x*(.3+.09*i),-.42-.03*(i%2),2.62-.17*i,.024,.024,.024,0xffffff,6)
  }
  for(let i=0,n=11;i<n;i++){const u=i/(n-1),Z=1.2-2.5*u,Y=1.03-.03*u,h=(.20+.24*Math.sin(Math.PI*u))*(i%2?.66:1);for(const s of [1,-1])k.at(0,Y,Z,{rx:-.5,s:[1,s,1]},()=>{if(s>0||i%3===0)k.cyl(0,0,0,.062,h,0xffffff,{top:.003,s:6,b:.001})})}
 });
 if(!far)add(2,k=>{for(const x of [-1,1])k.at(x*eye[0],eye[1],eye[2],{ry:x*.32},()=>k.ball(0,0,0,.09,eye[3]*.98,eye[3]*.95,0xffffff,22))});
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('skin',new T.Float32BufferAttribute(skin,2));g.setIndex(idx);return g
}
// Veils from fins and flukes, mist along the back, and around a mother an orbit of dust.
function veils(low,calf){
 const list=[],add=o=>list.push(o),m=low?.55:1;
 for(const x of [-1,1]){
  for(let i=0,n=22*m|0;i<n;i++){const u=i/(n-1),X=1.5+2.0*u;add({p:[[x*X,-.66-.75*u,.05-1.1*u],[x*(X+.02),-.78-.75*u,-1-1.1*u],[x*(X-.2+.1*Math.sin(i)),-.8-.7*u+.2*Math.sin(i*2),-2.3-1.2*u],[x*(X-.35),-.7-.6*u+.3*Math.sin(i*1.3),-3.6-1.5*u-.5*(i%3)]],w:.16,hue:u,sway:2.2})}
  for(let i=0,n=20*m|0;i<n;i++){const u=i/(n-1),X=.1+2.15*u,l=2.6+.8*Math.sin(i*2.1);add({p:[[x*X,.04+.12*u,-6.0-.62*u],[x*(X+.05),.08+.12*u,-6.5-.5*u-.2*l],[x*(X+.12),.16*Math.sin(i),-6.6-.5*u-.6*l],[x*(X+.1),.3*Math.sin(i*1.7),-6.7-.5*u-l]],w:.17,hue:1-u,sway:2.6})}
 }
 for(let i=0,n=26*m|0;i<n;i++){const u=i/(n-1),X=(i%3-1)*.12;add({p:[[X,1.05-.55*u,.9-4.4*u],[X*1.6,1.2-.55*u,.4-4.5*u],[X*2.4,1.22-.55*u,-.4-4.6*u],[X*3,1.12-.5*u,-1.4-4.7*u]],w:.10,hue:u,sway:1.2})}
 if(!calf)for(let i=0,n=low?7:16;i<n;i++){
  const r=1.75+.95*((i*7)%16)/16,from=i*2.4,arc=2.2+1.7*((i*5)%7)/7,tilt=.34,lean=.16;
  add({p:Array.from({length:9},(_,j)=>{const a=from+arc*(1-j/8),X=Math.sin(a)*r,Z=Math.cos(a)*r*1.12,Y=Math.sin(i*3.3)*.05;return [X*Math.cos(lean)-Y,.12+X*Math.sin(lean)-Z*Math.sin(tilt)+Y,-.35+Z*Math.cos(tilt)]}),w:.05+.07*((i*3)%5)/5,n:low?20:36,hue:i/n,sway:0})
 }
 return ribbons(low?list.map(o=>({...o,n:o.n||8})):list,14)
}
// The place along the bent line, and the beat of fins and flukes.
const bent=`uniform sampler2D uSpine;uniform float uScale,uBeat,uWave,uTime,uAlpha;
void bend(inout vec3 p,inout vec3 n){
 float r=abs(p.x),b=0.,tip=clamp((-4.4-p.z)/.8,0.,1.);if(r>1.02)b=sin(uBeat*.8+.6+min(0.,p.z)*.35)*(r-1.02)*.42*clamp((p.z+4.4)/2.6,0.,1.);
 p.y+=(b+r*sin(uBeat-1.9+(p.z+5.)*.3)*.16*tip)*uWave;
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
  const uniforms={uTime:{value:0},uDay:{value:0},uGas:{value:gas},uTone:tones(looks[i%looks.length]),uSign:signs(cetus),uSwirl:{value:new T.Vector2(-.15,.12)},uEye:{value:new T.Vector3(eye[2],eye[1],eye[3])},uSpine:{value:map},uScale:{value:1},uBeat:{value:0},uWave:{value:1},uAlpha:{value:1}};
  const defines={SIGNS:cetus.length,SPAN:span.toFixed(1),WHALE:1};if(!low)defines.FINE=1;
  const mesh=new T.Group(),add=(g,m,order)=>{const o=new T.Mesh(g,m);o.frustumCulled=false;o.raycast=()=>{};o.renderOrder=order;mesh.add(o);return o};mesh.visible=false;
  const solid=new T.ShaderMaterial({defines,fog:false,toneMapped:false,side:T.DoubleSide,vertexShader:bodyV,fragmentShader:skinF,uniforms}),pale=ghostly(solid),skin=add(mother?near:small,solid,1);
  add(outline,new T.ShaderMaterial({...glowing,side:T.BackSide,defines:{AURA:'.34'},vertexShader:bodyV,fragmentShader:auraF,uniforms}),2);
  add(coats[mother?0:1],new T.ShaderMaterial({...glowing,vertexShader:veilV,fragmentShader:ribbonF,uniforms}),3);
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
