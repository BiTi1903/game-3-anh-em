import {grower,mix,along} from './reef-grow.js?v=0d1ad2426ba9';

// The eight ornaments that players buy for the tank, about one step high, and what a
// polished one stands on. The order is that of `ornaments` in reef-decor.js.
const {PI,sin,cos}=Math,TAU=PI*2,gold=[0xb86a14,0xffc84a,0xfff0b0],silver=[0x7f92c4,0xdfeaff,0xffffff];
const pearls=(g,n,r,size,y,ink,glow=.35,turn=0)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+turn;g.ball(r*sin(a),y,r*cos(a),size,size,size,Array.isArray(ink)?ink[i%ink.length]:ink,{seg:10,life:[0,0,glow,0]})}};
const stone=0xe6d8c0,moss=0x4fb894;
const pieces=[
 g=>{ // San hô đào
  g.boulder(0,.02,0,.36,.17,.28,3,0x8f7fb4,0xff9fa8);
  g.at(0,.1,0);g.staghorn(.98,31,0xff5f5a,0xffe6cc,{stems:7,spread:.7});
  g.at(.3,.03,.16);g.rose(.24,4,0xff7a5a,0xffd8b8,{rings:4});g.at(-.31,.02,.15);g.staghorn(.36,12,0xff8f3a,0xfff0b0,{stems:6,splits:2,spread:.95});g.at(0,0,0);
  pearls(g,5,.33,.03,.05,0xfff4ec,.3,.4)
 },
 g=>{ // Lụa biển
  g.boulder(0,0,0,.34,.13,.26,5,0x5f8fa8,0x5fe0b4);
  const inks=[[0x0f8f86,0x8ffce0],[0x5a4fe0,0xd4c0ff],[0x1fa6c8,0xc0fbff]];
  for(let i=0;i<9;i++){
   const a=i*2.4,h=.72+.42*((i*.618)%1),x=.17*cos(a),z=.12*sin(a),w=.085,ink=inks[i%3],b=.34*cos(a+.5);
   g.sheet(14,2,(u,v)=>{const k=v*2-1,s=w*sin(PI*Math.pow(u,.5)*.96+.08)*(1+.25*sin(u*15+i)*Math.abs(k)),t=u*2.6+i;return [x+b*u*u*h+.07*sin(u*6+i)+k*s*cos(t),.06+h*u,z+.05*cos(u*5+i)+k*s*sin(t)*.8]},(u,v)=>mix(mix(ink[0],ink[1],u*1.1),0xffffff,v===.5?0:.22*u),{life:u=>[.15*h*u*u,i*.7,.1+.14*u,0]})
  }
  pearls(g,6,.3,.034,.05,[0xc8fff0,0xe4dcff],.5)
 },
 g=>{ // Ngọc trai
  g.boulder(0,-.02,-.05,.4,.13,.3,9,0x7f8fc0,0xd8a8e0);g.at(0,.1,-.08);g.scallop(.66,0xffd4e2,0xff86a8,{open:1.05,pearl:.24});
  g.at(-.36,.02,.2);g.staghorn(.26,7,0xc050d0,0xffd8ff,{stems:5,splits:2,spread:.9});g.at(.38,.02,.18);g.anemone(.17,4,0x3f8fd0,0xb4e8ff,0xffffff,{arms:26});g.at(0,0,0);
  for(const [x,z,r] of [[-.16,.36,.045],[.06,.42,.055],[.2,.36,.036]])g.ball(x,r*.8,z,r,r,r,[0xffffff,0xf4e4ff],{seg:12,life:[0,0,.4,0]})
 },
 g=>{ // Cổng đá
  g.at(0,0,0);g.arch(.78,1.02,.085,stone,moss,4);g.at(0,0,0);
  for(let i=0;i<7;i++){const a=PI*(.12+.76*i/6),x=.39*cos(a),y=.63+.41*sin(a),l=.16+.16*((i*.618)%1);g.tube([[x,y+.06,.13],[x+.02,y-l*.5,.17],[x+.05*sin(i),y-l,.15]],[.018,.012,.004],[0x1f9f7a,0xa8f4a8],{sides:4,steps:5,life:u=>[.05*u,i,.05,0]});g.ball(x+.05*sin(i),y-l,.15,.026,.026,.026,i%2?0xffa0d0:0xffe08a,{seg:7,life:[.05,i,.3,0]})}
  g.crystal(0,.99,.02,.34,.075,0x7fe8ff,{glow:.8,turn:.3});g.crystal(-.07,1,.02,.2,.045,0xb4a0ff,{lean:-.5,glow:.6});g.crystal(.07,1,.02,.2,.045,0xb4a0ff,{lean:.5,glow:.6});
  g.at(-.5,0,.14);g.staghorn(.3,9,0xff7a5a,0xffe0c0,{stems:5,splits:2});g.at(.5,0,.14);g.rose(.17,6,0xb04fd0,0xffc8f4,{rings:4});g.at(0,0,0)
 },
 g=>{ // Tháp pha lê
  g.boulder(0,-.02,0,.38,.15,.28,7,0x5a5fa8,0x9fb4ff);
  for(const [x,z,h,r,k,l] of [[0,-.02,1.18,.135,0x8f9cff,.02],[.17,.03,.84,.105,0x6fe4ff,.2],[-.17,.02,.92,.11,0xc48cff,-.17],[.3,.07,.5,.075,0xa8b4ff,.42],[-.3,.08,.54,.08,0xff9fe4,-.4],[.07,.17,.42,.07,0xc8f4ff,.12],[-.1,.18,.34,.062,0xe0c4ff,-.14]])g.crystal(x,.05,z,h,r,k,{lean:l,turn:x*5+1,glow:.5});
  pearls(g,7,.36,.026,.05,[0xb4f4ff,0xe4ccff],.8)
 },
 g=>{ // Hải quỳ
  g.boulder(0,-.03,0,.42,.15,.32,11,0x8a78b8,0xffb088);g.at(0,.04,0);g.anemone(.74,5,0xe0405a,0xff9f70,0xfff0a8,{arms:64});
  g.at(-.4,0,.17);g.anemone(.24,8,0x8f3fd0,0xe4b0ff,0xaefcff,{arms:28});g.at(.41,0,.15);g.brain(.12,6,0x2f9f8a,0xdcf79a);g.at(0,0,0)
 },
 g=>{ // Tàn tích
  g.block(0,.05,0,1.04,.12,.6,mix(stone,moss,.2),{seg:20,wear:.14});
  g.at(-.32,.1,-.05);g.column(.92,.092,3,stone,moss);g.at(.32,.1,-.05);g.column(.66,.092,5,stone,moss,{broken:true});
  g.at(0,0,0);g.sheet(8,20,(u,v)=>{const a=TAU*v,r=.082*(1-.08*Math.abs(sin(a*6)));return [-.12+.42*u,.19+r*cos(a)+.03*u,.2+r*sin(a)-.08*u]},(u,v)=>mix(stone,moss,.3+.3*cos(TAU*v)),{wrap:true,life:[0,0,0,1.6]});
  for(let i=0;i<5;i++){const a=PI/2+i*TAU/5;g.crystal(cos(a)*.01-.02,.56+sin(a)*.01,-.08,.19,.045,0xffd46a,{lean:PI/2-a,glow:.9})}
  g.ring(-.02,.56,-.09,.2,.022,gold,{flat:false,glow:.25});
  g.at(.42,.1,.18);g.staghorn(.28,13,0xff9f3a,0xfff2b4,{stems:5,splits:2});g.at(-.42,.1,.2);g.grass(.4,3,0x1f9f7a,0xb4f8a8,{count:12,spread:.08});g.at(0,0,0)
 },
 g=>{ // Sen sao
  g.sheet(6,40,(u,v)=>{const a=TAU*v,l=.5*u*(1-.08*Math.pow(Math.abs(cos(a*.5)),30))*(1+.02*sin(a*9));return [cos(a)*l,.05+.045*u*u+.012*sin(a*9)*u,sin(a)*l*.84]},(u,v)=>mix(0x0f7f78,0x7ff0c0,u*.7+.25*Math.pow(Math.abs(cos(TAU*v*7)),12)),{wrap:true,life:[0,0,.05,.4]});
  for(const [n,l,tilt,w,a,b,t0] of [[9,.52,1.12,.16,0x8a4fe8,0xf0d0ff,0],[8,.5,.74,.15,0xe860c8,0xffe0f6,.35],[6,.42,.36,.12,0xff8fc8,0xfff4e0,.1]])for(let i=0;i<n;i++){
   const q=i/n*TAU+t0,c=cos(q),s=sin(q);
   g.sheet(8,4,(u,v)=>{const k=v*2-1,W=w*sin(PI*Math.pow(u,.8)*.97+.03),out=l*(sin(tilt)*u-.16*u*u*u),up=l*(cos(tilt)*u+.3*u*u)-W*k*k*-.5,side=k*W;return [c*(out+.04)-s*side,.1+up,(s*(out+.04)+c*side)*.86]},(u,v)=>mix(mix(a,b,Math.pow(u,.7)),0xffffff,v===.5?.2:0),{life:u=>[.02*u,q,.1+.2*u*u,0]})
  }
  g.ball(0,.27,0,.1,.12,.1,[0xffe89a,0xffa62a],{seg:14,life:[0,0,.8,1]});
  for(let i=0;i<5;i++){const a=PI/2+i*TAU/5;g.crystal(cos(a)*.01,.52+sin(a)*.01,.02,.15,.035,0xfff0a8,{lean:PI/2-a,glow:1})}
  for(let i=0;i<9;i++){const a=i*TAU/9;g.tube([[.05*cos(a),.33,.05*sin(a)],[.11*cos(a),.42,.1*sin(a)]],[.008,.018],0xffe27a,{sides:5,steps:2,life:[.01,i,.6,0]})}
 }
];
// Level 2 stands on a silver ring of pearls, level 3 on golden steps under an arch of lights.
function setting(g,rank){
 const rich=rank===3,ink=rich?gold:silver,metal=u=>{const c=.5+.5*sin(u*TAU*5);return mix(mix(ink[0],ink[1],.45+.55*c),ink[2],c**4*.7)};
 const step=(y,r,h,k)=>g.sheet(7,48,(u,v)=>{const [R,Y]=along([[0,h],[r*.5,h],[r*.9,h],[r,h*.82],[r*1.02,h*.4],[r*1.05,0],[r*1.06,-.04]],u),a=TAU*v;return [cos(a)*R,y+Y,sin(a)*R*.86]},k,{wrap:true,life:[0,0,.05,.5]});
 step(-.05,rich?.7:.6,.09,()=>mix(rich?0xf4d8a0:0xa8b8e4,0xffffff,.12));if(rich)step(.03,.56,.07,()=>mix(0xfff0cc,0xffd884,.3));
 const y=rich?.1:.04;g.ring(0,y-.03,0,rich?.57:.58,.026,metal,{glow:.12,seg:64});if(rich)g.ring(0,.015,0,.71,.03,metal,{glow:.12,seg:72});
 pearls(g,rich?14:11,rich?.71:.58,rich?.042:.04,rich?.05:.045,rich?[0xfff6e4,0xff7fb0,0xfff6e4,0x7fe0ff]:0xf4faff,rich?.4:.3);
 for(const d of [-1,1]){g.crystal(d*.5,y-.03,.1,rich?.4:.3,rich?.062:.05,rich?0xffd06a:0x9fe4ff,{lean:d*.42,turn:d,glow:.5});if(rich){g.crystal(d*.58,y-.03,-.04,.56,.07,d<0?0xff9fd8:0xb8a4ff,{lean:d*.34,turn:d*2,glow:.5});g.crystal(d*.42,y-.03,.24,.2,.04,0xfff0b0,{lean:d*.3,glow:.6})}}
 if(!rich)return;
 // The arch: two thin golden vines that carry the lights.
 const at=q=>{const a=(q-.5)*3.5;return [.76*sin(a),.36+.82*cos(a),-.2]};
 g.tube([0,.14,.28,.42,.5,.58,.72,.86,1].map(at),[.022,.02,.016,.013,.013,.013,.016,.02,.022],metal,{sides:7,steps:40,close:false,life:[0,0,.2,0]});
 for(let i=0;i<13;i++){const q=(i+.5)/13,p=at(q),s=i===6?.062:.026+.012*(i%2);g.ball(p[0],p[1],p[2]+.03,s,s,s,i===6?0xfff2b0:i%2?0xffffff:0xffc4e4,{seg:12,life:[0,i,.8,0]})}
 for(let i=0;i<5;i++){const a=PI/2+i*TAU/5,p=at(.5);g.crystal(p[0],p[1],p[2]+.03,.17,.035,0xffe27a,{lean:PI/2-a,glow:.9})}
}
// All ornaments of a tank in one shape. `stand(x,z)` is the height of the sand.
export function ornamentShape(list,{fine=1,reach=1,stand=()=>-2.28,backs=false}={}){
 const g=grower(fine,false,backs),shown=(list.length>5?1.02:1.3);
 for(const [i,{x,z,type,rank=1}] of list.entries()){
  const from=g.corners,X=x*reach,Z=z*1.84-.48;g.at(0,0,0);pieces[type]?.(g,rank);g.at(0,0,0);
  // A piece on its steps stands a little higher.
  if(rank>1){g.carry(from,0,rank===3?.1:.04,0,rank===3?.98:1);setting(g,rank)}
  g.carry(from,X,stand(X,Z),Z,shown+.1*(rank-1),.12*sin(i*2+type))
 }
 return g.corners?g.build():null
}
