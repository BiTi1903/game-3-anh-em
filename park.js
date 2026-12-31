import {locationOf} from './farm.js?v=32f6b3b0cc66';
import {group} from './models.js?v=32f6b3b0cc66';
import {groundAt,footOf} from './island-realm.js?v=32f6b3b0cc66';
import {clay,grade,place,tilt} from './clay.js?v=32f6b3b0cc66';

// Perimeter plots are distributed around the cove so the first four are
// still usable before the later rings of building rights are unlocked.
export function park(parent,list,rx,rz,level=1){
 const land=group(parent),still=clay(.8),light=clay(.8),flow=clay(.7),stream=group(land);
 const roofs=[[0xb9402f,0xff8a62],[0x3560ac,0x7fb4ff],[0x2c8a78,0x7fe0bd],[0x9a4486,0xf59ad0]];
 const stone=grade(0x6d7089,0xc9cbd8,0,.6),stops=[],sides=[-1,1];
 for(const item of list){
  const {kind,pet,rank=1}=item,spot=locationOf(item);
  const x=rx*spot.x,z=rz*spot.z;
  stops.push({kind,pet,x,z:rz*footOf(level,spot.x,spot.z)});
  const m=place(x,.02+groundAt(level,spot.x,spot.z),z,-.6*spot.x,(z>1.25?.74:.94)+.1*(rank-1)),gold=rank===3;
  // Rank 2 stands on silver with flowers and two lanterns, rank 3 on golden steps
  // with crystals, a ring of lights and a star over the roof.
  if(rank>1){
   const rim=gold?0xffc640:0xdfe9f7;
   still.lathe([[.68,-.02],[.68,.02],[.6,.035],[.001,.036]],gold?grade(0xe79a24,0xffe08a,-.02,.04):grade(0x9fb0ca,0xf2f7ff,-.02,.04),m,22);still.hoop(0,.035,0,.66,.03,rim,m,true,24);
   for(let i=0;i<10;i++){const a=(i+.5)*.6283,r=.66;gold?light.ball(r*Math.sin(a),.08,r*Math.cos(a),.036,.036,.036,i%2?0xff86b8:0xfff0a0,m,6):still.ball(r*Math.sin(a),.07,r*Math.cos(a),.045,.035,.045,[0xff8fc0,0xfff6e2,0xc79bff][i%3],m,6)}
   for(const d of sides){
    still.lathe([[.05,0],[.03,.06],[.026,gold?.52:.36]],gold?grade(0xd98a1e,0xffe08a,0,.5):grade(0x8fa2c0,0xf2f7ff,0,.36),tilt(d*.6,.03,.24,0,0,0,m),7);
    light.ball(d*.6,gold?.62:.45,.24,gold?.1:.075,gold?.115:.085,gold?.1:.075,gold?0xffe27a:0xc8f2ff,m,8);
    if(gold)for(const [a,b,h] of [[.52,-.2,.5],[.64,-.06,.32]])still.lathe([[.06,0],[.07,h*.65],[.001,h]],d<0?grade(0xd0509c,0xffd0ee,0,h):grade(0x5a5fd8,0xc9d4ff,0,h),tilt(d*a,.03,b,0,0,-d*.2,m),5)
   }
   if(gold){const y=[1.36,.98,.88,1.62][kind];light.lathe([[.001,-.13],[.1,0],[.001,.13]],0xffe680,tilt(0,y,0,0,0,0,m),4);light.hoop(0,y,0,.16,.014,0xfff3b8,m,true,16)}
  }
  if(!kind){
   still.lathe([[.45,0],[.45,.06],[.38,.08],[.37,.3],[.36,.56]],grade(0xe0ac68,0xfff0c8,0,.5),m,18);
   for(let i=0;i<3;i++)still.skirt(.48+i*.14,.3,.53-i*.16,.03+.04*(2-i),grade(...roofs[pet%4],.46+i*.14,.76+i*.14),m,8,.08);
   still.arch(0,.05,.345,.27,.36,.04,0xffe2a0,m);still.arch(0,.05,.37,.2,.31,.03,0x7a3d28,m);
   for(const d of sides){
    const wall=tilt(0,0,0,0,d*.95,0,m);
    still.hoop(0,.32,.375,.075,.02,0xb06a3c,wall,false,14);light.ball(0,.32,.375,.07,.07,.02,0xffefa6,wall,8);
    still.crown([[d*.44,.08,.2,.12],[d*.52,.06,.06,.1]],0x3f9a3c,0xa5dd52,m,8)
   }
   still.ball(0,1.08,0,.05,.06,.05,0xffcf77,m,7)
  }else if(kind===1){
   for(let i=0;i<11;i++){const a=i*Math.PI*2/11;still.ball(.52*Math.sin(a),.05,.4*Math.cos(a),.1,.08,.09,stone,m,7)}
   still.surface(20,1,(u,v,p)=>p.set(.5*v*Math.sin(u*Math.PI*2),.07,.38*v*Math.cos(u*Math.PI*2)),grade(0x2fb4dc,0x2fb4dc,0,1),m,true,true);
   for(const [a,b,c,r] of [[0,.24,-.26,.24],[-.24,.14,-.22,.17],[.25,.16,-.2,.18],[.02,.46,-.27,.15]])still.ball(a,b,c,r,r,r*.85,stone,m,9);
   for(const d of [-1,0,1])light.tube([[d*.055,.56,-.2],[d*.06,.5,-.06],[d*.07,.28,.0],[d*.08,.08,.04]],()=>[.034,.014],d?0x7fe4f2:0xd6fdff,m,6,5);
   light.hoop(0,.085,.08,.14,.012,0xd6fdff,m,true,18);light.hoop(0,.082,.08,.23,.009,0x9befff,m,true,18);
   for(let i=0;i<5;i++)flow.ball(x+.13*Math.sin(i*7),.12+.05*i+groundAt(level,spot.x,spot.z),z+.12,.026,.03,.026,0xe8ffff,null,6)
  }else if(kind===2){
   for(let i=0;i<7;i++)still.ball(.35*Math.cos(i*.524),.08+.4*Math.sin(i*.524),-.02,.19,.2,.25,stone,m,9);
   still.ball(0,.14,.02,.29,.34,.16,0x2c2446,m,12);
   for(const d of sides)for(const [a,h] of [[0,.4],[.1,.25]])still.lathe([[.05,0],[.055,h*.7],[.001,h]],grade(0x35a6c4,0xb4fbff,0,h),tilt(d*(.44+a),0,.14,0,0,-d*(.16+a*3),m),5);
   still.crown([[-.2,.52,.02,.1],[-.06,.56,.04,.09]],0x3f9a3c,0xa5dd52,m,7)
  }else{
   still.lathe([[.3,0],[.29,.07],[.2,.1],[.13,.2],[.12,.56],[.2,.64],[.27,.66],[.27,.72]],grade(0xd69a63,0xffe9c4,0,.6),m,14);
   light.ball(0,.9,0,.19,.21,.19,0xffed70,m,12);
   for(let i=0;i<4;i++){const a=i*Math.PI/2+.78;still.tube([[.21*Math.sin(a),.71,.21*Math.cos(a)],[.24*Math.sin(a),.9,.24*Math.cos(a)],[.17*Math.sin(a),1.09,.17*Math.cos(a)]],()=>.02,0xf0ad37,m,5,3)}
   still.skirt(1.03,.3,.31,.02,grade(0x57409a,0xa98be6,1,1.3),m,6,.12);
   light.ball(0,1.37,0,.045,.065,.045,0xffffcb,m,7)
  }
 }
 still.mesh(land,'land');light.mesh(land,true);flow.mesh(stream,true);
 return {land,stops,animate(t){if(stream.children.length)stream.position.y=Math.sin(t*7)*.054}}
}
