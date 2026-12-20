import {taper} from './skin.js?v=2b3c6ff6554f';
import * as T from './three.module.min.js?v=2b3c6ff6554f';
import {petGrowth,stardust} from './pet-evolution.js?v=2b3c6ff6554f';
import {talent} from './pet-traits.js?v=2b3c6ff6554f';

const cream=0xfff4dd,ink=0x31233f,gold=0xffbd45;
const coats=[
 [0xfff9df,0x302c46,0x82d550],[0xf8b3fc,0x6942bd,0x74fcfc],
 [0x51dbb8,0x117e88,0xff8065],[0xffceda,0xf44e8d,0xff87a8],
 [0xe6662f,0x6c3033,0xffba56],[0x22bbbf,0x075681,0x95ef8d],
 [0xe4e3ff,0x63589b,0xb2e5ff],[0x5850b9,0x282962,0x46ebff]
];

// A swept fin with a taper, a rounded leading edge and a trailing notch.
// Mirror the rig, not the normals, for the opposite side of the body.
export function fin(parent,kit,side,length,width,color,edge){
 const shape=new T.Shape();
 shape.moveTo(0,-.26);
 shape.bezierCurveTo(.1,.36,.53,.68,1,.54);
 shape.bezierCurveTo(.64,.33,.81,-.02,.62,-.32);
 shape.quadraticCurveTo(.45,-.16,.26,-.58);
 shape.lineTo(0,-.26);
 const wing=new T.Group();parent.add(wing);
 wing.scale.set(side*length,width,width);
 const geo=new T.ExtrudeGeometry(shape,{depth:.044,bevelThickness:.037,bevelSize:.028,bevelSegments:2,curveSegments:kit.compact?4:8});
 kit.mesh(wing,geo,color,0,0,0);
 for(let i=0;i<3;i++){
  const x=.35+i*.139;
  kit.ball(wing,x,.048+i*.109,.075,.18-i*.021,.059,.037,i===1?cream:edge,9).rotation.z=.54
 }
 return wing
}

