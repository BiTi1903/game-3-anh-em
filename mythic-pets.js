import {mythicData} from './mythic-data.js?v=5eec1d9e6569';
import {sculpted} from './sculpt.js?v=5eec1d9e6569';
import {petGrowth,stardust} from './pet-evolution.js?v=5eec1d9e6569';
import {talent} from './pet-traits.js?v=5eec1d9e6569';
import {tube,smile,blush,gaze} from './pet-look.js?v=5eec1d9e6569';
import {temper,stretch} from './pet-motion.js?v=5eec1d9e6569';

const palettes=[
 [0xe9ffe5,0x248275,0x76e5ac,0x087478],
 [0x67dee0,0x245899,0xf28b82,0x633978],
 [0x464278,0x272945,0xcab5ff,0xf2a646]
];
const cream=0xfff4de,amber=0xffc25e;

// Individually hinged Blender parts. Only the eyes, crest, tail and
// appendages need their own transforms after the static surfaces are joined.
export function mythicPet(pet,id,grade,kit){
 const {geo,mesh,group,pelt,ball,glow,batch,compact,mastery=0}=kit;
 const [coat,shade,tint,iris]=palettes[id-30],jade=id===30,sea=id===31,cat=id===32;
 const {tier}=talent(id,Math.min(10,grade+1),grade===10);
 const rig=group(pet),body=group(rig),head=group(rig,0,sea?.046:.083,.077);
 const wings=[],feet=[],tails=[];
 const piece=(parent,shape,color,x,y,z)=>{
  const name=shape+(compact?'L':'');
  return mesh(parent,geo('mythic:'+name,()=>sculpted(name,mythicData)),color,x,y,z)
 };
 const orb=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,9);
 pet.scale.setScalar(1.36+.128*petGrowth(grade));
 piece(head,jade?'jade':sea?'tide':'lynx',pelt(coat),0,0,0);
 kit.carve(body,'petChest',pelt(coat),0,-.046,-.068).scale.set(.145,.144,sea?.237:.16);
 ball(body,0,-.07,.036,.116,.112,.1,cream,26);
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
    ball(foot,0,-.036,0,.055,.076,.057,coat,18);
    ball(foot,0,-.088,.015,.052,.038,.058,jade?0xf2b95c:cream,18);
    if(cat)for(let j=-1;j<=1;j++)orb(foot,j*.02,-.098,.066,.0095,0xf4a9b4)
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
   tube(kit,head,[[s*.05,-.052,.15],[s*.12,-.085,.178],[s*.19,-.066,.158],[s*.236,-.01,.128]],[.0062,.0055,.004,.0022],amber,{seg:7});
   orb(head,s*.236,-.01,.128,.0105,trim);
   // Side fins ripple below the gills.
   const flank=piece(body,'ribbon',tint,s*.12,-.03,-.05);
   flank.scale.set(s*.62,.52,.7);flank.rotation.set(-.5,0,-s*1.35)
  }
  if(cat)ball(head,s*.09,-.004,.112,.08,.079,.036,0x7d6bb8,24);
  if(!sea)ball(head,s*.022,-.055,.147,.039,.03,.034,0xfffaf0,20);
  for(let i=0;i<tier+mastery;i++){
   const a=.44+i*.27;
   orb(body,s*.136*Math.cos(a),-.012+.105*Math.sin(a),-.16-i*.013,.012,i%2?tint:trim)
  }
 }
 if(!sea){
  ball(head,0,-.038,.18,.0165,.0115,.011,jade?0x3c7a68:0x2b2036,14);
  smile(kit,head,-.06,.18,.0115)
 }else smile(kit,head,-.046,.163,.013);
 const look=gaze(kit,head,{x:sea?.09:.08,y:sea?.014:.006,z:sea?.142:.145,yaw:sea?.44:.32,iris,light:jade?0xa8ffd9:sea?0xffc6ee:0xffe7a0});
 blush(kit,head,.116,-.034,.13,.62,cat?0xe58aa8:0xff97a0);
 if(cat){
  // A small eclipse on the brow: a sun held in a violet crescent.
  ball(head,0,.079,.141,.02,.02,.008,amber,18);
  tube(kit,head,[[-.03,.076,.129],[-.021,.049,.142],[.004,.04,.147],[.027,.053,.141],[.031,.076,.129]],[.0012,.006,.0075,.006,.0012],0xcdb8ff,{seg:7})
 }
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
 for(const node of [...wings,...feet,...tails,crest,head,body]){batch(node,true);batch(node)}
 const shine=stardust(pet,id,grade,kit),beat=temper(pet,id);
 pet.animate=t=>{
  const {p,love,hop,squash,spin,nuzzle,look:glance,closed}=beat(t);
  const phase=t*(jade?2.7:sea?2.1:1.8);
  rig.rotation.y=(sea?-.33:-.19)+.1*Math.sin(phase*.7)+(cat||sea?spin:0)+hop*(jade?.34:0);
  rig.rotation.z=sea?.08*Math.sin(phase):cat?.1*hop:0;
  rig.position.y=(sea?.044:.006)*Math.sin(phase)+hop*(cat?.15:.12)+stretch(rig,squash,.18);
  head.rotation.z=.045*Math.sin(phase+.41)+.24*love+.07*nuzzle;
  head.rotation.x=.05*Math.cos(phase)-hop*.23+.1*love;
  head.rotation.y=glance;
  look(closed);
  crest.position.y=.126+.006*Math.sin(t*3);
  for(let i=0;i<feet.length;i++)feet[i].rotation.x=(i===0||i===3?1:-1)*(.05+.63*hop)*Math.cos(phase*2);
  for(let i=0;i<wings.length;i++)wings[i].rotation.z=(i?1:-1)*(.09+.24*Math.cos(phase*(sea?1:2))+.32*hop);
  for(let i=0;i<tails.length;i++){
   const tail=tails[i],side=i%2?-1:1;
   tail.rotation.z=side*(-.76-.29*Math.floor(i/2)+.16*Math.cos(phase+i));
   tail.rotation.x=(sea?-1.28:-.24)+.23*Math.sin(phase+i);
   tail.rotation.y=.24*Math.sin(phase+i*.4)
  }
  shine(t,hop,love,p)
 };
 pet.animate(0);return pet
}
