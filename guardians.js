import {taper} from './skin.js?v=559273b3b526';
import {talent} from './pet-traits.js?v=559273b3b526';
import {petGrowth,regalia,stardust} from './pet-evolution.js?v=559273b3b526';
import {tube,arc,smile,blush,gaze,ink} from './pet-look.js?v=559273b3b526';
import {temper,stretch,flick} from './pet-motion.js?v=559273b3b526';
import {fin} from './island-pets.js?v=559273b3b526';
// The large companions use a separate articulated torso, head and tail.
const palettes=[
 [0xb87548,0xffe9c4,0x6fa36a],[0x4b7fbe,0xe2f7f2,0x7cc26a],[0xfdf1dc,0xe2583a,0xd98a2b],
 [0xfff4ec,0xffa79b,0xffc765],[0x186c79,0x82d3be,0xe2ad52],[0xc9833f,0xfff2d8,0x7a4433]
];
const lashes=[0xb6efa2,0xa6f1ff,0xffdf92,0xffd9f0,0,0xffd48a];
export function guardian(pet,id,grade,kit){
 const {group,ball,cyl,batch}=kit,stage=petGrowth(grade);
 const [fur,light,accent]=palettes[id-16],gold=0xefb950;
 const {PI,cos,sin}=Math,sides=[-1,1],rig=group(pet),parts=[];
 const deer=id===16,whale=id===17,fox=id===18,horse=id===19,griffin=id===21;
 const flying=horse||griffin;
 const head=group(rig,0,.086,.144),body=group(rig,0,-.015,-.07);
 const {tier}=talent(id,Math.min(10,grade+1),grade===10);
 const size=1.36+.128*stage;pet.scale.setScalar(size);
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,12);
 function joint(parent,x,y,z,animate){
  const node=group(parent,x,y,z);parts.push({node,animate});return node
 }
 function leaf(p,x,y,z,w,h,c,a){
  const m=ball(p,x,y,z,w,h,w*.53,c,14);m.rotation.z=a;return m
 }
 kit.carve(body,'petChest',kit.pelt(fur)).scale.set(.172,.155,whale?.303:.23);
 ball(body,0,-.045,.038,whale?.152:.143,.122,whale?.268:.204,horse?0xffe6da:fox?0xfffbf2:light,28);
 kit.carve(head,'petFace',kit.pelt(griffin?light:fur)).scale.set(whale?.212:.191,.158,.162);
 if(whale){
  ball(head,0,-.058,.022,.186,.098,.15,light,28);
  tube(kit,head,[[-.108,-.036,.142],[-.05,-.066,.175],[0,-.071,.182],[.05,-.066,.175],[.108,-.036,.142]],[.0025,.0042,.0045,.0042,.0025],0x35527e,{seg:6})
 }else if(griffin){
  // One hooked beak with a short lower half.
  tube(kit,head,[[0,-.022,.13],[0,-.026,.19],[0,-.046,.222],[0,-.079,.221]],[.049,.041,.024,.004],gold,{seg:12});
  ball(head,0,-.07,.166,.026,.014,.028,0xd8932f,12)
 }else{
  const [w,h,d]=deer?[.074,.05,.072]:horse?[.083,.055,.074]:[.079,.05,.066];
  ball(head,0,-.054,.143,w,h,d,horse?0xffd3c7:fox?0xfffaf0:light,24);
  if(horse)for(const s of sides)ball(head,s*.025,-.043,.213,.007,.009,.005,0xc97b78,10);
  else{
   ball(head,0,-.03,.208,.023,.016,.014,ink,16);dot(head,-.007,-.023,.219,.0045,0xffe9e4)
  }
  smile(kit,head,-.056,horse?.216:.209,.0125)
 }
 const look=gaze(kit,head,{x:whale?.117:.089,y:whale?.022:.012,z:whale?.128:.139,yaw:whale?.56:.37,iris:[0x3f8a52,0x2f7fb4,0xd97a16,0xb65a9b,0,0xb06a1e][id-16],light:lashes[id-16]});
 blush(kit,head,whale?.155:.131,-.031,whale?.103:.106,.72);
 for(const s of sides){
  if(fox){
   // Painted brow and cheek strokes of a shrine fox.
   leaf(head,.122*s,.062,.122,.0085,.03,light,-s*1).rotation.y=s*.5;
   leaf(head,.151*s,-.012,.088,.0075,.026,light,-s*1.25).rotation.y=s*.9
  }
  if(!whale){
   const ear=joint(head,.128*s,.108,-.004,(m,t)=>{m.rotation.z=-s*((deer?1.02:.36)+.24*flick(t,id+s,1.1))});
   ear.rotation.z=-s*(deer?1.02:.36);
   const l=fox?.185:deer?.15:.118;
   tube(kit,ear,[[0,-.03,0],[0,l*.4,0],[s*.006,l*.94,-.004]],deer?[.042,.052,.01]:[.062,.052,.01],griffin?fur:fur,{seg:14}).scale.z=.6;
   tube(kit,ear,[[0,-.008,.026],[0,l*.4,.03],[s*.004,l*.76,.014]],deer?[.022,.031,.004]:[.036,.032,.004],fox?light:0xffb7a8,{seg:12}).scale.z=.6;
   for(const d of [-1,1]){
    const leg=joint(body,s*.101,-.06,d*.114,(m,t,hop)=>{m.rotation.x=s*d*(.08+.5*hop)*cos(4*t)-.35*hop*d});
    const hoof=horse?0xf0b95a:deer?0x6d4638:griffin?gold:light;
    ball(leg,0,-.05,0,.061,.107,.066,griffin&&d>0?light:fur,20);
    ball(leg,0,-.131,.012,.056,.043,.064,hoof,18);
    if(griffin||fox)for(let j=-1;j<=1;j++)ball(leg,j*.025,-.146,.062,.016,.015,.017,griffin?0xf7d98f:0xffffff,10);
    if(stage>0)cyl(leg,0,-.094,0,.055,.02,gold)
   }
  }
  if(deer){
   const branch=group(head,.074*s,.118,-.012),bark=0xd6a25a;
   branch.scale.setScalar(1+.12*tier);
   tube(kit,branch,[[0,-.02,0],[s*.052,.07,-.004],[s*.082,.14,-.012],[s*.066,.226,-.03]],[.023,.018,.014,.006],bark);
   tube(kit,branch,[[s*.058,.08,-.004],[s*.12,.112,.02],[s*.146,.17,.026]],[.014,.011,.005],bark,{seg:8});
   tube(kit,branch,[[s*.081,.143,-.012],[s*.036,.176,.02],[s*.02,.212,.03]],[.011,.009,.004],bark,{seg:8});
   // New leaves at the tips and one open blossom on each side.
   for(const [x,y,z,a] of [[.066,.238,-.03,.35],[.15,.182,.026,-.5],[.014,.222,.03,.7]]){
    leaf(branch,s*(x+.013),y+.013,z,.014,.032,accent,-s*(a+.65));
    leaf(branch,s*(x-.013),y+.013,z,.014,.032,0x92c874,s*(.75-a))
   }
   for(let j=0;j<5;j++){
    const a=j*PI*.4;ball(branch,s*.1+.017*sin(a),.108+.017*cos(a),.026,.0125,.0125,.007,0xffc3cf,10)
   }
   dot(branch,s*.1,.108,.032,.0095,gold);
   // Fawn spots follow the curve of the back.
   for(const [a,z,r] of [[.5,-.02,.019],[.86,.045,.014],[.92,-.075,.02],[.46,-.115,.015],[1.2,-.02,.014]]){
    const k=Math.sqrt(1-(z/.23)**2),spot=ball(body,s*.171*k*sin(a),.155*k*cos(a),z,r,.006,r*1.15,0xffeccb,12);
    spot.rotation.z=-s*a
   }
  }
  if(whale||flying){
   const wing=joint(body,s*(whale?.13:.112),whale?-.02:.046,whale?.04:-.014,(m,t,hop)=>{
    m.rotation.z=s*(whale?-.5+.2*sin(2.1*t)+.5*hop:.3+(.2+.34*hop)*sin(3.8*t));m.rotation.y=s*.24*cos(t*(whale?2.1:3.8))
   });
   if(whale)fin(wing,kit,s,.232+.02*tier,.15,fur,0x9fd8ea).rotation.x=-.5;
   else for(let j=0;j<7;j++){
    const feather=group(wing);feather.rotation.z=s*(.62-j*.2);
    const length=.33+.018*stage+.024*tier-j*.026,z=-.011*j;
    const tone=horse?[0xffb3a7,0xffd08a,0xfff0dc][j%3]:j%2?accent:fur;
    tube(kit,feather,[[0,0,z],[s*length*.55,.012,z],[s*length,-.006,z-.01]],[.026,.043,.01],tone,{seg:10}).scale.z=.46;
    tube(kit,feather,[[s*.02,0,z*.46+.012],[s*length*.42,.01,z*.46+.017],[s*length*.74,0,z*.46+.012]],[.018,.029,.006],horse?0xfffaf4:light,{seg:8}).scale.z=.5
   }
  }
 }
 if(fox){
  // Nine tails at full growth. The tip is a sleeve on the same curve.
  const fan=grade>=8?4:grade>=5?3:grade>=2?2:1,path=[[0,-.02,.01],[-.02,.13,-.03],[.014,.3,-.02],[.05,.43,.03]],girth=[.03,.056,.082,.066,.022];
  for(let i=-fan;i<=fan;i++){
   const side=i<0?1:-1;
   const tail=joint(body,0,-.01,-.166,(m,t,hop)=>{m.rotation.z=i*(.351+.05*hop)+.07*sin(t*2+i);m.rotation.x=-.38-.09*cos(t+i)});
   const curve=path.map(([x,y,z])=>[x*side,y,z]);
   tube(kit,tail,curve,girth,fur,{seg:12});
   tube(kit,tail,curve,girth,i%2?0xf07a45:light,{from:.6,grow:1.06,seg:12})
  }
 }else if(whale){
  const tail=joint(body,0,0,-.135,(m,t)=>{
   m.rotation.x=.18+.25*cos(t*2);m.rotation.y=.4*sin(t*2)
  });
  taper(body,Array.from({length:9},(_,i)=>{
   const z=-i*.055,r=.153-i*.014;
   return [0,0,z-.055,r,r*.96,fur,tail,Math.min(1,Math.max(0,(i-1)/4))]
  }),kit.compact?10:22);
  for(const s of sides)fin(group(tail,0,0,-.354),kit,s,.19,.122,fur,0x9fd8ea).rotation.x=-PI/2;
  // Throat pleats.
  for(let j=-2;j<=2;j++)tube(kit,body,[[j*.044,-.128+j*j*.006,.2],[j*.05,-.166+j*j*.008,.08],[j*.044,-.16+j*j*.008,-.06]],[.002,.0045,.002],0xa9d5dc,{seg:5});
  // A little home island travels on its back: beach, meadow, trees and a house.
  const isle=group(body,0,-.008,-.045);isle.scale.setScalar(1.2);
  ball(isle,0,.132,-.02,.165,.036,.19,0xffe2a6,22);
  ball(isle,0,.147,-.02,.146,.046,.17,accent,22);
  for(const [x,z,h,r,c] of [[-.086,.045,.056,.047,0x4fa35e],[.092,-.055,.062,.052,0x5cb267],[-.07,-.106,.048,.042,0x86c95c],[.083,.062,.036,.034,0x86c95c]]){
   cyl(isle,x,.186+h*.3,z,.011,h,0x9b6a45,.014,8);
   ball(isle,x,.196+h,z,r,r*.94,r,c,14);ball(isle,x+r*.5,.18+h,z+r*.4,r*.62,r*.58,r*.62,c,12)
  }
  cyl(isle,0,.217,-.018,.045,.078,0xfff0d3,.047,16);
  cyl(isle,0,.284,-.018,.003,.074,0xe5614c,.066,16);
  ball(isle,0,.204,.028,.015,.022,.005,0x9c5b3c,12);dot(isle,0,.243,.026,.009,0xffd873);
  // The spout is a pair of round drops that parts at the top.
  const spout=joint(head,0,.15,.02,(m,t,hop)=>{const k=.72+.2*sin(t*2.6)+.6*hop;m.scale.set(.8+.2*k,k,.8+.2*k)});
  for(const s of sides){
   tube(kit,spout,[[0,0,0],[s*.008,.05,0],[s*.036,.086,0],[s*.06,.07,0]],[.01,.011,.013,.017],0xaeeaff,{seg:8})
  }
 }else{
  const tail=joint(body,0,.03,-.195,(m,t,hop)=>{m.rotation.z=(.24+.5*hop)*sin(t*(2+3*hop));m.rotation.x=.1*sin(t*1.6)});
  if(deer){
   ball(tail,0,.018,-.03,.04,.063,.034,fur,16).rotation.x=-.5;
   ball(tail,0,.012,-.046,.033,.054,.03,0xfff7e6,16).rotation.x=-.5
  }else if(horse){
   for(let j=0;j<5;j++)tube(kit,tail,[[0,0,.02],[(j-2)*.03,.02,-.09],[(j-2)*.05,-.09,-.14],[(j-2)*.036,-.17,-.1]],[.02,.032,.028,.004],[0xffb3a7,0xffd08a,0xffc6dd,0xffd08a,0xffb3a7][j],{seg:9})
  }else{
   tube(kit,tail,[[0,-.01,.02],[0,-.03,-.1],[.03,.05,-.19],[.05,.15,-.17]],[.026,.022,.02,.018],fur,{seg:10});
   ball(tail,.052,.165,-.168,.036,.056,.036,accent,14)
  }
  if(horse){
   // A swept mane: a forelock beside the horn and long locks down one cheek.
   const shades=[0xffb3a7,0xffc6dd,0xffd08a,0xffb3a7,0xffc6dd];
   for(let j=0;j<5;j++)tube(kit,head,[[.02-j*.006,.147-j*.006,.05-j*.03],[-.105-j*.006,.158-j*.014,.066-j*.034],[-.192-j*.004,.055-j*.006,.056-j*.032],[-.178-j*.008,-.07-j*.012,.05-j*.026],[-.215+j*.008,-.118-j*.01,.04-j*.022]],[.02,.034,.031,.022,.004],shades[j],{seg:10});
   for(const [x,c] of [[.0,0xffd08a],[.022,0xffc6dd]])tube(kit,head,[[x-.01,.148,.066],[x+.05,.152,.092],[x+.086,.108,.112]],[.016,.021,.004],c,{seg:9});
   tube(kit,head,[[0,.125,.082],[0,.2,.115],[0,.292,.147]],[.031,.021,.003],gold,{seg:12});
   for(let j=0;j<3;j++)arc(kit,head,0,.162+j*.034,.1175+j*.015,.0255-j*.005,.004,0xfff0c4,true)
  }
  if(griffin){
   for(let j=-2;j<=2;j++)tube(kit,head,[[j*.02,.13,.05],[j*.036,.186-.008*j*j,.012],[j*.05,.196-.013*j*j,-.055]],[.017,.026,.004],j%2?fur:accent,{seg:9});
   for(let j=0;j<9;j++){
    const a=(j-4)*.36;
    const ruff=kit.carve(body,'scale',j%2?0xffe3b2:light,.118*sin(a),.045-.05*cos(a),.09+.085*cos(a));
    ruff.scale.set(.15,.17,.16);ruff.rotation.set(-.35*cos(a),a*.7,0)
   }
  }
 }
 for(const {node} of [...parts].reverse())batch(node);
 regalia(head,id,grade,kit);
 batch(head,true);batch(head);batch(body);
 const sparkle=stardust(pet,id,grade,kit),beat=temper(pet,id);
 pet.animate=t=>{
  const {p,love,hop,squash,spin,nuzzle,look:glance,closed}=beat(t);
  sparkle(t,hop,love,p);
  rig.position.y=.08*hop+(whale||flying?.036:.004)*sin(t*2.5)+stretch(rig,squash,.17);
  rig.rotation.y=(whale?-.42:-.24)+.13*sin(t*1.64)+spin;
  rig.rotation.x=whale?.05*sin(t*2.5-1)-.3*hop:-.1*hop;
  head.rotation.z=.05*sin(t*2.2)+.26*love+.07*nuzzle;
  head.rotation.y=glance;
  head.rotation.x=.05*cos(t*2.5)-.2*hop+.12*love;
  look(closed);
  for(const {node,animate} of parts)animate(node,t,hop)
 };
 pet.animate(0);
 return pet
}
