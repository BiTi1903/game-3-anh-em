import * as T from './three.module.min.js?v=f5e881059a9f';
import {RoundedBoxGeometry} from './rounded.js?v=f5e881059a9f';
const pi=Math.PI,tau=2*pi,ivory=0xfff9e8,gold=0xffba3a,mint=0x2ebba3;
const {sin,cos,max}=Math;
const mix=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f).getHex();
// Store one indexed geometry per solid or transparent batch. Reuse a small
// palette of unit primitives, never arbitrary radii or player colour as keys.
const primitive=new Map();
function cached(key,make){
 if(!primitive.has(key))primitive.set(key,make());
 return primitive.get(key)
}
const v=new T.Vector3(),m=new T.Matrix4(),norm=new T.Matrix3(),hue=new T.Color(),rot=new T.Quaternion(),pos=new T.Vector3(),sc=new T.Vector3(),angles=new T.Euler();
function place(x,y,z,w,h,d,rx,ry,rz){
 return m.compose(pos.set(x,y,z),rot.setFromEuler(angles.set(rx,ry,rz,'YXZ')),sc.set(w,h,d))
}
// RoundedBoxGeometry provides triangles with repeated positions & normals.
// Join those once for all ice cubes, toppings and measuring marks.
function bevel(){
 const {position,normal}=new RoundedBoxGeometry(1,1,1,1,.16).attributes;
 const seen=new Map(),p=[],n=[],indices=[];
 for(let i=0;i<position.count;i++){
  const value=v.fromBufferAttribute(position,i).toArray(),key=value.map(x=>x.toFixed(5)).join();
  if(!seen.has(key)){
   seen.set(key,p.length/3);p.push(...value);n.push(...v.fromBufferAttribute(normal,i).toArray())
  }
  indices.push(seen.get(key))
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(indices);
 return g
}
// Growing typed arrays. A finished pizza adds twenty thousand vertices again
// with every topping, and boxed numbers cost more than the maths.
function store(){
 return {p:new Float32Array(3072),n:new Float32Array(3072),c:new Float32Array(3072),i:new Uint32Array(6144),points:0,corners:0}
}
function room(data,points,corners){
 const need=(data.points+points)*3,order=data.corners+corners;
 if(need>data.p.length)for(const key of ['p','n','c']){
  const next=new Float32Array(Math.max(need,data[key].length*2));
  next.set(data[key].subarray(0,data.points*3));data[key]=next
 }
 if(order>data.i.length){
  const next=new Uint32Array(Math.max(order,data.i.length*2));
  next.set(data.i.subarray(0,data.corners));data.i=next
 }
}
class Batch{
 constructor(data=store(),world=new T.Matrix4()){this.data=data;this.world=world}
 at(x,y,z,yaw=0,s=1,rx=0,rz=0){
  return new Batch(this.data,new T.Matrix4().multiplyMatrices(this.world,place(x,y,z,s,s,s,rx,yaw,rz)))
 }
 shape(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const data=this.data,{position,normal}=g.attributes,base=data.points,order=g.index?.array;
  place(x,y,z,w,h,d,rx,ry,rz).premultiply(this.world);
  hue.set(c);room(data,position.count,order?.length??position.count);
  const {p,n,c:rgb,i}=data,e=m.elements,f=norm.getNormalMatrix(m).elements,P=position.array,N=normal.array;
  let at=base*3,k=data.corners;
  for(let j=0,end=position.count*3;j<end;j+=3,at+=3){
   const u=P[j],v=P[j+1],t=P[j+2],a=N[j],b=N[j+1],o=N[j+2];
   p[at]=e[0]*u+e[4]*v+e[8]*t+e[12];p[at+1]=e[1]*u+e[5]*v+e[9]*t+e[13];p[at+2]=e[2]*u+e[6]*v+e[10]*t+e[14];
   const nx=f[0]*a+f[3]*b+f[6]*o,ny=f[1]*a+f[4]*b+f[7]*o,nz=f[2]*a+f[5]*b+f[8]*o,unit=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
   n[at]=nx*unit;n[at+1]=ny*unit;n[at+2]=nz*unit;
   rgb[at]=hue.r;rgb[at+1]=hue.g;rgb[at+2]=hue.b
  }
  if(order)for(let j=0;j<order.length;j++)i[k++]=order[j]+base;
  else for(let j=0;j<position.count;j++)i[k++]=base+j;
  data.points+=position.count;data.corners=k
 }
 ball(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,N=8){
  this.shape(cached('s'+N,()=>new T.SphereGeometry(1,N,max(4,N>>1))),c,x,y,z,w,h,d,rx,ry,rz)
 }
 cube(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  this.shape(cached('b',bevel),c,x,y,z,w,h,d,rx,ry,rz)
 }
 disk(c,x,y,z,r,h,rb=r,N=24,rx=0,rz=0){
  const g=rb===r?cached('d'+N,()=>new T.CylinderGeometry(1,1,1,N)):new T.CylinderGeometry(1,rb/r,1,N);
  this.shape(g,c,x,y,z,r,h,r,rx,0,rz)
 }
 hoop(c,x,y,z,r,t,N=24,arc=tau,rx=-pi/2){
  this.shape(new T.TorusGeometry(r,t,6,N,arc),c,x,y,z,1,1,1,rx)
 }
 lathe(c,profile,N=32){
  this.shape(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),N),c,0,0,0)
 }
 // Plain typed arrays, so a worker can build the batch and hand it over.
 pack(){
  const {p,n,c,i,points,corners}=this.data,size=points*3;
  return {position:p.slice(0,size),normal:n.slice(0,size),color:c.slice(0,size),index:points>65535?i.slice(0,corners):Uint16Array.from(i.subarray(0,corners))}
 }
 finish(parent,glass=false){surface(parent,this.pack(),glass)}
}
function surface(parent,{position,normal,color,index},glass=false){
 if(!position.length)return;
 const geom=new T.BufferGeometry();
 for(const [name,data] of [['position',position],['normal',normal],['color',color]])geom.setAttribute(name,new T.BufferAttribute(data,3));
 geom.setIndex(new T.BufferAttribute(index,1));
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:glass?90:26,specular:glass?0xffffff:0x161213});
 if(glass)Object.assign(mat,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 const mesh=new T.Mesh(geom,mat);mesh.castShadow=!glass;mesh.receiveShadow=true;parent.add(mesh)
}

