import {taper} from './skin.js?v=81652e3fa1a8';
import * as T from './three.module.min.js?v=81652e3fa1a8';
import {petGrowth,stardust} from './pet-evolution.js?v=81652e3fa1a8';
import {talent} from './pet-traits.js?v=81652e3fa1a8';
import {tube,smile,blush,gaze} from './pet-look.js?v=81652e3fa1a8';
import {temper,stretch,flick} from './pet-motion.js?v=81652e3fa1a8';

const cream=0xfff4dd,ink=0x31233f,gold=0xffbd45;
const coats=[
 [0xfff9df,0x302c46,0x82d550],[0xf8b3fc,0x6942bd,0x74fcfc],
 [0x51dbb8,0x117e88,0xff8065],[0xffceda,0xf44e8d,0xff87a8],
 [0xe9713a,0x6c3440,0xffc06a],[0x22bbbf,0x075681,0x95ef8d],
 [0xe4e3ff,0x63589b,0xb2e5ff],[0x5850b9,0x282962,0x46ebff]
];

// A swept paddle with a round leading edge and a softly scalloped trail. The
// lighter web sits proud of both faces, so it never cuts into the body.
// Mirror the rig, not the normals, for the opposite side of the body.
function paddle(scale){
 const shape=new T.Shape(),x=v=>.52+(v-.52)*scale,y=v=>.06+(v-.06)*scale;
 shape.moveTo(x(0),y(-.24));
 shape.bezierCurveTo(x(.06),y(.3),x(.5),y(.66),x(.96),y(.5));
 shape.bezierCurveTo(x(1.08),y(.42),x(1),y(.14),x(.84),y(-.02));
 shape.quadraticCurveTo(x(.79),y(-.1),x(.7),y(-.1));
 shape.quadraticCurveTo(x(.64),y(-.27),x(.49),y(-.26));
 shape.quadraticCurveTo(x(.38),y(-.43),x(.23),y(-.4));
 shape.quadraticCurveTo(x(.06),y(-.4),x(0),y(-.24));
 return shape
}
export function fin(parent,kit,side,length,width,color,edge){
 const wing=new T.Group();parent.add(wing);
 wing.scale.set(side*length,width,width);
 const slab=(name,scale,depth)=>kit.geo('fin'+name,()=>new T.ExtrudeGeometry(paddle(scale),
  {depth,bevelThickness:.045,bevelSize:.035,bevelSegments:kit.compact?1:3,curveSegments:kit.compact?4:9}).translate(0,0,-depth/2));
 kit.mesh(wing,slab('Base',1,.05),color,0,0,0);
 kit.mesh(wing,slab('Web',.7,.1),edge,.05,0,0);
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
  fn(m,0,0);joints.push([m,fn]);return m
 };
 pet.scale.setScalar(1.36+.128*petGrowth(grade));
 kit.carve(body,'petChest',kit.pelt(coat),0,-.044,-.05).scale.set(.148,.142,.167);
 ball(body,0,-.079,.05,.111,.099,.12,cream,26);
 kit.carve(head,'petFace',kit.pelt(coat)).scale.set(axolotl?.225:.191,manta?.111:.164,.159);
 if(panda||red){
  ball(head,0,-.054,.132,red?.072:.08,.049,.05,0xfffaf0,24);
  ball(head,0,-.033,.181,.024,.016,.014,ink,16);dot(head,-.007,-.026,.193,.0045,0xffe9e4);
  smile(kit,head,-.058,.18,.0125);
  for(const s of sides){
   const ear=link(head,.128*s,red?.112:.126,.004,(m,t)=>{m.rotation.z=-s*(.43+.05*Math.sin(t*2.1)+.22*flick(t,id+s))});
   if(panda){ball(ear,0,0,0,.071,.071,.052,dark,20);ball(ear,0,-.006,.027,.046,.046,.032,0xf3aab1,18)}
   else{
    // Round ears with a pale rim, and the white mask of a red panda.
    ball(ear,0,.034,0,.063,.079,.034,0xfff3df,20);ball(ear,0,.029,.014,.046,.06,.029,dark,18);
    ball(head,s*.067,.071,.129,.026,.021,.014,0xfff3df,14).rotation.set(-.35,s*.35,s*.4);
    ball(head,s*.146,-.038,.083,.034,.046,.05,0xfff3df,18).rotation.z=s*.5;
    ball(head,s*.093,-.047,.135,.012,.034,.012,dark,12).rotation.set(0,s*.6,s*.42)
   }
  }
  if(red){
   const tail=link(rig,.104,-.09,-.144,(m,t)=>{m.rotation.z=-.82+.36*Math.sin(t*2.62);m.rotation.x=-.38});
   taper(tail,Array.from({length:8},(_,j)=>{
    const r=.05+.026*Math.sin(j*.42);
    return [.045*Math.sin(j*.55),j*.055,-.012*j,r,r,j===7?dark:j%2?0xb9502c:accent]
   }),kit.compact?10:20);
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
  ball(shell,0,0,0,.23,.19,.22,dark,28);
  ring(shell,0,-.045,0,.219,.016,0xfff0cf,true,36);
  // One crown plate, six around it, each lying flat on the dome.
  for(let j=0;j<7;j++){
   const a=(j-1)*Math.PI/3+.5,tilt=j?.86:0;
   const plate=group(shell,.215*Math.sin(tilt)*Math.sin(a),.176*Math.cos(tilt),.206*Math.sin(tilt)*Math.cos(a));
   plate.rotation.order='YXZ';plate.rotation.y=a;plate.rotation.x=tilt;
   cyl(plate,0,.006,0,j?.066:.074,.022,j?0x3ba394:0x57c4a4,j?.08:.088,6);
   cyl(plate,0,.019,0,.036,.006,0x8fe3bd,.05,6)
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
  tube(kit,head,[[0,-.03,.136],[0,-.037,.176],[0,-.058,.193]],[.03,.022,.003],0xffb640,{seg:12});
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
    const paw=link(body,s*.108,j<0?-.116:-.071,j*.099,(m,t,hop)=>{m.rotation.x=s*j*(.12+hop)*Math.cos(t*3)});
    ball(paw,0,-.041,0,.056,.073,.062,axolotl?0xff9db8:dark,20);
    ball(paw,0,-.071,.0525,.0195,.0155,.012,0xffb7a4,12);
    for(let k=-1;k<=1;k++)dot(paw,k*.018,-.047-Math.abs(k)*.004,.0575,.0078,0xffb7a4)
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
     ball(panel,s*len,0,z,len*ratio,.105*ratio,.029,c,26)
    }
    for(let i=0;i<=tier;i++)dot(panel,s*(len*1.61-i*.027),.035-i*.022,.046,.016,i%2?cream:jewel)
   }
  }else if(manta||turtle){
   const wing=link(body,s*(turtle?.128:.107),turtle?-.085:0,turtle?.03:-.012,(m,t)=>{m.rotation.z=s*((turtle?-.32:.02)+(turtle?.22:.32)*Math.sin(t*(turtle?2.2:2.7)));m.rotation.x=turtle?.55:.5});
   fin(wing,kit,s,(turtle?.176:.315)+.02*tier,turtle?.125:.235,coat,turtle?0x9cebc6:0x7f86ec);
   if(manta)for(let j=0;j<4+tier;j++)dot(wing,s*(.09+j*.036),.025+.034*Math.sin(j*2.1),.021,.0065+.003*(j%3),j%3?0xdffcff:jewel)
  }else if(axolotl){
   const gill=link(head,s*.173,.03,0,(m,t)=>{m.rotation.z=s*.114*Math.sin(t*3.8)});
   for(let j=-1;j<=1;j++){
    const frond=group(gill);frond.rotation.z=s*(.346+j*.78);
    leaf(frond,.079*s,0,0,.106,accent,Math.PI/2);
    for(let q=0;q<3+tier;q++)leaf(frond,s*(.075+q*.019),.029,.005,.036,q%2?0xff749c:0xffadc3,-s*.58);
    dot(frond,.173*s,0,.01,.019,tier?jewel:cream)
   }
  }else if(owl||peacock){
   // A folded wing: one round shoulder over three rows of flight feathers.
   const wing=link(body,s*.138,.036,-.022,(m,t,hop)=>{m.rotation.z=s*(.3+.05*Math.sin(t*2.4)+hop*(1.15+.55*Math.sin(t*22)))});
   const tones=owl?[0x8a7bd1,0xa99be6,dark]:[0x1e8fbe,0x7fe3a4,dark];
   for(let j=0;j<4+Math.min(tier,2);j++)tube(kit,wing,[[0,-.02,-.012*j],[s*(.024+.008*j),-.11-.008*j,-.016*j],[s*(.012+.018*j),-.2+.012*j,-.02*j]],[.032,.034,.006],tones[(j+2)%3],{seg:10}).scale.z=.8;
   ball(wing,s*.008,-.042,.008,.038,.07,.056,tones[0],20);
   for(let j=0;j<3;j++)ball(wing,s*.038,-.02-.027*j,.022-.012*j,.011,.014,.016,owl?0xd9d1ff:accent,10);
   for(let j=-1;j<=1;j++)ball(body,s*.052+j*.02,-.181,.075,.013,.012,.026,0xffb640,12)
  }
  if(owl)ball(head,s*.071,.002,.114,.092,.1,.058,0xfffaf0,24);
  if(panda)ball(head,s*.082,-.004,.132,.056,.068,.024,dark,20).rotation.set(0,s*.34,s*.5);
  for(let j=0;j<tier;j++)leaf(head,s*(.039+j*.027),.124-j*.025,.1+j*.01,.039,j%2?accent:jewel,-s*.66)
 }
 if(owl){
  // A crescent over the brow, and small chevrons across the breast.
  tube(kit,head,[[-.036,.1,.143],[-.02,.077,.156],[.012,.074,.158],[.034,.098,.145]],[.0015,.0085,.0085,.0015],0xffdc86,{seg:7});
  for(const [x,y] of [[-.04,-.07],[0,-.062],[.04,-.07],[-.021,-.103],[.021,-.103],[0,-.138]])ball(body,x,y,.05+.12*Math.sqrt(1-(x/.111)**2-((y+.079)/.099)**2),.0095,.0135,.005,0xcabff0,10)
 }
 if(!panda&&!red&&!owl&&!peacock)smile(kit,head,-.045,manta?.146:.157,.013,manta?0xc9ccff:0x3a2540);
 const wide=manta||turtle;
 const look=gaze(kit,head,{x:manta?.098:axolotl?.096:.08,y:manta?.016:.006,z:owl?.166:manta?.128:axolotl?.137:.147,yaw:wide?.5:.36,
  size:owl?1.16:panda?.94:1.02,iris:[0x5b8f3a,0x2f9fc0,0xe4664c,0xe0508a,0xc9791c,0x1b9a86,0x5f74d8,0x18a9c9][id-22],light:[0xd9f7a0,0xb8fff6,0xffd3a8,0xffc9dc,0xffe39a,0xbdf7c4,0xcfe6ff,0xb5fbff][id-22]});
 blush(kit,head,axolotl?.158:.13,-.034,axolotl?.108:.108,.72,axolotl?0xff7fa0:0xff94a2);
 if(tier)dot(head,0,owl?.128:.119,.121,.023,jewel);
 for(const [node] of joints){batch(node,true);batch(node)}
 batch(head,true);batch(head);batch(body,true);batch(body);
 const gleam=stardust(pet,id,grade,kit),beat=temper(pet,id);
 pet.animate=t=>{
  const {p,love,hop,squash,spin,nuzzle,look:glance,closed}=beat(t);
  rig.rotation.y=(wide?-.3:-.14)+.12*Math.sin(t*1.81)+spin;
  rig.rotation.z=wide?.05*Math.sin(t*1.35):0;
  rig.position.y=(butterfly||manta?.04:.004)*Math.sin(t*2.57)+hop*.125+stretch(rig,squash,.19);
  head.rotation.z=.05*Math.sin(t*2.42)+.27*love+.07*nuzzle;
  head.rotation.y=glance*(owl?1.7:1);head.rotation.x=.12*love-.14*hop;
  look(closed);
  for(const [node,move] of joints)move(node,t,hop);
  gleam(t,hop,love,p)
 };
 pet.animate(0);
 return pet
}
