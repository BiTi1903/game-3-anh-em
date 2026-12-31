import * as T from './three.module.min.js?v=cbd18e078b50';

// The clay that the 3D garden of Đảo Mây is made of. A lump collects any number of pieces
// in one shape, so a whole island is one draw call. Every corner carries `life`:
// how far the wind moves it, when, how much it shines by itself, and its skin (see `skins`).
const {PI,sin,cos,abs,max,min,floor,hypot}=Math,TAU=PI*2,wide=13;
export const skins={glaze:0,leaf:1,rough:2,ice:3,gold:4,cloud:5,eye:6};
export const tone=c=>c?.isColor?c:new T.Color(c);
export const mix=(a,b,k)=>tone(a).clone().lerp(tone(b),min(1,max(0,k)));
export const dice=seed=>()=>((seed=seed*16807%2147483647)/2147483647);
const hash=(x,y,z)=>{const n=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-floor(n)};
const ease=t=>t*t*(3-2*t),lerp=(a,b,k)=>a+(b-a)*k;
// Smooth bumps between -1 and 1.
export function rough(x,y,z){
 const i=floor(x),j=floor(y),k=floor(z),u=ease(x-i),v=ease(y-j),w=ease(z-k);
 const row=(b,c)=>lerp(hash(i,b,c),hash(i+1,b,c),u);
 return lerp(lerp(row(j,k),row(j+1,k),v),lerp(row(j,k+1),row(j+1,k+1),v),w)*2-1
}
// A smooth walk through a list of points or numbers.
export function along(list,t){
 const n=list.length-1,k=min(n-1e-6,max(0,t*n)),i=floor(k),u=k-i,b=list[i],c=list[i+1],a=list[i-1],d=list[i+2];
 const one=(p,q,r,s)=>q+.5*u*(r-p+u*(2*p-5*q+4*r-s+u*(3*(q-r)+s-p)));
 if(typeof b==='number')return one(a??2*b-c,b,c,d??2*c-b);
 return b.map((q,j)=>one(a?a[j]:2*q-c[j],q,c[j],d?d[j]:2*c[j]-q))
}

