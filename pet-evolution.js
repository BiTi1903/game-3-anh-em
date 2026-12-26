import {talent} from './pet-traits.js?v=df760cc5ab3e';
import * as T from './three.module.min.js?v=df760cc5ab3e';

// Appearance grade is level minus one. Grade 10 is a permanent awakening.
// Keep the original proportions at levels 1, 2, 6 and 9.
export const petGrowth=grade=>[0,1,1.2,1.45,1.7,2,2.33,2.65,3,3.16,3.3][grade]??0;
const accents=[0,0xff83af,0x4eddb0,0x91beff,0xff6591,0xffb549,0x6df2e2,0xaf92fa,0x79dfff,
 0x7adfff,0xff8134,0xffb52b,0x62eafa,0xff884d,0xff5473,0x97a6ff,0x65c59b,0x78cbfa,0xff824f,0xff97b4,0x3dddc1,0xef9b47,0x60ed8d,0xa96efa,0x7bf7ed,0xff8096,0xff7042,0x70faef,0x89caff,0x8b7aff,0x66efba,0xff987a,0xd7adff,0x57bcff,0xffb84d,0x5fe0c0,0xff8aa8,0xff9238,0x7ff0ff,0xffc04a,0x7ce8a8,0xd49aff,0xffa07c];
const hues=[0,0xb54589,0x136358,0x5a63ae,0x8c1945,0xd46230,0x17778c,0x513b93,0xce3770,
 0x31548e,0xb12a21,0x954221,0x164980,0xab2539,0x76124a,0x493196,0x215742,0x274b78,0x9e2733,0x87528c,0x08577c,0x7b3931,0x90581d,0x2d6747,0x522b91,0x1c7d81,0xa33565,0x9f3132,0x18668d,0x305aae,0x483387,0x1f56b8,0xa8344f,0x15707a,0xb23248,0x7c1c22,0x2d56b4,0x8a3f14,0x1b7455,0x55309e,0x273f94];
