import {petGrowth,stardust} from './pet-evolution.js?v=e5adaa8e8d1e';
import {talent} from './pet-traits.js?v=e5adaa8e8d1e';
import {tube as pipe,arc,smile,blush,gaze,whiskers,ink} from './pet-look.js?v=e5adaa8e8d1e';
import {temper,stretch,flick} from './pet-motion.js?v=e5adaa8e8d1e';
import {fin} from './island-pets.js?v=e5adaa8e8d1e';
import {petAura,auraTime,five} from './pet-aura.js?v=e5adaa8e8d1e';
import {titan,titanLooks} from './pet-titans.js?v=e5adaa8e8d1e';

// The companions of the highest rank. They are twice the size of the others,
// shine like mother-of-pearl and keep a silhouette of their own: griffin, manta,
// jade deer, coral fish, lynx and the four guardians wear the five colours. The
// dragon, the phoenix and the dinosaurs in pet-titans.js have a light of their own.
export const prismScale=2;
const {PI,sin,cos,abs,max,min}=Math,sides=[-1,1],gold=0xffc64f,pearl=0xfff8ec;
const soft=[0xffa9c6,0xffd88a,0x9df0c8,0x9bd6ff,0xcdb2ff];
const deep=[0xd42c6d,0xe5861a,0x139a72,0x1c6fd1,0x6638d6];
const tube=(kit,parent,points,radii,color,o)=>pipe(kit,parent,points,radii,color,{fine:10,...o});
// coat, belly, accent, dark, iris, light in the eye
const looks={
 21:[0xffc65c,0xfff6e2,0xffb02e,0xa8571d,0xb0610d,0xffe08a],
 29:[0x8d86ff,0xf6f1ff,0x49e4ff,0x4a3fb8,0x18a9c9,0xb5fbff],
 30:[0xd9fff0,0xffffff,0x35cf97,0x0f7f70,0x0f8f74,0xb4ffe0],
 31:[0x5fe0e6,0xfff3e4,0xff7f8e,0x1f5fb4,0x7a3aa8,0xffc6ee],
 32:[0x3a3170,0xf1e6ff,0xb48cff,0x1e1a40,0xf2a02c,0xffecab],
 33:[0x43c8ff,0xfff4d2,0xffc64f,0x245bd0,0x2a63e0,0xbdf3ff],
 34:[0xffc2cf,0xfff7ea,0xffb531,0xd23a68,0xc2336e,0xffd0a6],
 35:[0x74dcc0,0xfff3d6,0x3aa6ff,0x167a86,0x15807c,0xc6fff0],
 36:[0xffa14e,0xfff1c9,0xff5c93,0xd8345c,0xcf3a2e,0xffe27f],
 ...titanLooks
};