function leaf(b,c){
 b.ball(c,0,.006,0,.022,.006,.043,.12,0,0,12);
 b.ball(mix(c,0xf6ed96,.36),0,.011,0,.0018,.002,.041,.12)
}
function berry(b,c){
 b.lathe(c,[[0,0],[.021,.003],[.029,.011],[.03,.021],[.018,.048],[.007,.059],[0,.06]],12);
 for(let i=0;i<14;i++){
  const a=i*2.4,r=.029-i*.001;
  b.ball(0xffde83,r*cos(a),.016+i*.0026,r*sin(a),.0022,.0028,.0022)
 }
 for(let i=0;i<4;i++)leaf(b.at(.018*cos(i*1.57),.003,.018*sin(i*1.57),pi/2-i*1.57,.56),0x49a534)
}
function emblem(b,c){
 b.ball(c,0,0,0,.031,.031,.005,0,0,0,16);
 for(const s of [-1,1]){
  b.ball(ivory,s*.008,.011,.005,.005,.014,.004,0,0,-s*.18);
  b.ball(0xffb4a5,s*.008,.013,.008,.002,.008,.001,0,0,-s*.18)
 }
 b.ball(ivory,0,-.006,.005,.020,.016,.006,0,0,0,14);
 for(const s of [-1,1]){
  b.ball(0x452131,s*.008,-.005,.011,.002,.003,.0015);
  b.ball(0xff998c,s*.012,-.01,.0105,.003,.002,.0015)
 }
 b.ball(0xa74a49,0,-.009,.011,.002,.0015,.0015)
}

export {Batch,surface,cached,leaf,berry,emblem,pi,tau,ivory,gold,mint,mix};
