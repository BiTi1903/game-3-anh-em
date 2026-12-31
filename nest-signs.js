import * as T from './three.module.min.js?v=d6ecbc5ffe70';
import {zodiac} from './nest-zodiac.js?v=d6ecbc5ffe70';
// The twelve signs of the zodiac float in the space around the islands of Tổ Ấm. They have
// a place there, like the islands: whoever turns, moves or zooms the view goes around them,
// and their stars lie at different depths. One sign after the other wakes up: light runs
// along its lines and its figure shines. The figures come from scripts/nest-signs.mjs.
const tau=Math.PI*2,turn=13,most=zodiac.length;
// Never two of a kind of figure side by side.
const order=[4,7,0,11,6,1,8,10,2,9,5,3];
const chance=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
// The box around all islands: its middle and how far it reaches.
export function spread(lots){
 const x=[1e9,-1e9],z=[1e9,-1e9];
 for(const l of lots.length?lots:[{x:0,w:20,d:16}]){const lz=l.z||0;x[0]=Math.min(x[0],l.x-l.w/2);x[1]=Math.max(x[1],l.x+l.w/2);z[0]=Math.min(z[0],lz-l.d/2);z[1]=Math.max(z[1],lz+l.d/2)}
 return {x:(x[0]+x[1])/2,z:(z[0]+z[1])/2,w:(x[1]-x[0])/2,d:(z[1]-z[0])/2}
}
// Six signs deep below, seen past the edge of the land from above, and six further out and
// higher, seen from the garden and from a low view. They leave the land free.
export function places(box){
 return order.map((id,i)=>{const high=i%2,a=i*tau/12+.24,far=high?92:50;return {id,high,r:high?20:17,x:box.x+Math.sin(a)*(box.w+far),y:high?20+3*(i%3):-40-4*(i%3),z:box.z+Math.cos(a)*(box.d+far)}})
}
export const signNames=['Bạch Dương','Kim Ngưu','Song Tử','Cự Giải','Sư Tử','Xử Nữ','Thiên Bình','Bọ Cạp','Nhân Mã','Ma Kết','Bảo Bình','Song Ngư'];
// The sign that a ray meets, or -1. home: does a point lie over an island.
export function signOn(ray,box,home=()=>false){
 const p=new T.Vector3();let best=-1,near=1,way=0;for(const q of places(box)){p.set(q.x,q.y,q.z).sub(ray.origin);const far=p.length(),off=p.normalize().angleTo(ray.direction)/Math.atan(q.r*.9/far);if(off<near){near=off;best=q.id;way=far}}
 for(let t=2;t<way;t+=2){p.copy(ray.direction).multiplyScalar(t).add(ray.origin);if(p.y<5&&p.y>-3&&home(p))return -1}
 return best
}
// Where a camera stands to see one sign whole. The next one is reached in a soft move.
export function signTour(){
 const now=[new T.Vector3(),new T.Vector3()],to=[new T.Vector3(),new T.Vector3()];let id=-1,at=0;
 return {
  get id(){return id},
  choose(n){if(n<0)at=0;id=n},
  view(look,on,tall,box,t){
   if(id<0)return null;const q=places(box).find(p=>p.id===id);to[0].set(q.x,q.y-(tall?0:q.r*.16),q.z);to[1].set(box.x,eyes,box.z).sub(to[0]).normalize().multiplyScalar(q.r*(tall?4.6:2.8)).add(to[0]);
   const k=at?1-Math.exp(-Math.min(.1,(t-at)/1000)*3.2):1;at=t;now.forEach((v,i)=>v.lerp(to[i],k));look.copy(now[0]);on.copy(now[1]);return 1e6
  }
 }
}
// They lean towards the place where the eye mostly is, high above the islands.
const eyes=70;
// Stars and lines of one sign: x across, y up, z towards the eye, in halves of its width.
export function chart(id){
 const stars=[],lines=[],seen=new Map(),{l,m}=zodiac[id];
 const star=([x,y],faint)=>{const key=x+','+y;if(!seen.has(key)){seen.set(key,stars.length);stars.push({x:x*.8,y:y*.8,z:(chance(id*31+stars.length,3)-.5)*.9,size:Math.min(1,Math.max(.22,(6.2-faint)/5))})}return seen.get(key)};
 l.forEach((row,i)=>row.forEach((p,j)=>{const b=star(p,m[i][j]);if(j){const a=star(row[j-1],m[i][j-1]);lines.push([a,b])}}));
 return {stars,lines}
}
const head=`uniform vec3 uAt[${most}],uEye;uniform float uTime;
vec3 stand(vec3 p,float n,float r,out vec3 at){at=uAt[int(n+.5)];vec3 z=normalize(uEye-at),x=normalize(cross(vec3(0.,1.,0.),z)),y=cross(z,x);return at+(x*p.x+y*p.y+z*p.z)*r;}
float wake(float n){float age=mod(uTime-n*${(turn*5).toFixed(1)},${(turn*12).toFixed(1)});return smoothstep(0.,4.,age)*(1.-smoothstep(${(turn+2).toFixed(1)},${(turn+7).toFixed(1)},age));}
vec3 hue(float t){return .56+.44*cos(6.2832*(t+vec3(0.,.33,.67)));}
`;
const starV=`attribute vec4 star;attribute vec3 own;varying vec2 vQ;varying float vA;varying vec3 vC;${head}
void main(){vec3 at;vec4 m=viewMatrix*vec4(stand(star.xyz,own.x,own.z,at),1.);float up=wake(own.x);vQ=uv*2.-1.;vA=star.w*(.8+.2*sin(uTime*(1.3+own.y)+own.y*40.))*(1.+.5*up);
 vC=mix(mix(vec3(.78,.88,1.),vec3(1.,.88,.7),step(.6,fract(own.y*7.3))),hue(own.x/${most}.),.15+.2*up);m.xy+=vQ*own.z*(.09+.18*star.w);gl_Position=projectionMatrix*m;}`;
