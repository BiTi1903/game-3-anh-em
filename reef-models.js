import {sculpted} from './sculpt.js?v=6556fcb638c4';
import {reefData} from './reef-data.js?v=6556fcb638c4';
import * as T from './three.module.min.js?v=6556fcb638c4';
import {schoolKey,preparedSchool} from './school-cache.js?v=6556fcb638c4';
import {group} from './models.js?v=6556fcb638c4';
import {species,fishGrade} from './aquarium.js?v=6556fcb638c4';
import {prismShape,prismBuild,prismLook} from './reef-prism.js?v=6556fcb638c4';
import {giants,giantBody,giantParts} from './sea-giants.js?v=6556fcb638c4';

// Geometry is decoded only for the species and ornaments in this tank.
function shapes(kit,small){
 return (p,name,c,x=0,y=0,z=0)=>{
  const id=name+(small?'L':'');
  return kit.mesh(p,kit.geo('reef:'+id,()=>sculpted(id,reefData)),c,x,y,z)
 }
}

// Reuse only the base torso. Fins, profiles, markings and gait vary by species.
// The six giants of the open sea, 20 to 25, are cut in sea-giants.js.
const torsos=[15,15,15,5,12,12,2,8,9,4,4,6,1,12,3];
const cetacean=id=>id>=20&&id<=25&&id!==23||!!prismBuild[id]?.whale;
export const flat=id=>id===9||id===28||!!prismBuild[id]?.ray;
const pace=id=>cetacean(id)?id>=24?2.45:3.65:flat(id)?2.3:id===8||id===27?5.8:4.1+.25*(id%5);
// A steady warmth in the colour of the species. Fish never flash: the running
// sparkle belongs to the companions of the highest rank.
const warmth=(mat,accent,{id,form})=>mat.emissive.copy(accent).multiplyScalar(prismBuild[id]?.05:.1+.012*(form||0));
function twoBones(shader){
 shader.vertexShader=shader.vertexShader.replace('#include <skinbase_vertex>',`
  mat4 boneMatX = getBoneMatrix(skinIndex.x);
  mat4 boneMatY = getBoneMatrix(skinIndex.y);
  const mat4 boneMatZ = mat4(0.0);
  const mat4 boneMatW = mat4(0.0);
 `)
}

