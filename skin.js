import * as T from './three.module.min.js?v=b59ec134423b';

// Closed elliptical sections along a centre line. No doubled vertices at the
// circumference, so a bend has one normal on either side of the seam.
// Rows contain [x,y,z, radiusX,radiusY, colour, moving joint, weight].
// A local joint rotates about its bind position. The parent joint represents
// the socket fixed to the trunk, expressed in the moving limb's coordinates.
export function skinSurface(parent,rows,segments=12){
 const points=[],indices=[],colors=[],bindings=new Map(),geo=new T.BufferGeometry();
 const along=new T.Vector3(),right=new T.Vector3(1,0,0),up=new T.Vector3();
 const centers=rows.map(([x,y,z])=>new T.Vector3(x,y,z));
 const rgb=new T.Color();
 for(const [i,[x,y,z,rx,ry,color,joint,weight=1]] of rows.entries()){
  along.subVectors(centers[i+1]||centers[i],centers[i-1]||centers[i]).normalize();
  right.addScaledVector(along,-right.dot(along));
  if(right.lengthSq()<1e-6)right.set(0,1,0).cross(along);
  right.normalize();up.crossVectors(right,along);
  rgb.set(color);
  const offset=points.length/3;
  const cap=!i||i===rows.length-1;
  for(let j=0;j<(cap?1:segments);j++){
   const a=j*Math.PI*2/segments,r=rx*Math.cos(a),h=ry*Math.sin(a);
   points.push(x+right.x*r+up.x*h,y+right.y*r+up.y*h,z+right.z*r+up.z*h);
   colors.push(rgb.r,rgb.g,rgb.b)
  }
  if(joint){
   if(!bindings.has(joint))bindings.set(joint,[]);
   bindings.get(joint).push({start:offset,end:points.length/3,weight})
  }
  if(!i)continue;
  for(let j=0;j<segments;j++){
   const a=offset+j,b=offset+(j+1)%segments;
   if(i===1)indices.push(0,a,b);
   else if(cap)indices.push(a-segments,offset,b-segments);
   else indices.push(a-segments,a,b-segments,b-segments,a,b)
  }
 }
 const pos=new T.Float32BufferAttribute(points,3);
 geo.setIndex(indices);geo.setAttribute('position',pos);
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x302536}));
 mesh.name='skin';parent.add(mesh);
 if(!bindings.size)return mesh;
 mesh.userData.rings=Array.from(bindings,([joint,bands])=>({joint,bands}));
 // Update only changed joints. Both the CPU and WebGL renderers consume
 // the same positions, including in photos and halfway through a pose.
 // Partial rotations keep the radius of each joint even in a tight pose.
 const at=pos.array,normal=geo.attributes.normal,face=normal.array;
 const rest=Float32Array.from(at),upright=Float32Array.from(face);
 const bones=Array.from(bindings,([joint,bands])=>({
  joint,bands,center:joint===parent?new T.Vector3():joint.position.clone(),last:new T.Quaternion()
 }));
 pos.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 // One sphere around every pose, so culling never measures the limb again.
 geo.computeBoundingSphere();
 const sphere=geo.boundingSphere,v=new T.Vector3();
 for(const {bands,center} of bones)for(const {start,end} of bands)for(let i=start*3;i<end*3;i+=3)
  sphere.radius=Math.max(sphere.radius,sphere.center.distanceTo(center)+v.fromArray(rest,i).distanceTo(center));
 const q=new T.Quaternion(),bend=new T.Quaternion(),turn=new T.Matrix4();
 mesh.updateMatrix=function(){
  let changed=false;
  for(const {joint,bands,center,last} of bones){
   // An idle sway moves by far less than a pixel per frame. Wait until the
   // joint has turned about .2 degrees before rebuilding the whole limb.
   if(1-Math.abs(last.dot(joint.quaternion))<2e-6)continue;
   last.copy(joint.quaternion);q.copy(last);
   if(joint===parent)q.invert();
   const {x:cx,y:cy,z:cz}=center;
   for(const {start,end,weight} of bands){
    // Every ring turns as one piece, and its normals turn with it.
    const e=turn.makeRotationFromQuaternion(bend.identity().slerp(q,weight)).elements;
    for(let i=start*3;i<end*3;i+=3){
     const x=rest[i]-cx,y=rest[i+1]-cy,z=rest[i+2]-cz;
     at[i]=e[0]*x+e[4]*y+e[8]*z+cx;at[i+1]=e[1]*x+e[5]*y+e[9]*z+cy;at[i+2]=e[2]*x+e[6]*y+e[10]*z+cz;
     const nx=upright[i],ny=upright[i+1],nz=upright[i+2];
     face[i]=e[0]*nx+e[4]*ny+e[8]*nz;face[i+1]=e[1]*nx+e[5]*ny+e[9]*nz;face[i+2]=e[2]*nx+e[6]*ny+e[10]*nz
    }
   }
   changed=true
  }
  if(changed){pos.needsUpdate=normal.needsUpdate=true;geo.boundingBox=null}
  T.Object3D.prototype.updateMatrix.call(this)
 };
 return mesh
}

// Round the ends of an organic appendage instead of leaving a flat cut.
export function taper(parent,rows,n){
 const extend=(a,b)=>{
  const d=new T.Vector3(...a.slice(0,3)).sub(new T.Vector3(...b.slice(0,3))).setLength(Math.min(a[3],a[4])*.68);
  return [a[0]+d.x,a[1]+d.y,a[2]+d.z,0,0,...a.slice(5)]
 };
 return skinSurface(parent,[extend(rows[0],rows[1]),...rows,extend(rows.at(-1),rows.at(-2))],n)
}
