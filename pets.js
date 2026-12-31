import {prismPet,prismScale} from './pet-prism.js?v=163d41939a02';
import {dragonModel} from './dragon.js?v=163d41939a02';
import {taper} from './skin.js?v=163d41939a02';
import {tube,smile,blush,whiskers,gaze} from './pet-look.js?v=163d41939a02';
import {temper,stretch,flick} from './pet-motion.js?v=163d41939a02';
import {talent,petGrade} from './pet-traits.js?v=163d41939a02';
import {petGrowth,regalia,stardust} from './pet-evolution.js?v=163d41939a02';
export {petGrowth};
import {islandPet,fin as swimFin} from './island-pets.js?v=163d41939a02';
import {guardian} from './guardians.js?v=163d41939a02';
// Dimensions are in the same units as the chef. The outer transform is owned
// by the scene, so petting and playing never displace the equipped companion.
import * as T from './three.module.min.js?v=163d41939a02';

const cream=0xfff7df,coral=0xff7890,gold=0xffb42c,ink=0x39203b,white=0xfffaff;
const coats=[0,cream,0xff9939,0xeff8ff,0xf74068,0xffca31,0x39d3c2,0x51489b,0xff72ae,0xa16257,0xff912e,0xffbc44,0x32c3d9,0xff563b,0xf64c6c,0x6f9eff];
const irises=[0,0xa35a59,0x15837a,0x576cd4,0xb94273,0x2680a4,0x068790,0xbc5cc9,0x38bdda,0x71bfff,0xff511f,0x5da638,0x2740be,0xf49b18,0xffbf39,0x6c3bba];
const sides=[-1,1];