export function islandPet(pet,id,grade,kit){
 const {group,ball,bar,cyl,ring,glow,batch}=kit;
 const [coat,dark,accent]=coats[id-22],sides=[-1,1];
 const panda=id===22,butterfly=id===23,turtle=id===24,axolotl=id===25,red=id===26,peacock=id===27,owl=id===28,manta=id===29;
 const {tier}=talent(id,Math.min(grade+1,10),grade===10);
 const rig=group(pet),body=group(rig),head=group(rig,0,manta?0:turtle?.024:.065,.085),joints=[];
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,10);
 const leaf=(p,x,y,z,r,c,angle)=>{ball(p,x,y,z,r*.38,r,r*.25,c,10).rotation.z=angle};
 const jewel=tier===3?glow(0xfff3b3):gold;
 const link=(p,x,y,z,fn)=>{
  const m=group(p,x,y,z);
  joints.push([m,fn]);return m
 };
 pet.scale.setScalar(1.36+.128*petGrowth(grade));
 kit.carve(body,'petChest',kit.pelt(coat),0,-.044,-.05).scale.set(.148,.142,.167);
 ball(body,0,-.084,.054,.106,.095,.116,cream,14);
 kit.carve(head,'petFace',kit.pelt(coat)).scale.set(axolotl?.225:.191,manta?.111:.164,.159);
 if(panda||red){
  ball(head,0,-.058,.135,.087,.054,.048,cream);
  ball(head,0,-.038,.182,.027,.016,.014,ink);
  for(const s of sides){
   const ear=link(head,.133*s,.131,.009,(m,t)=>{m.rotation.z=-s*(.43+.074*Math.sin(t*4))});
   if(panda){dot(ear,0,0,0,.078,dark);dot(ear,0,0,.028,.059,0xeea0a7)}
   else{
    cyl(ear,0,.018,0,.004,.169,cream,.078,5);
    cyl(ear,0,.016,.024,.003,.112,dark,.059,5);
    leaf(head,s*.106,.052,.127,.06,cream,-s*.41);
    leaf(head,s*.133,-.043,.111,.078,cream,-s*1.094)
   }
  }
  if(red){
   const tail=link(rig,.104,-.09,-.144,(m,t)=>{m.rotation.z=-.82+.36*Math.sin(t*2.62);m.rotation.x=-.38});
   taper(tail,Array.from({length:8},(_,j)=>{
    const r=.043+.005*j;
    return [.032*Math.sin(j*.64),j*.055,0,r,r,j===7?cream:j%2?dark:accent]
   }),kit.compact?10:18);
   for(let j=0;j<tier;j++)leaf(tail,-.04+j*.034,.46,.03,.065,j%2?gold:coat,.55-j*.34)
  }else{
   const cane=link(rig,.169,-.099,.135,(m,t)=>{m.rotation.z=-.28+Math.sin(t*2.6)*.075});
   for(let j=0;j<2+tier;j++){
    cyl(cane,0,j*.084,0,.018,.082,0x61ab48);cyl(cane,0,j*.084+.037,0,.022,.012,accent);
    leaf(cane,j%2?-.035:.036,j*.084+.072,0,.058,j%2?0x419944:accent,j%2?.74:-.74)
   }
  }
 }
 if(turtle){
  const shell=group(body,0,.044,-.108);
  ball(shell,0,0,0,.23,.19,.22,dark);
  ring(shell,0,-.036,0,.223,.023,cream,true);
  for(let j=0;j<7;j++){
   const a=j*.898;
   ball(shell,.145*Math.sin(a),.106,.14*Math.cos(a),.079,.061,.078,0x48ac84,9)
  }
  for(let j=-tier;j<=tier;j++){
   const sprig=group(shell,j*.058,.137,0);sprig.rotation.z=-j*.31;
   for(const s of sides)bar(sprig,[0,.051,0],[.044*s,.109,0],.014,accent);
   cyl(sprig,0,.074,0,.013,.15,accent,.02,8);
   dot(sprig,0,.155,0,.021,jewel)
  }
 }
 if(peacock){
  const fan=link(rig,0,-.15,-.162,(m,t,hop)=>{m.rotation.z=.073*Math.cos(t*2);m.rotation.x=-.3+.28*hop});
  const n=3+tier;
  for(let j=-n;j<=n;j++){
   const plume=group(fan);plume.rotation.z=j*1.34/n;
   const h=.465+.038*tier-.036*Math.abs(j/n);
   leaf(plume,0,h*.57,0,h*.55,j%2?0x129c87:0x14bb85,0);
   for(const [r,z,c] of [[.114,.066,gold],[.084,.079,dark],[.055,.091,accent]])leaf(plume,0,h*.91,z,r,c,0);
   dot(plume,0,h*.91,.109,.013,jewel)
  }
 }
 if(peacock||owl){
  cyl(head,0,-.052,.165,.038,.087,gold,.002,7).rotation.x=-.76;
  for(let j=-1;j<=1;j++){
   const tuft=group(head,0,.121,.02);tuft.rotation.z=j*.53;
   leaf(tuft,0,.079,0,.064,owl?dark:accent,0);dot(tuft,0,.139,0,.017,jewel)
  }
 }
 if(manta||axolotl){
  const tail=link(body,0,-.04,-.157,(m,t)=>{m.rotation.y=.57*Math.sin(3*t);m.rotation.x=.46+.12*Math.sin(t*3)});
  taper(body,Array.from({length:9},(_,i)=>{
   const r=.061-i*.005;
   return [.029*Math.sin(i*.74),-.04,-.107-i*.05,r,r,i===8?jewel:coat,tail,Math.min(1,i*.33)]
  }))
 }
 for(const s of sides){
  if(panda||red||axolotl){
   for(const j of [-1,1]){
    const paw=link(body,s*.111,j<0?-.116:-.071,j*.099,(m,t,hop)=>{m.rotation.x=s*j*(.23+hop)*Math.cos(t*3)});
    ball(paw,0,-.041,0,.056,.074,.062,axolotl?accent:dark);
    dot(paw,0,-.068,.039,.021,0xffad98)
   }
  }
  if(butterfly){
   bar(head,[.064*s,.145,0],[.116*s,.251,0],.008,dark);dot(head,.116*s,.251,0,.023,jewel);
   const wing=link(body,.072*s,0,-.067,(m,t,hop)=>{m.rotation.y=s*(.43+(.37+hop*.12)*Math.sin(t*5.63))});
   for(let j=0;j<2;j++){
    const panel=group(wing);
    panel.rotation.z=s*(j?-.39:.71);
    const len=(j?.15:.212)+.013*tier;
    for(const [ratio,z,c] of [[1,0,dark],[.91,.014,j?0xf886d7:accent],[.72,.021,j?0xffcc83:0xb670fe]]){
     ball(panel,s*len,0,z,len*ratio,.105*ratio,.029,c,14)
    }
    for(let i=0;i<=tier;i++)dot(panel,s*(len*1.61-i*.027),.035-i*.022,.046,.016,i%2?cream:jewel)
   }
  }else if(manta||turtle){
   const wing=link(body,s*.107,0,-.012,(m,t)=>{m.rotation.z=s*(.16+.38*Math.sin(t*3.11));m.rotation.x=turtle?.83:.31});
   fin(wing,kit,s,(turtle?.188:.339)+.024*tier,turtle?.127:.254,coat,accent);
   if(manta)for(let j=0;j<tier+1;j++)dot(wing,s*(.17+j*.05),.046+j*.01,.031,.015,jewel)
  }else if(axolotl){
   const gill=link(head,s*.173,.03,0,(m,t)=>{m.rotation.z=s*.114*Math.sin(t*3.8)});
   for(let j=-1;j<=1;j++){
    const frond=group(gill);frond.rotation.z=s*(.346+j*.78);
    leaf(frond,.079*s,0,0,.106,accent,Math.PI/2);
    for(let q=0;q<3+tier;q++)leaf(frond,s*(.075+q*.019),.029,.005,.036,q%2?0xff749c:0xffadc3,-s*.58);
    dot(frond,.173*s,0,.01,.019,tier?jewel:cream)
   }
  }else if(owl||peacock){
   const wing=link(body,s*.105,-.008,0,(m,t,hop)=>{m.rotation.z=s*(.34+(.23+hop)*Math.sin(t*4.5))});
   for(let j=0;j<4+tier;j++)leaf(wing,s*(.094+.023*j),-.112+.032*j,-.013*j,.118,owl?j%2?dark:0x988bdd:j%2?accent:dark,-s*.91)
  }
  const x=s*.079;
  if(owl)dot(head,x,0,.113,.098,cream);
  if(panda)ball(head,x,.002,.134,.067,.076,.026,dark).rotation.z=s*.43;
  const eye=link(head,x,.002,owl?.194:.149,(m,t)=>{m.scale.y=(t+id*.2)%3.7<.113?.087:1});
  eye.rotation.y=s*.36;
  if(!manta&&!owl){
   const cheek=ball(head,s*.114,-.034,.129,.027,.012,.009,0xff8a97,8);
   cheek.rotation.y=s*.65
  }
  if(owl)ring(eye,0,0,0,.067,.01,tier?gold:dark);
  ball(eye,0,0,0,.042,.051,.026,ink);
  ball(eye,0,-.015,.014,.031,.026,.016,accent);
  dot(eye,0,.002,.019,.026,ink);
  dot(eye,-.014,.023,.039,.013,glow(0xffffff));dot(eye,.016,-.013,.037,.007,cream);
  ball(head,s*.13,-.038,.112,.028,.013,.01,0xff96a3);
  if(!panda&&!red&&!owl&&!peacock)bar(head,[0,-.06,.15],[s*.025,-.05,.154],.007,ink);
  for(let j=0;j<tier;j++)leaf(head,s*(.039+j*.027),.124-j*.025,.1+j*.01,.039,j%2?accent:jewel,-s*.66)
 }
 if(tier)dot(head,0,.119,.121,.023,jewel);
 for(const [node] of joints){batch(node,true);batch(node)}
 batch(head,true);batch(head);batch(body,true);batch(body);
 const gleam=stardust(pet,id,grade,kit);
 let start=-3,action;
 pet.animated=true;
 pet.react=k=>{
  if(k!=='play'&&k!=='pet')return false;
  action=k;start=performance.now()/1000;return true
 };
 pet.animate=t=>{
  const p=Math.max(0,Math.min(1,(t-start)/1.35)),pulse=Math.sin(p*Math.PI);
  const love=action==='pet'?pulse:0,hop=action==='play'?pulse:0;
  rig.rotation.y=(manta||turtle?-.55:-.14)+.14*Math.sin(t*1.81)+(action==='play'?2*Math.PI*p*p*(3-2*p):0);
  rig.position.y=(butterfly||manta||owl?.044:.013)*Math.sin(t*2.57)+hop*.117;
  head.rotation.z=.064*Math.sin(t*2.42)+.33*love;
  for(const [node,move] of joints)move(node,t,hop);
  gleam(t,hop,love)
 };
 pet.animate(0);
 return pet
}
