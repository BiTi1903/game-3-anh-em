import * as T from './three.module.min.js?v=237cbc6f3fae';

// The clay that the seabed of Đảo San Hô is made of: rocks, corals, weeds, shells, ruins
// and crystals. A grower collects any number of them in one shape, so a whole garden is
// one draw call. Every corner carries `life`: how far the tide moves it, when, how much
// it shines by itself and how rough it is (1 polyps, 2 stone). See reef-light.js.
const {PI,sin,cos,abs,max,min,pow,sqrt,floor,hypot}=Math,TAU=PI*2,wide=13;
export const tone=c=>c.isColor?c:new T.Color(c);
export const mix=(a,b,k)=>tone(a).clone().lerp(tone(b),min(1,max(0,k)));
export const dice=seed=>()=>((seed=seed*16807%2147483647)/2147483647);
const hash=(x,y,z)=>{const n=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return n-floor(n)};
const ease=t=>t*t*(3-2*t),lerp=(a,b,k)=>a+(b-a)*k;
export function rough(x,y,z){
 const i=floor(x),j=floor(y),k=floor(z),u=ease(x-i),v=ease(y-j),w=ease(z-k);
 const row=(b,c)=>lerp(hash(i,b,c),hash(i+1,b,c),u);
 return lerp(lerp(row(j,k),row(j+1,k),v),lerp(row(j,k+1),row(j+1,k+1),v),w)*2-1
}
// A smooth walk through a list of points or numbers.
export function along(list,t){
 const n=list.length-1,k=min(n-1e-6,max(0,t*n)),i=floor(k),u=k-i,b=list[i],c=list[i+1];
 const one=(p,q,r,s)=>q+.5*u*(r-p+u*(2*p-5*q+4*r-s+u*(3*(q-r)+s-p))),a=list[i-1],d=list[i+2];
 if(typeof b==='number')return one(a??2*b-c,b,c,d??2*c-b);
 return b.map((q,j)=>one(a?a[j]:2*q-c[j],q,c[j],d?d[j]:2*c[j]-q))
}
// The branches of a sea fan: buds reach for the free water around them, so that no two
// branches cross. The same few fans are used over and over.
const skeletons=new Map();
function skeleton(seed,buds){
 const key=seed+'/'+buds;if(skeletons.has(key))return skeletons.get(key);
 const r=dice(seed*911+7),free=[];
 while(free.length<buds){
  const a=(r()-.5)*2.7,l=.2+.8*sqrt(r()),edge=1-.16*abs(sin(a*3.1+seed))-.1*r();
  free.push([sin(a)*l*edge*.92,.12+cos(a*.62)*l*edge*.98])
 }
 const x=[0],y=[0],up=[-1],step=.62/Math.sqrt(buds),kill=(step*.85)**2;
 while(y.at(-1)<.16){x.push(x.at(-1)+(r()-.5)*.01);y.push(y.at(-1)+step);up.push(x.length-2)}
 // Each bud remembers the nearest branch, so only new branches are looked at.
 const near=free.map(()=>[1e9,0]);let seen=0;
 for(let round=0;round<140&&free.length;round++){
  const pull=new Map(),now=x.length;
  for(let i=free.length-1;i>=0;i--){
   const [a,b]=free[i],q=near[i];
   for(let j=seen;j<now;j++){const d=(x[j]-a)**2+(y[j]-b)**2;if(d<q[0]){q[0]=d;q[1]=j}}
   if(q[0]<kill){free[i]=free.at(-1);near[i]=near.at(-1);free.pop();near.pop();continue}
   const l=sqrt(q[0]),p=pull.get(q[1])||[0,0];p[0]+=(a-x[q[1]])/l;p[1]+=(b-y[q[1]])/l;pull.set(q[1],p)
  }
  seen=now;
  for(const [at,[a,b]] of pull){const l=hypot(a,b)||1;x.push(x[at]+a/l*step+(r()-.5)*step*.3);y.push(y[at]+b/l*step+(r()-.5)*step*.2);up.push(at)}
 }
 const load=x.map(()=>1);for(let i=x.length-1;i>0;i--)load[up[i]]+=load[i];
 const heir=x.map(()=>-1);for(let i=1;i<x.length;i++)if(heir[up[i]]<0||load[i]>load[heir[up[i]]])heir[up[i]]=i;
 const chains=[];
 for(let i=0;i<x.length;i++)if(!i||heir[up[i]]!==i){const line=i?[up[i]]:[];for(let j=i;j>=0;j=heir[j])line.push(j);if(line.length>1)chains.push(line)}
 const out={x,y,load,chains};skeletons.set(key,out);return out
}
export const forgetFans=()=>skeletons.clear();