const spine=()=>Array.from({length:5},(_,i)=>{
 const bone=new T.Bone();bone.position.x=i?-.216:.18;return bone
});
// The measurements that the sculptor and the live skeleton share.
function build(id){
 const own=prismBuild[id];
 if(own)return {...own,shapeId:id,ray:!!own.ray,puffer:false,whale:!!own.whale,disc:false,koi:false};
 const sea=giants[id];
 if(sea)return {...sea,shapeId:torsos[id-20],ray:false,puffer:false,whale:id!==23,disc:false,koi:false};
 const shapeId=torsos[id-20]??id,ray=shapeId===9,puffer=shapeId===8,whale=shapeId===12||shapeId===15;
 const disc=[1,2,6,18].includes(shapeId),koi=[3,5,10,11,13,17,19].includes(shapeId);
 return {shapeId,ray,puffer,whale,disc,koi,
  tall:ray?.115:puffer?.405:disc?.43:koi?.23:.312,
  wide:ray?.41:puffer?.375:whale||id===18?.31:disc?.205:.24}
}
// Where the side fins are hinged.
const hinge=(id,side)=>{
 const {fin,ray,tall,wide}=build(id);
 return fin?[fin[0],fin[1],side*fin[2]]:[.095,-tall*.12,side*wide*(ray?.53:.77)]
};
// One stroke of the body and the side fins, for the full and the light model.
function swim({id,key},{ray,puffer},bones,fans,t,speed){
 const wave=t*pace(id)+key,stroke=(ray?.57:puffer?.72:1)*(1+speed*.56);
 for(let i=1;i<5;i++)bones[i].rotation[cetacean(id)?'z':'y']=Math.sin(wave-i*.78)*(.046+i*.042)*stroke;
 fans.forEach((fin,i)=>{const beat=wave*1.17+i*.16;
  fin.rotation.x=(i?1:-1)*(ray?.64:.38)*Math.sin(beat);fin.rotation.z=(ray?.09:.33)*Math.cos(beat)})
}
// Fish that look the same share one skinned mesh in the graphics memory. Bones
// and materials stay private. A few shapes stay ready after their last fish has
// left, so choosing the same fish again builds nothing.
const pools=new WeakMap(),idleShapes=6;
function shapeOf(kit,fish,small){
 let pool=pools.get(kit);
 if(!pool)pools.set(kit,pool=new Map());
 const key=schoolKey(fish)+(small?'/s':'');
 let entry=pool.get(key);
 if(!entry)pool.set(key,entry={geometry:sculptFish(kit,new T.Group(),fish,small,false,'skin'),refs:0});
 entry.refs++;
 return {geometry:entry.geometry,release(){
  if(--entry.refs)return;
  pool.delete(key);pool.set(key,entry);
  const idle=[...pool].filter(([,e])=>!e.refs);
  if(idle.length>idleShapes){pool.delete(idle[0][0]);idle[0][1].geometry.dispose()}
 }}
}
export function forgetShapes(kit){
 for(const {geometry} of pools.get(kit)?.values()||[])geometry.dispose();
 pools.delete(kit)
}
export function swimmer(kit,parent,fish,small,cpu,template=false){
 return cpu||template?sculptFish(kit,parent,fish,small,cpu,template):liveFish(kit,parent,fish,small)
}
function liveFish(kit,parent,fish,small){
 const {id}=fish,shape=build(id),{geometry,release}=shapeOf(kit,fish,small);
 const root=group(parent),bones=spine(),accent=new T.Color(species[id][3]);
 const material=small?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x344b56});
 if(prismBuild[id])prismLook(material,twoBones);else material.onBeforeCompile=twoBones;
 const body=new T.SkinnedMesh(geometry,material);
 body.boundingSphere=new T.Sphere(new T.Vector3(),1.8);
 for(let i=1;i<5;i++)bones[i-1].add(bones[i]);
 warmth(material,accent,fish);
 root.add(body);body.add(bones[0]);
 const fans=[-1,1].map(side=>{
  const fin=new T.Bone();fin.position.set(...hinge(id,side));root.add(fin);return fin
 });
 root.updateWorldMatrix(true,true);
 body.bind(new T.Skeleton([...bones,...fans]));
 function animate(t,speed){
  swim(fish,shape,bones,fans,t,speed);
  if(!small)material.shininess=46+8*Math.sin(t*1.9+fish.key);
 }
 let gone=false;
 return {root,animate,dispose(){
  if(gone)return;
  gone=true;body.skeleton.dispose();material.dispose();root.removeFromParent();release()
 }}
}

