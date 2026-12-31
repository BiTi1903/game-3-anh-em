import * as T from './three.module.min.js?v=d6ecbc5ffe70';
import {grade,place,tilt} from './clay.js?v=d6ecbc5ffe70';

// The wild land behind every island: grassy tablelands, sea stacks around an arch, tall
// pillars with autumn woods, or peaks of crystal, with water that falls from step to step.
// A position is a constant plus a multiple of rx, as in pet-islands.js.
const tau=Math.PI*2;
const looks=[
 {rock:[0x7a4c38,0xf0c08c],moss:[0x3c8f36,0xc4ec62],water:[0x4fc3ee,0xeafcff]},
 {rock:[0xc0685c,0xffd4b4],moss:[0x2f9f6c,0xb9f08a],water:[0x3fd4e0,0xf0fffb]},
 {rock:[0x6a2c40,0xe8906a],moss:[0xc04a1c,0xffb83c],water:[0x7fc4e6,0xfff4e4]},
 {rock:[0x342a7c,0x9d8cf0],moss:[0x5a45c0,0xc8b2ff],water:[0x6f8cff,0xdfeaff]}
];
// Where the wild land stands: [share of rx, x, z, radius, height, turn].
const places=[
 [[-.24,-.3,-4.2,1.0,2.55,1],[.26,.25,-4.35,.98,1.95,4],[-.62,-.1,-3.75,.62,1.15,2.2],[.64,.1,-3.8,.66,.95,5.3]],
 [[-.3,-.35,-4.2,.72,2.5,1],[.3,.3,-4.3,.8,2.2,4],[-.66,0,-3.8,.5,1.25,2],[.66,.1,-3.85,.46,1.0,5]],
 [[-.2,-.55,-4.3,.6,2.9,1],[.12,.35,-4.5,.66,3.25,4],[.42,.3,-4.1,.52,2.3,2.6],[-.52,-.2,-4.0,.5,2.0,5],[.7,.12,-3.8,.42,1.2,3.3]],
 [[-.26,-.3,-4.2,.82,2.0,1],[.26,.3,-4.35,.86,1.75,4],[-.64,0,-3.8,.55,1.0,2],[.66,.05,-3.8,.55,.9,5]]
];
// The same rocks as they stand at a rank: they grow with the hill in front of them.
export const crags=(index,rank)=>places[index].map(([share,x,z,r,h,turn],i)=>[share*(rank>2&&i>1?.8:1),x,z,r,h+(rank>2?.35+.22*(rank-3):0)*(i<3?1:.5),turn]);
export function wilds({solid,light,leaf,cliff,fall,puff,index,rx,rz,rank,lite,tree,palm,crystal}){
 const look=looks[index],night=index===3,aqua=index===1,autumn=index===2,stretch=rz/3.36;
 const air=[0xbfe2f4,0xc9f2f4,0xffb58c,0x4a3a9c][index];
 // Rock far away takes the colour of the air.
 const hazy=(low,high,from,to,far)=>{const p0=grade(low,high,from,to),a=new T.Color(air);return (p,u,v)=>p0(p,u,v).lerp(a,far)};
 const crag=(m,r,h,seed,{foot=-.62,cap=true,far=.12,taper=.24,lean=0}={})=>{
  const n=lite?13:22,rows=lite?6:10,wide=(a,v)=>{const step=Math.sin(v*11+seed)*.05+(v*3.2%1)*.07;return r*(1.16-taper*v+step)*(1+.09*Math.sin(3*a+seed)+.07*Math.sin(5*a+seed*2+v*2)+.05*Math.sin(8*a+seed*3-v*4))};
  cliff.surface(n,rows,(u,v,p)=>{const a=u*tau,w=wide(a,v);p.set(w*Math.sin(a)+lean*v*v,foot+(h-foot)*v,w*.84*Math.cos(a))},(p,u,v)=>hazy(...look.rock,foot,h+.2,far)(p,u,v).multiplyScalar(.9+.16*Math.sin(p.y*9+seed)**2),m);
  if(!cap)return;
  const rim=[[.98,-.24,1],[1.08,-.12,.6],[1.1,-.0,0],[.96,.09,0],[.6,.16,0],[.001,.19,0]];
  leaf.surface(n,rim.length-1,(u,v,p)=>{const a=u*tau,[q,y,hem]=rim[Math.round(v*(rim.length-1))],w=wide(a,1)*q;p.set(w*Math.sin(a)+lean,h+y-hem*.16*(.5+.5*Math.sin(a*7+seed)*Math.sin(a*3+1)),w*.84*Math.cos(a))},hazy(...look.moss,h-.36,h+.14,far*.6),m)
 };
 // Water from a lip at `top` to a pool at `low`, bent over the edge.
 const cascade=(m,x,z,top,low,wide,out=.2)=>{
  // It rises on the height, runs to the edge and drops.
  fall.surface(5,lite?8:12,(u,v,p)=>{
   const q=Math.max(0,(v-.26)/.74),bed=Math.min(1,v/.26),w=wide*(.12+.88*bed**.6+.22*q);
   p.set(x+(u-.5)*w-.12*(1-bed)*Math.sin(bed*5),top+.13-.1*Math.max(0,bed-.6)-(top-low)*q**1.6,z-.72+.6*bed+out*Math.sin(Math.min(1,q*1.9)*1.57)+.05*Math.cos((u-.5)*5)*q)
  },(p,u,v)=>new T.Color(look.water[1]).lerp(new T.Color(look.water[0]),v<.26?.75:.5*Math.abs(Math.sin(u*8+v*2))*(1-.6*v)),m,false,true);
  light.crown([[x-wide*.42,low+.03,z+out*.9,wide*.24],[x,low+.05,z+out,wide*.3],[x+wide*.45,low+.03,z+out*.9,wide*.22]],look.water[1],0xffffff,m,7)
 };
 const list=crags(index,rank),at=i=>{const [share,x,z]=list[i];return place(rx*share+x,0,z*stretch)};
 // A low ridge joins them. It is as wide as the view, so that no gap opens on a wide screen.
 const high=[.62,.02,.6,.36][index]+(rank>2?.2:0),ridge=(q,a)=>[(.66*rx+.35)*q*(1+.05*Math.sin(5*a+1)+.03*Math.sin(11*a))*Math.sin(a),-3.72*stretch+.62*q*(1+.08*Math.sin(4*a))*Math.cos(a)];
 cliff.surface(lite?26:44,4,(u,v,p)=>{const a=u*tau,[x,z]=ridge(1.12-.14*v+.05*Math.sin(a*13+v*7),a);p.set(x,-.62+(high+.6)*v+.09*Math.sin(a*6+1)*v,z)},hazy(...look.rock,-.6,high+.3,.06));
 leaf.surface(lite?26:44,4,(u,v,p)=>{const a=u*tau,n=Math.round(v*4),[x,z]=ridge([1.03,1.1,1.04,.7,.001][n],a);p.set(x,high+[-.2-.1*Math.sin(a*17),-.06,.08,.2,.24][n]+.09*Math.sin(a*6+1)*(1-v),z)},hazy(...look.moss,high-.26,high+.2,.04));
 list.forEach(([,,,r,h,seed],i)=>{
  if(lite&&i>3)return;
  const m=at(i),tall=h;
  if(night){
   crag(m,r,tall*.42,seed,{far:.08});
   // A cluster of crystal rises out of the rock.
   for(let j=0;j<(lite?4:7);j++){
    const a=j*2.4+seed,q=r*(.16+.5*(j%4)/4),big=j?.55+.45*((j*.618)%1):1,high=tall*(j?.75*big:1.05),w=(.17+.13*big)*r/.8;
    const g=new T.CylinderGeometry(w*.62,w,high*.76,6),tip=new T.ConeGeometry(w*.62,high*.3,6);g.translate(0,high*.38,0);tip.translate(0,high*.91,0);
    const t=tilt(q*Math.sin(a),tall*.3,q*.7*Math.cos(a),.12*Math.cos(a),a,-.2*Math.sin(a)*(j?1:.3),m),paint=(p)=>new T.Color(0x3b2f9e).lerp(new T.Color([0x8f6bff,0x5f9dff,0xd77bff][(j+i)%3]),Math.min(1,p.y/high*1.5)).lerp(new T.Color(0xe9fbff),Math.max(0,p.y/high-.62)*1.9);
    const lump=j%3===1?light:solid;lump.solid(g.toNonIndexed(),paint,t);lump.solid(tip.toNonIndexed(),paint,t)
   }
   return
  }
  crag(m,r,tall,seed,{taper:autumn?.3:.22,lean:aqua?(i?-.12:.12)*(i<2?1:0):0});
 });
 const side=i=>rx*list[i][0]+list[i][1];
 const top=i=>list[i][4]+.12;
 // What grows on the heights.
 if(index===0){
  tree(rx*-.24-.62,-4.3*stretch,.62,top(0));tree(rx*-.24-.02,-4.55*stretch,.74,top(0),'blossom');tree(rx*.26+.7,-4.5*stretch,.7,top(1));tree(rx*.26-.02,-4.65*stretch,.56,top(1),'poplar');
  tree(side(2)-.02,-3.8*stretch,.6,top(2),'poplar');tree(side(3)+.04,-3.9*stretch,.62,top(3),'blossom')
 }else if(aqua){
  palm(rx*-.3-.4,-4.25*stretch,.72,1,top(0));palm(rx*.3+.42,-4.35*stretch,.8,-1,top(1));palm(side(2),-3.85*stretch,.6,1,top(2));palm(side(3),-3.9*stretch,.56,-1,top(3));
  // The two stacks carry an arch.
  const span=.6*rx,y=top(1)-.45;
  cliff.surface(lite?7:10,lite?8:14,(u,v,p)=>{const a=u*tau,t=.36+.1*Math.cos(v*tau)+.05*Math.sin(v*19+a*2);p.set(-.3*rx-.2+(span+.45)*v,y+.42*Math.sin(v*Math.PI)+t*.75*Math.cos(a),-4.25*stretch+t*Math.sin(a))},hazy(...look.rock,y-.4,y+.8,.1));
  leaf.surface(5,lite?8:14,(u,v,p)=>{const a=(u-.5)*2.6,t=.4+.1*Math.cos(v*tau);p.set(-.3*rx-.2+(span+.45)*v,y+.42*Math.sin(v*Math.PI)+t*.8*Math.cos(a)+.03*Math.sin(v*40),-4.25*stretch+t*Math.sin(a))},grade(...look.moss,y+.2,y+.8),null,false,true)
 }else if(autumn){
  tree(rx*-.2-.55,-4.35*stretch,.62,top(0));tree(rx*.12+.35,-4.55*stretch,.7,top(1),'gold');tree(side(2),-4.15*stretch,.54,top(2));tree(side(3),-4.05*stretch,.56,top(3),'gold');if(!lite)tree(side(4),-3.85*stretch,.5,top(4));
  // Mist hangs between the pillars.
  puff.crown([[-.5,0,0,.3],[-.12,.06,.05,.36],[.3,.02,0,.3],[.62,-.04,0,.2]],0xffc49a,0xfff4e0,place(rx*-.3-.2,1.25,-3.75*stretch),lite?8:11);
  puff.crown([[-.4,0,0,.24],[0,.05,.05,.3],[.36,0,0,.24]],0xffb48e,0xfff0d8,place(rx*.3+.2,1.7,-3.8*stretch),lite?8:11)
 }
 // Low clouds lie on the sea far behind.
 const cloud=[[0x9ccaf0,0xffffff],[0x98d6ea,0xffffff],[0xe48aa0,0xfff0e2],[0x6a5ad0,0xd8ccff]][index];
 for(const [share,x,y,z,r] of [[-.95,-.4,.5,-8.9,.9],[.9,.5,.3,-8.6,.8],[-.3,0,.9,-9.8,1],[.42,.2,1.1,-10.1,.86],[-.78,0,-.1,-6.9,.5],[.86,.2,-.15,-6.6,.46]])
  puff.crown([[-1.25*r,-.16*r,0,.56*r],[1.2*r,-.18*r,0,.52*r],[.55*r,.5*r,0,.6*r],[-.62*r,.08*r,.1,.78*r],[.66*r,.0,.12,.74*r],[0,.34*r,.05,.92*r],[-.1*r,-.2*r,.3,.7*r]],...cloud,place(rx*share+x,y,z),lite?7:9);
 // Two falls. The first one leaps from the highest rock.
 const [a,b]=[at(0),at(1)],[ra,rb]=[list[0][3],list[1][3]];
 if(night){cascade(a,.25,ra*.95,list[0][4]*.42+.02,-.5,.34);cascade(b,-.3,rb*.95,list[1][4]*.42+.02,-.5,.3)}
 else{cascade(a,ra*.4,ra*.93,top(0),-.5,autumn?.3:.46);cascade(b,-rb*.34,rb*.95,top(1),-.5,autumn?.32:.42);}
}
