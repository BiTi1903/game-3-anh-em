import * as T from './three.module.min.js';
import {raw} from './mesh-lod.js';

// Shared face and coat of all companions. Every species keeps its own
// silhouette, but blinks, smiles and catches the light like its neighbours.
export const ink=0x2f2038;
const white=0xfffcf8,sides=[-1,1];

// Ease the girth through its control values so a silhouette has no corners.
function girth(radii,t){
 const k=t*(radii.length-1),i=Math.min(radii.length-2,Math.floor(k)),u=k-i;
 const b=radii[i],c=radii[i+1],a=radii[i-1]??2*b-c,d=radii[i+2]??2*c-b;
 return Math.max(.0006,b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a))))
}
// Tapered tube through a few control points. Used for tusks, antlers, whiskers
// and tails, so that a curve never shows the joints between straight pieces.
// A list of colours runs along the tube from its first point to its last.
export function tube(kit,parent,points,radii,color,{from=0,to=1,grow=1,seg=10,fine=16}={}){
 const steps=kit.compact?Math.max(5,points.length+1):fine,around=kit.compact?Math.min(6,seg):seg;
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const frames=curve.computeFrenetFrames(steps);
 const position=[],index=[],p=new T.Vector3();
 const ramp=Array.isArray(color)?color.map(c=>new T.Color(c)):null,shades=[];
 function shade(k,count){
  if(!ramp)return;
  const at=Math.min(ramp.length-1.0001,Math.max(0,k*(ramp.length-1))),i=Math.floor(at);
  const c=ramp[i].clone().lerp(ramp[i+1],at-i);
  while(count--)shades.push(c.r,c.g,c.b)
 }
 for(let i=0;i<=steps;i++){
  const t=from+(to-from)*i/steps,r=girth(radii,t)*grow;
  curve.getPoint(t,p);shade(i/steps,around);
  const n=frames.normals[Math.round(t*steps)],b=frames.binormals[Math.round(t*steps)];
  for(let j=0;j<around;j++){
   const q=j*Math.PI*2/around,c=Math.cos(q)*r,s=Math.sin(q)*r;
   position.push(p.x+n.x*c+b.x*s,p.y+n.y*c+b.y*s,p.z+n.z*c+b.z*s)
  }
 }
 for(let i=0;i<steps;i++)for(let j=0;j<around;j++){
  const a=i*around+j,b=i*around+(j+1)%around;
  index.push(a,b,a+around,b,b+around,a+around)
 }
 // Close both ends with a round dome rather than a flat cut.
 for(const end of [0,1]){
  const at=end*steps,t=end?to:from,r=girth(radii,t)*grow,n=frames.normals[at],b=frames.binormals[at];
  let ring=at*around;
  curve.getPoint(t,p);
  const x=p.x,y=p.y,z=p.z,out=frames.tangents[at];
  for(const turn of kit.compact||r<.006?[]:[.5,1.05]){
   const w=r*Math.cos(turn),h=(end?1:-1)*r*.8*Math.sin(turn),next=position.length/3;
   shade(end,around);
   for(let j=0;j<around;j++){
    const q=j*Math.PI*2/around,c=Math.cos(q)*w,s=Math.sin(q)*w;
    position.push(x+out.x*h+n.x*c+b.x*s,y+out.y*h+n.y*c+b.y*s,z+out.z*h+n.z*c+b.z*s);
    const i=(j+1)%around;
    if(end)index.push(ring+j,ring+i,next+j,ring+i,next+i,next+j);
    else index.push(ring+i,ring+j,next+j,ring+i,next+j,next+i)
   }
   ring=next
  }
  const tip=position.length/3,h=(end?1:-1)*r*.8;
  position.push(x+out.x*h,y+out.y*h,z+out.z*h);shade(end,1);
  for(let j=0;j<around;j++){
   const i=ring+j,k=ring+(j+1)%around;
   index.push(...(end?[i,k,tip]:[k,i,tip]))
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(position,3));
 geo.setIndex(index);geo.computeVertexNormals();
 if(!ramp)return kit.mesh(parent,geo,color,0,0,0);
 geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
 const m=kit.mesh(parent,geo,kit.tinted,0,0,0);
 m.userData.tinted=true;return m
}

// Half a ring. Upright it is a closed, happy eye. Turned over it is a smile.
export function arc(kit,parent,x,y,z,r,thick,color,smile=false){
 const ratio=Math.round(thick/r*50)/50;
 const m=kit.mesh(parent,kit.geo('petArc'+ratio,()=>new T.TorusGeometry(1,ratio,kit.compact?4:7,kit.compact?7:14,Math.PI)),color,x,y,z);
 m.scale.setScalar(r);if(smile)m.rotation.z=Math.PI;
 return m
}
export function smile(kit,parent,y,z,r=.014,color=ink){
 for(const s of sides)arc(kit,parent,s*r,y,z,r,r*.27,color,true)
}

export function blush(kit,parent,x,y,z,yaw=.6,color=0xff8f9f,size=1){
 for(const s of sides){
  const cheek=kit.ball(parent,s*x,y,z,.027*size,.015*size,.008,color,12);
  cheek.rotation.y=s*yaw
 }
}

export function whiskers(kit,parent,x,y,z,length,color=0x6b4c58){
 for(const s of sides)for(const d of sides)
  tube(kit,parent,[[s*x,y+d*.004,z],[s*(x+length*.55),y+d*.014,z-.012],[s*(x+length),y+d*.012-.006,z-.034]],[.0028,.002,.0008],color,{seg:5})
}

// One pair of eyes in two states. Each state is a single batch, so changing
// it costs no more than hiding a mesh.
export function gaze(kit,parent,{x=.075,y=.005,z=.15,yaw=.34,size=1,iris,light,rim=ink}){
 const {group,ball,glow,batch}=kit,open=group(parent),shut=group(parent);
 for(const s of sides){
  const eye=group(open,s*x,y,z);
  eye.rotation.y=s*yaw;eye.scale.setScalar(size);
  ball(eye,0,0,0,.038,.048,.017,rim,18);
  ball(eye,0,-.004,.006,.0325,.041,.0145,iris,16);
  ball(eye,0,-.021,.0105,.022,.0175,.0112,light,14);
  ball(eye,0,.006,.0118,.021,.029,.0105,ink,14);
  ball(eye,-.0115,.0205,.0195,.0122,.0138,.006,glow(white),12);
  ball(eye,.0128,-.0155,.0195,.0056,.0062,.004,glow(white),8);
  const lid=group(shut,s*x,y-.012*size,z+.006*size);
  lid.rotation.y=s*yaw;
  arc(kit,lid,0,0,0,.029*size,.0072*size,ink)
 }
 batch(open,true);batch(open);batch(shut);
 open.userData.loose=shut.userData.loose=true;
 shut.visible=false;
 return closed=>{open.visible=!closed;shut.visible=closed}
}

// Tint the finished rig. The underside picks up a deeper shade of its own
// colour and the crown a little sky, so large plain surfaces read as round on
// every graphics preset, including the renderer without WebGL.
const shadow=[.8,.72,.86];
export function velvet(rig,skin){
 rig.updateWorldMatrix(true,true);
 const inverse=rig.matrixWorld.clone().invert(),matrix=new T.Matrix4(),turn=new T.Matrix3();
 const c=new T.Color();
 rig.traverse(m=>{
  if(!m.isMesh||m.material.isMeshBasicMaterial)return;
  const coat=m.material.userData.coat;
  if(coat===undefined&&!m.material.vertexColors)return;
  if(coat!==undefined){
   // A pelt uses shared geometry. Its own copy carries the species colour.
   m.geometry=m.geometry.clone();m.geometry.shared=false;
   m.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*3),3));
   c.set(coat)
  }else if(skin)m.material=skin;
  const {position,normal,color}=m.geometry.attributes;
  matrix.multiplyMatrices(inverse,m.matrixWorld);turn.getNormalMatrix(matrix);
  const e=matrix.elements,q=turn.elements,at=raw(position),face=raw(normal),tint=raw(color),out=tint.array;
  for(let k=0;k<position.count;k++){
   let i=at.offset+k*at.stride,x=at.array[i],y=at.array[i+1],z=at.array[i+2];
   const py=(e[1]*x+e[5]*y+e[9]*z+e[13])/(e[3]*x+e[7]*y+e[11]*z+e[15]);
   i=face.offset+k*face.stride;x=face.array[i];y=face.array[i+1];z=face.array[i+2];
   const nx=q[0]*x+q[3]*y+q[6]*z,ny=q[1]*x+q[4]*y+q[7]*z,nz=q[2]*x+q[5]*y+q[8]*z;
   const up=ny/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
   i=tint.offset+k*tint.stride;
   if(coat===undefined){c.r=out[i];c.g=out[i+1];c.b=out[i+2]};
   const height=Math.max(0,Math.min(1,(py+.21)/.44)),top=Math.max(c.r,c.g,c.b,.001);
   const under=Math.min(1,.7*(.5-.5*up)**1.4+.27*(1-height)),sky=.13*Math.max(0,up)*height;
   for(let j=0;j<3;j++){
    const v=j===0?c.r:j===1?c.g:c.b,shaded=v*(1-under+under*shadow[j]*(.46+.54*v/top));
    out[i+j]=shaded+(1-shaded)*sky*top
   }
   // raw() returns a decoded copy for packed colours. Write back to the GPU attribute.
   if(color.normalized)color.setXYZ(k,out[i],out[i+1],out[i+2])
  }
  color.needsUpdate=true
 })
}

// A soft lit edge, as on short plush. One material serves every pet.
export function plush(material){
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'float petEdge=pow(1.-saturate(dot(normal,geometryViewDir)),2.6);\n'+
   'outgoingLight+=petEdge*(diffuseColor.rgb*.42+vec3(.07,.075,.09));\n#include <opaque_fragment>')
 };
 return material
}

// Skin, hair and plain cloth of the characters in the Unity app: a soft edge in the colour of the thing itself.
export function supple(material){
 material.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight+=(diffuseColor.rgb*.38+.035)*pow(1.-saturate(dot(normal,geometryViewDir)),2.6);\n#include <opaque_fragment>')
 };
 return material
}
// Woven cloth, hair and pelts brighten towards the edge in their own tint. This
// stands in for a physically based sheen at a fraction of the shader.
export function satin(material,color,amount){
 const sheen={value:new T.Color(color).lerp(new T.Color(0xffeee4),.55).multiplyScalar(amount)};
 material.onBeforeCompile=shader=>{
  shader.uniforms.clothSheen=sheen;
  shader.fragmentShader='uniform vec3 clothSheen;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight+=clothSheen*pow(1.-saturate(dot(normal,geometryViewDir)),2.4);\n#include <opaque_fragment>')
 };
 return material
}