export function prismPet(pet,id,grade,kit){
 const {group,ball,cyl,ring,glow,batch,compact,mastery=0}=kit;
 const [base,belly,accent,dark,iris,shine]=looks[id],coat=kit.dye?kit.dye(base):base;
 const {tier}=talent(id,min(10,grade+1),grade===10),grown=1+.07*tier;
 const griffin=id===21,manta=id===29,jade=id===30,koi=id===31,lynx=id===32,dragon=id===33,lion=id===34,turtle=id===35,bird=id===36;
 const swims=manta||koi,flies=swims||dragon||bird||griffin||id===37||id===38;
 const rig=group(pet),body=group(rig),head=group(rig),joints=[];
 pet.scale.setScalar((1.36+.128*petGrowth(grade))*prismScale);
 pet.dances=true;
 const link=(p,x,y,z,move)=>{const node=group(p,x,y,z);joints.push([node,move]);return node};
 const orb=(p,x,y,z,r,c,n=10)=>ball(p,x,y,z,r,r,r,c,n);
 const gem=(p,x,y,z,r,i)=>{
  ball(p,x,y,z-r*.2,r*1.25,r*1.25,r*.7,gold,10);
  ball(p,x,y,z,r,r*1.12,r*.8,five[(i+10)%5],6);
  ball(p,x-r*.25,y+r*.4,z+r*.62,r*.28,r*.3,r*.16,glow(0xffffff),6)
 };
 // One long feather: a graded vane, a pale inlay and a jewel at the tip.
 function plume(p,points,width,ramp,{inlay=pearl,eye=-1,flat=.4,seg=10}={}){
  tube(kit,p,points,[width*.42,width,width*1.08,width*.16],ramp,{seg,fine:9}).scale.z=flat;
  tube(kit,p,points.map(([x,y,z])=>[x,y,z/flat*.3+width*.92]),[width*.12,width*.36,width*.44,width*.05],inlay,{to:.86,seg:6,fine:7}).scale.z=flat*.7;
  if(eye<0)return;
  const [x,y,z]=points.at(-1),[u,v,w]=points.at(-2),q=.84;
  const at=[u+(x-u)*q,v+(y-v)*q,w+(z-w)*q],r=width*.95;
  ball(p,at[0],at[1],at[2]*flat+width*.42,r*1.02,r*1.02,r*.3,gold,14);
  ball(p,at[0],at[1],at[2]*flat+width*.55,r*.76,r*.76,r*.32,deep[eye%5],12);
  ball(p,at[0],at[1],at[2]*flat+width*.72,r*.44,r*.44,r*.28,five[(eye+2)%5],10);
  ball(p,at[0]-r*.16,at[1]+r*.2,at[2]*flat+width*.98,r*.15,r*.15,r*.1,glow(0xffffff),6)
 }
 // A golden circlet with one stone of each colour. It gains points with age.
 function circlet(p,y,z,w,h=.05){
  const at=a=>[w*sin(a),y-.04*(1-cos(a*1.1))-.012*cos(a*2),z*cos(a*.92)];
  tube(kit,p,[-1.12,-.6,0,.6,1.12].map(at),[.007,.0105,.0125,.0105,.007],gold,{seg:8});
  for(let i=-2;i<=2;i++){
   const [x,b,d]=at(i*.44),tall=(h+.012*tier)*(1-.2*abs(i));
   tube(kit,p,[[x,b,d],[x*1.04,b+tall*.55,d+.004],[x*1.1,b+tall,d-.008]],[.012,.0095,.002],gold,{seg:7});
   gem(p,x,b+.004,d+.011,i?.0125:.017,i+2);
   if(tier>1)orb(p,x*1.1,b+tall+.006,d-.008,.0085,glow(soft[i+2]),8)
  }
 }
 function collar(p,y,r,z=0,drop=.036){
  ring(p,0,y,z,r,.0125,gold,true,36);
  for(let i=-2;i<=2;i++){
   const a=i*.4,x=r*sin(a),d=z+r*cos(a);
   gem(p,x,y-drop*(1-.16*abs(i)),d+.008,i?.0145:.021,i+2)
  }
 }
 function paws(place,skin,sole,hoof=false){
  for(const [i,[x,y,z]] of place.entries()){
   const foot=link(rig,x,y,z,(m,t,{hop,phase})=>{m.rotation.x=(i===0||i===3?1:-1)*(.05+.6*hop)*cos(phase*2)});
   ball(foot,0,-.028,0,.056,.077,.058,skin,18);
   ball(foot,0,-.088,.014,.054,hoof?.042:.038,.06,sole,18);
   ring(foot,0,-.058,.004,.0535,.0085,gold,true,20);
   if(hoof){if(tier)for(let j=-1;j<=1;j++)tube(kit,foot,[[j*.026,-.05,-.03],[j*.044,-.018,-.066],[j*.05,.03,-.074]],[.013,.016,.002],[five[(j+i+5)%5],soft[(j+i+6)%5]],{seg:7})}
   else for(let j=-1;j<=1;j++)orb(foot,j*.021,-.095+abs(j)*.004,.068,.0095,0xffb3bf)
  }
 }
 const torso=(w,h,d,front=belly)=>{
  kit.carve(body,'petChest',coat,0,-.046,-.06).scale.set(w,h,d);
  ball(body,0,-.068,.038,w*.8,h*.79,d*.62,front,26)
 };
 const skull=(w,h,d,c=coat)=>kit.carve(head,'petFace',c).scale.set(w,h,d);
 const wings=(x,y,z,draw,lift=.3,beat=.24,speed=3.2)=>{
  for(const s of sides){
   const wing=link(body,s*x,y,z,(m,t,{hop,love,dance})=>{
    m.rotation.z=s*(lift+(beat+.4*hop)*sin(t*(speed+(dance?4:0)))+.16*love);
    m.rotation.y=s*(.2+.16*cos(t*speed))
   });
   draw(wing,s)
  }
 };
 let eyes={x:.082,y:.006,z:.147,yaw:.34},mouth=[-.058,.18,.0125],cheeks=[.13,-.034,.112];

 if(griffin){
  head.position.set(0,.092,.128);torso(.17,.158,.21);skull(.193,.164,.164,belly);
  tube(kit,head,[[0,-.018,.13],[0,-.024,.192],[0,-.046,.224],[0,-.08,.222]],[.05,.042,.024,.004],[0xffd766,0xff9a2a],{seg:12});
  ball(head,0,-.07,.166,.026,.014,.028,0xe98a24,12);mouth=null;
  // Swept crest, ear tufts and a full ruff around the neck.
  for(let j=-2;j<=2;j++)plume(head,[[j*.022,.118,.05],[j*.052,.206-.01*j*j,.012],[j*.092,.262-.018*j*j,-.075]],.028,[coat,five[j+2],soft[j+2]],{seg:8});
  for(const s of sides){
   const ear=link(head,s*.138,.092,-.006,(m,t)=>{m.rotation.z=-s*(.5+.2*flick(t,id+s,1.1))});
   tube(kit,ear,[[0,-.03,0],[0,.066,0],[s*.012,.15,-.01]],[.054,.046,.006],[coat,accent],{seg:12}).scale.z=.6;
   tube(kit,ear,[[0,-.01,.026],[0,.06,.03],[s*.008,.118,.014]],[.03,.026,.003],0xffb7a8,{seg:9}).scale.z=.6
  }
  for(let j=0;j<11;j++){
   const a=(j-5)*.34,lock=kit.carve(body,'scale',j%2?soft[1]:pearl,.128*sin(a),.05-.056*cos(a),.1+.09*cos(a));
   lock.scale.set(.17,.2,.17);lock.rotation.set(-.35*cos(a),a*.7,0)
  }
  wings(.115,.05,-.03,(wing,s)=>{
   for(let j=0;j<8;j++){
    const a=1.18-j*.235,l=(.47-j*.03)*grown,x=s*cos(a)*l,y=sin(a)*l;
    plume(wing,[[0,0,-j*.012],[x*.5,y*.5+.03,-j*.012],[x,y,-j*.012-.02]],.044,[belly,coat,five[(j+1)%5],deep[(j+1)%5]],{eye:j%2||tier<2?-1:j/2,seg:9})
   }
   for(let j=0;j<6;j++){
    const a=1.05-j*.27,l=.24-j*.014;
    plume(wing,[[0,0,.05],[s*cos(a)*l*.55,sin(a)*l*.55+.014,.05],[s*cos(a)*l,sin(a)*l,.034]],.031,[pearl,coat,accent],{seg:8})
   }
   gem(wing,s*.035,.03,.052,.021,0)
  });
  paws([[-.1,-.1,.07],[.1,-.1,.07],[-.1,-.1,-.15],[.1,-.1,-.15]],belly,gold);
  const tail=link(body,0,.0,-.23,(m,t,{hop})=>{m.rotation.z=.28*sin(t*2)+.5*hop;m.rotation.x=.1*sin(t*1.6)});
  tube(kit,tail,[[0,0,.03],[.07,-.02,-.08],[.17,.06,-.13],[.23,.18,-.11]],[.028,.023,.02,.018],[coat,accent],{seg:9});
  for(let j=-2;j<=2;j++)tube(kit,tail,[[.23,.17,-.11],[.25+j*.026,.25,-.1],[.24+j*.05,.34-.016*j*j,-.12]],[.014,.028,.003],[five[j+2],soft[j+2]],{seg:7});
  collar(body,.012,.142,.03);circlet(head,.108,.152,.128)
 }

 if(manta){
  torso(.14,.1,.2);skull(.2,.128,.166);
  // A pale mask carries the eyes, or a night-blue face has none from afar.
  ball(head,0,-.004,.058,.166,.096,.119,0xdcd8ff,24);
  eyes={x:.094,y:.018,z:.153,yaw:.42,size:1.22};mouth=[-.04,.181,.0175,0x3a2f8f];cheeks=[.142,-.03,.1];
  wings(.09,.004,-.01,(wing,s)=>{
   fin(wing,kit,s,.44*grown,.33*grown,coat,0x7f8bff).rotation.x=.42;
   // A veil in five colours trails from the rear edge of each wing.
   for(let j=0;j<5;j++){
    const x=s*(.07+.082*j)*grown,z=-.05-.012*j,l=(.24-.022*j)*grown;
    tube(kit,wing,[[x,-.045,z],[x+s*.02,-.09-l*.3,z-.05],[x+s*.05,-.08-l*.72,z-.03],[x+s*.085,-.06-l,z+.01]],[.03,.034,.026,.003],[coat,five[j],soft[j]],{seg:8}).scale.z=.8
   }
   for(let j=0;j<9+2*tier;j++)orb(wing,s*(.08+.034*j)*grown,.05+.05*sin(j*2.1),.035+.012*sin(j*1.3),.0055+.0045*(j%3)/2,glow(j%3?0xe4fbff:soft[j%5]),6);
   gem(wing,s*.33*grown,.06,.03,.018,3)
  },.04,.3,2.5);
  for(const s of sides){
   // Rolled head fins, like small horns of light.
   tube(kit,head,[[s*.1,.06,.07],[s*.16,.13,.1],[s*.15,.2,.11],[s*.1,.225,.1]],[.03,.028,.02,.005],[coat,accent,0xffffff],{seg:9})
  }
  for(let j=-1;j<=1;j++){
   const tail=link(body,j*.05,-.02,-.2,(m,t,{hop})=>{m.rotation.y=(.34+.3*hop)*sin(2.4*t+j);m.rotation.x=.25+.14*sin(t*2.4+j)});
   plume(tail,[[0,0,.04],[j*.05+.02,.07,-.12],[j*.12+.03,.2,-.2],[j*.2+.03,.36+.02*tier-.05*abs(j),-.2]],.036,[coat,five[j+3],soft[j+3]],{eye:tier||!j?j+3:-1,flat:.8})
  }
  circlet(head,.108,.142,.108,.05)
 }

 if(jade){
  head.position.set(0,.092,.1);torso(.155,.152,.18);skull(.19,.163,.16);
  ball(head,0,-.052,.14,.076,.05,.062,0xffffff,24);ball(head,0,-.032,.2,.021,.015,.013,0x2c6b5c,16);
  mouth=[-.056,.198,.0125];
  // Crystal antlers that branch once more with every form.
  for(const s of sides){
   const branch=group(head,s*.07,.122,-.01);branch.scale.setScalar(1+.09*tier);
   const bark=[0x18b58a,0x8df5cf,0xf0fff8];
   tube(kit,branch,[[0,-.02,0],[s*.05,.08,-.01],[s*.1,.15,-.02],[s*.082,.25,-.04]],[.025,.02,.015,.004],bark,{seg:7});
   tube(kit,branch,[[s*.055,.09,-.01],[s*.13,.12,.02],[s*.17,.19,.03]],[.016,.012,.003],bark,{seg:7});
   tube(kit,branch,[[s*.1,.155,-.02],[s*.044,.2,.02],[s*.03,.25,.03]],[.012,.01,.003],bark,{seg:7});
   if(tier)tube(kit,branch,[[s*.1,.16,-.02],[s*.17,.23,-.05],[s*.18,.3,-.07]],[.012,.01,.003],bark,{seg:7});
   for(const [x,y,z,i] of [[.082,.255,-.04,4],[.17,.196,.03,0],[.03,.254,.03,1]]){
    for(let k=0;k<5;k++){const a=k*PI*.4;ball(branch,s*x+.018*sin(a),y+.018*cos(a),z+.01,.0135,.0135,.008,soft[i],8)}
    orb(branch,s*x,y,z+.018,.01,gold,8)
   }
   const ear=link(head,s*.142,.07,-.01,(m,t)=>{m.rotation.z=-s*(1.05+.24*flick(t,id+s,1.1))});
   tube(kit,ear,[[0,-.03,0],[0,.06,0],[s*.006,.142,-.004]],[.034,.046,.006],[coat,0x8ff0cb],{seg:11}).scale.z=.6;
   tube(kit,ear,[[0,-.006,.022],[0,.056,.028],[0,.11,.012]],[.018,.026,.003],0xffc3d0,{seg:9}).scale.z=.6;
   for(let j=0;j<4+tier;j++){
    // Leaves of the mane fall down both sides of the neck.
    const leaf=link(body,s*(.105+.006*j),.075-j*.034,-.03-.034*j,(m,t,{hop})=>{m.rotation.z=s*(-.95-j*.16+.1*sin(t*2+j)-.4*hop)});
    plume(leaf,[[0,0,0],[s*.03,.12,-.01],[s*.02,.25-.014*j,-.03]],.041,[dark,accent,soft[(j+2)%5]],{inlay:0xdcffe9,seg:9})
   }
  }
  tube(kit,head,[[0,.122,.09],[0,.2,.125],[.004,.3+.02*tier,.158]],[.027,.019,.002],[gold,0xfff0c0],{seg:12});
  for(let j=0;j<3;j++)arc(kit,head,0,.158+j*.036,.126+j*.0155,.0235-j*.0052,.0042,five[j*2],true);
  paws([[-.082,-.092,.05],[.082,-.092,.05],[-.082,-.092,-.13],[.082,-.092,-.13]],coat,gold,true);
  const n=1+min(2,tier);
  for(let i=-n;i<=n;i++){
   const tail=link(body,0,-.02,-.19,(m,t,{hop})=>{m.rotation.z=-i*.36+.09*sin(t*2+i)-i*.06*hop;m.rotation.x=-.34+.07*cos(t*1.7+i)});
   plume(tail,[[0,0,0],[i*.012,.16,-.05],[i*.02,.32,-.04],[i*.03,.46-.022*abs(i),.03]],.055,[dark,accent,five[(i+7)%5],soft[(i+7)%5]],{inlay:0xe6fff2,eye:i+5,flat:.6})
  }
  collar(body,.026,.136,.03);if(tier)circlet(head,.104,.152,.12,.034)
 }

 if(koi){
  head.position.set(0,.05,.09);torso(.15,.146,.24);skull(.205,.168,.172);
  eyes={x:.092,y:.012,z:.146,yaw:.42};mouth=[-.05,.168,.0135];cheeks=[.14,-.034,.108];
  for(const s of sides){
   // Coral antlers in warm colours.
   const coral=group(head,s*.09,.115,-.03);coral.scale.setScalar(1+.1*tier);
   const tone=[0xe64a6b,0xff8f86,0xffe1c4];
   tube(kit,coral,[[0,-.02,0],[s*.05,.07,0],[s*.05,.15,-.01],[s*.09,.22,-.02]],[.027,.021,.017,.009],tone,{seg:8});
   tube(kit,coral,[[s*.045,.07,0],[s*.11,.1,.01],[s*.145,.16,.01]],[.017,.014,.008],tone,{seg:7});
   tube(kit,coral,[[s*.05,.14,-.01],[s*.0,.18,.02],[s*.002,.235,.02]],[.014,.012,.007],tone,{seg:7});
   for(const [x,y,z] of [[.09,.226,-.02],[.147,.167,.01],[.002,.24,.02]])orb(coral,s*x,y,z,.0125,glow(0xfff0d8),8);
   const fan=link(head,s*.165,-.0,-.02,(m,t,{hop})=>{m.rotation.z=s*(.12+.2*sin(t*2.1)+.4*hop);m.rotation.y=s*.3*cos(t*2.1)});
   for(let j=0;j<5+tier;j++){
    const a=1.02-j*.4,l=(.3-.018*j)*grown;
    plume(fan,[[0,0,-j*.01],[s*cos(a)*l*.5,sin(a)*l*.5+.02,-j*.01],[s*cos(a)*l,sin(a)*l,-.03-j*.01]],.041,[coat,five[(j+3)%5],soft[(j+3)%5]],{eye:tier>1&&j%2===0?j:-1,seg:9})
   }
   const flank=link(body,s*.13,-.06,-.02,(m,t,{hop})=>{m.rotation.z=s*(-.5+.22*sin(t*2.6)-.4*hop)});
   fin(flank,kit,s,.23*grown,.16,0xff8d9c,0xffd9c9);
   tube(kit,head,[[s*.05,-.058,.15],[s*.13,-.1,.178],[s*.21,-.066,.166],[s*.26,.01,.14]],[.0072,.0064,.005,.0022],gold,{seg:7});
   orb(head,s*.26,.012,.14,.0125,glow(0xfff1b8),8);
   for(let j=0;j<6;j++){
    // Mother-of-pearl scales along the flank.
    const a=.75+.3*(j%2),z=.07-j*.05,scale=ball(body,s*.146*sin(a+.35),-.04+.13*cos(a+.35),z-.05,.026,.012,.025,soft[j%5],8);scale.rotation.z=-s*(a+.35)
   }
  }
  for(let j=0;j<4+tier;j++){
   const back=group(body,0,.082-j*.008,.02-j*.055);
   plume(back,[[0,0,0],[0,.09,-.05],[0,.16-j*.012,-.12]],.036,[dark,five[(j+3)%5],pearl],{flat:.55,seg:8})
  }
  for(let i=-2;i<=2;i++){
   const veil=link(body,i*.022,-.03,-.25,(m,t,{hop})=>{m.rotation.y=-i*.3+(.2+.25*hop)*sin(t*2.1-i*.5);m.rotation.x=.1+.16*sin(t*2.1+i)});
   plume(veil,[[0,0,.04],[i*.05,.06,-.13],[i*.13,.2,-.22],[i*.2,.4-.035*abs(i),-.2]],.056,[coat,five[i+2],soft[i+2],0xffffff],{eye:i+2,flat:.7})
  }
  circlet(head,.108,.152,.13,.042);collar(body,-.012,.14,.06,.03)
 }

 if(lynx){
  head.position.set(0,.09,.1);torso(.155,.15,.178);skull(.2,.166,.164);
  ball(head,0,-.052,.142,.074,.046,.05,0xffffff,24);ball(head,0,-.032,.188,.019,.0135,.012,0xff9fb6,14);
  mouth=[-.056,.19,.0125];
  for(const s of sides){
   const ear=link(head,s*.118,.098,-.006,(m,t)=>{m.rotation.z=-s*(.3+.26*flick(t,id+s,1.1))});
   tube(kit,ear,[[0,-.03,0],[s*.008,.08,0],[s*.026,.196,-.006]],[.066,.056,.007],[coat,accent],{seg:13}).scale.z=.55;
   tube(kit,ear,[[0,-.006,.028],[s*.006,.07,.034],[s*.02,.142,.014]],[.04,.034,.004],0xffb4d0,{seg:10}).scale.z=.55;
   for(let j=-1;j<=1;j++)tube(kit,ear,[[s*.024,.18,-.006],[s*(.034+j*.012),.226,-.01],[s*(.05+j*.03),.268,-.03]],[.007,.009,.001],[accent,soft[j+1]],{seg:6});
   ball(head,s*.09,.0,.118,.078,.077,.036,0x8f74e6,24);
   // Cheek ruff of a lynx, dipped in light.
   for(let j=0;j<3;j++)plume(head,[[s*.13,-.02-j*.03,.05],[s*(.2-j*.012),-.03-j*.042,.03],[s*(.25-j*.022),-.02-j*.062,-.0]],.027,[coat,accent,soft[(j+4)%5]],{seg:7})
  }
  whiskers(kit,head,.066,-.046,.172,.1,0xf6e9ff);
  // The eclipse stands behind the head: a golden ring, a dark moon, a corona.
  const sun=link(head,0,.075,-.11,(m,t,{hop})=>{m.rotation.z=t*.22+hop*2});
  const r=.265+.014*tier;
  ring(sun,0,0,0,r,.013,gold,false,44);ring(sun,0,0,-.004,r*.86,.006,glow(0xffe9a6),false,40);
  for(let j=0;j<15;j++){
   const a=j*PI/7.5,l=(j%3?.05:.1)*grown;
   tube(kit,sun,[[r*cos(a),r*sin(a),0],[(r+l*.5)*cos(a),(r+l*.5)*sin(a),0],[(r+l)*cos(a),(r+l)*sin(a),0]],[.014,.011,.001],j%3?gold:[gold,five[j/3],soft[j/3]],{seg:6});
   if(j%3===0)orb(sun,(r+l)*cos(a),(r+l)*sin(a),0,.011,glow(soft[j/3]),7)
  }
  ball(head,0,.076,.147,.022,.022,.009,gold,18);
  tube(kit,head,[[-.034,.074,.134],[-.024,.044,.149],[.003,.034,.154],[.028,.047,.148],[.034,.074,.134]],[.0012,.0068,.0085,.0068,.0012],0xe2d4ff,{seg:7});
  paws([[-.082,-.09,.04],[.082,-.09,.04],[-.082,-.09,-.13],[.082,-.09,-.13]],coat,belly);
  const n=1+min(1,tier);
  for(let i=-n;i<=n;i++){
   const tail=link(body,0,-.03,-.17,(m,t,{hop})=>{m.rotation.z=-i*.52+.14*sin(t*1.9+i)-.1*i*hop;m.rotation.x=-.3+.08*cos(t*1.7+i)});
   const path=[[0,0,0],[i*.02+.01,.15,-.05],[i*.05,.3,-.04],[i*.09,.43-.02*abs(i),.02]];
   tube(kit,tail,path,[.032,.056,.068,.022],[coat,0x5a48b8,five[i?(i+6)%5:4],soft[i?(i+6)%5:1]],{seg:12});
   for(let j=0;j<3;j++)orb(tail,path[2][0]*j*.5+.012*sin(j*3),.17+j*.085,.018+.006*j,.0085,glow(0xfff0b8),6)
  }
  for(let j=0;j<8+2*tier;j++){const a=j*2.4;orb(body,.15*sin(a),-.03+.1*cos(a*1.7),-.08-.015*j,.0065,glow(j%2?0xffeeb0:soft[j%5]),6)}
  collar(body,.022,.14,.03)
 }

 if(dragon){
  // The body is a chain. Every link carries one turn of the five colours.
  head.position.set(0,.1,.12);skull(.185,.154,.162);
  ball(head,0,-.05,.142,.088,.056,.084,belly,24);
  for(const s of sides){
   ball(head,s*.034,-.028,.219,.0125,.01,.009,dark,9);
   const horn=[0xe79a24,gold,0xfff3c9];
   tube(kit,head,[[s*.075,.11,.0],[s*.12,.2,-.04],[s*.175,.27+.02*tier,-.11],[s*.17,.34+.03*tier,-.16]],[.025,.02,.014,.003],horn,{seg:9});
   tube(kit,head,[[s*.128,.21,-.05],[s*.2,.24,-.03],[s*.235,.3+.02*tier,-.03]],[.015,.011,.002],horn,{seg:7});
   const ear=link(head,s*.16,.05,-.02,(m,t)=>{m.rotation.z=-s*(1.1+.25*flick(t,id+s,1.1))});
   tube(kit,ear,[[0,-.02,0],[0,.05,0],[0,.12,-.01]],[.026,.034,.004],[coat,soft[3]],{seg:9}).scale.z=.6;
   for(let j=0;j<5+min(1,tier);j++){
    // A mane of flames, one colour per lock.
    const lock=link(head,s*(.135-.012*j),.085-.045*j,-.05-.01*j,(m,t,{hop})=>{m.rotation.z=s*(.1*sin(t*2.6+j)+.3*hop)});
    const l=(.23-.014*j)*grown,a=1.05-.42*j;
    tube(kit,lock,[[0,0,0],[s*cos(a)*l*.45,sin(a)*l*.45+.02,-.03],[s*cos(a)*l*.8,sin(a)*l*.8+.03,-.07],[s*cos(a)*l,sin(a)*l+.07,-.09]],[.036,.042,.024,.002],[deep[(j+4)%5],five[(j+4)%5],soft[(j+4)%5]],{seg:9})
   }
   const beard=link(head,s*.075,-.05,.2,(m,t)=>{m.rotation.z=s*.16*sin(t*2)});
   tube(kit,beard,[[0,0,0],[s*.08,-.035,.02],[s*.17,-.005,.0],[s*.23,.09,-.03]],[.0092,.0078,.0056,.002],gold,{seg:7});
   orb(beard,s*.23,.094,-.03,.0115,glow(0xfff1b8),8);
   tube(kit,head,[[s*.05,.076,.14],[s*.09,.093,.136],[s*.13,.086,.11]],[.006,.013,.003],gold,{seg:7})
  }
  eyes={x:.086,y:.012,z:.142,yaw:.38};mouth=[-.072,.222,.0145];cheeks=[.138,-.032,.108];
  for(let j=-1;j<=1;j++)tube(kit,head,[[j*.016,-.095,.17],[j*.024,-.13,.18],[j*.04,-.165-.02*(1-abs(j)),.17]],[.014,.015,.002],[belly,soft[j+1]],{seg:7});
  const n=compact?7:12,step=compact?.105:.062;
  let last=body;
  for(let i=0;i<n;i++){
   const u=i/(n-1),r=.118*(1-u)**.7+.026,hue=five[(i*(compact?2:1)+3)%5];
   const part=group(last,0,i?0:-.005,i?-step:-.0);last=part;
   joints.push([part,(m,t,{hop})=>{
    // Down from the neck, then up in an S behind the head.
    const wave=t*2.2-i*(compact?.95:.55);
    m.rotation.x=(i===0?-1.02:(u<.5?.42:-.12)*(compact?1.7:1))+(.05+.05*hop)*sin(wave);
    m.rotation.y=(i===0?.0:(compact?1.7:1)*(u<.3?-.5:.27))+(.09+.1*hop)*cos(wave)
   }]);
   ball(part,0,0,-step*.4,r,r*.97,step*.98,i%2?coat:0x74dcff,14);
   ball(part,0,-r*.3,-step*.4,r*.72,r*.76,step*.9,belly,12);
   plume(part,[[0,r*.8,0],[0,r+.034,-.035],[0,r+.066+.012*tier,-.09]],.024+.012*(1-u),[deep[(i+3)%5],hue,pearl],{flat:.6,seg:7});
   for(const s of sides)ball(part,s*r*.82,r*.34,-step*.4,r*.2,r*.3,step*.52,soft[(i+3)%5],8);
   if(!compact&&(i===2||i===7)||compact&&(i===1||i===4))for(const s of sides){
    tube(kit,part,[[s*r*.8,-.02,0],[s*(r+.05),-.07,.03],[s*(r+.045),-.11,.075]],[.034,.028,.022],coat,{seg:9});
    for(let k=-1;k<=1;k++)tube(kit,part,[[s*(r+.045)+k*.016,-.11,.075],[s*(r+.045)+k*.022,-.128,.105],[s*(r+.045)+k*.022,-.148,.112]],[.011,.009,.001],gold,{seg:6})
   }
  }
  for(let i=-2;i<=2;i++)tube(kit,last,[[0,0,-.02],[i*.045,.01,-.12],[i*.09,.03,-.2+.02*abs(i)],[i*.12,.07,-.27+.03*abs(i)]],[.018,.034,.024,.002],[coat,five[i+2],soft[i+2]],{seg:8});
  // The wishing pearl circles in front of the chest.
  const wish=link(rig,0,-.12,.23,(m,t,{hop})=>{m.position.set(.06*sin(t*1.3),-.125+.016*sin(t*2.1)+.16*hop,.23+.03*cos(t*1.3));m.rotation.y=t});
  orb(wish,0,0,0,.05+.004*tier,0xfff4fb,20);orb(wish,-.014,.018,.034,.013,glow(0xffffff),8);
  for(let j=0;j<5;j++){const a=j*1.2566;tube(kit,wish,[[.05*cos(a),-.03,.05*sin(a)],[.075*cos(a+.3),.012,.075*sin(a+.3)],[.06*cos(a+.7),.07,.06*sin(a+.7)]],[.011,.014,.001],[five[j],soft[j]],{seg:6})}
  circlet(head,.108,.142,.124,.034)
 }

 if(lion){
  head.position.set(0,.092,.112);torso(.168,.158,.2);skull(.194,.162,.164);
  ball(head,0,-.05,.144,.088,.054,.062,belly,24);ball(head,0,-.03,.202,.029,.019,.015,0xd0406c,16);
  mouth=[-.058,.202,.0145];
  // Curls of the mane roll outwards in rings of colour.
  const mane=link(head,0,0,-.03,(m,t,{hop})=>{m.scale.setScalar(1+.02*sin(t*2.1)+.13*hop);m.rotation.z=.03*sin(t*1.5)});
  const count=11;
  for(let row=0;row<2;row++)for(let j=0;j<count;j++){
   const a=(j+row*.5)*PI*2/count+PI/2,r=row?.178:.2,l=(row?.085:.14)*grown,turn=j%2?1:-1,z=row?.03:-.04;
   if(sin(a)<-.6)continue;
   const at=(k,b)=>[(r+l*k)*cos(a+b*turn),(r+l*k)*sin(a+b*turn),z];
   tube(kit,mane,[at(-.7,0),at(.25,.05),at(.85,.26),at(.95,.52),at(.55,.5)],[.05,.05,.036,.024,.012],row?[0xfffaf2,soft[j%5],five[(j+2)%5]]:[deep[j%5],five[j%5],soft[j%5]],{seg:9})
  }
  for(const s of sides){
   const ear=link(head,s*.15,.112,.0,(m,t)=>{m.rotation.z=-s*(.7+.24*flick(t,id+s,1.1))});
   tube(kit,ear,[[0,-.03,0],[0,.05,0],[0,.118,0]],[.042,.044,.006],[coat,accent],{seg:11}).scale.z=.6;
   tube(kit,ear,[[0,-.008,.024],[0,.046,.028],[0,.09,.012]],[.024,.026,.003],0xff8fae,{seg:9}).scale.z=.6;
   ball(head,s*.066,.078,.14,.03,.014,.014,five[1],12).rotation.z=s*.35;
   for(let j=0;j<6+tier*2;j++){
    // Seven treasures: rows of enamel scales on the flanks.
    const a=.55+.3*(j%3),z=.04-.062*Math.floor(j/3)-.03*(j%2),k=Math.sqrt(max(.1,1-(z/.21)**2));
    const plate=ball(body,s*.166*k*sin(a),-.04+.152*k*cos(a),z-.06,.03,.0125,.029,five[(j*2)%5],9);plate.rotation.z=-s*a;
    const lip=ball(body,s*.169*k*sin(a),-.04+.155*k*cos(a),z-.054,.018,.0135,.017,soft[(j*2)%5],8);lip.rotation.z=-s*a
   }
  }
  const horn=[0xe58a1c,gold,0xfff3c9];
  for(const s of sides)tube(kit,head,[[s*.05,.13,.06],[s*.075,.22,.03],[s*.13,.29+.02*tier,-.0],[s*.12,.36+.03*tier,-.05]],[.026,.022,.015,.003],horn,{seg:9});
  if(tier)for(const s of sides)tube(kit,head,[[s*.09,.24,.02],[s*.155,.25,.05],[s*.19,.3+.01*tier,.05]],[.015,.011,.002],horn,{seg:7});
  paws([[-.1,-.1,.07],[.1,-.1,.07],[-.1,-.1,-.15],[.1,-.1,-.15]],coat,gold,true);
  for(let i=-2;i<=2;i++){
   const tail=link(body,0,.02,-.21,(m,t,{hop})=>{m.rotation.z=-i*.27+.12*sin(t*2.3+i*.4)-i*.07*hop;m.rotation.x=-.42+.08*cos(t*2+i)});
   const l=(.46-.045*abs(i))*grown,b=i||.3;
   tube(kit,tail,[[0,0,0],[b*.012,l*.38,-.03],[b*.03+.03*sin(i),l*.74,.0],[b*.06,l,.05]],[.03,.056,.044,.003],[deep[i+2],five[i+2],soft[i+2],pearl],{seg:10})
  }
  collar(body,.01,.15,.04,.04);circlet(head,.106,.152,.136,.028)
 }

 if(turtle){
  head.position.set(0,.05,.172);
  kit.carve(body,'petChest',coat,0,-.07,-.04).scale.set(.17,.1,.21);ball(body,0,-.086,.02,.15,.078,.19,belly,26);
  skull(.176,.152,.154);eyes={x:.078,y:.008,z:.136,yaw:.34};mouth=[-.05,.148,.0135];cheeks=[.126,-.034,.102];
  const shell=link(body,0,.02,-.1,(m,t,{hop})=>{m.scale.setScalar(1+.008*sin(t*2)+.03*hop)});
  ball(shell,0,-.005,0,.262,.19,.25,dark,28);
  ring(shell,0,-.05,0,.256,.0225,gold,true,40);ring(shell,0,-.026,0,.262,.009,soft[2],true,40);
  for(let j=0;j<13;j++){
   // Stained glass: one crown plate, six above and six at the rim.
   const row=j===0?0:j<7?1:2,a=(j-1)*PI/3+(row===2?PI/6:0),tilt=[0,.72,1.24][row];
   const plate=group(shell,.25*sin(tilt)*sin(a),.182*cos(tilt),.238*sin(tilt)*cos(a));
   plate.rotation.order='YXZ';plate.rotation.y=a;plate.rotation.x=tilt;
   const r=[.078,.07,.056][row];
   cyl(plate,0,.004,0,r,.022,gold,r*1.08,6);cyl(plate,0,.012,0,r*.82,.022,five[(j+row)%5],r*.9,6);
   cyl(plate,0,.022,0,r*.42,.012,soft[(j+row)%5],r*.7,6);
   if(row<2)ball(plate,-r*.24,.03,r*.26,r*.13,.004,r*.13,glow(0xffffff),6)
  }
  // Crystal peaks rise from the shell and grow with each form.
  const peaks=[[0,.17,-.02,.2,3],[-.085,.15,.0,.13,0],[.085,.15,.0,.13,4],[-.05,.15,-.09,.15,2],[.055,.15,-.09,.15,1],[-.13,.11,-.06,.1,1],[.13,.11,-.06,.1,2]];
  for(const [i,[x,y,z,h,c]] of peaks.slice(0,3+tier*2).entries()){
   const peak=group(shell,x,y,z);peak.rotation.set(z*2.4,0,-x*3.1);
   const l=h*(1+.13*tier),w=.026+h*.075;
   cyl(peak,0,l*.36,0,w,l*.72,[deep,five][i%2][c],w*.78,6);cyl(peak,0,l*.86,0,.001,l*.3,soft[c],w,6);
   ball(peak,-w*.4,l*.5,w*.82,w*.13,l*.2,w*.1,glow(0xffffff),6)
  }
  for(const s of sides){
   for(const d of [-1,1]){
    const leg=link(body,s*.155,-.095,d>0?.075:-.18,(m,t,{hop})=>{m.rotation.z=s*(.3+.1*sin(t*2+d)+.5*hop);m.rotation.y=s*d*.2*sin(t*2)});
    ball(leg,s*.03,-.03,0,.066,.062,.07,coat,18);ball(leg,s*.04,-.068,.02,.055,.034,.064,0x9df0d4,16);
    for(let k=-1;k<=1;k++)ball(leg,s*.04+k*.022,-.082,.078,.011,.012,.013,pearl,8);
    ring(leg,s*.03,-.028,0,.066,.008,gold,true,20)
   }
   // The long brows and beard of a very old sage.
   const brow=link(head,s*.062,.078,.118,(m,t)=>{m.rotation.z=s*.1*sin(t*1.8)});
   tube(kit,brow,[[0,0,0],[s*.06,.022,-.004],[s*.13,-.01,-.03],[s*.17,-.09,-.05]],[.011,.017,.013,.002],[0xffffff,soft[3]],{seg:8});
   tube(kit,head,[[s*.05,.12,.02],[s*.085,.19,-.01],[s*.13,.23+.02*tier,-.03]],[.02,.015,.003],[gold,0xfff3c9],{seg:8})
  }
  for(let j=-1;j<=1;j++)tube(kit,head,[[j*.022,-.086,.12],[j*.034,-.13,.14],[j*.046,-.18-.03*(1-abs(j)),.13]],[.015,.018,.002],[0xffffff,soft[(j+4)%5]],{seg:8});
  const tail=link(body,0,-.06,-.27,(m,t,{hop})=>{m.rotation.y=.4*sin(t*1.8);m.rotation.x=.12*sin(t*1.8)-.3*hop});
  tube(kit,tail,[[0,0,.04],[.03,.02,-.1],[.09,.1,-.17],[.07,.22,-.16]],[.04,.032,.026,.02],[coat,five[3]],{seg:9});
  for(let j=-2;j<=2;j++)tube(kit,tail,[[.07,.21,-.16],[.07+j*.026,.29,-.15],[.06+j*.05,.37-.016*j*j,-.17]],[.014,.028,.003],[five[j+2],soft[j+2]],{seg:7});
  circlet(head,.098,.14,.126,.034);collar(body,-.03,.13,.1,.018)
 }

 if(bird){
  head.position.set(0,.1,.085);torso(.158,.162,.166);skull(.184,.166,.158);
  tube(kit,head,[[0,-.014,.125],[0,-.02,.19],[0,-.056,.216]],[.044,.035,.003],[0xffdf70,0xff9a1e],{seg:12});mouth=null;
  for(const s of sides)plume(head,[[s*.1,.05,.11],[s*.16,.085,.07],[s*.23,.14,.01]],.02,[five[0],soft[0]],{seg:7});
  for(let j=-2;j<=2;j++){
   const crest=link(head,j*.018,.136,.01-abs(j)*.01,(m,t,{hop})=>{m.rotation.z=-j*.32+.05*sin(t*2.4+j);m.rotation.x=-.24+.06*cos(t*2+j)-.2*hop});
   const l=(.24-.022*abs(j))*grown;
   tube(kit,crest,[[0,0,0],[0,l*.45,.02],[0,l*.82,.0]],[.011,.007,.006],gold,{seg:6});
   ball(crest,0,l*.94,0,.03,.042,.014,five[j+2],12);ball(crest,0,l*.93,.01,.016,.024,.012,soft[j+2],10);orb(crest,0,l*.92,.022,.007,glow(0xffffff),6)
  }
  for(let row=0;row<3;row++)for(let j=-2;j<=2;j++){
   const a=(j+(row%2)*.5)*.36,y=.0-row*.045,scale=kit.carve(body,'scale',row%2?soft[(j+3)%5]:belly,.13*sin(a),y,.012+.118*cos(a));
   scale.scale.set(.12,.13,.12);scale.rotation.set(-.3,a,0)
  }
  wings(.13,.04,-.04,(wing,s)=>{
   for(let j=0;j<7;j++){
    const a=1.1-j*.26,l=(.46-.034*j)*grown;
    plume(wing,[[0,0,-j*.011],[s*cos(a)*l*.5,sin(a)*l*.5+.035,-j*.011],[s*cos(a)*l,sin(a)*l+.02,-j*.011-.03]],.043,[coat,five[j%5],deep[j%5]],{eye:tier>1&&j%2===0?j+1:-1,seg:9})
   }
   for(let j=0;j<5;j++){
    const a=.92-j*.3,l=.25-.018*j;
    plume(wing,[[0,0,.045],[s*cos(a)*l*.55,sin(a)*l*.55+.014,.045],[s*cos(a)*l,sin(a)*l,.03]],.032,[belly,0xffd27a,five[j]],{seg:8})
   }
   ball(wing,s*.03,.0,.04,.05,.055,.03,coat,16);gem(wing,s*.036,.004,.07,.021,2)
  },.26,.28,3);
  // Five long trains, two more once it has grown up.
  const n=tier>1?3:2;
  for(let i=-n;i<=n;i++){
   const train=link(body,i*.012,-.05,-.15,(m,t,{hop,dance})=>{m.rotation.z=-i*(.3+.05*hop+(dance?.05:0))+.08*sin(t*1.9+i*.6);m.rotation.x=-.3+.09*cos(t*1.7+i*.5)+.2*hop});
   const l=(.66-.045*abs(i))*(.86+.07*tier),b=i*.02;
   plume(train,[[0,0,0],[b,l*.3,-.06],[b*2+.03*sin(i*2),l*.66,-.04],[b*3.4,l,.05]],.052,[coat,five[(i+6)%5],deep[(i+6)%5],five[(i+7)%5]],{eye:i+6,flat:.55});
   for(const s of sides)for(let j=0;j<3;j++)tube(kit,train,[[b*2,l*(.42+j*.15),-.02],[b*2+s*.04,l*(.47+j*.15),-.01],[b*2+s*.066,l*(.55+j*.15),.0]],[.007,.0125,.001],soft[(i+j+6)%5],{seg:6})
  }
  for(const s of sides){
   const foot=link(rig,s*.06,-.17,.03,(m,t,{hop})=>{m.rotation.x=.12*sin(t*2+s)+.6*hop});
   for(let k=-1;k<=1;k++)ball(foot,k*.02,-.022,.028-abs(k)*.006,.012,.012,.028,gold,10);
   cyl(foot,0,0,.004,.013,.05,gold,.013,8)
  }
  collar(body,.026,.134,.02)
 }

 let crown=.02,yaw=null,turn=0;
 if(titanLooks[id])({eyes,mouth,cheeks,crown=.02,yaw=-.16,turn=0}=titan(id,{kit,group,ball,cyl,ring,glow,compact,tube:(...a)=>tube(kit,...a),plume,link,orb,gem,rig,body,head,tier,grown,coat,belly,dark,torso,skull}));

 if(mouth)smile(kit,head,...mouth);
 const look=gaze(kit,head,{size:1.1,...eyes,iris,light:shine,rim:lynx?0x120d28:ink});
 blush(kit,head,...cheeks,.64,lynx||manta?0xff8fc6:0xff8fa2,1.1);
 // Children first: a batch swallows every mesh below it.
 for(const node of [...joints.map(([n])=>n).reverse(),head,body]){batch(node,true);batch(node)}
 const sparks=stardust(pet,id,grade,kit),aura=petAura(pet,id,{grade,mastery,lite:compact,head:head.position.y+crown});
 pet.aura=aura;
 const beat=temper(pet,id);
 pet.animate=t=>{
  const now=beat(t),{love,hop,squash,spin,nuzzle,look:glance,closed,dance,burst}=now;
  auraTime.value=t;
  const phase=t*(jade?2.7:turtle?1.6:swims||dragon?2.1:2.4);
  now.phase=phase;
  rig.rotation.y=(yaw??(manta?-.2:koi||dragon?-.3:turtle?-.34:-.16))+.1*sin(phase*.7)+spin;
  rig.rotation.z=(flies?.05:.015)*sin(phase*.8)+(dance?.16*sin(now.p*PI*6)*hop:0);
  rig.position.y=(flies?.034:.005)*sin(phase)+hop*(dance?.16:.13)+stretch(rig,squash,.18);
  head.rotation.z=.045*sin(phase+.41)+.24*love+.07*nuzzle;
  head.rotation.x=.045*cos(phase)-.2*hop+.12*love;
  head.rotation.y=glance+turn;
  look(closed);
  for(const [node,move] of joints)move(node,t,now);
  aura.burst(burst);
  sparks(t,hop,love,now.p)
 };
 pet.animate(0);return pet
}
