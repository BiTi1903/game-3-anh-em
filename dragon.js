import {petGrowth,stardust} from './pet-evolution.js?v=2c911f3165f5';
import {talent} from './pet-traits.js?v=2c911f3165f5';
import {tube,smile,blush,gaze} from './pet-look.js?v=2c911f3165f5';
import {temper} from './pet-motion.js?v=2c911f3165f5';

const families={
 6:[0x56cdb6,0x1c7a85,0xe6ffe6,0x9df2ea],
 12:[0x4a9fe0,0x31479c,0xfff3cf,0x8fe9ff],
 14:[0xd9534a,0x74234a,0xffce78,0xff9837],
 20:[0x278c91,0x163661,0x8cebd5,0xe3ffc1]
};
const gold=0xffc771,ivory=0xfff1cf;
const sides=[-1,1];

// Each moving part owns one merged mesh. Hand-off between the head, neck,
// chest and tail uses overlapping scale plates centred on the joint.
export function dragonModel(pet,id,grade,kit){
 const {group,carve,ball,ring,glow,batch,compact,mastery=0}=kit;
 pet.userData.wingRank=mastery;
 const [base,deep,belly,light]=families[id],coat=kit.dye?kit.dye(base):base;
 const small=id===6,sea=id===20,fire=id===14,wind=id===12;
 const stage=petGrowth(grade),{tier}=talent(id,Math.min(grade+1,10),grade===10);
 pet.scale.setScalar((sea?1.36:1)+(sea?.128:.165)*stage);
 const rig=group(pet),head=group(rig,0,.083,.109),chest=group(rig,0,-.074,-.053);
 const joints=[],wings=[],paws=[],whiskers=[];
 const aura=stardust(pet,id,grade,kit);
 const dot=(p,x,y,z,r,c)=>ball(p,x,y,z,r,r,r,c,compact?7:11);
 function blade(p,kind,x,y,z,w,h,r,c){
  const shape=carve(p,kind,c,x,y,z);
  shape.scale.set(w,h,Math.abs(w));shape.rotation.z=r;
  return shape
 }
 carve(head,'petFace',coat).scale.set(.194,.164,.169);
 carve(head,'snout',belly,0,-.057,.121).scale.set(.79,.71,.78);
 carve(chest,'petChest',coat).scale.set(.137,.163,.183);
 for(let i=0;i<5;i++){
  const t=i/4;
  const plate=blade(chest,'scale',0,.056-t*.165,.147-t*t*.043,.31-t*.12,.134,0,i%2?belly:ivory);
  plate.rotation.x=-.39*t
 }
 for(const s of sides){
  ball(head,s*.036,-.045,.231,.009,.006,.006,deep,9);
  // The hatchling has round brow dots, its elders a swept brow.
  if(small)ball(head,s*.074,.076,.133,.02,.0125,.011,deep,12).rotation.z=-s*.2;
  else blade(head,'quill',s*.045,.058,.147,s*.1,.082,-s*1.32,deep);
  // Every family has a head of its own: leaf ears, antlers, ram horns, fan fins.
  if(small)for(let i=0;i<2;i++){
   const leaf=blade(head,'scale',s*(.112+.02*i),.092-.052*i,-.006,s*.17,.2+.02*tier,-s*(.72+.62*i),i?light:coat);
   leaf.rotation.x=-.2
  }else if(wind){
   tube(kit,head,[[s*.06,.12,.01],[s*.085,.2,-.03],[s*.14,.27,-.05],[s*.13,.36+.02*tier,-.09]],[.019,.016,.012,.003],[gold,ivory],{seg:8});
   tube(kit,head,[[s*.1,.225,-.038],[s*.185,.26,-.01],[s*.215,.32,-.005]],[.013,.01,.002],[gold,ivory],{seg:7})
  }else if(fire){
   tube(kit,head,[[s*.075,.115,-.01],[s*.15,.18,-.06],[s*.215,.12,-.07],[s*.205,.03,-.02],[s*.168,.025,.035]],[.037,.034,.027,.018,.003],[deep,0x3a1230,gold],{seg:9})
  }else for(let i=0;i<4;i++){
   // Webbed ears, wide like a sail in the current.
   const fan=blade(head,'quill',s*.115,.045,-.01,s*.15,.225-.024*Math.abs(i-1),-s*(.62+.42*i),i%2?light:belly);
   fan.rotation.x=-.12
  }
  if(wind||tier>0)blade(head,'crest',s*.119,.145,-.026,s*.079,.106,-s*1.02,light);
  // Clouds gather around the neck of the wind dragon.
  if(wind)for(let i=0;i<4;i++){
   const a=.42+i*.62;
   ball(rig,s*.172*Math.sin(a),-.062,.03+.15*Math.cos(a),.062-.004*i,.046,.054,i%2?0xdff3ff:0xffffff,11)
  }
  if(!small&&!sea)for(let i=0;i<3+tier;i++){
   const plume=blade(head,fire?'crest':'quill',s*.131,.073-i*.032,.01,s*.124,.109+.023*Math.sin(i),-s*(.89+i*.31),[deep,light,coat][i%3]);
   plume.rotation.y=s*.39
  }
  if(!small){
   const strand=group(head,.058*s,-.073,.212);
   if(!compact)whiskers.push(strand);
   tube(kit,strand,[[0,0,0],[s*.07,-.03,.012],[s*.142,-.006,-.006],[s*.186,.052,-.03]],[.0072,.0062,.0045,.002],gold,{seg:7});
   dot(strand,s*.187,.054,-.031,.0088,light)
  }
  const wing=group(rig,s*.102,.003,-.089);
  wings.push(wing);
  wing.scale.setScalar((small?.59:sea?.67:1)*(1+.055*tier));
  if(tier>=2){
   // Adult wing tips branch into vanes, fins or hooked scales.
   for(let j=0;j<(sea?3:2);j++){
    const angle=.49+j*.32;
    const vane=blade(wing,fire?'crest':'quill',s*.158,.048-.051*j,-.038,s*(sea?.24:.139),
     .29-.036*j,-s*(angle+(sea?.7:0)),j?light:gold);
    vane.rotation.x=sea?.52:-.2
   }
   blade(chest,'scale',s*.094,.01,.082,s*.19,.21,-s*1.1,deep);
   blade(chest,'scale',s*.112,.031,.094,s*.132,.152,-s*1.1,fire?gold:light)
  }
  if(tier===3){
   for(let j=0;j<3;j++){
    const arc=blade(head,wind?'crest':'quill',s*.116,.103-.03*j,-.065,s*.141,
     .186-.02*j,-s*(.85+j*.37),j===1?light:gold);
    arc.rotation.x=-.62
   }
  }
  if(mastery){
   // Faceted diadem, trailing pinions and a second pair of antlers.
   const gem=[0,light,0xe7bcff,0xffdd73,0xfff1aa][mastery];
   blade(head,'scale',s*.064,.116,.094,s*.135,.129,-s*.58,gold);
   blade(head,'scale',s*.056,.131,.107,s*.075,.074,-s*.58,glow(gem));
   if(mastery>=2){
    blade(head,'crest',s*.046,.138,.048,s*.117,.163,-s*.23,gem);
    for(let i=0;i<2;i++)blade(wing,'quill',s*.093,.023,.017,s*.127,.42-i*.054,-s*(.99+i*.48),gem)
   }
   if(mastery>=3){
    ring(head,0,.297,0,.173,.011,glow(gold),true,20);
    blade(head,'crest',s*.117,.091,.047,s*.123,.186,-s*1.117,gold)
   }
  }
  const n=fire?4:sea?6:5;
  for(let i=0;i<n;i++){
   const angle=.63+i*(fire?.432:.32),length=.379-i*.038+stage*.011;
   const lobe=blade(wing,fire?'sailwing':'quill',s*.047,.009,-i*.009,s*(fire?.245:.219),length,-s*angle,i%2?deep:coat);
   lobe.rotation.x=.08*i;
   const edge=blade(wing,'quill',s*.061,.009,.005-i*.009,s*.126,length*.88,-s*angle,i%2?light:belly);
   edge.rotation.x=lobe.rotation.x;
   if(!compact||i%2===0)tube(kit,wing,[[s*.041,0,.019],[s*(.05+length*.4*Math.sin(angle-.09)),length*.4*Math.cos(angle-.09),.03-i*.009],[s*(.052+length*.76*Math.sin(angle)),length*.76*Math.cos(angle),.025-i*.009]],[.0068,.005,.0018],gold,{seg:6})
  }
  for(const d of [-1,1]){
   const paw=group(chest,s*.092,-.021,d*.082);
   if(!compact||d===1)paws.push(paw);
   if(sea)blade(paw,'quill',0,0,0,.143,.158,-s*2.12,light);
   else{
    ball(paw,.026*s,-.052,0,.049,.084,.053,coat,11);
    ball(paw,.031*s,-.112,.019,.045,.037,.063,deep,10);
    for(let i=-1;i<=1;i++)dot(paw,.031*s+i*.023,-.127,.066,.012,ivory)
   }
  }
 }
 // A sprout, a mane of flames or a coral comb.
 if(small){
  tube(kit,head,[[0,.14,.03],[.004,.19,.02],[-.012,.235,.024]],[.0095,.008,.006],0x4fae6b,{seg:7});
  for(const s of sides)blade(head,'quill',-.012+s*.004,.228,.024,s*.17,.15+.012*tier,-s*.98,s>0?0x86e58d:0x55c07a)
 }else if(fire)for(let i=0;i<5+tier;i++){
  const a=i*.33;
  blade(head,'crest',0,.135*Math.cos(a)+.012,.045-.17*Math.sin(a),.1,.185-.014*i,0,i%2?gold:light).rotation.x=-.28-a
 }else if(sea){
  for(let i=0;i<4;i++)blade(head,'quill',0,.12-.01*i,.055-.05*i,.1,.13+.03*Math.min(i,2),0,i%2?deep:light).rotation.x=-.5-.24*i
 }
 smile(kit,head,-.079,.222,.0145,deep);
 const look=gaze(kit,head,{x:.083,y:.008,z:.142,yaw:.36,size:small?1.1:1.02,rim:deep,
  iris:fire?0xe8761c:sea?0x2fa79a:wind?0x2f7fd6:0x1f9aa0,light:fire?0xffe27a:light});
 blush(kit,head,.139,-.034,.108,.72,fire?0xff9a7c:small?0xff9aa6:0xf79cb8);
 for(let i=0;i<=tier;i++)blade(head,'scale',0,.07+.034*i,.151-.019*i,.066,.078,0,i?gold:light);
 // Compact rigs share a joint across each pair of tail plates.
 let lastPlate;
 for(let i=0;i<(small?4:sea?9:7);i++){
  const width=.083-i*.007;
  const part=lastPlate?group(lastPlate,0,0,-.054):group(chest,0,-.017,-.113);
  lastPlate=part;
  if(!compact||i%2===0)joints.push(part);
  ball(part,0,0,-.024,width,width*.91,.072,coat,10);
  blade(part,'crest',0,width*.71,-.015,.082,.061+.011*tier,0,i%2?deep:gold).rotation.x=-.72
 }
 // The tail ends in a leaf, a cloud, a flame or a fluke.
 if(wind)for(const [x,y,z,r] of [[0,.01,-.05,.062],[.048,.022,-.03,.044],[-.046,.018,-.036,.046],[.006,.05,-.065,.042]])ball(lastPlate,x,y,z,r,r*.86,r,y>.04?0xdff3ff:0xffffff,11);
 else if(small)blade(lastPlate,'scale',0,0,-.02,.24,.26,0,0x6fd486).rotation.x=-1.3;
 else for(const s of fire?[-1,0,1]:sides){
  const plume=blade(lastPlate,fire?'crest':'quill',0,0,-.027,fire?.17:.25,fire?.25-.05*Math.abs(s):.27,s*(fire?.5:.86),fire&&!s?gold:light);
  plume.rotation.order='XYZ';plume.rotation.x=-1.36
 }
 if(grade>=7){
  ring(chest,0,0,.018,.162,.012,gold,true,18);
  dot(chest,0,-.012,.176,.031,glow(light))
 }
 for(const m of [...whiskers,...paws,...joints.slice().reverse(),...wings,head,chest]){batch(m);batch(m,true)}
 const beat=temper(pet,id);
 pet.animate=t=>{
  const {p,love,hop,squash,spin,nuzzle,look:glance,closed}=beat(t);
  const wave=t*(sea?1.9:fire?3.46:2.78);
  const soar=(tier+1)*.013*Math.max(0,Math.sin(wave*.47))**3;
  const dive=sea?.095*Math.sin(wave*1.5):fire?-.12*hop:0;
  const size=small?.7:sea?.82:.96;
  rig.scale.set(size*(1-squash*.5),size*(1+squash),size*(1-squash*.5));
  rig.position.y=.022+.046*Math.sin(wave)+hop*(wind?.142:.1)+soar+.2*squash;
  rig.rotation.x=dive+soar*Math.cos(wave)*2;
  rig.position.x=sea?.046*Math.sin(wave):small?.026*Math.cos(wave):0;
  rig.rotation.y=(sea?-.4:-.29)+.18*Math.sin(wave*.61)+(small?spin:hop*.97);
  rig.rotation.z=(wind?.128:.069)*Math.cos(wave)+love*.16+(sea?.28*hop:0);
  head.rotation.y=.07*Math.cos(wave*.58)+glance;head.rotation.x=.07*Math.sin(wave+.6)+love*.2-.25*hop;
  head.rotation.z=.09*love+.06*nuzzle;
  look(closed);
  for(let i=0;i<wings.length;i++){
   const side=sides[i];
   const beat=wave*(small?2.3:sea?1.22:1.64);
   wings[i].rotation.z=side*(.044+(fire?.43:.36)*Math.cos(beat)+hop*.35*Math.cos(beat));
   wings[i].rotation.x=sea?.29*Math.sin(wave):-.081*hop;
   wings[i].rotation.y=side*(.36+.27*Math.sin(wave*1.64));
   if(whiskers[i])whiskers[i].rotation.z=side*.19*Math.sin(wave*1.3)
  }
  for(let i=0;i<joints.length;i++){
   const j=compact?i*2:i;
   joints[i].rotation.y=(compact?.29:.19)*Math.sin(wave-.54*j);
   joints[i].rotation.x=(compact?.22:.145)*Math.cos(wave-.51*j)+(compact?.103:.069)
  }
  for(let i=0;i<paws.length;i++)paws[i].rotation.x=.24*Math.sin(wave+i*2)+.42*hop;
  aura(t,hop,love,p)
 };
 pet.animate(0);return pet
}
