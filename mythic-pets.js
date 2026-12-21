import {mythicData} from './mythic-data.js?v=06f03bfb0351';
import {sculpted} from './sculpt.js?v=06f03bfb0351';
import {petGrowth,stardust} from './pet-evolution.js?v=06f03bfb0351';
import {talent} from './pet-traits.js?v=06f03bfb0351';

const palettes=[
 [0xe9ffe5,0x248275,0x76e5ac,0x087478],
 [0x67dee0,0x245899,0xf28b82,0x633978],
 [0x464278,0x272945,0xcab5ff,0xf2a646]
];
const cream=0xfff1d3,amber=0xffc25e,ink=0x251c38;

// Individually hinged Blender parts. Only the eyes, crest, tail and
// appendages need their own transforms after the static surfaces are joined.
export function mythicPet(pet,id,grade,kit){
 const {geo,mesh,group,pelt,ball,glow,bar,batch,compact,mastery=0}=kit;
 const [coat,shade,tint,iris]=palettes[id-30],jade=id===30,sea=id===31,cat=id===32;
 const {tier}=talent(id,Math.min(10,grade+1),grade===10);
 const rig=group(pet),body=group(rig),head=group(rig,0,sea?.046:.083,.077),eyes=group(head);
 const wings=[],feet=[],tails=[];
 const piece=(parent,shape,color,x,y,z)=>{
  const name=shape+(compact?'L':'');
  return mesh(parent,geo('mythic:'+name,()=>sculpted(name,mythicData)),color,x,y,z)
 };
 const orb=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,9);
 pet.scale.setScalar(1.36+.128*petGrowth(grade));
 piece(head,jade?'jade':sea?'tide':'lynx',pelt(coat),0,0,0);
 kit.carve(body,'petChest',pelt(coat),0,-.046,-.068).scale.set(.145,.144,sea?.237:.16);
 ball(body,0,-.073,.042,.112,.11,.09,cream,12);
 const trim=grade===10?glow(0xffe8a8):amber;
 const tip=mastery>=3?glow(tint):tint;
 if(jade){
  piece(head,'horn',trim,0,.127,.044).scale.y=.68+.069*tier+.037*mastery;
  for(let i=0;i<4+tier;i++){
   const leaf=piece(body,'mane',i%2?shade:tint,0,.087-i*.022,-.04-i*.032);
   leaf.rotation.x=-.8-i*.18;leaf.scale.set(i%2?1:-1,.77,.9)
  }
 }else if(sea){
  for(let i=0;i<5;i++){
   const fin=piece(body,'mane',i%2?tint:cream,0,.083-i*.012,-.12-i*.042);
   fin.scale.set(.44,.6,.52);fin.rotation.x=-.62
  }
 }else{
  for(let i=0;i<3;i++){
   const patch=piece(head,'tuft',i===1?amber:tint,(i-1)*.049,.117,.073);
   patch.scale.set(.168,.28,.14);patch.rotation.x=2.16;patch.rotation.z=(i-1)*.26
  }
 }
 for(const s of [-1,1]){
  if(!sea){
   const tuft=piece(head,'tuft',cat?shade:tint,s*.106,.072,-.007);
   tuft.scale.set(s*.91,cat?.81:.62,.92);tuft.rotation.z=-s*(jade?.74:.22);
   const inside=piece(head,'tuft',cat?0xf1a4a5:cream,s*.109,.086,.024);
   inside.scale.set(s*.58,cat?.55:.43,.65);inside.rotation.z=tuft.rotation.z;
   for(let i=0;i<2;i++){
    const foot=group(rig,s*.078,-.088,.01-i*.14);
    feet.push(foot);
    ball(foot,0,-.036,0,.055,.074,.056,coat,10);
    ball(foot,0,-.087,.017,.051,.038,.056,jade?amber:cream,10)
   }
  }
  const fin=group(sea?head:body,s*(sea?.136:.098),sea?.009:.012,sea?-.03:-.118);
  wings.push(fin);
  const rows=(cat?1:3)+tier+Number(mastery>=2);
  for(let j=0;j<rows;j++){
   const vane=piece(fin,sea?'ribbon':cat?'tuft':'mane',j===0?tip:j%2?shade:cream,0,-j*.016,-j*.018);
   const size=(cat?.59:sea?.68:1.12)*(1-j*.064+mastery*.035);
   vane.scale.set(s*size,size,size);vane.rotation.z=-s*((cat?.95:.42)+j*.25);
   vane.rotation.x=-.23-j*.13
  }
  if(sea){
   const antler=piece(head,'horn',trim,s*.115,.083,-.037);
   antler.rotation.z=-s*.59;antler.scale.set(s*.72,.68+.055*tier,.72);
   bar(head,[s*.052,-.077,.152],[s*.204,-.113,.211],.005,amber);
   orb(head,s*.204,-.113,.211,.012,trim)
  }
  if(cat)ball(head,s*.092,-.01,.118,.084,.082,.035,0x7162a6,12);
  const eye=group(eyes,s*.078,.002,sea?.156:.147);
  eye.rotation.y=s*.29;
  ball(eye,0,0,0,.037,.046,.021,ink,12);
  ball(eye,0,-.011,.008,.031,.03,.019,iris,12);
  ball(eye,0,.005,.017,.022,.032,.012,ink,10);
  orb(eye,-.011,.019,.029,.012,glow(0xfff5ec));
  orb(eye,.01,-.014,.028,.005,cream);
  ball(head,s*.106,-.048,.138,.024,.011,.01,0xf69997);
  if(!sea)ball(head,s*.024,-.055,.149,.045,.033,.036,cream,12);
  bar(head,[0,-.068,.184],[s*.019,-.059,.185],.004,ink);
  for(let i=0;i<tier+mastery;i++){
   const a=.44+i*.27;
   orb(body,s*.136*Math.cos(a),-.012+.105*Math.sin(a),-.16-i*.013,.012,i%2?tint:trim)
  }
 }
 if(!sea)ball(head,0,-.043,.182,.018,.011,.012,shade,9);
 for(let i=0;i<(sea?2:cat?1+tier:2+Math.floor(tier/2));i++){
  const tail=group(rig,0,-.05,sea?-.22:-.169);
  tails.push(tail);
  const strand=piece(tail,sea?'ribbon':'quill',i%2?tip:shade,0,0,0);
  strand.scale.set(i%2?-1:1,sea?1.15:.94,.89);
  if(!sea)orb(tail,(i%2?-1:1)*.15,.328,-.077,.034,tip)
 }
 const crest=group(head,0,.126,.094);
 for(let i=-tier;i<=tier;i++){
  const gem=ball(crest,.032*i,-Math.abs(i)*.008,0,.014,.027-.003*Math.abs(i),.013,i%2?trim:tip,7);
  gem.rotation.z=-i*.33
 }
 for(const node of [...wings,...feet,...tails,eyes,crest,head,body]){batch(node,true);batch(node)}
 const shine=stardust(pet,id,grade,kit);
 let start=-5,action;
 pet.animated=true;
 pet.react=k=>{
  if(k!=='play'&&k!=='pet')return false;
  start=performance.now()/1000;action=k;return true
 };
 pet.animate=t=>{
  const u=Math.max(0,Math.min(1,(t-start)/1.35));
  const joy=Math.sin(Math.PI*u),hop=action==='play'?joy:0,love=action==='pet'?joy:0;
  const phase=t*(jade?2.7:sea?2.1:1.8);
  rig.rotation.y=(sea?-.48:-.19)+.113*Math.sin(phase)+hop*(cat?.64:.34);
  rig.rotation.z=sea?.09*Math.sin(phase):cat?.1*hop:0;
  rig.position.y=(sea?.044:.013)*Math.sin(phase)+hop*(cat?.15:.11);
  head.rotation.z=.054*Math.sin(phase+.41)+.26*love;
  head.rotation.x=.075*Math.cos(phase)-hop*.23;
  const blink=Math.max(0,1-Math.abs(((t+id*.14)%3.65)-1.8)*11);
  eyes.scale.y=1-.94*Math.max(blink,love*.86);
  crest.position.y=.126+.006*Math.sin(t*3);
  for(let i=0;i<feet.length;i++)feet[i].rotation.x=(i===0||i===3?1:-1)*(.12+.63*hop)*Math.cos(phase*2);
  for(let i=0;i<wings.length;i++)wings[i].rotation.z=(i?1:-1)*(.09+.24*Math.cos(phase*(sea?1:2))+.32*hop);
  for(let i=0;i<tails.length;i++){
   const tail=tails[i],side=i%2?-1:1;
   tail.rotation.z=side*(-.76-.29*Math.floor(i/2)+.16*Math.cos(phase+i));
   tail.rotation.x=(sea?-1.28:-.24)+.23*Math.sin(phase+i);
   tail.rotation.y=.24*Math.sin(phase+i*.4)
  }
  shine(t,hop,love)
 };
 pet.animate(0);return pet
}
