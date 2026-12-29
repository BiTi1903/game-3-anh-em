import {shade} from './nest-kit.js?v=2c10495ef722';
import {lotOf} from './nest-rules.js?v=2c10495ef722';
import {themeOf} from './nest-ways.js?v=2c10495ef722';
// Two terraces that grow out of the front of the island, left and right of the jetty,
// each with a garden that belongs to the style of the home: a lotus pond and a gourd
// trellis for a country home, corals for the sea palace. They lie outside the lot, so
// they never take a spot from the player. nest-build.js draws them with the island.
const tau=Math.PI*2,least=2.4;
// Where they fit: between the jetty and the waterfalls of nest-falls.js. {x, a, side}, a half as wide.
export function terraceSpots(level){
 const X=lotOf(level).w/2+1.5,out=[];
 for(const [side,far] of [[-1,X*.62-1.2],[1,X*.52-1.4]]){const w=far-1.95;if(w>=least)out.push({side,a:Math.min(4.3,w/2),x:side*(1.95+Math.min(4.3,w/2))})}
 return out
}
const lamp=[0xffdb87,'glow'],bark=[0x6d4a33,'wood'],water={blue:[0x4fb4cf,'wet'],deep:[0x2f8fae,'wet'],mint:[0x58cdb9,'wet'],night:[0x4a63c8,'wet'],ice:[0x9fdcf4,'wet']};
// ---- Things that more than one garden uses ------------------------------------------
const ring=(n,fn)=>{for(let i=0;i<n;i++)fn(i/n*tau,i)};
function pool(h,x,z,rx,rz,c,edge,{n=20,low}={}){
 const f=rz/rx;h.cyl(x,-.045,z,rx,.035,c,{s:low?16:28,b:.004,flat:f});
 if(edge.length)ring(low?Math.round(n*.65):n,(a,i)=>h.ball(x+Math.sin(a)*rx*1.03,-.02,z+Math.cos(a)*rz*1.03,(.13+.05*(i*7%3))*(low?1.35:1),.075+.03*(i%2),.13,[edge[i%edge.length]],6));
 else{h.lathe(x,-.05,z,[[rx*.99,0],[rx*.99,.1],[rx*1.09,.1],[rx*1.1,0]],edge.trim,low?20:32,f)}
}
function lotus(k,x,z,s,hue=0xf79ac0,open=true){
 k.cyl(x,-.006,z,.24*s,.012,0x4c9c58,{s:10,b:.004});k.cyl(x+.3*s,-.006,z+.12*s,.17*s,.012,0x5cae62,{s:9,b:.004});if(!open)return;
 ring(6,a=>k.at(x+Math.sin(a)*.05*s,.05*s,z+Math.cos(a)*.05*s,{ry:a,rx:.75},()=>k.ball(0,.05*s,0,.04*s,.09*s,.018*s,hue,6)));ring(4,a=>k.at(x+Math.sin(a+.4)*.02*s,.08*s,z+Math.cos(a+.4)*.02*s,{ry:a+.4,rx:.25},()=>k.ball(0,.05*s,0,.035*s,.08*s,.016*s,shade(hue,.45),6)));k.ball(x,.1*s,z,.03*s,.03*s,.03*s,0xffd45e,6)
}
const reeds=(k,x,z,s,n=6)=>{for(let i=0;i<n;i++){const a=i*2.4,r=.13*s*Math.sqrt(i/n+.1),l=(.5+.3*(i%3)/2)*s;k.leaf(x+Math.sin(a)*r,-.04,z+Math.cos(a)*r,l,.05*s,a,1.35,0x6aa552,.5);if(i%2)k.rod(x+Math.sin(a)*r,-.04,z+Math.cos(a)*r,x+Math.sin(a)*r*1.4,l*1.1,z+Math.cos(a)*r*1.4,.01,0x7da65a,{s:5}),k.ball(x+Math.sin(a)*r*1.4,l*1.12,z+Math.cos(a)*r*1.4,.025*s,.08*s,.025*s,0x8a5a3b,6)}};
function tree(k,x,z,s,c,trunk=bark,lean=.12){
 k.tube([[x,-.06,z],[x+lean*s,.6*s,z],[x+lean*.4*s,1.15*s,z+.05*s]],.1*s,trunk,{steps:6,s:7,end:.05*s});
 for(const [dx,y,dz] of [[.42,1.25,.1],[-.4,1.2,-.12]])k.rod(x+lean*.8*s,.7*s,z,x+dx*s*.8,y*s,z+dz*s,.04*s,trunk,{top:.025*s,s:5});
 k.crown(x,1.45*s,z,[[0,.16*s,0,.5*s,.04],[.46*s,-.06*s,.12*s,.36*s,-.05],[-.45*s,-.08*s,-.1*s,.38*s,-.02],[.08*s,.42*s,-.06*s,.34*s,.1],[-.08*s,-.04*s,.36*s,.32*s,.02],[.1*s,-.02*s,-.38*s,.32*s,-.06]],c,9)
}
const bed=(k,x,z,r,hues,n)=>{for(let i=0;i<n;i++){const a=i*2.4,q=r*Math.sqrt((i+.5)/n),px=x+Math.sin(a)*q,pz=z+Math.cos(a)*q,y=.13+.05*(i%3);k.leaf(px,-.05,pz,.24,.07,a,1.1,0x5da353,.7);k.rod(px,-.05,pz,px,y,pz,.009,0x5da353,{s:4});k.lathe(px,y-.01,pz,[[.012,0],[.07,.025],[.085,.05],[.02,.035]],hues[i%hues.length],6);k.ball(px,y+.03,pz,.022,.018,.022,0xffd45e,5)}};
const lantern=(h,x,z,s,c=0xb9b2a4)=>{h.cyl(x,-.06,z,.17*s,.08*s,[c],{s:6});h.cyl(x,.0,z,.06*s,.36*s,[c],{s:6});h.cyl(x,.36*s,z,.15*s,.05*s,[c],{s:6});h.cyl(x,.41*s,z,.1*s,.16*s,lamp,{s:6});h.lathe(x,.56*s,z,[[.24*s,0],[.12*s,.09*s],[0,.17*s]],[shade(c,-.15)],6)};
const redLantern=(h,x,z,s)=>{h.rod(x,-.05,z,x,1.25*s,z,.03*s,[0x7a2c22,'wood'],{s:6});h.rod(x,1.2*s,z,x+.26*s,1.2*s,z,.018*s,[0xe2b45c,'gilt'],{s:5});h.ball(x+.26*s,.98*s,z,.13*s,.15*s,.13*s,[0xf4572f,'glow'],10);for(const y of [.84,1.11])h.cyl(x+.26*s,y*s,z,.06*s,.025*s,[0xe2b45c,'gilt'],{s:8});h.rod(x+.26*s,.68*s,z,x+.26*s,.84*s,z,.012*s,[0xe2b45c,'gilt'],{s:4})};
// A bridge along x that bows up in the middle.
function arch(h,x,z,len,wide,rail,plank,ry=0,stone=false){
 const y=u=>.34*(1-u*u)*Math.min(1,len/2.4)+.02,n=stone?9:11;
 h.at(x,0,z,{ry},()=>{
  for(let i=0;i<n;i++){const u=-1+2*(i+.5)/n;h.at(u*len/2,y(u),0,{rz:-Math.atan(-.68*u/(len/2))*Math.min(1,len/2.4)},()=>h.box(0,stone?-.1:0,0,len/n*1.03,stone?.16:.05,wide,plank,.012))}
  for(const s of [-1,1]){const top=[];for(let i=0;i<5;i++){const u=-1+i*.5;h.rod(u*len/2,y(u)-.04,s*wide*.46,u*len/2,y(u)+.32,s*wide*.46,stone?.045:.028,rail,{s:6});top.push([u*len/2,y(u)+.31,s*wide*.46])}h.tube(top,stone?.04:.026,rail,{steps:12,s:6})}
 })
}
// ---- One pair of gardens for every style ----------------------------------------------
// g(k,h,o): k takes leaves, h everything hard. The terrace is 2a wide and b deep: x runs
// from -a to a, z from 0 at the island to b. s: size of a tree or a lamp there.
const gardens={
 wood:{top:0x7dbb5c,left(k,h,{a,b,s,low}){
  // Rows of vegetables behind the tap.
  for(let j=0;j<3;j++){const z=b*(.2+j*.24),w=a*(1.3-j*.24);h.box(0,-.07,z,w,.11,.3*s,[0x7a5238],.03);const n=low?5:9;for(let i=0;i<n;i++){const x=-w/2+w*(i+.5)/n;if(j===1){k.lathe(x,.03,z,[[.03*s,0],[.075*s,.02],[.05*s,.07*s],[0,.08*s]],0xf08a3c,6);for(let q=0;q<3;q++)k.leaf(x,.08,z,.2*s,.05*s,q*2.1,1.2,0x5da353,.5)}else k.crown(x,.09*s,z,[[0,0,0,.1*s],[.06*s,.03*s,.03,.07*s,.12],[-.06*s,.02*s,-.03,.075*s,-.05]],j?0x86c25a:0x5da353,6)}}
  h.rod(-a*.8,-.06,b*.36,-a*.8,.5*s,b*.36,.04,[0x9aa2ab,'metal'],{s:6});h.rod(-a*.8,.46*s,b*.36,-a*.66,.42*s,b*.36,.028,[0x9aa2ab,'metal'],{s:6});h.lathe(-a*.64,-.05,b*.36,[[.1*s,0],[.14*s,.2*s],[.12*s,.2*s],[0,.14*s]],[0x5b9fd0,'satin'],10)
 },right(k,h,{a,b,s,low}){
  // An apple tree with a round bench below it.
  tree(k,0,b*.44,1.12*s,0x62ab4c);ring(low?6:11,(u,i)=>k.ball(Math.sin(u*2.4)*.52*s,(1.3+.2*(i%3))*s,b*.44+Math.cos(u*2.4)*.5*s,.055*s,.055*s,.055*s,0xe2483d,6));
  h.lathe(0,.19*s,b*.44,[[.34*s,0],[.34*s,.05],[.56*s,.05],[.56*s,0]],[0xb9834f,'wood'],16);ring(5,u=>h.rod(Math.sin(u)*.46*s,-.06,b*.44+Math.cos(u)*.46*s,Math.sin(u)*.46*s,.2*s,b*.44+Math.cos(u)*.46*s,.03,[0x8a5a3c,'wood'],{s:5}));
  bed(k,-a*.66,b*.42,a*.2,[0xff936e,0xfff4c7,0xff9fc2],low?6:11);bed(k,a*.64,b*.5,a*.18,[0xffd05e,0xffffff],low?5:9)
 }},
 viet:{top:0x74b354,left(k,h,{a,b,s,low}){
  pool(h,0,b*.46,a*.66,b*.34,water.blue,[0xa8a08c,0x968d78,0xb8b09c],{low});
  for(const [x,z,q,open] of [[-.4,.4,1,1],[-.1,.62,1.2,1],[.3,.36,.9,1],[.02,.3,.8,0],[.38,.58,1.1,0],[-.3,.56,.7,0]])lotus(k,x*a,z*b,q*s,0xf28fb8,open);
  // A small pier of planks to wash rice at.
  for(let i=0;i<4;i++)h.box(a*.08,.05,b*.1+i*.17,.62*s,.04,.15,[i%2?0xa9784d:0x9a6b43,'wood'],.01);reeds(k,-a*.72,b*.42,s);reeds(k,a*.66,b*.62,s*.8);
  h.lathe(a*.52,-.05,b*.1,[[.12*s,0],[.2*s,.12*s],[.2*s,.24*s],[.13*s,.33*s],[.16*s,.36*s]],[0x8a4a34,'satin'],12)
 },right(k,h,{a,b,s,low}){
  // Gourds hang from a trellis of bamboo.
  const bam=[0xc9a65a,'wood'],w=a*.92,d=b*.5,x0=-a*.12,z0=b*.42,H=1.25*s;for(const x of [-1,1])for(const z of [-1,1])h.rod(x0+x*w/2,-.06,z0+z*d/2,x0+x*w/2,H,z0+z*d/2,.035,bam,{s:6});
  for(let i=0;i<5;i++)h.rod(x0-w*.56,H,z0-d/2+d*i/4,x0+w*.56,H,z0-d/2+d*i/4,.02,bam,{s:5});for(let i=0;i<6;i++)h.rod(x0-w/2+w*i/5,H+.03,z0-d*.58,x0-w/2+w*i/5,H+.03,z0+d*.58,.018,bam,{s:5});
  const n=low?12:24;for(let i=0;i<n;i++){const u=(i*.618)%1-.5,v=(i*.381)%1-.5;k.crown(x0+u*w,H+.08,z0+v*d,[[0,0,0,.17],[.13,-.02,.05,.12,.07],[-.1,-.03,-.06,.13,-.06]],i%3?0x5d9d45:0x78b352,6)}
  for(let i=0;i<7;i++){const x=x0+((i*.618)%1-.5)*w*.85,z=z0+((i*.381)%1-.5)*d*.8;k.rod(x,H-.14,z,x,H,z,.01,0x7da65a,{s:4});k.lathe(x,H-.5*s,z,[[0,0],[.075*s,.05*s],[.08*s,.13*s],[.045*s,.22*s],[.05*s,.29*s],[.015*s,.37*s]],i%3?0xa9cf6b:0xc8df8a,8)}
  // A clump of bananas.
  for(const [x,z,l,q] of [[.72,.3,1.25,1],[.58,.62,.95,.8],[.84,.52,.8,.7]]){const X=x*a,Z=z*b,T=l*s;k.tube([[X,-.06,Z],[X+.04,T*.5,Z],[X+.07,T,Z]],.085*q*s,0xa9c46a,{steps:5,s:7,end:.05*q*s});for(let i=0;i<6;i++)k.leaf(X+.07,T*.96,Z,.8*q*s,.27*q*s,i*2.4,1-.06*i,i%2?0x7cc35a:0x93d16e,1.7)}
  h.lathe(-a*.74,-.05,b*.2,[[.14*s,0],[.24*s,.15*s],[.24*s,.32*s],[.17*s,.42*s],[.2*s,.45*s]],[0x7c4331,'satin'],12)
 }},
 modern:{top:0x7fb765,stone:0xdfe3e6,left(k,h,{a,b,s,low}){
  // Still water in a frame of pale stone, with slabs to walk over it.
  const w=a*1.2,d=b*.5;h.box(0,-.07,b*.44,w+.3,.12,d+.3,[0xf2f1ec,'satin'],.03);h.box(0,.03,b*.44,w,.03,d,water.blue,.004);
  for(let i=0;i<4;i++)h.box(-w*.36+i*w*.24,.05,b*.44+(i%2-.5)*d*.24,w*.17,.05,d*.34,[0xb9bfc6,'satin'],.015);
  for(const x of [-1,1])h.ball(x*w*.56,.17*s,b*.44-d*.62,.15*s,.15*s,.15*s,[0xfff1cf,'glow'],12);
  // Clipped box trees in a row behind it.
  for(const x of [-.55,0,.55]){h.box(x*w*.8,-.06,b*.84,.36*s,.24*s,.3*s,[0x4d535d],.02);k.ball(x*w*.8,.36*s,b*.84,.25*s,.23*s,.23*s,0x4b8f4f,low?7:10)}
 },right(k,h,{a,b,s,low}){
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)if((i+j)%4!==3&&Math.hypot((i-1.5)/2.1,(j*.26+.12)/1.05)<.86)h.box((i-1.5)*a*.38,-.065,b*(.16+j*.25),a*.35,.05,b*.225,[(i+j)%2?0xdfe3e6:0xc6ccd3,'satin'],.012);
  // A cloud-pruned pine in a wide bowl.
  h.lathe(a*.1,-.02,b*.5,[[.3*s,0],[.62*s,.2*s],[.68*s,.24*s],[.58*s,.24*s],[0,.2*s]],[0x3f454f,'satin'],20);const x=a*.1,z=b*.5;
  k.tube([[x,.2*s,z],[x+.2*s,.5*s,z],[x-.12*s,.8*s,z+.05],[x+.08*s,1.2*s,z]],.075*s,bark,{steps:9,s:7,end:.035*s});
  for(const [dx,y,dz,r] of [[.42,.66,.08,.3],[-.42,.92,-.05,.32],[.3,1.12,-.12,.26],[.05,1.38,.02,.32]]){k.rod(x,y*s-.06,z,x+dx*s,y*s,z+dz*s,.03*s,bark,{s:5});k.ball(x+dx*s,y*s+.05,z+dz*s,r*s,r*.42*s,r*.86*s,0x3f8450,low?7:10)}
  for(let i=0;i<3;i++){k.ball(-a*.66+i*.12,.02,b*(.3+.16*i),.2*s,.15*s,.18*s,0x5fa45c,8);h.ball(a*.7,.0,b*(.26+.15*i),(.17-.03*i)*s,.1*s,.14*s,[0x9aa2ab],7)}
 }},
 fairy:{top:0x8cc872,left(k,h,{a,b,s,low}){
  // A brook with an arched bridge between beds of flowers.
  h.tube([[-a*.78,-.05,b*.2],[-a*.3,-.05,b*.42],[a*.2,-.05,b*.4],[a*.7,-.05,b*.62]],.24*s,water.blue,{steps:14,s:8});
  arch(h,-a*.02,b*.42,1.5*s,.62*s,[0xfff1f6,'satin'],[0xe9c4d5,'wood'],Math.PI/2);
  const n=low?9:18;bed(k,-a*.5,b*.6,a*.24,[0xff8fbe,0xffffff,0xc7a4ff],n);bed(k,a*.42,b*.2,a*.22,[0xc7a4ff,0xffd9ec,0xff8fbe],n);bed(k,a*.12,b*.78,a*.2,[0xffb3d1,0xffe08a,0xffffff],n);
  for(const [x,z] of [[-.2,.12],[.62,.42]]){k.lathe(x*a,-.05,z*b,[[.05*s,0],[.04*s,.2*s],[.045*s,.24*s]],0xfff4e8,7);k.lathe(x*a,.17*s,z*b,[[.17*s,0],[.14*s,.09*s],[0,.16*s]],0xf27fa8,9)}
 },right(k,h,{a,b,s,low}){
  // Roses climb over three hoops, a white bench waits below.
  const w=a*.56,H=1.05*s;for(let j=0;j<3;j++){const z=b*(.22+j*.2);h.tube(Array.from({length:11},(_,i)=>{const t=Math.PI*i/10;return [-Math.cos(t)*w,Math.sin(t)*.62*s+(i&&i<10?H*.72:-.06),z]}),.035,[0xfff4f8,'satin'],{steps:20,s:6});
   const n=low?7:13;for(let i=0;i<n;i++){const t=Math.PI*(i+.5)/n,x=-Math.cos(t)*w*1.02,y=H*.72+Math.sin(t)*.65*s-(i<1||i>n-2?.3*s:0),q=((i*7+j*3)%5-2)*.05;k.ball(x,y,z+q,.14*s,.11*s,.13*s,i%2?0x5da353:0x74b866,6);if((i+j)%2)k.bloom(x*1.04,y+.09*s,z+q+.06,.085*s,[0xff7fae,0xffffff,0xffb7d2][i%3],0xffd45e,5,{rx:.8})}}
  h.box(0,.2*s,b*.3,w*1.1,.05,.28*s,[0xfff4f8,'satin'],.02);h.box(0,.36*s,b*.3-.13*s,w*1.1,.2*s,.04,[0xfff4f8,'satin'],.02);for(const x of [-1,1])h.box(x*w*.48,-.06,b*.3,.06,.28*s,.24*s,[0xf0cfdd,'satin'],.015);
  bed(k,-a*.72,b*.4,a*.16,[0xff8fbe,0xffffff],low?5:9);bed(k,a*.74,b*.4,a*.16,[0xc7a4ff,0xffffff],low?5:9)
 }},
 crystal:{top:0xb9d9dc,left(k,h,{a,b,s,low}){
  // Trees of crystal: a white trunk and drops of cut stone.
  const tint=[0x8fe0ff,0xc6b1ff,0xff9fdc];for(const [x,z,q,c] of [[-.42,.42,1.1,0],[.36,.34,.95,1],[.02,.68,.8,2]]){const X=x*a,Z=z*b,S=q*s;h.tube([[X,-.06,Z],[X+.05,.45*S,Z],[X-.02,.95*S,Z]],.06*S,[0xf2f7ff,'pearl'],{steps:5,s:6,end:.03*S});
   for(let i=0;i<(low?8:14);i++){const u=i*2.4,v=(i+.5)/(low?8:14),r=(.5*Math.sin(Math.PI*(v*.8+.12)))*S,y=(.72+v*.85)*S,l=(.2+.07*(i%3))*S;h.rod(X,y-.16*S,Z,X+Math.sin(u)*r*.8,y,Z+Math.cos(u)*r*.8,.014*S,[0xf2f7ff,'pearl'],{s:4});h.lathe(X+Math.sin(u)*r,y-l*.4,Z+Math.cos(u)*r,[[0,0],[l*.4,l*.5],[l*.3,l*.75],[0,l]],[shade(tint[c],(i%3-1)*.12),'ice'],6)}}
  stones(h,[[-.72,.22,.3],[.7,.62,.26],[-.2,.18,.22],[.3,.8,.2]],a,b,s,[0x7fe3ff,0xc6a4ff,0xffa8e0])
 },right(k,h,{a,b,s,low}){
  pool(h,0,b*.45,a*.5,b*.27,water.ice,Object.assign([],{trim:[0xeaf6ff,'pearl']}),{low});
  // One great cluster stands in the water.
  ring(7,(u,i)=>{const l=(.45+.35*(i%3)/2)*s;h.at(Math.sin(u)*.2*s,-.05,b*.45+Math.cos(u)*.16*s,{rx:Math.cos(u)*.34,rz:-Math.sin(u)*.34},()=>h.lathe(0,0,0,[[.07*s,0],[.1*s,l*.7],[0,l]],[[0x8fe0ff,0xb9a2ff,0xffa8e0][i%3],'ice'],6))});h.lathe(0,-.05,b*.45,[[.12*s,0],[.15*s,.85*s],[0,1.2*s]],[0xbff0ff,'ice'],6);
  stones(h,[[-.74,.3,.32],[.72,.3,.28],[-.5,.72,.24],[.5,.74,.27],[0,.86,.2]],a,b,s,[0xc6a4ff,0x7fe3ff,0x9dffe2])
 }},
 royal:{top:0x66ab50,left:parterre,right:parterre},
 astral:{top:0x4d4f8c,left(k,h,{a,b,s,low}){
  // A pool in a crater and stones that fell from the sky, still hot in their cracks.
  pool(h,-a*.12,b*.42,a*.42,b*.24,water.night,[0x4b4d7c,0x5c5f94,0x3c3e68],{low});ring(9,u=>h.ball(-a*.12+Math.sin(u*3.1)*a*.3,-.004,b*.42+Math.cos(u*2.3)*b*.16,.022,.012,.022,[0xfff3c4,'glow'],5));
  for(const [x,z,r,y] of [[.62,.36,.44,.2],[-.7,.6,.3,.12],[.34,.76,.26,.1],[.7,.7,.17,.05]]){const X=x*a,Z=z*b,R=r*s;h.at(X,y*s,Z,{rx:x*2,ry:z*5,rz:x},()=>{h.ball(0,0,0,R,R*.82,R*.92,[0x3b3a5e],low?6:8);for(let i=0;i<4;i++)h.ball(Math.sin(i*1.9)*R*.62,Math.cos(i*2.7)*R*.5,Math.cos(i*1.9)*R*.6,R*.42,R*.36,R*.4,[[0x4b4a74,0x34335a][i%2]],6);h.hoop(0,0,0,R*.9,R*.05,[0xc79bff,'glow'],{s:low?12:20});h.at(0,0,0,{rx:1.2,rz:.6},()=>h.hoop(0,0,0,R*.93,R*.04,[0x7fe3ff,'glow'],{s:low?12:20}))})}
 },right(k,h,{a,b,s,low}){
  // Trees that glow, over mushrooms that do so, too.
  for(const [x,z,q,c] of [[-.36,.4,1.1,0x6ff0d4],[.42,.36,.95,0xb79bff],[.06,.72,.8,0x7fc4ff]]){const X=x*a,Z=z*b,S=q*s;h.tube([[X,-.06,Z],[X+.1*S,.5*S,Z],[X,1.05*S,Z+.04]],.08*S,[0x3a3768,'satin'],{steps:6,s:6,end:.04*S});
   for(const [dx,y,dz,r] of [[0,1.35,0,.36],[.36,1.12,.1,.25],[-.36,1.16,-.08,.27],[.08,1.62,-.05,.22],[-.05,1.12,.3,.22]])h.ball(X+dx*S,y*S,Z+dz*S,r*S,r*.8*S,r*S,[shade(c,(dx+dz)*.4),'soft'],low?7:10);
   for(let i=0;i<(low?4:8);i++){const u=i*2.4,r=.5*S,l=(.18+.12*(i%3))*S;h.rod(X+Math.sin(u)*r,1.05*S-l,Z+Math.cos(u)*r,X+Math.sin(u)*r*.9,1.12*S,Z+Math.cos(u)*r*.9,.008,[c,'soft'],{s:4});h.ball(X+Math.sin(u)*r,1.04*S-l,Z+Math.cos(u)*r,.035*S,.05*S,.035*S,[0xfff3c4,'glow'],6)}}
  for(let i=0;i<7;i++){const x=Math.sin(i*2.4)*a*.66,z=b*(.42+.36*Math.cos(i*2.4)),q=(.6+.2*(i%3))*s;h.cyl(x,-.05,z,.03*q,.22*q,[0xdad4ff],{s:6});h.lathe(x,.15*q,z,[[.15*q,0],[.12*q,.07*q],[0,.13*q]],[[0x7fe3ff,0xc79bff,0xff9fdc][i%3],'soft'],9)}
 }},
 sea:{top:0xf0dcae,stone:0xf0dcae,left(k,h,{a,b,s,low}){
  pool(h,a*.05,b*.44,a*.6,b*.32,water.mint,[0xe9dcc0,0xf6ead2,0xcfc4b0],{low});
  coral(h,[[-.62,.26,1,0xff7f77],[-.72,.56,.8,0xf7a8cf],[.72,.3,.9,0xffb27a],[-.1,.44,.6,0xff9fc2],[.3,.5,.5,0xb79bff]],a,b,s);
  // A great shell with its pearl.
  h.at(a*.52,.02,b*.76,{ry:-.5},()=>{for(const [rx,y] of [[-.12,0],[-1.1,.05]])h.at(0,y,-.16*s,{rx},()=>{for(let i=-3;i<=3;i++)h.at(0,0,0,{ry:i*.3},()=>h.ball(0,0,.24*s,.07*s,.035*s,.25*s,[i%2?0xffd9e4:0xfff1f4,'pearl'],8))});h.ball(0,.12*s,.12*s,.1*s,.1*s,.1*s,[0xffffff,'pearl'],12)});
  for(const [x,z,c] of [[-.3,.86,0xff8f5e],[.1,.9,0xffc65e],[-.5,.82,0xf27f9c]])h.at(x*a,-.03,z*b,{rx:-Math.PI/2,rz:x*4},()=>h.slab(0,0,0,'star',.24*s,.24*s,.045,[c],.015))
 },right(k,h,{a,b,s,low}){
  // A bridge of stone over a channel.
  h.box(0,-.05,b*.45,a*.62,.035,b*.62,water.mint,.004);for(const x of [-1,1])for(let i=0;i<(low?4:7);i++)h.ball(x*a*.33,-.01,b*(.16+i*.6/(low?3:6)),.13,.1,.16*(low?1.6:1),[i%2?0xcfc4b0:0xe4dac6],6);
  arch(h,0,b*.45,a*1.02,.72*s,[0xe6e0d2],[0xcfc8b8],0,true);coral(h,[[-.74,.26,.8,0xf7a8cf],[.76,.62,.9,0xff7f77],[-.6,.74,.55,0xffb27a]],a,b,s);
  k.tube([[a*.68,-.06,b*.24],[a*.62,.7*s,b*.24],[a*.7,1.4*s,b*.26]],.06*s,[0xb99a6b,'wood'],{steps:7,s:7,end:.04*s});for(let i=0;i<7;i++)k.leaf(a*.7,1.38*s,b*.26,.72*s,.2*s,i*.9,.55+.1*(i%2),i%2?0x5fb36a:0x74c47c,1.7)
 }},
 phoenix:{top:0x74ad52,left(k,h,{a,b,s,low}){
  pool(h,0,b*.45,a*.66,b*.33,water.deep,[0xb9b2a4,0x9f978a,0xcbc4b6],{low});
  for(const [x,z,q,open] of [[-.42,.42,1.1,1],[-.2,.62,.9,1],[.4,.38,1.1,1],[.34,.62,.8,1],[-.3,.3,.8,0],[.5,.52,.7,0]])lotus(k,x*a,z*b,q*s,z>.5?0xffc7a0:0xf26a7f,open);
  arch(h,a*.04,b*.45,b*.78,.56*s,[0xc23a2a,'satin'],[0xa9663c,'wood'],Math.PI/2);redLantern(h,-a*.76,b*.3,s);redLantern(h,a*.62,b*.72,s*.9);reeds(k,-a*.6,b*.7,s*.8)
 },right(k,h,{a,b,s,low}){
  // Maples in their red, a stone lamp and peonies below.
  tree(k,-a*.36,b*.4,1.05*s,0xe0522f);tree(k,a*.44,b*.34,.86*s,0xf0873a,bark,-.12);tree(k,a*.12,b*.74,.66*s,0xd93f34);lantern(h,-a*.7,b*.62,s);redLantern(h,a*.74,b*.62,s*.9);
  for(let i=0;i<(low?12:26);i++){const u=i*2.4,q=Math.sqrt((i+.5)/(low?12:26));k.ball(Math.sin(u)*q*a*.76,-.035,b*(.46+.38*Math.cos(u)*q),.045,.008,.035,[0xe0522f,0xf0873a,0xffc25e][i%3],5)}
  bed(k,-a*.05,b*.16,a*.2,[0xff5f7a,0xffffff,0xffb0bd],low?7:13)
 }}
};
function stones(h,list,a,b,s,hues){for(const [i,[x,z,r]] of list.entries()){h.ball(x*a,-.01,z*b,r*s,r*.62*s,r*.8*s,[hues[i%hues.length],'soft'],8);h.ball(x*a+r*s,-.03,z*b+.1,r*.4*s,r*.28*s,r*.36*s,[0xeef6ff],6)}}
function coral(h,list,a,b,s){for(const [x,z,q,c] of list){const X=x*a,Z=z*b,l=.42*q*s;for(let j=0;j<5;j++){const u=j*1.26+x*3,y=(.62+.2*(j%3))*q*s;h.tube([[X,-.06,Z],[X+Math.sin(u)*l*.5,y*.5,Z+Math.cos(u)*l*.5],[X+Math.sin(u+.5)*l,y,Z+Math.cos(u+.5)*l]],.055*q*s,[c,'satin'],{steps:5,s:6,end:.028*q*s});h.ball(X+Math.sin(u+.5)*l,y,Z+Math.cos(u+.5)*l,.05*q*s,.05*q*s,.05*q*s,[shade(c,.25),'satin'],6)}}}
// Both sides of a royal lawn are the same: a basin in the middle, clipped hedges around it.
function parterre(k,h,{a,b,s,low}){
 const z=b*.44,R=Math.min(a*.34,b*.3),gold=[0xe2b45c,'gilt'],white=[0xf7f2e6,'satin'];
 h.lathe(0,-.06,z,[[R*.8,0],[R*.86,.2*s],[R*.98,.24*s],[R*.98,.3*s],[R*.8,.3*s],[R*.78,.1*s]],white,low?18:30);h.cyl(0,.2*s-.05,z,R*.8,.03,water.blue,{s:low?16:26,b:.004});
 h.lathe(0,0,z,[[.13*s,.1*s],[.07*s,.3*s],[.09*s,.5*s],[.34*s,.62*s],[.36*s,.67*s],[.08*s,.64*s],[.05*s,.85*s],[.17*s,.93*s],[.04*s,.95*s],[0,1.1*s]],white,14);h.ball(0,1.13*s,z,.06*s,.08*s,.06*s,gold,8);
 ring(low?6:9,u=>h.tube([[Math.sin(u)*.32*s,.66*s,z+Math.cos(u)*.32*s],[Math.sin(u)*.46*s,.6*s,z+Math.cos(u)*.46*s],[Math.sin(u)*.55*s,.2*s,z+Math.cos(u)*.55*s]],.016*s,[0xc6eefa,'wet'],{steps:5,s:5}));
 // Four curved hedges, a cone at every gap and flowers behind.
 for(let q=0;q<4;q++){const m=q*Math.PI/2+Math.PI/4,n=low?5:8;for(let i=0;i<n;i++){const u=m+(i/(n-1)-.5)*1.02,x=Math.sin(u)*a*.7,y=z+Math.cos(u)*b*.4;k.ball(x,.06*s,y,.17*s,.17*s,.17*s,0x3f8a45,low?6:7);if(i%2)k.bloom(x*.84,.03,z+Math.cos(u)*b*.4*.82,.07*s,[0xe8415a,0xffffff,0xffcf57][q%3],0xffd45e,5)}}
 for(const [x,v] of [[-.72,0],[.72,0]]){h.box(x*a,-.06,z+v*b,.34*s,.2*s,.34*s,white,.02);k.lathe(x*a,.13*s,z+v*b,[[.17*s,0],[.2*s,.06*s],[0,.72*s]],0x3a8142,low?8:12);h.ball(x*a,.88*s,z+v*b,.045*s,.045*s,.045*s,gold,7)}
}
// The ground of a terrace: an oval that leans on the island, soil and rock below it.
function ground(h,k,{a,b,style,ice,soil,name,low}){
 const N=18,line=Array.from({length:N+1},(_,i)=>{const t=Math.PI*i/N,c=Math.cos(t),s=Math.sin(t);return [-Math.sign(c)*Math.abs(c)**.72*a,s**.8*b]}),top=ice?0xe6eef6:style.top;
 k.face(line.map(([x,z])=>[x,-.052,z]),[top]);
 const rows=[[1,-.052,top],[1.02,-.09,shade(top,-.12)],[1.02,-.3,shade(top,-.18)],[.97,-.4,0xb98a5a],[.9,-.95,0x9c6f49],[.72,-1.5,0x808ab1],[.36,-2.3,0x696e9c]],at=(j,i)=>{const [q,y]=rows[j],[x,z]=line[i],w=j>3?.93+.14*((i*7+j*5)%5)/4:1;return [x*q*w,y+(j>3?((i*3+j)%4-1.5)*.1:0),z*q*w-(j>4?.3:0)]};
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++)h.face([at(j,i),at(j+1,i),at(j+1,i+1),at(j,i+1)],[shade(rows[j+1][2],((i*7+j)%5-2)*.025)]);
 // Tufts and small flowers near the kerb, or pebbles where no grass grows.
 const grass=!ice&&!['sea','crystal','astral'].includes(name),dots={sea:[0xffffff,0xf7b8a6,0xd9c79c],crystal:[0xffffff,0x9fe3ff,0xd6c4ff],astral:[0xc79bff,0x7fe3ff,0xfff3c4]}[name];
 for(let i=0;i<(low?10:26);i++){const t=Math.PI*(.06+.88*((i*.618)%1)),q=.68+.2*((i*.381)%1),x=-Math.sign(Math.cos(t))*Math.abs(Math.cos(t))**.72*a*q,z=Math.sin(t)**.8*b*q;
  if(dots)h.ball(x,-.035,z,.05,.025,.045,[dots[i%3],name==='sea'?'pearl':'soft'],5);else if(grass){for(let j=0;j<2;j++)k.leaf(x+j*.05,-.055,z,.17,.045,i*2.4+j*2.5,1.2,j?0x7cbc5c:0x64a84a,.6);if(i%3===0)k.ball(x+.06,.04,z+.05,.032,.022,.032,[0xffffff,0xffe08a,0xffb3cf][i%9/3],6)}}
 // A low kerb, so that nobody would fall off.
 const kerb=soil[0],n=Math.round((a+b)*3.2);for(let i=1;i<n;i++){const t=Math.PI*i/n,c=Math.cos(t),s=Math.sin(t);h.ball(-Math.sign(c)*Math.abs(c)**.72*a*.965,-.01,s**.8*b*.965,.15,.085+.03*(i%2),.13,[shade(kerb,(i%3-1)*.07)],6)}
}
const kerbs={wood:[0xc9bfae],viet:[0xb08a66],modern:[0xd5d9dd],fairy:[0xf0dbe5],crystal:[0xdcefff],royal:[0xf1ead9],astral:[0x5c5f94],sea:[0xe9dcc0],phoenix:[0xc9bfae]};
export function growTerraces(k,h,home,level,Z,low){
 const name=themeOf(home),style=gardens[name];if(!style||home.ground===6)return;const ice=home.ground===2;
 for(const {side,a,x} of terraceSpots(level)){const b=Math.min(3.9,a*1.12+.35),o={a,b,s:Math.min(1.12,.45+a*.19),low,style,ice,name,soil:kerbs[name]};
  k.at(x,0,Z-.12,{},()=>h.at(x,0,Z-.12,{},()=>{ground(h,k,o);style[side<0?'left':'right'](k,h,o)}))}
}
// Their lamps, for the light on the lawn at night.
export function terraceLights(home,level){
 const theme=themeOf(home);if(home.bare||!gardens[theme]||!['astral','crystal','phoenix','modern'].includes(theme))return [];
 const Z=lotOf(level).d/2+1.5;return terraceSpots(level).map(({x},i)=>({n:-1300-i,id:'gardenlamp',f:0,x,z:Z-.3,y:.6,r:0,s:70}))
}
