import {taper} from './skin.js?v=5379cd2130ac';
import {talent} from './pet-traits.js?v=5379cd2130ac';
import {petGrowth,regalia,stardust} from './pet-evolution.js?v=5379cd2130ac';
export {petGrowth};
import {islandPet,fin as swimFin} from './island-pets.js?v=5379cd2130ac';
import {guardian} from './guardians.js?v=5379cd2130ac';
// Dimensions are in the same units as the chef. The outer transform is owned
// by the scene, so petting and playing never displace the equipped companion.
import * as T from './three.module.min.js?v=5379cd2130ac';

const cream=0xfff7df,coral=0xff7890,gold=0xffb42c,ink=0x39203b,white=0xfffaff;
const coats=[0,cream,0xff9939,0xeff8ff,0xf74068,0xffca31,0x39d3c2,0x51489b,0xff72ae,0xa16257,0xff912e,0xffbc44,0x32c3d9,0xff563b,0xf64c6c,0x6f9eff];
const irises=[0,0xa35a59,0x15837a,0x576cd4,0xb94273,0x2680a4,0x068790,0xbc5cc9,0x38bdda,0x71bfff,0xff511f,0x5da638,0x2740be,0xf49b18,0xffbf39,0x6c3bba];
const sides=[-1,1];

export function petFrame(id,grade=0,tile=false){
 const stage=petGrowth(grade);
 // Half-width also encloses the caudal fin at full turn.
 if(id>=16)return [.071,.88+.094*stage];
 if(id>=12)return [.095,.755+.113*stage];
 if(id>=8)return [.07,(id===8?1.19:.742)+(id===8?.091:.097)*stage];
 return [.055,tile?.375:.54+.092*stage]
}
export function animatePet(root,now=performance.now()){
 root?.getObjectByName('pet')?.animate?.(now/1000)
}
export function petAction(root,action='pet'){
 return root?.getObjectByName('pet')?.react?.(action)??false
}

// A beveled four-point glint. Opaque geometry also works in the CPU renderer.
function star(color){
 const face=[],vertices=[];
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,r=i%2?.24:1;
  vertices.push(Math.cos(a)*r*.73,Math.sin(a)*r,0);
  face.push(8,i,(i+1)%8,9,(i+1)%8,i)
 }
 vertices.push(0,0,.24,0,0,-.24);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 geo.setIndex(face);geo.computeVertexNormals();
 return new T.Mesh(geo,color)
}