const starF=`varying vec2 vQ;varying float vA;varying vec3 vC;uniform float uAlpha;
void main(){float l=length(vQ),edge=max(0.,1.-l),ray=max(exp(-abs(vQ.x)*46.)*exp(-abs(vQ.y)*3.6),exp(-abs(vQ.y)*46.)*exp(-abs(vQ.x)*3.6)),core=smoothstep(.16,.05,l);
 vec3 c=(vC*(ray*1.1+exp(-l*l*22.)*.6+edge*edge*.10)+core)*vA*edge*uAlpha;if(max(c.r,max(c.g,c.b))<.004)discard;gl_FragColor=vec4(c,0.);}`;
const lineV=`attribute vec3 from,to;attribute vec3 own;varying vec2 vQ;varying float vN,vL,vW;${head}
void main(){vec3 at;vec4 a=viewMatrix*vec4(stand(from,own.x,own.z,at),1.),b=viewMatrix*vec4(stand(to,own.x,own.z,at),1.);vec2 d=normalize(b.xy/-b.z-a.xy/-a.z+1e-6);vec4 m=mix(a,b,uv.x);
 vQ=vec2(uv.x,uv.y*2.-1.);vN=own.x;vL=own.y;vW=wake(own.x);m.xy+=vec2(-d.y,d.x)*vQ.y*own.z*.036;gl_Position=projectionMatrix*m;}`;
const lineF=`varying vec2 vQ;varying float vN,vL,vW;uniform float uTime,uAlpha;vec3 hue(float t){return .56+.44*cos(6.2832*(t+vec3(0.,.33,.67)));}
void main(){float y=abs(vQ.y),thin=1.-smoothstep(.10,.24,y),glow=pow(1.-y,2.4),end=smoothstep(0.,.07,vQ.x)*smoothstep(1.,.93,vQ.x),run=exp(-pow((fract(uTime*.16-vL)-vQ.x*.12)*60.,2.));
 vec3 c=mix(vec3(.58,.78,1.),hue(vN/${most}.),.35+.4*vW)*(thin*(.62+.5*vW)+glow*(.16+.34*vW))*end+vec3(1.,.95,.82)*run*vW*(thin+glow*.6);c*=uAlpha;if(max(c.r,max(c.g,c.b))<.004)discard;gl_FragColor=vec4(c,0.);}`;