const sides=[-1,1],gold=0xffcc64,pearl=0xfff3d5;
// Keep the eyes and the silhouette of each species readable. All fixed parts
// are batched into the existing head, including the final glowing accents.
export function regalia(head,id,grade,{ball,group,bar,cyl,ring,glow}){
 if(!grade)return;
 const {tier}=talent(id,Math.min(grade+1,10),grade===10);
 const tint=accents[id],shade=hues[id],light=glow(pearl);
 const tip=tier===3?light:tier===2?gold:tint;
 const bead=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,8);
 const leaf=(p,x,y,z,l,c,a)=>{ball(p,x,y,z,l*.42,l,l*.27,c,9).rotation.z=a};
 const flower=(p,x,y,z,r,c)=>{
  for(let j=0;j<5;j++){
   const a=j*Math.PI*.4;
   leaf(p,x+r*Math.sin(a),y+r*Math.cos(a),z,r*.94,c,-a)
  }
  bead(p,x,y,z+.012,r*.68,gold)
 };
 const collar=group(head,0,-.122,.134);
 if(id===2){
  bead(collar,0,0,.015,.033,gold);
  ring(collar,0,0,.015,.033,.004,shade,true,12)
 }else if(id>=16||id===8||id===5){
  const setting=ball(collar,0,0,.012,.032,.032,.018,gold,5);
  setting.rotation.z=.785;
  bead(collar,0,0,.025,.022,tint)
 }
 if(!tier)return;
 const n=tier+1,length=.031+.005*grade;
 if(id===4||id===16||id===17){
  for(let j=-tier;j<=tier;j++){
   const x=j*.047,y=(id===17?.217:.14)-.005*j*j;
   leaf(head,x,y,.072,.043,0x70be62,-j*.48);
   if(j%2===0)flower(head,x,y,.106,.022,id===4?0xff89a9:pearl);
   else bead(head,x,y-.018,.114,.021,id===4?0xe33865:tint)
  }
 }
 for(const s of sides){
  const fan=group(head,s*.135,.028,-.035);
  if(id===1||id===2||id===3){
   if(id===1)flower(head,s*.116,.106,.083,.022+grade*.0017,tint);
   if(id===2)leaf(head,s*.133,.098,.067,length,tint,-s*.68);
   if(id===3){
    const flake=group(head,s*.128,.189,.059);
    for(let j=0;j<3;j++)leaf(flake,0,0,0,length*.74,j?pearl:tint,j*Math.PI/3);
    bead(flake,0,0,.018,.016,tint)
   }
   if(tier>1)for(let j=0;j<n;j++)leaf(fan,s*(.041+.034*j),.106-j*.023,0,length,j%2?tint:tip,-s*(.6+.24*j))
  }else if([6,12,14].includes(id)){
   const end=[s*(id===14?.208:.107),.145+length*1.7,-.082];
   const mid=[s*.061,.154,-.012];
   bar(fan,[0,.027,0],mid,.022,shade);
   bar(fan,mid,end,.016,id===14?0xff9834:gold);
   for(let j=0;j<n;j++){
    const x=s*(.064+.034*j),y=.136+j*.023;
    if(id===12)bead(fan,x,y,.01,.044-j*.005,j%2?tint:pearl);
    else cyl(fan,x,y,.008,.001,length*1.7,j%2?tip:tint,.026,6).rotation.z=-s*(.48+j*.2)
   }
   bead(fan,...end,.024,tip)
  }else if(id===9||id===15||id===10||id===21){
   const ice=id===9||id===15;
   for(let j=0;j<n+1;j++){
    const ray=group(fan,0,-.017,0);
    ray.rotation.z=-s*(.47+j*.37);
    const l=length*(1.7-j*.17);
    cyl(ray,0,l+.041,0,.001,l*2,j%2?shade:tint,.046,ice?5:4);
    leaf(ray,0,l+.045,.029,l*.81,ice?0xd7f6ff:gold,0);
    if(tier===3)bead(ray,0,l*2+.041,0,.012,light)
   }
  }else if([5,8,20,13,19].includes(id)){
   const aquatic=id===5||id===8||id===20;
   for(let j=0;j<n+1;j++){
    const ray=group(fan,0,id===8?.044:0,-.013*j);
    ray.rotation.z=-s*((aquatic?.74:.42)+j*(id===5?.43:.28));
    const l=(length+.048)*(1-.1*j);
    leaf(ray,0,l+.016,0,l,j%2?shade:tint,0);
    leaf(ray,0,l+.038,.019,l*.78,j%2?tint:pearl,0);
    if(aquatic)bead(ray,0,l*2+.015,0,.014,tip)
   }
  }else if(id===11){
   for(let j=0;j<4+tier;j++){
    const ray=group(head,0,0,-.047);
    ray.rotation.z=s*(j+.5)*Math.PI/(4+tier);
    cyl(ray,0,.248,0,.002,length*2.9,j%2?gold:0xff832e,.061,5);
    bead(ray,0,.248+length*1.5,0,.015,tip)
   }
  }else if(id===7||id===18){
   for(let j=0;j<n;j++){
    const x=s*(.055+j*.036),y=.121-.015*j;
    leaf(head,x,y,.12-j*.008,.026,j%2?gold:pearl,-s*.57)
   }
   const flame=group(fan,s*.132,.01,.048);
   if(id===7)ring(flame,0,0,0,length,.006,gold,false,14);
   for(let j=-1;j<=1;j++)leaf(flame,j*.022,0,0,j?length*.63:length,j?tint:tip,-j*.46)
  }else if(id===4||id===16||id===17){
   for(let j=0;j<n;j++){
    const x=s*(.049+.034*j),y=.059+j*.052;
    leaf(fan,x,y,0,.062,j%2?tint:0x62b373,-s*.82);
    if(j%2||tier===3)flower(fan,x,y,.019,.02,id===16?0xff8db0:pearl)
   }
  }
 }
}