export function makePet(parent,id,kit,grade=0){
 const stage=petGrowth(grade);
 const {group,ball,bar,cyl,ring,glow,jewel,batch,mesh,silk}=kit;
 const pet=group(parent);
 pet.name='pet';
 if(id>=22&&id<=29)return islandPet(pet,id,grade,kit);
 if(id>=16&&id<=21)return guardian(pet,id,grade,kit);
 if(!coats[id])return pet;
 const mochi=id===1,cat=id===2,bunny=id===3,berry=id===4,fish=id===5,dragon=id===6,fox=id===7;
 const dolphin=id===8,mammoth=id===9,tiger=id===10,lion=id===11;
 const sky=id===12||id===14,phoenix=id===13||id===15;
 const {tier}=talent(id,Math.min(10,grade+1),grade===10);
 const coat=coats[id],accent=fox?0x9cbcff:dragon?0x147888:fish?0xf6811d:cat?0xc6581f:coral;
 const body=group(pet),eyes=group(body),happy=group(body),parts=[];
 const height=mochi?.14:.158;
 const orb=(p,x,y,z,r,c,n=8)=>ball(p,x,y,z,r,r,r,c,n);
 // All hinges are batched separately before the chef body is batched.
 function hinge(x,y,z,side,angle,speed,amount,axis='z'){
  const part=group(body,x,y,z);
  parts.push({part,axis,side,angle,speed,amount});
  return part
 }
 function blossom(x,y,z,scale){
  const b=group(body,x,y,z);b.scale.setScalar(scale);
  for(let k=0;k<5;k++){
   const a=k*Math.PI*.4;
   ball(b,.03*Math.sin(a),.03*Math.cos(a),0,.017,.026,.014,white,8).rotation.z=-a
  }
  orb(b,0,0,.016,.021,gold)
 }
 // Keep flat markings tangent to the face, even when viewed from the side.
 function mark(x,y,a,b,c,tilt=0){
  const z=.164*Math.sqrt(Math.max(0,1-(x/.186)**2-(y/height)**2));
  const spot=ball(body,x,y,z,a,b,.006,c,10);
  const normal=new T.Vector3(x/.186**2,y/height**2,z/.164**2).normalize();
  spot.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),normal);
  spot.rotateZ(tilt)
 }
 ball(body,0,0,0,.186,height,.164,kit.pelt(coat),24);
 let jaw,mane;
 if(sky||phoenix){
  const shade=[0x234997,0xb32a54,0x711a63,0x362684][id-12],tip=[0xb4ffff,0xffdb55,0xffb331,0xbbffff][id-12];
  if(id>=14){
   ring(body,0,.217,-.047,.167,.012,tip,true,20);
   for(let i=-2;i<=2;i++)cyl(body,i*.056,.158,-.074,.003,.149-.028*Math.abs(i),i%2?tip:shade,.049,5)
  }
  for(const s of sides){
   const wing=hinge(.133*s,.001,-.057,s,.32,sky?4.8:3.6,.44);
   if(sky){
    // A scalloped membrane, folded over the same shoulder joint as the spars.
    wing.scale.setScalar(.94+.036*stage);
    const shape=new T.Shape(),elbow=[s*.151,.129,.009];
    const tips=[[.41,.098],[.314,-.025],[.195,-.112],[.066,-.129]];
    shape.moveTo(0,0);
    shape.lineTo(elbow[0],elbow[1]);
    shape.quadraticCurveTo(s*.278,.19,s*.41,.098);
    for(let i=1;i<tips.length;i++){
     const [x,y]=tips[i],[px,py]=tips[i-1];
     shape.quadraticCurveTo(s*((x+px)/2-.061),(y+py)/2+.078,s*x,y)
    }
    shape.closePath();
    mesh(wing,new T.ExtrudeGeometry(shape,{depth:.014,bevelEnabled:false,curveSegments:5}),coat,0,0,-.007);
    bar(wing,[0,0,0],elbow,.016,shade);
    for(const [x,y] of tips){
     bar(wing,elbow,[x*s,y,.01],.009,shade);
     orb(wing,x*s,y,.011,.012,tip)
    }
    cyl(wing,s*.154,.177,0,.001,.104,gold,.026,7).rotation.z=-.24*s;
    ball(wing,s*.145,.128,.018,.034,.049,.018,silk(tip),12);
    const horn=group(body,s*.092,.12,-.011);horn.rotation.z=-s*.42;
    cyl(horn,0,.061,0,.012,.172,gold,.047,7);
    cyl(horn,-s*.031,.08,0,.002,.082,tip,.023,6).rotation.z=s*.81;
    ball(body,.036*s,-.042,.168,.057,.034,.044,cream,12);
    orb(body,s*.028,-.027,.205,.008,ink);
    const whisker=[[s*.073,-.048,.188],[s*.141,-.081,.198],[s*.211,-.072,.197],[s*.239,-.039,.18]];
    for(let k=1;k<whisker.length;k++)bar(body,whisker[k-1],whisker[k],.006-k*.001,gold)
   }else{
    // Long primary feathers with a lighter, tapered inner fan.
    for(let j=0;j<5;j++){
     const feather=group(wing);
     feather.rotation.z=s*(.49-j*.23);
     const length=.215-j*.021+stage*.009;
     ball(feather,s*length,0,0,length,.049,.023,j===0?silk(shade):j%2?coat:shade,12);
     ball(feather,s*length*.85,.006,.018,length*.78,.034,.015,j%2?cream:tip,10);
     bar(feather,[0,0,.034],[s*length*1.62,0,.032],.003,gold);
     ball(feather,s*length*1.55,0,.033,.02,.012,.006,coat,8)
    }
    ball(body,s*.043,.17,-.003,.033,.102,.024,tip,10).rotation.z=-s*.54;
    mark(s*.106,.061,.021,.04,gold,-s*.65)
   }
  }
  if(sky){
   const tail=hinge(0,-.058,-.096,1,-.34,2.8,.48,'y');
   taper(tail,Array.from({length:12},(_,j)=>{
    const i=j*8/11,x=.15*Math.sin(i*.52),y=-.069*Math.sin(i*.62),z=-i*.049,r=.093-i*.007;
    if(j%2===0)cyl(tail,x,y+.081-i*.005,z,.002,.072,tip,.027,5);
    return [x,y,z,r,r,coat]
   }),kit.compact?9:18)
  }else{
   cyl(body,0,-.031,.182,.001,.073,gold,.034,5).rotation.x=1.87;
   ball(body,0,.189,-.024,.036,.119,.033,shade,10);
   for(let i=-2;i<=2;i++){
    const tail=hinge(i*.034,-.085,-.103,1,i*.41,2.7+i*.13,.117);
    tail.rotation.x=.64;
    ball(tail,0,-.172,0,.046,.217,.026,i===0?silk(coat):i%2?shade:coat,10);
    ball(tail,0,-.244,.018,.032,.115,.018,tip,8)
   }
  }
  mark(0,.081,.021,.035,tip)
 }
 if(dolphin){
  // Tapered body and a hinged horizontal fluke. The nose follows the head.
  const tail=hinge(0,.004,-.076,1,.16,3.1,.2,'x');
  taper(body,[[0,0,.021,.177,.149,coat],[0,.004,-.046,.173,.151,coat,tail,.03],
   [.004,.005,-.098,.158,.134,coat,tail,.29],[.011,.008,-.151,.139,.119,coat,tail,.57],
   [.022,.017,-.209,.109,.098,coat,tail,.83],[.034,.022,-.267,.083,.069,coat,tail],
   [.047,.031,-.31,.061,.051,coat,tail],[.061,.042,-.357,.045,.033,coat,tail],
   [.074,.065,-.408,.042,.026,coat,tail]],kit.compact?12:24);
  ball(tail,0,.132,-.105,.022,.112,.052,0xe64b97).rotation.x=-.63;
  for(const s of sides){
   const fluke=swimFin(group(tail,.074,.061,-.332),kit,s,.162,.09,0xff5799,0xffd4dc);
   fluke.rotation.x=-1.28;
   const fin=hinge(s*.15,-.056,.014,s,-.54,3.2,.24);
   fin.scale.setScalar(1+tier*.17);
   swimFin(fin,kit,s,.184,.102,0xea4c9f,0xffacc8).rotation.set(-.54,s*.45,0);
   mark(s*.113,.079,.013,.008,white)
  }
  ball(body,0,-.064,.191,.081,.033,.115,cream);
  ball(body,0,-.055,.198,.079,.021,.112,ink);
  ball(body,0,-.037,.191,.087,.04,.125,coat,18);
  ball(body,-.031,-.009,.255,.023,.006,.016,white);
  blossom(-.12,.115,.071,1.12)
 }
 if(mammoth){
  for(const s of sides){
   const ear=hinge(s*.135,.027,0,s,-.33,2.4,.16);
   ball(ear,s*.057,0,0,.094,.124,.054,coat);
   ball(ear,s*.064,0,.027,.07,.091,.035,0xf59c91);
   let tip=[s*.066,-.062,.112];
   for(let i=1;i<=8;i++){
    const a=i*(.28+.037*tier),next=[s*(.066+(.057+.02*tier)*Math.sin(a)),.028-.1*Math.cos(a-.62),.112+(.112+.023*tier)*Math.sin(.79*a)];
    bar(body,tip,next,.028-.0027*i,tier&&i>5?0x96e6ff:cream);tip=next
   }
  }
  for(let j=-3;j<=3;j++)ball(body,j*.042,.127-j*j*.004,.063,.047,.066,.052,j%2?0x673341:0x864331).rotation.z=-j*.12;
  const trunk=hinge(0,-.016,.149,1,.06,2.7,.26);
  taper(body,Array.from({length:13},(_,i)=>{
   const a=i*.194,r=.047-i*.0014;
   return [0,-.016-.148*Math.sin(a),.149+.076*(1-Math.cos(a)),r,r,i%4?coat:0x8e4d47,trunk,Math.min(1,i*.25)]
  }),kit.compact?10:18);
  for(const s of sides)orb(trunk,.013*s,-.101,.149,.009,ink)
 }
 if(tiger||lion){
  if(lion)mane=hinge(0,0,0,1,0,2.7,.069);
  if(lion)for(let i=0;i<18;i++){
   const a=i*Math.PI/9;
   ball(mane,.187*Math.sin(a),.173*Math.cos(a),-.016,.073,i%2?.129:.101,.09,i%2?0xbc4c23:0xe97823,12).rotation.z=-a;
   ball(mane,.18*Math.sin(a),.16*Math.cos(a),.049,.041,.08,.043,i%2?0xff8c21:0xe55719,10).rotation.z=-a
  }
  if(tiger)for(let j=-1;j<=1;j++)mark(j*.047,.113,.012,j?.03:.048,ink,j*.3);
  jaw=group(body,0,-.052,.148);
  ball(jaw,0,-.027,0,.058,.041,.023,ink);
  ball(jaw,0,-.045,.014,.034,.017,.012,0xff617a);
  for(const s of sides){
   const ear=hinge(s*.128,.113,0,s,-.43,3,.08);
   orb(ear,0,0,0,.064,tiger?ink:coat,12);orb(ear,0,0,.027,.041,coral);
   ball(body,.036*s,-.043,.154,.046,.029,.025,cream);
   cyl(body,.039*s,-.073,.173,.014,tiger?.069+tier*.016:.031,white,.001,8);
   for(const d of sides)bar(body,[s*.05,-.047,.166],[s*.137,-.047+d*.021,.166],.0025,ink);
   if(tiger){
    ball(body,s*.068,.053,.161,.057,.013,.01,ink).rotation.z=s*.42;
    for(let j=-1;j<=1;j++)mark(.153*s,.016+j*.035,.028,.009,ink,s*.19)
   }
  }
  ball(body,0,-.022,.18,.026,.017,.014,ink);
  const tail=hinge(.145,-.083,-.084,1,-.63,2,.29);
  taper(tail,Array.from({length:10},(_,i)=>{
   const r=i===9&&lion?.044:.022;
   return [.057*Math.sin(i*.45),.021*i,-.04,r,r,i===9||tiger&&i%4<2?ink:coat]
  }))
 }
 if(fish||dragon||fox||berry||dolphin){
  const a=berry?0:1.88;
  const geo=new T.SphereGeometry(1,32,10,0,2*Math.PI,a,berry?.893:Math.PI-a);
  if(berry)geo.rotateX(Math.PI/2);
  mesh(body,geo,berry?0xffc9bf:cream,0,0,0).scale.set(.188,.16,.166)
 }
 if(mochi){
  const halo=hinge(0,.218,0,1,-.19,1.7,.09);
  halo.rotation.x=.28;
  ring(halo,0,0,0,.107,.013,gold,true,24);
  orb(halo,.1,0,.008,.019,0xffee97);
  blossom(-.099,.105,.087,.86)
 }
 if(cat){
  for(let j=-1;j<=1;j++)mark(j*.043,.129,.013,j?.032:.042,accent,j*.25)
  const tail=hinge(.113,-.105,-.07,1,-.18,2,.17);
  taper(tail,Array.from({length:12},(_,i)=>{
   const t=i/11,r=.025+t*.009;
   return [.096*Math.sin(Math.PI*t*.79),.168*t,-.024,r,r,i>8?cream:i%4<2?coat:accent]
  }))
 }
 if(bunny){
  orb(body,0,-.088,-.15,.066,white,14);
  const bow=group(body,-.076,.126,.082);bow.rotation.z=.38;
  for(const s of sides)ball(bow,s*.032,0,0,.034,.026,.018,0x52aee4,10).rotation.z=s*.27;
  jewel(bow,0,0,.018,.019,6,[],false)
 }
 if(berry){
  for(let j=-2;j<=2;j++){
   const leaf=group(body,0,.132,0);
   leaf.rotation.z=j*.59;
   ball(leaf,0,.055,0,.032,.068,.025,j%2?0x2bb465:0x68ce44,10)
  }
  blossom(.079,.133,.069,.87);
  for(let i=0;i<5;i++){
   const x=(i-2)*.048;
   mark(x,.13-2*x*x,.006,.012,0xffde71,-x*3)
  }
 }
 if(fish){
  for(let j=0;j<10;j++){
   const a=(j-4.5)*.34;
   const tip=group(body,.175*Math.sin(a),.15*Math.cos(a),-.012);
   tip.rotation.z=-a;
   cyl(tip,0,.014,0,.004,.057,accent,.023,7)
  }
  for(const s of sides)ball(body,s*.054,.009,-.189,.052,.087,.038,accent,10).rotation.y=s*.63
 }
 if(dragon){
  for(let j=0;j<5;j++){
   const a=j*.44;
   ball(body,0,.153*Math.cos(a),-.154*Math.sin(a),.037,.048,.044,accent,10)
  }
  const tail=hinge(0,-.097,-.081,1,-.13,2.3,.45,'y');
  taper(tail,Array.from({length:9},(_,j)=>{
   const t=j/8,r=.064-.039*t;
   return [.079*t*t,-.045*Math.sin(t*Math.PI),-.162*t,r,r,j===8?gold:coat]
  }))
 }
 if(fox){
  const tiara=star(glow(0xffed87));body.add(tiara);
  tiara.scale.setScalar(.036+.008*tier);tiara.position.set(0,.102,.129);tiara.rotation.x=-.69;
  for(let j=-1;j<=1;j++){
   const tail=hinge(.046*j,-.098,-.108,1,-j*.94,1.9,.13);
   tail.rotation.x=-.62;
   ball(tail,0,.104,0,.068,.145,.06,0x8873d2,12);
   ball(tail,0,.211,0,.05,.08,.044,0xc8cdff,10)
  }
 }
 for(const s of sides){
  if(cat||fox){
   const ear=hinge(s*.096,.091,-.005,s,-.3,3,.067);
   const length=fox?.18:.15+tier*.014;
   cyl(ear,0,.063,0,.009,length,coat,.086,4).rotation.y=Math.PI/4;
   cyl(ear,0,.074,.031,.004,length*.7,fox?0xcab4ff:0xff9979,.055,4).rotation.y=Math.PI/4;
   orb(ear,0,.063+length/2,0,.01,fox?gold:coat);
   ball(body,s*.038,-.047,.153,.05,.034,.018,cream);
   for(const d of [-1,1]){
    if(cat){
     bar(body,[s*.14,-.023,.116],[s*.209,-.026+d*.021,.115],.004,ink);
     mark(s*.155,.045+d*.019,.023,.009,accent,-s*.23)
    }else{
     ball(body,s*.146,-.05+d*.022,.06,.068,.023,.035,0xc8cdff,10).rotation.z=s*(.39+d*.14);
     mark(s*(.123+d*.011),.072-d*.009,.006,.006,gold)
    }
   }
  }
  if(bunny){
   const ear=hinge(s*.073,.102,-.008,s,-.21,2,.06);
   ball(ear,0,.087,0,.052,.121,.044,coat,16);
   ball(ear,0,.097,.026,.03,.092,.022,0xffacbd,12)
  }
  if(dragon){
   const horn=hinge(s*.088,.116,0,s,-.29,2.2,.04);
   bar(horn,[0,0,0],[0,.097,0],.021,gold);
   orb(horn,0,.096,0,.021,gold);
   bar(horn,[0,.037,0],[s*.041,.063,0],.014,gold);
   orb(horn,s*.041,.063,0,.014,gold);
   for(let j=0;j<3;j++){
    ball(body,s*.164,.027+j*.034,-.013,.076,.023,.035,j===1?0x91efe5:accent,10).rotation.z=s*(.2+j*.29)
   }
  }
  if(berry||dragon||mochi){
   const wing=hinge(s*.124,0,-.058,s,-.1,mochi?4:7,.42,'y');
   for(let j=0;j<3;j++){
    const feather=group(wing);
    feather.rotation.z=s*(.77-j*.56);
    const r=(berry?.106-j*.015:dragon?.098-j*.01:.083-j*.016)+.009*tier;
    ball(feather,s*r,.006,0,r,.037,.026,mochi?0xffbacd:berry?0x91e9ff:0x168db7,10);
    ball(feather,s*r,.006,.013,r*.83,.027,.019,dragon?0x5edcca:white,10)
   }
  }
  if(fish){
   const fin=hinge(s*.15,-.041,.016,s,-.3,7,.25);
   swimFin(fin,kit,s,.126,.104,accent,0xffda5b);
   for(let j=0;j<3;j++)mark(s*(.119-j*.021),.061+j*.017,.011,.011,accent)
  }else if(!dolphin){
   const paw=hinge(s*.084,-.117,.044,s,.26,3.1,.12);
   ball(paw,0,-.023,0,.05,.045,.054,cat||fox?cream:coat);
   ball(paw,0,-.031,.047,.022,.014,.008,dragon?accent:coral,8)
  }

  // Each glossy eye has a dark rim, iris, pupil and two reflected lights.
  const eye=group(eyes,s*.069,.012,.151);
  eye.rotation.y=s*.34;
  ball(eye,0,0,0,.034,.044,.015,ink,16);
  ball(eye,0,-.006,.006,.029,.035,.011,irises[id],14);
  ball(eye,0,.004,.011,.021,.031,.009,ink);
  orb(eye,-.01,.02,.018,.011,white,10);orb(eye,.013,-.014,.017,.005,white);
  const lid=group(happy,s*.069,.008,.154);
  lid.rotation.y=s*.34;
  for(const d of sides)ball(lid,d*.014,0,.005,.022,.006,.005,ink,10).rotation.z=-d*.43;
  const blush=group(body,s*.112,-.026,.128);
  blush.rotation.y=s*.59;
  ball(blush,0,0,0,.029,.014,.008,fox?0xff9ec4:coral,10);
  for(const d of sides)orb(blush,d*.008,.003,.008,.003,cream)
 }
 if(fish)ring(body,0,-.034,.162,.02,.01,0xeb6228,false,16);
 else if(cat||bunny||fox){
  orb(body,0,-.032,cat||fox?.171:.163,.011,cat||fox?ink:coral);
  for(const s of sides)ball(body,.012*s,-.045,cat||fox?.172:.159,.015,.004,.004,ink,8).rotation.z=s*.22
 }else if(id<8){
  ball(body,0,-.034,.161,.022,.016,.009,ink);
  ball(body,0,-.041,.166,.014,.008,.005,coral,8)
 }
 if(!fish&&!dolphin&&!mammoth){
  const ribbon=fox?0x8873d2:berry?0x1eaa64:bunny?0x52aee4:dragon?0x147888:cat?0x1aa495:0xff8cae;
  ball(body,0,-.122,.006,.128,.036,.115,ribbon,16);
  jewel(body,0,-.128,.126,.025,[0,2,5,6,2,0,1,3,5,1,2,4,1,5,2,1][id],[],false)
 }
 pet.scale.setScalar((dolphin?2.26:mammoth?1.82:tiger?1.68:lion?1.53:1)+.165*stage);
 regalia(body,id,grade,kit);
 for(const {part} of parts)batch(part);
 batch(body,true);
 batch(eyes);batch(happy);batch(body);
 const sparkle=stardust(pet,id,grade,kit);
 const hearts=sides.map(s=>{
  const heart=group(pet);
  for(const d of sides)ball(heart,.009*d,0,0,.012,.022,.013,0xff407d,10).rotation.z=-d*.61;
  orb(heart,-.012,.008,.011,.004,white);
  batch(heart);return heart
 });
 let action='',start=0;
 pet.animated=true;
 pet.react=kind=>{
  if(!['pet','play'].includes(kind))return false;
  start=performance.now()/1000;action=kind;return true
 };
 pet.animate=t=>{
  const progress=Math.max(0,Math.min(1,(t-start)/1.35));
  if(progress===1)action='';
  const playing=action==='play',loving=action==='pet';
  const pulse=Math.sin(Math.PI*progress),hop=playing?pulse:0,love=loving?pulse:0;
  const breath=Math.sin(t*(2.4+id*.12)+id);
  body.position.y=.014*breath+(.075+.018*stage)*hop-.017*love;
  body.rotation.z=.042*Math.sin(t*1.88)+love*.23+.16*hop;
  body.rotation.y=playing?Math.PI*2*progress*progress*(3-2*progress):0;
  const roar=jaw&&!loving?Math.max(hop,Math.max(0,Math.sin(t*1.18))**12):0;
  if(mane)mane.scale.setScalar(1+.038*breath+.16*roar);
  if(tiger){body.position.z=hop*.18;body.position.y+=hop*.06}
  if(jaw)jaw.position.y=-.039-roar*.037;
  body.rotation.x=love*.14*Math.sin(progress*10)-.156*roar+(dolphin?.1*breath:0);
  if(sky||phoenix){
   body.position.y+=.047+.056*Math.sin(t*3);
   body.rotation.x+=.12*Math.cos(t*3);
   body.rotation.z+=(phoenix?.21:.097)*Math.sin(t*2.1);
   if(!playing)body.rotation.y=sky?.49*Math.sin(t*1.56):.72*Math.sin(t*2.1)
  }
  if(dolphin){
   if(!playing)body.rotation.y=-.65+.22*breath;
   const leap=playing?hop:Math.max(0,Math.sin(t*1.45))**6;
   body.position.y+=leap*.11;
   body.rotation.x-=leap*.68*Math.cos(playing?progress*Math.PI:t*1.45)
  }
  const squash=.018*breath-.09*love+.04*hop;
  body.scale.set(1-squash*.55,1+squash,1-squash*.55);
  eyes.visible=!(love>.28||(t+id*.31)%3.7<.106);
  happy.visible=!eyes.visible;
  for(const {part,axis,side,angle,speed,amount} of parts){
   if(sky&&axis==='z')part.rotation.y=side*(.28+.24*Math.cos(t*4.8));
   part.rotation[axis]=side*(angle+amount*(1+hop)*Math.sin(t*speed+hop*6+love*4))
  }
  sparkle(t,hop,love);
  for(const [i,h] of hearts.entries()){
   h.visible=loving;
   if(loving){
    h.position.set((i?1:-1)*(.1+.107*progress),.098+progress*(.18+i*.065),.189);
    h.scale.setScalar(love*(1.4+.3*i));h.rotation.z=(i?1:-1)*.27
   }
  }
 };
 pet.animate(0);return pet
}

