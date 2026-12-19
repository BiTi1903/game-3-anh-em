import * as T from './three.module.min.js?v=83454330927a';

// Appearance grade is level minus one. Grade 10 is a permanent awakening.
// Keep the original proportions at levels 1, 2, 6 and 9.
export const petGrowth=grade=>[0,1,1.2,1.45,1.7,2,2.33,2.65,3,3.16,3.3][grade]??0;
const accents=[0,0xff83af,0x4eddb0,0x91beff,0xff6591,0xffb549,0x6df2e2,0xaf92fa,0x79dfff,
 0x7adfff,0xff8134,0xffb52b,0x62eafa,0xff884d,0xff5473,0x97a6ff,0x65c59b,0x78cbfa,0xff824f,0xff97b4,0x3dddc1,0xef9b47];
const hues=[0,0xb54589,0x136358,0x5a63ae,0x8c1945,0xd46230,0x17778c,0x513b93,0xce3770,
 0x31548e,0xb12a21,0x954221,0x164980,0xab2539,0x76124a,0x493196,0x215742,0x274b78,0x9e2733,0x87528c,0x08577c,0x7b3931];
const sides=[-1,1],gold=0xffcc64,pearl=0xfff3d5;
const aquatic=[5,8,17,20],felines=[2,10,11],woodland=[3,4,16],dragons=[6,12,14];
const feathers=[1,13,15,19,21];
export function mantleName(id){
 if(aquatic.includes(id))return 'Vây ngọc trai';
 if(felines.includes(id))return 'Bờm nắng';
 if(woodland.includes(id))return 'Chồi hoa';
 if(dragons.includes(id))return 'Sừng rồng';
 if(feathers.includes(id))return 'Lông vũ';
 return id===9?'Giáp băng':'Đuôi tinh tú'
}
export function regalia(head,id,grade,{ball,group,bar,cyl,ring,glow}){
 if(!grade)return;
 const tint=accents[id],shade=hues[id],light=glow(pearl);
 const drop=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r*1.18,r,c,8);
 // A forehead stone and a scalloped collar, then a mantle appropriate to
 // the animal. All fixed ornaments are merged with their parent by the rig.
 const stone=group(head,0,.099,.133);
 stone.rotation.x=-.52;
 for(const [size,z,c] of [[.025,0,gold],[.018,.009,shade],[.011,.018,tint]]){
  ball(stone,0,0,z,size,size*1.39,.01,c,6)
 }
 if(grade>=2)for(let i=-3;i<=3;i++){
  const a=i*.34;
  drop(head,.151*Math.sin(a),-.113+.007*Math.abs(i),.154*Math.cos(a),i%2?.014:.019,i%2?gold:tint)
 }
 if(grade<3)return;
 for(const s of sides){
  const fan=group(head,s*.13,.008,-.045);
  const count=grade>=9?5:grade>=5?4:3;
  const reach=grade>=9?.285:grade>=5?.217:.15;
  if(dragons.includes(id)||woodland.includes(id)){
   const base=[0,.089,0],elbow=[s*.079,.184,-.027];
   const tip=[s*(.069+reach*.36),.19+reach*.52,-.081];
   bar(fan,base,elbow,.023,shade);bar(fan,elbow,tip,.015,gold);
   for(let j=0;j<count;j++){
    const x=s*(.075+j*.024),y=.161+j*.029;
    if(woodland.includes(id)){
     ball(fan,x,y,.012,.036,.069,.024,j%2?tint:0x65954d,9).rotation.z=-s*(j%2?.96:.28);
     if(j%2||grade>=7)for(let k=0;k<5;k++){
      const a=k*Math.PI*.4;
      drop(fan,x+.026*Math.sin(a),y+.026*Math.cos(a),.038,.018,k%2?pearl:tint)
     }
     drop(fan,x,y,.055,.012,gold)
    }else{
     cyl(fan,x,y,0,.001,.123,j%2?gold:tint,.032,6).rotation.z=-s*(.5+.17*j)
    }
   }
   drop(fan,...tip,.019,light)
  }else{
   for(let j=0;j<count;j++){
    const ray=group(fan);
    const fin=aquatic.includes(id),mane=felines.includes(id),plume=feathers.includes(id);
    ray.rotation.z=s*((mane?1.02:fin?.39:plume?1.17:1.36)-j*(mane?.41:fin?.245:.255));
    const size=reach*(1-j*.062);
    if(id===9)cyl(ray,s*.086,0,0,.002,size,gold,.046,6).rotation.z=-s*1.57;
    else{
     ball(ray,s*size*.53,0,-j*.009,size*.62,mane?.066:.046,.026,j%2?shade:tint,10);
     ball(ray,s*size*.73,0,.017-j*.009,size*.41,.026,.014,j%2?tint:pearl,9)
    }
    if(grade>=5)drop(ray,s*size*1.11,0,.005-j*.009,.014,j%2?light:gold)
   }
  }
  if(grade>=4){
   ring(head,s*.158,.025,.098,.039,.008,gold,false,12);
   bar(head,[s*.17,0,.108],[s*.193,-.068,.148],.004,gold);
   drop(head,s*.193,-.073,.148,.022,tint)
  }
  if(grade>=6)for(let i=0;i<3;i++){
   const leaf=ball(head,s*(.11+.029*i),-.111+.035*i,.074,.037,.092,.021,i===1?tint:shade,9);
   leaf.rotation.z=s*(.48+.2*i)
  }
  if(grade>=7){
   for(let i=0;i<5;i++)drop(head,s*(.029+i*.024),.091-.019*Math.sin(Math.PI*i/4),.137-i*.009,.009,i%2?gold:pearl)
  }
 }
}