// A single dynamic mesh for the entire field of four-point sparks. Vertices
// move in place, independently of the animal and without per-frame allocations.
export function stardust(pet,id,grade,{compact,group,ring,ball,batch,glow,mastery=0}){
 const {tier,stat}=talent(id,Math.min(10,grade+1),grade===10);
 const count=compact?3+Math.floor(grade*.6)+tier+mastery:4+grade*2+2*tier+mastery*3;
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(count*27),3);
 const colors=[],indices=[];
 const palette=[pearl,accents[id],0xffe393,0xffffff].map(n=>new T.Color(n));
 for(let i=0;i<count;i++){
  const base=i*9;
  for(let j=0;j<9;j++){
   const c=palette[j===0?3:i%4];colors.push(c.r,c.g,c.b);
   if(j<8)indices.push(base,base+1+j,base+1+(j+1)%8)
  }
 }
 geo.setIndex(indices);geo.setAttribute('position',positions);geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const tint=geo.attributes.color,iridescent=!compact&&tier>=2;
 if(iridescent)tint.setUsage(T.DynamicDrawUsage);
 const field=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 // The software renderer also reads normals for unlit meshes.
 const normals=new T.BufferAttribute(new Float32Array(count*27),3);
 for(let i=0;i<normals.count;i++)normals.setZ(i,1);
 geo.setAttribute('normal',normals);
 positions.setUsage(T.DynamicDrawUsage);
 geo.boundingSphere=new T.Sphere(new T.Vector3(),.72);
 field.name='stardust';pet.add(field);
 const high=grade>=9,awakened=grade===10;
 let seal;
 if(high){
  seal=group(pet,0,id>=16?-.213:-.184,0);
  pet.evolutionSeal=seal;seal.userData.loose=true;
  seal.rotation.x=.13;
  ring(seal,0,0,0,.29,.005,glow(accents[id]),true,40);
  if(awakened)ring(seal,0,0,0,.358,.005,glow(gold),true,44);
  for(let i=0;i<(awakened?12:6);i++){
   const a=i*Math.PI/(awakened?6:3),r=awakened?.323:.29;
   ball(seal,r*Math.sin(a),0,r*Math.cos(a),.013,i%2?.02:.035,.013,glow(i%2?pearl:gold),6)
  }
  batch(seal,true)
 }
 // Two hearts rise from every companion that is being stroked.
 const hearts=sides.map(s=>{
  const heart=group(pet);
  for(const d of sides)ball(heart,.009*d,0,0,.0125,.0215,.012,0xff5480,10).rotation.z=-d*.62;
  ball(heart,-.012,.009,.011,.004,.004,.003,0xffffff,8);
  batch(heart);heart.visible=false;heart.userData.loose=true;return {heart,side:s}
 });
 return (t,hop,love,p=0)=>{
  for(const {heart,side} of hearts){
   heart.visible=love>.02;
   if(!heart.visible)continue;
   const late=side>0?.16:0,rise=Math.max(0,p-late);
   heart.position.set(side*(.125+.07*Math.sin(rise*7)*.4),.13+rise*(side>0?.24:.2),.17);
   heart.scale.setScalar(1.45*Math.min(1,love*2.2));heart.rotation.z=side*.24*Math.cos(p*9)
  }
  if(seal?.visible){
   seal.rotation.y=t*.67;
   seal.scale.setScalar(1+.036*Math.sin(t*2.1)+.15*love)
  }
  for(let i=0;i<count;i++){
   const a=i*2.39996+t*(.37+.032*grade+.027*mastery)*(id%2?1:-1);
   const flare=mastery?Math.max(0,Math.cos((t*1.56-id*.49)+i*.57))**10:0;
   const r=.246+.01*grade+hop*.041+love*.058+.006*mastery+.024*flare;
   const x=r*Math.cos(a),y=.044+r*(.79+.15*Math.sin(i*5))*Math.sin(a),z=.114+.18*Math.sin(a*3+i);
   const pulse=(.5+.5*Math.sin(t*(3.1+i%3)+i*4.5))**2;
   const size=(.013+.0023*grade+.02*hop+.009*mastery*flare)*(.32+1.24*pulse)*(i%3===0?1.22:.82);
   const base=i*9;
   positions.setXYZ(base,x,y,z+.001);
   const from=palette[i%3],to=palette[(i+1)%3];
   const phase=iridescent?.5+.5*Math.sin(t*1.4+i):0;
   for(let j=0;j<8;j++){
    if(iridescent){
     const mix=(j%2?.31:.72)*phase;
     tint.setXYZ(base+1+j,from.r+(to.r-from.r)*mix,from.g+(to.g-from.g)*mix,from.b+(to.b-from.b)*mix)
    }
    const b=j*Math.PI/4+t*(stat==='speed'?1.32:.83)+i;
    const span=size*(j%2?(stat==='food'?.44:.21):j%4?(stat==='speed'?.45:.85):1);
    positions.setXYZ(base+1+j,x+span*Math.cos(b),y+span*Math.sin(b),z)
   }
  }
  if(iridescent)tint.needsUpdate=true;
  positions.needsUpdate=true;
  geo.boundingBox=null
 }
}