const formV=`attribute vec3 own;varying vec2 vUv;varying float vN,vW;${head}
void main(){vec3 at;vUv=uv;vN=own.x;vW=wake(own.x);gl_Position=projectionMatrix*viewMatrix*vec4(stand(vec3(uv*2.-1.,-.30),own.x,own.z,at),1.);}`;
const formF=`varying vec2 vUv;varying float vN,vW;uniform sampler2D uMap;uniform float uTime,uAlpha;vec3 hue(float t){return .56+.44*cos(6.2832*(t+vec3(0.,.33,.67)));}
void main(){vec2 q=vUv*2.-1.,cell=vec2((mod(vN,4.)+vUv.x)*.25,(5.-floor(vN*.25+.01)+vUv.y)/6.);float line=texture2D(uMap,cell).r,halo=texture2D(uMap,cell,3.6).r;
 float sweep=.8+.2*sin(q.x*3.+q.y*5.-uTime*.8);vec3 own=hue(vN/${most}.),c=(mix(vec3(.62,.80,1.),own,.55)*line*(.36+.75*vW)+own*halo*(.16+.85*vW))*sweep;
 vec2 rim=smoothstep(vec2(1.),vec2(.93),abs(q));c*=rim.x*rim.y*uAlpha;if(max(c.r,max(c.g,c.b))<.004)discard;gl_FragColor=vec4(c,0.);}`;
