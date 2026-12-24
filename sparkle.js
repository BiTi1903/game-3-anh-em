import * as T from './three.module.min.js?v=0487890ad15c';

// Every glint of an outfit turns and pulses on its own, and a premium set wears
// about thirty. One draw call each was more than the rest of the outfit together.
// The little groups keep moving as before, without a mesh of their own. This
// single mesh follows them, for WebGL and for the renderer without it.
export function sparkles(root,material){
 const stars=[];
 root.traverse(o=>{
  const m=o.userData.star&&o.children[0];
  if(m?.isMesh)stars.push([o,m])
 });
 if(stars.length<2)return null;
 const shape=stars[0][1].geometry,outline=shape.attributes.position,order=shape.index.array,corners=outline.count;
 const position=new T.BufferAttribute(new Float32Array(stars.length*corners*3),3).setUsage(T.DynamicDrawUsage);
 const color=new Float32Array(position.array.length),index=new Uint16Array(stars.length*order.length);
 const sizes=stars.map(([node,m],i)=>{
  const c=m.material.color;
  for(let k=0;k<corners;k++)color.set([c.r,c.g,c.b],(i*corners+k)*3);
  for(let k=0;k<order.length;k++)index[i*order.length+k]=i*corners+order[k];
  m.removeFromParent();
  return m.scale.x
 });
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',position);geometry.setAttribute('color',new T.BufferAttribute(color,3));
 // The renderer without WebGL skips meshes that have no normals.
 const normal=new Float32Array(color.length);
 for(let i=2;i<normal.length;i+=3)normal[i]=1;
 geometry.setAttribute('normal',new T.BufferAttribute(normal,3));
 geometry.setIndex(new T.BufferAttribute(index,1));
 const mesh=new T.Mesh(geometry,material),inverse=new T.Matrix4(),place=new T.Matrix4();
 mesh.name='sparkles';
 function follow(){
  const out=position.array;let at=0;
  inverse.copy(root.matrixWorld).invert();
  for(let i=0;i<stars.length;i++){
   const node=stars[i][0],r=sizes[i];
   let shown=true;
   for(let p=node;p&&p!==root;p=p.parent)if(!p.visible){shown=false;break}
   if(!shown){out.fill(0,at,at+=corners*3);continue}
   const e=place.multiplyMatrices(inverse,node.matrixWorld).elements;
   for(let k=0;k<corners;k++){
    const x=outline.getX(k)*r,y=outline.getY(k)*r;
    out[at++]=e[0]*x+e[4]*y+e[12];out[at++]=e[1]*x+e[5]*y+e[13];out[at++]=e[2]*x+e[6]*y+e[14]
   }
  }
  position.needsUpdate=true
 }
 // Last child of its root, so every joint has already moved when this runs.
 mesh.updateMatrixWorld=function(force){
  T.Object3D.prototype.updateMatrixWorld.call(this,force);
  if(root.visible)follow()
 };
 root.updateWorldMatrix(true,true);root.add(mesh);follow();
 geometry.computeBoundingBox();
 // Glints circle within arm's reach. One generous sphere saves measuring them again.
 geometry.boundingSphere=new T.Sphere(new T.Vector3(0,.95,0),2.4);
 return mesh
}
