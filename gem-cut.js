import {BufferGeometry,Float32BufferAttribute} from './three.module.min.js?v=8c9e1f82ed54';

// Local +Z points towards the viewer. Independent triangles give each facet a
// flat normal, so the highlights travel across the crown as the avatar turns.
export function brilliantCut(){
 const vertices=[],n=10;
 function ring(r,z,offset=0){
  return Array.from({length:n},(_,i)=>{
   const angle=2*Math.PI*(i+offset)/n;
   return [r*Math.cos(angle),r*Math.sin(angle),z]
  })
 }
 const table=ring(.5,.77),crown=ring(.82,.51,.5),edge=ring(1,.05),base=ring(.96,-.08);
 const face=(a,b,c)=>vertices.push(...a,...b,...c);
 for(let i=0;i<n;i++){
  const j=(i+1)%n;
  face([0,0,.77],table[i],table[j]);
  face(table[i],crown[i],table[j]);
  face(table[j],crown[i],crown[j]);
  face(crown[i],edge[i],edge[j]);
  face(crown[j],crown[i],edge[j]);
  face(edge[i],base[i],edge[j]);
  face(edge[j],base[i],base[j]);
  face(base[j],base[i],[0,0,-.72])
 }
 const g=new BufferGeometry();
 g.setAttribute('position',new Float32BufferAttribute(vertices,3));
 g.computeVertexNormals();
 return g
}
