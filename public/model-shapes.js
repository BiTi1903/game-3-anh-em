// The basic solid shapes every 3D model is built from, and the materials they share.
import * as T from './three.module.min.js';
import {RoundedBoxGeometry} from './rounded.js';
import {V,pi} from './model-colors.js';
import {sculpted} from './sculpt.js';

// Large smooth pieces with a lighter copy of the same outline, see sculpt.py.
const smoother=new Set(['cheeks','curl','cascade','flight']);

export function modelShapes(kit){
 const {compact,detail,materials,geos,distant}=kit;
 function cached(map,key,make){if(!map.has(key)){const obj=make();obj.shared=true;map.set(key,obj)}return map.get(key)}
 const carve=(p,name,c,x=0,y=0,z=0)=>sculpt(p,name+(compact||detail?.lightSculpt?'Lite':''),c,x,y,z);
 const satinSpec=new T.Color(0x302b39);
 const mat=c=>c.isMaterial?c:cached(materials,c.isColor?c.getHex():c,()=>new T.MeshPhongMaterial({color:c,shininess:18,specular:satinSpec}));
 const glow=c=>cached(materials,'g'+c,()=>new T.MeshBasicMaterial({color:c}));
 function mesh(p,geo,c,x,y,z){const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);p.add(m);return m}
 const geo=(key,make)=>cached(geos,key,make);
 function sculpt(p,name,c,x=0,y=0,z=0){
  if(detail&&!detail.fine&&smoother.has(name))name+='Mid';
  return mesh(p,geo('sculpt:'+name,()=>sculpted(name)),c,x,y,z)
 }
 function box(p,x,y,z,w,h,d,c,r=0){
  if(detail?.fine){if(!r)r=Math.min(w,h,d)*.22}
  else if((compact||detail)&&r<.035)r=0;
  const a=r?geo([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,1,r)):geo('cube',()=>new T.BoxGeometry());
  const m=mesh(p,a,c,x,y,z);if(!r)m.scale.set(w,h,d);return m
 }
 function cyl(p,x,y,z,r,h,c,b=r,n=28){
  if(detail?.fine)n=Math.min(Math.ceil(n*1.5),r>=.2?36:r>.06?22:14);
  else if(detail)n=Math.min(n,r>=.20?detail.edge:detail.smallEdge);
  else if(compact)n=Math.min(n,distant?7:r>=.20?16:10);
  const ratio=b/r,shape=geo('c'+n+'-'+ratio,()=>new T.CylinderGeometry(1,ratio,1,n));
  const m=mesh(p,shape,c,x,y,z);m.scale.set(r,h,r);return m
 }
 function ball(p,x,y,z,a,b,d,c,seg=18){
  if(detail?.fine)seg=Math.min(Math.ceil(seg*1.5),detail.segments(Math.max(a,b,d)));
  else if(detail)seg=Math.min(seg,detail.segments(Math.max(a,b,d)));
  else if(compact)seg=Math.min(seg,distant?(Math.max(a,b,d)<.043?5:7):Math.max(a,b,d)>.30?14:8);
  const m=mesh(p,geo('b'+seg,()=>new T.SphereGeometry(1,seg,Math.max(distant?3:detail||compact?4:8,seg*.7|0))),c,x,y,z);m.scale.set(a,b,d);return m
 }
 function ring(p,x,y,z,r,t,c,flat=false,n=32){
  // A thin hoop as wide as the head shows its corners long before a band does.
  if(detail)n=Math.min(n,r>.33&&t<.03&&!flat?detail.edge*2:r>.16?detail.edge:detail.smallEdge);
  else if(compact)n=Math.min(n,distant?9:14);
  const m=mesh(p,geo('r'+n+'-'+(t/r),()=>new T.TorusGeometry(1,t/r,detail?.fine?8:detail||compact?4:8,n)),c,x,y,z);
  m.scale.setScalar(r);if(flat)m.rotation.x=-pi/2;return m
 }
 function bar(p,start,end,r,c){
  const a=V(...start),b=V(...end),mid=a.clone().lerp(b,.5);
  const m=cyl(p,...mid.toArray(),r,a.distanceTo(b),c,r,10);
  m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return m
 }
 return {cached,carve,satinSpec,mat,glow,mesh,geo,sculpt,box,cyl,ball,ring,bar}
}
