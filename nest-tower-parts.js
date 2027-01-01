import {shade} from './nest-kit.js?v=1810c8986684';
import {storey,wallHigh,cell} from './nest-rules.js?v=1810c8986684';
// Shapes that the towers of nest-towers.js and nest-palaces.js share.
export const tau=Math.PI*2,gold=[0xf2bd48,'metal'],gilt=[0xf2b63c,'gilt'];
// The outer corners of a roof, the longest sides first, and none too close to another.
export function cornersOf(cells,most=8){
 const has=new Set(cells.map(([x,z])=>cell(x,z))),run=(x,z,dx,dz,ox,oz)=>{let n=0;while(has.has(cell(x+dx*n,z+dz*n))&&!has.has(cell(x+dx*n+ox,z+dz*n+oz)))n++;return n},out=[];
 for(const [x,z] of cells)for(const dx of [-1,1])for(const dz of [-1,1]){
  if(has.has(cell(x+dx,z))||has.has(cell(x,z+dz)))continue;
  const side=Math.min(run(x,z,-dx,0,0,dz),run(x,z,0,-dz,dx,0));if(side>=2)out.push({x:x+(dx>0),z:z+(dz>0),dx,dz,side})
 }
 return out.sort((a,b)=>b.side-a.side).filter((q,i,all)=>!all.slice(0,i).some(o=>Math.hypot(o.x-q.x,o.z-q.z)<1.9)).slice(0,most)
}
// How far down a round tower at x, z may reach.
export function footOf(home,f,x,z,r){
 const top=f*storey+wallHigh;
 for(let g=f-1;g>=0;g--)for(const [a,b] of [[0,0],[r,0],[-r,0],[0,r],[0,-r]])if(home.floors[g].tiles.has(cell(Math.floor(x+a),Math.floor(z+b))))return (g+1)*storey-.12-top;
 return -.06-top
}
// Rings of [radius, height] joined by flat faces, each with a light of its own.
const lights=[.3,-.04,.16,-.18,.46,.06,-.1,.24];
export function cut(k,x,y,z,outline,inks,look='gem',n=6,turn=0){
 const rows=outline.map(([r,h],j)=>r?Array.from({length:n},(_,i)=>{const a=(i+turn+(j%2?.5:0)*(n>6?1:0))/n*tau;return [x+Math.sin(a)*r,y+h,z+Math.cos(a)*r]}):[[x,y+h,z]]);
 for(let j=0;j<rows.length-1;j++){const p=rows[j],q=rows[j+1];for(let i=0;i<n;i++){
  const tint=m=>[shade(inks[(i+j+m)%inks.length],lights[(i*3+j*5+m)%8]),look],a=p[i%p.length],b=p[(i+1)%p.length],c=q[(i+1)%q.length],d=q[i%q.length];
  if(p.length>1)k.face([a,b,c],tint(0));if(q.length>1)k.face([a,c,d],tint(p.length>1?2:0))
 }}
}
export const shard=(k,x,y,z,r,h,inks,o={})=>k.at(x,y,z,o,()=>cut(k,0,0,0,[[r*.72,0],[r,h*.2],[r*.86,h*.72],[0,h]],inks,o.look));
export const finial=(k,x,y,z,s=1,c=gold)=>k.lathe(x,y,z,[[.09,0],[.05,.09],[.12,.2],[.12,.28],[.04,.4],[.065,.48],[.02,.58],[0,.95]].map(([r,h])=>[r*s,h*s]),c,12);
export const pennant=(k,x,y,z,s,c,a=.6)=>{k.rod(x,y,z,x,y+1.15*s,z,.022*s,gold,{s:6});k.at(x,y+.72*s,z,{ry:a},()=>k.weave((u,v)=>[u*.72*s+.02,(v-.5)*.4*s*(1-u*.85)+Math.sin(u*5)*.04*s,Math.sin(u*6)*.07*s],8,3,c));k.at(x,y+.72*s,z,{ry:a},()=>k.weave((u,v)=>[u*.72*s+.02,(v-.5)*.4*s*(1-u*.85)+Math.sin(u*5)*.04*s,Math.sin(u*6)*.07*s-.004],8,3,c,true));k.ball(x,y+1.17*s,z,.05*s,.05*s,.05*s,gold,8)};
// A round roof whose tiles lie in rings.
export function cone(k,x,y,z,r,h,tint,s=22,sway=.16){
 const n=Math.max(5,Math.round(h/.28)),line=t=>r*((1-t)*(1-sway)+(1-t)**2.4*sway),c=[tint,'satin'],dark=[shade(tint,-.2),'satin'];
 for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;k.lathe(x,y,z,[[line(a)+.025,a*h-.03],[line(a)+.03,a*h+.02],[Math.max(.012,line(b)-.004),b*h+.01]],i%2?c:dark,s)}
}
// A window that is lit from within, on the side that looks along `a`.
export function lancet(k,x,y,z,r,a,h,rim,light=[0xffdf9a,'glow']){
 k.at(x,y,z,{ry:a},()=>{k.at(0,0,r-.012,()=>{k.slab(0,h/2,0,[[-.115,-h/2-.03],[.115,-h/2-.03],[.115,h/2-.1],[.06,h/2-.01],[0,h/2+.04],[-.06,h/2-.01],[-.115,h/2-.1]],1,1,.05,rim,0);k.at(0,h/2,.056,()=>k.poly([[-.075,-h/2+.01],[.075,-h/2+.01],[.075,h/2-.11],[.04,h/2-.045],[0,h/2-.01],[-.04,h/2-.045],[-.075,h/2-.11]],0,light));k.box(0,.01,.05,.012,h-.04,.02,rim,.003);k.box(0,h*.5,.05,.15,.014,.02,rim,.003);k.box(0,-.07,.02,.3,.05,.12,rim,.012)})})
}
export const away=q=>Math.atan2(q.dx,q.dz);
export const middle=(r,H,X,Z,Q)=>{const x=r.x+r.w/2,z=r.z+r.d/2;return [x,H(Math.round((x-X)*Q),Math.round((z-Z)*Q)),z]};
// A scallop shell that stands on its hinge and opens to the front, r high.
export function scallop(k,x,y,z,r,o,inks,{n=9,hollow=.34,rows=4,rim=gilt}={}){
 const f=lift=>(u,v)=>{const a=(u-.5)*2.7,rib=Math.abs(Math.sin(u*Math.PI*n)),q=r*(.06+.94*v)*(1+.06*rib*v);return [Math.sin(a)*q,Math.cos(a)*q,hollow*r*v*v-rib*.055*r*v+lift]};
 k.at(x,y,z,o,()=>{
  k.weave(f(.004),n*3,rows,inks[0],true);k.weave(f(-.012*r),n*3,rows,inks[1]||inks[0]);
  if(rim)k.tube(Array.from({length:n*2+1},(_,i)=>f(0)(i/n/2,1)),.022*r+.004,rim,{steps:n*4,s:5});
  k.ball(0,.02*r,0,.16*r,.09*r,.09*r,rim||inks[0],8)
 })
}
// A roof turned like a sea shell, with a thread of gold in its groove.
export function conch(k,x,y,z,r,h,c,{turns=5,s=26,thread=gilt}={}){
 const line=v=>r*(1-v)**.84;
 k.weave((u,v)=>{const a=u*tau,q=line(v)*(.84+.22*Math.abs(Math.sin(Math.PI*(v*turns-u))));return [x+Math.sin(a)*q,y+v*h,z+Math.cos(a)*q]},s,turns*6,c);
 if(thread)k.tube(Array.from({length:turns*10},(_,i)=>{const v=i/(turns*10),a=v*turns*tau,q=line(v)*.87;return [x+Math.sin(a)*q,y+v*h,z+Math.cos(a)*q]}),.02+r*.022,thread,{steps:turns*16,s:5,end:.01})
}
// An eight-sided temple roof whose corners turn up.
export function eaves(k,x,y,z,r,h,c,ribs=gilt,{n=8,up=.2,top=.16}={}){
 const step=tau/n,f=(u,v)=>{const a=u*tau,t=((a%step)+step)%step-step/2,edge=Math.cos(step/2)/Math.cos(t),near=Math.abs(t)/(step/2),q=r*(top+(1-top)*(1-v)**1.7)*(edge+(1-edge)*v);return [x+Math.sin(a)*q,y+h*v**.8+up*r*near**5*(1-v)**3,z+Math.cos(a)*q]};
 k.weave(f,n*6,7,c);k.weave((u,v)=>{const [a,b,d]=f(u,v*.3);return [a,b-.05,d]},n*6,2,[0x7a1f16,'satin'],true);
 for(let i=0;i<n;i++)k.tube(Array.from({length:7},(_,j)=>f(i/n,j/6)).map(([a,b,d])=>[a,b+.02,d]),.018+r*.018,ribs,{steps:10,s:6});
 k.tube(Array.from({length:n*8+1},(_,i)=>f(i/n/8,0)),.02+r*.014,ribs,{steps:n*8,s:5})
}
// Tongues of fire, one high.
export const embers=[0xffe58a,0xffb23f,0xff7a35,0xf2432f];
export const blaze=(k,x,y,z,s,o={})=>k.at(x,y,z,{...o,s},()=>{for(const [u,h,r,c] of [[0,1,.2,2],[-.16,.62,.13,3],[.17,.7,.14,3],[.02,.66,.13,0]])k.lathe(u,0,c?0:.09,[[r*.5,0],[r,h*.22],[r*.72,h*.55],[r*.26,h*.84],[0,h]],[embers[c],'glow'],9)});
// `rim` holds the middle of every quarter metre of the edge. Pieces on one line become
// one board.
export function runs(rim){
 const lines=new Map(),out=[];
 for(const [x,y,z,dx,dz] of rim){const key=[dx,dz,(dx?x:z).toFixed(2)].join();if(!lines.has(key))lines.set(key,[]);lines.get(key).push([dx?z:x,y])}
 for(const [key,list] of lines){
  const [dx,dz,at]=key.split(',').map(Number);list.sort((a,b)=>a[0]-b[0]);
  let first=0;const close=i=>{const a=list[first],b=list[i],n=i-first,g=n?(b[1]-a[1])/(b[0]-a[0]):0;out.push({dx,dz,at,u1:a[0]-.125,u2:b[0]+.125,y1:a[1]-g*.125,y2:b[1]+g*.125,g});first=i+1};
  for(let i=0;i<list.length;i++){
   const n=list[i+1];if(!n||n[0]-list[i][0]>.26){close(i);continue}
   if(i>first&&Math.abs(n[1]-2*list[i][1]+list[i-1][1])>.004)close(i)
  }
 }
 return out
}
// A moulding along the whole edge of a roof, one long piece for every straight stretch:
// y from the edge, `out` beyond it, h high and w deep.
export function mould(k,rim,y,out,h,w,c,r){
 for(const {dx,dz,at,u1,u2,y1,y2,g} of runs(rim)){const mid=(u1+u2)/2;k.at(dx?at+dx*out:mid,(y1+y2)/2,dx?mid:at+dz*out,{ry:dx?Math.PI/2:0,rz:Math.atan(g)*(dx?-1:1)},()=>k.box(0,y,0,Math.hypot(u2-u1,y2-y1)+.02,h,w,c,r))}
}
