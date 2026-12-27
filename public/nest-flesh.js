// Bodies without a seam. A body is a list of rounded bones that melt into each other;
// its skin is found on a grid once, when the model is made, and then pulled exactly
// onto the shape, so that muscles, joints and sockets shade softly at any size.
// Everything is mirrored: x is only given for the right half.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// bone(part, from, to, radius there, radius here, {k: how far it melts, f: how narrow, cut}).
export const bone=(part,a,b,r,s=r,{k=.1,f=1,cut=false}={})=>{const [x,y,z]=a,X=b[0]-x,Y=b[1]-y,Z=b[2]-z;return {part,x,y,z,X:X/f,Y,Z,l:1/(X*X/f/f+Y*Y+Z*Z||1),r,s:s-r,k,f,g:Math.min(1,f),cut}};
function away(q,x,y,z){
 const a=(x-q.x)/q.f,b=y-q.y,c=z-q.z,t=clamp((a*q.X+b*q.Y+c*q.Z)*q.l),u=a-q.X*t,v=b-q.Y*t,w=c-q.Z*t;
 return (Math.sqrt(u*u+v*v+w*w)-q.r-q.s*t)*q.g
}
function depth(list,x,y,z){
 let d=9;x=Math.abs(x);
 for(const q of list){
  const e=away(q,x,y,z);
  if(q.cut){const h=Math.max(q.k-Math.abs(d+e),0)/q.k;d=Math.max(d,-e)+h*h*q.k*.25}
  else{const h=Math.max(q.k-Math.abs(d-e),0)/q.k;d=Math.min(d,e)-h*h*q.k*.25}
 }
 return d
}
// How far a point is from the bones of each part: tells which limb the skin belongs to.
export function nearest(bones,x,y,z){const out=new Array(8).fill(9);x=Math.abs(x);for(const q of bones)if(!q.cut)out[q.part]=Math.min(out[q.part],away(q,x,y,z));return out}
// The girth of the bone under a point of the skin.
export function girth(bones,x,y,z){let d=9,r=0;x=Math.abs(x);for(const q of bones){if(q.cut)continue;const e=away(q,x,y,z);if(e<d){d=e;const a=(x-q.x)/q.f,t=clamp((a*q.X+(y-q.y)*q.Y+(z-q.z)*q.Z)*q.l);r=(q.r+q.s*t)*q.f}}return r}
// size: [across, up, along] of a grid cell. Returns {pos, nor, ao, idx}.
export function flesh(bones,[cx,cy,cz]){
 const lo=[0,9,9],hi=[0,-9,-9];
 for(const q of bones)if(!q.cut)for(const t of [0,1]){const r=q.r+q.s*t+.04;hi[0]=Math.max(hi[0],q.x+q.X*q.f*t+r*q.f+cx*2);const y=q.y+q.Y*t,z=q.z+q.Z*t;lo[1]=Math.min(lo[1],y-r-cy*2);hi[1]=Math.max(hi[1],y+r+cy*2);lo[2]=Math.min(lo[2],z-r-cz*2);hi[2]=Math.max(hi[2],z+r+cz*2)}
 const step=4,pad=v=>Math.ceil(v/step)*step+1,H=Math.ceil(hi[0]/cx/step)*step,nx=H*2+1,ny=pad((hi[1]-lo[1])/cy),nz=pad((hi[2]-lo[2])/cz),grid=new Float32Array(nx*ny*nz).fill(9);
 const X=i=>(i-H)*cx,Y=j=>lo[1]+j*cy,Z=k=>lo[2]+k*cz,at=(i,j,k)=>(k*ny+j)*nx+i,round=Math.hypot(cx,cy,cz)*step/2,blocks=new Map();
 // Blocks far from the skin are skipped, the others only ask the bones close by.
 for(let k=0;k<nz-1;k+=step)for(let j=0;j<ny-1;j+=step)for(let i=H;i<nx-1;i+=step){
  const x=X(i+step/2),y=Y(j+step/2),z=Z(k+step/2),d=depth(bones,x,y,z);let list=bones;
  if(Math.abs(d)<round*1.7+.04){list=bones.filter(q=>away(q,x,y,z)<(q.cut?0:Math.max(0,d))+round*2.2+q.k+.2);blocks.set(((k/step)*999+j/step)*999+(i-H)/step,list)}
  for(let c=k;c<=k+step;c++)for(let b=j;b<=j+step;b++)for(let a=i;a<=i+step;a++){const e=list===bones?d:depth(list,X(a),Y(b),Z(c));if(list!==bones||grid[at(a,b,c)]===9)grid[at(a,b,c)]=grid[at(2*H-a,b,c)]=e}
 }
 const pos=[],nor=[],ao=[],idx=[],id=new Int32Array(nx*ny*nz).fill(-1),n=[0,0,0],e=.006;
 const slope=(l,x,y,z)=>{const a=depth(l,x+e,y-e,z-e),b=depth(l,x-e,y-e,z+e),c=depth(l,x-e,y+e,z-e),d=depth(l,x+e,y+e,z+e);n[0]=a-b-c+d;n[1]=-a-b+c+d;n[2]=-a+b-c+d;const m=Math.hypot(...n)||1;n[0]/=m;n[1]/=m;n[2]/=m};
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let mask=0;for(let c=0;c<8;c++)if(grid[at(i+(c&1),j+(c>>1&1),k+(c>>2))]<0)mask|=1<<c;
  if(!mask||mask===255)continue;
  let x=0,y=0,z=0,m=0;
  for(let c=0;c<8;c++)for(const b of [1,2,4]){if(c&b||!(mask>>c&1)===!(mask>>(c|b)&1))continue;const p=grid[at(i+(c&1),j+(c>>1&1),k+(c>>2))],q=c|b,r=grid[at(i+(q&1),j+(q>>1&1),k+(q>>2))],t=p/(p-r);x+=(c&1)+(b===1?t:0);y+=(c>>1&1)+(b===2?t:0);z+=(c>>2)+(b===4?t:0);m++}
  x=X(i+x/m);y=Y(j+y/m);z=Z(k+z/m);
  const half=x<0?2*H-1-i:i,list=blocks.get(((k/step|0)*999+(j/step|0))*999+((half-H)/step|0))||bones;
  for(let s=0;s<2;s++){slope(list,x,y,z);const d=clamp(depth(list,x,y,z),-.05,.05);x-=n[0]*d;y-=n[1]*d;z-=n[2]*d}
  slope(list,x,y,z);let shade=0;for(const [h,w] of [[.05,.4],[.13,.6]])shade+=w*clamp(depth(list,x+n[0]*h,y+n[1]*h,z+n[2]*h)/h);
  id[at(i,j,k)]=ao.length;pos.push(x,y,z);nor.push(...n);ao.push(shade)
 }
 // A square across every edge of the grid that pierces the skin.
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){
  const o=grid[at(i,j,k)]<0;
  const quad=(a,b,c,d,turn)=>{if(a<0||b<0||c<0||d<0)return;turn?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c)};
  if(o!==grid[at(i+1,j,k)]<0)quad(id[at(i,j-1,k-1)],id[at(i,j,k-1)],id[at(i,j,k)],id[at(i,j-1,k)],o);
  if(o!==grid[at(i,j+1,k)]<0)quad(id[at(i-1,j,k-1)],id[at(i-1,j,k)],id[at(i,j,k)],id[at(i,j,k-1)],o);
  if(o!==grid[at(i,j,k+1)]<0)quad(id[at(i-1,j-1,k)],id[at(i,j-1,k)],id[at(i,j,k)],id[at(i-1,j,k)],o)
 }
 return {pos,nor,ao,idx}
}
