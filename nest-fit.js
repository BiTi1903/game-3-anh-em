import * as T from './three.module.min.js?v=ee231cc7d56b';
import {items} from './nest-data.js?v=ee231cc7d56b';
import {model} from './nest-models.js?v=ee231cc7d56b';
import {pose} from './nest-motion.js?v=ee231cc7d56b';
import {restSpots} from './nest-seats.js?v=ee231cc7d56b';
// Where a body touches a piece of furniture, measured on its 3D model: how high the
// cushion is, where it ends, what is behind it, the armrests and the pillow. Nobody
// writes these numbers down, so a new or changed model fits by itself. Everything is
// in metres from the middle of the piece, before it is turned or resized.
const cache=new Map(),m=new T.Matrix4(),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// All triangles of a model as [corner, edge, edge, colour], nine numbers and three.
function mesh(id){
 let list=cache.get(id);if(list)return list;
 const g=model(id,0);list=[];
 const add=(set,to)=>{for(const key of ['solid','glass']){
  const b=set[key];if(!b)continue;
  const p=b.attributes.position.array.slice(),c=b.attributes.color.array,n=b.index.array;
  if(to)new T.BufferAttribute(p,3).applyMatrix4(to);
  for(let i=0;i<n.length;i+=3){const [A,B,C]=[n[i]*3,n[i+1]*3,n[i+2]*3];list.push(p[A],p[A+1],p[A+2],p[B]-p[A],p[B+1]-p[A+1],p[B+2]-p[A+2],p[C]-p[A],p[C+1]-p[A+1],p[C+2]-p[A+2],c[A],c[A+1],c[A+2])}
 }};
 add(g);for(const part of g.parts||[])add(part,pose(m,part,0));
 list=new Float32Array(list);if(!g.wait)cache.set(id,list);return list
}
// The first outside that a straight line meets: how far, and its colour.
export function ray(id,x,y,z,dx,dy,dz,most=9){
 const t=mesh(id);let far=most,at=-1;
 for(let i=0;i<t.length;i+=12){
  const ax=t[i+3],ay=t[i+4],az=t[i+5],bx=t[i+6],by=t[i+7],bz=t[i+8],px=dy*bz-dz*by,py=dz*bx-dx*bz,pz=dx*by-dy*bx,det=ax*px+ay*py+az*pz;
  if(det<1e-9)continue;
  const sx=x-t[i],sy=y-t[i+1],sz=z-t[i+2],u=(sx*px+sy*py+sz*pz)/det;if(u<0||u>1)continue;
  const qx=sy*az-sz*ay,qy=sz*ax-sx*az,qz=sx*ay-sy*ax,v=(dx*qx+dy*qy+dz*qz)/det;if(v<0||u+v>1)continue;
  const d=(bx*qx+by*qy+bz*qz)/det;if(d>0&&d<far){far=d;at=i}
 }
 return at<0?null:{far,color:[t[at+9],t[at+10],t[at+11]]}
}
// The highest outside below y, or null.
export const topAt=(id,x,z,y=4)=>{const h=ray(id,x,y,z,0,-1,0,y+1);return h&&y-h.far};