// A single dynamic mesh for the entire field of four-point sparks. Vertices
// move in place, independently of the animal and without per-frame allocations.
export function stardust(pet,id,grade,{compact,group,ring,ball,batch,glow}){
 const count=compact?3+Math.floor(grade*.6):4+grade*2;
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
 const field=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 positions.setUsage(T.DynamicDrawUsage);
 geo.boundingSphere=new T.Sphere(new T.Vector3(),.72);
 pet.add(field);
 const high=grade>=9,awakened=grade===10;
 let seal;
 if(high){
  seal=group(pet,0,id>=16?-.213:-.184,0);
  seal.rotation.x=.13;
  ring(seal,0,0,0,.29,.005,glow(accents[id]),true,40);
  if(awakened)ring(seal,0,0,0,.358,.005,glow(gold),true,44);
  for(let i=0;i<(awakened?12:6);i++){
   const a=i*Math.PI/(awakened?6:3),r=awakened?.323:.29;
   ball(seal,r*Math.sin(a),0,r*Math.cos(a),.013,i%2?.02:.035,.013,glow(i%2?pearl:gold),6)
  }
  batch(seal,true)
 }
 return (t,hop,love)=>{
  if(seal)seal.rotation.y=t*.67;
  for(let i=0;i<count;i++){
   const a=i*2.39996+t*(.37+.032*grade),r=.246+.01*grade+hop*.041+love*.058;
   const x=r*Math.cos(a),y=.044+r*(.79+.15*Math.sin(i*5))*Math.sin(a),z=.084+.142*Math.sin(a*3+i);
   const pulse=(.5+.5*Math.sin(t*(3.1+i%3)+i*4.5))**2;
   const size=(.012+.002*grade+.02*hop)*(.22+1.21*pulse)*(i%3===0?1.22:.82);
   const base=i*9;
   positions.setXYZ(base,x,y,z+.001);
   for(let j=0;j<8;j++){
    const b=j*Math.PI/4+t*.83+i,span=size*(j%2?.22:j%4?.71:1);
    positions.setXYZ(base+1+j,x+span*Math.cos(b),y+span*Math.sin(b),z)
   }
  }
  positions.needsUpdate=true;
  geo.boundingBox=null
 }
}