// Middle and half-height of the picture for the highest rank, and how both
// grow. Tight, so these companions look larger than the others on their stage.
const prismFrames={
 21:[.35,.045,.84,.13],29:[.15,.027,1.07,.207],30:[.34,.009,.74,.145],31:[.24,.015,.91,.088],32:[.36,.003,.75,.142],
 33:[.19,.036,1.01,.11],34:[.29,.014,.71,.145],35:[.28,.009,.62,.128],36:[.36,.039,.9,.185],
 37:[.420,.049,1.050,.165],38:[.600,.069,1.038,.209],39:[.246,-.002,.864,.080],40:[.378,.016,.936,.089],41:[.222,.013,.684,.115],42:[.204,.005,.978,.095]
};
export function petFrame(id,grade=0,tile=false){
 const stage=petGrowth(grade),wide=prismFrames[id];
 if(wide)return [wide[0]+wide[1]*stage,wide[2]+wide[3]*stage].map(v=>v*prismScale/1.2);
 // Half-width also encloses the caudal fin at full turn.
 if(id>=16)return [.071,.88+.094*stage];
 if(id>=12)return [.095,.755+.113*stage];
 if(id>=8)return [.07,(id===8?1.19:.742)+(id===8?.091:.097)*stage];
 return [.055,tile?.375:.54+.092*stage]
}
// The animal itself, without drifting sparks, hearts or the awakening rings.
export function petBounds(root){
 const box=new T.Box3(),part=new T.Box3(),seal=root.evolutionSeal;
 root.updateWorldMatrix(true,true);
 root.traverseVisible(m=>{
  if(!m.isMesh||m.name==='stardust'||seal&&m.parent===seal)return;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  box.union(part.copy(m.geometry.boundingBox).applyMatrix4(m.matrixWorld))
 });
 return box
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
 if(petGrade(id)===4)return prismPet(pet,id,grade,kit);
 if([6,12,14,20].includes(id))return dragonModel(pet,id,grade,kit);
 if(id>=22&&id<=28)return islandPet(pet,id,grade,kit);
 if(id>=16&&id<=19)return guardian(pet,id,grade,kit);
 if(!coats[id])return pet;
 const mochi=id===1,cat=id===2,bunny=id===3,berry=id===4,fish=id===5,fox=id===7;
 const dolphin=id===8,mammoth=id===9,tiger=id===10,lion=id===11;
 const phoenix=id===13||id===15;
 const {tier}=talent(id,Math.min(10,grade+1),grade===10);
 const coat=coats[id],accent=fox?0x9cbcff:fish?0xf6811d:cat?0xc6581f:coral;
 const body=group(pet),parts=[];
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
 kit.carve(body,'petFace',kit.pelt(coat)).scale.set(tiger||lion?.198:.186,height,.164);
 let jaw,mane;
 const streamers=[];
 if(phoenix){
  const shade=[0x234997,0xb32a54,0x711a63,0x362684][id-12],tip=[0xb4ffff,0xffdb55,0xffb331,0xbbffff][id-12];
  if(id>=14){
   ring(body,0,.217,-.047,.167,.012,tip,true,20);
   for(let i=-2;i<=2;i++)cyl(body,i*.056,.158,-.074,.003,.149-.028*Math.abs(i),i%2?tip:shade,.049,5)
  }
  for(const s of sides){
   const wing=hinge(.133*s,.001,-.057,s,.32,3.6,.44);
    if(tier>=2)for(let j=0;j<tier;j++){
     const streamer=kit.carve(wing,'quill',j===1?tip:shade,.139*s,.038,-.033);
     streamer.rotation.z=-s*(.74+j*.27);
     streamer.scale.set(.186,.278+.048*tier-.041*j,.26)
    }
    // Long primary feathers with a lighter, tapered inner fan.
    for(let j=0;j<5;j++){
     const feather=group(wing);
     feather.rotation.z=s*(.49-j*.23);
     const length=.215-j*.021+stage*.009;
     const plume=kit.carve(feather,'quill',j===0?silk(shade):j%2?coat:shade);
     plume.rotation.z=-s*Math.PI/2;plume.scale.set(s*.237,length*2,.33);
     ball(feather,s*length*.85,.006,.018,length*.78,.034,.015,j%2?cream:tip,10);
     bar(feather,[0,0,.034],[s*length*1.62,0,.032],.003,gold);
     ball(feather,s*length*1.55,0,.033,.02,.012,.006,coat,8)
    }
    ball(body,s*.043,.17,-.003,.033,.102,.024,tip,10).rotation.z=-s*.54;
    mark(s*.106,.061,.021,.04,gold,-s*.65)
  }
   cyl(body,0,-.031,.182,.001,.073,gold,.034,5).rotation.x=1.87;
   ball(body,0,.189,-.024,.036,.119,.033,shade,10);
   for(let i=-2;i<=2;i++){
    const tail=hinge(i*.034,-.085,-.103,1,i*.41,2.7+i*.13,.117);
    streamers.push(tail);
    tail.rotation.x=.64;
    tail.scale.y=1+.092*tier;
    if(tier){
     ball(tail,0,-.306,.038,.031,.061,.016,shade,9);
     ball(tail,0,-.317,.047,.019,.033,.014,tier===3?kit.glow(tip):tip,8)
    }
    kit.carve(tail,'quill',i===0?silk(coat):i%2?shade:coat).scale.set(.315,-.437,.49);
    ball(tail,0,-.244,.018,.032,.115,.018,tip,8)
   }
  mark(0,.081,.021,.035,tip)
 }
 if(dolphin){
  // Tapered body and a hinged horizontal fluke. The nose follows the head.
  const tail=hinge(0,.004,-.076,1,.16,3.1,.2,'x');
  taper(body,[[0,0,.021,.15,.126,coat],[0,.004,-.046,.163,.141,coat,tail,.03],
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
  ball(body,0,-.06,.166,.052,.019,.092,cream,18);
  ball(body,0,-.043,.166,.055,.025,.1,coat,20);
  tube(kit,body,[[-.07,-.04,.16],[-.045,-.057,.236],[0,-.06,.266],[.045,-.057,.236],[.07,-.04,.16]],[.002,.0034,.0034,.0034,.002],0xa93a6f,{seg:6});
  ball(body,-.02,-.02,.225,.014,.004,.011,white);
  blossom(-.12,.115,.071,1.12)
 }
 if(mammoth){
  for(const s of sides){
   const ear=hinge(s*.135,.027,0,s,-.33,2.4,.16);
   ball(ear,s*.057,0,0,.094,.124,.054,coat);
   ball(ear,s*.064,0,.027,.07,.091,.035,0xf59c91);
   const reach=1+.13*tier,x=q=>s*(.07+q*reach);
   const curve=[[x(0),-.055,.13],[x(.034),-.108,.178],[x(.062),-.104,.232],[x(.058),-.062,.262]];
   const girth=[.023,.02,.014,.004];
   tube(kit,body,curve,girth,0xfff3dc);
   if(tier)tube(kit,body,curve,girth,0xa9e8ff,{from:.6,grow:1.07})
  }
  // A swept fringe of overlapping locks, longest in the middle.
  for(let j=-3;j<=3;j++){
   const lock=kit.carve(body,'scale',j%2?0x7a3d3f:0x98503c,j*.043,.119-j*j*.0052,.094-j*j*.0055);
   lock.scale.set(.15,.2-.011*Math.abs(j),.24);lock.rotation.set(-.42,j*.2,j*.24)
  }
  const trunk=hinge(0,-.016,.149,1,.06,2.7,.26);
  taper(body,Array.from({length:13},(_,i)=>{
   const a=i*.194,r=.047-i*.0014;
   return [0,-.016-.148*Math.sin(a),.149+.076*(1-Math.cos(a)),r,r,i%4?coat:0x8e4d47,trunk,Math.min(1,i*.25)]
  }),kit.compact?10:18);
  for(const s of sides)orb(trunk,.013*s,-.101,.149,.009,ink)
 }
 if(tiger||lion){
  if(lion)mane=hinge(0,0,0,1,0,2.7,.069);
  // Three rings of tapering locks. The lower ones grow into a chest ruff.
  if(lion)for(let i=0;i<34;i++){
   const row=i<14?0:i<26?1:2,n=[14,12,8][row],a=(i+row*.5)*Math.PI*2/n;
   const drop=Math.max(0,-Math.cos(a)),radius=[.128,.121,.118][row];
   const lock=kit.carve(mane,'scale',[0xb9482a,0xe06c26,0xf7932f][row],radius*Math.sin(a),radius*Math.cos(a),[-.05,-.008,.034][row]);
   lock.rotation.set(0,0,Math.PI-a);lock.translateY(-.07);
   lock.scale.set([.24,.215,.19][row],[.31,.25,.185][row]*(1+.07*drop),.42)
  }
  if(tiger)for(let j=-1;j<=1;j++)mark(j*.047,.113,.012,j?.03:.048,ink,j*.3);
  jaw=group(body,0,-.052,.148);
  ball(jaw,0,-.027,0,.058,.041,.023,ink);
  ball(jaw,0,-.045,.014,.034,.017,.012,0xff617a);
  for(const s of sides){
   const ear=hinge(s*.128,.113,0,s,-.43,3,.08);
   orb(ear,0,0,0,.062,tiger?0x3a2532:coat,18);ball(ear,0,-.004,.034,.04,.041,.032,tiger?0xffd9c9:0xffab8d,16);
   ball(body,.036*s,-.043,.154,.046,.029,.025,cream);
   cyl(body,.035*s,-.07,.174,.0105,tiger?.05+tier*.013:.028,white,.001,10);
   if(tiger){
    ball(body,s*.07,.06,.156,.043,.0105,.01,ink,14).rotation.z=s*.36;
    for(let j=-1;j<=1;j++)mark(.153*s,.016+j*.035,.028,.009,ink,s*.19)
   }
  }
  whiskers(kit,body,.066,-.045,.169,.095);
  ball(body,0,-.02,.18,.025,.016,.014,ink,14);
  orb(body,-.007,-.013,.192,.005,0xffd6cf);
  const tail=hinge(.145,-.083,-.084,1,-.63,2,.29);
  taper(tail,Array.from({length:10},(_,i)=>{
   const r=i===9&&lion?.044:.022;
   return [.057*Math.sin(i*.45),.021*i,-.04,r,r,i===9||tiger&&i%4<2?ink:coat]
  }))
 }
 if(fish||fox||berry||dolphin){
  const a=berry?0:1.88;
  // Ten rows of a patch that sits proud of the body, and one more that turns
  // its rim inwards. An open rim would show the hollow behind it.
  const span=berry?.893:Math.PI-a,geo=new T.SphereGeometry(1,32,11,0,2*Math.PI,berry?0:a-span*.1,span*1.1),rim=geo.attributes.position;
  for(let i=0;i<33;i++){const k=berry?363+i:i;rim.setXYZ(k,rim.getX(k)*.76,rim.getY(k)*.76,rim.getZ(k)*.76)}
  if(berry)geo.rotateX(Math.PI/2);
  mesh(body,geo,berry?0xffc9bf:cream,0,0,0).scale.set(...fish?[.197,.163,.174]:dolphin?[.196,.161,.205]:[.188,.16,.166])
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
   const length=fox?.2:.158+tier*.014;
   // Leaf-shaped ears: broad and rounded at the base, with a soft tip.
   tube(kit,ear,[[0,-.03,0],[s*.004,length*.36,0],[s*.016,length*.92,-.004]],[.075,.062,.012],coat,{seg:14}).scale.z=.56;
   tube(kit,ear,[[0,-.01,.034],[s*.003,length*.34,.037],[s*.012,length*.74,.016]],[.05,.041,.006],fox?0xd6c4ff:0xffb29c,{seg:12}).scale.z=.62;
   if(fox)orb(ear,s*.017,length*.96,-.002,.014,gold);
   ball(body,s*.034,-.047,.153,.045,.033,.021,cream,18);
   for(const d of [-1,1]){
    if(cat){
     mark(s*.152,.04+d*.021,.024,.0085,accent,-s*.23)
    }else{
     ball(body,s*.146,-.05+d*.022,.06,.068,.023,.035,0xc8cdff,10).rotation.z=s*(.39+d*.14);
     mark(s*(.123+d*.011),.072-d*.009,.006,.006,gold)
    }
   }
  }
  if(bunny){
   const ear=hinge(s*.073,.102,-.008,s,-.21,2,.06);
   ball(ear,0,.087,0,.052,.124,.042,coat,20);
   ball(ear,0,.092,.022,.031,.093,.026,0xffb9c6,18)
  }
  if(berry||mochi){
   const wing=hinge(s*.124,0,-.058,s,-.1,mochi?4:7,.42,'y');
   for(let j=0;j<3;j++){
    const feather=group(wing);
    feather.rotation.z=s*(.77-j*.56);
    const r=(berry?.106-j*.015:.083-j*.016)+.009*tier;
    ball(feather,s*r,.006,0,r,.037,.026,mochi?0xffbacd:berry?0x91e9ff:0x168db7,10);
    ball(feather,s*r,.006,.013,r*.83,.027,.019,white,10)
   }
  }
  if(fish){
   const fin=hinge(s*.15,-.041,.016,s,-.3,7,.25);
   swimFin(fin,kit,s,.126,.104,accent,0xffda5b);
   for(let j=0;j<3;j++)mark(s*(.119-j*.021),.061+j*.017,.011,.011,accent)
  }else if(!dolphin){
   const paw=hinge(s*.084,-.117,.044,s,.26,3.1,.12);
   ball(paw,0,-.023,0,.05,.045,.054,cat||fox?cream:coat,18);
   ball(paw,0,-.037,.047,.018,.012,.009,coral,12);
   for(let j=-1;j<=1;j++)orb(paw,j*.017,-.015-Math.abs(j)*.004,.05,.0065,coral)
  }
 }
 const look=gaze(kit,body,{x:dolphin?.094:tiger||lion?.073:.071,y:dolphin?.022:.006,z:dolphin?.141:tiger||lion?.151:.153,yaw:dolphin?.5:.34,size:dolphin?.92:1.04,
  iris:irises[id],light:new T.Color(irises[id]).lerp(new T.Color(0xfff1c9),.52).getHex()});
 blush(kit,body,.118,-.03,.125,.62,fox?0xff9ec4:0xff92a0);
 if(cat)whiskers(kit,body,.13,-.026,.122,.085);
 if(fish)ring(body,0,-.036,.161,.0145,.0085,0xf07a3c,false,20);
 else if(cat||bunny||fox){
  ball(body,0,-.029,cat||fox?.174:.164,.0125,.009,.008,cat||fox?ink:0xff8296,14);
  smile(kit,body,-.041,cat||fox?.173:.163,.0125)
 }else if(id<8){
  // A small open laugh. The upper lip is flat, the lower one is round.
  ball(body,0,-.038,.16,.02,.018,.009,0x5b2338,16);
  ball(body,0,-.046,.165,.013,.009,.006,coral,12)
 }
 if(!fish&&!dolphin&&!mammoth){
  const ribbon=fox?0x8873d2:berry?0x1eaa64:bunny?0x52aee4:cat?0x1aa495:0xff8cae;
  ball(body,0,-.122,.006,.128,.036,.115,ribbon,16);
  for(const side of sides){
   const fold=kit.carve(body,'ribbonKnot',ribbon,side*.012,-.129,.116);
   fold.scale.set(.061,.069,.066);fold.rotation.z=-side*1.23
  }
  jewel(body,0,-.128,.126,.025,[0,2,5,6,2,0,1,3,5,1,2,4,1,5,2,1][id],[],false)
 }
 pet.scale.setScalar((dolphin?2.26:mammoth?1.82:tiger?1.68:lion?1.53:1)+.165*stage);
 regalia(body,id,grade,kit);
 for(const {part} of parts)batch(part);
 if(jaw)batch(jaw);
 batch(body,true);batch(body);
 const sparkle=stardust(pet,id,grade,kit),beat=temper(pet,id);
 pet.animate=t=>{
  const {p:progress,play:playing,love,hop,squash,spin,nuzzle,look:glance,closed}=beat(t);
  const breath=Math.sin(t*(2.4+id*.12)+id);
  body.position.x=body.position.z=0;
  body.position.y=.012*breath+(.085+.018*stage)*hop+stretch(body,squash,.16);
  body.rotation.z=.04*Math.sin(t*1.88)+love*.2+.05*nuzzle;
  body.rotation.y=spin+glance;
  const roar=jaw&&!love?Math.max(hop,Math.max(0,Math.sin(t*1.18))**12):0;
  if(mane)mane.scale.setScalar(1+.024*breath+.13*roar);
  if(tiger){body.position.z=hop*.18;body.position.y+=hop*.06}
  if(jaw)jaw.position.y=-.039-roar*.037;
  body.rotation.x=.07*nuzzle-.156*roar+(dolphin?.1*breath:0);
  if(phoenix){
   body.position.y+=.047+.056*Math.sin(t*3);
   body.rotation.x+=.12*Math.cos(t*3);
   body.rotation.z+=(phoenix?.21:.097)*Math.sin(t*2.1);
   const dance=(id===13?1.8:1.24)*t;
   if(!playing)body.rotation.y=.67*Math.sin(dance);
   body.position.x=(.028+.01*tier)*Math.sin(dance*2);
   body.position.y+=.055*hop+.016*tier*Math.sin(dance);
   for(let i=0;i<streamers.length;i++){
    const tail=streamers[i];
    tail.rotation.x=.7+.14*Math.cos(dance+i*.44)+hop*.29;
    tail.rotation.y=.19*Math.sin(dance*2-i*.51)
   }
  }
  if(dolphin){
   if(!playing)body.rotation.y=-.36+.18*breath;
   const leap=playing?hop:Math.max(0,Math.sin(t*1.45))**6;
   body.position.y+=leap*.11;
   body.rotation.x-=leap*.68*Math.cos(playing?progress*Math.PI:t*1.45)
  }
  look(closed);
  for(const {part,axis,side,angle,speed,amount} of parts){
   part.rotation[axis]=side*(angle+amount*(1+hop)*Math.sin(t*speed+hop*6+love*4)+(speed<=3?.2*flick(t,id+side):0))
  }
  sparkle(t,hop,love,progress)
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
 'Lên lưng tớ ngắm sao nhé!|Mình lướt giữa các vì sao.|Cậu có thấy sao chổi không?|Cùng ước một điều nào!',
 'Tớ nghe mầm cây thức giấc!|Mình đón sương đầu ngày nhé.|Cậu thấy sừng ngọc của tớ không?|Một lá mới mọc rồi!',
 'Có tiếng sóng trong vỏ ốc đấy.|Mình đua với cá nhé!|San hô đang nở hoa!|Tớ mang biển lên trời.',
 'Nắng ngủ trên đuôi tớ.|Cậu đếm hộ tớ mấy chiếc bóng đi!|Đêm nay mình ngắm trăng nhé.|Meo! Mặt trời đâu mất rồi?',
 'Rồng thiêng ban mưa lành đây!|Cậu ước gì với viên ngọc này?|Bay qua năm tầng mây nhé!|Râu vàng của tớ dài chưa kìa.',
 'Kỳ lân ghé nhà là may mắn cả năm!|Đếm bảy món báu trên vảy tớ nào.|Bước tới đâu mây nở tới đó.|Cho tớ dụi bờm một cái nhé!',
 'Từ từ thôi, đường còn dài mà.|Mai tớ sáng như cửa kính màu ấy!|Tớ nhớ biển của ngàn năm trước.|Ngồi lên đây, tớ chở cậu đi.',
 'Năm màu lông, năm điều ước!|Tớ múa thì mặt trời cũng dậy sớm.|Cẩn thận kẻo giẫm đuôi tớ nha.|Nghe tớ hót chào ngày mới nhé!',
 'Lửa của tớ nướng khoai ngon lắm!|Đứng xa đuôi tớ kẻo ấm quá nha.|Gầm một tiếng cho vui nhà nào!|Tim tớ đang cháy rực đây.',
 'Đêm nay tớ treo cực quang cho cậu.|Lông tớ mát lạnh, chạm thử đi!|Mỗi bông tuyết một điều ước nhé.|Tớ bay qua là trời đổi màu đó.',
 'Grừ! Tớ dọa ma thôi, đừng sợ nha.|Tay tớ ngắn, cậu gãi lưng hộ với!|Ai là chúa tể ở đây nào? Tớ!|Răng to nhưng tớ thích ăn bí cơ.',
 'Trên này nhìn thấy cả đảo luôn!|Sen trên lưng tớ mới nở đó.|Cho tớ xin chiếc lá trên cao kia.|Tớ cúi xuống cho cậu xoa đầu nhé.',
 'Ba sừng, ba lần may mắn!|Quạt của tớ xòe đẹp chưa?|Húc nhẹ một cái làm quen nào.|Tinh thể trên lưng tớ kêu leng keng đó.',
 'Nắng xuyên qua lưng tớ đẹp lắm!|Đuôi tớ vẫy từ xa thôi nhé.|Tớ đi chậm để khỏi vỡ kính.|Hoàng hôn ngủ trên lưng tớ đấy.'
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