const fits=new Map(),sunbeds=new Set(['lounge']);
// The place of one person on a piece. `S` is how large they are there, before the
// piece itself is resized. sit: on a cushion · lie: on a mattress · recline: half
// lying on a sunbed. x, y, z is where the feet of a standing player would be, and
// `tilt` how far the whole body leans back.
export function restFit(id,slot,S){
 const key=id+':'+slot+':'+S.toFixed(3);let f=fits.get(key);if(f)return f;
 const q=items[id],[sx,sz,h=0,face=0]=restSpots(id)[slot],c=Math.cos(face),s=Math.sin(face),base=(q.lie||q.seat)+h;
 // u: to the side, v: the way the player looks.
 const X=(u,v)=>sx+u*c+v*s,Z=(u,v)=>sz+v*c-u*s,down=(u,v,y)=>topAt(id,X(u,v),Z(u,v),y);
 const back=(u,v,y,most=1.4)=>{const o=ray(id,X(u,v),y,Z(u,v),-s,0,-c,most);return o?v-o.far:null};
 const at=(v,y,o)=>({x:sx+v*s,z:sz+v*c,y,face,S,...o});
 const flat=[-.1,0,.1,.2].map(v=>down(0,v,base+.3)).filter(y=>y!==null&&Math.abs(y-base)<.16).sort((a,b)=>a-b),y=flat.length?flat[flat.length>>1]:base;
 // Slats and buttons are no edge: it ends where three looks in a row find nothing.
 let front=.05;for(let v=.05,none=0;v<1.1&&none<3;v+=.02){const o=down(0,v,y+.12);if(o!==null&&o>y-.07){front=v;none=0}else none++}
 if(q.lie){
  // The pillow is what rises above the mattress before the headboard does.
  const wall=back(0,.2,y+.34,2)??-1.2,soft=[];
  for(let v=wall+.03;v<-.15;v+=.03){const top=down(0,v,y+.5);if(top!==null&&top>y+.03&&top<y+.34)soft.push([v,top])}
  // A sunbed has a back to lean on instead.
  if(!sunbeds.has(id)){
   const vh=Math.max(wall+.44*S,soft.length?soft.reduce((n,p)=>n+p[0],0)/soft.length:front-1.45*S),top=soft.length?Math.max(...soft.filter(p=>Math.abs(p[0]-vh)<.2*S).map(p=>p[1]),y):y;
   const hh=top+.37*S,ht=y+.25*S,tilt=Math.asin(clamp((hh-ht)/(.686*S),0,.4)),yo=hh-1.306*S*Math.sin(tilt),vo=vh+1.306*S*Math.cos(tilt),hip=yo+.47*S*Math.sin(tilt);
   f=at(vo,yo,{kind:'lie',tilt,leg:Math.asin(clamp((hip-y-.115*S)/(.45*S),-.3,.7))-tilt,mat:y,wide:[]});
   f.wide=[-1,1].map(i=>{let n=.1;for(let u=.1;u<=.64*S;u+=.02){if(Math.abs((down(i*u,.2,y+.12)??-9)-y)>.07)break;n=u}return n/S});
   const cover=ray(id,X(0,Math.min(front-.1,.35)),y+.2,Z(0,Math.min(front-.1,.35)),0,-1,0,.4);f.cover=cover?.color;
   fits.set(key,f);return f
  }
 }
 // Backs are met at two heights, and a loose cushion counts as one.
 const behind=[.16,.3].flatMap(d=>[-.1,0,.1].map(u=>back(u,Math.min(.12,front-.04),y+d,1))).filter(v=>v!==null).sort((a,b)=>b-a),wall=behind.length?behind[Math.min(1,behind.length-1)]:null;
 const edge=front-.2*S-.03,near=wall===null?edge:wall+.27*S-.04;
 // Legs hang over the edge, or lie on a cushion that is deeper than they are long.
 const v=edge-near>.2*S?near+.05*S:Math.max(near,edge),ahead=down(0,v+.36*S,y),steep=ahead!==null&&y-ahead>.05&&y-ahead<.3,hang=!steep&&front-v<.27*S,gap=wall===null?0:v-near;
 const arms=[-1,1].map(i=>{for(let u=.2*S;u<.56*S;u+=.02){const top=down(i*u,v+.1*S,y+.5*S);if(top!==null&&top>y+.1*S&&top<y+.44*S)return [i*(u/S+.05),(top-y)/S]}return null});
 f=at(v,y-.36*S,{kind:q.lie?'recline':'sit',tilt:0,hang,back:wall!==null,lean:wall===null?0:clamp(gap/(.42*S),0,.3)+.03,edge:(front-v)/S,rise:y,arms,slope:0});
 // A beanbag gives way, and the legs lie on its slope.
 if(steep){f.slope=Math.atan((y-ahead)/(.36*S));f.y-=.05}
 if(q.lie){f.lean=.62;f.hang=false;f.z+=.07;f.slope=.05}
 if(model(id,0).wait)return f;
 fits.set(key,f);return f
}
