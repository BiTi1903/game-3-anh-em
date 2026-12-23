import * as T from './three.module.min.js?v=046799bbb8cd';
import {tube} from './pet-look.js?v=046799bbb8cd';
import {opal,auraTime,five} from './pet-aura.js?v=046799bbb8cd';

// Coat and fins of the fish of the highest rank. The sculptor of reef-models
// builds head, trunk and skeleton. This file replaces every fin with long,
// graded veils, so each species has an outline that no other fish shares.
const {PI,sin,cos,abs,max,min}=Math,sides=[-1,1],gold=0xffc64f;
const soft=[0xffb3cd,0xffe09a,0xaaf4d0,0xa8dcff,0xd6bfff];
const deep=[0xd42c6d,0xe5861a,0x139a72,0x1c6fd1,0x6638d6];
const hues=five.map(c=>new T.Color(c)),pale=soft.map(c=>new T.Color(c));
const cream=new T.Color(0xfff7e2),amber=new T.Color(gold);
const slide=(list,k)=>{
 k=((k%5)+5)%5;const i=Math.floor(k);
 return list[i].clone().lerp(list[(i+1)%5],k-i)
};
// u runs from the nose to the tail, y from the belly to the back.
const coats={
 13:(c,u,y,scale)=>{c.copy(slide(pale,4*u+.7*y));if(scale>.45)c.lerp(slide(hues,4*u+.7*y),.75);if(y<-.3)c.lerp(cream,.7)},
 14:(c,u,y,scale)=>{c.lerp(slide(hues,3+1.6*u-.5*y),.42);if(scale>.62)c.lerp(cream,.75);if(y<-.35)c.lerp(slide(pale,4),.6)},
 19:(c,u,y,scale)=>{c.lerp(slide(hues,3.1+1.7*u),.36);if(scale>.5)c.lerp(amber,.72);if(y<-.42)c.lerp(cream,.5)},
 26:(c,u,y)=>{c.copy(slide(hues,min(3.98,max(0,4.7*u-.35+.2*y))));if(y<-.35)c.lerp(cream,.45)},
 30:(c,u,y,scale)=>{c.lerp(slide(hues,3.4+1.9*u),.5);if(scale>.5)c.lerp(slide(pale,u*5),.7)},
 31:(c,u,y,scale)=>{c.lerp(slide(hues,2+1.4*u),.55);if(scale>.35)c.lerp(amber,.62);if(y<-.4)c.lerp(cream,.4)},
 32:(c,u,y)=>{const band=sin(17*u+1.4*y);c.lerp(slide(hues,u*4.6),.34);if(band>.45)c.copy(slide(hues,u*4.6+.4));if(y<-.4)c.lerp(cream,.6)},
 33:(c,u,y,scale)=>{if(y<.02+.08*sin(8*u)){c.copy(cream);const k=(.02-y)*6.2;if(k>.6&&k<5.6)c.lerp(slide(hues,k),.7)}else if(scale>.72)c.lerp(cream,.8)},
 34:(c,u,y,scale)=>{c.lerp(slide(hues,.1+1.05*u),.4);if(scale>.3)c.lerp(amber,.66);if(y<-.3)c.lerp(cream,.72)}
};
export function prismCoat(id,c,u,y,a){coats[id](c,u,y,cos(46*u+Math.round(3.4*y)*PI)*cos(4*a))}

