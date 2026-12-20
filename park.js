import {locationOf} from './farm.js?v=fb7d7d9dc15b';
import {group} from './models.js?v=fb7d7d9dc15b';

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

// A single coloured mesh for the chosen pet's signature, reused each frame.
export function signature(root,id,kit,golden,small=false){
 const {ball,glow,ring}=kit;
 const effect=group(root);
 const dragon=[6,12,14,20].includes(id),bird=id===13||id===15;
 const spark=id===6?0x8bffd7:id===12?0xa5eaff:id===20?0x5dc9ef:0xff6c21;
 if(id===8){
  [0xff6594,0xffb553,0xffef94,0x66efba,0x84cfff].forEach((color,i)=>{
   for(let j=0;j<=18;j++){
    const a=j*Math.PI/18,r=.65-i*.038;
    ball(effect,Math.cos(a)*r,.27+r*Math.sin(a),-.23,.056,.025,.024,glow(color),6)
   }
  })
 }else if(id===11||golden)ring(effect,0,.54,-.14,.45,.017,glow(0xffdd65));
 const count=small?14:24;
 for(let j=0;j<count;j++){
  const u=j/count,angle=u*19.29;
  let x=.53*Math.sin(angle),z=.47*Math.cos(angle),y=.05+.82*u;
  let color=golden?0xffdf68:0xfff3ba,r=.012+.019*(j%3)/2;
  if(id===9){y*=.24;color=0xdbf9ff;r*=1.6}
  if(id===8){color=0xbcfaff;y*=.52;z*=.6}
  if(id===10){x=(j%2?1:-1)*(.26+.12*u);y=.14+u*.65;z=.39;color=0xffb233}
  if(dragon){
   x*=id===12?.58:.31*u;y=.4+.16*u+.083*Math.cos(angle);
   z=.2+u*.82;r=.077*(1-.65*u);color=j%3?spark:id===14?0xffdf58:0xfffada;
   if(id===20){x+=.12*Math.sin(8*u);y+=.3*u}
  }
  if(bird){x*=.45+u*.7;z=-u*.64;y=.46*u;color=id===15?j%2?0x8acfff:0xf6eeff:j%2?0xff9970:0xffd137}
  if(id===29){x=.24*Math.sin(7*u);y=.33+.19*Math.cos(7*u);z=-u*1.19;color=j%3?0xaba3ff:0x6cffff}
  if(id===30){x=.43*Math.cos(angle);y=u+.06;z=.4*Math.sin(angle);color=j%3?0x7fe6a1:0xffe694}
  if(id===31){x=(j%2?1:-1)*(.31+.23*u);y=.36+.23*Math.sin(10*u);z=.42-u;color=j%3?0x8cfff4:0xff988a}
  if(id===32){const arc=4.85*u+.71;x=.46*Math.cos(arc);y=.5+.46*Math.sin(arc);z=-.16;color=j%2?0xc79eff:0xffce70}
  ball(effect,x,y,z,r,r*(bird||id===30?2.2:1),dragon?r*1.9:r,glow(color),6)
 }
 kit.batch(effect,true);
 return {effect,animate(t,react,yaw){
  const pulse=react?1:golden||id>=29?.8+.16*Math.sin(t*2.3+id):Math.max(0,Math.sin(t*1.45+id))**4;
  effect.visible=pulse>.012;
  effect.scale.setScalar(Math.min(1,pulse*4)*(.72+pulse*.34));
  effect.position.y=.038*Math.sin(t*5);
  effect.rotation.y=yaw+(dragon?.49*Math.sin(t*1.56):bird||id===9?t:id===30?t*.37:0)
 }}
}
