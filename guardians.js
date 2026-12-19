import {petGrowth,regalia,stardust} from './pet-evolution.js?v=83454330927a';
// The large companions use a separate articulated torso, head and tail.
const palettes=[
 [0xab6743,0xf6dfad,0x58865b],[0x486ea1,0xc6edee,0x52967f],[0xf5e9cb,0xc9553d,0xcd852d],
 [0xffefe0,0xcb7768,0xffce75],[0x186c79,0x82d3be,0xe2ad52],[0xbc733b,0xffebcd,0x704032]
];
export function guardian(pet,id,grade,kit){
 const {group,ball,cyl,ring,bar,batch,silk}=kit,stage=petGrowth(grade);
 const [fur,light,accent]=palettes[id-16],gold=0xe4ae50,ink=0x302138;
 const {PI,cos,sin}=Math,sides=[-1,1],rig=group(pet),parts=[];
 const deer=id===16,whale=id===17,fox=id===18,horse=id===19,sea=id===20,griffin=id===21;
 const flying=horse||griffin;
 const head=group(rig,0,.086,.144),body=group(rig,0,-.015,-.07);
 const size=1.36+.128*stage;pet.scale.setScalar(size);
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,10);
 function joint(parent,x,y,z,animate){
  const node=group(parent,x,y,z);parts.push({node,animate});return node
 }
 function leaf(p,x,y,z,w,h,c,a){
  ball(p,x,y,z,w,h,w*.53,c,12).rotation.z=a
 }
 ball(body,0,0,0,.172,.155,whale?.303:.23,fur,22);
 ball(body,0,-.041,.032,.151,.127,.207,light,14);
 ball(head,0,0,0,whale?.212:.191,.158,.162,griffin?light:fur,24);
 ball(head,0,-.057,.133,.109,.066,griffin?.043:.077,whale?light:griffin?gold:fox?fur:light);
 if(griffin)cyl(head,0,-.076,.197,.006,.125,gold,.057,6).rotation.x=2.22;
 else if(!whale)ball(head,0,-.041,.211,.025,.016,.015,ink);
 for(const s of sides){
  const eye=joint(head,s*.089,.009,.143,(m,t)=>{m.scale.y=(t+id)%4<.12?.12:1});
  eye.rotation.y=s*.37;
  ball(eye,0,0,0,.037,.047,.017,ink);
  ball(eye,0,-.011,.009,.03,.031,.014,accent);
  ball(eye,0,.004,.019,.021,.03,.011,ink);
  dot(eye,-.011,.021,.029,.012,0xfffaf1);
  dot(eye,.011,-.015,.029,.005,0xfffaf1);
  if(fox||sea)leaf(head,.139*s,.041,.116,.014,.05,light,-s*.85);
  if(!whale){
   const ear=group(head,.137*s,.118,0);
   ear.rotation.z=-s*(deer?.97:.42);
   cyl(ear,0,.05,0,.009,fox?.196:.135,fur,.068,9);
   leaf(ear,0,.049,.029,.033,.068,fox?light:0xdc9684,0);
   for(const d of [-1,1]){
    const leg=joint(body,s*.103,-.06,d*.114,(m,t,hop)=>{m.rotation.x=s*d*(.12+.45*hop)*cos(4*t)});
    if(!sea){
     ball(leg,0,-.053,0,.061,.109,.066,fur,12);
     ball(leg,0,-.128,.015,.057,.048,.069,horse||deer?ink:light,12);
     if(stage>0)cyl(leg,0,-.094,0,.057,.025,gold)
    }else leaf(leg,s*.068,0,.025,.043,.141,light,-s*1.2)
   }
  }
  if(deer||sea){
   const branch=group(head,.084*s,.108,-.012);
   const a=[s*.106,.142,.001],b=[s*.126,.226,-.053];
   bar(branch,[0,0,0],a,.021,gold);bar(branch,a,b,.014,gold);
   for(const d of sides){
    const c=[a[0]+d*.084,.21,.038];
    bar(branch,a,c,.011,gold);
    leaf(branch,...c,.024,.054,deer?accent:light,-d*.43)
   }
   dot(branch,...b,.024,light);
   if(sea)for(let j=0;j<4;j++)leaf(head,s*(.172+.019*j),.037-j*.044,0,.036,.111,j%2?light:accent,-s*1.03)
  }
  if(whale||flying){
   const wing=joint(body,s*.12,.046,-.014,(m,t,hop)=>{
    m.rotation.z=s*((whale?-.4:.38)+(.27+.27*hop)*sin(3.8*t));m.rotation.y=s*.28*cos(t*3.8)
   });
   if(whale)leaf(wing,.136*s,0,0,.061,.197,light,-s*1.22);
   else for(let j=0;j<7;j++){
    const feather=group(wing);feather.rotation.z=s*(.53-j*.185);
    const length=.167+.009*stage-j*.013;
    ball(feather,s*length,0,-.015*j,length,.041,.02,j%2?light:accent,10);
    ball(feather,s*length*.76,0,.018-.015*j,length*.8,.036,.018,horse?fur:light,10)
   }
  }
 }
 if(fox){
  const fan=grade>=8?4:grade>=5?3:grade>=2?2:1;
  for(let i=-fan;i<=fan;i++){
   const tail=joint(body,0,0,-.166,(m,t)=>{m.rotation.z=i*.351+.07*sin(t*2+i);m.rotation.x=-.38-.09*cos(t+i)});
   leaf(tail,0,.244,0,.069,.235,i%2?light:fur,.09);
   leaf(tail,-.026,.411,0,.053,.111,i%2?fur:light,.28)
  }
 }else if(whale||sea){
  let parent=body;
  for(let i=0;i<6;i++){
   const part=joint(parent,0,0,i?-.064:-.129,(m,t)=>{
    m.rotation.x=.08+.091*cos(t*2-i*.48);m.rotation.y=.178*sin(t*2-i*.61)
   });
   dot(part,0,0,0,.137-i*.017,fur);
   if(sea)cyl(part,0,.139-i*.015,0,.001,.088,accent,.037,5);
   if(i===5)for(const s of sides)leaf(part,s*.077,0,-.036,.055,.135,light,-s*1.02);
   parent=part
  }
  if(whale){
   ball(body,0,.144,0,.172,.045,.202,accent);
   for(const s of sides)for(let j=0;j<3;j++){
    const h=.082+j*.051;
    cyl(body,s*(.063+j*.011),.164+h/2,(j-1)*.094,.002,h,j%2?0x31635a:0x438373,.051,7)
   }
   cyl(body,0,.244,.036,.032,.15,0xffedd3,.053,10);
   cyl(body,0,.339,.036,.002,.084,0xb84f3d,.059,8)
  }
 }else{
  const tail=joint(body,0,0,-.195,(m,t)=>{m.rotation.z=.45*sin(t*2)});
  ball(tail,0,-.024,-.063,.057,.123,.061,accent,12).rotation.x=.66;
  if(horse||griffin)for(let j=0;j<5;j++)leaf(head,0,.14-j*.018,-.028*j,.049,.134-j*.009,j%2?gold:accent,.27);
  if(horse)cyl(head,0,.199,.095,.001,.21,gold,.044,8).rotation.x=.31
 }
 if(stage>=1){
  ring(head,0,-.113,0,.148,.015,gold,true);
  dot(head,0,-.135,.171,.035,silk(accent))
 }
 if(stage>=2)for(const s of sides){
  for(let j=0;j<3;j++)leaf(body,s*(.15+.025*j),.056+j*.042,.087,.035,.089,j===1?gold:light,-s*.83)
 }
 if(stage>=3){
  const crown=group(head,0,horse?.307:.226,0);
  ring(crown,0,0,0,.081,.012,gold,true);
  for(let i=0;i<7;i++){
   const x=.08*sin(2*i*PI/7),z=.08*cos(2*i*PI/7);
   cyl(crown,x,.028,z,.004,.067,gold,.032,5);dot(crown,x,.064,z,.013,accent)
  }
 }
 for(const {node} of [...parts].reverse())batch(node);
 regalia(head,id,grade,kit);
 batch(head,true);batch(head);batch(body);
 const sparkle=stardust(pet,id,grade,kit);
 let start=-2,action;
 pet.animated=true;
 pet.react=k=>{
  if(!['play','pet'].includes(k))return false;
  action=k;start=performance.now()/1000;return true
 };
 pet.animate=t=>{
  const phase=Math.min(1,Math.max(0,(t-start)/1.35)),pulse=sin(PI*phase);
  const hop=action==='play'?pulse:0;
  sparkle(t,hop,action==='pet'?pulse:0);
  rig.position.y=.067*hop+(whale||flying||sea?.041:.011)*sin(t*2.5);
  rig.rotation.y=(whale||sea?-.59:-.24)+.18*sin(t*1.64)+(action==='play'?2*PI*phase*phase*(3-2*phase):0);
  head.rotation.z=.06*sin(t*2.2)+(action==='pet'?.37*pulse:0);
  head.rotation.x=.062*cos(t*2.5)-.22*hop;
  for(const {node,animate} of parts)animate(node,t,hop)
 };
 pet.animate(0);
 return pet
}