// Cycle through a shuffled bag per companion. The next bag cannot start on
// the last line from the previous one.
const chatter=[
 'Hôm nay mình đi đâu nhỉ?|Chụp chung một tấm nha!|Cho mình theo với!|Mình cổ vũ cậu giỏi lắm!|Thơm quá, cậu vừa vào bếp à?|Đố cậu bắt được mình đó!|Mình thích bộ đồ này ghê.|Có cậu ở đây vui hẳn!|Tớ thấy một đám mây hình bánh kem!|Ghép đội với bạn bè đi!|Uống ngụm nước rồi chơi tiếp nhé.|Cậu thấy tớ tạo dáng chưa?|Đến giờ phiêu lưu rồi!|Nghỉ một xíu cùng tớ nha.|Cậu cười lên xinh lắm!|Kể mình nghe chuyện hôm nay đi.|À, có sao băng kìa!|Đội mình tên gì bây giờ?|Sẵn sàng chưa, đội trưởng?|Đi tìm kho báu thôi!|Lại đây ôm một cái nào!|Hôm nay mình thử món mới nhé?',
 'Mochi mềm như mây!|Đừng nhầm mình với bánh nha.|Chạm nhẹ thôi, mình nhột!|Nảy lên nào, boing!',
 'Meo! Cá của mình đâu rồi?|Gãi cằm cho tớ đi.|Chiếc hộp kia vừa in đấy.|Meo meo, nghe tớ hát nè!',
 'Tai tớ nghe thấy tiếng cà rốt!|Thi nhảy với tớ không?|Tớ nhảy qua vũng nước được đó!|Lông trắng như tuyết luôn!',
 'Tặng cậu một trái dâu!|Bụi tiên dâu, bay lên!|Mình làm trà dâu nha?|Tóc tớ thơm mùi mứt đó.',
 'Phùng má thi với mình đi!|Bơi chậm thôi, đợi tớ!|Bụp! Thêm một bong bóng.|Gai của tớ mềm lắm.',
 'Tớ thổi được cả mây đó!|Để mình làm mát ly trà nha.|Rồng nhỏ sẵn sàng cất cánh!|Tớ giấu một viên băng sau lưng.',
 'Đếm đuôi tớ thử xem!|Sao nào sáng nhất nhỉ?|Tớ giấu trăng trong đuôi nè!|Đêm nay mình đi ngắm sao nhé.',
 'Chíu chíu! Bơi ra khơi nào!|Cả biển hồng lên khi mình nhảy!|Tớ phun cầu vồng cho cậu xem.|Lên lưng tớ, mình lướt sóng!|Vẫy đuôi một cái là mưa luôn!|Ai gọi cục kẹo hồng khổng lồ đó?|Có tiếng cá con gọi mình kìa!|Sóng này vừa đủ để nhào lộn!',
 'Vòi dài gắp topping siêu chuẩn!|Tớ nhớ mọi lần mình gặp nhau.|Một bước của mình bằng mấy bước cậu?|Băng tan rồi, đi chơi thôi!|Ngà của tớ sáng chưa nè?|Tớ ủ ấm cho cả đội nhé!|Bông tuyết vừa đậu lên vòi tớ.|Ôm lấy vòi tớ này!',
 'Grừừ! Ai dám trêu bạn tớ?|Để tớ đi trước mở đường!|Tớ gầm giỏi hơn mèo cam mà!|Nanh bén nhưng ôm rất êm.|Rón rén nào, mình đang phục kích.|Suỵt! Nghe tiếng chân không?|Gừ… bụng tớ kêu đó.|Cậu đếm hết sọc của tớ chưa?',
 'Bờm hôm nay vào nếp ghê!|Gầm một tiếng chào bình minh!|Cậu là vua của đội mình.|Đón nắng trên đồi với tớ nhé!|Bờm này làm gối êm lắm.|Tớ gác cửa, cậu cứ yên tâm!|Gió ơi, đừng làm rối bờm tớ!|Một tiếng gầm vang khắp đảo!',
 'Bám chắc nhé, mình cất cánh!|Mây hôm nay mát quá!|Rồng tưới cây bằng mưa nhé?|Mình bay vòng qua vườn nào!',
 'Tớ múa một vòng nhé!|Đuôi tớ màu hoàng hôn.|Hoa trong vườn nở rồi kìa!|Một điệu múa gọi nắng!',
 'Tớ sưởi ấm vườn nhé!|Tớ ngửi thấy mùi bánh cà rốt.|Mình tìm ngọc trên mây nào!|Cánh rực sáng khi cậu ở bên.',
 'Một bông tuyết tặng cậu!|Trượt trên mây nào!|Ai muốn kem cực quang không?|Ngắm vườn từ trên cao cùng tớ nhé!'
,...[
 'Đến rừng sương nào!|Cành non nhú trên sừng tớ.|Nghe tiếng lá chưa?|Tớ thích ăn táo.',
 'Lên đảo trên lưng tớ nhé!|Cả khu rừng cùng đi.|Mây mềm quá!|Nghe tiếng sóng kìa.',
 'Đếm đủ chín đuôi chưa?|Mình đi hái đào nhé.|Cậu thích đuôi nào nhất?|Đuôi tớ giữ ấm giỏi lắm.',
 'Bình minh rồi, đi thôi!|Chạy đua với gió nhé?|Lông vũ mềm như nhung.|Cậu có cà rốt không?',
 'Xuống thủy cung chơi nhé!|Biển xanh vẫy gọi.|Tớ vừa thấy san hô.|Bơi cùng tớ nào!',
 'Vút lên cao nào!|Tớ canh vườn cho cậu.|Có kho báu trên đỉnh núi!|Đôi cánh này chở được cả hai.',
 'Măng non thơm quá!|Tớ giữ cây tre này cho cậu nhé.|Ngủ trưa dưới bóng tre nào!|Cậu nghe lá reo không?',
 'Bảy sắc cầu vồng đây!|Tớ vừa ghé vườn hoa.|Có nắng là cánh tớ sáng lên!|Cho tớ đậu trên vai nhé?',
 'Tớ mang cả rạn san hô đi chơi!|Đi chậm để ngắm cá nào.|Ngọc trai trên mai tớ đấy.|Biển hôm nay trong veo!',
 'Má hồng vì hoa nở đấy!|Cậu bắt bong bóng với tớ nhé?|Tớ cười cả lúc ngủ.|Bơi giữa cánh đào nào!',
 'Đuôi tớ làm khăn choàng được đấy!|Một chiếc lá đỏ dành cho cậu.|Leo cây với tớ nhé!|Táo trên cành chín rồi.',
 'Đợi tớ xòe đuôi nhé!|Nắng óng như vàng.|Một điệu múa cho cậu!|Đếm giúp tớ mấy mắt ngọc nào!',
 'Cú thức để ngắm trăng.|Trăng tròn như mắt tớ!|Thư từ ngân hà đến đây!|Chúc cậu mơ thật đẹp.',
 'Lên lưng tớ ngắm sao nhé!|Mình lướt giữa các vì sao.|Cậu có thấy sao chổi không?|Cùng ước một điều nào!'
]].map(lines=>lines.split('|'));
const bags=new Map();
export function petLine(id){
 if(!id||!chatter[id])return '';
 let bag=bags.get(id);
 if(!bag?.lines.length){
  const lines=[...chatter[id],...chatter[0]];
  for(let i=lines.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [lines[i],lines[j]]=[lines[j],lines[i]]
  }
  if(lines.at(-1)===bag?.last)lines.unshift(lines.pop());
  bag={lines};bags.set(id,bag)
 }
 bag.last=bag.lines.pop();return bag.last
}
