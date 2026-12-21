import {locationOf} from './farm.js?v=8175fde54238';
import {group} from './models.js?v=8175fde54238';

// Perimeter plots are distributed around the cove so the first four are
// still usable before the later rings of building rights are unlocked.
export function park(parent,kit,list,rx,rz){
 const land=group(parent),still=group(land),flow=group(land);
 const {ball,box,cyl,ring,bar,glow}=kit;
 const colors=[0xc7614b,0x466eaa,0x4a998b,0xb46691];
 const stops=[];
 for(const item of list){
  const {kind,pet,rank=1}=item,place=locationOf(item);
  const x=rx*place.x,z=rz*place.z;
  stops.push({kind,pet,x,z});
  const m=group(still,x,.06,z);
  m.rotation.y=-.6*place.x;
  m.scale.setScalar((z>1.25?.74:.94)+.065*(rank-1));
  if(rank>1)ring(m,0,.061,0,.54,.034,0xfbd37b,true,14);
  if(rank===3)for(const d of [-1,1]){
   const q=kit.carve(m,'quill',0x92f1e1,d*.38,.12,0);
   q.scale.set(d*.42,.58,.37);q.rotation.z=-d*.48;
   ball(m,d*.46,.35,.14,.081,.095,.081,glow(0xffea87),7)
  }
  const rock=0x747591;
  if(!kind){
   box(m,0,.26,0,.67,.52,.57,0xffdc9b,.05);
   kit.carve(m,'bonnet',colors[pet%4],0,.53,0).scale.set(.49,.62,.46);
   ring(m,0,.529,0,.449,.026,0xffcf77,true);
   for(const side of [-1,1]){
    ball(m,.221*side,.27,.28,.055,.079,.04,glow(0xffefa6),8);
    kit.carve(m,'leaf',0x56b785,.31*side,.02,.25).scale.set(.47,.26,.28)
   }
   ball(m,0,.2,.285,.146,.201,.036,0x623a32);
   ring(m,0,.42,.312,.07,.019,0xffb144);
   ball(m,0,.42,.312,.057,.057,.02,glow(0xffef87),8);
   bar(m,[-.26,.62,0],[-.26,.93,0],.064,0x97554b)
  }else if(kind===1){
   ball(m,0,0,0,.58,.11,.43,0x229abb);
   ring(m,0,.089,0,.27,.019,glow(0x9befff),true);
   for(const side of [-1,1])ball(m,side*.27,.2,-.15,.17,.26,.16,rock,8);
   ball(m,0,.41,-.23,.25,.26,.18,rock,9);
   for(const d of [-1,0,1]){
    const fall=kit.carve(m,'ribbonKnot',d?0x50d4e4:0xb2faff,d*.072,.55,-.055);
    fall.scale.set(.145,-.49,.3);fall.rotation.x=-.26
   }
   for(let i=0;i<5;i++)ball(flow,x+.22*Math.sin(i*7),.12+.055*i,z+.1,.037,.042,.034,glow(0xdfffff),6)
  }else if(kind===2){
   for(let i=0;i<7;i++)ball(m,.34*Math.cos(i*.52),.43*Math.sin(i*.52),0,.19,.22,.27,rock+i*0x030402,8);
   ball(m,0,.12,-.112,.26,.33,.13,0x342949);
   for(const d of [-1,1])cyl(m,d*.38,.25,.14,.01,.38,0x68cecf,.094,5).rotation.z=-.41*d
  }else{
   cyl(m,0,.35,0,.18,.7,0xf6d1a3,.27,9);
   cyl(m,0,.73,0,.3,.13,0x856634,.26,9);
   ball(m,0,.9,0,.18,.25,.18,glow(0xffed70));
   ring(m,0,.91,0,.27,.028,0xf0ad37).rotation.y=.6;
   kit.carve(m,'bonnet',0x694d9d,0,1.078,0).scale.set(.29,.32,.29);
   ball(m,.021,1.34,0,.043,.069,.043,glow(0xffffcb),7)
  }
 }
 kit.batch(still);kit.batch(still,true);kit.batch(flow,true);
 return {land,stops,animate(t){if(flow.children.length)flow.position.y=Math.sin(t*7)*.054}}
}