// Head, trunk and three caudal vertebrae. Both adjoining bones influence
// each ring of vertices, with the greatest bend at the narrow tail base.
// `template` returns the shape alone: "skin" for the live skeleton above,
// true for the flattened school model. Otherwise the fish bends on the CPU.
function sculptFish(kit,parent,fish,small,cpu,template){
 // Extra jewellery for the two ranks below the highest: a gilded gill cover,
 // a row of inlays on the flank, a beaded crest and rays in the tail.
 function finery(){
  const top=fishGrade(id)===3,trim=0xffcf63,pale=border.clone().lerp(new T.Color(0xffffff),.62),light=accent.clone().lerp(new T.Color(0xffffff),.35);
  const side=(x,y)=>{
   let z=0;
   for(let j=0;j<pts.length;j+=3)if(Math.abs(pts[j]-x)<.05&&Math.abs(pts[j+1]-y)<.05)z=Math.max(z,pts[j+2]);
   return z||wide*.8
  };
  const crest=x=>{let y=0;for(let j=0;j<pts.length;j+=3)if(Math.abs(pts[j]-x)<.05)y=Math.max(y,pts[j+1]);return y};
  for(const d of [-1,1]){
   if(!sea)for(let j=-2;j<=2;j++){
    const y=j*tall*.24,x=.17+.045*Math.cos(j*.7);
    ball(head,x,y,d*side(x,y)*.99,.019,tall*.14,.014,trim,8).rotation.z=j*.3
   }
   for(let j=0;j<(top?6:4);j++){
    const x=.07-j*.1,y=.035*Math.sin(j*1.7),z=d*side(x,y);
    ball(head,x,y,z*.99,.038-.003*j,.03-.002*j,.014,trim,9);
    ball(head,x,y,z*1.0+d*.006,.026-.002*j,.02-.0015*j,.014,j%2?light:pale,8)
   }
   if(top)ball(head,.455,-.02,d*side(.455,-.02)*.99,.024,.024,.012,pale,8);
   for(let j=0;j<(top?3:2);j++){
    const a=.14+.26*j,l=(sea?.42:.5)-.05*j;
    kit.bar(tail,[-.03,d*.02,0],[-l*Math.cos(a),whale?d*.02:d*l*Math.sin(a),whale?d*l*Math.sin(a)*.4:0],.0085,j%2?light:trim)
   }
  }
  if(sea)return;
  for(let j=0;j<(top?5:3);j++){
   const x=.23-j*.095,y=crest(x),h=(top?.15:.11)-.012*Math.abs(j-1);
   kit.bar(head,[x,y-.03,0],[x-.05,y+h,0],.011,trim);
   ball(head,x-.053,y+h+.01,0,.022,.026,.02,j%2?light:pale,8)
  }
 }
 const {ball,batch}=kit,{id,rare,form=0}=fish,skinned=template!==true;
 const [, ,base,pattern,edge]=species[id],ink=0x15263a;
 const hue=new T.Color(rare?0xffbc4b:base),accent=new T.Color(pattern),border=new T.Color(edge);
 const {shapeId,ray,puffer,whale,disc,tall,wide}=build(id),dolphin=id>=20&&id<=22,sea=giants[id];
 const veil=[4,7,11,13,14,18,19].includes(shapeId);
 const key=(small?'small':'fish')+shapeId;
 // Bones, colours and CPU deformation stay private to each swimmer.
 const root=group(parent),bones=spine();
 const shape=shapes(kit,small);
 const inkMark=new T.Color([0,0xffefae,0x74ecff,0xc992ff][fish.mark||0]);
 // The pattern a fish inherits from its parents, laid over the coat.
 const inherit=(c,u,y)=>{
  if(!fish.mark||u<=.24||u>=.94)return c;
  const wave=y-.19*Math.cos(11*u);
  if(fish.mark===1&&Math.abs(wave)<.15)c.lerp(inkMark,.86);
  if(fish.mark===2&&Math.cos(u*42)*Math.cos(y*10)>.39)c.lerp(inkMark,.92);
  if(fish.mark===3&&Math.sin(24*u-4*y)>.25)c.lerp(inkMark,.68).offsetHSL(u*.43,0,0);
  return c
 };
 // The highest rank arrives finished, with a body and fins of its own.
 const own=prismBuild[id]&&prismShape(fish,template===true?2:small,(c,u,y)=>inherit(rare?c.lerp(hue,.38):c,u,y));
 const geo=own?.body??(sea?kit.geo('sea:'+id+(small?'L':''),()=>giantBody(id,small)):kit.geo('body:'+key,()=>sculpted(key,reefData).rotateZ(-Math.PI/2))).clone();
 const pts=geo.attributes.position.array.slice(),rgb=[],skin=[],weights=[];
 for(let i=1;i<5;i++)bones[i-1].add(bones[i]);
 for(let j=0;j<pts.length;j+=3){
   const x=pts[j],u=(.592-x)/1.212;
   const part=Math.max(0,Math.min(3.99,(.18-x)/.216)),joint=Math.floor(part),w=part-joint;
   if(skinned){skin.push(joint,joint+1,0,0);weights.push(1-w,w,0,0)}
   if(own)continue;
   const a=Math.atan2(pts[j+2]/wide,pts[j+1]/tall),y=Math.cos(a);
   const c=hue.clone(),stripe=u+.043*y*y+.014*Math.cos(5*a);
   if(sea){
    // Dark above, pale below. The sperm whale is dark all over, with old scars.
    const line=id===24?u<.3?-.52:-1.2:id===21?-.3:-.13+.14*Math.sin(6*u);
    if(y<line)c.copy(accent);
    else if(y>line+.24)c.lerp(border,Math.min(.74,(y-line-.24)*.83));
    if(id===25&&y>.1&&Math.cos(39*u)*Math.sin(7*a)>.6)c.lerp(accent,.62);
    if(id===24&&u>.07&&u<.34&&Math.abs(Math.sin(21*u+3*a))<.07)c.lerp(accent,.55);
    if(dolphin&&Math.abs(y-line-.14)<.09)c.lerp(accent,.43)
   }else if(id===27){
    if(Math.sin(23*stripe)>.35)c.copy(border);else if(y<-.14)c.copy(accent)
   }else if(id===28||id===29){
    c.lerp(border,.5+.49*Math.sin(9*u+2*y));
    if(Math.cos(33*u+3*a)*Math.sin(8*a)>.45)c.copy(accent)
   }else if(id===0){
    const d=Math.min(...[.32,.58,.83].map(v=>Math.abs(stripe-v)));
    if(d<.084)c.copy(d<.062?accent:border)
   }else if(id===3||id===8||id===9){
    if(Math.sin(19*u+3*a)*Math.sin(7*a-5*u)>(id===3?.06:.61))c.copy(accent)
   }else if(id===16){
    if(Math.sin(38*stripe+2*y)>.05)c.copy(accent);
    else if(y<-.1)c.lerp(border,.42)
   }else if(id===18){
    if(Math.cos(26*u-4*y)>.69)c.copy(accent);
    else if(y>.33)c.lerp(border,.46)
   }else if(id===15||id===17){
    if(y<.04+.16*Math.cos(8*u))c.copy(accent);
    if(y>.64)c.lerp(border,.59)
   }else if(id===10||id===7||id>=13){
    if(Math.abs(y-.14*Math.sin(10*u))<.18)c.copy(accent);
    else c.offsetHSL(u*(id>=13?.66:.24),.02,0)
   }else if(id===12||id===5||id===4){
    if(y<-.25+.2*Math.sin(7*u))c.copy(accent)
   }else if(Math.sin(stripe*(id===2?24:17))>.57)c.copy(accent);
   if(y<-.46)c.lerp(new T.Color(0xfff4d6),-.75*(y+.46));
   if(y>.64)c.lerp(border,(y-.64)*.84);
   // Countershading, a band of reflected sky, and a staggered scale pattern.
   const shimmer=sea?0:Math.cos(52*u+Math.round(4*y)*Math.PI)*Math.cos(12*y);
   c.multiplyScalar(.81+.24*y+.09*shimmer);
   if(y>.17&&y<.65)c.lerp(new T.Color(0xfffdf0),.11*(1-Math.abs(y-.41)*4));
   if(y>.05&&y<.56&&u>.24&&form>=2)c.lerp(new T.Color(0xffeda5),.14+.13*shimmer);
   inherit(c,u,y).toArray(rgb,rgb.length)
 }
 if(!own)geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 const material=small?new T.MeshLambertMaterial({vertexColors:true}):new T.MeshPhongMaterial({vertexColors:true,shininess:46,specular:0x344b56});
 const body=skinned?new T.SkinnedMesh(geo,material):new T.Mesh(geo,material);
 if(skinned){
  geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(skin,4));
  geo.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4))
 }
 warmth(material,accent,fish);
 root.add(body);body.add(bones[0]);
 body.boundingSphere=new T.Sphere(new T.Vector3(),1.8);
 const head=group(root),fans=[],tail=group(bones[4],.09,0,0);
 const eyeX=.318,eyeSize=puffer?.097:ray?.053:whale?.065:.083;
 let cheek=0;
 for(let j=0;j<pts.length;j+=3)if(Math.abs(pts[j]-eyeX)<.056)cheek=Math.max(cheek,Math.abs(pts[j+2]));
 const eyeHeight=tall*(ray?.75:.26);
 const lip=[.012,-.036,-.018,-.025,.042,.023,.016,.021,-.023,.012,-.021,.056,-.117,.058,.045,-.057,-.012,.017,.027,.057][shapeId];
 // Silk that a fish gains with each form.
 const threads=side=>{
  const count=small?Math.min(1,form):form;
  for(let i=0;i<count;i++){
   const silk=shape(tail,'plume',i===0?pattern:i===1?0xffde93:edge);
   silk.rotation.z=Math.PI/2+side*(.2+.26*i);
   silk.scale.set(side*(ray?.25:.42),(.58+.09*count)*(ray?1.25:1),.54)
  }
 };
 for(const side of [-1,1]){
  const flipper=new T.Bone();
  root.add(flipper);flipper.position.set(...hinge(id,side));
  fans.push(flipper);
  if(own){
   const fin=kit.mesh(flipper,own.fins[side<0?0:1],kit.tinted(),0,0,0);
   fin.userData.tinted=true;if(cpu)batch(flipper);
   continue
  }
  if(sea){
   threads(side);continue
  }
  const z=side*cheek*(ray?.68:.94);
  ball(head,eyeX,eyeHeight,z,eyeSize*1.12,eyeSize*1.19,.046,0xfff7d9,12);
  ball(head,eyeX+.014,eyeHeight,z+side*.027,eyeSize*.84,eyeSize*.98,.04,ink,12);
  ball(head,eyeX+.036,eyeHeight+.028,z+side*.061,.024,.025,.012,0xffffff,8);
  ball(head,eyeX+.007,eyeHeight-.028,z+side*.06,.028,.013,.007,0x8770d3,7);
  if(!small)ball(head,eyeX-.09,eyeHeight-.073,z+side*.024,.041,.014,.015,0xff9c8e,8);
  const fin=shape(flipper,ray?'sail':'fan',ray?base:edge);
  fin.rotation.order='XZY';
  fin.rotation.z=ray?.43:1.14;fin.rotation.x=side*(ray?1.56:2.31);
  fin.scale.set(ray?1.16:.59,ray?1.16:veil?.85:.54,1);
  if(ray){
   const rim=shape(flipper,'sail',pattern,-.06);
   rim.rotation.copy(fin.rotation);rim.scale.set(.61,1.05,1.2)
  }
  if(cpu)batch(flipper);
  if(id===11){
   const whisker=shape(head,'plume',0xffcf6d,.5,.014,side*.075);
   whisker.rotation.set(side*.97,.09,.98);whisker.scale.set(.06,.52,.11)
  }
  threads(side);
  if(ray)continue;
  const fan=group(tail);fan.rotation.z=Math.PI/2-side*(whale?.96:id===17?.87:veil?.57:.48);
  if(whale)tail.rotation.x=1.32;
  const lobe=shape(fan,veil?'ribbon':whale||shapeId===17?'fluke':'fan',id===26||id===29?edge:base);
  lobe.scale.set(side*(veil?1.56:.96),puffer?.51:veil?.77:.81,1);
  const thread=shape(fan,veil?'ribbon':'fan',pattern,-side*.047,0,.004);
  thread.scale.set(side*.41,veil?.7:.76,1.07);
  if(veil&&!small){
   const strand=shape(fan,'ribbon',edge,side*.07);
   strand.scale.set(side*.46,.89,.85)
  }
 }
 if(ray&&!own)kit.bar(tail,[0,0,0],[-.79,.06,0],.016,edge);
 if(!puffer&&!ray&&!own&&!sea){
  const sail=shape(head,'sail',edge,-.024,tall*.64);
  sail.scale.set(-1,disc?.97:whale?.57:id===17?.84:.43,1);
  if(disc||veil){
   const plume=shape(head,veil?'ribbon':'sail',base,-.05,-tall*.62);
   plume.scale.set(-.76,veil?-.81:-.88,.87);
   if(id===2)for(const d of [-1,1]){
    shape(head,'ribbon',pattern,.16,-.19,d*.07).scale.set(-.13,-.76,.32)
   }
  }
 }
 if(sea){
  giantParts(id,{kit,shape,group,head,tail,flippers:fans,small,colors:[base,pattern,edge]});
  if(cpu)fans.forEach(flipper=>batch(flipper))
 }else if(!own){
  ball(head,.569,lip-.006,0,.031,.014,.055,ink,10);
  ball(head,.558,lip-.025,0,.038,.018,.06,base,10)
 }
 if(!own){
  if(fishGrade(id)>1&&!ray)finery()
 }
 if(id===15||id===17){
  const tusk=shape(head,'horn',pattern,.46,id===15?.124:.019);
  tusk.rotation.z=id===15?-1.04:-1.5;tusk.scale.set(.27,id===15?.78:.93,.28)
 }
 if(id===16||id===18){
  const count=id===16?7:5;
  for(let j=0;j<count;j++){
   const slope=(j-(count-1)/2);
   const plume=shape(head,id===16?'blade':'plume',j%2?pattern:edge,-.04+slope*.098,tall*(.78-.042*slope*slope));
   plume.rotation.z=.56-.23*slope;
   plume.scale.set(id===16?.42:.29,(id===16?.56:.38)-.064*Math.abs(slope),.55)
  }
 }
 if(form>=3&&!own)for(let i=-2;i<=2;i++){
  const crown=shape(head,'horn',i%2?pattern:0xffcc54,.193+i*.058,tall*.78,0);
  crown.scale.set(.18,.42-.089*Math.abs(i),.26);
  crown.rotation.z=-i*.23
 }
 if((form>=2||id===6||puffer)&&!own)for(let i=0;i<9;i++){
  const a=i*Math.PI/4.5;
  const m=shape(head,'horn',form>=2?0xffe496:pattern,.016,tall*.81*Math.cos(a),wide*.83*Math.sin(a));
  m.rotation.x=a;m.scale.set(.123,form>=2?.27:.195,.14)
 }
 if(form===4&&!own)for(const side of [-1,1]){
  const gem=shape(head,'gem',pattern,.16,tall*.21,side*wide*.94);
  gem.rotation.x=side*.38;
  gem.scale.set(.59,.17,.62);
  const stream=shape(tail,'ribbon',id%2?pattern:0xffce59,0,side*.054,0);
  stream.rotation.z=1.57+side*(.22+.15*(id%4));
  stream.scale.set(side*.53,1.17,.78)
 }
 if(template===true){
  // Flatten the resting pose once per appearance. Preserve colour seams
  // and eye highlights while collapsing subpixel detail.
  const proxy=new T.Group();
  kit.snapshot(root,proxy,own?0:.036);
  kit.clear(root);root.removeFromParent();
  return proxy.children[0].geometry
 }
 if(template){
  kit.bindParts(body,[[head,0],[tail,4],[fans[0],5],[fans[1],6]]);
  body.removeFromParent();material.dispose();kit.clear(root);
  return body.geometry
 }
 batch(head);batch(tail);
 root.updateWorldMatrix(true,true);
 body.bind(new T.Skeleton(bones));
 // Only two adjacent joints influence each vertex. Compose the local
 // transforms once per joint, including the bind pose, on CPU renderers.
 const transforms=bones.map(()=>new T.Matrix4());
 function animate(t,speed){
  swim(fish,{ray,puffer},bones,fans,t,speed);
  body.updateWorldMatrix(true,true);body.bindMatrixInverse.copy(body.matrixWorld).invert();
  const {position:pos,skinIndex,skinWeight}=geo.attributes;
  for(let j=0;j<bones.length;j++)transforms[j].multiplyMatrices(body.bindMatrixInverse,bones[j].matrixWorld)
   .multiply(body.skeleton.boneInverses[j]).multiply(body.bindMatrix);
  for(let i=0;i<pos.count;i++){
   const x=pts[3*i],y=pts[3*i+1],z=pts[3*i+2],w=skinWeight.getY(i);
   const a=transforms[skinIndex.getX(i)].elements,b=transforms[skinIndex.getY(i)].elements;
   for(let c=0;c<3;c++){
    const u=x*a[c]+y*a[c+4]+z*a[c+8]+a[c+12];
    pos.array[3*i+c]=u+(x*b[c]+y*b[c+4]+z*b[c+8]+b[c+12]-u)*w
   }
  }
 }
 return {root,animate,dispose(){body.skeleton.dispose();kit.clear(root);root.removeFromParent()}}
}