// `fine` 1 for the best picture, less for fewer corners.
// `backs`: thin sheets get a second side, for materials that hide the reverse.
export function grower(fine=1,plain=false,backs=false){
 // Lace has holes, so it is drawn in another way and gathers in a shape of its own.
 const lace=plain?null:grower(fine,true);
 let V=new Float32Array(wide*4096),I=new Uint32Array(24576),n=0,m=0;
 const pieces=[];
 // Where the next piece stands: place, turn around y, size and lean.
 let ox=0,oy=0,oz=0,size=1,c=1,s=0,lx=0,lz=0;
 const few=(k,least)=>max(least,Math.round(k*(fine<1?.45+.55*fine:1)));
 function at(x,y,z,scale=1,turn=0,leanX=0,leanZ=0){ox=x;oy=y;oz=z;size=scale;c=cos(turn);s=sin(turn);lx=leanX;lz=leanZ}
 // Moves all corners from number `from` on as one piece, after they were made around (0,0,0).
 function carry(from,x,y,z,k=1,turn=0){
  const C=cos(turn),S=sin(turn);
  for(let i=from;i<n;i++){const o=i*wide,a=V[o]*k,b=V[o+2]*k,e=V[o+3],f=V[o+5];V[o]=x+a*C+b*S;V[o+1]=y+V[o+1]*k;V[o+2]=z-a*S+b*C;V[o+3]=e*C+f*S;V[o+5]=f*C-e*S;V[o+9]*=k}
 }
 // One curved sheet. `spot(u,v)` gives a point, `paint(u,v,point)` a colour, and `life`
 // four numbers, or a function of the same three.
 function sheet(nu,nv,spot,paint,{wrap=false,flip=false,thin=!wrap,life=[0,0,0,1]}={}){
  const cols=wrap?nv:nv+1,base=n,all=(nu+1)*cols,own=typeof life==='function';pieces.push(m);
  if((n+all)*wide>V.length){const old=V;V=new Float32Array(max(V.length*2,(n+all)*wide));V.set(old)}
  if(m+nu*nv*6>I.length){const old=I;I=new Uint32Array(max(I.length*2,m+nu*nv*6));I.set(old)}
  for(let i=0;i<=nu;i++)for(let j=0;j<cols;j++){
   const u=i/nu,v=j/nv,p=spot(u,v),k=paint(u,v,p),q=own?life(u,v,p):life,o=n++*wide;
   const y=p[1]*size,x=p[0]*size+lx*y,z=p[2]*size+lz*y;
   V[o]=ox+x*c+z*s;V[o+1]=oy+y;V[o+2]=oz-x*s+z*c;V[o+3]=V[o+4]=V[o+5]=0;V[o+6]=k.r;V[o+7]=k.g;V[o+8]=k.b;
   V[o+9]=q[0]*size;V[o+10]=q[1];V[o+11]=q[2];V[o+12]=q[3]
  }
  const face=(a,b,d)=>{
   I[m++]=a;I[m++]=b;I[m++]=d;const e=a*wide,f=b*wide,g=d*wide;
   const x=V[f]-V[e],y=V[f+1]-V[e+1],z=V[f+2]-V[e+2],X=V[g]-V[e],Y=V[g+1]-V[e+1],Z=V[g+2]-V[e+2],a0=y*Z-z*Y,a1=z*X-x*Z,a2=x*Y-y*X;
   for(const o of [e,f,g]){V[o+3]+=a0;V[o+4]+=a1;V[o+5]+=a2}
  };
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){
   const a=base+i*cols+j,b=base+i*cols+(j+1)%cols,d=a+cols,e=b+cols;
   if(flip){face(a,d,b);face(b,d,e)}else{face(a,b,d);face(b,e,d)}
  }
  for(let i=base;i<n;i++){const o=i*wide+3,l=1/(hypot(V[o],V[o+1],V[o+2])||1);V[o]*=l;V[o+1]*=l;V[o+2]*=l}
  if(backs&&thin){
   const first=m-nu*nv*6,last=m,shift=n-base;
   if((n+all)*wide>V.length){const old=V;V=new Float32Array(max(V.length*2,(n+all)*wide));V.set(old)}
   if(m*2-first>I.length){const old=I;I=new Uint32Array(max(I.length*2,m*2-first));I.set(old)}
   V.copyWithin(n*wide,base*wide,n*wide);
   for(let i=n;i<n+shift;i++){const o=i*wide+3;V[o]*=-1;V[o+1]*=-1;V[o+2]*=-1}
   for(let i=first;i<last;i+=3){I[m++]=I[i]+shift;I[m++]=I[i+2]+shift;I[m++]=I[i+1]+shift}
   n+=shift
  }
 }
 const one=k=>{const q=tone(k);return ()=>q};
 const paintOf=k=>typeof k==='function'?k:Array.isArray(k)?u=>{const t=u*(k.length-1),i=min(k.length-2,floor(t));return mix(k[i],k[i+1],t-i)}:one(k);
 // A round body with bumps. `bump(x,y,z)` moves the skin outwards.
 function ball(x,y,z,a,b,d,colour,{seg=12,life,bump,low=0}={}){
  const nv=few(seg,6),nu=few(seg*.62,4);
  sheet(nu,nv,(u,v)=>{
   const t=PI*u*(1-low),r=sin(t),X=r*cos(TAU*v),Y=cos(t),Z=r*sin(TAU*v),k=bump?1+bump(X,Y,Z):1;return [x+X*a*k,y+Y*b*k,z+Z*d*k]
  },paintOf(colour),{wrap:true,life})
 }
 function tube(points,radii,colour,{sides=6,steps=points.length*2,flat=1,life,close=true}={}){
  steps=few(steps,2);sides=few(sides,3);
  const path=[],frame=[];let nx=0,ny=0,nz=1;
  for(let i=0;i<=steps;i++)path.push(along(points,i/steps));
  for(let i=0;i<=steps;i++){
   const a=path[max(0,i-1)],b=path[min(steps,i+1)];let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];const l=hypot(x,y,z)||1;x/=l;y/=l;z/=l;
   const d=nx*x+ny*y+nz*z;nx-=d*x;ny-=d*y;nz-=d*z;let k=hypot(nx,ny,nz);if(k<.01){nx=y;ny=-x;nz=.01;k=hypot(nx,ny,nz)}nx/=k;ny/=k;nz/=k;
   frame.push([nx,ny,nz,y*nz-z*ny,z*nx-x*nz,x*ny-y*nx])
  }
  sheet(steps,sides,(u,v)=>{
   const i=Math.round(u*steps),p=path[i],f=frame[i],r=max(.0005,(typeof radii==='number'?radii:along(radii,u))*(close&&i===steps?.2:1)),a=cos(TAU*v)*r,b=sin(TAU*v)*r*flat;
   return [p[0]+f[0]*a+f[3]*b,p[1]+f[1]*a+f[4]*b,p[2]+f[2]*a+f[5]*b]
  },paintOf(colour),{wrap:true,flip:true,life})
 }
 // A stone block with worn edges.
 function block(x,y,z,w,h,d,colour,{turn=0,wear=.22,seg=16,life=[0,0,0,2]}={}){
  const e=(k)=>Math.sign(k)*pow(abs(k),wear),q=cos(turn),r=sin(turn);
  sheet(few(seg*.6,6),few(seg,8),(u,v)=>{const a=PI*u,b=TAU*v,X=e(sin(a))*e(cos(b))*w/2,Z=e(sin(a))*e(sin(b))*d/2;return [x+X*q+Z*r,y+e(cos(a))*h/2,z-X*r+Z*q]},paintOf(colour),{wrap:true,life})
 }
 // Facets keep hard edges, because every face has corners of its own.
 function crystal(x,y,z,h,r,colour,{lean=0,turn=0,glow=.3}={}){
  const [a,b]=[mix(colour,0x1c1650,.35),mix(colour,0xffffff,.45)],q=k=>TAU*k/6+turn,up=(p,t)=>[x+p[0]*cos(lean)+t*sin(lean),y+t*cos(lean)-p[0]*sin(lean),z+p[1]];
  for(let k=0;k<6;k++){
   const p=[cos(q(k)),sin(q(k))],w=[cos(q(k+1)),sin(q(k+1))],top=.68+.12*sin(k*2.1+turn),next=.68+.12*sin((k+1)%6*2.1+turn),shade=k%2?.86:1.08;
   const side=u=>mix(a,b,u).multiplyScalar(shade);
   sheet(1,1,(u,v)=>{const o=v?w:p,t=u*(v?next:top)*h;return up([o[0]*r*(.8+.2*u),o[1]*r*(.8+.2*u)],t)},side,{flip:true,life:u=>[0,0,glow*(.35+.65*u),0]});
   sheet(1,1,(u,v)=>{const o=v?w:p;return u?up([0,0],h):up([o[0]*r,o[1]*r],(v?next:top)*h)},u=>mix(b,0xffffff,u*.5).multiplyScalar(shade*1.06),{flip:true,life:[0,0,glow,0]})
  }
 }
 const life=(sway,phase,glow=0,skin=1)=>[sway,phase,glow,skin];

 // ---- Stone ---------------------------------------------------------------------------
 // Boulders carry corals, so each one tells how high it is at a place on its back.
 function boulder(x,y,z,a,b,d,seed,stone,moss){
  const low=mix(stone,0x0c1a3a,.55),bump=(X,Y,Z)=>.2*rough(X*1.6+seed,Y*1.6,Z*1.6)+.1*rough(X*4+seed,Y*4,Z*4)-.05;
  ball(x,y,z,a,b,d,(u,v,p)=>{
   const t=max(0,min(1,(p[1]-y)/b*.5+.5)),n=.5+.5*rough(p[0]*2.3+seed,p[1]*2.3,p[2]*2.3);
   return mix(mix(low,stone,t*1.25),moss,max(0,t-.62)*2.6*(.3+n))
  },{seg:26,bump,life:life(0,0,0,2)});
  return (dx,dz)=>{const X=dx/a,Z=dz/d,k=max(.03,1-X*X-Z*Z),Y=sqrt(k);return y+Y*b*(1+bump(X,Y,Z))-.03}
 }
 // ---- Corals --------------------------------------------------------------------------
 function fan(h,seed,dark,light,{buds=1300,thick=.0026}={}){
  lace.at(ox,oy,oz,size,Math.atan2(s,c),lx,lz);
  lace.sheet(few(12,7),few(34,18),(u,v)=>{
   const a=(v-.5)*2.76,l=(.1+.92*u)*(1-.15*abs(sin(a*3.1+seed))+.05*sin(a*17+seed)*u)*(1-.4*abs(v*2-1)**7),X=sin(a)*l*.9,Y=.12+cos(a*.62)*l*.94;return [X*h,Y*h,(.1*sin(X*2.4+seed)+.12*Y*Y-.05*rough(X*4,Y*4,seed)-.012)*h]
  },(u,v)=>mix(dark,light,.12+u*.88),{life:(u,v,p)=>[.055*(p[1]/h)**2*h,seed*1.7+p[0]*.7,.35,min(1,(1-u)*12)]});
  const {x,y,load,chains}=skeleton(seed,few(buds,150)),bend=(a,b)=>.1*sin(a*2.4+seed)+.12*b*b-.05*rough(a*4,b*4,seed),phase=seed*1.7;
  for(const line of chains){
   if(line.length<(fine<1?4:3))continue;
   const points=line.map(i=>[x[i]*h,y[i]*h,bend(x[i],y[i])*h]),last=line.length-1;
   const r=line.map((i,j)=>h*thick*(j===0&&last?pow(load[line[1]],.37):pow(load[i],.37))*(j===last?.8:1));
   tube(points,r,u=>{const i=line[Math.round(u*last)],d=hypot(x[i],y[i]);return mix(dark,light,d*1.05+.12*sin(i))},{sides:line.length>12?5:3,steps:last,life:(u,v,p)=>life(.055*(p[1]/h)**2*h,phase+p[0]*.7,.3,.6)})
  }
 }
 function staghorn(h,seed,dark,light,{stems=6,splits=3,spread=.75}={}){
  const r=dice(seed*37+11);
  const grow=(p,a,b,l,w,left)=>{
   const q=[p[0]+sin(a)*cos(b)*l,p[1]+cos(a)*l,p[2]+sin(a)*sin(b)*l],k=[(p[0]+q[0])/2+(r()-.5)*l*.2,(p[1]+q[1])/2-l*.04,(p[2]+q[2])/2+(r()-.5)*l*.2];
   const from=p[1]/h,to=q[1]/h;tube([p,k,q],left?[w,w*.86,w*.74]:[w,w*.92,w*.72],u=>mix(dark,light,pow(lerp(from,to,u)*.8+(left?0:u*u*.55),1.15)),{sides:6,steps:left?3:4,life:life(0,0,left?0:.07,1)});
   if(!left)return;
   const kids=left>1?2+(r()>.55?1:0):2;for(let i=0;i<kids;i++)grow(q,min(1.25,abs(a+(r()-.5)*.9)),b+(i-(kids-1)/2)*1.7+(r()-.5)*.6,l*(.62+.2*r()),w*.76,left-1)
  };
  for(let i=0;i<stems;i++)grow([0,0,0],.15+spread*(i/stems)*(.6+.5*r()),i*2.4,h*(.3+.12*r()),h*.05,splits-1)
 }
 // Wide plates on a stalk, one above the other.
 function table(w,seed,dark,light,{tiers=3}={}){
  const h=w*(.3+.2*tiers);
  for(let i=0;i<tiers;i++){
   const y=h*(i+1)/tiers,R=w*(1-.2*i)*(.9+.2*hash(seed,i,1)),X=w*.22*sin(seed+i*2.3),Z=w*.12*cos(seed*2+i*2.3);
   tube([[X*.4,i?h*i/tiers-.02:-.05,Z*.4],[X*.7,y*.7,Z*.7],[X,y-.03,Z]],[w*.12,w*.08,w*.2],mix(dark,0x1a1440,.25),{sides:8,steps:4});
   const rim=a=>R*(1+.07*sin(a*5+seed+i)+.05*sin(a*9+seed)),lift=(a,k)=>y+.16*R*k*k+.05*R*k*k*sin(a*4+seed);
   for(const under of [0,1])sheet(few(6,4),few(34,16),(u,v)=>{const a=TAU*v,l=rim(a)*u;return [X+cos(a)*l,lift(a,u)-under*(.07*w*(1-u*u)+.004),Z+sin(a)*l*.86]},
    (u,v)=>under?mix(0x1a1440,dark,.3+.6*u):mix(mix(dark,light,.25+.5*u+.12*sin(v*60)),0xffffff,max(0,u-.84)*4),{wrap:true,flip:!!under,life:life(0,0,.03,1.2)})
  }
 }
 // A coral that opens like a rose.
 function rose(w,seed,dark,light,{rings=5}={}){
  for(let k=0;k<rings;k++){
   const q=k/(rings-1),r0=w*(.05+.42*q),out=w*(.2+.42*q),h=w*(.62-.36*q),turns=7+k*2;
   sheet(few(6,3),few(46+k*8,22),(u,v)=>{
    const a=TAU*v,f=sin(a*turns+seed+k)*.5+sin(a*(turns*2+1)+k*2)*.25,l=r0*.6+(r0*.4+out)*u,y=h*sin(u*PI*(.5+.12*q))+f*u*u*w*.1;
    return [cos(a)*l*(1+.05*f*u),y,sin(a)*l*.9*(1+.05*f*u)]
   },(u,v)=>mix(mix(mix(dark,0x2a0a3a,.35),dark,u*2),mix(light,0xffffff,u>.92?.55:0),pow(u,1.6)*.95+.1*sin(v*TAU*turns)),{wrap:true,thin:true,life:u=>life(.012*u*w,k+seed,.05*u,.5)})
  }
 }
 function brain(r,seed,dark,light){
  const fold=(X,Y,Z)=>{const a=rough(X*2.2+seed,Y*2.2,Z*2.2)*3.4+rough(X*5+seed,Y*5,Z*5)*.7;return abs(sin(a*4.2))};
  ball(0,r*.35,0,r,r*.82,r*.94,(u,v,p)=>mix(dark,light,.15+.9*fold(p[0]/r,p[1]/r,p[2]/r)),{seg:46,low:.3,bump:(X,Y,Z)=>.05*fold(X,Y,Z)+.05*rough(X*1.4,Y*1.4,Z+seed),life:life(0,0,.02,.7)})
 }
 // Tall vases, open at the top.
 function sponge(h,seed,dark,light,{count=6}={}){
  const r=dice(seed*53+5);
  for(let i=0;i<count;i++){
   const a=i*2.4+seed,d=i?h*(.1+.055*i):0,H=h*(1-.1*i)*(.8+.3*r()),w=h*(.1+.03*r()),X=cos(a)*d,Z=sin(a)*d*.7,lean=.32*d/h+.05,ridge=7+i%3;
   sheet(few(13,8),few(18,9),(u,v)=>{
    const t=TAU*v,inner=u>.8,k=inner?1-(u-.8)*1.9:u/.8,R=w*(.66+.42*k+.1*sin(k*7+i))*(1+.06*cos(t*ridge)*(inner?0:1))*(inner?.84-(u-.8)*.9:1)*(k>.93&&!inner?1.09:1);
    return [X+cos(t)*R+cos(a)*lean*H*k*k,H*k,Z+sin(t)*R+sin(a)*lean*H*k*k*.6]
   },(u,v)=>u>.84?mix(dark,0x14082e,.2+(u-.84)*5):mix(mix(dark,light,u*1.1+.1*cos(TAU*v*ridge)),0xffffff,u>.72?.42:0),{wrap:true,flip:false,life:u=>life(.02*h*u,seed,.06,1)})
  }
 }
 function anemone(w,seed,dark,light,tip,{arms=54}={}){
  ball(0,w*.12,0,w*.5,w*.3,w*.46,[dark,mix(dark,0x1a1040,.5)],{seg:16,life:life(0,0,0,1)});
  const count=few(arms,18);
  for(let i=0;i<count;i++){
   const q=(i+.5)/count,t=sqrt(q)*1.32,a=i*2.39996+seed,l=w*(.62+.24*hash(i,seed,3)),d=[sin(t)*cos(a),cos(t)*.92+.1,sin(t)*sin(a)*.9],p=[d[0]*w*.42,w*.14+d[1]*w*.24,d[2]*w*.4],curl=.2*sin(i*1.7)*l;
   tube([p,[p[0]+d[0]*l*.45,p[1]+d[1]*l*.5,p[2]+d[2]*l*.45],[p[0]+d[0]*l*.82+curl*sin(a),p[1]+d[1]*l*.95+w*.06,p[2]+d[2]*l*.82],[p[0]+d[0]*l*.95+curl*1.4*sin(a),p[1]+d[1]*l*1.02+w*.14,p[2]+d[2]*l*.95]],
    [w*.055,w*.042,w*.036,w*.062],u=>u>.8?mix(light,tip,(u-.8)*6):mix(dark,light,u*1.25),{sides:6,steps:6,life:u=>life(.16*w*u*u,a*.6+seed,u>.8?.3:.06*u,0)})
  }
 }
 // A soft tree with a glassy trunk and clouds of little flowers.
 function soft(h,seed,dark,light,{twigs=9}={}){
  const r=dice(seed*71+3);tube([[0,-.03,0],[.03*h,h*.35,0],[-.03*h,h*.75,.02*h],[0,h,0]],[h*.085,h*.07,h*.045,h*.02],mix(light,0xffffff,.45),{sides:8,steps:7,life:u=>life(.06*h*u*u,seed,.1,0)});
  for(let i=0;i<twigs;i++){
   const q=.25+.72*i/twigs,a=i*2.4,l=h*(.44-.26*q),e=[cos(a)*l,h*q+l*.5,sin(a)*l*.8],w=k=>life(.06*h*k*k,seed,.1,0);
   tube([[0,h*q*.9,0],[e[0]*.5,h*q+l*.12,e[2]*.5],e],[h*.026,h*.018,h*.014],mix(light,0xffffff,.3),{sides:5,steps:3,life:w(q)});
   for(let k=0;k<few(7,4);k++){const o=l*.26,z=h*(.036+.02*r());ball(e[0]+(r()-.5)*o*2,e[1]+(r()-.3)*o*1.5,e[2]+(r()-.5)*o*2,z,z,z,mix(dark,light,r()),{seg:7,life:life(.06*h*q*q,seed,.14,1)})}
  }
 }
 // Leather coral with a frilled hat. In deep water its freckles shine.
 function mushroom(h,seed,dark,light,{glow=.05,count=3}={}){
  for(let i=0;i<count;i++){
   const a=seed+i*2.3,H=h*(1-.26*i),X=i*h*.3*cos(a),Z=i*h*.22*sin(a),R=H*.42,w=k=>life(.035*H*k,a,0,0);
   tube([[X,-.04,Z],[X+.03*H,H*.45,Z],[X,H*.8,Z]],[H*.1,H*.07,H*.09],[mix(light,0xffffff,.3),dark],{sides:9,steps:5,life:u=>w(u)});
   sheet(few(8,5),few(34,16),(u,v)=>{const t=TAU*v,l=R*sin(u*PI*.56)*1.05,f=sin(t*8+a)*max(0,u-.6)*.4;return [X+cos(t)*l,H*.78+R*.62*cos(u*PI*.6)+f*R*.3-(u>.9?.03*H:0),Z+sin(t)*l*.92]},
    (u,v)=>{const dot=pow(max(0,sin(u*17)*sin(v*TAU*7+floor(u*5.4)*1.6)),6);return mix(mix(light,dark,u*.95),0xffffff,dot*.8+(u>.93?.5:0))},{wrap:true,flip:false,life:(u,v)=>{const dot=pow(max(0,sin(u*17)*sin(v*TAU*7+floor(u*5.4)*1.6)),6);return life(.035*H,a,glow*(.4+2*dot+(u>.93?1:0)),.4)}})
  }
 }
 // ---- Weeds ---------------------------------------------------------------------------
 const leaf=(p,d,l,w,ink,rise,sway,phase,glow=0)=>sheet(few(5,3),2,(u,v)=>{
  const k=v*2-1,wide=w*sin(PI*pow(u,.72))*(1+.14*sin(u*17+phase)*abs(k)),b=[-d[2],0,d[0]];
  return [p[0]+d[0]*l*u+b[0]*k*wide,p[1]+l*(d[1]*u+rise*u*u)-abs(k)*wide*.35+.05*l*sin(u*7+phase),p[2]+d[2]*l*u+b[2]*k*wide]
 },(u,v)=>mix(ink[0],ink[1],u*.8+(v===.5?-.12:.16)),{life:u=>life(sway+.05*u*l,phase,.08+glow,0)});
 function kelp(h,seed,dark,light,{leaves=18,wide:w=.085,pods=true,glow=0}={}){
  const r=dice(seed*91+17),line=[0,.2,.4,.6,.8,1].map((q,i)=>[h*.05*sin(q*5+seed)+(i?(r()-.5)*h*.03:0),h*q,h*.03*cos(q*4+seed)]),sway=q=>.075*h*q*q;
  tube(line,[h*.009+.012,.013,.007],[mix(dark,0x1a1a20,.2),light],{sides:5,steps:12,life:u=>life(sway(u),seed+u*1.6,0,0)});
  for(let i=0;i<leaves;i++){
   const q=.1+.88*i/leaves,p=along(line,q),a=i*2.2+seed,l=(.34+.2*r())*(1-.3*q)*min(1.3,h*.4);
   leaf(p,[cos(a),.35,sin(a)*.6],l,w*min(1.3,h*.4)*(.8+.4*r()),[dark,mix(light,0xfff6b0,.25*r())],.5,sway(q),seed+q*1.6,glow);
   if(pods&&i%3===1)ball(p[0]+cos(a)*.035,p[1]+.03,p[2]+sin(a)*.03,.026,.036,.026,mix(light,0xffe9a0,.55),{seg:7,life:life(sway(q),seed+q*1.6,.12+glow*3,0)})
  }
 }
 function grass(h,seed,dark,light,{count=16,spread=.2,glow=0}={}){
  const r=dice(seed*29+1);
  for(let i=0;i<few(count,7);i++){
   const a=r()*TAU,d=sqrt(r())*spread,H=h*(.55+.6*r()),X=cos(a)*d,Z=sin(a)*d*.7,b=(r()-.5)*.7,w=.014+.012*h,f=r()*1.4;
   sheet(few(5,3),1,(u,v)=>[X+b*H*u*u+(v*2-1)*w*cos(f)*(1-u*.85),H*u,Z+(v*2-1)*w*sin(f)*(1-u)],u=>mix(dark,light,u),{life:u=>life(.17*H*u*u,seed+a*.3,.05+glow*u,0)})
  }
 }
 // ---- What lies on the sand -----------------------------------------------------------
 function star(r,seed,dark,light){
  sheet(few(7,5),few(50,30),(u,v)=>{const a=TAU*v,k=pow(.5+.5*cos(a*5),1.7),l=r*u*(.34+.66*k),y=r*.24*(1-u*u)*(.55+.45*k);return [cos(a)*l,y+.01,sin(a)*l]},
   (u,v)=>{const k=pow(.5+.5*cos(TAU*v*5),8);return mix(mix(dark,light,u*.7),0xfff2d8,k*(.5+.5*sin(u*30))*.7)},{wrap:true,flip:true,life:life(0,0,.03,1.4)})
 }
 function scallop(r,light,dark,{open=1.1,pearl=0}={}){
  const half=(tilt,inside)=>{for(const back of [0,1])sheet(few(9,6),few(44,22),(u,v)=>{
   const a=(v-.5)*2.5,rib=cos(v*TAU*9),l=r*u*(.9+.1*cos(a*1.1))*(1+.035*rib*u),bowl=r*.32*sin(u*PI*.92)*cos(a*.8)+r*.018*rib*u,x=sin(a)*l,y=cos(a)*l*.98,z=(inside?-1:1)*(bowl-back*r*.03);
   return [x,y*cos(tilt)-z*sin(tilt)+r*.03,-(y*sin(tilt)+z*cos(tilt))]
  },(u,v)=>back?mix(0xfff6f0,mix(light,0xffffff,.4),u):mix(mix(dark,light,.35+.5*sin(u*9)*.5+.35*u),0xffffff,.16+.16*cos(v*TAU*9)),{flip:!!back===!inside,life:life(0,0,.05,0)})};
  half(1.42,true);half(1.42-open,false);
  if(pearl)ball(0,r*.36,r*.42,r*pearl,r*pearl,r*pearl,[0xffffff,0xffeef6,0xd8c8f4],{seg:20,life:life(0,0,.42,0)})
 }
 // A snail's house: one tube that winds up around itself.
 function conch(r,light,dark){
  sheet(few(70,36),few(14,8),(u,v)=>{const t=u*TAU*3.1,k=pow(.2,1-u),R=r*k,w=R*.56*(1+.05*cos(v*TAU*6)),a=TAU*v,l=R*.62+w*cos(a)*.86;return [cos(t)*l,r*.52+sin(t)*l*.96,(1-k)*r*.62+w*sin(a)*.95-r*.2]},
   (u,v)=>mix(mix(light,dark,.5+.5*sin(u*62)),0xfff8ee,.3+.2*cos(TAU*v)),{wrap:true,flip:true,life:life(0,0,.04,0)})
 }
 function urchin(r,seed,ink,tip){
  ball(0,r*.5,0,r*.62,r*.5,r*.62,mix(ink,0x120a26,.4),{seg:12});
  for(let i=0;i<few(46,20);i++){const t=acosOf(1-1.55*(i+.5)/46),a=i*2.4+seed,d=[sin(t)*cos(a),cos(t),sin(t)*sin(a)];tube([[d[0]*r*.5,r*.5+d[1]*r*.4,d[2]*r*.5],[d[0]*r*1.35,r*.5+d[1]*r*1.25,d[2]*r*1.35]],[r*.05,r*.008],[ink,tip],{sides:3,steps:1,life:life(.01*r,i,.05,0)})}
 }
 const acosOf=k=>Math.acos(max(-1,min(1,k)));
 // ---- Ruins ---------------------------------------------------------------------------
 function column(h,r,seed,stone,moss,{broken=false}={}){
  const ink=(u,v,p)=>mix(mix(mix(stone,0x18305a,.4),stone,.35+.75*u),moss,max(0,.62*rough(p[0]*4+seed,p[1]*2.2,p[2]*4)+.3-u*.35));
  block(0,.05*h,0,r*2.9,h*.1,r*2.9,mix(stone,0x18305a,.15),{seg:18});
  sheet(few(10,6),few(40,20),(u,v)=>{const a=TAU*v,k=r*(1-.16*u+.05*sin(u*PI))*(1-.075*abs(sin(a*7))),top=broken?h*(.86+.14*sin(a+seed)+.05*sin(a*4)):h*.92;return [cos(a)*k,h*.09+(top-h*.09)*u,sin(a)*k]},ink,{wrap:true,life:life(0,0,0,1.6)});
  if(broken){sheet(2,few(20,10),(u,v)=>{const a=TAU*v,k=r*.84*u;return [cos(a)*k,h*(.8+u*(.06+.14*sin(a+seed)+.05*sin(a*4))),sin(a)*k]},mixer(stone,-.3),{wrap:true,life:life(0,0,0,2)});return}
  sheet(5,few(28,16),(u,v)=>{const a=TAU*v,k=r*(.86+.62*pow(u,1.6));return [cos(a)*k,h*(.9+.05*u),sin(a)*k]},mixer(stone,.1),{wrap:true,life:life(0,0,0,1)});
  block(0,h*.975,0,r*3,h*.06,r*3,mix(stone,0xffffff,.12),{seg:18})
 }
 const mixer=(k,q)=>{const a=q<0?mix(k,0x18305a,-q):mix(k,0xffffff,q);return ()=>a};
 function arch(w,h,r,stone,moss,seed=1){
  const stones=few(13,9),from=n,was=[ox,oy,oz,size,Math.atan2(s,c)];
  for(const side of [-1,1]){at(side*w/2,0,0);column(h-w/2,r,seed+side,stone,moss)}
  at(0,0,0);
  for(let i=0;i<stones;i++){
   const a=PI*(i+.5)/stones,R=w/2,k=i===(stones-1)/2;turned(cos(a)*R,h-w/2+sin(a)*R*1.04,a-PI/2,k?r*3:r*2.3,PI*R/stones*1.02,r*(k?2.8:2.3),mix(mix(stone,i%2?0xffffff:0x18305a,.1),moss,max(0,sin(a))*.35*(.5+.5*sin(i*5+seed))))
  }
  carry(from,...was);at(...was)
 }
 function turned(x,y,a,h,w,d,ink){
  const e=k=>Math.sign(k)*pow(abs(k),.24);sheet(few(9,6),few(14,8),(u,v)=>{const p=PI*u,q=TAU*v,X=e(sin(p))*e(cos(q))*w/2,Y=e(cos(p))*h/2,Z=e(sin(p))*e(sin(q))*d/2;return [x+X*cos(a)-Y*sin(a),y+X*sin(a)+Y*cos(a),Z]},()=>ink,{wrap:true,life:life(0,0,0,2)})
 }
 function ring(x,y,z,R,r,colour,{seg=48,sides=9,flat=true,glow=0,skin=0}={}){
  sheet(few(seg,24),few(sides,6),(u,v)=>{const a=TAU*u,b=TAU*v,l=R+cos(b)*r;return flat?[x+cos(a)*l,y+sin(b)*r,z+sin(a)*l]:[x+cos(a)*l,y+sin(a)*l,z+sin(b)*r]},paintOf(colour),{wrap:true,flip:!flat,life:life(0,0,glow,skin)})
 }
 return {lace,at,carry,sheet,ball,tube,block,crystal,boulder,fan,staghorn,table,rose,brain,sponge,anemone,soft,mushroom,leaf,kelp,grass,star,scallop,conch,urchin,column,arch,ring,
  get corners(){return n},
  build(){
   const g=new T.BufferGeometry(),data=new T.InterleavedBuffer(V.slice(0,n*wide),wide);
   [['position',3],['normal',3],['color',3],['life',4]].reduce((o,[name,k])=>{g.setAttribute(name,new T.InterleavedBufferAttribute(data,k,o));return o+k},0);
   // What stands in front comes first, so the chip skips what it hides.
   const near=k=>V[I[pieces[k]]*wide+2],list=pieces.map((from,k)=>[near(k),from,pieces[k+1]??m]).sort((a,b)=>b[0]-a[0]),order=n>65535?new Uint32Array(m):new Uint16Array(m);let at=0;
   for(const [,from,to] of list){order.set(I.subarray(from,to),at);at+=to-from}
   g.setIndex(new T.BufferAttribute(order,1));return g
  }}
}
