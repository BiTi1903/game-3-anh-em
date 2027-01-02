import * as T from './three.module.min.js?v=2b4fac6ec8a1';
import {raw} from './mesh-lod.js?v=2b4fac6ec8a1';
// A lighter copy of a piece for when it is small in the picture. Corners that share a cell of
// a fine grid, a side they face and a colour become one corner in their middle. The grid is
// finer than a dot of the screen at the size from which the copy is used, so nobody sees the change.
// cells: how many fit in the radius of the piece. size: the largest radius in dots for that copy.
export const steps=[{cells:24,size:38,shades:8},{cells:9,size:15,shades:5},{cells:5,size:7,shades:4}];
const least=500,tone=(v,n)=>Math.round(Math.sqrt(Math.max(0,v))*n);
const names=['position','normal','color','surf'];
// null: this piece is light already, or hardly gets any lighter.
export function lighten(g,{cells,shades}){
 const from=g.index?.array,n=g.attributes.position.count,order=from?from.length:n;if(order<least*3)return null;
 const r=g.boundingSphere.radius,step=r/cells,c=g.boundingSphere.center,[p,d,k,s]=names.map(name=>raw(g.attributes[name]));
 let room=64;while(room<n*2)room*=2;
 const a=new Int32Array(room),b=new Int32Array(room),ids=new Int32Array(room),remap=new Uint32Array(n),sums=new Float32Array(n*12),many=new Uint32Array(n);let size=0;
 for(let i=0;i<n;i++){
  const at=p.offset+i*p.stride,nt=d.offset+i*d.stride,ct=k.offset+i*k.stride,st=s.offset+i*s.stride;
  const cell=((Math.round((p.array[at]-c.x)/step)+128)*256+Math.round((p.array[at+1]-c.y)/step)+128)*256+Math.round((p.array[at+2]-c.z)/step)+128|0;
  const nx=d.array[nt],ny=d.array[nt+1],nz=d.array[nt+2],ax=Math.abs(nx),ay=Math.abs(ny),az=Math.abs(nz),face=ay>=ax&&ay>=az?ny>0?0:1:ax>=az?nx>0?2:3:nz>0?4:5;
  const look=(((face*16+tone(k.array[ct],shades))*16+tone(k.array[ct+1],shades))*16+tone(k.array[ct+2],shades))*64+Math.round(s.array[st]*3)*16+Math.round(s.array[st+1]*3)*4+Math.round(s.array[st+2]*3)|0;
  let slot=(Math.imul(cell,0x9e3779b1)^Math.imul(look,0x85ebca6b))>>>7&room-1;
  while(ids[slot]&&(a[slot]!==cell||b[slot]!==look))slot=slot+1&room-1;
  let id=ids[slot]-1;if(id<0){id=size++;ids[slot]=size;a[slot]=cell;b[slot]=look}
  remap[i]=id;many[id]++;const to=id*12;
  for(let j=0;j<3;j++){sums[to+j]+=p.array[at+j];sums[to+3+j]+=d.array[nt+j];sums[to+6+j]+=k.array[ct+j];sums[to+9+j]+=s.array[st+j]}
 }
 const index=new Uint32Array(order);let end=0;
 for(let i=0;i<order;i+=3){const x=remap[from?from[i]:i],y=remap[from?from[i+1]:i+1],z=remap[from?from[i+2]:i+2];if(x!==y&&x!==z&&y!==z){index[end++]=x;index[end++]=y;index[end++]=z}}
 if(end>order*.72||!end)return null;
 const out=new T.BufferGeometry(),parts=names.map(()=>new Float32Array(size*3));
 for(let i=0;i<size;i++){
  const at=i*12,long=Math.hypot(sums[at+3],sums[at+4],sums[at+5])||1;
  for(let j=0;j<3;j++){parts[0][i*3+j]=sums[at+j]/many[i];parts[1][i*3+j]=sums[at+3+j]/long;parts[2][i*3+j]=sums[at+6+j]/many[i];parts[3][i*3+j]=sums[at+9+j]/many[i]}
 }
 names.forEach((name,i)=>out.setAttribute(name,new T.BufferAttribute(parts[i],3)));
 out.setIndex(new T.BufferAttribute(size<65536?Uint16Array.from(index.subarray(0,end)):index.slice(0,end),1));out.boundingSphere=g.boundingSphere;return out
}