// `fine`: 1 for the best picture, less for fewer corners.
export function clay(fine=1){
 let V=new Float32Array(wide*4096),I=new Uint32Array(24576),n=0,m=0;
 const M=new T.Matrix4(),stack=[],turn=new T.Matrix4(),euler=new T.Euler(),spin=new T.Quaternion(),at=new T.Vector3(),grown=new T.Vector3();
 const few=(k,least)=>max(least,Math.round(k*(fine<1?.4+.6*fine:1)));
 // Everything made by `run` stands at (x,y,z), turned and sized. Nests.
 function place(x,y,z,size,[a=0,b=0,c=0],run){
  stack.push(M.clone());spin.setFromEuler(euler.set(a,b,c));
  M.multiply(turn.compose(at.set(x,y,z),spin,typeof size==='number'?grown.setScalar(size):grown.set(...size)));run();M.copy(stack.pop())
 }
 // One curved sheet. `spot(u,v)` gives a point, `ink` a colour or a function of (u,v,point),
 // `life` four numbers or such a function.
 function sheet(nu,nv,spot,ink,{wrap=false,flip=false,life=[0,0,0,0]}={}){
  ink=inks(ink);
  const cols=wrap?nv:nv+1,base=n,all=(nu+1)*cols,own=typeof life==='function',paint=typeof ink==='function'?ink:null,flat=paint?null:tone(ink),e=M.elements,s=hypot(e[0],e[1],e[2]);
  if((n+all)*wide>V.length){const old=V;V=new Float32Array(max(V.length*2,(n+all)*wide));V.set(old)}
  if(m+nu*nv*6>I.length){const old=I;I=new Uint32Array(max(I.length*2,m+nu*nv*6));I.set(old)}
  for(let i=0;i<=nu;i++)for(let j=0;j<cols;j++){
   const u=i/nu,v=j/nv,[x,y,z]=spot(u,v),p=[x,y,z],k=flat||paint(u,v,p),q=own?life(u,v,p):life,o=n++*wide;
   V[o]=e[0]*x+e[4]*y+e[8]*z+e[12];V[o+1]=e[1]*x+e[5]*y+e[9]*z+e[13];V[o+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
   V[o+3]=V[o+4]=V[o+5]=0;V[o+6]=k.r;V[o+7]=k.g;V[o+8]=k.b;V[o+9]=q[0]*s;V[o+10]=q[1];V[o+11]=q[2];V[o+12]=q[3]
  }
  const face=(a,b,d)=>{
   I[m++]=a;I[m++]=b;I[m++]=d;const f=a*wide,g=b*wide,h=d*wide;
   const x=V[g]-V[f],y=V[g+1]-V[f+1],z=V[g+2]-V[f+2],X=V[h]-V[f],Y=V[h+1]-V[f+1],Z=V[h+2]-V[f+2],a0=y*Z-z*Y,a1=z*X-x*Z,a2=x*Y-y*X;
   for(const o of [f,g,h]){V[o+3]+=a0;V[o+4]+=a1;V[o+5]+=a2}
  };
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const a=base+i*cols+j,b=base+i*cols+(j+1)%cols,d=a+cols,h=b+cols;
   if(flip){face(a,d,b);face(b,d,h)}else{face(a,b,d);face(b,h,d)}
  }
  for(let i=base;i<n;i++){const o=i*wide+3,l=1/(hypot(V[o],V[o+1],V[o+2])||1);V[o]*=l;V[o+1]*=l;V[o+2]*=l}
 }
 // A row of colours becomes a slope of colour along u.
 const inks=k=>Array.isArray(k)?u=>{const t=u*(k.length-1),i=min(k.length-2,floor(t));return mix(k[i],k[i+1],t-i)}:k;
 function ball(x,y,z,a,b,c,ink,{seg=12,life,bump,cut=1}={}){
  const nv=few(seg,6),nu=few(seg*.62,4);
  sheet(nu,nv,(u,v)=>{
   const t=PI*u*cut,r=sin(t),X=r*cos(TAU*v),Y=cos(t),Z=r*sin(TAU*v),k=bump?1+bump(X,Y,Z):1;return [x+X*a*k,y+Y*b*k,z+Z*c*k]
  },inks(ink),{wrap:true,life})
 }
 // A profile that turns around the middle line: [radius, height] from the bottom up.
 function vase(line,ink,{sides=20,life,steps=line.length*2,ridge}={}){
  steps=few(steps,line.length-1);
  sheet(steps,few(sides,7),(u,v)=>{const [r,y]=along(line,u),a=TAU*v,k=max(0,r)*(ridge?ridge(a,u):1);return [cos(a)*k,y,sin(a)*k]},inks(ink),{wrap:true,flip:true,life})
 }
 function tube(points,radii,ink,{sides=6,steps=points.length*2,life,close=true}={}){
  steps=few(steps,2);sides=few(sides,3);
  const path=[],frame=[];let nx=0,ny=0,nz=1;
  for(let i=0;i<=steps;i++)path.push(along(points,i/steps));
  for(let i=0;i<=steps;i++){
   const a=path[max(0,i-1)],b=path[min(steps,i+1)];let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;
   const d=nx*x+ny*y+nz*z;nx-=d*x;ny-=d*y;nz-=d*z;let k=hypot(nx,ny,nz);if(k<.01){nx=y;ny=-x;nz=.01;k=hypot(nx,ny,nz)}nx/=k;ny/=k;nz/=k;
   frame.push([nx,ny,nz,y*nz-z*ny,z*nx-x*nz,x*ny-y*nx])
  }
  sheet(steps,sides,(u,v)=>{
   const i=Math.round(u*steps),p=path[i],f=frame[i],r=max(.0005,(typeof radii==='number'?radii:along(radii,u))*(close&&i===steps?.15:1)),a=cos(TAU*v)*r,b=sin(TAU*v)*r;
   return [p[0]+f[0]*a+f[3]*b,p[1]+f[1]*a+f[4]*b,p[2]+f[2]*a+f[5]*b]
  },inks(ink),{wrap:true,life})
 }
 function ring(R,r,ink,{seg=28,sides=8,life,wave=0,waves=0}={}){
  sheet(few(seg,14),few(sides,5),(u,v)=>{const a=TAU*u,b=TAU*v,l=R+cos(b)*r;return [cos(a)*l,sin(b)*r+wave*sin(a*waves),sin(a)*l]},inks(ink),{wrap:true,life})
 }
 // A block with soft edges, for walls, steps and planks.
 function block(x,y,z,w,h,d,ink,{wear=.2,seg=12,life=[0,0,0,2]}={}){
  const e=k=>Math.sign(k)*Math.pow(abs(k),wear);
  sheet(few(seg*.7,6),few(seg,8),(u,v)=>{const a=PI*u,b=TAU*(v+.5/few(seg,8));return [x+e(sin(a))*e(cos(b))*w/2,y+e(cos(a))*h/2,z+e(sin(a))*e(sin(b))*d/2]},inks(ink),{wrap:true,life})
 }
 // A leaf or petal from the origin along +y, bent over +z, with a fold along its middle.
 function leaf(l,w,ink,{bend=.35,fold=.25,point=.72,life,nu=6,wavy=0}={}){
  const paint=Array.isArray(ink)?inks(ink):null;
  sheet(few(nu,3),4,(u,v)=>{
   const k=v*2-1,q=w*sin(PI*Math.pow(min(1,u*.985+.015),point));return [k*q,l*u*(1-.35*bend*u),l*bend*u*u+abs(k)*q*fold+wavy*q*sin(u*14)*k]
  },paint?(u,v)=>mix(paint(u),0xffffff,v===.5?.14:0):ink,{life})
 }
 // Facets keep hard edges, because every face has corners of its own.
 function crystal(h,r,ink,{glow=.25,sides=6,turn:start=0}={}){
  const low=mix(ink,0x2a2f90,.35),high=mix(ink,0xffffff,.55),q=k=>TAU*k/sides+start;
  for(let k=0;k<sides;k++){
   const p=[cos(q(k)),sin(q(k))],w=[cos(q(k+1)),sin(q(k+1))],t=.66+.12*sin(k*2.1+start),o=.66+.12*sin((k+1)%sides*2.1+start),shade=k%2?.84:1.1;
   sheet(1,1,(u,v)=>{const a=v?w:p,f=r*(.78+.22*u);return [a[0]*f,u*(v?o:t)*h,a[1]*f]},u=>mix(low,high,u).multiplyScalar(shade),{flip:true,life:u=>[0,0,glow*(.3+.7*u),3]});
   sheet(1,1,(u,v)=>{const a=v?w:p;return u?[0,h,0]:[a[0]*r,(v?o:t)*h,a[1]*r]},u=>mix(high,0xffffff,u*.6).multiplyScalar(shade*1.05),{flip:true,life:[0,0,glow,3]})
  }
 }
 function star(r,ink,{points=5,thick=.3,life=[0,0,.3,4]}={}){
  for(const side of [-1,1])sheet(2,points*2,(u,v)=>{const a=TAU*v+PI/2,k=Math.round(v*points*2)%2?.46:1;return [cos(a)*r*k*u,sin(a)*r*k*u,side*r*thick*(1-u)]},ink,{wrap:true,flip:side>0,life})
 }
 return {fine,few,place,sheet,ball,vase,tube,ring,block,leaf,crystal,star,
  get corners(){return n},
  // Corners made since number `from`, to darken or move them: visit(x,y,z,o,V).
  touch(from,visit){for(let i=from;i<n;i++){const o=i*wide;visit(V[o],V[o+1],V[o+2],o,V)}},
  build(){
   const g=new T.BufferGeometry(),data=new T.InterleavedBuffer(V.slice(0,n*wide),wide);
   [['position',3],['normal',3],['color',3],['life',4]].reduce((o,[name,k])=>{g.setAttribute(name,new T.InterleavedBufferAttribute(data,k,o));return o+k},0);
   g.setIndex(new T.BufferAttribute(n>65535?I.slice(0,m):Uint16Array.from(I.subarray(0,m)),1));return g
  }}
}
// Flat squares in one shape. `list` holds a function of the corner (x,y) that gives one list of numbers for each name.
export function quads(list,names){
 const lists=names.map(()=>[]),I=[];let n=0;
 for(const make of list){[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([x,y])=>make(x,y).forEach((part,i)=>lists[i].push(...part)));I.push(n,n+1,n+2,n,n+2,n+3);n+=4}
 const g=new T.BufferGeometry();names.forEach(([name,size],i)=>g.setAttribute(name,new T.Float32BufferAttribute(lists[i],size)));g.setIndex(I);return g
}
