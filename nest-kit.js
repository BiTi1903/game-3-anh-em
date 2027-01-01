import * as T from './three.module.min.js?v=1810c8986684';
import {clay} from './nest-sculpt.js?v=1810c8986684';
import {polish} from './nest-stars.js?v=1810c8986684';
import {leafy,leaves,openness,roundBox,seam} from './nest-fine.js?v=1810c8986684';
// Shapes for the furniture of Tổ Ấm. One piece becomes one geometry: colour,
// roughness, metal and glow live in its vertices, so a full house needs two
// materials, solid and glass.
const tau=Math.PI*2,looks={matte:[.86,0,0],wood:[.58,0,0],cloth:[1,0,0],gloss:[.2,0,0],metal:[.3,.9,0],glow:[.7,0,1],glass:[.05,0,0],pearl:[.22,.35,.04],ice:[.06,.12,.2],soft:[.6,0,.45],wet:[2.6,0,.45],satin:[.42,.12,0],gem:[.03,.12,.13],gilt:[.28,.72,.24],lumen:[.24,.2,.3]};
const tone=new T.Color(),v=new T.Vector3(),n3=new T.Matrix3();
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
// A lighter (up to 1) or a darker (down to -1) neighbour of a colour.
export function shade(hex,k){
 const f=s=>{const c=hex>>s&255;return Math.round(k>0?c+(255-c)*k:c*(1+k))};
 return f(16)<<16|f(8)<<8|f(0)
}
const outlines={
 heart(s){s.moveTo(0,-.45);s.bezierCurveTo(-.62,0,-.5,.5,-.24,.5);s.bezierCurveTo(-.08,.5,0,.4,0,.27);s.bezierCurveTo(0,.4,.08,.5,.24,.5);s.bezierCurveTo(.5,.5,.62,0,0,-.45)},
 star(s,n=5,inner=.45){for(let i=0;i<=n*2;i++){const a=i*Math.PI/n,r=i%2?.5*inner:.5;s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}},
 cloud(s){s.moveTo(-.38,-.32);s.lineTo(.36,-.32);s.bezierCurveTo(.56,-.3,.56,.02,.34,.02);s.bezierCurveTo(.36,.3,.1,.36,.02,.2);s.bezierCurveTo(-.1,.42,-.36,.3,-.32,.06);s.bezierCurveTo(-.56,.04,-.56,-.3,-.38,-.32)},
 flower(s){const n=6;for(let i=0;i<=60;i++){const a=i/60*tau,r=.4+.1*Math.abs(Math.cos(a*n/2));s[i?'lineTo':'moveTo'](Math.sin(a)*r,Math.cos(a)*r)}},
 arch(s){s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(.5,0);s.absarc(0,0,.5,0,Math.PI);s.lineTo(-.5,-.5)},
 moon(s){s.absarc(0,0,.5,-.9,Math.PI+.9,false);s.absarc(0,.22,.42,Math.PI+.55,-.55,true)},
 half(s){s.absarc(0,0,.5,0,Math.PI);s.lineTo(.5,0)}
};
// The corners of a piece, `n` of them, in lists that double when they are full. A palace has
// a hundred thousand, and plain arrays spend more time growing than the shapes take to make.
const none=new Float64Array(0),heap=()=>({n:0,pos:none,nor:none,rgb:none,srf:none,idx:[]}),layer=()=>({solid:heap(),glass:heap(),lights:[]});
function grow(q){for(const k of ['pos','nor','rgb','srf']){const old=q[k];q[k]=new Float64Array(Math.max(192,old.length*2));q[k].set(old)}}
const filled=(q,k)=>q[k].subarray(0,q.n*3);
// `star` makes every part of the piece out of something finer, see nest-stars.js.
// `quality`: below 1 for a weak phone, 2 with all that nest-fine.js adds, 1.5 the same with
// fewer triangles. A piece that has many already gets no more for being round.
export function kit(seed=7,quality=1,star=0){
 const fine=quality>1,mid=quality===1.5,broad=mid?.18:.125;if(fine)quality=1;
 const still=layer(),parts=[];let sets=still,wait=false;
 let m=new T.Matrix4(),now,dye=[1,1,1],feel=looks.matte,roll=seed;
 // A weak phone also gets simpler small parts: petals, stems and leaves are
 // most of a flower bed.
 const lite=quality<1,few=(n,least)=>lite?Math.max(least,Math.round(n*quality)):n;
 const seg=n=>n<6?n:fine&&n>7?Math.min(48,Math.round(n*(mid||now?.idx.length>24000?1:1.45))):few(n,5);
 const rnd=()=>(roll=(roll*16807)%2147483647)/2147483647;
 function ink(c){
  let [hex,look='matte']=Array.isArray(c)?c:[c];if(star)[hex,look]=polish(hex,look,star);
  tone.setHex(hex);dye=[tone.r,tone.g,tone.b];feel=looks[look];now=sets[look==='glass'?'glass':'solid'];
  n3.getNormalMatrix(m);return now.n
 }
 function put(x,y,z,a,b,c){
  // Written out, because a palace has a hundred thousand of them.
  const e=m.elements,t=n3.elements,X=t[0]*a+t[3]*b+t[6]*c,Y=t[1]*a+t[4]*b+t[7]*c,Z=t[2]*a+t[5]*b+t[8]*c,k=1/(Math.sqrt(X*X+Y*Y+Z*Z)||1);
  const q=now,i=q.n*3;if(i===q.pos.length)grow(q);
  const {pos,nor,rgb,srf}=q;q.n++;
  pos[i]=e[0]*x+e[4]*y+e[8]*z+e[12];pos[i+1]=e[1]*x+e[5]*y+e[9]*z+e[13];pos[i+2]=e[2]*x+e[6]*y+e[10]*z+e[14];
  nor[i]=X*k;nor[i+1]=Y*k;nor[i+2]=Z*k;rgb[i]=dye[0];rgb[i+1]=dye[1];rgb[i+2]=dye[2];srf[i]=feel[0];srf[i+1]=feel[1];srf[i+2]=feel[2]
 }
 // Do some work in a moved, turned or scaled space.
 function at(x,y,z,o,fn){
  if(typeof o==='function'){fn=o;o={}}
  const old=m,{rx=0,ry=0,rz=0,s=1}=o,scale=Array.isArray(s)?s:[s,s,s];
  m=old.clone().multiply(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z)).multiply(new T.Matrix4().makeScale(...scale));
  fn();m=old
 }
 // A box with small bevels. Three normals in each corner make its edges soft.
 function box(x,y,z,w,h,d,c,r=.025){
  if(fine&&r>.0055&&Math.max(w,h,d)>.1){
   const b=Math.min(r*1.5,w*.45,h*.45,d*.45),from=ink(c);roundBox(put,(a,b2,c2,d2)=>now.idx.push(a,b2,c2,a,c2,d2),from,x,y,z,[w,h,d],b);return
  }
  const base=ink(c),b=Math.min(r,w*.45,h*.45,d*.45),X=w/2,Y=h/2,Z=d/2;
  for(let i=0;i<8;i++){
   const sx=i&1?1:-1,sy=i&2?1:-1,sz=i&4?1:-1,cy=y+Y;
   put(x+sx*X,cy+sy*(Y-b),z+sz*(Z-b),sx,sy*.14,sz*.14);put(x+sx*(X-b),cy+sy*Y,z+sz*(Z-b),sx*.14,sy,sz*.14);put(x+sx*(X-b),cy+sy*(Y-b),z+sz*Z,sx*.14,sy*.14,sz)
  }
  const id=(i,a)=>base+i*3+a,tri=(a,b2,c2)=>now.idx.push(a,b2,c2),quad=(a,b2,c2,d2)=>{tri(a,b2,c2);tri(a,c2,d2)};
  for(const [a,u,w2] of [[0,1,2],[1,2,0],[2,0,1]]){
   const A=1<<a,U=1<<u,W=1<<w2;
   quad(id(A,a),id(A|U,a),id(A|U|W,a),id(A|W,a));quad(id(0,a),id(W,a),id(U|W,a),id(U,a));
   // The four edges that run along axis w2.
   for(const [p,k] of [[1,1],[0,1],[0,0],[1,0]]){
    const e=(p?A:0)|(k?U:0),odd=p===k;
    odd?quad(id(e,a),id(e,u),id(e|W,u),id(e|W,a)):quad(id(e,u),id(e,a),id(e|W,a),id(e|W,u))
   }
  }
  for(let i=0;i<8;i++){const odd=((i&1)+(i>>1&1)+(i>>2&1))%2;odd?tri(id(i,0),id(i,1),id(i,2)):tri(id(i,0),id(i,2),id(i,1))}
 }
 // Rings of [radius, height, outward, up]. Repeated heights keep an edge crisp.
 function rings(x,y,z,list,c,s=18,flat=1){
  const base=ink(c),N=seg(s);
  for(const [r,h,o,u] of list)for(let i=0;i<=N;i++){const a=i/N*tau,sx=Math.sin(a),sz=Math.cos(a);put(x+sx*r,y+h,z+sz*r*flat,sx*o,u,sz*o/flat)}
  // A ring without a radius is one point: half of its triangles would be empty.
  for(let j=0;j<list.length-1;j++)for(let i=0;i<N;i++){const a=base+j*(N+1)+i;if(list[j][0])now.idx.push(a,a+1,a+N+2);if(list[j+1][0])now.idx.push(a,a+N+2,a+N+1)}
 }
 function cyl(x,y,z,r,h,c,{top=r,s=16,b=.012,flat=1}={}){
  const lean=Math.atan2(r-top,h),o=Math.cos(lean),u=Math.sin(lean),e=Math.min(b,h*.4,r*.5,Math.max(.002,top*.5));
  rings(x,y,z,[[0,0,0,-1],[r-e,0,.2,-1],[r,e,o,u-.2],[top,h-e,o,u+.2],[Math.max(0,top-e),h,.2,1],[0,h,0,1]],c,s,flat)
 }
 function lathe(x,y,z,outline,c,s=18,flat=1){
  const list=outline.map(([r,h],i)=>{
   const [a,b]=outline[Math.max(0,i-1)],[d,e]=outline[Math.min(outline.length-1,i+1)],l=Math.hypot(d-a,e-b)||1;
   return [r,h,(e-b)/l,-(d-a)/l]
  });
  rings(x,y,z,list,c,s,flat)
 }
 // The same with a round outline: a few points bend into one smooth line.
 function turned(x,y,z,outline,c,s=18,flat=1,n=3){
  const line=new T.CatmullRomCurve3(outline.map(([r,h])=>new T.Vector3(r,h,0)),false,'centripetal'),p=new T.Vector3(),m2=(outline.length-1)*Math.max(2,Math.round(n*quality));
  lathe(x,y,z,Array.from({length:m2+1},(_,i)=>{line.getPoint(i/m2,p);return [Math.max(0,p.x),p.y]}),c,s,flat)
 }
 // The triangles between rows of points laid out M by N. The first and the last
 // row are one point each.
 function facets(base,M,N){for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=base+j*(N+1)+i;if(j)now.idx.push(k,k+1,k+N+2);if(j<M-1)now.idx.push(k,k+N+2,k+N+1)}}
 function ball(x,y,z,a,b,d,c,s=14){
  const base=ink(c),N=seg(s),M=Math.max(lite?3:4,Math.round(N*.6));
  for(let j=0;j<=M;j++){const t=j/M*Math.PI,r=Math.sin(t),h=-Math.cos(t);for(let i=0;i<=N;i++){const p=i/N*tau,sx=Math.sin(p)*r,sz=Math.cos(p)*r;put(x+sx*a,y+h*b,z+sz*d,sx/a,h/b,sz/d)}}
  facets(base,M,N)
 }
 // A stuffed cushion: a box that swells. y is its underside.
 function pad(x,y,z,w,h,d,c,e=.32,s=16){
  const base=ink(c),N=seg(s),M=Math.max(5,Math.round(N*.55)),pw=(t,k)=>Math.sign(t)*Math.abs(t)**k;
  for(let j=0;j<=M;j++){
   const t=-Math.PI/2+j/M*Math.PI,ct=Math.cos(t),st=Math.sin(t);
   for(let i=0;i<=N;i++){
    const p=(i+.5)/N*tau,cp=Math.cos(p),sp=Math.sin(p),k=pw(Math.max(0,ct),e*1.5);
    put(x+w/2*k*pw(sp,e),y+h/2+h/2*pw(st,e*1.5),z+d/2*k*pw(cp,e),pw(Math.max(0,ct),2-e*1.5)*pw(sp,2-e)/w,pw(st,2-e*1.5)/h,pw(Math.max(0,ct),2-e*1.5)*pw(cp,2-e)/d)
   }
  }
  facets(base,M,N);
  if(fine&&feel===looks.cloth&&w*h*d>.006&&Math.min(w,h,d)>.07){const [hex,...look]=Array.isArray(c)?c:[c];cord(seam(x,y,z,w,h,d,e),Math.min(.0085,Math.min(w,h,d)*.045),[shade(hex,-.05),...look])}
 }
 // A closed cord through a ring of points.
 function cord(points,r,c){
  const base=ink(c),n=points.length,S=5,mid=[0,1,2].map(k=>points.reduce((a,p)=>a+p[k],0)/n),A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
  for(let i=0;i<=n;i++){
   const p=points[i%n],a=points[(i+n-1)%n],b=points[(i+1)%n];A.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();B.set(p[0]-mid[0],p[1]-mid[1],p[2]-mid[2]);B.addScaledVector(A,-B.dot(A)).normalize();C.crossVectors(A,B);
   for(let j=0;j<=S;j++){const t=j/S*tau,u=Math.cos(t),q=Math.sin(t),x=B.x*u+C.x*q,y=B.y*u+C.y*q,z=B.z*u+C.z*q;put(p[0]+B.x*r*.3+x*r,p[1]+B.y*r*.3+y*r,p[2]+B.z*r*.3+z*r,x,y,z)}
  }
  for(let i=0;i<n;i++)for(let j=0;j<S;j++){const k=base+i*(S+1)+j;now.idx.push(k,k+1,k+S+1,k+1,k+S+2,k+S+1)}
 }
 function rod(x1,y1,z1,x2,y2,z2,r,c,{top=r,s=9}={}){
  const a=new T.Vector3(x1,y1,z1),dir=new T.Vector3(x2,y2,z2).sub(a),l=dir.length(),old=m;
  m=old.clone().multiply(new T.Matrix4().compose(a,new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()),new T.Vector3(1,1,1)));
  cyl(0,0,0,r,l,c,{top,s,b:.004});m=old
 }
 function tube(points,r,c,{steps=14,s=8,end=r}={}){
  const base=ink(c),line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),N=seg(s),M=few(steps,3),f=line.computeFrenetFrames(M,false),p=new T.Vector3();
  for(let j=0;j<=M;j++){
   line.getPointAt(j/M,p);const {x,y,z}=p,a=f.normals[j],b=f.binormals[j],k=r+(end-r)*j/M;
   for(let i=0;i<=N;i++){const t=i/N*tau,sn=Math.sin(t),cs=-Math.cos(t),nx=cs*a.x+sn*b.x,ny=cs*a.y+sn*b.y,nz=cs*a.z+sn*b.z;put(x+nx*k,y+ny*k,z+nz*k,nx,ny,nz)}
  }
  for(let j=0;j<M;j++)for(let i=0;i<N;i++){const k=base+j*(N+1)+i;now.idx.push(k,k+N+1,k+1,k+1,k+N+1,k+N+2)}
 }
 function geo(g,c){
  const base=ink(c),{position:p,normal:n}=g.attributes;
  for(let i=0;i<p.count;i++)put(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i));
  if(g.index)for(const i of g.index.array)now.idx.push(base+i);else for(let i=0;i<p.count;i++)now.idx.push(base+i);
  g.dispose()
 }
 // A flat outline with some thickness, facing the front.
 function slab(x,y,z,name,w,h,d,c,b=Math.min(.02,d*.4)){
  const s=new T.Shape();
  if(typeof name==='string')outlines[name](s);else name.forEach(([a,e],i)=>s[i?'lineTo':'moveTo'](a,e));
  const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelEnabled:b>0,bevelSize:b/Math.max(w,h)*.9,bevelThickness:b,bevelSegments:2,curveSegments:seg(8)});
  g.translate(0,0,b);at(x,y,z,{s:[w,h,1]},()=>geo(g,c))
 }
 // A picture is painted with flat shapes that face the front.
 function flat(x,y,z,w,h,c){poly([[x-w/2,y-h/2],[x+w/2,y-h/2],[x+w/2,y+h/2],[x-w/2,y+h/2]],z,c)}
 function poly(points,z,c){const base=ink(c);for(const [x,y] of points)put(x,y,z,0,0,1);for(let i=1;i<points.length-1;i++)now.idx.push(base,base+i,base+i+1)}
 function dot(x,y,z,r,c,s=16,ry=r){poly(Array.from({length:seg(s)},(_,i)=>[x-Math.sin(i/seg(s)*tau)*r,y+Math.cos(i/seg(s)*tau)*ry]),z,c)}
 function hoop(x,y,z,r,t,c,{s=22,lie=false,arc=tau,from=0}={}){
  const base=ink(c),N=seg(s),M=lite?5:7;
  for(let i=0;i<=N;i++){
   const a=from+i/N*arc,sa=Math.sin(a),ca=Math.cos(a);
   for(let j=0;j<=M;j++){const b=j/M*tau,o=Math.cos(b),u=Math.sin(b),k=r+t*o;lie?put(x+k*sa,y+t*u,z+k*ca,o*sa,u,o*ca):put(x+k*sa,y+k*ca,z-t*u,o*sa,o*ca,-u)}
  }
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const k=base+i*(M+1)+j;now.idx.push(k,k+M+1,k+1,k+1,k+M+1,k+M+2)}
 }
 // One flat face between points in space. `both` also shows its back.
 function face(points,c,both=false){
  const [a,b,d]=points.map(p=>new T.Vector3(...p)),n=b.sub(a).cross(d.sub(a)).normalize();
  for(const side of both?[1,-1]:[1]){
   const base=ink(c);for(const p of points)put(...p,n.x*side,n.y*side,n.z*side);
   for(let i=1;i<points.length-1;i++)side>0?now.idx.push(base,base+i,base+i+1):now.idx.push(base,base+i+1,base+i)
  }
 }
 // A curved sheet: f(u,v) gives a point for u and v from 0 to 1. Its colour may turn
 // into another one, `tip`, along v.
 function weave(f,nu,nv,c,back=false,tip){
  const end=tip!==undefined&&(ink(tip),dye),base=ink(c),first=dye,U=fine&&nu>20?Math.round(nu*(mid?.75:1)):seg(nu),V=Math.max(3,Math.round(nv*(mid&&nv>8?.75:quality))),e=.002,side=back?-1:1,p=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),step=(u,v,du,dv,to)=>{const s=u+du>1||v+dv>1?-1:1;return to.set(...f(u+du*s,v+dv*s)).sub(p).multiplyScalar(s)};
  for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){const u=i/U,v2=Math.min(.998,Math.max(.002,j/V));if(end)dye=first.map((q,n)=>q+(end[n]-q)*v2);p.set(...f(u,v2));step(u,v2,e,0,a);step(u,v2,0,e,b);a.cross(b).multiplyScalar(side);const [x,y,z]=f(u,j/V);put(x,y,z,a.x,a.y,a.z)}
  for(let j=0;j<V;j++)for(let i=0;i<U;i++){const k=base+j*(U+1)+i;back?now.idx.push(k,k+U+2,k+1,k,k+U+1,k+U+2):now.idx.push(k,k+1,k+U+2,k,k+U+2,k+U+1)}
 }
 // A leaf with a fold, seen from both sides.
 function leaf(x,y,z,len,wide,ry,lift,c,bend=.5){
  const pts=lite?3:5,rows=[];
  at(x,y,z,{ry},()=>{
   for(const side of [1,-1]){
    const base=ink(c);
    for(let i=0;i<=pts;i++){
     const t=i/pts,a=lift-bend*t,w=wide/2*Math.sin(Math.PI*Math.min(1,t*.92+.06))**.8*(1-t*.25),zz=len*t*Math.cos(a),yy=len*t*Math.sin(a);
     rows[i]=[zz,yy];
     put(-w,yy+w*.35,zz,-.3*side,side,-Math.sin(a)*side);put(0,yy,zz,0,side,-Math.sin(a)*side);put(w,yy+w*.35,zz,.3*side,side,-Math.sin(a)*side)
    }
    for(let i=0;i<pts;i++)for(let j=0;j<2;j++){const a=base+i*3+j,b=a+1,d=a+3,e=a+4;side>0?now.idx.push(a,d,b,b,d,e):now.idx.push(a,b,d,b,e,d)}
   }
  });
  return rows
 }
 // Leaves in one crown: puffs that are light on top and dark in the folds.
 function crown(x,y,z,puffs,c,s=11){
  const [hex,look]=Array.isArray(c)?c:[c],grow=fine&&!look&&leafy(hex),tint=k=>look?[shade(hex,k),look]:shade(hex,k);
  // Between the leaves one looks into the dark of the crown.
  for(const [a,b,d,r,k=0] of puffs){const f=grow&&r>=.045?.93:1;ball(x+a,y+b,z+d,r*f,r*.88*f,r*f,grow?tint(k-.2):k?tint(k):c,s)}
  if(!grow)return;
  const base=ink(c),was=dye;leaves((X,Y,Z,a,b,d,light)=>{dye=was.map(q=>q*light);put(X,Y,Z,a,b,d)},puffs,x,y,z,broad);dye=was;
  for(let i=base;i<now.n;i+=4)now.idx.push(i,i+1,i+2,i,i+2,i+3,i,i+2,i+1,i,i+3,i+2)
 }
 // The same for what is no plant: clouds, foam, cream.
 function puff(x,y,z,puffs,c,s=11){for(const [a,b,d,r,k=0] of puffs)ball(x+a,y+b,z+d,r,r*.88,r,!k?c:Array.isArray(c)?[shade(c[0],k),c[1]]:shade(c,k),s)}
 function bloom(x,y,z,r,c,heart=0xffd45e,petals=5,o={}){
  at(x,y,z,o,()=>{for(let i=0;i<petals;i++){const a=i/petals*tau;ball(Math.sin(a)*r*.62,0,Math.cos(a)*r*.62,r*.46,r*.2,r*.46,c,7)}ball(0,r*.12,0,r*.34,r*.24,r*.34,heart,7)})
 }
 // A frame that follows an outline: a square section, w inside the line and
 // `out` beyond it, d deep and centred on the wall.
 function ribbon(points,w,out,d,c,closed=false){
  const n=points.length,nor=points.map((p,i)=>{
   const a=points[closed?(i+n-1)%n:Math.max(0,i-1)],b=points[closed?(i+1)%n:Math.min(n-1,i+1)],u=[p[0]-a[0],p[1]-a[1]],v2=[b[0]-p[0],b[1]-p[1]],l=Math.hypot(...u)||1,k=Math.hypot(...v2)||1;
   let x=-(u[1]/l+v2[1]/k),y=u[0]/l+v2[0]/k;if(a===p){x=-v2[1]/k;y=v2[0]/k}else if(b===p){x=-u[1]/l;y=u[0]/l}
   const m2=Math.hypot(x,y)||1,s=a===p||b===p?1:Math.max(.5,m2/2);return [x/m2/s,y/m2/s]
  });
  const base=ink(c),ring=(i,f)=>[points[i][0]+nor[i][0]*f,points[i][1]+nor[i][1]*f],Z=d/2;
  for(let i=0;i<n;i++){
   const [x,y]=ring(i,w),[X,Y]=ring(i,-out),[a,b]=nor[i];
   put(x,y,Z,a,b,0);put(x,y,-Z,a,b,0);put(X,Y,Z,-a,-b,0);put(X,Y,-Z,-a,-b,0);put(x,y,Z,0,0,1);put(X,Y,Z,0,0,1);put(x,y,-Z,0,0,-1);put(X,Y,-Z,0,0,-1)
  }
  const quad=(a,b,e,f)=>now.idx.push(a,e,b,a,f,e);
  for(let i=0;i<(closed?n:n-1);i++){const a=base+i*8,b=base+(i+1)%n*8;quad(a+1,b+1,b,a);quad(a+2,b+2,b+3,a+3);quad(a+4,b+4,b+5,a+5);quad(a+7,b+7,b+6,a+6)}
 }
 // A part that moves by itself around x,y,z. nest-motion.js knows the moves.
 function move(x,y,z,how,fn){
  const old=m,into=sets;sets=layer();parts.push({sets,base:old.clone().multiply(new T.Matrix4().makeTranslation(x,y,z)),move:how});
  m=new T.Matrix4();fn();m=old;sets=into
 }
 // Light in the air: a soft glow, or a star that comes and goes.
 function halo(x,y,z,r,c,star=false){v.set(x,y,z).applyMatrix4(m);sets.lights.push({x:v.x,y:v.y,z:v.z,r,c,star})}
 const stars=(n,w,h,d,c,r=.09)=>{for(let i=0;i<n;i++)halo((rnd()-.5)*w,rnd()*h,(rnd()-.5)*d,r*(.6+rnd()*.7),c,true)};
 // An animal from nest-sculpt.js. Every part of it takes the colour with its number.
 function sculpt(name,colours){
  const g=clay(name,quality<1);if(!g){wait=true;return}
  const base=ink(colours[0]),dyes=colours.map(c=>{ink(c);return [dye,feel]}),k=g.top/32767;ink(colours[0]);
  for(let i=0;i<g.count;i++){
   const at=i*12;[dye,feel]=dyes[g.raw[at+9]]||dyes[0];
   put(g.pos[i*6]*k,g.pos[i*6+1]*k,g.pos[i*6+2]*k,g.dir[at+6]/127,g.dir[at+7]/127,g.dir[at+8]/127);
   const f=.35+.65*g.raw[at+10]/255,n=now.n*3;for(let j=1;j<4;j++)now.rgb[n-j]*=f
  }
  for(const i of g.idx)now.idx.push(base+i)
 }
 // Work in the space of the whole piece, but on part i: what is made there moves
 // with that part. -1 is what stands still.
 function on(i,fn){const old=m,into=sets,p=parts[i];if(p){sets=p.sets;m=p.base.clone().invert()}else{sets=still;m=new T.Matrix4()}fn();m=old;sets=into}
 // Looks at the finished piece from outside, along x, y or z. The answer holds the
 // point p, the normal n and its part, or nothing at a gap or a pane of glass.
 // Wheels and other parts that keep turning are only seen when asked for by number.
 function skin(){
  const grids=new Map(),cell=.12,free=p=>!Object.keys(p.move).some(q=>!['axis','lid','when','phase'].includes(q)),p=new T.Vector3();
  const shells=[[-1,still,null],...parts.map((q,i)=>[i,q.sets,q])].map(([i,from,q])=>({i,free:!q||free(q),sets:['solid','glass'].map(name=>{
   const {idx}=from[name],pos=filled(from[name],'pos'),at=new Float32Array(pos.length);
   for(let j=0;j<pos.length;j+=3){p.set(pos[j],pos[j+1],pos[j+2]);if(q)p.applyMatrix4(q.base);at.set([p.x,p.y,p.z],j)}
   return {at,idx:idx.slice(),glass:name==='glass'}
  })}));
  const grid=(axis,only)=>{
   const key=axis+':'+only,[u,o]=axis===0?[1,2]:axis===1?[0,2]:[0,1];let g=grids.get(key);if(g)return g;
   g={u,o,cells:new Map()};grids.set(key,g);
   for(const s of shells)if(only===undefined?s.free:s.i===only)for(const set of s.sets)for(let j=0;j<set.idx.length;j+=3){
    const [a,b,c]=[set.idx[j]*3,set.idx[j+1]*3,set.idx[j+2]*3],f=(e,k)=>Math.floor(Math[k](set.at[a+e],set.at[b+e],set.at[c+e])/cell);
    for(let x=f(u,'min');x<=f(u,'max');x++)for(let y=f(o,'min');y<=f(o,'max');y++){const id=x*4096+y;let l=g.cells.get(id);if(!l)g.cells.set(id,l=[]);l.push(set,s.i,a,b,c)}
   }
   return g
  };
  return (axis,side,x,y,only)=>{
   const A='xyz'.indexOf(axis),{u,o,cells}=grid(A,only),l=cells.get(Math.floor(x/cell)*4096+Math.floor(y/cell));let best=-1e9,hit=null;
   if(l)for(let j=0;j<l.length;j+=5){
    const at=l[j].at,a=l[j+2],b=l[j+3],c=l[j+4],bu=at[b+u]-at[a+u],bo=at[b+o]-at[a+o],cu=at[c+u]-at[a+u],co=at[c+o]-at[a+o],area=bu*co-bo*cu;
    if(Math.abs(area)<1e-9)continue;
    const pu=x-at[a+u],po=y-at[a+o],s=(pu*co-po*cu)/area,t=(bu*po-bo*pu)/area;if(s<0||t<0||s+t>1)continue;
    const z=(at[a+A]+s*(at[b+A]-at[a+A])+t*(at[c+A]-at[a+A]))*side;if(z>best){best=z;hit=j}
   }
   if(hit===null||l[hit].glass)return null;
   const {at}=l[hit],[a,b,c]=[l[hit+2],l[hit+3],l[hit+4]],e=[0,1,2].map(i=>at[b+i]-at[a+i]),f=[0,1,2].map(i=>at[c+i]-at[a+i]),n=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],d=Math.hypot(...n)*(n[A]*side<0?-1:1),out=[0,0,0];
   out[A]=best*side;out[u]=x;out[o]=y;return {p:out,n:n.map(q=>q/d),part:l[hit+1]}
  }
 }
 // Every part that rolls along the road: its middle, half its width and its radius.
 const wheels=()=>parts.flatMap(({sets:s,base,move},i)=>{
  if(!move.roll||(move.axis||'y')!=='x')return [];
  let x=0,r=0;const pos=filled(s.solid,'pos');for(let j=0;j<pos.length;j+=3){x=Math.max(x,Math.abs(pos[j]));r=Math.max(r,pos[j+1])}
  v.setFromMatrixPosition(base);return [{part:{i,x:v.x,y:v.y,z:v.z},size:[x,r]}]
 });
 function close(from,low){
  const out={};
  for(const name of ['solid','glass']){
   const {idx}=from[name];
   if(!idx.length)continue;
   const [pos,nor,rgb,srf]=['pos','nor','rgb','srf'].map(k=>filled(from[name],k));
   // Painted light: a little darker towards the floor and on undersides.
   let top=.01;for(let i=1;i<pos.length;i+=3)top=Math.max(top,pos[i]);
   const open=fine&&name==='solid'?openness(pos,nor,idx):null;
   for(let i=0;i<pos.length;i+=3){
    const y=pos[i+1],foot=low?clamp(y/.14,0,1):1,f=(.8+.2*foot)*(.94+.06*clamp(y/top,0,1))*(nor[i+1]<-.6?.82:1)*(open?.5+.5*open[i/3]:1);
    if(srf[i+2]<.5)for(let j=0;j<3;j++)rgb[i+j]*=f
   }
   const b=new T.BufferGeometry();
   for(const [key,data] of [['position',pos],['normal',nor],['color',rgb],['surf',srf]])b.setAttribute(key,new T.Float32BufferAttribute(data,3));
   b.setIndex(pos.length>196605?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1));
   b.computeBoundingBox();b.computeBoundingSphere();out[name]=b
  }
  if(from.lights.length)out.lights=from.lights;
  return out
 }
 function finish(low=true){
  const out=close(still,low);
  if(parts.length)out.parts=parts.map(p=>({...close(p.sets,false),base:p.base,move:p.move}));
  // The animals are still on their way: draw this piece again when they are here.
  if(wait)out.wait=true;
  return out
 }
 return {fine,bare(){star=0},on,puff,skin,wheels,move,halo,stars,sculpt,face,weave,at,box,cyl,lathe,turned,rings,ball,pad,rod,tube,slab,flat,poly,dot,hoop,leaf,crown,bloom,ribbon,rnd,finish}
}