// Quads: each with the same values at its four corners.
function quads(rows,names){
 const g=new T.BufferGeometry(),uv=[],idx=[],data=names.map(()=>[]);
 rows.forEach((row,n)=>{for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){uv.push(u,v);row.forEach((q,i)=>data[i].push(...q))}idx.push(n*4,n*4+1,n*4+2,n*4,n*4+2,n*4+3)});
 g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(rows.length*12),3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));names.forEach((name,i)=>g.setAttribute(name,new T.Float32BufferAttribute(data[i],rows[0][i].length)));g.setIndex(idx);return g
}
export function signs({add,low}){
 const u={uMap:{value:null},uTime:{value:0},uAlpha:{value:0},uEye:{value:new T.Vector3()},uAt:{value:zodiac.map(()=>new T.Vector3())}},stars=[],lines=[],forms=[];
 for(const {id,r} of places(spread([]))){
  const c=chart(id),at=s=>[s.x,s.y,s.z];
  c.stars.forEach((s,i)=>stars.push([[...at(s),s.size],[id,chance(id,i),r]]));c.lines.forEach(([a,b],i)=>lines.push([at(c.stars[a]),at(c.stars[b]),[id,i*.12,r]]));forms.push([[id,0,r]])
 }
 const mesh=(g,vertexShader,fragmentShader,order)=>add(new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,toneMapped:false,side:T.DoubleSide,vertexShader,fragmentShader,uniforms:u,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor})),order);
 const all=[mesh(quads(forms,['own']),formV,formF,-1.45),mesh(quads(lines,['from','to','own']),lineV,lineF,-1.44),mesh(quads(stars,['star','own']),starV,starF,-1.43)];
 let map=null,asked=false,ended=false,seen=0,box=null;
 const ask=()=>{if(asked)return;asked=true;new T.TextureLoader().load('art/nest-signs.webp',tex=>{if(ended){tex.dispose();return}map=tex;tex.format=T.RedFormat;tex.colorSpace=T.NoColorSpace;tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.anisotropy=low?1:4;u.uMap.value=tex})};
 return {
  // The player crossed a bridge: everything stays where it was.
  moved(dx,dz=0){if(box){box.x-=dx;box.z-=dz}},
  update({t,dt,night,still,lots}){
   if(night>.02)ask();seen=map?Math.min(1,seen+dt*.5):0;const k=night*seen;u.uAlpha.value=k;for(const o of all)o.visible=k>.02;if(k<=.02)return;
   u.uTime.value=still?6:t%(turn*12*20);
   // A new home next door: the signs make room, slowly.
   const to=spread(lots),by=box&&!still?1-Math.exp(-dt*.7):1;box||={...to};for(const key in to)box[key]+=(to[key]-box[key])*by;
   for(const p of places(box))u.uAt.value[p.id].set(p.x,p.y,p.z);u.uEye.value.set(box.x,eyes,box.z)
  },
  end(){ended=true;map?.dispose()}
 }
}
// The same signs without a graphics chip: flat shapes that stand in the same places.
export function plainSigns({add}){
 const material=o=>new T.MeshBasicMaterial({fog:false,toneMapped:false,side:T.DoubleSide,transparent:true,depthWrite:false,...o}),pale=material({color:0xdfeaff,opacity:.85}),thin=material({color:0x9cc4ff,opacity:.8}),square=new T.PlaneGeometry(2,2),list=[];let key='';
 for(const {id,r} of places(spread([]))){
  const c=chart(id),shape=p=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();g.computeBoundingSphere();return g},s=[],l=[];
  for(const {x,y,z,size} of c.stars){const R=.03+.085*size,q=R*.2;for(let i=0;i<4;i++){const a=i*tau/4,b=a+tau/8,d=a-tau/8;s.push(x+R*Math.cos(a),y+R*Math.sin(a),z,x+q*Math.cos(b),y+q*Math.sin(b),z,x+q*Math.cos(d),y+q*Math.sin(d),z,x,y,z,x+q*Math.cos(d),y+q*Math.sin(d),z,x+q*Math.cos(b),y+q*Math.sin(b),z)}}
  for(const [a,b] of c.lines.map(q=>q.map(i=>c.stars[i]))){const d=Math.hypot(b.x-a.x,b.y-a.y)||1,nx=-(b.y-a.y)/d*.007,ny=(b.x-a.x)/d*.007,e=Math.min(.3,.05/d),at=(u,k)=>[a.x+(b.x-a.x)*u+nx*k,a.y+(b.y-a.y)*u+ny*k,a.z+(b.z-a.z)*u];l.push(...at(e,1),...at(e,-1),...at(1-e,1),...at(1-e,1),...at(e,-1),...at(1-e,-1))}
  const set={id,r,parts:[add(new T.Mesh(shape(l),thin),-6),add(new T.Mesh(shape(s),pale),-6)]};list.push(set)
 }
 return {
  // The engraving of every sign, from the loaded picture.
  figures(picture){
   const size=192,cell=picture.width/4;
   for(const set of list){
    const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(picture,set.id%4*cell,Math.floor(set.id/4)*cell,cell,cell,0,0,size,size);const img=g.getImageData(0,0,size,size),d=img.data,own=new T.Color().setHSL(set.id/most,.6,.76,T.LinearSRGBColorSpace);
    for(let i=0;i<d.length;i+=4){d[i+3]=d[i]*.55;d[i]=own.r*255;d[i+1]=own.g*255;d[i+2]=own.b*255}
    g.putImageData(img,0,0);const o=add(new T.Mesh(square,material({map:new T.CanvasTexture(c)})),-6);o.userData.deep=-.3;set.parts.unshift(o)
   }
   key=''
  },
  get meshes(){return list.flatMap(q=>q.parts)},
  // True when they stand elsewhere than before.
  place(lots){
   const box=spread(lots),now=Object.values(box).join();if(now===key)return false;key=now;const at=new Map(places(box).map(p=>[p.id,p]));
   for(const {id,r,parts} of list){const p=at.get(id);for(const o of parts){o.position.set(p.x,p.y,p.z);o.lookAt(box.x,eyes,box.z);if(o.userData.deep)o.translateZ(o.userData.deep*r);o.scale.setScalar(r)}}
   return true
  },
  show(on){for(const q of list)for(const o of q.parts)o.visible=on}
 }
}