// Live fish carry the same mother-of-pearl as the companions. Veils far from
// the trunk ripple in the shader, on top of the bones that swing the tail.
export const prismLook=(material,bones)=>opal(material,{amount:.24,flakes:21,key:'fish',before(shader){
 bones(shader);
 shader.vertexShader='uniform float auraTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  float veil=smoothstep(.5,1.7,-position.x)+.55*smoothstep(.36,1.1,abs(position.y));
  transformed.z+=veil*.13*sin(auraTime*2.7+position.x*3.6+position.y*2.4);
  transformed.y+=veil*.05*sin(auraTime*2.1+position.x*4.4);`)
}});
export {auraTime};

export function prismFins({kit,id,form,small,tall,wide,head,tail,flippers}){
 const {ball,ring}=kit,k={mesh:kit.mesh,compact:small,tinted:kit.tinted()};
 const grow=1+.07*form;
 const gem=(p,x,y,z,r,i)=>{
  ball(p,x,y,z,r*1.3,r*1.3,r*.6,gold,small?7:10);
  for(const s of sides)ball(p,x,y,z+s*r*.42,r*.92,r*.98,r*.5,five[(i+10)%5],small?6:8)
 };
 // A flat ribbon along points of the side view. `z` lifts it off the centre.
 const veil=(p,points,widths,ramp,z=0,flat=.16)=>{
  const m=tube(k,p,points.map(([x,y,d=0])=>[x,y,d/flat]),widths,ramp,{seg:7,fine:10});
  m.scale.z=flat;m.position.z=z;return m
 };
 const eye=(p,x,y,z,r,i)=>{
  for(const s of sides){
   ball(p,x,y,z+s*.012,r,r,.016,gold,small?8:12);
   ball(p,x,y,z+s*.022,r*.74,r*.74,.015,deep[(i+10)%5],small?7:11);
   ball(p,x,y,z+s*.031,r*.42,r*.42,.013,five[(i+12)%5],small?6:9)
  }
 };
 // One plume in direction `a` (0 points back, positive upwards).
 const plume=(p,x,y,a,l,w,i,{bend=.25,z=0,spot=false,from}={})=>{
  l*=grow;
  const at=(q,b)=>[x-cos(a+b)*l*q,y+sin(a+b)*l*q];
  veil(p,[at(0,0),at(.36,-bend*.4),at(.72,bend*.2),at(1,bend)],[w*.42,w,w*.92,w*.1],[from??deep[(i+10)%5],five[(i+10)%5],five[(i+10)%5],soft[(i+10)%5]],z);
  if(!small||spot)veil(p,[at(.08,0),at(.4,-bend*.34),at(.74,bend*.2)],[w*.1,w*.26,w*.04],0xfffaf0,z,.2);
  if(spot){const [u,v]=at(.84,bend*.5);eye(p,u,v,z,w*.72,i)}
 };
 const antler=(ramp,size=1)=>{
  for(const s of sides){
   tube(k,head,[[.24,tall*.72,s*.07],[.17,tall*.72+.15*size,s*.12],[.05,tall*.72+.24*size,s*.15],[-.02,tall*.72+.4*size,s*.15]],[.03,.026,.018,.004],ramp,{seg:7});
   tube(k,head,[[.13,tall*.72+.18*size,s*.13],[.16,tall*.72+.3*size,s*.18],[.13,tall*.72+.38*size,s*.19]],[.018,.013,.003],ramp,{seg:6})
  }
 };
 const beard=(l=1)=>{
  for(const s of sides)tube(k,head,[[.53,-.03,s*.06],[.66,-.11*l,s*.15],[.62,-.3*l,s*.23],[.42,-.42*l,s*.28]],[.014,.013,.009,.003],[gold,0xfff0b8],{seg:6})
 };
 const crown=(y,n=5,x=.13)=>{
  for(let j=0;j<n;j++){
   const q=j-(n-1)/2,h=(.13+.022*form)*(1-.17*abs(q));
   tube(k,head,[[x+q*.062,y-.05-.018*q*q,0],[x+q*.07,y+h*.5,0],[x+q*.084,y+h,0]],[.028,.02,.003],[gold,0xfff2bd],{seg:6});
   ball(head,x+q*.084,y+h,0,.017,.017,.017,five[(j+5)%5],small?6:8)
  }
 };
 const fins=(draw)=>flippers.forEach((fin,i)=>draw(fin,sides[i]));
 // A feathered side fin opens away from the trunk. x back, y down, z out.
 const paddle=(fin,s,n,l,w,first=0,lift=.5,spot=false)=>{
  for(let j=0;j<n;j++){
   const a=-.62+j*(1.5/Math.max(1,n-1)),r=l*(1-.08*abs(j-(n-1)/2))*grow;
   const tip=[-cos(a)*r,-sin(a)*r*.8,s*r*lift];
   const m=tube(k,fin,[[0,0,0],[tip[0]*.5,tip[1]*.5+.03,tip[2]*.62],tip],[w*.4,w,w*.12],[deep[(first+j)%5],five[(first+j)%5],five[(first+j)%5],soft[(first+j)%5]],{seg:6,fine:8});
   m.renderOrder=0;
   if(spot)ball(fin,tip[0]*.8,tip[1]*.8+.01,tip[2]*.86,w*.62,w*.62,w*.3,gold,small?6:9)
  }
 };

 if(id===26){
  for(let j=0;j<5;j++){
   const a=.92-j*.46;
   plume(tail,.06,0,a,.82-.05*abs(j-2),.115,j,{bend:.3*(2-j)/2,z:(j%2?1:-1)*.012});
   plume(head,.16-j*.1,tall*.82-.012*j*j,1.18-j*.14,.4-.035*abs(j-1),.085,j,{bend:-.35})
  }
  for(const s of sides)plume(head,.12,-tall*.72,-.92,.56,.05,s>0?0:3,{bend:.4,z:s*.06});
  fins((fin,s)=>paddle(fin,s,3,.34,.075,1));
  crown(tall*.93)
 }
 if(id===13){
  for(let j=0;j<6;j++)plume(tail,.06,0,.86-j*.34,1.16-.07*abs(j-2.5),.092,j,{bend:.42*(2.5-j)/2.5,z:(j%2?1:-1)*.02});
  for(let j=0;j<6;j++)plume(head,.2-j*.115,tall*.86-.01*j*j,.95-j*.05,.3,.07,j,{bend:-.4});
  for(let j=0;j<4;j++)plume(head,.02-j*.14,-tall*.76,-.8,.26,.05,j+2,{bend:.3});
  fins((fin,s)=>paddle(fin,s,4,.46,.075,3,.42));
  for(const s of sides)for(let j=0;j<3;j++)plume(head,.17,.13-j*.12,.5-j*.42,.36,.052,j+(s>0?0:1),{z:s*wide*.92,bend:.35});
  antler([0xd98a1c,gold,0xfff3c9]);beard(1.1)
 }
 if(id===14){
  for(let j=0;j<5;j++)plume(tail,.06,0,.74-j*.37,1.34-.09*abs(j-2),.1,j,{bend:.34*(2-j)/2,z:(j%2?1:-1)*.02,spot:true});
  for(let j=0;j<4;j++)plume(tail,.04,0,.55-j*.37,.72,.07,j+1,{bend:.1,z:.03*(j%2?1:-1)});
  for(let j=0;j<4;j++)plume(head,.1-j*.13,tall*.84-.014*j*j,1.02-j*.12,.44-.05*j,.082,j+3,{bend:-.4});
  fins((fin,s)=>paddle(fin,s,5,.58,.082,2,.5,true));
  for(let j=-1;j<=1;j++){
   const x=.24+j*.05,h=.3*grow;
   tube(k,head,[[x,tall*.7,0],[x-.03+j*.05,tall*.7+h*.6,j*.03],[x-.1+j*.09,tall*.7+h,j*.05]],[.012,.009,.007],gold,{seg:6});
   ball(head,x-.1+j*.09,tall*.7+h+.02,j*.05,.036,.052,.026,five[j+3],small?7:11);
   ball(head,x-.1+j*.09,tall*.7+h+.02,j*.05,.018,.028,.034,soft[j+1],small?6:9)
  }
 }
 if(id===19){
  for(let j=0;j<5;j++)plume(tail,.06,0,.66-j*.33,1.3-.1*abs(j-2),.098,j+3,{bend:.5*(2-j)/2,z:(j%2?1:-1)*.02,from:0x3a2b8c});
  for(let j=0;j<7;j++){
   const x=.24-j*.105,y=tall*.88-.0075*j*j;
   tube(k,head,[[x,y-.06,0],[x-.05,y+.09,0],[x-.13,y+.2,0]],[.045,.04,.004],[0x3a2b8c,five[j%5],0xffffff],{seg:6})
  }
  fins((fin,s)=>paddle(fin,s,4,.44,.07,3,.44));
  // A ring of small worlds circles the trunk.
  const orbit=new T.Group();orbit.position.x=-.04;orbit.rotation.set(1.34,.22,0);head.add(orbit);
  ring(orbit,0,0,0,.52,.016,gold,false,small?22:40);ring(orbit,0,0,0,.575,.006,0xffeaa6,false,small?20:36);
  for(let j=0;j<5;j++){const a=j*PI*.4+.5;ball(orbit,.53*cos(a),.53*sin(a),0,.046,.046,.046,five[j],small?7:12);ball(orbit,.53*cos(a)-.014,.53*sin(a)+.014,.036,.014,.014,.01,0xffffff,6)}
  antler([0x6a50d8,0xb9a5ff,0xffffff],1.1);beard()
 }
 if(id===30){
  // Betta: a half moon of silk behind, a sail above and a train below.
  for(let j=0;j<9;j++)plume(tail,.07,0,1.42-j*.355,1.0-.018*abs(j-4),.128,j,{bend:.12*(4-j)/4,z:(j%2?1:-1)*.02});
  for(let j=0;j<6;j++)plume(head,.14-j*.1,tall*.8-.012*j*j,1.2-j*.13,.66-.045*abs(j-3),.1,j+1,{bend:-.25,z:(j%2?1:-1)*.012});
  for(let j=0;j<6;j++)plume(head,.06-j*.09,-tall*.74+.008*j*j,-1.18+j*.1,.6+.03*j,.098,j+3,{bend:.3,z:(j%2?1:-1)*.012});
  for(const s of sides)plume(head,.26,-tall*.7,-1.05,.66,.04,s>0?0:4,{bend:.35,z:s*.06});
  fins((fin,s)=>paddle(fin,s,4,.36,.075,0));crown(tall*.92,5,.16)
 }
 if(id===31){
  // Peacock: an upright fan of eyed plumes in two rows.
  for(let j=0;j<9;j++)plume(tail,.12,.02,1.55-j*.385,1.04-.02*abs(j-4),.088,j,{bend:.04*(4-j),z:-.02,spot:true,from:0x0d6f6a});
  for(let j=0;j<8;j++)plume(tail,.12,.02,1.36-j*.385,.66,.075,j+2,{bend:0,z:.03,from:0x0d6f6a});
  for(let j=0;j<3;j++)plume(head,.02-j*.12,-tall*.76,-.86,.3,.055,j+1,{bend:.3});
  fins((fin,s)=>paddle(fin,s,4,.4,.075,2));
  for(let j=-2;j<=2;j++){
   const x=.2+j*.02,h=(.27-.02*abs(j))*grow;
   tube(k,head,[[x,tall*.74,0],[x+j*.07-.03,tall*.74+h,0]],[.007,.006],gold,{seg:5,fine:4});
   gem(head,x+j*.07-.03,tall*.74+h+.02,0,.026,j+2)
  }
 }
 if(id===32){
  // Butterfly: two pairs of raised wings and a pair of antennae.
  for(const s of sides){
   const wing=new T.Group();wing.position.set(.08,tall*.42,s*wide*.45);wing.rotation.x=s*.62;head.add(wing);
   for(let j=0;j<5;j++)plume(wing,0,0,2.02-j*.32,.94-.05*abs(j-1.6),.15,j,{bend:-.1,z:j*.006,spot:j%2===0});
   for(let j=0;j<4;j++)plume(wing,-.05,-.03,.42-j*.34,.62,.115,j+3,{bend:.08,z:-.012-j*.006,spot:j===1});
   tube(k,head,[[.33,tall*.62,s*.05],[.46,tall*.62+.2,s*.12],[.5,tall*.62+.34,s*.2],[.42,tall*.62+.4,s*.24]],[.013,.01,.008,.008],[gold,five[0]],{seg:6});
   ball(head,.42,tall*.62+.4,s*.24,.033,.033,.033,five[s>0?0:3],small?7:10)
  }
  for(let j=0;j<4;j++)plume(tail,.06,0,.62-j*.41,.8,.085,j+1,{bend:.4*(1.5-j)/1.5,z:(j%2?1:-1)*.02});
  for(let j=0;j<3;j++)plume(head,.02-j*.13,-tall*.78,-.8,.3,.065,j+2,{bend:.3});
  fins((fin,s)=>paddle(fin,s,3,.3,.07,2))
 }
 if(id===33){
  // Whale: level flukes, a rainbow fountain and a garland of gems.
  tail.rotation.x=.98;
  for(const d of sides)for(let j=0;j<4;j++)plume(tail,.05,0,d*(.98-j*.2),.68-.055*j,.13,d>0?j:j+2,{bend:-d*.3,z:j*.012,from:0x1c4aa8});
  for(let j=0;j<5;j++){
   const d=j-2,top=tall*.98,h=(.46-.03*abs(d))*grow;
   tube(k,head,[[.12,top-.05,0],[.12+d*.02,top+h*.62,d*.02],[.12+d*.1,top+h,d*.05],[.12+d*.17,top+h*.72,d*.08]],[.016,.03,.034,.006],[soft[j],five[j],0xffffff],{seg:7});
   ball(head,.12+d*.18,top+h*.64,d*.09,.026,.034,.026,five[j],small?6:9)
  }
  for(let j=0;j<7;j++){const a=-1.32+j*.44;gem(head,.13-.05*cos(a*1.1),tall*.93*cos(a),wide*1.0*sin(a),.03,j)}
  plume(head,-.24,tall*.8,.72,.36,.11,3,{bend:.2,from:0x1c4aa8});
  fins((fin,s)=>paddle(fin,s,4,.5,.095,2,.62))
 }
 if(id===34){
  // The carp that leapt the dragon gate, with the pearl it won.
  for(const d of sides)for(let j=0;j<4;j++)plume(tail,.06,0,d*(.86-j*.24),1.12-.1*j,.11,d>0?j:j+1,{bend:d*.42,z:d*j*.012,from:0xc3221f});
  for(let j=0;j<7;j++)plume(head,.24-j*.11,tall*.86-.0075*j*j,1.12-j*.09,.36-.02*abs(j-2),.076,j,{bend:-.45,from:0xc3221f});
  for(let j=0;j<4;j++)plume(head,.02-j*.13,-tall*.78,-.84,.3,.062,j+1,{bend:.3});
  fins((fin,s)=>paddle(fin,s,5,.52,.08,0,.46));
  for(const s of sides)for(let j=0;j<4;j++)plume(head,.13,.2-j*.13,.75-j*.42,.42,.056,j+(s>0?0:2),{z:s*wide*.94,bend:.4});
  antler([0xd98a1c,gold,0xfff3c9],1.25);beard(1.25);
  ball(head,.82,.02,0,.085,.085,.085,0xfff4fb,small?10:18);
  for(const s of sides)ball(head,.8,.05,s*.06,.024,.024,.018,0xffffff,6);
  for(let j=0;j<4;j++){const a=j*1.57+.6;tube(k,head,[[.82+.085*cos(a),.02+.085*sin(a),0],[.82+.13*cos(a+.35),.02+.13*sin(a+.35),0],[.82+.12*cos(a+.8),.02+.12*sin(a+.8)+.05,0]],[.018,.02,.003],[five[j],soft[j]],{seg:5,fine:6})}
 }
 if(form>=3&&id!==26&&id!==30)crown(tall*.86,3,.3);
 if(form>=2)for(const s of sides)for(let j=0;j<5;j++)gem(head,.2-j*.13,tall*.32-.015*j*j,s*wide*(1.0-.05*j*j*.6),.02+.003*form,j)
}