// A distant swimmer needs only its world transform and two bend values.
// Its template lives until the last matching fish or pooled preview leaves.
export function schoolModels(kit,cpu=false){
 const templates=new Map();
 return function distant(parent,fish){
  const {id}=fish,key=schoolKey(fish);
  let entry=templates.get(key);
  if(!entry){
   const geometry=preparedSchool(key)??swimmer(kit,new T.Group(),fish,true,false,true);
   geometry.boundingSphere=new T.Sphere(new T.Vector3(),1.8);
   entry={geometry,refs:0};templates.set(key,entry)
  }
  entry.refs++;
  const bend=new T.Vector2(),axis=cetacean(id)?'y':'z';
  const material=new T.MeshLambertMaterial({vertexColors:true});
  warmth(material,new T.Color(species[id][3]),fish);
  material.onBeforeCompile=shader=>{
   shader.uniforms.bend={value:bend};
   shader.vertexShader='uniform vec2 bend;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
     #include <beginnormal_vertex>
     float tail = clamp(.16 - position.x, 0., 1.45);
     float slope = tail * (2. * bend.x + 3. * tail * bend.y);
     objectNormal.x -= objectNormal.${axis} * slope;
    `)
    .replace('#include <begin_vertex>',`
     #include <begin_vertex>
     transformed.${axis} -= tail * tail * (bend.x + tail * bend.y);
    `)
  };
  material.customProgramCacheKey=()=>axis;
  // The CPU path cannot run the bend shader. Keep private positions for
  // each swimmer and bend them from the shared rest pose without drifting.
  const geometry=cpu?entry.geometry.clone():entry.geometry;
  const root=new T.Mesh(geometry,material);
  parent.add(root);
  function animate(t,speed){
   const phase=t*pace(id)+fish.key;
   bend.set(.19*Math.sin(phase-1.2),.11*Math.sin(phase-3.1)).multiplyScalar(1+speed*.48);
   if(cpu){
    const base=entry.geometry.attributes.position,pos=geometry.attributes.position;
    for(let j=0;j<base.count;j++){
     const tail=Math.min(1.45,.16-base.getX(j));
     if(tail<=0)continue;
     const flex=tail*tail*(bend.x+tail*bend.y);
     if(axis==='y')pos.setY(j,base.getY(j)-flex);else pos.setZ(j,base.getZ(j)-flex)
    }
   }
   }
  return {root,animate,dispose(){
   if(cpu)geometry.dispose();
   root.removeFromParent();material.dispose();
   if(!--entry.refs){entry.geometry.dispose();templates.delete(key)}
  }}
 }
}

// The painted picture is the whole seabed. Only the ornaments that the player
// bought stand in front of it, next to the bubbles.
export function reef(kit,scene,small,cpu=false){
 const shape=shapes(kit,small);
 const {ball,batch}=kit,ornaments=group(scene);
 const tide=group(scene);
 function coral(p,s){
  for(let j=-2;j<=2;j++){
   const b=shape(p,'branch',j%2?s:0xdc8799,j*.042,0,j*.021);
   b.rotation.z=-j*.44;b.scale.set(j<0?-1:1,.88+.2*Math.cos(j*4),1);
   if(!small||j===0){
    const bud=shape(p,'branch',0xdfa877,j*.11,.19,j*.013);
    bud.rotation.z=.66-j*.5;bud.scale.setScalar(.52)
   }
  }
 }
 function leaves(p){
  for(let j=-2;j<=2;j++){
   const leaf=shape(p,'blade',j%2?0x0e957f:0x4fddaa,j*.084,0,.058*Math.cos(j*3));
   leaf.scale.set(j<0?-1:1,.91+.22*Math.sin(j*4),1);
   leaf.rotation.z=-j*.27
  }
 }
 function shell(p){
  for(let j=-4;j<=4;j+=small?2:1)for(const half of [-1,1]){
   const rib=shape(p,'shell',j%2?0xffad9c:0xffdcc4,0,.05,-.18);
   rib.rotation.order='XZY';rib.rotation.x=half>0?.34:1.36;rib.rotation.z=j*.27
  }
  ball(p,0,.26,.099,.154,.154,.154,0xfff6ef,16)
 }
 function gate(p){
  for(const d of [-1,1]){
   shape(p,'arch',0x4b869b,-d*.32).scale.x=d;
   for(const y of [.073,.41])kit.ring(p,-d*.32,y,0,.134,.027,0x88c1be,true,9);
   const leaf=shape(p,'blade',0x229786,d*.39);leaf.scale.setScalar(.56);leaf.rotation.z=-.49*d
  }
  shape(p,'gem',0x6ff5fe,0,.55).scale.set(.91,.52,.97)
 }
 function spires(p){
  for(let i=-2;i<=2;i++){
   const gem=shape(p,'gem',i%2?0x89dcee:0xb392ff,i*.099,0,.063*Math.cos(i*2));
   gem.scale.setScalar(1.2-.24*Math.abs(i));gem.rotation.z=-i*.36
  }
 }
 // Detail adapts to radius. Preserve the actual vertex ranges in batch order.
 const ends=[0];
 for(let i=0;i<(small?7:16);i++){
  const r=.014+.037*Math.random();
  const bead=ball(tide,(Math.random()-.5)*11,0,Math.random()*5-2.5,r,r,r,kit.glow(0x9ceeff),6);
  ends.push(ends.at(-1)+bead.geometry.attributes.position.count)
 }
 batch(tide,true);
 const foam=tide.children[0],drift=cpu?null:{value:0};
 foam.frustumCulled=false;
 const attr=foam.geometry.attributes.position,rest=cpu&&attr.data.array.slice(),stride=attr.data.stride;
 if(!cpu){
  // Every vertex knows its bubble, so the driver moves them. Nothing is
  // uploaded again after the first frame.
  const owner=new Float32Array(attr.count);
  for(let j=1;j<ends.length;j++)owner.fill(j-1,ends[j-1],ends[j]);
  foam.geometry.setAttribute('bubble',new T.BufferAttribute(owner,1));
  foam.material=foam.material.clone();
  foam.material.onBeforeCompile=shader=>{
   shader.uniforms.drift=drift;
   shader.vertexShader='uniform float drift;\nattribute float bubble;\n'+shader.vertexShader.replace('#include <begin_vertex>',
    `#include <begin_vertex>
     transformed.x+=.14*sin(drift*1.7+bubble);
     transformed.y+=mod(drift*(.38+.03*mod(bubble,7.))+bubble*1.41,6.)-2.38;`)
  };
  foam.material.customProgramCacheKey=()=>'reef-bubbles'
 }
 function anemone(p){
  for(let j=0;j<12;j++){
   const a=j*2.4,x=.16*Math.sin(a),z=.16*Math.cos(a),h=.22+.13*(j%4)/3;
   kit.bar(p,[x*.6,0,z*.6],[x*1.4,h,z*1.4],.036,j%2?0xdc5671:0xf39e77);
   ball(p,x*1.4,h,z*1.4,.053,.058,.053,0xffe4a2,6)
  }
 }
 function ruins(p){
  for(const d of [-1,1]){
   const h=d>0?.62:.42;
   kit.cyl(p,.23*d,h*.5,0,.085,h,0x78bba9,.124,7);
   for(const y of [.035,h])kit.cyl(p,.23*d,y,0,.159,.078,0xffd694,.156,7)
  }
  kit.box(p,0,.59,0,.83,.081,.24,0x407b89).rotation.z=.4;
  shape(p,'gem',0x7ef4df,0,.17).scale.setScalar(.42)
 }
 function lily(p){
  for(let i=0;i<10;i++){
   const a=i*.6283;
   const petal=shape(p,'blade',i%2?0xb180ea:0xffcae9,0,.082,0);
   petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=i%2?.74:1.08;
   petal.scale.set(.81,.64,.6)
  }
  ball(p,0,.32,0,.14,.17,.14,0xffb52f,9);
  for(let j=0;j<5;j++)ball(p,.114*Math.cos(j*1.257),.39,.114*Math.sin(j*1.257),.047,.063,.047,0xfff2af,7)
 }
 // What a polished piece stands on: a silver ring of pearls, then golden steps
 // with stones and an arch of lights over it.
 function setting(p,gold){
  const rim=gold?0xffc33d:0xdfeaf7,pearl=kit.glow(gold?0xfff0a8:0xd8f6ff);
  kit.cyl(p,0,.012,0,.44,.03,gold?0xf0a52c:0xaebfd6,.47,20);kit.ring(p,0,.035,0,.44,.032,rim,true,24);
  if(gold){kit.cyl(p,0,-.035,0,.52,.06,0xffd873,.56,20);kit.ring(p,0,-.01,0,.54,.03,rim,true,24)}
  const many=gold?10:7;for(let i=0;i<many;i++){const a=(i+.5)/many*6.283,r=gold?.54:.44,s=gold?.05:.042;ball(p,r*Math.sin(a),gold?.03:.07,r*Math.cos(a),s,s,s,gold&&i%2?0xff5d92:pearl,8)}
  if(gold)for(let i=0;i<9;i++){const a=(i/8-.5)*2.5,s=i===4?.075:.04;ball(p,.62*Math.sin(a),.2+.62*Math.cos(a),-.12,s,s,s,pearl,7)}
 }
 function furnish(list,reach){
  kit.clear(ornaments);
  for(const {x,z,type,rank=1} of list){
   const p=group(ornaments,x*reach,-2.28,z*1.84-.48);
   p.scale.setScalar((list.length>5?1.14:1.48)+.13*(rank-1));
   if(rank>1)for(const d of [-1,1]){
    const leaf=shape(p,'blade',type%2?0xa480e2:0x38cbb5,d*.221,0,-.073);
    leaf.scale.setScalar(rank===3?.86:.7);leaf.rotation.z=-d*.58;
    const gem=shape(p,'gem',rank===3?0xffc53a:0x8fe6ff,d*.33,.02,.1);
    gem.scale.setScalar(rank===3?.72:.6);gem.rotation.z=-d*.42;
    if(rank===3){const tall=shape(p,'gem',d<0?0xff8fd0:0xb59bff,d*.2,.02,-.2);tall.scale.set(.62,.95,.62);tall.rotation.z=-d*.2}
   }
   if(rank>1)setting(p,rank===3)
   if(!type)coral(p,0xff827c);
   if(type===1)leaves(p);
   if(type===2)shell(p);
   if(type===3)gate(p);
   if(type===4)spires(p);
   if(type===5)anemone(p);
   if(type===6)ruins(p);
   if(type===7)lily(p)
  }
  batch(ornaments);return ornaments
 }
 return {stable:[ornaments],furnish,animate(t){
  if(drift){drift.value=t;return}
  for(let j=0;j<ends.length-1;j++){
   const x=.14*Math.sin(t*1.7+j),y=((t*(.38+.03*(j%7))+j*1.41)%6)-2.38;
   for(let i=ends[j];i<ends[j+1];i++){
    attr.setX(i,rest[i*stride]+x);
    attr.setY(i,rest[i*stride+1]+y)
   }
  }
  attr.data.needsUpdate=true
 }}
}
