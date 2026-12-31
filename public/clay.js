import * as T from './three.module.min.js';
import {stuffs,stuffLook} from './clay-looks.js';

// Soft scenery for the islands. Each piece is a smooth surface with painted
// light in its vertex colours. Everything added to one lump is one draw call,
// on the GPU and in the CPU renderer.
const tau=Math.PI*2;
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
const shared=new Map();
const tone=c=>c.isColor?c:shared.get(c)||(shared.set(c,new T.Color(c)),shared.get(c));
const mix=new T.Color();

export function grade(low,high,from,to){
 const a=tone(low),b=tone(high);
 return p=>mix.copy(a).lerp(b,smooth(from,to,p.y))
}
const painter=c=>typeof c==='function'?c:()=>tone(c);

export function place(x=0,y=0,z=0,turn=0,scale=1,parent){
 const m=new T.Matrix4().makeRotationY(turn).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z);
 return parent?m.premultiply(parent):m
}
export function tilt(x,y,z,rx=0,ry=0,rz=0,parent){
 const m=new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z);
 return parent?m.premultiply(parent):m
}

export function clayLook(name){
 if(stuffs.includes(name))return stuffLook(name);
 const look=name==='glow'?new T.MeshBasicMaterial({vertexColors:true}):new T.MeshLambertMaterial({vertexColors:true});
 look.name=name;return look
}
// A `mapped` lump also measures its surfaces, so that bricks, tiles and
// balusters keep their size on every tower and wall. A `round` lump holds only
// balls, and each point knows the radius of its own.
export function clay(quality=1,mapped=false,balls=false){
 const pos=[],nor=[],rgb=[],idx=[],uvs=[],p=new T.Vector3(),n=new T.Vector3();
 const e1=new T.Vector3(),e2=new T.Vector3(),turned=new T.Matrix3();
 const round=k=>Math.max(5,Math.round(k*quality));
 // u runs around the shape, v from its foot to its tip.
 function surface(nu,nv,at,color,m,closed=true,flip=false){
  const seam=mapped&&closed,base=pos.length/3,w=closed&&!mapped?nu:nu+1,paint=painter(color);
  for(let j=0;j<=nv;j++)for(let i=0;i<w;i++){
   at(i/nu,j/nv,p);
   const c=paint(p,i/nu,j/nv);rgb.push(c.r,c.g,c.b);
   if(m)p.applyMatrix4(m);
   pos.push(p.x,p.y,p.z);nor.push(0,0,0)
  }
  const face=(a,b,c)=>{
   if(flip)[b,c]=[c,b];
   e1.fromArray(pos,b*3).sub(p.fromArray(pos,a*3));e2.fromArray(pos,c*3).sub(p);
   n.crossVectors(e1,e2);
   if(n.lengthSq()<1e-14)return;
   idx.push(a,b,c);
   for(const k of [a,b,c]){nor[k*3]+=n.x;nor[k*3+1]+=n.y;nor[k*3+2]+=n.z}
  };
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
   const a=base+j*w+i,b=base+j*w+(i+1)%w;
   face(a,b,b+w);face(a,b+w,a+w)
  }
  if(mapped)measure(base,w,nv,closed);
  // Both edges of a mapped seam lie on the same spot and share one normal.
  if(seam)for(let j=0;j<=nv;j++)for(let q=0;q<3;q++){const a=(base+j*w)*3+q,b=a+(w-1)*3;nor[a]=nor[b]=nor[a]+nor[b]}
  for(let k=base*3;k<nor.length;k+=3){
   const l=Math.hypot(nor[k],nor[k+1],nor[k+2]);
   if(l)for(let q=0;q<3;q++)nor[k+q]/=l;else nor[k+1]=1
  }
 }
 // Lengths along the widest row and up the first column. A closed surface
 // takes a whole number of quarters, which every pattern repeats in.
 function measure(base,w,nv,closed){
  const at=i=>pos.slice(i*3,i*3+3),gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  let around=0;
  for(let j=0;j<=nv;j++){let l=0;for(let i=1;i<w;i++)l+=gap(at(base+j*w+i-1),at(base+j*w+i));around=Math.max(around,l)}
  if(closed)around=Math.max(1,Math.round(around*4))/4;
  let up=0;
  for(let j=0;j<=nv;j++){
   if(j)up+=gap(at(base+j*w),at(base+(j-1)*w));
   for(let i=0;i<w;i++)uvs.push(around*i/(w-1),up)
  }
 }
 function ball(x,y,z,a,b,c,color,m,seg=12){
  const k=round(seg);
  surface(k,Math.max(4,Math.round(k*.62)),(u,v,o)=>{
   const r=Math.sin(v*Math.PI);
   o.set(x+a*r*Math.sin(u*tau),y-b*Math.cos(v*Math.PI),z+c*r*Math.cos(u*tau))
  },color,m);
  if(!balls)return;
  const heart=new T.Vector3(x,y,z),r=a*(m?m.getMaxScaleOnAxis():1);
  if(m)heart.applyMatrix4(m);
  for(let i=uvs.length/2;i<pos.length/3;i++){
   p.fromArray(pos,i*3).sub(heart).normalize().toArray(nor,i*3);uvs.push(r,0)
  }
 }
 // Turn an outline of [radius, height] points, from the foot to the tip.
 function lathe(outline,color,m,seg=18,wave){
  surface(round(seg),outline.length-1,(u,v,o)=>{
   const [r,y]=outline[Math.round(v*(outline.length-1))],k=wave?wave(u,v):1;
   o.set(r*k*Math.sin(u*tau),y,r*k*Math.cos(u*tau))
  },color,m)
 }
 // A rope of round sections through a few points. Two radii make a leaf.
 function tube(points,radius,color,m,seg=8,steps=6){
  const line=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)));
  const across=new T.Vector3(),up=new T.Vector3(),dir=new T.Vector3(),here=new T.Vector3();
  let last=-1;
  surface(round(seg),steps,(u,v,o)=>{
   if(v!==last){
    last=v;line.getPoint(v,here);line.getTangent(v,dir);
    across.set(-dir.z,0,dir.x);
    if(across.lengthSq()<.0004)across.set(1,0,0);
    across.normalize();up.crossVectors(dir,across).normalize()
   }
   const r=radius(v),[a,b]=Array.isArray(r)?r:[r,r];
   o.copy(here).addScaledVector(across,-a*Math.sin(u*tau)).addScaledVector(up,-b*Math.cos(u*tau))
  },color,m)
 }
 // Solid pieces with crisp edges, such as doors, planks and crystals.
 function solid(geo,color,m){
  const base=pos.length/3,g=geo.attributes,paint=painter(color),index=geo.index?.array;
  if(m)turned.getNormalMatrix(m);
  for(let i=0;i<g.position.count;i++){
   p.fromBufferAttribute(g.position,i);n.fromBufferAttribute(g.normal,i);
   const c=paint(p,0,0);rgb.push(c.r,c.g,c.b);
   if(mapped)uvs.push(Math.abs(n.x)>.7?p.z:p.x,Math.abs(n.y)>.7?p.z:p.y);
   if(m){p.applyMatrix4(m);n.applyMatrix3(turned).normalize()}
   pos.push(p.x,p.y,p.z);nor.push(n.x,n.y,n.z)
  }
  for(let i=0;i<(index?.length||g.position.count);i++)idx.push(base+(index?index[i]:i));
  geo.dispose()
 }
 function plank(x,y,z,w,h,d,color,m,bevel=.03){
  const b=Math.min(bevel,w*.3,h*.3,d*.45),s=new T.Shape(),a=w/2-b,c=h/2-b;
  s.moveTo(-a,-c);s.lineTo(a,-c);s.lineTo(a,c);s.lineTo(-a,c);
  const g=new T.ExtrudeGeometry(s,{depth:d-2*b,bevelSize:b,bevelThickness:b,bevelSegments:1});
  g.translate(x,y,z-d/2+b);solid(g,color,m)
 }
 const box=(x,y,z,w,h,d,color,m)=>solid(new T.BoxGeometry(w,h,d).translate(x,y,z),color,m);
 function arch(x,y,z,w,h,d,color,m){
  const s=new T.Shape(),r=w/2;
  s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI);
  const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:quality>=.75,bevelSize:.012,bevelThickness:.012,bevelSegments:1,curveSegments:quality<.75?4:round(8)});
  g.translate(x,y,z);solid(g,color,m)
 }
 function hoop(x,y,z,r,t,color,m,flat=false,seg=24){
  surface(round(seg),6,(u,v,o)=>{
   const a=u*tau,b=v*tau,k=r+t*Math.cos(b);
   if(flat)o.set(x+k*Math.sin(a),y-t*Math.sin(b),z+k*Math.cos(a));
   else o.set(x+k*Math.cos(a),y+k*Math.sin(a),z-t*Math.sin(b))
  },color,m,true,!flat)
 }
 // One layer of a fir tree or of roof tiles, with a scalloped hem.
 function skirt(y,h,r,top,color,m,lobes=9,depth=.07,seg=lobes*4){
  const n=Math.max(lobes*2,round(seg)),rows=[[0,.05],[.72,-.012],[1,0],[.985,.07],[.7,.36],[.4,.7],[0,1]];
  surface(n,rows.length-1,(u,v,o)=>{
   const [k,q]=rows[Math.round(v*(rows.length-1))],hem=Math.abs(Math.cos(u*Math.PI*lobes));
   const edge=k>.6?(k-.6)/.4:0,rr=(top+(r-top)*k)*(1-depth*(1-hem)*edge);
   o.set(rr*Math.sin(u*tau),y+h*q+h*.13*(1-hem)*edge,rr*Math.cos(u*tau))
  },color,m)
 }
 // Several puffs read as one crown. Light falls from the top of the whole
 // crown, and the folds between puffs are darker.
 function crown(puffs,low,high,m,seg=13){
  let y0=1e9,y1=-1e9;
  for(const [,y,,r] of puffs){y0=Math.min(y0,y-r*.8);y1=Math.max(y1,y+r*.8)}
  const paint=grade(low,high,y0,y1),dark=tone(low);
  puffs.forEach(([x,y,z,r],i)=>ball(x,y,z,r,balls?r:r*.92,r,(q,...rest)=>{
   const c=paint(q,...rest);
   let near=1;
   puffs.forEach(([a,b,d,s],j)=>{if(i!==j)near=Math.min(near,Math.hypot(q.x-a,(q.y-b)/.92,q.z-d)/s-1)});
   return near<.22&&!balls?c.lerp(dark,.62*(1-smooth(-.02,.22,near))):c
  },m,seg))
 }
 // Single leaves on the outside of a crown or a fir layer. Every leaf looks up at the
 // camera, which never goes round an island, so none is lost at the outline.
 const face=new T.Vector3(),along=new T.Vector3(),over=new T.Vector3(),turnedLeaf=new T.Matrix3();
 function leafAt(x,y,z,ox,oy,oz,size,turn,color,m){
  const base=pos.length/3;
  face.set(ox*.5,oy*.5+.55,oz*.4+.75).normalize();
  // It points outwards and a little down, turned by its own angle.
  along.set(ox+.5*Math.sin(turn),oy*.6-.35,oz+.5*Math.cos(turn));along.addScaledVector(face,-along.dot(face));if(along.lengthSq()<.01)along.set(1,0,0);along.normalize();
  over.crossVectors(face,along);
  if(m)turnedLeaf.getNormalMatrix(m);
  [[-.25,0,0],[.42,.36,.1],[1,0,-.12],[.42,-.36,.1]].forEach(([a,b,c],i)=>{
   p.set(x,y,z).addScaledVector(along,a*size).addScaledVector(over,b*size).addScaledVector(face,c*size);if(m)p.applyMatrix4(m);pos.push(p.x,p.y,p.z);
   n.copy(face);if(m)n.applyMatrix3(turnedLeaf).normalize();nor.push(n.x,n.y,n.z);
   const k=[.72,1,1.18,.92][i];rgb.push(Math.min(1,color.r*k),Math.min(1,color.g*k),Math.min(1,color.b*k))
  });
  idx.push(base,base+3,base+1,base+1,base+3,base+2)
 }
 const leafInk=new T.Color();
 function foliage(puffs,low,high,m){
  let y0=1e9,y1=-1e9;for(const [,y,,r] of puffs){y0=Math.min(y0,y-r*.8);y1=Math.max(y1,y+r*.8)}
  const a=tone(low),b=tone(high);
  puffs.forEach(([x,y,z,r],i)=>{
   const count=Math.min(110,Math.max(12,Math.round(34*(r/.33)**1.7))),size=Math.max(.045,Math.min(.15,.07+.1*r));
   for(let k=0;k<count;k++){
    const h=1-1.55*(k+.5)/count,q=Math.sqrt(1-h*h),w=k*2.39996+i,ox=q*Math.sin(w),oz=q*Math.cos(w);
    if(oz<-.55&&h<.5)continue;
    const lx=x+ox*r*.97,ly=y+h*r*.9,lz=z+oz*r*.97;
    if(puffs.some(([c,d,e,s],j)=>j!==i&&Math.hypot(lx-c,(ly-d)/.92,lz-e)<s*.93))continue;
    const own=(k*.618+i*.37)%1;leafInk.copy(a).lerp(b,Math.min(1,.12+.8*smooth(y0,y1,ly)+.34*own));
    leafAt(lx,ly,lz,ox,h,oz,size*(.75+.5*own),w*3,leafInk,m)
   }
  })
 }
 function needles(y,h,r,color,m,lobes){
  const count=lobes*4;for(let row=0;row<2;row++)for(let k=0;k<count;k++){
   const w=(k+row*.5)/count*tau,f=row?.68:.97;if(Math.cos(w)<-.5)continue;const lx=r*f*Math.sin(w),lz=r*f*Math.cos(w),ly=y+h*(row?.36:.09);
   p.set(lx,ly,lz);leafInk.copy(painter(color)(p,0,0)).multiplyScalar(1.05+.4*((k*.618)%1));leafAt(lx,ly,lz,Math.sin(w),-.2,Math.cos(w),.085+.03*((k*.37)%1),w,leafInk,m)
  }
 }
 // `look` names the material: true is a plain glow, and see clay-looks.js.
 function mesh(parent,look=false){
  if(!idx.length)return null;
  const g=new T.BufferGeometry();
  for(const [name,data] of [['position',pos],['normal',nor],['color',rgb]])g.setAttribute(name,new T.Float32BufferAttribute(data,3));
  if(uvs.length)g.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));
  g.setIndex(pos.length>196605?new T.Uint32BufferAttribute(idx,1):new T.Uint16BufferAttribute(idx,1));
  const m=new T.Mesh(g,clayLook(look===true?'glow':look||'clay'));
  parent.add(m);return m
 }
 return {surface,ball,lathe,tube,solid,plank,box,arch,hoop,skirt,crown,foliage,needles,mesh}
}
