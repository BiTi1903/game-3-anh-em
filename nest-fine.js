import {preset} from './preferences.js?v=163d41939a02';
import {unityPort} from './unity-view.js?v=163d41939a02';
// What a piece of Tổ Ấm is made of in the Unity app, where the graphics chip is asked
// directly: round edges that catch the light, cushions with a seam, crowns of real leaves
// and shade baked into the corners. A browser keeps the simpler shapes. All of it is worked
// out once, while a piece is built, so a picture costs no more light than before.
// How finely nest-kit.js builds: 2 is what this file adds on the level Cao. 1.5 is the same with
// larger leaves and fewer triangles, for the level Vừa and for a whole garden in one piece.
export const grade=(low,most=2)=>low?.75:unityPort()||globalThis.anh3Fine?preset(document.body.dataset.graphics)==='detail'?most:1.5:1;
const hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x)};
const pw=(t,k)=>Math.sign(t)*Math.abs(t)**k;
// A box whose edges are round. Six faces of `n` by `n` corners each, and the outer ones
// lean towards the next face, where they meet.
const lean={1:[-1,0,0,1],2:[-1,-.414,0,0,.414,1]};
export function roundBox(put,quad,base,x,y,z,size,b){
 const list=lean[b>.035?2:1],n=list.length,half=size.map(q=>q/2-b),mid=[x,y+size[1]/2,z];
 for(let a=0;a<3;a++)for(const s of [1,-1]){
  const u=(a+1)%3,w=(a+2)%3;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
   const d=[0,0,0];d[a]=s;d[u]=list[i];d[w]=list[j];const l=Math.hypot(...d),p=[0,0,0];
   for(let k=0;k<3;k++){d[k]/=l;p[k]=mid[k]+d[k]*b}
   p[a]+=s*half[a];p[u]+=(i<n/2?-1:1)*half[u];p[w]+=(j<n/2?-1:1)*half[w];put(...p,...d)
  }
  for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){const k=base+j*n+i;s>0?quad(k,k+1,k+n+1,k+n):quad(k,k+n,k+n+1,k+1)}
  base+=n*n
 }
}
// The cord along the seam of a cushion: around its broad side.
export function seam(x,y,z,w,h,d,e){
 const flat=h<=w&&h<=d,side=!flat&&w<d,out=[],n=flat?36:32;
 for(let i=0;i<n;i++){
  const t=i/n*Math.PI*2,c=Math.cos(t),s=Math.sin(t);
  out.push(flat?[x+w/2*pw(s,e),y+h/2,z+d/2*pw(c,e)]:side?[x,y+h/2+h/2*pw(s,e*1.5),z+d/2*pw(c,e*1.5)]:[x+w/2*pw(c,e*1.5),y+h/2+h/2*pw(s,e*1.5),z])
 }
 return out
}
// Is a crown made of leaves? Clouds, snow and foam are pale and stay smooth.
export const leafy=hex=>{const r=hex>>16&255,g=hex>>8&255,b=hex&255,top=Math.max(r,g,b);return top-Math.min(r,g,b)>top*.2};
// Leaves on every puff of a crown, never where another puff covers them. `put` takes a
// place, a normal and how light the leaf is there.
export function leaves(put,puffs,x,y,z,most=.125){
 let seed=1;
 for(const [i,[a,b,d,r]] of puffs.entries()){
  if(r<.045)continue;
  const long=Math.min(most,Math.max(.04,r*.55)),n=Math.round(Math.min(270,Math.max(26,36*(r/long)**2)));
  for(let k=0;k<n;k++){
   seed++;const h=1-1.72*(k+.5)/n,o=Math.sqrt(1-h*h),t=k*2.39996+i,N=[Math.sin(t)*o,h,Math.cos(t)*o],p=[a+N[0]*r*.94,b+N[1]*r*.84,d+N[2]*r*.94];
   if(puffs.some(([A,B,D,R],j)=>j!==i&&Math.hypot(p[0]-A,(p[1]-B)/.88,p[2]-D)<R*.93))continue;
   // Along the crown, a little outwards, and most of them hang down.
   const turn=hash(seed)*6.283,e=Math.abs(N[1])<.95?[0,1,0]:[1,0,0],U=cross(e,N),V=cross(N,U),l=long*(.75+.5*hash(seed+.3)),up=.35+.45*hash(seed+.6),D=[0,1,2].map(q=>(U[q]*Math.cos(turn)+V[q]*Math.sin(turn))+N[q]*up-(q===1?.35:0)),m=Math.hypot(...D)||1;
   for(let q=0;q<3;q++)D[q]/=m;
   const S=cross(D,N),light=.86+.3*hash(seed+.9)+.1*N[1],at=(f,g,lift,tone)=>{const v=[0,1,2].map(q=>N[q]+D[q]*f*.35+S[q]*g*1.1);put(x+p[0]+D[0]*l*f+S[0]*l*g+N[0]*l*lift,y+p[1]+D[1]*l*f+S[1]*l*g+N[1]*l*lift,z+p[2]+D[2]*l*f+S[2]*l*g+N[2]*l*lift,...v,light*tone)};
   at(-.35,0,0,.8);at(.12,.27,.07,1.02);at(.65,0,.03,1.16);at(.12,-.27,.07,.98)
  }
 }
}
const cross=(a,b)=>{const c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(...c)||1;return c.map(q=>q/l)};
// How open each corner of a piece lies, from 0 to 1. The piece is filled into small cells,
// and from every corner a few looks go out: where they soon meet the piece again it is dark,
// under a seat, between books, where a leg meets the top.
const looks=[[0,0,1],[.8,0,.6],[-.4,.69,.6],[-.4,-.69,.6],[.25,.43,.87],[.25,-.43,.87]],steps=[1.2,2.7,5.2];
export function openness(pos,nor,idx){
 const low=[1e9,1e9,1e9],top=[-1e9,-1e9,-1e9],n=pos.length/3,out=new Float32Array(n).fill(1);
 for(let i=0;i<pos.length;i++){const k=i%3;if(pos[i]<low[k])low[k]=pos[i];if(pos[i]>top[k])top[k]=pos[i]}
 // A whole garden is no piece of furniture: its cells would be as large as a tree.
 if(Math.max(top[0]-low[0],top[2]-low[2])>7)return out;
 const cell=Math.max(.022,Math.max(top[0]-low[0],top[1]-low[1],top[2]-low[2])/34),[X,Y,Z]=[0,1,2].map(k=>Math.ceil((top[k]-low[k])/cell)+2),per=1/cell,full=new Uint8Array(X*Y*Z),spot=(x,y,z)=>{const i=(x-low[0])*per+1|0,j=(y-low[1])*per+1|0,k=(z-low[2])*per+1|0;return i<1||j<1||k<1||i>X||j>Y||k>Z?-1:i-1+X*(j-1+Y*(k-1))};
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3,far=Math.max(Math.abs(pos[a]-pos[b])+Math.abs(pos[a+1]-pos[b+1])+Math.abs(pos[a+2]-pos[b+2]),Math.abs(pos[a]-pos[c])+Math.abs(pos[a+1]-pos[c+1])+Math.abs(pos[a+2]-pos[c+2])),m=Math.min(60,Math.ceil(far*.75/cell));
  // Smaller than a cell: one of its corners is enough.
  if(m<2){const q=spot(pos[a],pos[a+1],pos[a+2]);if(q>=0)full[q]=1;continue}
  for(let u=0;u<=m;u++)for(let v=0;v<=m-u;v++){const f=u/m,g=v/m,h=1-f-g,q=spot(pos[a]*h+pos[b]*f+pos[c]*g,pos[a+1]*h+pos[b+1]*f+pos[c+1]*g,pos[a+2]*h+pos[b+2]*f+pos[c+2]*g);if(q>=0)full[q]=1}
 }
 // Corners of one spot that face the same way share an answer, and most pieces have many.
 const known=new Map(),hits=looks.length;
 for(let i=0;i<n;i++){
  const a=i*3,x=nor[a],y=nor[a+1],z=nor[a+2],ax=pos[a]+x*cell*1.3,ay=pos[a+1]+y*cell*1.3,az=pos[a+2]+z*cell*1.3;
  const key=((spot(ax,ay,az)+1)*27+Math.round(x*1.3)+3*Math.round(y*1.3)+9*Math.round(z*1.3)+13),was=known.get(key);if(was!==undefined){out[i]=was;continue}
  // Two ways across the surface.
  const flat=Math.abs(y)<.9;let ux=flat?z:0,uy=flat?0:-z,uz=flat?-x:y;const l=Math.hypot(ux,uy,uz)||1;ux/=l;uy/=l;uz/=l;
  const vx=y*uz-z*uy,vy=z*ux-x*uz,vz=x*uy-y*ux;let shut=0;
  for(let h=0;h<hits;h++){
   const [p,q,r]=looks[h],dx=(ux*p+vx*q+x*r)*cell,dy=(uy*p+vy*q+y*r)*cell,dz=(uz*p+vz*q+z*r)*cell;
   for(let k=0;k<3;k++){const s=spot(ax+dx*steps[k],ay+dy*steps[k],az+dz*steps[k]);if(s>=0&&full[s]){shut+=1-k*.25;break}}
  }
  known.set(key,out[i]=1-shut/hits)
 }
 return out
}
